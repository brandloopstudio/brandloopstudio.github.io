// Brandloop · pauta: lectura de prueba, SOLO LECTURA. Pregunta a Meta qué hay en la cuenta de anuncios de cada marca, qué
// deja hacer su permiso y qué haría la regla hoy. No escribe en Meta ni en la base de datos:
//  - toda petición que no sea GET se rechaza aquí mismo, antes de salir;
//  - `puedeEscribir` siempre contesta que no.
// Se abre con una ficha de un solo uso que vence en 10 minutos (docs: pautaestado/_lectura {ficha, hasta}). Sin ella, 401.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { metaReal } from "./meta.ts";
import { comprometido, decidir, estadoDe, mas, suma } from "./reparto.ts";
import { dineroDe } from "./correr.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const get = async (path: string) => (await db.from("docs").select("data").eq("path", path).maybeSingle()).data?.data ?? null;
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { "content-type": "application/json" } });
const soloGet: typeof fetch = (u, i) => { if ((i?.method || "GET").toUpperCase() !== "GET") throw new Error("Solo lectura: no se cambia nada en Meta."); return fetch(u, i); };

Deno.serve(async (req) => {
  const f = await get("pautaestado/_lectura"), dada = req.headers.get("x-ficha") || "";
  if (!f?.ficha || dada.length < 32 || dada !== f.ficha || !(Date.now() < Number(f.hasta))) return json({ error: "no autorizado" }, 401);
  await db.from("docs").delete().eq("path", "pautaestado/_lectura"); // un solo uso
  const { data } = await db.from("docs").select("path").like("path", "clients/%/docs/adsconn"), out: any[] = [];
  for (const r of data || []) {
    const cid = String(r.path).split("/")[1], con = await get(`clients/${cid}/docs/adsconn`), sec = (await get(`secrets/social/${cid}`))?.ads;
    if (!con?.on || !con.account || !sec?.user) { out.push({ cid, salto: "sin Meta Ads conectado" }); continue; }
    if (!(sec.accounts || []).some((a: any) => a.id === con.account)) { out.push({ cid, salto: "la cuenta elegida no coincide con el permiso" }); continue; }
    try {
      const l = await metaReal(String(con.account), String(sec.user), "v25.0", () => false, soloGet).leer(), c = l.cuenta, d = (n: number | null) => n == null ? null : n / c.factor, ayer = mas(c.hoy, -1);
      const cap = Number((await get(`clients/${cid}/docs/adscfg`))?.cap) || null, act = l.unidades.filter((u) => u.activa);
      const p = decidir({ tope: cap ? cap * c.factor : null, gastado: l.gastadoMes, hoy: c.hoy, minDiario: c.minDiario, unidades: l.unidades, dinero: dineroDe(c.moneda, c.factor) });
      out.push({ cid, permisos: l.permisos, moneda: c.moneda, estadoCuenta: c.estado, hoy: c.hoy, tope: cap, limiteEnMeta: d(c.topeMeta), gastadoMes: d(l.gastadoMes), comprometido: d(comprometido(act, c.hoy)), campañas: l.unidades.length, activas: act.length,
        haria: { tipo: p.tipo, paso: p.paso, hace: p.hace, motivo: p.motivo },
        unidades: l.unidades.map((u) => { const s = suma(u, mas(c.hoy, -14), ayer), t = suma(u, "0000", ayer); return { nombre: u.nombre, activa: u.activa, tipo: u.tipo, registro: u.registro, estado: estadoDe(u, ayer).k, diario: d(u.diario), total: d(u.total), fin: u.fin, gasto14: d(s.gasto), res14: s.res, gasto45: d(t.gasto), res45: t.res, ultimoGasto: u.dias.filter((x) => x.gasto > 0).at(-1)?.f || null, conImagen: u.posts.some((x) => x.img), conIdDePost: u.posts.some((x) => x.ids.length), frec: u.frec }; }) });
    } catch (e: any) { out.push({ cid, error: String(e?.message || e).slice(0, 200) }); }
  }
  return json(out);
});
