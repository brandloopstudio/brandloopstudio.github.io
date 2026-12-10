// Prueba de la vista «Altas en curso»: arma el HTML con un alta de la marca de prueba y revisa lo que se muestra.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const trozo = (ini, fin) => { const i = html.indexOf(ini); const j = html.indexOf(fin, i); assert.ok(i > 0 && j > i, "no está " + ini); return html.slice(i, j); };
const codigo = trozo("function altaPut(a)", "/* Clientes nuevos: formularios de plan");
function armar(S) {
  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const V = { user: { role: "admin", uname: "luisa" } };
  const render = () => {}; globalThis.window = { BL_FN: async () => ({}) };
  return new Function("S", "esc", "V", "render", "setTimeout", codigo + "; return {altasHTML, notasBox};")(S, esc, V, render, () => {});
}
const alta = {
  cid: "prueba-alta", nombre: "Aseguradora Prueba Regional", web: "https://aseguradora-prueba.example", estado: "revision", revision: true,
  usd: 1.43, tope: 6, creado: { por: "luisa", at: Date.UTC(2026, 11, 9) },
  paises: [{ nombre: "Guatemala", fuente: "Luisa" }],
  avisos: [{ at: 1, tipo: "clave", texto: "Falta la clave de Perplexity: la competencia se buscó con otro motor." }],
  pasos: [
    { id: "identidad", tipo: "identidad", titulo: "Identificar la empresa", estado: "revisar", resumen: "3 productos con fuente", por_conseguir: ["Teléfono de contacto"] },
    { id: "paises", tipo: "paises", titulo: "Países donde trabaja", estado: "aprobado", decidio: { por: "luisa", at: 2 } },
    { id: "escucha", tipo: "escucha", titulo: "Escucha social", estado: "espera_despliegue", nota: "Falta publicar bl-escucha." },
  ],
  pendientes_marca: ["Conectar LinkedIn (la marca da el permiso una vez)"],
};
test("la vista muestra pasos, avisos solo para Luisa y botones de revisión", () => {
  const S = { altas: [alta], drafts: {}, altaBorr: { "prueba-alta": { identidad: [{ destino: "clients/prueba-alta/research/alta-identidad", doc: { data: { productos: [{ nombre: "Seguro de auto" }] }, fuentes: ["https://aseguradora-prueba.example/auto"] } }] } } };
  const out = armar(S).altasHTML();
  assert.match(out, /Aseguradora Prueba Regional/);
  assert.match(out, /1 para revisar/);
  assert.match(out, /Avisos \(solo los ves tú\)/);
  assert.match(out, /data-act="altaAprobar" data-cid="prueba-alta" data-paso="identidad"/);
  assert.match(out, /Sin fuente, queda por conseguir: Teléfono de contacto/);
  assert.match(out, /Seguro de auto/);
  assert.match(out, /Fuentes: <a href="https:\/\/aseguradora-prueba.example\/auto"/);
  assert.match(out, /Falta activar/);
  assert.match(out, /Lo decidió luisa/);
  assert.doesNotMatch(out, /Claude|Anthropic/);
});
test("países sin fuente: pide a Luisa que los escriba", () => {
  const a = { ...alta, pasos: [{ id: "paises", tipo: "paises", titulo: "Países donde trabaja", estado: "espera_luisa", nota: "No hay países con fuente." }] };
  const out = armar({ altas: [a], drafts: {} }).altasHTML();
  assert.match(out, /Te toca/);
  assert.match(out, /data-act="altaPaises"/);
});
test("si bl-alta no está publicada, lo dice sin romper la página", () => {
  const out = armar({ altas: [], altasErr: "404", drafts: {} }).altasHTML();
  assert.match(out, /todavía no está publicada/);
});
test("caja de lo que sé de la marca", () => {
  const out = armar({ drafts: {}, altaNotas: { "prueba-alta": { texto: "Empujar seguro de auto", at: 5, por: "luisa" } } }).notasBox("prueba-alta");
  assert.match(out, /Empujar seguro de auto/);
  assert.match(out, /Solo lo ven tú y los agentes/);
});
