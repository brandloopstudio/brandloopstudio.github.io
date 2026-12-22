// Pruebas de la lectura de «¿Dónde mira la gente?» (functions/bl-mirada/lectura.ts), sin modelo ni red.
// Correr: node --test pruebas/mirada.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { medir, elegir, lectura, enteros, type Elemento } from "../functions/bl-mirada/lectura.ts";

// mapa de prueba: manchas gaussianas en coordenadas del modelo (mw×mh), normalizado a suma 1
function mapaCon(mw: number, mh: number, manchas: [number, number, number, number][]) {
  const p = new Float32Array(mw * mh); let s = 0;
  for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) {
    let v = 1e-6; for (const [cx, cy, r, peso] of manchas) v += peso * Math.exp(-((i - cx) ** 2 + (j - cy) ** 2) / (2 * r * r));
    p[j * mw + i] = v; s += v;
  }
  for (let q = 0; q < p.length; q++) p[q] /= s;
  return p;
}
const W = 1080, H = 1350, mw = 320, mh = 384, sx = mw / W, sy = mh / H;
const els: Elemento[] = [
  { rol: "titular", nombre: "Titular", texto: "Tu marca, más visible", caja: [80, 420, 720, 230] },
  { rol: "cta", nombre: "Botón", texto: "Agenda hoy", caja: [80, 1150, 420, 100] },
  { rol: "logo", nombre: "Logo", caja: [900, 60, 120, 120] },
];
const centro = (c: number[]) => [(c[0] + c[2] / 2) * sx, (c[1] + c[3] / 2) * sy];

test("reparto, recorrido y semáforo de un diseño donde el botón casi no se ve", () => {
  const [tx, ty] = centro(els[0].caja), [bx, by] = centro(els[1].caja);
  const p = mapaCon(mw, mh, [[tx, ty, 30, 1], [bx, by, 6, 0.08]]);
  const A = medir(p, mw, mh, W, H, els);
  assert.ok(A.reparto.titular > 0.5, "el titular se lleva la mayor parte");
  assert.ok(A.reparto.cta < 0.1);
  assert.equal(A.primera.titular, 0, "la primera mirada cae en el titular");
  assert.equal(A.fijaciones.length, 10);
  const L = lectura(A, null, "feed_4x5", []);
  const cta = L.semaforo.find((s: any) => s.rol === "cta");
  assert.notEqual(cta.estado, "bien");
  assert.equal(L.orden[0].rol, "titular");
  assert.equal(L.reparto.reduce((a: number, r: any) => a + r.antes, 0), 100);
  assert.ok(L.problemas.length > 0 && L.consejos.length > 0);
  assert.match(L.titular, /logo casi no se ve/, "el logo no recibe ninguna mirada: es lo peor de la pieza");
});

test("un logo chico al que la mirada sí llega no sale como «casi nadie lo ve»", () => {
  const [tx, ty] = centro(els[0].caja), [bx, by] = centro(els[1].caja), [lx, ly] = centro(els[2].caja);
  const p = mapaCon(mw, mh, [[tx, ty, 30, 1], [bx, by, 14, 0.5], [lx, ly, 5, 0.12]]);
  const A = medir(p, mw, mh, W, H, els);
  assert.ok(A.primera.logo >= 0, "la mirada llega al logo en los primeros 3 s");
  const L = lectura(A, null, "feed_4x5", []);
  const logo = L.semaforo.find((s: any) => s.rol === "logo");
  assert.notEqual(logo.estado, "mal", "si la mirada llega, el semáforo no puede decir que casi nadie lo ve");
  assert.ok(logo.llega && logo.llega !== "casi no llega");
});

test("elige la versión ajustada que sube el botón sin estropear el titular", () => {
  const [tx, ty] = centro(els[0].caja), [bx, by] = centro(els[1].caja);
  const A = medir(mapaCon(mw, mh, [[tx, ty, 30, 1], [bx, by, 6, 0.08]]), mw, mh, W, H, els);
  const mejor = medir(mapaCon(mw, mh, [[tx, ty, 30, 1], [bx, by, 14, 0.5]]), mw, mh, W, H, els);
  const rompe = medir(mapaCon(mw, mh, [[tx, ty, 10, 0.05], [bx, by, 30, 1]]), mw, mh, W, H, els);
  assert.equal(elegir(A, [{ clave: "v1", md: rompe }, { clave: "v2", md: mejor }]), "v2");
  const L = lectura(A, mejor, "feed_4x5", ["Botón más grande"]);
  const cta = L.semaforo.find((s: any) => s.rol === "cta");
  assert.ok(cta.despues > cta.antes);
  assert.ok(L.resultado.some((r: any) => r.sube));
  assert.deepEqual(L.cambios, ["Botón más grande"]);
});

test("si todo se ve bien no propone versión ajustada", () => {
  const ms = els.map((e) => { const [x, y] = centro(e.caja); return [x, y, 12, 1] as [number, number, number, number]; });
  const A = medir(mapaCon(mw, mh, ms), mw, mh, W, H, els);
  assert.equal(elegir(A, [{ clave: "v1", md: A }]), null);
  assert.match(lectura(A, null, "feed_4x5", []).nota_cambios, /No hizo falta/);
});

test("los porcentajes enteros siempre suman 100", () => {
  assert.equal(enteros([0.333, 0.333, 0.334]).reduce((a, b) => a + b, 0), 100);
  assert.equal(enteros([0.05, 0.9, 0.05]).reduce((a, b) => a + b, 0), 100);
});
