// Brandloop · bl-video: la «ventanilla» del editor de videos.
// La marca sube su video crudo desde la app → queda en el bucket privado «videos» → se avisa al agente editor
// (GitHub Actions del repo privado brandloop-editor) → el agente lo edita y lo devuelve → aquí se guarda como
// pieza «Por aprobar» en la parrilla cifrada de esa marca (clients/{cid}/posts), con la llave de agentes.
// Los trabajos viven en docs/videojobs/{id} (sin datos privados: solo marca, estado y rutas).
// Dos tipos de llamada: la app (sesión + permiso sobre la marca) y el agente (encabezado x-video-key, comparado por hash).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const db = createClient(URL_, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const A_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const MODEL = Deno.env.get("BL_VIDEO_MODEL") || "claude-sonnet-5-5";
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
async function isWorker(req: Request) {
  const k = req.headers.get("x-video-key") || ""; if (k.length < 32) return false;
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "video").maybeSingle();
  return !!data?.data?.sha256 && (await sha256(k)) === data.data.sha256;
}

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

// ---------- aviso al agente editor (GitHub Actions) ----------
async function dispatch(id: string) {
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "github").maybeSingle();
  const tok = Deno.env.get("GITHUB_DISPATCH_TOKEN") || data?.data?.token, repo = Deno.env.get("BL_EDITOR_REPO") || data?.data?.repo || "brandloopstudio/brandloop-editor";
  if (!tok) return "sin_aviso";
  const r = await fetch(`https://api.github.com/repos/${repo}/dispatches`, { method: "POST", headers: { authorization: `Bearer ${tok}`, accept: "application/vnd.github+json", "content-type": "application/json", "user-agent": "brandloop-video" }, body: JSON.stringify({ event_type: "editar-video", client_payload: { id } }) });
  return r.ok ? "avisado" : `aviso_fallo_${r.status}`;
}

// ---------- plan de edición: dónde va cada efecto (lo decide el modelo con las reglas de Luisa) ----------
const REGLAS = `Eres el editor de videos de Brandloop. Recibes la transcripción palabra por palabra (con segundos) de un video de una persona hablando a cámara para la marca indicada. Devuelves SOLO un JSON con el plan de edición.
Reglas (de la directora creativa, obligatorias):
- Entre 3 y 4 efectos en todo el video, cada uno en el momento en que se dice lo que lo justifica. El resto del tiempo, nada.
- Primeros segundos (0.2 a ~2.8 s): "orbit-objects" con 4 a 6 emojis de OBJETOS del tema exacto que se habla (ej. telemedicina → 📱|🩺|💻|💊|📋|🏥). Nunca caras, banderas ni símbolos sueltos.
- La palabra o tema central, justo cuando se dice: "glass-type" (letras de vidrio detrás) o "pull-back" (se aleja y aparece detrás), con 1 a 2 palabras tomadas TAL CUAL de la transcripción.
- Una cifra dicha (%, montos, años): "glass-type" con esa cifra exacta como se dijo.
- Cambio de tema claro: "zoom-through" de 0.7 s.
- Nada inventado: todo texto sale de lo que la persona dijo. Nunca la palabra "Claude".
- Efectos de 1.5 a 3.5 s (zoom-through 0.7 s), sin encimarse, separados al menos 2 s.
- "hook": título de arriba para los primeros 3 s, máx. 9 palabras, con la idea central de lo que se enseña (no un ejemplo de pasada), sin eslóganes.
- "caption": texto del post en español de Guatemala, 2 a 4 frases, trato de usted, basado solo en lo dicho; "hashtags": 3 a 5 sin #.
- "title": nombre corto de la pieza (máx. 8 palabras).
Formato: {"hook":"","title":"","caption":"","hashtags":[],"effects":[{"fx":"orbit-objects","start":0.2,"end":2.8,"objects":"📱|🩺"},{"fx":"glass-type","start":0,"end":0,"text":""},{"fx":"pull-back","start":0,"end":0,"text":""},{"fx":"zoom-through","start":0,"end":0}]}`;

async function plan(job: any, words: any[], dur: number) {
  if (!A_KEY) throw new Error("Falta la llave de IA en el servidor");
  const tx = words.map((w) => `${Number(w.s).toFixed(2)} ${clean(w.w, 40)}`).join("\n").slice(0, 60000);
  const body = { model: MODEL, max_tokens: 1500, system: REGLAS, messages: [{ role: "user", content: `Marca: ${clean(job.brand?.name, 80)}\nDuración: ${dur.toFixed(1)} s\nTranscripción (segundo palabra):\n${tx}` }] };
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": "2023-06-01", "content-type": "application/json", "x-api-key": A_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) });
  const j = await r.json(); if (!r.ok) throw new Error(j?.error?.message || `IA ${r.status}`);
  const text = (j.content || []).map((c: any) => c.text || "").join(""); const m = text.match(/\{[\s\S]*\}/); if (!m) throw new Error("La IA no devolvió un plan");
  const p = JSON.parse(m[0]);
  const ok = new Set(["orbit-objects", "glass-type", "pull-back", "zoom-through"]);
  const fx = (Array.isArray(p.effects) ? p.effects : []).filter((e: any) => ok.has(e.fx)).map((e: any) => ({ ...e, start: Math.max(0, +e.start || 0), end: Math.min(dur, +e.end || 0), text: clean(e.text, 24).replace(/claude/ig, "").trim() }))
    .filter((e: any) => e.end - e.start >= 0.4 && (e.fx === "orbit-objects" || e.fx === "zoom-through" || e.text)).sort((a: any, b: any) => a.start - b.start).slice(0, 4);
  const u = j.usage || {}; // se guardan los tokens; el costo lo calcula el agente financiero con la tarifa vigente
  return { hook: clean(p.hook, 90), title: clean(p.title, 80), caption: clean(p.caption, 1200), hashtags: (p.hashtags || []).slice(0, 5).map((h: any) => clean(h, 40).replace(/^#/, "")), effects: fx, model: MODEL, tokens: { in: u.input_tokens || 0, out: u.output_tokens || 0 } };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let b: any; try { b = await req.json(); } catch { return err("failed", "Cuerpo inválido", 400); }

  // ===== el agente editor =====
  if (req.headers.get("x-video-key")) {
    if (!(await isWorker(req))) return err("not_granted", "Llave inválida", 401);
    if (b.mode === "prueba") { // solo para probar el recorrido con una marca de prueba (cid «prueba-…»), nunca con una marca real
      const cid = clean(b.cid, 40).replace(/[^a-z0-9_-]/gi, ""); if (!cid.startsWith("prueba-")) return err("not_granted", "Solo marcas de prueba");
      const id = crypto.randomUUID(); const src = `${cid}/${id}/original.mp4`;
      const s = await db.storage.from(BUCKET).createSignedUploadUrl(src); if (!s.data) return err("failed", "No se pudo preparar la subida");
      await put(`videojobs/${id}`, { id, cid, src, ext: "mp4", status: "subiendo", name: clean(b.name, 120) || "Video de prueba", size: 0, by: "prueba", createdAt: Date.now() });
      return json({ id, url: s.data.signedUrl });
    }
    const id = idOk(b.id); const job = id ? await getDoc(`videojobs/${id}`) : null; if (!job) return err("no_existe", "No existe el trabajo");
    if (b.mode === "prueba-encolar") { if (!String(job.cid).startsWith("prueba-")) return err("not_granted"); const brand = b.brand || {};
      await patchJob(id, { status: "en_cola", subs: b.subs === "minus" ? "minus" : "mayus", formats: b.formats || ["origen"], brand }); return json({ ok: true, aviso: await dispatch(id) }); }
    if (b.mode === "tomar") {
      if (job.status === "listo") return err("ya_listo", "Ese video ya se editó");
      const dl = await db.storage.from(BUCKET).createSignedUrl(job.src, 3600);
      await patchJob(id, { status: "editando", startedAt: Date.now(), run: clean(b.run, 200) });
      return json({ job: { id, cid: job.cid, brand: job.brand, subs: job.subs, formats: job.formats, ext: job.ext }, download: dl.data?.signedUrl || "" });
    }
    if (b.mode === "paso") { await patchJob(id, { step: clean(b.step, 80) }); return json({ ok: true }); }
    if (b.mode === "plan") {
      try { const p = await plan(job, Array.isArray(b.words) ? b.words.slice(0, 6000) : [], +b.dur || 0); await patchJob(id, { plan: p, step: "plan" }); return json(p); }
      catch (e: any) { return err("plan_fallo", String(e?.message || e).slice(0, 200)); }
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
      const p = job.plan || {}; const createdAt = Date.now();
      const downloads = Object.entries(files).filter(([n]) => n.endsWith(".mp4")).map(([n, u]) => ({ name: n === "reel.mp4" ? `${clean(p.title || "reel", 60)}.mp4` : `${clean(p.title || "reel", 60)} (4x5).mp4`, url: u }));
      const post = { title: p.title || "Video editado", channel: "Instagram", format: "Reel / TikTok (video)", caption: p.caption || "", hashtags: p.hashtags || [], visual: "", date: "", status: "pending", comment: "", source: "editor-video", createdAt, createdBy: "Brandloop", video: main, vw: +b.vw || 1080, vh: +b.vh || 1920, poster: files["poster.jpg"] || "", downloads, videoJob: id };
      const k = await brandKey(job.cid);
      if (!k) { await patchJob(id, { status: "listo_app", post, doneAt: createdAt, ms: +b.ms || 0 }); return json({ ok: true, via: "app" }); }
      const pid = `video-${id}`;
      await put(`clients/${job.cid}/posts/${pid}`, { e: await enc(k, post, `clients/${job.cid}/posts`), createdAt });
      await patchJob(id, { status: "listo", postId: pid, doneAt: createdAt, ms: +b.ms || 0 });
      return json({ ok: true, via: "servidor", postId: pid });
    }
    if (b.mode === "fallar") { await patchJob(id, { status: "error", error: clean(b.message, 300), doneAt: Date.now() }); return json({ ok: true }); }
    return err("failed", "Modo desconocido", 400);
  }

  // ===== la app =====
  const m = await member(req); if (!m) return err("not_granted", "Sin sesión", 401);
  const cid = clean(b.cid, 40).replace(/[^a-z0-9_-]/gi, ""); if (!cid) return err("failed", "Falta la marca", 400);
  if (m.role !== "admin" && !(m.brands || []).includes(cid)) return err("not_granted", "Sin acceso a esta marca", 403);

  if (b.mode === "subir") {
    const size = +b.size || 0; if (size > MAX) return err("muy_grande", "El video pesa más de 1 GB");
    const ext = (clean(b.name, 200).toLowerCase().match(/\.(mp4|mov|m4v|webm)$/) || [, "mp4"])[1];
    const id = crypto.randomUUID(); const src = `${cid}/${id}/original.${ext}`;
    const s = await db.storage.from(BUCKET).createSignedUploadUrl(src);
    if (s.error || !s.data) return err("failed", "No se pudo preparar la subida");
    await put(`videojobs/${id}`, { id, cid, src, ext, status: "subiendo", name: clean(b.name, 120), size, by: m.uname, createdAt: Date.now() });
    return json({ id, path: src, token: s.data.token, url: s.data.signedUrl });
  }
  const id = idOk(b.id);
  if (b.mode === "encolar") {
    const job = await getDoc(`videojobs/${id}`); if (!job || job.cid !== cid) return err("no_existe", "No existe el video");
    const brand = b.brand || {};
    const n = await patchJob(id, {
      status: "en_cola", subs: b.subs === "minus" ? "minus" : "mayus", formats: b.formats?.includes?.("4:5") ? ["origen", "4:5"] : ["origen"],
      brand: { name: clean(brand.name, 80), logoUrl: clean(brand.logoUrl, 400000), logoOnDark: clean(brand.logoOnDark, 400000), color: clean(brand.color, 20), palette: (brand.palette || []).slice(0, 8).map((x: any) => clean(typeof x === "string" ? x : x?.hex, 20)) },
    });
    const aviso = await dispatch(id); await patchJob(id, { aviso });
    return json({ ok: true, status: n.status, aviso });
  }
  if (b.mode === "estado") {
    const { data } = await db.from("docs").select("data").eq("parent", "videojobs").order("updated_at", { ascending: false }).limit(200);
    const list = (data || []).map((r: any) => r.data).filter((j: any) => j && j.cid === cid && j.status !== "importado" && j.status !== "subiendo")
      .slice(0, 20).map((j: any) => ({ id: j.id, name: j.name, status: j.status, step: j.step || "", createdAt: j.createdAt, doneAt: j.doneAt || 0, post: j.status === "listo_app" ? j.post : undefined, error: j.status === "error" ? "No se pudo editar este video." : "" }));
    return json({ list });
  }
  if (b.mode === "importado") { const job = await getDoc(`videojobs/${id}`); if (job && job.cid === cid) await patchJob(id, { status: "importado", post: null }); return json({ ok: true }); }
  if (b.mode === "reintentar") { const job = await getDoc(`videojobs/${id}`); if (!job || job.cid !== cid) return err("no_existe"); await patchJob(id, { status: "en_cola", error: "" }); return json({ ok: true, aviso: await dispatch(id) }); }
  return err("failed", "Modo desconocido", 400);
});
