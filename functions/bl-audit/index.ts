// Brandloop · Qué ven las IA de la página y de las redes de una marca (Claude, Gemini, ChatGPT).
// Cada IA abre lo que puede y dice qué tiene, qué falta y qué no pudo ver. Una IA y un tema por llamada.
// No escribe en la base: la app guarda el resultado.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const A_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "", G_KEY = Deno.env.get("GEMINI_API_KEY") || "", O_KEY = Deno.env.get("OPENAI_API_KEY") || "";
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const A_MODEL = Deno.env.get("BL_GEO_MODEL") || Deno.env.get("BL_MODEL") || "claude-sonnet-5-5";
const X_MODEL = Deno.env.get("BL_GEO_EXTRACT_MODEL") || "claude-haiku-5-5";
const G_MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-flash-latest";
const O_MODEL = (() => { const v = String(Deno.env.get("OPENAI_MODEL") || "").trim(); return !v || /^gpt-[45]/i.test(v) ? "gpt-6.1-terra" : v; })(); // OpenAI retiró las series gpt-4 y gpt-5 (dic 2026): se usa gpt-6.1-terra
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const clean = (s: unknown, n: number) => String(s ?? "").slice(0, n);
// Pausa por marca: la admin la pone en pauses/<cid> (solo ella la lee). Con la marca en pausa no se llama
// a ninguna API externa ni corre ningún proceso automático. El motivo nunca sale en la respuesta.
async function marcaEnPausa(cid: string): Promise<boolean> {
  if (!cid) return false;
  const { data } = await db.from("docs").select("data").eq("path", `pauses/${cid}`).maybeSingle();
  return (data?.data as any)?.paused === true;
}
const PAUSA_ADMIN = "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla.";
const PAUSA_MARCA = "Esta función no está disponible por ahora.";

async function member(req: Request) {
  // la cadena de alta (bl-alta) entra con la llave de los agentes, sin sesión de una persona
  if (AGENT_KEY && req.headers.get("x-agent-key") === AGENT_KEY) return { uname: "auto", role: "admin", brands: [], disabled: false, auto: true };
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}

async function anthropic(body: unknown, ms = 140000) {
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": API_VERSION, "content-type": "application/json", "x-api-key": A_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(ms) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Claude ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  return d;
}
async function askClaude(q: string) {
  const tools = [{ type: "web_search_20260209", name: "web_search", max_uses: 4 }, { type: "web_fetch_20260209", name: "web_fetch", max_uses: 6 }];
  const messages: any[] = [{ role: "user", content: q }];
  let text = "", uses = 0;
  for (let i = 0; i < 4; i++) {
    const d = await anthropic({ model: A_MODEL, max_tokens: 6000, output_config: { effort: "medium" }, tools, messages });
    const u = d?.usage?.server_tool_use || {}; uses += (Number(u.web_search_requests) || 0) + (Number(u.web_fetch_requests) || 0);
    for (const c of d.content || []) if (c.type === "text") text += c.text;
    if (d.stop_reason === "refusal") throw new Error("Claude no respondió");
    if (d.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: d.content });
  }
  return { text: text.trim(), uses };
}
async function askGemini(q: string) {
  const call = (tools: unknown[]) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${G_MODEL}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": G_KEY }, body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: q }] }], tools }), signal: AbortSignal.timeout(140000) });
  let r = await call([{ google_search: {} }, { url_context: {} }]);
  if (!r.ok) r = await call([{ google_search: {} }]);
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  const c = d?.candidates?.[0];
  const text = (c?.content?.parts || []).map((p: any) => p.text || "").join("").trim();
  const uses = (c?.groundingMetadata?.webSearchQueries || []).length + (c?.urlContextMetadata?.urlMetadata || c?.url_context_metadata?.url_metadata || []).length;
  return { text, uses };
}
async function askOpenAI(q: string) {
  const r = await fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${O_KEY}` }, body: JSON.stringify({ model: O_MODEL, input: q, tools: [{ type: "web_search" }] }), signal: AbortSignal.timeout(140000) });
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`ChatGPT ${r.status}: ${String(d?.error?.message || "").slice(0, 200)}`);
  let text = "", uses = 0;
  for (const o of d.output || []) {
    if (o.type === "web_search_call") uses++;
    if (o.type === "message") for (const c of o.content || []) if (c.type === "output_text") text += c.text || "";
  }
  return { text: text.trim(), uses };
}

const LIST = { type: "array", items: { type: "string" } };
async function ordenar(answer: string) {
  const d = await anthropic({
    model: X_MODEL, max_tokens: 2500,
    output_config: { format: { type: "json_schema", schema: { type: "object", properties: { vio: LIST, tiene: LIST, falta: LIST, no_pudo_ver: LIST }, required: ["vio", "tiene", "falta", "no_pudo_ver"], additionalProperties: false } } },
    system: "Recibes la revisión que hizo un asistente sobre el sitio web o las redes sociales de una marca. Ordénala en cuatro listas, usando solo lo que el texto dice, sin agregar ni deducir nada: vio (páginas o perfiles que dice haber abierto o leído), tiene (lo que encontró bien o presente), falta (lo que dice que falta o está mal), no_pudo_ver (lo que dice que no pudo abrir, ver o confirmar). Cada punto en una frase corta en español, máximo 18 palabras, máximo 8 puntos por lista. Si el texto supone algo sin haberlo visto, ponlo en no_pudo_ver, no en tiene ni en falta.",
    messages: [{ role: "user", content: answer.slice(0, 16000) }],
  }, 60000);
  const t = (d.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("");
  try { return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch { return null; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }
  const cid = clean(b.cid, 40); if (!cid) return err("failed", "Falta la marca", 400);
  if (m.role !== "admin" && !(m.brands || []).includes(cid)) return err("not_granted", "Sin acceso a esta marca", 403);
  // marca en pausa: se rechaza antes de llamar a Claude, Gemini o ChatGPT
  if (await marcaEnPausa(cid).catch(() => false)) return err("paused", m.role === "admin" ? PAUSA_ADMIN : PAUSA_MARCA);
  const engine = b.engine === "gemini" ? "Gemini" : b.engine === "chatgpt" ? "ChatGPT" : "Claude";
  if (!A_KEY || (engine === "Gemini" && !G_KEY) || (engine === "ChatGPT" && !O_KEY)) return err("sin_clave", "Falta la clave de esa IA en el servidor");
  const brand = clean(b.brand, 80).trim(), country = clean(b.country, 40).trim() || "Guatemala";
  const site = clean(b.site, 200).trim();
  const redes = (Array.isArray(b.redes) ? b.redes : []).map((u: unknown) => clean(u, 200).trim()).filter((u: string) => /^https:\/\//.test(u)).slice(0, 6);
  const tema = b.tema === "redes" ? "redes" : "pagina";
  if (!brand || (tema === "pagina" ? !/^https:\/\//.test(site) : !redes.length)) return err("failed", "Faltan datos de la marca", 400);

  const q = tema === "pagina"
    ? `Revisa el sitio web ${site} de ${brand}, en ${country}, como lo haría una persona que quiere comprar ahí. Abre el inicio y sus páginas principales. Dime: 1) qué páginas pudiste abrir, 2) qué tiene bien, indicando la página donde lo viste, 3) qué le falta o está mal para que una persona compre o para que un asistente de IA lo recomiende, 4) qué no pudiste abrir o ver. Afirma solo lo que viste en el sitio. Si no pudiste abrir algo, dilo; no lo supongas.`
    : `Revisa las redes sociales de ${brand}, en ${country}: ${redes.join(" , ")}. Dime: 1) qué perfiles pudiste abrir y qué viste realmente en cada uno (publicaciones recientes, temas, formatos, frecuencia, respuestas a comentarios), 2) qué hacen bien, 3) qué les falta, 4) qué no pudiste ver. Si una red no te deja entrar o no muestra las publicaciones, dilo. No supongas ni inventes cifras ni fechas.`;
  try {
    const a = engine === "Gemini" ? await askGemini(q) : engine === "ChatGPT" ? await askOpenAI(q) : await askClaude(q);
    if (!a.text) return err("failed", "La IA no respondió");
    const o = await ordenar(a.text);
    return json({ engine, tema, model: engine === "Gemini" ? G_MODEL : engine === "ChatGPT" ? O_MODEL : A_MODEL, consultas: a.uses, ...(o || { vio: [], tiene: [], falta: [], no_pudo_ver: [] }), respuesta: a.text.slice(0, 6000) });
  } catch (e: any) { return err("failed", String(e?.message || e).slice(0, 300)); }
});
