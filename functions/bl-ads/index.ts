// Brandloop · agente de pauta (Bruno). Lee los anuncios de cada marca directo de Meta (sin Windsor) y mueve lo que queda del
// presupuesto hacia lo que sí funciona, sin pasar nunca el tope aprobado. Reglas en docs/AGENTE-DE-PAUTA.md.
//
//  - reloj (x-agent-key)      revisa todas las marcas con Meta Ads conectado, una vez al día
//  - mode=revisar  (directora) revisa una marca ahora
//  - mode=encender (directora) enciende o apaga el agente en UNA marca, con el tope del mes que aprueba
//  - mode=decidir  (directora o la marca) aprobar, frenar o deshacer un cambio
//
// APAGADO de fábrica: sin pautapiloto/{marca} {on:true, tope, moneda} todo es simulación y Meta no recibe ningún cambio.
// Ese documento solo lo puede escribir la directora (RLS) y se vuelve a leer justo antes de cada cambio.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { correr, HORA, type Base, type Nivel } from "./correr.ts";
import { metaReal } from "./meta.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "", VERSION = Deno.env.get("META_ADS_VERSION") || "v25.0";
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "access-control-allow-methods": "POST, GET, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...CORS } });
const te = new TextEncoder();
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");

/* ---------- base de datos ---------- */
async function get(path: string) { const { data, error } = await db.from("docs").select("data").eq("path", path).maybeSingle(); if (error) throw error; return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw error; }
// La llave de la marca, la misma que usan los demás agentes: los números de la pauta se guardan cifrados.
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };
async function llave(cid: string) {
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(), jwk = data?.data?.priv, w = ((await get("vault/agentkeys")) || {})[cid]?.w; if (!jwk || !w) return null;
  const priv = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]);
  return crypto.subtle.importKey("raw", new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, priv, ub64(w))), { name: "AES-GCM" }, false, ["encrypt"]);
}
const base: Base = {
  get, put,
  async tomar(path, d, viejo) { // candado: solo una revisión por marca a la vez
    const fila = { path, parent: parentOf(path), data: d, updated_at: new Date().toISOString() }, { error } = await db.from("docs").insert(fila); if (!error) return true;
    if (error.code !== "23505") throw error;
    const { data } = await db.from("docs").update(fila).eq("path", path).lt("updated_at", new Date(Date.now() - viejo).toISOString()).select("path"); return !!data?.length;
  },
  async soltar(path, ficha) { await db.from("docs").delete().eq("path", path).eq("data->>ficha", ficha); },
  async secreto(cid, doc, d) { // sin la llave de la marca no se guarda nada: nunca en claro
    const k = await llave(cid); if (!k) return; const aad = `clients/${cid}/docs`, iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(d)))), out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    await put(`${aad}/${doc}`, { e: b64(out) });
  },
  async bitacora(cid, texto, extra = {}) { const c = (await get(`clients/${cid}/docs/activity`)) || {}; await put(`clients/${cid}/docs/activity`, { items: [{ at: Date.now(), by: "bruno", role: "system", type: "pauta", text: texto.slice(0, 220), ...extra }, ...(c.items || [])].slice(0, 200), ua: Date.now() }); },
};

/* ---------- quién llama ---------- */
async function miembro(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle(); return m && !m.disabled ? m : null;
}

/* ---------- una marca ---------- */
async function marca(cid: string, orden?: any) {
  if ((await get(`pauses/${cid}`))?.paused === true) return { cid, salto: "marca en pausa" };
  const con = await get(`clients/${cid}/docs/adsconn`), sec = (await get(`secrets/social/${cid}`))?.ads;
  if (!con?.on || !con.account || !sec?.user) return { cid, salto: "sin Meta Ads conectado" };
  // la cuenta elegida tiene que ser una de las que dio el permiso de ESTA marca
  if (!(sec.accounts || []).some((a: any) => a.id === con.account) || (sec.account && sec.account !== con.account)) return { cid, salto: "la cuenta elegida no coincide con el permiso" };
  const [piloto, cfg, mods] = await Promise.all([get(`pautapiloto/${cid}`), get(`clients/${cid}/docs/adscfg`), get(`clients/${cid}/docs/modules`)]);
  const nivel: Nivel = ["auto", "avisar", "aprobar"].includes(mods?.auto) ? mods.auto : "avisar";
  // el interruptor se vuelve a leer justo antes de cada cambio: apagarlo a media revisión la detiene
  let vivo = false; const red: typeof fetch = async (u, i) => { if (i?.method === "POST") { const [p, z] = await Promise.all([get(`pautapiloto/${cid}`), get(`pauses/${cid}`)]); if (!vivo || p?.on !== true || z?.paused === true) throw new Error("El agente está apagado en esta marca."); } return fetch(u, i); };
  vivo = piloto?.on === true;
  try { return await correr({ cid, base, meta: metaReal(String(con.account), String(sec.user), VERSION, () => vivo, red), piloto, cfg, nivel, ahora: Date.now(), ficha: crypto.randomUUID(), orden }); }
  catch (e: any) {
    const error = String(e?.message || e).slice(0, 200), est = (await get(`pautaestado/${cid}`)) || {};
    if (!orden) await put(`pautaestado/${cid}`, { ...est, errores: [error], falloAt: Date.now() }); // solo lo ve la directora
    return { cid, error };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = new URL(req.url);
    if (AGENT_KEY && req.headers.get("x-agent-key") === AGENT_KEY) {
      const una = u.searchParams.get("cid"), { data, error } = await db.from("docs").select("path").like("path", "clients/%/docs/adsconn"); if (error) throw error;
      const { data: m } = await db.from("docs").select("path,data").like("path", "modos/%"), demo = new Set((m || []).filter((r: any) => r.data?.demo === true).map((r: any) => String(r.path).slice(6)));
      const out: any[] = []; for (const r of data || []) { const cid = String(r.path).split("/")[1]; if (una ? una !== cid : demo.has(cid)) continue; const x: any = await marca(cid).catch((e) => ({ cid, error: String(e?.message || e).slice(0, 200) })); out.push({ cid, salto: x.salto, error: x.error, vivo: x.vivo, plan: x.plan }); }
      return json(out);
    }
    const quien = await miembro(req); if (!quien) return json({ error: "no autorizado" }, 401);
    const b: any = await req.json().catch(() => ({})), cid = String(b.cid || ""), admin = quien.role === "admin";
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(cid) || !(admin || (quien.brands || []).includes(cid))) return json({ error: "sin acceso a esta marca" }, 403);
    if (b.mode === "decidir") {
      if (!["aprobar", "frenar", "deshacer"].includes(b.que)) return json({ error: "acción no válida" }, 400);
      const r: any = await marca(cid, { que: b.que, id: String(b.id || ""), por: quien.uname }); return json(r.error || r.salto ? { error: admin ? r.error || r.salto : "No se pudo guardar. Inténtalo en unos minutos." } : { ok: true });
    }
    if (!admin) return json({ error: "solo la directora" }, 403);
    if (b.mode === "revisar") return json(await marca(cid));
    if (b.mode === "encender") {
      const antes = (await get(`pautapiloto/${cid}`)) || {};
      if (b.on !== true) { await put(`pautapiloto/${cid}`, { ...antes, on: false, at: Date.now(), por: quien.uname }); return json({ ok: true, on: false }); }
      const e = await get(`pautaestado/${cid}`), tope = Number(b.tope);
      if (!(tope > 0) || !Number.isFinite(tope)) return json({ error: "Falta el tope del mes." }, 400);
      if (!e?.resumen || Date.now() - e.at > 48 * HORA || (e.falloAt || 0) > e.at) return json({ error: "Primero hay que revisar la cuenta y que Meta responda bien." }, 409);
      if (b.moneda !== e.resumen.moneda) return json({ error: `La cuenta de Meta está en ${e.resumen.moneda}. El tope tiene que ir en esa moneda.` }, 409);
      await put(`pautapiloto/${cid}`, { on: true, tope, moneda: b.moneda, at: Date.now(), por: quien.uname }); await base.bitacora(cid, `@${quien.uname} encendió el agente de pauta con un tope de ${b.moneda} ${tope.toLocaleString("en-US")} al mes.`); return json({ ok: true, on: true });
    }
    return json({ error: "modo no válido" }, 400);
  } catch (e: any) { console.error("bl-ads", String(e?.message || e).slice(0, 300)); return json({ error: "No se pudo completar." }, 500); }
});
