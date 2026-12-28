// Prueba de la vista «Videos desde una idea»: el camino completo se ve, nada se genera sin su costo y ninguna marca la ve.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const codigo = readFileSync(new URL("../app/vistas/tomas.js", import.meta.url), "utf8");
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const espera = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const T = (o) => ({ id: "t1", n: 1, version: 1, tipo: "imagen", que: "Manos con <café>", prompt: "Hands. No text", base: "Hands", nota: "", desde: null, segundos: 0, modelo: "seedream-5.5", estado: "borrador", est: 0.2, real: null, url: "", mime: "", error: "", ...o });
const estado = (o = {}) => ({ conexion: { conectada: true, vencio: false, creditos: 153, cuenta: "Lu", lista: true, ...(o.con || {}) }, ajustes: { activo: true, tope_marca: 40, imagen: "seedream-5.5", clip: "kling-3.0-pro", ...(o.aj || {}) }, usado: 3.2, list: o.list || [], modelos: [{ id: "kling-3.0-pro", nombre: "Kling 3.0 Pro", tipo: "clip" }] });
const pieza = (tomas, mas = {}) => ({ id: "p1", titulo: "La cosecha", formato: "9:16", estado: "abierta", post: "", creado: "", ficha: { idea: { texto: "Lanzamos <b>café</b> nuevo", tipo: "lanzamiento", fecha: "", enlace: "", imagenes: [], mes: "2027-01", id: "w1", por: "cliente" }, adn: { voz: "Cercana", colores: ["#B5462B"], evita: "2x1", texto: "todo el ADN" }, guion: "Línea uno\nLínea dos" }, tomas, finales: [], cambios: [], ...mas });
function armar({ admin = true, fn, busca = "" }) {
  const S = { view: "video", cid: "m1", canWrite: true, howwork: { noDecir: "la competencia" }, wishes: { "2027-01": { avoid: "descuentos", items: [{ id: "w1", kind: "lanzamiento", text: "Lanzamos <b>café</b> nuevo", by: "cliente", at: 2 }, { id: "w2", kind: "tema", text: "", link: "" }] } }, sample: {} };
  const c = { id: "m1", name: "Café Volcán", voice: "Cercana", tone: "", brain: {} }; const caja = { innerHTML: "", classList: { add() {} } }, pedidos = [], avisos = []; let muta = null;
  const document = { hidden: false, activeElement: null, addEventListener() {}, head: { appendChild() {} }, createElement: () => ({}), getElementById: (id) => (id === "tm" ? caja : id === "tm-css" ? {} : null) };
  const window = { BL_FN: async (n, b) => { pedidos.push(b); assert.equal(n, "bl-tomas"); const r = await fn(b); if (r && r.error) throw r.error; return r; }, BLUP: { pill: (o) => `<pill ${o.id}>` } };
  const location = { search: busca, pathname: "/app/", hash: "#video", assign(u) { this.a = u; } }; const A = { view() {} };
  const f = new Function("S", "_bv0", "esc", "ofAdm", "brandPal", "brandCtx", "client", "toast", "A", "document", "window", "location", "history", "scrollTo", "render", "monthLabel", "fmtDY", "wishMutate", "_w0", `var bodyView=_bv0,wishCardTB=_w0;${codigo};return {bodyView,wishCardTB}`);
  const g = f(S, () => "EDITOR", esc, () => admin, () => [{ hex: "#B5462B" }], () => "Marca: Café Volcán", () => c, (m) => avisos.push(m), A, document, window, location, { state: null, replaceState(_a, _b, u) { location.u = u; } }, () => {}, () => {}, (k) => "Mes " + k, (d) => d, async (m, fn2) => { muta = [m, fn2(S.wishes[m].items)]; }, () => '<div class="ft"><span class="spacer"></span></div>');
  return { S, c, A, caja, window, pedidos, avisos, location, TM: window.BL_TOMAS, ver: () => g.bodyView(c), tarjeta: (x) => g.wishCardTB(x, c, "2027-01"), muta: () => muta };
}
const b = (d) => ({ dataset: d });
test("una marca no ve nada de esto, ni la pestaña ni el botón en sus ideas", () => {
  const x = armar({ admin: false, fn: () => { throw new Error("no debe llamar"); } }); assert.equal(x.ver(), "EDITOR"); assert.doesNotMatch(x.tarjeta({ id: "w1", text: "a" }), /Hacer video/); assert.equal(x.pedidos.length, 0);
});
test("sin conectar: explica la cuenta y no se puede generar", async () => {
  const x = armar({ fn: (q) => (q.mode === "estado" ? estado({ con: { conectada: false, lista: false, creditos: null } }) : pieza([T()])) }); assert.match(x.ver(), /Desde un video grabado/); await espera();
  assert.match(x.caja.innerHTML, /Conectar ImagineArt/); assert.match(x.caja.innerHTML, /nunca ve tu contraseña/); assert.match(x.caja.innerHTML, /Lanzamos &lt;b&gt;café/); assert.match(x.caja.innerHTML, /1<\/span><div class="t"><h2>Ideas de/);
  x.A.tmAbre(b({ v: "p1" })); await espera(); assert.match(x.caja.innerHTML, /data-act="tmGenera" data-t="t1" disabled/); assert.match(x.caja.innerHTML, /falta conectar ImagineArt/);
});
test("conectar solo abre ImagineArt o Vyro", async () => {
  let url = "https://imagine.art/mcp/authorize?x=1"; const x = armar({ fn: (q) => (q.mode === "conectar" ? { url } : estado()) }); x.ver(); await espera(); await x.A.tmConecta(); assert.equal(x.location.a, url);
  x.location.a = ""; x.TM.busy = ""; url = "https://imagine.art.malo.com/"; await x.A.tmConecta(); assert.equal(x.location.a, "");
});
test("de la idea al guion: llega la idea, el ADN y lo que no se dice; no genera nada", async () => {
  const x = armar({ fn: (q) => (q.mode === "crear" ? { id: "p1" } : q.mode === "pieza" ? pieza([T()]) : estado()) }); let pet = ""; x.S.sample.json = async (p) => { pet = p; return { titulo: "La cosecha", escenas: [{ voz: "Hola", que: "Manos", prompt: "Hands" }] }; };
  x.ver(); await espera(); x.A.tmDe(b({ m: "2027-01", v: "w1" })); assert.match(x.caja.innerHTML, /No gasta créditos/); assert.match(x.caja.innerHTML, /la competencia; descuentos/); await x.A.tmEscribe(); await espera();
  assert.match(pet, /Lanzamos <b>café<\/b> nuevo/); assert.match(pet, /No mencionar ni mostrar: la competencia; descuentos/); const cr = x.pedidos.find((p) => p.mode === "crear"); assert.equal(cr.escenas[0].tipo, "imagen"); assert.equal(cr.idea.id, "w1"); assert.equal(cr.cid, "m1");
  assert.ok(!x.pedidos.some((p) => p.mode === "aprobar")); assert.equal(x.muta()[1][0].video, "p1");
  for (const t of ["La idea", "El ADN de Café Volcán", "El guion", "Las escenas", "El video armado", "Los cambios", "Texto que recibe ImagineArt", "Contenidos del próximo mes"]) assert.match(x.caja.innerHTML, new RegExp(t));
});
test("generar manda el costo que se vio; lo caro y lo que va en grupo piden confirmar", async () => {
  const x = armar({ fn: (q) => (q.mode === "estado" ? estado() : q.mode === "aprobar" ? { ok: true } : pieza([T(), T({ id: "t2", n: 2, tipo: "clip", segundos: 5, est: 5 })])) }); x.ver(); await espera(); x.A.tmAbre(b({ v: "p1" })); await espera();
  assert.match(x.caja.innerHTML, /Generar · 0\.2 créditos/); assert.match(x.caja.innerHTML, /Generar las 2 · 5\.2 créditos/); x.A.tmGenera(b({ t: "t2" })); await espera(); assert.ok(!x.pedidos.some((p) => p.mode === "aprobar")); assert.match(x.caja.innerHTML, /Sí, usar 5 créditos/);
  x.A.tmGenera(b({ t: "t2" })); await espera(); assert.deepEqual(x.pedidos.find((p) => p.mode === "aprobar").tomas, [{ id: "t2", max: 5 }]); clearTimeout(x.TM.t); clearTimeout(x.TM.ct);
});
test("lista: se ve el resultado, lo que gastó, las versiones y se puede pedir cambio", async () => {
  const x = armar({ fn: (q) => (q.mode === "estado" ? estado() : pieza([T({ estado: "lista", url: "https://x/a.png?t=1", real: 0.2 }), T({ id: "t2", version: 2, nota: "más luz", desde: "t1" })], { finales: [{ id: "f1", n: 1, nombre: "v", url: "https://x/v.mp4" }], cambios: [{ id: "c1", final: "f1", texto: "Más corta", segundo: 9, por: "lu", creado: "", hecho: false }] })) }); x.ver(); await espera(); x.A.tmAbre(b({ v: "p1" })); await espera();
  assert.match(x.caja.innerHTML, /Cambio pedido<\/b>más luz/); x.A.tmVer(b({ n: "1", v: "1" })); assert.match(x.caja.innerHTML, /Usó 0\.2 créditos/); assert.match(x.caja.innerHTML, /https:\/\/x\/a\.png/); assert.match(x.caja.innerHTML, /Ir a 0:09/); assert.match(x.caja.innerHTML, /1 pendiente/); assert.match(x.caja.innerHTML, /Mandar a la parrilla/); assert.doesNotMatch(x.caja.innerHTML, /<b>café<\/b> nuevo|Claude|token/);
});
test("al cambiar de marca no queda nada de la anterior", async () => {
  const x = armar({ fn: (q) => (q.mode === "estado" ? estado() : pieza([T()])) }); x.ver(); await espera(); x.A.tmAbre(b({ v: "p1" })); await espera(); x.S.cid = "m2"; x.c.id = "m2"; x.S.wishes = {}; const h = x.ver(); assert.doesNotMatch(h, /cosecha|Lanzamos/); assert.equal(x.TM.det, null); await espera(); assert.equal(x.pedidos.at(-1).cid, "m2");
});
test("al volver de ImagineArt avisa y limpia la dirección", async () => {
  const x = armar({ busca: "?imagineart=ok", fn: () => estado() }); x.ver(); await espera(); assert.match(x.caja.innerHTML, /ImagineArt quedó conectado/); assert.equal(x.location.u, "/app/#video");
});
