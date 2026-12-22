// Brandloop · publicación automática y conexión de redes (Meta: Facebook, Instagram y cuentas de anuncios)
// - mode=auth: devuelve la ventana de "permitir" de Meta para una marca (la abre el dueño o la directora)
//              body.kind = "ads" pide solo lectura de anuncios (ads_read); sin kind, páginas para publicar
// - mode=cb:   Meta vuelve aquí con el código; el permiso se guarda en secrets/social/{marca}
// - mode=run:  el reloj llama cada 15 min; publica lo que ya tocaba según el calendario y el nivel de autonomía
// - mode=status: qué tiene conectado una marca (sin exponer permisos)
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const db = createClient(SB_URL, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const APP_ID = Deno.env.get("META_APP_ID") || "", APP_SECRET = Deno.env.get("META_APP_SECRET") || "";
const SELF = `${SB_URL}/functions/v1/bl-publish`;
const APP_URL = Deno.env.get("BL_APP_URL") || "https://brandloopstudio.github.io/app/";
const G = "https://graph.facebook.com/v21.0";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "access-control-allow-methods": "POST, GET, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...CORS } });
const html = (t: string, s = 200) => new Response(`<!doctype html><meta charset="utf-8"><body style="font:16px system-ui;padding:40px;text-align:center">${t}</body>`, { status: s, headers: { "content-type": "text/html" } });
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw error; }
async function listCol(path: string) { const { data } = await db.from("docs").select("path,data").eq("parent", path); return (data || []).map((r: any) => ({ ...r.data, id: r.path.split("/").pop() })); }
async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
const canBrand = (m: any, cid: string) => m && (m.role === "admin" || (m.brands || []).includes(cid));
async function logAct(cid: string, by: string, type: string, text: string, extra: any = {}) {
  try { const cur = (await getDoc(`clients/${cid}/docs/activity`)) || {}; const items = [{ at: Date.now(), by, role: "system", type, text: String(text).slice(0, 200), ...extra }, ...(cur.items || [])].slice(0, 200); await put(`clients/${cid}/docs/activity`, { items, ua: Date.now() }); } catch (_) { /* */ }
}

/* ---------- estado firmado: Meta lo devuelve tal cual, así nadie puede cambiar la marca ---------- */
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function sign(s: string) { const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(APP_SECRET + "|bl-state"), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return b64u(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(s))); }
async function makeState(o: unknown) { const body = b64u(new TextEncoder().encode(JSON.stringify(o))); return `${body}.${await sign(body)}`; }
async function readState(st: string) {
  const [body, sig] = st.split("."); if (!body || !sig || sig !== await sign(body)) return null;
  const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))));
  return Date.now() - (o.t || 0) > 30 * 60e3 ? null : o; // la ventana de Meta vale 30 minutos
}

/* ---------- conexión con Meta ---------- */
async function authUrl(cid: string, uname: string, kind: string) {
  const state = await makeState({ cid, u: uname, k: kind, t: Date.now() });
  const scope = (kind === "ads" ? ["ads_read", "business_management"] : ["pages_show_list", "pages_read_engagement", "pages_read_user_content", "pages_manage_posts", "instagram_basic", "instagram_manage_comments", "instagram_content_publish", "business_management"]).join(",");
  return `https://www.facebook.com/v21.0/dialog/oauth?client_id=${APP_ID}&redirect_uri=${encodeURIComponent(SELF + "?mode=cb")}&state=${encodeURIComponent(state)}&scope=${scope}&response_type=code`;
}
async function callback(u: URL) {
  const code = u.searchParams.get("code"), st = u.searchParams.get("state");
  if (u.searchParams.get("error")) return html(`<h2>Meta no dio el permiso</h2><p>${esc(u.searchParams.get("error_description") || u.searchParams.get("error") || "")}</p>`, 400);
  if (!code || !st) return html("<h2>Faltan datos de Meta</h2>", 400);
  const s = await readState(st); if (!s) return html("<h2>El enlace venció o no es válido</h2><p>Vuelve a pedirlo desde Brandloop.</p>", 400);
  const { cid, u: uname, k: kind } = s;
  const tr = await (await fetch(`${G}/oauth/access_token?client_id=${APP_ID}&client_secret=${APP_SECRET}&redirect_uri=${encodeURIComponent(SELF + "?mode=cb")}&code=${code}`)).json();
  if (!tr.access_token) return html(`<h2>Meta no entregó el permiso</h2><p>${esc(tr?.error?.message || "")}</p>`, 400);
  const ll = await (await fetch(`${G}/oauth/access_token?grant_type=fb_exchange_token&client_id=${APP_ID}&client_secret=${APP_SECRET}&fb_exchange_token=${tr.access_token}`)).json();
  const tok = ll.access_token || tr.access_token;
  const cur = (await getDoc(`secrets/social/${cid}`)) || {};

  if (kind === "ads") {
    const r = await (await fetch(`${G}/me/adaccounts?fields=account_id,name,currency,account_status,business{id,name}&limit=100&access_token=${tok}`)).json();
    if (r.error) return html(`<h2>Meta no dejó leer las cuentas de anuncios</h2><p>${esc(r.error.message || "")}</p>`, 400);
    const all = (r.data || []).map((a: any) => ({ id: a.account_id, name: a.name, currency: a.currency, status: a.account_status, biz: a.business?.id || null, bizName: a.business?.name || null }));
    const keep = cur?.ads?.account || null;
    await put(`secrets/social/${cid}`, { ...cur, ads: { user: tok, accounts: all, account: keep, at: Date.now(), by: uname, exp: ll.expires_in ? Date.now() + ll.expires_in * 1000 : null } });
    await put(`clients/${cid}/docs/adsconn`, { on: all.length > 0, account: keep, accounts: all, at: Date.now(), by: uname });
    await logAct(cid, uname, "conexion", all.length ? `Conectó la lectura de anuncios de Meta (${all.length} cuentas visibles; falta elegir la de la marca)` : "Autorizó Meta, pero no hay cuentas de anuncios visibles");
    return html(`<h2>${all.length ? "Listo: Brandloop ya puede leer tus anuncios" : "Meta no encontró cuentas de anuncios"}</h2><p>Puedes cerrar esta ventana.</p>`);
  }

  const pages = await (await fetch(`${G}/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&access_token=${tok}`)).json();
  const list = (pages.data || []).map((p: any) => ({ id: p.id, name: p.name, token: p.access_token, ig: p.instagram_business_account?.id || null, igUser: p.instagram_business_account?.username || null }));
  await put(`secrets/social/${cid}`, { ...cur, meta: { user: tok, pages: list, at: Date.now(), by: uname, page: cur?.meta?.page || (list[0]?.id || null) } });
  await put(`clients/${cid}/docs/social`, { meta: { on: list.length > 0, pages: list.map((p: any) => ({ id: p.id, name: p.name, ig: !!p.ig, igUser: p.igUser })), page: cur?.meta?.page || (list[0]?.id || null), at: Date.now(), by: uname } });
  await logAct(cid, uname, "conexion", list.length ? `Conectó Facebook${list.some((p: any) => p.ig) ? " e Instagram" : ""} (${list.map((p: any) => p.name).join(", ")})` : "Autorizó Meta, pero no hay páginas disponibles");
  return new Response(`<!doctype html><meta charset="utf-8"><body style="font:16px system-ui;padding:40px;text-align:center"><h2>Listo: ${list.length ? "tus redes quedaron conectadas a Brandloop" : "Meta no encontró páginas en esta cuenta"}</h2><p>Puedes cerrar esta ventana.</p><script>setTimeout(()=>{location.href=${JSON.stringify(APP_URL + "#cal")}},1500)</script></body>`, { headers: { "content-type": "text/html" } });
}

/* ---------- leer anuncios (solo lectura) ---------- */
async function adsRead(cid: string, account: string) {
  const sec = (await getDoc(`secrets/social/${cid}`)) || {}; const a = sec.ads;
  if (!a?.user) return { error: "sin conexión de anuncios" };
  const acc = account || a.account; if (!acc) return { error: "elige la cuenta de anuncios de la marca", accounts: (a.accounts || []).map((x: any) => ({ id: x.id, name: x.name, currency: x.currency })) };
  if (!(a.accounts || []).some((x: any) => x.id === acc)) return { error: "esa cuenta no está entre las que Meta mostró" };
  if (account && account !== a.account) { await put(`secrets/social/${cid}`, { ...sec, ads: { ...a, account } }); const c = (await getDoc(`clients/${cid}/docs/adsconn`)) || {}; await put(`clients/${cid}/docs/adsconn`, { ...c, account }); }
  const f = "name,status,effective_status,objective,daily_budget,lifetime_budget,insights.date_preset(this_month){spend,impressions,clicks,actions}";
  const r = await (await fetch(`${G}/act_${acc}/campaigns?fields=${encodeURIComponent(f)}&limit=50&access_token=${a.user}`)).json();
  if (r.error) return { error: "Meta: " + (r.error.message || "no respondió") };
  const meta = (a.accounts || []).find((x: any) => x.id === acc) || {};
  return { account: acc, name: meta.name, currency: meta.currency, campaigns: (r.data || []).map((c: any) => ({ id: c.id, name: c.name, status: c.effective_status || c.status, objective: c.objective, daily: c.daily_budget ? Number(c.daily_budget) / 100 : null, lifetime: c.lifetime_budget ? Number(c.lifetime_budget) / 100 : null, month: c.insights?.data?.[0] || null })) };
}

/* ---------- publicar ---------- */
const pubUrl = (u: string) => /^https?:\/\//.test(u || "");
async function fbPost(page: any, p: any, media: { img?: string; vid?: string }) {
  const msg = [p.caption || "", (p.hashtags || []).map((h: string) => (h.startsWith("#") ? h : "#" + h)).join(" ")].filter(Boolean).join("\n\n");
  let r: any;
  if (media.vid) r = await (await fetch(`${G}/${page.id}/videos`, { method: "POST", body: new URLSearchParams({ file_url: media.vid, description: msg, access_token: page.token }) })).json();
  else if (media.img) r = await (await fetch(`${G}/${page.id}/photos`, { method: "POST", body: new URLSearchParams({ url: media.img, message: msg, access_token: page.token }) })).json();
  else r = await (await fetch(`${G}/${page.id}/feed`, { method: "POST", body: new URLSearchParams({ message: msg, access_token: page.token }) })).json();
  if (r.error) throw new Error("Facebook: " + (r.error.message || "no aceptó la publicación"));
  return r.post_id || r.id;
}
async function igPost(page: any, p: any, media: { img?: string; vid?: string }) {
  if (!page.ig) throw new Error("La página no tiene Instagram vinculado");
  const msg = [p.caption || "", (p.hashtags || []).map((h: string) => (h.startsWith("#") ? h : "#" + h)).join(" ")].filter(Boolean).join("\n\n");
  const body: any = { caption: msg, access_token: page.token };
  if (media.vid) { body.media_type = "REELS"; body.video_url = media.vid; } else if (media.img) body.image_url = media.img; else throw new Error("Instagram necesita imagen o video");
  const c = await (await fetch(`${G}/${page.ig}/media`, { method: "POST", body: new URLSearchParams(body) })).json();
  if (c.error) throw new Error("Instagram: " + (c.error.message || "no aceptó el contenido"));
  for (let i = 0; i < 20; i++) {
    const s = await (await fetch(`${G}/${c.id}?fields=status_code&access_token=${page.token}`)).json();
    if (s.status_code === "FINISHED") break; if (s.status_code === "ERROR") throw new Error("Instagram no pudo procesar el video"); await new Promise((ok) => setTimeout(ok, 6000));
  }
  const pb = await (await fetch(`${G}/${page.ig}/media_publish`, { method: "POST", body: new URLSearchParams({ creation_id: c.id, access_token: page.token }) })).json();
  if (pb.error) throw new Error("Instagram: " + (pb.error.message || "no publicó"));
  return pb.id;
}

async function run(onlyCid?: string | null) {
  const now = Date.now();
  const cids = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]).filter((c: string) => !onlyCid || c === onlyCid);
  const out: any[] = [];
  for (const cid of cids) {
    const sec = (await getDoc(`secrets/social/${cid}`)) || {}, meta = sec.meta;
    const page = meta && ((meta.pages || []).find((p: any) => p.id === meta.page) || (meta.pages || [])[0]);
    // La cola la llena la app (los posts viven cifrados por marca; aquí solo llega lo que ya está listo para salir)
    const queue = await listCol(`office/${cid}/queue`);
    for (const q of queue) {
      if (q.state !== "ready") continue;
      const due = new Date(`${q.date}T${q.time || "09:00"}:00-06:00`).getTime();
      if (isNaN(due) || due > now) continue;
      if (!page) { if (!q.note) { const r0 = { ...q }; delete r0.id; await put(`office/${cid}/queue/${q.id}`, { ...r0, note: "Conecta tus redes para que se publique sola" }); } continue; }
      const nets: string[] = q.nets || [], media = { img: pubUrl(q.img) ? q.img : undefined, vid: pubUrl(q.vid) ? q.vid : undefined }, res: any = {}; let okAny = false, err = "";
      for (const n of nets) {
        try { if (n === "Facebook") { res.fb = await fbPost(page, q, media); okAny = true; } else if (n === "Instagram") { res.ig = await igPost(page, q, media); okAny = true; } else res[n] = "pendiente: red no conectada todavía"; }
        catch (e: any) { err += (err ? " · " : "") + String(e?.message || e).slice(0, 140); }
      }
      const row = { ...q }; delete row.id;
      await put(`office/${cid}/queue/${q.id}`, { ...row, state: okAny ? "done" : "failed", res, err: err || null, at: now, note: null });
      const where = Object.keys(res).filter((k) => k === "fb" || k === "ig").map((k) => k === "fb" ? "Facebook" : "Instagram").join(" e ");
      await logAct(cid, "brandloop", okAny ? "publicado" : "error", okAny ? `Publicó «${q.title}» en ${where}` : `No se pudo publicar «${q.title}»: ${err}`, { post: q.post || q.id });
      out.push({ cid, post: q.id, ok: okAny, err });
      if (out.length >= 6) return { done: out, more: true };
    }
  }
  return { done: out };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url), mode = u.searchParams.get("mode");
  try {
    if (mode === "cb") return await callback(u);
    if (mode === "run") { if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return json({ error: "no autorizado" }, 401); return json(await run(u.searchParams.get("cid"))); }
    const m = await member(req); if (!m) return json({ error: "no autorizado" }, 401);
    const body = await req.json().catch(() => ({})); const cid = String(body.cid || "");
    if (!canBrand(m, cid)) return json({ error: "sin acceso a esta marca" }, 403);
    if (mode === "auth") { if (!APP_ID || !APP_SECRET) return json({ error: "Brandloop todavía no está registrada en Meta (faltan META_APP_ID y META_APP_SECRET)" }); return json({ url: await authUrl(cid, m.uname, body.kind === "ads" ? "ads" : "pages") }); }
    if (mode === "status") { const s = (await getDoc(`clients/${cid}/docs/social`)) || {}; const a = (await getDoc(`clients/${cid}/docs/adsconn`)) || {}; return json({ meta: s.meta || { on: false }, ads: { on: !!a.on, account: a.account || null, accounts: a.accounts || [] }, appReady: !!(APP_ID && APP_SECRET) }); }
    if (mode === "ads") return json(await adsRead(cid, String(body.account || "")));
    if (mode === "page") { const sec = (await getDoc(`secrets/social/${cid}`)) || {}; if (!sec.meta) return json({ error: "sin conexión" }); sec.meta.page = String(body.page || ""); await put(`secrets/social/${cid}`, sec); const s = (await getDoc(`clients/${cid}/docs/social`)) || {}; await put(`clients/${cid}/docs/social`, { ...s, meta: { ...(s.meta || {}), page: sec.meta.page } }); return json({ ok: true }); }
    return json({ error: "modo desconocido" }, 400);
  } catch (e: any) { return json({ error: String(e?.message || e).slice(0, 300) }, 500); }
});
