// Brandloop · bl-documento: «sube el documento en sucio y sale bonito con la marca».
// La app manda el archivo (Word, PowerPoint, PDF o texto) y los datos de la marca elegida; la función
// reconoce la estructura, arma el HTML y dibuja el PDF con el mismo diseño (y el PowerPoint si es presentación), y los guarda en el bucket
// privado «documentos» bajo {cid}/{id}/. Devuelve el HTML para verlo en la app y enlaces firmados.
// Regla de Brandloop: nada inventado. El texto pasa tal cual; solo cambia la forma.
// La función no escribe en la base: el registro de cada documento lo guarda la app (cifrado) en clients/{cid}/documents.
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { aDiapositivas, type Leido, leerDocx, leerPdf, leerPptx, leerTexto } from "./leer.ts";
import { bajarImagen, marca } from "./marca.ts";
import { htmlDocumento, htmlPresentacion } from "./html.ts";
import { pdfDocumento, pdfPresentacion } from "./pdf.ts";
import PptxGenJS from "npm:pptxgenjs@3.12.0";
import { pptxPresentacion } from "./pptx.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const BUCKET = "documentos", DIAS = 7 * 24 * 3600, MAX = 12 * 1024 * 1024;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const clean = (s: unknown, n: number) => String(s ?? "").slice(0, n);
const nombreArchivo = (s: string) => s.replace(/[\\/:*?"<>|\u0000-\u001F]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || "Documento";

async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
const b64aBytes = (s: string) => { const bin = atob(s.replace(/^data:[^,]*,/, "")); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
async function enlaces(paths: string[], titulo: string) {
  const out: Record<string, string> = {};
  for (const p of paths) {
    const ext = p.endsWith(".pdf") ? ".pdf" : p.endsWith(".pptx") ? ".pptx" : ".html";
    const ver = await db.storage.from(BUCKET).createSignedUrl(p, DIAS);
    const baja = await db.storage.from(BUCKET).createSignedUrl(p, DIAS, { download: nombreArchivo(titulo) + ext });
    if (ver.data) out[ext.slice(1) + "_ver"] = ver.data.signedUrl;
    if (baja.data) out[ext.slice(1) + "_bajar"] = baja.data.signedUrl;
  }
  return out;
}

function leer(nombre: string, bytes: Uint8Array | null, txt: string): Promise<Leido> | Leido {
  if (!bytes) return leerTexto(txt);
  const n = nombre.toLowerCase();
  const zip = bytes[0] === 0x50 && bytes[1] === 0x4B, pdf = bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  if (pdf) return leerPdf(bytes);
  if (zip && n.endsWith(".pptx")) return leerPptx(bytes);
  if (zip && (n.endsWith(".docx") || !n.includes("."))) return leerDocx(bytes);
  if (zip) throw { code: "formato", message: "Ese formato no se puede leer. Suba Word (.docx), PowerPoint (.pptx), PDF o texto." };
  if (/\.(doc|ppt|xls|xlsx|odt|rtf|pages|key)$/.test(n)) throw { code: "formato", message: "Guarde el archivo como Word (.docx), PowerPoint (.pptx) o PDF y súbalo de nuevo." };
  return leerTexto(new TextDecoder().decode(bytes));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }
  const cid = clean(b.cid, 40).replace(/[^a-z0-9_-]/gi, "");
  if (!cid) return err("failed", "Falta la marca", 400);
  if (m.role !== "admin" && !(m.brands || []).includes(cid)) return err("not_granted", "Sin acceso a esta marca", 403);

  if (b.mode === "enlaces") {
    const id = clean(b.id, 60).replace(/[^a-z0-9-]/gi, ""); if (!id) return err("failed", "Falta el documento", 400);
    return json(await enlaces([`${cid}/${id}/documento.pdf`, `${cid}/${id}/documento.html`, `${cid}/${id}/documento.pptx`], clean(b.title, 120) || "Documento"));
  }
  if (b.mode === "html") { // el HTML guardado, para volver a verlo en la app
    const id = clean(b.id, 60).replace(/[^a-z0-9-]/gi, ""); if (!id) return err("failed", "Falta el documento", 400);
    const { data, error } = await db.storage.from(BUCKET).download(`${cid}/${id}/documento.html`);
    if (error || !data) return err("no_existe", "No se encontró el documento");
    return json({ html: await data.text() });
  }
  if (b.mode === "borrar") {
    const id = clean(b.id, 60).replace(/[^a-z0-9-]/gi, ""); if (!id) return err("failed", "Falta el documento", 400);
    await db.storage.from(BUCKET).remove([`${cid}/${id}/documento.pdf`, `${cid}/${id}/documento.html`, `${cid}/${id}/documento.pptx`]);
    return json({ ok: true });
  }

  // crear
  const kind = b.kind === "deck" ? "deck" : "doc";
  const tam = b.size === "carta" ? "carta" : "a4"; // documento: tamaño carta o A4
  const nombre = clean(b.file?.name, 200); const b64 = typeof b.file?.b64 === "string" ? b.file.b64 : "";
  const txt = clean(b.text, 400000);
  if (!b64 && !txt.trim()) return err("failed", "Suba un archivo o pegue el texto", 400);
  if (b64.length > MAX * 1.37) return err("muy_grande", "El archivo pesa más de 12 MB");
  try {
    const t0 = Date.now();
    const L = await leer(nombre, b64 ? b64aBytes(b64) : null, txt);
    if (!L.blocks.length && !L.title && !L.subtitle && !(L.slides || []).some((s) => s.blocks.length || s.title)) return err("vacio", "No se encontró texto en el archivo. Si es un PDF escaneado (una foto del papel), súbalo en Word o como texto.");
    const M = marca(b.brand || {});
    const logo = b.logo_png && /^data:image\/(png|jpeg);base64,/.test(b.logo_png) ? b.logo_png : "";
    const logoBytes = await bajarImagen(logo || M.logoDark);
    const logoOk = logoBytes && /image\/(png|jpeg)/.test(logoBytes.mime) ? logoBytes : null;
    const logoHtml = logo || (M.logoDark || "");
    const title = clean(b.title, 200).trim() || L.title || nombre.replace(/\.[a-z0-9]+$/i, "") || M.name;
    const subtitle = typeof b.subtitle === "string" ? clean(b.subtitle, 300).trim() : L.subtitle;
    const avisos = [...L.avisos];
    if (!logoOk) avisos.push("La marca no tiene un logo para fondo oscuro que se pueda usar en el PDF: la portada lleva el nombre de la marca.");
    let pdf: Uint8Array, html: string, paginas: number, pptx: Uint8Array | null = null;
    if (kind === "deck") {
      const r = await pdfPresentacion(M, title, subtitle, aDiapositivas(L), logoOk, avisos);
      pdf = r.bytes; paginas = r.paginas; html = htmlPresentacion(M, title, subtitle, r.slides, { dark: logoHtml, light: M.logo });
      // el mismo deck en PowerPoint editable; si falla, igual salen el PDF y el HTML
      try { pptx = await pptxPresentacion(PptxGenJS, M, title, subtitle, r.slides, logoOk); } catch (e) { console.error("pptx", e); avisos.push("No se pudo armar el PowerPoint esta vez: el PDF y el HTML sí están listos."); }
    } else {
      const r = await pdfDocumento(M, title, subtitle, L.blocks, logoOk, avisos, tam);
      pdf = r.bytes; paginas = r.paginas; html = htmlDocumento(M, title, subtitle, L.blocks, { dark: logoHtml }, tam);
    }
    const id = crypto.randomUUID();
    const up1 = await db.storage.from(BUCKET).upload(`${cid}/${id}/documento.pdf`, pdf, { contentType: "application/pdf", upsert: true });
    const up2 = await db.storage.from(BUCKET).upload(`${cid}/${id}/documento.html`, new TextEncoder().encode(html), { contentType: "text/html; charset=utf-8", upsert: true });
    if (up1.error || up2.error) return err("failed", "No se pudo guardar: " + (up1.error?.message || up2.error?.message));
    if (pptx) { const up3 = await db.storage.from(BUCKET).upload(`${cid}/${id}/documento.pptx`, pptx, { contentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation", upsert: true }); if (up3.error) { pptx = null; avisos.push("No se pudo guardar el PowerPoint: el PDF y el HTML sí están listos."); } }
    return json({ id, kind, size: kind === "deck" ? "16:9" : tam, title, subtitle, paginas, pptx: !!pptx, avisos: [...new Set(avisos)], html, ms: Date.now() - t0, ...(await enlaces([`${cid}/${id}/documento.pdf`, `${cid}/${id}/documento.html`, ...(pptx ? [`${cid}/${id}/documento.pptx`] : [])], title)) });
  } catch (e: any) {
    if (e?.code) return err(e.code, e.message || "");
    const msg = String(e?.message || e);
    return err("failed", /no_docx|no_pptx|zip|Corrupted|end of central/i.test(msg) ? "El archivo está dañado o no es del tipo que dice su nombre." : msg.slice(0, 240));
  }
});
