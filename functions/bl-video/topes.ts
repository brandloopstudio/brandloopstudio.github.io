// Topes del editor de videos. Los cambia solo la directora desde la app (docs/ajustes/video).
export const PASOS = ["preparar", "escribir", "cortar", "guion", "recortar", "revisar", "dibujar", "sonido", "entregar"];
export const ESTILOS = ["collage", "cine", "limpio"] as const; // Con todo, Intermedio y Limpio
export type Estilo = typeof ESTILOS[number];
export const esEstilo = (x: unknown): x is Estilo => ESTILOS.includes(x as Estilo);
export type Ajustes = { porCuenta: number; periodo: "mes" | "total"; cambios: number; estilo: Estilo };
export const AJUSTES: Ajustes = { porCuenta: 2, periodo: "mes", cambios: 1, estilo: "collage" };
const ent = (x: unknown, d: number, a: number, b: number) => (Number.isFinite(+(x as number)) && x !== null && x !== "" ? Math.max(a, Math.min(b, Math.round(+(x as number)))) : d);
export function limpiaAjustes(x: any): Ajustes {
  return { porCuenta: ent(x?.porCuenta, AJUSTES.porCuenta, 0, 50), periodo: x?.periodo === "total" ? "total" : "mes", cambios: ent(x?.cambios, AJUSTES.cambios, 0, 10), estilo: esEstilo(x?.estilo) ? x.estilo : AJUSTES.estilo };
}
/** Primer instante del mes en Guatemala (UTC-6, sin horario de verano). */
export function inicioMes(ahora: number) { const g = new Date(ahora - 6 * 3600e3); return Date.UTC(g.getUTCFullYear(), g.getUTCMonth(), 1) + 6 * 3600e3; }
export function finMes(ahora: number) { const g = new Date(ahora - 6 * 3600e3); return Date.UTC(g.getUTCFullYear(), g.getUTCMonth() + 1, 1) + 6 * 3600e3; }
/** Cuántos videos le quedan a la cuenta. Un video que falló o que nunca se terminó de subir no cuenta. */
export function cupo(lista: any[], a: Ajustes, ahora: number) {
  const desde = a.periodo === "mes" ? inicioMes(ahora) : 0;
  const usados = lista.filter((j) => j && (j.tipo || "subido") === "subido" && !["subiendo", "error"].includes(j.status) && (+j.queuedAt || +j.createdAt || 0) >= desde).length;
  return { usados, tope: a.porCuenta, quedan: Math.max(0, a.porCuenta - usados), periodo: a.periodo, renueva: a.periodo === "mes" ? finMes(ahora) : 0 };
}
