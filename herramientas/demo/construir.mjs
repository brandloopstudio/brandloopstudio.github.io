// Arma la VERSIÓN DE PRUEBA de Brandloop en ./demo a partir de ./app.
// Uso (desde la raíz del repo):  node herramientas/demo/construir.mjs
// Qué hace:
//  - Copia app/index.html, app/oficina.html, app/composicion.json y app/m/ a demo/.
//  - En demo/index.html cambia SOLO la capa de datos (supabase-js + el shim de Supabase) por
//    datos.js (datos de ejemplo) + shim.js (almacén en el navegador). El resto del código es idéntico a la app.
//  - demo/ no tiene llaves ni datos reales y no llama a Supabase.
// Volver a correrlo después de cada cambio en app/ deja la demo al día.
import {readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, readdirSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, "..", "..");
const APP = join(RAIZ, "app");
const OUT = join(RAIZ, process.env.DEMO_OUT || "demo"); // DEMO_OUT=demo-x arma otra copia para probar sin pisar demo/

const html = readFileSync(join(APP, "index.html"), "utf8");
// datos de ejemplo extra por módulo (herramientas/demo/extras/*.js): amplían BL_DEMO_SEED antes del shim
const EXTRAS = existsSync(join(AQUI, "extras")) ? readdirSync(join(AQUI, "extras")).filter(f => f.endsWith(".js")).sort() : [];
const ini = html.indexOf('<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js');
const finMarca = 'console.error("BL shim",e)}</script>';
const fin = html.indexOf(finMarca);
if (ini < 0 || fin < 0 || fin < ini) throw new Error("No encontré la capa de datos (supabase-js / BL shim) en app/index.html; revisa los marcadores.");
const capa = html.slice(ini, fin + finMarca.length);
if (!/window\.claude=\{use:/.test(capa)) throw new Error("La capa encontrada no define window.claude; revisa los marcadores.");

let demo = html.slice(0, ini) +
  '<script src="datos.js"></script>\n' + EXTRAS.map(f=>'<script src="extras/'+f+'"></script>\n').join('') + '<script src="shim.js"></script>' +
  html.slice(fin + finMarca.length);
demo = demo.replace("<title>Brandloop</title>", '<title>Brandloop · versión de prueba</title>\n<meta name="claude:search" content="Versión de prueba de Brandloop, una plataforma de marketing para agencias con varias marcas. Se entra como directora o como cliente y se recorren el plan, la parrilla de contenidos, la pauta, la competencia, la escucha social y la oficina de agentes con datos de ejemplo.">\n<meta name="robots" content="noindex,nofollow">');

// En la vista previa de claude.ai el propio visor define window.claude; la demo usa window.BL_CLAUDE para no chocar
const ARRANQUE = "const C=window.claude;";
if (!demo.includes(ARRANQUE)) throw new Error("No encontré el arranque (const C=window.claude;) en app/index.html.");
demo = demo.replace(ARRANQUE, "const C=window.BL_CLAUDE||window.claude;");

// En la demo los datos de ejemplo se cifran al entrar: ese aviso solo confunde
demo = demo.replace('if(n)toast(n+" documentos nuevos cifrados")', "if(n&&0)toast('')");

// Comprobaciones: nada del servidor real en la capa de datos de la demo
if (/BL_SB_KEY='eyJ/.test(demo)) throw new Error("Quedó la llave pública de Supabase en la demo.");
if (demo.includes("supabase-js@")) throw new Error("Quedó supabase-js en la demo.");

if (existsSync(OUT)) rmSync(OUT, {recursive: true, force: true});
mkdirSync(OUT, {recursive: true});
writeFileSync(join(OUT, "index.html"), demo);
cpSync(join(APP, "oficina.html"), join(OUT, "oficina.html"));
cpSync(join(APP, "oficina-nueva.html"), join(OUT, "oficina-nueva.html"));
if (existsSync(join(APP, "inicio.html"))) cpSync(join(APP, "inicio.html"), join(OUT, "inicio.html"));
// la oficina: personajes, cuarto, sonidos y voces cortas
if (existsSync(join(APP, "oficina"))) cpSync(join(APP, "oficina"), join(OUT, "oficina"), {recursive: true});
if (existsSync(join(APP, "vendor"))) cpSync(join(APP, "vendor"), join(OUT, "vendor"), {recursive: true});
if (existsSync(join(APP, "vistas"))) cpSync(join(APP, "vistas"), join(OUT, "vistas"), {recursive: true});
if (EXTRAS.length) cpSync(join(AQUI, "extras"), join(OUT, "extras"), {recursive: true});
if (existsSync(join(APP, "img"))) cpSync(join(APP, "img"), join(OUT, "img"), {recursive: true});
// app/data/: perfiles y publicaciones reales tomados de las redes públicas de cada marca (vista del feed, parrilla)
if (existsSync(join(APP, "data"))) cpSync(join(APP, "data"), join(OUT, "data"), {recursive: true});
// los .js y .json que la app carga a su lado (Loopi, Conexiones, Feed, reglas de composición)
for (const f of readdirSync(APP)) if (/\.(js|json)$/.test(f)) cpSync(join(APP, f), join(OUT, f));
// m/: imágenes de agentes y maquetas; las mascotas de marcas reales (masc*) no se copian; Loop (mascbrandloop) sí, porque dirige a toda marca sin mascota
cpSync(join(APP, "m"), join(OUT, "m"), {recursive: true, filter: (src) => !/[\\/]masc(?!brandloop)[^\\/]*$/.test(src)});
cpSync(join(AQUI, "shim.js"), join(OUT, "shim.js"));
cpSync(join(AQUI, "datos.js"), join(OUT, "datos.js"));
writeFileSync(join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
writeFileSync(join(OUT, "LEEME.md"), readFileSync(join(AQUI, "LEEME.md"), "utf8"));
console.log("Demo armada en " + (process.env.DEMO_OUT || "demo") + "/ (" + Math.round(demo.length / 1024) + " KB de index.html).");
