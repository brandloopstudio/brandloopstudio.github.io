// Brandloop · herramientas del servidor (Windsor, Google Drive, lectura de sitios web, pauta)
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

// Pausa por marca: la admin la pone en pauses/<cid> (solo ella la lee). Con la marca en pausa no se llama
// a ninguna API externa ni corre ningún proceso automático. El motivo nunca sale en la respuesta.
async function marcaEnPausa(cid: string): Promise<boolean> {
  if (!cid) return false;
  const { data } = await admin.from("docs").select("data").eq("path", `pauses/${cid}`).maybeSingle();
  return (data?.data as any)?.paused === true;
}
const PAUSA_ADMIN = "Marca en pausa: Brandloop no corre procesos ni llama APIs para esta marca hasta reanudarla.";
const PAUSA_MARCA = "Esta función no está disponible por ahora.";

async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await admin.auth.getUser(jwt);
  if (!data?.user) return null;
  const { data: m } = await admin.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}

/* ---------- Windsor ---------- */
async function windsor(input: any) {
  const key = Deno.env.get("WINDSOR_API_KEY");
  if (!key) throw { code: "server_not_connected", message: "Falta la clave de Windsor" };
  const c = String(input.connector || "").replace(/[^a-z0-9_]/gi, "");
  const p = new URLSearchParams({ api_key: key, _renderer: "json" });
  if (input.date_from) p.set("date_from", input.date_from);
  if (input.date_to) p.set("date_to", input.date_to);
  if (input.date_preset) p.set("date_preset", input.date_preset);
  if (input.fields) p.set("fields", [].concat(input.fields).join(","));
  if (input.accounts?.length) p.set("select_accounts", [].concat(input.accounts).map((a: string) => String(a).replace(/^[a-z0-9_]+__/i, "")).join(","));
  const r = await fetch(`https://connectors.windsor.ai/${c}?${p}`);
  const t = await r.text();
  let d: any; try { d = JSON.parse(t) } catch { throw { code: "tool_error", message: t.slice(0, 300) } }
  if (!r.ok) throw { code: "tool_error", message: d?.message || d?.error || `Windsor ${r.status}` };
  return { data: Array.isArray(d) ? d : (d.data || d.result || []) };
}

/* ---------- Google Drive (cuenta de servicio) ---------- */
let gTok: { t: string; exp: number } | null = null;
const b64u = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function gToken() {
  if (gTok && gTok.exp > Date.now() + 60000) return gTok.t;
  const raw = Deno.env.get("GOOGLE_SA_JSON");
  if (!raw) throw { code: "server_not_connected", message: "Falta la conexión con Google Drive" };
  const sa = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const enc = new TextEncoder();
  const head = b64u(enc.encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const claim = b64u(enc.encode(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/drive.readonly", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(pem), c => c.charCodeAt(0));
  const k = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", k, enc.encode(`${head}.${claim}`)));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claim}.${b64u(sig)}` }) });
  const d = await r.json();
  if (!d.access_token) throw { code: "tool_error", message: "Google no aceptó la cuenta de servicio" };
  gTok = { t: d.access_token, exp: Date.now() + (d.expires_in || 3600) * 1000 };
  return gTok.t;
}
function driveQuery(q: string) {
  // la app usa la sintaxis de Drive v2 ("title contains"); Drive v3 usa "name contains"
  return String(q || "").replace(/\btitle\b/g, "name");
}
async function driveSearch(input: any) {
  const t = await gToken();
  const p = new URLSearchParams({ q: driveQuery(input.query) + " and trashed = false", pageSize: String(Math.min(Number(input.pageSize) || 30, 100)), fields: "files(id,name,mimeType)", supportsAllDrives: "true", includeItemsFromAllDrives: "true" });
  const r = await fetch(`https://www.googleapis.com/drive/v3/files?${p}`, { headers: { authorization: `Bearer ${t}` } });
  const d = await r.json();
  if (!r.ok) throw { code: "tool_error", message: d?.error?.message || "Drive" };
  return { files: (d.files || []).map((f: any) => ({ id: f.id, title: f.name, mimeType: f.mimeType })) };
}
async function driveDownload(input: any) {
  const t = await gToken();
  const id = String(input.fileId || "").replace(/[^a-zA-Z0-9_-]/g, "");
  const url = input.exportMimeType
    ? `https://www.googleapis.com/drive/v3/files/${id}/export?mimeType=${encodeURIComponent(input.exportMimeType)}`
    : `https://www.googleapis.com/drive/v3/files/${id}?alt=media&supportsAllDrives=true`;
  const r = await fetch(url, { headers: { authorization: `Bearer ${t}` } });
  if (!r.ok) throw { code: "tool_error", message: `Drive ${r.status}` };
  const buf = new Uint8Array(await r.arrayBuffer());
  if (buf.length > 15 * 1024 * 1024) throw { code: "tool_error", message: "Archivo muy grande" };
  let s = ""; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  return { content: btoa(s), mimeType: r.headers.get("content-type") || input.exportMimeType || "application/octet-stream" };
}

/* ---------- Leer un sitio web ---------- */
async function readSite(input: any) {
  const u = new URL(String(input.url || ""));
  if (!/^https?:$/.test(u.protocol) || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(u.hostname)) throw { code: "tool_error", message: "URL no válida" };
  const r = await fetch(u, { headers: { "user-agent": "Mozilla/5.0 (compatible; BrandloopBot/1.0)" }, redirect: "follow" });
  const html = (await r.text()).slice(0, 2_000_000);
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<(br|\/p|\/div|\/h\d|\/li|\/section)>/gi, "\n").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  return { text: text.slice(0, Math.min(Number(input.max_chars) || 18000, 50000)) };
}

/* ---------- Pauta: encender o apagar campañas de Meta desde Brandloop (vía Windsor MCP) ---------- */
async function wmcp(method: string, params: any, sid?: string) {
  const key = Deno.env.get("WINDSOR_API_KEY");
  if (!key) throw { code: "server_not_connected", message: "Falta la clave de Windsor" };
  const h: Record<string, string> = { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${key}` };
  if (sid) h["mcp-session-id"] = sid;
  const r = await fetch("https://mcp.windsor.ai/", { method: "POST", headers: h, body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }) });
  const nsid = r.headers.get("mcp-session-id") || sid || "";
  const txt = await r.text();
  if (!r.ok) throw { code: "tool_error", message: `Windsor MCP ${r.status}: ${txt.slice(0, 200)}` };
  let msg: any = null;
  if (txt.trim().startsWith("{")) msg = JSON.parse(txt);
  else for (const line of txt.split("\n")) { if (line.startsWith("data:")) { try { const j = JSON.parse(line.slice(5).trim()); if (j && (j.result || j.error)) msg = j; } catch { /* */ } } }
  if (msg?.error) throw { code: "tool_error", message: msg.error.message || "Windsor MCP" };
  return { result: msg?.result, sid: nsid };
}
async function wsession() {
  const i = await wmcp("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "brandloop", version: "1" } });
  try { await fetch("https://mcp.windsor.ai/", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${Deno.env.get("WINDSOR_API_KEY")}`, "mcp-session-id": i.sid }, body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) }); } catch { /* */ }
  return i.sid;
}
function toolText(res: any) {
  const c = (res?.content || []).map((x: any) => x?.text || "").join("\n");
  try { return JSON.parse(c); } catch { return { text: c }; }
}
async function adsPing() {
  const sid = await wsession();
  const r = await wmcp("tools/list", {}, sid);
  return { tools: (r.result?.tools || []).map((t: any) => t.name) };
}
// Solo se toca una campaña que pertenezca a la cuenta publicitaria de esa marca (se comprueba en Windsor antes de actuar).
async function adsAction(input: any, m: any) {
  const action = String(input.action || "");
  if (!["pause_campaign", "enable_campaign"].includes(action)) throw { code: "bad_tool", message: "Acción no permitida" };
  const cid = String(input.cid || ""), acc = String(input.account_id || "").replace(/\D/g, ""), camp = String(input.campaign_id || "").replace(/\D/g, "");
  if (!cid || !acc || !camp) throw { code: "tool_error", message: "Faltan datos de la campaña" };
  if (m.role !== "admin" && !(m.brands || []).includes(cid)) throw { code: "not_granted", message: "Sin acceso a esta marca" };
  const chk = await windsor({ connector: "facebook", fields: ["campaign_id", "campaign", "campaign_status"], date_preset: "last_90d", accounts: [acc] });
  const row = (chk.data || []).find((x: any) => String(x.campaign_id) === camp);
  if (!row) throw { code: "tool_error", message: "Esa campaña no está en la cuenta de la marca" };
  const sid = await wsession();
  const r = await wmcp("tools/call", { name: "execute_action", arguments: { connector: "facebook", action, account: acc, params: { campaign_id: camp } } }, sid);
  const out = toolText(r.result);
  if (r.result?.isError) throw { code: "tool_error", message: (out && (out.message || out.error || out.text)) || "Meta no aceptó el cambio" };
  await admin.from("docs").upsert({ path: `clients/${cid}/docs/adslog`, parent: `clients/${cid}/docs`, data: { last: { at: Date.now(), by: m.uname, action, campaign: row.campaign, campaign_id: camp } }, updated_at: new Date().toISOString() });
  return { ok: true, campaign: row.campaign, status: action === "pause_campaign" ? "paused" : "active", detail: out };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const m = await member(req);
    if (!m) return json({ error: { code: "not_granted", message: "Sin acceso" } }, 401);
    const { tool, input, cid: cidBody } = await req.json();
    // marca en pausa: la app manda la marca en el cuerpo (cid); en pauta también viene en input.cid.
    // Sin marca (versiones viejas de la app) se sigue como siempre.
    const cid = String(cidBody || input?.cid || "").slice(0, 40);
    if (cid && tool !== "status" && (await marcaEnPausa(cid).catch(() => false))) return json({ error: { code: "paused", message: m.role === "admin" ? PAUSA_ADMIN : PAUSA_MARCA } }, 200);
    let out: unknown;
    if (tool === "windsor.get_data") out = await windsor(input || {});
    else if (tool === "drive.search_files") out = await driveSearch(input || {});
    else if (tool === "drive.download_file_content") out = await driveDownload(input || {});
    else if (tool === "web.read") out = await readSite(input || {});
    else if (tool === "ads.ping") out = await adsPing();
    else if (tool === "ads.action") out = await adsAction(input || {}, m);
    else if (tool === "status") out = { windsor: !!Deno.env.get("WINDSOR_API_KEY"), drive: !!Deno.env.get("GOOGLE_SA_JSON"), driveEmail: (() => { try { return JSON.parse(Deno.env.get("GOOGLE_SA_JSON") || "{}").client_email || null } catch { return null } })() };
    else return json({ error: { code: "bad_tool", message: "Herramienta desconocida" } }, 400);
    return json({ payload: out });
  } catch (e: any) {
    return json({ error: { code: e?.code || "tool_error", message: e?.message || String(e) } }, 200);
  }
});
