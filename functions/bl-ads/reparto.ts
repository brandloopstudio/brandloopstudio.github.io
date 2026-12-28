// Brandloop · agente de pauta: las reglas del dinero, sin red ni base de datos (se prueban en pruebas/pauta.test.ts).
//
// Regla de Lu (27 dic 2026): «que mueva el dinero de lo que quede. Si hicimos 3,000, punto. Puede gastar menos, pero no más»
// y «todo tiene que tener una explicación».
//
//  - El tope del mes es un límite duro. Lo que queda = tope − gastado este mes en toda la cuenta.
//  - Lo comprometido es lo MÁXIMO que Meta podría gastar de aquí a fin de mes con los presupuestos puestos. Meta puede gastar
//    hasta 175 % del presupuesto diario en un día y hasta 7 veces el diario por semana (domingo a sábado); con presupuesto
//    compartido entre conjuntos, 210 % y 8.4 veces. (facebook.com/business/help/190490051321426)
//  - Mover es un traspaso: lo que se le quita a una campaña es lo que se le pone a otra. El total nunca sube.
//  - «Si ya no está trayendo leads y solo está generando gastos, se debe cambiar automáticamente» (Lu, 27 dic): la que dejó de
//    generar se PARA sola, y su dinero se le suma a la que sí genera, hasta 20 % más cada 3 días para que Meta no vuelva a
//    empezar el aprendizaje. Lo que todavía no se le puede sumar no se gasta («guardado»).
//  - Si las dos generan, nada cambia solo: que una cueste más es una sugerencia y espera un sí.
//  - Solo se comparan campañas que buscan lo mismo (leads con leads, mensajes con mensajes) y con datos suficientes.
//
// La comparación entre dos campañas vive en app/vistas/pauta-regla.js, la misma que usa la pantalla «Comparativa de pauta».
//
// Todo el dinero va en unidades mínimas de la moneda (centavos) y en enteros, para que las sumas sean exactas.

import { R, causa, comparar, cuanto, duda, entre, estadoDe, mas, nom, porAzar, solo, suma, uno } from "../../app/vistas/pauta-regla.js";
export { R, causa, comparar, entre, mas, nom, porAzar, solo, suma };

export type Dia = { f: string; gasto: number; imp: number; clics: number; res: number };
export type Tipo = "lead" | "mensaje" | "venta" | "visita" | "otro";
export type Unidad = {
  id: string; nivel: "campaña" | "conjunto"; nombre: string; camp: string; campId: string;
  activa: boolean; diario: number | null; total: number | null; restante: number | null;
  inicio: string | null; fin: string | null; // fechas AAAA-MM-DD en la zona de la cuenta
  tipo: Tipo; registro?: "meta" | "sitio"; // quién cuenta el resultado: Meta mismo o la página de la marca (píxel)
  compartido: boolean; calendario: boolean; aprendiendo: boolean;
  dias: Dia[]; frec7: number | null;
  desde: string | null;   // desde qué día tiene este mismo presupuesto (null = no se sabe)
  maxHoy: number | null;  // el presupuesto más alto que tuvo hoy
  movida: string | null;  // último día en que el agente le cambió el presupuesto
};
export type Entrada = { tope: number | null; gastado: number; hoy: string; minDiario: number; unidades: Unidad[]; dinero: (n: number) => string; guardado?: Record<string, { monto: number; de: string }>; quietas?: string[] }; // quietas: las que la gente volvió a encender o frenó hace poco
export type Ajuste = { id: string; nombre: string; camp: string; antes: number | null; despues: number | null; pausar?: boolean; encender?: boolean };
export type Plan = {
  tipo: "mover" | "bajar" | "pausar_tope" | "parar" | "revisar" | "nada";
  ajustes: Ajuste[]; monto: number; paso: string; porque: string; hace: string; motivo?: string;
  gastado: number; queda: number | null; comprometido: number; comprometidoDespues: number;
  de?: string; a?: string; res?: Tipo;
  hecho?: string;   // lo mismo que «hace», ya en pasado
  guarda?: number;  // de lo que se paró, lo que todavía no se le puede sumar a la otra y por eso no se gasta (al día)
  pideSi?: boolean; // las dos generan: es solo una sugerencia y siempre espera un sí, aunque el nivel sea automático
};

// La propuesta se escribe en infinitivo («Pasar…»); cuando ya se hizo, en pasado («Pasó…»).
export const enPasado = (s: string) => s.replace(/^Pasar\b/, "Se pasó").replace(/^Bajar\b/, "Se bajó").replace(/^Pausar\b/, "Se pausó").replace(/^Regresar\b/, "Se regresó");

/* ---------- fechas (texto AAAA-MM-DD, sin horas) ---------- */
const ms = (f: string) => Date.parse(f + "T00:00:00Z");
export const finDeMes = (f: string) => { const [y, m] = f.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const dow = (f: string) => new Date(ms(f)).getUTCDay(); // 0 = domingo

/* ---------- lo máximo que una campaña puede gastar de aquí a fin de mes ---------- */
// null = no se puede saber (entonces el agente no mueve nada)
export function peorCaso(u: Unidad, hoy: string): number | null {
  if (!u.activa) return 0;
  const fin = finDeMes(hoy);
  const ult = u.fin && u.fin < fin ? u.fin : fin, ini = u.inicio && u.inicio > hoy ? u.inicio : hoy;
  if (ult < ini) return 0;
  if (u.calendario) return null; // Meta tiene programado subir el presupuesto unos días: no hay techo seguro
  if (u.diario == null) return u.total != null && u.restante != null ? Math.max(0, u.restante) : null;
  const k = u.compartido ? R.compartido : 1, b = u.diario;
  let suma = 0, f = ini;
  while (f <= ult) {
    const sab = mas(f, 6 - dow(f)), hasta = sab < ult ? sab : ult, d = entre(f, hasta) + 1;
    if (f === hoy) {
      const g = (desde: string) => u.dias.reduce((t, x) => t + (x.f >= desde && x.f <= hoy ? x.gasto : 0), 0);
      // hoy manda el presupuesto más alto que haya tenido hoy; lo ya gastado hoy está contado en «gastado»
      const hoyMax = Math.max(b, u.maxHoy ?? b);
      let t = Math.max(0, R.picoDia * k * hoyMax - g(hoy)) + R.picoDia * k * b * (d - 1);
      const dom = mas(f, -dow(f));
      if (u.maxHoy == null || u.maxHoy <= b) {
        if (u.desde && u.desde <= dom) t = Math.min(t, Math.max(0, R.semana * k * b - g(dom)));
        else if (u.desde && u.desde < hoy) t = Math.min(t, Math.max(0, (entre(u.desde, sab) + 1 + R.margenCambio) * k * b - g(mas(u.desde, 1))));
        else t = Math.min(t, R.semana * k * b);
      }
      suma += t;
    } else suma += Math.min(R.picoDia * d, R.semana) * k * b;
    f = mas(hasta, 1);
  }
  return Math.ceil(suma - 1e-6);
}
export function comprometido(us: Unidad[], hoy: string): number | null {
  let t = 0; for (const u of us) { const p = peorCaso(u, hoy); if (p == null) return null; t += p; } return t;
}
const con = (u: Unidad, diario: number, hoy: string): Unidad => ({ ...u, diario, desde: diario === u.diario ? u.desde : hoy, maxHoy: Math.max(u.maxHoy ?? 0, u.diario ?? 0, diario) });
const poner = (us: Unidad[], cambios: Map<string, number>, hoy: string) => us.map((u) => cambios.has(u.id) ? (cambios.get(u.id)! < 0 ? { ...u, activa: false } : con(u, cambios.get(u.id)!, hoy)) : u);
// Meta no acepta bajar un presupuesto a menos de 110 % de lo que ya se gastó hoy
const piso = (u: Unidad, hoy: string, min: number) => Math.max(min, Math.ceil(1.1 * u.dias.reduce((t, x) => t + (x.f === hoy ? x.gasto : 0), 0)));

const dias = (n: number) => n === 1 ? "1 día" : n + " días";
const nombreDe = (u: Unidad) => u.nombre;

/* ---------- la decisión del día ---------- */
export function decidir(e: Entrada): Plan {
  const { tope, gastado, hoy, unidades: us, dinero: $ } = e, fin = finDeMes(hoy), quedan = entre(hoy, fin) + 1;
  const act = us.filter((u) => u.activa), queda = tope == null ? null : Math.max(0, tope - gastado), comp = comprometido(act, hoy);
  // colchón de 1 % por si Meta reporta tarde una parte de lo que ya gastó
  const limite = tope == null ? null : Math.max(0, queda! - Math.ceil(tope * R.colchon));
  const base = { gastado, queda, comprometido: comp ?? 0, comprometidoDespues: comp ?? 0, ajustes: [] as Ajuste[], monto: 0, paso: "", porque: "", hace: "" };
  const nada = (motivo: string): Plan => ({ ...base, tipo: "nada", motivo });
  if (![gastado, ...act.map((u) => u.diario ?? 0)].every(Number.isFinite)) return nada("Los números de Meta llegaron incompletos.");
  if (!act.length) return nada("No hay campañas activas.");

  // 1. El tope primero: si ya se llegó, todo se detiene.
  if (tope != null && gastado >= tope) return { ...base, tipo: "pausar_tope", comprometidoDespues: 0,
    ajustes: act.map((u) => ({ id: u.id, nombre: nombreDe(u), camp: u.campId, antes: u.diario, despues: null, pausar: true })),
    paso: `Se llegó al tope del mes: ${$(gastado)} de ${$(tope)}.`, porque: "El tope es lo que aprobaste y no se pasa.", hace: `Pausar ${act.length === 1 ? "la campaña activa" : `las ${act.length} campañas activas`} hasta el próximo mes.` };

  // 2. Si con los presupuestos puestos se podría pasar, se baja el ritmo hasta que ya no se pueda.
  if (tope != null && comp == null) {
    const x = act.find((u) => peorCaso(u, hoy) == null)!;
    return { ...base, tipo: "revisar", paso: `No se puede asegurar el tope de ${$(tope)}.`, porque: `«${nombreDe(x)}» ${x.calendario ? "tiene programado subir su presupuesto algunos días" : "no muestra cuánto presupuesto le queda"}.`, hace: "Hasta que se corrija en Meta, el agente no mueve dinero de esta cuenta." };
  }
  if (tope != null && comp! > limite!) {
    const fijas = act.filter((u) => u.diario == null), fijo = comprometido(fijas, hoy)!, movibles = act.filter((u) => u.diario != null);
    if (fijo > limite!) return { ...base, tipo: "revisar", paso: `Hay ${$(fijo)} en campañas con presupuesto total y solo quedan ${$(queda!)} del mes.`, porque: "Una campaña con presupuesto total puede gastarlo cualquier día, y eso podría pasar el tope.", hace: `Pasar ${fijas.length === 1 ? `«${nombreDe(fijas[0])}»` : "esas campañas"} a presupuesto diario, o bajarles el total.` };
    // Se busca el recorte más chico que ya no pueda pasarse. La que quedaría por debajo del mínimo se pausa.
    const prueba = (s: number) => { const m = new Map<string, number>(); for (const u of movibles) { const n = Math.floor(u.diario! * s / 1000); m.set(u.id, n < piso(u, hoy, e.minDiario) ? -1 : n); } return m; };
    let lo = 0, hi = 999, m = prueba(0);
    while (lo <= hi) { const mid = (lo + hi) >> 1, t = prueba(mid), c = comprometido(poner(act, t, hoy), hoy)!; if (c <= limite!) { m = t; lo = mid + 1; } else hi = mid - 1; }
    const ajustes = movibles.map((u) => { const n = m.get(u.id)!; return { id: u.id, nombre: nombreDe(u), camp: u.campId, antes: u.diario, despues: n < 0 ? null : n, ...(n < 0 ? { pausar: true } : {}) }; });
    const antes = movibles.reduce((t, u) => t + u.diario!, 0), desp = ajustes.reduce((t, a) => t + (a.despues ?? 0), 0), ps = ajustes.filter((a) => a.pausar).length;
    return { ...base, tipo: "bajar", ajustes, monto: antes - desp, comprometidoDespues: comprometido(poner(act, m, hoy), hoy)!,
      paso: `Al ritmo de hoy, la pauta podría llegar a ${$(gastado + comp!)} y el tope es ${$(tope)}.`,
      porque: `Quedan ${$(queda!)} para ${dias(quedan)}, y Meta puede gastar en un día hasta 75 % más del presupuesto diario.`,
      hace: `Bajar el presupuesto de ${$(antes)} a ${$(desp)} al día${ps ? ` (${ps === 1 ? "una campaña se pausa" : ps + " campañas se pausan"} porque quedaría debajo del mínimo de Meta)` : ""}.` };
  }

  const v0 = mas(hoy, -R.ventana), ayer = mas(hoy, -1), quietas = new Set(e.quietas || []);
  // Sin los números completos de ayer no se juzga a nadie: puede ser que Meta vaya atrasado y no que la pauta falle.
  if (!act.some((u) => u.dias.some((d) => d.f === ayer && d.gasto > 0)) && act.some((u) => suma(u, mas(hoy, -8), ayer).gasto > 0)) return nada("Meta todavía no entrega los números de ayer. No se cambia nada hasta tenerlos.");
  const libre = (u: Unidad) => u.diario != null && !u.calendario && u.tipo !== "otro" && (!u.movida || entre(u.movida, hoy) >= R.descansoDias) && (!u.fin || entre(hoy, u.fin) >= 2) && (!u.inicio || u.inicio <= hoy);
  const vs = (u: Unidad, v: Unidad, g: Unidad[]) => comparar(u, v, v0, ayer, $, g);
  const cabeCon = (m: Map<string, number>) => { const c = comprometido(poner(act, m, hoy), hoy); return tope == null || (c != null && c <= limite!); };
  // lo más que se le puede sumar hoy a una: 20 %, lo que haya para darle y lo que quepa en el tope
  const sube = (v: Unidad, hay: number, m: Map<string, number>) => {
    const ok = (n: number) => cabeCon(new Map([...m, [v.id, v.diario! + n]])); let hi = Math.min(Math.floor(v.diario! * R.subeMax), hay), lo = 0;
    if (hi > 0 && !ok(hi)) { while (lo < hi) { const k = (lo + hi + 1) >> 1; if (ok(k)) lo = k; else hi = k - 1; } hi = lo; }
    return hi < Math.max(1, Math.min(hay, Math.ceil(v.diario! * R.movMin))) ? 0 : hi;
  };
  const costo = (u: Unidad) => { const x = suma(u, v0, ayer); return x.res ? x.gasto / x.res : Infinity; }, trajo = (u: Unidad) => { const x = suma(u, v0, ayer); return `«${nombreDe(u)}» trajo ${x.res} ${nom(u.tipo, x.res)} a ${$(Math.round(costo(u)))} cada ${uno(u.tipo)}.`; };
  const lista = (us: Unidad[]) => us.map((u) => `«${nombreDe(u)}»`).join(us.length === 2 ? " y " : ", ");
  let revisar: Plan | null = null;

  // 3. La que dejó de generar y solo gasta se para, y su dinero pasa a la que sí genera. Esto se hace solo.
  for (const t of ["lead", "mensaje", "venta", "visita"] as Tipo[]) {
    const g = act.filter((u) => u.tipo === t), ref = Math.min(...g.filter((u) => suma(u, mas(hoy, -R.reciente), ayer).res > 0).map(costo)), guard = e.guardado?.[t]?.monto || 0;
    const secas = g.filter((u) => !quietas.has(u.id) && (estadoDe(u, ayer, isFinite(ref) ? ref : 0).k === "seco" || g.some((v) => v.id !== u.id && ["una", "duda"].includes(vs(u, v, g).estado) && ["seco", "duda"].includes(vs(u, v, g).ea.k)))).sort((x, y) => (y.diario ?? 0) - (x.diario ?? 0));
    const dudas = secas.filter((u) => duda(u, g, ayer)), firmes = secas.filter((u) => !dudas.includes(u));
    if (dudas.length && !revisar) revisar = { ...base, tipo: "revisar", res: t, de: dudas[0].id, a: dudas[1]?.id, paso: `Hay que revisar cómo se registran los ${nom(t, 2)}.`, porque: duda(dudas[0], g, ayer), hace: `No se tocó ${dudas.length === 1 ? "la pauta" : "ninguna pauta"}. Conviene probar el formulario o la página.` };
    const vivas = g.filter((v) => !secas.includes(v) && v.diario != null), reciben = vivas.filter((v) => { const x = suma(v, v0, ayer); return estadoDe(v, ayer).k === "genera" && !v.aprendiendo && x.res >= R.minResultados && x.dias >= R.minDias; }).sort((x, y) => costo(x) - costo(y)), hoyRecibe = reciben.filter(libre);
    if (firmes.length) {
      const libera = firmes.reduce((s, u) => s + (u.diario ?? 0), 0), fuera = new Map(firmes.map((u) => [u.id, -1])), hay = libera + guard;
      let v: Unidad | undefined, monto = 0; for (const x of hoyRecibe) { monto = sube(x, hay, fuera); if (monto) { v = x; break; } }
      const w = v || reciben[0], sola = !vivas.length, u0 = firmes[0], s0: any = solo(u0, ayer, $), c0: any = w ? vs(u0, w, g) : null, quien = firmes.length === 1 ? `«${nombreDe(u0)}»` : lista(firmes), n = firmes.length > 1 ? "n" : "", guarda = sola ? 0 : hay - monto;
      const cola = v ? (guarda > 0 ? ` Los otros ${$(guarda)} no se gastan: se le van sumando de a poco.` : "") : sola ? "" : ` Su${n ? "s" : ""} ${$(libera)} al día no se gastan hasta que ${lista(w ? [w] : vivas)} los pueda${!w && vivas.length > 1 ? "n" : ""} recibir.`;
      return { ...base, tipo: v ? "mover" : "parar", res: t, de: u0.id, a: v?.id ?? w?.id ?? firmes[1]?.id, monto: v ? monto : libera, guarda,
        comprometidoDespues: comprometido(poner(act, new Map([...fuera, ...(v ? [[v.id, v.diario! + monto] as [string, number]] : [])]), hoy), hoy) ?? 0,
        ajustes: [...firmes.map((u) => ({ id: u.id, nombre: nombreDe(u), camp: u.campId, antes: u.diario, despues: null, pausar: true })), ...(v ? [{ id: v.id, nombre: nombreDe(v), camp: v.campId, antes: v.diario, despues: v.diario! + monto }] : [])],
        paso: firmes.length > 1 ? `${sola ? `Ninguna está generando ${nom(t, 2)}: ` : ""}${lista(firmes)}${sola ? "." : ` ya no están generando ${nom(t, 2)}.`}` : c0?.paso && c0.seca ? c0.paso : s0.paso || `«${nombreDe(u0)}» ya no está generando ${nom(t, 2)}.`,
        porque: causa(u0, ayer) + (w ? " " + trajo(w) : sola && firmes.length === 1 ? " Era la única pauta que buscaba esto." : ""),
        hace: v ? `Parar ${quien} y pasarle ${$(monto)} al día a «${nombreDe(v)}».${cola}` : `Parar ${quien}.${cola}${sola ? " Lo que sigue es escoger otra; la nueva se enciende solo con tu sí." : ""}`,
        hecho: v ? `Se paró${n ? "n" : ""} ${quien} y «${nombreDe(v)}» recibió ${$(monto)} más al día.${cola}`.replace("Se parón", "Se pararon") : `Se paró${n ? "n" : ""} ${quien}.${cola}${sola ? " Lo que sigue es escoger otra; la nueva se enciende solo con tu sí." : ""}`.replace("Se parón", "Se pararon") };
    }
    if (guard > 0) for (const v of hoyRecibe) { // sigue pasando, de a poco, lo de la que se paró antes
      const monto = sube(v, guard, new Map()); if (!monto) continue; const resto = guard - monto, cola = resto > 0 ? ` Faltan ${$(resto)} por sumarle.` : " Con esto ya recibió todo.";
      return { ...base, tipo: "mover", res: t, a: v.id, monto, guarda: resto, comprometidoDespues: comprometido(poner(act, new Map([[v.id, v.diario! + monto]]), hoy), hoy) ?? 0,
        ajustes: [{ id: v.id, nombre: nombreDe(v), camp: v.campId, antes: v.diario, despues: v.diario! + monto }],
        paso: `«${nombreDe(v)}» sigue generando ${nom(t, 2)}.`, porque: `${trajo(v)} Este dinero es el que dejó de gastar «${e.guardado![t].de}».`,
        hace: `Pasarle ${$(monto)} más al día.${cola}`, hecho: `«${nombreDe(v)}» recibió ${$(monto)} más al día.${cola}` };
    }
  }
  if (revisar) return revisar;

  // 4. Las dos generan, pero en una cada resultado cuesta la mitad o menos: solo se sugiere.
  type Par = { D: Unidad; B: Unidad; c: any; sobra: number; costo: number };
  const pares: Par[] = [];
  for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {
    if (!libre(act[i]) || !libre(act[j]) || act[i].tipo !== act[j].tipo) continue;
    if (quietas.has(act[i].id) || quietas.has(act[j].id)) continue;
    const c: any = vs(act[i], act[j], act.filter((x) => x.tipo === act[i].tipo)), cual = c.mejor; if (!cual) continue;
    const [B, D, b, d] = cual === "a" ? [act[i], act[j], c.a, c.b] : [act[j], act[i], c.b, c.a];
    pares.push({ D, B, c, costo: b.gasto / b.res, sobra: d.gasto - d.res * b.gasto / b.res });
  }
  pares.sort((x, y) => y.sobra - x.sobra || x.costo - y.costo);
  let corto = false;
  for (const { D, B, c: cmp } of pares) {
    const t = D.tipo;
    let monto = cuanto(D.diario!, B.diario!, piso(D, hoy, e.minDiario));
    const cabe = (n: number) => { const c = comprometido(poner(act, new Map([[D.id, D.diario! - n], [B.id, B.diario! + n]]), hoy), hoy); return tope == null || (c != null && c <= limite!); };
    // hoy mismo las dos podrían gastar con su presupuesto más alto: si no cabe, se mueve menos
    if (monto > 0 && !cabe(monto)) { let lo = 0, hi = monto; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cabe(m)) lo = m; else hi = m - 1; } monto = lo; }
    if (monto < Math.max(1, Math.ceil(B.diario! * R.movMin))) { corto = true; continue; }
    const da = D.diario! - monto, ba = B.diario! + monto;
    return { ...base, tipo: "mover", monto, res: t, pideSi: true, de: D.id, a: B.id,
      comprometidoDespues: comprometido(poner(act, new Map([[D.id, da], [B.id, ba]]), hoy), hoy) ?? 0,
      ajustes: [{ id: D.id, nombre: nombreDe(D), camp: D.campId, antes: D.diario, despues: da }, { id: B.id, nombre: nombreDe(B), camp: B.campId, antes: B.diario, despues: ba }],
      paso: cmp.paso, porque: cmp.prueba,
      hace: `Pasar ${$(monto)} al día de una a la otra. Son hasta ${$(monto * quedan)} de aquí a fin de mes, y el total no sube.` };
  }
  if (corto) return nada("Las dos generan. En una cuesta más, pero hoy no cabe un cambio que valga la pena dentro de los límites.");
  if (act.filter((u) => u.diario != null && u.tipo !== "otro").length < 2) return nada("Se necesitan al menos dos campañas que busquen lo mismo para comparar.");
  if (!act.some((u) => { const x = suma(u, v0, ayer); return x.res >= R.minResultados && x.dias >= R.minDias; })) return nada(`Todavía es pronto: se necesitan ${R.minDias} días con gasto y al menos ${R.minResultados} resultados.`);
  return nada("Las campañas están generando. No hace falta mover nada.");
}
