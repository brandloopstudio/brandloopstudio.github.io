// Brandloop · lectura de la pauta, SOLO LECTURA en Meta. No puede pausar, cambiar presupuestos ni crear nada:
//  - toda petición a Meta que no sea GET se rechaza aquí mismo, antes de salir;
//  - `puedeEscribir` siempre contesta que no.
// Lo único que guarda es, cifrado y en la ficha de cada marca (clients/{marca}/docs/pautaposts), los números de sus propios
// anuncios, y solo si de verdad hubo gasto. Una marca sin datos no guarda nada, y entonces la pantalla no sale.
//
// Quién la usa: la directora y la gente de cada marca, con su sesión y solo para su marca: POST {cid} (Lu, 27 dic 2026: «para todos»). Para instalarla y revisarla hay además una
// ficha de un solo uso que vence en 10 minutos (docs: pautaestado/_lectura {ficha, hasta}); ese documento solo lo escribe el servidor.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { metaReal } from "./meta.ts";
import { decidir, estadoDe, mas, suma } from "./reparto.ts";
import { dineroDe, postsDe } from "./correr.ts";
import { guardarSecreto } from "./guardar.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization, x-client-info, apikey, content-type", "access-control-allow-methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json", ...CORS } });
const get = async (path: string) => { const { data, error } = await db.from("docs").select("data").eq("path", path).maybeSingle(); if (error) throw error; return data?.data ?? null; };
const put = async (path: string, data: unknown) => { const { error } = await db.from("docs").upsert({ path, parent: path.split("/").slice(0, -1).join("/"), data, updated_at: new Date().toISOString() }); if (error) throw error; };
const soloGet: typeof fetch = (u, i) => { if ((i?.method || "GET").toUpperCase() !== "GET") throw new Error("Solo lectura: no se cambia nada en Meta."); return fetch(u, i); };

/* la directora, o alguien de esa misma marca: nadie puede leer la pauta de otra */
async function puede(req: Request, cid: string) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) return false;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return false;
  const { data: m } = await db.from("members").select("role,brands,disabled").eq("uid", data.user.id).maybeSingle(); return !!m && !m.disabled && (m.role === "admin" || (m.brands || []).includes(cid));
}
async function ficha(req: Request) {
  const dada = req.headers.get("x-ficha") || ""; if (dada.length < 32) return false;
  const f = await get("pautaestado/_lectura"); if (!f?.ficha || dada !== f.ficha || !(Date.now() < Number(f.hasta))) return false;
  await db.from("docs").delete().eq("path", "pautaestado/_lectura"); return true;
}

async function lee(cid: string) {
  const con = await get(`clients/${cid}/docs/adsconn`), sec = (await get(`secrets/social/${cid}`))?.ads;
  if (!con?.on || !con.account || !sec?.user) return { cid, salto: "sin Meta Ads conectado" };
  if (!(sec.accounts || []).some((a: any) => a.id === con.account) || (sec.account && sec.account !== con.account)) return { cid, salto: "la cuenta elegida no coincide con el permiso" };
  try {
    const l = await metaReal(String(con.account), String(sec.user), "v25.0", () => false, soloGet).leer(), c = l.cuenta, d = (n: number | null) => n == null ? null : n / c.factor, ayer = mas(c.hoy, -1);
    const cfg = await get(`clients/${cid}/docs/adscfg`), cap = Number(cfg?.cap) > 0 && (cfg.cur || "GTQ") === c.moneda ? Number(cfg.cap) : null, conGasto = l.unidades.filter((u) => u.dias.some((x) => x.gasto > 0));
    let guardado = false;
    if (conGasto.length) guardado = await guardarSecreto(db, get, put, cid, "pautaposts", { at: Date.now(), hoy: c.hoy, moneda: c.moneda, factor: c.factor, tope: cap, gastado: d(l.gastadoMes), vivo: false, minDiario: d(c.minDiario), motivo: "", posts: postsDe({ ...l, unidades: conGasto }) });
    const p = decidir({ tope: cap ? cap * c.factor : null, gastado: l.gastadoMes, hoy: c.hoy, minDiario: c.minDiario, unidades: l.unidades, dinero: dineroDe(c.moneda, c.factor) });
    return { cid, guardado, permisos: l.permisos, moneda: c.moneda, estadoCuenta: c.estado, hoy: c.hoy, tope: cap, gastadoMes: d(l.gastadoMes), pautas: l.unidades.length, conGasto: conGasto.length, activas: l.unidades.filter((u) => u.activa).length, haria: { tipo: p.tipo, paso: p.paso, hace: p.hace, motivo: p.motivo },
      detalle: l.unidades.slice(0, 40).map((u) => { const s = suma(u, mas(c.hoy, -14), ayer), t = suma(u, "0000", ayer); return { nombre: u.nombre, activa: u.activa, tipo: u.tipo, registro: u.registro, estado: estadoDe(u, ayer).k, diario: d(u.diario), total: d(u.total), gasto14: d(s.gasto), res14: s.res, gasto45: d(t.gasto), res45: t.res, dias45: t.dias, ultimoGasto: u.dias.filter((x) => x.gasto > 0).at(-1)?.f || null, imagen: u.posts.some((x) => x.img), idPost: u.posts.some((x) => x.ids.length) }; }) };
  } catch (e: any) { return { cid, error: String(e?.message || e).slice(0, 200) }; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    if (await ficha(req)) { // revisión al instalar
      const { data } = await db.from("docs").select("path").like("path", "clients/%/docs/adsconn"), out: any[] = []; for (const r of data || []) out.push(await lee(String(r.path).split("/")[1])); return json(out);
    }
    const b: any = await req.json().catch(() => ({})), cid = String(b.cid || ""); if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(cid)) return json({ error: "marca no válida" }, 400);
    if (!await puede(req, cid)) return json({ error: "no autorizado" }, 401);
    if ((await get(`pauses/${cid}`))?.paused === true) return json({ error: { code: "paused" } }, 423);
    const r: any = await lee(cid); return json(r.error ? { error: r.error } : { ok: true, guardado: !!r.guardado, salto: r.salto || null, permisos: r.permisos ? { leer: !!r.permisos.leer, cambiar: !!r.permisos.cambiar } : null });
  } catch (e: any) { console.error("bl-ads-leer", String(e?.message || e).slice(0, 200)); return json({ error: "No se pudo completar." }, 500); }
});
