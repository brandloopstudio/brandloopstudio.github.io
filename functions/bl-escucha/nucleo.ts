// Brandloop · Escucha social: cálculos puros (sin red ni base), compartidos por bl-escucha, bl-office y las pruebas.
// Métricas como las reportan las herramientas profesionales:
//   - Sentimiento neto (NSR, como YouScan): (positivas − negativas) / (positivas + negativas) × 100, de −100 a +100.
//   - Share of voice (como Brandwatch): menciones de la marca ÷ menciones de la marca y su competencia × 100,
//     en un periodo fijo y con las mismas fuentes para todos (prensa y sitios), para que la comparación sea justa.
//   - Alertas por pico: la última semana contra el promedio diario de las cuatro semanas anteriores.
// Regla de Brandloop: nada inventado. Todo sale de menciones reales con enlace y fecha.

export type Clasif = { sentimiento: string; riesgo: string; asunto: string; emocion: string; resumen: string; responder?: boolean; duda?: boolean; rc?: string; rm?: string };
export type Mencion = { id: string; fecha: string; titulo?: string; texto?: string; url: string; medio?: string; paises: string[]; canal: string; formato?: string; origen?: string; c: Clasif };
export type Rival = { id: string; nombre: string; menciones: { id: string; fecha: string; titulo: string; url: string; medio: string; paises: string[]; sentimiento: string }[] };

const D = 864e5;
export const dkey = (d: Date) => d.toISOString().slice(0, 10);
export const norm = (x: unknown) => String(x || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** ¿el texto nombra a la marca? palabra completa, sin acentos ni mayúsculas */
export const nombreEn = (txt: string, claves: string[]) => claves.some((k) => norm(k).trim() && new RegExp(`(^|[^a-z0-9])${escRe(norm(k).trim())}([^a-z0-9]|$)`).test(norm(txt)));

/** sentimiento neto: null si no hay positivas ni negativas (no se puede calcular) */
export function nsr(men: { c?: { sentimiento?: string }; sentimiento?: string }[]) {
  let p = 0, n = 0;
  for (const m of men) { const s = m.c ? m.c.sentimiento : m.sentimiento; if (s === "positivo") p++; else if (s === "negativo") n++; }
  return p + n ? Math.round(((p - n) / (p + n)) * 100) : null;
}
const enVentana = (fecha: string, hasta: string, dias: number) => { const a = Date.parse(hasta + "T00:00:00Z") - Date.parse(fecha + "T00:00:00Z"); return a >= 0 && a < dias * D; };
/** menciones ganadas (prensa, sitios y redes de terceros): todo menos los comentarios en las cuentas de la marca */
export const ganadas = (men: Mencion[]) => men.filter((m) => m.origen !== "propio");
const deWeb = (canal: string) => canal === "prensa" || canal === "blog";

/** share of voice en prensa y sitios, últimos `dias` días hasta `hasta` */
export function sov(men: Mencion[], rivales: Rival[], hasta: string, dias = 30, marca = "Tú") {
  const propia = ganadas(men).filter((m) => deWeb(m.canal) && enVentana(m.fecha, hasta, dias)).length;
  const filas = [{ id: "_marca", nombre: marca, n: propia, propia: true }, ...rivales.map((r) => ({ id: r.id, nombre: r.nombre, n: r.menciones.filter((m) => enVentana(m.fecha, hasta, dias)).length, propia: false }))];
  const total = filas.reduce((a, f) => a + f.n, 0);
  return { dias, total, filas: filas.map((f) => ({ ...f, pct: total ? Math.round((f.n / total) * 1000) / 10 : 0 })).sort((a, z) => z.n - a.n) };
}

/** semanas (lunes) con volumen y sentimiento neto, de la más vieja a la más nueva */
export function porSemana(men: Mencion[], hasta: string, semanas = 12) {
  const fin = new Date(hasta + "T00:00:00Z"), w = (fin.getUTCDay() + 6) % 7, lunes = new Date(fin.getTime() - w * D);
  const out: { semana: string; n: number; pos: number; neg: number; nsr: number | null }[] = [];
  for (let i = semanas - 1; i >= 0; i--) {
    const ini = dkey(new Date(lunes.getTime() - i * 7 * D)), fn = dkey(new Date(lunes.getTime() - i * 7 * D + 6 * D));
    const de = men.filter((m) => m.fecha >= ini && m.fecha <= fn);
    out.push({ semana: ini, n: de.length, pos: de.filter((m) => m.c.sentimiento === "positivo").length, neg: de.filter((m) => m.c.sentimiento === "negativo").length, nsr: nsr(de) });
  }
  return out;
}

/** cuántas veces aparece cada valor, de mayor a menor */
export function conteo(lista: string[], max = 8) {
  const m = new Map<string, number>();
  for (const x of lista) { const k = String(x || "").trim(); if (k) m.set(k, (m.get(k) || 0) + 1); }
  return [...m.entries()].sort((a, z) => z[1] - a[1]).slice(0, max).map(([k, n]) => ({ k, n }));
}

/** resumen de un periodo: lo que muestra la pantalla y lo que lee el agente */
export function resumen(men: Mencion[], rivales: Rival[], hasta: string, dias = 30, marca = "Tú") {
  const de = men.filter((m) => enVentana(m.fecha, hasta, dias)), antes = men.filter((m) => { const a = Date.parse(hasta + "T00:00:00Z") - Date.parse(m.fecha + "T00:00:00Z"); return a >= dias * D && a < 2 * dias * D; });
  const s = (k: string) => de.filter((m) => m.c.sentimiento === k).length;
  return {
    dias, total: de.length, antes: antes.length, ganadas: ganadas(de).length, propias: de.length - ganadas(de).length,
    positivas: s("positivo"), neutras: s("neutral"), mixtas: s("mixto"), negativas: s("negativo"),
    nsr: nsr(de), nsr_antes: nsr(antes), riesgo_alto: de.filter((m) => m.c.riesgo === "alto").length,
    por_responder: de.filter((m) => m.origen === "propio" && m.c.responder).length,
    temas: conteo(de.map((m) => m.c.asunto)), medios: conteo(ganadas(de).map((m) => m.medio || "")), canales: conteo(de.map((m) => m.canal), 12),
    emociones: conteo(de.map((m) => m.c.emocion), 6), sov: sov(men, rivales, hasta, dias, marca),
  };
}

/** alertas: última semana contra las cuatro anteriores, por país y en total. Niveles: crisis, atención, pico, seguimiento */
export function alertas(men: Mencion[], hasta: string, isos: string[]) {
  const out: any[] = [], fin = Date.parse(hasta + "T00:00:00Z");
  const grupos: [string, Mencion[]][] = [["", men], ...(isos.length > 1 ? isos.map((p) => [p, men.filter((m) => m.paises.includes(p))] as [string, Mencion[]]) : [])];
  for (const [p, de] of grupos) {
    const edad = (m: Mencion) => fin - Date.parse(m.fecha + "T00:00:00Z");
    const win = de.filter((m) => edad(m) >= 0 && edad(m) < 7 * D), base = de.filter((m) => edad(m) >= 7 * D && edad(m) < 35 * D);
    if (win.length < 3) continue;
    // un país que tiene todas las menciones de la semana repetiría la alerta general
    if (p && win.length === men.filter((m) => edad(m) >= 0 && edad(m) < 7 * D).length) continue;
    // promedio y desviación de los conteos diarios de las 4 semanas anteriores
    const dias: number[] = Array(28).fill(0); for (const m of base) dias[Math.min(27, Math.floor((edad(m) - 7 * D) / D))]++;
    const media = dias.reduce((a, x) => a + x, 0) / 28, desv = Math.sqrt(dias.reduce((a, x) => a + (x - media) ** 2, 0) / 28);
    const pd = win.length / 7, neg = win.filter((m) => m.c.sentimiento === "negativo").length / win.length;
    const pico = pd >= Math.max(3 * media, media + 3 * desv, 3 / 7);
    const nivel = pico && neg >= 0.6 ? "crisis" : neg >= 0.5 ? "atencion" : pico ? "pico" : win.some((m) => m.c.riesgo === "alto") ? "seguimiento" : "";
    if (!nivel) continue;
    out.push({ id: `al-${p || "todo"}`, nivel, pais: p, ventana: `${dkey(new Date(fin - 6 * D))} a ${hasta}`, menciones_ventana: win.length,
      por_dia_ventana: Math.round(pd * 10) / 10, por_dia_base: Math.round(media * 10) / 10, pct_negativas: Math.round(neg * 100),
      fuentes_distintas: new Set(win.map((m) => m.medio || m.canal)).size, temas: conteo(win.map((m) => m.c.asunto), 3).map((t) => t.k), evidencia: win.slice(0, 12).map((m) => ({ id: m.id })) });
  }
  return out;
}
/** alertas que no estaban en la corrida anterior (misma marca, mismo país, mismo nivel y misma semana) */
export function alertasNuevas(ahora: any[], antes: any[]) {
  const vistas = new Set((antes || []).map((a) => `${a.id}|${a.nivel}|${a.ventana}`));
  return ahora.filter((a) => (a.nivel === "crisis" || a.nivel === "atencion") && !vistas.has(`${a.id}|${a.nivel}|${a.ventana}`));
}
export const NIVEL: Record<string, string> = { crisis: "Posible crisis", atencion: "Pide atención", pico: "Pico de menciones", seguimiento: "Para seguir de cerca" };

/** texto factual de una alerta, para la entrega del agente en la oficina (no usa IA: solo datos) */
export function textoAlerta(marca: string, a: any, men: Mencion[]) {
  const ids = new Set((a.evidencia || []).map((e: any) => e.id)), ev = men.filter((m) => ids.has(m.id)).slice(0, 8);
  return [`## ${NIVEL[a.nivel] || "Alerta"}${a.pais ? " en " + a.pais : ""}`,
    `Entre ${a.ventana} hubo ${a.menciones_ventana} menciones de ${marca} (${a.por_dia_ventana} al día; antes eran ${a.por_dia_base} al día). El ${a.pct_negativas} % fueron negativas, en ${a.fuentes_distintas} fuentes distintas.${a.temas?.length ? " Temas: " + a.temas.join("; ") + "." : ""}`,
    "## Las menciones", ...ev.map((m) => `- ${m.fecha} · ${m.medio || m.canal} · ${m.c.sentimiento}: ${m.c.resumen || m.titulo || ""} (${m.url})`),
    "## Para tu revisión", "- Lee las menciones y decide si la marca debe responder, aclarar o esperar.", "- Si hay que responder, pídele a Sofía el borrador de la respuesta: nada sale sin tu aprobación."].join("\n");
}

/** lo que lee la agente de escucha social en el turno de madrugada (y la oficina cuando se le encarga) */
export function textoAgente(doc: any, marca: string, hasta: string) {
  const men: Mencion[] = Array.isArray(doc?.menciones) ? doc.menciones : [], riv: Rival[] = Array.isArray(doc?.competencia) ? doc.competencia : [];
  const r7 = resumen(men, riv, hasta, 7, marca), r30 = resumen(men, riv, hasta, 30, marca);
  const L = [`DATOS REALES DE LA ESCUCHA SOCIAL (Brandloop, corte ${doc?.hasta || hasta}; periodo revisado desde ${doc?.desde || "-"})`,
    `Últimos 7 días: ${r7.total} menciones (${r7.propias} comentarios en las cuentas de la marca), sentimiento neto ${r7.nsr ?? "sin dato"}; ${r7.positivas} positivas, ${r7.negativas} negativas, ${r7.neutras + r7.mixtas} neutras o mixtas. Semana anterior: ${r7.antes}.`,
    `Últimos 30 días: ${r30.total} menciones, sentimiento neto ${r30.nsr ?? "sin dato"} (30 días antes: ${r30.nsr_antes ?? "sin dato"}). Riesgo alto: ${r30.riesgo_alto}.`,
    `Share of voice en prensa y sitios (30 días): ${r30.sov.total ? r30.sov.filas.map((f) => `${f.nombre} ${f.pct} % (${f.n})`).join(", ") : "sin menciones de la marca ni de su competencia"}.`,
    r30.temas.length ? "Temas más mencionados: " + r30.temas.map((t) => `${t.k} (${t.n})`).join("; ") : "",
    (doc?.alertas || []).length ? "ALERTAS:\n" + doc.alertas.map((a: any) => `- ${NIVEL[a.nivel] || a.nivel}${a.pais ? " en " + a.pais : ""}: ${a.menciones_ventana} menciones entre ${a.ventana}, ${a.pct_negativas} % negativas`).join("\n") : "Sin alertas.",
    "COBERTURA (lo que se pudo revisar):\n" + Object.entries(doc?.cobertura || {}).map(([k, v]: any) => `- ${k}: ${v.estado}${v.nota ? " · " + v.nota : ""}`).join("\n")];
  const rec = men.filter((m) => enVentana(m.fecha, hasta, 30)).slice(0, 60);
  if (rec.length) L.push("MENCIONES DE LOS ÚLTIMOS 30 DÍAS (id · fecha · canal · fuente · sentimiento · riesgo · tema · resumen · enlace):\n" + rec.map((m) => `- ${m.id} · ${m.fecha} · ${m.origen === "propio" ? m.canal + " (comentario en la cuenta de la marca" + (m.c.responder ? ", espera respuesta" : "") + ")" : m.canal} · ${m.medio || "-"} · ${m.c.sentimiento} · ${m.c.riesgo} · ${m.c.asunto} · ${String(m.c.resumen || m.titulo || "").slice(0, 160)} · ${m.url}`).join("\n"));
  else L.push("No hubo menciones en los últimos 30 días.");
  return L.filter(Boolean).join("\n\n");
}

// Respuesta automática: solo comentarios de Instagram en la cuenta de la marca, de los últimos 3 días,
// que esperan respuesta, traen borrador y no son de riesgo alto (esos esperan revisión de una persona).
export function paraResponder(m: any, hoy: Date) {
  return m.origen === "propio" && m.canal === "instagram" && !!m.cid_meta && !!m.cuenta && !!m.c?.responder && !!m.c?.rc && m.c?.riesgo !== "alto"
    && Date.parse(m.fecha + "T12:00:00Z") >= hoy.getTime() - 3 * 864e5;
}
