// Brandloop · Investigación con Perplexity (Agent API): identificar la marca, analizar la competencia
// e investigar el mercado, siempre por país y con fuentes. La app manda la tarea; la función pregunta a
// Perplexity, pide la respuesta en JSON con forma fija y devuelve el resultado con sus citas.
// La función no escribe en la base: los docs de cada marca van cifrados y los guarda la app.
// Regla de Brandloop: nada inventado. Todo dato debe venir de una fuente citada; si no hay, va vacío.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { isoPais } from "../_shared/paises.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const P_KEY = Deno.env.get("PERPLEXITY_API_KEY") || "";
const P_MODEL = Deno.env.get("PERPLEXITY_EFFORT") || "low";       // nivel normal: investigación ligera con fuentes
const P_DEEP = Deno.env.get("PERPLEXITY_DEEP_EFFORT") || "medium"; // «a fondo»: más fuentes y pasos, más lento y caro
const MAX_DAY = Number(Deno.env.get("BL_RESEARCH_MAX_DAY") || 20); // investigaciones por persona y día
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const clean = (s: unknown, n: number) => String(s ?? "").slice(0, n);

// País → código ISO para que Perplexity busque como alguien de ese país: cualquiera del mundo (_shared/paises.ts).
// Uno que no se reconoce se investiga por su nombre, sin código; nunca se cambia por otro país.
const iso = isoPais;

const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
// Si una IA responde que se acabó el saldo o que la clave no sirve, queda el aviso en el inicio de la admin
// (nightly/alerts, solo lo lee la admin); cuando vuelve a responder bien, el aviso se quita solo.
const BILL = /credit balance|insufficient_quota|exceeded your current quota|billing|payment required|insufficient (credits|funds|balance)|out of credits|\b402\b/i;
const BADKEY = /\b401\b|\b403\b|invalid[ _-]?(api[ _-]?)?key|incorrect api key|unauthorized/i;
async function alertAI(provider: string, msg: string | null) {
  try {
    const { data } = await db.from("docs").select("data").eq("path", "nightly/alerts").maybeSingle();
    const a: any = data?.data || {}; a.providers = a.providers || {}; const cur = a.providers[provider];
    if (msg === null) { if (!cur || cur.ok) return; a.providers[provider] = { ok: true, at: Date.now() }; }
    else a.providers[provider] = { ok: false, why: BILL.test(msg) ? "saldo" : "clave", msg: msg.slice(0, 200), at: Date.now() };
    await db.from("docs").upsert({ path: "nightly/alerts", parent: "nightly", data: a, updated_at: new Date().toISOString() });
  } catch (_) { /* el aviso no debe frenar la medición */ }
}

// La revisión de cada noche (bl-nightly) entra con la llave de los agentes, sin sesión de una persona.
async function member(req: Request) {
  if (AGENT_KEY && req.headers.get("x-agent-key") === AGENT_KEY) return { uname: "auto", role: "admin", brands: [], disabled: false, auto: true };
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
async function quota(uname: string) {
  const day = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10), path = `usage/research/${uname}`;
  const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle();
  const cur = data?.data || {}; const n = cur.day === day ? (Number(cur.n) || 0) : 0;
  if (n >= MAX_DAY) return false;
  await db.from("docs").upsert({ path, parent: "usage/research", data: { day, n: n + 1 }, updated_at: new Date().toISOString() });
  return true;
}

// Pausa por marca: la admin la pone en pauses/<cid> (solo ella la lee). Con la marca en pausa no se llama
// a ninguna API externa ni corre ningún proceso automático. El motivo nunca sale en la respuesta.
// Si la lectura falla, se sigue como no pausada (no frenar a todas las marcas por un error de lectura).
async function marcaEnPausa(cid: string): Promise<boolean> {
  if (!cid) return false;
  try {
    const { data } = await db.from("docs").select("data").eq("path", `pauses/${cid}`).maybeSingle();
    return (data?.data as any)?.paused === true;
  } catch (_) { return false; }
}
const PAUSA_ADMIN = "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla.";
const PAUSA_MARCA = "Esta función no está disponible por ahora.";

// ---------- formas de respuesta (JSON Schema) ----------
const S = (props: Record<string, unknown>, req: string[]) => ({ type: "object", properties: props, required: req, additionalProperties: false });
const STR = { type: "string" }, ARR = (it: unknown) => ({ type: "array", items: it });
const FUENTE = ARR(STR); // URLs que respaldan ese punto

const SCHEMAS: Record<string, unknown> = {
  identificar: S({
    nombre_legal: STR, sitio: STR, paises: ARR(STR),
    productos: ARR(S({ nombre: STR, para_quien: STR, fuente: FUENTE }, ["nombre", "para_quien", "fuente"])),
    canales_digitales: ARR(S({ canal: STR, url: STR }, ["canal", "url"])),
    redes: ARR(S({ red: STR, url: STR }, ["red", "url"])),
    noticias_recientes: ARR(S({ fecha: STR, titulo: STR, url: STR }, ["fecha", "titulo", "url"])),
    no_encontrado: ARR(STR),
  }, ["nombre_legal", "sitio", "paises", "productos", "canales_digitales", "redes", "noticias_recientes", "no_encontrado"]),
  competencia: S({
    competidores: ARR(S({
      nombre: STR, tipo: { type: "string", enum: ["directa", "indirecta"] }, sitio: STR,
      que_vende: ARR(STR), diferencia: STR, canales: ARR(STR), fuente: FUENTE,
    }, ["nombre", "tipo", "sitio", "que_vende", "diferencia", "canales", "fuente"])),
    oportunidades: ARR(S({ idea: STR, por_que: STR, fuente: FUENTE }, ["idea", "por_que", "fuente"])),
    no_encontrado: ARR(STR),
  }, ["competidores", "oportunidades", "no_encontrado"]),
  benchmark: S({
    criterios: ARR(S({ clave: STR, nombre: STR, eje: { type: "string", enum: ["venta", "servicio"] } }, ["clave", "nombre", "eje"])),
    empresas: ARR(S({
      nombre: STR, es_la_marca: { type: "boolean" }, sitio: STR,
      valores: ARR(S({ clave: STR, valor: { type: "string", enum: ["si", "parcial", "no", "sin_verificar"] }, nota: STR, fuente: FUENTE }, ["clave", "valor", "nota", "fuente"])),
    }, ["nombre", "es_la_marca", "sitio", "valores"])),
    conclusiones: ARR(S({ punto: STR, fuente: FUENTE }, ["punto", "fuente"])),
    no_encontrado: ARR(STR),
  }, ["criterios", "empresas", "conclusiones", "no_encontrado"]),
  mercado: S({
    resumen: STR,
    datos: ARR(S({ dato: STR, fecha: STR, fuente: FUENTE }, ["dato", "fecha", "fuente"])),
    tendencias: ARR(S({ tendencia: STR, evidencia: STR, fuente: FUENTE }, ["tendencia", "evidencia", "fuente"])),
    que_busca_la_gente: ARR(S({ pregunta: STR, fuente: FUENTE }, ["pregunta", "fuente"])),
    regulacion: ARR(S({ punto: STR, fuente: FUENTE }, ["punto", "fuente"])),
    no_encontrado: ARR(STR),
  }, ["resumen", "datos", "tendencias", "que_busca_la_gente", "regulacion", "no_encontrado"]),
};

const REGLAS = "Responde en español. Usa solo información pública que encuentres en la búsqueda y pon en «fuente» las URL exactas que la respaldan. Si un dato no aparece en ninguna fuente, no lo inventes ni lo estimes: déjalo fuera y anótalo en «no_encontrado». No incluyas precios ni montos de dinero. No incluyas datos personales de individuos.";

function pedido(tarea: string, b: any) {
  const marca = clean(b.brand, 80), pais = clean(b.country, 40) || "Guatemala", sector = clean(b.industry, 80) || "su sector", sitio = clean(b.website, 120), foco = clean(b.focus, 300);
  if (tarea === "identificar") return `Arma el expediente público de la empresa «${marca}»${sitio ? " (sitio " + sitio + ")" : ""}, sector ${sector}, en ${pais}: nombre legal, sitio, países donde opera, productos que vende en ${pais} y para quién es cada uno, canales digitales (cotizador, compra en línea, app, WhatsApp), redes oficiales y noticias de los últimos 12 meses.${foco ? " Enfoque: " + foco : ""}`;
  if (tarea === "competencia") return `¿Quiénes son los competidores de «${marca}» (${sector}) en ${pais}? Incluye de 5 a 8: directos (venden lo mismo al mismo cliente) e indirectos (otra forma de resolver la misma necesidad, como bancos, comparadores o corredores digitales). Para cada uno: sitio, qué vende en ${pais}, en qué se diferencia de ${marca} y qué canales usa. Luego, oportunidades concretas para ${marca} con su evidencia.${foco ? " Enfoque: " + foco : ""}`;
  if (tarea === "benchmark") { const rivales = (Array.isArray(b.rivals) ? b.rivals : []).map((x: unknown) => clean(x, 60)).filter(Boolean).slice(0, 8);
    return `Benchmarking de «${marca}» (${sector}) contra ${rivales.length ? rivales.join(", ") : "sus 5 competidores principales"} en ${pais}. Define de 6 a 9 criterios que un cliente de ${sector} en ${pais} compara al elegir (por ejemplo: cotizar en línea, comprar en línea, app, WhatsApp, pago en línea, red de proveedores, asistencia 24 horas, reclamos en línea), con una clave corta en minúsculas y su eje: «venta» si sirve para cotizar, comprar o pagar, o «servicio» si sirve para atender después de la compra. Para la marca y cada competidor, marca cada criterio como si, parcial, no o sin_verificar según lo que muestre su sitio o una fuente pública de ${pais}, con una nota corta y la fuente. Marca es_la_marca solo en «${marca}». Cierra con conclusiones: dónde ${marca} va adelante y dónde atrás.${foco ? " Enfoque: " + foco : ""}`; }
  return `Investigación de mercado de ${sector} en ${pais} para «${marca}»: datos del mercado con su fecha, tendencias de los últimos 12 meses con evidencia, qué pregunta o busca la gente sobre ${sector} en ${pais}, y regulación relevante.${foco ? " Enfoque: " + foco : ""}`;
}

// API de Perplexity («Agent API», /v1/agent): nivel de esfuerzo en vez de modelo, búsqueda web como herramienta
// con el país del usuario, y respuesta en JSON con forma fija (response_format).
function textoDe(d: any) {
  if (typeof d?.output_text === "string" && d.output_text) return d.output_text;
  let t = ""; for (const o of d?.output || []) if (o?.type === "message") for (const c of o.content || []) if (c?.text) t += c.text;
  return t;
}
function fuentesDe(d: any) {
  const out: any[] = [];
  for (const o of d?.output || []) if (Array.isArray(o?.results)) for (const s of o.results) if (s?.url) out.push({ titulo: s.title || "", url: s.url, fecha: s.date || s.last_updated || "" });
  const seen = new Set<string>(); return out.filter((f) => !seen.has(f.url) && seen.add(f.url)).slice(0, 40);
}
async function perplexity(tarea: string, b: any, profundo: boolean) {
  const pais = clean(b.country, 40) || "Guatemala", cc = iso(pais);
  const body: any = {
    effort: profundo ? P_DEEP : P_MODEL,
    instructions: REGLAS + " Devuelve solo el objeto JSON con la forma pedida.",
    input: pedido(tarea, b),
    tools: [{ type: "web_search", ...(cc ? { user_location: { country: cc } } : {}) }],
    response_format: { type: "json_schema", json_schema: { name: "bl_" + tarea, schema: SCHEMAS[tarea] } },
  };
  const pedir = () => fetch("https://api.perplexity.ai/v1/agent", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${P_KEY}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(140000) });
  let r = await pedir(), d: any = await r.json().catch(() => ({}));
  // si Perplexity no acepta la ubicación de un país poco común, se repite sin ella: el pedido ya nombra el país
  if (r.status === 400 && cc && /location|country/i.test(JSON.stringify(d))) { body.tools = [{ type: "web_search" }]; r = await pedir(); d = await r.json().catch(() => ({})); }
  if (!r.ok) throw new Error(`Perplexity ${r.status}: ${String(d?.error?.message || d?.detail || "").slice(0, 200)}`);
  let t = textoDe(d).replace(/<think>[\s\S]*?<\/think>/g, "");
  let data: any = null; try { data = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch { /* queda null */ }
  const pc = Number(d?.usage?.cost?.total_cost ?? d?.usage?.total_cost);
  return { data, fuentes: fuentesDe(d), model: String(d?.model || body.effort), usage: d?.usage || null, usd: Number.isFinite(pc) && pc > 0 ? Math.round(pc * 10000) / 10000 : null };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }
  if (b.mode === "estado") return json({ perplexity: !!P_KEY, modelo: P_MODEL, a_fondo: P_DEEP });
  const cid = clean(b.cid, 40);
  if (!cid) return err("failed", "Falta la marca", 400);
  if (m.role !== "admin" && !(m.brands || []).includes(cid)) return err("not_granted", "Sin acceso a esta marca", 403);
  // Marca en pausa: se rechaza antes de llamar a Perplexity y antes de cobrar cuota; no deja aviso.
  if (await marcaEnPausa(cid)) return err("paused", m.role === "admin" ? PAUSA_ADMIN : PAUSA_MARCA);
  if (!P_KEY) return err("sin_clave", "Falta la clave de Perplexity en el servidor");
  const tarea = ["identificar", "competencia", "mercado", "benchmark"].includes(b.task) ? b.task : "";
  if (!tarea) return err("failed", "Tarea desconocida: identificar, competencia, benchmark o mercado", 400);
  if (!clean(b.brand, 80).trim()) return err("failed", "Falta el nombre de la marca", 400);
  if (!(m as any).auto && !(await quota(m.uname))) return err("rate_limited", "Límite diario de investigaciones alcanzado");
  try {
    const out = await perplexity(tarea, b, b.deep === true);
    await alertAI("Perplexity", null);
    if (!out.data) return err("failed", "Perplexity respondió sin el formato esperado");
    return json({ task: tarea, country: clean(b.country, 40) || "Guatemala", at: Date.now(), ...out });
  } catch (e: any) { const m = String(e?.message || e); if (BILL.test(m) || BADKEY.test(m)) await alertAI("Perplexity", m); return err("failed", m.slice(0, 240)); }
});
