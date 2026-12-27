// La voz de cada marca y de cada persona (sección «Cerebro» de la app) para los agentes que trabajan en el servidor.
// Es el mismo contenido que arma app/vistas/cerebro.js en el navegador: si cambia allá, cambia aquí.
// Cada función recibe datos de UNA marca ya leídos por quien llama; aquí no se lee la base ni se mezclan marcas.
export const LI_RITMO = "Ritmo fijo de LinkedIn: la página de la empresa publica de 3 a 4 veces por semana y cada perfil personal, 2 veces por semana. No propongas más ni menos.";
const T = (x: any) => (x && typeof x === "object" ? String(x.t || "") : String(x || "")).trim();
const L = (x: any): string[] => (Array.isArray(x) ? x : String(x || "").split("\n")).map((s: any) => String(s || "").trim()).filter(Boolean);
const bl = (t: string, a: any) => { const l = L(a); return l.length ? `\n- ${t}: ${l.join("; ")}` : ""; };
const cita = (a: any) => L(a).map((t) => `«${t}»`);
const TRATO: Record<string, string> = { tu: "de tú", usted: "de usted", vos: "de vos" };

export function vozMarca(c: any, brujula: any): string {
  const B = brujula || {}, b = c?.brain || {}, to = B.tone || {}, pe = B.personality || {};
  let s = bl("Cómo suena", to.words) + bl("Cómo es", pe.words) + (T(c?.voice) ? `\n- Su voz: ${T(c.voice)}` : "") +
    bl("Frases que sí usa (úsalas con naturalidad, no todas a la vez)", cita(b.frases)) + bl("Así sí", to.do) + bl("Así no (nunca)", to.dont) + bl("Lo que la marca no hace (no lo ofrezcas, no lo prometas ni lo menciones como suyo)", b.noHace) +
    bl("Temas de los que habla", b.temas) + bl("Correcciones que ya pidieron (cúmplelas siempre)", b.aprend) + (T(b.rumbo) ? `\n- Qué quiere lograr con su contenido: ${T(b.rumbo)}` : "");
  const m = T(b.muestras);
  if (m) s += `\n- Así escribe la marca (imita el ritmo, el largo de las frases y el vocabulario; no copies el contenido ni sus datos):\n"""${m.slice(0, 1800)}"""`;
  return s ? `ASÍ HABLA ${String(c?.name || "LA MARCA").toUpperCase()} (todo texto en su nombre tiene que sonar así; si choca con el idioma o el trato que pide una red, manda lo de la red)${s}` : "";
}

export function vozPersonas(c: any, people: any[]): string {
  const ps = (people || []).filter((p) => p && p.name).sort((x, y) => (x.order || 0) - (y.order || 0)).slice(0, 6);
  if (!ps.length) return "";
  return `PERSONAS DE ${String(c?.name || "LA MARCA").toUpperCase()} (un texto a nombre de una de ellas va en primera persona, con su voz y no con la de la marca)\n` +
    ps.map((p) => `${p.name}${p.role ? ", " + p.role : ""}. Tono: ${p.tone || "-"}.` + bl("Cómo suena", p.palabras) + bl("Frases que sí usa", cita(p.frases)) + bl("Así sí", p.si) + bl("Así no (nunca)", p.avoid) + bl("De lo que no habla (nunca)", p.noHace) +
      bl("Temas", p.topics) + (TRATO[p.trato] ? `\n- Trata a quien lee ${TRATO[p.trato]}` : "") + (T(p.mensaje) ? `\n- La idea que quiere que recuerden: ${T(p.mensaje)}` : "") +
      (T(p.empresa) ? `\n- Cómo menciona a su empresa: ${T(p.empresa)}` : "") + bl("Correcciones que ya pidió (cúmplelas siempre)", p.aprend) +
      (T(p.samples) ? `\n- Así escribe: """${T(p.samples).slice(0, 700)}"""` : "")).join("\n\n");
}
