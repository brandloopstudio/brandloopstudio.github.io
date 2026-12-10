import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { estructura } from "./datos.ts";

// Formulario de plan de marketing -> Clientes nuevos (solo administración). Siempre con sesión de Brandloop.
// POST multipart (sesión de la marca): datos=<JSON>, archivo=<File>...  -> docs `intake/{id}`, archivos en bucket privado `intake`,
//                                                                     y marca la cuenta como hecha en `clients/{cid}/docs/plan_form`
// POST JSON {mode:"estado", cid} (sesión)        -> {pendiente:true} si esa marca no ha llenado el formulario ni tiene publicaciones
// POST JSON {mode:"urls", id}   (sesión de admin) -> enlaces temporales a los archivos de ese envío
// Cada envío guarda aparte países, moneda, productos, redes y modo (datos.ts). Con modo "agencia" y una marca
// que existe, lo que llena la administración con la empresa es real (no «Prueba») y la marca queda con su
// formulario hecho. Si la marca está en alta (bl-alta), la cadena recibe esos datos.
const TIPOS = ["seguros", "retail", "startup", "salud", "inmobiliaria", "b2b", "otro"];
const MAX_ARCHIVOS = 6;
const MAX_BYTES = 8 * 1024 * 1024;
const MAX_POR_HORA = 40;
const EXT_OK = /\.(png|jpe?g|webp|gif|heic|pdf|docx?|pptx?|xlsx?)$/i;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
};
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

function json(obj: unknown, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
function txt(v: unknown, max: number) {
  return String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
}

type Miembro = { uname: string; role: string; brands: string[] };
async function miembro(req: Request): Promise<Miembro | null> {
  const tk = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!tk || tk.split(".").length !== 3) return null;
  const { data, error } = await db.auth.getUser(tk);
  if (error || !data?.user) return null;
  const { data: m } = await db.from("members").select("uname, role, brands, disabled").eq("uid", data.user.id).maybeSingle();
  if (!m || m.disabled) return null;
  return { uname: String(m.uname || ""), role: String(m.role || ""), brands: Array.isArray(m.brands) ? m.brands : [] };
}
function marcaDe(m: Miembro, pedida: string) {
  if (!/^[a-z0-9-]{1,40}$/.test(pedida)) pedida = "";
  if (m.role === "admin") return pedida;
  return m.brands.includes(pedida) ? pedida : (m.brands[0] || "");
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "método no permitido" }, 405);
  const ct = req.headers.get("content-type") || "";
  const m = await miembro(req);

  if (ct.includes("application/json")) {
    let b: { mode?: unknown; id?: unknown; cid?: unknown };
    try { b = await req.json(); } catch { return json({ error: { code: "invalid" } }, 400); }
    if (!m) return json({ error: { code: "auth" } }, 401);

    if (b.mode === "estado") {
      if (m.role === "admin") return json({ pendiente: false });
      const cid = marcaDe(m, txt(b.cid, 40));
      if (!cid) return json({ pendiente: false });
      const { data: hecho } = await db.from("docs").select("path").eq("path", `clients/${cid}/docs/plan_form`).maybeSingle();
      if (hecho) return json({ pendiente: false, cid });
      const { count } = await db.from("docs").select("path", { count: "exact", head: true }).eq("parent", `clients/${cid}/posts`);
      return json({ pendiente: (count ?? 0) === 0, cid });
    }

    if (b.mode === "urls") {
      if (m.role !== "admin") return json({ error: { code: "auth" } }, 401);
      const id = txt(b.id, 40);
      if (!/^[a-z0-9-]{8,40}$/.test(id)) return json({ error: { code: "invalid" } }, 400);
      const { data: doc } = await db.from("docs").select("data").eq("path", "intake/" + id).maybeSingle();
      const arch = (doc?.data?.archivos ?? []) as { n: string; k: string }[];
      const out = [];
      for (const a of arch) {
        const { data } = await db.storage.from("intake").createSignedUrl(a.k, 3600);
        if (data?.signedUrl) out.push({ n: a.n, url: data.signedUrl });
      }
      return json({ archivos: out });
    }
    return json({ error: { code: "invalid" } }, 400);
  }

  // --- un envío del formulario ---
  if (!ct.includes("multipart/form-data")) return json({ error: "datos inválidos" }, 400);
  if (!m) return json({ error: "Inicie sesión en Brandloop para enviar el formulario." }, 401);
  const largo = Number(req.headers.get("content-length") || 0);
  if (largo > MAX_ARCHIVOS * MAX_BYTES + 200_000) return json({ error: "Los archivos pesan demasiado." }, 413);
  let form: FormData;
  try { form = await req.formData(); } catch { return json({ error: "datos inválidos" }, 400); }
  if (txt(form.get("sitio2"), 10)) return json({ ok: true }); // casilla trampa

  const crudo = String(form.get("datos") ?? "");
  if (!crudo || crudo.length > 80_000) return json({ error: "datos inválidos" }, 400);
  // deno-lint-ignore no-explicit-any
  let d: any;
  try { d = JSON.parse(crudo); } catch { return json({ error: "datos inválidos" }, 400); }

  const tipo = txt(d?.tipo, 20);
  const marca = txt(d?.marca, 120);
  const contacto = { nombre: txt(d?.contacto?.nombre, 120), medio: txt(d?.contacto?.medio, 160) };
  if (!TIPOS.includes(tipo) || marca.length < 2 || contacto.nombre.length < 2 || contacto.medio.length < 5) {
    return json({ error: "Falta el nombre de la empresa o a dónde enviar el plan." }, 400);
  }
  const cid = marcaDe(m, txt(d?.cid, 40));
  const respuestas = (Array.isArray(d?.respuestas) ? d.respuestas : []).slice(0, 70).map((x: { g?: unknown; p?: unknown; r?: unknown }) => ({
    g: txt(x?.g, 60),
    p: txt(x?.p, 200),
    r: Array.isArray(x?.r) ? x.r.slice(0, 40).map((y: unknown) => txt(y, 300)).filter(Boolean) : txt(x?.r, 4000),
  })).filter((x: { p: string }) => x.p);
  const cuentas = (Array.isArray(d?.cuentas) ? d.cuentas : []).slice(0, 14).map((f: unknown[]) => [txt(f?.[0], 200), txt(f?.[1], 300)]);
  const link = txt(d?.link, 500);

  const haceUnaHora = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await db.from("docs").select("path", { count: "exact", head: true }).eq("parent", "intake").gte("updated_at", haceUnaHora);
  if ((count ?? 0) >= MAX_POR_HORA) return json({ error: "Hay muchos envíos en este momento. Intente en unos minutos." }, 429);

  const ahora = new Date();
  const id = ahora.toISOString().slice(0, 10).replace(/-/g, "") + "-" + crypto.randomUUID().replace(/-/g, "").slice(0, 10);

  const archivos: { n: string; k: string; t: string; s: number }[] = [];
  const omitidos: string[] = [];
  const files = form.getAll("archivo").filter((f) => f instanceof File) as File[];
  if (files.length) {
    await db.storage.createBucket("intake", { public: false }).catch(() => {});
    for (const f of files.slice(0, MAX_ARCHIVOS)) {
      const nombre = txt(f.name, 120) || "archivo";
      if (f.size > MAX_BYTES || f.size === 0 || !EXT_OK.test(nombre)) { omitidos.push(nombre); continue; }
      const ext = nombre.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "");
      const k = `${id}/${archivos.length + 1}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
      const { error } = await db.storage.from("intake").upload(k, f, { contentType: f.type || "application/octet-stream", upsert: false });
      if (error) { omitidos.push(nombre); continue; }
      archivos.push({ n: nombre, k, t: f.type || "", s: f.size });
    }
    for (const f of files.slice(MAX_ARCHIVOS)) omitidos.push(txt(f.name, 120));
  }

  const esAdmin = m.role === "admin";
  const e = estructura(d, respuestas);
  // la administración llenándolo con la empresa (modo agencia) para una marca que existe: es un envío real
  let marcaExiste = false;
  if (cid) { const { data: c } = await db.from("docs").select("path").eq("path", `clients/${cid}`).maybeSingle(); marcaExiste = !!c; }
  const real = !esAdmin || (e.modo === "agencia" && marcaExiste);
  const data = {
    ca: ahora.getTime(), st: "nuevo", tipo, tipoNombre: txt(d?.tipoNombre, 60), marca, web: txt(d?.web, 200),
    cid, usuario: m.uname, contacto, respuestas, cuentas, link, archivos, omitidos, prueba: !real,
    paises: e.paises, moneda: e.moneda, productos: e.productos, redes: e.redes, modo: e.modo || (esAdmin ? "agencia" : "marca"),
  };
  const { error } = await db.from("docs").insert({ path: "intake/" + id, parent: "intake", data });
  if (error) return json({ error: "No se pudo guardar. Intente de nuevo." }, 500);
  // cliente nuevo en alta: la cadena usa los países, productos y redes del formulario (fijado a esa marca)
  if (cid && real) {
    const { data: al } = await db.from("docs").select("data").eq("path", `alta/${cid}`).maybeSingle();
    const alta = al?.data;
    if (alta && alta.cid === cid) {
      alta.intake = id;
      alta.datos = { ...(alta.datos || {}), intake: { paises: e.paises, moneda: e.moneda, productos: e.productos, redes: e.redes } };
      await db.from("docs").upsert({ path: `alta/${cid}`, parent: "alta", data: alta, updated_at: ahora.toISOString() });
    }
  }
  if (cid && real) {
    await db.from("docs").upsert({ path: `clients/${cid}/docs/plan_form`, parent: `clients/${cid}/docs`, data: { done: true, at: ahora.getTime(), id, by: m.uname }, updated_at: ahora.toISOString() });
  }
  return json({ ok: true, id, archivos: archivos.length, omitidos });
});
