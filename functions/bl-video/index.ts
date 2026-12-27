// Brandloop · bl-video: la «ventanilla» del editor de videos, para todas las marcas.
// La persona sube su video desde la app → queda en el bucket privado «videos» → se despierta a la máquina editora
// (Cloud Run, repo privado brandloop-editor) → edita con el estilo de la marca y lo devuelve → aquí se guarda como pieza
// «Por aprobar» en la parrilla cifrada de esa marca (clients/{cid}/posts), con la llave de agentes.
// Los trabajos viven en docs/videojobs/{id}: marca, estado, avance real de cada paso y rutas. Los topes son ajustes de la
// directora (docs/ajustes/video): videos por cuenta, si el tope es al mes o en total, y rondas de cambios.
// El criterio de edición está en guia.ts. La máquina nunca ve la llave de la IA ni la del servidor.
// Mientras no haya máquina, la directora edita en su propio navegador (modos «nav-…»): el motor está guardado en la
// tabla privada (bl_agent_secret/motor) y solo se le entrega a ella; aquí solo llegan las palabras dichas, nunca el video. No se guarda lo que se dijo.
// Dos tipos de llamada: la app (sesión + permiso sobre la marca) y la máquina (encabezado x-video-key, comparado por hash).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { FORMA, GUIA, pedido, sanea } from "./guia.ts";
import { cupo, limpiaAjustes, PASOS, esEstilo } from "./topes.ts";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const A_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const MODEL = Deno.env.get("BL_VIDEO_MODEL") || "claude-sonnet-5-5";
const API_VERSION = Deno.env.get("BL_API_VERSION") || "2026-10-21";
const BUCKET = "videos", OUT = "assets", MAX = 1024 * 1024 * 1024;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-video-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const clean = (s: unknown, n: number) => String(s ?? "").slice(0, n);
const idOk = (s: unknown) => clean(s, 60).replace(/[^a-z0-9-]/gi, "");
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const te = new TextEncoder();

async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw new Error(error.message); }
async function patchJob(id: string, ch: Record<string, unknown>) { const j = (await getDoc(`videojobs/${id}`)) || {}; const n = { ...j, ...ch, updatedAt: Date.now() }; await put(`videojobs/${id}`, n); return n; }

async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? { ...m, uid: data.user.id } : null;
}
async function sha256(s: string) { return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join(""); }
// «video» es la llave de la máquina; «video-prueba» solo abre marcas de prueba (cid «prueba-…»)
// «video-motor» solo sirve para subir una versión nueva del motor del navegador
async function worker(req: Request): Promise<"" | "real" | "prueba" | "motor"> {
  const k = req.headers.get("x-video-key") || ""; if (k.length < 32) return "";
  const { data } = await db.from("bl_agent_secret").select("id,data").in("id", ["video", "video-prueba", "video-motor"]); const h = await sha256(k);
  const f = (data || []).find((x: any) => x.data?.sha256 && x.data.sha256 === h); return !f ? "" : f.id === "video" ? "real" : f.id === "video-motor" ? "motor" : "prueba";
}
async function ajustes() { return limpiaAjustes((await getDoc("ajustes/video")) || {}); }
async function trabajos(cid: string) { const { data } = await db.from("docs").select("data").eq("parent", "videojobs").eq("data->>cid", cid).order("updated_at", { ascending: false }).limit(200); return (data || []).map((x: any) => x.data).filter(Boolean); }
const NAV_DIA = 20;
async function motor(): Promise<string> { const { data } = await db.from("bl_agent_secret").select("data").eq("id", "motor").maybeSingle(); return data?.data?.codigo || ""; }
const firmada = async (path: string, seg = 3600) => (path ? (await db.storage.from(BUCKET).createSignedUrl(path, seg)).data?.signedUrl || "" : "");

// ---------- llave de la marca (la misma que usan la oficina y la revisión nocturna) ----------
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(u: Uint8Array) { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, Array.from(u.subarray(i, i + 0x8000))); return btoa(s); }
async function brandKey(cid: string) {
  try {
    const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(); const jwk = data?.data?.priv; if (!jwk) return null;
    const priv = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]);
    const w = ((await getDoc("vault/agentkeys")) || {})[cid]?.w; if (!w) return null;
    const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, priv, ub64(w)));
    return await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  } catch (_) { return null; }
}
async function enc(k: CryptoKey, o: unknown, aad: string) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(o)))); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out); }

// ---------- despertar a la máquina editora (un trabajo de Cloud Run por video) ----------
// Secreto bl_agent_secret/editor: { job: "projects/…/locations/…/jobs/…", sa: { client_email, private_key } }
const b64u = (u: Uint8Array) => b64(u).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function editor() { const { data } = await db.from("bl_agent_secret").select("data").eq("id", "editor").maybeSingle(); const e = data?.data; return e?.job && e?.sa?.private_key ? e : null; }
async function despertar(id: string) {
  const e = await editor(); if (!e) return "sin_editor";
  try {
    const now = Math.floor(Date.now() / 1000), seg = (o: unknown) => b64u(te.encode(JSON.stringify(o)));
    const tx = `${seg({ alg: "RS256", typ: "JWT" })}.${seg({ iss: e.sa.client_email, scope: "https://www.googleapis.com/auth/cloud-platform", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 600 })}`;
    const key = await crypto.subtle.importKey("pkcs8", ub64(String(e.sa.private_key).replace(/-----[^-]+-----|\s/g, "")), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
    const jwt = `${tx}.${b64u(new Uint8Array(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, te.encode(tx))))}`;
    const t = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }), signal: AbortSignal.timeout(20000) })).json();
    if (!t.access_token) return "aviso_fallo_permiso";
    const r = await fetch(`https://run.googleapis.com/v2/${e.job}:run`, { method: "POST", headers: { authorization: `Bearer ${t.access_token}`, "content-type": "application/json" }, body: JSON.stringify({ overrides: { containerOverrides: [{ args: [id] }] } }), signal: AbortSignal.timeout(20000) });
    return r.ok ? "avisado" : `aviso_fallo_${r.status}`;
  } catch (_) { return "aviso_fallo"; }
}

// ---------- guion de edición: qué palabra va gigante y en qué escena (criterio en guia.ts) ----------
async function guion(job: any, palabras: any[], dur: number) {
  if (!A_KEY) throw new Error("Falta la llave de IA en el servidor");
  const imgs = (job.imagenes || []).map((x: any) => x.desc || "imagen de la marca");
  const body = { model: MODEL, max_tokens: 16000, output_config: { effort: "medium", format: { type: "json_schema", schema: FORMA } }, system: [{ type: "text", text: GUIA, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: pedido({ marca: job.brand?.name || "", tono: job.brand?.tono, dur, palabras, imagenes: imgs, notas: job.notas, previo: job.notas ? job.guion : undefined }) }] };
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": API_VERSION, "content-type": "application/json", "x-api-key": A_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(140000) });
  const j = await r.json(); if (!r.ok) throw new Error(j?.error?.message || `IA ${r.status}`);
  if (j.stop_reason !== "end_turn") throw new Error(`La IA no terminó el guion (${j.stop_reason})`);
  const g = sanea(JSON.parse((j.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("")), palabras.length, imgs.length);
  if (!g.escenas.length) throw new Error("La IA no devolvió escenas");
  const u = j.usage || {}; // se guardan los tokens; el costo lo calcula el agente financiero con la tarifa vigente
  return { ...g, model: MODEL, tokens: { in: u.input_tokens || 0, cache_w: u.cache_creation_input_tokens || 0, cache_r: u.cache_read_input_tokens || 0, out: u.output_tokens || 0 } };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }

  // ===== el agente editor =====
  if (req.headers.get("x-video-key")) {
    const quien = await worker(req); if (!quien) return err("not_granted", "Llave inválida", 401);
    if (quien === "motor" || b.mode === "motor") {
      if (quien === "prueba" || b.mode !== "motor") return err("not_granted", "Esta llave no sirve para eso", 403);
      const codigo = String(b.codigo || ""); if (codigo.length < 1000 || codigo.length > 3e6) return err("failed", "Motor inválido");
      const { error } = await db.from("bl_agent_secret").upsert({ id: "motor", data: { codigo, at: Date.now() } }); return error ? err("failed", "No se pudo guardar") : json({ ok: true, sha256: await sha256(codigo) });
    }
    if (b.mode === "prueba") { // solo para probar el recorrido con una marca de prueba (cid «prueba-…»), nunca con una marca real
      const cid = clean(b.cid, 40).replace(/[^a-z0-9_-]/gi, ""); if (!cid.startsWith("prueba-")) return err("not_granted", "Solo marcas de prueba");
      const id = crypto.randomUUID(); const src = `${cid}/${id}/original.mp4`;
      const s = await db.storage.from(BUCKET).createSignedUploadUrl(src); if (!s.data) return err("failed", "No se pudo preparar la subida");
      await put(`videojobs/${id}`, { id, cid, src, ext: "mp4", status: "subiendo", name: clean(b.name, 120) || "Video de prueba", size: 0, by: "prueba", createdAt: Date.now() });
      return json({ id, url: s.data.signedUrl });
    }
    const id = idOk(b.id); const job = id ? await getDoc(`videojobs/${id}`) : null; if (!job) return err("no_existe", "No existe el trabajo");
    if (quien === "prueba" && !String(job.cid).startsWith("prueba-")) return err("not_granted", "Esta llave solo abre marcas de prueba", 403);
    if (b.mode === "prueba-encolar") { if (!String(job.cid).startsWith("prueba-")) return err("not_granted"); const brand = b.brand || {};
      await patchJob(id, { status: "en_cola", subs: b.subs === "minus" ? "minus" : "mayus", formats: b.formats || ["origen"], brand }); return json({ ok: true, aviso: await despertar(id) }); }
    if (b.mode === "tomar") {
      if (job.status !== "en_cola" && job.status !== "error") return err("ya_tomado", "Ese video ya se editó o se está editando");
      await patchJob(id, { status: "editando", startedAt: Date.now(), run: clean(b.run, 200), avance: { paso: "preparar", pct: 0 }, error: "" });
      const imagenes = await Promise.all((job.imagenes || []).slice(0, 8).map(async (x: any) => ({ desc: x.desc || "", url: x.url || (await firmada(x.path)) })));
      return json({ job: { id, cid: job.cid, brand: job.brand, estilo: job.estilo || "collage", imagenes, notas: job.notas || "", ext: job.ext }, download: await firmada(job.src) });
    }
    if (b.mode === "paso") { // avance real: la máquina cuenta qué está haciendo y lo que ya sabe del video; la pantalla solo muestra esto
      const av = { ...(job.avance || {}) }; const p = clean(b.paso, 20); if (PASOS.includes(p)) av.paso = p; av.pct = Math.max(0, Math.min(1, +b.pct || 0));
      const N = (x: any) => Math.round((+x || 0) * 100) / 100; const A = (x: any, n: number) => (Array.isArray(x) ? x.slice(0, n) : []);
      if (b.original) av.original = N(b.original);
      if (b.cortes) av.cortes = A(b.cortes, 200).map((c: any) => [N(c[0]), N(c[1])]);
      if (b.palabras) av.palabras = A(b.palabras, 1500).map((w: any) => ({ w: clean(w.w, 40), s: N(w.s), ...(w.k ? { k: 1 } : {}) }));
      if (b.escenas) av.escenas = A(b.escenas, 90).map((e: any) => ({ t: clean(e.t, 16), i: N(e.i), f: N(e.f), g: A(e.g, 3).map((x: any) => clean(x, 30)) }));
      if (b.revision) av.revision = { arreglos: +b.revision.arreglos || 0, pendientes: +b.revision.pendientes || 0 };
      if (b.vistas) av.vistas = A(b.vistas, 8).map((x: any) => clean(x, 40).replace(/[^a-z0-9._-]/gi, ""));
      if (b.final) av.final = N(b.final);
      await patchJob(id, { avance: av }); return json({ ok: true });
    }
    if (b.mode === "guion") {
      try { const g = await guion(job, Array.isArray(b.palabras) ? b.palabras.slice(0, 1500) : [], +b.dur || 0); await patchJob(id, { guion: g, gastos: [...(job.gastos || []), { que: "guion", model: g.model, ...g.tokens, at: Date.now() }] }); return json(g); }
      catch (e: any) { return err("guion_fallo", String(e?.message || e).slice(0, 200)); }
    }
    if (b.mode === "vistas") { // cuadros de muestra mientras se edita: bucket privado, la app los ve con enlace que vence
      const out: Record<string, string> = {}; for (const f of (b.files || []).slice(0, 8)) { const n = clean(f, 40).replace(/[^a-z0-9._-]/gi, ""); if (!n) continue; const x = await db.storage.from(BUCKET).createSignedUploadUrl(`${job.cid}/${id}/${n}`, { upsert: true }); if (x.data) out[n] = x.data.signedUrl; }
      return json(out);
    }
    if (b.mode === "subidas") {
      const out: Record<string, any> = {};
      for (const f of (b.files || []).slice(0, 4)) {
        const name = clean(f, 40).replace(/[^a-z0-9._-]/gi, ""); if (!name) continue;
        const path = `videos-editados/${job.cid}/${id}/${name}`;
        const s = await db.storage.from(OUT).createSignedUploadUrl(path, { upsert: true });
        if (s.data) out[name] = { url: s.data.signedUrl, path, public: db.storage.from(OUT).getPublicUrl(path).data.publicUrl };
      }
      return json(out);
    }
    if (b.mode === "terminar") {
      const files = b.files || {}; const main = files["reel.mp4"]; if (!main) return err("failed", "Falta el video");
      const p = { ...(job.guion || {}), title: job.guion?.titulo }; const createdAt = Date.now();
      const downloads = Object.entries(files).filter(([n]) => n.endsWith(".mp4")).map(([n, u]) => ({ name: n === "reel.mp4" ? `${clean(p.title || "reel", 60)}.mp4` : `${clean(p.title || "reel", 60)} (4x5).mp4`, url: u }));
      const post = { title: p.title || "Video editado", channel: "Instagram", format: "Reel / TikTok (video)", caption: p.caption || "", hashtags: p.hashtags || [], visual: "", date: "", status: "pending", comment: "", source: "editor-video", createdAt, createdBy: "Brandloop", video: main, vw: +b.vw || 1080, vh: +b.vh || 1920, poster: files["poster.jpg"] || "", downloads, videoJob: id };
      const k = await brandKey(job.cid);
      if (!k) { await patchJob(id, { status: "listo_app", post, final: main, poster: files["poster.jpg"] || "", doneAt: createdAt, ms: +b.ms || 0, version: (job.version || 0) + 1, notas: "" }); return json({ ok: true, via: "app" }); }
      const pid = `video-${id}`;
      await put(`clients/${job.cid}/posts/${pid}`, { e: await enc(k, post, `clients/${job.cid}/posts`), createdAt });
      await patchJob(id, { status: "listo", postId: pid, final: main, poster: files["poster.jpg"] || "", doneAt: createdAt, ms: +b.ms || 0, version: (job.version || 0) + 1, notas: "" });
      return json({ ok: true, via: "servidor", postId: pid });
    }
    if (b.mode === "fallar") { await patchJob(id, { status: "error", error: clean(b.message, 300), doneAt: Date.now() }); return json({ ok: true }); }
    return err("failed", "Modo desconocido", 400);
  }

  // ===== la app =====
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  const cid = clean(b.cid, 40).replace(/[^a-z0-9_-]/gi, ""); if (!cid) return err("failed", "Falta la marca", 400);
  if (m.role !== "admin" && !(m.brands || []).includes(cid)) return err("not_granted", "Sin acceso a esta marca", 403);

  const admin = m.role === "admin";
  if (b.mode === "ajustes") { // solo la directora cambia los topes
    if (!admin) return err("not_granted", "Solo la dirección cambia esto", 403);
    if (b.ajustes) await put("ajustes/video", { ...limpiaAjustes(b.ajustes), por: m.uname, at: Date.now() });
    return json({ ajustes: await ajustes(), editor: !!(await editor()) });
  }
  if (String(b.mode || "").startsWith("nav-")) { // editar en el navegador de la directora: prueba que no toca la parrilla ni el cupo
    if (!admin) return err("not_granted", "Solo la dirección prueba esto", 403);
    if (b.mode === "nav-motor") { const codigo = await motor(); return codigo ? json({ codigo }) : err("sin_editor", "El editor todavía no está listo"); }
    if (b.mode === "nav-guion") {
      const hoy = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 10), u = (await getDoc("ajustes/video-nav")) || {}, n = u.dia === hoy ? +u.n || 0 : 0; if (n >= NAV_DIA) return err("tope_dia", "Ya se hicieron las pruebas de hoy");
      const pal = (Array.isArray(b.palabras) ? b.palabras : []).slice(0, 600).map((p: any) => ({ w: clean(p.w, 40), s: +p.s || 0, e: +p.e || 0 })); if (pal.length < 3) return err("sin_voz", "No se escucha a nadie hablando");
      await put("ajustes/video-nav", { dia: hoy, n: n + 1 });
      try {
        const g = await guion({ brand: { name: clean(b.brand?.name, 80), tono: clean(b.brand?.tono, 600) }, notas: clean(b.notas, 1200), imagenes: (Array.isArray(b.imagenes) ? b.imagenes : []).slice(0, 6).map((d: any) => ({ desc: clean(d, 160) })) }, pal, Math.min(200, +b.dur || 0)), pid = crypto.randomUUID();
        await put(`videopruebas/${pid}`, { id: pid, cid, by: m.uname, at: Date.now(), dur: Math.min(200, +b.dur || 0), que: "editando", gasto: { que: "guion", model: g.model, ...g.tokens } });
        const { model: _m, tokens: _t, ...lim } = g; return json({ ...lim, id: pid });
      } catch (e: any) { return err("guion_fallo", String(e?.message || e).slice(0, 200)); }
    }
    if (b.mode === "nav-fin") { // qué pasó y cuánto tardó; el video nunca llega aquí
      const pid = idOk(b.id) || crypto.randomUUID(), d = (await getDoc(`videopruebas/${pid}`)) || { id: pid, cid, by: m.uname, at: Date.now() }, que = ["listo", "aceptado", "rechazado", "error"].includes(b.que) ? b.que : "error", inf = JSON.stringify(b.informe || null);
      await put(`videopruebas/${pid}`, { ...d, que, ...(inf.length < 4000 && b.informe ? { informe: b.informe } : {}), ...(b.nota ? { nota: clean(b.nota, 1200) } : {}), fin: Date.now() }); return json({ ok: true });
    }
    return err("failed", "Modo desconocido", 400);
  }
  if (b.mode === "estilo") { // cada marca deja fijo su estilo, y lo cambia o lo quita cuando quiera
    if (b.estilo && !esEstilo(b.estilo)) return err("failed", "Ese estilo no existe", 400);
    await put(`ajustes/video-estilo-${cid}`, { estilo: b.estilo || "", por: m.uname, at: Date.now() }); return json({ ok: true });
  }
  const lista = await trabajos(cid), aj = await ajustes(), cu = cupo(lista, aj, Date.now());
  if (b.mode === "subir") {
    if (!(await editor())) return err("sin_editor", "El editor todavía no está conectado");
    if (cu.quedan <= 0) return err("sin_cupo", aj.periodo === "mes" ? "Ya usaste los videos de este mes" : "Ya usaste los videos de tu cuenta");
    const size = +b.size || 0; if (size > MAX) return err("muy_grande", "El video pesa más de 1 GB");
    const ext = (clean(b.name, 200).toLowerCase().match(/\.(mp4|mov|m4v|webm)$/) || [, "mp4"])[1];
    const id = crypto.randomUUID(); const src = `${cid}/${id}/original.${ext}`;
    const s = await db.storage.from(BUCKET).createSignedUploadUrl(src);
    if (s.error || !s.data) return err("failed", "No se pudo preparar la subida");
    const fotos = []; // imágenes opcionales que la persona suma a su video
    for (let i = 0; i < Math.min(6, +b.fotos || 0); i++) { const path = `${cid}/${id}/foto-${i}.jpg`; const x = await db.storage.from(BUCKET).createSignedUploadUrl(path); if (x.data) fotos.push({ path, token: x.data.token, url: x.data.signedUrl }); }
    await put(`videojobs/${id}`, { id, cid, src, ext, tipo: "subido", status: "subiendo", name: clean(b.name, 120), size, by: m.uname, createdAt: Date.now() });
    return json({ id, path: src, token: s.data.token, url: s.data.signedUrl, fotos });
  }
  const id = idOk(b.id); const job = id ? lista.find((j: any) => j.id === id) : null;
  if (b.mode === "estado") {
    const list = lista.filter((j: any) => j.status !== "importado" && j.status !== "subiendo").slice(0, 24).map((j: any) => ({ id: j.id, name: j.guion?.titulo || j.name, status: j.status, estilo: j.estilo || "collage", paso: j.avance?.paso || "", pct: j.avance?.pct || 0, createdAt: j.createdAt, doneAt: j.doneAt || 0, poster: j.poster || "", final: j.final || "", postId: j.postId || "",
      cambios: Math.max(0, aj.cambios - (j.cambiosUsados || 0)), post: j.status === "listo_app" ? j.post : undefined, error: j.status === "error" ? "No se pudo editar este video." : "" }));
    const fijo = await getDoc(`ajustes/video-estilo-${cid}`); // el estilo que esta marca dejó fijo
    const abierto = !!(await editor()); // sin máquina conectada las marcas no ven la sección
    return json({ list, cupo: cu, estilo: aj.estilo, fijo: esEstilo(fijo?.estilo) ? fijo.estilo : "", abierto, ...(admin ? { ajustes: aj, editor: abierto, nav: !abierto && !!(await motor()) } : {}) });
  }
  if (!job) return err("no_existe", "No existe el video");
  if (b.mode === "detalle") { // todo lo que la pantalla enseña de un video; los enlaces vencen
    const av = job.avance || {}; const vistas = await Promise.all((av.vistas || []).map((n: string) => firmada(`${cid}/${id}/${n}`)));
    return json({ id, name: job.guion?.titulo || job.name, status: job.status, estilo: job.estilo || "collage", avance: { ...av, vistas }, original: await firmada(job.src), final: job.final || "", poster: job.poster || "", caption: job.guion?.caption || "", hashtags: job.guion?.hashtags || [], postId: job.postId || "", version: job.version || 0,
      cambios: Math.max(0, aj.cambios - (job.cambiosUsados || 0)), createdAt: job.createdAt, doneAt: job.doneAt || 0, ...(admin && job.status === "error" ? { error: job.error } : {}) });
  }
  if (b.mode === "encolar") {
    if (job.status !== "subiendo") return err("ya_encolado", "Ese video ya se mandó a editar");
    if (cu.quedan <= 0) return err("sin_cupo", "Ya no quedan videos disponibles");
    const brand = b.brand || {}, propio = `${URL_}/storage/v1/object/public/${OUT}/`;
    const imagenes = (Array.isArray(b.imagenes) ? b.imagenes : []).slice(0, 8).map((x: any) => (Number.isInteger(x?.foto) && x.foto >= 0 && x.foto < 6 ? { path: `${cid}/${id}/foto-${x.foto}.jpg`, desc: clean(x.desc, 160) } : String(x?.url || "").startsWith(propio) ? { url: clean(x.url, 600), desc: clean(x.desc, 160) } : null)).filter(Boolean);
    const n = await patchJob(id, { status: "en_cola", estilo: esEstilo(b.estilo) ? b.estilo : "collage", imagenes, notas: clean(b.notas, 1200), queuedAt: Date.now(),
      brand: { name: clean(brand.name, 80), tono: clean(brand.tono, 600), logoUrl: clean(brand.logoUrl, 400000), logoOnDark: clean(brand.logoOnDark, 400000), color: clean(brand.color, 20), palette: (brand.palette || []).slice(0, 8).map((x: any) => clean(typeof x === "string" ? x : x?.hex, 20)) } });
    const aviso = await despertar(id); await patchJob(id, { aviso });
    return json({ ok: true, status: n.status });
  }
  if (b.mode === "cambios") { // una nota y, si quiere, el otro estilo: se vuelve a armar con el mismo material
    if (job.status !== "listo" && job.status !== "listo_app") return err("no_listo", "Espera a que el video esté listo");
    if ((job.cambiosUsados || 0) >= aj.cambios && !admin) return err("sin_cambios", "Ya usaste los cambios de este video");
    const notas = clean(b.notas, 1200).trim(), estilo = esEstilo(b.estilo) ? b.estilo : job.estilo; if (!notas && estilo === job.estilo) return err("vacio", "Escribe qué quieres cambiar");
    await patchJob(id, { status: "en_cola", notas, estilo, cambiosUsados: (job.cambiosUsados || 0) + 1, queuedAt: Date.now(), avance: {} }); const aviso = await despertar(id); await patchJob(id, { aviso });
    return json({ ok: true });
  }
  if (b.mode === "importado") { await patchJob(id, { status: "importado", post: null }); return json({ ok: true }); }
  if (b.mode === "reintentar") { if (job.status !== "error" && job.status !== "en_cola") return err("no_aplica", "Ese video no necesita reintento"); await patchJob(id, { status: "en_cola", error: "" }); await patchJob(id, { aviso: await despertar(id) }); return json({ ok: true }); }
  return err("failed", "Modo desconocido", 400);
});
