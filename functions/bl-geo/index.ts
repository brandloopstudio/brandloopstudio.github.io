// Brandloop · Medición de visibilidad en IA por API (Claude, Gemini, ChatGPT y Perplexity), con búsqueda web disponible.
// La app manda las preguntas de la marca; la función hace cada pregunta tal cual a la IA,
// saca en orden las empresas que nombra y devuelve el resultado. La app lo guarda (los docs van cifrados).
// Una corrida por llamada: la app llama tres veces para mostrar el rango.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const A_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const G_KEY = Deno.env.get("GEMINI_API_KEY") || "";
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const A_MODEL = Deno.env.get("BL_GEO_MODEL") || Deno.env.get("BL_MODEL") || "claude-sonnet-5-5";
const X_MODEL = Deno.env.get("BL_GEO_EXTRACT_MODEL") || "claude-haiku-5-5";
const G_MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-flash-latest";
const O_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const O_MODEL = (() => { const v = String(Deno.env.get("OPENAI_MODEL") || "").trim(); return !v || /^gpt-[45]/i.test(v) ? "gpt-6.1-terra" : v; })(); // OpenAI retiró las series gpt-4 y gpt-5 (dic 2026): se usa gpt-6.1-terra
const P_KEY = (Deno.env.get("PERPLEXITY_API_KEY") || "").trim();
const P_EFFORT = Deno.env.get("PERPLEXITY_EFFORT") || "low";
// la revisión de cada noche (bl-nightly) entra con la llave de los agentes, sin sesión de persona
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const MAX_DAY = Number(Deno.env.get("BL_GEO_MAX_DAY") || 30); // corridas por persona y día
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const clean = (s: unknown, n: number) => String(s ?? "").slice(0, n);

async function member(req: Request) {
  if (AGENT_KEY && req.headers.get("x-agent-key") === AGENT_KEY) return { uname: "auto", role: "admin", brands: [], disabled: false, auto: true };
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
async function quota(uname: string) {
  const day = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10), path = `usage/geo/${uname}`;
  const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle();
  const cur = data?.data || {}; const n = cur.day === day ? (Number(cur.n) || 0) : 0;
  if (n >= MAX_DAY) return false;
  await db.from("docs").upsert({ path, parent: "usage/geo", data: { day, n: n + 1 }, updated_at: new Date().toISOString() });
  return true;
}

async function anthropic(body: unknown, ms = 120000) {
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": API_VERSION, "content-type": "application/json", "x-api-key": A_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Claude ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  return d;
}

// La pregunta va sola, sin instrucciones, como la escribiría una persona.
// Sin user_location: la API no acepta GT como país; la pregunta ya nombra el país.
async function askClaude(q: string, _country: string) {
  const tools = [{ type: "web_search_20260209", name: "web_search", max_uses: 4 }];
  const messages: any[] = [{ role: "user", content: q }];
  let text = "", sources: string[] = [], searches = 0;
  for (let i = 0; i < 4; i++) {
    const d = await anthropic({ model: A_MODEL, max_tokens: 4000, output_config: { effort: "low" }, tools, messages });
    searches += Number(d?.usage?.server_tool_use?.web_search_requests) || 0;
    for (const c of d.content || []) {
      if (c.type === "text") text += c.text;
      if (c.type === "web_search_tool_result" && Array.isArray(c.content)) for (const s of c.content) if (s?.url) sources.push(s.url);
    }
    if (d.stop_reason === "refusal") throw new Error("Claude no respondió esta pregunta");
    if (d.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: d.content });
  }
  return { text: text.trim(), sources: [...new Set(sources)].slice(0, 12), searches };
}

async function askGemini(q: string) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${G_MODEL}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": G_KEY }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: q }] }], tools: [{ google_search: {} }] }), signal: AbortSignal.timeout(120000) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  const c = d?.candidates?.[0];
  const text = (c?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
  const sources = (c?.groundingMetadata?.groundingChunks || []).map((g: any) => g?.web?.title || g?.web?.uri).filter(Boolean);
  return { text, sources: [...new Set<string>(sources)].slice(0, 12), searches: (c?.groundingMetadata?.webSearchQueries || []).length };
}

async function askOpenAI(q: string) {
  const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${O_KEY}` }, body: JSON.stringify({ model: O_MODEL, input: q, tools: [{ type: "web_search" }] }), signal: AbortSignal.timeout(120000) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`ChatGPT ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  let text = "", searches = 0; const sources: string[] = [];
  for (const o of d.output || []) {
    if (o.type === "web_search_call") searches++;
    if (o.type === "message") for (const c of o.content || []) if (c.type === "output_text") { text += c.text || ""; for (const a of c.annotations || []) if (a?.url) sources.push(a.url); }
  }
  return { text: text.trim(), sources: [...new Set(sources)].slice(0, 12), searches };
}

// Perplexity («Agent API», /v1/agent; la vieja /chat/completions con «sonar» ya no responde): la pregunta va tal cual,
// con búsqueda web en el país de la persona.
async function askPerplexity(q: string, country: string) {
  const body: any = { effort: P_EFFORT, input: q, tools: [{ type: "web_search", ...(country ? { user_location: { country } } : {}) }] };
  const pedir = () => fetch("https://api.perplexity.ai/v1/agent", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${P_KEY}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(120000) });
  let r = await pedir(), d: any = await r.json().catch(() => ({}));
  // si no acepta la ubicación de un país poco común, se repite sin ella
  if (r.status === 400 && country && /location|country/i.test(JSON.stringify(d))) { body.tools = [{ type: "web_search" }]; r = await pedir(); d = await r.json().catch(() => ({})); }
  if (!r.ok) throw new Error(`Perplexity ${r.status}: ${String(d?.error?.message || d?.detail || "").slice(0, 200)}`);
  let text = typeof d?.output_text === "string" ? d.output_text : "", searches = 0; const sources: string[] = [];
  for (const o of d?.output || []) {
    if (Array.isArray(o?.results)) { searches++; for (const s of o.results) if (s?.url) sources.push(s.url); }
    if (!d?.output_text && o?.type === "message") for (const c of o.content || []) if (c?.text) text += c.text;
  }
  const pc = Number(d?.usage?.cost?.total_cost ?? d?.usage?.total_cost);
  return { text: text.replace(/<think>[\s\S]*?<\/think>/g, "").trim(), sources: [...new Set(sources)].slice(0, 12), searches, usd: Number.isFinite(pc) && pc > 0 ? pc : 0 };
}

// Mismo extractor para las cuatro IA: solo ordena lo que la respuesta ya dice, no agrega nada.
async function extract(q: string, answer: string): Promise<string[]> {
  if (!answer) return [];
  const d = await anthropic({
    model: X_MODEL, max_tokens: 1200,
    output_config: { format: { type: "json_schema", schema: { type: "object", properties: { brands: { type: "array", items: { type: "string" } } }, required: ["brands"], additionalProperties: false } } },
    system: "Recibes una pregunta y la respuesta que dio un asistente. Devuelve, en el orden en que aparecen por primera vez, las empresas o marcas que la respuesta presenta como opción para comprar o contratar lo que se pregunta (aseguradoras, asistencias, bancos o corredores que lo venden). Usa el nombre tal como está escrito, sin el nombre del producto o plan. No incluyas reguladores, gremios, medios, comparadores citados solo como fuente, ni nada que no esté en el texto. Máximo 12. Si no nombra ninguna, lista vacía.",
    messages: [{ role: "user", content: `Pregunta: ${q}\n\nRespuesta:\n${answer.slice(0, 12000)}` }],
  }, 60000);
  const t = (d.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
  try { const j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); return (Array.isArray(j.brands) ? j.brands : []).map(String).filter(Boolean).slice(0, 12); }
  catch { return []; }
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9&]+/g, " ").trim();
const STOP = new Set(["seguros", "seguro", "aseguradora", "compania", "de", "la", "el", "guatemala", "s", "a"]);
function position(ranking: string[], brand: string) {
  const core = norm(brand).split(" ").filter((w) => w && !STOP.has(w));
  if (!core.length) return 0;
  const i = ranking.findIndex((r) => { const w = norm(r).split(" "); return core.every((c) => w.includes(c)); });
  return i + 1;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }
  const cid = clean(b.cid, 40);
  if (!cid) return err("failed", "Falta la marca", 400);
  if (m.role !== "admin" && !(m.brands || []).includes(cid)) return err("not_granted", "Sin acceso a esta marca", 403);
  const engine = b.engine === "gemini" ? "Gemini" : b.engine === "chatgpt" ? "ChatGPT" : b.engine === "perplexity" ? "Perplexity" : "Claude";
  if (b.mode === "estado") return json({ claude: !!A_KEY, gemini: !!G_KEY, chatgpt: !!O_KEY, perplexity: !!P_KEY });
  if (!A_KEY) return err("sin_clave", "Falta la clave de Claude en el servidor");
  if (b.mode !== "manual" && engine === "Gemini" && !G_KEY) return err("sin_clave", "Falta la clave de Gemini en el servidor");
  if (b.mode !== "manual" && engine === "ChatGPT" && !O_KEY) return err("sin_clave", "Falta la clave de ChatGPT en el servidor");
  if (b.mode !== "manual" && engine === "Perplexity" && !P_KEY) return err("sin_clave", "Falta la clave de Perplexity en el servidor");
  const brand = clean(b.brand, 80).trim();
  // Respaldo a mano (política de Lu, 22 dic): cuando una IA se queda sin saldo, la directora o el equipo le preguntan
  // en su página, en ventana privada, y aquí solo se ordena lo que respondió, con el mismo extractor. No llama a ninguna IA.
  if (b.mode === "manual") {
    if (!(m as any).auto && m.role !== "admin") return err("not_granted", "Solo la dirección", 403);
    const rows = (Array.isArray(b.answers) ? b.answers : []).slice(0, 12).map((x: any) => ({ prompt: clean(x?.prompt, 300).trim(), answer: clean(x?.answer, 12000).trim(), sources: (Array.isArray(x?.sources) ? x.sources : []).map((u: unknown) => clean(u, 300)).filter(Boolean).slice(0, 12) })).filter((x: any) => x.prompt && x.answer);
    if (!rows.length || !brand) return err("failed", "Faltan las respuestas o la marca", 400);
    const results = await Promise.all(rows.map(async (x: any) => {
      try { const ranking = await extract(x.prompt, x.answer); return { prompt: x.prompt, ranking, brandPos: position(ranking, brand), answer: x.answer.slice(0, 2500), sources: x.sources, searches: 0 }; }
      catch (e: any) { return { prompt: x.prompt, ranking: [], brandPos: 0, error: String(e?.message || e).slice(0, 200) }; }
    }));
    return json({ engine, model: "manual", manual: true, results });
  }
  const prompts = (Array.isArray(b.prompts) ? b.prompts : []).map((p: unknown) => clean(p, 300).trim()).filter(Boolean).slice(0, 12);
  if (!prompts.length || !brand) return err("failed", "Faltan las preguntas o el nombre de la marca", 400);
  const country = /^[A-Z]{2}$/.test(String(b.country || "")) ? String(b.country) : ""; // sin código no se pone el de otro país: la pregunta ya lo nombra
  if (!(m as any).auto && !(await quota(m.uname))) return err("rate_limited", "Límite diario de mediciones alcanzado");

  const results = await Promise.all(prompts.map(async (prompt: string) => {
    try {
      const a: any = engine === "Gemini" ? await askGemini(prompt) : engine === "ChatGPT" ? await askOpenAI(prompt) : engine === "Perplexity" ? await askPerplexity(prompt, country) : await askClaude(prompt, country);
      if (!a.text) throw new Error(`${engine} respondió vacío`);
      const ranking = await extract(prompt, a.text);
      return { prompt, ranking, brandPos: position(ranking, brand), answer: a.text.slice(0, 2500), sources: a.sources, searches: a.searches, usd: a.usd || 0 };
    } catch (e: any) { return { prompt, ranking: [], brandPos: 0, error: String(e?.message || e).slice(0, 200) }; }
  }));
  if (results.every((r: any) => r.error)) return err("failed", (results[0] as any).error);
  const usd = Math.round(results.reduce((t: number, r: any) => t + (Number(r.usd) || 0), 0) * 10000) / 10000;
  return json({ engine, model: engine === "Gemini" ? G_MODEL : engine === "ChatGPT" ? O_MODEL : engine === "Perplexity" ? "perplexity-agent-" + P_EFFORT : A_MODEL, results, ...(usd ? { usd } : {}) });
});
