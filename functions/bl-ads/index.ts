// Brandloop · pauta en autopiloto, dentro del tope que fijó la marca
// Corre una vez al día. Lee el gasto del mes en Meta (vía Windsor) y:
//  - si el gasto llegó al tope mensual (clients/{cid}/docs/adscfg.cap): pausa todas las campañas activas, pase lo que pase
//  - al 80 % del tope: avisa una vez
//  - en nivel "auto": pausa la campaña que rinde claramente peor (CPC > 2× el promedio, con gasto suficiente)
//  - en nivel "avisar": solo propone esa pausa; el dueño la aprueba en la app
//  - al empezar un mes nuevo: vuelve a encender lo que se pausó por tope (salvo en nivel "aprobar")
// Nunca sube presupuestos ni crea campañas: gastar dinero nuevo siempre pasa por el dueño.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "", WKEY = Deno.env.get("WINDSOR_API_KEY") || "";
const META_ACC: Record<string, string> = { bex: "706001238690256", isicare: "1886542182189244" };
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type, x-agent-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...CORS } });
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const month = () => new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 7);
const money = (n: number, cur = "GTQ") => (cur === "USD" ? "$" : "Q") + Math.round(n).toLocaleString("es-GT");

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

async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw error; }
async function logAct(cid: string, text: string, extra: any = {}) {
  const cur = (await getDoc(`clients/${cid}/docs/activity`)) || {};
  const items = [{ at: Date.now(), by: "bruno", role: "system", type: "pauta", text: text.slice(0, 220), ...extra }, ...(cur.items || [])].slice(0, 200);
  await put(`clients/${cid}/docs/activity`, { items, ua: Date.now() });
}

/* Windsor: lectura y acciones (mismo camino que usa la app) */
async function windsor(acc: string, fields: string[], preset: string) {
  const p = new URLSearchParams({ api_key: WKEY, _renderer: "json", date_preset: preset, fields: fields.join(","), select_accounts: acc });
  const r = await fetch(`https://connectors.windsor.ai/facebook?${p}`); const t = await r.text();
  if (!r.ok) throw new Error(`Windsor ${r.status}: ${t.slice(0, 150)}`);
  return JSON.parse(t).data || [];
}
async function wmcp(method: string, params: any, sid?: string) {
  const h: Record<string, string> = { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${WKEY}` };
  if (sid) h["mcp-session-id"] = sid;
  const r = await fetch("https://mcp.windsor.ai/", { method: "POST", headers: h, body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }) });
  const nsid = r.headers.get("mcp-session-id") || sid || "", txt = await r.text();
  if (!r.ok) throw new Error(`Windsor MCP ${r.status}`);
  let msg: any = null;
  if (txt.trim().startsWith("{")) msg = JSON.parse(txt);
  else for (const line of txt.split("\n")) if (line.startsWith("data:")) { try { const j = JSON.parse(line.slice(5).trim()); if (j && (j.result || j.error)) msg = j; } catch { /* */ } }
  if (msg?.error) throw new Error(msg.error.message || "Windsor MCP");
  return { result: msg?.result, sid: nsid };
}
async function act(action: "pause_campaign" | "enable_campaign", campaign_id: string, account = "") {
  const i = await wmcp("initialize", { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "brandloop-ads", version: "1" } });
  const r = await wmcp("tools/call", { name: "execute_action", arguments: { connector: "facebook", action, account, params: { campaign_id } } }, i.sid);
  if (r.result?.isError) throw new Error((r.result.content || []).map((x: any) => x.text).join(" ").slice(0, 150) || "Meta no aceptó el cambio");
}

async function brand(cid: string, dry: boolean) {
  const acc = META_ACC[cid]; if (!acc) return { cid, skip: "sin cuenta de Meta" };
  const cfg = (await getDoc(`clients/${cid}/docs/adscfg`)) || {}, cap = Number(cfg.cap) || 0;
  const c = (await getDoc(`clients/${cid}`)) || {}, cur = c.currency === "USD" ? "USD" : "GTQ";
  const lvl = ((await getDoc(`clients/${cid}/docs/modules`)) || {}).auto || "avisar";
  const st = (await getDoc(`clients/${cid}/docs/adsauto`)) || {}, m = month();
  const rows = await windsor(acc, ["campaign_id", "campaign", "campaign_status", "spend", "clicks", "impressions"], "this_month");
  const camps = Object.values(rows.reduce((o: any, x: any) => { const k = String(x.campaign_id); o[k] = o[k] || { id: k, name: x.campaign, status: x.campaign_status, spend: 0, clicks: 0 }; o[k].spend += Number(x.spend) || 0; o[k].clicks += Number(x.clicks) || 0; return o; }, {})) as any[];
  const spent = camps.reduce((t, x) => t + x.spend, 0), active = camps.filter((x) => String(x.status).toUpperCase() === "ACTIVE");
  const out: any = { cid, cap, spent: Math.round(spent), active: active.length, lvl, did: [] as string[] };
  const next: any = { ...st, month: m, spent, at: Date.now() };
  if (!cap) { out.skip = "sin tope definido"; await put(`clients/${cid}/docs/adsauto`, next); return out; }

  // mes nuevo: volver a encender lo que se pausó por tope
  if (st.month && st.month !== m && (st.capPaused || []).length && lvl !== "aprobar") {
    for (const id of st.capPaused) { try { if (!dry) await act("enable_campaign", id, acc); out.did.push("enable " + id); } catch (e: any) { out.did.push("enable-fail " + id); } }
    if (!dry) await logAct(cid, `Mes nuevo: volvimos a encender ${st.capPaused.length} campaña(s) que se pausaron al llegar al tope de ${money(cap, cur)}.`, { action: "enable_campaign" });
    next.capPaused = []; next.warned = false; next.capHit = false;
  }
  // tope alcanzado: pausar todo lo activo, en cualquier nivel (es dinero del dueño)
  if (spent >= cap && active.length) {
    const paused: string[] = [...(next.capPaused || [])];
    for (const x of active) { try { if (!dry) await act("pause_campaign", x.id, acc); paused.push(x.id); out.did.push("pause " + x.id); } catch (e: any) { out.did.push("pause-fail " + x.id + " " + String(e.message).slice(0, 60)); } }
    if (!dry) await logAct(cid, `Llegaste al tope mensual de pauta (${money(spent, cur)} de ${money(cap, cur)}): pausamos ${active.length} campaña(s). Se vuelven a encender el próximo mes o cuando subas el tope.`, { action: "pause_campaign", campaigns: active.map((x) => x.name) });
    next.capPaused = paused; next.capHit = true;
  } else if (spent >= cap * 0.8 && !st.warned && st.month === m) {
    if (!dry) await logAct(cid, `Vas en ${money(spent, cur)} de ${money(cap, cur)} de pauta este mes (${Math.round(spent / cap * 100)} %). Si quieres seguir después del tope, súbelo en Pauta.`);
    next.warned = true; out.did.push("warn80");
  }
  // la que rinde peor: pausar (auto) o proponer (avisar)
  if (spent < cap && active.length >= 2) {
    const withClicks = active.filter((x) => x.clicks > 0 && x.spend >= Math.max(cap * 0.15, 50));
    if (withClicks.length >= 2) {
      const avg = withClicks.reduce((t, x) => t + x.spend, 0) / withClicks.reduce((t, x) => t + x.clicks, 0);
      const worst = withClicks.map((x) => ({ ...x, cpc: x.spend / x.clicks })).sort((a, b) => b.cpc - a.cpc)[0];
      const already = (st.flagged || []).includes(worst.id);
      if (worst.cpc > 2 * avg && !already) {
        const why = `«${worst.name}» cuesta ${money(worst.cpc, cur)} por clic, más del doble del promedio (${money(avg, cur)}).`;
        if (lvl === "auto") { try { if (!dry) { await act("pause_campaign", worst.id, acc); await logAct(cid, `Pausamos ${why} El dinero se concentra en lo que sí rinde.`, { action: "pause_campaign", campaigns: [worst.name] }); } out.did.push("pause-worst " + worst.id); } catch (e: any) { out.did.push("pause-worst-fail"); } }
        else if (!dry) { await logAct(cid, `Proponemos pausar ${why} Apruébalo en Pauta cuando quieras.`, { action: "propose_pause", campaigns: [worst.name], campaign_id: worst.id }); out.did.push("propose " + worst.id); next.proposal = { at: Date.now(), campaign_id: worst.id, name: worst.name, why }; }
        next.flagged = [...(st.flagged || []), worst.id];
      }
    }
  }
  if (!dry) await put(`clients/${cid}/docs/adsauto`, next);
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return json({ error: "no autorizado" }, 401);
  if (!WKEY) return json({ error: "Falta WINDSOR_API_KEY" }, 500);
  const only = u.searchParams.get("cid"), dry = u.searchParams.get("dry") === "1", out: any[] = [];
  // marcas en pausa: se cargan una vez por corrida y se saltan sin llamar a Windsor ni a Meta
  let pausadas = new Set<string>(); try { pausadas = await marcasEnPausa(); } catch (_) { /* si falla la lectura, se sigue como no pausadas */ }
  const demo = only ? new Set<string>() : await marcasDemo();
  for (const cid of Object.keys(META_ACC)) { if (only && only !== cid) continue; if (demo.has(cid)) { out.push({ cid, skip: "demo" }); continue; } if (pausadas.has(cid)) { out.push({ cid, skip: "paused", msg: PAUSA_ADMIN }); continue; } try { out.push(await brand(cid, dry)); } catch (e: any) { out.push({ cid, error: String(e?.message || e).slice(0, 200) }); } }
  return json(out);
});
