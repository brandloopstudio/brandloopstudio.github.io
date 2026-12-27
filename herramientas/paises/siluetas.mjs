// Siluetas de los países para «Mercado en …» y el buscador. Uso (desde la raíz):
//   node herramientas/paises/siluetas.mjs <carpeta>/countries-10m.json
// El archivo sale del paquete world-atlas 2.0.2 (Natural Earth 1:10m, dominio público). Escribe app/data/mundo/siluetas.json:
//   { PR: [ancho, alto, "trazo SVG", [[ciudad, x, y], …]] }
// Cada silueta es la parte principal del país: las islas o territorios muy lejanos no se dibujan (Hawái, Canarias, Galápagos…).
import { readFileSync, writeFileSync } from "node:fs";
const T = JSON.parse(readFileSync(process.argv[2], "utf8")), L = JSON.parse(readFileSync("app/data/mundo/lugares.json", "utf8"));
const lista = [...readFileSync("app/vistas/paises-lista.js", "utf8").matchAll(/^\["([A-Z]{2})","([^"]+)"/gm)].map((m) => m[1]);
const LADO = 600, PUNTOS = 170;
const { scale: [kx, ky], translate: [tx, ty] } = T.transform;
const arcos = T.arcs.map((a) => { let x = 0, y = 0; return a.map((p) => { x += p[0]; y += p[1]; return [x * kx + tx, y * ky + ty]; }); });
const anillo = (ids) => { const P = []; for (const i of ids) { const a = i >= 0 ? arcos[i] : [...arcos[~i]].reverse(); P.push(...(P.length ? a.slice(1) : a)); } return P; };
const polis = (g) => (g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []).map((p) => anillo(p[0]));
const area = (P) => { let s = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) s += (P[j][0] - P[i][0]) * (P[j][1] + P[i][1]); return Math.abs(s / 2); };
const caja = (P) => P.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [1e9, 1e9, -1e9, -1e9]);
const junta = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const hueco = (a, b) => Math.hypot(Math.max(0, b[0] - a[2], a[0] - b[2]), Math.max(0, b[1] - a[3], a[1] - b[3]));
const diag = (b) => Math.hypot(b[2] - b[0], b[3] - b[1]);
// Visvalingam: quita primero los puntos que menos cambian la forma
function simple(P, min) { P = P.slice(0, -1); const ar = (i) => { const n = P.length, a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; return Math.abs((a[0] - c[0]) * (b[1] - a[1]) - (a[0] - b[0]) * (c[1] - a[1])) / 2; };
  while (P.length > 4) { let m = 1e9, k = -1; for (let i = 0; i < P.length; i++) { const v = ar(i); if (v < m) { m = v; k = i; } } if (m > min) break; P.splice(k, 1); } return P; }

const porNum = new Map(); for (const g of T.objects.countries.geometries) if (g.id) { const n = String(+g.id); porNum.set(n, [...(porNum.get(n) || []), ...polis(g)]); } // Australia trae sus islotes aparte con el mismo número
const FR = porNum.get("250"), ULTRAMAR = { GP: [-61.5, 16.2], MQ: [-61, 14.6], GF: [-53, 4], RE: [55.5, -21.1], YT: [45.15, -12.8] };
const lejos = (P, [x, y]) => { const b = caja(P); return Math.hypot((b[0] + b[2]) / 2 - x, (b[1] + b[3]) / 2 - y); };
const LEJOS = { MY: .9, FJ: .6, PR: .2 }, NOMBRE = { XK: "Kosovo" }, out = {}, sin = [];
for (const k of lista) {
  let G = null;
  if (ULTRAMAR[k]) G = FR.filter((P) => lejos(P, ULTRAMAR[k]) < (k === "GF" ? 3 : 1));
  else { const g = L.paises[k] ? porNum.get(String(+L.paises[k][1])) : null; G = g ? g : NOMBRE[k] ? polis(T.objects.countries.geometries.find((x) => x.properties.name === NOMBRE[k]) || {}) : []; }
  if (!G.length) { sin.push(k); continue; }
  const b0 = G.map(caja).reduce(junta); if (b0[2] - b0[0] > 180) G = G.map((P) => P.map(([x, y]) => [x < 0 ? x + 360 : x, y]));
  G = G.map((P) => ({ P, a: area(P), b: caja(P) })).sort((x, y) => y.a - x.a);
  if (k === "US") G = G.filter((g) => g.b[0] > 230 && g.b[1] > 24); // sin Alaska ni Hawái
  let dentro = [G[0]], B = G[0].b, resto = G.slice(1), cambio = true;
  while (cambio) { cambio = false; for (const g of [...resto]) if (hueco(B, g.b) < (LEJOS[k] || .3) * diag(B)) { dentro.push(g); B = junta(B, g.b); resto.splice(resto.indexOf(g), 1); cambio = true; } }
  const total = dentro.reduce((s, g) => s + g.a, 0); if (!total || total < .55 * G.reduce((s, g) => s + g.a, 0)) { sin.push(k); continue; } // archipiélagos donde una isla no es el país: se usa la bandera
  dentro = dentro.filter((g, i) => !i || g.a > total * .0012).slice(0, 45);
  B = dentro.map((g) => g.b).reduce(junta);
  const c = Math.cos((B[1] + B[3]) / 2 * Math.PI / 180), e = LADO / Math.max((B[2] - B[0]) * c, B[3] - B[1]), pr = ([x, y]) => [(x - B[0]) * c * e, (B[3] - y) * e];
  const cerca = (P) => { const o = [P[0]]; for (const q of P.slice(1, -1)) if (Math.hypot(q[0] - o.at(-1)[0], q[1] - o.at(-1)[1]) > .9) o.push(q); return o.length > 3 ? [...o, P[0]] : P; };
  let min = .3, S = dentro.map((g) => cerca(g.P.map(pr)));
  do { S = S.map((P) => [...simple(P, min)]).map((P) => [...P, P[0]]); min *= 1.6; } while (S.reduce((s, P) => s + P.length, 0) > PUNTOS + 8 * S.length);
  const d = S.map((P) => { const Q = P.slice(0, -1).map(([x, y]) => [Math.round(x), Math.round(y)]); let r = `M${Q[0][0]} ${Q[0][1]}l`; for (let i = 1; i < Q.length; i++) { const dx = Q[i][0] - Q[i - 1][0], dy = Q[i][1] - Q[i - 1][1]; if (dx || dy) r += (i > 1 && dx >= 0 ? " " : "") + dx + (dy >= 0 ? " " : "") + dy; } return r + "z"; }).join("");
  const W = Math.round((B[2] - B[0]) * c * e), H = Math.round((B[3] - B[1]) * e), ciu = [];
  for (const [nom, lo, la] of (L.ciudades[k] || []).slice(0, 12)) { const [x, y] = pr([b0[2] - b0[0] > 180 && lo < 0 ? lo + 360 : lo, la]).map(Math.round); if (x < 0 || y < 0 || x > W || y > H) continue; if (ciu.some((q) => Math.hypot(q[1] - x, q[2] - y) < 130 || Math.abs(q[2] - y) < 46 && Math.abs(q[1] - x) < 260)) continue; ciu.push([nom.split("|")[0].replace(/ de (Zaragoza|Los Aldama|Lerdo)$/, ""), x, y]); if (ciu.length === 3) break; }
  out[k] = [W, H, d, ciu];
}
writeFileSync("app/data/mundo/siluetas.json", "{\n" + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v)).join(",\n") + "\n}\n");
console.log(Object.keys(out).length + " siluetas; sin silueta:", sin.join(" ") || "ninguna");
