/* La regla con la que se comparan dos posts de pauta. Es UNA sola, y la usan los dos:
   la pantalla «Comparativa de pauta» (app/vistas/pauta-comparar.js) y el agente que mueve el dinero (functions/bl-ads/reparto.ts).
   Así la pantalla y Bruno nunca dicen cosas distintas. Sin red, sin pantalla y sin datos guardados: solo cuentas.

   ¿Cuándo se dice que una pauta DEJÓ de generar? Cuando no trajo ninguno en 7 días con gasto y en esos días ya gastó lo que
   cuestan 3 resultados (los suyos de antes, o los de la otra pauta). Si siguiera rindiendo igual, la probabilidad de no traer
   ninguno habiendo gastado eso es de 5 % (e^-3), la «regla del tres» (Hanley y Lippman-Hand, JAMA, 1983).
   Regla de Lu (27 dic 2026): «si ya no está trayendo leads y solo está generando gastos, se debe cambiar automáticamente». Entonces
   la que dejó de generar se para sola y su dinero se le va sumando de a poco a la que sí genera. Dos frenos: una pauta que no
   busca resultados (alcance, reproducciones) nunca se juzga, y si parece que lo que falla es el REGISTRO y no la pauta, no se toca
   nada y se avisa (ver «duda»).
   ¿Cuándo es muy pronto? Con menos de 7 días de gasto. Meta: «las pruebas de menos de 7 días pueden no ser concluyentes»
   (facebook.com/business/help/290009911394576). Y para PASARLE dinero a la otra, esa tiene que llevar 5 resultados, al menos
   uno en la última semana, y no estar en fase de aprendizaje (facebook.com/business/help/112167992830700).
   Si las dos generan, no se mueve nada. Si una trae cada resultado a la mitad del costo o menos, y no puede ser suerte
   (menos de 5 %), solo se sugiere pasarle una parte: siempre espera un sí, en cualquier nivel.
   Meta pide unos 50 resultados por semana para salir del aprendizaje. Con presupuestos de Guatemala casi nadie llega, por eso
   la regla se apoya en el gasto y en la suerte, no en 50 resultados.

   El dinero va en centavos enteros. Un «post» aquí es lo que tiene presupuesto propio en Meta (campaña o conjunto).
   Cada día: {f:"AAAA-MM-DD", gasto, imp, clics, res}. */
export const R = {
  ventana: 14, reciente: 7, minDias: 7, minResultados: 5, minCostos: 3, vecesPeor: 2, azar: 0.05,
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

/* ¿Se puede asegurar que A rinde peor que B? Devuelve null, «seco» (A dejó de traer) o «caro» (A trae, pero mucho más caro). */
function leGana(B, A, desde, hasta) {
  if (B.aprendiendo) return null;
  const r0 = mas(hasta, 1 - R.reciente), ini = r0 > desde ? r0 : desde;
  const b = suma(B, desde, hasta), a = suma(A, desde, hasta), br = suma(B, ini, hasta), ar = suma(A, ini, hasta);
  if (b.res < R.minResultados || br.res < 1 || b.dias < R.minDias || a.dias < R.minDias) return null;
  const cb = b.gasto / b.res, cb7 = br.gasto / br.res;
  if (ar.res === 0 && ar.gasto >= R.minCostos * Math.max(cb, cb7) && porAzar(0, ar.gasto, br.res, br.gasto) < R.azar) return "seco";
  if (a.gasto >= R.minCostos * cb && a.gasto >= R.vecesPeor * cb * a.res && porAzar(a.res, a.gasto, b.res, b.gasto) < R.azar) return "caro";
  return null;
}
const ultima = (u, hasta) => u.dias.reduce((f, x) => x.res > 0 && x.f <= hasta && x.f > f ? x.f : f, "");

const corte = (u, hasta) => !u.activa && u.parada && mas(u.parada, -1) < hasta ? mas(u.parada, -1) : hasta; // la que se paró se mira hasta el día antes de pararla

/* Cómo va UNA pauta, por sí sola (Lu, 27 dic: «ambos están generando… o esta ya no está generando»).
   k: genera · seco (dejó de generar; «desde» es el día de su último resultado) · pronto · alcance · pausa
   parada: el día en que Brandloop la paró, si ya la paró.
   Con historia propia bastan 7 días sin resultados. La que nunca trajo, o trajo menos de 5, no tiene con qué compararse: se le dan
   14 días (y si otra ya genera, haber gastado lo que a esa le cuestan 3 resultados: ref). */
export function estadoDe(u, hasta, ref = 0) {
  if (!u.activa) return u.parada ? { k: "seco", desde: ultima(u, hasta), parada: u.parada } : { k: "pausa", desde: "" };
  if (u.tipo === "otro") return { k: "alcance", desde: "" };
  const r = suma(u, mas(hasta, 1 - R.reciente), hasta), p = suma(u, mas(hasta, 1 - R.reciente - R.ventana), mas(hasta, -R.reciente)), todo = suma(u, "0000", hasta);
  if (todo.dias < R.minDias) return { k: "pronto", desde: "" };
  if (r.res > 0) return { k: "genera", desde: "" };
  if (p.res >= R.minResultados && r.dias >= R.minDias && r.gasto >= R.minCostos * p.gasto / p.res) return { k: "seco", desde: ultima(u, hasta) };
  const q = suma(u, mas(hasta, 1 - 2 * R.minDias), hasta); if (q.res === 0 && q.dias >= 2 * R.minDias && q.gasto >= R.minCostos * ref) return { k: "seco", desde: ultima(u, hasta) };
  return { k: "pronto", desde: ultima(u, hasta) };
}

/* Dejó de traer, ¿o dejó de REGISTRARSE? Devuelve la razón de la duda, o "" si los datos son confiables.
   - Si el resultado lo cuenta la página de la marca (registro «sitio»: píxel) y nunca llegó ninguno, o la gente sigue dando clic
     igual y ninguna otra que se cuente así está trayendo, puede ser que la página ya no le avise a Meta.
   - Si dos o más se quedaron en cero el mismo día y la gente sigue dando clic igual, es raro que sean las pautas. */
export function duda(u, grupo, hasta) {
  if (!u.activa) return "";
  const n2 = nom(u.tipo, 2), igual = x => { const a = suma(x, mas(hasta, 1 - R.reciente), hasta), b = suma(x, mas(hasta, 1 - R.reciente - R.ventana), mas(hasta, -R.reciente)); return a.clics >= 30 && b.clics >= 30 && a.clics / a.imp >= 0.7 * b.clics / b.imp; };
  const g = grupo.filter(x => x.activa && x.tipo === u.tipo && x.id !== u.id), trae = x => suma(x, mas(hasta, 1 - R.reciente), hasta).res > 0;
  if (u.registro === "sitio") {
    if (!ultima(u, hasta)) return `Meta no ha registrado ${ninguno(u.tipo)} desde que empezó «${u.nombre}». Puede ser que la página no le esté avisando a Meta.`;
    if (igual(u) && !g.some(x => x.registro === "sitio" && trae(x))) return `La gente sigue dando clic igual en «${u.nombre}», pero Meta dejó de registrar ${n2}. Puede ser que la página ya no le esté avisando a Meta.`;
  }
  const f = ultima(u, hasta), juntas = f && !g.some(trae) && igual(u) ? g.filter(x => { const y = ultima(x, hasta); return y && Math.abs(entre(y, f)) <= 1 && igual(x); }) : [];
  return juntas.length ? `«${u.nombre}» y «${juntas[0].nombre}» dejaron de registrar ${n2} al mismo tiempo, y la gente sigue dando clic igual. Puede ser que el registro esté fallando.` : "";
}

/* La comparativa completa, en palabras. $ convierte centavos en texto («Q25»).
   estado: ambas (las dos generan: no se mueve nada) · una (una dejó de generar) · ninguna · duda · pronto · distinto
   En «una», gana = la que recibe el dinero, o null si la otra todavía tiene pocos datos para recibirlo.
   En «ambas», mejor = la que trae cada resultado a la mitad del costo o menos: solo se sugiere, y siempre espera un sí.
   detalle = lo que pasó; accion = lo que toca hacer (quien pregunta sabe si ya se hizo). */
export function comparar(A, B, desde, hasta, $, grupo = [A, B]) {
  const a = suma(A, desde, hasta), b = suma(B, desde, hasta), t = A.tipo, ea = estadoDe(A, hasta, b.res ? b.gasto / b.res : 0), eb = estadoDe(B, hasta, a.res ? a.gasto / a.res : 0), out = { a, b, ea, eb, gana: null, mejor: null, seca: null, como: null, falta: [], accion: "" };
  if (A.tipo !== B.tipo) return { ...out, estado: "distinto", titular: "Cada una busca algo distinto", detalle: `«${A.nombre}» busca ${busca(A.tipo)} y «${B.nombre}» busca ${busca(B.tipo)}. Para compararlas bien, escoge dos que busquen lo mismo.` };
  if (t === "otro") return { ...out, estado: "distinto", titular: "Las dos buscan que más gente vea la marca", detalle: "No traen leads ni mensajes, así que no se mueve dinero entre ellas. Aquí se ve cuánto cuesta que las vean." };
  const pa = ea.parada, pb = eb.parada, ga = pa ? null : pb ? (ea.k === "genera" ? "seco" : null) : leGana(A, B, desde, hasta), gb = ga || pb ? null : pa ? (eb.k === "genera" ? "seco" : null) : leGana(B, A, desde, hasta), n2 = nom(t, 2);
  if (ga === "seco" && !pb) out.eb = { k: "seco", desde: ultima(B, hasta) }; if (gb === "seco" && !pa) out.ea = { k: "seco", desde: ultima(A, hasta) };
  const sa = out.ea.k === "seco", sb = out.eb.k === "seco";
  const dd = (sa && duda(A, grupo, hasta)) || (sb && duda(B, grupo, hasta));
  if (dd) return { ...out, ...(sa ? { ea: { ...out.ea, k: "duda" } } : {}), ...(sb ? { eb: { ...out.eb, k: "duda" } } : {}), estado: "duda", titular: `Hay que revisar cómo se registran los ${n2}`, detalle: dd + " No se toca nada hasta confirmarlo." };
  if (sa && sb) return { ...out, estado: "ninguna", titular: `Ninguna está generando ${n2}`, detalle: `Las dos gastaron 7 días sin traer ${ninguno(t)}.`, accion: "Parar las dos. Lo que sigue es escoger otra; la nueva se enciende solo con tu sí.",
    paso: `«${A.nombre}» y «${B.nombre}» ya no están generando ${n2}.`, causa: causa(A, corte(A, hasta)), causas: [A, B].map(u => [u.nombre, causa(u, corte(u, hasta))]) };
  if (sa || sb) {
    const W = sa ? B : A, P = sa ? A : B, w = sa ? b : a, h = corte(P, hasta), g = (sa ? gb : ga) === "seco", r = suma(P, mas(h, 1 - R.reciente), h), antes = suma(P, "0000", mas(h, -R.reciente));
    const gasto = `gastó ${$(r.gasto)} en 7 días y no llegó ${ninguno(t)}`, viva = (sa ? out.eb : out.ea).k === "genera";
    return { ...out, estado: "una", gana: g ? (sa ? "b" : "a") : null, seca: sa ? "a" : "b", como: "seco", causa: causa(P, h),
      titular: antes.res ? `«${P.nombre}» ya no está generando ${n2}` : `«${P.nombre}» no ha generado ${n2}`, detalle: `${gasto[0].toUpperCase() + gasto.slice(1)}.`,
      accion: g ? `Parar «${P.nombre}» y pasar su dinero a «${W.nombre}», de a poco y sin gastar más en el mes.` : `Parar «${P.nombre}». «${W.nombre}» ${viva ? "sí genera, pero todavía tiene pocos datos para recibir más dinero" : "todavía es muy nueva para recibir más dinero"}.`,
      paso: `«${P.nombre}» ${antes.res ? "ya no está generando" : "no ha generado"} ${n2}: ${gasto}.`, prueba: w.res ? `«${W.nombre}» trajo ${w.res} ${nom(t, w.res)} a ${$(Math.round(w.gasto / w.res))} cada ${uno(t)}.` : "" };
  }
  if (out.ea.k === "genera" && out.eb.k === "genera") {
    const W = ga === "caro" ? A : gb === "caro" ? B : null, P = W === A ? B : A, w = W === A ? a : b, p = W === A ? b : a;
    const veces = W && p.res ? p.gasto / p.res / (w.gasto / w.res) : 0;
    return { ...out, estado: "ambas", mejor: W ? (W === A ? "a" : "b") : null, como: W ? "caro" : null, titular: `Ambas están generando ${n2}`,
      detalle: W ? `No se mueve nada solo. En «${W.nombre}» cada ${nom(t, 1)} cuesta ${veces >= 2.1 ? "menos de la mitad" : "la mitad"}, por si quieres pasarle una parte.` : "Van bien las dos, así que no se mueve nada.",
      paso: W ? `«${P.nombre}» y «${W.nombre}» están generando ${n2}, pero cada ${uno(t)} cuesta ${$(Math.round(p.gasto / p.res))} en una y ${$(Math.round(w.gasto / w.res))} en la otra.` : "", causa: "", prueba: W ? `«${W.nombre}» trajo ${w.res} ${nom(t, w.res)} a ${$(Math.round(w.gasto / w.res))} cada ${uno(t)}.` : "" };
  }
  // todavía es pronto: qué falta para poder decir cómo va cada una
  const f = out.falta, cA = a.res ? a.gasto / a.res : Infinity, cB = b.res ? b.gasto / b.res : Infinity;
  for (const [U, e, costo] of [[A, out.ea, Math.min(cB, cA)], [B, out.eb, Math.min(cA, cB)]]) {
    if (e.k !== "pronto") continue;
    const d = suma(U, "0000", hasta).dias, r = suma(U, mas(hasta, 1 - R.reciente), hasta);
    if (d < R.minDias) f.push({ que: `Días con gasto de «${U.nombre}»`, va: d, meta: R.minDias, txt: `${d} de ${R.minDias} días` });
    else if (isFinite(costo)) { const m = Math.max(r.gasto + 1, Math.ceil(R.minCostos * costo)); f.push({ que: `Gasto de «${U.nombre}» en 7 días`, va: r.gasto, meta: m, txt: `${$(r.gasto)} de ${$(m)}` }); }
    else f.push({ que: `${n2[0].toUpperCase() + n2.slice(1)} de «${U.nombre}»`, va: suma(U, desde, hasta).res, meta: R.minResultados, txt: `${suma(U, desde, hasta).res} de ${R.minResultados}` });
  }
  const pausa = [A, B].filter(u => !u.activa);
  if (pausa.length) return { ...out, falta: [], estado: "pronto", titular: pausa.length === 2 ? "Las dos están en pausa" : `«${pausa[0].nombre}» está en pausa`, detalle: "Aquí se ve cómo le fue a cada una en estas fechas." };
  return { ...out, estado: "pronto", titular: "Todavía es pronto", detalle: (() => { const v = out.ea.k === "genera" ? [A, B] : out.eb.k === "genera" ? [B, A] : null; return v ? `«${v[0].nombre}» sí está generando. «${v[1].nombre}» lleva muy pocos datos para saberlo, así que no se mueve nada.` : "Con tan pocos datos no se puede asegurar cómo van. Por ahora no se mueve nada."; })() };
}

/* Cuánto se pasa al día de uno a otro: poco a poco, y lo que baja uno es exactamente lo que sube el otro (el total no cambia).
   piso = lo mínimo que Meta deja tener al día. Los límites del tope del mes los pone después el agente, y solo lo hacen más chico. */
export const cuanto = (dondeBaja, dondeSube, piso) => Math.min(Math.floor(dondeSube * R.subeMax), Math.floor(dondeBaja * R.bajaMax), dondeBaja - piso);

/* Una sola pauta corriendo: no hay a dónde pasar el dinero. Si dejó de generar, se para y se propone hacer otra
   (Lu, 27 dic: «simplemente hay que parar esa pauta y tal vez hacer otra, si no es que hay dos corriendo»).
   estado: parar · bien · pronto */
export function solo(u, hasta, $) {
  const e = estadoDe(u, hasta), h = corte(u, hasta), r = suma(u, mas(h, 1 - R.reciente), h), p = suma(u, mas(h, 1 - R.reciente - R.ventana), mas(h, -R.reciente)), t = u.tipo, n2 = nom(t, 2), base = { ea: e, accion: "" };
  const dd = e.k === "seco" && duda(u, [u], hasta); if (dd) return { ea: { ...e, k: "duda" }, accion: "", estado: "duda", titular: `Hay que revisar cómo se registran los ${n2}`, detalle: dd + " No se toca nada hasta confirmarlo." };
  if (e.k === "seco") { const g = `gastó ${$(r.gasto)} en 7 días y no llegó ${ninguno(t)}`, ya = e.desde ? "ya no está generando" : "no ha generado"; return { ...base, estado: "parar", titular: `«${u.nombre}» ${ya} ${n2}`, detalle: `${g[0].toUpperCase() + g.slice(1)}. Era la única pauta corriendo.`, accion: "Pararla. Lo que sigue es escoger otra; la nueva se enciende solo con tu sí.",
    paso: `«${u.nombre}» ${ya} ${n2}: ${g}.${p.res ? ` Antes traía ${uno(t)} por cada ${$(Math.round(p.gasto / p.res))}.` : ""}`, causa: causa(u, h) }; }
  if (e.k === "genera") return { ...base, estado: "bien", titular: `«${u.nombre}» está generando ${n2}`, detalle: `Es la única pauta corriendo. Trajo ${r.res} ${nom(t, r.res)} en los últimos 7 días. Con otra se podrían comparar.` };
  if (e.k === "alcance") return { ...base, estado: "bien", titular: `«${u.nombre}» es la única corriendo`, detalle: "Busca que más gente vea la marca. Con otra pauta se podrían comparar." };
  if (e.k === "pausa") return { ...base, estado: "bien", titular: `«${u.nombre}» está en pausa`, detalle: "Escoge otra pauta para compararlas." };
  return { ...base, estado: "pronto", titular: "Todavía es pronto", detalle: `«${u.nombre}» es la única pauta corriendo y todavía tiene pocos datos para saber cómo va.` };
}
if (typeof window !== "undefined") window.BL_REGLA_PAUTA = { R, nom, fem, uno, mas, entre, suma, porAzar, causa, estadoDe, duda, comparar, solo, cuanto };
