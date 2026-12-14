// Brandloop · bl-documento · colores y letras de la marca.
// La app manda lo que tiene la marca en clients/{cid}: nombre, logo, logo para fondo oscuro, color, paleta y tipografías.
export type MarcaIn = { name?: string; logoUrl?: string; logoOnDark?: string; color?: string; palette?: unknown[]; fonts?: { display?: string; body?: string } };
export type Marca = {
  name: string; logo: string; logoDark: string;
  accent: string;      // color principal: barras, viñetas, fondos
  accentText: string;  // el mismo color, oscurecido si hace falta para leerse sobre blanco
  accentSoft: string;  // fondo suave de etiquetas
  onAccent: string;    // texto sobre el color principal
  ink: string;         // portada, encabezados de tabla y títulos
  second: string;      // segundo color de la paleta (detalle de portada)
  display: string; body: string;
};

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
export function hex(s: unknown): string {
  const v = typeof s === "string" ? s : (s as any)?.hex; if (typeof v !== "string" || !HEX.test(v.trim())) return "";
  let h = v.trim().replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); return "#" + h.toLowerCase();
}
export const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lum = (h: string) => { const c = rgb(h).map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
export const contraste = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mezcla = (a: string, b: string, t: number) => "#" + rgb(a).map((v, i) => Math.round((v * (1 - t) + rgb(b)[i] * t) * 255).toString(16).padStart(2, "0")).join("");
const FONT_OK = /^[A-Za-z0-9 ]{2,40}$/;

export function marca(m: MarcaIn): Marca {
  const pal = (Array.isArray(m.palette) ? m.palette : []).map(hex).filter(Boolean);
  const accent = hex(m.color) || pal[0] || "#ff7a1a";
  let accentText = accent; for (let t = 0.1; contraste(accentText, "#ffffff") < 4.5 && t < 0.95; t += 0.08) accentText = mezcla(accent, "#000000", t);
  const oscuros = pal.filter((p) => lum(p) < 0.06).sort((a, b) => lum(a) - lum(b));
  const ink = oscuros[0] || (lum(accent) < 0.04 ? accent : "#15171c");
  const second = pal.find((p) => p !== accent && p !== ink && lum(p) > 0.08 && lum(p) < 0.9) || accent;
  const display = m.fonts?.display && FONT_OK.test(m.fonts.display) ? m.fonts.display.trim() : "Plus Jakarta Sans";
  const body = m.fonts?.body && FONT_OK.test(m.fonts.body) ? m.fonts.body.trim() : display;
  const url = (u?: string) => typeof u === "string" && /^(https:\/\/|data:image\/(png|jpe?g|svg\+xml);base64,)/i.test(u) ? u : "";
  return {
    name: String(m.name || "").slice(0, 80) || "Marca", logo: url(m.logoUrl), logoDark: url(m.logoOnDark),
    accent, accentText, accentSoft: mezcla(accent, "#ffffff", 0.88), onAccent: contraste(accent, "#ffffff") >= 3 ? "#ffffff" : "#111111",
    ink, second, display, body,
  };
}

// Archivos TTF de Google Fonts (con un agente antiguo Google entrega TTF, que es lo que lee el PDF).
const cache = new Map<string, Uint8Array | null>();
export async function ttf(family: string, weight: number): Promise<Uint8Array | null> {
  const key = family + ":" + weight; if (cache.has(key)) return cache.get(key)!;
  let out: Uint8Array | null = null;
  try {
    for (const q of [`${family.replace(/ /g, "+")}:wght@${weight}`, family.replace(/ /g, "+")]) {
      const css = await fetch(`https://fonts.googleapis.com/css2?family=${q}&display=swap`, { headers: { "user-agent": "Mozilla/4.0" }, signal: AbortSignal.timeout(6000) });
      if (!css.ok) continue;
      const u = (await css.text()).match(/url\((https:[^)]+\.ttf)\)/)?.[1]; if (!u) continue;
      const f = await fetch(u, { signal: AbortSignal.timeout(8000) }); if (f.ok) { out = new Uint8Array(await f.arrayBuffer()); break; }
    }
  } catch { out = null; }
  cache.set(key, out); return out;
}
export async function bajarImagen(url: string): Promise<{ data: Uint8Array; mime: string } | null> {
  if (!url) return null;
  try {
    if (url.startsWith("data:")) { const m = url.match(/^data:(image\/[a-z+]+);base64,(.*)$/i); if (!m) return null; return { mime: m[1].toLowerCase(), data: Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)) }; }
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) }); if (!r.ok) return null;
    const data = new Uint8Array(await r.arrayBuffer());
    const mime = data[0] === 0x89 ? "image/png" : data[0] === 0xFF && data[1] === 0xD8 ? "image/jpeg" : /<svg/i.test(new TextDecoder().decode(data.slice(0, 400))) ? "image/svg+xml" : (r.headers.get("content-type") || "");
    return { data, mime };
  } catch { return null; }
}
