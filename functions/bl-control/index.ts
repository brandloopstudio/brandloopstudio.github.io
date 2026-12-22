// Brandloop · Control de la directora (app «Brandloop Control» en el celular de Luisa).
// Junta en un solo lugar lo que necesita su atención y le manda avisos al teléfono (Web Push):
//   1) estado de las 4 IA (Claude, ChatGPT, Gemini, Perplexity) que deja el chequeo nocturno en nightly/alerts;
//   2) emergencias de escucha social: menciones negativas o de riesgo y alertas de crisis (clients/<cid>/docs/escucha, cifrado);
//   3) posts por subir: la parrilla de cada marca (clients/<cid>/posts, cifrada) y la cola de publicación (office/<cid>/queue);
//   4) comentarios dentro de la app, separados por marca: cambios pedidos en posts, ideas del próximo mes, LinkedIn, «Así trabajamos» y oficina (ver bandeja()).
// Solo la dirección (members.role = admin) la puede leer. Los avisos internos nunca van a pantallas de clientes.
// 5) salud del sistema: relojes, funciones, escucha por marca, eye tracking, IA y publicación (ver salud()).
// Modos: panel · comentarios · vapid · suscribir · quitar · probar · leer (con sesión de la directora) · revisar (reloj del servidor, x-agent-key).
// No cambia mediciones ni otros relojes: solo lee y avisa. Guarda su estado en control/* (solo administración puede leerlo).
import { createClient } from "npm:@supabase/supabase-js@2.45.4";
import { enviar, nuevaVapid, type Sub, type Vapid } from "./webpush.ts";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const AGENT_KEY = Deno.env.get("AGENT_KEY") || "";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-agent-key", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "content-type": "application/json" } });
const err = (code: string, message = "", s = 200) => json({ error: { code, message } }, s);
const parentOf = (p: string) => p.split("/").slice(0, -1).join("/");
const te = new TextEncoder(), td = new TextDecoder();
const ub64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const gt = () => new Date(Date.now() - 6 * 3600e3);                     // hora de Guatemala (UTC-6, sin horario de verano)
const dia = (d: Date) => d.toISOString().slice(0, 10);
const masDias = (n: number) => dia(new Date(gt().getTime() + n * 864e5));
const IAS = ["Claude", "ChatGPT", "Gemini", "Perplexity"];

async function getDoc(path: string) { const { data } = await db.from("docs").select("data").eq("path", path).maybeSingle(); return data ? data.data : null; }
async function put(path: string, data: unknown) { const { error } = await db.from("docs").upsert({ path, parent: parentOf(path), data, updated_at: new Date().toISOString() }); if (error) throw new Error(error.message); }
async function del(path: string) { await db.from("docs").delete().eq("path", path); }
async function lista(parent: string) { const out: { path: string; data: any }[] = []; for (let f = 0; ; f += 1000) { const { data } = await db.from("docs").select("path,data").eq("parent", parent).range(f, f + 999); out.push(...(data || [])); if (!data || data.length < 1000) break; } return out; }

// ---------- llaves de las marcas (las mismas que usan los agentes) ----------
let PRIV: CryptoKey | null = null; const KEYS: Record<string, CryptoKey | null> = {}; let AK: any = null;
async function brandKey(cid: string) {
  if (cid in KEYS) return KEYS[cid];
  if (!PRIV) { const { data } = await db.from("bl_agent_secret").select("data").eq("id", "rsa").maybeSingle(); const jwk = data?.data?.priv; if (!jwk) return (KEYS[cid] = null); PRIV = await crypto.subtle.importKey("jwk", jwk, { name: "RSA-OAEP", hash: "SHA-256" }, false, ["decrypt"]); }
  if (!AK) AK = (await getDoc("vault/agentkeys")) || {};
  const w = AK[cid]?.w; if (!w) return (KEYS[cid] = null);
  try { const raw = new Uint8Array(await crypto.subtle.decrypt({ name: "RSA-OAEP" }, PRIV!, ub64(w))); return (KEYS[cid] = await crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, ["decrypt"])); } catch (_) { return (KEYS[cid] = null); }
}
async function dec(k: CryptoKey, s: string, aad: string) { const u = ub64(s); return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12), additionalData: te.encode(aad) }, k, u.slice(12)))); }
async function abrir(cid: string, row: any, aad: string) { if (!row) return null; if (!row.e) return row; const k = await brandKey(cid); if (!k) return null; try { return await dec(k, row.e, aad); } catch (_) { return null; } }

// ---------- quién llama ----------
async function directora(req: Request) {
  const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, ""); if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt); if (!data?.user) return null;
  const { data: m } = await db.from("members").select("uname,name,role,disabled").eq("uid", data.user.id).maybeSingle();
  return m && !m.disabled && m.role === "admin" ? { ...m, uid: data.user.id } : null;
}

// ---------- datos ----------
async function marcas() {
  const filas = await lista("clients");
  const pausas = Object.fromEntries((await lista("pauses")).map((r) => [r.path.split("/")[1], r.data?.paused === true]));
  const altas = new Set((await lista("alta")).filter((r) => r.data?.revision === true).map((r) => r.path.split("/")[1]));
  return filas.map((r) => { const id = r.path.split("/")[1], d = r.data || {}; return { id, name: String(d.name || id), color: String(d.color || "#ff7a1a"), logo: String(d.logoOnDark || ""), pausa: !!pausas[id], alta: altas.has(id) }; })
    .sort((a, z) => a.name.localeCompare(z.name, "es"));
}

async function estadoIA() {
  const al = (await getDoc("nightly/alerts")) || {};
  const hoy = gt(), dias: string[] = []; for (let i = 13; i >= 0; i--) dias.push(dia(new Date(hoy.getTime() - i * 864e5)));
  const hist: Record<string, any> = {};
  for (const r of ((await db.from("docs").select("path,data").like("path", "nightly/%/saldo-_sistema-web").order("path", { ascending: false }).limit(20)).data || []))
    hist[r.path.split("/")[1]] = r.data?.out || {};
  const gasto: Record<string, number> = {};
  for (const r of ((await db.from("docs").select("path,data").gte("path", `nightly/${dias[7]}`).like("path", "nightly/%/geo-%")).data || [])) { const e = String(r.data?.engine || ""); if (e) gasto[e] = Math.round(((gasto[e] || 0) + (Number(r.data?.est) || 0)) * 100) / 100; }
  return {
    revisado: Number(al.checked) || 0,
    ias: IAS.map((n) => {
      const p = (al.providers || {})[n] || {}, ok = p.ok !== false && !!p.at;
      // desde cuándo falla: primer día seguido con error en el chequeo nocturno
      let desde = ""; for (let i = dias.length - 1; i >= 0; i--) { const o = hist[dias[i]]?.[n]; if (o === undefined) continue; if (o === "ok") break; desde = dias[i]; }
      const cod = String(p.msg || "").match(/\b(4\d\d|5\d\d)\b/)?.[1] || (typeof hist[dias[dias.length - 1]]?.[n] === "number" ? String(hist[dias[dias.length - 1]][n]) : "");
      const por = !ok ? (p.why === "saldo" || cod === "402" || cod === "429" ? "saldo" : cod === "401" || cod === "403" ? "llave" : cod === "404" ? "modelo" : "error") : "";
      return { id: n, ok, por, cod, desde: ok ? "" : desde, at: Number(p.at) || 0, gasto7: gasto[n] || 0, dias: dias.map((d) => { const o = hist[d]?.[n]; return o === undefined ? null : o === "ok"; }) };
    }),
    dias,
  };
}

const CANAL: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", x: "X", linkedin: "LinkedIn", youtube: "YouTube", prensa: "prensa", blog: "un blog" };
const canal = (c: unknown) => CANAL[String(c || "").toLowerCase()] || String(c || "");
const NIVEL: Record<string, string> = { crisis: "Posible crisis", atencion: "Pide atención", pico: "Pico de menciones", seguimiento: "Para seguir de cerca" };
async function escucha(ms: any[]) {
  const out: any[] = [], resp: any[] = [], corte = masDias(-30);
  for (const m of ms) {
    if (m.pausa || m.alta) continue;
    const row = await getDoc(`clients/${m.id}/docs/escucha`); const d = await abrir(m.id, row, `clients/${m.id}/docs`); if (!d) continue;
    const ok = ((await getDoc(`clients/${m.id}/docs/escresp`)) || {}).ok || {};
    for (const a of (d.alertas || [])) if (a && (a.nivel === "crisis" || a.nivel === "atencion"))
      out.push({ id: `a-${m.id}-${a.id}-${String(a.ventana || "").slice(-10)}`, tipo: "alerta", cid: m.id, nivel: a.nivel, titulo: `${NIVEL[a.nivel]}${a.pais ? " en " + a.pais : ""}`,
        texto: `${a.menciones_ventana} menciones en 7 días (${a.por_dia_ventana} al día; antes ${a.por_dia_base}). ${a.pct_negativas} % negativas${a.temas?.length ? ". Temas: " + a.temas.join("; ") : ""}.`, fecha: String(a.ventana || "").slice(-10), riesgo: a.nivel === "crisis" ? "alto" : "medio" });
    for (const x of (d.menciones || [])) {
      if (!x || String(x.fecha || "") < corte) continue; const c = x.c || {};
      const grave = c.riesgo === "alto" || (c.sentimiento === "negativo" && (c.riesgo === "medio" || x.origen === "propio"));
      if (grave) out.push({ id: `m-${m.id}-${x.id}`, tipo: "mencion", cid: m.id, riesgo: c.riesgo || "medio", sentimiento: c.sentimiento || "", propio: x.origen === "propio",
        titulo: x.origen === "propio" ? `Comentario ${c.sentimiento === "negativo" ? "negativo" : "delicado"} en ${canal(x.canal) || "redes"}` : `Mención ${c.sentimiento === "negativo" ? "negativa" : "delicada"} en ${x.medio || canal(x.canal) || "la web"}`,
        texto: String(c.resumen || x.titulo || x.texto || "").slice(0, 300), cita: String(x.texto || "").slice(0, 280), fecha: String(x.fecha || ""), url: /^https:\/\//.test(String(x.url || "")) ? String(x.url) : "", canal: String(x.canal || ""), asunto: String(c.asunto || "") });
      if (x.origen === "propio" && c.responder && !ok[x.id] && String(x.fecha || "") >= masDias(-7)) resp.push({ cid: m.id });
    }
  }
  out.sort((a, z) => (z.riesgo === "alto" ? 1 : 0) - (a.riesgo === "alto" ? 1 : 0) || z.fecha.localeCompare(a.fecha));
  return { emergencias: out, porResponder: resp.length };
}

const PUB = new Set(["published", "publicado"]);
async function posts(ms: any[], miembros: Record<string, any>) {
  const hoy = masDias(0), hasta = masDias(14), atras = masDias(-7), corteCom = Date.now() - 30 * 864e5;
  const subir: any[] = [], coms: any[] = [];
  for (const m of ms) {
    if (m.pausa) continue;
    for (const r of await lista(`clients/${m.id}/posts`)) {
      const p = await abrir(m.id, r.data, `clients/${m.id}/posts`); if (!p) continue;
      const id = r.path.split("/").pop()!, f = String(p.date || "").slice(0, 10), st = String(p.status || "draft");
      const redes = Array.isArray(p.networks) ? p.networks : p.network ? [p.network] : [];
      if (/^\d{4}-\d\d-\d\d$/.test(f) && f >= atras && f <= hasta && !PUB.has(st))
        subir.push({ id: `p-${m.id}-${id}`, cid: m.id, titulo: String(p.title || "Post sin título").slice(0, 120), fecha: f, hora: String(p.time || "").slice(0, 5), estado: st, redes: redes.map(String).slice(0, 5), atrasado: f < hoy });
      for (const h of (Array.isArray(p.changeLog) ? p.changeLog : [])) {
        if (!h || !(Number(h.at) > corteCom)) continue; const who = miembros[String(h.by || "")];
        coms.push({ id: `c-${m.id}-${id}-${h.at}`, cid: m.id, post: String(p.title || "Post sin título").slice(0, 120), texto: String(h.txt || "").slice(0, 600), at: Number(h.at), quien: who ? (who.role === "admin" ? "Tú" : who.name || who.uname) : "Alguien del equipo", deCliente: !!who && who.role !== "admin", estado: st });
      }
    }
    // cola de publicación automática (sin cifrar): lo que quedó listo o falló hace poco
    for (const r of await lista(`office/${m.id}/queue`)) {
      const q = r.data || {}, f = String(q.date || ""); if (!f || f < atras || f > hasta) continue;
      if (q.state === "failed" || q.state === "ready" || q.state === "hold")
        subir.push({ id: `q-${m.id}-${r.path.split("/").pop()}`, cid: m.id, titulo: String(q.title || "Post de la cola").slice(0, 120), fecha: f, hora: String(q.time || "").slice(0, 5), estado: q.state === "failed" ? "fallo" : q.state === "hold" ? "en_pausa" : "programado", redes: (q.nets || []).map(String).slice(0, 5), atrasado: f < hoy, cola: true, nota: q.state === "failed" ? String(q.err || "No se publicó solo.").slice(0, 160) : "" });
    }
  }
  // si un post está en la cola y en la parrilla, queda el de la cola (dice si se publica solo)
  const enCola = new Set(subir.filter((x) => x.cola).map((x) => x.id.replace(/^q-/, "p-")));
  const s = subir.filter((x) => x.cola || !enCola.has(x.id)).sort((a, z) => a.fecha.localeCompare(z.fecha) || a.hora.localeCompare(z.hora));
  coms.sort((a, z) => z.at - a.at);
  return { subir: s, comentarios: coms.slice(0, 60) };
}

// ---------- bandeja única de comentarios: todo lo que las marcas escriben dentro de Brandloop ----------
// La usan la app Brandloop Control (pestaña Comentarios) y la bandeja de la directora dentro de Brandloop, con los mismos «leídos» (control/leidas).
// Fuentes: cambios pedidos en posts (changeLog), ideas de «Contenidos del próximo mes» (wishes), cambios pedidos en posts de LinkedIn de personas (lposts),
// pedidos de cambiar idioma o trato («Así trabajamos con su marca», docs/howwork) y cambios pedidos a la oficina (office/<cid>/tasks).
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const mesN = (k: string) => MESES[Number(String(k).slice(5, 7)) - 1] || k;
const fechaN = (f: string) => { const [, mm, dd] = String(f).split("-"); return dd && MESES[Number(mm) - 1] ? `${Number(dd)} de ${MESES[Number(mm) - 1]}` : String(f); };
const KIND_WISH: Record<string, string> = { lanzamiento: "Lanzamiento o promo", tema: "Tema o idea", fecha: "Fecha importante", producto: "Producto o servicio", ejemplo: "Ejemplo que le gusta" };
async function bandeja(ms: any[], miembros: Record<string, any>) {
  const corte = Date.now() - 60 * 864e5, out: any[] = [];
  const porNombre: Record<string, any> = {}; for (const m of Object.values(miembros)) if ((m as any).uname) porNombre[String((m as any).uname)] = m;
  const quien = (by: unknown) => { const w = miembros[String(by || "")] || porNombre[String(by || "").replace(/^@/, "")]; return w ? { quien: w.role === "admin" ? "Tú" : String(w.name || w.uname), deCliente: w.role !== "admin" } : { quien: by ? "@" + String(by) : "Alguien de la marca", deCliente: true }; };
  for (const m of ms) {
    if (m.alta) continue;
    // 1) parrilla: cambios pedidos en un post
    for (const r of await lista(`clients/${m.id}/posts`)) {
      const p = await abrir(m.id, r.data, `clients/${m.id}/posts`); if (!p) continue; const id = r.path.split("/").pop()!;
      for (const h of (Array.isArray(p.changeLog) ? p.changeLog : [])) { if (!h || !(Number(h.at) > corte)) continue;
        out.push({ id: `c-${m.id}-${id}-${h.at}`, cid: m.id, tipo: "post", donde: "Parrilla", vista: "posts", ref: id, titulo: `Pidió cambios en «${String(p.title || "un post").slice(0, 90)}»`, texto: String(h.txt || "").slice(0, 600), at: Number(h.at), ...quien(h.by) }); }
    }
    // 2) ideas para el contenido del mes siguiente
    for (const r of await lista(`clients/${m.id}/wishes`)) {
      const w = await abrir(m.id, r.data, `clients/${m.id}/wishes`); if (!w) continue; const mes = r.path.split("/").pop()!;
      for (const x of (Array.isArray(w.items) ? w.items : [])) { if (!x || !(Number(x.at) > corte) || x.role === "admin") continue;
        const t = [String(x.text || ""), x.link ? String(x.link) : "", (x.imgs || []).length ? `${x.imgs.length} ${x.imgs.length === 1 ? "imagen" : "imágenes"} de referencia` : ""].filter(Boolean).join(" · ");
        out.push({ id: `w-${m.id}-${mes}-${x.id}`, cid: m.id, tipo: "idea", donde: "Contenidos del próximo mes", vista: "wish", mes, titulo: `Idea para ${mesN(mes)}: ${KIND_WISH[String(x.kind)] || "Idea"}${x.date ? " · " + fechaN(String(x.date)) : ""}`, texto: t.slice(0, 600), at: Number(x.at), hecho: !!x.done, ...quien(x.by) }); }
      if (w.notesAt && Number(w.notesAt) > corte && w.notesRole !== "admin" && (w.avoid || w.goal || w.material)) out.push({ id: `wn-${m.id}-${mes}-${w.notesAt}`, cid: m.id, tipo: "idea", donde: "Contenidos del próximo mes", vista: "wish", mes, titulo: `Notas para ${mesN(mes)}`, texto: [w.avoid ? "No mencionar: " + w.avoid : "", w.goal ? "Meta: " + w.goal : "", w.material ? "Material que puede dar: " + w.material : ""].filter(Boolean).join(" · ").slice(0, 600), at: Number(w.notesAt), ...quien(w.notesBy) });
      if (w.sentAt && Number(w.sentAt) > corte) out.push({ id: `ws-${m.id}-${mes}-${w.sentAt}`, cid: m.id, tipo: "idea", donde: "Contenidos del próximo mes", vista: "wish", mes, titulo: `Terminó su ficha de ideas para ${mesN(mes)}`, texto: `${(w.items || []).filter(Boolean).length} ideas en total.`, at: Number(w.sentAt), ...quien(w.sentBy || w.by) });
    }
    // 3) posts de LinkedIn de las personas de la marca
    for (const r of await lista(`clients/${m.id}/lposts`)) {
      const p = await abrir(m.id, r.data, `clients/${m.id}/lposts`); if (!p || p.status !== "changes" || !p.comment || !(Number(p.decidedAt) > corte)) continue;
      out.push({ id: `l-${m.id}-${r.path.split("/").pop()}-${p.decidedAt}`, cid: m.id, tipo: "linkedin", donde: "Perfiles de LinkedIn", vista: "people", titulo: `Pidió cambios en el post de LinkedIn «${String(p.title || "").slice(0, 80)}»`, texto: String(p.comment).slice(0, 600), at: Number(p.decidedAt), ...quien(p.decidedBy) });
    }
    // 4) «Así trabajamos con su marca»: pedido de cambiar idioma o trato
    const how = await abrir(m.id, await getDoc(`clients/${m.id}/docs/howwork`), `clients/${m.id}/docs`);
    if (how?.voiceReq?.text && Number(how.voiceReq.at) > corte) out.push({ id: `h-${m.id}-${how.voiceReq.at}`, cid: m.id, tipo: "ficha", donde: "Así trabajamos con su marca", vista: "wish", titulo: "Pidió cambiar el idioma o el trato", texto: String(how.voiceReq.text).slice(0, 400), at: Number(how.voiceReq.at), hecho: !!how.voiceReq.done, ...quien(how.by) });
    // 5) oficina de agentes: cambios pedidos a una entrega
    for (const r of await lista(`office/${m.id}/tasks`)) {
      const t = r.data || {}; if (t.st !== "cambios" || !t.fb || !(Number(t.ua) > corte)) continue;
      const tt = String((String(t.out || "").match(/^\s*#{1,4}\s+(.+)$/m) || [])[1] || t.brief || "una entrega").replace(/\*\*/g, "").slice(0, 90);
      out.push({ id: `o-${m.id}-${r.path.split("/").pop()}-${t.ua}`, cid: m.id, tipo: "oficina", donde: "Oficina", vista: "office", titulo: `Pidió cambios en «${tt}»`, texto: String(t.fb).slice(0, 600), at: Number(t.ua), ...quien(t.by) });
    }
  }
  return out.filter((x) => x.deCliente).sort((a, z) => z.at - a.at).slice(0, 200);
}

// ---------- salud del sistema: relojes, funciones, escucha, eye tracking, IA y publicación ----------
// Solo lee. Lo único que escribe fuera de control/* es nightly/alerts cuando vuelve a probar una IA caída (mismo formato que el chequeo nocturno).
const BILL = /credit balance|insufficient_quota|exceeded your current quota|billing|payment required|insufficient (credits|funds|balance)|out of credits|\b402\b/i;
const BADKEY = /\b401\b|\b403\b|invalid[ _-]?(api[ _-]?)?key|incorrect api key|unauthorized/i;
// mismo criterio que bl-nightly, bl-geo, bl-audit y bl-office: si la variable trae un modelo que OpenAI retiró, se usa gpt-6.1-terra
const okModel = (m: string | undefined) => { const v = String(m || "").trim(); return !v || /^gpt-[45]/i.test(v) ? "gpt-6.1-terra" : v; };
const K = (n: string) => (Deno.env.get(n) || "").trim();
function pruebaIA(n: string): (() => Promise<Response>) | null {
  const T = () => AbortSignal.timeout(30000);
  if (n === "Claude" && K("ANTHROPIC_API_KEY")) return () => fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "anthropic-version": Deno.env.get("BL_API_VERSION") || "2026-10-21", "content-type": "application/json", "x-api-key": K("ANTHROPIC_API_KEY") }, body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 16, messages: [{ role: "user", content: "ok" }] }), signal: T() });
  if (n === "ChatGPT" && K("OPENAI_API_KEY")) return () => fetch("https://api.openai.com/v1/responses", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${K("OPENAI_API_KEY")}` }, body: JSON.stringify({ model: okModel(Deno.env.get("BL_OPENAI_MODEL")), input: "ok", max_output_tokens: 16 }), signal: T() });
  if (n === "Gemini" && K("GEMINI_API_KEY")) return () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${Deno.env.get("GEMINI_MODEL") || "gemini-flash-latest"}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": K("GEMINI_API_KEY") }, body: JSON.stringify({ contents: [{ parts: [{ text: "ok" }] }], generationConfig: { maxOutputTokens: 8 } }), signal: T() });
  if (n === "Perplexity" && K("PERPLEXITY_API_KEY")) return () => fetch("https://api.perplexity.ai/v1/agent", { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${K("PERPLEXITY_API_KEY")}` }, body: JSON.stringify({ effort: "fast", input: "ok" }), signal: T() });
  return null;
}
// Vuelve a probar, como mucho una vez por hora, cada IA que el chequeo marcó caída: así la app sabe en el día cuándo vuelve
// (por ejemplo al recargar saldo) sin esperar a la noche. Cuesta unos pocos tokens.
async function reprobarIAs(est: any) {
  const al: any = (await getDoc("nightly/alerts")) || {}, ping: Record<string, number> = est.iaPing || {}, out: Record<string, any> = {};
  for (const n of IAS) {
    const p = (al.providers || {})[n]; if (!p || p.ok !== false) continue;
    if (Date.now() - (ping[n] || 0) < 55 * 60e3) continue;
    const t = pruebaIA(n); if (!t) continue; ping[n] = Date.now();
    let res: any;
    try { const r = await t(); const body = (await r.text()).slice(0, 600);
      res = r.ok || (r.status === 429 && !BILL.test(body)) ? null : { why: BILL.test(body) || r.status === 402 ? "saldo" : r.status === 401 || r.status === 403 ? "clave" : "error", msg: `${n} ${r.status}: ${body}` };
      if (n === "ChatGPT" && r.status === 404 && K("OPENAI_API_KEY")) { // modelo inexistente: anota qué modelos sí tiene la cuenta (solo nombres)
        const lm = await fetch("https://api.openai.com/v1/models", { headers: { authorization: `Bearer ${K("OPENAI_API_KEY")}` }, signal: AbortSignal.timeout(20000) }).then((x) => x.json()).catch(() => ({}));
        out.openaiModelos = ((lm?.data || []) as any[]).map((x) => String(x.id)).filter((x) => /^gpt-\d|^o\d/.test(x) && !/audio|image|realtime|live|transcribe|tts|healthcare|search|\d{4}-\d\d-\d\d/.test(x)).sort().slice(-40);
      }
    } catch (e) { res = { why: "error", msg: `${n}: ${String((e as Error)?.message || e)}` }; }
    out[n] = res ? (String(res.msg).match(/\b(\d{3})\b/)?.[1] || "error") : "ok";
    const a: any = (await getDoc("nightly/alerts")) || {}; a.providers = a.providers || {};
    a.providers[n] = res ? { ok: false, why: res.why, msg: String(res.msg).slice(0, 200), at: Date.now() } : { ok: true, at: Date.now() };
    await put("nightly/alerts", a);
  }
  est.iaPing = ping; return out;
}

// funciones del servidor: se les toca la puerta (OPTIONS, no hace nada) para saber que arrancan
const FUNCIONES: Record<string, string> = { "bl-escucha": "Escucha social", "bl-nightly": "Revisión de la noche", "bl-geo": "Visibilidad en IA", "bl-publish": "Publicación de posts", "bl-mirada": "Eye tracking", "bl-office": "Oficina de agentes", "bl-agent": "Agentes", "bl-alta": "Altas de marcas", "bl-audit": "Auditoría", "bl-ads": "Pauta", "bl-digest": "Resúmenes", "bl-ai": "Asistente de la app", "bl-research": "Investigación", "bl-documento": "Documentos" };
async function tocarFunciones() {
  const base = Deno.env.get("SUPABASE_URL")!, anon = Deno.env.get("SUPABASE_ANON_KEY") || "", out: Record<string, any> = {};
  await Promise.all(Object.keys(FUNCIONES).map(async (f) => {
    const t0 = Date.now();
    try { const r = await fetch(`${base}/functions/v1/${f}`, { method: "OPTIONS", headers: anon ? { authorization: `Bearer ${anon}`, apikey: anon } : {}, signal: AbortSignal.timeout(25000) }); await r.body?.cancel();
      out[f] = { st: r.status, ms: Date.now() - t0 }; } catch (e) { out[f] = { st: 0, ms: Date.now() - t0, err: String((e as Error)?.message || e).slice(0, 120) }; }
  }));
  let modelo = false; try { const { data } = await db.storage.from("mirada").list("modelo"); modelo = (data || []).some((x: any) => x.name === "unisal_mit1003.onnx"); } catch (_) { /* sin acceso */ }
  const s = { at: Date.now(), funciones: out, miradaModelo: modelo }; await put("control/salud", s); return s;
}

const RELOJES: Record<string, string> = { "brandloop-escucha": "Escucha social completa", "brandloop-escucha-pulso": "Escucha social diaria", "brandloop-noche": "Revisión de la noche", "brandloop-oficina": "Oficina de agentes", "brandloop-publica": "Publicación de posts", "brandloop-plan": "Plan de contenidos", "brandloop-organico": "Métricas de redes", "brandloop-pauta": "Pauta", "brandloop-alta": "Altas de marcas", "brandloop-control": "Avisos de Brandloop Control", "brandloop-aviso-lunes": "Aviso de los lunes", "brandloop-resumen-viernes": "Resumen de los viernes", "brandloop-mystery": "Mystery shopper", "brandloop-agente": "Agentes" };
// a partir del horario del reloj (UTC): cada cuántos minutos corre y entre qué horas; null si es semanal o mensual
function cadencia(c: string) {
  const [mi, ho, dm, , dw] = String(c).trim().split(/\s+/); if (dm !== "*" || dw !== "*") return null;
  const cada = /^\*\/(\d+)$/.test(mi) ? Number(mi.slice(2)) : /^\d+$/.test(mi) ? 60 : null; if (!cada) return null;
  if (ho === "*") return { cada, desde: 0, hasta: 23 };
  const m = ho.match(/^(\d+)-(\d+)$/); if (m) return { cada, desde: Number(m[1]), hasta: Number(m[2]) };
  if (/^\d+(,\d+)*$/.test(ho)) { const hs = ho.split(",").map(Number); return { cada: Math.max(cada, 60), desde: Math.min(...hs), hasta: Math.max(...hs), horas: hs }; }
  return null;
}
const hace = (t: number) => { const m = Math.round((Date.now() - t) / 60e3); return m < 60 ? `hace ${m} min` : m < 48 * 60 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };

async function salud(ms: any[], ia?: any, subir?: any[]) {
  const items: any[] = [], revisado: string[] = [], ahora = Date.now();
  const add = (x: any) => items.push(x);
  // 1) relojes del servidor (pg_cron) y llamadas automáticas
  const { data: rel } = await db.rpc("bl_salud_relojes");
  for (const j of ((rel as any)?.relojes || [])) {
    if (!j.activo) continue; const nom = RELOJES[j.job] || j.job; revisado.push(nom);
    if (j.fallas24 > 0) add({ id: `s-reloj-${j.job}-falla`, nivel: "rojo", area: "Relojes", titulo: `${nom}: falló ${j.fallas24} ${j.fallas24 === 1 ? "vez" : "veces"} hoy`, texto: String(j.msg || "").slice(0, 160) });
    const c = cadencia(j.cada), ult = j.ultima ? Date.parse(j.ultima) : 0; if (!c) continue;
    const hU = new Date().getUTCHours(), dentro = hU >= c.desde && hU <= c.hasta;
    const tarde = dentro ? ahora - ult > (2 * c.cada + 6) * 60e3 && ahora - Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate(), c.desde) > (2 * c.cada + 6) * 60e3
      : hU > c.hasta && ult < Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate(), c.desde);
    if (tarde) add({ id: `s-reloj-${j.job}-parado`, nivel: "rojo", area: "Relojes", titulo: `${nom} no está corriendo`, texto: ult ? `La última vez corrió ${hace(ult)}.` : "No ha corrido en los últimos 3 días." });
  }
  const ll = (rel as any)?.llamadas || {};
  if (ll.fallas2h >= 3) add({ id: `s-llamadas-${new Date().toISOString().slice(0, 13)}`, nivel: "amarillo", area: "Relojes", titulo: `${ll.fallas2h} tareas automáticas fallaron en las últimas 2 horas`, texto: ((ll.ejemplos || [])[0]?.msg || "").slice(0, 160) });
  // 2) funciones del servidor y eye tracking (lo deja tocarFunciones cada media hora)
  const sf: any = (await getDoc("control/salud")) || {};
  for (const [f, r] of Object.entries(sf.funciones || {}) as any) { revisado.push(FUNCIONES[f] || f);
    if (!r.st || r.st >= 500) add({ id: `s-fn-${f}`, nivel: "rojo", area: f === "bl-mirada" ? "Eye tracking" : "Funciones", titulo: `${FUNCIONES[f] || f} no responde`, texto: r.st ? `Respondió con error ${r.st}.` : "No contestó en 25 segundos." }); }
  if (sf.at && !sf.miradaModelo) add({ id: "s-mirada-modelo", nivel: "rojo", area: "Eye tracking", titulo: "Eye tracking: falta el modelo de atención", texto: "El archivo del modelo no está en su carpeta del servidor; los reportes no se pueden calcular." });
  if (sf.at && ahora - sf.at > 75 * 60e3) add({ id: "s-revision-vieja", nivel: "amarillo", area: "Relojes", titulo: "La revisión de funciones está atrasada", texto: `La última fue ${hace(sf.at)}.` });
  // 3) escucha social por marca (sin las marcas demo, en pausa, nuevas o apagadas)
  const demo = new Set((await lista("modos")).filter((r) => r.data?.demo === true).map((r) => r.path.split("/")[1]));
  const st = Object.fromEntries((await lista("escucha")).map((r) => [r.path.split("/")[1], r.data || {}]));
  revisado.push("Escucha social de cada marca");
  for (const m of ms) {
    if (m.pausa || m.alta || demo.has(m.id)) continue; const e: any = st[m.id] || {}; if (e.off) continue;
    const ult = Math.max(Number(e.at) || 0, Number(e.pulso) || 0);
    if (!e.at) { add({ id: `s-esc-${m.id}-sin`, cid: m.id, nivel: "amarillo", area: "Escucha", titulo: `${m.name}: aún no tiene su primera escucha`, texto: "La revisión completa no ha corrido para esta marca." }); continue; }
    if (e.errAt && e.errAt > ult && ahora - e.errAt < 48 * 3600e3) add({ id: `s-esc-${m.id}-error-${e.errAt}`, cid: m.id, nivel: "rojo", area: "Escucha", titulo: `${m.name}: la escucha falló`, texto: String(e.error || "Error sin detalle").slice(0, 180) });
    else if (ahora - ult > 96 * 3600e3) add({ id: `s-esc-${m.id}-atrasada`, cid: m.id, nivel: "rojo", area: "Escucha", titulo: `${m.name}: la escucha lleva ${Math.round((ahora - ult) / 864e5)} días sin revisar`, texto: `Última revisión ${hace(ult)}.` });
    else if (ahora - ult > 48 * 3600e3) add({ id: `s-esc-${m.id}-atrasada`, cid: m.id, nivel: "amarillo", area: "Escucha", titulo: `${m.name}: la escucha va atrasada`, texto: `Última revisión ${hace(ult)}.` });
    if (e.corriendo && ahora - e.corriendo > 3600e3 && e.corriendo > ult) add({ id: `s-esc-${m.id}-cortada`, cid: m.id, nivel: "amarillo", area: "Escucha", titulo: `${m.name}: una revisión de escucha se cortó`, texto: `Empezó ${hace(e.corriendo)} y no terminó; se repite sola en la próxima vuelta.` });
    const dx = (Number(e.pulso) || 0) > (Number(e.at) || 0) ? e.diag_pulso : e.diag;
    if (dx?.pplx?.error) add({ id: `s-esc-${m.id}-pplx`, cid: m.id, nivel: "amarillo", area: "Escucha", titulo: `${m.name}: Perplexity no completó la búsqueda`, texto: String(dx.pplx.error).slice(0, 160) });
    if (dx?.google?.consultas > 0 && !dx.google.ok) add({ id: `s-esc-${m.id}-google`, cid: m.id, nivel: "amarillo", area: "Escucha", titulo: `${m.name}: la búsqueda en Google falló`, texto: Object.entries(dx.google.fallos || {}).map(([k, v]) => `${k} (${v})`).join(", ").slice(0, 160) });
  }
  // 4) IA caídas (el detalle está en la pestaña IA)
  for (const x of (ia?.ias || [])) { revisado.push(x.id); if (!x.ok) add({ id: `s-ia-${x.id}`, nivel: "rojo", area: "IA", titulo: x.por === "saldo" ? `${x.id} se quedó sin saldo` : `${x.id} no está respondiendo`, texto: x.cod ? `Error ${x.cod}${x.por === "modelo" ? ": el modelo configurado ya no existe" : ""}.` : "", url: "#ia" }); }
  // 5) publicación automática que falló
  revisado.push("Publicación automática");
  for (const p of (subir || []).filter((x) => x.estado === "fallo")) add({ id: `s-pub-${p.id}`, cid: p.cid, nivel: "rojo", area: "Publicación", titulo: `${ms.find((m) => m.id === p.cid)?.name || p.cid}: un post no se pudo publicar`, texto: `«${p.titulo}» del ${p.fecha}.`, url: "#posts" });
  items.sort((a, z) => (a.nivel === "rojo" ? 0 : 1) - (z.nivel === "rojo" ? 0 : 1));
  return { at: ahora, revisadoFunciones: sf.at || 0, items, revisado: [...new Set(revisado)] };
}

async function panel() {
  const ms = await marcas();
  const miembros = Object.fromEntries(((await db.from("members").select("uid,uname,name,role")).data || []).filter((x: any) => x.uid).map((x: any) => [x.uid, x]));
  const [ia, esc, ps, coms] = await Promise.all([estadoIA(), escucha(ms), posts(ms, miembros), bandeja(ms, miembros)]);
  const leidas = (await getDoc("control/leidas")) || {}, est = (await getDoc("control/estado")) || {};
  const sal = await salud(ms, ia, ps.subir);
  return { at: Date.now(), hoy: masDias(0), marcas: ms.map(({ id, name, color, logo, pausa }) => ({ id, name, color, logo, pausa })), ia, ...esc, ...ps, comentarios: coms, salud: sal, leidas, avisos: { ultima: est.ultima || 0, telefonos: (await lista("control/push")).length } };
}
async function soloComentarios() {
  const ms = await marcas();
  const miembros = Object.fromEntries(((await db.from("members").select("uid,uname,name,role")).data || []).filter((x: any) => x.uid).map((x: any) => [x.uid, x]));
  return { at: Date.now(), marcas: ms.map(({ id, name, color, logo }) => ({ id, name, color, logo })), comentarios: await bandeja(ms, miembros), leidas: (await getDoc("control/leidas")) || {} };
}

// ---------- avisos al teléfono ----------
async function vapid(): Promise<Vapid> {
  const { data } = await db.from("bl_agent_secret").select("data").eq("id", "vapid").maybeSingle();
  if (data?.data?.jwk && data?.data?.pub) return data.data as Vapid;
  const v = await nuevaVapid(); await db.from("bl_agent_secret").upsert({ id: "vapid", data: v }); return v;
}
const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", te.encode(s)))].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
async function avisar(msgs: { title: string; body: string; tag: string; url?: string; urg?: "high" | "normal" }[]) {
  if (!msgs.length) return { enviados: 0, subs: 0 };
  const v = await vapid(), subs = await lista("control/push"); let n = 0;
  for (const s of subs) for (const m of msgs) {
    try { const st = await enviar(v, s.data.sub as Sub, { title: m.title, body: m.body, tag: m.tag, url: m.url || "./" }, { urgencia: m.urg || "normal", tema: m.tag, ttl: m.urg === "high" ? 86400 : 43200 });
      if (st === 404 || st === 410) { await del(s.path); break; } if (st < 300) n++; } catch (_) { /* un teléfono que falla no frena a los demás */ }
  }
  return { enviados: n, subs: subs.length };
}

async function revisar() {
  const est: any = (await getDoc("control/estado")) || {};
  const visto: Record<string, number> = est.visto || {}, primera = !est.base, ahora = Date.now(), h = gt().getUTCHours(), hoy = masDias(0);
  const msgs: any[] = [], ms = await marcas(), nombre = (cid: string) => ms.find((m) => m.id === cid)?.name || cid;
  // sin teléfonos conectados no se gasta ningún aviso: solo se anota lo que ya existe para no mandarlo todo de golpe después
  const nSubs = (await lista("control/push")).length;
  // 0) vuelve a probar las IA caídas (una vez por hora) y toca la puerta de las funciones (cada media hora)
  const reprueba = await reprobarIAs(est);
  if (ahora - (Number(((await getDoc("control/salud")) || {}).at) || 0) > 28 * 60e3) await tocarFunciones();
  // 1) IA sin saldo o con error: se avisa una vez por caída, de 7 AM a 10 PM (lo que pasa de noche llega a las 7)
  const ia = await estadoIA();
  for (const x of ia.ias) {
    const k = `ia-${x.id}-${x.desde || "hoy"}`;
    if (!x.ok && !visto[k] && nSubs && h >= 7 && h < 22) { visto[k] = ahora; msgs.push({ title: x.por === "saldo" ? `${x.id} se quedó sin saldo` : `${x.id} no está respondiendo`, body: x.por === "saldo" ? "Recárgala cuando puedas. Mientras, la medición de esa IA se hace a mano." : `Error ${x.cod || ""} en el chequeo de la noche. Revisa la llave o el modelo.`.replace("  ", " "), tag: `ia-${x.id}`, url: "./#ia" }); }
    if (x.ok) for (const kk of Object.keys(visto)) if (kk.startsWith(`ia-${x.id}-`)) { delete visto[kk]; if (!primera && nSubs) msgs.push({ title: `${x.id} volvió a funcionar`, body: "Ya responde en el chequeo de Brandloop.", tag: `ia-${x.id}`, url: "./#ia" }); }
  }
  // 2) emergencias de escucha: cualquier hora
  const esc = await escucha(ms);
  for (const e of esc.emergencias) {
    if (visto[e.id]) continue; visto[e.id] = ahora; if (primera) continue;
    msgs.push({ title: `${nombre(e.cid)}: ${e.titulo}`, body: (e.texto || "Ábrelo para ver el detalle.").slice(0, 140), tag: e.id.slice(0, 32), url: "./#alertas", urg: e.riesgo === "alto" ? "high" : "normal" });
  }
  // 3) comentarios dentro de la app (cambios pedidos en posts)
  const miembros = Object.fromEntries(((await db.from("members").select("uid,uname,name,role")).data || []).filter((x: any) => x.uid).map((x: any) => [x.uid, x]));
  const ps = await posts(ms, miembros);
  for (const c of await bandeja(ms, miembros)) { if (visto[c.id]) continue; visto[c.id] = ahora; if (primera || !c.deCliente) continue; msgs.push({ title: `${nombre(c.cid)} · ${c.donde}`, body: `${c.titulo}${c.texto ? ": " + c.texto : ""}`.slice(0, 140), tag: c.id.slice(0, 32), url: "./#comentarios" }); }
  // 4) recordatorio diario de posts a las 8 AM
  if (nSubs && h >= 8 && est.recordatorio !== hoy) {
    est.recordatorio = hoy;
    const deHoy = ps.subir.filter((x) => x.fecha === hoy), atr = ps.subir.filter((x) => x.atrasado);
    if (deHoy.length || atr.length) {
      const por = Object.entries(deHoy.reduce((o: any, x) => ((o[nombre(x.cid)] = (o[nombre(x.cid)] || 0) + 1), o), {})).map(([k, v]) => `${k} ${v}`).join(", ");
      msgs.push({ title: deHoy.length ? `Hoy toca subir ${deHoy.length} ${deHoy.length === 1 ? "post" : "posts"}` : `${atr.length} ${atr.length === 1 ? "post quedó" : "posts quedaron"} sin subir`, body: deHoy.length ? `${por}.${atr.length ? ` Y ${atr.length} ${atr.length === 1 ? "atrasado" : "atrasados"}.` : ""}` : "Son de esta semana. Ábrelos para cambiar la fecha o subirlos.", tag: "posts-hoy", url: "./#posts" });
    }
  }
  // 5) salud del sistema: lo que está en rojo (algo no corre o falló) se avisa de 7 AM a 10 PM; al arreglarse, avisa que volvió
  const sal = await salud(ms, ia, ps.subir), rojos = sal.items.filter((x) => x.nivel === "rojo" && !x.id.startsWith("s-ia-"));
  const avisados: Record<string, string> = est.saludAvisados || {};
  if (!est.saludBase) for (const x of rojos) visto[x.id] = ahora; // la primera vez solo anota lo que ya estaba, sin avisar
  else if (nSubs && h >= 7 && h < 22) {
    for (const x of rojos) { if (visto[x.id]) continue; visto[x.id] = ahora; avisados[x.id] = x.titulo; msgs.push({ title: x.titulo.slice(0, 80), body: (x.texto || "Ábrelo para ver el detalle.").slice(0, 140), tag: x.id.slice(0, 32), url: "./#sistema", urg: "high" }); }
    const activos = new Set(rojos.map((x) => x.id));
    for (const [k, t] of Object.entries(avisados)) if (!activos.has(k)) { delete avisados[k]; delete visto[k]; if (!k.startsWith("s-pub-")) msgs.push({ title: "Se arregló", body: `Ya está bien: ${t}`.slice(0, 140), tag: k.slice(0, 32), url: "./#sistema" }); }
  }
  est.saludAvisados = avisados;
  { const activos = new Set(rojos.map((x) => x.id)); for (const k of Object.keys(visto)) if (k.startsWith("s-") && !activos.has(k) && !avisados[k]) delete visto[k]; }
  // limpieza: lo visto se guarda 60 días
  for (const [k, t] of Object.entries(visto)) if (ahora - t > 60 * 864e5 && !k.startsWith("ia-")) delete visto[k];
  const r = await avisar(msgs.slice(0, 8));
  // resumen sin contenido de clientes, para saber que el reloj ve todo bien
  const diag = { marcas: ms.length, sinLlave: ms.filter((m) => m.id in KEYS && !KEYS[m.id]).map((m) => m.id), emergencias: esc.emergencias.length, subir: ps.subir.length, comentarios: ps.comentarios.length, ia: Object.fromEntries(ia.ias.map((x) => [x.id, x.ok ? "ok" : x.por])), reprueba, salud: sal.items.map((x) => `${x.nivel}:${x.id}`).slice(0, 40) };
  await put("control/estado", { ...est, base: true, saludBase: true, visto, ultima: ahora, ultimaEnviados: r.enviados, diag });
  return { ok: true, avisos: msgs.length, ...r, primera };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = new URL(req.url), body = await req.json().catch(() => ({})), mode = String(body.mode || u.searchParams.get("mode") || "panel");
    const reloj = !!AGENT_KEY && req.headers.get("x-agent-key") === AGENT_KEY; // reloj del servidor (pg_cron)
    if (mode === "revisar") { if (!reloj) return err("forbidden", "", 403); return json(await revisar()); }
    const yo = await directora(req); if (!yo) return err("forbidden", "Este panel es solo para la dirección de Brandloop.", 403);
    if (mode === "panel") return json(await panel());
    if (mode === "comentarios") return json(await soloComentarios());
    if (mode === "vapid") return json({ pub: (await vapid()).pub });
    if (mode === "suscribir") {
      const s = body.sub; if (!s || !/^https:\/\//.test(String(s.endpoint || "")) || !s.keys?.p256dh || !s.keys?.auth) return err("bad_request", "Suscripción no válida.");
      await put(`control/push/${await hash(s.endpoint)}`, { sub: { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }, uid: yo.uid, equipo: String(body.equipo || "").slice(0, 60), at: Date.now() });
      return json({ ok: true });
    }
    if (mode === "quitar") { if (body.endpoint) await del(`control/push/${await hash(String(body.endpoint))}`); return json({ ok: true }); }
    if (mode === "probar") return json(await avisar([{ title: "Brandloop Control", body: "Listo: así te van a llegar los avisos.", tag: "prueba", url: "./" }]));
    if (mode === "leer") { const l: Record<string, number> = { ...((await getDoc("control/leidas")) || {}) }; for (const id of (Array.isArray(body.ids) ? body.ids : []).slice(0, 200)) l[String(id).slice(0, 120)] = Date.now(); for (const [k, t] of Object.entries(l)) if (Date.now() - t > 90 * 864e5) delete l[k]; await put("control/leidas", l); return json({ ok: true }); }
    return err("bad_request", "Modo desconocido.");
  } catch (e) { return err("error", String((e as Error).message).slice(0, 200), 500); }
});
