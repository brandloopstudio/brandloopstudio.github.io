// Brandloop · Escucha social automática por marca y país.
// Cuando la marca elige sus países (y luego cada semana desde bl-nightly), busca lo que se publicó sobre ella:
//   1) prensa y sitios: Google Noticias por país y por tramos de un mes;
//   2) redes sociales: búsqueda pública con Claude (solo enlaces de Facebook, Instagram, TikTok, X, LinkedIn y YouTube);
// quita el ruido (homónimos, otros países, repetidas, fuera de fecha), clasifica cada mención con Claude
// (sentimiento, riesgo, tema, país) y saca hallazgos y recomendaciones que solo citan menciones reales.
// Guarda todo cifrado con la llave de la marca en clients/{cid}/docs/escucha; la app lo muestra como tablero.
// Regla de Brandloop: nada inventado. Cada mención tiene enlace y fecha; lo que no se pudo revisar se dice.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { crearRevision } from "../_shared/revision.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const A_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const C_MODEL = Deno.env.get("BL_ESCUCHA_MODEL") || "claude-haiku-5-5";          // clasificar: muchas menciones, barato
const R_MODEL = Deno.env.get("BL_ESCUCHA_REDES_MODEL") || "claude-sonnet-5-5";   // buscar en redes con web_search
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const PRIMERA_DIAS = Number(Deno.env.get("BL_ESCUCHA_PRIMERA_DIAS") || 183);    // la primera vez: seis meses
const ESPERA_H = Number(Deno.env.get("BL_ESCUCHA_ESPERA_H") || 6);              // una corrida pedida desde la app cada 6 h
const REDES = (Deno.env.get("BL_ESCUCHA_REDES") || "1") !== "0";
const PRICE: Record<string, number> = { x_in: 0.1, x_out: 0.5, r_in: 2, r_out: 10, search: 0.01, ...JSON.parse(Deno.env.get("BL_PRICES") || "{}") };
const usd = (tin: number, tout: number, pin: number, pout: number) => ((Number(tin) || 0) * pin + (Number(tout) || 0) * pout) / 1e6;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "") => json({ error: { code, message } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const norm = (x: unknown) => String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const normC = (x: unknown) => norm(String(x || "").split(/[(,;]/)[0]).trim();
const dkey = (d: Date) => d.toISOString().slice(0, 10);
const gtNow = () => new Date(Date.now() - 6 * 3600e3);

const PAIS: Record<string, { iso: string; nombre: string; tld: string; medios: string[]; palabras: string[] }> = {
  "guatemala": { iso: "GT", nombre: "Guatemala", tld: ".gt", medios: ["prensalibre.com", "soy502.com", "republica.gt", "lahora.gt", "elperiodico.com.gt", "publinews.gt", "emisorasunidas.com", "chapintv.com", "agn.gt", "guatevision.com"], palabras: ["guatemala", "guatemalteco", "chapin"] },
  "el salvador": { iso: "SV", nombre: "El Salvador", tld: ".sv", medios: ["laprensagrafica.com", "elsalvador.com", "diarioelmundo.com.sv", "elfaro.net"], palabras: ["el salvador", "salvadoreno", "san salvador"] },
  "honduras": { iso: "HN", nombre: "Honduras", tld: ".hn", medios: ["laprensa.hn", "elheraldo.hn", "latribuna.hn", "proceso.hn"], palabras: ["honduras", "hondureno", "tegucigalpa", "san pedro sula"] },
  "nicaragua": { iso: "NI", nombre: "Nicaragua", tld: ".ni", medios: ["laprensani.com", "confidencial.digital", "despacho505.com"], palabras: ["nicaragua", "nicaraguense", "managua"] },
  "costa rica": { iso: "CR", nombre: "Costa Rica", tld: ".cr", medios: ["nacion.com", "crhoy.com", "elfinancierocr.com", "teletica.com", "larepublica.net"], palabras: ["costa rica", "costarricense", "tico", "san jose"] },
  "panama": { iso: "PA", nombre: "Panamá", tld: ".pa", medios: ["prensa.com", "laestrella.com.pa", "critica.com.pa", "tvn-2.com", "telemetro.com", "panamaamerica.com.pa", "ensegundos.com.pa", "metrolibre.com", "eco.tv"], palabras: ["panama", "panameno"] },
  "mexico": { iso: "MX", nombre: "México", tld: ".mx", medios: [], palabras: ["mexico", "mexicano"] },
  "estados unidos": { iso: "US", nombre: "Estados Unidos", tld: "", medios: [], palabras: ["estados unidos", "eeuu", "ee. uu."] },
  "colombia": { iso: "CO", nombre: "Colombia", tld: ".co", medios: [], palabras: ["colombia", "colombiano"] },
  "republica dominicana": { iso: "DO", nombre: "República Dominicana", tld: ".do", medios: [], palabras: ["republica dominicana", "dominicano", "santo domingo"] },
};
const REDES_DOM: [string, string][] = [["facebook.com", "facebook"], ["fb.watch", "facebook"], ["instagram.com", "instagram"], ["tiktok.com", "tiktok"], ["x.com", "x"], ["twitter.com", "x"], ["linkedin.com", "linkedin"], ["youtube.com", "youtube"], ["youtu.be", "youtube"]];

// ---------- base y cifrado (igual que bl-nightly) ----------
async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw new Error(error.message); }
// Cliente nuevo en revisión (bl-alta): el tablero queda en alta/<cid>/borrador hasta que Luisa lo aprueba.
const REVISION = crearRevision({ get: getDoc, put, list: async (parent) => ((await db.from("docs").select("path,data").eq("parent", parent)).data || []) as any }, "escucha");
const te = new TextEncoder(), td = new TextDecoder();
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(u: Uint8Array) { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, Array.from(u.subarray(i, i + 0x8000))); return btoa(s); }
let PRIV: CryptoKey | null = null;
async function brandKey(cid: string) {
  if (!PRIV) { const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(); const jwk = data?.data?.priv; if (!jwk) return null; PRIV = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]); }
  const w = ((await getDoc("vault/agentkeys")) || {})[cid]?.w; if (!w) return null;
  const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, PRIV!, ub64(w)));
  return await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}
async function dec(k: CryptoKey, s: string, aad: string) { const u = ub64(s); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: te.encode(aad) }, k, u.slice(12)))); }
async function enc(k: CryptoKey, o: unknown, aad: string) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(o)))); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out); }
const AAD = (cid: string) => `clients/${cid}/docs`; // mismo AAD que usa la app para los docs secretos

async function marca(cid: string) {
  const raw = await getDoc(`clients/${cid}`); if (!raw) return null;
  const k = await brandKey(cid); let priv: any = {};
  if (raw.e) { if (!k) return { locked: true }; try { priv = await dec(k, raw.e, `clients/${cid}`); } catch (_) { return { locked: true }; } }
  const c: any = { ...raw, ...priv };
  const countries = (Array.isArray(c.countries) && c.countries.length ? c.countries : [String(c.country || "Guatemala")]).map((p: string) => String(p).split(/[(,;]/)[0].trim());
  const esc = c.escucha || {}; // ajustes opcionales de la marca: otros nombres, palabras a excluir, cuentas propias
  return { key: k, name: String(c.name || cid), website: String(c.website || ""), industry: String(c.industry || ""), countries,
    claves: [String(c.name || cid), ...(Array.isArray(esc.claves) ? esc.claves : [])].map(String).filter(Boolean),
    excluir: (Array.isArray(esc.excluir) ? esc.excluir : []).map((x: string) => norm(x)).filter(Boolean),
    propias: (Array.isArray(esc.propias) ? esc.propias : []).map((x: string) => norm(x)).filter(Boolean) };
}
async function marcaEnPausa(cid: string) { try { return (await getDoc(`pauses/${cid}`))?.paused === true; } catch (_) { return false; } }

async function member(req: Request) {
  if (AGENT_KEY && req.headers.get("x-agent-key") === AGENT_KEY) return { uname: "auto", role: "admin", brands: [], auto: true };
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
const puede = (m: any, cid: string) => m.auto || m.role === "admin" || (Array.isArray(m.brands) && m.brands.includes(cid));

// ---------- 1) prensa y sitios: Google Noticias ----------
function tramos(desde: Date, hasta: Date) {
  const out: [Date, Date][] = []; let ini = new Date(desde);
  while (ini <= hasta) { const fin = new Date(Math.min(hasta.getTime(), Date.UTC(ini.getUTCFullYear(), ini.getUTCMonth() + 1, 0))); out.push([ini, fin]); ini = new Date(fin.getTime() + 864e5); }
  return out;
}
const unx = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const tag = (it: string, t: string) => { const m = it.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`)); return m ? unx(m[1]) : ""; };
async function noticias(q: string, gl: string) {
  const url = "https://news.google.com/rss/search?" + new URLSearchParams({ q, hl: "es-419", gl, ceid: gl + ":es-419" });
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" }, signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (r && r.ok) {
      const xml = await r.text();
      return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
        const it = m[1], src = it.match(/<source url="([^"]*)">([\s\S]*?)<\/source>/);
        const titulo = tag(it, "title"), medio = src ? unx(src[2]) : "";
        return { url: tag(it, "link"), titulo: medio && titulo.endsWith(" - " + medio) ? titulo.slice(0, -(medio.length + 3)) : titulo, medio, url_fuente: src ? src[1] : "", fecha: dkey(new Date(tag(it, "pubDate") || 0)), consulta: q };
      });
    }
    if (r && r.status !== 429 && r.status !== 503) return [];
    await sleep(8000 * (i + 1)); // Google pide bajar el ritmo
  }
  return [];
}

function paisesDe(m: any, brand: any) {
  const dom = norm(m.url_fuente || m.url), txt = norm(`${m.titulo} ${m.texto || ""}`), out = new Set<string>();
  for (const p of brand.countries) { const P = PAIS[normC(p)]; if (!P) continue;
    if (P.medios.some((d) => dom.includes(d)) || (P.tld && new RegExp(`\\${P.tld}(/|$)`).test(dom.replace(/^https?:\/\//, "").split("/")[0] + "/")) || P.palabras.some((w) => txt.includes(w))) out.add(P.iso); }
  return [...out];
}
const nombreEn = (txt: string, claves: string[]) => claves.some((k) => new RegExp(`(^|[^a-z0-9])${norm(k).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(norm(txt)));

// ---------- 2) redes sociales: búsqueda pública con Claude ----------
async function anthropic(body: unknown, ms = 120000) {
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": API_VERSION, "content-type": "application/json", "x-api-key": A_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Claude ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  return d;
}
const textOf = (d: any) => (d.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
const jsonOf = (t: string) => { try { return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch { return null; } };
async function redes(brand: any, desde: string, hasta: string) {
  const d = await anthropic({
    model: R_MODEL, max_tokens: 4000, output_config: { effort: "low" },
    tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 6 }],
    system: "Buscas publicaciones públicas en redes sociales que nombran a una empresa. Solo cuentan enlaces de facebook.com, instagram.com, tiktok.com, x.com, twitter.com, linkedin.com (publicaciones o páginas de empresa, nunca perfiles personales /in/) y youtube.com. Cada elemento debe tener el enlace exacto que encontraste, la fecha de publicación que se ve en el resultado (AAAA-MM-DD) y el texto tal cual. Si no ves la fecha, no lo incluyas. No incluyas publicaciones de las cuentas de la propia empresa. No inventes nada: si no encuentras, devuelve la lista vacía. Responde solo JSON: {\"items\":[{\"url\":\"\",\"fecha\":\"\",\"autor\":\"\",\"texto\":\"\",\"es_comentario\":false}]}",
    messages: [{ role: "user", content: `Empresa: ${brand.name}${brand.industry ? ` (${brand.industry})` : ""}${brand.website ? `, sitio ${brand.website}` : ""}. Países: ${brand.countries.join(", ")}. Periodo: ${desde} a ${hasta}. Busca qué dicen de ella en redes sociales en esos países.` }],
  }, 140000);
  const j = jsonOf(textOf(d)) || {}, u = d.usage || {};
  const cost = usd(u.input_tokens, u.output_tokens, PRICE.r_in, PRICE.r_out) + (Number(u.server_tool_use?.web_search_requests) || 0) * PRICE.search;
  const items = (Array.isArray(j.items) ? j.items : []).filter((x: any) => /^https?:\/\//.test(x?.url || "") && /^\d{4}-\d{2}-\d{2}$/.test(x?.fecha || "") && !/linkedin\.com\/in\//.test(x.url))
    .map((x: any) => ({ url: String(x.url), fecha: x.fecha, titulo: "", texto: String(x.texto || "").slice(0, 600), medio: String(x.autor || ""), canal: (REDES_DOM.find(([dm]) => norm(x.url).includes(dm)) || [])[1], formato: x.es_comentario ? "comentario" : "publicacion", consulta: "búsqueda pública en redes" }))
    .filter((x: any) => x.canal);
  return { items, cost };
}

// ---------- 3) clasificar con Claude ----------
const CLS = { type: "object", additionalProperties: false, required: ["r"], properties: { r: { type: "array", items: { type: "object", additionalProperties: false,
  required: ["i", "es_marca", "pais", "sentimiento", "riesgo", "asunto", "emocion", "resumen"],
  properties: { i: { type: "integer" }, es_marca: { type: "boolean" }, pais: { type: "string" }, sentimiento: { type: "string", enum: ["positivo", "neutral", "mixto", "negativo"] }, riesgo: { type: "string", enum: ["bajo", "medio", "alto"] }, asunto: { type: "string" }, emocion: { type: "string" }, resumen: { type: "string" } } } } } };
async function clasificar(brand: any, lote: any[]) {
  const d = await anthropic({
    model: C_MODEL, max_tokens: 8000, output_config: { format: { type: "json_schema", schema: CLS } },
    system: `Clasificas menciones públicas de la empresa «${brand.name}»${brand.industry ? `, del sector ${brand.industry}` : ""}${brand.website ? ` (${brand.website})` : ""}, que opera en ${brand.countries.join(", ")}. Para cada mención: es_marca = true solo si habla de esa empresa (no de otra con nombre parecido, ni de otro sector). pais = código ISO de dos letras del país del que trata, o "" si no se sabe. sentimiento hacia la empresa. riesgo para su reputación. asunto: de qué trata en 3 a 6 palabras, iguales para menciones del mismo hecho. emocion: una palabra (confianza, interés, enojo, miedo, desconfianza, tristeza, alegría). resumen: una línea con lo que dice el texto, sin agregar nada.`,
    messages: [{ role: "user", content: lote.map((m, i) => `${i}. [${m.fecha}] ${m.medio || ""} ${m.url_fuente || m.url}\n${m.titulo} ${m.texto || ""}`.slice(0, 700)).join("\n\n") }],
  }, 120000);
  const j = jsonOf(textOf(d)) || { r: [] }, u = d.usage || {};
  return { r: j.r || [], cost: usd(u.input_tokens, u.output_tokens, PRICE.x_in, PRICE.x_out) };
}
const SINT = { type: "object", additionalProperties: false, required: ["hallazgos", "recomendaciones"], properties: {
  hallazgos: { type: "array", items: { type: "object", additionalProperties: false, required: ["titulo", "detalle", "evidencia"], properties: { titulo: { type: "string" }, detalle: { type: "string" }, evidencia: { type: "array", items: { type: "string" } } } } },
  recomendaciones: { type: "array", items: { type: "object", additionalProperties: false, required: ["texto", "estrategia", "evidencia"], properties: { texto: { type: "string" }, estrategia: { type: "string" }, evidencia: { type: "array", items: { type: "string" } } } } } } };
async function sintesis(brand: any, men: any[]) {
  if (!men.length) return { hallazgos: [], recomendaciones: [], cost: 0 };
  const d = await anthropic({
    model: C_MODEL, max_tokens: 3000, output_config: { format: { type: "json_schema", schema: SINT } },
    system: `Eres analista de reputación de «${brand.name}». Con la lista de menciones (id, fecha, país, sentimiento, tema, título) escribe de 3 a 5 hallazgos y de 2 a 4 recomendaciones. Cada título lleva el dato concreto (cuántas, cuándo, dónde), sin eslóganes. Solo afirmas lo que está en la lista y citas en evidencia los id exactos que lo respaldan. No nombres a ninguna IA ni herramienta.`,
    messages: [{ role: "user", content: men.slice(0, 250).map((m) => `${m.id} | ${m.fecha} | ${m.paises.join(",") || "-"} | ${m.canal} | ${m.c.sentimiento} | riesgo ${m.c.riesgo} | ${m.c.asunto} | ${m.titulo || m.texto.slice(0, 120)}`).join("\n") }],
  }, 90000);
  const j = jsonOf(textOf(d)) || {}, u = d.usage || {}, ids = new Set(men.map((m) => m.id));
  const ok = (l: any[]) => (Array.isArray(l) ? l : []).map((x) => ({ ...x, evidencia: (x.evidencia || []).filter((e: string) => ids.has(e)) })).filter((x) => x.evidencia.length);
  return { hallazgos: ok(j.hallazgos).map((h: any) => ({ ...h, origen: "orgánico" })), recomendaciones: ok(j.recomendaciones).map((r: any) => ({ ...r, alerta: "" })), cost: usd(u.input_tokens, u.output_tokens, PRICE.x_in, PRICE.x_out) };
}

// ---------- 4) alertas por volumen, igual criterio que la herramienta ----------
function alertas(men: any[], hasta: string, paises: string[]) {
  const out: any[] = [], fin = new Date(hasta + "T00:00:00Z").getTime(), D = 864e5;
  for (const p of paises.map((x) => PAIS[normC(x)]?.iso).filter(Boolean)) {
    const de = men.filter((m) => m.paises.includes(p)), win = de.filter((m) => fin - Date.parse(m.fecha) < 7 * D), base = de.filter((m) => { const a = fin - Date.parse(m.fecha); return a >= 7 * D && a < 37 * D; });
    if (win.length < 3) continue;
    const pd = win.length / 7, pb = Math.max(base.length / 30, 1 / 30), neg = win.filter((m) => m.c.sentimiento === "negativo").length / win.length;
    const nivel = pd >= 3 * pb && neg >= 0.6 ? "crisis" : neg >= 0.5 ? "atencion" : pd >= 3 * pb ? "pico" : win.some((m) => m.c.riesgo === "alto") ? "seguimiento" : "";
    if (!nivel) continue;
    out.push({ id: `al-${p}`, nivel, tema: "marca", pais: p, ventana: `${dkey(new Date(fin - 6 * D))} a ${hasta}`, menciones_ventana: win.length, por_dia_ventana: Math.round(pd * 10) / 10, por_dia_base: Math.round(pb * 10) / 10, pct_negativas: Math.round(neg * 100), calidad_media: 90, fuentes_distintas: new Set(win.map((m) => m.medio)).size, evidencia: win.map((m) => ({ id: m.id })) });
  }
  return out;
}

const hash = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1", te.encode(s)))).slice(0, 4).map((b) => b.toString(16).padStart(2, "0")).join("");

// ---------- corrida completa ----------
async function correr(cid: string, b: any, prev: any) {
  const hoy = gtNow(), hasta = dkey(hoy);
  const desde = prev?.hasta ? dkey(new Date(Math.min(Date.parse(prev.hasta) - 3 * 864e5, hoy.getTime() - 14 * 864e5))) : dkey(new Date(hoy.getTime() - PRIMERA_DIAS * 864e5));
  let cost = 0; const crudo: any[] = [];
  // prensa y sitios: la marca sola y con el nombre de cada país; un tramo por mes la primera vez
  const tr = tramos(new Date(desde + "T00:00:00Z"), new Date(hasta + "T00:00:00Z"));
  for (const [t0, t1] of tr) for (const clave of b.claves.slice(0, 3)) for (const p of [null, ...b.countries]) {
    const P = p ? PAIS[normC(p)] : null;
    const q = `"${clave}"${P ? ` "${P.nombre}"` : ""} after:${dkey(t0)} before:${dkey(new Date(t1.getTime() + 864e5))}`;
    crudo.push(...(await noticias(q, P?.iso || "US")).map((x) => ({ ...x, canal: "prensa", formato: "articulo" })));
    await sleep(1200);
  }
  let redesOk = false;
  if (REDES && A_KEY) { try { const r = await redes(b, desde, hasta); crudo.push(...r.items); cost += r.cost; redesOk = true; } catch (_) { /* sin redes esta vez */ } }
  // filtro
  const motivos: Record<string, number> = {}, vistos = new Set((prev?.menciones || []).map((m: any) => m.url)), titulos = new Set<string>(), cand: any[] = [];
  const no = (k: string) => { motivos[k] = (motivos[k] || 0) + 1; };
  for (const m of crudo) {
    if (!m.url || !m.fecha) { no("sin enlace o sin fecha"); continue; }
    if (m.fecha < desde || m.fecha > hasta) { no("fuera del periodo"); continue; }
    const tk = norm(m.titulo || m.texto).slice(0, 90);
    if (vistos.has(m.url) || (tk && titulos.has(tk))) { no("repetida"); continue; }
    vistos.add(m.url); if (tk) titulos.add(tk);
    const txt = `${m.titulo} ${m.texto || ""}`;
    if (!nombreEn(txt, b.claves)) { no("no nombra a la marca"); continue; }
    if (b.excluir.some((x: string) => norm(txt).includes(x))) { no("excluido"); continue; }
    if (b.propias.some((x: string) => norm(m.url).includes(x))) { no("cuenta propia"); continue; }
    cand.push(m);
  }
  // clasificar en lotes de 40; Claude también descarta homónimos y otros países
  const nuevas: any[] = [], isos = new Set(b.countries.map((p: string) => PAIS[normC(p)]?.iso).filter(Boolean));
  for (let i = 0; i < cand.length; i += 40) {
    const lote = cand.slice(i, i + 40); const { r, cost: c } = await clasificar(b, lote); cost += c;
    for (const x of r) { const m = lote[x.i]; if (!m) continue;
      if (!x.es_marca) { no("otra empresa con el mismo nombre"); continue; }
      const paises = [...new Set([...paisesDe(m, b), ...(x.pais && isos.has(x.pais) ? [x.pais] : [])])];
      if (!paises.length) { no(x.pais && !isos.has(x.pais) ? "otro país" : "país sin confirmar"); continue; }
      nuevas.push({ id: "m" + await hash(m.url), fecha: m.fecha, titulo: m.titulo, texto: (m.texto || m.titulo || "").slice(0, 500), url: m.url, medio: m.medio, paises, origen: "organico", temas: ["marca"], calidad: 90, canal: m.canal, formato: m.formato, traza: `Google Noticias «${m.consulta}»`.replace("Google Noticias «búsqueda pública en redes»", "Búsqueda pública en redes"), imgs: [],
        c: { sentimiento: x.sentimiento, riesgo: x.riesgo, asunto: x.asunto, emocion: x.emocion, resumen: x.resumen, pilar: "fuera", estrategia: "", ironia: false, criterios: {} } });
    }
  }
  const corte = dkey(new Date(hoy.getTime() - 366 * 864e5));
  const menciones = [...nuevas, ...(prev?.menciones || [])].filter((m) => m.fecha >= corte).sort((a, z) => z.fecha.localeCompare(a.fecha));
  const s = await sintesis(b, menciones); cost += s.cost;
  const n = "Búsqueda pública.";
  const cobertura: Record<string, any> = { prensa: { estado: "revisado", nota: "Google Noticias por mes y por país" }, blog: { estado: "revisado", nota: "Google Noticias" } };
  for (const r of ["facebook", "instagram", "tiktok", "x", "linkedin", "youtube"]) cobertura[r] = redesOk ? { estado: "parcial", nota: n + (r === "linkedin" ? " Las publicaciones de la propia marca no cuentan como menciones." : " Los comentarios en las cuentas de la marca no entran en este corte.") } : { estado: "no_incluido", nota: "" };
  return { v: 1, at: Date.now(), desde: prev?.desde && prev.desde < desde ? prev.desde : desde, hasta, paises: b.countries.map((p: string) => PAIS[normC(p)]?.iso || p),
    marca: b.name, recogidas: (prev?.recogidas || 0) + crudo.length, descartadas: (prev?.descartadas || 0) + crudo.length - nuevas.length,
    motivos: Object.fromEntries(Object.entries(motivos).map(([k, v]) => [k, v + ((prev?.motivos || {})[k] || 0)])),
    canales: [["facebook", "Facebook", "red"], ["instagram", "Instagram", "red"], ["tiktok", "TikTok", "red"], ["x", "X (Twitter)", "red"], ["linkedin", "LinkedIn", "red"], ["youtube", "YouTube", "red"], ["prensa", "Prensa", "web"], ["blog", "Blogs y sitios", "web"], ["foro", "Foros", "web"], ["resenas", "Reseñas", "web"], ["ia", "Respuestas de IA", "ia"]].map(([id, nombre, grupo]) => ({ id, nombre, grupo })),
    formatos: { publicacion: "Publicación", comentario: "Comentario", articulo: "Artículo", resena: "Reseña", respuesta_ia: "Respuesta de IA", anuncio: "Anuncio" },
    cobertura, menciones, hallazgos: s.hallazgos, recomendaciones: s.recomendaciones, alertas: alertas(menciones, hasta, b.countries),
    usd: Math.round(((prev?.usd || 0) + cost) * 10000) / 10000, ultima: { nuevas: nuevas.length, recogidas: crudo.length, usd: Math.round(cost * 10000) / 10000 } };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = new URL(req.url), body = await req.json().catch(() => ({})), mode = String(body.mode || u.searchParams.get("mode") || "correr");
    let cid = String(body.cid || "");
    // Reloj del servidor (pg_cron, con la llave de los agentes): cada vez toma la marca que lleva más de 7 días
    // sin escucha (o nunca la tuvo), si no está en pausa ni apagada. Una marca por llamada para no pasarse de tiempo.
    if (mode === "semana") {
      if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return err("forbidden");
      const cids = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]);
      const st = Object.fromEntries(((await db.from("docs").select("path,data").like("path", "escucha/%")).data || []).map((r: any) => [r.path.split("/")[1], r.data]));
      const due = [];
      for (const c of cids) { const e: any = st[c] || {}; if (e.off || (e.corriendo && Date.now() - e.corriendo < 400e3) || (e.at && Date.now() - e.at < 7 * 864e5) || (e.errAt && Date.now() - e.errAt < 864e5)) continue; if (await marcaEnPausa(c)) continue; if ((await REVISION.altaDe(c))?.revision) continue; /* cliente nuevo: la primera corrida la pide bl-alta */ due.push([c, e.at || 0]); }
      due.sort((a: any, z: any) => a[1] - z[1]); if (!due.length) return json({ ok: true, nada: true });
      cid = String(due[0][0]);
    }
    if (!cid) return err("bad_request", "Falta la marca.");
    const m = await member(req); if (!m || !puede(m, cid)) return err("forbidden", "Sin acceso a esta marca.");
    if (await marcaEnPausa(cid)) return err("paused", m.role === "admin" ? "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla." : "Esta función no está disponible por ahora.");
    const est = (await getDoc(`escucha/${cid}`)) || {};
    if (mode === "estado") return json({ corriendo: !!est.corriendo && Date.now() - est.corriendo < 400e3, at: est.at || 0, nuevas: est.nuevas ?? null });
    if (!A_KEY) return err("config", "Falta configurar la clasificación.");
    const b: any = await marca(cid); if (!b) return err("not_found", "No existe la marca.");
    if (b.locked) return err("locked", "La marca no le ha dado su llave a los agentes.");
    if (est.off && !body.force) return json({ ok: true, apagada: true });
    if (!m.auto && !body.force && est.at && Date.now() - est.at < ESPERA_H * 3600e3) return json({ ok: true, reciente: true, at: est.at });
    if (est.corriendo && Date.now() - est.corriendo < 400e3) return json({ ok: true, corriendo: true });
    await put(`escucha/${cid}`, { ...est, corriendo: Date.now() });
    const path = `clients/${cid}/docs/escucha`, raw = await REVISION.getDoc(path);
    let prev: any = null; if (raw?.e) { try { prev = await dec(b.key, raw.e, AAD(cid)); } catch (_) { prev = null; } }
    // si cambiaron los países, se busca otra vez desde el inicio para los nuevos
    if (prev && b.countries.map((p: string) => PAIS[normC(p)]?.iso).some((p: string) => !prev.paises.includes(p))) prev = { ...prev, hasta: null };
    const tarea = (async () => {
      try {
        const out = await correr(cid, b, prev);
        await REVISION.put(path, { e: await enc(b.key, out, AAD(cid)) });
        await put(`escucha/${cid}`, { at: Date.now(), nuevas: out.ultima.nuevas, usd: out.ultima.usd, corriendo: 0 });
      } catch (e) { await put(`escucha/${cid}`, { ...est, corriendo: 0, error: String((e as Error).message).slice(0, 200), errAt: Date.now() }); }
    })();
    // @ts-ignore EdgeRuntime existe en Supabase: la búsqueda sigue después de responder
    if (typeof EdgeRuntime !== "undefined") { EdgeRuntime.waitUntil(tarea); return json({ ok: true, iniciada: true }); }
    await tarea; return json({ ok: true, terminada: true });
  } catch (e) { return err("error", String((e as Error).message).slice(0, 200)); }
});
