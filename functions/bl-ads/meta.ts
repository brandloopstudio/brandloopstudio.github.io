// Brandloop · agente de pauta: hablar con Meta directo (API de Marketing), sin Windsor y sin costo.
// Usa el permiso de anuncios que cada marca dio en Conexiones (ads_read y ads_management) y SOLO la cuenta elegida de esa marca.
// `Meta` es una interfaz para poder probar todo con un Meta de mentira.
import { entre, mas, type Dia, type Tipo, type Unidad } from "./reparto.ts";

export type Cuenta = { id: string; moneda: string; zona: string; estado: number; factor: number; minDiario: number; topeMeta: number | null; hoy: string };
export type Post = { id: string; nombre: string; img: string; activo: boolean; ids: string[] };
/* Lo que el permiso de la marca deja hacer. null = Meta no lo dijo. */
export type Permisos = { leer: boolean; cambiar: boolean; falta: string[]; tareas: string[] };
export type Lectura = { permisos?: Permisos | null; cuenta: Cuenta; gastadoMes: number; unidades: (Unidad & { posts: Post[]; frec: Record<string, number>; enlace: string })[] };
export interface Meta {
  leer(): Promise<Lectura>;
  presupuesto(id: string): Promise<{ diario: number | null; activa: boolean }>;
  poner(id: string, diario: number): Promise<void>;
  pausar(id: string): Promise<void>;
  encender(id: string): Promise<void>;
}

const SIN_CENTAVOS = new Set(["CLP", "COP", "CRC", "HUF", "ISK", "IDR", "JPY", "KRW", "PYG", "TWD", "VND"]); // Meta las maneja en unidades enteras
export const factorDe = (moneda: string) => SIN_CENTAVOS.has(moneda) ? 1 : 100;
const FUERA = /^(PAUSED|CAMPAIGN_PAUSED|ADSET_PAUSED|ARCHIVED|DELETED)$/;

/* ---------- qué resultado busca cada conjunto ---------- */
export function tipoDe(a: any): Tipo {
  const g = String(a.optimization_goal || ""), d = String(a.destination_type || ""), ev = String(a.promoted_object?.custom_event_type || "");
  if (/LEAD/.test(g)) return "lead";
  if (g === "CONVERSATIONS" || g === "REPLIES") return "mensaje";
  if (g === "OFFSITE_CONVERSIONS" || g === "VALUE" || g === "ONSITE_CONVERSIONS") return ev === "PURCHASE" || g === "VALUE" ? "venta" : /LEAD|COMPLETE_REGISTRATION|CONTACT|SUBMIT_APPLICATION|SCHEDULE/.test(ev) ? "lead" : /WHATSAPP|MESSENGER|INSTAGRAM_DIRECT/.test(d) ? "mensaje" : "otro";
  if (g === "LINK_CLICKS" || g === "LANDING_PAGE_VIEWS") return /WHATSAPP|MESSENGER|INSTAGRAM_DIRECT/.test(d) ? "mensaje" : "visita";
  return "otro"; // alcance, reproducciones, interacción: no se comparan con las demás
}
/* ¿Quién cuenta el resultado? Los formularios y los mensajes los cuenta Meta. Lo que pasa en la página de la marca lo cuenta su píxel, y ese puede fallar. */
export const registroDe = (a: any): "meta" | "sitio" => /^(OFFSITE_CONVERSIONS|VALUE)$/.test(String(a.optimization_goal || "")) ? "sitio" : "meta";
export function resultados(t: Tipo, fila: any): number {
  const v = (k: string) => Number((fila.actions || []).find((x: any) => x.action_type === k)?.value) || 0;
  if (t === "lead") return v("lead") || Math.max(v("onsite_conversion.lead_grouped"), v("offsite_conversion.fb_pixel_lead"));
  if (t === "mensaje") return v("onsite_conversion.messaging_conversation_started_7d");
  if (t === "venta") return v("omni_purchase") || v("purchase") || v("offsite_conversion.fb_pixel_purchase");
  if (t === "visita") return v("landing_page_view") || Number(fila.inline_link_clicks) || 0;
  return 0;
}

/* ---------- de las respuestas de Meta a unidades con presupuesto (sin red: se prueba) ---------- */
export function armar(cu: any, camps: any[], sets: any[], ads: any[], diario: any[], frec: any[], mes: any[], ahora = Date.now()): Lectura {
  const moneda = String(cu.currency || ""), factor = factorDe(moneda), zona = cu.timezone_name || "America/Guatemala";
  const fecha = (x: any) => x ? new Intl.DateTimeFormat("en-CA", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(x)) : null;
  const hoy = fecha(ahora)!, n = (x: any) => x == null || x === "" ? null : Number(x), cent = (x: any) => Math.round((Number(x) || 0) * factor);
  const cuenta: Cuenta = { id: String(cu.account_id || cu.id || "").replace(/^act_/, ""), moneda, zona, estado: Number(cu.account_status) || 0, factor, minDiario: n(cu.min_daily_budget) ?? factor, topeMeta: Number(cu.spend_cap) || null, hoy };
  const porCamp = new Map(camps.map((c) => [String(c.id), c])), unidades: Lectura["unidades"] = [];
  const hacer = (o: any, nivel: Unidad["nivel"], c: any, ss: any[]) => {
    const ids = new Set(ss.map((s) => String(s.id))), tipos = [...new Set(ss.filter((s) => !FUERA.test(s.effective_status)).map(tipoDe))], vivos = tipos.length ? tipos : [...new Set(ss.map(tipoDe))];
    const tipo: Tipo = vivos.length === 1 ? vivos[0] : "otro";
    const dias = new Map<string, Dia>();
    for (const r of diario) if (ids.has(String(r.adset_id))) { const d = dias.get(r.date_start) || { f: r.date_start, gasto: 0, imp: 0, clics: 0, res: 0 }; d.gasto += cent(r.spend); d.imp += Number(r.impressions) || 0; d.clics += Number(r.inline_link_clicks) || 0; d.res += resultados(tipo, r); dias.set(r.date_start, d); }
    const posts: Post[] = ads.filter((a) => ids.has(String(a.adset_id))).map((a) => ({ id: String(a.id), nombre: String(a.name || ""), img: /^https:\/\//.test(a.creative?.image_url || a.creative?.thumbnail_url || "") ? a.creative.image_url || a.creative.thumbnail_url : "", activo: !FUERA.test(a.effective_status),
      ids: [...new Set([a.creative?.effective_object_story_id, a.creative?.source_instagram_media_id, a.creative?.effective_instagram_media_id].filter(Boolean).map(String))] })).sort((x, y) => Number(y.activo) - Number(x.activo));
    const fr: Record<string, number> = {}; for (const r of frec) if (String(nivel === "campaña" ? r.campaign_id : r.adset_id) === String(o.id) && (nivel === "campaña") === !r.adset_id) fr[String(entre(r.date_start, r.date_stop) + 1)] = Number(r.frequency) || 0;
    const est = String(o.effective_status || o.status || ""), viv = posts.filter((p) => p.activo);
    unidades.push({ id: String(o.id), nivel, campId: String(c.id), camp: String(c.name || ""), nombre: viv.length === 1 && viv[0].nombre ? viv[0].nombre : nivel === "campaña" ? String(c.name || "") : `${c.name} · ${o.name}`,
      activa: !FUERA.test(est), diario: n(o.daily_budget) || null, total: n(o.lifetime_budget) || null, restante: n(o.lifetime_budget) ? n(o.budget_remaining) : null,
      inicio: fecha(o.start_time), fin: fecha(o.end_time || o.stop_time), tipo, registro: ss.some((s) => registroDe(s) === "sitio") ? "sitio" : "meta", compartido: nivel === "conjunto" && c.is_adset_budget_sharing_enabled === true, calendario: o.is_budget_schedule_enabled === true || c.is_budget_schedule_enabled === true,
      aprendiendo: ss.some((s) => !FUERA.test(s.effective_status) && s.learning_stage_info?.status === "LEARNING"), dias: [...dias.values()].sort((a, b) => a.f < b.f ? -1 : 1), frec7: fr["7"] || null, desde: null, maxHoy: null, movida: null,
      posts: posts.slice(0, 6), frec: fr, enlace: `https://adsmanager.facebook.com/adsmanager/manage/campaigns?act=${cuenta.id}&selected_campaign_ids=${c.id}` });
  };
  for (const c of camps) {
    const ss = sets.filter((s) => String(s.campaign_id) === String(c.id));
    if (n(c.daily_budget) || n(c.lifetime_budget)) hacer(c, "campaña", c, ss); else for (const s of ss) hacer(s, "conjunto", porCamp.get(String(s.campaign_id)), [s]);
  }
  // dos con el mismo nombre no se distinguen en una frase: se les agrega la campaña
  const veces = new Map<string, number>(); for (const u of unidades) veces.set(u.nombre, (veces.get(u.nombre) || 0) + 1);
  for (const u of unidades) if (veces.get(u.nombre)! > 1 && u.camp && !u.nombre.includes(u.camp)) u.nombre = `${u.nombre} (${u.camp})`;
  return { cuenta, gastadoMes: mes.reduce((t, r) => t + cent(r.spend), 0), unidades };
}

export function permisosDe(dados: any[], tareas: any): Permisos {
  const si = new Set((dados || []).filter((x) => x.status === "granted").map((x) => String(x.permission))), t = (tareas || []).map(String), falta: string[] = [];
  if (!si.has("ads_management")) falta.push("ads_management"); if (!t.some((x: string) => x === "ADVERTISE" || x === "MANAGE")) falta.push("rol para administrar anuncios en la cuenta");
  return { leer: si.has("ads_read") || si.has("ads_management"), cambiar: !falta.length, falta, tareas: t };
}

/* ---------- la conexión de verdad ---------- */
const CAMPOS_C = "id,name,objective,status,effective_status,daily_budget,lifetime_budget,budget_remaining,start_time,stop_time,is_adset_budget_sharing_enabled,is_budget_schedule_enabled";
const CAMPOS_S = "id,name,campaign_id,status,effective_status,daily_budget,lifetime_budget,budget_remaining,start_time,end_time,optimization_goal,destination_type,promoted_object,learning_stage_info";
export function metaReal(cuenta: string, permiso: string, version: string, puedeEscribir: () => boolean, red: typeof fetch = fetch): Meta {
  const G = `https://graph.facebook.com/${version}`, H = { authorization: `Bearer ${permiso}` };
  const limpio = (m: string) => String(m || "").split(permiso).join("···").slice(0, 200);
  const pide = async (url: string, init: RequestInit = {}) => {
    const r = await red(url, { ...init, headers: { ...H, ...(init.headers || {}) }, signal: AbortSignal.timeout(40e3) }), j: any = await r.json().catch(() => null);
    if (!j || j.error || !r.ok) throw Object.assign(new Error("Meta: " + limpio(j?.error?.message || `respondió ${r.status}`)), { codigo: j?.error?.code || r.status });
    return j;
  };
  // Trae todas las páginas. Si son demasiadas, falla: decidir con datos a medias sería peor que no decidir.
  const todo = async (camino: string, q: Record<string, string>) => {
    let url = `${G}/${camino}?${new URLSearchParams({ limit: "200", ...q })}`; const out: any[] = [];
    for (let i = 0; url; i++) { if (i >= 30) throw new Error("Meta: la cuenta tiene demasiadas filas para leerla completa"); const j = await pide(url); if (!Array.isArray(j.data)) throw new Error("Meta: respuesta incompleta"); out.push(...j.data); const a = j.paging?.next ? j.paging?.cursors?.after : ""; url = a ? `${G}/${camino}?${new URLSearchParams({ limit: "200", ...q, after: a })}` : ""; }
    return out;
  };
  const escribe = async (id: string, cuerpo: Record<string, string>) => {
    if (!puedeEscribir()) throw new Error("El agente está apagado en esta marca: no se cambia nada en Meta.");
    if (!/^\d+$/.test(id)) throw new Error("Campaña no válida");
    const j = await pide(`${G}/${id}`, { method: "POST", body: new URLSearchParams(cuerpo) }); if (j.success === false) throw new Error("Meta no aceptó el cambio");
  };
  return {
    async leer() {
      const act = `act_${cuenta}`, cu = await pide(`${G}/${act}?fields=account_id,currency,timezone_name,account_status,min_daily_budget,spend_cap`);
      if (String(cu.account_id) !== cuenta) throw new Error("Meta: la cuenta que respondió no es la de esta marca");
      const hoy = armar(cu, [], [], [], [], [], []).cuenta.hoy, rango = (a: string, b: string) => JSON.stringify({ since: a, until: b });
      const vistas = [7, 14, 30].map((d) => ({ since: mas(hoy, -d), until: mas(hoy, -1) }));
      const vivos = JSON.stringify([{ field: "effective_status", operator: "NOT_IN", value: ["DELETED", "ARCHIVED"] }]);
      const [camps, sets, ads, dia, f1, f2, mes] = await Promise.all([
        todo(`${act}/campaigns`, { fields: CAMPOS_C, filtering: vivos }), todo(`${act}/adsets`, { fields: CAMPOS_S, filtering: vivos }),
        todo(`${act}/ads`, { fields: "id,name,adset_id,campaign_id,effective_status,creative{image_url,thumbnail_url,effective_object_story_id,source_instagram_media_id,effective_instagram_media_id}", filtering: vivos, thumbnail_width: "720", thumbnail_height: "720" }),
        todo(`${act}/insights`, { level: "adset", time_increment: "1", time_range: rango(mas(hoy, -45), hoy), fields: "campaign_id,adset_id,spend,impressions,inline_link_clicks,actions" }),
        todo(`${act}/insights`, { level: "adset", time_ranges: JSON.stringify(vistas), fields: "campaign_id,adset_id,frequency" }), todo(`${act}/insights`, { level: "campaign", time_ranges: JSON.stringify(vistas), fields: "campaign_id,frequency" }),
        todo(`${act}/insights`, { level: "account", time_range: rango(hoy.slice(0, 8) + "01", hoy), fields: "spend" }),
      ]);
      // ¿el permiso deja cambiar presupuestos y pausar? Solo se pregunta; si Meta no contesta, se guarda «no se sabe»
      const permisos = await Promise.all([pide(`${G}/me/permissions`), pide(`${G}/${act}?fields=user_tasks`)]).then(([p, t]) => permisosDe(p.data, t.user_tasks)).catch(() => null);
      return { ...armar(cu, camps, sets, ads, dia, [...f1, ...f2], mes), permisos };
    },
    async presupuesto(id) { const j = await pide(`${G}/${id}?fields=daily_budget,effective_status`); return { diario: Number(j.daily_budget) || null, activa: !FUERA.test(String(j.effective_status || "")) }; },
    poner: (id, diario) => { if (!Number.isInteger(diario) || diario <= 0) return Promise.reject(new Error("Presupuesto no válido")); return escribe(id, { daily_budget: String(diario) }); },
    pausar: (id) => escribe(id, { status: "PAUSED" }),
    encender: (id) => escribe(id, { status: "ACTIVE" }),
  };
}
