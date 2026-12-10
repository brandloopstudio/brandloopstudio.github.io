// Brandloop · bl-intake: saca del envío del formulario los datos que el plan por producto necesita
// (países, moneda, productos, redes y modo de llenado). Antes solo se guardaba la lista de respuestas en texto.
// Toma primero los campos con forma (formulario versión 3 en adelante) y, si faltan, los lee de las respuestas.
// No deduce nada: lo que no viene en el envío queda vacío.

const limpio = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
type Resp = { g: string; p: string; r: string | string[] };
export type Producto = { nombre: string; categoria: string; mas_ganancia: boolean; mas_dificil: boolean; valor: string; valor_no_sabe: boolean };
export type Estructura = { paises: string[]; moneda: string; productos: Producto[]; redes: string[]; modo: "agencia" | "marca" | "" };

const lista = (r: unknown) => (Array.isArray(r) ? r : r ? [r] : []).map((x) => limpio(x, 300)).filter(Boolean);
const esUrl = (u: string) => /^https?:\/\/[^\s/]+\.[^\s]+/.test(u);
const MONEDA = /^[A-Z]{3}$/;

// deno-lint-ignore no-explicit-any
export function estructura(d: any, respuestas: Resp[]): Estructura {
  const de = (g: string, p: RegExp) => respuestas.filter((x) => x.g === g && p.test(x.p));
  // países: el primero es el principal
  let paises = lista(d?.paises).slice(0, 12);
  if (!paises.length) paises = de("La empresa", /^Países/).flatMap((x) => lista(x.r)).slice(0, 12);
  // moneda: código ISO de tres letras
  // (se compara el texto entero: «quetzales» no es «QUE»)
  let moneda = limpio(d?.moneda, 10).toUpperCase();
  if (!MONEDA.test(moneda)) moneda = limpio(de("La empresa", /^Moneda$/)[0]?.r, 10).toUpperCase();
  if (!MONEDA.test(moneda)) moneda = "";
  // productos: con forma, o de las respuestas «Qué vende» ([nombre, "Categoría: …", "Es el que más ganancia deja", …])
  // deno-lint-ignore no-explicit-any
  let productos: Producto[] = (Array.isArray(d?.productos) ? d.productos : []).filter((p: any) => limpio(p?.nombre, 120)).slice(0, 30).map((p: any) => ({
    nombre: limpio(p.nombre, 120), categoria: limpio(p.cat ?? p.categoria, 80), mas_ganancia: p.gana === true || p.mas_ganancia === true,
    mas_dificil: p.dificil === true || p.mas_dificil === true, valor: limpio(p.valor, 40), valor_no_sabe: p.nose === true || p.valor_no_sabe === true,
  }));
  if (!productos.length) productos = de("Qué vende", /./).map((x) => {
    const l = lista(x.r);
    const cat = l.find((s) => /^Categoría:/i.test(s));
    const val = l.find((s) => /^[^:]{1,40}: [A-Z]{3} /.test(s));
    return { nombre: l[0] || "", categoria: cat ? cat.replace(/^Categoría:\s*/i, "") : "", mas_ganancia: l.some((s) => /más ganancia/i.test(s)),
      mas_dificil: l.some((s) => /más cuesta vender/i.test(s)), valor: val ? val.replace(/^[^:]+:\s*[A-Z]{3}\s*/, "") : "", valor_no_sabe: l.some((s) => /varía o no lo sabe/i.test(s)) };
  }).filter((p) => p.nombre).slice(0, 30);
  // redes: enlaces del envío (con forma o en las respuestas del grupo «Redes»)
  const r0 = d?.redes && typeof d.redes === "object" ? Object.values(d.redes) : [];
  const redes = [...new Set([...lista(r0), ...de("Redes", /./).flatMap((x) => lista(x.r))].map((u) => (/^www\./.test(u) ? "https://" + u : u)).filter(esUrl))].slice(0, 8);
  const modo = d?.modo === "agencia" ? "agencia" : d?.modo === "marca" ? "marca" : "";
  return { paises, moneda, productos, redes, modo };
}
