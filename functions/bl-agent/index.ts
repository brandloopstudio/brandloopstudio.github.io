// Brandloop · agente de investigación automática (lunes, miércoles y viernes, 5 a.m. Guatemala)
// Actualiza, marca por marca: tendencias del mercado y de redes, hashtags, competencia,
// eventos, asociaciones y auditoría web. Investiga con la API de Claude + búsqueda web.
// Cada llamada procesa UNA marca (la que tenga la investigación más vieja), para no pasar el tiempo límite.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { crearRevision } from "../_shared/revision.ts";
import { LI_RITMO, vozMarca } from "../_shared/voz.ts";
import { jsonrepair } from "npm:jsonrepair@3.8.0";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const KEY = (Deno.env.get("ANTHROPIC_API_KEY") || "").trim();
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const MODEL = Deno.env.get("BL_MODEL") || "claude-sonnet-5-5";
const SKIP = (Deno.env.get("BL_SKIP") || "paylink").split(",").map((s) => s.trim()).filter(Boolean);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const now = () => Date.now();
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");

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
async function marcasEnPausa(): Promise<Set<string>> {
  const { data } = await db.from("docs").select("path,data").like("path", "pauses/%");
  return new Set((data || []).filter((r: any) => r?.data?.paused === true).map((r: any) => String(r.path).slice(7)));
}
const PAUSA_ADMIN = "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla.";
const PAUSA_MARCA = "Esta función no está disponible por ahora.";
// respuesta cuando se pide una marca en pausa (quien llama es el cron o la admin)
const enPausa = (cid: string) => json({ ok: false, cid, code: "paused", error: PAUSA_ADMIN });

async function getRaw(path: string) {
  const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle();
  return data ? data.data : null;
}
async function putRaw(path: string, data: unknown) {
  const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() });
  if (error) throw error;
}

// ---------- Revisión de Luisa (bl-alta) ----------
// Mientras la marca es cliente nuevo en revisión, lo que escribe este agente para clients/<cid> queda en
// alta/<cid>/borrador y la marca no lo ve hasta que Luisa lo aprueba (ver ../_shared/revision.ts).
const REVISION = crearRevision({ get: getRaw, put: putRaw, list: async (parent) => ((await db.from("docs").select("path,data").eq("parent", parent)).data || []) as any }, "plan");
const altaDe = REVISION.altaDe;
const getDoc = REVISION.getDoc;
const put = REVISION.put;
const merge = REVISION.merge;
async function listCol(path: string) { return await REVISION.listCol(path); }

async function claude(prompt: string, maxUses = 10) {
  const body = JSON.stringify({
    model: MODEL,
    max_tokens: 16000,
    tools: [{ type: "web_search_20250305", name: "web_search", max_uses: maxUses }],
    messages: [{ role: "user", content: prompt }],
  });
  const base = { "anthropic-version": API_VERSION, "content-type": "application/json" };
  let r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { ...base, "x-api-key": KEY }, body });
  if (r.status === 401) {
    // algunas claves nuevas se mandan como "Authorization: Bearer"
    r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { ...base, authorization: `Bearer ${KEY}` }, body });
  }
  const d = await r.json();
  if (!r.ok) throw new Error(`${d?.error?.message || "Anthropic"} (${r.status}; clave ${KEY.slice(0, 10)}…, ${KEY.length} caracteres)`);
  const text = (d.content || []).filter((b: any) => b.type === "text").map((b: any) => b.text).join("\n");
  const m = text.match(/\{[\s\S]*\}$/m) || text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("La respuesta no trajo JSON");
  try {
    return JSON.parse(m[0]);
  } catch {
    // a veces vienen saltos de línea dentro de los textos: se limpian y se intenta otra vez
    try {
      return JSON.parse(m[0].replace(/[\u0000-\u001F]+/g, " "));
    } catch {
      // comillas o comas mal puestas en textos largos: se reparan
      return JSON.parse(jsonrepair(m[0]));
    }
  }
}

function brief(c: any) {
  return `Marca: ${c.name}\nSector: ${c.industry || "-"}\nPaís de su audiencia: ${c.country || "Guatemala"}\nSitio web: ${c.website || "-"}\nAudiencia: ${c.audience || "-"}\nNotas: ${String(c.notes || "").slice(0, 1200)}`;
}

async function research(cid: string) {
  const c = await clientOf(cid);
  if (!c || !c.name) throw new Error("marca sin datos públicos");
  const comps = await listCol(`clients/${cid}/competitors`);
  const events = await listCol(`clients/${cid}/events`);
  const today = new Date().toISOString().slice(0, 10);
  // Lu (22 dic): al cambiar de país en la app deben verse las tendencias de ese país, no solo las de Guatemala.
  const paises: string[] = (Array.isArray(c.countries) && c.countries.length ? c.countries : [String(c.country || "Guatemala").split(/[(,;]/)[0].trim()]).map((x: any) => String(x).trim()).filter(Boolean).slice(0, 4);
  const nS = paises.length > 1 ? 3 : 4, nR = paises.length > 1 ? 2 : 4;
  const prompt = `Eres el agente de investigación de Brandloop, una plataforma de marketing en Guatemala. Hoy es ${today}.
${brief(c)}${notasBloque(await notasLuisa(cid))}

Países donde la marca trabaja: ${paises.join(", ")}. Investiga cada país por separado: las tendencias de cada uno deben venir de fuentes de ese país.
Investiga en la web (varias búsquedas, prioriza lo publicado en los últimos 14 días y fuentes de su país y región). Abre su sitio web para entender qué vende.
Competidores que ya tenemos (no los repitas como nuevos): ${comps.map((x: any) => x.name).join("; ") || "ninguno"}.
Eventos que ya tenemos: ${events.map((x: any) => x.name).join("; ") || "ninguno"}.

Reglas: no inventes datos, cifras, eventos ni URLs; todo debe venir de una fuente que hayas visto. Parafrasea. Español.
Responde SOLO con un JSON con esta forma:
{"sector":[{"title","summary","why","idea","source","url","country"}] (${nS} por cada país de la lista; "country" es el nombre exacto del país tal como está en la lista),
 "social":[{"title","summary","why","idea","source","url","platform","country"}] (${nR} por cada país de la lista),
 "tags":{"es":[8-15 hashtags vistos en su nicho],"en":[8-15]},
 "newCompetitors":[{"name","type":"directa|indirecta","url","country","does":[2-4],"doesnt":[2-4],"channels":["Instagram","Facebook","LinkedIn","TikTok","YouTube","Web"],"channelsNote","opportunity"}] (0-4, solo importantes y reales),
 "events":[{"name","type","date":"YYYY-MM-DD","end","date_confirmed":true|false,"city","country","url","audience","why","play","cost"}] (próximos 12 meses, 0-6, solo nuevos o con datos actualizados; de cualquier país donde la marca pueda ganar algo, con "city" y "country" exactos o "city":"En línea". Además de eventos, busca oportunidades de negocio reales: en ese caso "type" empieza con "Rueda de negocios", "Misión comercial", "Convocatoria", "Licitación" o "Aceleradora", y en las tres últimas "date" es el día en que cierran),
 "summary":"1 frase con lo más importante para la marca esta semana"}`;
  const r = await claude(prompt);
  const t = now();
  const writes: Promise<unknown>[] = [];
  const paisDe = (x: any) => { const k = String(x?.country || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); return paises.find((p) => p.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() === k) || paises[0]; };
  const sec = (r.sector || []).slice(0, nS * paises.length), soc = (r.social || []).slice(0, nR * paises.length), nuevos = new Set<string>();
  sec.forEach((x: any, i: number) => { nuevos.add(`s${i + 1}`); writes.push(put(`clients/${cid}/trends/s${i + 1}`, { ...x, country: paisDe(x), kind: "sector", order: i + 1, updatedAt: t })); });
  soc.forEach((x: any, i: number) => { nuevos.add(`r${i + 1}`); writes.push(put(`clients/${cid}/trends/r${i + 1}`, { ...x, country: paisDe(x), kind: "social", order: 10 + i, updatedAt: t })); });
  // las de corridas anteriores que ya no vienen se retiran (la app no las muestra); las que tienen otro id (p. ej. la medición de IA) no se tocan
  if (sec.length || soc.length) for (const o of await listCol(`clients/${cid}/trends`)) { if (/^[sr]\d+$/.test(String(o.id)) && !nuevos.has(String(o.id)) && !o.retired) writes.push(put(`clients/${cid}/trends/${o.id}`, { ...o, retired: true, updatedAt: t })); }
  if (r.tags) writes.push(merge(`clients/${cid}`, { trendTags: r.tags }));
  let k = comps.reduce((m: number, x: any) => Math.max(m, Number(String(x.id).replace(/\D/g, "")) || 0), 0);
  const have = new Set(comps.map((x: any) => String(x.name || "").toLowerCase().replace(/[^a-z0-9]/g, "")));
  for (const x of (r.newCompetitors || []).slice(0, 4)) {
    const key = String(x.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!key || have.has(key)) continue;
    have.add(key);
    writes.push(put(`clients/${cid}/competitors/k${++k}`, { ...x, order: 100 + k, updatedAt: t, source: "investigacion" }));
  }
  let e = events.reduce((m: number, x: any) => Math.max(m, Number(String(x.id).replace(/\D/g, "")) || 0), 0);
  for (const x of (r.events || []).slice(0, 6)) {
    const old = events.find((y: any) => String(y.name || "").toLowerCase() === String(x.name || "").toLowerCase());
    if (old && old.source === "manual") continue;
    const path = old ? `clients/${cid}/events/${old.id}` : `clients/${cid}/events/e${++e}`;
    writes.push(put(path, { ...(old || {}), ...x, status: old?.status, estCost: old?.estCost, order: old?.order ?? e, updatedAt: t, source: "investigacion" }));
  }
  for (const x of events) if (x.date && x.date < today && !x.status && x.source !== "manual") writes.push(put(`clients/${cid}/events/${x.id}`, { ...x, status: "pasado" }));
  writes.push(put(`clients/${cid}/docs/research`, { ...((await getDoc(`clients/${cid}/docs/research`)) || {}), at: t, summary: r.summary || "", model: MODEL, error: null }));
  await Promise.all(writes);
  return { cid, summary: r.summary || "" };
}


// ---------- Llaves: el agente puede leer y guardar datos privados de cada marca, cifrados ----------
// La primera vez el agente crea su par de llaves. La privada queda en la tabla bl_agent_secret (sin acceso
// desde la app ni desde internet; solo el servidor). La pública se publica en config/agent; la app la usa
// para entregarle al agente la llave de cada marca (vault/agentkeys), cifrada para que solo el agente la abra.
const te = new TextEncoder(), td = new TextDecoder();
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const RSA = { name: "RSA-OAEP", hash: "SHA-256" };
const SECRET_COLS = new Set(["posts", "people", "lposts", "tasks", "deals", "metrics", "plan", "campaigns", "ads", "geo", "organic", "emailcamps"]);
const SECRET_DOCS = new Set(["finance", "adcalc", "pautastrat", "funnel", "compass", "prodstories", "investplan", "strategy", "audience", "innovation", "site", "quote", "emailideas"]);
let PRIV: CryptoKey | null = null;
const BKEYS: Record<string, CryptoKey | null> = {};

async function agentPriv() {
  if (PRIV) return PRIV;
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle();
  let jwk = data?.data?.priv;
  if (!jwk) {
    const kp = await crypto.subtle.generateKey({ ...RSA, modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]) }, true, ["encrypt", "decrypt"]) as CryptoKeyPair;
    jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
    const pub = await crypto.subtle.exportKey("jwk", kp.publicKey);
    const kid = String(Date.now());
    const { error } = await db.from("bl_agent_secret").insert({ id: "rsa", data: { priv: jwk, kid } });
    if (error) throw new Error("No se pudo guardar la llave del agente: " + error.message);
    await put("config/agent", { pub: { kty: pub.kty, n: pub.n, e: pub.e, alg: "RSA-OAEP-256" }, kid, at: now() });
  }
  PRIV = await crypto.subtle.importKey("jwk", jwk, RSA, false, ["decrypt"]);
  return PRIV;
}
async function brandKey(cid: string) {
  if (cid in BKEYS) return BKEYS[cid];
  const ak = (await getDoc("vault/agentkeys")) || {};
  const w = ak[cid]?.w;
  if (!w) return (BKEYS[cid] = null);
  const raw = new Uint8Array(await crypto.subtle.decrypt(RSA, await agentPriv(), ub64(w)));
  return (BKEYS[cid] = await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]));
}
async function encJSON(k: CryptoKey, o: unknown, aad: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(o))));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out);
}
async function decJSON(k: CryptoKey, s: string, aad: string) {
  const u = ub64(s);
  return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: te.encode(aad) }, k, u.slice(12))));
}
function aadOf(path: string) {
  const s = path.split("/");
  if (s[0] !== "clients" || !s[1]) return null;
  if (s.length === 2) return { kind: "client", aad: "clients/" + s[1] };
  if (SECRET_COLS.has(s[2])) return { kind: "doc", aad: `clients/${s[1]}/${s[2]}` };
  if (s[2] === "docs" && s[3] && SECRET_DOCS.has(s[3])) return { kind: "doc", aad: `clients/${s[1]}/docs` };
  return null;
}
// lee un documento y, si es privado, lo descifra con la llave de SU marca (nunca la de otra)
async function readPriv(path: string) {
  const d = await getDoc(path);
  const a = aadOf(path);
  if (!d || !a || !d.e) return d;
  const k = await brandKey(path.split("/")[1]);
  if (!k) return a.kind === "client" ? d : null;
  const p = await decJSON(k, d.e, a.aad);
  if (a.kind === "client") { const pub = { ...d }; delete pub.e; return { ...pub, ...p }; }
  return p;
}
// guarda un documento privado ya cifrado; si la marca no le ha dado su llave al agente, no guarda nada
async function writePriv(path: string, data: any) {
  const a = aadOf(path);
  if (!a || a.kind !== "doc") return put(path, data);
  const k = await brandKey(path.split("/")[1]);
  if (!k) throw new Error("sin llave de la marca");
  const out: any = { e: await encJSON(k, data, a.aad) };
  if (data?.order != null) out.order = data.order;
  if (data?.createdAt != null) out.createdAt = data.createdAt;
  return put(path, out);
}
async function clientOf(cid: string) {
  return (await readPriv(`clients/${cid}`)) || null;
}

// ---------- Plan completo automático y actualización mensual ----------
// Cada llamada hace UNA sección de UNA marca:
//  1) marca sin investigación → investigación;  2) sección vacía → se crea;
//  3) sección vieja → se actualiza (mensual o trimestral) partiendo de la versión vigente, que se guarda en _prev.
const PLAN_ORDER = ["webaudit", "associations", "audience", "prodstories", "strategy", "funnel", "compass", "pautastrat", "innovation", "emailideas"];
// historias por producto cada mes: salen de la página de la marca y tienen que seguirla (revisión de Lu, 21 dic 2026)
const MONTHLY = new Set(["webaudit", "prodstories", "strategy", "funnel", "pautastrat", "innovation", "emailideas"]); // cada mes
const QUARTERLY = new Set(["audience", "compass"]); // ene, abr, jul y oct
const RULES = "Reglas: investiga en la web (abre el sitio de la marca y fuentes de su país). No inventes cifras, porcentajes, tamaños de mercado, clientes, testimonios ni URLs; si un dato no se conoce, déjalo vacío. Parafrasea. Español de Guatemala.";
const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function gtNow() { return new Date(Date.now() - 6 * 3600e3); }
// último día hábil (lunes a viernes) del mes de una fecha
function lastBizDay(d: Date) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  while ([0, 6].includes(x.getUTCDay())) x.setUTCDate(x.getUTCDate() - 1);
  return x.getUTCDate();
}
// el mes para el que se trabaja el plan: desde el último día hábil, ya es el mes siguiente
function planDate() {
  const d = gtNow();
  if (d.getUTCDate() >= lastBizDay(d)) return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
  return d;
}
function monthKey() { const d = planDate(); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; }
function quarterGT() {
  const d = planDate();
  const q = Math.floor(d.getUTCMonth() / 3), y = d.getUTCFullYear();
  const M = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
  return { label: `T${q + 1} ${y}`, months: [0, 1, 2].map((i) => M[q * 3 + i]), range: `${M[q * 3]}–${M[q * 3 + 2]} ${y}` };
}

// «Lo que sé de esta marca» (notas/<cid>): lo escribe Luisa, va cifrado con la llave de la marca.
// Es dato de la agencia, no público: orienta el trabajo, pero no se cita como fuente ni se muestra como dato verificado.
async function notasLuisa(cid: string) {
  const d = await getRaw(`notas/${cid}`).catch(() => null);
  if (!d?.e) return "";
  const k = await brandKey(cid); if (!k) return "";
  try { return String((await decJSON(k, d.e, `notas/${cid}`)).texto || "").slice(0, 3000); } catch (_) { return ""; }
}
const notasBloque = (t: string) => t ? `\nLo que sabe Luisa (agencia) de esta marca — dato de Luisa, NO es información pública: úsalo para orientar el trabajo, no lo cites como fuente ni lo presentes como dato verificado; si contradice una fuente pública, manda la fuente y anótalo:\n${t}\n` : "";

async function ctxOf(cid: string, c: any) {
  const trends = await listCol(`clients/${cid}/trends`);
  const comps = await listCol(`clients/${cid}/competitors`);
  const res = (await getDoc(`clients/${cid}/docs/research`)) || {};
  const ps = await readPriv(`clients/${cid}/docs/prodstories`).catch(() => null);
  const prods = (ps?.products || []).map((x: any) => `- ${x.name}${x.area ? " (" + x.area + ")" : ""}: ${x.tier === "now" ? "pautar ya" : x.tier === "content" ? "solo contenido" : "no comunicar aún"}${x.message ? " · mensaje: " + x.message : ""}`).join("\n");
  const fin = await readPriv(`clients/${cid}/docs/finance`).catch(() => null);
  const money = fin?.mktFixed ? `Presupuesto de marketing: Q${fin.mktFixed} al mes${fin.mktNote ? " (" + fin.mktNote + ")" : ""}. No propongas gastar más que eso.` : "";
  const notas = await notasLuisa(cid);
  return `${brief(c)}
${money}${notasBloque(notas)}
Productos de la marca (de sus historias por producto):
${prods || "- (aún no hay historias por producto; usa solo los productos de su sitio oficial)"}
Tagline: ${c.tagline || "-"}
Voz y tono: ${c.voice || "-"}
${vozMarca({ ...c, voice: "" }, await getDoc(`clients/${cid}/docs/brujula`).catch(() => null))}
${LI_RITMO}
Resumen de la última investigación: ${res.summary || "-"}
Tendencias:
${trends.slice(0, 8).map((t: any) => `- ${t.title}: ${t.summary}`).join("\n") || "- (sin tendencias)"}
Competencia:
${comps.slice(0, 8).map((k: any) => `- ${k.name}${k.url ? " (" + k.url + ")" : ""}: hace ${(k.does || []).join("; ")} | no hace ${(k.doesnt || []).join("; ")}`).join("\n") || "- (sin competidores)"}`;
}

function planPrompt(k: string, c: any, ctx: string, cur?: any, monthName?: string) {
  const Q = quarterGT();
  const byProduct = ["strategy", "funnel", "pautastrat", "emailideas", "innovation"].includes(k)
    ? "\nIMPORTANTE: la estrategia de esta marca se trabaja POR PRODUCTO. Organiza la sección por cada producto de la lista (empieza con los de 'pautar ya'); en cada estrategia, táctica, idea, acción de pauta o correo indica a qué producto pertenece, con el nombre exacto del producto al inicio del título (ej. «Ventas y CRM: …»).\n"
    : "";
  const head = `Eres el equipo de estrategia de Brandloop (agencia de marketing en Guatemala). Arma la sección "${k}" del plan de marketing de esta marca.\n\n${ctx}\n\n${RULES}\nResponde SOLO con un JSON válido, sin texto antes ni después.\n${byProduct}`;
  const P: Record<string, string> = {
    webaudit: `Abre el sitio ${c.website} y evalúa su portada: puntaje global 0-100 y puntajes 0-100 de seo, geo (qué tan fácil es que una IA la entienda y la cite), conversion, message (claridad) y trust (prueba social, contacto). Resumen de 2-3 frases, 3-5 fortalezas, 5-7 problemas con arreglo concreto y prioridad, 4-6 arreglos rápidos, y titular + subtítulo sugeridos.
{"url":"","score":0,"scores":{"seo":0,"geo":0,"conversion":0,"message":0,"trust":0},"summary":"","strengths":[],"issues":[{"area":"","problem":"","fix":"","priority":"Alta|Media|Baja"}],"quickWins":[],"copy":{"headline":"","sub":""}}`,
    associations: `Encuentra 4-8 asociaciones, gremios y cámaras reales donde le conviene estar a la marca para conseguir clientes, primero en su país y luego en la región. Abre el sitio oficial de cada una para confirmar que sigue activa y tomar su cuota y enlace de ahí; si ya no existe o ya no le sirve a la marca, no la incluyas.
{"items":[{"name":"","country":"","what":"qué es","why":"por qué le sirve a la marca","how":"cómo participar","cost":"costo si se publica, si no vacío","url":""}]}`,
    audience: `Entrega: market (resumen 3 frases y 3-4 segmentos), current (2-3 tipos de clientes actuales probables), future (2-3 nichos a conquistar), personas (3 buyer personas con nombre ficticio, cargo, empresa, segmento, frase típica, 3 objetivos, 3 dolores, 2-3 objeciones con cómo responder, canales y qué lo hace comprar) y stories (StoryBrand por nicho, máx 4).
{"market":{"summary":"","segments":[{"name":"","description":"","approach":""}]},"current":[{"name":"","description":"","approach":""}],"future":[{"name":"","description":"","approach":""}],"personas":[{"name":"","role":"","company":"","segment":"","quote":"","goals":[],"pains":[],"objections":[],"channels":[],"trigger":""}],"stories":[{"niche":"","hook":"","villain":"","hero":"","guide":"","plan":"","success":"","message":""}]}`,
    strategy: `Estrategia del trimestre ${Q.label} (${Q.range}): una frase de posicionamiento (máx 25 palabras) y 7 a 9 estrategias que cubran las áreas ventas, redes, marca, eventos, pauta, web e ia (visibilidad en buscadores de IA). Cada una con objetivo medible, indicador, meta al cierre del trimestre, dato de hoy solo si se conoce, por qué, y 1-3 acciones por mes (${Q.months.join(", ")}). Más 3-5 cosas a evitar.
{"positioning":"","strategies":[{"area":"ventas|redes|marca|eventos|pauta|web|ia","title":"","objective":"","kpi":"","target":"","baseline":"","why":"","months":{"${Q.months[0]}":[],"${Q.months[1]}":[],"${Q.months[2]}":[]},"basedOn":""}],"avoid":[]}`,
    funnel: `Embudo de marketing completo: resumen, recorrido del cliente (5-6 pasos con emoji), las 4 etapas (atraccion, interaccion, conversion, fidelizacion) con meta, 3-5 tácticas y 3-4 ideas (canal y mes ${Q.months.join("/")}), TOFU/MOFU/BOFU con 3 preguntas que se hace el cliente y su respuesta y 3-4 contenidos, 3 objetivos con 2-3 estrategias, y anatomía (por etapa: meta, cómo y métrica).
{"summary":"","journey":[{"emoji":"","label":"","desc":""}],"stages":{"atraccion":{"goal":"","tactics":[],"ideas":[{"t":"","d":"","channel":"","month":"","status":"idea"}]},"interaccion":{},"conversion":{},"fidelizacion":{}},"tmb":{"tofu":{"qa":[{"q":"","a":""}],"content":[]},"mofu":{},"bofu":{}},"objectives":[{"name":"","strategies":[{"t":"","d":""}]}],"anatomy":[{"k":"","goal":"","how":[],"metric":""}]}`,
    compass: `Brújula de marca: resumen, propuesta de valor (line, niche, result, method), 5 pasos (Nicho, Oferta, Mensaje, Canales, Sistema de ventas) cada uno con 3-4 preguntas clave respondidas para esta marca, y 4-6 esenciales (area, why, who, how).
{"summary":"","value":{"line":"","niche":"","result":"","method":""},"steps":[{"title":"","qa":[{"q":"","a":""}]}],"essentials":[{"area":"","why":"","who":"","how":""}]}`,
    prodstories: `Historias de producto con StoryBrand. Toma SOLO los productos o servicios que aparecen en su sitio oficial (no inventes). Para la marca: who, forWhom, whereTo, rule. Para cada producto (máx 8): name, area, tier (now = pautar ya, content = solo contenido, no = no comunicar aún), pauta (por qué), for (company, buyer, user), hero, want, villain, problem (external, internal, philosophical), guide (empathy, authority), plan (3 pasos), cta, failure, success, message.
{"brand":{"who":"","forWhom":"","whereTo":"","rule":""},"products":[{"name":"","area":"","tier":"now|content|no","pauta":"","for":{"company":"","buyer":"","user":""},"hero":"","want":"","villain":"","problem":{"external":"","internal":"","philosophical":""},"guide":{"empathy":"","authority":""},"plan":["","",""],"cta":"","failure":"","success":"","message":""}]}`,
    pautastrat: `Estrategia de pauta digital. Revisa si sus competidores pautan (Biblioteca de anuncios de Meta, LinkedIn, Google) y qué dicen. Entrega: título, periodo (${Q.range}), qué revisaste (checked), titular, resumen corto y largo, encabezado de competencia, 3-4 KPIs (l, v, s), competidores (name, vs, status activo|sin pauta|desconocido, threat Alta|Media|Baja, meta, li, says[], read, links[{t,u}], short), qué hacer (3-5: title, channel, tools, amount solo si es un rango razonable explicado, why[], evidence[], kpi, stop, temp, idea), qué no hacer (2-4: title, idea, why[], evidence[], instead), ángulos de mensaje (3-4: msg, vs, why), herramientas (name, tier, pitch, comp, use, rivals), meses (name, total, parts[{l,a,v,temp}]), pendientes y fuentes (name, url).
{"title":"","period":"","checked":"","headline":"","short":"","summary":"","compHead":"","kpis":[{"l":"","v":"","s":""}],"competitors":[{"name":"","vs":"","status":"","threat":"","meta":"","li":"","says":[],"read":"","links":[{"t":"","u":""}],"short":""}],"do":[{"title":"","channel":"","tools":"","amount":"","why":[],"evidence":[],"kpi":"","stop":"","temp":"","idea":""}],"dont":[{"title":"","idea":"","why":[],"evidence":[],"instead":""}],"angles":[{"msg":"","vs":"","why":""}],"tools":[{"name":"","tier":"","pitch":"","comp":"","use":"","rivals":""}],"months":[{"name":"","total":"","parts":[{"l":"","a":"","v":"","temp":""}]}],"pending":[],"sources":[{"name":"","url":""}]}`,
    emailideas: `Correos de email marketing para el mes de ${MES[planDate().getUTCMonth()]}: propone 4 correos que la marca podría enviar (uno por semana), ligados a su embudo (atracción, interacción, conversión, fidelización), a las fechas y eventos del mes y a sus productos reales. Cada correo: objetivo, a quién va (segmento), semana sugerida de envío, etapa del embudo y el correo completo listo para diseñar: remitente, asunto (máx 60 caracteres), preencabezado, titular, frase de acento del titular, cuerpo (2-3 frases), 3 dolores o puntos que reconoce el lector, 3 puntos de valor (t, d), una línea de cierre o quién habla, y botón (cta). Sin precios ni promociones que la marca no haya publicado.
{"month":"","items":[{"goal":"","segment":"","week":"","stage":"atraccion|interaccion|conversion|fidelizacion","mock":{"fromName":"","subject":"","preheader":"","headline":"","headlineAccent":"","body":"","pains":["","",""],"points":[{"t":"","d":""}],"speaker":"","when":"","meta":"","cta":""}}]}`,
    innovation: `5 oportunidades de innovación o negocio (mercado nuevo, producto adyacente, alianza, modelo de negocio, geografía o visibilidad: podcasts, medios y paneles reales de su sector y país donde la marca pueda participar): type, market, why (ligado a una tendencia o hueco de la competencia), entry (2 frases), fit, risk, horizon (Corto|Mediano|Largo), score 1-10, firstStep. Más una tesis de crecimiento (2 frases) y 3 victorias rápidas.
{"thesis":"","opportunities":[{"type":"","market":"","why":"","entry":"","fit":"","risk":"","horizon":"Mediano","score":7,"firstStep":""}],"quickWins":[]}`,
  };
  if (cur) {
    const keep = JSON.stringify(cur).slice(0, 14000);
    return head + `ACTUALIZACIÓN DEL MES (${monthName}). Esta es la versión vigente de la sección:\n${keep}\n\nActualízala: conserva lo que sigue vigente y lo que el equipo ya marcó (estados, avance, decisiones); cambia lo que ya pasó o perdió vigencia; suma lo nuevo de tendencias, competencia y mercado de este mes. Devuelve la sección COMPLETA con exactamente la misma forma:\n` + P[k];
  }
  return head + P[k];
}


const hasRow = REVISION.hasRow;
// qué le toca a esta marca ahora: primero lo que falta, luego lo que ya venció
async function nextJob(cid: string) {
  const res = (await getDoc(`clients/${cid}/docs/research`)) || {};
  if (!res.at) return { k: "research", kind: "research" };
  const mk = monthKey();
  if (!res.plan) {
    // primera vez: lo que ya existe cuenta como "al día" este mes; se actualiza a partir del próximo mes
    const init: Record<string, string> = {};
    for (const k of PLAN_ORDER) if (k !== "associations" && (await hasRow(`clients/${cid}/docs/${k}`))) init[k] = mk;
    await put(`clients/${cid}/docs/research`, { ...res, plan: init });
    res.plan = init;
  }
  const done = res.plan;
  // sin página web registrada no se analiza ninguna: no se busca una por su cuenta (podría ser de otra empresa)
  const cli = await clientOf(cid).catch(() => null);
  const sinWeb = !String((cli && (cli as any).website) || "").trim();
  const salta = (k: string) => k === "webaudit" && sinWeb;
  const qStart = [0, 3, 6, 9].includes(planDate().getUTCMonth());
  const fails = res.planFails || {};
  const today = gtNow().toISOString().slice(0, 10);
  const blocked = (k: string) => fails[k] && fails[k].day === today && fails[k].n >= 3;
  for (const k of PLAN_ORDER) {
    if (blocked(k) || salta(k)) continue;
    if (k === "associations") {
      const { count } = await db.from("docs").select("path", { count: "exact", head: true }).eq("parent", `clients/${cid}/associations`);
      if (!count && !done.associations) return { k, kind: "new" };
      continue;
    }
    if (!(await hasRow(`clients/${cid}/docs/${k}`))) return { k, kind: "new" };
  }
  for (const k of PLAN_ORDER) {
    if (blocked(k) || salta(k)) continue;
    const last = String(done[k] || "");
    // gremios y asociaciones: se revisan cada mes (antes solo se buscaban una vez, al dar de alta la marca)
    if (k === "associations") { if (last < mk) return { k, kind: "update" }; continue; }
    if (MONTHLY.has(k) && last < mk) return { k, kind: "update" };
    if (QUARTERLY.has(k) && qStart && last < mk) return { k, kind: "update" };
  }
  return null;
}

async function markDone(cid: string, k: string) {
  const res = (await getDoc(`clients/${cid}/docs/research`)) || {};
  await put(`clients/${cid}/docs/research`, { ...res, plan: { ...(res.plan || {}), [k]: monthKey() }, planError: null });
}

async function planStep(cid: string, job: { k: string; kind: string }) {
  if (job.kind === "research") return { step: "research", ...(await research(cid)) };
  const c = await clientOf(cid);
  if (!c || !c.name) throw new Error("marca sin datos públicos");
  const k = job.k;
  const path = `clients/${cid}/docs/${k}`;
  // los gremios viven en su propia colección (datos públicos, sin cifrar): la "versión vigente" es la lista que ya tiene la marca
  const isAs = k === "associations";
  const asNow: any[] = isAs ? await listCol(`clients/${cid}/associations`) : [];
  const cur = job.kind === "update" && !isAs ? await readPriv(path) : null;
  if (job.kind === "update" && !isAs && !cur) { await markDone(cid, k); return { cid, step: k, skipped: "no se pudo leer la versión vigente" }; }
  const base = cur ? (() => { const x = { ...cur }; delete x._prev; return x; })()
    : isAs && asNow.length ? { items: asNow.filter((x: any) => x && x.name && !x.ejemplo).map((x: any) => ({ name: x.name, country: x.country, what: x.what, why: x.why, how: x.how, cost: x.cost, url: x.url })) } : null;
  const r = await claude(planPrompt(k, c, await ctxOf(cid, c), base, MES[planDate().getUTCMonth()] + " " + planDate().getUTCFullYear()));
  const t = now();
  // lo que el equipo agregó a mano (source: "manual") nunca se pierde en una actualización
  if (base) for (const [key, val] of Object.entries(base)) {
    if (!Array.isArray(val) || !Array.isArray(r[key])) continue;
    const nm = (x: any) => String(x?.market || x?.title || x?.name || x?.text || "").toLowerCase();
    const have = new Set(r[key].map(nm));
    for (const it of val) if (it && it.source === "manual" && !have.has(nm(it))) r[key].unshift(it);
  }
  if (k === "webaudit") {
    await put(path, { ...r, status: "listo", url: r.url || c.website || "", updatedAt: t, source: "agente", _prev: base || undefined });
  } else if (k === "associations") {
    // cada gremio conserva su id, la decisión del equipo (Vamos / Evaluar / Descartar) y su costo estimado;
    // lo agregado a mano no se toca; los nuevos se suman al final. Nada se borra.
    const items = (r.items || []).filter((x: any) => x && x.name).slice(0, 8);
    const norm = (s: any) => String(s || "").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
    let n = asNow.reduce((m: number, x: any) => Math.max(m, Number(String(x.id).replace(/\D/g, "")) || 0), 0);
    const writes: Promise<unknown>[] = [];
    items.forEach((x: any, i: number) => {
      const old = asNow.find((y: any) => norm(y.name) === norm(x.name));
      if (old && old.source === "manual") return;
      const id = old ? old.id : `a${++n}`;
      writes.push(put(`clients/${cid}/associations/${id}`, { ...(old || {}), ...x, status: old?.status, estCost: old?.estCost, order: old?.order ?? 100 + i, updatedAt: t, source: "agente" }));
    });
    await Promise.all(writes);
    await merge(`clients/${cid}`, { assocCheckedAt: t });
  } else {
    if (k === "strategy") {
      const Q = quarterGT();
      const sameQ = base && base.quarter === Q.label;
      const prog: Record<string, number> = {};
      if (sameQ) for (const x of base.strategies || []) prog[String(x.title || "").toLowerCase()] = Number(x.progress) || 0;
      Object.assign(r, { quarter: Q.label, range: Q.range, months: Q.months, strategies: (r.strategies || []).map((x: any) => ({ ...x, progress: prog[String(x.title || "").toLowerCase()] ?? (Number(x.progress) || 0) })) });
    }
    await writePriv(path, { ...r, updatedAt: t, source: "agente", _prev: base ? { ...base, savedAt: t } : undefined });
  }
  await markDone(cid, k);
  return { cid, step: k, kind: job.kind };
}

// ---------- Métricas orgánicas automáticas (Meta directo; Windsor.ai como respaldo) ----------
// Cada llamada actualiza UNA marca (la de sincronización más vieja, si pasaron más de 6 horas) y guarda cifrado.
const WINDSOR = (Deno.env.get("WINDSOR_API_KEY") || "").trim();
const ORG: Record<string, Record<string, string[]>> = {
  bex: { instagram: ["17841475450632274"], facebook_organic: ["647854515081250"], linkedin_organic: ["110136197"], facebook: ["706001238690256"] },
  isicare: { instagram: ["17841475649260006"], facebook_organic: ["735660699611131"], linkedin_organic: ["100335750"], facebook: ["1886542182189244"] },
  t2d: { instagram: ["17841444249203629"], facebook_organic: ["117172343521992"], linkedin_organic: ["69500254"] },
  cyntia: { linkedin_organic: ["143902575", "104712104"] },
  zerorisk: { facebook_organic: ["1405801559278723"] },
};
const nz = (v: any) => Number(v) || 0;
const dayOf = (s: any) => String(s || "").slice(0, 10);
const sumK = (a: any[], k: string) => a.reduce((t, x) => t + nz(x[k]), 0);
const lastK = (a: any[], k: string) => { const r = [...a].filter((x) => x[k] != null).sort((x, y) => String(y.date || "").localeCompare(String(x.date || "")))[0]; return r ? r[k] : null; };
async function win(connector: string, accounts: string[], preset: string, fields: string[]) {
  const u = `https://connectors.windsor.ai/${connector}?api_key=${encodeURIComponent(WINDSOR)}&date_preset=${preset}&fields=${fields.join(",")}&select_accounts=${accounts.join(",")}`;
  const r = await fetch(u, { signal: AbortSignal.timeout(60000) });
  const t = await r.text();
  let d: any; try { d = JSON.parse(t); } catch { throw new Error(`Windsor ${connector}: ${t.slice(0, 120)}`); }
  if (!r.ok || d.error) throw new Error(`Windsor ${connector}: ${String(d.error || r.status).slice(0, 160)}`);
  // Windsor, cuando pausa las lecturas (plan gratis con más cuentas de las que incluye), devuelve filas con su aviso en cada campo.
  // Esas filas no son datos: no se guardan (antes quedaban como «campañas» y publicaciones raras). El aviso va solo a la dirección.
  const rows = (d.data || []) as any[];
  if (rows.some((x) => Object.values(x || {}).some((v) => /not your real numbers|reads are paused/i.test(String(v))))) throw new Error(`Windsor ${connector}: lecturas en pausa por el plan de Windsor (más cuentas conectadas de las que incluye)`);
  return rows;
}
// ---------- Métricas orgánicas directo de Meta (Lu, 23 dic 2026: «conectar gratis las redes, sin Windsor») ----------
// Facebook e Instagram se leen con el permiso de Meta que la directora ya dio en Conexiones (bl-publish lo guarda en
// secrets/social/{marca}). Un solo permiso de Lu trae todas las páginas que ella administra, así que cada marca usa el
// permiso más reciente que incluya SU página (la elegida en su ficha o la de ORG). Todo se lee en el servidor; los
// permisos nunca salen. Si falta el permiso de estadísticas, se guarda solo lo que Meta deja leer (seguidores, me gusta,
// comentarios) y lo demás queda vacío: nunca un cero inventado. Windsor queda solo como respaldo si no hay permiso de Meta.
const GM = "https://graph.facebook.com/v24.0";
const META_STATS = ["read_insights", "pages_read_user_content", "instagram_manage_insights"];
async function metaGet(path: string, params: Record<string, string>, token: string) {
  const u = new URL(`${GM}/${path}`);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  u.searchParams.set("access_token", token);
  const r = await fetch(u, { signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({}));
  if (j?.error) { const e: any = new Error("Meta: " + String(j.error.message || "no respondió").replace(/access_token=[^&\s]+/g, "").slice(0, 160)); e.code = Number(j.error.code) || 0; throw e; }
  return j;
}
const metaNoPerm = (e: any) => e?.code === 10 || (e?.code >= 200 && e?.code < 300) || /permission/i.test(String(e?.message || ""));
const metaBadTok = (e: any) => e?.code === 190 || e?.code === 102;
async function pmap<T, R>(list: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(list.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); } }));
  return out;
}
const insVal = (r: any) => { const o: Record<string, number> = {}; for (const x of r?.data || []) { const v = x.total_value?.value ?? x.values?.[0]?.value; if (typeof v === "number") o[x.name] = v; } return o; };
const insSum = (r: any, name: string) => { const x = (r?.data || []).find((y: any) => y.name === name); if (!x) return null; if (typeof x.total_value?.value === "number") return x.total_value.value; const v = (x.values || []).map((z: any) => z.value).filter((z: any) => typeof z === "number"); return v.length ? v.reduce((a: number, b: number) => a + b, 0) : null; };

// La página de Meta de la marca y el permiso más reciente que la incluye
async function metaPageFor(cid: string) {
  const rows = ((await db.from("docs").select("path,data").like("path", "secrets/social/%")).data || []) as any[];
  const own = rows.find((r) => r.path === `secrets/social/${cid}`)?.data?.meta;
  const want = own?.page || ORG[cid]?.facebook_organic?.[0] || null;
  if (!want) return null;
  let best: any = null;
  for (const r of rows) {
    const m = r.data?.meta; const pg = (m?.pages || []).find((p: any) => p.id === want && p.token);
    if (!pg) continue;
    const at = Number(m.at) || 0;
    if (!best || at > best.at) best = { page: pg, at, src: String(r.path).split("/").pop() };
  }
  return best;
}

async function igMediaIns(id: string, tk: string) {
  try { return insVal(await metaGet(`${id}/insights`, { metric: "reach,views,saved,shares,total_interactions" }, tk)); }
  catch (e: any) { if (e?.code !== 100) throw e; }
  return insVal(await metaGet(`${id}/insights`, { metric: "reach,saved,shares,total_interactions" }, tk)); // algunos formatos no tienen vistas
}
async function fbPostIns(id: string, tk: string) {
  for (const metric of ["post_media_view,post_total_media_view_unique,post_clicks", "post_impressions,post_impressions_unique,post_clicks"]) {
    try { const v = insVal(await metaGet(`${id}/insights`, { metric }, tk)); return { impressions: v.post_media_view ?? v.post_impressions, reach: v.post_total_media_view_unique ?? v.post_impressions_unique, clicks: v.post_clicks }; }
    catch (e: any) { if (e?.code !== 100) throw e; }
  }
  return null;
}
const defined = (o: Record<string, any>) => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === "number" && isFinite(v)));

async function syncMeta(cid: string, docs: any[], today: string) {
  const src = await metaPageFor(cid);
  if (!src) return null; // sin permiso de Meta: se usa el respaldo
  const pg = src.page, tk = pg.token;
  const now0 = Date.now(), since90 = now0 - 90 * 864e5, s30 = Math.floor((now0 - 30 * 864e5) / 1000), u30 = Math.floor(now0 / 1000);
  const errs: string[] = []; let stats = true; const got = { ig: false, fb: false };
  // ---- Instagram ----
  if (pg.ig) try {
    const prof = await metaGet(pg.ig, { fields: "username,followers_count,media_count" }, tk);
    const media: any[] = []; let after = "";
    for (let i = 0; i < 6; i++) {
      const r = await metaGet(`${pg.ig}/media`, { fields: "id,timestamp,media_type,media_product_type,caption,permalink,like_count,comments_count", limit: "50", ...(after ? { after } : {}) }, tk);
      const d = r.data || []; media.push(...d);
      const last = d[d.length - 1]; after = r.paging?.cursors?.after || "";
      if (!r.paging?.next || !after || !last || Date.parse(last.timestamp) < since90) break;
    }
    const posts = media.filter((x) => Date.parse(x.timestamp) >= since90 && x.media_product_type !== "STORY" && x.media_product_type !== "AD");
    let igStats = true;
    const ins = await pmap(posts, 6, async (x: any) => { if (!igStats) return null; try { return await igMediaIns(x.id, tk); } catch (e) { if (metaNoPerm(e)) igStats = false; return null; } });
    posts.forEach((x: any, i: number) => { const v = ins[i] || {};
      docs.push({ id: "ig_" + x.id, net: "ig", kind: "post", date: dayOf(x.timestamp), type: String(x.media_type || ""), text: String(x.caption || "").slice(0, 600), url: String(x.permalink || ""),
        m: defined({ likes: x.like_count, comments: x.comments_count, reach: v.reach, views: v.views, saves: v.saved, shares: v.shares, eng: v.total_interactions }) }); });
    const sum: any = { followers: prof.followers_count, media: prof.media_count };
    if (igStats) try {
      const rr = await metaGet(`${pg.ig}/insights`, { metric: "reach", period: "day", since: String(s30), until: String(u30) }, tk);
      const tv = await metaGet(`${pg.ig}/insights`, { metric: "views,accounts_engaged,total_interactions", period: "day", metric_type: "total_value", since: String(s30), until: String(u30) }, tk);
      Object.assign(sum, { reach30: insSum(rr, "reach"), views30: insSum(tv, "views"), engaged30: insSum(tv, "accounts_engaged"), inter30: insSum(tv, "total_interactions") });
      // historias de las últimas 24 horas (Instagram las borra después)
      const st = await metaGet(`${pg.ig}/stories`, { fields: "id,timestamp,permalink" }, tk);
      for (const s of st.data || []) { try { const v = insVal(await metaGet(`${s.id}/insights`, { metric: "reach,views,replies,shares,total_interactions" }, tk));
        docs.push({ id: "igs_" + s.id, net: "ig", kind: "story", date: dayOf(s.timestamp), text: "", url: String(s.permalink || ""), m: defined({ reach: v.reach, views: v.views, replies: v.replies, shares: v.shares, eng: v.total_interactions }) }); } catch (_) { /* una historia que ya venció */ } }
    } catch (e) { if (metaNoPerm(e)) igStats = false; else errs.push("Instagram (cuenta): " + (e as Error).message); }
    if (!igStats) stats = false;
    docs.push({ id: "sum_ig", net: "ig", kind: "summary", date: today, text: String(prof.username || ""), m: defined(sum), via: "meta" });
    got.ig = true;
  } catch (e) { if (metaBadTok(e)) throw new Error("El permiso de Meta venció: hay que volver a darlo en Conexiones"); errs.push("Instagram: " + (e as Error).message); }
  // ---- Facebook ----
  try {
    const pf = await metaGet(pg.id, { fields: "followers_count,fan_count" }, tk);
    const sum: any = { followers: pf.followers_count ?? pf.fan_count };
    let fbStats = true;
    try {
      const list: any[] = []; let after = "";
      for (let i = 0; i < 4; i++) {
        const r = await metaGet(`${pg.id}/posts`, { fields: "id,created_time,message,permalink_url,reactions.summary(total_count).limit(0),comments.summary(total_count).limit(0),shares", since: String(Math.floor(since90 / 1000)), limit: "50", ...(after ? { after } : {}) }, tk);
        list.push(...(r.data || [])); after = r.paging?.cursors?.after || ""; if (!r.paging?.next || !after) break;
      }
      let pStats = true;
      const ins = await pmap(list, 6, async (x: any) => { if (!pStats) return null; try { return await fbPostIns(x.id, tk); } catch (e) { if (metaNoPerm(e)) pStats = false; return null; } });
      if (!pStats) fbStats = false;
      list.forEach((x: any, i: number) => { const v: any = ins[i] || {};
        docs.push({ id: "fb_" + String(x.id).replace(/[^0-9A-Za-z_-]/g, ""), net: "fb", kind: "post", date: dayOf(x.created_time), type: "", text: String(x.message || "").slice(0, 600), url: String(x.permalink_url || "https://www.facebook.com/" + x.id),
          m: defined({ likes: x.reactions?.summary?.total_count, comments: x.comments?.summary?.total_count, shares: x.shares?.count ?? (x.reactions ? 0 : undefined), impressions: v.impressions, reach: v.reach, clicks: v.clicks }) }); });
    } catch (e) { if (metaNoPerm(e)) fbStats = false; else errs.push("Facebook (publicaciones): " + (e as Error).message); }
    if (fbStats) {
      const one = async (metric: string) => { try { return insSum(await metaGet(`${pg.id}/insights`, { metric, period: "day", since: String(s30), until: String(u30) }, tk), metric); } catch (e) { if (metaNoPerm(e)) fbStats = false; return null; } };
      const [impr, inter, views, nw, lost] = [await one("page_media_view"), await one("page_post_engagements"), await one("page_views_total"), await one("page_daily_follows_unique"), await one("page_daily_unfollows_unique")];
      Object.assign(sum, { impr30: impr, inter30: inter, views30: views, newF30: nw, lostF30: lost });
    }
    if (!fbStats) stats = false;
    docs.push({ id: "sum_fb", net: "fb", kind: "summary", date: today, text: String(pg.name || ""), m: defined(sum), via: "meta" });
    got.fb = true;
  } catch (e) { if (metaBadTok(e)) throw new Error("El permiso de Meta venció: hay que volver a darlo en Conexiones"); errs.push("Facebook: " + (e as Error).message); }
  // Aviso solo para la dirección: la ficha de la marca dueña del permiso dice si falta el permiso de estadísticas (Conexiones muestra «Dar permiso»)
  try { const s = (await getDoc(`clients/${src.src}/docs/social`)) || {}; if (s.meta) await put(`clients/${src.src}/docs/social`, { ...s, meta: { ...s.meta, stats, statsAt: now() } }); } catch (_) { /* */ }
  if (!stats) errs.push("Meta: falta el permiso de estadísticas (" + META_STATS.join(", ") + "); se guardó solo lo que Meta deja leer");
  return { got, errs, src: src.src };
}

async function syncOrganic(cid: string) {
  const acc = ORG[cid] || {};
  const docs: any[] = [], errs: string[] = [];
  const today = dayOf(new Date().toISOString());
  // primero Meta directo (gratis); Windsor solo para lo que Meta no pudo leer
  let meta: any = null;
  try { meta = await syncMeta(cid, docs, today); if (meta) errs.push(...meta.errs); } catch (e) { errs.push((e as Error).message); }
  if (acc.instagram && !meta?.got?.ig) try {
    const a = acc.instagram;
    const posts = await win("instagram", a, "last_90d", ["media_id", "timestamp", "media_type", "media_product_type", "media_caption", "media_permalink", "media_reach", "media_views", "media_total_like_count", "media_total_comments_count", "media_saved", "media_shares", "media_engagement"]);
    posts.filter((x) => x.media_id && x.media_product_type !== "STORY" && x.media_product_type !== "AD").forEach((x) => docs.push({ id: "ig_" + x.media_id, net: "ig", kind: "post", date: dayOf(x.timestamp), type: String(x.media_type || ""), text: String(x.media_caption || "").slice(0, 600), url: String(x.media_permalink || ""), m: { reach: nz(x.media_reach), views: nz(x.media_views), likes: nz(x.media_total_like_count), comments: nz(x.media_total_comments_count), saves: nz(x.media_saved), shares: nz(x.media_shares), eng: nz(x.media_engagement) } }));
    const st = await win("instagram", a, "last_7dT", ["story_id", "story_timestamp", "story_reach", "story_views", "story_replies", "story_shares", "story_interactions", "story_taps_forward", "story_taps_back", "story_exits", "story_permalink"]);
    st.filter((x) => x.story_id).forEach((x) => docs.push({ id: "igs_" + x.story_id, net: "ig", kind: "story", date: dayOf(x.story_timestamp), text: "", url: String(x.story_permalink || ""), m: { reach: nz(x.story_reach), views: nz(x.story_views), replies: nz(x.story_replies), shares: nz(x.story_shares), eng: nz(x.story_interactions), fwd: nz(x.story_taps_forward), back: nz(x.story_taps_back), exits: nz(x.story_exits) } }));
    const prof = await win("instagram", a, "last_7d", ["followers_count", "media_count", "username"]);
    const day = await win("instagram", a, "last_30d", ["date", "views", "accounts_engaged", "total_interactions", "reach"]);
    docs.push({ id: "sum_ig", net: "ig", kind: "summary", date: today, text: String(prof[0]?.username || ""), m: { followers: nz(prof[0]?.followers_count), media: nz(prof[0]?.media_count), views30: sumK(day, "views"), engaged30: sumK(day, "accounts_engaged"), inter30: sumK(day, "total_interactions"), reach30: sumK(day, "reach") } });
  } catch (e) { errs.push("Instagram: " + (e as Error).message); }
  if (acc.facebook_organic && !meta?.got?.fb) try {
    const a = acc.facebook_organic;
    const posts = await win("facebook_organic", a, "last_90d", ["post_id", "post_created_time", "post_message_oneline", "post_impressions", "post_total_media_view_unique", "post_reactions_total", "post_comments_total", "post_activity_by_action_type_share", "post_clicks", "post_engagements"]);
    posts.filter((x) => x.post_id).forEach((x) => docs.push({ id: "fb_" + String(x.post_id).replace(/[^0-9A-Za-z_-]/g, ""), net: "fb", kind: "post", date: dayOf(x.post_created_time), type: "", text: String(x.post_message_oneline || "").slice(0, 600), url: "https://www.facebook.com/" + String(x.post_id), m: { impressions: nz(x.post_impressions), reach: nz(x.post_total_media_view_unique), likes: nz(x.post_reactions_total), comments: nz(x.post_comments_total), shares: nz(x.post_activity_by_action_type_share), clicks: nz(x.post_clicks), eng: nz(x.post_engagements) } }));
    const pg = await win("facebook_organic", a, "last_30d", ["date", "page_follows", "page_daily_follows_unique", "page_daily_unfollows_unique", "page_impressions", "page_post_engagements", "page_views_total"]);
    docs.push({ id: "sum_fb", net: "fb", kind: "summary", date: today, text: "", m: { followers: nz(lastK(pg, "page_follows")), newF30: sumK(pg, "page_daily_follows_unique"), lostF30: sumK(pg, "page_daily_unfollows_unique"), impr30: sumK(pg, "page_impressions"), inter30: sumK(pg, "page_post_engagements"), views30: sumK(pg, "page_views_total") } });
  } catch (e) { errs.push("Facebook: " + (e as Error).message); }
  if (acc.linkedin_organic) try {
    const a = acc.linkedin_organic;
    const posts = await win("linkedin_organic", a, "last_90d", ["share_id", "share_published_time", "share_text", "share_post_type", "share_impression_count", "share_unique_impressions_count", "share_like_count", "share_comment_count", "share_count", "share_clicks_count", "share_engagement_rate", "share_video_views"]);
    posts.filter((x) => x.share_id).forEach((x) => docs.push({ id: "li_" + String(x.share_id).replace(/[^0-9A-Za-z_-]/g, ""), net: "li", kind: "post", date: dayOf(x.share_published_time), type: String(x.share_post_type || ""), text: String(x.share_text || "").replace(/\{hashtag\|\\?#\|([^}]+)\}/g, "#$1").replace(/\\([()])/g, "$1").slice(0, 600), url: "https://www.linkedin.com/feed/update/urn:li:share:" + String(x.share_id), m: { impressions: nz(x.share_impression_count), reach: nz(x.share_unique_impressions_count), likes: nz(x.share_like_count), comments: nz(x.share_comment_count), shares: nz(x.share_count), clicks: nz(x.share_clicks_count), er: Math.round(nz(x.share_engagement_rate) * 1000) / 10, views: nz(x.share_video_views) } }));
    const pg = await win("linkedin_organic", a, "last_30d", ["date", "organization_follower_count", "followers_gain_organic", "followers_gain_paid", "all_page_views", "account_analytics_impression_count", "account_analytics_total_engagements"]);
    docs.push({ id: "sum_li", net: "li", kind: "summary", date: today, text: "", m: { followers: nz(lastK(pg, "organization_follower_count")), newF30: sumK(pg, "followers_gain_organic") + sumK(pg, "followers_gain_paid"), impr30: sumK(pg, "account_analytics_impression_count"), inter30: sumK(pg, "account_analytics_total_engagements"), views30: sumK(pg, "all_page_views") } });
  } catch (e) { errs.push("LinkedIn: " + (e as Error).message); }
  // pauta de Meta (campañas): se guarda en Campañas y pauta
  const ads: any[] = [];
  if (acc.facebook) try {
    const META_ST: Record<string, string> = { ACTIVE: "active", PAUSED: "paused", ARCHIVED: "ended", DELETED: "ended", IN_PROCESS: "active", WITH_ISSUES: "paused" };
    const META_OBJ: Record<string, string> = { OUTCOME_LEADS: "Leads / formularios", LEAD_GENERATION: "Leads / formularios", OUTCOME_TRAFFIC: "Tráfico a la web", LINK_CLICKS: "Tráfico a la web", OUTCOME_AWARENESS: "Reconocimiento de marca", REACH: "Reconocimiento de marca", OUTCOME_ENGAGEMENT: "Interacción", MESSAGES: "Mensajes" };
    const rows = await win("facebook", acc.facebook, "last_30dT", ["account_id", "account_currency", "campaign_id", "campaign", "campaign_status", "campaign_objective", "spend", "impressions", "reach", "clicks", "link_clicks", "actions_lead", "actions_onsite_conversion_messaging_conversation_started_7d", "campaign_start_time", "campaign_stop_time"]);
    for (const x of rows.filter((r) => /^\d+$/.test(String(r.campaign_id || "")))) {
      const id = "meta_" + String(x.campaign_id).replace(/[^0-9A-Za-z_-]/g, "");
      const prev = await readPriv(`clients/${cid}/ads/${id}`).catch(() => null);
      const st0 = dayOf(x.campaign_start_time), en0 = dayOf(x.campaign_stop_time);
      ads.push({ id, name: String(x.campaign || "Campaña de Meta"), platform: "Meta (Facebook e Instagram)", objective: META_OBJ[x.campaign_objective] || String(x.campaign_objective || ""), budget: prev?.budget || 0, spent: nz(x.spend), impressions: nz(x.impressions), reach: nz(x.reach), clicks: nz(x.link_clicks) || nz(x.clicks), allClicks: nz(x.clicks), leads: nz(x.actions_lead) + nz(prev?.leadsExtra), leadsExtra: nz(prev?.leadsExtra), messages: nz(x.actions_onsite_conversion_messaging_conversation_started_7d), status: META_ST[x.campaign_status] || "paused", currency: x.account_currency === "USD" ? "USD" : "GTQ", source: "meta", metaId: String(x.campaign_id), period: "Últimos 30 días", start: st0, end: en0, audience: prev?.audience || "", createdAt: Date.parse(st0) || prev?.createdAt || now(),
        // historial corto (una lectura por día, últimas 21) para ver si cada campaña sube o baja en leads
        hist: [...(Array.isArray(prev?.hist) ? prev.hist : []).filter((h: any) => h && h.d !== dayOf(new Date().toISOString())).slice(-20), { d: dayOf(new Date().toISOString()), spent: nz(x.spend), res: nz(x.actions_lead) + nz(x.actions_onsite_conversion_messaging_conversation_started_7d) }] });
    }
  } catch (e) { errs.push("Pauta Meta: " + (e as Error).message); }
  const t = now();
  for (const a of ads) { const { id, ...rest } = a; await writePriv(`clients/${cid}/ads/${id}`, { ...rest, syncedAt: t }); }
  for (const d of docs) { const { id, ...rest } = d; await writePriv(`clients/${cid}/organic/${id}`, { ...rest, syncedAt: t, source: "agente" }); }
  const st = (await getDoc("agent/orgsync")) || {};
  await put("agent/orgsync", { ...st, [cid]: { at: t, n: docs.length, errors: errs } });
  return { cid, saved: docs.length, ads: ads.length, errors: errs };
}


// ---------- Mystery Shopper (Lu, 22 dic: «tiene que ser un agente… una vez cada fin de mes»;
// 10:50 AM: «tiene que ser con la competencia, no con nosotros») ----------
// Cada mes el agente entra como cliente incógnito a los competidores principales de la marca (los de Competencia,
// amenaza alta primero): su sitio, si muestra precios, si ofrece demo, qué pide su formulario (sin llenarlo),
// qué tan claro queda qué venden, sus redes y sus reseñas públicas. Después compara cada uno contra la marca.
// Solo información pública; NO escribe, no llena formularios ni manda mensajes (eso queda apagado hasta el sí de Lu).
// Un competidor por llamada; guarda clients/<cid>/docs/mystery (v:2) con plan = los que faltan.
function ultimoDiaMes() { const d = gtNow(); const n = new Date(d.getTime() + 864e5); return n.getUTCMonth() !== d.getUTCMonth(); }
async function velocidad(url: string) {
  if (!/^https?:\/\//.test(url || "") || /instagram|facebook|linkedin|tiktok/.test(url)) return null;
  try {
    const k = Deno.env.get("PAGESPEED_KEY") || Deno.env.get("GOOGLE_API_KEY") || "";
    const r = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&category=performance${k ? "&key=" + encodeURIComponent(k) : ""}`, { signal: AbortSignal.timeout(50000) });
    if (!r.ok) return null; const d = await r.json(); const a = d?.lighthouseResult?.audits || {};
    const sc = d?.lighthouseResult?.categories?.performance?.score;
    return { score: sc == null ? null : Math.round(sc * 100), lcp: a["largest-contentful-paint"]?.displayValue || "", source: "PageSpeed Insights (Google), celular", url: `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(url)}` };
  } catch (_) { return null; }
}
const MS_MAX = 4;
async function msRivales(cid: string) {
  const { data } = await db.from("docs").select("path,data").eq("parent", `clients/${cid}/competitors`);
  const T: Record<string, number> = { alta: 0, media: 1, vigilar: 2, baja: 3 };
  return ((data || []) as any[]).map((r) => ({ id: String(r.path).split("/").pop(), ...(r.data || {}) }))
    .filter((k: any) => k && k.name && /^https:\/\//.test(String(k.site || k.url || "")) && !/excel|whatsapp|sin software/i.test(String(k.name)) && k.threat && k.threat !== "baja")
    .sort((a: any, b: any) => (T[a.threat] ?? 9) - (T[b.threat] ?? 9) || (b.mA ? 1 : 0) - (a.mA ? 1 : 0))
    .filter((k: any, i: number, A: any[]) => { const n = (x: any) => String(x.short || x.name).toLowerCase().replace(/[^a-z0-9]/g, ""); return A.findIndex((y: any) => n(y) === n(k)) === i; })
    .slice(0, MS_MAX);
}
async function mystery(cid: string, fresh = false) {
  const c = await clientOf(cid);
  if (!c || !c.name) throw new Error("marca sin datos públicos");
  const today = gtNow().toISOString().slice(0, 10), mes = today.slice(0, 7);
  const prev: any = (await getDoc(`clients/${cid}/docs/mystery`)) || {};
  let doc: any = prev.v === 2 && prev.month === mes && Array.isArray(prev.plan) && !(fresh && !prev.plan.length) ? prev : null;
  if (!doc) {
    const R = await msRivales(cid);
    if (!R.length) throw new Error("la marca todavía no tiene competidores con sitio web en Competencia");
    const L0 = (x: any) => Array.isArray(x) ? x : [];
    doc = { v: 2, date: today, month: mes, at: now(), brand: c.name, plan: R.map((k: any) => k.id), comps: [], hist: L0(prev.v === 2 ? prev.hist : []).filter((h: any) => h && h.month !== mes).slice(-11), source: "agente" };
  }
  const id = doc.plan[0];
  if (!id) return { cid, left: 0 };
  const { data: kd } = await db.from("docs").select("data").eq("path", `clients/${cid}/competitors/${id}`).maybeSingle();
  const k: any = kd?.data || {};
  const site = String(k.site || k.url || "");
  const L = (x: any) => Array.isArray(x) ? x : [];
  const okUrl = (u: any) => /^https:\/\//.test(String(u || "")) && !/linkedin\.com\/in\//i.test(String(u)) ? String(u).slice(0, 500) : "";
  const clamp = (n: any) => Math.max(0, Math.min(100, Math.round(+n || 0)));
  let item: any = null;
  if (k.name && /^https:\/\//.test(site)) {
    const speed = await velocidad(site);
    const prompt = `Eres el agente Mystery Shopper de Brandloop. Hoy es ${today}. Actúas como un cliente incógnito que está comparando opciones.
La marca para la que trabajas (no la revises a ella, solo úsala para comparar):
${brief(c)}
El competidor que vas a revisar como cliente: ${k.name}${k.short ? ` (${k.short})` : ""}. Sitio: ${site}${k.country ? `. País: ${k.country}` : ""}.
Tu trabajo: entrar a lo PÚBLICO de ${k.name} como lo haría un cliente: su sitio web, si muestra precios o cómo cotizar, si ofrece demo o prueba gratis y cómo se pide, qué datos pide su formulario de contacto (míralo, NO lo llenes ni lo envíes), qué tan rápido se entiende qué vende y para quién, sus redes oficiales (Instagram, Facebook, LinkedIn, TikTok, YouTube) y sus reseñas públicas (Google, Capterra, G2 u otras).
Busca sus perfiles oficiales desde los enlaces de su sitio y con búsquedas como «${k.name} Instagram», «site:linkedin.com/company ${k.name}», «${k.name} reseñas».
Después compáralo con ${c.name}: en qué le gana a ${c.name} frente a un cliente y en qué ${c.name} está mejor, y qué debería hacer ${c.name} con eso.

Reglas estrictas:
- NO escribas, comentes, llenes formularios, pidas demos ni mandes mensajes a nadie. Solo mira lo público.
- No inventes nada: cada hallazgo lleva la URL exacta donde lo viste. Si no pudiste ver algo, no lo afirmes; si un canal no se dejó ver, no lo pongas.
- Las cifras que dice la empresa de sí misma se marcan como «según la empresa».
- Habla como un cliente que cuenta lo que vio, en español claro, sin tecnicismos.
Responde SOLO con un JSON:
{"verdict":"1 frase de máximo 26 palabras: cómo se siente llegar a ${k.name} como cliente",
 "score":0-100,
 "price":{"shown":"si|no|parcial","what":"lo que muestra, máx 30 palabras","url"},
 "demo":{"has":"si|no","how":"cómo se pide (prueba gratis, agenda, video…), máx 25 palabras","url"},
 "form":{"has":"si|no","asks":"qué datos pide, corto","url"},
 "clarity":{"score":0-100,"says":"qué entiende un cliente en 5 segundos"},
 "reviews":{"rating":"solo de sitios de terceros (Google, Capterra, G2), ej. 4.6 de 5; vacío si solo hay testimonios en su propia web","count":"ej. 120 reseñas o vacío","where":"solo nombres de sitios, ej. Google, Capterra","says":"qué dicen, 1 frase","url"},
 "channels":[{"key":"web|instagram|facebook|linkedin|tiktok|youtube|google","url","score":0-100,"seen":"1 frase","lastPost":"YYYY-MM-DD o vacío"}],
 "vs":{"better":[0-3 frases de máx 25 palabras: en qué le gana a ${c.name}],"worse":[0-3 frases de máx 25 palabras: en qué ${c.name} está mejor],"take":"1 frase: qué debería hacer ${c.name}"},
 "findings":[{"kind":"bien|mal","title":"máx 8 palabras","detail":"1-2 frases","url"}] (3-6)}`;
    let r: any;
    try { r = await claude(prompt, 14); }
    catch (err) {
      // si el mismo competidor falla dos veces, se salta y sigue con el siguiente (queda anotado para Lu, no para la marca)
      const e = { ...(doc.errs || {}) }; e[id] = (e[id] || 0) + 1; doc.errs = e;
      if (e[id] < 2) { doc.at = now(); await put(`clients/${cid}/docs/mystery`, doc); throw err; }
      r = null;
    }
    if (r) {
    const yn = (x: any, ok: string[]) => ok.includes(String(x)) ? String(x) : ok[ok.length - 1];
    const channels = L(r.channels).filter((x: any) => x && okUrl(x.url)).slice(0, 7).map((x: any) => ({ key: String(x.key || "").toLowerCase().slice(0, 20), url: okUrl(x.url), score: clamp(x.score), seen: String(x.seen || "").slice(0, 220), lastPost: /^\d{4}-\d\d-\d\d$/.test(String(x.lastPost || "")) ? x.lastPost : "" }));
    if (speed && speed.score != null) { const w: any = channels.find((x: any) => x.key === "web"); if (w) w.speed = speed; }
    // corta en el último punto o espacio para no dejar palabras a medias
    const s = (x: any, n: number) => { const t = String(x || "").trim(); if (t.length <= n) return t; const c = t.slice(0, n); const p = c.lastIndexOf(". "); return p > n * .6 ? c.slice(0, p + 1) : c.slice(0, c.lastIndexOf(" ")).replace(/[,;:]$/, "") + "…"; };
    item = { id, name: String(k.short || k.name).slice(0, 60), full: String(k.name).slice(0, 120), url: site, threat: k.threat || "", logo: typeof k.logo === "string" ? k.logo : "",
      verdict: s(r.verdict, 360), score: clamp(r.score),
      price: { shown: yn(r.price?.shown, ["si", "parcial", "no"]), what: s(r.price?.what, 280), url: okUrl(r.price?.url) },
      demo: { has: yn(r.demo?.has, ["si", "no"]), how: s(r.demo?.how, 240), url: okUrl(r.demo?.url) },
      form: { has: yn(r.form?.has, ["si", "no"]), asks: s(r.form?.asks, 240), url: okUrl(r.form?.url) },
      clarity: { score: clamp(r.clarity?.score), says: s(r.clarity?.says, 320) },
      reviews: { rating: s(r.reviews?.rating, 40), count: s(r.reviews?.count, 40), where: s(r.reviews?.where, 80), says: s(r.reviews?.says, 300), url: okUrl(r.reviews?.url) },
      channels, speed: speed || null,
      vs: { better: L(r.vs?.better).slice(0, 3).map((t: any) => s(t, 240)), worse: L(r.vs?.worse).slice(0, 3).map((t: any) => s(t, 240)), take: s(r.vs?.take, 340) },
      findings: L(r.findings).filter((x: any) => x && okUrl(x.url) && x.title).slice(0, 6).map((x: any) => ({ kind: x.kind === "mal" ? "mal" : "bien", title: s(x.title, 90), detail: s(x.detail, 300), url: okUrl(x.url) })),
      at: now() };
    }
  }
  doc.plan = doc.plan.slice(1);
  if (item) doc.comps = [...L(doc.comps).filter((x: any) => x.id !== id), item];
  doc.at = now(); doc.date = today;
  if (!doc.plan.length) {
    const sc = L(doc.comps).map((x: any) => x.score);
    doc.overall = sc.length ? Math.round(sc.reduce((a: number, b: number) => a + b, 0) / sc.length) : null;
    doc.hist = [...L(doc.hist).filter((h: any) => h && h.month !== mes).slice(-11), { month: mes, overall: doc.overall }];
  }
  await put(`clients/${cid}/docs/mystery`, doc);
  return { cid, done: item ? item.name : null, left: doc.plan.length };
}

// La directora corre a mano desde la app (botón «Correr ahora»): solo admin, una marca, sin importar si es demo.
async function adminDe(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) return null;
  try { const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
    const { data: m } = await db.from("members").select("uname,role,disabled").eq("uid", data.user.id).maybeSingle();
    return m && !m.disabled && m.role === "admin" ? m : null; } catch (_) { return null; }
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if ((!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) && req.method === "POST" && !new URL(req.url).searchParams.get("mode")) {
    const adm = await adminDe(req); if (!adm) return json({ error: { code: "forbidden", message: "Solo la dirección puede correr esto." } }, 403);
    const b: any = await req.json().catch(() => ({})); const cid = String(b.cid || ""), run = String(b.run || "research");
    if (!/^[a-z0-9-]{1,40}$/.test(cid)) return json({ error: { code: "bad_request", message: "Falta la marca." } }, 400);
    if (!KEY) return json({ error: { code: "config", message: "Falta configurar la IA." } }, 500);
    if (await marcaEnPausa(cid)) return json({ error: { code: "paused", message: PAUSA_ADMIN } }, 423);
    try {
      if (run === "associations") return json({ ok: true, ...(await planStep(cid, { k: "associations", kind: "update" })) });
      if (run === "mystery") return json({ ok: true, ...(await mystery(cid, !!b.fresh)) });
      return json({ ok: true, ...(await research(cid)) });
    } catch (err) {
      await merge(`clients/${cid}/docs/research`, { error: String((err as Error).message || err), errorAt: now() }).catch(() => {});
      return json({ error: { code: "failed", message: String((err as Error).message || err) } }, 500);
    }
  }
  if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return json({ error: "no autorizado" }, 401);
  if (!KEY) return json({ error: "Falta ANTHROPIC_API_KEY" }, 500);
  const u = new URL(req.url);
  let cid = u.searchParams.get("cid");
  // marcas en pausa: se cargan una vez por corrida; si falla la lectura, se sigue como no pausadas
  const pausadas = await marcasEnPausa().catch(() => new Set<string>());
  if (cid && pausadas.has(cid)) return enPausa(cid);
  const demo = cid ? new Set<string>() : await marcasDemo(); // el reloj del servidor no corre marcas demo
  if (u.searchParams.get("mode") === "mystery") {
    // el reloj llama cada 10 minutos los días 28 a 31; solo trabaja el último día del mes y una marca por llamada
    if (!cid && !ultimoDiaMes()) return json({ done: true, why: "no es fin de mes" });
    const mes = gtNow().toISOString().slice(0, 7);
    let id = cid;
    if (!id) {
      const all = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]).filter((x: string) => !SKIP.includes(x) && !pausadas.has(x) && !demo.has(x));
      for (const x of all) { const m = await getDoc(`clients/${x}/docs/mystery`); const falta = m?.v !== 2 || (m?.month || "") !== mes || (Array.isArray(m?.plan) && m.plan.length > 0); if (falta && !(m?.failMonth === mes && (m?.fails || 0) >= 2)) { id = x; break; } }
    }
    if (!id) return json({ done: true });
    try { return json({ ok: true, ...(await mystery(id)) }); }
    catch (err) { const m = (await getDoc(`clients/${id}/docs/mystery`)) || {}; await put(`clients/${id}/docs/mystery`, { ...m, error: String((err as Error).message || err), errorAt: now(), failMonth: mes, fails: (m.failMonth === mes ? (m.fails || 0) : 0) + 1 }).catch(() => {}); return json({ ok: false, cid: id, error: String((err as Error).message || err) }, 500); }
  }
  if (u.searchParams.get("mode") === "organic") {
    const st = (await getDoc("agent/orgsync")) || {};
    const ak = (await getDoc("vault/agentkeys")) || {};
    // marcas con redes: las de ORG y las que ya eligieron su página de Meta en Conexiones
    const conMeta = (((await db.from("docs").select("path,data").like("path", "secrets/social/%")).data || []) as any[]).filter((r) => r.data?.meta?.page).map((r) => String(r.path).split("/").pop()!);
    const conRedes = new Set([...Object.keys(ORG), ...conMeta]);
    const ids = (cid ? [cid] : [...conRedes]).filter((id) => conRedes.has(id) && !pausadas.has(id) && !demo.has(id) && ak[id]?.w && (cid || now() - (st[id]?.at || 0) > 6 * 3600e3));
    const id = ids.sort((a, b) => (st[a]?.at || 0) - (st[b]?.at || 0))[0];
    if (!id) return json({ done: true });
    try { return json({ ok: true, ...(await syncOrganic(id)) }); }
    catch (err) { await put("agent/orgsync", { ...st, [id]: { ...(st[id] || {}), at: now(), errors: [String((err as Error).message || err)] } }); return json({ ok: false, cid: id, error: String((err as Error).message || err) }, 500); }
  }
  if (u.searchParams.get("mode") === "plan") {
    await agentPriv(); // la primera vez crea las llaves del agente
    const ak = (await getDoc("vault/agentkeys")) || {};
    const all = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]).filter((id: string) => !SKIP.includes(id) && !pausadas.has(id) && !demo.has(id));
    const ids = cid ? [cid] : all;
    const waiting: string[] = [];
    for (const id of ids) {
      // cliente nuevo en alta: el plan se arma cuando bl-alta lo abre (después de identificar y de la competencia)
      const al = await altaDe(id);
      if (al?.revision && !al.plan_abierto) continue;
      const job = await nextJob(id);
      if (!job) continue;
      if (job.kind !== "research" && job.k !== "webaudit" && job.k !== "associations" && !ak[id]?.w) { waiting.push(id); continue; }
      try {
        return json({ ok: true, ...(await planStep(id, job)) });
      } catch (err) {
        const rs = (await getDoc(`clients/${id}/docs/research`)) || {};
        const day = gtNow().toISOString().slice(0, 10);
        const f0 = (rs.planFails || {})[job.k];
        const n = f0 && f0.day === day ? f0.n + 1 : 1;
        await put(`clients/${id}/docs/research`, { ...rs, planError: `${job.k}: ${String((err as Error).message || err)}`, planErrorAt: now(), planFails: { ...(rs.planFails || {}), [job.k]: { day, n } } }).catch(() => {});
        return json({ ok: false, cid: id, step: job.k, error: String((err as Error).message || err) }, 500);
      }
    }
    return json({ done: true, waitingKey: waiting.length });
  }
  if (!cid) {
    // la marca con la investigación más vieja (y que no se haya hecho en las últimas 20 horas)
    const { data } = await db.from("docs").select("path").eq("parent", "clients");
    const ids0 = (data || []).map((r: any) => r.path.split("/")[1]).filter((id: string) => !SKIP.includes(id) && !pausadas.has(id) && !demo.has(id));
    const ids: string[] = []; for (const id of ids0) if (!(await altaDe(id))?.revision) ids.push(id); // clientes nuevos: los lleva bl-alta
    const ages = await Promise.all(ids.map(async (id: string) => ({ id, at: ((await getDoc(`clients/${id}/docs/research`)) || {}).at || 0 })));
    const next = ages.filter((x) => now() - x.at > 20 * 3600e3).sort((a, b) => a.at - b.at)[0];
    if (!next) return json({ done: true });
    cid = next.id;
  }
  try {
    return json({ ok: true, ...(await research(cid)) });
  } catch (err) {
    await merge(`clients/${cid}/docs/research`, { error: String((err as Error).message || err), errorAt: now() }).catch(() => {});
    return json({ ok: false, cid, error: String((err as Error).message || err) }, 500);
  }
});
