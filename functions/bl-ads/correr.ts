// Brandloop · agente de pauta: una revisión completa de UNA marca. Todo lo de afuera (base de datos, Meta, reloj) entra por
// parámetros para probarlo con dobles. La regla de seguridad: si el interruptor de la marca está apagado, solo se simula.
import { ejecutar, alReves } from "./ejecutar.ts";
import type { Lectura, Meta } from "./meta.ts";
import { comprometido, decidir, enPasado, finDeMes, mas, R, type Ajuste, type Plan, type Unidad } from "./reparto.ts";

export interface Base { get(p: string): Promise<any>; put(p: string, d: any): Promise<void>; tomar(p: string, d: any, viejoMs: number): Promise<boolean>; soltar(p: string, ficha: string): Promise<void>; secreto(cid: string, doc: string, d: any): Promise<void>; bitacora(cid: string, texto: string, extra?: any): Promise<void> }
export type Nivel = "auto" | "avisar" | "aprobar";
export const HORA = 3600e3;
const SIM = { USD: "US$\u00a0", GTQ: "Q\u00a0" } as Record<string, string>;
export const dineroDe = (moneda: string, factor: number) => (n: number) => (SIM[moneda] ?? moneda + " ") + (n / factor).toLocaleString("en-US", { minimumFractionDigits: n % factor && Math.abs(n) < 1000 * factor ? 2 : 0, maximumFractionDigits: Math.abs(n) < 1000 * factor && n % factor ? 2 : 0 });

/* El tope que manda: el que aprobó la directora al encender, o el de la marca si es más bajo. Nunca se convierten monedas. */
export function topeDe(piloto: any, cfg: any, moneda: string, factor: number): { tope: number | null; error?: string } {
  const marca = Number(cfg?.cap) > 0 ? Number(cfg.cap) : null, cur = cfg?.cur || (moneda === "GTQ" ? "GTQ" : null);
  if (marca && cur !== moneda) return { tope: null, error: `El tope de la marca no dice que esté en ${moneda}, la moneda de su cuenta de Meta. Hay que volver a guardarlo.` };
  if (piloto?.on) {
    if (piloto.moneda !== moneda || !(Number(piloto.tope) > 0)) return { tope: null, error: "El tope aprobado no coincide con la moneda de la cuenta de Meta." };
    return { tope: Math.floor(Math.min(Number(piloto.tope), marca ?? Infinity) * factor) };
  }
  return { tope: marca ? Math.floor(marca * factor) : null };
}

/* Lo que se recuerda de una revisión a otra: desde cuándo tiene cada una su presupuesto y cuándo la movió el agente. */
export function recordar(est: any, l: Lectura) {
  const hoy = l.cuenta.hoy, dom = mas(hoy, -new Date(hoy + "T00:00:00Z").getUTCDay()), visto = { ...(est.visto || {}) };
  for (const u of l.unidades) {
    const p = visto[u.id], igual = p && p.b === u.diario;
    const v = igual ? { ...p, f: hoy } : { b: u.diario, f: hoy, primera: hoy, desde: null, mov: p?.mov || null, max: p && p.b != null ? { f: hoy, b: Math.max(p.b, u.diario ?? 0) } : null };
    if (!v.desde && v.primera && v.primera <= dom) v.desde = dom; // ya lleva al menos desde el domingo con el mismo
    visto[u.id] = v; u.desde = v.desde; u.maxHoy = v.max?.f === hoy ? v.max.b : null; u.movida = v.mov || null;
  }
  est.visto = visto;
}
function anotar(est: any, as: Ajuste[], ids: string[], hoy: string, mov: boolean) {
  for (const a of as) if (ids.includes(a.id) && !a.pausar) { const p = est.visto?.[a.id] || {}; est.visto[a.id] = { ...p, b: a.despues, f: hoy, primera: hoy, desde: hoy, mov: mov ? hoy : p.mov || null, max: { f: hoy, b: Math.max(a.antes ?? 0, a.despues ?? 0, p.max?.f === hoy ? p.max.b : 0) } }; }
}

const dicho = (p: Plan) => p.hecho || enPasado(p.hace), sePuede = (p: Plan) => p.tipo === "mover" || p.tipo === "parar";
/* La que se paró se recuerda, y el dinero que dejó de gastar y todavía no recibe nadie queda apartado. */
function apartar(est: any, p: { ajustes: Ajuste[]; res?: string }, ids: string[], hoy: string) {
  const si = p.ajustes.filter((a) => ids.includes(a.id)), par = si.filter((a) => a.pausar); est.paradas = est.paradas || {}; est.guardado = est.guardado || {};
  for (const a of par) est.paradas[a.id] = { dia: hoy, diario: a.antes || 0, res: p.res };
  const t = p.res!, g = est.guardado[t] || { monto: 0, de: "" }, monto = g.monto + par.reduce((s, a) => s + (a.antes || 0), 0) - si.filter((a) => !a.pausar && a.despues! > (a.antes ?? Infinity)).reduce((s, a) => s + a.despues! - a.antes!, 0);
  if (par.length || g.monto) est.guardado[t] = { monto: Math.max(0, monto), de: par.length ? par.map((a) => a.nombre).join("» y «") : g.de };
}
/* Lo que ve la gente y lo que lee la oficina. Un aviso siempre trae qué pasó, por qué y qué se hizo o se propone. */
export function aviso(id: string, p: Plan, estado: string, ctx: { moneda: string; factor: number; ahora: number; hoy: string }, extra: any = {}) {
  return { id, at: ctx.ahora, dia: ctx.hoy, tipo: p.tipo, sugerencia: !!p.pideSi, estado, paso: p.paso, porque: p.porque, hace: estado === "hecho" ? dicho(p) : p.hace, monto: p.monto / ctx.factor, guarda: (p.guarda || 0) / ctx.factor, moneda: ctx.moneda, cada: "día",
    ajustes: p.ajustes.map((a) => ({ id: a.id, nombre: a.nombre, antes: a.antes == null ? null : a.antes / ctx.factor, despues: a.despues == null ? null : a.despues / ctx.factor, pausar: !!a.pausar, ...(a.encender ? { encender: true } : {}) })),
    de: p.de || null, a: p.a || null, resultado: p.res || null, ver: { vista: "comparativa", comparar: [p.de, p.a].filter(Boolean) }, deshacer: estado === "hecho" && sePuede(p), sale: null, nota: "", ...extra };
}

/* Lo que ve la pantalla de cada pauta. */
export const postsDe = (l: Lectura, paradas: any = {}) => { const d = (n: number | null) => n == null ? null : n / l.cuenta.factor; return l.unidades.map((u) => ({ id: u.id, nombre: u.nombre, camp: u.camp, tipo: u.tipo, activa: u.activa, parada: paradas?.[u.id]?.dia || null, registro: u.registro || "meta", aprendiendo: u.aprendiendo, diario: d(u.diario), total: d(u.total), dias: u.dias, frec: u.frec, frec7: u.frec7, posts: u.posts, enlace: u.enlace })); };

export async function correr(o: { cid: string; base: Base; meta: Meta; piloto: any; cfg: any; nivel: Nivel; ahora: number; ficha: string; orden?: { que: "aprobar" | "frenar" | "deshacer"; id: string; por: string } }) {
  const { cid, base, meta, piloto, nivel, ahora, ficha } = o, E = `pautaestado/${cid}`, L = `pautacandado/${cid}`;
  if (!await base.tomar(L, { ficha, at: ahora }, 15 * 60e3)) return { cid, salto: "ya hay otra revisión corriendo" };
  try {
    const est = (await base.get(E)) || {}, vivo = piloto?.on === true; est.avisos = est.avisos || [];
    const l = await meta.leer(), { moneda, factor, hoy } = l.cuenta, $ = dineroDe(moneda, factor), mes = hoy.slice(0, 7), ctx = { moneda, factor, ahora, hoy };
    const t = topeDe(piloto, o.cfg, moneda, factor), nuevoId = () => `${hoy}-${(est.n = (est.n || 0) + 1)}`;
    const pon = (a: any) => { est.avisos = [a, ...est.avisos.filter((x: any) => x.id !== a.id)].slice(0, 60); return a; };
    const busca = (id: string) => est.avisos.find((x: any) => x.id === id);

    // si la vez pasada se cortó a medio cambio, primero se mira cómo quedó
    if (est.enCurso) {
      const c = est.enCurso, v = await Promise.all(c.ajustes.map(async (a: Ajuste) => { const x = await meta.presupuesto(a.id); return a.pausar ? !x.activa : a.encender ? x.activa : x.diario === a.despues; }));
      const ids = c.ajustes.filter((_: any, i: number) => v[i]).map((a: Ajuste) => a.id); anotar(est, c.ajustes, ids, hoy, true); if (c.res) apartar(est, c, ids, hoy);
      const a = busca(c.id); if (a) Object.assign(a, { estado: v.every(Boolean) ? "hecho" : v.some(Boolean) ? "a_medias" : "sin_cambio", nota: v.every(Boolean) ? "" : "El cambio se interrumpió. Se revisó cómo quedó en Meta." });
      est.enCurso = null; await base.put(E, est);
    }
    recordar(est, l);
    // si alguien volvió a encender una que se había parado, su dinero ya no está apartado y se le dan 7 días antes de juzgarla otra vez
    for (const u of l.unidades) { const p = est.paradas?.[u.id]; if (p && u.activa) { delete est.paradas[u.id]; if (est.guardado?.[p.res]) est.guardado[p.res].monto = 0; est.quietas = { ...(est.quietas || {}), [u.id]: mas(hoy, 7) }; } else if (p) (u as any).parada = p.dia; }
    if (est.mes !== mes) { est.mes = mes; est.aviso80 = false; }
    const us = l.unidades as Unidad[];
    const colchon = t.tope == null ? 0 : Math.ceil(t.tope * R.colchon);

    const aplica = async (a: any, p: Plan, mov = true, regreso = false) => {
      est.enCurso = { id: a.id, ajustes: p.ajustes, ...(sePuede(p) && !p.pideSi && !regreso ? { res: p.res } : {}) }; await base.put(E, est);
      const r = await ejecutar(meta, p.ajustes); anotar(est, p.ajustes, r.aplicados, hoy, mov); if (est.enCurso.res) apartar(est, p, r.aplicados, hoy); est.enCurso = null;
      for (const x of p.ajustes) if (r.aplicados.includes(x.id)) { const u = us.find((y) => y.id === x.id); if (u) { if (x.pausar) { u.activa = false; if (est.paradas?.[x.id]) (u as any).parada = hoy; } else { if (x.encender) u.activa = true; u.maxHoy = est.visto[u.id].max.b; u.diario = x.despues; u.desde = hoy; } } }
      if (p.tipo === "pausar_tope" || p.tipo === "bajar") est.porTope = [...new Set([...(est.porTope || []), ...p.ajustes.filter((x) => x.pausar && r.aplicados.includes(x.id)).map((x) => x.id)])];
      Object.assign(a, { estado: r.estado, nota: r.nota, sale: null, hace: r.estado === "hecho" ? dicho(p) : p.hace, deshacer: r.estado === "hecho" && sePuede(p), hecho: ahora }); await base.put(E, est);
      if (r.estado !== "sin_cambio") await base.bitacora(cid, `${p.paso} ${r.estado === "hecho" ? dicho(p) : r.nota}`, { aviso: a.id });
      return a;
    };

    let motivo = "", plan: Plan | null = null; const errores: string[] = [];
    if (t.error) errores.push(t.error);
    const ent = { tope: t.tope, gastado: l.gastadoMes, hoy, minDiario: l.cuenta.minDiario, unidades: us, dinero: $, guardado: est.guardado || {}, quietas: Object.keys(est.quietas || {}).filter((k) => est.quietas[k] > hoy) };

    if (o.orden) { // alguien tocó un botón
      const a = busca(o.orden.id), pend = est.pend?.id === o.orden.id ? est.pend : null; if (!a) throw new Error("Ese cambio ya no está.");
      if (o.orden.que === "frenar") { if (!pend) throw new Error("Ese cambio ya no está esperando."); est.pend = null; Object.assign(a, { estado: "frenado", nota: `Lo frenó @${o.orden.por}.`, sale: null }); est.frenados = { ...(est.frenados || {}), [`${a.de}>${a.a}`]: mas(hoy, 7) }; await base.bitacora(cid, `Decidió no mover: ${a.paso}`, { aviso: a.id }); }
      else {
        if (!vivo) throw new Error("El agente está apagado en esta marca.");
        if (t.tope == null) throw new Error(t.error || "Falta el tope del mes.");
        if (o.orden.que === "aprobar") {
          if (!pend) throw new Error("Ese cambio ya no está esperando.");
          const p = decidir(ent); if (p.tipo !== pend.tipo || p.de !== pend.de || p.a !== pend.a || p.monto > pend.monto) { est.pend = null; Object.assign(a, { estado: "retirado", nota: "Los números cambiaron desde que se propuso. Se vuelve a revisar.", sale: null }); }
          else { est.pend = null; a.por = o.orden.por; await aplica(a, p); }
        } else {
          if (!a.deshacer) throw new Error("Este cambio ya no se puede deshacer.");
          const cts = (n: any) => n == null ? null : Math.round(n * factor), as = alReves(a.ajustes.map((x: any) => ({ ...x, camp: "", antes: cts(x.antes), despues: cts(x.despues) })), (id) => us.find((u) => u.id === id)?.diario ?? null);
          if (!as.length) throw new Error("Este cambio ya no se puede deshacer.");
          const m = new Map(as.map((x) => [x.id, x.despues!])), c = comprometido(us.map((u) => m.has(u.id) ? { ...u, activa: true, diario: m.get(u.id)!, desde: hoy, maxHoy: Math.max(u.maxHoy ?? 0, u.diario ?? 0, m.get(u.id)!) } : u), hoy);
          if (c == null || c > t.tope - l.gastadoMes - colchon) throw new Error("Deshacerlo hoy podría pasar el tope. Mañana se puede intentar otra vez.");
          const b = pon({ ...aviso(nuevoId(), { ...decidir({ ...ent, unidades: [] }), tipo: "mover", ajustes: as, monto: Math.round(a.monto * factor), paso: "Todo volvió a como estaba.", porque: `Lo pidió @${o.orden.por}.`, hace: "Regresar los presupuestos de antes." }, "espera", ctx), regreso: a.id });
          await aplica(b, { tipo: "mover", ajustes: as, monto: Math.round(a.monto * factor), paso: b.paso, porque: b.porque, hace: b.hace } as Plan, true, true); b.deshacer = false;
          if (b.estado === "hecho") { a.deshacer = false; a.estado = "deshecho"; const v = as.filter((x) => x.encender).map((x) => x.id); for (const id of v) { delete est.paradas?.[id]; est.quietas = { ...(est.quietas || {}), [id]: mas(hoy, 7) }; const u: any = us.find((y) => y.id === id); if (u) delete u.parada; } if (est.guardado?.[a.resultado]) est.guardado[a.resultado].monto = 0; est.frenados = { ...(est.frenados || {}), [`${a.de}>${a.a}`]: mas(hoy, 7) }; }
        }
      }
    } else if (l.cuenta.estado !== 1) { errores.push("Meta tiene esta cuenta publicitaria deshabilitada o con un pago pendiente."); }
    else if (!errores.length) {
      plan = decidir(ent);
      // lo que la gente frenó o deshizo no se vuelve a proponer en 7 días
      if (plan.pideSi && (est.frenados?.[`${plan.de}>${plan.a || null}`] || "") > hoy) { motivo = "Ese cambio lo frenaron hace poco. Se vuelve a revisar en unos días."; plan = null; }
      const p = plan;
      if (est.pend && !(p && p.tipo === est.pend.tipo && p.de === est.pend.de && p.a === est.pend.a) && vivo) { const a = busca(est.pend.id); if (a) Object.assign(a, { estado: "retirado", nota: "Ya no hizo falta: los números cambiaron.", sale: null }); est.pend = null; }
      if (!p) { /* nada */ }
      else if (p.tipo === "nada") motivo = p.motivo || "";
      else if (!vivo) { // apagado: se guarda lo que habría hecho, solo para la directora
        const ya = est.avisos[0]; pon({ ...aviso(ya && ya.dia === hoy && ya.estado === "simulado" ? ya.id : nuevoId(), p, "simulado", ctx), sinTope: t.tope == null });
      } else if (p.tipo === "pausar_tope" || p.tipo === "bajar") await aplica(pon(aviso(nuevoId(), p, "espera", ctx, { urgente: p.tipo === "pausar_tope" })), p, false); // el tope se cuida en cualquier nivel
      else if (p.tipo === "revisar") { const ya = est.avisos.find((x: any) => x.tipo === "revisar" && x.paso.slice(0, 20) === p.paso.slice(0, 20) && x.dia > mas(hoy, -7)); if (!ya) pon(aviso(nuevoId(), p, "aviso", ctx)); motivo = p.paso; }
      else if (!p.pideSi) await aplica(pon(aviso(nuevoId(), p, "espera", ctx)), p); // solo gasta y no trae: se cambia solo, en cualquier nivel (regla de Lu, 27 dic)
      else if (!est.pend) { const a = pon(aviso(nuevoId(), p, "espera", ctx)); est.pend = { id: a.id, tipo: p.tipo, de: p.de, a: p.a, monto: p.monto }; await base.bitacora(cid, `${p.paso} Sugiere: ${p.hace}`, { aviso: a.id }); } // las dos generan: espera un sí
      // aviso de 80 %: una sola vez por mes
      if (vivo && t.tope && l.gastadoMes >= t.tope * R.avisoTope && l.gastadoMes < t.tope && !est.aviso80) { est.aviso80 = true; await base.bitacora(cid, `Van ${$(l.gastadoMes)} de ${$(t.tope)} de pauta este mes.`); }
      // mes nuevo: lo que se pausó por el tope no se enciende solo; se propone
      if (vivo && est.porTope?.length && t.tope && l.gastadoMes < t.tope / 2 && !est.avisos.some((x: any) => x.tipo === "reanudar" && x.dia.slice(0, 7) === mes) && hoy.slice(0, 7) !== est.mesTope) {
        const ap = us.filter((u) => est.porTope.includes(u.id) && !u.activa); est.porTope = []; if (ap.length) pon({ ...aviso(nuevoId(), { ...decidir({ ...ent, unidades: [] }), tipo: "nada", paso: "Empezó un mes nuevo.", porque: `${ap.length === 1 ? `«${ap[0].nombre}» se pausó` : ap.length + " anuncios se pausaron"} para cuidar el tope del mes pasado.`, hace: "Encenderlos de nuevo desde Pauta, si todavía sirven." }, "aviso", ctx), tipo: "reanudar" });
      }
      if (est.porTope?.length && l.gastadoMes >= (t.tope || Infinity) * R.avisoTope) est.mesTope = mes;
    }

    const c = comprometido(us, hoy), d = (n: number | null) => n == null ? null : n / factor;
    const resumen = { at: ahora, hoy, fin: finDeMes(hoy), moneda, tope: d(t.tope), gastado: d(l.gastadoMes), queda: t.tope == null ? null : d(Math.max(0, t.tope - l.gastadoMes)), comprometido: d(c), motivo };
    Object.assign(est, { at: ahora, resumen, permisos: l.permisos || null, errores, nivel, vivo, topeMeta: d(l.cuenta.topeMeta) }); await base.put(E, est);
    // los números de sus propios anuncios los ve la marca; lo que «habría hecho» apagado, no
    await base.secreto(cid, "pautaposts", { ...resumen, vivo, nivel, factor, minDiario: d(l.cuenta.minDiario), motivo: "", posts: postsDe(l, est.paradas) });
    if (vivo) await base.secreto(cid, "pautamov", { ...resumen, nivel, avisos: est.avisos.filter((x: any) => x.estado !== "simulado").slice(0, 30) });
    return { cid, vivo, resumen, errores, plan: plan ? { tipo: plan.tipo, motivo: plan.motivo } : null, aviso: est.avisos[0]?.at === ahora ? est.avisos[0] : null };
  } finally { await base.soltar(L, ficha).catch(() => {}); }
}
