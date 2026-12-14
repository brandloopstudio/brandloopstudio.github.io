// Pruebas de los cálculos de la escucha social (functions/bl-escucha/nucleo.ts) con menciones inventadas de prueba.
// Correr:  node --test pruebas/escucha.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import * as N from "../functions/bl-escucha/nucleo.ts";

const HOY = "2026-12-14";
const dia = (n: number) => N.dkey(new Date(Date.parse(HOY + "T00:00:00Z") - n * 864e5));
let k = 0;
const m = (n: number, sentimiento = "neutral", extra: Partial<N.Mencion> = {}): N.Mencion => ({ id: "m" + (k++), fecha: dia(n), url: "https://ejemplo.gt/" + k, medio: "Medio " + (k % 3), paises: ["GT"], canal: "prensa", origen: "organico",
  c: { sentimiento, riesgo: "bajo", asunto: "tema de prueba", emocion: "interés", resumen: "resumen" }, ...extra });

test("sentimiento neto: (positivas − negativas) / (positivas + negativas) × 100", () => {
  assert.equal(N.nsr([m(1, "positivo"), m(1, "positivo"), m(1, "positivo"), m(1, "negativo"), m(1, "neutral")]), 50);
  assert.equal(N.nsr([m(1, "neutral"), m(1, "mixto")]), null);
  assert.equal(N.nsr([m(1, "negativo")]), -100);
});

test("nombra a la marca solo con palabra completa y sin importar acentos", () => {
  assert.equal(N.nombreEn("Así crece BEX en Guatemala", ["BEX"]), true);
  assert.equal(N.nombreEn("Bexley Holdings abre oficina", ["BEX"]), false);
  assert.equal(N.nombreEn("La clínica ISI Care", ["isi care"]), true);
});

test("share of voice: solo prensa y sitios de los últimos 30 días, y no cuenta comentarios propios", () => {
  const men = [m(2), m(5), m(40), m(3, "neutral", { canal: "facebook" }), m(1, "neutral", { origen: "propio", canal: "instagram" })];
  const riv: N.Rival[] = [{ id: "r1", nombre: "Rival", menciones: [{ id: "c1", fecha: dia(1), titulo: "", url: "", medio: "", paises: ["GT"], sentimiento: "neutral" }, { id: "c2", fecha: dia(60), titulo: "", url: "", medio: "", paises: ["GT"], sentimiento: "neutral" }] }];
  const s = N.sov(men, riv, HOY, 30, "Marca");
  assert.equal(s.total, 3);
  assert.deepEqual(s.filas.map((f) => [f.nombre, f.n, f.pct]), [["Marca", 2, 66.7], ["Rival", 1, 33.3]]);
});

test("alerta de crisis: pico de menciones negativas en la última semana", () => {
  const men = [m(1, "negativo"), m(2, "negativo"), m(2, "negativo"), m(3, "negativo"), m(4, "positivo"), m(20, "neutral")];
  const a = N.alertas(men, HOY, ["GT"]);
  assert.equal(a.length, 1);
  assert.equal(a[0].nivel, "crisis");
  assert.equal(a[0].pct_negativas, 80);
  assert.ok(!("calidad_media" in a[0]), "no se inventan números de calidad");
});

test("sin pico ni negativas no hay alerta; menos de 3 menciones tampoco", () => {
  const base = Array.from({ length: 28 }, (_, i) => m(8 + i));
  assert.equal(N.alertas([...base, m(1), m(2), m(3)], HOY, ["GT"]).length, 0);
  assert.equal(N.alertas([m(1, "negativo"), m(2, "negativo")], HOY, ["GT"]).length, 0);
});

test("alertas por país cuando la marca está en varios países", () => {
  const sv = (n: number, s: string) => m(n, s, { paises: ["SV"] });
  const a = N.alertas([sv(1, "negativo"), sv(2, "negativo"), sv(3, "negativo"), m(30)], HOY, ["GT", "SV"]);
  assert.deepEqual(a.map((x) => x.id).sort(), ["al-todo"], "si todo pasó en un país, no se repite la alerta");
  const b = N.alertas([sv(1, "negativo"), sv(2, "negativo"), sv(3, "negativo"), m(1), m(2), m(30)], HOY, ["GT", "SV"]);
  assert.ok(b.some((x) => x.id === "al-SV"), "alerta propia de El Salvador cuando el resto va normal");
});

test("solo avisa las alertas nuevas de crisis o atención", () => {
  const a1 = [{ id: "al-todo", nivel: "crisis", ventana: "x" }, { id: "al-GT", nivel: "pico", ventana: "x" }];
  assert.deepEqual(N.alertasNuevas(a1, []).map((x) => x.id), ["al-todo"]);
  assert.deepEqual(N.alertasNuevas(a1, a1), []);
});

test("resumen de 30 días y texto para la agente, con comentarios que esperan respuesta", () => {
  const men = [m(1, "positivo"), m(2, "negativo", { origen: "propio", canal: "facebook", c: { sentimiento: "negativo", riesgo: "medio", asunto: "queja por atención", emocion: "enojo", resumen: "pide respuesta", responder: true } }), m(45, "positivo")];
  const r = N.resumen(men, [], HOY, 30, "Marca");
  assert.equal(r.total, 2); assert.equal(r.propias, 1); assert.equal(r.por_responder, 1); assert.equal(r.nsr, 0); assert.equal(r.antes, 1);
  const t = N.textoAgente({ hasta: HOY, desde: dia(180), menciones: men, alertas: [], cobertura: { prensa: { estado: "revisado", nota: "" } } }, "Marca", HOY);
  assert.match(t, /espera respuesta/);
  assert.match(t, /Share of voice/);
  assert.ok(!t.includes(men[2].id), "solo los últimos 30 días");
});

test("la entrega de alerta cita las menciones reales con su enlace", () => {
  const men = [m(1, "negativo"), m(2, "negativo"), m(3, "negativo")];
  const [a] = N.alertas(men, HOY, ["GT"]);
  const t = N.textoAlerta("Marca", a, men);
  assert.match(t, /## Para tu revisión/);
  for (const x of men) assert.ok(t.includes(x.url));
});

test("respuesta automática: solo comentarios recientes de Instagram con borrador y sin riesgo alto", () => {
  const hoy = new Date("2026-12-14T15:00:00Z");
  const base = { origen: "propio", canal: "instagram", cid_meta: "1", cuenta: "178", fecha: "2026-12-13", c: { responder: true, rc: "¡Hola!", riesgo: "bajo" } };
  assert.equal(N.paraResponder(base, hoy), true);
  assert.equal(N.paraResponder({ ...base, canal: "facebook" }, hoy), false);
  assert.equal(N.paraResponder({ ...base, c: { ...base.c, riesgo: "alto" } }, hoy), false);
  assert.equal(N.paraResponder({ ...base, c: { ...base.c, rc: "" } }, hoy), false);
  assert.equal(N.paraResponder({ ...base, fecha: "2026-12-01" }, hoy), false);
  assert.equal(N.paraResponder({ ...base, origen: "organico" }, hoy), false);
});
