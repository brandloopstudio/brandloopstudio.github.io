/* Brandloop Control · panel privado de la directora en el celular.
   Entra con el mismo usuario y contraseña de Brandloop. Solo una cuenta de dirección ve datos:
   todo lo pide a la función bl-control, que revisa la sesión antes de responder. */
"use strict";
const SB_URL = "https://uejlnwahphvzdghroyzm.supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVlamxud2FocGh2emRnaHJveXptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM1OTIyMTEsImV4cCI6MjEwOTE2ODIxMX0.aQSK3H_MsmjV8uLbEr8-mrknryIfaXN8mrRKUvmWP7c";
const APP_URL = "https://brandloopstudio.github.io/app/";
const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "bl-control" } });
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const root = $("#root");
const S = { session: null, me: null, data: null, loading: false, err: "", tab: "inicio", f: { alertas: "todas", dia: "" }, push: "desconocido", sheet: false };

/* ---------- iconos ---------- */
const I = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  alert: '<path d="M12 3l9.5 16.5a1 1 0 0 1-.87 1.5H3.37a1 1 0 0 1-.87-1.5z"/><path d="M12 10v4"/><path d="M12 17.5v.01"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
  pulse: '<path d="M3 12h4l2.5-6 5 12 2.5-6H21"/>',
  share: '<path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
};
const ic = (k, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${I[k]}</svg>`;
const LOOP_D = "M24 12C20 6.5 16.5 4 12.5 4a8 8 0 0 0 0 16c4 0 7.5-2.5 11.5-8s7.5-8 11.5-8a8 8 0 0 1 0 16c-4 0-7.5-2.5-11.5-8z";
const wordmark = () => `<span class="wm" aria-label="Brandloop">Brandl<svg viewBox="2.6 1.8 42.8 20.4" aria-hidden="true"><path d="${LOOP_D}" fill="none" stroke-width="4.2" stroke-linecap="round"/></svg>p</span>`;

/* ---------- fechas ---------- */
const TZ = "America/Guatemala";
const hoyGT = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
const fDia = (iso, o = { weekday: "short", day: "numeric", month: "short" }) => new Intl.DateTimeFormat("es-GT", { ...o, timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
const hace = (t) => { const s = Math.max(1, Math.round((Date.now() - t) / 1000)); if (s < 60) return "hace un momento"; const m = Math.round(s / 60); if (m < 60) return `hace ${m} min`; const h = Math.round(m / 60); if (h < 24) return `hace ${h} h`; const d = Math.round(h / 24); return d === 1 ? "ayer" : `hace ${d} días`; };
const hora = (t) => new Intl.DateTimeFormat("es-GT", { hour: "numeric", minute: "2-digit", timeZone: TZ }).format(new Date(t));
const mas = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const nomDia = (iso) => { const h = S.data?.hoy || hoyGT(); return iso === h ? "Hoy" : iso === mas(h, 1) ? "Mañana" : iso === mas(h, -1) ? "Ayer" : fDia(iso, { weekday: "long", day: "numeric", month: "long" }); };

/* ---------- marcas ---------- */
const marca = (cid) => (S.data?.marcas || []).find((m) => m.id === cid) || { id: cid, name: cid, color: "#ff7a1a", logo: "" };
const inicial = (n) => String(n || "?").replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9 ]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "?";
const avatar = (cid) => { const m = marca(cid); return m.logo ? `<span class="av logo"><img src="${esc(m.logo)}" alt="" loading="lazy" onerror="this.parentNode.outerHTML='<span class=&quot;av&quot; style=&quot;--av:${esc(m.color)}&quot;>${esc(inicial(m.name))}</span>'"></span>` : `<span class="av" style="--av:${esc(m.color)}" aria-hidden="true">${esc(inicial(m.name))}</span>`; };
const NET = { instagram: ["IG", "var(--ig)"], facebook: ["FB", "var(--fb)"], linkedin: ["IN", "var(--li)"], tiktok: ["TT", "var(--tt)"], x: ["X", "#cfd3da"], youtube: ["YT", "#ff5c5c"] };
const red = (n) => { const k = String(n).toLowerCase().replace(/[^a-z]/g, ""); const [t, c] = NET[k] || [String(n).slice(0, 3).toUpperCase(), "var(--muted)"]; return `<span class="net" style="--nc:${c}" title="${esc(n)}">${esc(t)}</span>`; };
const EST = { draft: ["Borrador", "var(--muted)"], pending: ["Por aprobar", "var(--warn)"], approved: ["Aprobado", "var(--ok)"], changes: ["Cambios pedidos", "var(--accent-hi)"], programado: ["Se publica solo", "var(--info)"], fallo: ["No se publicó", "var(--bad)"], en_pausa: ["En pausa", "var(--muted)"] };
const pill = (txt, c) => `<span class="pill" style="--pc:${c}">${esc(txt)}</span>`;

/* ---------- datos ---------- */
async function api(mode, body = {}) {
  const { data } = await sb.auth.getSession(); const tok = data.session?.access_token; if (!tok) throw new Error("sesion");
  const r = await fetch(`${SB_URL}/functions/v1/bl-control?mode=${mode}`, { method: "POST", headers: { "content-type": "application/json", apikey: SB_KEY, authorization: `Bearer ${tok}` }, body: JSON.stringify({ mode, ...body }) });
  const j = await r.json().catch(() => ({})); if (!r.ok || j.error) { const e = new Error(j.error?.message || "No se pudo cargar"); e.code = j.error?.code || r.status; throw e; } return j;
}
async function cargar(silencio = false) {
  if (S.loading) return; S.loading = true; if (!silencio) render();
  try { S.data = await api("panel"); S.err = ""; try { localStorage.setItem("blc-cache", JSON.stringify({ t: Date.now(), d: S.data })); } catch (_) {} }
  catch (e) { if (e.code === "forbidden" || e.code === 403) { await salir("Esta cuenta no es de dirección. El panel es solo para la directora."); return; } S.err = navigator.onLine ? "No se pudo actualizar. Revisa tu conexión e intenta de nuevo." : "Sin conexión: ves lo último que se cargó."; }
  S.loading = false; render();
}
const leidas = () => S.data?.leidas || {};
const esNueva = (id) => !leidas()[id];
async function marcarLeidas(ids) { ids = ids.filter(esNueva); if (!ids.length) return; for (const id of ids) S.data.leidas[id] = Date.now(); render(); try { await api("leer", { ids }); } catch (_) {} }

/* ---------- cuentas ---------- */
function cuentas() {
  const d = S.data || {}, hoy = d.hoy || hoyGT();
  const iaMal = (d.ia?.ias || []).filter((x) => !x.ok);
  const emerg = (d.emergencias || []), emergN = emerg.filter((x) => esNueva(x.id));
  const altas = emerg.filter((x) => x.riesgo === "alto");
  const subir = d.subir || [], deHoy = subir.filter((x) => x.fecha === hoy), atras = subir.filter((x) => x.atrasado), manana = subir.filter((x) => x.fecha === mas(hoy, 1));
  const coms = (d.comentarios || []).filter((c) => c.quien !== "Tú"), comsN = coms.filter((c) => esNueva(c.id));
  const sal = d.salud?.items || [], rojos = sal.filter((x) => x.nivel === "rojo"), amar = sal.filter((x) => x.nivel !== "rojo");
  const rojosSinIA = rojos.filter((x) => !String(x.id).startsWith("s-ia-"));
  return { iaMal, emerg, emergN, altas, subir, deHoy, atras, manana, coms, comsN, sal, rojos, amar, total: iaMal.length + rojosSinIA.length + emergN.length + deHoy.length + atras.length + comsN.length };
}

/* ---------- semáforo por marca ---------- */
// rojo: comentario o mención mala sin revisar, o algo de esa marca que dejó de funcionar; ámbar: ya revisado (últimos 7 días) o algo a vigilar
function estadoMarcas() {
  const c = cuentas(), hoy = S.data?.hoy || hoyGT(), corte = mas(hoy, -7);
  return (S.data?.marcas || []).map((m) => {
    const em = c.emerg.filter((x) => x.cid === m.id), nuevas = em.filter((x) => esNueva(x.id));
    const sr = c.rojos.filter((x) => x.cid === m.id), sa = c.amar.filter((x) => x.cid === m.id);
    const recientes = em.filter((x) => String(x.fecha || "").slice(0, 10) >= corte);
    const nivel = m.pausa ? "pausa" : nuevas.length || sr.length ? "rojo" : recientes.length || sa.length ? "amar" : "ok";
    const motivo = m.pausa ? "En pausa" : nuevas.length ? `${nuevas.length} ${nuevas.length === 1 ? "comentario malo" : "comentarios malos"}` : sr.length ? "Algo dejó de funcionar" : recientes.length ? "Revisado esta semana" : sa.length ? "Algo para vigilar" : "Todo bien";
    return { ...m, nivel, n: nuevas.length + sr.length, motivo };
  }).sort((a, z) => ({ rojo: 0, amar: 1, ok: 2, pausa: 3 }[a.nivel] - { rojo: 0, amar: 1, ok: 2, pausa: 3 }[z.nivel]) || a.name.localeCompare(z.name, "es"));
}
function vMarcas() {
  const L = estadoMarcas(); if (!L.length) return "";
  const r = L.filter((x) => x.nivel === "rojo").length;
  return `<div class="sec"><h2>Tus marcas</h2><span class="small muted">${r ? `${r} en rojo` : "Ninguna en rojo"}</span></div>
  <div class="brands">${L.map((m) => `<button class="bk ${m.nivel}" data-marca="${esc(m.id)}" aria-label="${esc(m.name)}: ${esc(m.motivo)}">
    ${m.nivel === "rojo" && m.n ? `<span class="bc">${m.n > 9 ? "9+" : m.n}</span>` : `<i class="bs" aria-hidden="true"></i>`}
    <span class="bl">${m.logo ? `<img src="${esc(m.logo)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('b'),{textContent:'${esc(inicial(m.name))}'}))">` : `<b>${esc(inicial(m.name))}</b>`}</span>
    <span class="bn">${esc(m.name)}</span><span class="bm">${esc(m.motivo)}</span></button>`).join("")}</div>`;
}

/* ---------- vistas ---------- */
function vInicio() {
  const c = cuentas(), d = S.data, nombre = (S.me?.name || "Luisa").split(" ")[0];
  const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hour12: false, timeZone: TZ }).format(new Date()));
  const saludo = h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
  const partes = [];
  if (c.altas.length) partes.push(`${c.altas.length} ${c.altas.length === 1 ? "emergencia de riesgo alto" : "emergencias de riesgo alto"}`);
  if (c.iaMal.length) partes.push(`${c.iaMal.map((x) => x.id).join(" y ")} sin funcionar`);
  const fallas = c.rojos.filter((x) => !String(x.id).startsWith("s-ia-")).length;
  if (fallas) partes.push(`${fallas} ${fallas === 1 ? "cosa del sistema que no está corriendo" : "cosas del sistema que no están corriendo"}`);
  if (c.deHoy.length) partes.push(`${c.deHoy.length} ${c.deHoy.length === 1 ? "post por subir hoy" : "posts por subir hoy"}`);
  const lead = c.total ? (partes.length ? partes.join(", ").replace(/, ([^,]*)$/, " y $1") + "." : "Tienes cosas nuevas por revisar.") : "Todo en orden. No hay nada urgente por ahora.";
  const prox = c.subir.filter((x) => !x.atrasado).slice(0, 3);
  return `<div class="view">
  <div class="hello"><h1>${saludo}, ${esc(nombre)}</h1><p>${esc(fDia(d?.hoy || hoyGT(), { weekday: "long", day: "numeric", month: "long" }))}${d ? ` · actualizado ${esc(hace(d.at))}` : ""}</p></div>
  <section class="card" aria-labelledby="h-hoy">
    <div class="hero"><div><span class="ey" id="h-hoy">Lo que te espera</span><p class="lead">${esc(lead)}</p></div><div class="big" aria-label="${c.total} pendientes">${c.total}</div></div>
    <div class="tiles">
      ${tile("sistema", "Sistema", c.rojos.length, c.rojos.length ? `Falla: ${[...new Set(c.rojos.map((x) => x.area === "IA" ? x.titulo.split(" ")[0] : x.area.toLowerCase()))].slice(0, 3).join(", ")}` : c.amar.length ? `Todo corre · ${c.amar.length} para vigilar` : "Todo corre bien", c.rojos.length ? "var(--bad)" : c.amar.length ? "var(--warn)" : "var(--ok)", c.rojos.length > 0)}
      ${tile("alertas", "Emergencias", c.emergN.length, c.emergN.length ? (c.altas.length ? `${c.altas.length} de riesgo alto` : "Nuevas por revisar") : c.emerg.length ? "Todas revisadas" : "Sin menciones malas", c.altas.length ? "var(--bad)" : c.emergN.length ? "var(--warn)" : "var(--ok)", c.emergN.length > 0)}
      ${tile("posts", "Posts hoy", c.deHoy.length, c.atras.length ? `${c.atras.length} ${c.atras.length === 1 ? "atrasado" : "atrasados"} de esta semana` : c.manana.length ? `${c.manana.length} para mañana` : "Nada atrasado", c.atras.length ? "var(--bad)" : c.deHoy.length ? "var(--accent)" : "var(--ok)", c.deHoy.length + c.atras.length > 0)}
      ${tile("comentarios", "Comentarios", c.comsN.length, c.comsN.length ? "Nuevos de tus marcas" : c.coms.length ? "Todos leídos" : "Sin comentarios", c.comsN.length ? "var(--info)" : "var(--ok)", c.comsN.length > 0)}
    </div>
  </section>
  ${vMarcas()}
  ${pushCard()}
  <div class="sec"><h2>Próximos posts</h2><button class="link" data-go="posts">Ver todos</button></div>
  ${prox.length ? `<div class="list">${prox.map(itemPost).join("")}</div>` : vacio("Sin posts próximos", "No hay posts con fecha en los próximos 14 días.")}
  ${c.emerg.length ? `<div class="sec"><h2>Última emergencia</h2><button class="link" data-go="alertas">Ver todas</button></div><div class="list">${itemAlerta(c.emerg[0])}</div>` : ""}
  </div>`;
}
function tile(go, label, num, sub, color, hot) {
  return `<button class="tile${hot ? " hot" : ""}" style="--t:${color}" data-go="${go}"><span class="tl"><i class="dot" aria-hidden="true"></i>${esc(label)}</span><b>${num}</b><span class="tu">${esc(sub)}</span></button>`;
}
function vacio(t, s, icon = "check") { return `<div class="empty">${ic(icon)}<b>${esc(t)}</b>${esc(s)}</div>`; }

function itemAlerta(e) {
  const r = e.riesgo === "alto" ? ["Riesgo alto", "var(--bad)"] : ["Riesgo medio", "var(--warn)"];
  return `<article class="item${esNueva(e.id) ? " new" : ""}">${avatar(e.cid)}<div class="body">
    <div class="meta"><span class="mk">${esc(marca(e.cid).name)}</span>${pill(r[0], r[1])}${e.propio ? pill("En su cuenta", "var(--info)") : ""}</div>
    <span class="ttl">${esc(e.titulo)}</span>
    ${e.texto ? `<p>${esc(e.texto)}</p>` : ""}
    ${e.cita && e.cita !== e.texto ? `<p class="quote" style="--q:${r[1]}">${esc(e.cita)}</p>` : ""}
    <div class="meta">${e.fecha ? `<span>${esc(fDia(e.fecha.slice(0, 10)))}</span>` : ""}${e.asunto ? `<span>· ${esc(e.asunto)}</span>` : ""}${e.url ? `<a class="link" style="padding:0;min-height:32px;display:inline-flex;align-items:center;gap:4px" href="${esc(e.url)}" target="_blank" rel="noopener noreferrer">Ver dónde salió ${ic("ext", 'style="width:14px;height:14px"')}</a>` : ""}</div>
  </div></article>`;
}
function vAlertas() {
  const c = cuentas(), f = S.f.alertas, fm = S.f.marcaA || "";
  const E = c.emerg.filter((e) => !fm || e.cid === fm), EN = E.filter((e) => esNueva(e.id));
  const L = E.filter((e) => f === "todas" || (f === "alto" && e.riesgo === "alto") || (f === "cuentas" && e.propio) || (f === "nuevas" && esNueva(e.id)));
  return `<div class="view">
  <div class="hello"><h1>Emergencias</h1><p>Menciones negativas o de riesgo de los últimos 30 días, de todas tus marcas.${S.data?.porResponder ? ` Hay ${S.data.porResponder} ${S.data.porResponder === 1 ? "comentario" : "comentarios"} en las cuentas esperando respuesta.` : ""}</p></div>
  ${fm ? `<div class="filtro">${avatar(fm)}<div style="flex:1;min-width:0"><b>${esc(marca(fm).name)}</b><span class="small muted" style="display:block">${E.length ? `${E.length} ${E.length === 1 ? "emergencia" : "emergencias"} en 30 días${EN.length ? `, ${EN.length} sin ver` : ""}` : "Sin comentarios malos en 30 días"}</span></div><button class="btn ghost" data-marca="">Ver todas</button></div>${c.sal.filter((x) => x.cid === fm).map(itemSalud).join("")}` : ""}
  ${E.length ? `<div class="seg" role="group" aria-label="Filtrar emergencias">${[["todas", "Todas", E.length], ["nuevas", "Nuevas", EN.length], ["alto", "Riesgo alto", E.filter((x) => x.riesgo === "alto").length], ["cuentas", "En sus cuentas", E.filter((x) => x.propio).length]].map(([k, t, n]) => `<button data-fa="${k}" aria-pressed="${f === k}">${t} · ${n}</button>`).join("")}</div>` : ""}
  ${L.length ? `<div class="list">${L.map(itemAlerta).join("")}</div>${EN.length ? `<div style="margin-top:16px;text-align:center"><button class="btn ghost" data-leer="alertas">${ic("check", 'style="width:18px;height:18px"')}Marcar todo como visto</button></div>` : ""}` : (fm && !E.length ? "" : vacio("Nada por aquí", f === "todas" ? "No hay menciones negativas ni de riesgo en los últimos 30 días." : "No hay emergencias con este filtro."))}
  <p class="muted small" style="margin:18px 4px 0">Los comentarios de riesgo alto te llegan como aviso al teléfono a cualquier hora. Para responder, abre la marca en <a href="${APP_URL}" target="_blank" rel="noopener">Brandloop</a>.</p>
  </div>`;
}

function itemPost(p) {
  const e = EST[p.estado] || [p.estado, "var(--muted)"];
  return `<article class="item"><div class="time">${p.hora ? esc(p.hora) : "—"}<small>${esc(p.atrasado ? fDia(p.fecha, { day: "numeric", month: "short" }) : nomDia(p.fecha) === "Hoy" ? "hoy" : fDia(p.fecha, { weekday: "short" }))}</small></div><div class="body">
    <div class="meta"><span class="mk">${marca(p.cid).logo ? `<img src="${esc(marca(p.cid).logo)}" alt="">` : `<i class="dot" style="--t:${esc(marca(p.cid).color)}"></i>`}${esc(marca(p.cid).name)}</span>${pill(p.atrasado && p.estado !== "fallo" ? "Atrasado" : e[0], p.atrasado ? "var(--bad)" : e[1])}</div>
    <span class="ttl">${esc(p.titulo)}</span>
    ${p.nota ? `<p class="small muted">${esc(p.nota)}</p>` : ""}
    ${p.redes?.length ? `<div class="meta">${p.redes.map(red).join("")}</div>` : ""}
  </div></article>`;
}
function vPosts() {
  const c = cuentas(), hoy = S.data?.hoy || hoyGT(), dias = []; for (let i = 0; i < 14; i++) dias.push(mas(hoy, i));
  const sel = S.f.dia;
  const L = sel === "atrasados" ? c.atras : sel ? c.subir.filter((x) => x.fecha === sel && !x.atrasado) : c.subir;
  const grupos = {}; for (const p of L) { const k = p.atrasado ? "atrasados" : p.fecha; (grupos[k] = grupos[k] || []).push(p); }
  const orden = Object.keys(grupos).sort((a, z) => (a === "atrasados" ? -1 : z === "atrasados" ? 1 : a.localeCompare(z)));
  return `<div class="view">
  <div class="hello"><h1>Posts por subir</h1><p>Lo que tiene fecha en los próximos 14 días y lo que quedó pendiente esta semana, de todas tus marcas.</p></div>
  <div class="days" role="group" aria-label="Elegir día">
    ${c.atras.length ? `<button class="day late" data-dia="atrasados" aria-pressed="${sel === "atrasados"}"><small>Atrás</small><b>${c.atras.length}</b><i></i></button>` : ""}
    ${dias.map((d) => { const n = c.subir.filter((x) => x.fecha === d && !x.atrasado).length; return `<button class="day" data-dia="${d}" aria-pressed="${sel === d}" aria-label="${esc(nomDia(d))}: ${n} ${n === 1 ? "post" : "posts"}"><small>${esc(d === hoy ? "Hoy" : fDia(d, { weekday: "short" }).replace(".", ""))}</small><b>${Number(d.slice(8))}</b><i>${Array.from({ length: Math.min(n, 3) }, () => "<span></span>").join("")}</i></button>`; }).join("")}
  </div>
  ${sel ? `<div style="margin:0 2px 6px"><button class="link" data-dia="">Ver todos los días</button></div>` : ""}
  ${orden.length ? orden.map((k) => `<div class="dayh">${esc(k === "atrasados" ? "Atrasados" : nomDia(k))} · ${grupos[k].length}</div><div class="list">${grupos[k].map(itemPost).join("")}</div>`).join("") : vacio("Sin posts", sel ? "No hay posts para este día." : "No hay posts con fecha en los próximos 14 días.")}
  <p class="muted small" style="margin:18px 4px 0">Cada mañana a las 8 te llega un aviso con lo que toca subir ese día. Para cambiar fechas o aprobar, abre la parrilla en <a href="${APP_URL}" target="_blank" rel="noopener">Brandloop</a>.</p>
  </div>`;
}

function vComentarios() {
  const c = cuentas(), f = S.f.marca || "";
  const porMarca = {}; for (const x of c.coms) (porMarca[x.cid] = porMarca[x.cid] || []).push(x);
  const ids = Object.keys(porMarca).sort((a, z) => marca(a).name.localeCompare(marca(z).name, "es"));
  const L = f ? (porMarca[f] || []) : c.coms;
  const nuevas = (l) => l.filter((x) => esNueva(x.id)).length;
  return `<div class="view">
  <div class="hello"><h1>Comentarios</h1><p>Todo lo que tus marcas escriben dentro de Brandloop: cambios que piden en posts, ideas para el mes siguiente, LinkedIn, la oficina y «Así trabajamos». Separado por marca, últimos 60 días. Es la misma bandeja que ves en Brandloop.</p></div>
  ${ids.length > 1 ? `<div class="seg" role="group" aria-label="Filtrar por marca"><button data-fm="" aria-pressed="${!f}">Todas <b>${c.coms.length}</b></button>${ids.map((k) => `<button data-fm="${esc(k)}" aria-pressed="${f === k}">${esc(marca(k).name)} <b>${nuevas(porMarca[k]) || porMarca[k].length}</b></button>`).join("")}</div>` : ""}
  ${L.length ? `<div class="list">${L.map((x) => `<article class="item${esNueva(x.id) ? " new" : ""}">${avatar(x.cid)}<div class="body">
      <div class="meta"><span class="mk">${esc(marca(x.cid).name)}</span>${pill(x.donde || "Parrilla", "var(--info)")}<span>${esc(hace(x.at))}</span></div>
      <span class="ttl">${esc(x.quien)} · ${esc(x.titulo || ("Pidió cambios en «" + (x.post || "un post") + "»"))}</span>
      ${x.texto ? `<p class="quote" style="--q:var(--info)">${esc(x.texto)}</p>` : ""}
      <div class="meta"><a class="link" style="padding:0;min-height:32px;display:inline-flex;align-items:center;gap:4px" href="${esc(APP_URL)}#bandeja" target="_blank" rel="noopener">Abrir en Brandloop</a></div>
    </div></article>`).join("")}</div>${nuevas(L) ? `<div style="margin-top:16px;text-align:center"><button class="btn ghost" data-leer="comentarios">${ic("check", 'style="width:18px;height:18px"')}Marcar todo como leído</button></div>` : ""}` : vacio("Sin comentarios", "Ninguna marca ha escrito en Brandloop en los últimos 60 días.", "chat")}
  </div>`;
}

function itemSalud(x) {
  const rojo = x.nivel === "rojo";
  return `<article class="item salud ${rojo ? "rojo" : "amar"}">${x.cid ? avatar(x.cid) : `<span class="av sic" style="--av:${rojo ? "#ff5c5c" : "#ffb84d"}">${ic(x.area === "IA" ? "chip" : "pulse")}</span>`}<div class="body">
    <div class="meta"><span class="mk">${esc(x.area)}</span>${pill(rojo ? "No funciona" : "Para vigilar", rojo ? "var(--bad)" : "var(--warn)")}</div>
    <span class="ttl">${esc(x.titulo)}</span>${x.texto ? `<p>${esc(x.texto)}</p>` : ""}
    ${x.url ? `<div class="meta"><button class="link" style="padding:0;min-height:32px" data-go="${esc(x.url.replace("#", ""))}">Ver detalle</button></div>` : ""}
  </div></article>`;
}
function vSistema() {
  const c = cuentas(), s = S.data?.salud || { items: [], revisado: [] };
  const lead = c.rojos.length ? `${c.rojos.length} ${c.rojos.length === 1 ? "cosa no está funcionando" : "cosas no están funcionando"}.` : "Todo lo de Brandloop está corriendo.";
  return `<div class="view">
  <div class="hello"><h1>Sistema</h1><p>${esc(lead)} Se revisa cada 10 minutos${s.at ? `, la última ${esc(hace(s.at))}` : ""}.</p></div>
  ${c.rojos.length ? `<div class="list">${c.rojos.map(itemSalud).join("")}</div>` : vacio("Todo corre bien", "Relojes, funciones, escucha, eye tracking y publicación responden.")}
  ${c.amar.length ? `<div class="sec"><h2>Para vigilar</h2><span class="small muted">${c.amar.length}</span></div><div class="list">${c.amar.map(itemSalud).join("")}</div>` : ""}
  <div class="sec"><h2>Lo que se revisa</h2></div>
  <div class="chips">${(s.revisado || []).map((r) => { const mal = c.sal.some((x) => x.nivel === "rojo" && (x.titulo.startsWith(r) || x.area === r)); return `<span class="chk${mal ? " mal" : ""}">${ic(mal ? "x" : "check")}${esc(r)}</span>`; }).join("")}</div>
  <div id="ia" style="scroll-margin-top:80px">${vIA(true)}</div>
  <p class="muted small" style="margin:18px 4px 0">Lo que está en rojo te llega como aviso al teléfono de 7 de la mañana a 10 de la noche, y otro aviso cuando se arregla.</p>
  </div>`;
}
function vIA(dentro = false) {
  const d = S.data?.ia || { ias: [], dias: [] };
  const txt = (x) => x.ok ? "Funciona" : x.por === "saldo" ? "Sin saldo" : x.por === "llave" ? "Llave rechazada" : x.por === "modelo" ? "Modelo no encontrado" : "Con error";
  const que = (x) => x.ok ? "Respondió en el chequeo de anoche." : x.por === "saldo" ? "Recárgala. Mientras, esa medición se hace a mano en su página." : x.por === "llave" ? "Hay que revisar la llave de esa IA en Brandloop." : x.por === "modelo" ? "La IA respondió que el modelo configurado ya no existe." : "Falló en el chequeo de anoche.";
  const mal = d.ias.filter((x) => !x.ok);
  return `<div class="${dentro ? "" : "view"}">
  ${dentro ? `<div class="sec"><h2>Estado de las IA</h2></div><p class="small muted" style="margin:-4px 2px 12px">${mal.length ? `${mal.length} de 4 ${mal.length === 1 ? "necesita" : "necesitan"} atención.` : "Las cuatro responden."} Último chequeo ${d.revisado ? esc(hace(d.revisado)) + " (" + esc(hora(d.revisado)) + ")" : "sin datos"}.</p>` : `<div class="hello"><h1>Estado de las IA</h1><p>${mal.length ? `${mal.length} de 4 ${mal.length === 1 ? "necesita" : "necesitan"} atención.` : "Las cuatro responden."} Último chequeo ${d.revisado ? esc(hace(d.revisado)) + " (" + esc(hora(d.revisado)) + ")" : "sin datos"}.</p></div>`}
  <div class="ias">${d.ias.map((x) => `<article class="ia${x.ok ? "" : " down"}" style="--rc:${x.ok ? "var(--ok)" : "var(--bad)"}">
    <div class="row" style="justify-content:space-between"><h3>${esc(x.id)}</h3><span class="ring" aria-hidden="true">${ic(x.ok ? "check" : "x")}</span></div>
    <div>${pill(txt(x) + (x.cod && !x.ok ? " · " + x.cod : ""), x.ok ? "var(--ok)" : "var(--bad)")}${x.desde ? `<p class="small muted" style="margin:8px 0 0">${x.desde === d.dias[0] ? "Desde hace más de dos semanas" : "Desde el " + esc(fDia(x.desde, { day: "numeric", month: "long" }))}</p>` : ""}</div>
    <p class="small" style="margin:0;color:rgba(238,240,244,.8)">${esc(que(x))}</p>
    <div><div class="strip" role="img" aria-label="Últimos 14 días">${x.dias.map((v) => `<span class="${v === true ? "y" : v === false ? "n" : ""}"></span>`).join("")}</div><div class="kv" style="margin-top:6px"><span>hace 14 días</span><span>hoy</span></div></div>
    <div class="kv"><span>Gasto 7 días</span><b>US$ ${Number(x.gasto7 || 0).toFixed(2)}</b></div>
  </article>`).join("")}</div>
  <section class="card quiet" style="margin-top:14px"><span class="ey">Cómo funciona</span><p class="small" style="margin:8px 0 0;color:rgba(238,240,244,.85)">Brandloop revisa las cuatro cada noche a las 12. Si una se queda sin saldo, te llega un aviso entre 7 AM y 10 PM, y la medición de Visibilidad en IA se completa a mano mientras recargas. Tus clientes no ven nada de esto.</p></section>
  </div>`;
}

/* ---------- avisos al teléfono ---------- */
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const instalada = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
async function estadoPush() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) { S.push = esIOS() && !instalada() ? "instalar" : "nosoporta"; return; }
  if (Notification.permission === "denied") { S.push = "bloqueado"; return; }
  const reg = await navigator.serviceWorker.ready.catch(() => null); const sub = reg && await reg.pushManager.getSubscription();
  S.push = sub ? "activo" : "apagado";
}
function pushCard() {
  if (S.push === "activo" || S.push === "desconocido") return "";
  if (S.push === "instalar") return `<section class="card quiet" style="margin-top:14px"><div class="cta"><span class="ic">${ic("share")}</span><div><h3>Instálala para recibir avisos</h3><p class="small muted" style="margin:4px 0 0">En iPhone los avisos solo llegan con la app en tu pantalla de inicio.</p>
    <ol class="steps"><li>Toca el botón Compartir de Safari, el cuadrito con la flecha hacia arriba.</li><li>Elige «Agregar a pantalla de inicio» y toca «Agregar».</li><li>Abre Control desde el ícono nuevo y activa los avisos aquí.</li></ol><a class="link" style="display:inline-flex;align-items:center;padding:8px 0 0" href="instalar.html">Ver los pasos con imágenes</a></div></div></section>`;
  if (S.push === "bloqueado") return `<section class="card quiet" style="margin-top:14px"><div class="cta"><span class="ic">${ic("bell")}</span><div><h3>Los avisos están bloqueados</h3><p class="small muted" style="margin:4px 0 0">Actívalos en los ajustes del teléfono: Notificaciones, luego Control, y permite los avisos.</p></div></div></section>`;
  if (S.push === "nosoporta") return `<section class="card quiet" style="margin-top:14px"><div class="cta"><span class="ic">${ic("bell")}</span><div><h3>Este navegador no recibe avisos</h3><p class="small muted" style="margin:4px 0 0">Ábrela en Chrome (Android) o instálala en la pantalla de inicio (iPhone).</p></div></div></section>`;
  return `<section class="card" style="margin-top:14px"><div class="cta"><span class="ic">${ic("bell")}</span><div style="flex:1"><h3>Activa los avisos en este teléfono</h3><p class="small muted" style="margin:4px 0 12px">Te avisa si una IA se queda sin saldo, si entra un comentario malo, cuando piden cambios y qué posts tocan cada mañana.</p><button class="btn" data-act="push-on">${ic("bell", 'style="width:18px;height:18px"')}Activar avisos</button></div></div></section>`;
}
const b64u = (s) => { const t = s.replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(t + "=".repeat((4 - (t.length % 4)) % 4)), (c) => c.charCodeAt(0)); };
async function activarPush() {
  try {
    const p = await Notification.requestPermission(); if (p !== "granted") { S.push = p === "denied" ? "bloqueado" : "apagado"; render(); return; }
    const reg = await navigator.serviceWorker.ready; const { pub } = await api("vapid");
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(pub) });
    await api("suscribir", { sub: sub.toJSON(), equipo: esIOS() ? "iPhone" : /android/i.test(navigator.userAgent) ? "Android" : "Computadora" });
    S.push = "activo"; render(); toast("Listo: los avisos llegan a este teléfono.");
    api("probar").catch(() => {});
  } catch (e) { toast("No se pudieron activar los avisos. Intenta de nuevo."); }
}
async function apagarPush() {
  const reg = await navigator.serviceWorker.ready.catch(() => null); const sub = reg && await reg.pushManager.getSubscription();
  if (sub) { await api("quitar", { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe().catch(() => {}); }
  S.push = "apagado"; render(); toast("Avisos apagados en este teléfono.");
}

/* ---------- armazón ---------- */
const TABS = [["inicio", "Inicio", "home"], ["alertas", "Alertas", "alert"], ["posts", "Posts", "cal"], ["comentarios", "Comentarios", "chat"], ["sistema", "Sistema", "pulse"]];
function render() {
  if (!S.session) { root.innerHTML = vLogin(); return; }
  const c = S.data ? cuentas() : null;
  const badge = { alertas: c?.emergN.length, posts: c ? c.deHoy.length + c.atras.length : 0, comentarios: c?.comsN.length, sistema: c?.rojos.length };
  const cuerpo = !S.data ? `<div class="stack"><div class="skel" style="height:64px"></div><div class="skel" style="height:300px"></div><div class="skel"></div></div>`
    : S.tab === "alertas" ? vAlertas() : S.tab === "posts" ? vPosts() : S.tab === "comentarios" ? vComentarios() : S.tab === "sistema" ? vSistema() : vInicio();
  const y = window.scrollY;
  root.innerHTML = `<div class="app">
    <header class="top"><div class="brand">${wordmark()}<span class="tag">Control</span></div>
      <div class="row"><button class="ibtn${S.loading ? " spin" : ""}" data-act="reload" aria-label="Actualizar">${ic("refresh")}</button><button class="ibtn" data-act="sheet" aria-label="Ajustes y cuenta">${ic("user")}</button></div></header>
    ${S.err ? `<p class="err" role="alert" style="margin:0 2px 12px">${esc(S.err)}</p>` : ""}
    <main>${cuerpo}</main>
  </div>
  <nav class="tabs" aria-label="Secciones">${TABS.map(([k, t, i]) => `<a href="#${k}" ${S.tab === k ? 'aria-current="page"' : ""}>${ic(i)}${badge[k] ? `<span class="badge" aria-label="${badge[k]} nuevos">${badge[k] > 9 ? "9+" : badge[k]}</span>` : ""}<span>${t}</span></a>`).join("")}</nav>
  ${vSheet()}`;
  window.scrollTo(0, y);
}
function vSheet() {
  const p = S.push;
  return `<div class="sheet${S.sheet ? " open" : ""}" role="dialog" aria-modal="true" aria-label="Ajustes"><div class="bg" data-act="sheet-x"></div><div class="pane"><div class="grab"></div>
    <div class="row" style="gap:12px;margin-bottom:8px"><span class="av" style="--av:#ff7a1a">${esc(inicial(S.me?.name || "L"))}</span><div><h3>${esc(S.me?.name || "Dirección")}</h3><span class="small muted">Dirección de Brandloop</span></div></div>
    <div class="opt"><div><b>Avisos en este teléfono</b><div class="small muted">${p === "activo" ? "Activos" : p === "instalar" ? "Instala la app primero" : p === "bloqueado" ? "Bloqueados en el teléfono" : p === "nosoporta" ? "Este navegador no los recibe" : "Apagados"}</div></div>
      ${p === "activo" ? `<button class="btn ghost" data-act="push-off">Apagar</button>` : p === "apagado" ? `<button class="btn" data-act="push-on">Activar</button>` : ""}</div>
    ${p === "activo" ? `<div class="opt"><div><b>Probar un aviso</b><div class="small muted">Te llega uno de prueba ahora</div></div><button class="btn ghost" data-act="push-test">Probar</button></div>` : ""}
    <div class="opt"><div><b>Abrir Brandloop</b><div class="small muted">Para aprobar, responder o cambiar fechas</div></div><a class="btn ghost" href="${APP_URL}" target="_blank" rel="noopener">Abrir</a></div>
    <div class="opt"><div><b>Cerrar sesión</b><div class="small muted">En este teléfono</div></div><button class="btn ghost" data-act="logout">Salir</button></div>
  </div></div>`;
}
function vLogin() {
  return `<div class="login"><div style="text-align:center;margin-bottom:22px">${wordmark().replace('class="wm"', 'class="wm" style="font-size:34px"')}<div style="margin-top:10px"><span class="tag">Control</span></div></div>
  <form class="card" id="f-login" novalidate><span class="ey">Solo para la dirección</span><h2 style="margin-top:6px">Entra con tu usuario de Brandloop</h2>
    <div class="field"><label for="u">Usuario</label><input id="u" name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
    <div class="field"><label for="p">Contraseña</label><input id="p" name="p" type="password" autocomplete="current-password" required></div>
    ${S.err ? `<p class="err" role="alert">${esc(S.err)}</p>` : ""}
    <button class="btn" style="width:100%;margin-top:20px" ${S.loading ? "disabled" : ""}>${S.loading ? "Entrando…" : "Entrar"}</button>
    <p class="small muted" style="margin:14px 0 0;text-align:center">Te quedas con la sesión abierta en este teléfono hasta que salgas.</p>
    <p class="small" style="margin:10px 0 0;text-align:center"><a href="instalar.html" style="color:var(--accent-hi);font-weight:600">Cómo instalarla en tu celular</a></p>
  </form></div>`;
}
let tt; function toast(m) { document.querySelector(".toast")?.remove(); const d = document.createElement("div"); d.className = "toast"; d.setAttribute("role", "status"); d.textContent = m; document.body.appendChild(d); clearTimeout(tt); tt = setTimeout(() => d.remove(), 3200); }

/* ---------- sesión ---------- */
const uname = (s) => String(s || "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9._-]/g, "").slice(0, 40);
async function entrar(u, p) {
  S.loading = true; S.err = ""; render();
  const { data, error } = await sb.auth.signInWithPassword({ email: `${uname(u)}@usuarios.brandloopstudio.com`, password: p });
  S.loading = false;
  if (error || !data.session) { S.err = "Usuario o contraseña incorrectos."; render(); return; }
  await arrancar(data.session);
}
async function arrancar(session) {
  const { data: m } = await sb.from("members").select("name,uname,role,disabled").eq("uid", session.user.id).maybeSingle();
  if (!m || m.disabled || m.role !== "admin") { await salir("Esta cuenta no es de dirección. El panel es solo para la directora."); return; }
  S.session = session; S.me = m;
  try { const c = JSON.parse(localStorage.getItem("blc-cache") || "null"); if (c && Date.now() - c.t < 864e5) S.data = c.d; } catch (_) {}
  render(); await estadoPush(); cargar(!!S.data);
}
async function salir(msg = "") { await sb.auth.signOut().catch(() => {}); try { localStorage.removeItem("blc-cache"); } catch (_) {} S.session = null; S.me = null; S.data = null; S.sheet = false; S.err = msg; S.loading = false; render(); }

/* ---------- eventos ---------- */
document.addEventListener("submit", (e) => { if (e.target.id === "f-login") { e.preventDefault(); const f = new FormData(e.target); entrar(f.get("u"), f.get("p")); } });
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go],[data-act],[data-fa],[data-fm],[data-dia],[data-leer],[data-marca]"); if (!t) return;
  if (t.dataset.marca !== undefined) { S.f.marcaA = t.dataset.marca; S.f.alertas = "todas"; if (S.tab !== "alertas") location.hash = "alertas"; else { render(); window.scrollTo(0, 0); } return; }
  if (t.dataset.go) { location.hash = t.dataset.go; return; }
  if (t.dataset.fa) { S.f.alertas = t.dataset.fa; render(); return; }
  if (t.dataset.fm !== undefined) { S.f.marca = t.dataset.fm; render(); return; }
  if (t.dataset.dia !== undefined) { S.f.dia = S.f.dia === t.dataset.dia ? "" : t.dataset.dia; render(); return; }
  if (t.dataset.leer) { const c = cuentas(); marcarLeidas(t.dataset.leer === "alertas" ? c.emerg.filter((x) => !S.f.marcaA || x.cid === S.f.marcaA).map((x) => x.id) : c.coms.filter((x) => !S.f.marca || x.cid === S.f.marca).map((x) => x.id)); return; }
  const a = t.dataset.act;
  if (a === "reload") cargar(true);
  else if (a === "sheet") { S.sheet = true; render(); }
  else if (a === "sheet-x") { S.sheet = false; render(); }
  else if (a === "push-on") activarPush();
  else if (a === "push-off") apagarPush();
  else if (a === "push-test") api("probar").then((r) => toast(r.enviados ? "Aviso de prueba enviado." : "No se pudo entregar. Vuelve a activar los avisos.")).catch(() => toast("No se pudo enviar la prueba."));
  else if (a === "logout") salir();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && S.sheet) { S.sheet = false; render(); } });
function ruta() { const h0 = (location.hash || "#inicio").slice(1), h = h0 === "ia" ? "sistema" : h0; S.tab = TABS.some((x) => x[0] === h) ? h : "inicio"; S.sheet = false; if (S.tab !== "alertas") S.f.marcaA = ""; render(); window.scrollTo(0, 0);
  if (h0 === "ia") setTimeout(() => document.getElementById("ia")?.scrollIntoView({ block: "start" }), 60);
  // al abrir comentarios se dan por leídos; las emergencias se marcan a mano
  if (S.tab === "comentarios" && S.data) setTimeout(() => marcarLeidas(cuentas().coms.map((x) => x.id)), 2500); }
window.addEventListener("hashchange", ruta);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && S.session) cargar(true); });
setInterval(() => { if (document.visibilityState === "visible" && S.session) cargar(true); }, 120000);

/* ---------- inicio ---------- */
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
(async () => {
  const h0 = (location.hash || "#inicio").slice(1), h = h0 === "ia" ? "sistema" : h0; S.tab = TABS.some((x) => x[0] === h) ? h : "inicio";
  const { data } = await sb.auth.getSession();
  if (data.session) await arrancar(data.session); else render();
  sb.auth.onAuthStateChange((ev, s) => { if (ev === "SIGNED_OUT" && S.session) { S.session = null; render(); } else if (s) S.session = s; });
})();
