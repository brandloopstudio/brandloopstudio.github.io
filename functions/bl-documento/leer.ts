// Brandloop · bl-documento · leer el archivo «en sucio» y sacar su estructura.
// Regla: el texto no se toca. Solo se reconoce qué es título, párrafo, lista, tabla o imagen.
// Formatos: Word (.docx), PowerPoint (.pptx), PDF, texto o Markdown (.txt/.md) y texto pegado.
import JSZip from "npm:jszip@3.10.1";
import { DOMParser } from "npm:@xmldom/xmldom@0.8.10";

export type Run = { s: string; b?: boolean; i?: boolean };
export type Block =
  | { t: "h1" | "h2" | "h3" | "p"; r: Run[] }
  | { t: "q" | "src"; r: Run[] } // q: recuadro de nota («> …» en Markdown); src: fuente o aclaración en cursiva
  | { t: "li"; r: Run[]; lv: number; o: number } // o: número en listas numeradas, 0 si es viñeta
  | { t: "table"; rows: Run[][][] }
  | { t: "img"; data: Uint8Array; mime: string; w: number; h: number };
export type Slide = { title: string; blocks: Block[]; sub?: string; parte?: boolean };
export type Leido = { title: string; subtitle: string; blocks: Block[]; slides?: Slide[]; avisos: string[] };

const NS_W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

const limpia = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "").replace(/\t/g, " ");
export const texto = (r: Run[]) => r.map((x) => x.s).join("");
const vacio = (r: Run[]) => !texto(r).trim();
// junta trozos vecinos con el mismo estilo y recorta espacios de los extremos
function compacta(r: Run[]): Run[] {
  const out: Run[] = [];
  for (const x of r) {
    if (!x.s) continue;
    const l = out[out.length - 1];
    if (l && !!l.b === !!x.b && !!l.i === !!x.i) l.s += x.s; else out.push({ ...x });
  }
  if (out.length) { out[0].s = out[0].s.replace(/^\s+/, ""); const l = out[out.length - 1]; l.s = l.s.replace(/\s+$/, ""); }
  return out.filter((x) => x.s);
}
const kids = (n: any): any[] => { const a: any[] = []; for (let c = n?.firstChild; c; c = c.nextSibling) if (c.nodeType === 1) a.push(c); return a; };
const ln = (n: any) => n.localName || String(n.nodeName).split(":").pop();
const kid = (n: any, name: string) => kids(n).find((c) => ln(c) === name);
const wv = (n: any) => n ? (n.getAttributeNS(NS_W, "val") || n.getAttribute("w:val") || "") : "";
const desc = (n: any, name: string): any[] => { const out: any[] = []; const walk = (x: any) => { for (const c of kids(x)) { if (ln(c) === name) out.push(c); walk(c); } }; walk(n); return out; };
const xml = (s: string) => new DOMParser({ errorHandler: { warning() {}, error() {}, fatalError() {} } }).parseFromString(s, "text/xml");
const mimeDe = (path: string) => /\.png$/i.test(path) ? "image/png" : /\.jpe?g$/i.test(path) ? "image/jpeg" : "";
async function rels(zip: any, path: string): Promise<Record<string, string>> {
  const dir = path.slice(0, path.lastIndexOf("/") + 1), file = path.slice(path.lastIndexOf("/") + 1);
  const f = zip.file(`${dir}_rels/${file}.rels`); if (!f) return {};
  const d = xml(await f.async("string")); const out: Record<string, string> = {};
  for (const r of desc(d.documentElement, "Relationship")) {
    const t = r.getAttribute("Target") || ""; if (r.getAttribute("TargetMode") === "External") continue;
    out[r.getAttribute("Id")] = t.startsWith("/") ? t.slice(1) : normal(dir + t);
  }
  return out;
}
function normal(p: string) { const a: string[] = []; for (const s of p.split("/")) { if (s === "..") a.pop(); else if (s && s !== ".") a.push(s); } return a.join("/"); }
function tamPng(b: Uint8Array) { return b[0] === 0x89 && b.length > 24 ? { w: (b[16] << 24 | b[17] << 16 | b[18] << 8 | b[19]) >>> 0, h: (b[20] << 24 | b[21] << 16 | b[22] << 8 | b[23]) >>> 0 } : null; }
function tamJpg(b: Uint8Array) {
  let i = 2; while (i < b.length - 9) { if (b[i] !== 0xFF) { i++; continue; } const m = b[i + 1]; const L = b[i + 2] << 8 | b[i + 3];
    if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { h: b[i + 5] << 8 | b[i + 6], w: b[i + 7] << 8 | b[i + 8] }; i += 2 + L; }
  return null;
}
async function imagen(zip: any, path: string, w = 0, h = 0): Promise<Block | null> {
  const mime = mimeDe(path), f = zip.file(path); if (!mime || !f) return null;
  const data: Uint8Array = await f.async("uint8array"); const t = mime === "image/png" ? tamPng(data) : tamJpg(data);
  if (!t || t.w < 40 || t.h < 40) return null;
  return { t: "img", data, mime, w: w || t.w, h: h || t.h };
}

// ---------------- Word ----------------
export async function leerDocx(bytes: Uint8Array): Promise<Leido> {
  const zip = await JSZip.loadAsync(bytes); const avisos: string[] = [];
  const docF = zip.file("word/document.xml"); if (!docF) throw new Error("no_docx");
  const R = await rels(zip, "word/document.xml");
  const estilos: Record<string, { name: string; lvl: number; num?: [string, number] }> = {};
  const sf = zip.file("word/styles.xml");
  if (sf) for (const s of desc(xml(await sf.async("string")).documentElement, "style")) {
    const id = s.getAttributeNS(NS_W, "styleId") || s.getAttribute("w:styleId"); const name = wv(kid(s, "name")).toLowerCase();
    const ppr = kid(s, "pPr"); const ol = ppr && kid(ppr, "outlineLvl"); const np = ppr && kid(ppr, "numPr");
    estilos[id] = { name, lvl: ol ? Number(wv(ol)) + 1 : 0, num: np && kid(np, "numId") ? [wv(kid(np, "numId")), Number(wv(kid(np, "ilvl")) || 0)] : undefined };
  }
  const formatos: Record<string, Record<number, string>> = {};
  const nf = zip.file("word/numbering.xml");
  if (nf) { const d = xml(await nf.async("string")).documentElement; const abs: Record<string, Record<number, string>> = {};
    for (const a of kids(d).filter((x) => ln(x) === "abstractNum")) { const m: Record<number, string> = {}; for (const l of kids(a).filter((x) => ln(x) === "lvl")) m[Number(l.getAttributeNS(NS_W, "ilvl") || l.getAttribute("w:ilvl"))] = wv(kid(l, "numFmt")); abs[a.getAttributeNS(NS_W, "abstractNumId") || a.getAttribute("w:abstractNumId")] = m; }
    for (const n of kids(d).filter((x) => ln(x) === "num")) formatos[n.getAttributeNS(NS_W, "numId") || n.getAttribute("w:numId")] = abs[wv(kid(n, "abstractNumId"))] || {};
  }
  const nivelDe = (id: string) => { const e = estilos[id]; const name = (e?.name || id || "").toLowerCase();
    if (/^(title|t[íi]tulo)$/.test(name)) return -1; if (/^(subtitle|subt[íi]tulo)$/.test(name)) return -2;
    const m = name.match(/(?:heading|t[íi]tulo|encabezado)\s*(\d)/); if (m) return Number(m[1]); return e?.lvl || 0; };
  const runsDe = (p: any): { r: Run[]; imgs: { id: string; cx: number; cy: number }[] } => {
    const r: Run[] = [], imgs: { id: string; cx: number; cy: number }[] = [];
    const walk = (n: any) => { for (const c of kids(n)) { const k = ln(c);
      if (k === "del" || k === "pPr" || k === "instrText" || k === "moveFrom") continue;
      if (k === "r") { const rp = kid(c, "rPr"); const on = (x: any) => x && !/^(0|false|none)$/.test(wv(x));
        const b = on(rp && kid(rp, "b")), i = on(rp && kid(rp, "i"));
        for (const t of kids(c)) { const tk = ln(t);
          if (tk === "t") r.push({ s: limpia(t.textContent || ""), b, i }); else if (tk === "tab") r.push({ s: " " }); else if (tk === "br" || tk === "cr") r.push({ s: "\n" });
          else if (tk === "drawing" || tk === "pict") { for (const bl of [...desc(t, "blip"), ...desc(t, "imagedata")]) { const id = bl.getAttributeNS(NS_R, "embed") || bl.getAttributeNS(NS_R, "id") || bl.getAttribute("r:embed") || bl.getAttribute("r:id"); const ext = desc(t, "extent")[0]; if (id) imgs.push({ id, cx: Number(ext?.getAttribute("cx") || 0), cy: Number(ext?.getAttribute("cy") || 0) }); } } }
      } else walk(c); } };
    walk(p); return { r, imgs };
  };
  type Crudo = { kind: "p"; lvl: number; r: Run[]; num?: [string, number]; allBold: boolean } | { kind: "tbl"; rows: Run[][][] } | { kind: "img"; b: Block };
  const crudos: Crudo[] = [];
  const parrafo = async (p: any) => {
    const ppr = kid(p, "pPr"); const sid = wv(ppr && kid(ppr, "pStyle"));
    let lvl = nivelDe(sid); const ol = ppr && kid(ppr, "outlineLvl"); if (!lvl && ol) lvl = Number(wv(ol)) + 1;
    const np = ppr && kid(ppr, "numPr"); let num: [string, number] | undefined = np && kid(np, "numId") ? [wv(kid(np, "numId")), Number(wv(kid(np, "ilvl")) || 0)] : estilos[sid]?.num;
    if (num && num[0] === "0") num = undefined;
    const { r, imgs } = runsDe(p); const rr = compacta(r);
    if (!vacio(rr)) crudos.push({ kind: "p", lvl, r: rr, num, allBold: rr.filter((x) => x.s.trim()).every((x) => x.b) });
    for (const im of imgs) { const b = await imagen(zip, R[im.id] || "", im.cx, im.cy); if (b) crudos.push({ kind: "img", b }); }
  };
  const tabla = async (t: any) => {
    const rows: Run[][][] = [];
    for (const tr of kids(t).filter((x) => ln(x) === "tr")) {
      const row: Run[][] = [];
      for (const tc of kids(tr).filter((x) => ln(x) === "tc")) {
        const cell: Run[] = [];
        for (const p of desc(tc, "p")) { const rr = compacta(runsDe(p).r); if (!vacio(rr)) { if (cell.length) cell.push({ s: "\n" }); cell.push(...rr); } }
        const span = Number(wv(kid(kid(tc, "tcPr") || tc, "gridSpan")) || 1);
        row.push(cell); for (let k = 1; k < span; k++) row.push([]);
      }
      if (row.some((c) => !vacio(c))) rows.push(row);
    }
    if (rows.length) crudos.push({ kind: "tbl", rows });
  };
  const cuerpo = async (n: any) => { for (const c of kids(n)) { const k = ln(c);
    if (k === "p") await parrafo(c); else if (k === "tbl") await tabla(c); else if (k === "sdt") await cuerpo(kid(c, "sdtContent") || c); else if (k === "customXml" || k === "ins") await cuerpo(c); } };
  await cuerpo(kid(xml(await docF.async("string")).documentElement, "body"));

  // títulos: estilos de Word; si el documento no los usa, las líneas cortas todas en negrita
  const hayEstilos = crudos.some((c) => c.kind === "p" && c.lvl > 0);
  const esTituloNegrita = (c: any) => c.allBold && !c.num && texto(c.r).length <= 110 && !/[.;,]$/.test(texto(c.r).trim());
  let title = "", subtitle = "";
  const blocks: Block[] = []; const cont: Record<string, number> = {};
  for (const c of crudos) {
    if (c.kind === "tbl") { blocks.push({ t: "table", rows: c.rows }); continue; }
    if (c.kind === "img") { blocks.push(c.b); continue; }
    if (c.lvl === -1 && !title) { title = texto(c.r); continue; }
    if (c.lvl === -2 && !subtitle) { subtitle = texto(c.r); continue; }
    if (c.lvl > 0) { blocks.push({ t: c.lvl <= 1 ? "h1" : c.lvl === 2 ? "h2" : "h3", r: c.r.map((x) => ({ s: x.s })) }); continue; }
    if (c.num) { const f = formatos[c.num[0]]?.[c.num[1]] || "bullet"; const ord = !/^(bullet|none)$/.test(f);
      const key = c.num[0] + ":" + c.num[1]; for (const k of Object.keys(cont)) if (k.startsWith(c.num[0] + ":") && Number(k.split(":")[1]) > c.num[1]) delete cont[k];
      cont[key] = (cont[key] || 0) + 1; blocks.push({ t: "li", r: c.r, lv: Math.min(c.num[1], 3), o: ord ? cont[key] : 0 }); continue; }
    if (!hayEstilos && esTituloNegrita(c)) { blocks.push({ t: "h2", r: c.r.map((x) => ({ s: x.s })) }); continue; }
    blocks.push({ t: "p", r: c.r });
  }
  if (!hayEstilos && blocks.some((b) => b.t === "h2")) avisos.push("El original no marca títulos con los estilos de Word: se tomaron como títulos las líneas cortas en negrita.");
  return { ...portada(blocks, title, subtitle), avisos };
}

// Saca el título (y una línea de subtítulo) del inicio del documento y deja los niveles parejos:
// el nivel de título más alto del cuerpo pasa a ser «h1» (sección) y los demás bajan en orden.
function portada(blocks: Block[], title: string, subtitle: string) {
  if (!title) { const i = blocks.findIndex((b) => b.t !== "img"); const b = blocks[i] as any;
    if (b && /^h[123]$/.test(b.t) && i <= 1) { title = texto(b.r); blocks.splice(i, 1); }
    else if (b && b.t === "p" && texto(b.r).length <= 90 && i === 0 && blocks[1] && /^h[123]$/.test((blocks[1] as any).t)) { title = texto(b.r); blocks.splice(i, 1); } }
  if (title && !subtitle) { const b = blocks[0] as any; const sig = blocks[1] as any;
    if (b && b.t === "p" && texto(b.r).length <= 140 && (!sig || /^h[123]$/.test(sig.t) || sig.t === "p")) { subtitle = texto(b.r); blocks.shift(); } }
  const hs = blocks.filter((b) => /^h[123]$/.test(b.t)).map((b) => Number(b.t[1])); const min = hs.length ? Math.min(...hs) : 1;
  for (const b of blocks as any[]) if (/^h[123]$/.test(b.t)) b.t = "h" + Math.min(3, Number(b.t[1]) - min + 1);
  return { title, subtitle, blocks };
}

// ---------------- PowerPoint ----------------
export async function leerPptx(bytes: Uint8Array): Promise<Leido> {
  const zip = await JSZip.loadAsync(bytes); const avisos: string[] = [];
  const pres = zip.file("ppt/presentation.xml"); if (!pres) throw new Error("no_pptx");
  const PR = await rels(zip, "ppt/presentation.xml"); const pd = xml(await pres.async("string")).documentElement;
  const sz = desc(pd, "sldSz")[0]; const SW = Number(sz?.getAttribute("cx") || 12192000), SH = Number(sz?.getAttribute("cy") || 6858000);
  const ids = desc(pd, "sldId").map((s) => s.getAttributeNS(NS_R, "id") || s.getAttribute("r:id"));
  const slides: Slide[] = []; let saltadas = 0, smart = 0;
  for (const rid of ids) {
    const path = PR[rid]; const f = path && zip.file(path); if (!f) continue;
    const sd = xml(await f.async("string")).documentElement; if (sd.getAttribute("show") === "0") { saltadas++; continue; }
    const SR = await rels(zip, path);
    type Pieza = { y: number; x: number; kind: "title" | "sub" | "body" | "tbl" | "img" | "dgm"; paras?: { r: Run[]; lv: number; bullet: number }[]; rows?: Run[][][]; img?: Block; items?: string[] };
    const piezas: Pieza[] = [];
    const pos = (n: any) => { const off = desc(n, "off")[0]; const ext = desc(n, "ext")[0]; return { x: Number(off?.getAttribute("x") || 0), y: Number(off?.getAttribute("y") || 0), cx: Number(ext?.getAttribute("cx") || 0), cy: Number(ext?.getAttribute("cy") || 0) }; };
    const parrafos = (tx: any, placeholder: boolean) => {
      const out: { r: Run[]; lv: number; bullet: number }[] = [];
      for (const p of kids(tx).filter((x) => ln(x) === "p")) {
        const r: Run[] = [];
        for (const c of kids(p)) { const k = ln(c);
          if (k === "r" || k === "fld") { const rp = kid(c, "rPr"); const t = kid(c, "t"); r.push({ s: limpia(t?.textContent || ""), b: rp?.getAttribute("b") === "1", i: rp?.getAttribute("i") === "1" }); }
          else if (k === "br") r.push({ s: "\n" }); }
        const rr = compacta(r); if (vacio(rr)) continue;
        const ppr = kid(p, "pPr"); const lv = Number(ppr?.getAttribute("lvl") || 0);
        const none = ppr && kid(ppr, "buNone"), auto = ppr && kid(ppr, "buAutoNum"), ch = ppr && kid(ppr, "buChar");
        out.push({ r: rr, lv, bullet: none ? 0 : auto ? 2 : ch ? 1 : placeholder ? 1 : 0 });
      }
      return out;
    };
    const walk = async (tree: any) => { for (const n of kids(tree)) { const k = ln(n);
      if (k === "grpSp") { await walk(n); continue; }
      if (k === "sp") { const ph = desc(kid(n, "nvSpPr") || n, "ph")[0]; const type = ph ? (ph.getAttribute("type") || "body") : "";
        if (/^(sldNum|ftr|dt|hdr)$/.test(type)) continue; const tx = kid(n, "txBody"); if (!tx) continue;
        const paras = parrafos(tx, !!ph && !/title|subTitle/i.test(type)); if (!paras.length) continue; const p = pos(kid(n, "spPr") || n);
        piezas.push({ ...p, kind: /^(title|ctrTitle)$/.test(type) ? "title" : type === "subTitle" ? "sub" : "body", paras }); continue; }
      if (k === "graphicFrame") { const p = pos(kid(n, "xfrm") || n); const tbl = desc(n, "tbl")[0];
        if (tbl) { const rows: Run[][][] = []; for (const tr of kids(tbl).filter((x) => ln(x) === "tr")) { const row: Run[][] = []; for (const tc of kids(tr).filter((x) => ln(x) === "tc")) { if (tc.getAttribute("hMerge") === "1") { row.push([]); continue; } const cell: Run[] = []; const tb = kid(tc, "txBody"); for (const pr of tb ? parrafos(tb, false) : []) { if (cell.length) cell.push({ s: "\n" }); cell.push(...pr.r); } row.push(cell); } if (row.some((c) => !vacio(c))) rows.push(row); }
          if (rows.length) piezas.push({ ...p, kind: "tbl", rows }); continue; }
        const dm = desc(n, "relIds")[0]; const dpath = dm && SR[dm.getAttributeNS(NS_R, "dm") || dm.getAttribute("r:dm")];
        if (dpath && zip.file(dpath)) { const dd = xml(await zip.file(dpath)!.async("string")).documentElement; const items: string[] = [];
          for (const pt of desc(dd, "pt")) { const ty = pt.getAttribute("type") || "node"; if (ty !== "node") continue; const s = desc(pt, "t").map((t) => limpia(t.textContent || "")).join("").trim(); if (s) items.push(s); }
          if (items.length) { piezas.push({ ...p, kind: "dgm", items }); smart++; } }
        continue; }
      if (k === "pic") { const bl = desc(n, "blip")[0]; const id = bl && (bl.getAttributeNS(NS_R, "embed") || bl.getAttribute("r:embed")); const p = pos(kid(n, "spPr") || n);
        if (id && p.cx * p.cy >= SW * SH * 0.12) { const b = await imagen(zip, SR[id] || "", p.cx, p.cy); if (b) piezas.push({ ...p, kind: "img", img: b }); } } } };
    const tree = desc(sd, "spTree")[0]; if (tree) await walk(tree);
    piezas.sort((a, b) => (a.kind === "title" ? -1 : 0) - (b.kind === "title" ? -1 : 0) || (Math.abs(a.y - b.y) < SH * 0.03 ? a.x - b.x : a.y - b.y));
    let title = ""; const blocks: Block[] = [];
    const t = piezas.find((p) => p.kind === "title");
    if (t) title = t.paras!.map((p) => texto(p.r)).join(" ").replace(/\s*\n\s*/g, " ");
    let imgs = 0;
    for (const p of piezas) {
      if (p === t) continue;
      if (p.kind === "tbl") blocks.push({ t: "table", rows: p.rows! });
      else if (p.kind === "img") { if (imgs++ < 2) blocks.push(p.img!); }
      else if (p.kind === "dgm") for (const s of p.items!) blocks.push({ t: "li", r: [{ s }], lv: 0, o: 0 });
      else { let n = 0; for (const pr of p.paras!) {
        if (p.kind === "sub") { blocks.push({ t: "p", r: pr.r }); continue; }
        if (pr.bullet) { n = pr.bullet === 2 ? n + 1 : 0; blocks.push({ t: "li", r: pr.r, lv: Math.min(pr.lv, 3), o: pr.bullet === 2 ? n : 0 }); }
        else blocks.push({ t: "p", r: pr.r }); } }
    }
    if (!title) { const i = blocks.findIndex((b) => b.t === "p" && texto((b as any).r).length <= 80); if (i === 0) { title = texto((blocks[0] as any).r); blocks.shift(); } }
    slides.push({ title, blocks });
  }
  if (saltadas) avisos.push(`Se dejaron fuera ${saltadas} diapositiva(s) que estaban ocultas en el original.`);
  if (smart) avisos.push(`${smart} diagrama(s) del original se pasaron a lista, con el mismo texto.`);
  avisos.push("Las imágenes pequeñas, íconos y fondos del original no se copian: se usa el diseño de la marca.");
  const first = slides[0] || { title: "", blocks: [] };
  const title = first.title || "", subtitle = first.blocks.filter((b) => b.t === "p").map((b: any) => texto(b.r)).join(" · ").slice(0, 200);
  const rest = slides.slice(first.title ? 1 : 0);
  // Para la versión documento: cada diapositiva es una sección con su título
  const blocks: Block[] = [];
  for (const s of rest) { if (s.title) blocks.push({ t: "h1", r: [{ s: s.title }] }); blocks.push(...s.blocks); }
  return { title, subtitle, blocks, slides: rest, avisos };
}

// ---------------- PDF ----------------
export async function leerPdf(bytes: Uint8Array): Promise<Leido> {
  const { getDocumentProxy } = await import("npm:unpdf@1.9.1");
  const pdf = await getDocumentProxy(bytes); const avisos: string[] = [];
  type Linea = { s: string; size: number; x: number; y: number; page: number; gap: number };
  const pages: Linea[][] = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const pg = await pdf.getPage(i); const tc: any = await pg.getTextContent();
    const items = tc.items.filter((it: any) => typeof it.str === "string" && (it.str.trim() || it.hasEOL))
      .map((it: any) => ({ s: limpia(it.str), x: it.transform[4], y: it.transform[5], size: Math.abs(it.transform[3]) || it.height || 10, w: it.width || 0 }));
    items.sort((a: any, b: any) => (Math.abs(b.y - a.y) > Math.min(a.size, b.size) * 0.4 ? b.y - a.y : a.x - b.x));
    const lines: Linea[] = []; let cur: any = null;
    for (const it of items) {
      if (!it.s.trim()) continue;
      if (cur && Math.abs(cur.y - it.y) <= Math.max(2, Math.min(cur.size, it.size) * 0.4)) { const sp = it.x - cur.end > cur.size * 0.15 && !/\s$/.test(cur.s) && !/^\s/.test(it.s); cur.s += (sp ? " " : "") + it.s; cur.end = it.x + it.w; cur.size = Math.max(cur.size, it.size); }
      else { if (cur) lines.push(cur); cur = { s: it.s, size: it.size, x: it.x, y: it.y, end: it.x + it.w, page: i, gap: 0 }; }
    }
    if (cur) lines.push(cur);
    for (let k = 1; k < lines.length; k++) lines[k].gap = lines[k - 1].y - lines[k].y;
    pages.push(lines.map((l) => ({ ...l, s: l.s.replace(/\s+/g, " ").trim() })).filter((l) => l.s));
  }
  // quitar encabezados y pies que se repiten en casi todas las páginas, y los números de página
  const cuenta: Record<string, number> = {};
  for (const p of pages) for (const s of new Set(p.map((l) => l.s.replace(/\d+/g, "#")))) cuenta[s] = (cuenta[s] || 0) + 1;
  const repetida = (l: Linea) => pages.length >= 3 && cuenta[l.s.replace(/\d+/g, "#")] >= Math.max(3, pages.length * 0.6);
  const todas = pages.map((p) => p.filter((l) => !/^(p[áa]g(ina)?\.?\s*)?\d+(\s*(de|\/)\s*\d+)?$/i.test(l.s) && !repetida(l)));
  const peso: Record<string, number> = {};
  for (const l of todas.flat()) { const k = l.size.toFixed(1); peso[k] = (peso[k] || 0) + l.s.length; }
  const base = Number(Object.entries(peso).sort((a, b) => b[1] - a[1])[0]?.[0] || 10);
  const grandes = [...new Set(todas.flat().filter((l) => l.size >= base * 1.18).map((l) => Math.round(l.size)))].sort((a, b) => b - a);
  const nivel = (sz: number) => { if (sz < base * 1.18) return 0; const i = grandes.indexOf(Math.round(sz)); return Math.min(3, (i < 0 ? 2 : i) + 1); };
  const VIN = /^([•●▪■◦○►▶✓✔\-–*·])\s*/, NUM = /^(\d{1,2})[.)]\s+/;
  const aBloques = (lines: Linea[]): Block[] => {
    const out: Block[] = [];
    for (const l of lines) {
      const lv = nivel(l.size); const prev: any = out[out.length - 1];
      if (lv) { if (prev && prev.t === "h" + lv && l.gap < l.size * 1.6) prev.r[0].s += " " + l.s; else out.push({ t: ("h" + lv) as any, r: [{ s: l.s }] }); continue; }
      const vm = l.s.match(VIN), nm = l.s.match(NUM);
      if (vm || nm) { out.push({ t: "li", r: [{ s: l.s.replace(vm ? VIN : NUM, "") }], lv: 0, o: nm ? Number(nm[1]) : 0 }); (out[out.length - 1] as any).x = l.x; continue; }
      const sigue = prev && (prev.t === "p" || prev.t === "li") && l.gap > 0 && l.gap < l.size * 1.75 && (prev.t !== "li" || l.x > (prev.x ?? 0) + 2);
      if (sigue) { const r = prev.r[prev.r.length - 1]; if (/[a-záéíóúñ]-$/i.test(r.s) && /^[a-záéíóúñ]/.test(l.s)) r.s = r.s.slice(0, -1) + l.s; else r.s += " " + l.s; }
      else out.push({ t: "p", r: [{ s: l.s }] });
    }
    return out;
  };
  const slides: Slide[] = todas.map((lines) => { const b = aBloques(lines); const i = b.findIndex((x) => /^h/.test(x.t)); let title = "";
    if (i >= 0 && i <= 1) { title = texto((b[i] as any).r); b.splice(i, 1); } return { title, blocks: b }; });
  avisos.push("El PDF no guarda estilos: los títulos se reconocieron por el tamaño de la letra y las tablas pasan como texto. Revise que estén bien.");
  const blocks = aBloques(todas.flat());
  const r = portada(blocks, "", "");
  const s0 = slides[0]; const deck = s0 && s0.title === r.title ? slides.slice(1) : slides;
  return { ...r, slides: deck, avisos };
}

// ---------------- Texto o Markdown ----------------
export function leerTexto(src: string): Leido {
  const blocks: Block[] = []; const lines = limpia(src.replace(/\r\n?/g, "\n")).split("\n");
  const negritas = (s: string): Run[] => { const out: Run[] = []; const re = /\*\*([^*]+)\*\*|__([^_]+)__|(?<![\w*])\*([^*\n]+)\*(?![\w*])/g; let i = 0, m;
    while ((m = re.exec(s))) { if (m.index > i) out.push({ s: s.slice(i, m.index) }); out.push(m[3] ? { s: m[3], i: true } : { s: m[1] || m[2], b: true }); i = m.index + m[0].length; }
    if (i < s.length) out.push({ s: s.slice(i) }); return compacta(out); };
  let tabla: string[][] = []; let md = false;
  const cierraTabla = () => { if (tabla.length) blocks.push({ t: "table", rows: tabla.map((r) => r.map((c) => negritas(c))) }); tabla = []; };
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, ""); const s = line.trim();
    if (/^\|.*\|$/.test(s)) { if (/^\|[\s:|-]+\|$/.test(s)) continue; tabla.push(s.slice(1, -1).split("|").map((c) => c.trim())); continue; }
    cierraTabla(); if (!s) continue;
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(s)) continue; // separador de Markdown
    const qq = s.match(/^>\s?(.*)$/); if (qq) { const prev = blocks[blocks.length - 1] as any; const r = negritas(qq[1]);
      if (prev && prev.t === "q" && r.length) prev.r.push({ s: " " }, ...r); else if (r.length) blocks.push({ t: "q", r }); continue; }
    const it = s.match(/^\*([^*].*[^*])\*$|^_([^_].*[^_])_$/); if (it) { blocks.push({ t: "src", r: [{ s: it[1] || it[2], i: true }] }); continue; }
    const h = s.match(/^(#{1,6})\s+(.*)$/); if (h) { md = true; blocks.push({ t: ("h" + Math.min(3, h[1].length)) as any, r: negritas(h[2]).map((x) => ({ s: x.s })) }); continue; }
    const ind = Math.min(3, Math.floor((line.length - line.trimStart().replace(/^\t+/, "").length + (line.match(/^\t+/)?.[0].length || 0) * 3) / 3));
    const v = s.match(/^[-*•●▪◦–]\s+(.*)$/); if (v) { blocks.push({ t: "li", r: negritas(v[1]), lv: ind, o: 0 }); continue; }
    const n = s.match(/^(\d{1,2})[.)]\s+(.*)$/); if (n && n[2].length > 0) { blocks.push({ t: "li", r: negritas(n[2]), lv: ind, o: Number(n[1]) }); continue; }
    if (!md && s.length <= 70 && /[A-ZÁÉÍÓÚÑ]/.test(s) && s === s.toUpperCase() && !/[.,;]$/.test(s)) { blocks.push({ t: "h1", r: [{ s }] }); continue; }
    blocks.push({ t: "p", r: negritas(s) });
  }
  cierraTabla();
  return { ...portada(blocks, "", ""), avisos: [] };
}

// Una presentación a partir de un documento: cada título de sección abre una diapositiva.
export function aDiapositivas(L: Leido): Slide[] {
  if (L.slides && L.slides.length) return L.slides;
  const out: Slide[] = []; let cur: Slide | null = null;
  // Con dos niveles (# Parte y ## lámina): cada parte es una portadilla
  // y cada título de segundo nivel abre una lámina.
  if (L.blocks.some((x) => x.t === "h1") && L.blocks.some((x) => x.t === "h2")) {
    for (const b of L.blocks) {
      if (b.t === "h1") { cur = { title: texto(b.r), blocks: [], parte: true }; out.push(cur); continue; }
      if (b.t === "h2") { cur = { title: texto(b.r), blocks: [] }; out.push(cur); continue; }
      if (cur?.parte && !cur.sub && (b.t === "p" || b.t === "src")) { cur.sub = texto(b.r); continue; }
      // contenido justo después de una parte (sin título de lámina): la parte se vuelve lámina con ese título
      if (cur?.parte) { cur.parte = false; if (cur.sub) { cur.blocks.push({ t: "p", r: [{ s: cur.sub }] }); cur.sub = undefined; } }
      if (!cur) { cur = { title: "", blocks: [] }; out.push(cur); }
      cur.blocks.push(b);
    }
    return out;
  }
  for (const b of L.blocks) {
    if (b.t === "h1" || (b.t === "h2" && !L.blocks.some((x) => x.t === "h1"))) { cur = { title: texto((b as any).r), blocks: [] }; out.push(cur); continue; }
    if (!cur) { cur = { title: "", blocks: [] }; out.push(cur); }
    cur.blocks.push(b);
  }
  return out;
}
// Un documento a partir de una presentación ya viene armado en blocks.
