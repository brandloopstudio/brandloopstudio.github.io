// Brandloop · conexiones por marca: núcleo sin red (plataformas, estados y reglas de quién ve qué).
// Lo usa functions/bl-conexiones/index.ts y lo prueban pruebas/conexiones.test.ts.
export const DAY = 86400e3, SOON = 10 * DAY;

/* ---------- plataformas ---------- */
// via: meta = entra por bl-publish · oauth = entra por aquí · soon = todavía no
export const PLATFORMS: Record<string, { name: string; via: "meta" | "oauth" | "soon"; prov?: string; scope?: string; what: string }> = {
  facebook: { name: "Facebook", via: "meta", what: "Publicar en tu página y leer comentarios y resultados" },
  instagram: { name: "Instagram", via: "meta", what: "Publicar posts, carruseles y reels; leer comentarios y resultados" },
  metaads: { name: "Meta Ads", via: "meta", what: "Leer tus campañas y pausarlas al llegar al tope" },
  linkedin: { name: "LinkedIn", via: "oauth", prov: "linkedin", scope: "r_organization_social w_organization_social rw_organization_admin", what: "Publicar en tu página de empresa y leer sus resultados" },
  tiktok: { name: "TikTok", via: "oauth", prov: "tiktok", scope: "user.info.basic,video.list,video.upload,video.publish", what: "Subir videos y leer sus resultados" },
  youtube: { name: "YouTube", via: "oauth", prov: "google", scope: "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly", what: "Subir Shorts y videos y leer sus resultados" },
  googleads: { name: "Google Ads", via: "oauth", prov: "google", scope: "https://www.googleapis.com/auth/adwords", what: "Leer tus campañas de Google y su inversión" },
  analytics: { name: "Google Analytics", via: "oauth", prov: "google", scope: "https://www.googleapis.com/auth/analytics.readonly", what: "Medir visitas y conversiones de tu página web" },
  searchconsole: { name: "Search Console", via: "oauth", prov: "google", scope: "https://www.googleapis.com/auth/webmasters.readonly", what: "Ver cómo te encuentran en Google" },
  business: { name: "Perfil de Negocio de Google", via: "oauth", prov: "google", scope: "https://www.googleapis.com/auth/business.manage", what: "Leer y responder reseñas de Google Maps" },
  whatsapp: { name: "WhatsApp Business", via: "soon", what: "Avisos, resumen semanal y aprobaciones por WhatsApp" },
};
export const PROV: Record<string, { env: [string, string]; auth: string; token: string; sep: string; idParam: string; missing: string }> = {
  linkedin: { env: ["LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET"], auth: "https://www.linkedin.com/oauth/v2/authorization", token: "https://www.linkedin.com/oauth/v2/accessToken", sep: " ", idParam: "client_id", missing: "Falta registrar Brandloop en LinkedIn (app y permiso de páginas de empresa)" },
  tiktok: { env: ["TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET"], auth: "https://www.tiktok.com/v2/auth/authorize/", token: "https://open.tiktokapis.com/v2/oauth/token/", sep: ",", idParam: "client_key", missing: "Falta registrar Brandloop en TikTok (app y auditoría para publicar)" },
  // Perfiles personales (CEO, CTO…): otra app de LinkedIn con «Sign In with LinkedIn» + «Share on LinkedIn» (sin revisión).
  // LinkedIn no deja juntar estos productos con Community Management en la misma app, por eso va aparte.
  linkedin_personal: { env: ["LINKEDIN_PERSONAL_CLIENT_ID", "LINKEDIN_PERSONAL_CLIENT_SECRET"], auth: "https://www.linkedin.com/oauth/v2/authorization", token: "https://www.linkedin.com/oauth/v2/accessToken", sep: " ", idParam: "client_id", missing: "Falta registrar la app de LinkedIn para perfiles personales (no necesita revisión)" },
  google: { env: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"], auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", sep: " ", idParam: "client_id", missing: "Falta registrar Brandloop en Google Cloud (app y verificación)" },
};

/* ---------- estado de cada plataforma ---------- */
export type St = "conectada" | "falta_elegir" | "por_vencer" | "reconectar" | "sin_conectar" | "pronto";
export function stateOf(on: boolean, chosen: boolean, exp: number | null, bad: boolean, now = Date.now()): St {
  if (!on) return "sin_conectar";
  if (bad || (exp && exp < now)) return "reconectar";
  if (!chosen) return "falta_elegir";
  if (exp && exp - now < SOON) return "por_vencer";
  return "conectada";
}
export const pick = (list: any[], id: string | null) => (id ? (list || []).filter((x: any) => x.id === id) : []);

// Estado de las plataformas de una marca a partir de lo guardado (sin red ni base de datos: se puede probar)
export function armarEstado(social: any, conn: any, m: { role: string; uname: string }, metaReady: () => boolean, provReady: (p: string) => boolean, now = Date.now()) {
  const admin = m.role === "admin";
  social = social || {}; conn = conn || {};
  const health = conn.health || {};
  const out: any[] = [];
  const seeAll = (by: string) => admin || (!!by && by === m.uname);

  // Meta: páginas (Facebook + Instagram) y anuncios
  const mt = social.meta, mh = health.meta || {};
  const pages = (mt?.pages || []).map((p: any) => ({ id: p.id, name: p.name, ig: !!p.ig, igUser: p.igUser || null }));
  const page = mt?.page ? pages.find((p: any) => p.id === mt.page) || null : null;
  const mExp = mh.exp || null;
  out.push({ key: "facebook", ...base("facebook"), state: metaReady() || mt ? stateOf(!!mt, !!page, mExp, !!mh.bad, now) : "pronto", account: page ? { id: page.id, name: page.name } : null, options: mt && seeAll(mt.by) ? pages.map((p: any) => ({ id: p.id, name: p.name, sub: p.igUser ? "@" + p.igUser : "Sin Instagram vinculado" })) : [], at: mt?.at || null, by: mt?.by || null, exp: mExp, setup: metaReady() ? null : "Falta registrar Brandloop en Meta" });
  const igOn = !!mt && !!page?.ig;
  out.push({ key: "instagram", ...base("instagram"), state: !mt ? (metaReady() ? "sin_conectar" : "pronto") : !page ? "falta_elegir" : !page.ig ? "sin_conectar" : stateOf(true, true, mExp, !!mh.bad, now), account: igOn ? { id: page.igUser, name: "@" + page.igUser } : null, options: [], at: mt?.at || null, by: mt?.by || null, exp: mExp, note: mt && page && !page.ig ? "La página elegida no tiene una cuenta de Instagram profesional vinculada" : mt && !page ? "Llega con Facebook: elige primero la página" : "Se conecta junto con Facebook", setup: metaReady() ? null : "Falta registrar Brandloop en Meta", with: "facebook" });
  const ad = social.ads, ah = health.metaads || {};
  const accs = (ad?.accounts || []).map((a: any) => ({ id: a.id, name: a.name, sub: [a.currency, a.bizName].filter(Boolean).join(" · ") }));
  const acc = ad?.account ? accs.find((a: any) => a.id === ad.account) || null : null;
  const aExp = ah.exp || ad?.exp || null;
  out.push({ key: "metaads", ...base("metaads"), state: metaReady() || ad ? stateOf(!!ad, !!acc, aExp, !!ah.bad, now) : "pronto", account: acc ? { id: acc.id, name: acc.name } : null, options: ad && seeAll(ad.by) ? accs : [], at: ad?.at || null, by: ad?.by || null, exp: aExp, setup: metaReady() ? null : "Falta registrar Brandloop en Meta" });

  // LinkedIn, TikTok y Google
  for (const key of Object.keys(PLATFORMS)) {
    const P = PLATFORMS[key]; if (P.via !== "oauth") continue;
    const c = conn[key], h = health[key] || {};
    const ready = provReady(P.prov!);
    const accounts = c?.accounts || [];
    const chosen = c?.account ? accounts.find((a: any) => a.id === c.account) || null : null;
    const exp = c ? (c.rexp || c.exp || null) : null; // con renovación cuenta el vencimiento de la renovación
    out.push({ key, ...base(key), state: !ready && !c ? "pronto" : stateOf(!!c, !!chosen, exp, !!h.bad || !!c?.bad, now), account: chosen ? { id: chosen.id, name: chosen.name } : null, options: c && seeAll(c.by) ? accounts.map((a: any) => ({ id: a.id, name: a.name, sub: a.sub || "" })) : [], at: c?.at || null, by: c?.by || null, exp, note: c?.note || null, setup: ready ? null : PROV[P.prov!].missing });
  }
  out.push({ key: "whatsapp", ...base("whatsapp"), state: "pronto", account: null, options: [], at: null, by: null, exp: null, setup: "Falta la cuenta de WhatsApp Business de Brandloop" });

  // quien no es admin no necesita saber qué trámite falta: solo ve «Muy pronto»
  if (!admin) for (const x of out) x.setup = x.setup ? "Próximamente" : null;
  return out;
}
export function base(key: string) { const P = PLATFORMS[key]; return { name: P.name, what: P.what, via: P.via }; }


/* ---------- perfiles personales de LinkedIn (una conexión por persona de la marca) ---------- */
export const PERSONA_SCOPE = "openid profile w_member_social";
// Sin renovación (LinkedIn solo la da a socios aprobados): cada 60 días la persona vuelve a entrar; se avisa 10 días antes.
export function armarPersonas(conn: any, _m: { role: string; uname: string }, ready: boolean, now = Date.now()) {
  const ps = (conn && conn.personas) || {};
  return Object.keys(ps).map((pid) => {
    const p = ps[pid] || {};
    return { pid, label: p.label || null, state: stateOf(true, true, p.exp || null, !!p.bad, now), account: p.name ? { id: "li", name: p.name } : null, at: p.at || null, by: p.by || null, exp: p.exp || null, ready };
  });
}
