// Brandloop · Alta de un cliente nuevo: la cadena que deja la marca lista solo con su nombre, su página y
// los comentarios de Luisa. Este archivo no sabe de Supabase ni de Deno: recibe la base y las llamadas
// en `Deps`, así se prueba igual en la computadora (pruebas/alta.test.ts) que en el servidor (index.ts).
//
// Reglas que hace cumplir el código:
//   · Toda escritura queda fijada a su marca: `escribir()` rechaza cualquier ruta fuera de alta/<cid>,
//     clients/<cid> o notas/<cid>.
//   · Marca en pausa (pauses/<cid>): no se llama a nada que gaste.
//   · Nada sin fuente: producto, competidor, red o país sin enlace no pasa a la marca; va a «Por conseguir».
//   · Lo que espera la revisión de Luisa vive en alta/<cid>/borrador (solo administración). La marca ve solo lo aprobado.
//   · Los avisos de claves, saldo y fallas quedan en alta/<cid>.avisos (solo administración), nunca en clients/<cid>.
//   · Lo que pasa a la marca no nombra a Claude ni a Anthropic como autor (`textoMarcaLimpio`).
import { PAISES_TODOS, paisInfo } from "../_shared/paises.ts";

export type Estado =
  | "pendiente" | "corriendo" | "revisar" | "aprobado" | "rechazado" | "sin_datos"
  | "falla" | "espera_luisa" | "espera_despliegue" | "tope";
export type Tipo = "identidad" | "pagina" | "redes" | "paises" | "competencia" | "preguntas" | "ia" | "plan" | "escucha";
export type Paso = {
  id: string; tipo: Tipo; titulo: string; estado: Estado; intentos: number; usd: number;
  pais?: string; motor?: string; at?: number; nota?: string; resumen?: string; por_conseguir?: string[];
  llamadas?: number; desde?: number; decidio?: { por: string; at: number; cita?: string };
};
export type Pais = { nombre: string; fuente: string; urls?: string[] };
export type Aviso = { at: number; tipo: "clave" | "saldo" | "falla" | "tope" | "llave" | "despliegue" | "pausa" | "dato"; paso?: string; texto: string };
export type Alta = {
  cid: string; nombre: string; web: string; sector: string;
  estado: "en_curso" | "revision" | "lista" | "detenida";
  revision: boolean; plan_abierto?: boolean;
  paises: Pais[]; pasos: Paso[]; usd: number; tope: number; avisos: Aviso[];
  datos: Record<string, any>; creado: { por: string; at: number }; tocado: number; intake?: string;
  notas_pendientes?: string; pendientes_marca?: string[];
};
export type Fila = { path: string; data: any };
export interface Base {
  get(path: string): Promise<any | null>;
  put(path: string, data: any): Promise<void>;
  list(parent: string): Promise<Fila[]>;
  del(path: string): Promise<void>;
}
export type Motor = "Claude" | "Gemini" | "ChatGPT" | "Perplexity";
export interface Deps {
  base: Base;
  /** llama a otra función del servidor con la llave de los agentes; devuelve el JSON o lanza Error con el mensaje */
  llamar(fn: string, body: any, query?: string): Promise<any>;
  /** pide al modelo un JSON corto (preguntas de compra para medir en las IA); devuelve { data, usd } */
  preguntar(prompt: string): Promise<{ data: any; usd: number }>;
  cifrar(cid: string, obj: any, aad: string): Promise<string | null>;
  descifrar(cid: string, s: string, aad: string): Promise<any>;
  /** aviso de saldo o clave para el inicio de la administración (nightly/alerts) */
  alertar(proveedor: string, msg: string): Promise<void>;
  ahora(): number;
  claves: Record<Motor, boolean>;
  tope: number;
}

// ---------------------------------------------------------------- utilidades
export const CID_OK = /^[a-z0-9-]{1,40}$/;
const PAISES: Record<string, { nombre: string; iso: string }> = {
  "guatemala": { nombre: "Guatemala", iso: "GT" }, "el salvador": { nombre: "El Salvador", iso: "SV" },
  "honduras": { nombre: "Honduras", iso: "HN" }, "nicaragua": { nombre: "Nicaragua", iso: "NI" },
  "costa rica": { nombre: "Costa Rica", iso: "CR" }, "panama": { nombre: "Panamá", iso: "PA" },
  "mexico": { nombre: "México", iso: "MX" }, "estados unidos": { nombre: "Estados Unidos", iso: "US" },
  "colombia": { nombre: "Colombia", iso: "CO" }, "republica dominicana": { nombre: "República Dominicana", iso: "DO" },
  "belice": { nombre: "Belice", iso: "BZ" },
};
export const norm = (x: unknown) => String(x ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export const slug = (x: unknown) => norm(String(x ?? "").split(/[(,;]/)[0]).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
// cualquier país del mundo (_shared/paises.ts); los de arriba son los que se atienden más
export const paisDe = (x: unknown): { nombre: string; iso: string } | null => PAISES[norm(String(x ?? "").split(/[(,;]/)[0])] || paisInfo(x);
const r4 = (n: number) => Math.round((Number(n) || 0) * 10000) / 10000;
const esUrl = (u: unknown) => /^https?:\/\/[^\s/]+\.[^\s]+/.test(String(u ?? "").trim());
const conFuente = (f: unknown) => (Array.isArray(f) ? f : []).map(String).filter(esUrl);
const MAX_INTENTOS = 3;
const MAX_LLAMADAS_PLAN = 24;
const MOTORES: Motor[] = ["Claude", "Gemini", "ChatGPT", "Perplexity"];
const BILL = /credit balance|insufficient_quota|exceeded your current quota|billing|payment required|insufficient (credits|funds|balance)|out of credits|\b402\b/i;
const BADKEY = /\b401\b|\b403\b|invalid[ _-]?(api[ _-]?)?key|incorrect api key|unauthorized|sin_clave|falta la clave/i;

// Costo estimado por paso (US$) mientras no haya cifra devuelta por la función. [S] supuestos, ver NOTA.md
export const EST: Record<string, number> = {
  identidad: 0.08, pagina: 0.15, redes: 0.15, paises: 0, competencia: 0.08, preguntas: 0.01,
  "ia:Claude": 0.52, "ia:Gemini": 0.32, "ia:ChatGPT": 0.36, "ia:Perplexity": 0.12, plan: 0.12, escucha: 0.6,
};
const estDe = (p: Paso) => EST[p.tipo === "ia" ? "ia:" + p.motor : p.tipo] ?? 0;

// ---------------------------------------------------------------- escritura fijada a la marca
export function rutaPermitida(cid: string, path: string) {
  if (!CID_OK.test(cid)) return false;
  if (path.includes("..") || path.includes("//")) return false;
  return path === `alta/${cid}` || path.startsWith(`alta/${cid}/`) || path === `clients/${cid}` ||
    path.startsWith(`clients/${cid}/`) || path === `notas/${cid}`;
}
export async function escribir(d: Deps, cid: string, path: string, data: any) {
  if (!rutaPermitida(cid, path)) throw new Error(`Escritura fuera de la marca ${cid}: ${path}`);
  await d.base.put(path, data);
}
async function borrar(d: Deps, cid: string, path: string) {
  if (!rutaPermitida(cid, path)) throw new Error(`Borrado fuera de la marca ${cid}: ${path}`);
  await d.base.del(path);
}
const ALTA = (cid: string) => `alta/${cid}`;
const BORR = (cid: string) => `alta/${cid}/borrador`;
/** nombre del borrador de un documento de destino: clients/x/competitors/a → alta/x/borrador/competitors~a */
// (la ficha de la marca, clients/<cid>, se guarda como parche por paso para que dos pasos no se pisen)
export const borradorDe = (cid: string, destino: string, paso = "") => `${BORR(cid)}/${(destino === `clients/${cid}` ? "_marca~" + (slug(paso) || "x") : destino.slice(`clients/${cid}/`.length)).replace(/\//g, "~")}`;

// ---------------------------------------------------------------- lo que ve la marca no nombra a Claude
// Los nombres de las IA pueden aparecer como lo que se mide (campo `engine`) o como dato de terceros con su
// fuente (p. ej. la competencia de una marca de IA). Lo que no puede pasar es que la IA salga como autora de un
// texto de Brandloop («Claude recomienda…», «según Claude», «hecho por Anthropic»).
const AUTOR_IA = /\b(claude|anthropic)\b[^.\n]{0,30}\b(propone|propuso|recomienda|recomend|sugiere|sugiri|pudo|revis|encontr|escrib|hizo|dice|dijo|opina|cree|analiz|gener|arm[oó]|redact)|\b(seg[uú]n|por|de parte de|hecho por|escrito por|generado por|con)\s+(claude|anthropic)\b/i;
const CAMPOS_LIBRES = new Set(["engine", "sources", "fuente", "fuentes", "url", "urls", "ranking", "answer", "prompt"]);
export function textoMarcaLimpio(o: any, ruta = ""): string[] {
  const malos: string[] = [];
  const ver = (v: any, r: string) => {
    if (v == null) return;
    const campo = (r.split(".").pop() || "").replace(/\[\d+\]$/, "");
    if (CAMPOS_LIBRES.has(campo)) return;
    if (typeof v === "string") { if (AUTOR_IA.test(v)) malos.push(r || "(texto)"); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => ver(x, `${r}[${i}]`)); return; }
    if (typeof v === "object") for (const [k, x] of Object.entries(v)) ver(x, r ? `${r}.${k}` : k);
  };
  ver(o, ruta);
  return malos;
}
/** en lo que la marca lee sobre su página y redes, quien revisó es Brandloop */
export const comoBrandloop = (t: string) => String(t).replace(/\b(Claude|Anthropic|el asistente|la IA)\b/g, "Brandloop");

// ---------------------------------------------------------------- borradores (lo que espera a Luisa)
type Borrador = { destino: string; paso: string; at: number; cifrado?: string; doc?: any; parche?: any; parche_privado?: any };
async function guardarBorrador(d: Deps, cid: string, b: Borrador) {
  if (!rutaPermitida(cid, b.destino) || !(b.destino === `clients/${cid}` || b.destino.startsWith(`clients/${cid}/`))) throw new Error(`Destino fuera de la marca ${cid}: ${b.destino}`);
  const limpio = textoMarcaLimpio(b.doc ?? b.parche ?? {}).concat(textoMarcaLimpio(b.parche_privado ?? {}));
  if (limpio.length) throw new Error(`El borrador para la marca nombra a la IA como autor en: ${limpio.slice(0, 3).join(", ")}`);
  let fila: any = { destino: b.destino, paso: b.paso, at: b.at };
  if (b.cifrado) {
    const e = await d.cifrar(cid, b.doc, b.cifrado);
    if (!e) throw new Error("llave");
    fila.doc = { e, createdAt: b.doc?.createdAt ?? b.at };
  } else if (b.doc !== undefined) fila.doc = b.doc;
  if (b.parche) fila.parche = b.parche;
  if (b.parche_privado) fila.parche_privado = b.parche_privado;
  await escribir(d, cid, borradorDe(cid, b.destino, b.paso), fila);
}
export async function borradoresDe(d: Deps, cid: string, paso?: string) {
  const filas = await d.base.list(BORR(cid));
  return filas.filter((f) => !paso || f.data?.paso === paso);
}
/** aplica un parche a clients/<cid>: los campos públicos van tal cual; los privados se abren, se juntan y se cifran de nuevo */
async function aplicarParcheMarca(d: Deps, cid: string, parche: any, privado: any) {
  const path = `clients/${cid}`;
  const cur = (await d.base.get(path)) || {};
  const nuevo: any = { ...cur, ...(parche || {}), updatedAt: d.ahora() };
  if (privado && Object.keys(privado).length) {
    let priv: any = {};
    if (cur.e) priv = await d.descifrar(cid, cur.e, path);
    const junto = { ...priv };
    for (const [k, v] of Object.entries(privado)) junto[k] = v && typeof v === "object" && !Array.isArray(v) && priv[k] && typeof priv[k] === "object" ? { ...priv[k], ...v } : v;
    const e = await d.cifrar(cid, junto, path);
    if (!e) throw new Error("llave");
    nuevo.e = e;
  }
  await escribir(d, cid, path, nuevo);
}

// ---------------------------------------------------------------- notas de Luisa («Lo que sé de esta marca»)
export async function guardarNotas(d: Deps, cid: string, texto: string, por: string) {
  if (!CID_OK.test(cid)) throw new Error("marca inválida");
  const t = String(texto ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, 8000);
  const path = `notas/${cid}`;
  const cur = await d.base.get(path);
  let prev: any = { texto: "", historial: [] };
  if (cur?.e) { try { prev = await d.descifrar(cid, cur.e, path); } catch (_) { /* se rehace */ } }
  const historial = [...(prev.historial || []), ...(prev.texto && prev.texto !== t ? [{ texto: prev.texto, at: cur?.at || 0, por: cur?.por || "" }] : [])].slice(-20);
  const e = await d.cifrar(cid, { texto: t, historial }, path);
  if (!e) {
    // la marca todavía no le dio su llave a los agentes: se guarda en la ficha del alta (solo administración) y se pasa después
    const a = await d.base.get(ALTA(cid));
    if (a) await escribir(d, cid, ALTA(cid), { ...a, notas_pendientes: t });
    return { pendiente: true };
  }
  // `fuente` y `tipo` quedan a la vista (sin cifrar) para que cualquier agente sepa de dónde sale
  await escribir(d, cid, path, { e, fuente: "Luisa", tipo: "dato de Luisa (agencia), no es información pública", at: d.ahora(), por });
  return { pendiente: false };
}
export async function leerNotas(d: Deps, cid: string): Promise<string> {
  const cur = await d.base.get(`notas/${cid}`);
  if (cur?.e) { try { return String((await d.descifrar(cid, cur.e, `notas/${cid}`)).texto || ""); } catch (_) { return ""; } }
  return String(((await d.base.get(ALTA(cid))) || {}).notas_pendientes || "");
}
const AMBIGUOS = new Set("GD GE JE RE GP SH MF LC DM MS ML TD BJ TG OM NE MT MU WS TO GN JO LA NU GG".split(" "));
/** países que Luisa nombra en sus comentarios (solo nombres de país conocidos, nada deducido) */
export function paisesEnTexto(t: string): string[] {
  const n = " " + norm(t).replace(/[^a-z ]/g, " ") + " ";
  const cerca = Object.entries(PAISES).filter(([k]) => n.includes(" " + k + " ")).map(([, v]) => v.nombre);
  // del resto del mundo, solo los nombres que no son también otra cosa (Granada, Reunión, Guadalupe, Chad…)
  const otros = PAISES_TODOS.filter((p) => !cerca.includes(p.nombre) && !AMBIGUOS.has(p.iso) && n.includes(" " + norm(p.nombre).replace(/[^a-z ]/g, " ") + " ")).map((p) => p.nombre);
  return [...cerca, ...otros];
}
export const urlsEnTexto = (t: string) => (String(t || "").match(/https?:\/\/[^\s)<>"']+/g) || []).map((u) => u.replace(/[.,;]+$/, ""));

// ---------------------------------------------------------------- iniciar
export type Pedido = { cid: string; nombre: string; web?: string; notas?: string; paises?: string[]; sector?: string; por: string };
export async function iniciar(d: Deps, p: Pedido) {
  const cid = String(p.cid || "");
  if (!CID_OK.test(cid)) throw new Error("marca inválida");
  const nombre = String(p.nombre || "").trim().slice(0, 120);
  if (nombre.length < 2) throw new Error("Falta el nombre de la marca");
  let web = String(p.web || "").trim().slice(0, 200);
  if (web && !/^https?:\/\//.test(web)) web = "https://" + web;
  if (web && !esUrl(web)) throw new Error("La página web no es válida");
  const marca = await d.base.get(`clients/${cid}`);
  if (!marca) throw new Error("Primero se crea la marca en la app");
  const ya = await d.base.get(ALTA(cid));
  if (ya && ya.estado !== "detenida") return { ok: true, ya: true, alta: ya };
  const ahora = d.ahora();
  const notas = String(p.notas || "");
  // países: los que Luisa escribe en el campo o nombra en sus comentarios (fuente: Luisa)
  const deLuisa = [...(p.paises || []), ...paisesEnTexto(notas)].map((x) => paisDe(x)?.nombre || String(x).trim()).filter(Boolean);
  const paises: Pais[] = [...new Set(deLuisa)].slice(0, 8).map((n) => ({ nombre: n, fuente: "Luisa" }));
  const alta: Alta = {
    cid, nombre, web, sector: String(p.sector || "").trim().slice(0, 80), estado: "en_curso", revision: true,
    paises, pasos: PASOS_BASE.map((x) => ({ ...x, estado: "pendiente", intentos: 0, usd: 0 })), usd: 0, tope: d.tope,
    avisos: [], datos: {}, creado: { por: p.por, at: ahora }, tocado: 0,
    pendientes_marca: ["Conectar Facebook e Instagram (la marca da el permiso una vez en Meta)", "Conectar LinkedIn (la marca da el permiso una vez)"],
  };
  await escribir(d, cid, ALTA(cid), alta);
  if (notas.trim()) await guardarNotas(d, cid, notas, p.por);
  // el nombre y la web van a la ficha de la marca: los escribió Luisa (no es análisis)
  // alta_revision: marca pública para que la app no arme contenido sola mientras Luisa revisa
  await escribir(d, cid, `clients/${cid}`, { ...marca, ...(web && !marca.website ? { website: web } : {}), alta_revision: true, updatedAt: ahora });
  return { ok: true, alta: await d.base.get(ALTA(cid)) };
}
const PASOS_BASE: Omit<Paso, "estado" | "intentos" | "usd">[] = [
  { id: "identidad", tipo: "identidad", titulo: "Identificar la empresa" },
  { id: "pagina", tipo: "pagina", titulo: "Leer la página web" },
  { id: "redes", tipo: "redes", titulo: "Leer las redes" },
  { id: "paises", tipo: "paises", titulo: "Países donde trabaja" },
  { id: "plan", tipo: "plan", titulo: "Plan de marketing" },
  { id: "escucha", tipo: "escucha", titulo: "Escucha social" },
];

// ---------------------------------------------------------------- orden de los pasos
const TERMINADO = new Set<Estado>(["revisar", "aprobado", "rechazado", "sin_datos", "falla", "espera_despliegue", "tope"]);
const RESUELTO = new Set<Estado>(["aprobado", "rechazado", "sin_datos", "falla", "espera_despliegue", "tope"]);
function dependeDe(a: Alta, p: Paso): string[] {
  const ids = a.pasos.map((x) => x.id);
  switch (p.tipo) {
    case "redes": case "paises": return ["identidad"];
    case "competencia": case "preguntas": return ["paises"];
    case "ia": return [`preguntas-${slug(p.pais)}`];
    case "plan": return ids.filter((i) => i === "identidad" || i === "pagina" || i === "paises" || i.startsWith("competencia-"));
    case "escucha": return ["paises"];
    default: return [];
  }
}
export function siguientePaso(a: Alta): Paso | null {
  const est = Object.fromEntries(a.pasos.map((x) => [x.id, x.estado]));
  for (const p of a.pasos) {
    if (p.estado !== "pendiente" && p.estado !== "corriendo") continue;
    if (dependeDe(a, p).every((i) => TERMINADO.has(est[i] as Estado))) return p;
  }
  return null;
}
function agregarPasosPorPais(d: Deps, a: Alta) {
  const sinPlan = a.pasos.filter((x) => x.tipo !== "plan" && x.tipo !== "escucha");
  const finales = a.pasos.filter((x) => x.tipo === "plan" || x.tipo === "escucha");
  const nuevos: Paso[] = [];
  for (const pa of a.paises) {
    const s = slug(pa.nombre);
    const ya = (id: string) => a.pasos.some((x) => x.id === id);
    const add = (x: Omit<Paso, "estado" | "intentos" | "usd">) => { if (!ya(x.id)) nuevos.push({ ...x, estado: "pendiente", intentos: 0, usd: 0 }); };
    add({ id: `competencia-${s}`, tipo: "competencia", pais: pa.nombre, titulo: `Competencia en ${pa.nombre}` });
    add({ id: `preguntas-${s}`, tipo: "preguntas", pais: pa.nombre, titulo: `Preguntas para medir en las IA · ${pa.nombre}` });
    for (const m of MOTORES) if (d.claves[m]) add({ id: `ia-${s}-${m.toLowerCase()}`, tipo: "ia", pais: pa.nombre, motor: m, titulo: `Medición en ${m} · ${pa.nombre}` });
  }
  a.pasos = [...sinPlan, ...nuevos, ...finales];
}

// ---------------------------------------------------------------- avisos (solo administración)
function avisar(a: Alta, av: Omit<Aviso, "at">, ahora: number) {
  const ya = a.avisos.find((x) => x.tipo === av.tipo && x.paso === av.paso && x.texto === av.texto);
  if (ya) { ya.at = ahora; return; }
  a.avisos = [...a.avisos, { ...av, at: ahora }].slice(-30);
}
function clasificar(msg: string): Aviso["tipo"] {
  if (BILL.test(msg)) return "saldo";
  if (BADKEY.test(msg)) return "clave";
  if (/no le ha dado su llave|^llave$/i.test(msg)) return "llave";
  return "falla";
}
const proveedorDe = (p: Paso) => p.tipo === "ia" ? (p.motor as string) : p.tipo === "identidad" || p.tipo === "competencia" ? "Perplexity" : "Claude";

// ---------------------------------------------------------------- trabajar: un paso por llamada
export async function enPausa(d: Deps, cid: string) {
  try { return (await d.base.get(`pauses/${cid}`))?.paused === true; } catch (_) { return false; }
}
export async function trabajar(d: Deps, soloCid?: string) {
  const filas = soloCid ? [{ path: ALTA(soloCid), data: await d.base.get(ALTA(soloCid)) }] : await d.base.list("alta");
  const altas = filas.map((f) => f.data as Alta).filter((a) => a && a.estado === "en_curso" && CID_OK.test(a.cid)).sort((x, y) => (x.tocado || 0) - (y.tocado || 0));
  for (const a of altas) {
    if (await enPausa(d, a.cid)) continue; // marca en pausa: ni un paso, ni un aviso a la marca
    // notas que esperaban la llave de la marca
    if (a.notas_pendientes) { const r = await guardarNotas(d, a.cid, a.notas_pendientes, a.creado.por); if (!r.pendiente) { delete a.notas_pendientes; } }
    const p = siguientePaso(a);
    if (!p) {
      if (a.pasos.every((x) => TERMINADO.has(x.estado) || x.estado === "espera_luisa")) {
        a.estado = a.pasos.some((x) => x.estado === "espera_luisa") ? "en_curso" : "revision";
        a.tocado = d.ahora();
        await escribir(d, a.cid, ALTA(a.cid), a);
        if (a.estado === "revision") return { cid: a.cid, listo_para_revisar: true };
      }
      continue;
    }
    // tope de gasto de esta alta
    const est = estDe(p);
    if (est > 0 && a.usd + est > a.tope) {
      p.estado = "tope"; p.nota = `No se corrió: llegaría a US$${r4(a.usd + est)} y el tope de esta alta es US$${a.tope}.`;
      avisar(a, { tipo: "tope", paso: p.id, texto: `Se llegó al tope de gasto de esta alta (US$${a.tope}). Suba el tope o vuelva a correr el paso.` }, d.ahora());
      a.tocado = d.ahora(); await escribir(d, a.cid, ALTA(a.cid), a);
      return { cid: a.cid, paso: p.id, estado: p.estado };
    }
    p.estado = "corriendo"; p.at = d.ahora(); p.desde = p.desde || d.ahora();
    a.tocado = d.ahora(); await escribir(d, a.cid, ALTA(a.cid), a);
    try {
      const r = await HACER[p.tipo](d, a, p);
      p.usd = r4((p.usd || 0) + (r.usd || 0)); a.usd = r4(a.usd + (r.usd || 0));
      if (r.estado) p.estado = r.estado;
      if (r.resumen !== undefined) p.resumen = r.resumen;
      if (r.por_conseguir) p.por_conseguir = r.por_conseguir;
      if (r.nota !== undefined) p.nota = r.nota;
      p.at = d.ahora();
      if (p.estado === "espera_despliegue") avisar(a, { tipo: "despliegue", paso: p.id, texto: r.nota || "La función no está desplegada." }, d.ahora());
    } catch (e) {
      const msg = String((e as Error)?.message || e).slice(0, 300);
      if (/paused|en pausa/i.test(msg)) { p.estado = "pendiente"; a.tocado = d.ahora(); await escribir(d, a.cid, ALTA(a.cid), a); continue; }
      p.intentos = (p.intentos || 0) + 1; p.at = d.ahora();
      const tipo = clasificar(msg);
      if (tipo === "saldo" || tipo === "clave") await d.alertar(proveedorDe(p), msg).catch(() => {});
      if (tipo === "saldo" || tipo === "clave" || tipo === "llave" || p.intentos >= MAX_INTENTOS) {
        p.estado = "falla"; p.nota = msg;
        avisar(a, { tipo, paso: p.id, texto: tipo === "saldo" ? `Se acabó el saldo de ${proveedorDe(p)}.` : tipo === "clave" ? `La clave de ${proveedorDe(p)} no sirve o falta en el servidor.` : tipo === "llave" ? "La marca no le ha dado su llave a los agentes: abra la marca una vez en la app con su usuario de administración." : `«${p.titulo}» falló ${p.intentos} veces: ${msg}` }, d.ahora());
      } else p.estado = "pendiente";
    }
    a.tocado = d.ahora();
    await escribir(d, a.cid, ALTA(a.cid), a);
    return { cid: a.cid, paso: p.id, estado: p.estado };
  }
  return { nada: true };
}

type Hecho = { estado?: Estado; usd?: number; resumen?: string; por_conseguir?: string[]; nota?: string };
const HACER: Record<Tipo, (d: Deps, a: Alta, p: Paso) => Promise<Hecho>> = {
  // 1) identificar: productos, países, redes y canales, cada cosa con su enlace
  async identidad(d, a, p) {
    const pais = a.paises[0]?.nombre || "Centroamérica";
    const r = await d.llamar("bl-research", { cid: a.cid, task: "identificar", brand: a.nombre, website: a.web, country: pais, industry: a.sector });
    const x = r?.data || {};
    const fuentes = conFuente(r?.fuentes);
    const falta: string[] = [...(Array.isArray(x.no_encontrado) ? x.no_encontrado.map((s: any) => `No encontrado: ${s}`) : [])];
    const productos = (x.productos || []).filter((it: any) => it?.nombre && (conFuente(it.fuente).length || (falta.push(`Producto «${it?.nombre}»: sin enlace que lo respalde`), false)))
      .map((it: any) => ({ nombre: String(it.nombre), para_quien: String(it.para_quien || ""), fuente: conFuente(it.fuente) }));
    const redes = (x.redes || []).filter((it: any) => esUrl(it?.url) || (it?.red && falta.push(`Red «${it.red}»: sin enlace`), false)).map((it: any) => ({ red: String(it.red || ""), url: String(it.url).trim() }));
    const canales = (x.canales_digitales || []).filter((it: any) => esUrl(it?.url)).map((it: any) => ({ canal: String(it.canal || ""), url: String(it.url).trim() }));
    const noticias = (x.noticias_recientes || []).filter((it: any) => esUrl(it?.url) && it?.titulo).map((it: any) => ({ fecha: String(it.fecha || ""), titulo: String(it.titulo), url: String(it.url) }));
    const paises = fuentes.length ? (x.paises || []).map((n: any) => paisDe(n)?.nombre || String(n)).filter(Boolean) : [];
    if (!fuentes.length && (x.paises || []).length) falta.push("Países donde opera: la investigación no trajo enlaces que lo respalden");
    a.datos.identidad = { nombre_legal: String(x.nombre_legal || ""), sitio: String(x.sitio || ""), paises, fuentes, redes, canales, productos };
    const data = { nombre_legal: String(x.nombre_legal || ""), sitio: String(x.sitio || ""), paises, productos, canales_digitales: canales, redes, noticias_recientes: noticias, no_encontrado: falta };
    if (!productos.length && !redes.length && !canales.length && !paises.length) return { estado: "sin_datos", usd: Number(r?.usd) || EST.identidad, por_conseguir: falta, resumen: "No se encontró información pública con enlace." };
    await guardarBorrador(d, a.cid, { destino: `clients/${a.cid}/research/alta-identidad`, paso: p.id, at: d.ahora(), doc: { task: "identificar", country: pais, data, fuentes, at: d.ahora(), createdBy: "auto", source: "alta" } });
    return { estado: "revisar", usd: Number(r?.usd) || EST.identidad, por_conseguir: falta, resumen: `${productos.length} productos, ${redes.length} redes, ${canales.length} canales y ${paises.length} países, con ${fuentes.length} fuentes.` };
  },

  // 2) leer la página
  async pagina(d, a, p) {
    if (!/^https:\/\//.test(a.web)) return { estado: "sin_datos", por_conseguir: ["Falta la página web con https:// para leerla."], resumen: "Sin página web." };
    const r = await d.llamar("bl-audit", { cid: a.cid, engine: "claude", tema: "pagina", brand: a.nombre, site: a.web, country: a.paises[0]?.nombre || "Guatemala" });
    return guardarLectura(d, a, p, r, "lectura_pagina", a.web);
  },

  // 3) leer las redes: las del paso 1, las que Luisa pegó en sus comentarios y las del formulario
  async redes(d, a, p) {
    const notas = await leerNotas(d, a.cid);
    const deNotas = urlsEnTexto(notas).filter((u) => /facebook\.com|instagram\.com|linkedin\.com|tiktok\.com|youtube\.com|x\.com|twitter\.com/i.test(u));
    const urls = [...new Set([...(a.datos.identidad?.redes || []).map((x: any) => x.url), ...deNotas, ...(a.datos.intake?.redes || [])])]
      .map((u) => String(u).replace(/^http:\/\//, "https://")).filter((u) => /^https:\/\//.test(u)).slice(0, 6);
    if (!urls.length) return { estado: "sin_datos", por_conseguir: ["No hay redes oficiales con enlace. Pegue los enlaces en «Lo que sé de esta marca»."], resumen: "Sin redes con enlace." };
    const r = await d.llamar("bl-audit", { cid: a.cid, engine: "claude", tema: "redes", brand: a.nombre, redes: urls, country: a.paises[0]?.nombre || "Guatemala" });
    return guardarLectura(d, a, p, r, "lectura_redes", urls.join(" "));
  },

  // 4) países: formulario de la marca > comentarios de Luisa > investigación con enlaces. Si no hay fuente, espera a Luisa.
  async paises(d, a, p) {
    const intake: string[] = (a.datos.intake?.paises || []).map((x: string) => paisDe(x)?.nombre || x);
    let lista: Pais[] = [];
    let estado: Estado = "aprobado";
    if (intake.length) lista = intake.map((n) => ({ nombre: n, fuente: "formulario de la marca" }));
    else if (a.paises.length) lista = a.paises;
    else if ((a.datos.identidad?.paises || []).length) {
      lista = a.datos.identidad.paises.slice(0, 4).map((n: string) => ({ nombre: n, fuente: "investigación", urls: a.datos.identidad.fuentes.slice(0, 5) }));
      estado = "revisar"; // lo dedujo la investigación: Luisa lo confirma, pero la cadena sigue
    }
    if (!lista.length) return { estado: "espera_luisa", nota: "No hay países con fuente. Escriba en qué países trabaja la marca.", resumen: "Esperando a Luisa." };
    a.paises = lista;
    const marca = (await d.base.get(`clients/${a.cid}`)) || {};
    await escribir(d, a.cid, `clients/${a.cid}`, { ...marca, countries: lista.map((x) => x.nombre), country: lista[0].nombre, updatedAt: d.ahora() });
    agregarPasosPorPais(d, a);
    return { estado, resumen: lista.map((x) => `${x.nombre} (${x.fuente})`).join(", ") };
  },

  // 5) competencia por país: solo competidores con fuente
  async competencia(d, a, p) {
    const r = await d.llamar("bl-research", { cid: a.cid, task: "competencia", brand: a.nombre, country: p.pais, industry: a.sector, website: a.web });
    const x = r?.data || {};
    const falta: string[] = (x.no_encontrado || []).map((s: any) => `No encontrado (${p.pais}): ${s}`);
    const propio = norm(a.nombre);
    const vistos = new Set<string>();
    const comps = (x.competidores || []).filter((k: any) => {
      if (!k?.nombre) return false;
      if (norm(k.nombre) === propio) return false;
      if (!conFuente(k.fuente).length) { falta.push(`Competidor «${k.nombre}» (${p.pais}): sin enlace que lo respalde`); return false; }
      const s = slug(k.nombre); if (vistos.has(s)) return false; vistos.add(s); return true;
    });
    const ops = (x.oportunidades || []).filter((o: any) => o?.idea && conFuente(o.fuente).length);
    const usd = Number(r?.usd) || EST.competencia;
    if (!comps.length) return { estado: "sin_datos", usd, por_conseguir: falta, resumen: `No se encontraron competidores con fuente en ${p.pais}.` };
    const at = d.ahora();
    await guardarBorrador(d, a.cid, { destino: `clients/${a.cid}/research/alta-competencia-${slug(p.pais)}`, paso: p.id, at, doc: { task: "competencia", country: p.pais, data: { competidores: comps, oportunidades: ops, no_encontrado: falta }, fuentes: conFuente(r?.fuentes), at, createdBy: "auto", source: "alta" } });
    for (const [i, k] of comps.entries()) {
      await guardarBorrador(d, a.cid, { destino: `clients/${a.cid}/competitors/alta-${slug(p.pais)}-${slug(k.nombre)}`, paso: p.id, at, doc: {
        name: String(k.nombre), type: k.tipo === "indirecta" ? "indirecta" : "directa", url: String(k.sitio || ""), country: p.pais,
        does: Array.isArray(k.que_vende) ? k.que_vende.map(String) : [], doesnt: [], channels: Array.isArray(k.canales) ? k.canales.map(String) : [],
        opportunity: String(k.diferencia || ""), sources: conFuente(k.fuente), order: at + i, updatedAt: at, source: "alta",
      } });
    }
    return { estado: "revisar", usd, por_conseguir: falta, resumen: `${comps.length} competidores con fuente y ${ops.length} oportunidades en ${p.pais}.` };
  },

  // 6) preguntas de compra para medir en las IA (son preguntas, no datos de la marca)
  async preguntas(d, a, p) {
    const prods = (a.datos.identidad?.productos || []).map((x: any) => x.nombre).slice(0, 8).join(", ");
    const q = `Escribe 8 preguntas reales que una persona en ${p.pais} le haría a un asistente de IA cuando busca lo que vende esta empresa, sin nombrar a la empresa. Empresa: ${a.nombre}. Sector: ${a.sector || "-"}. Sitio: ${a.web || "-"}. Productos con fuente: ${prods || "-"}. En español, como las escribiría la gente. Responde SOLO JSON: {"prompts":["..."]}`;
    const r = await d.preguntar(q);
    const lista = (Array.isArray(r?.data?.prompts) ? r.data.prompts : []).map((s: any) => String(s).trim()).filter((s: string) => s.length > 8 && !norm(s).includes(norm(a.nombre))).slice(0, 8);
    if (!lista.length) throw new Error("No salieron preguntas");
    a.datos.preguntas = { ...(a.datos.preguntas || {}), [p.pais as string]: lista };
    await guardarBorrador(d, a.cid, { destino: `clients/${a.cid}`, paso: p.id, at: d.ahora(), parche_privado: { geoPromptsBy: { [p.pais as string]: lista } } });
    return { estado: "revisar", usd: r.usd || EST.preguntas, resumen: `${lista.length} preguntas para ${p.pais}.` };
  },

  // 7) medición en cada IA con clave
  async ia(d, a, p) {
    const prompts: string[] = a.datos.preguntas?.[p.pais as string] || [];
    if (!prompts.length) return { estado: "sin_datos", resumen: "Sin preguntas para medir." };
    const r = await d.llamar("bl-geo", { cid: a.cid, engine: String(p.motor).toLowerCase(), prompts, brand: a.nombre, country: paisDe(p.pais)?.iso || "" });
    const results = (r?.results || []).map((x: any) => ({ prompt: String(x.prompt || ""), ranking: (x.ranking || []).slice(0, 12).map(String), brandPos: Number(x.brandPos) || 0, ...(x.error ? { error: String(x.error).slice(0, 200) } : { sources: conFuente(x.sources).slice(0, 8) }) }));
    const ok = results.filter((x: any) => !x.error);
    if (!ok.length) throw new Error(results[0]?.error || "La medición no devolvió resultados");
    const at = d.ahora();
    await guardarBorrador(d, a.cid, { destino: `clients/${a.cid}/geo/alta-${slug(p.pais)}-${String(p.motor).toLowerCase()}`, paso: p.id, at, cifrado: `clients/${a.cid}/geo`,
      doc: { engine: p.motor, country: p.pais, results, createdAt: at, createdBy: "auto", source: "alta", via: "api" } });
    const vista = ok.filter((x: any) => x.brandPos > 0).length;
    return { estado: "revisar", usd: Number(r?.usd) || EST["ia:" + p.motor], resumen: `${a.nombre} aparece en ${vista} de ${ok.length} búsquedas.` };
  },

  // 8) plan: bl-agent arma una sección por llamada y, mientras la marca está en revisión, la deja en el borrador
  async plan(d, a, p) {
    if (!a.plan_abierto) a.plan_abierto = true;
    p.llamadas = (p.llamadas || 0) + 1;
    if (p.llamadas > MAX_LLAMADAS_PLAN) throw new Error("El plan no terminó después de " + MAX_LLAMADAS_PLAN + " secciones");
    // se guarda antes de llamar, para que bl-agent vea plan_abierto
    await escribir(d, a.cid, ALTA(a.cid), a);
    const r = await d.llamar("bl-agent", null, `mode=plan&cid=${encodeURIComponent(a.cid)}`);
    if (r?.paused) throw new Error("paused");
    if (Array.isArray(r?.waitingKey) && r.waitingKey.includes(a.cid)) throw new Error("La marca no le ha dado su llave a los agentes.");
    if (r?.ok === false) throw new Error(String(r.error || "El plan falló"));
    if (r?.done) {
      const n = (await borradoresDe(d, a.cid, "plan")).length;
      return n ? { estado: "revisar", usd: EST.plan, resumen: `${n} secciones del plan listas para revisar.` } : { estado: "sin_datos", resumen: "El plan no dejó secciones." };
    }
    return { estado: "corriendo", usd: EST.plan, resumen: `Armando: ${r?.step || "sección"}…` };
  },

  // 9) escucha: primera corrida (la semanal la hace el reloj brandloop-escucha)
  async escucha(d, a, p) {
    if (!p.llamadas) {
      let r: any;
      try { r = await d.llamar("bl-escucha", { cid: a.cid, mode: "correr", force: true, alta: true }); }
      catch (e) {
        const m = String((e as Error).message || e);
        if (/\b404\b|not found|no existe la función|NOT_FOUND/i.test(m)) return { estado: "espera_despliegue", nota: "bl-escucha no está desplegada. Al desplegarla, vuelva a correr este paso." };
        throw e;
      }
      if (r?.error) throw new Error(String(r.error.message || r.error.code));
      p.llamadas = 1;
      if (r?.terminada) return terminarEscucha(d, a);
      return { estado: "corriendo", usd: EST.escucha, resumen: "Buscando menciones…" };
    }
    p.llamadas++;
    const st = await d.llamar("bl-escucha", { cid: a.cid, mode: "estado" });
    if (st?.corriendo) { if (p.llamadas > 40) throw new Error("La escucha no terminó"); return { estado: "corriendo", resumen: "Buscando menciones…" }; }
    const est = (await d.base.get(`escucha/${a.cid}`)) || {};
    if (est.error && (est.errAt || 0) >= (p.desde || 0)) throw new Error(String(est.error));
    return terminarEscucha(d, a);
  },
};
async function terminarEscucha(d: Deps, a: Alta): Promise<Hecho> {
  const n = (await borradoresDe(d, a.cid, "escucha")).length;
  return n ? { estado: "revisar", resumen: "Tablero de escucha listo para revisar. Queda la revisión semanal." } : { estado: "sin_datos", resumen: "La escucha no dejó tablero." };
}
async function guardarLectura(d: Deps, a: Alta, p: Paso, r: any, doc: string, fuente: string): Promise<Hecho> {
  const lim = (l: any) => (Array.isArray(l) ? l : []).map((s: any) => comoBrandloop(String(s))).filter(Boolean).slice(0, 30);
  const data = { vio: lim(r?.vio), tiene: lim(r?.tiene), falta: lim(r?.falta), no_pudo_ver: lim(r?.no_pudo_ver) };
  if (!data.vio.length) return { estado: "sin_datos", usd: EST[p.tipo], por_conseguir: data.no_pudo_ver.map((s: string) => `No se pudo ver: ${s}`), resumen: "No se pudo abrir." };
  await guardarBorrador(d, a.cid, { destino: `clients/${a.cid}/docs/${doc}`, paso: p.id, at: d.ahora(), doc: { ...data, fuente, at: d.ahora(), source: "alta" } });
  return { estado: "revisar", usd: EST[p.tipo], por_conseguir: data.no_pudo_ver.map((s: string) => `No se pudo ver: ${s}`), resumen: `Vio ${data.vio.length} páginas o perfiles; ${data.tiene.length} cosas bien y ${data.falta.length} por mejorar.` };
}

// ---------------------------------------------------------------- decisiones de Luisa
// campos de control que las funciones dejan en documentos abiertos (errores, modelo usado): no pasan a la marca
const INTERNOS = new Set(["error", "errorAt", "planError", "planErrorAt", "planFails", "model"]);
export const sinInternos = (doc: any) => doc && typeof doc === "object" && !Array.isArray(doc) && !doc.e ? Object.fromEntries(Object.entries(doc).filter(([k]) => !INTERNOS.has(k))) : doc;
function recalcular(a: Alta) {
  if (a.pasos.every((x) => RESUELTO.has(x.estado))) { a.estado = "lista"; a.revision = false; }
  else if (a.estado === "lista") { a.estado = "revision"; a.revision = true; }
}
/** la ficha de la marca lleva la misma marca pública que alta.revision */
async function marcarFicha(d: Deps, a: Alta) {
  const marca = await d.base.get(`clients/${a.cid}`);
  if (marca && marca.alta_revision !== a.revision) await escribir(d, a.cid, `clients/${a.cid}`, { ...marca, alta_revision: a.revision, updatedAt: d.ahora() });
}
export async function aprobar(d: Deps, cid: string, pasoId: string, por: string, extra: { paises?: string[]; cita?: string } = {}) {
  const a: Alta = await d.base.get(ALTA(cid));
  if (!a) throw new Error("No hay alta para esa marca");
  const ids = pasoId === "todo" ? a.pasos.filter((x) => x.estado === "revisar").map((x) => x.id) : [pasoId];
  for (const id of ids) {
    const p = a.pasos.find((x) => x.id === id);
    if (!p) throw new Error("Paso desconocido: " + id);
    if (p.tipo === "paises" && p.estado === "espera_luisa") {
      const lista = (extra.paises || []).map((x) => paisDe(x)?.nombre || String(x).trim()).filter(Boolean);
      if (!lista.length) throw new Error("Escriba al menos un país");
      a.paises = [...new Set(lista)].map((n) => ({ nombre: n, fuente: "Luisa" }));
      const marca = (await d.base.get(`clients/${cid}`)) || {};
      await escribir(d, cid, `clients/${cid}`, { ...marca, countries: a.paises.map((x) => x.nombre), country: a.paises[0].nombre, updatedAt: d.ahora() });
      agregarPasosPorPais(d, a);
      if (a.estado !== "en_curso") a.estado = "en_curso";
    } else if (p.estado !== "revisar" && p.estado !== "corriendo") throw new Error(`«${p.titulo}» no está para revisar`);
    for (const f of await borradoresDe(d, cid, id)) {
      const b = f.data;
      if (b.parche || b.parche_privado) await aplicarParcheMarca(d, cid, b.parche, b.parche_privado);
      else await escribir(d, cid, b.destino, sinInternos(b.doc));
      await borrar(d, cid, f.path);
    }
    p.estado = "aprobado"; p.decidio = { por, at: d.ahora(), ...(extra.cita ? { cita: extra.cita } : {}) };
  }
  recalcular(a);
  await escribir(d, cid, ALTA(cid), a);
  await marcarFicha(d, a);
  return a;
}
export async function rechazar(d: Deps, cid: string, pasoId: string, por: string, repetir: boolean, motivo = "") {
  const a: Alta = await d.base.get(ALTA(cid));
  if (!a) throw new Error("No hay alta para esa marca");
  const p = a.pasos.find((x) => x.id === pasoId);
  if (!p) throw new Error("Paso desconocido: " + pasoId);
  for (const f of await borradoresDe(d, cid, pasoId)) await borrar(d, cid, f.path);
  p.decidio = { por, at: d.ahora(), ...(motivo ? { cita: motivo } : {}) };
  if (repetir) { Object.assign(p, { estado: "pendiente", intentos: 0, llamadas: 0, desde: undefined, nota: motivo ? `Luisa pidió repetirlo: ${motivo}` : "Luisa pidió repetirlo." }); if (p.tipo === "plan") a.plan_abierto = false; a.estado = "en_curso"; a.revision = true; }
  else p.estado = "rechazado";
  recalcular(a);
  await escribir(d, cid, ALTA(cid), a);
  await marcarFicha(d, a);
  return a;
}
export async function cambiarTope(d: Deps, cid: string, tope: number) {
  const a: Alta = await d.base.get(ALTA(cid));
  if (!a) throw new Error("No hay alta para esa marca");
  a.tope = Math.max(0, Math.min(50, Number(tope) || 0));
  for (const p of a.pasos) if (p.estado === "tope") { p.estado = "pendiente"; p.nota = ""; }
  a.avisos = a.avisos.filter((x) => x.tipo !== "tope");
  if (a.estado !== "lista") a.estado = "en_curso";
  await escribir(d, cid, ALTA(cid), a);
  return a;
}
/** lo que llegó del formulario de la marca (bl-intake) */
export async function recibirFormulario(d: Deps, cid: string, intakeId: string, f: { paises?: string[]; moneda?: string; productos?: any[]; redes?: string[] }) {
  const a: Alta = await d.base.get(ALTA(cid));
  if (!a) return null;
  a.intake = intakeId;
  a.datos.intake = { paises: (f.paises || []).slice(0, 10), moneda: f.moneda || "", productos: (f.productos || []).slice(0, 30), redes: (f.redes || []).filter(esUrl).slice(0, 8) };
  await escribir(d, cid, ALTA(cid), a);
  return a;
}
