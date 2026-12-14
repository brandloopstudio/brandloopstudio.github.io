// Brandloop · bl-documento · versión HTML (se ve en la app y se puede abrir o imprimir sola).
import type { Block, Run, Slide } from "./leer.ts";
import { texto } from "./leer.ts";
import type { Marca } from "./marca.ts";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const runs = (r: Run[]) => r.map((x) => { let s = esc(x.s).replace(/\n/g, "<br>"); if (x.i) s = `<em>${s}</em>`; if (x.b) s = `<strong>${s}</strong>`; return s; }).join("");
const b64 = (u: Uint8Array) => { let s = ""; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

function bloques(bs: Block[], conNumero: boolean): string {
  let h = "", sec = 0, sub = 0, i = 0;
  while (i < bs.length) {
    const b = bs[i];
    if (b.t === "li") {
      const ord = b.o > 0; let s = `<${ord ? "ol" : "ul"} class="lv${b.lv}">`;
      while (i < bs.length && bs[i].t === "li" && (bs[i] as any).lv === b.lv && ((bs[i] as any).o > 0) === ord) { const x = bs[i] as any; s += `<li${ord ? ` value="${x.o}"` : ""}>${runs(x.r)}</li>`; i++; }
      h += s + `</${ord ? "ol" : "ul"}>`; continue;
    }
    if (b.t === "h1") { sec++; sub = 0; h += `<h2>${conNumero ? `<span class="n">${String(sec).padStart(2, "0")}</span>` : ""}<span>${runs(b.r)}</span></h2>`; }
    else if (b.t === "h2") { sub++; h += `<h3>${runs(b.r)}</h3>`; }
    else if (b.t === "h3") h += `<h4>${runs(b.r)}</h4>`;
    else if (b.t === "p") h += `<p>${runs(b.r)}</p>`;
    else if (b.t === "q") h += `<div class="q">${runs(b.r)}</div>`;
    else if (b.t === "src") h += `<p class="src">${runs(b.r)}</p>`;
    else if (b.t === "table") { const [head, ...body] = b.rows.length > 1 ? b.rows : [null, ...b.rows];
      h += `<div class="tw"><table>${head ? `<thead><tr>${head.map((c) => `<th>${runs(c)}</th>`).join("")}</tr></thead>` : ""}<tbody>${body.map((r) => `<tr>${(r as Run[][]).map((c, k) => `<td${k === 0 ? ' class="k"' : ""}>${runs(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; }
    else if (b.t === "img") h += `<figure><img src="data:${b.mime};base64,${b64(b.data)}" alt="" style="aspect-ratio:${b.w}/${b.h}"></figure>`;
    i++;
  }
  void sub; return h;
}

const baseCss = (m: Marca) => `:root{--ac:${m.accent};--act:${m.accentText};--acs:${m.accentSoft};--on:${m.onAccent};--ink:${m.ink};--c2:${m.second};--tx:#2b2d33;--mu:#6b6f78;--ln:#e3e5ea;--gr:#f6f7f9}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:"${m.body}",system-ui,sans-serif;color:var(--tx);background:#e9ebef;line-height:1.5}
h1,h2,h3,h4{font-family:"${m.display}","${m.body}",sans-serif;color:var(--ink);letter-spacing:-.01em}
strong{color:var(--ink)}
ul,ol{margin:0 0 .8em;padding:0;list-style:none}li{position:relative;padding-left:1.4em;margin-bottom:.35em;break-inside:avoid}
ul>li::before{content:"";position:absolute;left:.2em;top:.62em;width:.42em;height:.42em;border-radius:50%;background:var(--ac)}
ol{counter-reset:none}ol>li::before{content:attr(value) ".";position:absolute;left:0;font-weight:800;color:var(--act)}
.lv1{margin-left:1.4em}.lv2{margin-left:2.8em}.lv3{margin-left:4.2em}.lv1>li::before,.lv2>li::before{background:none;border:1.5px solid var(--ac)}
.tw{overflow-x:auto}table{width:100%;border-collapse:collapse;margin:.6em 0 1.1em;font-size:.9em;line-height:1.4}
thead{display:table-header-group}th{background:var(--ink);color:#fff;text-align:left;font-weight:700;font-size:.82em;letter-spacing:.05em;text-transform:uppercase;padding:.6em .75em;vertical-align:bottom}
th:first-child{border-radius:5px 0 0 0}th:last-child{border-radius:0 5px 0 0}td{padding:.6em .75em;border-bottom:1px solid var(--ln);vertical-align:top}tr{break-inside:avoid}
tbody tr:nth-child(even) td{background:#fafbfc}td.k{font-weight:700;color:var(--ink)}
figure{margin:1em 0;break-inside:avoid}figure img{display:block;max-width:100%;max-height:120mm;margin:auto;border-radius:6px}`;

export function htmlDocumento(m: Marca, title: string, subtitle: string, bs: Block[], logo: { dark: string }, tam: "a4" | "carta" = "a4"): string {
  const secciones = bs.filter((b) => b.t === "h1").length;
  const [pw, ph] = tam === "carta" ? ["215.9mm", "279.4mm"] : ["210mm", "297mm"];
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title || m.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${[...new Set([m.display, m.body])].map((f) => f.replace(/ /g, "+") + ":wght@400;500;700;800").join("&family=")}&display=swap" rel="stylesheet">
<style>${baseCss(m)}
@page{size:${tam === "carta" ? "letter" : "A4"};margin:22mm 18mm 20mm 18mm;@bottom-left{content:"${esc(m.name.toUpperCase()).replace(/"/g, "")}";font:800 7.5pt "${m.display}",sans-serif;color:${m.ink};letter-spacing:.08em}@bottom-right{content:counter(page);font:700 8.5pt "${m.display}",sans-serif;color:${m.accentText}}}
@page cover{margin:0;@bottom-left{content:none}@bottom-right{content:none}}
.hoja{max-width:${pw};margin:24px auto;background:#fff;box-shadow:0 6px 30px rgba(0,0,0,.08);font-size:10.2pt}
.cover{page:cover;break-after:page;min-height:${ph};background:var(--ink);color:#fff;padding:22mm 20mm 18mm;display:flex;flex-direction:column;position:relative;overflow:hidden}
.cover::before{content:"";position:absolute;right:-95mm;top:-70mm;width:230mm;height:230mm;border:26mm solid var(--ac);border-radius:50%;opacity:.16}
.cover::after{content:"";position:absolute;left:-40mm;bottom:-60mm;width:120mm;height:120mm;border-radius:50%;background:var(--c2);opacity:.10}
.cover .logo{height:16mm;width:auto;max-width:70mm;object-fit:contain;object-position:left;align-self:flex-start;position:relative}
.cover .nm{font:800 13pt "${m.display}",sans-serif;letter-spacing:.06em;color:#fff;position:relative}
.cover h1{margin:auto 0 0;font-size:34pt;line-height:1.06;font-weight:800;color:#fff;max-width:160mm;border-left:3mm solid var(--ac);padding-left:7mm;position:relative}
.cover .sub{margin:7mm 0 0 10mm;font-size:13pt;color:#d9dbe0;max-width:140mm;position:relative}
.cover .pie{margin-top:22mm;padding-top:6mm;border-top:1px solid rgba(255,255,255,.18);font-size:9.5pt;color:#c3c6cd;position:relative}
.cuerpo{padding:16mm 18mm 18mm}
.cuerpo h2{font-size:19pt;line-height:1.15;font-weight:800;margin:9mm 0 4mm;padding-left:5mm;border-left:2mm solid var(--ac);break-after:avoid;display:flex;gap:4mm;align-items:baseline}
.cuerpo h2:first-child{margin-top:0}.cuerpo h2 .n{color:var(--act)}
.cuerpo h3{font-size:12.5pt;font-weight:800;margin:6mm 0 2.5mm;break-after:avoid}
.cuerpo h4{font-size:10.6pt;font-weight:800;margin:4mm 0 1.5mm;color:var(--act);break-after:avoid}
.cuerpo p{margin:0 0 3mm}
.cuerpo .q{margin:3mm 0 4mm;padding:3.5mm 5mm;border-left:1.2mm solid var(--ac);background:var(--gr);break-inside:avoid}.cuerpo .q strong{color:var(--act)}
.cuerpo .src{font-size:8.6pt;color:var(--mu);margin:-1mm 0 4mm}
@media print{body{background:#fff}.hoja{margin:0;max-width:none;box-shadow:none}.cuerpo{padding:0}.cover{width:${pw};height:${ph};min-height:0}}
@media (max-width:820px){.hoja{margin:0}.cover{min-height:auto;aspect-ratio:${tam === "carta" ? "8.5/11" : "210/297"};padding:10vw 8vw}.cover h1{font-size:7vw}.cuerpo{padding:8vw 6vw}}
</style></head><body><main class="hoja">
<section class="cover">${logo.dark ? `<img class="logo" src="${esc(logo.dark)}" alt="${esc(m.name)}">` : `<span class="nm">${esc(m.name)}</span>`}
<h1>${esc(title || m.name)}</h1>${subtitle ? `<p class="sub">${esc(subtitle)}</p>` : ""}<div class="pie">${esc(m.name)}</div></section>
<div class="cuerpo">${bloques(bs, secciones >= 2)}</div></main></body></html>`;
}

export function htmlPresentacion(m: Marca, title: string, subtitle: string, slides: Slide[], logo: { dark: string; light: string }): string {
  // Presentación de pantalla completa: escenario de 1600×900 que se escala a la ventana,
  // una lámina a la vez, flechas, clic o deslizar; F pantalla completa, I índice. Fondo oscuro de la marca.
  const total = slides.length + 1;
  let parte = "";
  const lams = slides.map((s, i) => {
    const n = i + 2;
    if (s.parte || !s.blocks.length) { parte = s.title;
      return `<section class="sl sec" data-t="${esc(s.title)}"><div class="in"><span class="k">${String(slides.slice(0, i + 1).filter((x) => x.parte || !x.blocks.length).length).padStart(2, "0")}</span><h2>${esc(s.title)}</h2>${s.sub ? `<p class="sub">${esc(s.sub)}</p>` : ""}</div><footer><span>${esc(m.name)}</span><b>${n} / ${total}</b></footer></section>`; }
    const soloImg = s.blocks.every((b) => b.t === "img");
    return `<section class="sl" data-t="${esc(s.title || parte || m.name)}"><header><span></span><span>${esc(parte)}</span></header><div class="in">${s.title ? `<h2>${esc(s.title)}</h2>` : ""}<div class="bd${soloImg ? " im" : ""}">${bloques(s.blocks, false)}</div></div><footer><span>${esc(m.name)}</span><b>${n} / ${total}</b></footer></section>`;
  }).join("");
  const portada = `<section class="sl cov" data-t="${esc(title || m.name)}"><div class="in">${logo.dark ? `<img class="logo" src="${esc(logo.dark)}" alt="${esc(m.name)}">` : `<span class="nm">${esc(m.name)}</span>`}<h1>${esc(title || m.name)}</h1>${subtitle ? `<p class="sub">${esc(subtitle)}</p>` : ""}</div></section>`;
  const fam = [...new Set([m.display, m.body])].map((f) => f.replace(/ /g, "+") + ":wght@400;500;700;800").join("&family=");
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title || m.name)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=${fam}&display=swap" rel="stylesheet">
<style>${baseCss(m)}
@page{size:1600px 900px;margin:0}
html,body{height:100%;margin:0;overflow:hidden;background:#0b0b0b}
#esc{position:absolute;left:50%;top:50%;width:1600px;height:900px;transform-origin:0 0}
.sl{position:absolute;inset:0;background:var(--ink);color:#e7e5e0;overflow:hidden;opacity:0;visibility:hidden;transition:opacity .35s ease}
.sl.on{opacity:1;visibility:visible}
.sl header{position:absolute;top:44px;left:110px;right:420px;display:flex;justify-content:space-between;font:600 17px "${m.body}",sans-serif;color:rgba(255,255,255,.45);letter-spacing:.04em}
.sl .in{position:absolute;left:110px;right:110px;top:110px;bottom:120px;display:flex;flex-direction:column;font-size:26px;line-height:1.45}
.sl h2{margin:0 0 34px;font-size:2.05em;line-height:1.12;font-weight:800;color:#fff;padding-left:26px;border-left:7px solid var(--ac);max-width:92%}
.sl .bd{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column}.sl .bd>*{flex-shrink:0}
.sl .bd p{margin:0 0 .7em}.sl strong{color:#fff}.sl em{color:#cfcac0}
.sl .bd h3{font-size:1.15em;margin:.5em 0 .35em;color:#fff}.sl .bd h4{font-size:1em;margin:.5em 0 .25em;color:var(--ac)}
.sl ol>li::before{color:var(--ac)}
.sl table{font-size:.82em;margin:.3em 0 .9em}
.sl th{background:transparent;color:var(--ac);border-bottom:2px solid var(--ac);font-size:.78em;padding:.55em .8em}
.sl th:first-child,.sl th:last-child{border-radius:0}
.sl td{border-bottom:1px solid rgba(255,255,255,.12);padding:.55em .8em}
.sl tbody tr:nth-child(even) td{background:rgba(255,255,255,.03)}.sl td.k{color:#fff}
.sl blockquote,.sl .q{margin:.4em 0 .9em;padding:.7em 1em .7em 1.1em;border-left:5px solid var(--ac);background:rgba(255,255,255,.05);border-radius:0 8px 8px 0}
.sl .q strong{color:var(--ac)}
.sl .src{font-size:.68em;color:rgba(255,255,255,.5);margin:.2em 0 .6em}
.sl .bd.im{align-items:center;justify-content:center}.sl figure{margin:.4em 0;min-height:0;flex:1;display:flex;align-items:center;justify-content:center}.sl figure img{max-height:100%;max-width:100%;object-fit:contain}
.sl footer{position:absolute;left:110px;right:110px;bottom:46px;display:flex;justify-content:space-between;font:800 15px "${m.display}",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.sl footer b{color:var(--ac)}
.sl.cov::before,.sl.sec::before{content:"";position:absolute;right:-260px;top:-300px;width:900px;height:900px;border:95px solid var(--ac);border-radius:50%;opacity:.16}
.sl.cov .in{justify-content:flex-end;top:90px;bottom:110px}.sl.cov .logo{position:absolute;top:0;left:0;height:84px;max-width:420px;object-fit:contain;object-position:left}
.sl.cov .nm{position:absolute;top:0;left:0;font:800 32px "${m.display}",sans-serif;letter-spacing:.06em;color:#fff}
.sl.cov h1{margin:0;font-size:96px;line-height:1.02;font-weight:800;color:#fff;border-left:12px solid var(--ac);padding-left:34px;max-width:1200px}
.sl.cov .sub{margin:34px 0 0 46px;font-size:28px;color:#d9d6cf;max-width:1100px}
.sl.sec .in{justify-content:center}.sl.sec .k{font:800 40px "${m.display}",sans-serif;color:var(--ac)}
.sl.sec h2{font-size:76px;border:0;padding:0;margin:12px 0 0;max-width:1250px}.sl.sec .sub{font-size:28px;color:rgba(255,255,255,.6);margin-top:24px;max-width:1100px}
#barra{position:fixed;left:0;bottom:0;height:4px;background:var(--ac);transition:width .3s;z-index:5}
#nav{position:fixed;right:14px;top:12px;display:flex;gap:6px;z-index:6;opacity:.35;transition:opacity .2s}#nav:hover,#nav:focus-within{opacity:1}
#nav button{font:600 14px "${m.body}",sans-serif;color:#fff;background:rgba(255,255,255,.12);border:0;border-radius:8px;padding:8px 12px;cursor:pointer}
#nav button:hover,#nav button:focus-visible{background:var(--ac);color:var(--on);outline:none}
#ind{position:fixed;inset:0;background:rgba(0,0,0,.86);z-index:7;display:none;overflow:auto;padding:40px 7vw;color:#fff;font-family:"${m.body}",sans-serif}
#ind.on{display:block}#ind h3{color:#fff;margin:0 0 16px}#ind ol{list-style:none;padding:0;margin:0;columns:2 340px}
#ind li{padding:0;margin:0 0 4px;break-inside:avoid}#ind li::before{display:none}
#ind button{all:unset;cursor:pointer;display:block;padding:6px 8px;border-radius:6px;color:#ddd}#ind button:hover,#ind button:focus-visible{background:rgba(255,255,255,.1);color:#fff}
#ind b{color:var(--ac);margin-right:10px}
@media print{html,body{height:auto;overflow:visible;background:var(--ink)}#esc{position:static;transform:none!important;width:auto;height:auto}
 .sl{position:relative;width:1600px;height:900px;opacity:1;visibility:visible;break-after:page}#barra,#nav,#ind{display:none}}
</style></head><body><div id="esc">${portada}${lams}</div>
<div id="barra"></div><nav id="nav" aria-label="Presentación"><button id="b-ind" title="Índice (I)">Índice</button><button id="b-ant" aria-label="Anterior">‹</button><button id="b-sig" aria-label="Siguiente">›</button><button id="b-full" title="Pantalla completa (F)">Pantalla completa</button></nav>
<div id="ind" role="dialog" aria-label="Índice"><h3>Índice</h3><ol></ol></div>
<script>
(function(){var esc=document.getElementById("esc"),L=[].slice.call(document.querySelectorAll(".sl")),i=0,ind=document.getElementById("ind");
function escala(){var k=Math.min(innerWidth/1600,innerHeight/900);esc.style.transform="translate("+(-800*k)+"px,"+(-450*k)+"px) scale("+k+")"}
function ajustar(s){var bd=s.querySelector(".bd"),inn=s.querySelector(".in");if(!bd)return;var f=26;inn.style.fontSize="";var on=s.classList.contains("on");s.style.visibility="visible";
 while(f>16&&bd.scrollHeight>bd.clientHeight+1){f-=1;inn.style.fontSize=f+"px"}s.style.visibility=""}
function ir(n){i=Math.max(0,Math.min(L.length-1,n));L.forEach(function(s,k){s.classList.toggle("on",k===i)});document.getElementById("barra").style.width=((i+1)/L.length*100)+"%";try{history.replaceState(null,"","#"+(i+1))}catch(e){}}
function todo(){L.forEach(ajustar)}
ind.querySelector("ol").innerHTML=L.map(function(s,k){return '<li><button data-k="'+k+'"><b>'+(k+1)+'</b>'+s.dataset.t.replace(/</g,"&lt;")+'</button></li>'}).join("");
ind.addEventListener("click",function(e){var b=e.target.closest("button[data-k]");if(b){ir(+b.dataset.k);ind.classList.remove("on")}else if(e.target===ind)ind.classList.remove("on")});
function pantalla(){var d=document;if(!d.fullscreenElement){(d.documentElement.requestFullscreen||function(){}).call(d.documentElement)}else d.exitFullscreen()}
document.getElementById("b-ant").onclick=function(){ir(i-1)};document.getElementById("b-sig").onclick=function(){ir(i+1)};
document.getElementById("b-ind").onclick=function(){ind.classList.toggle("on")};document.getElementById("b-full").onclick=pantalla;
addEventListener("keydown",function(e){var k=e.key;if(k==="ArrowRight"||k==="PageDown"||k===" "){e.preventDefault();ir(i+1)}else if(k==="ArrowLeft"||k==="PageUp"){e.preventDefault();ir(i-1)}
 else if(k==="Home")ir(0);else if(k==="End")ir(L.length-1);else if(k==="f"||k==="F")pantalla();else if(k==="i"||k==="I")ind.classList.toggle("on");else if(k==="Escape")ind.classList.remove("on")});
esc.addEventListener("click",function(e){if(e.target.closest("a,button,input,select,textarea"))return;var x=e.clientX/innerWidth;ir(x<.3?i-1:i+1)});
var x0=null;addEventListener("touchstart",function(e){x0=e.touches[0].clientX},{passive:true});addEventListener("touchend",function(e){if(x0==null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)ir(d<0?i+1:i-1);x0=null});
addEventListener("resize",escala);addEventListener("beforeprint",todo);escala();
var h=parseInt((location.hash||"").slice(1),10);ir(h>0?h-1:0);(document.fonts&&document.fonts.ready||Promise.resolve()).then(todo);addEventListener("load",todo)})();
</script></body></html>`;
}
export { texto };
