// Brandloop · bl-alta: cliente nuevo con solo nombre, página y comentarios de Luisa.
// La lógica está en nucleo.ts (se prueba en la computadora); aquí solo va lo del servidor:
// base de datos, llaves de las marcas, llamadas a las otras funciones y quién puede pedir qué.
//
// POST JSON con sesión de administración:
//   {mode:"iniciar", cid, nombre, web, notas, paises?, sector?}   → crea alta/<cid> y guarda notas/<cid>
//   {mode:"estado", cid?}                                         → altas en curso (o una) con sus pasos y avisos
//   {mode:"borradores", cid, paso}                                → lo que espera la revisión de ese paso (abierto)
//   {mode:"aprobar", cid, paso|"todo", paises?, cita?}            → pasa el borrador a clients/<cid>
//   {mode:"rechazar", cid, paso, repetir, motivo?}                → lo descarta o lo vuelve a poner en la cola
//   {mode:"notas", cid, texto} · {mode:"leer_notas", cid}         → «Lo que sé de esta marca»
//   {mode:"tope", cid, tope}                                      → cambia el tope de gasto de esa alta
// Reloj (pg_cron, cada 2 min, con la llave de los agentes): ?mode=trabajo → un paso de una marca.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import * as N from "./nucleo.ts";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const db = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || "";
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const A_KEY = (Deno.env.get("ANTHROPIC_API_KEY") || "").trim();
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const Q_MODEL = Deno.env.get("BL_ALTA_MODEL") || "claude-haiku-5-5";
const TOPE = Number(Deno.env.get("BL_ALTA_MAX_USD") || 6);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json", "cache-control": "no-store" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");

// ---------- base ----------
const base: N.Base = {
  async get(path) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; },
  async put(path, data) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw new Error(error.message); },
  async list(parent) { const { data } = await db.from("docs").select("path,data").eq("parent", parent); return (data || []) as N.Fila[]; },
  async del(path) { const { error } = await db.from("docs").delete().eq("path", path); if (error) throw new Error(error.message); },
};

// ---------- llaves de las marcas (las mismas que usan la oficina y la revisión de cada noche) ----------
const te = new TextEncoder(), td = new TextDecoder();
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(u: Uint8Array) { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, Array.from(u.subarray(i, i + 0x8000))); return btoa(s); }
let PRIV: CryptoKey | null = null; const BK: Record<string, CryptoKey | null> = {};
async function brandKey(cid: string) {
  if (BK[cid]) return BK[cid];
  try {
    if (!PRIV) { const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(); const jwk = (data as any)?.data?.priv; if (!jwk) return null; PRIV = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]); }
    const w = ((await base.get("vault/agentkeys")) || {})[cid]?.w; if (!w) return null;
    const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, PRIV, ub64(w)));
    return (BK[cid] = await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]));
  } catch (_) { return null; }
}
async function cifrar(cid: string, o: unknown, aad: string) {
  const k = await brandKey(cid); if (!k) return null;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(o))));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out);
}
async function descifrar(cid: string, s: string, aad: string) {
  const k = await brandKey(cid); if (!k) throw new Error("llave");
  const u = ub64(s); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: te.encode(aad) }, k, u.slice(12))));
}

// ---------- llamadas ----------
async function llamar(name: string, body: unknown, query = "") {
  const r = await fetch(`${SB_URL}/functions/v1/${name}${query ? "?" + query : ""}`, { method: "POST", headers: { "content-type": "application/json", apikey: ANON, authorization: `Bearer ${ANON}`, "x-agent-key": AGENT_KEY }, body: JSON.stringify(body ?? {}), signal: AbortSignal.timeout(145000) });
  if (r.status === 404) throw new Error(`${name} 404 not found`);
  const d: any = await r.json().catch(() => ({}));
  if (d?.error) { const e = d.error; throw new Error(typeof e === "string" ? e : `${e.code || "error"}: ${e.message || ""}`.slice(0, 300)); }
  if (!r.ok && !d?.done) throw new Error(`${name} ${r.status}`);
  return d;
}
async function preguntar(prompt: string) {
  if (!A_KEY) throw new Error("sin_clave: falta la clave del modelo de lenguaje");
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": API_VERSION, "content-type": "application/json", "x-api-key": A_KEY }, body: JSON.stringify({ model: Q_MODEL, max_tokens: 1200, messages: [{ role: "user", content: prompt }] }), signal: AbortSignal.timeout(60000) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Modelo ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  const t = (d.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
  let data: any = null; try { data = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch (_) { data = null; }
  const u = d.usage || {};
  return { data, usd: ((Number(u.input_tokens) || 0) * 1 + (Number(u.output_tokens) || 0) * 5) / 1e6 };
}
async function alertar(proveedor: string, msg: string) {
  const BILL = /credit balance|insufficient_quota|billing|payment required|\b402\b/i;
  const a: any = (await base.get("nightly/alerts")) || {}; a.providers = a.providers || {};
  a.providers[proveedor] = { ok: false, why: BILL.test(msg) ? "saldo" : /clave|key|401|403/i.test(msg) ? "clave" : "error", msg: msg.slice(0, 200), at: Date.now() };
  await base.put("nightly/alerts", a);
}
const deps: N.Deps = {
  base, llamar, preguntar, cifrar, descifrar, alertar, ahora: () => Date.now(), tope: TOPE,
  claves: { Claude: !!A_KEY, Gemini: !!Deno.env.get("GEMINI_API_KEY"), ChatGPT: !!Deno.env.get("OPENAI_API_KEY"), Perplexity: !!Deno.env.get("PERPLEXITY_API_KEY") },
};

// ---------- quién pide ----------
async function admin(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt || jwt.split(".").length !== 3) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled && m.role === "admin" ? { uname: String(m.uname || "admin") } : null;
}
async function abrirBorrador(cid: string, f: N.Fila) {
  const b = f.data || {};
  let doc = b.doc;
  if (doc?.e) { try { doc = await descifrar(cid, doc.e, aadDe(b.destino)); } catch (_) { doc = { cifrado: true }; } }
  return { id: f.path.split("/").pop(), destino: b.destino, paso: b.paso, at: b.at, doc, parche: b.parche, parche_privado: b.parche_privado };
}
// mismo AAD que la app: colecciones cifradas usan la ruta del padre; documentos de docs/ usan clients/<cid>/docs
function aadDe(destino: string) { return parentOf(destino); }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  let b: any = {}; try { b = await req.json(); } catch (_) { b = {}; }
  const mode = String(b.mode || u.searchParams.get("mode") || "");
  try {
    if (mode === "trabajo") {
      if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return err("forbidden", "", 401);
      return json(await N.trabajar(deps, u.searchParams.get("cid") || undefined));
    }
    const m = await admin(req); if (!m) return err("forbidden", "Solo la administración", 401);
    const cid = String(b.cid || "");
    if (mode === "estado") {
      if (cid) return json({ alta: await base.get(`alta/${cid}`) });
      const filas = await base.list("alta");
      return json({ altas: filas.map((f) => f.data).filter(Boolean).sort((x: any, y: any) => (y.creado?.at || 0) - (x.creado?.at || 0)) });
    }
    if (!N.CID_OK.test(cid)) return err("bad_request", "Marca inválida", 400);
    if (mode === "iniciar") return json(await N.iniciar(deps, { cid, nombre: b.nombre, web: b.web, notas: b.notas, paises: Array.isArray(b.paises) ? b.paises.map(String) : [], sector: b.sector, por: m.uname }));
    if (mode === "borradores") { const filas = await N.borradoresDe(deps, cid, String(b.paso || "")); return json({ borradores: await Promise.all(filas.map((f) => abrirBorrador(cid, f))) }); }
    if (mode === "aprobar") return json({ alta: await N.aprobar(deps, cid, String(b.paso || ""), m.uname, { paises: Array.isArray(b.paises) ? b.paises.map(String) : undefined, cita: b.cita ? String(b.cita).slice(0, 300) : undefined }) });
    if (mode === "rechazar") return json({ alta: await N.rechazar(deps, cid, String(b.paso || ""), m.uname, b.repetir === true, String(b.motivo || "").slice(0, 300)) });
    if (mode === "notas") return json(await N.guardarNotas(deps, cid, String(b.texto || ""), m.uname));
    if (mode === "leer_notas") { const cur = await base.get(`notas/${cid}`); return json({ texto: await N.leerNotas(deps, cid), at: cur?.at || 0, por: cur?.por || "" }); }
    if (mode === "tope") return json({ alta: await N.cambiarTope(deps, cid, Number(b.tope)) });
    return err("bad_request", "Modo desconocido", 400);
  } catch (e) { return err("failed", String((e as Error).message || e).slice(0, 300)); }
});
