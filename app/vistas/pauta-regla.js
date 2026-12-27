/* La regla con la que se comparan dos posts de pauta. Es UNA sola, y la usan los dos:
   la pantalla «Comparar posts» (app/vistas/pauta-comparar.js) y el agente que mueve el dinero (functions/bl-ads/reparto.ts).
   Así la pantalla y Bruno nunca dicen cosas distintas. Sin red, sin pantalla y sin datos guardados: solo cuentas.

   ¿Cuándo es muy pronto para decidir? Mientras falte cualquiera de estas:
   1. 7 días con gasto en los dos. Meta: «las pruebas de menos de 7 días pueden no ser concluyentes»
      (facebook.com/business/help/290009911394576).
   2. 5 resultados en el que va ganando, y al menos uno en la última semana.
   3. Que el que va perdiendo ya haya gastado lo que al otro le cuestan 3 resultados. Si rindiera igual, la probabilidad de no
      traer ninguno habiendo gastado eso es de 5 % (e^-3), la «regla del tres» (Hanley y Lippman-Hand, JAMA, 1983).
   4. Que Meta ya no esté en fase de aprendizaje con el que va ganando (facebook.com/business/help/112167992830700).
   Y para que haya ganador: que cueste 1.5 veces menos y que la diferencia no pueda ser suerte (menos de 5 %).
   Meta pide unos 50 resultados por semana para salir del aprendizaje. Con presupuestos de Guatemala casi nadie llega, por eso
   la regla se apoya en el gasto y en la suerte, no en 50 resultados.

   El dinero va en centavos enteros. Un «post» aquí es lo que tiene presupuesto propio en Meta (campaña o conjunto).
   Cada día: {f:"AAAA-MM-DD", gasto, imp, clics, res}. */
export const R = {
  ventana: 14, reciente: 7, minDias: 7, minResultados: 5, minCostos: 3, vecesPeor: 1.5, azar: 0.05,
  subeMax: 0.20, bajaMax: 0.50, movMin: 0.05, descansoDias: 3, picoDia: 1.75, semana: 7, compartido: 1.2, margenCambio: 0.25, avisoTope: 0.8, colchon: 0.01,
};
const NOM = { lead: ["lead", "leads"], mensaje: ["mensaje", "mensajes"], venta: ["venta", "ventas"], visita: ["visita", "visitas"], otro: ["resultado", "resultados"] };
export const nom = (t, n) => (NOM[t] || NOM.otro)[n === 1 ? 0 : 1];
const busca = t => t === "otro" ? "que más gente vea la marca" : nom(t, 2);
export const fem = t => t === "venta" || t === "visita";
export const uno = t => fem(t) ? "una" : "uno";
const ninguno = t => fem(t) ? "ninguna" : "ninguno";

const ms = f => Date.parse(f + "T00:00:00Z");
export const mas = (f, n) => new Date(ms(f) + n * 864e5).toISOString().slice(0, 10);
export const entre = (a, b) => Math.round((ms(b) - ms(a)) / 864e5);

export function suma(u, desde, hasta) {
  const s = { gasto: 0, res: 0, imp: 0, clics: 0, dias: 0 };
  for (const x of u.dias) if (x.f >= desde && x.f <= hasta) { s.gasto += x.gasto; s.res += x.res; s.imp += x.imp; s.clics += x.clics; if (x.gasto > 0) s.dias++; }
  return s;
}
/* ¿Qué tan probable es que el que rinde peor haya traído tan poco solo por suerte? (binomial de una cola) */
export function porAzar(resMala, gastoMala, resBuena, gastoBuena) {
  const n = resMala + resBuena, p = gastoMala / (gastoMala + gastoBuena); if (!n || !(p > 0) || p >= 1) return 1;
  let lg = 0, t = 0;
  for (let k = 0; k <= resMala; k++) { if (k > 0) lg += Math.log(n - k + 1) - Math.log(k); t += Math.exp(lg + k * Math.log(p) + (n - k) * Math.log(1 - p)); }
  return Math.min(1, t);
}

const pc = x => (x * 100).toFixed(x < 0.1 ? 1 : 0).replace(/\.0$/, "") + "\u00a0%";
/* Por qué dejó de traer: solo lo que dicen los números. Si no se sabe, se dice. */
export function causa(u, hasta) {
  const a = suma(u, mas(hasta, 1 - R.reciente), hasta), b = suma(u, mas(hasta, 1 - R.reciente - R.ventana), mas(hasta, -R.reciente));
  if (b.imp < 500 || a.imp < 500 || !b.res) return "Todavía no sabemos la causa: no hay suficiente historia para compararlo.";
  const ctrA = a.clics / a.imp, ctrB = b.clics / b.imp, cvA = a.clics ? a.res / a.clics : 0, cvB = b.clics ? b.res / b.clics : 0, cpmA = a.gasto / a.imp, cpmB = b.gasto / b.imp;
  const cansa = u.frec7 && u.frec7 >= 3 ? ` Cada persona lo vio ${u.frec7.toFixed(1)} veces esta semana: puede que ya se haya cansado.` : "";
  if (b.clics >= 30 && ctrA < ctrB * 0.7) return `Menos gente le da clic: de ${pc(ctrB)} bajó a ${pc(ctrA)}.${cansa}`;
  if (a.clics >= 30 && b.clics >= 30 && cvA < cvB * 0.7) return u.tipo === "lead" ? "La gente le sigue dando clic igual, pero ya no deja sus datos. Conviene revisar el formulario o la página." : u.tipo === "mensaje" ? "La gente le sigue dando clic igual, pero ya no escribe. Conviene revisar el mensaje de bienvenida." : "La gente le sigue dando clic igual, pero después ya no avanza. Conviene revisar la página a la que llega.";
  if (cpmA > cpmB * 1.4) return `A Meta le cuesta más mostrarlo: cada mil vistas subió ${Math.round((cpmA / cpmB - 1) * 100)} %.${cansa}`;
  return "No sabemos la causa: los clics y el costo de mostrarlo siguen parecidos." + cansa;
}

/* ¿B le gana a A? Devuelve null, «seco» (A dejó de traer) o «caro» (A trae, pero mucho más caro). */
function leGana(B, A, desde, hasta) {
  if (B.aprendiendo) return null;
  const r0 = mas(hasta, 1 - R.reciente), ini = r0 > desde ? r0 : desde;
  const b = suma(B, desde, hasta), a = suma(A, desde, hasta), br = suma(B, ini, hasta), ar = suma(A, ini, hasta);
  if (b.res < R.minResultados || br.res < 1 || b.dias < R.minDias || a.dias < R.minDias) return null;
  const cb = b.gasto / b.res, cb7 = br.gasto / br.res;
  if (ar.res === 0 && ar.gasto >= R.minCostos * Math.max(cb, cb7) && porAzar(0, ar.gasto, br.res, br.gasto) < R.azar) return "seco";
  if (a.gasto >= R.minCostos * cb && a.gasto > R.vecesPeor * cb * a.res && porAzar(a.res, a.gasto, b.res, b.gasto) < R.azar) return "caro";
  return null;
}

/* La comparación completa, en palabras. $ convierte centavos en texto («Q25»).
   estado: gana · parejo · pronto · distinto */
export function comparar(A, B, desde, hasta, $) {
  const a = suma(A, desde, hasta), b = suma(B, desde, hasta), t = A.tipo, out = { a, b, gana: null, como: null, falta: [] };
  if (A.tipo !== B.tipo) return { ...out, estado: "distinto", titular: "Cada uno busca algo distinto", detalle: `«${A.nombre}» busca ${busca(A.tipo)} y «${B.nombre}» busca ${busca(B.tipo)}. Para decidir, escoge dos que busquen lo mismo.` };
  if (t === "otro") return { ...out, estado: "distinto", titular: "Los dos buscan que más gente vea la marca", detalle: "No traen leads ni mensajes, así que no se mueve dinero entre ellos. Aquí se ve cuánto cuesta que los vean." };
  const g = leGana(B, A, desde, hasta), h = g ? null : leGana(A, B, desde, hasta);
  if (g || h) {
    const W = g ? B : A, P = g ? A : B, w = g ? b : a, p = g ? a : b, como = g || h, c = Math.round(w.gasto / w.res);
    const r = suma(P, mas(hasta, 1 - R.reciente) > desde ? mas(hasta, 1 - R.reciente) : desde, hasta), antes = suma(P, mas(hasta, 1 - R.reciente - R.ventana), mas(hasta, -R.reciente));
    const paso = como === "seco" ? `«${P.nombre}» ${antes.res ? "ya no está trayendo" : "no ha traído"} ${nom(t, 2)}: gastó ${$(r.gasto)} en los últimos 7 días y no llegó ${ninguno(t)}.`
      : p.res ? `En «${P.nombre}» cada ${nom(t, 1)} cuesta ${$(Math.round(p.gasto / p.res))}, ${(p.gasto / p.res / c).toFixed(1)} veces lo que cuesta en «${W.nombre}».` : `«${P.nombre}» gastó ${$(p.gasto)} y no trajo ${nom(t, 2)}.`;
    return { ...out, estado: "gana", gana: g ? "b" : "a", como, titular: `«${W.nombre}» se queda con el dinero`, detalle: paso, causa: como === "seco" ? causa(P, hasta) : "", paso,
      prueba: `«${W.nombre}» trajo ${w.res} ${nom(t, w.res)} a ${$(c)} cada ${uno(t)}.` };
  }
  // sin ganador: ¿falta información o de verdad van parejos?
  const f = out.falta, menos = Math.min(a.dias, b.dias), cA = a.res ? a.gasto / a.res : Infinity, cB = b.res ? b.gasto / b.res : Infinity, bA = cA <= cB, mejor = bA ? a : b, peor = bA ? b : a, M = bA ? A : B, Q = bA ? B : A;
  if (menos < R.minDias) f.push({ que: "Días con gasto", va: menos, meta: R.minDias, txt: `${menos} de ${R.minDias} días` });
  if (mejor.res < R.minResultados) f.push({ que: `${nom(t, 2)[0].toUpperCase() + nom(t, 2).slice(1)} del que va mejor`, va: mejor.res, meta: R.minResultados, txt: `${mejor.res} de ${R.minResultados}` });
  else if (peor.gasto < R.minCostos * mejor.gasto / mejor.res) { const m = Math.ceil(R.minCostos * mejor.gasto / mejor.res); f.push({ que: `Gasto de «${Q.nombre}»`, va: peor.gasto, meta: m, txt: `${$(peor.gasto)} de ${$(m)}` }); }
  if (M.aprendiendo && mejor.res) f.push({ que: `Meta todavía está aprendiendo con «${M.nombre}»`, va: 0, meta: 1, txt: "en aprendizaje" });
  if (f.length) return { ...out, estado: "pronto", titular: "Todavía es pronto", detalle: "Con tan pocos datos, la diferencia puede ser suerte. Nadie gana todavía y no se mueve dinero." };
  return { ...out, estado: "parejo", titular: "Van parejos", detalle: "La diferencia es chica o puede ser suerte. Los dos se quedan con su presupuesto." };
}
/* Un post que está solo: no hay a dónde pasar el dinero. Si dejó de traer, se para y se propone hacer otro
   (Lu, 27 dic: «simplemente hay que parar esa pauta y tal vez hacer otra, si no es que hay dos corriendo»).
   estado: parar · bien · pronto */
export function solo(u, hasta, $) {
  const r = suma(u, mas(hasta, 1 - R.reciente), hasta), p = suma(u, mas(hasta, 1 - R.reciente - R.ventana), mas(hasta, -R.reciente)), t = u.tipo;
  if (t !== "otro" && p.res >= R.minResultados && r.res === 0 && r.dias >= R.minDias && r.gasto >= R.minCostos * p.gasto / p.res) return { estado: "parar",
    titular: `Conviene parar «${u.nombre}» y hacer otro`, detalle: `Ya no está trayendo ${nom(t, 2)}: gastó ${$(r.gasto)} en los últimos 7 días y no llegó ${ninguno(t)}.`,
    paso: `«${u.nombre}» ya no está trayendo ${nom(t, 2)}: gastó ${$(r.gasto)} en los últimos 7 días y no llegó ${ninguno(t)}. Antes traía ${uno(t)} por cada ${$(Math.round(p.gasto / p.res))}.`, causa: causa(u, hasta) };
  if (r.dias < R.minDias) return { estado: "pronto", titular: "Todavía es pronto", detalle: `«${u.nombre}» lleva ${r.dias} de ${R.minDias} días con gasto. Con uno solo no hay con qué comparar.` };
  return { estado: "bien", titular: `«${u.nombre}» está solo`, detalle: r.res ? `Trajo ${r.res} ${nom(t, r.res)} en los últimos 7 días. Con otro post corriendo se podría saber cuál rinde más.` : "Con otro post corriendo se podría saber cuál rinde más." };
}
if (typeof window !== "undefined") window.BL_REGLA_PAUTA = { R, nom, fem, uno, mas, entre, suma, porAzar, causa, comparar, solo };
