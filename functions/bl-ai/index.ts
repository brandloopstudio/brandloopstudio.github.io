// Brandloop · IA dentro de la app (Pregúntale a tu robot, Crear con IA, diseños, etc.)
// Recibe mensajes y herramientas desde la app; llama a Claude con la llave del servidor y devuelve
// texto o pedidos de herramienta (la app ejecuta la herramienta y vuelve a llamar). Solo miembros con sesión.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const MODEL = Deno.env.get("BL_APP_MODEL") || Deno.env.get("BL_MODEL") || "claude-sonnet-5-5";
const MAX_DAY = Number(Deno.env.get("BL_APP_MAX_DAY") || 120); // llamadas por persona y día
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);

async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
async function quota(uname: string) {
  const day = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10), path = `usage/ai/${uname}`;
  const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle();
  const cur = data?.data || {}; const n = cur.day === day ? (Number(cur.n) || 0) : 0;
  if (n >= MAX_DAY) return false;
  await db.from("docs").upsert({ path, parent: "usage/ai", data: { day, n: n + 1 }, updated_at: new Date().toISOString() });
  return true;
}
const clean = (s: unknown, n: number) => String(s ?? "").slice(0, n);
// Si la IA responde que se acabó el saldo o que la clave no sirve, queda el aviso en el inicio de la admin
// (nightly/alerts, solo lo lee la admin), igual que en bl-research y bl-geo; al volver a responder bien se quita solo.
// A la marca solo le llega el código "provider" (la app dice «Ya le avisamos al equipo de Brandloop»).
const BILL = /credit balance|insufficient_quota|exceeded your current quota|billing|payment required|insufficient (credits|funds|balance)|out of credits|\b402\b/i;
const BADKEY = /\b401\b|\b403\b|invalid[ _-]?(api[ _-]?)?key|incorrect api key|unauthorized|authentication_error|permission_error/i;
async function alertAI(provider: string, msg: string | null) {
  try {
    const { data } = await db.from("docs").select("data").eq("path", "nightly/alerts").maybeSingle();
    const a: any = data?.data || {}; a.providers = a.providers || {}; const cur = a.providers[provider];
    if (msg === null) { if (!cur || cur.ok) return; a.providers[provider] = { ok: true, at: Date.now() }; }
    else a.providers[provider] = { ok: false, why: BILL.test(msg) ? "saldo" : "clave", msg: msg.slice(0, 200), at: Date.now() };
    await db.from("docs").upsert({ path: "nightly/alerts", parent: "nightly", data: a, updated_at: new Date().toISOString() });
  } catch (_) { /* el aviso no debe frenar la respuesta */ }
}
// Pausa por marca: la admin la pone en pauses/<cid> (solo ella la lee). Con la marca en pausa no se llama
// a ninguna API externa ni corre ningún proceso automático. El motivo nunca sale en la respuesta.
async function marcaEnPausa(cid: string): Promise<boolean> {
  if (!cid) return false;
  const { data } = await db.from("docs").select("data").eq("path", `pauses/${cid}`).maybeSingle();
  return (data?.data as any)?.paused === true;
}
const PAUSA_ADMIN = "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla.";
const PAUSA_MARCA = "Esta función no está disponible por ahora.";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (!KEY) return err("sampling_disabled", "Falta la llave de IA en el servidor");
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }
  const cid = clean(b.cid, 40);
  if (cid && m.role !== "admin" && !(m.brands || []).includes(cid)) return err("not_granted", "Sin acceso a esta marca", 403);
  // marca en pausa: se rechaza antes de contar cuota y antes de llamar a la IA
  if (cid && (await marcaEnPausa(cid).catch(() => false))) return err("paused", m.role === "admin" ? PAUSA_ADMIN : PAUSA_MARCA);
  if (!(await quota(m.uname))) return err("rate_limited", "Límite diario de IA alcanzado");

  // mensajes: strings o bloques; se recortan para no pasar el límite
  let total = 0;
  const messages = (Array.isArray(b.messages) ? b.messages : []).slice(-40).map((x: any) => {
    const role = x.role === "assistant" ? "assistant" : "user";
    let content = x.content;
    if (typeof content === "string") { content = content.slice(0, 120000); total += content.length; }
    else if (Array.isArray(content)) { content = content.slice(0, 40).map((blk: any) => { if (blk && blk.type === "text") { total += String(blk.text || "").length; return { type: "text", text: String(blk.text || "").slice(0, 60000) }; } return blk; }); }
    else content = "";
    return { role, content };
  }).filter((x: any) => x.content && (typeof x.content !== "string" || x.content.trim()));
  if (!messages.length) return err("failed", "Sin mensajes");
  if (total > 400000) return err("prompt_too_large");
  const system = clean(b.system, 60000) || undefined;
  const tools = (Array.isArray(b.tools) ? b.tools : []).slice(0, 8).map((t: any) => ({ name: clean(t.name, 60), description: clean(t.description, 1000), input_schema: t.inputSchema || t.input_schema || { type: "object", properties: {} } }));
  const tier = b.tier === "complex" ? "complex" : b.tier === "quick" ? "quick" : "normal";
  const body: any = { model: MODEL, max_tokens: tier === "complex" ? 12000 : tier === "quick" ? 2500 : 6000, output_config: { effort: tier === "complex" ? "medium" : "low" }, messages };
  if (system) body.system = system;
  if (tools.length) body.tools = tools;
  if (b.json) body.system = (system ? system + "\n\n" : "") + "Responde únicamente con JSON válido, sin texto antes ni después y sin bloques de código.";

  let r: Response;
  try { r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": API_VERSION, "content-type": "application/json", "x-api-key": KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(140000) }); }
  catch (e: any) { return err("failed", String(e?.message || e).slice(0, 200)); }
  const d: any = await r.json().catch(() => ({}));
  if (!r.ok) {
    const t = d?.error?.type || ""; const msg = String(d?.error?.message || "").slice(0, 300);
    if (r.status === 429 || t === "rate_limit_error" || t === "overloaded_error") return err("rate_limited", msg);
    if (t === "invalid_request_error" && /prompt is too long|too many tokens/i.test(msg)) return err("prompt_too_large", msg);
    if (BILL.test(msg) || BADKEY.test(msg) || r.status === 401 || r.status === 402 || r.status === 403) { await alertAI("Claude", msg || `HTTP ${r.status}`); return err("provider", "La IA no está disponible por ahora"); }
    return err("failed", msg || `IA ${r.status}`);
  }
  await alertAI("Claude", null);
  const content: any[] = d.content || [];
  const text = content.filter((c) => c.type === "text").map((c) => c.text).join("\n").trim();
  const toolUse = content.filter((c) => c.type === "tool_use").map((c) => ({ id: c.id, name: c.name, input: c.input || {} }));
  return json({ text, toolUse, stop: d.stop_reason || "", content });
});
