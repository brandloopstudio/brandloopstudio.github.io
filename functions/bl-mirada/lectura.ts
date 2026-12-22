// Brandloop · «¿Dónde mira la gente?»: de un mapa de atención a la lectura en lenguaje sencillo.
// Sin red ni base de datos: recibe el mapa que da el modelo (probabilidad de fijación por píxel, suma 1)
// y las cajas de los elementos que midió la app, y devuelve reparto, orden de la mirada y semáforo.
// Lo usa functions/bl-mirada/index.ts; las pruebas están en pruebas/mirada.test.ts.

export type Caja = [number, number, number, number]; // x, y, ancho, alto en píxeles del diseño
export type Elemento = { rol: string; nombre: string; texto?: string; caja: Caja };
export type Medida = {
  W: number; H: number; // tamaño del diseño
  reparto: Record<string, number>; // rol → probabilidad (0–1) de que una mirada caiga ahí
  resto: number;
  fijaciones: { x: number; y: number }[]; // en píxeles del diseño, en orden
  primera: Record<string, number>; // rol → índice de la primera fijación que cae en él (-1 si ninguna)
  elementos: Elemento[];
};

export const SEGUNDOS = 3;
export const N_FIJACIONES = 10; // ~3 por segundo en vista libre
// lo mínimo, en miradas de cada 100, para que cada cosa «se vea bien» en los primeros segundos
export const META: Record<string, number> = { cta: 10, logo: 5, titular: 25 };
const PRIORIDAD = ["cta", "logo", "titular", "subtitulo", "imagen"];
const NOMBRE: Record<string, string> = { cta: "Botón", logo: "Logo", titular: "Titular", subtitulo: "Texto de apoyo", imagen: "Imagen" };
export const nombreDe = (rol: string, n?: string) => NOMBRE[rol] || n || rol;

/** Reparte el mapa entre los elementos (cada píxel cuenta para un solo elemento, por prioridad) y calcula
 *  el recorrido de la mirada con «el más llamativo gana» e inhibición de retorno (Itti y Koch, 1998). */
export function medir(p: Float32Array, mw: number, mh: number, W: number, H: number, elementos: Elemento[]): Medida {
  const sx = mw / W, sy = mh / H;
  const margen = 0.012 * Math.max(W, H); // el mapa es suave: un margen pequeño recoge la mirada que cae en el borde
  const els = [...elementos].sort((a, b) => idx(a.rol) - idx(b.rol));
  const dueño = new Int16Array(mw * mh).fill(-1);
  els.forEach((e, k) => {
    const [x, y, w, h] = e.caja;
    const x0 = clamp(Math.floor((x - margen) * sx), 0, mw), x1 = clamp(Math.ceil((x + w + margen) * sx), 0, mw);
    const y0 = clamp(Math.floor((y - margen) * sy), 0, mh), y1 = clamp(Math.ceil((y + h + margen) * sy), 0, mh);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const q = j * mw + i; if (dueño[q] < 0) dueño[q] = k; }
  });
  const suma = new Float64Array(els.length); let total = 0;
  for (let q = 0; q < p.length; q++) { total += p[q]; if (dueño[q] >= 0) suma[dueño[q]] += p[q]; }
  total = total || 1;
  const reparto: Record<string, number> = {}; let dentro = 0;
  els.forEach((e, k) => { reparto[e.rol] = (reparto[e.rol] || 0) + suma[k] / total; dentro += suma[k] / total; });

  // recorrido: el punto más llamativo, luego se apaga su vecindad y se busca el siguiente
  const m = Float32Array.from(p);
  const r = 0.09 * Math.min(mw, mh), r2 = 2 * r * r, alcance = Math.ceil(r * 2.5);
  const fij: { x: number; y: number; q: number }[] = [];
  for (let n = 0; n < N_FIJACIONES; n++) {
    let best = -1, bv = -1;
    for (let q = 0; q < m.length; q++) if (m[q] > bv) { bv = m[q]; best = q; }
    if (best < 0 || bv <= 0) break;
    const bi = best % mw, bj = (best / mw) | 0;
    fij.push({ x: (bi + 0.5) / sx, y: (bj + 0.5) / sy, q: best });
    for (let j = Math.max(0, bj - alcance); j < Math.min(mh, bj + alcance + 1); j++)
      for (let i = Math.max(0, bi - alcance); i < Math.min(mw, bi + alcance + 1); i++) {
        const d = (i - bi) ** 2 + (j - bj) ** 2; m[j * mw + i] *= 1 - Math.exp(-d / r2);
      }
  }
  const primera: Record<string, number> = {};
  for (const e of els) primera[e.rol] = -1;
  fij.forEach((f, n) => { const k = dueño[f.q]; if (k >= 0 && primera[els[k].rol] < 0) primera[els[k].rol] = n; });
  return { W, H, reparto, resto: Math.max(0, 1 - dentro), fijaciones: fij.map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) })), primera, elementos: els };
}

/** Qué tan lejos queda cada cosa de su meta (0 = todo bien). Sirve para elegir la versión ajustada. */
export function faltante(md: Medida): number {
  let f = 0;
  for (const rol of Object.keys(META)) {
    if (!(rol in md.reparto)) continue; const n = pct(md.reparto[rol]);
    if (estadoDe(rol, n, md.primera[rol] ?? -1) !== "bien") f += Math.max(0.05, META[rol] - n) / META[rol];
  }
  return f;
}
/** Semáforo de cada cosa importante. Se miran dos señales del mismo mapa: cuánta mirada se lleva (n, de cada 100)
 *  y si la mirada llega a ella en los primeros 3 s (k = número de mirada, -1 si no llega).
 *  Antes solo contaba n: un logo chico al que la mirada sí llega salía «casi nadie lo ve», y eso chocaba con el orden
 *  de la mirada que se mostraba al lado (revisión de Lu, 21 dic 2026). */
export function estadoDe(rol: string, n: number, k = -1): "bien" | "regular" | "mal" {
  if (!(rol in META)) return "bien";
  const visto = k >= 0, mitad = n >= META[rol] / 2;
  if (n >= META[rol] || (visto && mitad) || (rol === "titular" && k === 0)) return "bien";
  return visto || mitad ? "regular" : "mal";
}
const pct = (x: number) => Math.round(x * 100);

/** Elige la mejor variante: la que más reduce lo que falta sin bajar de su meta algo que ya se veía bien. */
export function elegir(A: Medida, variantes: { clave: string; md: Medida }[]): string | null {
  const fA = faltante(A); if (fA === 0) return null;
  const bienes = (md: Medida) => Object.keys(META).filter((rol) => rol in md.reparto && estadoDe(rol, pct(md.reparto[rol]), md.primera[rol] ?? -1) === "bien").length;
  const bA = bienes(A);
  let mejor: string | null = null, fm = Infinity;
  for (const v of variantes) {
    const rompe = Object.keys(META).some((rol) => rol in A.reparto && estadoDe(rol, pct(A.reparto[rol]), A.primera[rol] ?? -1) === "bien" && estadoDe(rol, pct(v.md.reparto[rol] || 0), v.md.primera[rol] ?? -1) !== "bien");
    const f = faltante(v.md);
    // tiene que mejorar de verdad: algo pasa a «se ve bien», o lo que falta baja de forma clara
    const mejora = bienes(v.md) > bA || f < fA - 0.15;
    if (!rompe && mejora && f < fm) { fm = f; mejor = v.clave; }
  }
  return mejor;
}

const FRASE: Record<string, Record<string, string>> = {
  cta: { bien: "Se encuentra rápido: buena parte de la gente llega a verlo.", regular: "Se ve poco: mucha gente no llega a verlo.", mal: "Casi nadie lo ve en los primeros segundos." },
  logo: { bien: "Se reconoce de quién es la pieza a primera vista.", regular: "La marca se ve poco.", mal: "Casi nadie ve de quién es la pieza." },
  titular: { bien: "El mensaje principal se lee primero.", regular: "El mensaje compite con otras cosas de la pieza.", mal: "El mensaje principal se pierde." },
};
const CONSEJO: Record<string, string> = {
  cta: "Haz el botón más grande, ponle un color que contraste con el fondo y déjale aire alrededor.",
  logo: "Agranda el logo o ponlo sobre una zona lisa, lejos de textos y fotos que compitan con él.",
  titular: "Dale más tamaño o peso al titular y quita textos que compitan con él cerca.",
};
const FALTA: Record<string, string> = {
  cta: "El botón sigue viéndose poco: conviene moverlo a una zona más despejada.",
  logo: "El logo sigue viéndose poco: conviene ponerlo más grande o sobre un fondo liso.",
  titular: "El titular sigue compitiendo con otras cosas: conviene acortarlo o darle más tamaño.",
};
const FORMATO: Record<string, string> = { carrusel: "Carrusel (se mide la portada)", feed_4x5: "Feed 4:5", feed_1x1: "Feed cuadrado", historia_9x16: "Historia 9:16" };

function cuando(n: number) {
  if (n < 0) return "casi no llega";
  const t = (n + 1) * SEGUNDOS / N_FIJACIONES;
  return t <= 1 ? "en el primer segundo" : t <= 2 ? "entre 1 y 2 s" : "entre 2 y 3 s";
}
/** porcentajes enteros que suman 100 (método del mayor residuo) */
export function enteros(vals: number[]): number[] {
  const t = vals.reduce((a, b) => a + b, 0) || 1; const raw = vals.map((v) => (v / t) * 100);
  const base = raw.map(Math.floor); let falta = 100 - base.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (falta > 0) { base[i]++; falta--; } });
  return base;
}

export function lectura(A: Medida, B: Medida | null, formato: string, cambios: string[]) {
  const roles = A.elementos.map((e) => e.rol);
  const nombre = (rol: string) => nombreDe(rol, A.elementos.find((e) => e.rol === rol)?.nombre);
  const texto = (md: Medida, rol: string) => (md.elementos.find((e) => e.rol === rol)?.texto || "").slice(0, 80);
  const rep = (md: Medida) => { const v = enteros([...roles.map((r) => md.reparto[r] || 0), md.resto]); return Object.fromEntries([...roles, "_resto"].map((r, i) => [r, v[i]])); };
  const ra = rep(A), rb = B ? rep(B) : null;

  const semaforo = roles.filter((r) => r in META).map((rol) => {
    const antes = ra[rol], despues = rb ? rb[rol] : null; const n = despues ?? antes;
    const kA = A.primera[rol] ?? -1, k = B ? (B.primera[rol] ?? -1) : kA;
    const estado = estadoDe(rol, n, k);
    const o: any = { rol, nombre: nombre(rol), estado, frase: FRASE[rol][estado], antes, despues, llega: cuando(k) };
    if (despues != null) o.frase_antes = FRASE[rol][estadoDe(rol, antes, kA)];
    return o;
  });
  const md = B || A;
  const orden = [...roles].sort((x, y) => {
    const a = md.primera[x], b = md.primera[y];
    if (a >= 0 && b >= 0) return a - b; if (a >= 0) return -1; if (b >= 0) return 1;
    return (md.reparto[y] || 0) - (md.reparto[x] || 0);
  }).map((rol, i) => ({ n: i + 1, rol, nombre: nombre(rol), texto: texto(md, rol), cuando: cuando(md.primera[rol]) }));
  const reparto = [...roles, "_resto"].map((rol) => ({ rol, nombre: rol === "_resto" ? "Resto de la pieza" : nombre(rol), antes: ra[rol], despues: rb ? rb[rol] : null }))
    .sort((x, y) => (x.rol === "_resto" ? 1 : y.rol === "_resto" ? -1 : (y.despues ?? y.antes) - (x.despues ?? x.antes)));

  // problemas del diseño original y consejos a mano
  const problemas: { texto: string; gravedad: string }[] = []; const consejos: string[] = [];
  for (const rol of roles.filter((r) => r in META)) {
    const kA = A.primera[rol] ?? -1; const e = estadoDe(rol, ra[rol], kA); if (e === "bien") continue;
    problemas.push({ texto: `${nombre(rol)}: ${ra[rol]} de cada 100 miradas${kA >= 0 ? ` y la mirada llega ${cuando(kA)}` : " y la mirada no llega en los primeros 3 segundos"}. ${FRASE[rol][e]} Lo ideal es ${META[rol]} o más.`, gravedad: e === "mal" ? "alta" : "media" });
    consejos.push(CONSEJO[rol]);
  }
  const primero = orden0(A, roles);
  if (primero && "titular" in A.reparto && primero !== "titular" && primero !== "logo")
    problemas.push({ texto: `La mirada llega primero a «${nombre(primero)}» y después al titular.`, gravedad: "media" });
  // «resto» es todo lo que no es titular, texto, botón, logo ni imagen medida: si la foto ocupa toda la pieza, la foto cae aquí
  if (ra._resto >= 45) problemas.push({ texto: `${ra._resto} de cada 100 miradas caen fuera del titular, el logo y el botón (${roles.includes("imagen") ? "fondo, adornos o espacios" : "la foto de fondo, adornos o espacios"}).`, gravedad: ra._resto >= 60 ? "media" : "baja" });

  const malos = semaforo.filter((s) => s.estado !== "bien");
  let titular: string;
  if (!malos.length) titular = B ? "Con los ajustes, el mensaje, la marca y el botón se ven en los primeros segundos." : "La pieza se entiende de un vistazo: lo importante se ve en los primeros segundos.";
  else {
    const peor = [...malos].sort((x, y) => (x.estado === "mal" ? 0 : 1) - (y.estado === "mal" ? 0 : 1))[0];
    const p0 = orden[0] ? orden[0].nombre.toLowerCase() : "la imagen";
    titular = `La gente ve primero ${articulo(p0)}; ${articulo(peor.nombre.toLowerCase())} ${peor.estado === "mal" ? "casi no se ve" : "se ve poco"}.`;
  }
  const resultado = B ? semaforo.filter((s) => s.despues != null && s.despues !== s.antes).map((s) => ({ texto: `${s.nombre}: de ${s.antes} a ${s.despues} de cada 100 miradas`, sube: s.despues > s.antes, baja: s.despues < s.antes })) : [];
  const falta = B ? semaforo.filter((s) => s.estado !== "bien").map((s) => FALTA[s.rol]) : [];
  const nota_cambios = B ? "" : faltante(A) === 0 ? "No hizo falta ajustar nada: todo lo importante se ve." : "Probamos agrandar y resaltar lo que se ve poco, pero ningún ajuste mejoró lo suficiente sin estropear otra cosa. Los consejos de abajo se pueden aplicar a mano.";

  return {
    titular, segundos: SEGUNDOS, formato: FORMATO[formato] || formato, semaforo, orden, reparto,
    cambios: B ? cambios : [], resultado, falta, nota_cambios, problemas, consejos,
    aviso: "Estimación hecha por un modelo de atención (UNISAL, ajustado con estudios reales de rastreo de la mirada: MIT1003, 3 segundos de vista libre). Predice bien hacia dónde se va la mirada, pero no es una prueba con personas: el orden es aproximado y no mide clics ni ventas.",
  };
}
function orden0(md: Medida, roles: string[]) {
  let r: string | null = null, n = 1e9;
  for (const rol of roles) { const k = md.primera[rol]; if (k >= 0 && k < n) { n = k; r = rol; } }
  return r;
}
function articulo(s: string) { return /^(imagen|foto)/.test(s) ? "la " + s : "el " + s; }
function idx(rol: string) { const i = PRIORIDAD.indexOf(rol); return i < 0 ? 99 : i; }
function clamp(v: number, a: number, b: number) { return Math.max(a, Math.min(b, v)); }
