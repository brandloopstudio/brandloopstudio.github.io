// Prueba del logo en «Nuevo cliente»: el campo sale, es obligatorio y la vista de la rueda usa el logo.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../app/index.html", import.meta.url), "utf8");
const trozo = (ini, fin) => { const i = html.indexOf(ini); const j = html.indexOf(fin, i); assert.ok(i > 0 && j > i, "no está " + ini); return html.slice(i, j); };
const codigo = [trozo("function onColor(hex)", "\n"), trozo("function logoFor(c,onDark)", "\n"), trozo("/* ---------- logo al crear un cliente nuevo ---------- */", "function ncLogoScan")].join("\n");
const armar = (S) => {
  const esc = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  return new Function("S", "esc", "ic", codigo + "; return {ncLogoBlock, ncDiscHTML};")(S, esc, () => "<svg></svg>");
};
test("sin logo: zona para subir, marcado como obligatorio", () => {
  const out = armar({ drafts: {}, assets: {} }).ncLogoBlock();
  assert.match(out, /Obligatorio/);
  assert.match(out, /id="nc-logo-in"/);
  assert.match(out, /Así se verá en la rueda de marcas/);
});
test("aviso cuando se intenta crear sin logo", () => {
  const out = armar({ drafts: {}, assets: {}, ncLogoErr: true }).ncLogoBlock();
  assert.match(out, /nc-logo err/);
  assert.match(out, /role="alert"/);
});
test("con logo: vista previa y la rueda lo pone en blanco sobre un color oscuro", () => {
  const f = armar({ drafts: { "nc-logo": "https://x/logo.png", "nc-color": "#123456" }, assets: {}, ncLogo: { name: "logo.png", transp: true } });
  assert.match(f.ncLogoBlock(), /Fondo transparente/);
  assert.match(f.ncDiscHTML(), /src="https:\/\/x\/logo.png"[^>]*brightness\(0\) invert\(1\)/);
});
test("con versión en blanco: la rueda la usa sin filtro", () => {
  const d = armar({ drafts: { "nc-logo": "https://x/a.png", "nc-logo-dark": "https://x/b.png", "nc-color": "#123456" }, assets: {} }).ncDiscHTML();
  assert.match(d, /src="https:\/\/x\/b.png" alt="" style=""/);
});
test("al crear el cliente se guardan logoUrl y logoOnDark y se pide el logo", () => {
  const f = trozo("client:async()=>{", "escCfg:async");
  assert.match(f, /S\.assets&&!d\["nc-logo"\]/);
  assert.match(f, /logoUrl:d\["nc-logo"\]/);
  assert.match(f, /logoOnDark:d\["nc-logo-dark"\]/);
});
