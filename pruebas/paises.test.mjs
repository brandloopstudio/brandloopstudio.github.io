// Investigar cualquier país: la lista, el buscador, qué país usa cada pantalla y que ninguno se confunda con otro.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import vm from "node:vm";
import { stripTypeScriptTypes } from "node:module";
const lee = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8");
const ts = (f) => import("data:text/javascript," + encodeURIComponent(stripTypeScriptTypes(lee(f))));
const P = await ts("functions/_shared/paises.ts"), html = lee("app/index.html");
const trozo = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); assert.ok(i > 0 && j > i, "no se encontró: " + a); return html.slice(i, j); };
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function app({ view = "comp", admin = false, canWrite = true, fn } = {}) {
  const guardado = [], ls = {}, c = { id: "m1", name: "Marca <i>Uno</i>", industry: "Café", country: "Guatemala", countries: ["Guatemala", "Honduras"] };
  const S = { view, cid: "m1", canWrite, drafts: {}, clients: [c], research: [], comps: [], geoRun: {}, db: { doc: (p) => ({ update: async (x) => { guardado.push([p, x]); } }), collection: (p) => ({ add: async (x) => { guardado.push([p, x]); if (p === "clients/" + S.cid + "/research") S.research.push({ id: "r" + S.research.length, ...x }); } }) } };
  const ctx = { S, A: {}, console, esc, setTimeout, localStorage: { getItem: (k) => ls[k] ?? null, setItem: (k, v) => { ls[k] = String(v); }, removeItem: (k) => { delete ls[k]; } },
    ic: () => "", ofAdm: () => admin, toast() {}, render() {}, fmtTs: () => "hoy", myId: () => "u", errLine: (t) => `<err>${esc(t)}</err>`, pauseMsg: () => "En pausa", scrollTo() {}, SPEND_ACTS: new Set(),
    write: async (f) => { await f(); return true; }, document: { head: { insertAdjacentHTML() {} } }, bodyView: () => "OTRA", viewInnovation: () => "<inn>", client: () => S.clients.find((x) => x.id === S.cid), emptyBox: () => "" };
  ctx.window = ctx; ctx.BL_FN = fn; ctx.MK_UI = { tbHero: (o) => `<hero>${o.kicker}|${o.title}|${o.sub}|${o.left}${o.right}${o.foot || ""}</hero>`, tbRing: () => "" };
  vm.createContext(ctx); const run = (x) => vm.runInContext(x, ctx);
  run(trozo("const CA=[[", "const chatOf=") + ";Object.assign(globalThis,{CA,GEO_ISO,geoIso,XP_VIEWS})"); run(lee("app/vistas/paises-lista.js")); run(lee("app/vistas/paises.js"));
  return { ctx, S, c, guardado, ls };
}
const RES = (b) => ({ data: b.task === "competencia" ? { competidores: [{ nombre: "Rival <b>", tipo: "directa", que_vende: ["x"], diferencia: "y", fuente: ["https://a.pr/x", "javascript:alert(1)"] }], oportunidades: [{ idea: "Idea PR", por_que: "z", fuente: [] }], no_encontrado: ["Tamaño"] } : { resumen: "R", datos: [], tendencias: [{ tendencia: "T", evidencia: "e", fuente: [] }], que_busca_la_gente: [], regulacion: [], no_encontrado: [] }, fuentes: [] });

test("la app y el servidor conocen los mismos países y ninguno se repite", () => {
  const { ctx } = app(); assert.ok(P.PAISES_TODOS.length > 200);
  for (const { iso, nombre } of P.PAISES_TODOS) { assert.equal(ctx.BLPais.iso(nombre), iso, nombre); assert.equal(P.isoPais(nombre), iso, nombre); }
  assert.equal(new Set(P.PAISES_TODOS.map((x) => x.iso)).size, P.PAISES_TODOS.length);
});
test("Puerto Rico es Puerto Rico: nunca se busca como Guatemala", () => {
  const { ctx } = app(); assert.equal(ctx.geoIso("Puerto Rico"), "PR"); assert.equal(ctx.geoIso("puerto rico "), "PR"); assert.equal(ctx.geoIso("Narnia"), "");
  assert.equal(P.isoPais("Narnia"), ""); assert.equal(P.isoPais("EE. UU."), "US");
  for (const f of ["bl-nightly/index.ts", "bl-geo/index.ts", "bl-alta/nucleo.ts"]) assert.doesNotMatch(lee("functions/" + f), /(\|\||\) :) "GT"/, f);
});
test("el buscador encuentra sin tildes, a medias y en inglés", () => {
  const b = app().ctx.BLPais.buscar; assert.equal(b("puerto")[0], "Puerto Rico"); assert.equal(b("mexi")[0], "México"); assert.equal(b("spain")[0], "España"); assert.equal(b("rico")[0], "Puerto Rico"); assert.equal(b("espa")[0], "España"); assert.equal(b("zzz").length, 0); assert.ok(b("a").length <= 8);
});
test("los principales a la vista: Centroamérica, México y Estados Unidos", () => {
  const h = app().ctx.ctryPicker("br-m1-countries", ["Guatemala", "Puerto Rico"]);
  for (const p of ["Guatemala", "El Salvador", "Honduras", "Nicaragua", "Costa Rica", "Panamá", "Belice", "México", "Estados Unidos", "Puerto Rico", "Buscar otro país"]) assert.ok(h.includes(p), p);
});
test("un país que se explora solo cuenta en Mercado; los textos y el plan siguen con los de la marca", () => {
  const { ctx, S, c, ls } = app(); c.explore = ["Puerto Rico"]; ls["bl-xctry-m1"] = "Puerto Rico"; ls["bl-ctry-m1"] = "Honduras";
  assert.equal(ctx.ctryAct(c), "Puerto Rico"); assert.match(ctx.regionBar(c), /Explorando/);
  assert.equal(ctx.inCtry(c, { country: "Puerto Rico" }), true); assert.equal(ctx.inCtry(c, { country: "Guatemala" }), false); assert.equal(ctx.inCtry(c, {}), false);
  S.view = "posts"; assert.equal(ctx.ctryAct(c), "Honduras"); assert.equal(ctx.ctryName(c), "Honduras");
  S.view = "strategy"; assert.doesNotMatch(ctx.regionBar(c), /Puerto Rico|Otro país/);
  S.view = "comp"; delete ls["bl-xctry-m1"]; ls["bl-ctry-m1"] = "all"; assert.equal(ctx.inCtry(c, { country: "Puerto Rico" }), false, "«Todos» son los países de la marca"); assert.equal(ctx.inCtry(c, { country: "Honduras" }), true);
});
test("se agrega sin permiso de nadie, y sin acceso de escritura no aparece el botón", () => {
  assert.match(app().ctx.regionBar(app().c), /data-act="xpOpen"/); const x = app({ canWrite: false }); assert.doesNotMatch(x.ctx.regionBar(x.c), /xpOpen/);
});
test("agregar un país no gasta: solo al tocar Investigar, y son dos estudios", async () => {
  const pedidos = []; const x = app({ fn: async (_f, b) => { pedidos.push(b); return RES(b); } }); x.c.explore = ["Puerto Rico"]; x.ls["bl-xctry-m1"] = "Puerto Rico";
  assert.match(x.ctx.bodyView(x.c), /aún no vende aquí[\s\S]*Investigar Puerto Rico[\s\S]*Quién compite ahí/); assert.equal(pedidos.length, 0);
  await x.ctx.A.xpGo(); assert.deepEqual(pedidos.map((b) => [b.task, b.country]), [["competencia", "Puerto Rico"], ["mercado", "Puerto Rico"]]);
  const h = x.ctx.bodyView(x.c); assert.match(h, /Competidores<\/span><b>1<\/b>/); assert.match(h, /Oportunidades<\/span><b>1<\/b>/); assert.match(h, /primera oportunidad que encontró<\/small><b>Idea PR/); assert.match(h, /Rival &lt;b&gt;/); assert.match(h, /https:\/\/a\.pr\/x/); assert.doesNotMatch(h, /javascript:/); assert.doesNotMatch(h, /<i>Uno/); assert.match(h, /Tamaño/);
  assert.match(x.ctx.viewInnovation(x.c), /Idea PR/);
});
test("si cambian de marca mientras investiga, el resultado queda en la marca que lo pidió", async () => {
  const x = app({ fn: async (_f, b) => { x.S.cid = "m2"; x.S.view = "home"; return RES(b); } }); x.S.clients.push({ id: "m2", name: "Dos", countries: ["Guatemala"] }); x.c.explore = ["Puerto Rico"]; x.ls["bl-xctry-m1"] = "Puerto Rico";
  await x.ctx.A.xpGo(); assert.deepEqual(x.guardado.map(([p, d]) => [p, d.country]), [["clients/m1/research", "Puerto Rico"], ["clients/m1/research", "Puerto Rico"]]);
});
test("los avisos internos y el costo solo los ve la directora", async () => {
  for (const admin of [false, true]) { const x = app({ admin, fn: async () => { throw { code: "failed", message: "Perplexity 500" }; } }); x.c.explore = ["Puerto Rico"]; x.ls["bl-xctry-m1"] = "Puerto Rico";
    assert.equal(/centavos/.test(x.ctx.bodyView(x.c)), admin); await x.ctx.A.xpGo(); const h = x.ctx.bodyView(x.c); assert.match(h, /No se pudo investigar/); assert.equal(/Perplexity/.test(h), admin); assert.equal(x.guardado.length, 0); }
});
test("pasarlo a los países de la marca no cambia el principal", async () => {
  const x = app(); x.c.explore = ["Puerto Rico", "España"]; await x.ctx.A.xpMio({ dataset: { v: "Puerto Rico" } });
  const d = x.guardado[0][1]; assert.deepEqual([...d.countries], ["Guatemala", "Honduras", "Puerto Rico"]); assert.equal(d.country, "Guatemala"); assert.deepEqual([...d.explore], ["España"]);
});
test("el país explorado se titula por el país, no como Competencia, y el menú lo marca solo a él", () => {
  for (const view of ["comp", "trends", "escucha"]) { const x = app({ view }); x.c.explore = ["Puerto Rico"]; assert.equal(x.ctx.xpMenu(), "");
    x.ls["bl-xctry-m1"] = "Puerto Rico"; const h = x.ctx.bodyView(x.c); assert.match(h, /<h1>Mercado en Puerto Rico<\/h1>/); assert.doesNotMatch(h, /<h1>(Competencia|Tendencias|Social)/); assert.match(x.ctx.xpMenu(), /data-x="1" aria-current="page">🇵🇷 Puerto Rico/); }
  const g = app({ view: "geo" }); g.c.explore = ["Puerto Rico"]; g.ls["bl-xctry-m1"] = "Puerto Rico"; assert.equal(g.ctx.xpMenu(), ""); assert.equal(g.ctx.ctryAct(g.c), "Puerto Rico");
});
test("las siluetas están completas: solo faltan archipiélagos y territorios mínimos, que muestran su bandera", () => {
  const G = JSON.parse(lee("app/data/mundo/siluetas.json")), sin = P.PAISES_TODOS.filter((x) => !G[x.iso]);
  assert.ok(sin.length <= 20, sin.map((x) => x.nombre).join()); for (const k of "GT SV HN NI CR PA BZ MX US PR DO CU CO ES AU MY".split(" ")) assert.ok(G[k], k);
  for (const [k, [w, h, d, c]] of Object.entries(G)) { assert.ok(w > 0 && h > 0 && /^M[-\d]/.test(d) && !/NaN/.test(d), k); assert.ok(c.every(([n, x, y]) => n && x >= 0 && x <= w && y >= 0 && y <= h), k); }
});
