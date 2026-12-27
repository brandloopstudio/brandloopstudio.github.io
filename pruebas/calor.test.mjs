// El dibujo del eye tracking (app/vistas/calor.js) sale de la medición y no la contradice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const ctx = { window: {}, document: {}, atob, console };
vm.runInNewContext(readFileSync(new URL("../app/vistas/calor.js", import.meta.url), "utf8"), ctx);
const B = ctx.window.BLCalor;
const el = [{ rol: "logo", caja: [60, 60, 150, 50] }, { rol: "titular", caja: [60, 900, 600, 200] }, { rol: "cta", caja: [700, 1200, 300, 80] }, { rol: "imagen", caja: [60, 160, 960, 700] }];
const fx = [[300, 1000], [310, 950], [500, 400], [200, 1000], [400, 1050], [100, 1300], [100, 80], [600, 500], [650, 600], [500, 1000]];

test("recorrido: el orden sale de las fijaciones y lo que no se alcanza queda sin llegar", () => {
  const P = B.recorrido({ w: 1080, h: 1350, fx, el });
  assert.deepEqual([...P].map((p) => `${p.n} ${p.nombre}: ${p.cuando}`), ["1 Titular: en el primer segundo", "2 Imagen: en el primer segundo", "3 Logo: entre 2 y 3 s", "4 Botón: casi no llega"]);
});
test("recorrido: mediciones viejas (5 fijaciones) usan el orden que calculó el servidor", () => {
  const P = B.recorrido({ w: 1080, h: 1350, fx: fx.slice(0, 5), el }, [{ rol: "titular", n: 1, cuando: "en el primer segundo" }, { rol: "logo", n: 2, cuando: "entre 2 y 3 s" }, { rol: "cta", n: 3, cuando: "casi no llega" }]);
  assert.deepEqual([...P].map((p) => [p.n, p.rol, p.k >= 0]).join("|"), "1,titular,true|2,logo,true|3,cta,false");
});
test("dibujo: solo lleva número lo que la mirada alcanza, dentro de la pieza y sin etiquetas encimadas", () => {
  const s = B.svg({ w: 1080, h: 1350, fx, el });
  assert.deepEqual([...s.matchAll(/class="mr-t"[^>]*>([^<]+)</g)].map((m) => m[1]), ["Titular", "Zona de la imagen", "Logo"]);
  const R = [...s.matchAll(/class="mr-e" x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map((m) => m.slice(1).map(Number));
  for (const [x, y, w, h] of R) assert.ok(x >= 0 && y >= 0 && x + w <= 1080 && y + h <= 1350);
  R.forEach((a, i) => R.slice(i + 1).forEach((b) => assert.ok(!(a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3]))));
});
