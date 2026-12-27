// node --experimental-strip-types pruebas/video.test.ts
import assert from "node:assert/strict";
import { cupo, inicioMes, limpiaAjustes } from "../functions/bl-video/topes.ts";
import { GUIA, pedido, sanea } from "../functions/bl-video/guia.ts";
const ahora = Date.UTC(2026, 11, 27, 16), aj = limpiaAjustes({});
assert.deepEqual(aj, { porCuenta: 2, periodo: "mes", cambios: 1, estilo: "collage" });
assert.equal(limpiaAjustes({ estilo: "limpio" }).estilo, "limpio"); assert.equal(limpiaAjustes({ estilo: "otro" }).estilo, "collage");
assert.equal(new Date(inicioMes(ahora)).toISOString(), "2026-12-01T06:00:00.000Z");
assert.equal(new Date(inicioMes(Date.UTC(2027, 0, 1, 3))).toISOString(), "2026-12-01T06:00:00.000Z"); // 9 pm del 31 en Guatemala sigue siendo diciembre
const J = [{ status: "listo", createdAt: ahora - 1e6 }, { status: "error", createdAt: ahora }, { status: "subiendo", createdAt: ahora }, { status: "listo", createdAt: ahora - 40 * 864e5 }];
assert.equal(cupo(J, aj, ahora).quedan, 1);
assert.equal(cupo(J, limpiaAjustes({ periodo: "total" }), ahora).quedan, 0);
assert.equal(cupo(J, limpiaAjustes({ porCuenta: 0 }), ahora).quedan, 0);
assert.equal(limpiaAjustes({ porCuenta: "7", cambios: -4 }).porCuenta, 7); assert.equal(limpiaAjustes({ cambios: -4 }).cambios, 0);
const g = sanea({ titulo: "Hecho con Claude", escenas: [{ tipo: "gancho", desde: 0, hasta: 3, gigantes: [[2, 2], [9, 12]], acento: [0, 7], chicas: [[0, 1]], imagenes: [0] }, { tipo: "inventado", desde: 0, hasta: 1 }, { tipo: "foto", desde: 4, hasta: 99 }], quitar: [[1, 0], [3, 3]] }, 10, 0);
assert.equal(g.titulo, "Hecho con"); assert.equal(g.escenas.length, 1); assert.deepEqual(g.escenas[0].gigantes, [[2, 2]]); assert.deepEqual(g.escenas[0].imagenes, []); assert.deepEqual(g.quitar, [[3, 3]]);
assert.ok(pedido({ marca: "X", dur: 2, palabras: [{ w: "Hola", s: 0, e: 1 }] }).includes("0 Hola @0.0")); assert.ok(GUIA.length > 3000);
assert.match(pedido({ marca: "X", dur: 26, palabras: [{ w: "Hola", s: 0, e: 1 }] }), /Van 10 a 12 escenas y unas 15 palabras gigantes/); // el ritmo no baja en videos largos
for (const t of ["muro", "revista", "tira", "garabato"]) { assert.ok(GUIA.includes(`- ${t}:`)); assert.equal(sanea({ escenas: [{ tipo: t, desde: 0, hasta: 1 }] }, 5).escenas.length, 1); }
console.log("video: ok");
