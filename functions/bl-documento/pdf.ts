// Brandloop · bl-documento · versión PDF con el mismo diseño que el HTML.
// Se dibuja con pdf-lib (corre en el servidor, sin navegador): letras de la marca incrustadas y texto seleccionable.
import { PDFDocument, PDFFont, PDFImage, PDFPage, rgb as prgb, StandardFonts } from "npm:pdf-lib@1.17.1";
import fontkit from "npm:@pdf-lib/fontkit@1.1.1";
import type { Block, Run, Slide } from "./leer.ts";
import { texto } from "./leer.ts";
import { type Marca, rgb, ttf } from "./marca.ts";

const MM = 72 / 25.4;
const C = (h: string) => { const [r, g, b] = rgb(h); return prgb(r, g, b); };
type Fuentes = { reg: PDFFont; bold: PDFFont; disp: PDFFont; extra: PDFFont | null; std: boolean };
type Pieza = { s: string; f: PDFFont; w: number; sp: boolean; nl: boolean; color?: string };

async function fuentes(doc: PDFDocument, m: Marca, avisos: string[]): Promise<Fuentes> {
  doc.registerFontkit(fontkit);
  const [r, b, d] = await Promise.all([ttf(m.body, 400), ttf(m.body, 700), ttf(m.display, 800).then((x) => x || ttf(m.display, 700))]);
  if (r && b) {
    try {
      // sin formas alternativas automáticas (calt, case): el PDF las dibujaba corridas, p. ej. «(4»
      const op = { subset: false, features: { calt: false, case: false } } as any;
      const reg = await doc.embedFont(r, op), bold = await doc.embedFont(b, op);
      const disp = d ? await doc.embedFont(d, op) : bold;
      for (const f of new Set([reg, bold, disp])) rapida(f);
      return { reg, bold, disp, extra: null, std: false };
    } catch { /* sigue con las de respaldo */ }
  }
  avisos.push(`No se pudo cargar la tipografía «${m.body}» para el PDF; se usó una de respaldo. El HTML sí la usa.`);
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  return { reg, bold, disp: bold, extra: null, std: true };
}
// La librería de letras vuelve a armar cada palabra al medirla y al dibujarla; se guarda el resultado por palabra.
function rapida(f: PDFFont) {
  const fk = (f as any).embedder?.font; if (!fk || fk.__rapida) return; const orig = fk.layout.bind(fk); const cache = new Map<string, unknown>();
  fk.layout = (t: string, feat?: unknown) => { let v = cache.get(t); if (v === undefined) { v = orig(t, feat); if (cache.size < 20000) cache.set(t, v); } return v; }; fk.__rapida = true;
}
const anchos = new WeakMap<PDFFont, Map<string, number>>();
const ancho = (f: PDFFont, s: string, size: number) => { let m = anchos.get(f); if (!m) { m = new Map(); anchos.set(f, m); } let w = m.get(s); if (w === undefined) { w = f.widthOfTextAtSize(s, 1000) / 1000; m.set(s, w); } return w * size; };
const tiene = (f: PDFFont, ch: string) => { try { const fk = (f as any).embedder?.font; return fk ? fk.hasGlyphForCodePoint(ch.codePointAt(0)) : true; } catch { return true; } };
const WINANSI = /[^\n\x20-\x7E\xA0-\xFF–—‘’“”•…€]/g;
const WMAP: Record<string, string> = { "→": "->", "←": "<-", "✓": "v", "✔": "v", "≥": ">=", "≤": "<=", " ": " " };

// Partir el texto en palabras y espacios, cada una con su letra; los signos que la letra de la marca no trae
// se dibujan con una letra de respaldo para no perder ningún carácter.
// Se guarda el texto ya partido (a tamaño 1000) para no repetirlo cada vez que se mide una lámina.
const memo = new WeakMap<Run[], Map<string, Pieza[]>>(); const fids = new Map<PDFFont, number>();
const fid = (f: PDFFont) => { let n = fids.get(f); if (n === undefined) { n = fids.size; fids.set(f, n); } return n; };
async function piezas(doc: PDFDocument, F: Fuentes, r: Run[], size: number, f0: (x: Run) => PDFFont, color?: string): Promise<Pieza[]> {
  const key = r.map((x) => fid(f0(x))).join(",") + "|" + (color || "");
  let m = memo.get(r); if (!m) { m = new Map(); memo.set(r, m); }
  let base = m.get(key); if (!base) { base = await piezas0(doc, F, r, 1000, f0, color); m.set(key, base); }
  return base.map((p) => ({ ...p, w: p.w * size / 1000 }));
}
async function piezas0(doc: PDFDocument, F: Fuentes, r: Run[], size: number, f0: (x: Run) => PDFFont, color?: string): Promise<Pieza[]> {
  const out: Pieza[] = [];
  for (const run of r) {
    let s = run.s; const f = f0(run);
    if (F.std) s = s.replace(WINANSI, (c) => WMAP[c] ?? "");
    let inicio = true;
    for (const tok of s.split(/(\n|[  ]+)/)) {
      if (!tok) continue;
      const pegadaAlRun = inicio && out.length > 0 && !out[out.length - 1].sp && !out[out.length - 1].nl; inicio = false;
      if (tok === "\n") { out.push({ s: "", f, w: 0, sp: false, nl: true }); continue; }
      const sp = /^[  ]+$/.test(tok);
      if (sp) { out.push({ s: " ", f, w: ancho(f, " ", size), sp, nl: false }); continue; }
      // trozos por letra disponible
      const ini = out.length; let buf = "", bf = f;
      const flush = () => { if (buf) out.push({ s: buf, f: bf, w: ancho(bf, buf, size), sp: false, nl: false, color }); buf = ""; };
      for (const ch of tok) {
        let use = f;
        if (!F.std && !tiene(f, ch)) { if (!F.extra) { const t = await ttf("Noto Sans Symbols 2", 400) || await ttf("Noto Sans", 400); F.extra = t ? await doc.embedFont(t, { subset: true }).catch(() => null) as any : null; if (!F.extra) F.extra = await doc.embedFont(StandardFonts.Helvetica); }
          use = tiene(F.extra!, ch) ? F.extra! : f; }
        if (use !== bf) { flush(); bf = use; }
        buf += ch;
      }
      flush();
      for (let k = ini + 1; k < out.length; k++) (out[k] as any).pegada = true; // trozos de una misma palabra no se separan
      if (pegadaAlRun && out[ini]) (out[ini] as any).pegada = true; // la palabra sigue del trozo anterior (cambio de negrita o cursiva)
    }
  }
  return out;
}
function lineas(ps: Pieza[], maxW: number, size: number): Pieza[][] {
  const L: Pieza[][] = []; let cur: Pieza[] = [], w = 0;
  const cierra = () => { while (cur.length && cur[cur.length - 1].sp) cur.pop(); L.push(cur); cur = []; w = 0; };
  for (const p of ps) {
    if (p.nl) { cierra(); continue; }
    if (p.sp) { if (cur.length) { cur.push(p); w += p.w; } continue; }
    if (w + p.w > maxW && cur.length && !(p as any).pegada) cierra();
    if (p.w > maxW) { // palabra más larga que la línea: se corta por letras
      let buf = ""; for (const ch of p.s) { const t = buf + ch; if (ancho(p.f, t, size) > maxW - w && buf) { cur.push({ ...p, s: buf, w: ancho(p.f, buf, size) }); cierra(); buf = ch; } else buf = t; }
      if (buf) { const pw = ancho(p.f, buf, size); cur.push({ ...p, s: buf, w: pw }); w += pw; } continue;
    }
    cur.push(p); w += p.w;
  }
  if (cur.length) cierra();
  return L.length ? L : [[]];
}

type Colores = { head: string; tx: string; acc: string; thBg: string; thTx: string; alt: string; line: string; k: string; nota: string; mu: string };
const claro = (m: Marca): Colores => ({ head: m.ink, tx: "#2b2d33", acc: m.accentText, thBg: m.ink, thTx: "#ffffff", alt: "#fafbfc", line: "#e3e5ea", k: m.ink, nota: "#f6f7f9", mu: "#6b6f78" });
const oscuro = (m: Marca): Colores => ({ head: "#ffffff", tx: "#e7e5e0", acc: m.accent, thBg: "", thTx: m.accent, alt: mezcla(m.ink, "#ffffff", 0.03), line: mezcla(m.ink, "#ffffff", 0.14), k: "#ffffff", nota: mezcla(m.ink, "#ffffff", 0.06), mu: mezcla(m.ink, "#ffffff", 0.5) });
const mezcla = (a: string, b: string, t: number) => "#" + rgb(a).map((v, i) => Math.round((v * (1 - t) + rgb(b)[i] * t) * 255).toString(16).padStart(2, "0")).join("");
type Ctx = {
  doc: PDFDocument; F: Fuentes; m: Marca; page: PDFPage | null; x: number; w: number; y: number; topY: number; bottom: number;
  dry: boolean; esc: number; romper?: () => void; col: Colores; overflow: boolean; numerar: boolean; sec: number; deck: boolean; imgs: Map<Uint8Array, PDFImage>;
};
const bajar = (c: Ctx, h: number) => { if (c.y - h < c.bottom) { if (c.romper) { c.romper(); return true; } c.overflow = true; } return false; };
function dibujaLinea(c: Ctx, L: Pieza[], x: number, top: number, size: number, color: string) {
  if (c.dry || !c.page) return; let xx = x; const base = top - size * 1.02;
  for (const p of L) { if (!p.sp) c.page.drawText(p.s, { x: xx, y: base, size, font: p.f, color: C(p.color || color) }); xx += p.w; }
}
async function parrafo(c: Ctx, r: Run[], o: { size: number; x?: number; w?: number; color: string; f: (x: Run) => PDFFont; lh?: number; before?: number; after?: number; keep?: number; on?: (top: number) => void }) {
  const size = o.size, lh = size * (o.lh || 1.42); const x = o.x ?? c.x, w = o.w ?? c.w;
  const L = lineas(await piezas(c.doc, c.F, r, size, o.f), w, size);
  if (o.before && c.y < c.topY - 1) c.y -= o.before;
  if (o.keep) bajar(c, Math.min(L.length, 2) * lh + o.keep);
  // sin líneas sueltas: un párrafo partido deja al menos 2 líneas en cada página
  let corte = -1;
  if (c.romper && L.length > 1 && L.length * lh > c.y - c.bottom) {
    const caben = Math.floor((c.y - c.bottom) / lh);
    if (caben < 2 || L.length < 4) bajar(c, L.length * lh); else if (L.length - caben < 2) corte = caben - 1;
  }
  let first = true, k = 0;
  for (const l of L) { if (k === corte) bajar(c, c.y - c.bottom + 1); else if (!first || !o.keep) bajar(c, lh); if (first && o.on) o.on(c.y); dibujaLinea(c, l, x, c.y, size, o.color); c.y -= lh; first = false; k++; }
  c.y -= o.after || 0; return L.length * lh;
}

async function imagenDe(c: Ctx, b: Extract<Block, { t: "img" }>) {
  if (c.imgs.has(b.data)) return c.imgs.get(b.data)!;
  const im = b.mime === "image/png" ? await c.doc.embedPng(b.data) : await c.doc.embedJpg(b.data); c.imgs.set(b.data, im); return im;
}

async function bloques(c: Ctx, bs: Block[], restoAlto?: number) {
  const E = c.esc, base = (c.deck ? 20.6 : 10.2) * E;
  const ink = c.col.head, tx = c.col.tx;
  const fr = (x: Run) => (x.b ? c.F.bold : c.F.reg);
  for (let i = 0; i < bs.length; i++) {
    const b = bs[i];
    if (b.t === "h1") {
      c.sec++; const size = (c.deck ? 1.4 : 1.86) * base; const pad = 5 * MM * (c.deck ? 0.8 : 1);
      const num = c.numerar ? [{ s: String(c.sec).padStart(2, "0") + "   ", b: true }] : [];
      const runs = [...num, ...b.r.map((x) => ({ s: x.s }))];
      const ps0 = await piezas(c.doc, c.F, runs, size, () => c.F.disp);
      if (num.length) ps0[0].color = c.col.acc;
      const L = lineas(ps0, c.w - pad, size), lh = size * 1.18;
      if (c.y < c.topY - 1) c.y -= 9 * MM * (c.deck ? 0.5 : 1);
      bajar(c, L.length * lh + 40 * E);
      if (!c.dry && c.page) c.page.drawRectangle({ x: c.x, y: c.y - L.length * lh + size * 0.12, width: 2 * MM * (c.deck ? 0.8 : 1), height: L.length * lh - size * 0.1, color: C(c.m.accent) });
      for (const l of L) { dibujaLinea(c, l, c.x + pad, c.y, size, ink); c.y -= lh; }
      c.y -= 4 * MM * E; continue;
    }
    if (b.t === "h2") { await parrafo(c, b.r, { size: 1.23 * base, color: ink, f: () => c.F.disp, lh: 1.25, before: 6 * MM * E, after: 2.5 * MM * E, keep: 30 * E }); continue; }
    if (b.t === "h3") { await parrafo(c, b.r, { size: 1.04 * base, color: c.col.acc, f: () => c.F.disp, lh: 1.3, before: 4 * MM * E, after: 1.5 * MM * E, keep: 24 * E }); continue; }
    if (b.t === "p") { if (i && bs[i - 1].t === "li") c.y -= base * 0.4; await parrafo(c, b.r, { size: base, color: tx, f: fr, after: (c.deck ? 0.6 * base : 3 * MM * E) }); continue; }
    if (b.t === "li") {
      const ind = base * 1.4 * (b.lv + 1); const x = c.x + ind;
      await parrafo(c, b.r, { size: base, x, w: c.w - ind, color: tx, f: fr, after: base * 0.35, on: (top) => {
        if (c.dry || !c.page) return;
        if (b.o > 0) { const s = b.o + "."; c.page.drawText(s, { x: x - base * 1.4, y: top - base * 1.02, size: base, font: c.F.disp, color: C(c.col.acc) }); }
        else if (b.lv === 0) c.page.drawCircle({ x: x - base * 1.4 + base * 0.41, y: top - base * 1.02 + base * 0.3, size: base * 0.21, color: C(c.m.accent) });
        else c.page.drawCircle({ x: x - base * 1.4 + base * 0.41, y: top - base * 1.02 + base * 0.3, size: base * 0.19, borderColor: C(c.m.accent), borderWidth: 0.9 });
      } });
      continue;
    }
    if (b.t === "table") { await tabla(c, b.rows, base); continue; }
    if (b.t === "src") { await parrafo(c, b.r, { size: base * 0.78, color: c.col.mu, f: () => c.F.reg, after: base * 0.6 }); continue; }
    if (b.t === "q") { // recuadro con línea de color a la izquierda; las negritas van en el color de la marca
      const pad = base * 0.7, size = base * (c.deck ? 0.92 : 0.95), lh = size * 1.42, w = c.w - pad * 2 - 4;
      const ps = await piezas(c.doc, c.F, b.r, size, fr); ps.forEach((p) => { if (p.f === c.F.bold) p.color = c.col.acc; });
      const L = lineas(ps, w, size); const h = L.length * lh + pad * 1.6;
      if (c.y < c.topY - 1) c.y -= base * 0.4; bajar(c, h);
      if (!c.dry && c.page) { c.page.drawRectangle({ x: c.x, y: c.y - h, width: c.w, height: h, color: C(c.col.nota) }); c.page.drawRectangle({ x: c.x, y: c.y - h, width: 3.5, height: h, color: C(c.m.accent) }); }
      let top = c.y - pad * 0.8; for (const l of L) { dibujaLinea(c, l, c.x + pad + 4, top, size, c.col.tx); top -= lh; }
      c.y -= h + base * 0.7; continue;
    }
    if (b.t === "img") {
      const im = await imagenDe(c, b); const maxH = c.deck ? Math.max(80, (restoAlto ?? c.y - c.bottom)) : 120 * MM;
      let w = Math.min(c.w, b.w), h = w * b.h / b.w; if (h > maxH) { h = maxH; w = h * b.w / b.h; }
      if (c.y < c.topY - 1) c.y -= 3 * MM * E; bajar(c, h);
      if (!c.dry && c.page) c.page.drawImage(im, { x: c.x + (c.w - w) / 2, y: c.y - h, width: w, height: h });
      c.y -= h + 3 * MM * E; continue;
    }
  }
}

async function tabla(c: Ctx, rows0: Run[][][], base: number) {
  const ncol = Math.max(...rows0.map((r) => r.length)); const rows = rows0.map((r) => [...r, ...Array(ncol - r.length).fill([])]);
  const head = rows.length > 1 ? rows[0] : null, body = head ? rows.slice(1) : rows;
  const size = base * 0.9, hs = base * 0.8, pad = 3 * MM * (c.deck ? 0.8 : 1), lh = size * 1.4;
  const fr = (x: Run) => (x.b ? c.F.bold : c.F.reg);
  // anchos: lo natural de cada columna, sin bajar de su palabra más larga
  const nat = Array(ncol).fill(0), min = Array(ncol).fill(20);
  for (const r of rows) for (let k = 0; k < ncol; k++) { const ps = await piezas(c.doc, c.F, r[k], size, k === 0 ? () => c.F.bold : fr);
    let line = 0; for (const p of ps) { if (p.nl) { nat[k] = Math.max(nat[k], line); line = 0; continue; } line += p.w; if (!p.sp) min[k] = Math.max(min[k], Math.min(p.w, c.w / ncol)); } nat[k] = Math.max(nat[k], line); }
  const avail = c.w - ncol * pad * 2; let W: number[];
  const sumN = nat.reduce((a, b) => a + b, 0), sumM = min.reduce((a, b) => a + b, 0);
  if (sumN <= avail) W = nat.map((n) => n + (avail - sumN) * (n / (sumN || 1)));
  else if (sumM >= avail) W = min.map((n) => n * avail / sumM);
  else { const extra = avail - sumM, d = nat.map((n, k) => n - min[k]), sd = d.reduce((a, b) => a + b, 0) || 1; W = min.map((n, k) => n + extra * d[k] / sd); }
  const fila = async (r: Run[][], isHead: boolean, even: boolean) => {
    const cells = await Promise.all(r.map(async (cell, k) => { const runs = isHead ? cell.map((x) => ({ s: x.s.toUpperCase(), b: true })) : cell;
      const ps = await piezas(c.doc, c.F, runs, isHead ? hs : size, isHead ? () => c.F.bold : k === 0 ? () => c.F.bold : fr); return lineas(ps, W[k], isHead ? hs : size); }));
    const h = Math.max(...cells.map((L) => L.length)) * (isHead ? hs * 1.4 : lh) + pad * 1.6;
    return { cells, h, isHead, even };
  };
  const H = head ? await fila(head, true, false) : null;
  const pinta = (f: { cells: Pieza[][][]; h: number; isHead: boolean; even: boolean }) => {
    if (!c.dry && c.page) {
      if (f.isHead) { if (c.col.thBg) c.page.drawRectangle({ x: c.x, y: c.y - f.h, width: c.w, height: f.h, color: C(c.col.thBg) });
        else c.page.drawLine({ start: { x: c.x, y: c.y - f.h }, end: { x: c.x + c.w, y: c.y - f.h }, thickness: 1.6, color: C(c.m.accent) }); }
      else { if (f.even) c.page.drawRectangle({ x: c.x, y: c.y - f.h, width: c.w, height: f.h, color: C(c.col.alt) });
        c.page.drawLine({ start: { x: c.x, y: c.y - f.h }, end: { x: c.x + c.w, y: c.y - f.h }, thickness: 0.6, color: C(c.col.line) }); }
      let x = c.x;
      f.cells.forEach((L, k) => { let top = c.y - pad * 0.8; const s = f.isHead ? hs : size;
        for (const l of L) { dibujaLinea(c, l, x + pad, top, s, f.isHead ? c.col.thTx : k === 0 ? c.col.k : c.col.tx); top -= f.isHead ? hs * 1.4 : lh; }
        x += W[k] + pad * 2; });
    }
    c.y -= f.h;
  };
  if (c.y < c.topY - 1) c.y -= 2 * MM;
  const F0 = body.length ? await fila(body[0], false, false) : null;
  bajar(c, (H?.h || 0) + (F0?.h || 0)); if (H) pinta(H);
  for (let i = 0; i < body.length; i++) {
    const f = i === 0 ? F0! : await fila(body[i], false, i % 2 === 1);
    if (c.y - f.h < c.bottom && c.romper) { c.romper(); if (H) pinta(H); } else if (c.y - f.h < c.bottom) c.overflow = true;
    pinta(f);
  }
  c.y -= 4 * MM;
}

async function logoImg(doc: PDFDocument, l: { data: Uint8Array; mime: string } | null) {
  if (!l) return null; try { return l.mime === "image/png" ? await doc.embedPng(l.data) : l.mime === "image/jpeg" ? await doc.embedJpg(l.data) : null; } catch { return null; }
}
const wrapSimple = async (c: Ctx, s: string, size: number, f: PDFFont, w: number) => lineas(await piezas(c.doc, c.F, [{ s }], size, () => f), w, size);

// ---------------- Documento A4 ----------------
export async function pdfDocumento(m: Marca, title: string, subtitle: string, bs: Block[], logoDark: { data: Uint8Array; mime: string } | null, avisos: string[], tam: "a4" | "carta" = "a4") {
  const doc = await PDFDocument.create(); doc.setTitle(title || m.name); doc.setAuthor(m.name); doc.setCreator("Brandloop"); doc.setProducer("Brandloop");
  const F = await fuentes(doc, m, avisos); const [W, H] = tam === "carta" ? [612, 792] : [595.28, 841.89];
  const c: Ctx = { doc, F, m, page: null, x: 18 * MM, w: W - 36 * MM, y: 0, topY: H - 22 * MM, bottom: 20 * MM, dry: false, esc: 1, overflow: false, numerar: bs.filter((b) => b.t === "h1").length >= 2, sec: 0, deck: false, imgs: new Map(), col: claro(m) };
  // portada
  const pg = doc.addPage([W, H]); c.page = pg;
  pg.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C(m.ink) });
  pg.drawCircle({ x: -40 * MM + 60 * MM, y: 0, size: 60 * MM, color: C(m.second), opacity: 0.1 });
  pg.drawCircle({ x: W - 20 * MM, y: H - 45 * MM, size: 102 * MM, borderColor: C(m.accent), borderWidth: 26 * MM, borderOpacity: 0.16 });
  const lg = await logoImg(doc, logoDark);
  if (lg) { let h = 16 * MM, w = h * lg.width / lg.height; if (w > 70 * MM) { w = 70 * MM; h = w * lg.height / lg.width; } pg.drawImage(lg, { x: 20 * MM, y: H - 22 * MM - h, width: w, height: h }); }
  else for (const l of await wrapSimple(c, m.name, 13, F.disp, 120 * MM)) { dibujaLinea(c, l, 20 * MM, H - 22 * MM, 13, "#ffffff"); break; }
  const tSize = 34, tL = await wrapSimple(c, title || m.name, tSize, F.disp, 150 * MM), tlh = tSize * 1.06;
  const sSize = 13, sL = subtitle ? await wrapSimple(c, subtitle, sSize, F.reg, 140 * MM) : [], slh = sSize * 1.45;
  const pieY = 18 * MM + 9.5;
  pg.drawLine({ start: { x: 20 * MM, y: pieY + 6 * MM + 4 }, end: { x: W - 20 * MM, y: pieY + 6 * MM + 4 }, thickness: 0.6, color: prgb(1, 1, 1), opacity: 0.18 });
  for (const l of await wrapSimple(c, m.name, 9.5, F.reg, 120 * MM)) { dibujaLinea(c, l, 20 * MM, pieY + 9.5, 9.5, "#c3c6cd"); break; }
  let y = pieY + 6 * MM + 22 * MM + sL.length * slh + (sL.length ? 7 * MM : 0) + tL.length * tlh;
  pg.drawRectangle({ x: 20 * MM, y: y - tL.length * tlh + 4, width: 3 * MM, height: tL.length * tlh - 4, color: C(m.accent) });
  for (const l of tL) { dibujaLinea(c, l, 30 * MM, y, tSize, "#ffffff"); y -= tlh; }
  y -= 7 * MM; for (const l of sL) { dibujaLinea(c, l, 30 * MM, y, sSize, "#d9dbe0"); y -= slh; }
  // cuerpo
  const nueva = () => { c.page = doc.addPage([W, H]); c.y = c.topY; };
  c.romper = nueva; if (bs.length) { nueva(); await bloques(c, bs); }
  // pie de página
  const pages = doc.getPages();
  for (let i = 1; i < pages.length; i++) {
    const p = pages[i]; c.page = p; c.dry = false;
    const nm = (await wrapSimple(c, m.name.toUpperCase(), 7.5, F.disp, 100 * MM))[0]; dibujaLinea(c, nm, 18 * MM, 13 * MM, 7.5, m.ink);
    const n = String(i + 1), nw = F.disp.widthOfTextAtSize(n, 8.5); p.drawText(n, { x: W - 18 * MM - nw, y: 13 * MM - 8.5, size: 8.5, font: F.disp, color: C(m.accentText) });
  }
  return { bytes: await doc.save(), paginas: pages.length };
}

// ---------------- Presentación 16:9 ----------------
// Cada lámina se ajusta: primero se baja la letra (hasta 70 %); si aun así no cabe, el contenido sigue
// en otra lámina con el mismo título. Nunca se corta texto.
export async function pdfPresentacion(m: Marca, title: string, subtitle: string, slides0: Slide[], logoDark: { data: Uint8Array; mime: string } | null, avisos: string[]) {
  const doc = await PDFDocument.create(); doc.setTitle(title || m.name); doc.setAuthor(m.name); doc.setCreator("Brandloop"); doc.setProducer("Brandloop");
  const F = await fuentes(doc, m, avisos); const W = 960, H = 540;
  const box = { x: 0.07 * W, top: H - 0.1 * H, bottom: 0.12 * H };
  const c: Ctx = { doc, F, m, page: null, x: box.x, w: W - 2 * box.x, y: 0, topY: box.top, bottom: box.bottom, dry: true, esc: 1, overflow: false, numerar: false, sec: 0, deck: true, imgs: new Map(), col: oscuro(m) };
  const mide = async (s: Slide, e: number) => { c.dry = true; c.esc = e; c.overflow = false; c.y = c.topY; c.romper = undefined;
    if (s.title) await bloques(c, [{ t: "h1", r: [{ s: s.title }] }]); await bloques(c, s.blocks, 80); return !c.overflow; };
  // repartir
  const finales: (Slide & { e: number })[] = []; let partidas = 0;
  for (const s of slides0) {
    if (!s.blocks.length) { finales.push({ ...s, e: 1 }); continue; }
    let e = 1;
    if (!(await mide(s, 1))) { if (!(await mide(s, 0.7))) e = 0; else { let lo = 0.7, hi = 1; for (let k = 0; k < 4; k++) { const mid = (lo + hi) / 2; if (await mide(s, mid)) lo = mid; else hi = mid; } e = lo; } }
    if (e) { finales.push({ ...s, e }); continue; }
    partidas++; const eT = 0.8; let cur: Block[] = [];
    // un título o una frase que presenta lo que sigue («…:») no se queda al final de la lámina
    const cola = (x: Block) => x.t === "h2" || x.t === "h3" || (x.t === "p" && /:\s*$/.test(texto(x.r)));
    for (const b of s.blocks) { if (cur.length && !(await mide({ title: s.title, blocks: [...cur, b] }, eT))) {
        const pasa: Block[] = []; while (cur.length > 1 && cola(cur[cur.length - 1])) pasa.unshift(cur.pop()!);
        finales.push({ title: s.title, blocks: cur, e: eT }); cur = pasa; } cur.push(b); }
    if (cur.length) finales.push({ title: s.title, blocks: cur, e: (await mide({ title: s.title, blocks: cur }, 1)) ? 1 : eT });
  }
  if (partidas) avisos.push(`${partidas} diapositiva(s) tenían más texto del que cabe y siguen en una lámina más, con el mismo título.`);
  c.dry = false;
  const fondo = (p: PDFPage, oscuro: boolean) => { if (!oscuro) return; p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C(m.ink) });
    p.drawCircle({ x: W + 0.18 * W - 0.29 * W, y: H + 0.30 * H - 0.29 * W, size: 0.29 * W - 0.03 * W, borderColor: C(m.accent), borderWidth: 0.06 * W, borderOpacity: 0.16 }); };
  const pie = (p: PDFPage, n: number, oscuro: boolean) => { const s = 10; const nm = m.name.toUpperCase();
    c.page = p; lineas([{ s: nm, f: F.disp, w: F.disp.widthOfTextAtSize(nm, s), sp: false, nl: false }], 9999, s).forEach((l) => dibujaLinea(c, l, box.x, 0.045 * H + s, s, oscuro ? "#ffffff" : m.ink));
    const t = n + " / " + (finales.length + 1), tw = F.disp.widthOfTextAtSize(t, s); p.drawText(t, { x: W - box.x - tw, y: 0.045 * H, size: s, font: F.disp, color: C(oscuro ? m.accent : m.accentText) }); };
  // portada
  { const p = doc.addPage([W, H]); c.page = p; fondo(p, true);
    const lg = await logoImg(doc, logoDark);
    if (lg) { let h = 0.09 * H, w = h * lg.width / lg.height; if (w > 0.28 * W) { w = 0.28 * W; h = w * lg.height / lg.width; } p.drawImage(lg, { x: 0.07 * W, y: H - 0.08 * H - h, width: w, height: h }); }
    else for (const l of await wrapSimple(c, m.name, 19, F.disp, 400)) { dibujaLinea(c, l, 0.07 * W, H - 0.08 * H, 19, "#ffffff"); break; }
    const ts = 0.046 * W, tL = await wrapSimple(c, title || m.name, ts, F.disp, 0.8 * (W - 0.14 * W) - 0.02 * W), tlh = ts * 1.05;
    const ss = 0.017 * W, sL = subtitle ? await wrapSimple(c, subtitle, ss, F.reg, 0.7 * (W - 0.14 * W)) : [], slh = ss * 1.45;
    let y = 0.10 * H + sL.length * slh + (sL.length ? 0.03 * H : 0) + tL.length * tlh;
    p.drawRectangle({ x: 0.07 * W, y: y - tL.length * tlh + 3, width: 0.008 * W, height: tL.length * tlh - 3, color: C(m.accent) });
    for (const l of tL) { dibujaLinea(c, l, 0.07 * W + 0.028 * W, y, ts, "#ffffff"); y -= tlh; }
    y -= 0.03 * H; for (const l of sL) { dibujaLinea(c, l, 0.07 * W + 0.028 * W, y, ss, "#d9dbe0"); y -= slh; } }
  let n = 1, nParte = 0, parte = "";
  for (const s of finales) {
    n++; const p = doc.addPage([W, H]); c.page = p;
    if (s.parte || !s.blocks.length) { fondo(p, true); nParte++; parte = s.title;
      const ts = 0.04 * W, L = await wrapSimple(c, s.title, ts, F.disp, W - 2 * box.x), lh = ts * 1.1;
      const ss = 0.0175 * W, SL = s.sub ? await wrapSimple(c, s.sub, ss, F.reg, W * 0.7) : [], slh = ss * 1.45;
      let y = H / 2 + (L.length * lh + SL.length * slh) / 2;
      const k = String(nParte).padStart(2, "0"); p.drawText(k, { x: box.x, y: y + 0.02 * H, size: 0.022 * W, font: F.disp, color: C(m.accent) });
      for (const l of L) { dibujaLinea(c, l, box.x, y, ts, "#ffffff"); y -= lh; }
      y -= 0.02 * H; for (const l of SL) { dibujaLinea(c, l, box.x, y, ss, c.col.mu); y -= slh; }
      pie(p, n, true); continue; }
    p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C(m.ink) });
    if (parte) { const ps = await wrapSimple(c, parte, 9.5, F.reg, W * 0.5); const l = ps[0]; const lw = l.reduce((a, x) => a + x.w, 0); dibujaLinea(c, l, W - box.x - lw, H - 0.045 * H + 2, 9.5, c.col.mu); }
    c.esc = s.e; c.y = c.topY; c.overflow = false; c.romper = undefined; c.page = p;
    if (s.title) await bloques(c, [{ t: "h1", r: [{ s: s.title }] }]);
    const soloImg = s.blocks.every((b) => b.t === "img");
    if (soloImg) { const resto = c.y - c.bottom; const each = resto / s.blocks.length - 6; await bloques(c, s.blocks, each); }
    else { // las imágenes usan el espacio que dejan los textos
      const sinImg = s.blocks.filter((b) => b.t !== "img"); const y0 = c.y; c.dry = true; await bloques(c, sinImg); const usado = y0 - c.y; c.y = y0; c.dry = false;
      const nImg = s.blocks.length - sinImg.length; const libre = (c.y - c.bottom - usado) / Math.max(1, nImg) - 12;
      await bloques(c, s.blocks, Math.max(80, libre)); }
    pie(p, n, true);
  }
  return { bytes: await doc.save(), paginas: doc.getPageCount(), slides: finales };
}
export { texto };
