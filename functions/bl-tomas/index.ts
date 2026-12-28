// Brandloop · bl-tomas: videos de la marca con ImagineArt, de la idea al video, sin salir de la app.
// Camino: idea de la persona (Contenidos del próximo mes) + ADN de la marca → guion → escenas → tomas en ImagineArt → video → cambios.
// La app escribe el guion con la IA de siempre (bl-ai) y lo manda aquí; esta función guarda, pide las tomas y copia cada resultado
// al bucket privado «tomas», porque los enlaces de ImagineArt vencen. Usa los créditos del plan (imagineart.ts), no saldo aparte.
// Por ahora solo entra la dirección: ninguna cuenta de cliente puede generar. Cada toma se aprueba con su costo a la vista,
// y los topes se revisan en la base (bl_tomas_aprobar). Una toma cortada a la mitad queda «dudosa» y nunca se repite sola.
// Tres tipos de llamada: la app (sesión de dirección), el reloj (x-tomas-key, por hash) y el regreso del permiso de ImagineArt (GET).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { AJUSTES, argumentos, costo, extDe, FALLO, FORMATOS, inicioMes, limpiaAjustes, limpiaEscena, limpiaEscenas, limpiaFicha, LISTO, MAX_ESCENAS, MODELOS, modelo, nombreModelo, organizacion, piezas, promptFinal, redondo, saldoDe, segundos, type Tipo } from "./nucleo.ts";
import { azar, descubre, pideTokens, registra, Respuesta, Sesion, SinConexion, type Tokens, urlPermiso } from "./imagineart.ts";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const VUELTA = `${URL_}/functions/v1/bl-tomas`, APP = "https://brandloopstudio.github.io/app/";
const BUCKET = "tomas", OUT = "assets", MAX = 500 * 1024 * 1024, MAX_TOMA = 120 * 1024 * 1024;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const clean = (s: unknown, n: number) => String(s ?? "").slice(0, n);
const uuid = (s: unknown) => (/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(String(s)) ? String(s) : "");
const te = new TextEncoder(), ahora = () => new Date().toISOString();
const luego = (p: Promise<unknown>) => { const q = p.catch((e) => console.error("bl-tomas:", String(e?.message || e).slice(0, 200))); try { (globalThis as any).EdgeRuntime.waitUntil(q); } catch { /* sin segundo plano */ } return q; };
const ok = <T>(r: { data: T; error: any }): T => { if (r.error) throw new Error(r.error.message); return r.data; };

async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { ok(await db.from("docs").upsert({ path, parent: path.split("/").slice(0, -1).join("/"), data, updated_at: ahora() })); }
async function member(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,role,brands,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled ? m : null;
}
async function sha256(s: string) { return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(s)))).map((b) => b.toString(16).padStart(2, "0")).join(""); }
async function esReloj(req: Request) {
  const k = req.headers.get("x-tomas-key") || ""; if (k.length < 32) return false;
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "tomas").maybeSingle(); return !!data?.data?.sha256 && data.data.sha256 === (await sha256(k));
}
const ajustes = async () => limpiaAjustes((await getDoc("ajustes/video-ia")) || AJUSTES);

// ---------- llave de la marca: la ficha (idea, ADN y guion) se guarda cifrada, igual que la parrilla ----------
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function b64(u: Uint8Array) { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, Array.from(u.subarray(i, i + 0x8000))); return btoa(s); }
async function brandKey(cid: string) {
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(); const jwk = data?.data?.priv, w = ((await getDoc("vault/agentkeys")) || {})[cid]?.w;
  if (!jwk || !w) throw new Error("La marca no tiene llave de agentes");
  const priv = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]);
  return await crypto.subtle.importKey("raw", new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, priv, ub64(w))), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
}
async function enc(k: CryptoKey, o: unknown, aad: string) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(aad) }, k, te.encode(JSON.stringify(o)))); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return b64(out); }
async function dec(k: CryptoKey, s: string, aad: string) { const u = ub64(s); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: te.encode(aad) }, k, u.slice(12)))); }
const aadF = (cid: string) => `video_piezas/${cid}`;

// ---------- conexión con ImagineArt ----------
async function secreto(): Promise<any> { const { data } = await db.from("bl_agent_secret").select("data").eq("id", "imagineart").maybeSingle(); return data?.data || {}; }
const guarda = async (p: Record<string, unknown>) => { ok(await db.rpc("bl_tomas_secreto", { p })); };
async function abre(): Promise<{ s: Sesion; c: any }> {
  for (let i = 0; i < 6; i++) {
    const c = await secreto(); if (!c.tokens?.access_token) throw new SinConexion("sin conectar");
    if (c.tokens.vence > Date.now() + 60000) return { s: await new Sesion(c.tokens.access_token).abre(), c };
    if (!c.tokens.refresh_token) { await guarda({ tokens: null }); throw new SinConexion("permiso vencido"); }
    if (ok(await db.rpc("bl_tomas_candado", { p_ms: 25000 }))) { // solo una llamada renueva el permiso; las demás esperan
      try { const t = await pideTokens((await descubre()).token, c.cliente, { grant_type: "refresh_token", refresh_token: c.tokens.refresh_token }, c.tokens as Tokens); await guarda({ tokens: t, candado: 0 }); }
      catch (e) { await guarda(e instanceof SinConexion ? { tokens: null, candado: 0 } : { candado: 0 }); throw e; }
    } else await new Promise((r) => setTimeout(r, 1500));
  }
  throw new Error("ImagineArt está ocupado");
}
async function leeSaldo(s: Sesion, org: string) { const n = saldoDe(await s.usa("get_balance", { org_id: org }, 20000)); if (n !== null) await guarda({ saldo: { n, at: Date.now() } }); return n; }
async function preparaCuenta() { // tras el permiso: cuenta, créditos y los campos que hoy piden sus herramientas
  const { s } = await abre(); const org = organizacion(await s.usa("select_organization", {}, 20000)); if (!org) throw new Error("ImagineArt no dijo qué cuenta es");
  const t = await s.herramientas(), h: Record<string, unknown> = {};
  for (const n of ["generate_image", "generate_video", "fetch_status", "get_balance", "create_upload_link", "user_upload"]) { const x = t.find((y: any) => y.name === n); if (x) h[n] = { description: clean(x.description, 6000), inputSchema: x.inputSchema }; }
  await guarda({ org, herramientas: h, nombres: t.map((x: any) => x.name).slice(0, 200) });
  return { org, saldo: await leeSaldo(s, org.id), herramientas: Object.keys(h) };
}
async function regreso(u: URL) {
  const vuelve = (r: string) => new Response(null, { status: 302, headers: { location: `${APP}?imagineart=${r}#video`, "cache-control": "no-store" } });
  const c = await secreto(), p = c.pend, state = u.searchParams.get("state") || "", code = u.searchParams.get("code") || "";
  if (!p?.state || p.state !== state || Date.now() - p.at > 15 * 60000) return vuelve("vencido");
  await guarda({ pend: null }); if (!code) return vuelve("no");
  try {
    const t = await pideTokens((await descubre()).token, c.cliente, { grant_type: "authorization_code", code, redirect_uri: c.cliente.vuelta, code_verifier: p.verificador });
    await guarda({ tokens: t, por: p.por, at: Date.now(), candado: 0 }); await preparaCuenta(); return vuelve("ok");
  } catch (e: any) { console.error("bl-tomas regreso:", String(e?.message || e).slice(0, 200)); return vuelve("error"); }
}

// ---------- tomas ----------
const firma = async (ruta: string | null, seg = 7200) => (ruta ? (await db.storage.from(BUCKET).createSignedUrl(ruta, seg)).data?.signedUrl || "" : "");
async function vistos() { // lo que ImagineArt ha cobrado de verdad, por modelo
  const r: any[] = ok(await db.from("video_tomas").select("modelo,segundos,creditos_real").eq("estado", "lista").gt("creditos_real", 0).order("lista_en", { ascending: false }).limit(200)) || [];
  const o: Record<string, number> = {}; for (const m of MODELOS) { const a = r.filter((x) => x.modelo === m.id).slice(0, 20).map((x) => +x.creditos_real / (m.tipo === "clip" ? x.segundos || 1 : 1)); if (a.length) o[m.id] = a.reduce((x, y) => x + y, 0) / a.length; } return o;
}
async function filaToma(p: any, n: number, version: number, e: any, aj: any, vs: Record<string, number>, mas: Record<string, unknown> = {}) {
  const m = modelo(e.modelo || (e.tipo === "clip" ? aj.clip : aj.imagen), e.tipo as Tipo), seg = segundos(m, e.segundos);
  return { pieza_id: p.id, cid: p.cid, n, version, tipo: e.tipo, que: e.que, prompt: e.prompt, segundos: seg, modelo: m.id, creditos_est: costo(m, seg, vs[m.id]), ...mas };
}
const pon = async (id: string, ch: Record<string, unknown>, de?: string[]) => { let q = db.from("video_tomas").update(ch).eq("id", id); if (de) q = q.in("estado", de); return (ok(await q.select("id")) || []).length > 0; };
async function envia(id: string) {
  if (!(await pon(id, { estado: "enviando", enviada_en: ahora() }, ["aprobada"]))) return; // otra llamada ya la tomó
  const t: any = ok(await db.from("video_tomas").select("*").eq("id", id).single()); let pedido = false;
  try {
    const p: any = ok(await db.from("video_piezas").select("formato").eq("id", t.pieza_id).single());
    const { s, c } = await abre(); const nom = t.tipo === "clip" ? "generate_video" : "generate_image", h = c.herramientas?.[nom]; if (!h || !c.org?.id) throw new Error("Falta leer las herramientas de ImagineArt");
    const m = modelo(t.modelo, t.tipo), real = nombreModelo(m, h.inputSchema); if (!real) throw new Error(`ImagineArt no ofrece ${m.nombre} en esta conexión`);
    let ref = ""; if (t.desde_id) { const d: any = ok(await db.from("video_tomas").select("ruta,cid,tipo").eq("id", t.desde_id).maybeSingle()); if (d?.cid === t.cid && d.tipo === "imagen") ref = await firma(d.ruta); }
    const antes = await leeSaldo(s, c.org.id);
    const args = argumentos(h.inputSchema, { org_id: c.org.id, model: real, prompt: promptFinal({ prompt: t.prompt, nota: t.nota, con_imagen: !!ref && t.tipo === "imagen" }), aspect_ratio: p.formato, duration: t.tipo === "clip" ? t.segundos : undefined, resolution: m.resolucion || undefined, image_url: ref || undefined, count: "count" in (h.inputSchema?.properties || {}) ? 1 : undefined });
    pedido = true; const a = piezas(await s.usa(nom, args, 90000)); if (!a.length) throw new Error("ImagineArt no dijo el número del pedido");
    await pon(id, { estado: "en_proceso", proveedor_id: a[0].id });
    try { const d = await leeSaldo(s, c.org.id); if (antes !== null && d !== null && antes > d) await pon(id, { creditos_real: redondo(antes - d) }); } catch { /* el cobro se ve después */ }
  } catch (e: any) { // si ImagineArt contestó que no, no hubo cobro; si se cortó después de pedir, no se sabe y no se repite sola
    await pon(id, { estado: pedido && !(e instanceof Respuesta) ? "dudosa" : "fallida", error: clean(e?.message || e, 300) }, ["enviando"]);
  }
}
async function recoge(t: any, s: Sesion) {
  const a = piezas(await s.usa("fetch_status", { id: t.proveedor_id, sync: false }, 45000)); const x = a.find((y) => y.id === t.proveedor_id) || a[0]; if (!x) return; const st = String(x.status || "").toLowerCase();
  if (FALLO.has(st)) { await pon(t.id, { estado: "fallida", creditos_real: null, error: clean(x.error || x.message || st, 300) }, ["en_proceso"]); return; }
  if (!LISTO.has(st) || !x.mediaUrl) { if (Date.now() - Date.parse(t.enviada_en) > 60 * 60000) await pon(t.id, { estado: "dudosa", error: "Pasó una hora sin terminar" }, ["en_proceso"]); return; }
  if (!/^https:\/\//.test(x.mediaUrl)) throw new Error("Enlace inesperado");
  const r = await fetch(x.mediaUrl, { signal: AbortSignal.timeout(90000) }); if (!r.ok) throw new Error(`No se pudo copiar la toma (${r.status})`);
  if (+(r.headers.get("content-length") || 0) > MAX_TOMA) throw new Error("La toma pesa demasiado");
  const mime = (r.headers.get("content-type") || "").split(";")[0].trim(), ext = extDe(mime, t.tipo), tipo = { mp4: "video/mp4", mov: "video/quicktime", webm: "video/webm", png: "image/png", webp: "image/webp", jpg: "image/jpeg" }[ext]!;
  const ruta = `${t.cid}/${t.pieza_id}/${t.id}.${ext}`, sub = await db.storage.from(BUCKET).upload(ruta, await r.arrayBuffer(), { contentType: tipo, upsert: true }); if (sub.error) throw new Error(sub.error.message);
  await pon(t.id, { estado: "lista", ruta, mime: tipo, origen: clean(x.mediaUrl, 1500), lista_en: ahora() }, ["en_proceso"]);
}
async function reloj() { // manda lo aprobado, recoge lo terminado y marca lo que se cortó a la mitad
  const r = { enviadas: 0, vistas: 0, fallas: 0 };
  ok(await db.from("video_tomas").update({ estado: "dudosa", error: "Se cortó al enviarla" }).eq("estado", "enviando").lt("enviada_en", new Date(Date.now() - 5 * 60000).toISOString()));
  for (const t of (ok(await db.from("video_tomas").select("id").eq("estado", "aprobada").order("aprobada_en").limit(4)) as any[]) || []) { await envia(t.id); r.enviadas++; }
  const L = (ok(await db.from("video_tomas").select("*").eq("estado", "en_proceso").order("enviada_en").limit(8)) as any[]) || []; if (!L.length) return r;
  const { s } = await abre(); for (const t of L) try { await recoge(t, s); r.vistas++; } catch (e: any) { if (e instanceof SinConexion) throw e; r.fallas++; console.error("bl-tomas recoge:", clean(e?.message || e, 200)); }
  return r;
}

// ---------- lo que ve la pantalla ----------
async function conexion(fresco = false) {
  const c = await secreto(), con = !!c.tokens?.access_token; let n = c.saldo?.n ?? null;
  if (con && c.org?.id && (fresco || !c.saldo || Date.now() - c.saldo.at > 10 * 60000)) try { const { s } = await abre(); n = await leeSaldo(s, c.org.id); } catch (e) { if (e instanceof SinConexion) return { conectada: false, vencio: true, creditos: null, lista: false }; }
  return { conectada: con, vencio: !con && !!c.org, creditos: n, cuenta: c.org?.nombre || "", lista: !!(c.herramientas?.generate_image && c.org?.id) };
}
async function usado(cid: string) { const r: any[] = ok(await db.from("video_tomas").select("creditos_real,creditos_est").eq("cid", cid).gte("aprobada_en", inicioMes(Date.now())).in("estado", ["aprobada", "enviando", "en_proceso", "lista", "dudosa"])) || []; return redondo(r.reduce((s, x) => s + +(x.creditos_real ?? x.creditos_est), 0)); }
const vista = async (t: any) => ({ id: t.id, n: t.n, version: t.version, tipo: t.tipo, que: t.que, prompt: promptFinal({ prompt: t.prompt, nota: t.nota, con_imagen: !!t.desde_id && t.tipo === "imagen" }), base: t.prompt, nota: t.nota, desde: t.desde_id, segundos: t.segundos, modelo: t.modelo, estado: t.estado, est: +t.creditos_est, real: t.creditos_real === null ? null : +t.creditos_real, url: t.estado === "lista" ? await firma(t.ruta) : "", mime: t.mime || "", error: t.error || "", creado: t.creado });
async function detalle(cid: string, id: string) {
  const p: any = ok(await db.from("video_piezas").select("*").eq("id", id).eq("cid", cid).maybeSingle()); if (!p) return null;
  const [T, F, C] = await Promise.all([db.from("video_tomas").select("*").eq("pieza_id", id).order("n").order("version"), db.from("video_finales").select("*").eq("pieza_id", id).eq("subido", true).order("n"), db.from("video_cambios").select("*").eq("pieza_id", id).order("creado")]);
  return { id, titulo: p.titulo, formato: p.formato, estado: p.estado, post: p.post_id || "", creado: p.creado, ficha: await dec(await brandKey(cid), p.ficha_e, aadF(cid)), tomas: await Promise.all(((ok(T) as any[]) || []).map(vista)),
    finales: await Promise.all(((ok(F) as any[]) || []).map(async (f) => ({ id: f.id, n: f.n, nombre: f.nombre, url: await firma(f.ruta), creado: f.creado }))), cambios: ((ok(C) as any[]) || []).map((c) => ({ id: c.id, final: c.final_id, texto: c.texto, segundo: c.segundo === null ? null : +c.segundo, por: c.por, creado: c.creado, hecho: !!c.hecho_en })) };
}
async function lista(cid: string) {
  const P: any[] = ok(await db.from("video_piezas").select("id,titulo,formato,estado,creado").eq("cid", cid).neq("estado", "archivada").order("creado", { ascending: false }).limit(40)) || []; if (!P.length) return [];
  const T: any[] = ok(await db.from("video_tomas").select("pieza_id,n,version,estado,ruta,tipo").in("pieza_id", P.map((p) => p.id)).order("n").order("version", { ascending: false })) || [];
  const C: any[] = ok(await db.from("video_cambios").select("pieza_id").in("pieza_id", P.map((p) => p.id)).is("hecho_en", null)) || [], F: any[] = ok(await db.from("video_finales").select("pieza_id").in("pieza_id", P.map((p) => p.id)).eq("subido", true)) || [];
  return await Promise.all(P.map(async (p) => { const t = T.filter((x) => x.pieza_id === p.id), foto = t.find((x) => x.estado === "lista" && x.tipo === "imagen") || t.find((x) => x.estado === "lista"); return { ...p, escenas: new Set(t.map((x) => x.n)).size, listas: new Set(t.filter((x) => x.estado === "lista").map((x) => x.n)).size, camino: t.some((x) => ["aprobada", "enviando", "en_proceso"].includes(x.estado)), foto: foto ? await firma(foto.ruta) : "", clip: foto?.tipo === "clip", final: F.some((x) => x.pieza_id === p.id), cambios: C.filter((x) => x.pieza_id === p.id).length }; }));
}
async function crea(cid: string, b: any, por: string) {
  const ficha = limpiaFicha(b), es = limpiaEscenas(b.escenas); if (!es.length) return null; const aj = await ajustes(), vs = await vistos();
  const p: any = ok(await db.from("video_piezas").insert({ cid, titulo: clean(b.titulo, 120).trim() || "Video sin nombre", formato: FORMATOS.includes(b.formato) ? b.formato : "9:16", ficha_e: await enc(await brandKey(cid), ficha, aadF(cid)), creado_por: por }).select("*").single());
  ok(await db.from("video_tomas").insert(await Promise.all(es.map((e, i) => filaToma(p, i + 1, 1, e, aj, vs))))); return p.id as string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method === "GET") { const u = new URL(req.url); return u.searchParams.has("state") ? await regreso(u) : err("failed", "", 404); }
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }
  try {
    if (req.headers.get("x-tomas-key")) {
      if (!(await esReloj(req))) return err("not_granted", "Llave inválida", 401);
      if (b.mode === "reloj") return json(await reloj());
      if (b.mode === "revisa") return json({ permiso: await descubre(), conexion: await conexion() }); // comprueba que se llega a ImagineArt; no gasta
      if (b.mode === "cuenta") return json(await preparaCuenta());
      return err("failed", "Modo desconocido", 400);
    }
    const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
    if (m.role !== "admin") return err("not_granted", "Solo la dirección entra aquí", 403); // ninguna cuenta de cliente genera
    const cid = clean(b.cid, 40).replace(/[^a-z0-9_-]/gi, ""); if (!cid) return err("failed", "Falta la marca", 400);

    if (b.mode === "estado") { const aj = await ajustes(); return json({ conexion: await conexion(b.fresco === true), ajustes: aj, usado: await usado(cid), list: await lista(cid), modelos: MODELOS.map((x) => ({ id: x.id, nombre: x.nombre, tipo: x.tipo })) }); }
    if (b.mode === "conectar") { // el permiso lo da ella en imagine.art; aquí nunca pasa su contraseña
      const d = await descubre(); let c = (await secreto()).cliente; if (!c?.client_id || c.vuelta !== VUELTA) { c = await registra(d.registro, VUELTA); await guarda({ cliente: c }); }
      const pend = { state: azar(), verificador: azar(48), por: m.uname, at: Date.now() }; await guarda({ pend }); return json({ url: await urlPermiso(d.authorize, c, pend.state, pend.verificador) });
    }
    if (b.mode === "desconectar") { await guarda({ tokens: null, org: null, saldo: null, herramientas: null, pend: null }); return json({ ok: true }); }
    if (b.mode === "ajustes") { const a = limpiaAjustes({ ...(await ajustes()), ...(b.ajustes || {}) }); await put("ajustes/video-ia", { ...a, por: m.uname, at: Date.now() }); return json({ ajustes: a }); }
    if (b.mode === "crear") { const id = await crea(cid, b, m.uname); return id ? json({ id }) : err("vacio", "Faltan las escenas"); }

    const id = uuid(b.id); const p: any = id ? ok(await db.from("video_piezas").select("*").eq("id", id).eq("cid", cid).maybeSingle()) : null; if (!p) return err("no_existe", "No existe el video");
    const toca = () => db.from("video_piezas").update({ actualizado: ahora() }).eq("id", id);
    const laToma = async () => (uuid(b.toma) ? ok(await db.from("video_tomas").select("*").eq("id", b.toma).eq("pieza_id", id).eq("cid", cid).maybeSingle()) : null) as any;
    if (b.mode === "pieza") return json(await detalle(cid, id));
    if (b.mode === "ficha") { const k = await brandKey(cid), f = await dec(k, p.ficha_e, aadF(cid)); ok(await db.from("video_piezas").update({ titulo: b.titulo ? clean(b.titulo, 120) : p.titulo, ficha_e: await enc(k, { ...f, ...(b.guion !== undefined ? { guion: clean(b.guion, 4000) } : {}) }, aadF(cid)), actualizado: ahora() }).eq("id", id)); return json({ ok: true }); }
    if (b.mode === "archivar") { ok(await db.from("video_piezas").update({ estado: "archivada" }).eq("id", id)); return json({ ok: true }); }
    if (b.mode === "escena") { // agregar una escena, o corregir una que todavía no se ha pedido
      const e = limpiaEscena(b.escena); if (!e.prompt) return err("vacio", "Escribe qué se ve"); const aj = await ajustes(), vs = await vistos();
      if (b.toma) { const t = await laToma(); if (!t || !["borrador", "fallida"].includes(t.estado)) return err("ya_pedida"); const f: any = await filaToma(p, t.n, t.version, e, aj, vs); await pon(t.id, { tipo: f.tipo, que: f.que, prompt: f.prompt, segundos: f.segundos, modelo: f.modelo, creditos_est: f.creditos_est, estado: "borrador", error: null, proveedor_id: null }, ["borrador", "fallida"]); }
      else { const T: any[] = ok(await db.from("video_tomas").select("n").eq("pieza_id", id)) || [], ns = new Set(T.map((x) => x.n)); if (ns.size >= MAX_ESCENAS) return err("muchas"); ok(await db.from("video_tomas").insert(await filaToma(p, Math.max(0, ...ns) + 1, 1, e, aj, vs))); }
      await toca(); return json({ ok: true });
    }
    if (b.mode === "quitar") { const t = await laToma(); if (!t || !["borrador", "fallida"].includes(t.estado)) return err("ya_pedida"); ok(await db.from("video_tomas").delete().eq("id", t.id).in("estado", ["borrador", "fallida"])); return json({ ok: true }); }
    if (b.mode === "cambio" || b.mode === "animar") { // versión nueva de una escena: con la nota de la persona, o la imagen puesta en movimiento
      const t = await laToma(), dud = t?.estado === "dudosa"; if (!t || (t.estado !== "lista" && !(dud && b.mode === "cambio"))) return err("no_lista"); const nota = clean(b.nota, 600).trim(); if (b.mode === "cambio" && !nota && !dud) return err("vacio");
      const V: any[] = ok(await db.from("video_tomas").select("id,version,estado").eq("pieza_id", id).eq("n", t.n)) || []; if (V.some((x) => x.estado !== "lista" && x.estado !== "fallida" && x.estado !== "dudosa")) return err("hay_otra");
      const aj = await ajustes(), vs = await vistos(), anima = b.mode === "animar", e = { que: t.que, prompt: t.prompt, tipo: anima ? "clip" : t.tipo, segundos: anima ? b.segundos || 5 : t.segundos, modelo: anima ? aj.clip : t.modelo };
      ok(await db.from("video_tomas").insert(await filaToma(p, t.n, Math.max(...V.map((x) => x.version)) + 1, e, aj, vs, { nota: nota || (dud ? t.nota : ""), desde_id: t.tipo === "imagen" && !dud ? t.id : t.desde_id }))); await toca(); return json({ ok: true });
    }
    if (b.mode === "aprobar") { // su sí: una o varias tomas, cada una con el costo que vio
      const c = await conexion(true); if (!c.conectada || !c.lista) return err("sin_conexion"); if (c.creditos === null) return err("sin_saldo_leido");
      const out: Record<string, string> = {}; for (const x of (Array.isArray(b.tomas) ? b.tomas : []).slice(0, MAX_ESCENAS)) { const t = uuid(x?.id); if (!t) continue; const { data: es } = await db.from("video_tomas").select("id").eq("id", t).eq("pieza_id", id).maybeSingle(); out[t] = es ? String(ok(await db.rpc("bl_tomas_aprobar", { p_toma: t, p_max: +x.max || 0, p_por: m.uname, p_saldo: c.creditos, p_desde: inicioMes(Date.now()) }))) : "no_existe"; }
      if (Object.values(out).includes("ok")) luego(reloj()); const mal = Object.values(out).find((v) => v !== "ok"); if (!Object.values(out).includes("ok")) return err(mal || "vacio"); return json({ ok: true, tomas: out });
    }
    if (b.mode === "avance") { luego(reloj()); return json(await detalle(cid, id)); }
    if (b.mode === "subir") { // el video ya armado: sube directo al bucket privado con un enlace de un solo uso
      if ((+b.size || 0) > MAX) return err("muy_grande"); const ext = (clean(b.name, 200).toLowerCase().match(/\.(mp4|mov|webm)$/) || [, "mp4"])[1];
      const { data: U } = await db.from("video_finales").select("n").eq("pieza_id", id).order("n", { ascending: false }).limit(1); const n = ((U || [])[0]?.n || 0) + 1, ruta = `${cid}/${id}/video-v${n}-${azar(6)}.${ext}`;
      const s = await db.storage.from(BUCKET).createSignedUploadUrl(ruta); if (!s.data) return err("failed"); const f: any = ok(await db.from("video_finales").insert({ pieza_id: id, cid, n, ruta, nombre: clean(b.name, 120), bytes: +b.size || 0, por: m.uname }).select("id").single()); return json({ final: f.id, url: s.data.signedUrl });
    }
    if (b.mode === "subido") { const f: any = uuid(b.final) ? ok(await db.from("video_finales").select("*").eq("id", b.final).eq("pieza_id", id).maybeSingle()) : null; if (!f) return err("no_existe"); if (!(await db.storage.from(BUCKET).createSignedUrl(f.ruta, 60)).data) return err("no_llego"); ok(await db.from("video_finales").update({ subido: true }).eq("id", f.id)); await toca(); return json({ ok: true, n: f.n }); }
    if (b.mode === "pedir") { const texto = clean(b.texto, 1200).trim(); if (!texto) return err("vacio"); const sg = b.segundo === null || b.segundo === undefined || !Number.isFinite(+b.segundo) ? null : Math.max(0, Math.min(3600, +b.segundo)); ok(await db.from("video_cambios").insert({ pieza_id: id, cid, final_id: uuid(b.final) || null, texto, segundo: sg, por: m.uname })); await toca(); return json({ ok: true }); }
    if (b.mode === "hecho") { if (!uuid(b.cambio)) return err("no_existe"); ok(await db.from("video_cambios").update(b.hecho === false ? { hecho_en: null, hecho_por: null } : { hecho_en: ahora(), hecho_por: m.uname }).eq("id", b.cambio).eq("pieza_id", id)); return json({ ok: true }); }
    if (b.mode === "parrilla") { // el video aprobado por ella entra a la parrilla de la marca como «Por aprobar»; publicar sigue su camino de siempre
      const f: any = uuid(b.final) ? ok(await db.from("video_finales").select("*").eq("id", b.final).eq("pieza_id", id).eq("subido", true).maybeSingle()) : null; if (!f) return err("no_existe");
      const k = await brandKey(cid), ficha = await dec(k, p.ficha_e, aadF(cid)), ext = f.ruta.split(".").pop(), dest = `videos-editados/${cid}/${id}/v${f.n}-${azar(9)}.${ext}`;
      const cp = await db.storage.from(BUCKET).copy(f.ruta, dest, { destinationBucket: OUT }); if (cp.error) throw new Error(cp.error.message); const url = db.storage.from(OUT).getPublicUrl(dest).data.publicUrl, createdAt = Date.now(), pid = `video-${id}`;
      const [vw, vh] = ({ "9:16": [1080, 1920], "3:4": [1080, 1440], "1:1": [1080, 1080], "16:9": [1920, 1080] } as Record<string, number[]>)[p.formato];
      await put(`clients/${cid}/posts/${pid}`, { e: await enc(k, { title: p.titulo, channel: "Instagram", format: "Reel / TikTok (video)", caption: clean(b.caption, 2200), hashtags: [], visual: "", date: "", status: "pending", comment: "", source: "video-imagineart", createdAt, createdBy: "Brandloop", video: url, vw, vh, poster: "", downloads: [{ name: `${clean(p.titulo, 60)}.${ext}`, url }], idea: ficha.idea?.texto || "" }, `clients/${cid}/posts`), createdAt });
      ok(await db.from("video_piezas").update({ estado: "parrilla", post_id: pid, actualizado: ahora() }).eq("id", id)); return json({ ok: true, post: pid });
    }
    return err("failed", "Modo desconocido", 400);
  } catch (e: any) {
    if (e instanceof SinConexion) return err("sin_conexion", "ImagineArt no está conectado");
    console.error("bl-tomas:", clean(e?.message || e, 300)); return err("failed", "No se pudo completar");
  }
});
