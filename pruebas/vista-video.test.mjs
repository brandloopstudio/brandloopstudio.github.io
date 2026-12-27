// Prueba de la vista «Editor de video»: arma la pantalla en cada estado y revisa lo que ve la marca y lo que ve la directora.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const codigo = readFileSync(new URL("../app/vistas/video.js", import.meta.url), "utf8");
const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const espera = (ms = 20) => new Promise((r) => setTimeout(r, ms));
function armar({ admin = false, fn }) {
  const S = { view: "video", cid: "m1", canWrite: true, db: { collection: () => ({ get: async () => ({ docs: [] }) }), doc: () => ({ set: async () => {} }) } };
  const c = { id: "m1", name: "Café <b>Volcán</b>", color: "#14284B", palette: [{ hex: "#14284B" }, { hex: "#C9A45C" }] };
  const caja = { innerHTML: "" };
  const document = { hidden: false, activeElement: null, addEventListener() {}, querySelector: () => null, head: { appendChild() {} }, createElement: () => ({}), getElementById: (id) => (id === "vd" ? caja : id === "vd-css" ? {} : null) };
  const window = { BL_FN: async (_n, b) => fn(b), BLUP: { pill: (o) => `<pill ${o.disabled ? "cerrada" : "abierta"}>` } };
  const A = {}; const G = [["social", "Contenido", "posts", [["subir", "Subir post"], ["feed", "Vista del feed"]]]];
  new Function("S", "bodyView", "esc", "ofAdm", "brandPal", "client", "ic", "toast", "A", "GROUPS_ALL", "document", "window", "matchMedia", "scrollTo", "URL", codigo)(S, () => "otra", esc, () => admin, (x) => x.palette, () => c, () => "", () => {}, A, G, document, window, () => ({ matches: true }), () => {}, { createObjectURL: () => "blob:x", revokeObjectURL() {} });
  return { S, c, A, G, caja, window, VD: window.BL_VIDEO, ver: () => window.viewVideo(c) };
}
const cupo = { usados: 0, tope: 2, quedan: 2, periodo: "mes", renueva: Date.UTC(2027, 0, 1, 6) };
test("al subir: tres estilos con «Con todo» elegido, cupo y nombre de la marca sin inyección", async () => {
  const x = armar({ fn: () => ({ list: [], cupo, estilo: "collage", abierto: true }) }); x.ver(); await espera();
  const h = x.caja.innerHTML; assert.match(h, /videos disponibles/); assert.match(h, /aria-checked="true" data-act="vdEstilo" data-v="collage"/); assert.match(h, /data-v="cine"/); assert.match(h, /data-v="limpio"/);
  assert.match(h, /<pill abierta>/); assert.doesNotMatch(h, /<b>Volcán/); assert.doesNotMatch(h, /Solo lo ves tú|Ajustes para todas|Claude|Anthropic/);
  assert.deepEqual(x.G[0][3].map((i) => i[0]), ["subir", "video", "feed"]);
});
test("estilo fijo: sale elegido, se cambia, se quita y si falla vuelve al anterior", async () => {
  const pedidos = []; let falla = false; const x = armar({ fn: (b) => { pedidos.push(b); if (b.mode === "estilo" && falla) throw { code: "failed" }; return { list: [], cupo, estilo: "collage", fijo: "limpio", abierto: true }; } }); x.ver(); await espera();
  assert.equal(x.VD.estilo, "limpio"); assert.match(x.caja.innerHTML, /Limpio es el estilo fijo/); assert.doesNotMatch(x.caja.innerHTML, /<b>Volcán/);
  x.A.vdEstilo({ dataset: { v: "cine" } }); assert.match(x.caja.innerHTML, /es Limpio\. Este video saldrá en Intermedio/);
  await x.A.vdFijo({ dataset: { v: "cine" } }); assert.deepEqual([pedidos.at(-1).mode, pedidos.at(-1).cid, pedidos.at(-1).estilo], ["estilo", "m1", "cine"]); assert.match(x.caja.innerHTML, /Intermedio es el estilo fijo/);
  falla = true; await x.A.vdFijo({ dataset: { v: "" } }); assert.equal(x.VD.r.fijo, "cine");
});
test("sin máquina conectada: la marca no recibe avisos internos y la directora sí", async () => {
  const fn = () => ({ list: [] }); const m = armar({ fn }); m.ver(); await espera(); assert.match(m.caja.innerHTML, /<pill cerrada>/); assert.doesNotMatch(m.caja.innerHTML, /máquina/);
  const d = armar({ admin: true, fn }); d.ver(); await espera(); assert.match(d.caja.innerHTML, /falta conectar la máquina/);
});
test("sin cupo se cierra la subida y dice cuándo se renueva", async () => {
  const x = armar({ fn: () => ({ list: [], cupo: { ...cupo, quedan: 0, usados: 2 }, estilo: "collage", abierto: true }) }); x.ver(); await espera(); assert.match(x.caja.innerHTML, /Ya usaste los videos de este mes/); assert.match(x.caja.innerHTML, /<pill cerrada>/);
});
test("editando: solo muestra el avance que mandó el servidor", async () => {
  const det = { id: "v1", status: "editando", estilo: "collage", original: "https://x/o.mp4", avance: { paso: "recortar", pct: 0.5, original: 20, palabras: [{ w: "Hola", s: 0.2 }, { w: "Guatemala", s: 0.9, k: 1 }], cortes: [[0, 8], [10, 20]] } };
  const x = armar({ fn: (b) => (b.mode === "detalle" ? det : { list: [{ id: "v1", status: "editando", name: "v" }], cupo, estilo: "collage", abierto: true }) }); x.ver(); await espera(); clearTimeout(x.VD.t);
  const h = x.caja.innerHTML; assert.equal((h.match(/<li class="ok">/g) || []).length, 4); assert.match(h, /class="on" aria-current="step"/); assert.match(h, /50 %/); assert.match(h, /2 s de silencio fuera/); assert.match(h, /class="k">Guatemala/); assert.doesNotMatch(h, /Tu video está listo/);
  assert.match(h, /aria-valuenow="32"/);
});
test("listo: original y editado juntos, descarga, texto y cambios limitados", async () => {
  const det = { id: "v1", status: "listo", estilo: "cine", original: "https://x/o.mp4", final: "https://x/f.mp4", caption: "Hola", hashtags: ["Uno"], postId: "video-v1", cambios: 1, avance: { original: 10, final: 9, palabras: [{ w: "Hola", s: 0 }], escenas: [{ t: "gancho", i: 0, f: 7, g: ["Hola"] }, { t: "cierre", i: 7, f: 9, g: [] }] } };
  const x = armar({ fn: (b) => (b.mode === "detalle" ? det : { list: [], cupo, estilo: "collage", abierto: true }) }); x.ver(); await espera(); x.A.vdAbre({ dataset: { v: "v1" } }); await espera();
  let h = x.caja.innerHTML; assert.match(h, /Tu video está listo/); assert.match(h, /vd-ori/); assert.match(h, /vd-fin/); assert.match(h, /download=/); assert.match(h, /queda 1 ronda/); assert.match(h, /#Uno/);
  det.cambios = 0; x.A.vdAbre({ dataset: { v: "v1" } }); await espera(); assert.match(x.caja.innerHTML, /Ya usaste los cambios/);
});
test("los ajustes solo los ve la directora", async () => {
  const x = armar({ admin: true, fn: () => ({ list: [], cupo, estilo: "collage", abierto: true, editor: true, ajustes: { porCuenta: 2, periodo: "mes", cambios: 1, estilo: "collage" } }) }); x.ver(); await espera(); assert.match(x.caja.innerHTML, /Ajustes para todas las marcas/); assert.match(x.caja.innerHTML, /data-k="porCuenta" data-d="1"/);
});
test("la directora edita en su computadora; la marca no se entera", async () => {
  const fn = () => ({ list: [], cupo, estilo: "collage", abierto: false, nav: true, ajustes: { porCuenta: 2, periodo: "mes", cambios: 1, estilo: "collage" } });
  const d = armar({ admin: true, fn }); d.ver(); await espera(); let h = d.caja.innerHTML; assert.match(h, /<pill abierta>/); assert.match(h, /se edita en esta computadora/); assert.match(h, /90 segundos/); assert.doesNotMatch(h, /videos disponibles|falta conectar/);
  const m = armar({ fn }); m.ver(); await espera(); assert.match(m.caja.innerHTML, /<pill cerrada>/); assert.doesNotMatch(m.caja.innerHTML, /computadora/);
});
test("prueba en la computadora: al terminar se acepta o se rechaza y se quita", async () => {
  const pedidos = []; const x = armar({ admin: true, fn: (b) => { pedidos.push(b); return { list: [], cupo, estilo: "collage", nav: true }; } }); x.ver(); await espera();
  Object.assign(x.VD, { sel: "aqui", f: { url: "blob:o", file: { name: "a.mp4", size: 1 } }, det: { id: "aqui", aqui: 1, prueba: "p1", status: "listo", estilo: "collage", name: "Mi prueba", original: "blob:o", final: "blob:f", poster: "", informe: { tiempos: { total: 130000 } }, avance: { original: 10, final: 9, palabras: [{ w: "Hola", s: 0 }], escenas: [{ t: "gancho", i: 0, f: 9, g: ["Hola"] }] } } });
  let h = x.ver(); assert.match(h, /2 min 10 s/); assert.match(h, /download="Mi prueba\.mp4"/); assert.match(h, /data-v="aceptado"/); assert.match(h, /data-v="rechazado"/); assert.match(h, /Guardar el video/); assert.doesNotMatch(h, /parrilla|rondas de cambios/);
  x.VD.cam.txt = "más zoom"; x.A.vdDecide({ dataset: { v: "rechazado" } }); await espera(); assert.equal(x.VD.det, null); assert.equal(x.VD.f, null); const f = pedidos.find((p) => p.mode === "nav-fin"); assert.deepEqual([f.id, f.que, f.nota], ["p1", "rechazado", "más zoom"]);
});
test("logo: se ve el de la marca, un archivo llamado logo entra como logo y no como foto, y los avisos del motor se muestran", async () => {
  const x = armar({ admin: true, fn: () => ({ list: [], cupo, estilo: "collage", nav: true }) }); x.ver(); await espera(); assert.match(x.caja.innerHTML, /no tiene logo guardado/); assert.match(x.caja.innerHTML, /id="vd-lo"/);
  x.c.logoOnDark = "https://x/blanco.png"; x.ver(); await espera(); x.VD.marca = [{ url: "https://x/a.png", name: "Logo nuevo.png" }, { url: "https://x/b.png", name: "local.png" }];
  x.A.vdMarca({ dataset: { i: "0" } }); assert.equal(x.VD.logo.url, "https://x/a.png"); assert.equal(x.VD.fotos.length, 0); assert.match(x.caja.innerHTML, /Volver al de la marca/); x.A.vdMarca({ dataset: { i: "1" } }); assert.equal(x.VD.fotos.length, 1); x.A.vdSinLogo(); assert.equal(x.VD.logo, null); assert.match(x.caja.innerHTML, /blanco\.png/);
  x.VD.sel = "aqui"; x.VD.det = { id: "aqui", aqui: 1, status: "listo", estilo: "collage", final: "blob:f", avisos: ["No se pudo leer el <logo>"], avance: {} }; assert.match(x.ver(), /class="vd-ojo"[^>]*><p>No se pudo leer el &lt;logo&gt;/);
});
