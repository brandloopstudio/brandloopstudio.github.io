// Lista única de países para la app y el servidor. Uso (desde la raíz): node herramientas/paises/generar.mjs
// Sale de app/data/mundo/lugares.json (Natural Earth, dominio público) más los territorios habitados que ahí faltan.
// Escribe app/vistas/paises-lista.js (la app) y functions/_shared/paises.ts (las funciones). No editar esos dos a mano.
import { readFileSync, writeFileSync } from "node:fs";
const P = JSON.parse(readFileSync("app/data/mundo/lugares.json", "utf8")).paises;
const es = new Intl.DisplayNames(["es"], { type: "region" }), en = new Intl.DisplayNames(["en"], { type: "region" });
const FUERA = new Set("AQ BV HM TF GS UM IO CP AC DG EA IC TA CQ PN SJ".split(" ")); // sin población estable o no son un país aparte
const EXTRA = { GF: "Sudamérica", GP: "Caribe", MQ: "Caribe", RE: "África", YT: "África", BQ: "Caribe", GI: "Europa", XK: "Europa", TV: "Oceanía", CC: "Oceanía", CX: "Oceanía", TK: "Oceanía" };
const NOMBRE = { US: "Estados Unidos", MM: "Myanmar", BQ: "Caribe Neerlandés", CC: "Islas Cocos", FM: "Micronesia", SA: "Arabia Saudita", HK: "Hong Kong", MO: "Macao", PS: "Palestina", SX: "Sint Maarten", TW: "Taiwán", SZ: "Esuatini", VI: "Islas Vírgenes de EE. UU." };
const ALIAS = { US: ["EE. UU.", "EEUU", "EUA", "USA", "Estados Unidos de América"], GB: ["Inglaterra", "Gran Bretaña", "Escocia", "UK"], NL: ["Holanda"], CZ: ["República Checa"], CI: ["Costa de Marfil"], MM: ["Birmania"], SZ: ["Suazilandia"], DO: ["Dominicana", "Rep. Dominicana", "RD"], KR: ["Corea"], AE: ["Emiratos", "Dubái"], SV: ["Salvador"], PR: ["Borinquen"], CR: ["CR"], MX: ["Méjico"], TR: ["Turkey"], CV: ["Cape Verde"], SA: ["Arabia Saudí"], PS: ["Territorios Palestinos"], CD: ["Congo Kinshasa"], CG: ["Congo", "Congo Brazzaville"] };
const REG = { US: "Norteamérica", CA: "Norteamérica", MX: "Norteamérica", GT: "Centroamérica", GL: "Norteamérica", BM: "Norteamérica", MV: "Asia", MU: "África", SC: "África", SH: "África", CY: "Europa" };
const n = (x) => String(x || "").split(/[(,;]/)[0].normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
const PRIMERO = "GT SV HN NI CR PA BZ MX US".split(" ");
const filas = [...new Set([...PRIMERO, ...Object.keys(P), ...Object.keys(EXTRA)])].filter((k) => /^[A-Z]{2}$/.test(k) && !FUERA.has(k)).map((k) => {
  const nombre = NOMBRE[k] || (P[k] ? P[k][0] : es.of(k)), region = REG[k] || EXTRA[k] || P[k][4];
  const al = [...new Map([...(ALIAS[k] || []), en.of(k), es.of(k), P[k] && P[k][0]].filter((x) => x && n(x) !== n(nombre)).map((x) => [n(x), x.replace(/ \(.*\)$/, "")])).values()];
  return [k, nombre, region, al];
});
const cab = filas.slice(0, PRIMERO.length), resto = filas.slice(PRIMERO.length).sort((a, b) => a[1].localeCompare(b[1], "es"));
const L = [...cab, ...resto], visto = new Map();
for (const [k, nom] of L) { const c = n(nom); if (visto.has(c)) throw new Error(`Dos países se llaman «${nom}»: ${visto.get(c)} y ${k}`); visto.set(c, k); }
for (const f of L) f[3] = f[3].filter((x) => { const c = n(x); if (visto.has(c) && visto.get(c) !== f[0]) return false; visto.set(c, f[0]); return true; }); // un alias que ya es de otro país no se usa

const aviso = "// Generado por herramientas/paises/generar.mjs. No editar a mano.\n";
writeFileSync("app/vistas/paises-lista.js", aviso + "/* [código, nombre, región, otras formas de llamarlo] */\nwindow.BL_PAISES=[\n" + L.map((x) => JSON.stringify(x)).join(",\n") + "\n];\n");
writeFileSync("functions/_shared/paises.ts", aviso + `// Países del mundo para las funciones: código ISO, nombre en español y otras formas de llamarlo.
const L: [string, string, string[]][] = [
${L.map(([k, nom, , al]) => "  " + JSON.stringify([k, nom, al])).join(",\n")},
];
/** nombre sin tildes, sin lo que vaya después de una coma o un paréntesis, en minúsculas */
export const normPais = (x: unknown) => String(x ?? "").split(/[(,;]/)[0].normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").trim().toLowerCase();
const M = new Map<string, { iso: string; nombre: string }>();
for (const [iso, nombre, otros] of L) for (const x of [nombre, ...otros]) M.set(normPais(x), { iso, nombre });
/** {iso, nombre} de un país escrito de cualquiera de sus formas; null si no se reconoce (nunca se cambia por otro país) */
export const paisInfo = (x: unknown) => M.get(normPais(x)) || null;
export const isoPais = (x: unknown) => paisInfo(x)?.iso || "";
export const PAISES_TODOS = L.map(([iso, nombre]) => ({ iso, nombre }));
`);
console.log(L.length + " países");
