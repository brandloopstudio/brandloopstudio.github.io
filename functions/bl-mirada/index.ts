// Brandloop · «¿Dónde mira la gente?» (atención predictiva) en el servidor.
// Reemplaza al servicio «mirada» que corría en la Mac. La app toma la foto del diseño (y de 1–4 versiones
// ajustadas), mide dónde está cada cosa y la manda aquí; este motor corre el modelo de atención UNISAL
// (ONNX, con el onnxruntime nativo del servidor), reparte la mirada entre los elementos, calcula el recorrido,
// elige la mejor versión ajustada y guarda el reporte en el bucket privado «mirada», separado por marca.
// Rutas (POST, con la sesión de la persona):
//   /v1/ciclo  → mide y devuelve la lectura (lo que pinta el panel de la parrilla)
//   /v1/datos  → vuelve a abrir un reporte guardado ({cid, pz, rid}) con enlaces firmados de las fotos
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import jpeg from "npm:jpeg-js@0.4.4";
import { decodeBase64, encodeBase64 } from "jsr:@std/encoding@1/base64";
import { elegir, lectura, medir, type Elemento, type Medida } from "./lectura.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const BUCKET = "mirada";
const MODELO = "modelo/unisal_mit1003.onnx";
const MODELO_SHA256 = "ed433bb19d7da2395c00f448e306319248bf77a073b204a2adee2b483b6a4de0";
const MODELO_URLS = [
  Deno.env.get("BL_MIRADA_MODELO_URL") || "",
  "https://raw.githubusercontent.com/brandloopstudio/brandloopstudio.github.io/main/mirada/modelo/unisal_mit1003.onnx",
  "https://raw.githubusercontent.com/brandloopstudio/brandloopstudio.github.io/mirada-servidor/mirada/modelo/unisal_mit1003.onnx",
].filter(Boolean);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const CID = /^[a-z0-9-]{1,40}$/, SEG = /^[A-Za-z0-9_.-]{1,80}$/;
const ROLES = new Set(["cta", "logo", "titular", "subtitulo", "imagen"]);

async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
const puede = (m: any, cid: string) => m.role === "admin" || (m.brands || []).includes(cid);
// Pausa por marca (pauses/<cid>, solo la admin la pone): con la marca en pausa no corre ningún proceso.
async function marcaEnPausa(cid: string) {
  const { data } = await db.from("docs").select("data").eq("path", `pauses/${cid}`).maybeSingle();
  return (data?.data as any)?.paused === true;
}

// ---------- modelo ----------
let sesion: Promise<any> | null = null;
async function sha256(b: Uint8Array) { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map((x) => x.toString(16).padStart(2, "0")).join(""); }
async function bajarModelo(): Promise<Uint8Array> {
  const { data } = await db.storage.from(BUCKET).download(MODELO);
  if (data) { const b = new Uint8Array(await data.arrayBuffer()); if (await sha256(b) === MODELO_SHA256) return b; }
  for (const u of MODELO_URLS) {
    try {
      const r = await fetch(u); if (!r.ok) continue;
      const b = new Uint8Array(await r.arrayBuffer()); if (await sha256(b) !== MODELO_SHA256) continue;
      await db.storage.from(BUCKET).upload(MODELO, b, { upsert: true, contentType: "application/octet-stream" }).catch(() => null); // copia local para la próxima vez
      return b;
    } catch (_) { /* siguiente fuente */ }
  }
  throw new Error("modelo no disponible");
}
function modelo() {
  if (!sesion) sesion = (async () => {
    const ort = (globalThis as any)[Symbol.for("onnxruntime")];
    if (!ort?.InferenceSession) throw new Error("onnxruntime no disponible");
    return { ort, s: await ort.InferenceSession.create(await bajarModelo()) };
  })().catch((e) => { sesion = null; throw e; });
  return sesion;
}
const MEDIA = [0.485, 0.456, 0.406], DESV = [0.229, 0.224, 0.225];
async function atencion(jpgB64: string, mw: number, mh: number): Promise<Float32Array> {
  const img = jpeg.decode(decodeBase64(jpgB64), { useTArray: true, formatAsRGBA: true, maxResolutionInMP: 2 });
  if (img.width !== mw || img.height !== mh) throw new Error("tamaño de imagen inesperado");
  const n = mw * mh, x = new Float32Array(3 * n);
  for (let q = 0; q < n; q++) for (let c = 0; c < 3; c++) x[c * n + q] = (img.data[q * 4 + c] / 255 - MEDIA[c]) / DESV[c];
  const { ort, s } = await modelo();
  const out = await s.run({ image: new ort.Tensor("float32", x, [1, 3, mh, mw]) });
  return Float32Array.from(out.saliency.data as Float32Array);
}
/** mapa reducido (¼) en 0–255 para que la app pinte el mapa de calor y «lo que se ve» */
function mapa(p: Float32Array, mw: number, mh: number) {
  const w = mw >> 2, h = mh >> 2, o = new Float32Array(w * h); let mx = 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let s = 0; for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) s += p[(j * 4 + b) * mw + i * 4 + a];
    o[j * w + i] = s; if (s > mx) mx = s;
  }
  const u = new Uint8Array(w * h); for (let k = 0; k < u.length; k++) u[k] = Math.round((o[k] / (mx || 1)) * 255);
  return { w, h, d: encodeBase64(u) };
}

// ---------- entrada ----------
const num = (v: unknown, a: number, b: number) => { const n = Number(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a; };
function limpiarElementos(v: unknown, W: number, H: number): Elemento[] {
  const vistos = new Set<string>();
  return (Array.isArray(v) ? v : []).slice(0, 8).flatMap((e: any) => {
    const rol = String(e?.rol || ""); if (!ROLES.has(rol) || vistos.has(rol) || !Array.isArray(e?.caja)) return [];
    const [x, y, w, h] = e.caja.map(Number); if (![x, y, w, h].every(Number.isFinite) || w < 2 || h < 2) return [];
    vistos.add(rol);
    return [{ rol, nombre: String(e.nombre || "").slice(0, 40), texto: String(e.texto || "").slice(0, 160), caja: [num(x, -W, W), num(y, -H, H), num(w, 0, W * 2), num(h, 0, H * 2)] as [number, number, number, number] }];
  });
}
type Lado = { clave: string; W: number; H: number; mw: number; mh: number; img: string; foto: string; elementos: Elemento[]; cambios: string[]; html: string };
function limpiarLado(l: any, i: number): Lado | null {
  const W = num(l?.ancho, 100, 4000), H = num(l?.alto, 100, 4000), mw = num(l?.mw, 64, 512), mh = num(l?.mh, 64, 512);
  if (mw % 32 || mh % 32) return null;
  const img = String(l?.img || "").replace(/^data:image\/jpeg;base64,/, ""), foto = String(l?.foto || "").replace(/^data:image\/jpeg;base64,/, "");
  if (!img || img.length > 400_000 || foto.length > 1_500_000) return null;
  return { clave: i === 0 ? "a" : `v${i}`, W, H, mw, mh, img, foto, elementos: limpiarElementos(l?.elementos, W, H), cambios: (Array.isArray(l?.cambios) ? l.cambios : []).slice(0, 4).map((s: unknown) => String(s).slice(0, 200)), html: String(l?.html || "").slice(0, 300_000) };
}
const rutaDe = (cid: string, pz: string, rid: string) => `reportes/${cid}/${pz}/${rid}`;
async function firmar(path: string) { const { data } = await db.storage.from(BUCKET).createSignedUrl(path, 3600); return data?.signedUrl || ""; }
const salida = (md: Medida, m: ReturnType<typeof mapa>) => ({ imagen: { ancho: md.W, alto: md.H }, fijaciones: md.fijaciones, mapa: m, elementos: md.elementos });

async function ciclo(m: any, b: any) {
  const cid = String(b?.proyecto?.cid || ""), pz = String(b?.proyecto?.pieza_id || "");
  if (!CID.test(cid) || !SEG.test(pz)) return err("failed", "Pieza inválida", 400);
  if (!puede(m, cid)) return err("not_granted", "Sin acceso a esta marca", 403);
  if (await marcaEnPausa(cid).catch(() => false)) return err("paused", "Marca en pausa");
  const lados = (Array.isArray(b?.lados) ? b.lados : []).slice(0, 5).map(limpiarLado);
  if (!lados.length || !lados[0]) return err("failed", "Falta la foto del diseño", 400);
  const validos = lados.filter(Boolean) as Lado[];

  const medidas: { lado: Lado; p: Float32Array; md: Medida }[] = [];
  for (const l of validos) {
    const p = await atencion(l.img, l.mw, l.mh);
    medidas.push({ lado: l, p, md: medir(p, l.mw, l.mh, l.W, l.H, l.elementos) });
  }
  const A = medidas[0];
  const clave = elegir(A.md, medidas.slice(1).map((x) => ({ clave: x.lado.clave, md: x.md })));
  const B = clave ? medidas.find((x) => x.lado.clave === clave)! : null;
  const formato = String(b?.formato || "feed_4x5").slice(0, 20);
  const L = lectura(A.md, B ? B.md : null, formato, B ? B.lado.cambios : []);

  const rid = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}`;
  const ruta = rutaDe(cid, pz, rid);
  const a = salida(A.md, mapa(A.p, A.lado.mw, A.lado.mh)), bb = B ? salida(B.md, mapa(B.p, B.lado.mw, B.lado.mh)) : null;
  const datos = { v: 1, at: Date.now(), por: m.uname, cid, pz, rid, nombre: String(b?.proyecto?.nombre || "").slice(0, 200), formato, modelo: "UNISAL MIT1003 (ONNX)", lectura: L, a, b: bb, html_b: B ? B.lado.html : "" };
  const sube = async (nombre: string, b64: string) => { if (b64) await db.storage.from(BUCKET).upload(`${ruta}/${nombre}`, decodeBase64(b64), { upsert: true, contentType: "image/jpeg" }); };
  await Promise.all([sube("a.jpg", A.lado.foto), B ? sube("b.jpg", B.lado.foto) : null,
    db.storage.from(BUCKET).upload(`${ruta}/datos.json`, new TextEncoder().encode(JSON.stringify(datos)), { upsert: true, contentType: "application/json" })]);
  return json({ id: rid, lectura: L, a, b: bb, html_b: datos.html_b });
}

async function abrir(m: any, b: any) {
  const cid = String(b?.cid || ""), pz = String(b?.pz || ""), rid = String(b?.rid || "");
  if (!CID.test(cid) || !SEG.test(pz) || !SEG.test(rid)) return err("failed", "Reporte inválido", 400);
  if (!puede(m, cid)) return err("not_granted", "Sin acceso a esta marca", 403);
  const ruta = rutaDe(cid, pz, rid);
  const { data } = await db.storage.from(BUCKET).download(`${ruta}/datos.json`);
  if (!data) return err("not_found", "No se encontró la medición");
  const d = JSON.parse(await data.text());
  if (d.cid !== cid) return err("not_granted", "Sin acceso a esta marca", 403);
  const [fa, fb] = await Promise.all([firmar(`${ruta}/a.jpg`), d.b ? firmar(`${ruta}/b.jpg`) : ""]);
  return json({ id: rid, lectura: d.lectura, a: { ...d.a, foto: fa }, b: d.b ? { ...d.b, foto: fb } : null, html_b: d.html_b || "", at: d.at });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return err("failed", "Método no permitido", 405);
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }
  const ruta = new URL(req.url).pathname.replace(/^.*\/bl-mirada/, "");
  try {
    if (ruta === "/v1/ciclo") return await ciclo(m, b);
    if (ruta === "/v1/datos") return await abrir(m, b);
    return err("not_found", "Ruta desconocida", 404);
  } catch (e) {
    console.error("bl-mirada", e);
    return err("failed", String((e as any)?.message || e).slice(0, 200));
  }
});
