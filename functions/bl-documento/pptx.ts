// Brandloop · bl-documento · la misma presentación en PowerPoint (editable).
// Sale de las mismas láminas que el PDF (ya repartidas por pdfPresentacion), con el mismo diseño:
// fondo del color oscuro de la marca, aro del color principal, título con barra, pie con el nombre y el número.
// El texto no se toca. Cada cuadro de texto se achica solo si no cabe (PowerPoint lo ajusta al abrir).
// pptxgenjs (MIT) llega como parámetro para poder probar esto en Node sin el servidor.
import type { Marca } from "./marca.ts";
import type { Block, Run, Slide } from "./leer.ts";

type Img = { data: Uint8Array; mime: string } | null;
const W = 13.333, H = 7.5; // 16:9 en pulgadas
const sin = (h: string) => h.replace("#", "").toUpperCase();
function b64(u: Uint8Array): string { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); }
const dataUrl = (i: { data: Uint8Array; mime: string }) => `data:${i.mime};base64,${b64(i.data)}`;
const okImg = (mime: string) => /image\/(png|jpe?g|gif)/i.test(mime);
const txt = (r: Run[]) => r.map((x) => x.s).join("");

// colores del texto sobre el fondo oscuro
function tinta(m: Marca) { return { fg: "FFFFFF", mu: "C9CDD6", acc: sin(m.accent), bg: sin(m.ink) }; }

function runs(r: Run[], base: Record<string, unknown>) {
  return r.filter((x) => x.s).map((x) => ({ text: x.s, options: { ...base, bold: x.b || (base.bold as boolean) || false, italic: x.i || (base.italic as boolean) || false } }));
}

// bloques de texto → párrafos de un solo cuadro (títulos internos, párrafos, viñetas, notas y fuentes)
function parrafos(m: Marca, bs: Block[]) {
  const T = tinta(m); const out: any[] = [];
  const push = (items: any[], para: Record<string, unknown>) => { if (!items.length) return; items[items.length - 1].options = { ...items[items.length - 1].options, ...para, breakLine: true }; out.push(...items); };
  for (const b of bs) {
    if (b.t === "img" || b.t === "table") continue;
    if (b.t === "h1" || b.t === "h2" || b.t === "h3") push(runs(b.r, { color: T.acc, bold: true, fontFace: m.display, fontSize: b.t === "h3" ? 15 : 17 }), { paraSpaceBefore: 8, paraSpaceAfter: 4 });
    else if (b.t === "li") push(runs(b.r, { color: T.fg, fontFace: m.body, fontSize: 16 }), { bullet: b.o ? { type: "number", numberStartAt: b.o } : { characterCode: "25CF", indent: 18 }, indentLevel: Math.max(0, (b.lv || 1) - 1), paraSpaceAfter: 4 });
    else if (b.t === "q") push(runs(b.r, { color: T.fg, italic: true, fontFace: m.body, fontSize: 16 }), { paraSpaceBefore: 6, paraSpaceAfter: 6, indentLevel: 1 });
    else if (b.t === "src") push(runs(b.r, { color: T.mu, italic: true, fontFace: m.body, fontSize: 11 }), { paraSpaceBefore: 4 });
    else push(runs(b.r, { color: T.fg, fontFace: m.body, fontSize: 16 }), { paraSpaceAfter: 8 });
  }
  return out;
}

function fondo(s: any, m: Marca, p: any) {
  const T = tinta(m); s.background = { color: T.bg };
  // aro del color principal arriba a la derecha, como en el PDF y el HTML
  const d = 0.52 * W; s.addShape(p.ShapeType.ellipse, { x: W - d * 0.62, y: -d * 0.55, w: d, h: d, fill: { type: "none" }, line: { color: T.acc, width: 40, transparency: 84 } });
}
function pie(s: any, m: Marca, n: number, total: number) {
  const T = tinta(m);
  s.addText(m.name.toUpperCase(), { x: 0.07 * W, y: H - 0.48, w: W * 0.5, h: 0.3, fontFace: m.display, fontSize: 10, color: T.fg, charSpacing: 1, margin: 0 });
  s.addText(`${n} / ${total}`, { x: W - 0.07 * W - 2, y: H - 0.48, w: 2, h: 0.3, fontFace: m.display, fontSize: 10, color: T.acc, align: "right", margin: 0 });
}

export async function pptxPresentacion(P: any, m: Marca, title: string, subtitle: string, slides: (Slide & { e?: number })[], logoDark: Img): Promise<Uint8Array> {
  const T = tinta(m); const p = new P(); p.layout = "LAYOUT_WIDE"; p.author = m.name; p.company = m.name; p.title = title || m.name;
  const total = slides.length + 1; const X = 0.07 * W, CW = W - 2 * X;
  // portada
  { const s = p.addSlide(); fondo(s, m, p);
    if (logoDark && okImg(logoDark.mime)) { s.addImage({ data: dataUrl(logoDark), x: X, y: 0.55, h: 0.62, w: 2.6, sizing: { type: "contain", w: 2.6, h: 0.62 } }); }
    else s.addText(m.name, { x: X, y: 0.55, w: 5, h: 0.5, fontFace: m.display, fontSize: 19, color: T.fg, bold: true, margin: 0 });
    s.addShape(p.ShapeType.rect, { x: X, y: 3.05, w: 0.1, h: 1.6, fill: { color: T.acc }, line: { type: "none" } });
    s.addText(title || m.name, { x: X + 0.3, y: 2.7, w: CW * 0.78, h: 2.3, fontFace: m.display, fontSize: 40, bold: true, color: T.fg, valign: "middle", fit: "shrink", margin: 0 });
    if (subtitle) s.addText(subtitle, { x: X + 0.3, y: 5.1, w: CW * 0.7, h: 1.1, fontFace: m.body, fontSize: 16, color: "D9DBE0", valign: "top", fit: "shrink", margin: 0 });
  }
  let n = 1, nParte = 0, parte = "";
  for (const sl of slides) {
    n++; const s = p.addSlide(); fondo(s, m, p);
    if (sl.parte || !sl.blocks.length) { nParte++; parte = sl.title;
      s.addText(String(nParte).padStart(2, "0"), { x: X, y: 2.3, w: 2, h: 0.5, fontFace: m.display, fontSize: 20, bold: true, color: T.acc, margin: 0 });
      s.addText(sl.title || "", { x: X, y: 2.85, w: CW, h: 1.6, fontFace: m.display, fontSize: 36, bold: true, color: T.fg, valign: "top", fit: "shrink", margin: 0 });
      if (sl.sub) s.addText(sl.sub, { x: X, y: 4.5, w: CW * 0.7, h: 1, fontFace: m.body, fontSize: 16, color: T.mu, valign: "top", fit: "shrink", margin: 0 });
      pie(s, m, n, total); continue; }
    if (parte) s.addText(parte, { x: W - X - 5, y: 0.22, w: 5, h: 0.3, fontFace: m.body, fontSize: 10, color: T.mu, align: "right", margin: 0 });
    let y = 0.75;
    if (sl.title) { s.addText(sl.title, { x: X, y, w: CW, h: 0.95, fontFace: m.display, fontSize: 28, bold: true, color: T.fg, valign: "top", fit: "shrink", margin: 0 }); y += 1.05; }
    const imgs = sl.blocks.filter((b) => b.t === "img" && okImg((b as any).mime)) as any[];
    const tablas = sl.blocks.filter((b) => b.t === "table") as any[];
    const ps = parrafos(m, sl.blocks); const bottom = H - 0.75; const alto = bottom - y;
    // con imágenes: texto a la izquierda e imágenes a la derecha; solo imágenes: repartidas a lo ancho
    const conTexto = ps.length > 0 || tablas.length > 0;
    const wTxt = imgs.length && conTexto ? CW * 0.56 : CW;
    if (ps.length) s.addText(ps, { x: X, y, w: wTxt, h: tablas.length ? alto * 0.55 : alto, valign: "top", fit: "shrink", margin: 0, lineSpacingMultiple: 1.1 });
    if (tablas.length) { const ty = ps.length ? y + alto * 0.58 : y; let yy = ty;
      for (const t of tablas) { const rows = (t.rows as Run[][][]).map((r, i) => r.map((cell) => ({ text: txt(cell), options: { bold: i === 0, color: i === 0 ? T.bg : T.fg, fill: { color: i === 0 ? T.acc : T.bg } } })));
        if (!rows.length) continue; s.addTable(rows, { x: X, y: yy, w: wTxt, fontFace: m.body, fontSize: 12, border: { type: "solid", color: "3A3F4A", pt: 0.75 }, autoPage: false }); yy += Math.min(2.4, 0.38 * rows.length) + 0.2; } }
    if (imgs.length) { const x0 = conTexto ? X + wTxt + 0.3 : X, wI = conTexto ? CW - wTxt - 0.3 : CW;
      const per = conTexto ? alto / imgs.length - 0.15 : alto; const colW = conTexto ? wI : wI / imgs.length - 0.15;
      imgs.forEach((im, i) => { const r = (im.w && im.h) ? im.w / im.h : 4 / 3; let w = colW, h = w / r; if (h > per) { h = per; w = h * r; }
        const ix = conTexto ? x0 + (wI - w) / 2 : x0 + i * (colW + 0.15) + (colW - w) / 2, iy = conTexto ? y + i * (per + 0.15) : y + (alto - h) / 2;
        s.addImage({ data: dataUrl(im), x: ix, y: iy, w, h }); }); }
    pie(s, m, n, total);
  }
  const out = await p.write({ outputType: "uint8array" });
  return out instanceof Uint8Array ? out : new Uint8Array(out as ArrayBuffer);
}
