// Pruebas de una revisión completa de pauta con un Meta y una base de datos de mentira: apagado no toca nada, dos revisiones
// a la vez no se duplican, y si algo falla a medias el total nunca sube. No usa red.
// Correr: node --experimental-strip-types --test pruebas/pauta-correr.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { correr, HORA, topeDe, type Base, type Nivel } from "../functions/bl-ads/correr.ts";
import { armar, metaReal, type Meta } from "../functions/bl-ads/meta.ts";
import { mas } from "../functions/bl-ads/reparto.ts";

const T0 = Date.parse("2026-12-14T13:00:00Z"); // lunes, 7 de la mañana en Guatemala
const CID = "marca-a", clon = (x: any) => x == null ? x : JSON.parse(JSON.stringify(x));

function base() {
  const D: Record<string, any> = {}, log: string[] = [];
  const b: Base & { D: typeof D; log: string[] } = { D, log,
    async get(p) { await 0; return clon(D[p]) ?? null; }, async put(p, d) { await 0; D[p] = clon(d); },
    async tomar(p, d, viejo) { await 0; const x = D[p]; if (x && d.at - x.at < viejo) return false; D[p] = clon(d); return true; },
    async soltar(p, f) { if (D[p]?.ficha === f) delete D[p]; }, async secreto(cid, doc, d) { D[`clients/${cid}/docs/${doc}`] = clon(d); }, async bitacora(_c, t) { log.push(t); } };
  return b;
}
/* Meta de mentira, con la misma forma que responde la API: dos campañas de leads. La A dejó de traer hace 7 días. */
function mundo(o: { gastado?: number; moneda?: string; diario?: [number, number]; solo?: boolean } = {}) {
  const P: Record<string, { b: number; s: string }> = { "1": { b: o.diario?.[0] ?? 5000, s: "ACTIVE" }, "2": { b: o.diario?.[1] ?? 5000, s: "ACTIVE" } }; if (o.solo) delete P["2"];
  const w = { P, ahora: T0, escritos: [] as string[], maxTotal: 0, falla: (_: string, __: string) => "" as "" | "antes" | "despues", lento: 0, gastado: o.gastado ?? 500 };
  const total = () => Object.values(P).reduce((t, x) => t + (x.s === "ACTIVE" ? x.b : 0), 0); w.maxTotal = total();
  const hoy = () => new Date(w.ahora - 6 * HORA).toISOString().slice(0, 10);
  const cambia = async (id: string, que: string, f: () => void) => { if (w.lento) await new Promise((r) => setTimeout(r, w.lento)); const x = w.falla(id, que); if (x === "antes") throw new Error("se cayó la conexión"); w.escritos.push(id + ":" + que); f(); w.maxTotal = Math.max(w.maxTotal, total()); if (x === "despues") throw new Error("Meta no respondió a tiempo"); };
  const meta: Meta = {
    async leer() {
      if (w.lento) await new Promise((r) => setTimeout(r, w.lento)); const h = hoy(), ids = Object.keys(P), dia: any[] = [];
      for (const id of ids) for (let i = 21; i >= 1; i--) dia.push({ campaign_id: id, adset_id: id + "0", date_start: mas(h, -i), date_stop: mas(h, -i), spend: "50.00", impressions: "2000", inline_link_clicks: id === "1" && i <= 7 ? "12" : "40", actions: (id === "1" ? (i > 7 ? 2 : 0) : 2) ? [{ action_type: "lead", value: "2" }] : [] });
      return armar({ account_id: "99", currency: o.moneda ?? "GTQ", timezone_name: "America/Guatemala", account_status: 1, min_daily_budget: 800, spend_cap: "0" },
        ids.map((id) => ({ id, name: "Campaña " + id, effective_status: P[id].s, daily_budget: String(P[id].b), start_time: "2026-11-01T08:00:00-0600" })),
        ids.map((id) => ({ id: id + "0", campaign_id: id, name: "Conjunto", effective_status: P[id].s === "ACTIVE" ? "ACTIVE" : "CAMPAIGN_PAUSED", optimization_goal: "LEAD_GENERATION", learning_stage_info: { status: "SUCCESS" } })),
        ids.map((id) => ({ id: id + "00", adset_id: id + "0", name: id === "1" ? "Taller" : "Catas", effective_status: "ACTIVE", creative: { image_url: "https://img.example/" + id + ".jpg" } })),
        dia, ids.flatMap((id) => [7, 14, 30].map((d) => ({ campaign_id: id, date_start: mas(h, -d), date_stop: mas(h, -1), frequency: String(id === "1" ? 4.2 : 1.6) }))), [{ spend: String(w.gastado) }], w.ahora);
    },
    async presupuesto(id) { return { diario: P[id].b, activa: P[id].s === "ACTIVE" }; },
    poner: (id, d) => cambia(id, "pone", () => { P[id].b = d; }), pausar: (id) => cambia(id, "pausa", () => { P[id].s = "PAUSED"; }), encender: (id) => cambia(id, "enciende", () => { P[id].s = "ACTIVE"; }) };
  return Object.assign(w, { meta, total });
}
let nf = 0;
const ON = { on: true, tope: 3000, moneda: "GTQ" };
const va = (b: any, w: any, x: { piloto?: any; nivel?: Nivel; orden?: any; cfg?: any } = {}) => correr({ cid: CID, base: b, meta: w.meta, piloto: x.piloto === undefined ? ON : x.piloto, cfg: x.cfg ?? null, nivel: x.nivel ?? "auto", ahora: w.ahora, ficha: "f" + ++nf, orden: x.orden });
const avisos = (b: any) => b.D["pautaestado/" + CID].avisos;

test("lo que responde Meta se vuelve posts con imagen, resultados, frecuencia y gasto", async () => {
  const l = await mundo().meta.leer(), a = l.unidades.find((u) => u.id === "1")!;
  assert.equal(a.nombre, "Taller"); assert.equal(a.tipo, "lead"); assert.equal(a.diario, 5000); assert.equal(a.posts[0].img, "https://img.example/1.jpg"); assert.deepEqual(a.frec, { 7: 4.2, 14: 4.2, 30: 4.2 });
  assert.equal(l.gastadoMes, 50000); assert.equal(a.dias.length, 21); assert.equal(a.dias.reduce((t, d) => t + d.res, 0), 28); assert.equal(l.cuenta.hoy, "2026-12-14");
});

test("apagado: guarda lo que habría hecho, no escribe nada en Meta y no se lo enseña a la marca", async () => {
  for (const piloto of [null, { on: false, tope: 3000, moneda: "GTQ" }, { tope: 3000 }]) {
    const b = base(), w = mundo(), r: any = await va(b, w, { piloto, cfg: { cap: 3000 } });
    assert.equal(r.plan.tipo, "mover"); assert.deepEqual(w.escritos, []); assert.equal(avisos(b)[0].estado, "simulado"); assert.equal(b.log.length, 0);
    assert.ok(b.D[`clients/${CID}/docs/pautaposts`].posts.length === 2); assert.equal(b.D[`clients/${CID}/docs/pautamov`], undefined); assert.equal(b.D[`clients/${CID}/docs/pautaposts`].vivo, false);
    await assert.rejects(va(b, w, { piloto, orden: { que: "aprobar", id: avisos(b)[0].id, por: "lu" } }), /apagado/); assert.deepEqual(w.escritos, []);
  }
});

test("automático: baja una, sube la otra, el total no sube en ningún momento y queda escrito con antes y después", async () => {
  const b = base(), w = mundo(), antes = w.total(); await va(b, w);
  assert.deepEqual(w.escritos, ["1:pone", "2:pone"]); assert.equal(w.P["1"].b, 4000); assert.equal(w.P["2"].b, 6000); assert.equal(w.maxTotal, antes);
  const a = avisos(b)[0]; assert.equal(a.estado, "hecho"); assert.equal(a.monto, 10); assert.equal(a.moneda, "GTQ"); assert.deepEqual(a.ajustes.map((x: any) => [x.nombre, x.antes, x.despues]), [["Taller", 50, 40], ["Catas", 50, 60]]);
  assert.match(a.paso, /«Taller» ya no está generando leads/); assert.match(a.porque, /clic/); assert.match(a.hace, /^Pasó Q10 al día/); assert.deepEqual(a.ver.comparar, ["1", "2"]); assert.equal(a.deshacer, true); assert.equal(b.log.length, 1);
  // al día siguiente descansa: no la vuelve a mover
  w.ahora += 24 * HORA; await va(b, w); assert.equal(w.escritos.length, 2);
});

test("deshacer regresa los dos presupuestos, tampoco sube el total, y no lo vuelve a proponer esa semana", async () => {
  const b = base(), w = mundo(); await va(b, w); const id = avisos(b)[0].id; w.ahora += HORA;
  await va(b, w, { orden: { que: "deshacer", id, por: "lu" } }); assert.equal(w.P["1"].b, 5000); assert.equal(w.P["2"].b, 5000); assert.equal(w.maxTotal, 10000);
  assert.equal(avisos(b).find((x: any) => x.id === id).estado, "deshecho"); const n = w.escritos.length;
  for (let d = 0; d < 6; d++) { w.ahora += 24 * HORA; await va(b, w); } assert.equal(w.escritos.length, n);
  await assert.rejects(va(b, w, { orden: { que: "deshacer", id, por: "lu" } }), /ya no se puede/);
});

test("«espera mi sí»: no toca nada hasta que alguien aprueba, y aprobar dos veces no lo hace dos veces", async () => {
  const b = base(), w = mundo(); await va(b, w, { nivel: "aprobar" }); const id = avisos(b)[0].id; assert.equal(avisos(b)[0].estado, "espera"); assert.deepEqual(w.escritos, []);
  w.ahora += 48 * HORA; await va(b, w, { nivel: "aprobar" }); assert.deepEqual(w.escritos, []); // el tiempo solo no lo aprueba
  await va(b, w, { nivel: "aprobar", orden: { que: "aprobar", id, por: "lu" } }); assert.equal(w.escritos.length, 2); assert.equal(avisos(b).find((x: any) => x.id === id).por, "lu");
  await assert.rejects(va(b, w, { nivel: "aprobar", orden: { que: "aprobar", id, por: "lu" } }), /ya no está esperando/); assert.equal(w.escritos.length, 2);
});

test("«me avisas antes»: sale a las 24 horas; si alguien lo frena, no sale", async () => {
  const b = base(), w = mundo(); await va(b, w, { nivel: "avisar" }); assert.equal(avisos(b)[0].estado, "avisado"); assert.equal(avisos(b)[0].sale, T0 + 24 * HORA);
  w.ahora += 3 * HORA; await va(b, w, { nivel: "avisar" }); assert.deepEqual(w.escritos, []); w.ahora = T0 + 24 * HORA; await va(b, w, { nivel: "avisar" }); assert.equal(w.escritos.length, 2); assert.equal(avisos(b)[0].estado, "hecho");
  const c = base(), v = mundo(); await va(c, v, { nivel: "avisar" }); await va(c, v, { nivel: "avisar", orden: { que: "frenar", id: avisos(c)[0].id, por: "lu" } }); v.ahora += 24 * HORA; await va(c, v, { nivel: "avisar" }); assert.deepEqual(v.escritos, []); assert.equal(avisos(c).find((x: any) => x.nota?.includes("@lu")).estado, "frenado");
});

test("las dos generan: no se mueve nada; si una rinde el doble, solo se sugiere y espera un sí aunque esté en automático", async () => {
  const par = (caro: number) => { const w = mundo(), leer = w.meta.leer; w.meta.leer = async () => { const l = await leer(); for (const u of l.unidades) u.dias = u.dias.map((d, i) => ({ ...d, clics: 40, res: u.id === "2" ? 3 : caro ? (i % caro === 0 ? 1 : 0) : 3 })); return l; }; return w; };
  const b = base(), w = par(0), r: any = await va(b, w); assert.equal(r.plan.tipo, "nada"); assert.deepEqual(w.escritos, []); assert.equal(avisos(b).length, 0);
  for (const nivel of ["auto", "avisar", "aprobar"] as Nivel[]) { const c = base(), v = par(2); await va(c, v, { nivel }); const a = avisos(c)[0]; assert.equal(a.sugerencia, true); assert.equal(a.estado, "espera"); assert.equal(a.sale, null); v.ahora += 72 * HORA; await va(c, v, { nivel }); assert.deepEqual(v.escritos, [], nivel);
    await va(c, v, { nivel, orden: { que: "aprobar", id: a.id, por: "lu" } }); assert.equal(v.escritos.length, 2); assert.ok(v.maxTotal <= 10000); }
});

test("ninguna genera: propone parar las dos y preparar otra, y no enciende nada", async () => {
  const b = base(), w = mundo(), leer = w.meta.leer; w.meta.leer = async () => { const l = await leer(); l.unidades[1].dias = clon(l.unidades[0].dias); return l; };
  await va(b, w, { nivel: "aprobar" }); const a = avisos(b)[0]; assert.equal(a.tipo, "parar"); assert.match(a.paso, /^Ninguna está generando leads/); assert.equal(a.ajustes.length, 2); assert.equal(a.ver.comparar.length, 2); assert.deepEqual(w.escritos, []);
  await va(b, w, { nivel: "aprobar", orden: { que: "aprobar", id: a.id, por: "lu" } }); assert.deepEqual(w.escritos.sort(), ["1:pausa", "2:pausa"]); assert.match(avisos(b)[0].hace, /^Se pararon estas pautas/);
});

test("dos revisiones a la vez: solo una trabaja y el dinero se mueve una sola vez", async () => {
  const b = base(), w = mundo(); w.lento = 5; const rs: any[] = await Promise.all([va(b, w), va(b, w), va(b, w)]);
  assert.equal(rs.filter((r) => r.salto).length, 2); assert.deepEqual(w.escritos, ["1:pone", "2:pone"]); assert.equal(w.maxTotal, 10000); assert.equal(b.D["pautacandado/" + CID], undefined);
  // un candado viejo, de una revisión que se murió, no bloquea para siempre; uno reciente sí
  b.D["pautacandado/" + CID] = { ficha: "vieja", at: w.ahora - 16 * 60e3 }; assert.equal(((await va(b, w)) as any).salto, undefined);
  b.D["pautacandado/" + CID] = { ficha: "otra", at: w.ahora - 60e3 }; assert.ok(((await va(b, w)) as any).salto);
});

test("si Meta falla a medias, el total nunca sube", async () => {
  const casos: [string, "antes" | "despues", string, number, number][] = [
    ["1", "antes", "sin_cambio", 5000, 5000],   // no se pudo bajar: no se sube
    ["1", "despues", "hecho", 4000, 6000],      // sí bajó aunque la respuesta se perdió: se comprueba y sigue
    ["2", "antes", "sin_cambio", 5000, 5000],   // no se pudo subir: se regresa la primera
    ["2", "despues", "hecho", 4000, 6000]];
  for (const [id, cuando, estado, a, z] of casos) { const b = base(), w = mundo(); w.falla = (i, q) => i === id && q === "pone" ? cuando : ""; await va(b, w); assert.equal(avisos(b)[0].estado, estado, id + cuando); assert.equal(w.P["1"].b, a); assert.equal(w.P["2"].b, z); assert.ok(w.maxTotal <= 10000); }
  // no se pudo subir ni regresar: queda gastando menos y lo dice
  const b = base(), w = mundo(); let n = 0; w.falla = (i) => i === "2" || (i === "1" && n++ > 0) ? "antes" : ""; await va(b, w); assert.equal(avisos(b)[0].estado, "a_medias"); assert.equal(w.total(), 9000); assert.match(avisos(b)[0].nota, /se gasta menos/);
});

test("si alguien cambia el presupuesto en Meta mientras tanto, no se pisa", async () => {
  const b = base(), w = mundo(), leer = w.meta.leer; w.meta.leer = async () => { const l = await leer(); w.P["2"].b = 7000; return l; }; await va(b, w);
  assert.deepEqual(w.escritos, []); assert.equal(avisos(b)[0].estado, "sin_cambio"); assert.match(avisos(b)[0].nota, /Alguien cambió/);
});

test("si la revisión se corta a medio cambio, la siguiente mira cómo quedó antes de seguir", async () => {
  const b = base(), w = mundo(), put = b.put; let corta = false; const poner = w.meta.poner;
  w.meta.poner = async (id, d) => { await poner(id, d); if (id === "1") { corta = true; } if (corta) { b.put = async () => { throw new Error("se apagó"); }; w.meta.presupuesto = async () => { throw new Error("se apagó"); }; throw new Error("se apagó"); } };
  await va(b, w).catch(() => {}); assert.equal(w.P["1"].b, 4000); assert.equal(w.P["2"].b, 5000); assert.ok(b.D["pautaestado/" + CID].enCurso);
  b.put = put; delete b.D["pautacandado/" + CID]; const w2 = Object.assign(mundo(), {}); w2.P["1"].b = 4000; w2.ahora = T0 + HORA; await va(b, w2);
  const e = b.D["pautaestado/" + CID]; assert.equal(e.enCurso, null); assert.equal(e.avisos.find((x: any) => x.nota?.includes("se interrumpió")).estado, "a_medias"); assert.ok(w2.total() <= 10000);
});

test("al llegar al tope se pausa todo en cualquier nivel; con el tope en otra moneda o sin tope no se mueve nada", async () => {
  for (const nivel of ["auto", "avisar", "aprobar"] as Nivel[]) { const b = base(), w = mundo({ gastado: 2990 }); await va(b, w, { nivel }); assert.equal(w.total(), 0); assert.equal(avisos(b)[0].estado, "hecho"); }
  { const b = base(), w = mundo({ gastado: 3000 }); await va(b, w, { nivel: "aprobar" }); assert.equal(w.total(), 0); assert.equal(avisos(b)[0].tipo, "pausar_tope"); assert.equal(avisos(b)[0].urgente, true); }
  const b = base(), w = mundo({ moneda: "USD" }); const r: any = await va(b, w); assert.deepEqual(w.escritos, []); assert.match(r.errores.join(), /moneda/);
  assert.equal(topeDe(ON, { cap: 2500 }, "GTQ", 100).tope, 250000); // manda el más bajo
  assert.equal(topeDe(ON, { cap: 9000 }, "GTQ", 100).tope, 300000); assert.ok(topeDe({ on: true }, null, "GTQ", 100).error); assert.ok(topeDe(null, { cap: 500 }, "USD", 100).error);
});

test("un solo post que dejó de traer: propone pararlo y hacer otro; nunca enciende nada", async () => {
  const b = base(), w = mundo({ solo: true }); await va(b, w, { nivel: "aprobar" }); const a = avisos(b)[0]; assert.equal(a.tipo, "parar"); assert.equal(a.estado, "espera"); assert.match(a.hace, /hacer otra/); assert.deepEqual(a.ver.comparar, ["1"]);
  await va(b, w, { nivel: "aprobar", orden: { que: "aprobar", id: a.id, por: "lu" } }); assert.deepEqual(w.escritos, ["1:pausa"]);
});

test("la conexión real: apagada no escribe, no acepta otra cuenta y nunca deja ver el permiso", async () => {
  const pedidos: any[] = []; let on = false, resp: any = { success: true };
  const red: any = async (u: string, i: any) => { pedidos.push([i.method || "GET", u, String(i.body || "")]); return new Response(JSON.stringify(resp), { status: resp.error ? 400 : 200 }); };
  const m = metaReal("99", "SECRETO123", "v25.0", () => on, red);
  await assert.rejects(m.poner("1", 100), /apagado/); await assert.rejects(m.pausar("1"), /apagado/); assert.equal(pedidos.length, 0);
  on = true; await m.poner("1", 4000); assert.deepEqual(pedidos[0], ["POST", "https://graph.facebook.com/v25.0/1", "daily_budget=4000"]); await assert.rejects(m.poner("1", 40.5), /no válido/); await assert.rejects(m.pausar("1/../2"), /no válida/);
  resp = { account_id: "77", currency: "GTQ" }; await assert.rejects(m.leer(), /no es la de esta marca/); assert.ok(pedidos.every((p) => !p[1].includes("SECRETO123")));
  resp = { error: { message: "token SECRETO123 vencido", code: 190 } }; await assert.rejects(m.presupuesto("1"), (e: any) => !/SECRETO123/.test(e.message));
});
