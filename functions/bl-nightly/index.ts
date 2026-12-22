// Brandloop · Revisión de cada noche, sin Claude Code ni nadie conectado.
// El reloj de la base (pg_cron) llama cada 2 minutos entre las 00:00 y las 05:58 de Guatemala.
// La primera llamada arma la lista de trabajos del día; cada llamada siguiente hace UN trabajo:
//   · geo     → visibilidad en IA por país con bl-geo (Claude, Gemini, ChatGPT y Perplexity)
//   · rivales → competidores nuevos por país con bl-research (Perplexity, tarea «competencia»)
//   · sitio   → si el sitio deja entrar a las IA (robots.txt, llms.txt, meta robots, Cloudflare)
//   · pauta   → anuncios activos de la competencia en la Biblioteca de anuncios de Meta (apagado sin token)
// Los datos de cada marca van cifrados: la función los abre y los guarda con la llave que la marca le dio
// a los agentes (vault/agentkeys), igual que la oficina. Las mediciones quedan en clients/{cid}/geo y el
// informe en clients/{cid}/docs/nightly: la app los lee como cualquier otro dato de la marca.
// Tope de gasto: BL_NIGHTLY_MAX_USD por noche (todas las marcas). Lo que no cabe queda para la noche siguiente.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const db = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || "";
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const MAX_USD = Number(Deno.env.get("BL_NIGHTLY_MAX_USD") || 4);
// cada cuántos días se revisa cada país (IA, rivales) y cada sitio; la pauta y el saldo se revisan todas las noches
const EVERY = Number(Deno.env.get("BL_NIGHTLY_EVERY_DAYS") || 15);
const ago = (d: string, day: string) => (d ? Math.round((Date.parse(day) - Date.parse(d)) / 864e5) : 9999);
// errores que significan «se acabó el saldo» o «la clave ya no sirve»
const BILL = /credit balance|insufficient_quota|exceeded your current quota|billing|payment required|insufficient (credits|funds|balance)|out of credits|\b402\b/i;
const BADKEY = /\b401\b|\b403\b|invalid[ _-]?(api[ _-]?)?key|incorrect api key|unauthorized/i;
const SKIP = (Deno.env.get("BL_NIGHTLY_SKIP") || "").split(",").map((s) => s.trim()).filter(Boolean);
const META_TOKEN = (Deno.env.get("META_AD_LIBRARY_TOKEN") || "").trim();
const META_V = Deno.env.get("META_GRAPH_VERSION") || "v21.0";
const KEYS = { Claude: !!Deno.env.get("ANTHROPIC_API_KEY"), Gemini: !!Deno.env.get("GEMINI_API_KEY"), ChatGPT: !!Deno.env.get("OPENAI_API_KEY"), Perplexity: !!Deno.env.get("PERPLEXITY_API_KEY") };
const ENGINE_ID: Record<string, string> = { Claude: "claude", Gemini: "gemini", ChatGPT: "chatgpt", Perplexity: "perplexity" };
const CHUNK = 4; // preguntas por trabajo, para que cada llamada termine a tiempo (Perplexity: 2, va de una en una)
// Costo estimado (US$) mientras no haya mediciones propias: por pregunta en geo, por llamada en rivales.
const EST: Record<string, number> = { "geo:Claude": 0.065, "geo:Gemini": 0.04, "geo:ChatGPT": 0.045, "geo:Perplexity": 0.015, rivales: 0.08, sitio: 0, pauta: 0, ...JSON.parse(Deno.env.get("BL_NIGHTLY_EST") || "{}") };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const gt = () => new Date(Date.now() - 6 * 3600e3);
const dayKey = () => gt().toISOString().slice(0, 10);
const r4 = (n: number) => Math.round((Number(n) || 0) * 10000) / 10000;
const normC = (x: unknown) => String(x || "").split(/[(,;]/)[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const slug = (x: string) => normC(x).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ISO: Record<string, string> = { "guatemala": "GT", "el salvador": "SV", "honduras": "HN", "nicaragua": "NI", "costa rica": "CR", "panama": "PA", "mexico": "MX", "estados unidos": "US", "republica dominicana": "DO", "colombia": "CO" };
const iso = (p: string) => ISO[normC(p)] || "";

async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function listRaw(parent: string) { const { data } = await db.from("docs").select("path,data").eq("parent", parent); return data || []; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw new Error(error.message); }

// Pausa por marca: la admin la pone en pauses/<cid> (solo ella la lee). Con la marca en pausa no se llama
// a ninguna API externa ni corre ningún proceso automático. El motivo nunca sale en la respuesta.
async function marcaEnPausa(cid: string): Promise<boolean> {
  if (!cid) return false;
  const { data } = await db.from("docs").select("data").eq("path", `pauses/${cid}`).maybeSingle();
  return (data?.data as any)?.paused === true;
}
// Lu (22 dic): marcas «Demo» (modos/<cid> {demo:true}, lo pone la directora en Usuarios y accesos):
// nada corre solo para ellas; solo cuando la directora lo pide desde la app.
async function marcasDemo(): Promise<Set<string>> {
  try {
    const { data } = await db.from("docs").select("path,data").like("path", "modos/%");
    return new Set((data || []).filter((r: any) => r?.data?.demo === true).map((r: any) => String(r.path).slice(6)));
  } catch (_) { return new Set<string>(); }
}
// OpenAI retiró gpt-5-mini y gpt-5 (dic 2026): si la variable sigue con un modelo de las series 4 o 5, se usa gpt-6.1-terra
const okModel = (m: string | undefined) => { const v = String(m || "").trim(); return !v || /^gpt-[45]/i.test(v) ? "gpt-6.1-terra" : v; };
async function marcasEnPausa(): Promise<Set<string>> {
  const { data } = await db.from("docs").select("path,data").like("path", "pauses/%");
  return new Set((data || []).filter((r: any) => r?.data?.paused === true).map((r: any) => String(r.path).slice(7)));
}
const PAUSA_ADMIN = "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla.";
const PAUSA_MARCA = "Esta función no está disponible por ahora.";

// ---------- llaves de las marcas (las mismas que usa la oficina de agentes) ----------
const te = new TextEncoder(), td = new TextDecoder();
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(u: Uint8Array) { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, Array.from(u.subarray(i, i + 0x8000))); return btoa(s); }
let PRIV: CryptoKey | null = null; const BK: Record<string, CryptoKey | null> = {};
async function brandKey(cid: string) {
  if (cid in BK) return BK[cid];
  try {
    if (!PRIV) { const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(); const jwk = data?.data?.priv; if (!jwk) return (BK[cid] = null); PRIV = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]); }
    const w = ((await getDoc("vault/agentkeys")) || {})[cid]?.w; if (!w) return (BK[cid] = null);
    const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, PRIV, ub64(w)));
    return (BK[cid] = await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]));
  } catch (_) { return (BK[cid] = null); }
}
async function dec(k: CryptoKey, s: string, aad: string) { const u = ub64(s); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: te.encode(aad) }, k, u.slice(12)))); }
async function enc(k: CryptoKey, o: unknown, aad: string) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(o)))); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out); }
async function brand(cid: string) {
  const raw = await getDoc(`clients/${cid}`); if (!raw) return null;
  const k = await brandKey(cid); let priv: any = {};
  if (raw.e) { if (!k) return { cid, locked: true, name: raw.name }; try { priv = await dec(k, raw.e, `clients/${cid}`); } catch (_) { return { cid, locked: true, name: raw.name }; } }
  const c: any = { ...raw, ...priv }; delete c.e;
  const countries = Array.isArray(c.countries) && c.countries.length ? c.countries : [String(c.country || "Guatemala").split(/[(,;]/)[0].trim()];
  const by = c.geoPromptsBy || {};
  const promptsOf = (p: string) => { const hit = Object.keys(by).find((x) => normC(x) === normC(p)); const l = hit ? by[hit] : normC(p) === normC(countries[0]) ? c.geoPrompts : []; return (Array.isArray(l) ? l : []).map((q: unknown) => String(q || "").trim()).filter(Boolean).slice(0, 12); };
  // sitio: el del perfil de la marca o, si falta, el que se auditó en «Sitio web» (docs/webaudit)
  const website = String(c.website || "") || String(((await getDoc(`clients/${cid}/docs/webaudit`)) || {}).url || "");
  return { cid, key: k, name: String(c.name || cid), website, industry: String(c.industry || ""), countries, promptsOf, off: c.nightly === false };
}

// Lu (22 dic): «ningún dashboard puede estar vacío». Un país de la marca sin preguntas para las IA se queda sin medir;
// aquí se escriben (Claude, sin nombrar la marca) y se guardan en el perfil cifrado de la marca, como si la directora
// las hubiera escrito en «Búsquedas a medir». Ella puede cambiarlas en la app.
async function genPrompts(b: any, pais: string): Promise<string[]> {
  const K = (Deno.env.get("ANTHROPIC_API_KEY") || "").trim(); if (!K) return [];
  const ask = `Marca: «${b.name}» (${b.industry || "sin sector"}; sitio ${b.website || "-"}). País: ${pais}.\nEscribe 6 preguntas reales y distintas que un posible cliente en ${pais} le haría a un asistente de IA (ChatGPT, Gemini, etc.) al buscar una solución de la categoría de esta marca. Cada pregunta nombra el país. No nombres la marca ni a ninguna empresa. Devuelve solo un arreglo JSON de 6 textos en español.`;
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": Deno.env.get("BL_API_VERSION") || "2026-10-21", "content-type": "application/json", "x-api-key": K }, body: JSON.stringify({ model: Deno.env.get("BL_NIGHTLY_PROMPT_MODEL") || "claude-sonnet-5-5", max_tokens: 1200, messages: [{ role: "user", content: ask }] }), signal: AbortSignal.timeout(60000) });
    const d: any = await r.json(); if (!r.ok) return [];
    const t = (d.content || []).filter((x: any) => x.type === "text").map((x: any) => x.text).join("");
    const l = JSON.parse(t.slice(t.indexOf("["), t.lastIndexOf("]") + 1));
    const bn = norm(b.name);
    return (Array.isArray(l) ? l : []).map((q: unknown) => String(q || "").trim()).filter((q: string) => q.length > 10 && q.length < 300 && !(bn && norm(q).includes(bn))).slice(0, 6);
  } catch (_) { return []; }
}
async function savePrompts(cid: string, pais: string, list: string[]) {
  const raw: any = await getDoc(`clients/${cid}`); const k = await brandKey(cid); if (!raw?.e || !k) return false;
  const priv: any = await dec(k, raw.e, `clients/${cid}`);
  const by = { ...(priv.geoPromptsBy || {}) }; if (Object.keys(by).some((x) => normC(x) === normC(pais))) return false;
  by[pais] = list; priv.geoPromptsBy = by;
  await put(`clients/${cid}`, { ...raw, e: await enc(k, priv, `clients/${cid}`), updatedAt: Date.now() });
  return true;
}

// ---------- llamadas a las funciones existentes ----------
async function fn(name: string, body: unknown, ms = 140000) {
  const r = await fetch(`${SB_URL}/functions/v1/${name}`, { method: "POST", headers: { "content-type": "application/json", apikey: ANON, authorization: `Bearer ${ANON}`, "x-agent-key": AGENT_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  const d: any = await r.json().catch(() => ({}));
  if (d?.error) throw new Error(String(d.error.message || d.error.code || "error").slice(0, 200));
  if (!r.ok) throw new Error(`${name} ${r.status}`);
  return d;
}

// ---------- 1) armar la lista del día ----------
async function costAvg() { return (await getDoc("nightly/costs")) || {}; }
function estOf(job: any, avg: any) { const k = job.kind === "geo" ? "geo:" + job.engine : job.kind; const a = avg[k]; const unit = a && a.n >= 2 ? a.usd / a.n : EST[k] ?? 0; return r4(unit * (job.kind === "geo" ? job.prompts.length : 1)); }

async function plan(day: string, onlyCid?: string, dry = false, cap = MAX_USD, fresh: Set<string> = new Set()) {
  const cids = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]).filter((id: string) => !SKIP.includes(id) && (!onlyCid || id === onlyCid));
  const last = ((await getDoc("nightly/state")) || {}).last || {};
  const avg = await costAvg();
  const groups: any[] = [], notes: Record<string, string> = {};
  const enPausa = await marcasEnPausa(); // una sola lectura por corrida
  const demo = onlyCid ? new Set<string>() : await marcasDemo();
  // IA sin saldo o con la clave mala: no se le arman trabajos cada noche; se queda la última medición buena y el aviso va solo a la directora
  const prov: any = ((await getDoc("nightly/alerts")) || {}).providers || {};
  const sinSaldo = (e: string) => prov[e] && prov[e].ok === false && (prov[e].why === "saldo" || prov[e].why === "clave");
  for (const cid of cids) {
    if (demo.has(cid)) { notes[cid] = "Marca demo: solo corre cuando la directora lo pide."; continue; }
    // marca en pausa: no se le arma ningún trabajo ni cuenta contra el tope de la noche
    if (enPausa.has(cid)) { notes[cid] = PAUSA_ADMIN; continue; }
    // cliente nuevo en revisión (bl-alta): la cadena de alta hace sus mediciones; la noche entra cuando Luisa termina de aprobar
    if ((await getDoc(`alta/${cid}`))?.revision === true) { notes[cid] = "Cliente nuevo en revisión: lo lleva la cadena de alta."; continue; }
    const b = await brand(cid); if (!b) continue;
    if ((b as any).locked) { notes[cid] = "La marca no le ha dado su llave a los agentes."; continue; }
    if ((b as any).off) { notes[cid] = "La revisión de cada noche está apagada para esta marca."; continue; }
    const B = b as any;
    if (B.website && ago(last[`${cid}|web`], day) >= EVERY) groups.push({ cid, pais: "", order: "", jobs: [{ kind: "sitio", cid, url: B.website }] });
    for (const pais of B.countries) {
      let prompts = B.promptsOf(pais); const jobs: any[] = [];
      if (!prompts.length && !dry && ago(last[`${cid}|${normC(pais)}`], day) >= EVERY || !prompts.length && !dry && fresh.has(cid)) { const g = await genPrompts(B, pais); if (g.length && await savePrompts(cid, pais, g).catch(() => false)) prompts = g; }
      for (const e of Object.keys(KEYS)) if ((KEYS as any)[e] && prompts.length && !sinSaldo(e)) { const ch = e === "Perplexity" ? 2 : CHUNK; for (let i = 0; i < prompts.length; i += ch) jobs.push({ kind: "geo", cid, pais, engine: e, part: i / ch, parts: Math.ceil(prompts.length / ch), prompts: prompts.slice(i, i + ch), brand: B.name }); }
      if (KEYS.Perplexity) jobs.push({ kind: "rivales", cid, pais, brand: B.name, industry: B.industry, website: B.website });
      if (META_TOKEN) groups.push({ cid, pais: "", order: "", jobs: [{ kind: "pauta", cid, pais }] }); // sin costo: todas las noches
      if (jobs.length && (fresh.has(cid) || ago(last[`${cid}|${normC(pais)}`], day) >= EVERY)) groups.push({ cid, pais, order: last[`${cid}|${normC(pais)}`] || "", jobs });
    }
  }
  if (!onlyCid) groups.unshift({ cid: "_sistema", pais: "", order: "", jobs: [{ kind: "saldo", cid: "_sistema" }] });
  // El país que lleva más tiempo sin revisarse va primero; el sitio (sin costo) siempre entra.
  groups.sort((a, b) => (a.pais ? 1 : 0) - (b.pais ? 1 : 0) || String(a.order).localeCompare(String(b.order)));
  let sum = 0, full = 0; const rows: any[] = [];
  for (const g of groups) {
    const est = g.jobs.reduce((t: number, j: any) => t + estOf(j, avg), 0); full += est;
    const fits = est === 0 || sum + est <= cap;
    if (fits) sum += est;
    for (const j of g.jobs) {
      const id = [j.kind, j.cid, slug(j.pais || "web"), j.engine ? ENGINE_ID[j.engine] : "", j.parts > 1 ? "p" + j.part : ""].filter(Boolean).join("-");
      rows.push({ path: `nightly/${day}/${id}`, parent: `nightly/${day}`, data: { ...j, id, est: estOf(j, avg), st: fits ? "pending" : "manana", tries: 0 }, updated_at: new Date().toISOString() });
    }
  }
  if (dry) return { day, dry: true, cap, est: r4(sum), full: r4(full), jobs: rows.map((r) => ({ id: r.data.id, est: r.data.est, st: r.data.st, n: r.data.prompts?.length || 0 })), notes };
  if (rows.length) { const { error } = await db.from("docs").upsert(rows); if (error) throw new Error(error.message); }
  await put(`nightly/${day}`, { day, at: Date.now(), cap, est: r4(sum), full: r4(full), jobs: rows.length, notes, engines: KEYS, ads: !!META_TOKEN });
  return { day, jobs: rows.length, est: r4(sum), full: r4(full), cap, deferred: rows.filter((r) => r.data.st === "manana").length, notes };
}

// ---------- 2) cada trabajo ----------
const norm = (s: string) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").replace(/\b(seguros?|aseguradora|compania|de|la|el|s a|sa|grupo|corporacion)\b/g, " ").replace(/\s+/g, " ").trim();
const host = (u: string) => { try { return new URL(/^https?:/.test(u) ? u : "https://" + u).hostname.replace(/^www\./, "").toLowerCase(); } catch (_) { return ""; } };
// dominio principal: autofull.segurossura.com.pa → segurossura.com.pa
const root = (h: string) => { const p = h.split(".").filter(Boolean); if (p.length < 3) return h; const two = p.slice(-2); return two[1].length === 2 && /^(com|org|net|gob|edu|co|gov)$/.test(two[0]) ? p.slice(-3).join(".") : two.join("."); };
// núcleo del nombre, sin palabras de relleno ni países: «Seguros SURA Panamá» → sura
const PAISES = new Set(["guatemala", "panama", "costa", "rica", "salvador", "honduras", "nicaragua", "mexico", "gt", "pa", "cr", "sv", "hn", "ni"]);
const core = (s: string) => norm(s).split(" ").filter((w) => w.length > 1 && !PAISES.has(w) && !["canal", "y", "en", "del", "los", "las", "corredora", "corredores", "seguro", "s"].includes(w));
function sameRival(a: any, k: any) {
  const ha = [a.sitio, ...(a.fuente || [])].map((u: string) => root(host(u || ""))).filter(Boolean), hk = root(host(k.url || k.website || ""));
  if (hk && a.sitio && root(host(a.sitio)) === hk) return true;
  const na = core(a.nombre), nk = core(k.name);
  if (!na.length || !nk.length) return !!hk && ha[0] === hk;
  // el nombre corto está entero dentro del largo (palabra por palabra)
  const [s, l] = na.length <= nk.length ? [na, nk] : [nk, na];
  return s.every((w) => l.includes(w));
}

async function doGeo(j: any) {
  const d = await fn("bl-geo", { cid: j.cid, engine: ENGINE_ID[j.engine], prompts: j.prompts, brand: j.brand, country: iso(j.pais) || "GT" });
  const results = (d.results || []).map((r: any) => ({ prompt: r.prompt, ranking: r.ranking || [], brandPos: r.brandPos || 0, ...(r.error ? { error: r.error } : { answer: String(r.answer || "").slice(0, 1500), sources: (r.sources || []).slice(0, 8) }) }));
  return { usd: Number(d.usd) || 0, out: { model: d.model, results } };
}
async function doRivales(j: any) {
  const d = await fn("bl-research", { cid: j.cid, task: "competencia", brand: j.brand, country: j.pais, industry: j.industry, website: j.website });
  const known = (await listRaw(`clients/${j.cid}/competitors`)).map((r: any) => r.data || {}).filter((k: any) => normC(k.country || j.pais) === normC(j.pais));
  const own = { nombre: j.brand, sitio: j.website };
  // los que la marca marcó como «No es competencia» en la app no se vuelven a avisar
  const skip = (((await getDoc(`clients/${j.cid}/docs/nightlyskip`)) || {})[normC(j.pais)] || []).map((n: string) => ({ name: n }));
  const nuevos = (d.data?.competidores || []).filter((x: any) => x && x.nombre && !sameRival(x, { name: own.nombre, url: own.sitio }) && !known.some((k: any) => sameRival(x, k)) && !skip.some((k: any) => sameRival(x, k)) && (x.fuente || []).length);
  return { usd: Number(d.usd) || EST.rivales, out: { nuevos: nuevos.slice(0, 8), revisados: (d.data?.competidores || []).length, ya: known.length, fuentes: (d.fuentes || []).slice(0, 12) } };
}

// ----- sitio: ¿deja entrar a las IA? -----
const BOTS = [
  { id: "GPTBot", who: "OpenAI (ChatGPT)", why: "lo usa OpenAI para leer páginas y entrenar a ChatGPT", ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot" },
  { id: "OAI-SearchBot", who: "ChatGPT Search", why: "es el que usa ChatGPT para mostrar y citar sitios cuando busca en internet", ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot" },
  { id: "ClaudeBot", who: "Anthropic (Claude)", why: "lo usa Anthropic para que Claude conozca el sitio", ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)" },
  { id: "PerplexityBot", who: "Perplexity", why: "es el que usa Perplexity para mostrar y citar el sitio en sus respuestas", ua: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)" },
  { id: "Google-Extended", who: "Google (Gemini)", why: "es el permiso para que Google use el contenido en Gemini; no cambia cómo sale en el buscador de Google", ua: "" },
  { id: "CCBot", who: "Common Crawl", why: "arma un archivo público de internet con el que aprenden muchas IA", ua: "CCBot/2.0 (https://commoncrawl.org/faq/)" },
];
const BROWSER = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
async function get(url: string, ua: string) {
  try {
    const r = await fetch(url, { headers: { "user-agent": ua, accept: "text/html,text/plain,*/*" }, redirect: "follow", signal: AbortSignal.timeout(15000) });
    const body = (await r.text()).slice(0, 300000);
    return { status: r.status, body, h: r.headers, url: r.url };
  } catch (e: any) { return { status: 0, body: "", h: new Headers(), url, err: String(e?.message || e).slice(0, 120) }; }
}
function robotsGroups(txt: string) {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = []; let cur: any = null, lastWasAgent = false;
  const signals: string[] = [];
  for (const line0 of txt.split(/\r?\n/)) {
    const line = line0.replace(/#.*$/, "").trim(); if (!line) continue;
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === "user-agent") { if (!cur || !lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(v.toLowerCase()); lastWasAgent = true; continue; }
    lastWasAgent = false;
    if (k === "content-signal") signals.push(v);
    if (!cur) continue;
    if (k === "disallow" && v) cur.rules.push({ allow: false, path: v });
    if (k === "allow") cur.rules.push({ allow: true, path: v || "/" });
  }
  return { groups, signals };
}
function botRule(G: ReturnType<typeof robotsGroups>["groups"], bot: string) {
  const b = bot.toLowerCase();
  const own = G.filter((g) => g.agents.includes(b)), star = G.filter((g) => g.agents.includes("*"));
  const use = own.length ? own : star; const rules = use.flatMap((g) => g.rules);
  const rootBlocked = rules.some((r) => !r.allow && (r.path === "/" || r.path === "/*")) && !rules.some((r) => r.allow && (r.path === "/" || r.path === "/*" || r.path === "/$"));
  // carpetas técnicas (administración, caché, feeds, carrito): cerrarlas no le quita contenido a las IA
  const tech = (p0: string) => { const p = "/" + p0.replace(/^[*/]+/, ""); return /^\/(cgi-bin|wp-admin|wp-includes|wp-content\/(cache|plugins|uploads\/wpo)|wp-login|xmlrpc|trackback|feed|comments|comment-page|\*?\?|search|cart|checkout|my-account|carrito|admin|api)\b/i.test(p) || /^\/?\*?\?/.test(p0); };
  const closed = rules.filter((r) => !r.allow).map((r) => r.path);
  const partial = !rootBlocked && closed.some((p) => !tech(p));
  return { state: rootBlocked ? "bloqueado" : partial ? "parcial" : "permitido", byName: own.length > 0, paths: closed.filter((p) => !tech(p)).slice(0, 6), techOnly: !rootBlocked && closed.length > 0 && !partial };
}
const isChallenge = (r: any) => r.h.get("cf-mitigated") === "challenge" || /just a moment|attention required|cf-chl|challenge-platform|cf_chl_opt/i.test(r.body.slice(0, 20000));
async function doSitio(j: any) {
  const h = host(j.url); if (!h) return { usd: 0, out: { error: "La dirección del sitio no es válida." } };
  const base = `https://${/^www\./.test(new URL(/^https?:/.test(j.url) ? j.url : "https://" + j.url).hostname) ? "www." : ""}${h}`;
  const [home, robots, llms] = await Promise.all([get(base + "/", BROWSER), get(base + "/robots.txt", BROWSER), get(base + "/llms.txt", BROWSER)]);
  const cf = /cloudflare/i.test(home.h.get("server") || "") || !!home.h.get("cf-ray");
  const R = robots.status === 200 && !/<html/i.test(robots.body.slice(0, 400)) ? robotsGroups(robots.body) : { groups: [], signals: [] };
  const bots: any[] = [];
  const live = await Promise.all(BOTS.map((b) => b.ua ? get(base + "/", b.ua) : Promise.resolve(null)));
  BOTS.forEach((b, i) => {
    const rule = robots.status === 200 ? botRule(R.groups, b.id) : { state: robots.status >= 500 || robots.status === 403 || robots.status === 401 ? "bloqueado" : "permitido", byName: false, paths: [] };
    const L: any = live[i]; const door = L ? (L.status === 0 ? "sin respuesta" : L.status >= 400 || isChallenge(L) ? "rechazado" : "entra") : "no aplica";
    bots.push({ bot: b.id, who: b.who, why: b.why, robots: rule.state, byName: rule.byName, paths: rule.paths, techOnly: !!(rule as any).techOnly, door, status: L?.status ?? null });
  });
  const metaTag = (home.body.match(/<meta[^>]+name=["'](?:robots|googlebot)["'][^>]*>/gi) || []).map((t) => (t.match(/content=["']([^"']+)["']/i) || [])[1] || "").join(", ").toLowerCase();
  const xRobots = (home.h.get("x-robots-tag") || "").toLowerCase();
  const llmsOk = llms.status === 200 && !/<html/i.test(llms.body.slice(0, 400)) && llms.body.trim().length > 20;
  const homeChallenge = home.status >= 400 || isChallenge(home);
  // en palabras simples
  const L: string[] = [];
  if (home.status === 0) L.push(`No se pudo abrir ${h} desde el servidor (${home.err || "sin respuesta"}). Las demás revisiones quedan sin confirmar.`);
  else if (homeChallenge) L.push(`El sitio no deja pasar ni a un navegador normal desde el servidor (responde ${home.status}${isChallenge(home) ? " con una verificación de Cloudflare" : ""}). Si eso también les pasa a las IA, no pueden leer nada.`);
  const blocked = bots.filter((b) => b.robots === "bloqueado"), partial = bots.filter((b) => b.robots === "parcial");
  if (robots.status === 200) {
    if (blocked.length) L.push(`El archivo robots.txt le cierra la puerta a ${blocked.map((b) => b.bot).join(", ")}. ${blocked.map((b) => `${b.bot} ${b.why}`).join("; ")}. Mientras siga así, esas IA no leen el sitio y es difícil que lo recomienden.`);
    if (partial.length) { const same = partial.every((b) => b.paths.join() === partial[0].paths.join());
      L.push(same ? `robots.txt le cierra a ${partial.map((b) => b.bot).join(", ")} estas secciones del sitio: ${partial[0].paths.join(", ")}. Conviene revisar que no estén ahí las páginas de productos.` : `robots.txt le cierra solo algunas secciones a ${partial.map((b) => `${b.bot} (${b.paths.join(", ")})`).join("; ")}. Conviene revisar que no estén ahí las páginas de productos.`); }
    if (!blocked.length && !partial.length) L.push(bots.some((b) => b.techOnly) ? "El archivo robots.txt deja entrar a todas las IA revisadas. Solo cierra carpetas técnicas del sitio (como /wp-admin/), que no tienen contenido para los clientes." : "El archivo robots.txt deja entrar a todas las IA revisadas.");
  } else if (robots.status === 404) L.push("El sitio no tiene archivo robots.txt: eso no bloquea a nadie, las IA pueden entrar.");
  else if (robots.status) L.push(`El archivo robots.txt responde con error ${robots.status}. Algunas IA lo toman como «no pasar» y se van; conviene que el sitio lo devuelva bien.`);
  if (R.signals.length) L.push(`robots.txt trae la señal de contenido de Cloudflare («${R.signals[0]}»). ${/ai-train\s*=\s*no/i.test(R.signals.join(" ")) ? "Le pide a las IA que no usen el contenido para entrenar; para buscar y citar sí lo permite si dice search=yes." : "Indica qué usos permite el sitio a las IA."}`);
  const doorShut = bots.filter((b) => b.door === "rechazado" && b.robots !== "bloqueado");
  if (!homeChallenge && !doorShut.length && bots.some((b) => b.door === "entra")) L.push(`Al probar la entrada con el nombre de cada robot, el sitio${cf ? " (con Cloudflare)" : ""} los dejó pasar.`);
  if (!homeChallenge && doorShut.length) L.push(`${cf ? "Cloudflare" : "El servidor del sitio"} rechaza a ${doorShut.map((b) => b.bot).join(", ")} aunque robots.txt los deja pasar, mientras que un navegador normal sí entra. ${cf ? "Suele ser la opción «Bloquear robots de IA» o el «Modo pelea contra bots» de Cloudflare." : ""} La prueba se hace con el nombre de cada robot desde otra dirección, así que conviene confirmarlo en el panel${cf ? " de Cloudflare" : " del hosting"}.`);
  if (/noindex|none/.test(metaTag + " " + xRobots)) L.push(`La página de inicio pide no aparecer en buscadores (${(metaTag || xRobots)}). Eso también aleja a las IA que buscan en internet.`);
  if (/noai|noimageai/.test(metaTag + " " + xRobots)) L.push(`La página de inicio pide a las IA no usar su contenido (${metaTag || xRobots}).`);
  L.push(llmsOk ? "El sitio tiene llms.txt, una guía corta para que las IA entiendan qué ofrece." : "El sitio no tiene llms.txt. No es obligatorio, pero es una guía corta que ayuda a que las IA entiendan qué ofrece la marca.");
  return { usd: 0, out: { url: base, cloudflare: cf, home: home.status, robots: robots.status, llms: llmsOk, meta: metaTag || null, xRobots: xRobots || null, signals: R.signals, bots, plain: L } };
}

// ----- pauta de la competencia (Biblioteca de anuncios de Meta). Apagado hasta que haya token. -----
async function doPauta(j: any) {
  if (!META_TOKEN) return { usd: 0, out: { off: true } };
  const cc = iso(j.pais); if (!cc) return { usd: 0, out: { error: "País sin código para Meta" } };
  const comps = (await listRaw(`clients/${j.cid}/competitors`)).map((r: any) => r.data || {}).filter((k: any) => k.name && normC(k.country || j.pais) === normC(j.pais)).slice(0, 8);
  const rows: any[] = [];
  for (const k of comps) {
    const u = new URL(`https://graph.facebook.com/${META_V}/ads_archive`);
    u.searchParams.set("search_terms", k.name); u.searchParams.set("ad_reached_countries", JSON.stringify([cc])); u.searchParams.set("ad_active_status", "ACTIVE"); u.searchParams.set("ad_type", "ALL");
    u.searchParams.set("fields", "page_name,page_id,ad_delivery_start_time,ad_creative_bodies,ad_snapshot_url,publisher_platforms"); u.searchParams.set("limit", "25"); u.searchParams.set("access_token", META_TOKEN);
    try {
      const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); const d: any = await r.json().catch(() => ({}));
      if (!r.ok) { rows.push({ name: k.name, error: String(d?.error?.message || r.status).slice(0, 160) }); continue; }
      const ads = (d.data || []).filter((a: any) => norm(a.page_name).includes(norm(k.name)) || norm(k.name).includes(norm(a.page_name)));
      const starts = ads.map((a: any) => a.ad_delivery_start_time).filter(Boolean).sort();
      rows.push({ name: k.name, active: ads.length, since: starts[0] || null, sample: ads.slice(0, 3).map((a: any) => ({ page: a.page_name, start: a.ad_delivery_start_time, text: String((a.ad_creative_bodies || [])[0] || "").slice(0, 200), url: a.ad_snapshot_url })) });
    } catch (e: any) { rows.push({ name: k.name, error: String(e?.message || e).slice(0, 160) }); }
  }
  return { usd: 0, out: { rows } };
}

// ----- saldo de cada IA: una pregunta mínima por noche; si se acabó el saldo, aviso en el inicio de la admin -----
async function alertAI(provider: string, msg: string | null, why?: string) {
  const a: any = (await getDoc("nightly/alerts")) || {}; a.providers = a.providers || {};
  a.providers[provider] = msg === null ? { ok: true, at: Date.now() } : { ok: false, why: why || (BILL.test(msg) ? "saldo" : BADKEY.test(msg) ? "clave" : "error"), msg: msg.slice(0, 200), at: Date.now() };
  await put("nightly/alerts", a);
}
async function doSaldo() {
  const K = (n: string) => (Deno.env.get(n) || "").trim();
  const tests: Record<string, () => Promise<Response>> = {};
  if (K("ANTHROPIC_API_KEY")) tests.Claude = () => fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": Deno.env.get("BL_API_VERSION") || "2026-10-21", "content-type": "application/json", "x-api-key": K("ANTHROPIC_API_KEY") }, body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 16, messages: [{ role: "user", content: "ok" }] }), signal: AbortSignal.timeout(30000) });
  if (K("OPENAI_API_KEY")) tests.ChatGPT = () => fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${K("OPENAI_API_KEY")}` }, body: JSON.stringify({ model: okModel(Deno.env.get("BL_OPENAI_MODEL")), input: "ok", max_output_tokens: 16 }), signal: AbortSignal.timeout(30000) });
  if (K("GEMINI_API_KEY")) tests.Gemini = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${Deno.env.get("GEMINI_MODEL") || "gemini-flash-latest"}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": K("GEMINI_API_KEY") }, body: JSON.stringify({ contents: [{ parts: [{ text: "ok" }] }], generationConfig: { maxOutputTokens: 8 } }), signal: AbortSignal.timeout(30000) });
  if (K("PERPLEXITY_API_KEY")) tests.Perplexity = () => fetch("https://api.perplexity.ai/v1/agent", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${K("PERPLEXITY_API_KEY")}` }, body: JSON.stringify({ effort: "fast", input: "ok" }), signal: AbortSignal.timeout(30000) });
  const out: Record<string, any> = {};
  for (const [p, t] of Object.entries(tests)) {
    try {
      const r = await t(); const body = (await r.text()).slice(0, 600);
      if (r.ok || (r.status === 429 && !BILL.test(body))) { out[p] = "ok"; await alertAI(p, null); }
      else { out[p] = r.status; await alertAI(p, `${p} ${r.status}: ${body}`, BILL.test(body) || r.status === 402 ? "saldo" : r.status === 401 || r.status === 403 ? "clave" : "error"); }
    } catch (e: any) { out[p] = "sin respuesta"; await alertAI(p, `${p}: ${String(e?.message || e)}`, "error"); }
  }
  const a: any = (await getDoc("nightly/alerts")) || {}; a.checked = Date.now(); await put("nightly/alerts", a);
  return { usd: 0.01, out };
}

// ---------- 3) informe de la marca y mediciones cifradas ----------
async function saveGeo(day: string, cid: string, pais: string, engine: string) {
  const parts = (await listRaw(`nightly/${day}`)).map((r: any) => r.data).filter((x: any) => x.kind === "geo" && x.cid === cid && normC(x.pais) === normC(pais) && x.engine === engine);
  if (!parts.length || parts.some((x: any) => x.st === "pending" || x.st === "running")) return;
  const results = parts.sort((a: any, b: any) => a.part - b.part).flatMap((x: any) => x.st === "done" ? (x.out?.results || []) : (x.prompts || []).map((p: string) => ({ prompt: p, ranking: [], brandPos: 0, error: x.err || "No se midió" })));
  if (!results.some((r: any) => !r.error)) return;
  const k = await brandKey(cid); if (!k) return;
  const createdAt = Date.now(), path = `clients/${cid}/geo/auto-${day}-${slug(pais)}-${ENGINE_ID[engine]}`;
  const row = { engine, country: pais, results, createdAt, createdBy: "auto", source: "nightly", model: parts[0].out?.model || "", usd: r4(parts.reduce((t: number, x: any) => t + (x.usd || 0), 0)) };
  await put(path, { e: await enc(k, row, `clients/${cid}/geo`), createdAt });
}
async function report(day: string, cid: string) {
  const all = (await listRaw(`nightly/${day}`)).map((r: any) => r.data).filter((x: any) => x.cid === cid);
  if (all.some((x: any) => x.st === "pending" || x.st === "running")) return false;
  if (cid.startsWith("_")) return false;
  const k = await brandKey(cid); if (!k) return false;
  const b: any = await brand(cid);
  const prev: any = await (async () => { const raw = await getDoc(`clients/${cid}/docs/nightly`); try { return raw?.e ? await dec(k, raw.e, `clients/${cid}/docs`) : null; } catch (_) { return null; } })();
  const countries: Record<string, any> = {};
  for (const pais of b.countries) {
    const J = all.filter((x: any) => normC(x.pais) === normC(pais));
    const geo: Record<string, any> = {};
    for (const e of Object.keys(KEYS)) {
      const G = J.filter((x: any) => x.kind === "geo" && x.engine === e); if (!G.length) continue;
      const res = G.filter((x: any) => x.st === "done").flatMap((x: any) => x.out?.results || []).filter((r: any) => !r.error);
      const pos = res.map((r: any) => r.brandPos).filter((p: number) => p > 0);
      geo[e] = G.every((x: any) => x.st === "manana") ? { later: true } : G.some((x: any) => x.st === "tope") && !res.length ? { cap: true } : { asked: res.length, shown: pos.length, best: pos.length ? Math.min(...pos) : 0, failed: G.filter((x: any) => x.st === "error").length };
    }
    const rv = J.find((x: any) => x.kind === "rivales"), pa = J.find((x: any) => x.kind === "pauta");
    const ran = J.some((x: any) => x.st === "done" && (x.kind === "geo" || x.kind === "rivales"));
    const now = { day, prompts: b.promptsOf(pais).length, geo, rivales: rv ? (rv.st === "done" ? { nuevos: rv.out.nuevos, revisados: rv.out.revisados, ya: rv.out.ya } : { st: rv.st, err: rv.err || null }) : null };
    const old = Object.entries(prev?.countries || {}).find(([p]) => normC(p) === normC(pais))?.[1] as any;
    // lo que se revisó en otra noche se conserva (los primeros informes no guardaban la fecha por país)
    const oldDay = old?.day || (old && Object.values(old.geo || {}).some((g: any) => g?.asked) ? prev?.day : null);
    const base = ran ? now : oldDay ? { ...old, day: oldDay } : { ...now, day: null, pending: true };
    countries[pais] = { ...base, next: base.day ? new Date(Date.parse(base.day) + EVERY * 864e5).toISOString().slice(0, 10) : null, pauta: pa ? (pa.st === "done" ? { ...pa.out, day } : { st: pa.st, err: pa.err || null }) : (base.pauta || { off: true }) };
  }
  const sitio = all.find((x: any) => x.kind === "sitio");
  const usd = r4(all.reduce((t: number, x: any) => t + (x.usd || 0), 0));
  const history = [{ day, usd }, ...((prev?.history || []).filter((h: any) => h.day !== day))].slice(0, 30);
  const doc = { day, at: Date.now(), usd, cap: Number(((await getDoc(`nightly/${day}`)) || {}).cap) || MAX_USD, countries, sitio: sitio?.st === "done" ? { ...sitio.out, day } : prev?.sitio || (sitio ? { st: sitio.st, err: sitio.err || null } : null), every: EVERY, ads: META_TOKEN ? "on" : "off", engines: KEYS, history };
  await put(`clients/${cid}/docs/nightly`, { e: await enc(k, doc, `clients/${cid}/docs`) });
  return true;
}

async function claim(day: string) {
  const now = Date.now(); const CAP = Number(((await getDoc(`nightly/${day}`)) || {}).cap) || MAX_USD;
  // trabajos ya en la lista de esta noche de una marca que se puso en pausa: no se corren ni se marcan
  // (quedan pendientes, como estaban, para cuando se reanude)
  const enPausa = await marcasEnPausa();
  const rows = (await listRaw(`nightly/${day}`)).map((r: any) => ({ path: r.path, d: r.data }));
  // trabajos que quedaron colgados (la llamada se cortó): se reintentan una vez
  for (const r of rows) if (r.d.st === "running" && now - (r.d.at || 0) > 5 * 60e3) { r.d.st = r.d.tries >= 2 ? "error" : "pending"; if (r.d.st === "error") r.d.err = "La llamada se cortó dos veces."; await put(r.path, r.d); }
  const spent = rows.reduce((t, r) => t + (r.d.usd || 0), 0) + rows.filter((r) => r.d.st === "running").reduce((t, r) => t + (r.d.est || 0), 0);
  // Perplexity (cuenta nueva, pocos pedidos por minuto): uno a la vez y un minuto de pausa entre trabajos
  const isP = (d: any) => d.kind === "rivales" || d.engine === "Perplexity";
  const lastP = Math.max(0, ...rows.filter((r) => isP(r.d)).map((r) => Number(r.d.done || r.d.fin || 0)));
  const pplxBusy = rows.some((r) => r.d.st === "running" && isP(r.d)) || now - lastP < Number(Deno.env.get("BL_PPLX_GAP_MS") || 20e3);
  for (const r of rows) {
    if (r.d.st !== "pending") continue;
    if (enPausa.has(r.d.cid)) continue; // marca en pausa: no se llama a ninguna API para ella
    if (pplxBusy && (r.d.kind === "rivales" || r.d.engine === "Perplexity")) continue; // Perplexity: de una en una
    if ((r.d.est || 0) > 0 && spent + r.d.est > CAP * 1.15) { r.d.st = "tope"; await put(r.path, r.d); continue; }
    const next = { ...r.d, st: "running", at: now, tries: (r.d.tries || 0) + 1 };
    const { data } = await db.from("docs").update({ data: next, updated_at: new Date().toISOString() }).eq("path", r.path).eq("data->>st", "pending").select("path");
    if (data && data.length) return { path: r.path, job: next };
  }
  return null;
}
async function learn(job: any, usd: number) {
  const k = job.kind === "geo" ? "geo:" + job.engine : job.kind; if (!EST[k]) return;
  const c = await costAvg(); const n = job.kind === "geo" ? job.prompts.length : 1;
  const cur = c[k] || { n: 0, usd: 0 }; c[k] = { n: Math.min(cur.n, 200) + n, usd: r4(Math.min(cur.n, 200) * (cur.n ? cur.usd / cur.n : 0) + usd) };
  await put("nightly/costs", c);
}
async function work(day: string) {
  const c = await claim(day);
  if (!c) {
    const rows = (await listRaw(`nightly/${day}`)).map((r: any) => r.data);
    // lo pendiente de marcas en pausa no frena el cierre de la noche ni recibe informe
    const enPausa = await marcasEnPausa();
    const left = rows.filter((x: any) => (x.st === "pending" || x.st === "running") && !enPausa.has(x.cid)).length;
    const meta = (await getDoc(`nightly/${day}`)) || {};
    if (!left && !meta.final) { for (const cid of [...new Set(rows.map((x: any) => x.cid))] as string[]) if (!enPausa.has(cid)) await report(day, cid); await put(`nightly/${day}`, { ...meta, final: Date.now(), usd: r4(rows.reduce((t: number, x: any) => t + (x.usd || 0), 0)) }); }
    return { done: true, left };
  }
  const { path, job } = c;
  try {
    const r = job.kind === "geo" ? await doGeo(job) : job.kind === "rivales" ? await doRivales(job) : job.kind === "sitio" ? await doSitio(job) : job.kind === "saldo" ? await doSaldo() : await doPauta(job);
    await put(path, { ...job, st: "done", usd: r4(r.usd), out: r.out, done: Date.now() });
    if (job.kind === "geo" || job.kind === "rivales" || job.kind === "sitio") { const st = (await getDoc("nightly/state")) || { last: {} }; st.last = st.last || {}; st.last[job.kind === "sitio" ? `${job.cid}|web` : `${job.cid}|${normC(job.pais)}`] = day; await put("nightly/state", st); }
    if (r.usd) await learn(job, r.usd);
  } catch (e: any) {
    const msg = String(e?.message || e).slice(0, 200);
    if (BILL.test(msg) || BADKEY.test(msg)) await alertAI(/^Claude /.test(msg) ? "Claude" : job.kind === "rivales" ? "Perplexity" : job.engine || "Perplexity", msg);
    // «vuelva más tarde» (429) no cuenta como intento fallido: se reintenta hasta 6 veces en la noche
    const busy = /\b429\b|rate limit/i.test(msg), r429 = (job.r429 || 0) + (busy ? 1 : 0);
    const again = busy ? r429 < 6 : job.tries < 2 && !/sin_clave|Falta la clave|no_granted/i.test(msg);
    await put(path, { ...job, st: again ? "pending" : "error", err: msg, fin: Date.now(), r429, tries: busy ? job.tries - 1 : job.tries });
  }
  if (job.kind === "geo") await saveGeo(day, job.cid, job.pais, job.engine);
  await report(day, job.cid);
  return { did: job.id, kind: job.kind };
}

Deno.serve(async (req) => {
  if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return json({ error: "no autorizado" }, 401);
  const u = new URL(req.url), mode = u.searchParams.get("mode") || "work", force = u.searchParams.get("force") === "1";
  const cid = u.searchParams.get("cid") || undefined;
  try {
    const d = gt(), day = u.searchParams.get("day") || dayKey();
    if (!force && d.getUTCHours() >= 6) return json({ done: true, why: "fuera de horario (00:00 a 05:59 de Guatemala)" });
    // marca en pausa: cualquier modo que actúe sobre una sola marca se rechaza (solo la llaman la admin y el reloj)
    if (cid && (await marcaEnPausa(cid))) return json({ ok: false, code: "paused", error: PAUSA_ADMIN }, 423);
    // comprobación: abre el informe cifrado de una marca con su llave, como lo hará la app, y devuelve un resumen
    if (mode === "informe" && cid) { const k = await brandKey(cid); const raw = await getDoc(`clients/${cid}/docs/nightly`); if (!k || !raw?.e) return json({ ok: false, why: "sin informe o sin llave" });
      const r = await dec(k, raw.e, `clients/${cid}/docs`); const geoDocs = (await listRaw(`clients/${cid}/geo`)).filter((x: any) => x.path.includes(`/auto-${r.day}-`));
      let opened = 0; for (const g of geoDocs) { try { await dec(k, g.data.e, `clients/${cid}/geo`); opened++; } catch (_) { /* no abrió */ } }
      return json({ ok: true, day: r.day, usd: r.usd, cap: r.cap, geoDocs: geoDocs.length, geoOpened: opened, countries: Object.fromEntries(Object.entries(r.countries).map(([p, x]: any) => [p, { geo: x.geo, nuevos: (x.rivales?.nuevos || []).map((n: any) => n.nombre), rivales: x.rivales?.st || "ok" }])), sitio: r.sitio?.plain || r.sitio, ads: r.ads }); }
    if (mode === "estado") { const m = await getDoc(`nightly/${day}`); const rows = (await listRaw(`nightly/${day}`)).map((r: any) => r.data); const by: Record<string, number> = {}; rows.forEach((x: any) => { by[x.st] = (by[x.st] || 0) + 1; }); return json({ day, plan: m, by, usd: r4(rows.reduce((t: number, x: any) => t + (x.usd || 0), 0)), errors: rows.filter((x: any) => x.st === "error").map((x: any) => ({ id: x.id, err: x.err })) }); }
    const cap = force && Number(u.searchParams.get("cap")) > 0 ? Number(u.searchParams.get("cap")) : MAX_USD;
    // «ahora» (solo con force, lo llama la dirección o el equipo): mide ya las marcas indicadas en todos sus países,
    // aunque no les toque; respeta Demo y pausa porque usa el mismo plan.
    const fresh = new Set((u.searchParams.get("fresh") || "").split(",").map((x) => x.trim()).filter(Boolean));
    if (mode === "ahora" && force) return json(await plan(day, undefined, u.searchParams.get("dry") === "1", cap, fresh));
    // respaldo a mano de una IA sin saldo: guarda las respuestas reales que se copiaron de su página (ventana privada)
    // como una medición más de esa IA; la marca la ve igual que las demás. La marca interna «manual» solo la ve la dirección.
    if (mode === "manual" && cid) {
      const b: any = await req.json().catch(() => ({})); const B: any = await brand(cid); if (!B || B.locked) return json({ ok: false, why: "sin llave" });
      const pais = String(b.pais || B.countries[0]), engine = ["Gemini", "ChatGPT", "Claude", "Perplexity"].includes(b.engine) ? b.engine : "Gemini";
      const d = await fn("bl-geo", { mode: "manual", cid, engine: ENGINE_ID[engine], brand: B.name, answers: b.answers || [] });
      const k = await brandKey(cid); if (!k) return json({ ok: false, why: "sin llave" });
      const createdAt = Date.now(), path = `clients/${cid}/geo/manual-${day}-${slug(pais)}-${ENGINE_ID[engine]}`;
      const row = { engine, country: pais, results: d.results || [], createdAt, createdBy: "auto", source: "manual", via: "manual", model: "" };
      await put(path, { e: await enc(k, row, `clients/${cid}/geo`), createdAt });
      return json({ ok: true, path, n: (d.results || []).length, shown: (d.results || []).filter((r: any) => r.brandPos > 0).length, ranks: (d.results || []).map((r: any) => (r.ranking || []).slice(0, 4)) });
    }
    if (mode === "plan" || !(await getDoc(`nightly/${day}`))) { const p = await plan(day, cid, u.searchParams.get("dry") === "1", cap, fresh); if (mode === "plan") return json(p); }
    return json(await work(day));
  } catch (e: any) { return json({ ok: false, error: String(e?.message || e).slice(0, 300) }, 500); }
});
