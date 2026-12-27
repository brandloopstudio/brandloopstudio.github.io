// Los avisos de la oficina salen de hechos guardados. Correr: node --experimental-strip-types --test pruebas/avisos.test.ts
import test from "node:test"; import assert from "node:assert/strict"; import { avisosDe, avisosPauta } from "../functions/_shared/equipo.ts";
const T = Date.parse("2026-12-27T18:00:00Z"), M = (x: any) => ({ id: "m1", at: T - 36e5, tipo: "mover", estado: "hecho", paso: "«A» dejó de traer leads el 19.", porque: "Gastó 460 sin leads.", hace: "Se pasaron 30 al día.", de: "a1", a: "a2", deshacer: true, ...x });
const de = (x: any) => avisosPauta({ avisos: [M(x)] }, T);
test("lo que ya hizo: informa, no suena, y se puede deshacer", () => { const [a] = de({}); assert.equal(a.tono, "informa"); assert.equal(a.tipo, "hecho"); assert.equal(a.deshacer, "m1"); assert.equal(a.propone, undefined); assert.deepEqual(a.abre.comparar, ["a1", "a2"]); });
test("en simulación no sale nada", () => { assert.equal(de({ estado: "simulado" }).length, 0); assert.equal(avisosDe({ ahora: T }).length, 0); assert.equal(avisosDe({ pauta: null, ahora: T }).length, 0); });
test("solo pide un sí lo que espera un sí", () => { const [a] = de({ tipo: "parar", estado: "espera", a: null, deshacer: false }); assert.equal(a.tono, "neutra"); assert.equal(a.tipo, "urgente"); assert.equal(a.deshacer, undefined); });
test("lo frenado, lo retirado, lo deshecho y lo viejo no salen", () => { for (const estado of ["frenado", "retirado", "deshecho", "avisado", "aviso"]) assert.equal(de({ estado }).length, 0); assert.equal(de({ de: null, a: null }).length, 0); assert.equal(de({ at: T - 9 * 864e5 }).length, 0); });
test("una pauta con cero leads ya no avisa por sí sola", () => assert.equal(avisosDe({ ads: [{ name: "A", status: "active", spent: 900, leads: 0 }], ahora: T } as any).length, 0));
import { leeRespuesta } from "../functions/_shared/equipo.ts";
test("«Muéstrame» abre solo la pantalla del agente, nunca una dirección escrita por la IA", () => {
  const a = leeRespuesta("Van 14 positivas.\n[[MUESTRA]]", "sofia"); assert.deepEqual(a.abre, { vista: "escucha" }); assert.equal(a.t, "Van 14 positivas.");
  assert.equal(leeRespuesta("Hola [[MUESTRA]]", "maya").abre, undefined); assert.equal(leeRespuesta("Hola [[MUESTRA https://x.y]]", "sofia").abre, undefined); assert.equal(leeRespuesta("Hola", "sofia").abre, undefined);
});
