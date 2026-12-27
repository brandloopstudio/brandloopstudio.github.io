// La versión de prueba (demo/) se arma desde app/ y no debe llevar nada del servidor real.
import {test} from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {readFileSync, readdirSync} from "node:fs";

test("demo: se arma sin supabase-js, sin llave y con la capa de datos de ejemplo", () => {
  execFileSync(process.execPath, ["herramientas/demo/construir.mjs"], {stdio: "pipe"});
  const html = readFileSync("demo/index.html", "utf8");
  assert.ok(!html.includes("supabase-js@"), "quedó supabase-js");
  assert.ok(!/BL_SB_KEY='eyJ/.test(html), "quedó la llave pública");
  assert.ok(html.includes('<script src="datos.js"></script>') && html.includes('<script src="shim.js"></script>'));
  const shim = readFileSync("demo/shim.js", "utf8");
  assert.ok(!/uejlnwahphvzdghroyzm/.test(shim + readFileSync("demo/datos.js", "utf8")), "la capa demo menciona el proyecto real");
  assert.ok(!readdirSync("demo/m").some(f => f.startsWith("masc") && !f.startsWith("mascbrandloop")), "se copiaron mascotas de marcas reales");
});
