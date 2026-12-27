// Cerebro de cada marca y persona: la voz llega completa a los agentes, no se mezcla, y el ritmo de LinkedIn se respeta.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import vm from "node:vm";
import { stripTypeScriptTypes } from "node:module";
const src = stripTypeScriptTypes(readFileSync(new URL("../functions/_shared/voz.ts", import.meta.url), "utf8"));
const { vozMarca, vozPersonas, LI_RITMO } = await import("data:text/javascript," + encodeURIComponent(src));
const html = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const trozo = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); assert.ok(i > 0 && j > i, "no se encontró: " + a); return html.slice(i, j); };
const ctx = { S: { lposts: [], people: [], posts: [] }, console };
ctx.dstr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
vm.createContext(ctx);
vm.runInContext(trozo("const LI_SEM=", "/* interruptor de la excepción") + trozo("function nextSlots(", "async function lpGen(") + trozo("const esLiPag=", "function planDistribute(") + ";globalThis.X={LI_SEM,liMax,liRoom,liWk,nextSlots,liFrec,liTope,LI_RITMO}", ctx);
const X = ctx.X;
const semana = (l) => { const n = {}; l.forEach((d) => { const k = X.liWk(d); n[k] = (n[k] || 0) + 1; }); return n; };

test("la voz de la marca y la de la persona salen separadas", () => {
  const c = { name: "Marca A", voice: "Clara", brain: { frases: ["Paso a paso"], aprend: ["Nunca decir barato"], noHace: ["No vende software a medida"] } };
  const m = vozMarca(c, { tone: { words: ["Directa"], do: ["Dar ejemplos"], dont: ["Prometer"] } });
  for (const t of ["MARCA A", "Clara", "«Paso a paso»", "Nunca decir barato", "Directa", "Prometer", "No vende software a medida"]) assert.ok(m.includes(t), t);
  const p = vozPersonas(c, [{ name: "Ana", tone: "Cercano", frases: ["Yo lo vi en planta"], avoid: "jerga\nemojis", trato: "usted", noHace: ["Política"] }]);
  assert.ok(p.includes("«Yo lo vi en planta»") && p.includes("jerga; emojis") && p.includes("de usted") && p.includes("De lo que no habla (nunca): Política"));
  assert.ok(!m.includes("planta") && !p.includes("Paso a paso"));
});
test("sin datos no se inventa nada", () => { assert.equal(vozMarca({ name: "B" }, null), ""); assert.equal(vozPersonas({ name: "B" }, []), ""); });
test("2 perfiles por marca y 3 solo con la excepción", () => {
  ctx.S.people = [{}, {}]; assert.equal(X.liMax({}), 2); assert.equal(X.liRoom({}), false); assert.equal(X.liRoom({ liExtra: true }), true);
  ctx.S.people = [{}, {}, {}]; assert.equal(X.liRoom({ liExtra: true }), false);
});
test("persona: máximo 2 por semana, contando lo que ya tiene programado", () => {
  const ya = X.nextSlots(1)[0]; ctx.S.lposts = [{ personId: "p", date: ya }, { personId: "otra", date: ya }];
  const s = X.nextSlots(8, "p"); assert.equal(s.length, 8); assert.ok(!s.includes(ya)); assert.ok(Object.values(semana([ya, ...s])).every((n) => n <= 2));
});
test("página: nunca más de 4 por semana en el calendario del mes", () => {
  const cal = Array.from({ length: 14 }, (_, i) => ({ day: 11 + (i % 5), channel: "LinkedIn", kind: "pieza", what: "x" + i })).concat([{ day: 12, channel: "Instagram", kind: "pieza", what: "ig" }]);
  const o = X.liTope(cal, "2027-01"); assert.ok(o.some((x) => x.what === "ig" && x.day === 12));
  assert.ok(Object.values(semana(o.filter((x) => x.channel === "LinkedIn").map((x) => "2027-01-" + String(x.day).padStart(2, "0")))).every((n) => n <= 4));
  assert.equal(X.liFrec({ channel: "LinkedIn", frequency: "diario" }).frequency, "3 a 4 por semana"); assert.equal(X.liFrec({ channel: "LinkedIn de Ana", frequency: "1" }).frequency, "2 por semana"); assert.equal(X.liFrec({ channel: "TikTok", frequency: "diario" }).frequency, "diario");
});
test("la app y el servidor dicen el mismo ritmo", () => assert.equal(X.LI_RITMO, LI_RITMO));
