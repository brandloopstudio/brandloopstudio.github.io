// Brandloop · Escucha social automática por marca y país (versión 2).
// Cada semana (reloj del servidor) y cuando la dirección lo pide, busca lo que se publicó sobre la marca:
//   1) prensa y sitios: Google Noticias por país y por tramos de un mes;
//   2) redes sociales de terceros: búsqueda pública con Claude (Facebook, Instagram, TikTok, X, LinkedIn y YouTube);
//   3) comentarios en las cuentas de la propia marca (Facebook e Instagram), si la marca conectó Meta en Brandloop;
//   4) su competencia (hasta 5 competidores de la marca) en prensa y sitios, para el share of voice.
// Quita el ruido (homónimos, otros países, repetidas, fuera de fecha), clasifica cada mención con Claude
// (sentimiento, riesgo, tema, país y si un comentario espera respuesta) y saca hallazgos y recomendaciones que solo
// citan menciones reales. Calcula sentimiento neto, share of voice y alertas por pico (functions/bl-escucha/nucleo.ts).
// Guarda todo cifrado con la llave de la marca en clients/{cid}/docs/escucha; la app lo muestra en «Escucha social».
// Si aparece una alerta nueva de crisis o que pide atención, deja la entrega en la oficina (agente Sofía) para la directora.
// mode=pulso: revisión rápida de los últimos 3 días (solo prensa y comentarios propios) para que las alertas no esperen una semana.
// Regla de Brandloop: nada inventado. Cada mención tiene enlace y fecha; lo que no se pudo revisar se dice.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { crearRevision } from "../_shared/revision.ts";
import { paisInfo } from "../_shared/paises.ts";
import { alertas, alertasNuevas, nombreEn, sov, textoAlerta, NIVEL, paraResponder } from "./nucleo.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const A_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const C_MODEL = Deno.env.get("BL_ESCUCHA_MODEL") || "claude-haiku-5-5";          // clasificar: muchas menciones, barato
const R_MODEL = Deno.env.get("BL_ESCUCHA_REDES_MODEL") || "claude-sonnet-5-5";   // buscar en redes con web_search
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const WINDSOR_KEY = Deno.env.get("WINDSOR_API_KEY") || "";                  // respuesta automática en Instagram (acciones de Windsor)
const PRIMERA_DIAS = Number(Deno.env.get("BL_ESCUCHA_PRIMERA_DIAS") || 183);    // la primera vez: seis meses
const ESPERA_H = Number(Deno.env.get("BL_ESCUCHA_ESPERA_H") || 6);              // una corrida pedida desde la app cada 6 h
const REDES = (Deno.env.get("BL_ESCUCHA_REDES") || "1") !== "0";
// Búsqueda principal con Perplexity (política de Lu, 22 dic): revisión rápida diaria y completa cada 15 días
const P_KEY = Deno.env.get("PERPLEXITY_API_KEY") || "";
const P_DIA = Deno.env.get("BL_ESCUCHA_PPLX_DIA") || "low", P_COMPLETA = Deno.env.get("BL_ESCUCHA_PPLX_COMPLETA") || "medium";
const COMPLETA_DIAS = Number(Deno.env.get("BL_ESCUCHA_COMPLETA_DIAS") || 15);
const G = "https://graph.facebook.com/v21.0";
const MAX_RIVALES = 5, MAX_PROPIOS = 300;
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

type Pais = { iso: string; nombre: string; tld: string; medios: string[]; palabras: string[]; entera?: boolean };
const PAIS: Record<string, Pais> = {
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
// Cualquier otro país del mundo: su nombre y su dominio, sin lista de medios. Los dominios que usa todo el mundo
// (.co, .io, .tv…) no dicen de dónde es un sitio, así que no cuentan; y el nombre se busca como palabra entera («Cuba» no es «incubadora»).
const TLD_GENERICO = new Set(["ai", "cc", "co", "fm", "gg", "gl", "io", "la", "me", "ms", "sh", "tk", "to", "tv", "vc", "ws"]);
const PAIS_EXTRA = new Map<string, Pais>();
function paisDato(x: unknown): Pais | null {
  const p = PAIS[normC(x)]; if (p) return p;
  const i = paisInfo(x); if (!i) return null;
  const base = PAIS[normC(i.nombre)]; if (base) return base;
  if (!PAIS_EXTRA.has(i.iso)) { const t = i.iso === "GB" ? "uk" : i.iso.toLowerCase(); PAIS_EXTRA.set(i.iso, { iso: i.iso, nombre: i.nombre, tld: i.iso === "US" || TLD_GENERICO.has(t) ? "" : "." + t, medios: [], palabras: [normC(i.nombre)], entera: true }); }
  return PAIS_EXTRA.get(i.iso)!;
}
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

// nombre con el que se busca a un competidor: sin aclaraciones entre paréntesis ni después de «–»; fuera los sustitutos genéricos
const GENERICO = /excel|whatsapp|papel|manual|interno|in-house|freelancer|sustituto|no asegurarse|no tener|pagar |partners?\b|asistentes de ia|bancos? que|tiendas que|big four|desarrollo|compra directa|por confirmar|otros |consulta |monitoreo |calidad |agentes de |bpo |apps de |planes /i;
function nombreLimpio(n: string) { const x = String(n || "").split(/\s+[–—-]\s+|\s*\(|\s+\/\s+|\s+\+\s+/)[0].trim(); return x && !GENERICO.test(n) && x.length <= 40 ? x : ""; }
async function marca(cid: string) {
  const raw = await getDoc(`clients/${cid}`); if (!raw) return null;
  const k = await brandKey(cid); let priv: any = {};
  if (raw.e) { if (!k) return { locked: true }; try { priv = await dec(k, raw.e, `clients/${cid}`); } catch (_) { return { locked: true }; } }
  const c: any = { ...raw, ...priv };
  const countries = (Array.isArray(c.countries) && c.countries.length ? c.countries : [String(c.country || "Guatemala")]).map((p: string) => String(p).split(/[(,;]/)[0].trim());
  const esc = c.escucha || {}; // ajustes de la marca (pantalla «Escucha social»): otros nombres, palabras a excluir, cuentas propias
  const lista = (x: unknown) => (Array.isArray(x) ? x : []).map((v) => String(v).trim()).filter(Boolean);
  // competencia: la que la dirección eligió en «Escucha social» o, si no eligió, las primeras directas de Mercado → Competencia
  const comps = ((await db.from("docs").select("path,data").eq("parent", `clients/${cid}/competitors`)).data || [])
    .map((r: any) => ({ id: r.path.split("/").pop(), ...(r.data || {}) })).filter((x: any) => x.name && !x.mergedInto && !x.e)
    .sort((x: any, y: any) => (x.type === "indirecta" ? 1 : 0) - (y.type === "indirecta" ? 1 : 0) || (Number(x.order) || 0) - (Number(y.order) || 0));
  const fuera = new Set(lista(esc.sin_competidores).map(norm)), elegidos = lista(esc.competidores).slice(0, MAX_RIVALES);
  const rivales: { id: string; nombre: string }[] = [], vistos = new Set<string>();
  const sumar = (id: string, nombre: string) => { const k = norm(nombre); if (!nombre || nombre.length < 3 || vistos.has(k) || fuera.has(k) || rivales.length >= MAX_RIVALES) return; vistos.add(k); rivales.push({ id, nombre }); };
  if (elegidos.length) elegidos.forEach((n) => sumar("e-" + norm(n).replace(/[^a-z0-9]+/g, "-").slice(0, 30), n));
  else for (const x of comps) if (x.type !== "indirecta") { const n = nombreLimpio(x.name); if (n) sumar(String(x.id), n); }
  return { key: k, name: String(c.name || cid), website: String(c.website || ""), industry: String(c.industry || ""), countries,
    claves: [String(c.name || cid), ...lista(esc.claves)].filter(Boolean),
    excluir: lista(esc.excluir).map((x) => norm(x)),
    propias: lista(esc.propias).map((x) => norm(x)),
    rivales };
}
// Lu (22 dic): marcas «Demo» (modos/<cid> {demo:true}, lo pone la directora en Usuarios y accesos):
// nada corre solo para ellas; solo cuando la directora lo pide desde la app.
async function marcasDemo(): Promise<Set<string>> {
  try {
    const { data } = await db.from("docs").select("path,data").like("path", "modos/%");
    return new Set((data || []).filter((r: any) => r?.data?.demo === true).map((r: any) => String(r.path).slice(6)));
  } catch (_) { return new Set<string>(); }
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
// conteos de la corrida (sin textos ni autores): se guardan en escucha/<cid> para saber dónde se pierden las menciones
let DX: any = null;
function host(u: string) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } }
// reloj de la corrida: Supabase corta la función a los 400 s, así que cada paso mira cuánto queda
const LIMITE = 340e3; let T0 = Date.now();
const queda = () => LIMITE - (Date.now() - T0);
const dxNuevo = () => ({ pplx: { consultas: 0, ok: 0, items: 0, crudos: 0, fuentes: 0, reintentos: 0, error: "" }, bing: { consultas: 0, ok: 0, items: 0, error: "" }, google: { consultas: 0, ok: 0, items: 0, fallos: {} as Record<string, number> }, redes: { items: 0, error: "" }, propios: 0, meta: { fb: 0, ig: 0, fb_error: "", ig_error: "" }, riv: {} as Record<string, any>, recogidas: 0, candidatas: 0, nuevas: 0, motivos: {} as Record<string, number> });
async function noticias(q: string, gl: string) {
  if (DX) DX.google.consultas++;
  let ultimo = "sin respuesta";
  const url = "https://news.google.com/rss/search?" + new URLSearchParams({ q, hl: "es-419", gl, ceid: gl + ":es-419" });
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" }, signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (r && r.ok) {
      const xml = await r.text();
      if (!/<rss[\s>]/.test(xml)) { ultimo = "respuesta que no es de noticias"; break; } // p. ej. una página de consentimiento o de bloqueo
      const its = [...xml.matchAll(/<item>/g)].length; if (DX) { DX.google.ok++; DX.google.items += its; }
      return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
        const it = m[1], src = it.match(/<source url="([^"]*)">([\s\S]*?)<\/source>/);
        const titulo = tag(it, "title"), medio = src ? unx(src[2]) : "";
        const resumen = tag(it, "description"); // Google Noticias trae un resumen corto; el nombre de la marca puede estar ahí y no en el título
        return { url: tag(it, "link"), titulo: medio && titulo.endsWith(" - " + medio) ? titulo.slice(0, -(medio.length + 3)) : titulo, texto: resumen && resumen !== titulo ? resumen.slice(0, 600) : "", medio, url_fuente: src ? src[1] : "", fecha: dkey(new Date(tag(it, "pubDate") || 0)), consulta: q };
      });
    }
    ultimo = r ? "código " + r.status : "sin respuesta";
    if ((r && r.status !== 429 && r.status !== 503) || i >= 1) break;
    await sleep(2500); // Google pide bajar el ritmo: un reintento corto, no más (antes la corrida se pasaba de tiempo)
  }
  if (DX) DX.google.fallos[ultimo] = (DX.google.fallos[ultimo] || 0) + 1;
  return await bingNoticias(q); // Google bloquea seguido al servidor: Bing Noticias como respaldo
}
// Bing Noticias (RSS): sin operadores de fecha, así que el periodo se filtra después por la fecha de cada nota
async function bingNoticias(q0: string) {
  const q = q0.replace(/\s*(after|before):\S+/g, "").trim();
  if (DX) DX.bing.consultas++;
  const r = await fetch("https://www.bing.com/news/search?" + new URLSearchParams({ q, format: "rss", setlang: "es", count: "50" }), { headers: { "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" }, signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (!r || !r.ok) { if (DX) DX.bing.error = r ? "código " + r.status : "sin respuesta"; return []; }
  const xml = await r.text(); if (!/<rss[\s>]/.test(xml)) { if (DX) DX.bing.error = "respuesta que no es de noticias"; return []; }
  const out = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
    const it = m[1]; let url = tag(it, "link"); try { const u = new URL(url); if (u.hostname.endsWith("bing.com") && u.searchParams.get("url")) url = u.searchParams.get("url") || url; } catch (_) { /* tal cual */ }
    const medio = tag(it, "News:Source") || host(url);
    return { url, titulo: tag(it, "title"), texto: tag(it, "description").replace(/<[^>]+>/g, "").slice(0, 600), medio, url_fuente: url, fecha: dkey(new Date(tag(it, "pubDate") || 0)), consulta: q };
  }).filter((x) => /^https?:\/\//.test(x.url));
  if (DX) { DX.bing.ok++; DX.bing.items += out.length; }
  return out;
}

function paisesDe(m: any, brand: any) {
  const dom = norm(m.url_fuente || m.url), txt = norm(`${m.titulo} ${m.texto || ""}`), out = new Set<string>();
  for (const p of brand.countries) { const P = paisDato(p); if (!P) continue;
    if (P.medios.some((d) => dom.includes(d)) || (P.tld && new RegExp(`\\${P.tld}(/|$)`).test(dom.replace(/^https?:\/\//, "").split("/")[0] + "/")) || P.palabras.some((w) => P.entera ? ` ${txt.replace(/[^a-z0-9]+/g, " ")} `.includes(` ${w.replace(/[^a-z0-9]+/g, " ")} `) : txt.includes(w))) out.add(P.iso); }
  return [...out];
}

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

// ---------- 2b) búsqueda web con Perplexity: prensa, premios, gremiales, eventos y redes de terceros ----------
const P_MEN = { type: "object", additionalProperties: false, required: ["menciones"], properties: { menciones: { type: "array", items: { type: "object", additionalProperties: false,
  required: ["url", "fecha", "titulo", "medio", "tipo", "texto"],
  properties: { url: { type: "string" }, fecha: { type: "string" }, titulo: { type: "string" }, medio: { type: "string" }, tipo: { type: "string" }, texto: { type: "string" } } } } } };
const P_FOCOS: Record<string, string> = {
  prensa: "Prensa, revistas y medios digitales: noticias, reportajes, entrevistas, columnas, listas y rankings de medios (por ejemplo Forbes, Estrategia & Negocios, Revista Summa, Prensa Libre, República, El Financiero) que nombren a la empresa o a sus directivos hablando de ella.",
  premios: "Premios, reconocimientos, nominaciones, rankings, eventos, ferias, conferencias, foros y asociaciones gremiales o cámaras del sector en los que la empresa participe, gane o sea nombrada.",
  redes: "Publicaciones de terceros en redes sociales (LinkedIn de empresas y medios, Facebook, Instagram, X, TikTok, YouTube) que nombren a la empresa. No las cuentas oficiales de la empresa ni perfiles personales.",
  todo: "Cualquier publicación nueva: prensa, premios, eventos, gremiales, blogs y redes sociales de terceros.",
};
function pTexto(d: any) {
  if (typeof d?.output_text === "string" && d.output_text) return d.output_text;
  let t = ""; for (const o of d?.output || []) if (o?.type === "message") for (const c of o.content || []) if (c?.text) t += c.text;
  return t;
}
function pFuentes(d: any) {
  const out: Record<string, string> = {};
  for (const o of d?.output || []) if (Array.isArray(o?.results)) for (const s of o.results) if (s?.url) out[String(s.url)] = String(s.date || s.last_updated || "");
  return out;
}

async function perplexity(brand: any, foco: string, desde: string, hasta: string, effort: string) {
  if (DX) DX.pplx.consultas++;
  const cc = paisDato(brand.countries[0])?.iso || "";
  const otros = brand.claves.filter((k: string) => norm(k) !== norm(brand.name));
  const input = `Empresa: «${brand.name}»${otros.length ? ` (también la llaman ${otros.map((x: string) => `«${x}»`).join(", ")})` : ""}${brand.industry ? `, sector ${brand.industry}` : ""}${brand.website ? `, sitio ${brand.website}` : ""}. Países donde opera: ${brand.countries.join(", ")}.
Periodo: del ${desde} al ${hasta}.
Qué buscar: ${P_FOCOS[foco] || P_FOCOS.todo}
Busca a fondo en la web lo publicado en ese periodo que nombre a esta empresa (no a otra con un nombre parecido). Para cada hallazgo da el enlace exacto de la página, la fecha de publicación que muestra la página (AAAA-MM-DD), el título, el medio o sitio, el tipo (prensa, premio, gremial, evento, red_social, blog u otro) y una o dos frases de la página donde se nombra a la empresa.
No incluyas páginas del sitio propio de la empresa${brand.website ? ` (${brand.website})` : ""} ni sus perfiles oficiales en redes. Si no ves la fecha, no lo incluyas. Si no encuentras nada, devuelve la lista vacía. No inventes enlaces ni fechas.`;
  const body = { effort, instructions: "Responde en español. Devuelve solo el objeto JSON con la forma pedida.", input,
    tools: [{ type: "web_search", ...(cc ? { user_location: { country: cc } } : {}) }],
    response_format: { type: "json_schema", json_schema: { name: "bl_menciones", schema: P_MEN } } };
  let r: Response = null as any;
  for (let i = 0; ; i++) { // límite de peticiones por minuto: esperar y reintentar mientras alcance el tiempo
    r = await fetch("https://api.perplexity.ai/v1/agent", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${P_KEY}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(Math.max(30e3, Math.min(150e3, queda() - 150e3))) });
    if (r.status !== 429 || i >= 4 || queda() < 230e3) break;
    if (DX) DX.pplx.reintentos++; await r.body?.cancel(); await sleep(8000 + i * 6000);
  }
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Perplexity ${r.status}: ${String(d?.error?.message || d?.detail || "").slice(0, 160)}`);
  const t = pTexto(d).replace(/<think>[\s\S]*?<\/think>/g, "");
  let j: any = {}; try { j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch { j = {}; }
  const fuentes = pFuentes(d), hosts = new Set(Object.keys(fuentes).map(host));
  if (DX) { DX.pplx.crudos += Array.isArray(j.menciones) ? j.menciones.length : 0; DX.pplx.fuentes += Object.keys(fuentes).length; }
  const pc = Number(d?.usage?.cost?.total_cost ?? d?.usage?.total_cost);
  const items = (Array.isArray(j.menciones) ? j.menciones : []).map((x: any) => {
    const url = String(x?.url || "").trim(), fecha = /^\d{4}-\d{2}-\d{2}/.test(String(x?.fecha || "")) ? String(x.fecha).slice(0, 10) : /^\d{4}-\d{2}-\d{2}/.test(fuentes[url] || "") ? fuentes[url].slice(0, 10) : "";
    const red = (REDES_DOM.find(([dm]) => norm(url).includes(dm)) || [])[1];
    const tipo = norm(x?.tipo || "");
    return { url, fecha, titulo: String(x?.titulo || "").slice(0, 300), texto: String(x?.texto || "").slice(0, 600), medio: String(x?.medio || host(url)),
      canal: red || (tipo.includes("blog") ? "blog" : "prensa"), formato: red ? "publicacion" : "articulo", tipo, consulta: "búsqueda web (Perplexity)" };
  })
    // solo enlaces que Perplexity vio en su búsqueda (o del mismo sitio), para no guardar enlaces inventados
    .filter((x: any) => /^https?:\/\//.test(x.url) && !/linkedin\.com\/in\//.test(x.url) && (!hosts.size || hosts.has(host(x.url))));
  if (DX) { DX.pplx.ok++; DX.pplx.items += items.length; }
  return { items, cost: Number.isFinite(pc) && pc > 0 ? pc : 0.01 };
}

// ---------- 3) comentarios en las cuentas de la marca (Meta conectado en Brandloop) ----------
// Solo lectura, con el permiso que la marca dio al conectar Facebook e Instagram (secrets/social/<marca>).
// No se guarda quién comentó: solo el texto, la fecha y el enlace, y el documento queda cifrado con la llave de la marca.
async function gget(url: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(25000) }).catch((e) => ({ ok: false, json: async () => ({ error: { message: String(e) } }) } as any));
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw new Error(String(d?.error?.message || "Meta no respondió").slice(0, 160));
  return d;
}
async function propios(cid: string, desde0: string) {
  // los comentarios de las cuentas propias se leen siempre de todo el último año: los repetidos se descartan después
  const desde = dkey(new Date(Math.min(Date.parse(desde0 + "T00:00:00Z"), Date.now() - 365 * 864e5)));
  const sec = await getDoc(`secrets/social/${cid}`), meta = sec?.meta;
  const res: any = { items: [], facebook: { estado: "no_conectado", nota: "La marca no ha conectado Facebook en Brandloop." }, instagram: { estado: "no_conectado", nota: "La marca no ha conectado Instagram en Brandloop." } };
  const pg = meta && (meta.pages || []).find((p: any) => p.id === meta.page);
  if (!pg?.token) return res;
  const t0 = Date.parse(desde + "T00:00:00Z");
  try {
    const d = await gget(`${G}/${pg.id}/posts?fields=id,message,created_time,permalink_url,comments.limit(100).filter(stream){id,message,created_time,permalink_url,from{id}}&limit=50&access_token=${encodeURIComponent(pg.token)}`);
    let n = 0;
    for (const p of d.data || []) for (const c of p.comments?.data || []) {
      if (!c.message || Date.parse(c.created_time) < t0 || c.from?.id === pg.id) continue; n++;
      res.items.push({ url: c.permalink_url || p.permalink_url || "", fecha: dkey(new Date(c.created_time)), titulo: "", texto: String(c.message).slice(0, 600), medio: pg.name, canal: "facebook", formato: "comentario", origen: "propio", sobre: String(p.message || "").slice(0, 140), cid_meta: c.id, consulta: "comentarios en la página de la marca" });
    }
    res.facebook = { estado: "revisado", nota: `Comentarios en las publicaciones de la página ${pg.name} (${n} desde ${desde}).` };
  } catch (e) { res.facebook = { estado: "sin_permiso", nota: `Meta no dejó leer los comentarios de la página: ${(e as Error).message}. Hay que volver a conectar Facebook con el permiso de leer comentarios.` }; if (DX) DX.meta.fb_error = String((e as Error).message).slice(0, 120); }
  if (pg.ig) {
    try {
      const d = await gget(`${G}/${pg.ig}/media?fields=id,caption,timestamp,permalink,comments.limit(100){id,text,timestamp,username}&limit=50&access_token=${encodeURIComponent(pg.token)}`);
      let n = 0;
      for (const p of d.data || []) for (const c of p.comments?.data || []) {
        if (!c.text || Date.parse(c.timestamp) < t0 || (pg.igUser && c.username === pg.igUser)) continue; n++;
        res.items.push({ url: p.permalink || "", fecha: dkey(new Date(c.timestamp)), titulo: "", texto: String(c.text).slice(0, 600), medio: "@" + (pg.igUser || "instagram"), canal: "instagram", formato: "comentario", origen: "propio", sobre: String(p.caption || "").slice(0, 140), cid_meta: c.id, cuenta: pg.ig, consulta: "comentarios en Instagram de la marca" });
      }
      res.instagram = { estado: "revisado", nota: `Comentarios en las publicaciones de @${pg.igUser || "la cuenta"} (${n} desde ${desde}).` };
    } catch (e) { if (DX) DX.meta.ig_error = String((e as Error).message).slice(0, 120); res.instagram = { estado: "sin_permiso", nota: `Meta no dejó leer los comentarios de Instagram: ${(e as Error).message}. Hay que volver a conectar con el permiso de comentarios de Instagram.` }; }
  } else res.instagram = { estado: "no_conectado", nota: "La página conectada no tiene una cuenta de Instagram de empresa." };
  if (DX) { DX.meta.fb = res.items.filter((x: any) => x.canal === "facebook").length; DX.meta.ig = res.items.filter((x: any) => x.canal === "instagram").length; }
  return res;
}

// ---------- 3b) responder solo en Instagram (acciones de Windsor) ----------
// Se enciende por marca en Comentarios (clients/<marca>/docs/escresp → auto). Usa la llave de Windsor de Brandloop
// (secreto WINDSOR_API_KEY) y la cuenta de Instagram que la marca conectó. Facebook no tiene esta acción en Windsor.
async function windsor(connector: string, account: string, action: string, params: Record<string, unknown>) {
  const r = await fetch(`https://connectors.windsor.ai/${connector}/actions?api_key=${encodeURIComponent(WINDSOR_KEY)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ account, action, params }), signal: AbortSignal.timeout(25000) }).catch((e) => ({ ok: false, status: 0, json: async () => ({ error: String(e) }) } as any));
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok || d?.error) throw new Error(String(d?.error?.message || d?.error || d?.detail || `Windsor respondió ${r.status}`).slice(0, 160));
  return d;
}
async function responderSolo(cid: string, nuevas: any[], hoy: Date) {
  const out = { enviadas: 0, errores: 0, ultimoError: "" };
  if (!WINDSOR_KEY) return out;
  const cfg = await getDoc(`clients/${cid}/docs/escresp`).catch(() => null);
  if (!cfg?.auto) return out;
  for (const m of nuevas.filter((x) => paraResponder(x, hoy)).slice(0, 25)) {
    try { await windsor("instagram", String(m.cuenta), "reply_to_comment", { comment_id: m.cid_meta, message: String(m.c.rc).slice(0, 2200) }); m.c.auto = { at: Date.now(), ok: true }; out.enviadas++; }
    catch (e) { m.c.auto = { at: Date.now(), ok: false, error: String((e as Error).message).slice(0, 160) }; out.errores++; out.ultimoError = m.c.auto.error; }
    await sleep(400);
  }
  return out;
}

// ---------- 4) clasificar con Claude ----------
const CLS = { type: "object", additionalProperties: false, required: ["r"], properties: { r: { type: "array", items: { type: "object", additionalProperties: false,
  required: ["i", "es_marca", "pais", "sentimiento", "riesgo", "asunto", "emocion", "resumen", "responder", "duda", "resp_comentario", "resp_mensaje"],
  properties: { i: { type: "integer" }, es_marca: { type: "boolean" }, pais: { type: "string" }, sentimiento: { type: "string", enum: ["positivo", "neutral", "mixto", "negativo"] }, riesgo: { type: "string", enum: ["bajo", "medio", "alto"] }, asunto: { type: "string" }, emocion: { type: "string" }, resumen: { type: "string" }, responder: { type: "boolean" }, duda: { type: "boolean" }, resp_comentario: { type: "string" }, resp_mensaje: { type: "string" } } } } } };
async function clasificar(brand: any, lote: any[], nombre = brand.name) {
  const d = await anthropic({
    model: C_MODEL, max_tokens: 16000, output_config: { format: { type: "json_schema", schema: CLS } },
    system: `Clasificas menciones públicas de la empresa «${nombre}»${nombre === brand.name ? `${brand.industry ? `, del sector ${brand.industry}` : ""}${brand.website ? ` (${brand.website})` : ""}` : `, competidora de ${brand.name}${brand.industry ? ` en el sector ${brand.industry}` : ""}`}, que opera en ${brand.countries.join(", ")}. Para cada mención: es_marca = true solo si habla de esa empresa (no de otra con nombre parecido, ni de otro sector); un comentario en la cuenta de la propia empresa siempre es de la empresa. pais = código ISO de dos letras del país del que trata, o "" si no se sabe. sentimiento hacia la empresa. riesgo para su reputación. asunto: de qué trata en 3 a 6 palabras, iguales para menciones del mismo hecho. emocion: una palabra (confianza, interés, enojo, miedo, desconfianza, tristeza, alegría). resumen: una línea con lo que dice el texto, sin agregar nada ni nombrar personas. responder = true solo si es un comentario en la cuenta de la empresa con una pregunta, queja, reclamo o pedido que espera respuesta. duda = true si ese comentario hace una pregunta o pide información. Solo cuando responder = true, escribe dos borradores en español, en nombre de la empresa, cordiales y sin emojis de más: resp_comentario, una respuesta pública de una o dos frases para contestar en el mismo comentario (si es una duda o una queja, invita a seguir por mensaje directo y no pidas datos personales en público); y resp_mensaje, un mensaje directo más personal de dos a cuatro frases que responda la duda o atienda la queja y haga una pregunta para dar seguimiento. No inventes precios, fechas, enlaces ni datos que el comentario o la empresa no den: si la respuesta necesita un dato que no tienes, di que el equipo lo confirma y pide lo necesario. Cuando responder = false, deja resp_comentario y resp_mensaje vacíos.`,
    messages: [{ role: "user", content: lote.map((m, i) => `${i}. [${m.fecha}] ${m.origen === "propio" ? `COMENTARIO en la cuenta de la empresa en ${m.canal} (publicación: «${m.sobre || ""}»)` : `${m.medio || ""} ${m.url_fuente || m.url}`}\n${m.titulo || ""} ${m.texto || ""}`.slice(0, 800)).join("\n\n") }],
  }, Math.max(20e3, Math.min(150e3, queda() - 25e3)));
  const j = jsonOf(textOf(d)) || { r: [] }, u = d.usage || {};
  return { r: j.r || [], cost: usd(u.input_tokens, u.output_tokens, PRICE.x_in, PRICE.x_out) };
}
const SINT = { type: "object", additionalProperties: false, required: ["hallazgos", "recomendaciones"], properties: {
  hallazgos: { type: "array", items: { type: "object", additionalProperties: false, required: ["titulo", "detalle", "evidencia"], properties: { titulo: { type: "string" }, detalle: { type: "string" }, evidencia: { type: "array", items: { type: "string" } } } } },
  recomendaciones: { type: "array", items: { type: "object", additionalProperties: false, required: ["texto", "estrategia", "evidencia"], properties: { texto: { type: "string" }, estrategia: { type: "string" }, evidencia: { type: "array", items: { type: "string" } } } } } } };
async function sintesis(brand: any, men: any[], sv: any) {
  if (!men.length) return { hallazgos: [], recomendaciones: [], cost: 0 };
  const d = await anthropic({
    model: C_MODEL, max_tokens: 3000, output_config: { format: { type: "json_schema", schema: SINT } },
    system: `Eres analista de reputación de «${brand.name}». Con la lista de menciones (id, fecha, país, canal, sentimiento, riesgo, tema, título) y el share of voice frente a su competencia, escribe de 3 a 5 hallazgos y de 2 a 4 recomendaciones. Cada título lleva el dato concreto (cuántas, cuándo, dónde), sin eslóganes. Los comentarios en las cuentas de la marca están marcados como «propio»: no los cuentes como prensa. Solo afirmas lo que está en la lista y citas en evidencia los id exactos que lo respaldan. No nombres a ninguna IA ni herramienta.`,
    messages: [{ role: "user", content: `Share of voice en prensa y sitios, últimos ${sv.dias} días: ${sv.total ? sv.filas.map((f: any) => `${f.nombre} ${f.pct} % (${f.n})`).join(", ") : "sin datos"}\n\n` + men.slice(0, 250).map((m) => `${m.id} | ${m.fecha} | ${m.paises.join(",") || "-"} | ${m.canal}${m.origen === "propio" ? " propio" : ""} | ${m.c.sentimiento} | riesgo ${m.c.riesgo} | ${m.c.asunto} | ${m.titulo || String(m.texto || "").slice(0, 120)}`).join("\n") }],
  }, Math.max(15e3, Math.min(90e3, queda() - 15e3)));
  const j = jsonOf(textOf(d)) || {}, u = d.usage || {}, ids = new Set(men.map((m) => m.id));
  const ok = (l: any[]) => (Array.isArray(l) ? l : []).map((x) => ({ ...x, evidencia: (x.evidencia || []).filter((e: string) => ids.has(e)) })).filter((x) => x.evidencia.length);
  return { hallazgos: ok(j.hallazgos), recomendaciones: ok(j.recomendaciones), cost: usd(u.input_tokens, u.output_tokens, PRICE.x_in, PRICE.x_out) };
}

const hash = async (s: string) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1", te.encode(s)))).slice(0, 4).map((b) => b.toString(16).padStart(2, "0")).join("");

// ---------- 5) competencia en prensa y sitios (para el share of voice) ----------
// búsqueda web de la competencia: una sola consulta para todas, con lo que se publicó en prensa, LinkedIn y otras redes
const P_RIV = { type: "object", additionalProperties: false, required: ["menciones"], properties: { menciones: { type: "array", items: { type: "object", additionalProperties: false,
  required: ["empresa", "url", "fecha", "titulo", "medio", "texto"], properties: { empresa: { type: "string" }, url: { type: "string" }, fecha: { type: "string" }, titulo: { type: "string" }, medio: { type: "string" }, texto: { type: "string" } } } } } };
async function pplxRivales(b: any, desde: string, hasta: string) {
  if (!P_KEY || !b.rivales.length) return { items: [] as any[], cost: 0 };
  await sleep(15000); // después de las tres búsquedas de la marca, para no chocar con el límite por minuto
  const cc = paisDato(b.countries[0])?.iso || "";
  const input = `Empresas: ${b.rivales.map((r: any) => `«${r.nombre}»`).join(", ")}${b.industry ? `, del sector ${b.industry}` : ""}. Mercado: ${b.countries.join(", ")}.
Periodo: del ${desde} al ${hasta}.
Busca lo publicado en ese periodo que nombre a cada una de estas empresas: notas de prensa y revistas, premios, eventos, ferias y gremiales, y publicaciones de LinkedIn, Facebook, Instagram, X o YouTube (de ellas o de terceros). Para cada hallazgo da la empresa (tal como aparece en la lista), el enlace exacto, la fecha que muestra la página (AAAA-MM-DD), el título, el medio o red, y una frase de la página donde se nombra a la empresa. Si no ves la fecha, no lo incluyas. No inventes enlaces ni fechas. Si no hay nada, devuelve la lista vacía.`;
  const body = { effort: P_DIA, instructions: "Responde en español. Devuelve solo el objeto JSON con la forma pedida.", input, tools: [{ type: "web_search", ...(cc ? { user_location: { country: cc } } : {}) }], response_format: { type: "json_schema", json_schema: { name: "bl_rivales", schema: P_RIV } } };
  let r: Response = null as any;
  for (let i = 0; ; i++) { r = await fetch("https://api.perplexity.ai/v1/agent", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${P_KEY}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(Math.max(30e3, Math.min(150e3, queda() - 150e3))) });
    if (r.status !== 429 || i >= 3 || queda() < 230e3) break; await r.body?.cancel(); await sleep(9000 + i * 6000); }
  const d: any = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`Perplexity ${r.status}`);
  const t = pTexto(d).replace(/<think>[\s\S]*?<\/think>/g, ""); let j: any = {}; try { j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch { j = {}; }
  const hosts = new Set(Object.keys(pFuentes(d)).map(host)), pc = Number(d?.usage?.cost?.total_cost ?? d?.usage?.total_cost);
  const items = (Array.isArray(j.menciones) ? j.menciones : []).map((x: any) => ({ empresa: String(x?.empresa || ""), url: String(x?.url || "").trim(), fecha: /^\d{4}-\d{2}-\d{2}/.test(String(x?.fecha || "")) ? String(x.fecha).slice(0, 10) : "",
    titulo: String(x?.titulo || "").slice(0, 300), texto: String(x?.texto || "").slice(0, 600), medio: String(x?.medio || host(String(x?.url || ""))) }))
    .filter((x: any) => /^https?:\/\//.test(x.url) && x.fecha && !/linkedin\.com\/in\//.test(x.url) && (!hosts.size || hosts.has(host(x.url))));
  return { items, cost: Number.isFinite(pc) && pc > 0 ? pc : 0.01 };
}
async function rivales(b: any, desde: string, hasta: string, prev: any[]) {
  let cost = 0; const out: any[] = [], isos = new Set(b.countries.map((p: string) => paisDato(p)?.iso).filter(Boolean));
  let web: any[] = []; try { const w = await pplxRivales(b, desde, hasta); web = w.items; cost += w.cost; if (DX) DX.riv._web = web.length; } catch (e) { if (DX) DX.riv._web_error = String((e as Error).message).slice(0, 80); }
  for (const r of b.rivales) {
    const ant = (prev || []).find((x: any) => x.id === r.id) || { menciones: [] }, vistos = new Set(ant.menciones.map((m: any) => m.url)), titulos = new Set<string>(), cand: any[] = [];
    for (const p of [null, ...b.countries]) {
      const P = p ? paisDato(p) : null;
      for (const m of await noticias(`"${r.nombre}"${P ? ` "${P.nombre}"` : ""} after:${desde} before:${dkey(new Date(Date.parse(hasta) + 864e5))}`, P?.iso || "US")) {
        const tk = norm(m.titulo).slice(0, 90);
        if (!m.url || m.fecha < desde || m.fecha > hasta || vistos.has(m.url) || titulos.has(tk) || !nombreEn(`${m.titulo} ${m.texto || ""}`, [r.nombre])) continue;
        vistos.add(m.url); titulos.add(tk); cand.push(m);
      }
      await sleep(1200);
    }
    for (const m of web) if (norm(m.empresa) === norm(r.nombre) || nombreEn(`${m.empresa} ${m.titulo} ${m.texto}`, [r.nombre])) {
      const tk = norm(m.titulo).slice(0, 90); if (m.fecha < desde || m.fecha > hasta || vistos.has(m.url) || (tk && titulos.has(tk))) continue;
      vistos.add(m.url); if (tk) titulos.add(tk); cand.push({ ...m, consulta: "búsqueda web (Perplexity)" });
    }
    if (DX) DX.riv[r.nombre] = { cand: cand.length, nuevas: 0 };
    const nuevas: any[] = [];
    if (cand.length) {
      const lote = cand.sort((x, z) => z.fecha.localeCompare(x.fecha)).slice(0, 40);
      try { const { r: cl, cost: c } = await clasificar(b, lote, r.nombre); cost += c;
        for (const x of cl) { const m = lote[x.i]; if (!m || !x.es_marca) continue; const paises = [...new Set([...paisesDe(m, b), ...(x.pais && isos.has(x.pais) ? [x.pais] : [])])]; if (!paises.length && x.pais && !isos.has(x.pais) && m.consulta !== "búsqueda web (Perplexity)") continue;
          nuevas.push({ id: "c" + await hash(m.url), fecha: m.fecha, titulo: m.titulo, url: m.url, medio: m.medio, paises, sentimiento: x.sentimiento, canal: (REDES_DOM.find(([dm]) => norm(m.url).includes(dm)) || [])[1] || "prensa" }); }
        if (DX) DX.riv[r.nombre].nuevas = nuevas.length;
      } catch (_) { /* esta vez sin la competencia */ }
    }
    const corte = dkey(new Date(Date.parse(hasta) - 120 * 864e5)); // cuatro meses bastan para comparar
    const todas = [...nuevas, ...ant.menciones].sort((a: any, z: any) => z.fecha.localeCompare(a.fecha));
    out.push({ id: r.id, nombre: r.nombre, ultima: todas[0] ? { fecha: todas[0].fecha, titulo: todas[0].titulo, url: todas[0].url, medio: todas[0].medio } : ant.ultima || null, menciones: todas.filter((m: any) => m.fecha >= corte).sort((a: any, z: any) => z.fecha.localeCompare(a.fecha)).slice(0, 200) });
  }
  return { out, cost };
}

// ---------- corrida completa (o pulso de 3 días) ----------
async function correr(cid: string, b: any, prev: any, pulso = false) {
  const hoy = gtNow(), hasta = dkey(hoy);
  const desde = pulso ? dkey(new Date(hoy.getTime() - 3 * 864e5)) : prev?.hasta ? dkey(new Date(Math.min(Date.parse(prev.hasta) - 3 * 864e5, hoy.getTime() - 14 * 864e5))) : dkey(new Date(hoy.getTime() - PRIMERA_DIAS * 864e5));
  let cost = 0; const crudo: any[] = []; DX = dxNuevo(); T0 = Date.now();
  // competencia (solo la completa) y comentarios propios corren a la vez que la búsqueda, para no pasarse de tiempo
  const rvP = !pulso && b.rivales.length ? rivales(b, prev?.hasta && (prev?.competencia || []).some((r: any) => (r.menciones || []).length) ? desde : dkey(new Date(hoy.getTime() - 90 * 864e5)), hasta, prev?.competencia || []).catch(() => null) : Promise.resolve(null);
  const prP = propios(cid, pulso ? desde : prev?.hasta ? desde : dkey(new Date(hoy.getTime() - 60 * 864e5))); prP.catch(() => {});
  // prensa y sitios: la marca sola y con el nombre de cada país; un tramo por mes la primera vez
  // Google Noticias: una búsqueda por nombre y país para todo el periodo (antes era por mes y la corrida se pasaba de tiempo)
  const gn = (async () => { for (const clave of b.claves.slice(0, 3)) for (const p of [null, ...b.countries.slice(0, 4)]) {
    const P = p ? paisDato(p) : null;
    const q = `"${clave}"${P ? ` "${P.nombre}"` : ""} after:${desde} before:${dkey(new Date(Date.parse(hasta) + 864e5))}`;
    crudo.push(...(await noticias(q, P?.iso || "US")).map((x) => ({ ...x, canal: "prensa", formato: "articulo" })));
    await sleep(700);
  } })();
  // Perplexity, en paralelo: la completa busca prensa, premios y gremiales, y redes; la diaria hace una búsqueda corta de todo
  let pplxErr = "";
  const px = P_KEY ? Promise.allSettled((pulso ? ["todo"] : ["prensa", "premios", "redes"]).map((f, i) => sleep(i * 5000).then(() => perplexity(b, f, desde, hasta, pulso ? P_DIA : P_COMPLETA))))
    .then((rs) => { for (const r of rs) { if (r.status === "fulfilled") { crudo.push(...r.value.items); cost += r.value.cost; } else pplxErr = String((r.reason as Error)?.message || r.reason).slice(0, 160); } }) : Promise.resolve();
  await Promise.all([gn, px]); if (DX && pplxErr) DX.pplx.error = pplxErr;
  let redesOk = !!P_KEY && DX.pplx.ok > 0, redesErr = P_KEY && !DX.pplx.ok ? pplxErr : "";
  if (!pulso && REDES && A_KEY && !P_KEY) { try { const r = await redes(b, desde, hasta); crudo.push(...r.items); cost += r.cost; redesOk = true; DX.redes.items = r.items.length; } catch (e) { redesErr = String((e as Error).message).slice(0, 140); DX.redes.error = redesErr; } }
  // comentarios en las cuentas de la marca: desde la última corrida (la primera vez, 60 días)
  const pr = await prP;
  crudo.push(...pr.items); DX.propios = pr.items.length;
  // filtro
  const motivos: Record<string, number> = {}, vistos = new Set((prev?.menciones || []).map((m: any) => m.url + "|" + (m.cid_meta || ""))), titulos = new Set<string>(), cand: any[] = [];
  const no = (k: string) => { motivos[k] = (motivos[k] || 0) + 1; };
  for (const m of crudo) {
    if (!m.url || !m.fecha) { no("sin enlace o sin fecha"); continue; }
    if (m.fecha < desde.slice(0, 10) && m.origen !== "propio") { no("fuera del periodo"); continue; }
    if (m.fecha > hasta) { no("fuera del periodo"); continue; }
    const tk = m.origen === "propio" ? "" : norm(m.titulo || m.texto).slice(0, 90), uk = m.url + "|" + (m.cid_meta || "");
    if (vistos.has(uk) || (tk && titulos.has(tk))) { no("repetida"); continue; }
    vistos.add(uk); if (tk) titulos.add(tk);
    const txt = `${m.titulo} ${m.texto || ""}`;
    if (m.origen !== "propio") {
      if (!nombreEn(txt, b.claves) && m.canal !== "prensa") { no("no nombra a la marca"); continue; } // prensa: Google ya encontró el nombre dentro de la nota; Claude descarta homónimos
      if (b.excluir.some((x: string) => norm(txt).includes(x))) { no("excluido"); continue; }
      if (b.propias.some((x: string) => norm(m.url).includes(x))) { no("publicación de la propia marca"); continue; }
    }
    cand.push(m);
  }
  DX.recogidas = crudo.length; DX.candidatas = cand.length;
  // clasificar en lotes de 40; Claude también descarta homónimos y otros países
  const nuevas: any[] = [], isos = new Set(b.countries.map((p: string) => paisDato(p)?.iso).filter(Boolean)), principal = paisDato(b.countries[0])?.iso || "";
  cand.sort((x, z) => (z.consulta === "búsqueda web (Perplexity)" ? 1 : 0) - (x.consulta === "búsqueda web (Perplexity)" ? 1 : 0)); // primero lo de la búsqueda web (prensa, premios)
  const lotes: any[][] = []; for (let i = 0; i < Math.min(cand.length, 160); i += 40) lotes.push(cand.slice(i, i + 40));
  if (cand.length > 160) motivos["sin revisar por tiempo"] = cand.length - 160;
  const cls = await Promise.all(lotes.map((lote) => clasificar(b, lote).catch(() => ({ r: [], cost: 0, fallo: true }))));
  for (let k = 0; k < lotes.length; k++) {
    const lote = lotes[k], { r, cost: c } = cls[k] as any; cost += c; if ((cls[k] as any).fallo) { motivos["sin revisar por tiempo"] = (motivos["sin revisar por tiempo"] || 0) + lote.length; continue; }
    for (const x of r) { const m = lote[x.i]; if (!m) continue;
      const propio = m.origen === "propio";
      if (!x.es_marca && !propio) { no("otra empresa con el mismo nombre"); continue; }
      const paises = propio ? [x.pais && isos.has(x.pais) ? x.pais : principal].filter(Boolean) : [...new Set([...paisesDe(m, b), ...(x.pais && isos.has(x.pais) ? [x.pais] : [])])];
      if (!paises.length && x.pais && !isos.has(x.pais)) { no("otro país"); continue; }
      // sin señal de país: si la marca está en un solo país, es de ese país; si está en varios, se guarda sin país (sale en «Todos»)
      if (!paises.length && isos.size === 1) paises.push(principal);
      nuevas.push({ id: "m" + await hash(m.url + (m.cid_meta || "")), fecha: m.fecha, titulo: m.titulo, texto: (m.texto || m.titulo || "").slice(0, 500), url: m.url, medio: m.medio, paises, origen: propio ? "propio" : "organico", canal: m.canal, formato: m.formato,
        ...(m.cid_meta ? { cid_meta: m.cid_meta, sobre: m.sobre, ...(m.cuenta ? { cuenta: m.cuenta } : {}) } : {}),
        traza: propio ? "Comentario en la cuenta de la marca (Meta)" : m.consulta === "búsqueda pública en redes" ? "Búsqueda pública en redes" : m.consulta === "búsqueda web (Perplexity)" ? "Búsqueda web en medios, premios y redes" : `Google Noticias «${m.consulta}»`,
        c: { sentimiento: x.sentimiento, riesgo: x.riesgo, asunto: x.asunto, emocion: x.emocion, resumen: x.resumen, responder: propio && !!x.responder,
          ...(propio && x.responder ? { duda: !!x.duda, rc: String(x.resp_comentario || "").slice(0, 400), rm: String(x.resp_mensaje || "").slice(0, 900) } : {}) } });
    }
  }
  // respuesta automática: solo comentarios nuevos de Instagram, de los últimos 3 días, que esperan respuesta y no son de riesgo alto
  DX.nuevas = nuevas.length; DX.motivos = { ...motivos };
  const auto = await responderSolo(cid, nuevas, hoy); 
  const corte = dkey(new Date(hoy.getTime() - 366 * 864e5));
  let menciones = [...nuevas, ...(prev?.menciones || []).map((m: any) => { const { calidad, ...r } = m; return r; })].filter((m) => m.fecha >= corte).sort((a, z) => z.fecha.localeCompare(a.fecha));
  const prop = menciones.filter((m) => m.origen === "propio"); if (prop.length > MAX_PROPIOS) { const fuera = new Set(prop.slice(MAX_PROPIOS).map((m) => m.id)); menciones = menciones.filter((m) => !fuera.has(m.id)); }
  // competencia: solo en la corrida semanal
  let competencia = prev?.competencia || [];
  if (!pulso && b.rivales.length) { const rv = await Promise.race([rvP, new Promise((r) => setTimeout(() => r(null), Math.max(0, queda() - 60e3)))]) as any; if (rv) { competencia = rv.out; cost += rv.cost; } }
  else if (!b.rivales.length) competencia = [];
  const sv = sov(menciones, competencia, hasta, 30, b.name);
  const viejo = { hallazgos: prev?.hallazgos || [], recomendaciones: prev?.recomendaciones || [], cost: 0 };
  const s = pulso || queda() < 30e3 ? viejo : await sintesis(b, menciones, sv).catch(() => viejo); cost += s.cost; DX.segundos = Math.round((Date.now() - T0) / 1000);
  const n = "Búsqueda pública: solo lo que los buscadores muestran con fecha.";
  const pOk = DX.pplx.ok > 0, gFallo = DX.google.consultas > 0 && DX.google.ok === 0 && !pOk, gParcial = !pOk && DX.google.ok > 0 && DX.google.ok < DX.google.consultas;
  const gNota = gFallo ? "Google Noticias no respondió esta vez (" + Object.keys(DX.google.fallos).join(", ") + "). No se revisó prensa ni sitios." : gParcial ? `Google Noticias respondió ${DX.google.ok} de ${DX.google.consultas} búsquedas.` : "";
  const cobertura: Record<string, any> = gFallo ? { prensa: { estado: "no_incluido", nota: gNota }, blog: { estado: "no_incluido", nota: gNota } }
    : { prensa: { estado: gParcial ? "parcial" : "revisado", nota: (pOk ? "Búsqueda web en medios, premios y gremiales" + (DX.google.ok ? " y Google Noticias" : "") : "Google Noticias por país") + (gParcial ? ". " + gNota : "") }, blog: { estado: gParcial ? "parcial" : "revisado", nota: pOk ? "Búsqueda web" : "Google Noticias" + (gParcial ? ". " + gNota : "") } };
  const prevCob = prev?.cobertura || {};
  for (const r of ["facebook", "instagram", "tiktok", "x", "linkedin", "youtube"]) {
    const pub = pulso ? (prevCob[r]?.publica || prevCob[r] || { estado: "no_incluido", nota: "" }) : redesOk ? { estado: "parcial", nota: n } : { estado: "no_incluido", nota: redesErr ? "La búsqueda en redes falló esta vez: " + redesErr : "" };
    const own = r === "facebook" || r === "instagram" ? pr[r] : null;
    cobertura[r] = !own || own.estado === "no_conectado" && pub.estado !== "no_incluido" ? (own ? { ...pub, nota: (pub.nota || "") + " " + own.nota, publica: pub, propia: own } : pub)
      : { estado: own.estado === "revisado" ? "revisado" : own.estado, nota: own.nota + (pub.nota ? " " + pub.nota : ""), publica: pub, propia: own };
  }
  const isosL = b.countries.map((p: string) => paisDato(p)?.iso).filter(Boolean);
  const al = alertas(menciones, hasta, isosL);
  // reporte de cada revisión, aunque no haya nada: qué se revisó, cuánto se leyó y qué se encontró (no sonar = todo bien)
  const own = pr.facebook?.estado === "revisado" || pr.instagram?.estado === "revisado";
  const reporte = { at: Date.now(), tipo: pulso ? "diaria" : "completa", desde, hasta,
    fuentes: [
      { id: "medios", nombre: "Prensa, revistas y medios digitales", ok: pOk || DX.google.ok > 0 },
      { id: "premios", nombre: "Premios, eventos y gremiales", ok: pOk },
      { id: "redes", nombre: "Redes sociales de otros (LinkedIn, Facebook, Instagram, X, TikTok, YouTube)", ok: redesOk },
      { id: "propias", nombre: "Comentarios en tus cuentas de Facebook e Instagram", ok: own, sin_conectar: !own && (pr.facebook?.estado === "no_conectado") },
    ],
    leidas: crudo.length, nuevas: nuevas.length,
    negativas: nuevas.filter((m) => m.c.sentimiento === "negativo" || m.c.riesgo === "alto").length,
    positivas: nuevas.filter((m) => m.c.sentimiento === "positivo").length,
    descartes: motivos, ids: nuevas.slice(0, 12).map((m) => m.id) };
  return { v: 2, at: Date.now(), desde: prev?.desde && prev.desde < desde ? prev.desde : desde, hasta: pulso && prev?.hasta && prev.hasta > hasta ? prev.hasta : hasta, paises: isosL.length ? isosL : b.countries,
    marca: b.name, claves: b.claves, recogidas: (prev?.recogidas || 0) + crudo.length, descartadas: (prev?.descartadas || 0) + crudo.length - nuevas.length,
    motivos: Object.fromEntries([...new Set([...Object.keys(motivos), ...Object.keys(prev?.motivos || {})])].map((k) => [k, (motivos[k] || 0) + ((prev?.motivos || {})[k] || 0)])),
    canales: [["facebook", "Facebook", "red"], ["instagram", "Instagram", "red"], ["tiktok", "TikTok", "red"], ["x", "X (Twitter)", "red"], ["linkedin", "LinkedIn", "red"], ["youtube", "YouTube", "red"], ["prensa", "Prensa", "web"], ["blog", "Blogs y sitios", "web"]].map(([id, nombre, grupo]) => ({ id, nombre, grupo })),
    formatos: { publicacion: "Publicación", comentario: "Comentario", articulo: "Artículo" },
    cobertura, menciones, competencia, sov: sv, reporte, reportes: [reporte, ...(prev?.reportes || [])].slice(0, 30), hallazgos: s.hallazgos, recomendaciones: s.recomendaciones, alertas: al,
    pulso_at: pulso ? Date.now() : prev?.pulso_at || 0, semana_at: pulso ? prev?.semana_at || prev?.at || 0 : Date.now(),
    usd: Math.round(((prev?.usd || 0) + cost) * 10000) / 10000, ultima: { tipo: pulso ? "pulso" : "semana", nuevas: nuevas.length, recogidas: crudo.length, usd: Math.round(cost * 10000) / 10000, redes_error: redesErr || null, diag: DX } };
}

// alerta nueva de crisis o que pide atención: la agente de escucha la deja en la oficina para la directora (solo dirección la ve)
async function avisarOficina(cid: string, marca: string, nuevas: any[], men: any[]) {
  for (const a of nuevas) {
    const id = `${dkey(gtNow()).replace(/-/g, "")}-sofia-${a.id}`, path = `office/${cid}/tasks/${id}`;
    if (await getDoc(path)) continue;
    const now = Date.now();
    await put(path, { brand: cid, agent: "sofia", brief: `Alerta de escucha social: ${NIVEL[a.nivel] || a.nivel}${a.pais ? " en " + a.pais : ""}`, src: "alerta", files: [], st: "revisar", out: textoAlerta(marca, a, men), ver: 1, ca: now, ua: now });
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = new URL(req.url), body = await req.json().catch(() => ({})), mode = String(body.mode || u.searchParams.get("mode") || "correr");
    let cid = String(body.cid || "");
    const pulso = mode === "pulso" || mode === "pulsos";
    // Reloj del servidor (pg_cron, con la llave de los agentes): cada vez toma UNA marca para no pasarse de tiempo.
    //  - semana: la que lleva más de 7 días sin escucha completa (o nunca la tuvo);
    //  - pulsos: la que lleva más de 20 horas sin pulso (solo marcas que ya tienen su primera escucha).
    if (mode === "semana" || mode === "pulsos") {
      if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return err("forbidden");
      const cids = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]);
      const st = Object.fromEntries(((await db.from("docs").select("path,data").like("path", "escucha/%")).data || []).map((r: any) => [r.path.split("/")[1], r.data]));
      const due = [], demo = await marcasDemo();
      for (const c of cids) {
        const e: any = st[c] || {};
        if (e.off || (e.corriendo && Date.now() - e.corriendo < 400e3) || (e.errAt && Date.now() - e.errAt < (pulso ? 6 * 3600e3 : 864e5))) continue;
        if (pulso ? (!e.at || Date.now() - Math.max(e.at, e.pulso || 0) < 20 * 3600e3) : (e.at && Date.now() - e.at < COMPLETA_DIAS * 864e5)) continue;
        if (demo.has(c)) continue; // marca demo: solo cuando la directora la corre
        if (await marcaEnPausa(c)) continue; if ((await REVISION.altaDe(c))?.revision) continue; /* cliente nuevo: la primera corrida la pide bl-alta */
        due.push([c, pulso ? Math.max(e.at || 0, e.pulso || 0) : e.at || 0]);
      }
      due.sort((a: any, z: any) => a[1] - z[1]); if (!due.length) return json({ ok: true, nada: true });
      cid = String(due[0][0]);
    }
    if (!cid) return err("bad_request", "Falta la marca.");
    const m = await member(req); if (!m || !puede(m, cid)) return err("forbidden", "Sin acceso a esta marca.");
    if (await marcaEnPausa(cid)) return err("paused", m.role === "admin" ? "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla." : "Esta función no está disponible por ahora.");
    const est = (await getDoc(`escucha/${cid}`)) || {};
    if (mode === "estado") return json({ corriendo: !!est.corriendo && Date.now() - est.corriendo < 400e3, at: est.at || 0, pulso: est.pulso || 0, nuevas: est.nuevas ?? null, error: est.errAt && est.errAt > (est.at || 0) ? est.error || "" : "" });
    // las corridas gastan: solo la dirección o el reloj del servidor las piden
    if (!m.auto && m.role !== "admin") return err("forbidden", "Solo la dirección puede pedir una búsqueda nueva.");
    if (!A_KEY) return err("config", "Falta configurar la clasificación.");
    const b: any = await marca(cid); if (!b) return err("not_found", "No existe la marca.");
    if (b.locked) return err("locked", "La marca no le ha dado su llave a los agentes.");
    if (est.off && !body.force) return json({ ok: true, apagada: true });
    if (!m.auto && !body.force && est.at && Date.now() - est.at < ESPERA_H * 3600e3) return json({ ok: true, reciente: true, at: est.at });
    if (est.corriendo && Date.now() - est.corriendo < 400e3) return json({ ok: true, corriendo: true });
    const path = `clients/${cid}/docs/escucha`, raw = await REVISION.getDoc(path);
    let prev: any = null; if (raw?.e) { try { prev = await dec(b.key, raw.e, AAD(cid)); } catch (_) { prev = null; } }
    if (pulso && !prev) return json({ ok: true, sin_primera: true });
    await put(`escucha/${cid}`, { ...est, corriendo: Date.now() });
    // si cambiaron los países, se busca otra vez desde el inicio para los nuevos
    if (!pulso && prev && b.countries.map((p: string) => paisDato(p)?.iso).some((p: string) => p && !(prev.paises || []).includes(p))) prev = { ...prev, hasta: null };
    const tarea = (async () => {
      try {
        const out = await correr(cid, b, prev, pulso);
        await REVISION.put(path, { e: await enc(b.key, out, AAD(cid)) });
        await put(`escucha/${cid}`, pulso ? { ...est, corriendo: 0, pulso: Date.now(), nuevas_pulso: out.ultima.nuevas, diag_pulso: out.ultima.diag } : { at: Date.now(), pulso: est.pulso || 0, nuevas: out.ultima.nuevas, usd: out.ultima.usd, corriendo: 0, redes_error: out.ultima.redes_error, diag: out.ultima.diag });
        if (!(await REVISION.enRevision(path))) await avisarOficina(cid, b.name, alertasNuevas(out.alertas, prev?.alertas || []).slice(0, 1), out.menciones) /* una entrega por corrida: la alerta más general */.catch(() => {});
      } catch (e) { await put(`escucha/${cid}`, { ...est, corriendo: 0, error: String((e as Error).message).slice(0, 200), errAt: Date.now() }); }
    })();
    // @ts-ignore EdgeRuntime existe en Supabase: la búsqueda sigue después de responder
    if (typeof EdgeRuntime !== "undefined") { EdgeRuntime.waitUntil(tarea); return json({ ok: true, iniciada: true }); }
    await tarea; return json({ ok: true, terminada: true });
  } catch (e) { return err("error", String((e as Error).message).slice(0, 200)); }
});
