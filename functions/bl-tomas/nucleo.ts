// Brandloop · bl-tomas: reglas que no dependen del servidor (costos, modelos, limpieza). Se prueban en pruebas/tomas.test.ts.
export type Tipo = "imagen" | "clip";
export type Modelo = { id: string; nombre: string; tipo: Tipo; base: number; seg0?: number; min?: number; max?: number; resolucion?: string | null; busca: string[] };

// Créditos del plan de ImagineArt según su ayuda (docs.imagine.art, 28 dic 2026): imagen, por pieza; clip, por la duración mínima.
// Son estimados: lo que de verdad cobró queda en video_tomas.creditos_real y desde entonces manda ese dato.
export const MODELOS: Modelo[] = [
  { id: "seedream-5.5", nombre: "Seedream 5.5", tipo: "imagen", base: 0.2, busca: ["seedream55"] },
  { id: "kling-3.0-pro", nombre: "Kling 3.0 Pro", tipo: "clip", base: 3, seg0: 3, min: 3, max: 15, busca: ["kling30pro", "klingv30pro", "kling3pro"] },
  { id: "omni-flash-1.2", nombre: "Omni Flash 1.2", tipo: "clip", base: 0.51, seg0: 3, min: 3, max: 15, busca: ["omniflash12", "googleomniflash12", "geminiomniflash12"] },
];
export const FORMATOS = ["9:16", "3:4", "1:1", "16:9"];
export const AJUSTES = { activo: false, tope_marca: 40, imagen: "seedream-5.5", clip: "kling-3.0-pro" };
export const MAX_ESCENAS = 12;

const num = (x: unknown, d: number, a: number, b: number) => (Number.isFinite(+(x as number)) && x !== null && x !== "" ? Math.max(a, Math.min(b, +(x as number))) : d);
export const redondo = (n: number) => Math.round(n * 100) / 100;
export const modelo = (id: unknown, tipo: Tipo) => MODELOS.find((m) => m.id === id && m.tipo === tipo) || MODELOS.find((m) => m.tipo === tipo)!;
export function limpiaAjustes(x: any) {
  return { activo: x?.activo === true, tope_marca: Math.round(num(x?.tope_marca, AJUSTES.tope_marca, 0, 1000)), imagen: modelo(x?.imagen, "imagen").id, clip: modelo(x?.clip, "clip").id };
}
export function segundos(m: Modelo, s: unknown) { return m.tipo === "imagen" ? 0 : Math.round(num(s, 5, m.min || 3, m.max || 15)); }
/** Créditos que se esperan de una toma. `visto` es el promedio real por segundo (o por imagen) de ese modelo, si ya se usó. */
export function costo(m: Modelo, seg: number, visto?: number) {
  const u = visto && visto > 0 ? visto : m.tipo === "imagen" ? m.base : m.base / (m.seg0 || 1);
  return redondo(m.tipo === "imagen" ? u : u * seg);
}
/** Primer instante del mes en Guatemala (UTC-6, sin horario de verano). */
export function inicioMes(ahora: number) { const g = new Date(ahora - 6 * 3600e3); return new Date(Date.UTC(g.getUTCFullYear(), g.getUTCMonth(), 1) + 6 * 3600e3).toISOString(); }

const s = (x: unknown, n: number) => String(x ?? "").replace(/\u0000/g, "").trim().slice(0, n);
const L = (x: any) => (Array.isArray(x) ? x : []);
export function limpiaEscena(e: any) {
  const tipo: Tipo = e?.tipo === "clip" ? "clip" : "imagen";
  return { que: s(e?.que, 400), prompt: s(e?.prompt || e?.que, 1800), tipo, segundos: tipo === "clip" ? Math.round(num(e?.segundos, 5, 3, 15)) : 0 };
}
export const limpiaEscenas = (x: any) => L(x).slice(0, MAX_ESCENAS).map(limpiaEscena).filter((e) => e.prompt);
/** Lo que entra al video: la idea tal como la escribió la persona y el ADN con el que se escribió el guion. */
export function limpiaFicha(b: any) {
  const i = b?.idea || {}, a = b?.adn || {};
  return {
    idea: { texto: s(i.texto, 1500), tipo: s(i.tipo, 40), fecha: s(i.fecha, 12), enlace: /^https?:\/\//i.test(s(i.enlace, 500)) ? s(i.enlace, 500) : "", imagenes: L(i.imagenes).map((u: unknown) => s(u, 600)).filter((u: string) => /^https:\/\//.test(u)).slice(0, 6), mes: s(i.mes, 7), id: s(i.id, 60), por: s(i.por, 60) },
    adn: { voz: s(a.voz, 1200), colores: L(a.colores).map((c: unknown) => s(c, 9)).filter((c: string) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8), evita: s(a.evita, 1200), texto: s(a.texto, 6000) },
    guion: s(b?.guion, 4000),
  };
}
/** Texto que recibe ImagineArt. Un cambio pedido va al final, sin borrar la escena original. */
export function promptFinal(t: { prompt: string; nota?: string | null; con_imagen?: boolean }) {
  const n = s(t.nota, 600);
  const base = "No text, letters, logos, watermarks or user interfaces in the image.";
  return n ? `${t.con_imagen ? "Edit the reference image and keep everything else the same. Requested change: " + n + "\nOriginal scene: " + t.prompt : t.prompt + "\nRequested change: " + n}\n${base}` : `${t.prompt}\n${base}`;
}

// ---------- lo que responde ImagineArt ----------
const plano = (x: string) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Nombre exacto del modelo en el catálogo que publica la herramienta; "" si no se reconoce (y entonces no se genera). */
export function nombreModelo(m: Modelo, esquema: any): string {
  const p = esquema?.properties?.model; const op: string[] = [];
  const junta = (o: any) => { if (!o || typeof o !== "object") return; for (const e of L(o.enum)) if (typeof e === "string") op.push(e); if (typeof o.const === "string") op.push(o.const); for (const k of ["anyOf", "oneOf", "items"]) for (const y of Array.isArray(o[k]) ? o[k] : o[k] ? [o[k]] : []) junta(y); };
  junta(p); const hit = (l: string[]) => l.find((o) => m.busca.includes(plano(o))) || "";
  if (op.length) return hit(op);
  return hit(String(p?.description || "").match(/[A-Za-z0-9][A-Za-z0-9._ -]*[A-Za-z0-9]/g) || []);
}
/** Arma los argumentos con los campos que la herramienta declara; los obligatorios que no usamos van en null. */
export function argumentos(esquema: any, v: Record<string, unknown>) {
  const pr = esquema?.properties || {}; const o: Record<string, unknown> = {};
  for (const k of Object.keys(v)) if (v[k] !== undefined && v[k] !== null && (k in pr || !Object.keys(pr).length)) {
    const t = pr[k]; const ts = [t?.type, ...L(t?.anyOf).map((x: any) => x?.type)].flat().filter(Boolean);
    o[k] = Array.isArray(v[k]) ? v[k] : ts.includes("array") ? [v[k]] : ts.length && !ts.includes("number") && !ts.includes("integer") && ts.includes("string") ? String(v[k]) : (ts.includes("number") || ts.includes("integer")) && !ts.includes("string") ? Number(v[k]) : v[k];
    if (Array.isArray(o[k]) && ts.length && !ts.includes("array")) o[k] = (o[k] as unknown[])[0];
  }
  for (const k of L(esquema?.required)) if (!(k in o)) o[k] = null;
  return o;
}
export type Pieza = { id: string; status: string; mediaUrl?: string; error?: string; message?: string; metadata?: any };
export const LISTO = new Set(["complete", "completed", "done"]);
export const FALLO = new Set(["failed", "error", "cancelled", "canceled", "rejected"]);
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
export const texto = (r: any) => L(r?.content).filter((c: any) => c?.type === "text").map((c: any) => String(c.text || "")).join("\n");
export function piezas(r: any): Pieza[] {
  const a = L(r?.structuredContent?.assets || r?.structuredContent?.tracks); if (a.length) return a;
  return [...new Set(texto(r).match(UUID) || [])].map((id) => ({ id: id as string, status: "queued" }));
}
export function organizacion(r: any): { id: string; nombre: string } | null {
  const o = L(r?.structuredContent?.organizations); const p = o.find((x: any) => x?.isPrimary) || o[0];
  if (p?.id) return { id: String(p.id), nombre: String(p.name || "") };
  const m = texto(r).match(/^\s*\d+\.\s+(.+?)\s+[—-]+\s+org_id:\s*([0-9a-f-]{36})/im); return m ? { id: m[2], nombre: m[1] } : null;
}
export function saldoDe(r: any): number | null { const n = r?.structuredContent?.current; return typeof n === "number" ? n : null; }
export const extDe = (mime: string, tipo: Tipo) => (/png/.test(mime) ? "png" : /webp/.test(mime) ? "webp" : /jpe?g/.test(mime) ? "jpg" : /quicktime/.test(mime) ? "mov" : /webm/.test(mime) ? "webm" : /mp4/.test(mime) ? "mp4" : tipo === "clip" ? "mp4" : "jpg");
