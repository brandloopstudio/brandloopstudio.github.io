// Brandloop · mensajes automáticos al dueño de cada marca
// - lunes 8:00: "Esta semana van a salir N publicaciones" (lo que hay en la cola para los próximos 7 días)
// - viernes 16:00: resultados de la semana (publicado, pauta, lo que viene)
// Canales: correo (RESEND_API_KEY + DIGEST_FROM) y WhatsApp (WA_TOKEN + WA_PHONE_ID, API oficial de Meta).
// Sin esas llaves, el mensaje igual se guarda en clients/{cid}/docs/digest y se ve en la app.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const db = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const RESEND = Deno.env.get("RESEND_API_KEY") || "", FROM = Deno.env.get("DIGEST_FROM") || "Brandloop <hola@brandloop.studio>";
const WA_TOKEN = Deno.env.get("WA_TOKEN") || "", WA_PHONE = Deno.env.get("WA_PHONE_ID") || "";
const CC = Deno.env.get("DIGEST_CC_EMAIL") || ""; // copia para la directora (ella la pone en secrets)
const WINDSOR = Deno.env.get("WINDSOR_API_KEY") || "";
const APP = Deno.env.get("BL_APP_URL") || "https://brandloopstudio.github.io/app/";
const META_ACC: Record<string, string> = { bex: "706001238690256", isicare: "1886542182189244" };
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, apikey, content-type, x-agent-key" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...CORS } });
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const gtNow = () => new Date(Date.now() - 6 * 3600e3); // hora Guatemala
const ymd = (d: Date) => d.toISOString().slice(0, 10);
const money = (n: number, cur = "GTQ") => (cur === "USD" ? "$" : "Q") + Math.round(n).toLocaleString("es-GT");

async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw error; }
async function listCol(path: string) { const { data } = await db.from("docs").select("path,data").eq("parent", path); return (data || []).map((r: any) => ({ ...r.data, id: r.path.split("/").pop() })); }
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
async function logAct(cid: string, text: string, extra: any = {}) {
  try { const cur = (await getDoc(`clients/${cid}/docs/activity`)) || {}; const items = [{ at: Date.now(), by: "brandloop", role: "system", type: "mensaje", text: text.slice(0, 200), ...extra }, ...(cur.items || [])].slice(0, 200); await put(`clients/${cid}/docs/activity`, { items, ua: Date.now() }); } catch (_) { /* */ }
}

/* ---------- datos ---------- */
async function adsWeek(cid: string) {
  const acc = META_ACC[cid]; if (!acc || !WINDSOR) return null;
  try {
    const u = `https://connectors.windsor.ai/facebook?api_key=${WINDSOR}&_renderer=json&date_preset=last_7d&fields=campaign,spend,clicks,impressions&select_accounts=${acc}`;
    const r = await (await fetch(u)).json(); const rows: any[] = r.data || [];
    const spend = rows.reduce((t, x) => t + (Number(x.spend) || 0), 0), clicks = rows.reduce((t, x) => t + (Number(x.clicks) || 0), 0), imp = rows.reduce((t, x) => t + (Number(x.impressions) || 0), 0);
    return { spend, clicks, imp, camps: new Set(rows.map((x) => x.campaign)).size };
  } catch (_) { return null; }
}
async function build(cid: string, kind: "lunes" | "viernes") {
  const c = (await getDoc(`clients/${cid}`)) || {}, name = c.name || cid;
  const queue = await listCol(`office/${cid}/queue`), now = gtNow(), today = ymd(now);
  const in7 = ymd(new Date(now.getTime() + 7 * 86400e3)), ago7 = ymd(new Date(now.getTime() - 7 * 86400e3));
  const soon = queue.filter((q) => q.state === "ready" && q.date >= today && q.date <= in7).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const done = queue.filter((q) => q.state === "done" && q.at && ymd(new Date(q.at)) >= ago7), failed = queue.filter((q) => q.state === "failed");
  const social = ((await getDoc(`clients/${cid}/docs/social`)) || {}).meta || {}, adscfg = (await getDoc(`clients/${cid}/docs/adscfg`)) || {}, adslog = (((await getDoc(`clients/${cid}/docs/activity`)) || {}).items || []).filter((x: any) => x.type === "pauta");
  const adsChanges = adslog.filter((x: any) => x.at && Date.now() - x.at < 7 * 86400e3);
  const ads = kind === "viernes" ? await adsWeek(cid) : null;
  const dia = (d: string) => ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"][new Date(d + "T12:00:00Z").getUTCDay()] + " " + Number(d.slice(8));
  const L: string[] = [];
  if (kind === "lunes") {
    L.push(`Hola, ${name}. Esta semana ${soon.length ? `van a salir ${soon.length} publicaciones` : "no hay publicaciones programadas"}.`);
    soon.slice(0, 8).forEach((q) => L.push(`• ${dia(q.date)} ${q.time} · ${q.nets.join(" + ")} · ${q.title}`));
    if (soon.length > 8) L.push(`• y ${soon.length - 8} más`);
    L.push(social.on ? "Salen solas a su hora. Si alguna no te gusta, entra y dale «Frenar» o «Cambiar esto»." : "Todavía no has conectado tus redes: entra a Social Media → Calendario y dale «Conectar». Hasta entonces nada se publica solo.");
  } else {
    L.push(`Hola, ${name}. Resumen de la semana:`);
    L.push(`• ${done.length} publicaciones salieron solas${failed.length ? ` · ${failed.length} no se pudieron publicar (ya las estamos revisando)` : ""}.`);
    if (ads) L.push(`• Pauta: ${money(ads.spend, c.currency || "GTQ")} invertidos en ${ads.camps} campañas · ${ads.imp.toLocaleString("es-GT")} personas vieron los anuncios · ${ads.clicks.toLocaleString("es-GT")} clics.${adscfg.cap ? ` Tope del mes: ${money(adscfg.cap, c.currency || "GTQ")}.` : ""}`);
    adsChanges.slice(0, 3).forEach((x: any) => L.push(`• ${x.text || (x.action === "pause_campaign" ? "Pausamos una campaña" : "Activamos una campaña")}`));
    L.push(soon.length ? `• La próxima semana: ${soon.length} publicaciones listas.` : "• La próxima semana todavía no tiene publicaciones en cola.");
  }
  L.push(`Verlo todo: ${APP}`);
  return { name, text: L.join("\n"), subject: kind === "lunes" ? `${name}: lo que sale esta semana` : `${name}: resultados de la semana`, soon: soon.length, done: done.length };
}

/* ---------- envío ---------- */
async function sendMail(to: string[], subject: string, text: string) {
  if (!RESEND || !to.length) return "sin correo";
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { authorization: "Bearer " + RESEND, "content-type": "application/json" }, body: JSON.stringify({ from: FROM, to, subject, text }) });
  return r.ok ? "ok" : "error " + r.status;
}
async function sendWA(to: string, text: string) {
  if (!WA_TOKEN || !WA_PHONE || !to) return "sin whatsapp";
  const r = await fetch(`https://graph.facebook.com/v21.0/${WA_PHONE}/messages`, { method: "POST", headers: { authorization: "Bearer " + WA_TOKEN, "content-type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", to: to.replace(/\D/g, ""), type: "text", text: { body: text } }) });
  return r.ok ? "ok" : "error " + r.status;
}

async function run(kind: "lunes" | "viernes", onlyCid?: string | null, dry = false) {
  const cids = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]).filter((c: string) => !onlyCid || c === onlyCid);
  const out: any[] = [];
  // marcas en pausa: se cargan una vez por corrida; si falla la lectura, se sigue como no pausadas
  const pausadas = await marcasEnPausa().catch(() => new Set<string>());
  const demo = onlyCid ? new Set<string>() : await marcasDemo();
  for (const cid of cids) {
    if (demo.has(cid)) { out.push({ cid, skip: "demo" }); continue; }
    // marca en pausa: ni correo, ni WhatsApp, ni consulta de pauta; tampoco se marca como enviado
    if (pausadas.has(cid)) { out.push({ cid, skip: "paused", code: "paused", message: PAUSA_ADMIN }); continue; }
    const contact = (await getDoc(`clients/${cid}/docs/contact`)) || {};
    const d = await build(cid, kind);
    const key = `${kind}-${ymd(gtNow())}`;
    const prev = (await getDoc(`clients/${cid}/docs/digest`)) || {};
    if (!dry && prev.key === key) { out.push({ cid, skip: "ya enviado hoy" }); continue; }
    let mail = "no", wa = "no";
    if (!dry) {
      const to = [contact.email, CC].filter(Boolean);
      mail = await sendMail(to, d.subject, d.text); wa = await sendWA(contact.whatsapp || "", d.text);
      await put(`clients/${cid}/docs/digest`, { key, kind, at: Date.now(), subject: d.subject, text: d.text, mail, wa, history: [{ at: Date.now(), kind, subject: d.subject, text: d.text }, ...(prev.history || [])].slice(0, 12) });
      await logAct(cid, `${kind === "lunes" ? "Mandó el aviso de la semana" : "Mandó el resumen de resultados"} (${[mail === "ok" ? "correo" : null, wa === "ok" ? "WhatsApp" : null].filter(Boolean).join(" y ") || "solo en la app"})`);
    }
    out.push({ cid, subject: d.subject, mail, wa, text: dry ? d.text : undefined });
  }
  return out;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url);
  if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return json({ error: "no autorizado" }, 401);
  try {
    const kind = (u.searchParams.get("kind") || (gtNow().getUTCDay() === 5 ? "viernes" : "lunes")) as "lunes" | "viernes";
    return json(await run(kind, u.searchParams.get("cid"), u.searchParams.get("dry") === "1"));
  } catch (e: any) { return json({ error: String(e?.message || e).slice(0, 300) }, 500); }
});
