// Brandloop · conexión de cuentas por marca («Conexiones»)
// Cada marca conecta sus redes y cuentas de pauta una sola vez y todo queda enlazado SOLO a esa marca.
//
// - mode=status    (sesión)  estado de cada plataforma de UNA marca: conectada, falta elegir, por vencer, reconectar
// - mode=overview  (admin)   el mismo estado para todas las marcas, para la directora
// - mode=auth      (sesión)  abre la ventana de permiso de LinkedIn, TikTok o Google para una marca
// - mode=cb        (público) la plataforma vuelve aquí con el código; el permiso se guarda cifrado en secrets/conn/{marca}
// - mode=choose    (sesión)  elegir la página / cuenta / canal de la marca entre los que dio la plataforma
// - mode=disconnect(sesión)  quitar una conexión
// - mode=sweep     (reloj, x-agent-key) revisa vencimientos, renueva permisos y avisa a la directora (agente Rafa)
//
// Meta (Facebook, Instagram, Meta Ads) sigue entrando por bl-publish, porque su dirección de regreso ya está
// registrada en la app de Meta; aquí solo se lee su estado y se elige la página o la cuenta de anuncios.
//
// Reglas de aislamiento:
//  - Solo quien tiene acceso a la marca (o la admin) puede leer o cambiar sus conexiones.
//  - La lista de cuentas para elegir solo la ve la admin o la persona que autorizó (quien maneja varias marcas
//    ve cuentas mezcladas). La ficha pública de la marca guarda solo la cuenta elegida.
//  - Los permisos nuevos se guardan cifrados (AES-GCM) y nunca salen en una respuesta.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { PLATFORMS, PROV, SOON, armarEstado, pick } from "./nucleo.ts";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(SB_URL, SRK);
const env = (k: string) => Deno.env.get(k) || "";
const AGENT_KEY = env("AGENT_KEY");
const SELF = `${SB_URL}/functions/v1/bl-conexiones`;
const APP_URL = env("BL_APP_URL") || "https://brandloopstudio.github.io/app/";
const G = "https://graph.facebook.com/v21.0";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "access-control-allow-methods": "POST, GET, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...CORS } });
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const provReady = (p: string) => !!PROV[p] && PROV[p].env.every((k) => !!env(k));
const metaReady = () => !!(env("META_APP_ID") && env("META_APP_SECRET"));

/* ---------- base de datos ---------- */
async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw error; }
async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
const canBrand = (m: any, cid: string) => !!m && !!cid && (m.role === "admin" || (m.brands || []).includes(cid));
const validCid = (cid: string) => /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(cid);
async function brandExists(cid: string) { const { data } = await db.from("docs").select("path").eq("path", `clients/${cid}`).maybeSingle(); return !!data; }
async function enPausa(cid: string) { const d = await getDoc(`pauses/${cid}`); return d?.paused === true; }
async function logAct(cid: string, by: string, type: string, text: string) {
  try { const cur = (await getDoc(`clients/${cid}/docs/activity`)) || {}; const items = [{ at: Date.now(), by, role: "system", type, text: String(text).slice(0, 200) }, ...(cur.items || [])].slice(0, 200); await put(`clients/${cid}/docs/activity`, { items, ua: Date.now() }); } catch (_) { /* */ }
}

/* ---------- cifrado y firma (llaves derivadas en el servidor; nada sale al navegador) ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const MASTER = env("BL_CONN_KEY") || SRK;
async function hkdf(info: string, usage: "enc" | "sign") {
  const base = await crypto.subtle.importKey("raw", enc.encode(MASTER), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: enc.encode("brandloop"), info: enc.encode(info) }, base,
    usage === "enc" ? { name: "AES-GCM", length: 256 } : { name: "HMAC", hash: "SHA-256", length: 256 }, false, usage === "enc" ? ["encrypt", "decrypt"] : ["sign"]);
}
// AAD = marca + plataforma: un permiso copiado a otra marca no se puede descifrar
async function seal(obj: unknown, cid: string, key: string) {
  const k = await hkdf("bl-conexiones/tokens", "enc"), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(`${cid}/${key}`) }, k, enc.encode(JSON.stringify(obj)));
  return `${b64u(iv)}.${b64u(ct)}`;
}
async function unseal(s: string, cid: string, key: string) {
  try { const [iv, ct] = String(s).split("."); const k = await hkdf("bl-conexiones/tokens", "enc"); return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64u(iv), additionalData: enc.encode(`${cid}/${key}`) }, k, unb64u(ct)))); } catch (_) { return null; }
}
async function hmac(s: string) { return b64u(await crypto.subtle.sign("HMAC", await hkdf("bl-conexiones/state", "sign"), enc.encode(s))); }
async function makeState(o: unknown) { const body = b64u(enc.encode(JSON.stringify(o))); return `${body}.${await hmac(body)}`; }
async function readState(st: string) {
  const [body, sig] = String(st || "").split("."); if (!body || !sig || sig !== await hmac(body)) return null;
  const o = JSON.parse(dec.decode(unb64u(body)));
  return Date.now() - (o.t || 0) > 30 * 60e3 ? null : o; // la ventana vale 30 minutos
}
async function pkce() { const v = b64u(crypto.getRandomValues(new Uint8Array(48))); return { v, c: b64u(await crypto.subtle.digest("SHA-256", enc.encode(v))) }; }

/* ---------- estado de cada plataforma (reglas en nucleo.ts) ---------- */
async function brandStatus(cid: string, m: any) {
  return armarEstado(await getDoc(`secrets/social/${cid}`), await getDoc(`secrets/conn/${cid}`), m, metaReady, provReady);
}

/* ---------- ventana de permiso ---------- */
async function authUrl(cid: string, uname: string, key: string) {
  const P = PLATFORMS[key]; const pv = PROV[P.prov!];
  const k = await pkce();
  const state = await makeState({ cid, u: uname, k: key, t: Date.now(), v: k.v });
  const id = env(pv.env[0]); const red = encodeURIComponent(SELF + "?mode=cb");
  if (P.prov === "google") return `${pv.auth}?client_id=${id}&redirect_uri=${red}&response_type=code&scope=${encodeURIComponent(P.scope!)}&access_type=offline&prompt=consent&include_granted_scopes=true&state=${encodeURIComponent(state)}&code_challenge=${k.c}&code_challenge_method=S256`;
  if (P.prov === "tiktok") return `${pv.auth}?client_key=${id}&redirect_uri=${red}&response_type=code&scope=${encodeURIComponent(P.scope!)}&state=${encodeURIComponent(state)}&code_challenge=${k.c}&code_challenge_method=S256`;
  return `${pv.auth}?response_type=code&client_id=${id}&redirect_uri=${red}&scope=${encodeURIComponent(P.scope!)}&state=${encodeURIComponent(state)}`;
}

async function exchange(prov: string, body: Record<string, string>) {
  const pv = PROV[prov];
  const form = new URLSearchParams({ ...body, [pv.idParam]: env(pv.env[0]), client_secret: env(pv.env[1]) });
  const r = await fetch(pv.token, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form });
  const j = await r.json().catch(() => ({}));
  return j?.data?.access_token ? j.data : j; // TikTok a veces envuelve en data
}

// Cuentas que la plataforma deja administrar a quien autorizó (para elegir la de la marca)
async function listAccounts(key: string, tok: any): Promise<{ accounts: any[]; note?: string }> {
  const A = { authorization: "Bearer " + tok.access };
  try {
    if (key === "linkedin") {
      const r = await (await fetch("https://api.linkedin.com/v2/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED&projection=(elements*(organization~(localizedName,vanityName)))", { headers: { ...A, "X-Restli-Protocol-Version": "2.0.0" } })).json();
      return { accounts: (r.elements || []).map((e: any) => ({ id: String(e.organization || "").split(":").pop(), name: e["organization~"]?.localizedName || e.organization, sub: e["organization~"]?.vanityName ? "linkedin.com/company/" + e["organization~"].vanityName : "" })) };
    }
    if (key === "tiktok") {
      const r = await (await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,username", { headers: A })).json();
      const u = r?.data?.user; return { accounts: u ? [{ id: u.open_id || tok.openId, name: u.username ? "@" + u.username : u.display_name || "Cuenta de TikTok", sub: u.display_name || "" }] : [] };
    }
    if (key === "youtube") {
      const r = await (await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: A })).json();
      return { accounts: (r.items || []).map((c: any) => ({ id: c.id, name: c.snippet?.title || c.id, sub: c.snippet?.customUrl || "" })) };
    }
    if (key === "analytics") {
      const r = await (await fetch("https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200", { headers: A })).json();
      const out: any[] = []; for (const a of r.accountSummaries || []) for (const p of a.propertySummaries || []) out.push({ id: String(p.property || "").split("/").pop(), name: p.displayName, sub: a.displayName || "" });
      return { accounts: out };
    }
    if (key === "searchconsole") {
      const r = await (await fetch("https://www.googleapis.com/webmasters/v3/sites", { headers: A })).json();
      return { accounts: (r.siteEntry || []).filter((s: any) => s.permissionLevel !== "siteUnverifiedUser").map((s: any) => ({ id: s.siteUrl, name: String(s.siteUrl).replace(/^sc-domain:/, "").replace(/^https?:\/\//, "").replace(/\/$/, ""), sub: s.permissionLevel === "siteOwner" ? "Propietaria" : "Acceso completo" })) };
    }
    if (key === "business") {
      const r = await (await fetch("https://mybusinessaccountmanagement.googleapis.com/v1/accounts", { headers: A })).json();
      return { accounts: (r.accounts || []).map((a: any) => ({ id: String(a.name || "").split("/").pop(), name: a.accountName || a.name, sub: a.type === "PERSONAL" ? "Cuenta personal" : "Grupo de ubicaciones" })) };
    }
    if (key === "googleads") {
      const dev = env("GOOGLE_ADS_DEVELOPER_TOKEN"); if (!dev) return { accounts: [], note: "Falta el token de desarrollador de Google Ads para listar las cuentas" };
      const v = env("GOOGLE_ADS_API_VERSION") || "v21";
      const r = await (await fetch(`https://googleads.googleapis.com/${v}/customers:listAccessibleCustomers`, { headers: { ...A, "developer-token": dev } })).json();
      return { accounts: (r.resourceNames || []).map((n: string) => { const id = n.split("/").pop()!; return { id, name: "Cuenta " + id.replace(/(\d{3})(\d{3})(\d{4})/, "$1-$2-$3"), sub: "" }; }) };
    }
  } catch (e: any) { return { accounts: [], note: "No se pudieron leer las cuentas: " + String(e?.message || e).slice(0, 120) }; }
  return { accounts: [] };
}

function page(title: string, text: string, ok: boolean, s = 200) {
  const back = JSON.stringify(APP_URL + "#conexiones");
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Brandloop</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f4f7;font:16px/1.5 'Plus Jakarta Sans',system-ui,sans-serif;color:#14171f">
<main style="max-width:420px;margin:24px;padding:36px 32px;background:#fff;border-radius:28px;box-shadow:0 12px 32px rgba(20,25,40,.08);text-align:center">
<div style="width:56px;height:56px;margin:0 auto 16px;border-radius:50%;display:grid;place-items:center;background:${ok ? "#e7f6ee" : "#fdeaea"};color:${ok ? "#1f9a62" : "#d23f3f"};font-size:28px">${ok ? "✓" : "!"}</div>
<h1 style="font-size:22px;margin:0 0 8px;font-weight:600">${esc(title)}</h1><p style="margin:0 0 20px;color:#7b8190">${esc(text)}</p>
<a href="${esc(APP_URL)}#conexiones" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#15171d;color:#fff;text-decoration:none">Volver a Brandloop</a></main>
${ok ? `<script>try{if(window.opener){window.opener.postMessage({bl:"conexiones"},"*");setTimeout(()=>window.close(),1400)}else setTimeout(()=>{location.href=${back}},1800)}catch(e){}</script>` : ""}</body></html>`, { status: s, headers: { "content-type": "text/html; charset=utf-8" } });
}

async function callback(u: URL) {
  const st = await readState(u.searchParams.get("state") || "");
  if (u.searchParams.get("error")) return page("No se dio el permiso", "La plataforma no autorizó la conexión. Puedes intentarlo de nuevo desde Brandloop.", false, 400);
  if (!st) return page("El enlace venció", "Vuelve a tocar «Conectar» en Brandloop.", false, 400);
  const code = u.searchParams.get("code"); if (!code) return page("Faltan datos", "La plataforma no envió el código. Vuelve a intentarlo.", false, 400);
  const { cid, u: uname, k: key, v } = st; const P = PLATFORMS[key]; if (!P || P.via !== "oauth") return page("Plataforma desconocida", "", false, 400);
  const body: Record<string, string> = { grant_type: "authorization_code", code, redirect_uri: SELF + "?mode=cb" };
  if (P.prov !== "linkedin") body.code_verifier = v;
  const t = await exchange(P.prov!, body);
  if (!t?.access_token) return page("No se pudo terminar", "La plataforma no entregó el permiso. " + String(t?.error_description || t?.message || "").slice(0, 120), false, 400);
  const now = Date.now();
  const tok = { access: t.access_token, refresh: t.refresh_token || null, openId: t.open_id || null, scope: t.scope || null };
  const { accounts, note } = await listAccounts(key, tok);
  const conn = (await getDoc(`secrets/conn/${cid}`)) || {};
  const prev = conn[key] || {};
  const { data: who } = await db.from("members").select("role").eq("uname", uname).maybeSingle();
  // Se elige sola solo si hay una cuenta y quien autorizó es de la marca (la admin ve cuentas de varias marcas), o en TikTok (es la propia cuenta)
  const keep = prev.account && accounts.some((a: any) => a.id === prev.account) ? prev.account : null;
  const auto = !keep && accounts.length === 1 && (key === "tiktok" || who?.role !== "admin") ? accounts[0].id : null;
  const account = keep || auto;
  conn[key] = { tok: await seal(tok, cid, key), accounts, account, at: now, by: uname, exp: t.expires_in ? now + Number(t.expires_in) * 1000 : null, rexp: t.refresh_expires_in ? now + Number(t.refresh_expires_in) * 1000 : (t.refresh_token_expires_in ? now + Number(t.refresh_token_expires_in) * 1000 : null), note: note || null, bad: false };
  // Google renueva sin límite de tiempo: el acceso de 1 hora no cuenta como vencimiento
  if (P.prov === "google" && tok.refresh) conn[key].exp = null;
  conn.health = { ...(conn.health || {}), [key]: { ok: true, at: now } };
  await put(`secrets/conn/${cid}`, conn);
  await publicSync(cid, conn);
  await logAct(cid, uname, "conexion", `Conectó ${P.name}${account ? "" : accounts.length ? " (falta elegir la cuenta de la marca)" : ""}`);
  return page(`Listo: ${P.name} quedó conectado`, account ? "Ya está enlazado a tu marca. Puedes cerrar esta ventana." : accounts.length ? "Vuelve a Brandloop para elegir cuál es la cuenta de tu marca." : (note || "La plataforma no mostró cuentas para administrar."), true);
}

// Ficha pública de la marca: solo la cuenta elegida, sin permisos (la app y los agentes la leen)
async function publicSync(cid: string, conn: any) {
  const pub: any = { ua: Date.now() };
  for (const key of Object.keys(PLATFORMS)) {
    const c = conn[key]; if (!c || PLATFORMS[key].via !== "oauth") continue;
    const a = c.account ? (c.accounts || []).find((x: any) => x.id === c.account) : null;
    pub[key] = { on: true, account: a ? { id: a.id, name: a.name } : null, at: c.at, by: c.by, exp: c.rexp || c.exp || null };
  }
  await put(`clients/${cid}/docs/conexiones`, pub);
}

/* ---------- elegir y desconectar ---------- */
async function choose(cid: string, m: any, key: string, id: string) {
  const admin = m.role === "admin";
  if (key === "facebook" || key === "metaads") {
    const sec = (await getDoc(`secrets/social/${cid}`)) || {};
    const slot = key === "facebook" ? sec.meta : sec.ads; if (!slot) return { error: "Primero conecta Meta" };
    const list = key === "facebook" ? slot.pages || [] : slot.accounts || [];
    if (!list.some((x: any) => x.id === id)) return { error: "Esa cuenta no está entre las que dio Meta" };
    const cur = key === "facebook" ? slot.page : slot.account;
    if (!admin && slot.by !== m.uname) return { error: "Solo quien conectó la cuenta o la agencia puede elegir" };
    if (!admin && cur && cur !== id) return { error: "Para cambiar la cuenta ya elegida, pídeselo a la agencia" };
    if (key === "facebook") {
      sec.meta.page = id; await put(`secrets/social/${cid}`, sec);
      const s = (await getDoc(`clients/${cid}/docs/social`)) || {};
      const pg = list.find((x: any) => x.id === id);
      await put(`clients/${cid}/docs/social`, { ...s, meta: { ...(s.meta || {}), on: true, page: id, pages: [{ id: pg.id, name: pg.name, ig: !!pg.ig, igUser: pg.igUser || null }] } });
      await logAct(cid, m.uname, "conexion", `Eligió la página de Facebook «${pg.name}»${pg.igUser ? ` (Instagram @${pg.igUser})` : ""}`);
    } else {
      sec.ads.account = id; await put(`secrets/social/${cid}`, sec);
      const a = (await getDoc(`clients/${cid}/docs/adsconn`)) || {};
      await put(`clients/${cid}/docs/adsconn`, { ...a, on: true, account: id, accounts: pick(list, id) });
      await logAct(cid, m.uname, "conexion", `Eligió la cuenta de anuncios «${list.find((x: any) => x.id === id)?.name || id}»`);
    }
    return { ok: true };
  }
  const P = PLATFORMS[key]; if (!P || P.via !== "oauth") return { error: "Plataforma desconocida" };
  const conn = (await getDoc(`secrets/conn/${cid}`)) || {}; const c = conn[key];
  if (!c) return { error: "Primero conecta " + P.name };
  if (!(c.accounts || []).some((a: any) => a.id === id)) return { error: "Esa cuenta no está entre las que dio " + P.name };
  if (!admin && c.by !== m.uname) return { error: "Solo quien conectó la cuenta o la agencia puede elegir" };
  if (!admin && c.account && c.account !== id) return { error: "Para cambiar la cuenta ya elegida, pídeselo a la agencia" };
  c.account = id; await put(`secrets/conn/${cid}`, conn); await publicSync(cid, conn);
  await logAct(cid, m.uname, "conexion", `Eligió la cuenta de ${P.name} «${c.accounts.find((a: any) => a.id === id)?.name || id}»`);
  return { ok: true };
}

async function disconnect(cid: string, m: any, key: string) {
  if (key === "facebook" || key === "instagram") {
    const sec = (await getDoc(`secrets/social/${cid}`)) || {}; if (!sec.meta) return { ok: true };
    delete sec.meta; await put(`secrets/social/${cid}`, sec);
    const s = (await getDoc(`clients/${cid}/docs/social`)) || {}; await put(`clients/${cid}/docs/social`, { ...s, meta: { on: false } });
    await logAct(cid, m.uname, "conexion", "Desconectó Facebook e Instagram"); return { ok: true };
  }
  if (key === "metaads") {
    const sec = (await getDoc(`secrets/social/${cid}`)) || {}; if (!sec.ads) return { ok: true };
    delete sec.ads; await put(`secrets/social/${cid}`, sec);
    await put(`clients/${cid}/docs/adsconn`, { on: false, account: null, accounts: [], at: Date.now(), by: m.uname });
    await logAct(cid, m.uname, "conexion", "Desconectó Meta Ads"); return { ok: true };
  }
  const P = PLATFORMS[key]; if (!P || P.via !== "oauth") return { error: "Plataforma desconocida" };
  const conn = (await getDoc(`secrets/conn/${cid}`)) || {}; const c = conn[key]; if (!c) return { ok: true };
  if (P.prov === "google") { const t = await unseal(c.tok, cid, key); if (t?.refresh || t?.access) { try { await fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(t.refresh || t.access), { method: "POST" }); } catch (_) { /* */ } } }
  delete conn[key]; if (conn.health) delete conn.health[key];
  await put(`secrets/conn/${cid}`, conn); await publicSync(cid, conn);
  await logAct(cid, m.uname, "conexion", `Desconectó ${P.name}`);
  return { ok: true };
}

/* ---------- reloj diario (Rafa): renovar, revisar y avisar ---------- */
const LABEL: Record<string, string> = { por_vencer: "vence pronto", reconectar: "hay que volver a conectarla" };
async function sweep(only?: string | null) {
  const cids = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]).filter((c: string) => !only || c === only);
  const appTok = metaReady() ? `${env("META_APP_ID")}|${env("META_APP_SECRET")}` : "";
  const out: any[] = [];
  for (const cid of cids) {
    if (await enPausa(cid)) continue;
    const conn = (await getDoc(`secrets/conn/${cid}`)) || {}; const health = conn.health || {}; let dirty = false;
    // Meta: el permiso de la persona dura ~60 días y el acceso a datos 90; Meta avisa con debug_token
    const social = (await getDoc(`secrets/social/${cid}`)) || {};
    for (const [hk, slot] of [["meta", social.meta], ["metaads", social.ads]] as const) {
      if (!slot?.user || !appTok) continue;
      try {
        const d = (await (await fetch(`${G}/debug_token?input_token=${encodeURIComponent(slot.user)}&access_token=${encodeURIComponent(appTok)}`)).json())?.data || {};
        const exps = [d.expires_at, d.data_access_expires_at].filter((x: number) => x && x > 0).map((x: number) => x * 1000);
        health[hk] = { ...(health[hk] || {}), bad: d.is_valid === false, exp: exps.length ? Math.min(...exps) : null, at: Date.now() }; dirty = true;
      } catch (_) { /* se revisa mañana */ }
    }
    // Foto de perfil y portada reales de Facebook e Instagram (Lu, 22 dic: «si no, solo estás poniendo por poner»).
    // Se guardan en la ficha pública de la marca para la vista del feed; las direcciones de Meta vencen en días, por eso se leen a diario.
    if (social.meta?.user && social.meta?.page) {
      try {
        const f = "picture.type(large){url},cover{source},instagram_business_account{profile_picture_url,username,follows_count,followers_count}";
        const pg = await (await fetch(`${G}/${encodeURIComponent(social.meta.page)}?fields=${encodeURIComponent(f)}&access_token=${encodeURIComponent(social.meta.user)}`)).json();
        if (pg && !pg.error) {
          const ig = pg.instagram_business_account || {};
          const s = (await getDoc(`clients/${cid}/docs/social`)) || {};
          await put(`clients/${cid}/docs/social`, { ...s, meta: { ...(s.meta || {}), profile: { fbPic: pg.picture?.data?.url || null, fbCover: pg.cover?.source || null, igPic: ig.profile_picture_url || null, igUser: ig.username || null, igFollows: ig.follows_count ?? null, at: Date.now() } } });
        }
      } catch (_) { /* se intenta mañana */ }
    }
    // LinkedIn, TikTok y Google: renovar con el permiso de renovación
    for (const key of Object.keys(PLATFORMS)) {
      const P = PLATFORMS[key], c = conn[key]; if (P.via !== "oauth" || !c || !provReady(P.prov!)) continue;
      const t = await unseal(c.tok, cid, key); if (!t) { c.bad = true; dirty = true; continue; }
      const needs = P.prov === "google" || P.prov === "tiktok" || (c.exp && c.exp - Date.now() < SOON);
      if (!needs || !t.refresh) continue;
      const r = await exchange(P.prov!, { grant_type: "refresh_token", refresh_token: t.refresh });
      if (r?.access_token) {
        const now = Date.now(); t.access = r.access_token; if (r.refresh_token) t.refresh = r.refresh_token;
        c.tok = await seal(t, cid, key); c.bad = false;
        if (P.prov !== "google") c.exp = r.expires_in ? now + Number(r.expires_in) * 1000 : c.exp;
        if (r.refresh_expires_in) c.rexp = now + Number(r.refresh_expires_in) * 1000; else if (r.refresh_token_expires_in) c.rexp = now + Number(r.refresh_token_expires_in) * 1000;
      } else if (/invalid_grant|invalid_token|expired|revoked/i.test(JSON.stringify(r || {}))) c.bad = true;
      dirty = true;
    }
    if (dirty) { conn.health = health; await put(`secrets/conn/${cid}`, conn); await publicSync(cid, conn); }
    // Avisar a la directora solo cuando el estado cambia (no todos los días lo mismo)
    const st = await brandStatus(cid, { role: "admin", uname: "rafa" });
    const seen = conn.seen || {}; let changed = false;
    for (const x of st) {
      const prev = seen[x.key]; if (prev === x.state) continue;
      seen[x.key] = x.state; changed = true;
      if (x.state === "por_vencer" || x.state === "reconectar") { await logAct(cid, "rafa", "conexion", `La conexión de ${x.name} ${LABEL[x.state]}`); out.push({ cid, key: x.key, state: x.state }); }
    }
    if (changed) { const fresh = (await getDoc(`secrets/conn/${cid}`)) || {}; fresh.seen = seen; await put(`secrets/conn/${cid}`, fresh); }
  }
  return { avisos: out };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const u = new URL(req.url), mode = u.searchParams.get("mode");
  try {
    if (mode === "cb") return await callback(u);
    if (mode === "sweep") { if (!AGENT_KEY || req.headers.get("x-agent-key") !== AGENT_KEY) return json({ error: "no autorizado" }, 401); return json(await sweep(u.searchParams.get("cid"))); }
    const m = await member(req); if (!m) return json({ error: "no autorizado" }, 401);
    const body = await req.json().catch(() => ({}));
    if (mode === "overview") {
      if (m.role !== "admin") return json({ error: "solo la directora" }, 403);
      const cids = ((await db.from("docs").select("path").eq("parent", "clients")).data || []).map((r: any) => r.path.split("/")[1]);
      const brands: any[] = [];
      for (const cid of cids) brands.push({ cid, items: (await brandStatus(cid, m)).map((x) => ({ key: x.key, state: x.state, account: x.account?.name || null })) });
      return json({ brands });
    }
    const cid = String(body.cid || "");
    if (!validCid(cid) || !canBrand(m, cid)) return json({ error: "sin acceso a esta marca" }, 403);
    if (!(await brandExists(cid))) return json({ error: "marca desconocida" }, 404);
    if (mode === "status") return json({ cid, items: await brandStatus(cid, m), admin: m.role === "admin" });
    const key = String(body.key || "");
    if (mode === "auth") {
      const P = PLATFORMS[key]; if (!P || P.via !== "oauth") return json({ error: "Esta plataforma se conecta de otra forma" }, 400);
      if (await enPausa(cid)) return json({ error: m.role === "admin" ? "Marca en pausa: reanúdala para conectar" : "Esta función no está disponible por ahora.", code: "paused" }, 423);
      if (!provReady(P.prov!)) return json({ error: m.role === "admin" ? PROV[P.prov!].missing : "Muy pronto podrás conectar " + P.name, code: "not_ready" });
      return json({ url: await authUrl(cid, m.uname, key) });
    }
    if (mode === "choose") return json(await choose(cid, m, key, String(body.account || "")));
    if (mode === "disconnect") return json(await disconnect(cid, m, key));
    return json({ error: "modo desconocido" }, 400);
  } catch (e: any) { return json({ error: String(e?.message || e).slice(0, 300) }, 500); }
});
