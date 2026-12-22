/* Vistas rediseñadas (plan) para la versión de prueba. Reemplazan funciones view* de index.html.
   Plan 2027 · Estrategia del trimestre · Audiencia.
   Ronda 3: estilo profesional (tipo informe de consultora). El Embudo de ventas pasó al grupo Ventas (ventas.js). */
(function(){
"use strict";

/* ================= utilidades ================= */
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MESC=["ene","feb","mar","abr","may","jun","jul","ago","sept","oct","nov","dic"];
const L=x=>Array.isArray(x)?x:[];
const N=x=>{const n=Number(String(x??"").replace(/[^\d.\-]/g,""));return isFinite(n)?n:0};
const cap=s=>String(s||"").charAt(0).toUpperCase()+String(s||"").slice(1);
const fmtN=n=>Math.round(Number(n)||0).toLocaleString("en-US");
const fm=(n,cur)=>(cur==="USD"?"$":"Q ")+fmtN(n);
const fmk=(n,cur)=>{const a=Math.abs(n),p=cur==="USD"?"$":"Q ";return a>=1e6?p+(n/1e6).toFixed(1).replace(/\.0$/,"")+"M":a>=1e3?p+(n/1e3).toFixed(a>=1e4?0:1).replace(/\.0$/,"")+"k":p+fmtN(n)};
const fu=(v,u)=>u==="$"?"$"+fmtN(v):u==="Q"?"Q "+fmtN(v):u==="%"?fmtN(v)+" %":fmtN(v);
const pct=(a,b)=>b?a/b*100:0;
const pf=x=>{const v=Math.round(x*10)/10;return (v>=10?Math.round(v):v).toLocaleString("es-419")+" %"};
/* el contenido del tooltip ya viene con el texto escapado; se escapa otra vez para el atributo */
const tip=h=>String(h).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const SI={
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 quote:'<path d="M9 7H5v6h4l-2 4M19 7h-4v6h4l-2 4"/>',
 doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
};
const si=(n,cls="pi")=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SI[n]||SI.spark}</svg>`;
/* canales en tinta sobria: azul, verde azulado y gris; sin arcoíris */
const CHC={Instagram:"var(--c1)",Facebook:"var(--c2)",LinkedIn:"var(--c1)",TikTok:"var(--c3)",Web:"var(--c3)",Email:"var(--c5)",WhatsApp:"var(--c3)",Eventos:"var(--c2)",Google:"var(--c2)"};

/* tooltip flotante para [data-tip] dentro de las vistas del grupo */
function tipInit(){
  if(window.__plTip)return;window.__plTip=1;
  const t=document.createElement("div");t.className="plx-tip";t.setAttribute("role","tooltip");document.body.appendChild(t);
  const show=(el,x,y)=>{t.innerHTML=el.getAttribute("data-tip");t.classList.add("on");const w=t.offsetWidth,h=t.offsetHeight;let l=x+14,tp=y-h-12;if(l+w>innerWidth-10)l=x-w-14;if(tp<8)tp=y+18;t.style.left=l+"px";t.style.top=tp+"px"};
  document.addEventListener("mousemove",e=>{const el=e.target.closest&&e.target.closest(".plx [data-tip]");if(!el){t.classList.remove("on");return}show(el,e.clientX,e.clientY)});
  document.addEventListener("focusin",e=>{const el=e.target.closest&&e.target.closest(".plx [data-tip]");if(!el)return;const r=el.getBoundingClientRect();show(el,r.left+r.width/2,r.top)});
  document.addEventListener("focusout",()=>t.classList.remove("on"));
  document.addEventListener("scroll",()=>t.classList.remove("on"),true);
}

/* ================= estilos ================= */
function css(){
  if(document.getElementById("plx-css"))return;
  const st=document.createElement("style");st.id="plx-css";st.textContent=`
/* ---------- base profesional del grupo ---------- */
.plx{display:flex;flex-direction:column;gap:16px;min-width:0;
 --c1:#1f4e8c;--c2:#5b8fd6;--c3:#2e9c8a;--c4:#93c2b6;--c5:#c8922a;--c6:#9aa1ad;--c7:#d3d7de;--hair:var(--line)}
:root[data-theme="dark"] .plx{--c1:#6f9be6;--c2:#a6c2ee;--c3:#3cbfa8;--c4:#2f6f66;--c5:#e0ad4e;--c6:#7a818d;--c7:#454b56}
.plx-tip{position:fixed;z-index:200;pointer-events:none;max-width:280px;padding:9px 12px;border-radius:8px;background:var(--fg);color:var(--panel);font:500 12.5px/1.45 var(--body);box-shadow:0 10px 24px -10px rgba(0,0,0,.4);opacity:0;transition:opacity .12s}
.plx-tip.on{opacity:1}.plx-tip b{font-weight:700;display:block}
.plx .pi{width:16px;height:16px;flex:none}
.plx .box{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:28px 30px;min-width:0;position:relative;box-shadow:0 1px 2px rgba(20,25,40,.04)}
.plx .bh{display:flex;align-items:flex-end;justify-content:space-between;gap:14px 24px;flex-wrap:wrap;margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--line)}
.plx .bh>div:first-child{flex:1 1 480px;min-width:0}.plx .bh>:not(:first-child){flex:none}
.plx .bh h2{font:600 24px/1.2 var(--display);letter-spacing:-.02em;margin-top:8px}
.plx .bh p{color:var(--muted);font-size:14.5px;margin-top:6px;max-width:76ch;line-height:1.55}
.plx .ey{display:inline-flex;align-items:center;gap:10px;font:600 12px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.plx .ey b{font:600 12px/1 var(--body);color:var(--bc);letter-spacing:.04em}
.plx .btn{border-radius:8px}
.plx .seg{display:inline-flex;gap:2px;padding:3px;border-radius:9px;background:var(--inner);border:1px solid var(--line);flex-wrap:wrap}
.plx .seg button{border:0;background:none;padding:7px 13px;border-radius:7px;font:600 13px/1 var(--body);color:var(--muted);cursor:pointer;min-height:34px;transition:background .2s,color .2s}
.plx .seg button[aria-pressed="true"]{background:var(--panel);color:var(--fg);box-shadow:0 1px 2px rgba(0,0,0,.08)}
.plx .seg button:hover{color:var(--fg)}
.plx .seg button:focus-visible{outline:2px solid var(--bc);outline-offset:1px}
.plx .pill2{display:inline-flex;align-items:center;gap:7px;font:600 12.5px/1 var(--body);color:var(--fg);white-space:nowrap;border:0;padding:0;border-radius:0;background:none}
.plx .pill2 i{width:8px;height:8px;border-radius:50%;background:var(--pc,var(--muted))}
.plx .muted{color:var(--muted)}
.plx .lead{font:500 clamp(22px,2vw,27px)/1.32 var(--display);letter-spacing:-.02em;text-wrap:balance}
.plx.anim .rise{animation:plRise .4s ease-out both}.plx.anim .rise:nth-child(2){animation-delay:.04s}.plx.anim .rise:nth-child(3){animation-delay:.08s}.plx.anim .rise:nth-child(4){animation-delay:.12s}
@keyframes plRise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.plx.anim .rise{animation:none}}
.plx .hero{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(300px,1fr);gap:34px;align-items:center}
.plx .hero .lead{margin-top:14px}
.plx .hero .sub2{color:var(--muted);margin-top:12px;font-size:14.5px;max-width:64ch;line-height:1.55}
@media(max-width:980px){.plx .hero{grid-template-columns:1fr}}
.plx .hero.one{grid-template-columns:1fr;gap:8px}.plx .hero.one .lead{max-width:62ch}
.plx .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
@media(max-width:980px){.plx .grid2{grid-template-columns:1fr}}
.plx .au-h{font:600 12px/1 var(--body);text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:12px;display:flex;justify-content:space-between;gap:8px}
.plx .lgd{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:12.5px;color:var(--muted)}.plx .lgd span{display:inline-flex;gap:7px;align-items:center}.plx .lgd i{width:10px;height:10px;border-radius:2px}
.plx .pl-verdict{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:8px;background:var(--inner);border-left:2px solid var(--vc,var(--ok));margin-top:14px;font-size:14px;line-height:1.5}
.plx .pl-verdict .pi{color:var(--vc,var(--ok));margin-top:2px}
.plx .pl-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;color:var(--muted);font-size:13px;padding:0 4px}
.plx table{font-variant-numeric:tabular-nums}

/* ---------- Plan 2027 ---------- */
.p7-exec{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(300px,1fr);gap:0;padding:0;overflow:hidden}
.p7-exec .main{padding:32px 34px 30px}
.p7-exec .head{font:500 clamp(24px,2.3vw,31px)/1.25 var(--display);letter-spacing:-.025em;margin-top:16px;text-wrap:balance}
.p7-keys{list-style:none;margin:26px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 28px;counter-reset:k}
.p7-keys li{counter-increment:k;display:grid;align-content:start;grid-template-columns:28px minmax(0,1fr);gap:2px 0;padding-top:14px;border-top:1px solid var(--line)}
.p7-keys li:before{content:counter(k,decimal-leading-zero);font:600 12px/1.6 var(--body);color:var(--bc);grid-row:span 2}
.p7-keys b{font:600 14.5px/1.3 var(--display)}
.p7-keys span{font-size:13.5px;line-height:1.5;color:var(--muted)}
.p7-fig{background:var(--inner);border-left:1px solid var(--line);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto auto}
.p7-fig>div{padding:24px 24px 22px;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:6px;min-width:0}
.p7-fig>div:nth-child(odd){border-right:1px solid var(--line)}
.p7-fig .k{font-size:12.5px;color:var(--muted);font-weight:600}
.p7-fig .v{font:600 34px/1 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.p7-fig .v.ac{color:var(--bc)}
.p7-fig .s{font-size:12.5px;color:var(--muted);line-height:1.4}
.p7-fig .toc{grid-column:1/-1;border:0;padding:16px 18px;gap:2px}
.p7-toc{display:grid;grid-template-columns:1fr 1fr;gap:2px}
.p7-toc button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:baseline;padding:9px 10px;border-radius:7px;font:600 13.5px/1.2 var(--body)}
.p7-toc button em{font:600 12px/1 var(--body);font-style:normal;color:var(--bc)}
.p7-toc button:hover{background:var(--panel)}
.p7-toc button:focus-visible{outline:2px solid var(--bc)}
@media(max-width:1100px){.p7-exec{grid-template-columns:1fr}.p7-fig{border-left:0;border-top:1px solid var(--line)}.p7-keys{grid-template-columns:1fr}}

.p7-gt{width:100%;border-collapse:collapse}
.p7-gt th{text-align:right;font:600 12px/1.2 var(--body);color:var(--muted);padding:0 12px 10px;white-space:nowrap}
.p7-gt th:first-child,.p7-gt td:first-child{text-align:left;padding-left:0}
.p7-gt td{text-align:right;padding:14px 12px;border-top:1px solid var(--line);font-size:14px;white-space:nowrap}
.p7-gt td.lab{white-space:normal}
.p7-gt td.lab button{all:unset;cursor:pointer;font:600 14.5px/1.3 var(--display);display:flex;gap:10px;align-items:center}
.p7-gt td.lab button:before{content:"";width:10px;height:10px;border-radius:50%;border:1.5px solid var(--faint);flex:none}
.p7-gt tr.on td.lab button:before{border-color:var(--bc);background:var(--bc)}
.p7-gt td.lab button:focus-visible{outline:2px solid var(--bc);outline-offset:3px}
.p7-gt tbody tr{cursor:pointer;transition:background .15s}
.p7-gt tbody tr:hover td{background:color-mix(in srgb,var(--fg) 2.5%,transparent)}
.p7-gt tr.on td{background:color-mix(in srgb,var(--bc) 5%,transparent)}
.p7-gt td.tg{font-weight:700}
.p7-gt td.q{color:var(--muted)}
.p7-gt td.pj b{font-weight:700}
.p7-gt .bul{display:inline-block;width:120px;height:6px;border-radius:3px;background:color-mix(in srgb,var(--fg) 8%,transparent);position:relative;vertical-align:middle;margin-right:10px}
.p7-gt .bul i{position:absolute;inset:0 auto 0 0;border-radius:3px;background:var(--fg);opacity:.75}
.p7-gt .bul u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--bc);right:0}
.p7-gsplit{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(260px,1fr);gap:30px;margin-top:26px;padding-top:24px;border-top:1px solid var(--line);align-items:start}
@media(max-width:1000px){.p7-gsplit{grid-template-columns:1fr}}
.p7-gsplit h3{font:600 17px/1.3 var(--display);margin-bottom:4px}
.p7-svg svg{width:100%;height:auto;display:block;overflow:visible}
.p7-svg .ax{font:500 11.5px var(--body);fill:var(--muted)}
.p7-svg .gl{stroke:var(--line)}
.p7-svg .vl{font:600 12px var(--body);fill:var(--fg)}
.p7-nums{display:flex;flex-direction:column}
.p7-nums div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);font-size:14px}
.p7-nums div b{font:600 20px/1 var(--display);font-variant-numeric:tabular-nums}
.p7-nums div span{color:var(--muted)}

.p7-gantt{display:grid;grid-template-columns:150px repeat(var(--cols),minmax(0,1fr));border:1px solid var(--line);border-radius:10px;overflow:hidden;min-width:760px}
.p7-gantt .mhs{display:flex;border-left:1px solid var(--line);border-bottom:1px solid var(--line)}.p7-gantt .mhs .mh{flex:1;border:0}.p7-gantt .mhs .mh+.mh{border-left:1px dashed var(--line)}
.p7-gantt .qh{all:unset;box-sizing:border-box;cursor:pointer;padding:12px 14px;border-left:1px solid var(--line);border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:3px;min-width:0;background:var(--inner)}
.p7-gantt .qh b{font:600 13.5px/1.2 var(--display)}.p7-gantt .qh b em{font-style:normal;color:var(--bc);margin-right:6px}
.p7-gantt .qh span{font-size:12px;color:var(--muted);line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.p7-gantt .qh:hover{background:color-mix(in srgb,var(--fg) 4%,var(--inner))}
.p7-gantt .qh:focus-visible{outline:2px solid var(--bc);outline-offset:-2px}
.p7-gantt .c0{background:var(--inner);border-bottom:1px solid var(--line);padding:12px 14px;font-size:12px;color:var(--muted);display:flex;align-items:flex-end}
.p7-gantt .mh{all:unset;box-sizing:border-box;cursor:pointer;padding:10px 8px 8px;display:flex;flex-direction:column;gap:6px;border-bottom:1px solid var(--line);border-left:1px solid var(--line);min-width:0}
.p7-gantt .mh b{font:600 12.5px/1 var(--body);text-transform:capitalize}
.p7-gantt .mh .bb{height:26px;display:flex;align-items:flex-end}.p7-gantt .mh .bb i{display:block;width:14px;border-radius:2px 2px 0 0;background:color-mix(in srgb,var(--fg) 16%,transparent)}
.p7-gantt .mh small{font-size:11.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.p7-gantt .mh:hover{background:color-mix(in srgb,var(--fg) 3%,transparent)}
.p7-gantt .mh.on{background:color-mix(in srgb,var(--bc) 6%,transparent)}.p7-gantt .mh.on .bb i{background:var(--bc)}.p7-gantt .mh.on b{color:var(--bc)}
.p7-gantt .mh:focus-visible{outline:2px solid var(--bc);outline-offset:-2px}
.p7-gantt .ln{padding:10px 14px;display:flex;align-items:center;gap:9px;font:600 13px/1.25 var(--body);border-bottom:1px solid var(--line);min-height:54px}
.p7-gantt .ln i{width:3px;height:16px;border-radius:2px;background:var(--lc);flex:none}
.p7-gantt .cell{border-left:1px solid var(--line);border-bottom:1px solid var(--line);padding:5px;display:flex;flex-direction:column;gap:4px;min-width:0;min-height:54px}
.p7-gantt .cell.on{background:color-mix(in srgb,var(--bc) 4%,transparent)}
.p7-gantt .last{border-bottom:0}
.p7-it{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:8px;align-items:baseline;padding:6px 8px;border-radius:4px;background:var(--inner);border-left:2px solid var(--lc);font:500 12.5px/1.35 var(--body);color:var(--fg);transition:background .15s}
.p7-it em{font:600 11px/1.35 var(--body);font-style:normal;color:var(--muted);text-transform:capitalize;flex:none;width:30px}
.p7-it:hover{background:color-mix(in srgb,var(--lc) 14%,var(--inner))}
.p7-it.on{background:color-mix(in srgb,var(--lc) 18%,var(--panel));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--lc) 45%,transparent)}
.p7-it:focus-visible{outline:2px solid var(--lc);outline-offset:1px}
.p7-gantt.q .p7-it{font-size:13px;padding:7px 9px}
.p7-month{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:0;margin-top:20px;border:1px solid var(--line);border-radius:10px;overflow:hidden}
@media(max-width:1000px){.p7-month{grid-template-columns:1fr}}
.p7-month .mm{padding:22px 24px}
.p7-month h3{font:600 20px/1.25 var(--display);letter-spacing:-.01em;margin-top:8px}
.p7-acts{width:100%;border-collapse:collapse;margin-top:14px}
.p7-acts th{text-align:left;font:600 12px/1.2 var(--body);color:var(--muted);padding:0 10px 8px 0}
.p7-acts th.r,.p7-acts td.r{text-align:right}
.p7-acts td{padding:12px 10px 12px 0;border-top:1px solid var(--line);vertical-align:top;font-size:13.5px;line-height:1.45}
.p7-acts td b{font:600 14px/1.3 var(--display);display:flex;gap:8px;align-items:center}.p7-acts td b i{width:3px;height:14px;border-radius:2px;background:var(--lc);flex:none}
.p7-acts td p{color:var(--muted);margin-top:3px;font-size:13px}
.p7-acts td.ty{white-space:nowrap;color:var(--muted)}
.p7-mb{background:var(--inner);border-left:1px solid var(--line);padding:22px 22px;display:flex;flex-direction:column;gap:12px}
.p7-mb .tot{font:600 30px/1 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.p7-stack{display:flex;height:10px;border-radius:2px;overflow:hidden;gap:2px}
.p7-stack i{display:block;height:100%}
.p7-leg{display:flex;flex-direction:column;gap:0;font-size:13px}
.p7-leg div{display:flex;align-items:center;gap:9px;padding:7px 0;border-bottom:1px solid var(--line)}.p7-leg div:last-child{border-bottom:0}
.p7-leg i{width:10px;height:10px;border-radius:2px;flex:none}.p7-leg b{margin-left:auto;font-variant-numeric:tabular-nums;font-weight:600}
.p7-ally{display:flex;gap:8px 18px;flex-wrap:wrap;margin-bottom:14px;font-size:13px;color:var(--muted);align-items:center}
.p7-ally b{color:var(--fg);font-weight:600}
.p7-ally span{display:inline-flex;gap:7px;align-items:center}.p7-ally span i{width:3px;height:13px;border-radius:2px;background:var(--lc)}

.p7-budget{display:grid;grid-template-columns:minmax(300px,.9fr) minmax(0,1.5fr);gap:36px;align-items:start}
@media(max-width:1050px){.p7-budget{grid-template-columns:1fr}}
.p7-bt{width:100%;border-collapse:collapse}
.p7-bt th{text-align:right;font:600 12px/1.2 var(--body);color:var(--muted);padding:0 0 10px 10px}
.p7-bt th:first-child{text-align:left;padding-left:0}
.p7-bt td{padding:11px 0 11px 10px;border-top:1px solid var(--line);font-size:13.5px;text-align:right;white-space:nowrap}
.p7-bt td:first-child{text-align:left;padding-left:0;white-space:normal}
.p7-bt td .nm{display:flex;gap:9px;align-items:center;font-weight:600}.p7-bt td .nm i{width:10px;height:10px;border-radius:2px;flex:none}
.p7-bt td .br{display:block;height:4px;border-radius:2px;margin-top:7px;background:color-mix(in srgb,var(--fg) 7%,transparent);overflow:hidden}.p7-bt td .br i{display:block;height:100%}
.p7-bt tfoot td{border-top:1.5px solid var(--fg);font-weight:700;font-size:14.5px}
.p7-cols g.col{cursor:pointer}.p7-cols g.col:hover rect.bgc{fill:color-mix(in srgb,var(--fg) 4%,transparent)}
.p7-cols g.col.on rect.bgc{fill:color-mix(in srgb,var(--bc) 7%,transparent)}.p7-cols g.col.on .mlab{fill:var(--bc);font-weight:700}
.p7-qsum{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:14px;border-top:1px solid var(--line)}
.p7-qsum div{padding:12px 4px 0;display:flex;flex-direction:column;gap:3px}
.p7-qsum span{font-size:12px;color:var(--muted)}.p7-qsum b{font:600 17px/1.1 var(--display);font-variant-numeric:tabular-nums}

.p7-mt{width:100%;border-collapse:collapse}
.p7-mt th{text-align:left;font:600 12px/1.2 var(--body);color:var(--muted);padding:0 14px 10px 0}
.p7-mt td{padding:14px 14px 14px 0;border-top:1px solid var(--line);font-size:13.5px;line-height:1.45;vertical-align:top}
.p7-mt td b{font:600 14.5px/1.3 var(--display)}
.p7-mt td.m{font-weight:700;white-space:nowrap}.p7-mt td.f{color:var(--muted);white-space:nowrap}
.p7-rules{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin-top:22px;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.p7-rules div{padding:18px 20px;display:flex;flex-direction:column;gap:6px;font-size:13.5px;line-height:1.5;color:var(--muted)}
.p7-rules div+div{border-left:1px solid var(--line)}
.p7-rules b{font:600 14.5px/1.3 var(--display);color:var(--fg)}
.p7-rules em{font:600 12px/1 var(--body);font-style:normal;color:var(--bc)}
@media(max-width:900px){.p7-rules{grid-template-columns:1fr}.p7-rules div+div{border-left:0;border-top:1px solid var(--line)}}

/* ---------- Estrategia ---------- */
.st2-ruler{position:relative;padding:60px 14px 48px;margin-top:6px}
.st2-ruler .bar{height:6px;border-radius:3px;background:color-mix(in srgb,var(--fg) 8%,transparent);position:relative}
.st2-ruler .past{position:absolute;inset:0 auto 0 0;border-radius:3px;background:color-mix(in srgb,var(--fg) 22%,transparent)}
.st2-ruler .mo{position:absolute;bottom:6px;font:600 11.5px/1 var(--body);color:var(--muted);text-transform:capitalize;transform:translateX(-50%)}
.st2-ruler .trk{position:absolute;left:14px;right:14px;top:60px;height:6px}
.st2-ruler .today{position:absolute;top:-40px;bottom:-30px;width:1px;background:var(--fg);transform:translateX(-50%)}
.st2-ruler .today span{position:absolute;top:-20px;left:50%;transform:translateX(-50%);font:600 11.5px/1 var(--body);color:var(--fg);white-space:nowrap}
.st2-ruler .dot{all:unset;position:absolute;top:50%;width:22px;height:22px;border-radius:50%;transform:translate(-50%,-50%);background:var(--panel);border:2px solid var(--dc);cursor:pointer;display:grid;place-items:center;font:700 11px/1 var(--body);color:var(--fg);transition:transform .15s}
.st2-ruler .dot:hover{transform:translate(-50%,-50%) scale(1.1)}
.st2-ruler .dot:focus-visible{outline:2px solid var(--fg);outline-offset:2px}
.st2-objs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.st2-obj{padding:20px 22px;display:flex;flex-direction:column;gap:12px;min-width:0;border-right:1px solid var(--line);border-bottom:1px solid var(--line);margin:0 -1px -1px 0}
.st2-obj .top{display:flex;gap:14px;align-items:flex-start}
.st2-obj .ring{flex:none;position:relative;width:64px;height:64px}
.st2-obj .ring svg{width:64px;height:64px;transform:rotate(-90deg)}
.st2-obj .ring svg circle:last-child{stroke-linecap:butt;stroke:var(--fg)}
.st2-obj .ring b{position:absolute;inset:0;display:grid;place-items:center;font:600 15px/1 var(--display);font-variant-numeric:tabular-nums}
.st2-obj .ar2{font:600 12px/1 var(--body);color:var(--muted)}
.st2-obj h3{font:600 16.5px/1.3 var(--display);margin:6px 0 8px}
.st2-obj .ft{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.st2-obj .ft div{padding:9px 0}.st2-obj .ft div+div{padding-left:12px;border-left:1px solid var(--line)}.st2-obj .ft span{display:block;font-size:12px;color:var(--muted)}.st2-obj .ft b{font:600 16px/1.2 var(--display);font-variant-numeric:tabular-nums}
.st2-obj .why{all:unset;cursor:pointer;display:flex;align-items:center;gap:6px;font:600 13px/1.2 var(--body);color:var(--fg);margin-top:auto}
.st2-obj .why:focus-visible{outline:2px solid var(--bc)}
.st2-obj .why svg{transition:transform .2s;width:16px;height:16px}.st2-obj .why[aria-expanded="true"] svg{transform:rotate(180deg)}
.st2-obj .whyb{font-size:13.5px;line-height:1.5;color:var(--muted);display:flex;flex-direction:column;gap:8px;padding:12px 14px;border-radius:8px;background:var(--inner)}
.st2-obj .whyb b{color:var(--fg)}
.st2-obj input[type=range]{width:100%;accent-color:var(--fg)}
.st2-plays{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}
@media(max-width:1100px){.st2-plays{grid-template-columns:repeat(2,minmax(0,1fr))}}
.st2-play{padding:22px;display:flex;flex-direction:column;gap:12px;min-width:0}
.st2-play+.st2-play{border-left:1px solid var(--line)}
.st2-play .no{font:600 13px/1 var(--body);color:var(--bc)}
.st2-play h3{font:600 17px/1.3 var(--display)}
.st2-play p{font-size:13.5px;line-height:1.5;color:var(--muted)}
.st2-play .why2{font-size:12.5px;color:var(--muted);line-height:1.45;margin-top:auto;padding-top:10px;border-top:1px solid var(--line)}
.st2-mt{display:flex;gap:2px}.st2-mt span{flex:1;text-align:center;padding:6px 0;font:600 11.5px/1 var(--body);text-transform:capitalize;border-bottom:2px solid color-mix(in srgb,var(--fg) 10%,transparent);color:var(--faint)}
.st2-mt span.on{border-color:var(--fg);color:var(--fg)}
.st2-tags{display:flex;gap:4px 12px;flex-wrap:wrap}.st2-tags span{font:500 12.5px/1.35 var(--body);color:var(--muted)}
.st2-map{display:grid;grid-template-columns:220px repeat(3,minmax(0,1fr));border:1px solid var(--line);border-radius:10px;overflow:hidden}
.st2-map>div{padding:12px 14px;border-bottom:1px solid var(--line);border-left:1px solid var(--line);font-size:13.5px;line-height:1.45;min-width:0}
.st2-map>div.h{background:var(--inner);font:600 12.5px/1 var(--body);text-transform:capitalize;display:flex;align-items:center;gap:8px}
.st2-map>div.h.now{color:var(--bc)}.st2-map>div.h.now:after{content:"· en curso";font-weight:500;color:var(--muted);text-transform:none}
.st2-map>div.rt{border-left:0;font-weight:600;display:flex;align-items:center;gap:9px}.st2-map>div.rt i{width:3px;height:16px;border-radius:2px;background:var(--ac);flex:none}
.st2-map>div.c.now{background:color-mix(in srgb,var(--bc) 4%,transparent)}
.st2-map>div:first-child{border-left:0}
.st2-score{width:100%;border-collapse:collapse}
.st2-score th{text-align:left;font:600 12px/1 var(--body);color:var(--muted);padding:0 10px 10px}
.st2-score td{padding:13px 10px;border-top:1px solid var(--line);font-size:14px;vertical-align:middle}
.st2-score td b{font:600 14.5px/1.2 var(--display)}
.st2-score .pb{display:flex;align-items:center;gap:10px;min-width:180px}.st2-score .pb>span{flex:1;height:6px;border-radius:3px;background:color-mix(in srgb,var(--fg) 8%,transparent);position:relative}
.st2-score .pb>span i{position:absolute;inset:0 auto 0 0;border-radius:3px;background:var(--fg);opacity:.75}
.st2-score .pb>span u{position:absolute;top:-5px;bottom:-5px;width:2px;background:var(--bc)}
.st2-avoid{display:flex;flex-direction:column}.st2-avoid span{display:flex;gap:10px;align-items:center;padding:11px 0;border-top:1px solid var(--line);font-size:14px}.st2-avoid .pi{color:var(--bad);width:15px;height:15px}
.st2-geo>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;font:600 16px/1.2 var(--display)}
.st2-geo>summary::-webkit-details-marker{display:none}
.st2-geo>summary .pi{color:var(--muted)}.st2-geo[open]>summary{margin-bottom:14px}

/* ---------- Audiencia ---------- */
.au-mix{display:flex;flex-direction:column;gap:12px}
.au-mix .rw{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center;font-size:12.5px;color:var(--muted);font-weight:600}
.au-mix .st{display:flex;height:28px;gap:2px}
.au-mix .st i{display:flex;align-items:center;justify-content:center;border-radius:2px;font:600 12px/1 var(--body);font-style:normal;color:#fff;min-width:0;overflow:hidden;white-space:nowrap}
.au-people{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:0;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel)}
@media(max-width:900px){.au-people{grid-template-columns:1fr}}
.au-card{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:3px 14px;align-items:center;padding:16px 18px;border-bottom:2px solid transparent;transition:background .2s}
.au-card+.au-card{border-left:1px solid var(--line)}
.au-card:hover{background:color-mix(in srgb,var(--fg) 2.5%,transparent)}
.au-card[aria-pressed="true"]{border-bottom-color:var(--fg);background:var(--inner)}
.au-card:focus-visible{outline:2px solid var(--bc);outline-offset:-2px}
.au-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font:600 14.5px/1 var(--display);color:var(--fg);background:var(--inner);border:1px solid var(--line);grid-row:span 2}
.au-card[aria-pressed="true"] .au-av{background:var(--panel)}
.au-card b{font:600 15.5px/1.2 var(--display);align-self:end}.au-card .rl{font-size:12.5px;color:var(--muted);line-height:1.3;align-self:start}
.au-card .sh{grid-row:1/span 2;grid-column:3;text-align:right}.au-card .sh b{display:block;font-size:22px;font-variant-numeric:tabular-nums}.au-card .sh span{font-size:12px;color:var(--muted)}
.au-det{display:grid;grid-template-columns:minmax(240px,.85fr) minmax(0,1.3fr) minmax(250px,1fr);gap:30px}
@media(max-width:1150px){.au-det{grid-template-columns:1fr 1fr}.au-det>:first-child{grid-column:1/-1}}
.au-who{display:flex;flex-direction:column;gap:14px}
.au-who .q{font:500 20px/1.4 var(--display);letter-spacing:-.01em;position:relative;padding-top:30px}
.au-who .q .pi{position:absolute;top:0;left:0;width:22px;height:22px;color:var(--muted)}
.au-who .meta{display:flex;flex-direction:column;gap:0}
.au-who .meta span{font-size:13.5px;padding:8px 0;border-top:1px solid var(--line)}
.au-trig{padding:14px 16px;border-radius:8px;background:var(--inner);border-left:2px solid var(--bc);font-size:14px;line-height:1.5}
.au-trig b{display:flex;gap:6px;align-items:center;color:var(--fg);font-size:12.5px;margin-bottom:4px}
.au-trig b .pi{display:none}
.au-mo{display:grid;grid-template-columns:minmax(0,1fr) 1px minmax(0,1fr);gap:0 16px}
.au-mo .axis{background:var(--line);grid-column:2;grid-row:1/span 20}
.au-mo .colh{font:600 12px/1 var(--body);text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px;color:var(--muted)}
.au-mo .colh.l{text-align:right;grid-column:1}.au-mo .colh.r{grid-column:3}
.au-o,.au-m{all:unset;box-sizing:border-box;display:flex;flex-direction:column;gap:6px;padding:8px 0;font-size:13.5px;line-height:1.35;min-width:0}
.au-o{grid-column:1;align-items:flex-end;text-align:right;cursor:pointer}.au-m{grid-column:3}.au-mo .sp1{grid-column:1}.au-mo .sp3{grid-column:3}
.au-o:focus-visible{outline:2px solid var(--fg);outline-offset:2px;border-radius:4px}
.au-o i,.au-m i{display:block;height:5px;border-radius:2px}
.au-o i{background:color-mix(in srgb,var(--bad) 45%,transparent)}.au-m i{background:color-mix(in srgb,var(--c3) 80%,transparent)}
.au-o[aria-pressed="true"]{font-weight:700}.au-o[aria-pressed="true"] i{background:var(--bad)}
.au-o .tap{font-size:12px;color:var(--muted);font-weight:500}
.au-ans{margin-top:14px;padding:14px 16px;border-radius:8px;background:var(--inner);font-size:14px;line-height:1.5;border-left:2px solid var(--fg)}
.au-ans b{display:block;font-size:12.5px;color:var(--muted);margin-bottom:4px}
.au-bars{display:flex;flex-direction:column;gap:10px}
.au-bar{display:grid;grid-template-columns:86px minmax(0,1fr) 40px;gap:10px;align-items:center;font-size:13px}
.au-bar>span{height:6px;border-radius:2px;background:color-mix(in srgb,var(--fg) 7%,transparent);overflow:hidden}.au-bar>span i{display:block;height:100%;border-radius:2px;background:var(--c1)!important}
.au-bar>em{font-style:normal;font-weight:600}
.au-bar b{text-align:right;font-variant-numeric:tabular-nums}
.au-cont{display:flex;flex-direction:column}
.au-ct{padding:10px 0;border-top:1px solid var(--line);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px}
.au-ct b{font-size:13.5px}.au-ct em{font-style:normal;font:600 14px/1 var(--display);align-self:center;grid-row:span 2;grid-column:2;font-variant-numeric:tabular-nums}
.au-ct span{font-size:12.5px;color:var(--muted)}
.au-heat{display:grid;gap:2px;font-size:12.5px}
.au-heat .hh{font:600 12px/1.2 var(--body);color:var(--muted);text-align:center;padding:4px}
.au-heat .rh{font-weight:600;display:flex;align-items:center;gap:8px;padding-right:6px}.au-heat .rh i{display:none}
.au-heat .hc{border-radius:3px;min-height:38px;display:grid;place-items:center;font:600 12.5px/1 var(--body);font-variant-numeric:tabular-nums}
.au-segs{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.au-seg{padding:20px;display:flex;flex-direction:column;gap:10px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);margin:0 -1px -1px 0}
.au-seg h3{font:600 16px/1.25 var(--display);display:flex;gap:9px;align-items:center}.au-seg h3:before{content:"";width:10px;height:10px;border-radius:2px;background:var(--sc);flex:none}
.au-seg p{font-size:13.5px;color:var(--muted);line-height:1.5}
.au-seg .nf{display:grid;grid-template-columns:50px minmax(0,1fr) 38px;gap:8px;align-items:center;font-size:12.5px;color:var(--muted)}
.au-seg .nf>span{height:5px;border-radius:2px;background:color-mix(in srgb,var(--fg) 7%,transparent);overflow:hidden}.au-seg .nf i{display:block;height:100%;background:var(--sc)}
.au-seg .nf.f i{background:repeating-linear-gradient(-45deg,var(--sc) 0 3px,color-mix(in srgb,var(--sc) 40%,transparent) 3px 6px)}
.au-seg .nf b{color:var(--fg);text-align:right;font-variant-numeric:tabular-nums}
.au-seg .ap{font-size:13px;padding-top:10px;border-top:1px solid var(--line);margin-top:auto}
.au-story{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;margin-top:8px;border:1px solid var(--line);border-radius:10px;overflow:hidden}
.au-story>div{display:flex;flex-direction:column;gap:8px;padding:18px}
.au-story>div+div{border-left:1px solid var(--line)}
.au-story .k{font:600 12px/1 var(--body);color:var(--bc)}
.au-story b{font:600 14px/1.25 var(--display)}
.au-story p{font-size:13.5px;line-height:1.5;color:var(--muted)}
@media(max-width:900px){.au-story{grid-template-columns:1fr}.au-story>div+div{border-left:0;border-top:1px solid var(--line)}}
.au-ctx{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
.au-ctx .field{flex:1 1 320px}
.au-li{padding:14px 0;border-top:1px solid var(--line)}.au-li b{font:600 15px/1.25 var(--display)}.au-li p{font-size:13.5px;margin-top:4px;line-height:1.5}
`;
  document.head.appendChild(st);
}

function boot(){css();tipInit()}
/* la entrada animada solo corre al abrir la vista, no en cada clic */
function anim(k){const key=k+"|"+(S.cid||"");if(window.__plxLast===key)return "";window.__plxLast=key;return " anim"}

/* encabezado común, igual que el resto de vistas */
const greet=(title,sub,right)=>`<section class="greet"><div class="hello"><h1>${esc(title)}</h1><p class="sub">${sub}</p></div>${right||""}</section>`;
const kpi=(l,v)=>`<div class="kpi"><span class="lbl">${esc(l)}</span><span class="num">${v}</span></div>`;
/* encabezado de sección tipo informe: número, nombre, título y una frase */
const sh=(num,ey,h2,p,extra)=>`<div class="bh"><div><span class="ey">${num?`<b>${num}</b>`:""}${ey}</span><h2>${h2}</h2>${p?`<p>${p}</p>`:""}</div>${extra||""}</div>`;
const bh=(icon,ey,h2,p,extra)=>sh("",ey,h2,p,extra);

/* ======================================================================
   PLAN 2027 · se lee como un informe: resumen ejecutivo, 01 metas, 02 hoja de ruta, 03 presupuesto, 04 medición
   ====================================================================== */
const LANES=[["eventos","Eventos y stands","var(--c2)"],["premios","Premiaciones","var(--c2)"],["gremiales","Gremiales","var(--c4)"],["pauta","Pauta","var(--c1)"],["contenido","Contenido","var(--c3)"]];
const laneOf=t=>t==="stand"||t==="networking"?"eventos":t==="premio"?"premios":t==="gremial"?"gremiales":t==="pauta"?"pauta":"contenido";
const TYPEL={stand:"Evento con stand",networking:"Networking",premio:"Premiación",gremial:"Gremial",pauta:"Pauta",email:"Email",contenido:"Contenido"};
const BCH=[["pauta","Pauta digital","var(--c1)"],["eventos","Eventos, stands y premios","var(--c2)"],["contenido","Contenido y producción","var(--c3)"],["gremiales","Gremiales","var(--c4)"],["herramientas","Herramientas","var(--c6)"],["reserva","Reserva","var(--c7)"]];
/* «Marcas activas…» → «marca nueva»; «Suscriptores…» → «suscriptor nuevo» */
const noun1=l=>{let w=String(l).trim().split(/\s+/)[0].toLowerCase();w=/(or|ón|al|ar)es$/.test(w)?w.slice(0,-2):w.replace(/s$/,"");return w+(/a$/.test(w)?" nueva":" nuevo")};
const andJoin=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];

/* encabezado numerado: con el tablero (window.TB) toma el estilo de Métricas por red */
const sh2=(num,ey,h2,p,extra)=>window.TB?`<div class="tb-phd"><span class="n">${num}</span><div class="t"><span class="tb-ey" style="display:block;margin-bottom:4px">${ey}</span><h2>${h2}</h2>${p?`<p>${p}</p>`:""}</div>${extra||""}</div>`:sh(num,ey,h2,p,extra);
function p27Load(c){
  const st=S._pl27;if(st&&st.cid===c.id)return st;
  const o={cid:c.id,loaded:false,data:null};S._pl27=o;
  const done=()=>{o.loaded=true;if(S._pl27===o&&S.view==="plan")render()};
  try{S.db.doc(`clients/${c.id}/docs/plan27data`).get().then(d=>{o.data=d.exists?d.data():null;done()}).catch(done)}catch(e){o.loaded=true}
  return o;
}
/* sin datos estructurados: se arma con el texto del equipo, la estrategia y los números de la marca */
function p27Derive(c,txt){
  const items=[],allYear=[];
  try{plan27Parse(txt).forEach(s=>{const t=(s.title||"").toLowerCase();
    s.items.forEach(x=>{const ty=/premi/.test(t)?"premio":/gremi/.test(t)?"gremial":/pauta/.test(t)?"pauta":/email|correo/.test(t)?"email":/event|feria|congreso/.test(t)?(/stand/i.test(x.text)?"stand":"networking"):"contenido";
      const it={m:x.month,type:ty,title:x.name,mode:x.meta&&!/todo el a/i.test(x.meta)?x.meta:"",cost:0,why:x.text,kpi:x.how||""};if(x.month>=0)items.push(it);else allYear.push(it)})})}catch(e){}
  const goals=L(S.strategy?.strategies).map(x=>{const b=N(x.baseline),t=N(x.target);const u=/\$/.test(x.target)?"$":/Q/.test(x.target)?"Q":/%/.test(x.target)?"%":"";return {label:x.kpi||x.title,unit:u,base:b,target:t,plan:[1,2,3,4].map(i=>Math.round((b+(t-b)*i/4)*10)/10),proj:null}}).filter(g=>g.target>0&&g.target!==g.base).slice(0,4);
  let budget=null;const f=typeof finOf==="function"?finOf():null;
  if(f&&f.revenue>0){const y=f.revenue*(f.mktPct??8)/100;const tot=Object.values(f.alloc).reduce((a,b)=>a+(+b||0),0)||1;const sh=k=>Math.round(y*(+f.alloc[k]||0)/tot/12);
    budget={pauta:Array(12).fill(sh("ads")),eventos:Array(12).fill(sh("events")),contenido:Array(12).fill(sh("content")),gremiales:Array(12).fill(sh("assoc")),email:Array(12).fill(0),herramientas:Array(12).fill(sh("tools")),reserva:Array(12).fill(sh("other"))}}
  return {year:2027,currency:f?.currency||"GTQ",headline:"",goals,quarters:[],items,allYear,budget,measures:[],derived:true};
}
const DEF_MEASURES=[{kpi:"Leads calificados",how:"Contactos que pasan a Oportunidades",freq:"Cada semana",target:"Según la meta del mes"},{kpi:"Costo por lead",how:"Gasto de pauta ÷ leads",freq:"Cada semana",target:"Bajar mes a mes"},{kpi:"Ventas nuevas",how:"Oportunidades ganadas",freq:"Cada mes",target:"La meta del trimestre"},{kpi:"Retorno de cada evento",how:"Ventas del evento ÷ lo invertido",freq:"Al mes del evento",target:"3 veces lo invertido"}];

/* números del plan que usan todas las secciones (así cada parte cuenta la misma historia) */
function p27Calc(P){
  /* la agencia no hace email marketing: esas acciones y su presupuesto no se muestran */
  const items=L(P.items).filter(i=>i.type!=="email"),cur=P.currency||"GTQ";
  const rows=P.budget?BCH.map(([k,l,col])=>({k,l,col,m:[...Array(12).keys()].map(i=>+L(P.budget[k])[i]||0)})).map(r=>({...r,t:r.m.reduce((a,b)=>a+b,0)})).filter(r=>r.t>0):[];
  const mt=[...Array(12).keys()].map(m=>rows.length?rows.reduce((a,r)=>a+r.m[m],0):items.filter(i=>i.m===m).reduce((a,i)=>a+(+i.cost||0),0));
  const total=mt.reduce((a,b)=>a+b,0);
  const qt=[0,1,2,3].map(q=>mt.slice(q*3,q*3+3).reduce((a,b)=>a+b,0));
  const peak=[...mt.keys()].sort((a,b)=>mt[b]-mt[a])[0];
  const goals=L(P.goals).map(g=>{const pj=g.proj?L(g.proj).slice(-1)[0]:null;const r=pj==null?null:(g.target>g.base?(pj-g.base)/((g.target-g.base)||1):1);
    const st=r==null?["Repartida por trimestre","var(--faint)","none"]:r>=.97?["Se cumple","var(--ok)","ok"]:r>=.85?["Cerca de la meta","var(--warn)","mid"]:["En riesgo","var(--bad)","bad"];return {...g,pj,st}});
  return {items,cur,rows,mt,total,qt,peak,goals};
}

viewPlan27=function(c){
  boot();const an=anim("plan");
  const t=(S.ofTasks||[]).find(x=>x.id==="plan2027")||null;
  let txt=(t&&t.out)||(S.plan27&&S.plan27.out)||"";const adm=ofAdm();
  if(!adm)txt=txt.split(/\n\s*#{1,4}\s*Para tu revisi[oó]n/i)[0].replace(/\n\s*Cambios aplicados:[^\n]*$/i,"");
  const stt=t?t.st:(S.plan27&&S.plan27.out?"aprobado":""),lab={trabajando:"En preparación",cambios:"Con cambios pedidos",revisar:"Listo para que lo revises",aprobado:"Aprobado"}[stt]||"";
  const ld=p27Load(c);
  const P=ld.data||(ld.loaded?p27Derive(c,txt):null);
  const right=`<div class="row" style="align-items:center;gap:12px;position:relative">${t?`<span class="pill" style="--pc:${stt==="aprobado"?"var(--ok)":stt==="revisar"?"var(--warn)":"var(--faint)"}">${esc(lab)}</span>${stt==="revisar"?`<button class="btn ok" data-act="ofApprove" data-id="plan2027">Aprobar</button><button class="btn" data-act="ofOpen" data-id="plan2027">Pedir cambios</button>`:""}`:""}${txt&&P?`<button class="btn" data-act="p27Toggle">${S.p27Text?"Ver como informe":"Texto del equipo"}</button>`:""}</div>`;
  const head=greet("Plan 2027",`El plan de crecimiento de ${esc(c.name)} para todo el año: metas, hoja de ruta, presupuesto y cómo se mide.`,right);
  if(S.p27Text&&txt)return head+`<div class="plx${an}"><section class="dash" style="${cvars(c)};--c2:var(--c)">${ofMd(txt)}</section></div>${ofSheet(c)}`;
  if(!P)return head+`<div class="plx${an}"><div class="box"><div class="thinkrow thinking">${loopSvg()} Cargando el plan…</div></div></div>`;
  const K=p27Calc(P);
  const empty=!K.items.length&&!L(P.allYear).length&&!K.goals.length;
  if(empty)return head+`<div class="plx${window.TB?" tb":""}${an}">${window.TB?p27Hero(c,P,K,txt):p27Exec(c,P,K,txt)}${p27Road(c,P,K)}</div>${ofSheet(c)}`;
  const note=stt==="revisar"?`<div class="pl-verdict" style="--vc:var(--warn);margin:0">${si("flag")}<span><b>Borrador para tu revisión.</b> Revísalo y apruébalo, o pide cambios y el equipo lo rehace esta madrugada.</span></div>`:"";
  const top=window.TB?p27Hero(c,P,K,txt):p27Exec(c,P,K,txt);
  return head+`<div class="plx${window.TB?" tb":""}${an}">${note}${top}${K.goals.length?p27Goals(c,P,K):""}${p27Road(c,P,K)}${P.budget?p27Budget(c,P,K):p27NoBudget()}${p27Measure(c,P,K)}
   <div class="pl-foot"><span>${P.derived?"Armado con el texto del equipo, la estrategia y los números de la marca.":`Actualizado ${esc(fmtTs(P.updatedAt||Date.now()))}. El sistema recalcula la proyección cada semana.`}</span></div></div>${ofSheet(c)}`;
};

/* ---------- encabezado del plan del año con el estilo de Métricas por red ---------- */
function p27Hero(c,P,K,txt){const X=window.TB,g=K.goals,cur=K.cur,qs=L(P.quarters),yr=+(P.year||2027),now=new Date();
  const y0=new Date(yr,0,1),y1=new Date(yr+1,0,1),fut=now<y0,el=fut?0:Math.min(1,(now-y0)/(y1-y0));
  const pr=g.filter(x=>x.pj!=null);const avg=pr.length?Math.round(pr.reduce((a,x)=>a+Math.max(0,Math.min(100,(x.pj-x.base)/((x.target-x.base)||1)*100)),0)/pr.length):0;
  const g0=g[0];const lead=P.headline||(g0?`La meta principal de ${yr} es pasar de ${fu(g0.base,g0.unit)} a ${fu(g0.target,g0.unit)} en ${String(g0.label).toLowerCase()}.`:`El plan de ${c.name} para ${yr}.`);
  const days=Math.ceil((y0-now)/864e5);
  const tiles=[g0?[g0.label,esc(fu(g0.target,g0.unit)),"meta a diciembre"]:null,K.total?["Inversión del año",esc(fmk(K.total,cur)),fmk(K.total/12,cur)+" al mes"]:["Inversión del año","—","falta la facturación"],["Acciones",String(K.items.length),qs.length?"en "+qs.length+" etapas":"en 12 meses"],fut?["Empieza en",days+"<small>días</small>","el 1 de enero"]:["Mes",cap(MES[now.getMonth()]),"del plan"]].filter(Boolean);
  const hero=X.hero({p:avg,t:Math.round(el*100),label:pr.length?"de las metas al ritmo de hoy":"del año",ey:yr+" · plan del año",lead,notes:[["El camino:",qs.length?qs.map((q,i)=>"T"+(i+1)+" "+String(q.theme).toLowerCase()).join(" · "):""],["Para medir:",(L(P.measures).length||DEF_MEASURES.length)+" indicadores revisados con datos reales"]],tiles});
  const nav=X.parts({ey:"Qué lleva el plan del año",title:"Las 4 partes del plan "+yr,sub:"Hacia dónde vamos, cómo llegamos mes a mes, con cuánto dinero y cómo sabremos si funciona. Toca una para ir a ella.",
    items:[{id:"pl-metas",t:"Metas del año",d:"Punto de partida, meta por trimestre y proyección",ok:g.length>0},{id:"pl-ano",t:"Hoja de ruta",d:"Qué se hace cada mes: eventos, pauta, contenido",ok:K.items.length>0},{id:"pl-dinero",t:"Presupuesto",d:"Cuánto va a cada canal y cada mes",ok:!!P.budget},{id:"pl-medir",t:"Medición",d:"Indicadores y reglas de revisión",ok:true}]});
  return hero+nav}
/* ---------- resumen ejecutivo ---------- */
function p27Exec(c,P,K,txt){
  const g=K.goals,cur=K.cur,qs=L(P.quarters);
  const line=P.headline||(g[0]?`La meta principal de ${P.year||2027} es pasar de ${fu(g[0].base,g[0].unit)} a ${fu(g[0].target,g[0].unit)} en ${String(g[0].label).toLowerCase()}.`:(txt?`El equipo armó el plan de ${c.name} para ${P.year||2027}. Abajo está, mes a mes.`:`El plan de ${c.name} para ${P.year||2027} todavía se está armando.`));
  const keys=[];
  if(g.length)keys.push(["La meta",andJoin(g.slice(0,2).map(x=>`pasar de ${fu(x.base,x.unit)} a ${fu(x.target,x.unit)} en ${String(x.label).toLowerCase()}`)).replace(/^./,m=>m.toUpperCase())+"."]);
  if(qs.length)keys.push(["El camino",`${qs.length===4?"Cuatro etapas":qs.length+" etapas"}: ${andJoin(qs.map((q,i)=>`T${i+1}, ${String(q.theme).toLowerCase()}`))}. Son ${K.items.length} acciones en el año.`]);
  else if(K.items.length)keys.push(["El camino",`${K.items.length} acciones repartidas en los 12 meses.`]);
  if(K.total)keys.push(["La inversión",`${fm(K.total,cur)} en el año${K.rows[0]?`; el ${Math.round([...K.rows].sort((a,b)=>b.t-a.t)[0].t/K.total*100)} % va a ${[...K.rows].sort((a,b)=>b.t-a.t)[0].l.toLowerCase()}`:""}. ${cap(MES[K.peak])} es el mes de más inversión.`]);
  const risk=g.filter(x=>x.st[2]==="bad"||x.st[2]==="mid");
  keys.push(["Cómo se controla",`${(L(P.measures).length||DEF_MEASURES.length)} indicadores revisados con datos reales.${risk.length?` Hoy ${risk.length===1?"una meta necesita":risk.length+" metas necesitan"} atención: ${andJoin(risk.map(x=>String(x.label).toLowerCase()))}.`:g.some(x=>x.pj!=null)?" Al ritmo de hoy, todas las metas se cumplen.":""}`]);
  const g0=g[0];const perNew=g0&&K.total&&!g0.unit&&!P.noPer&&g0.target>g0.base?K.total/(g0.target-g0.base):0;
  const figs=[
    g0?[g0.label,fu(g0.target,g0.unit),`Meta a diciembre · hoy ${fu(g0.base,g0.unit)}`,true]:null,
    K.total?["Inversión del año",fmk(K.total,cur),`${fmk(K.total/12,cur)} al mes en promedio`]:null,
    K.items.length?["Acciones del año",String(K.items.length),qs.length?`En ${qs.length} trimestres con un tema cada uno`:"Repartidas en 12 meses"]:null,
    perNew?[`Inversión por ${noun1(g0.label)}`,fmk(perNew,cur),"Inversión del año entre lo que falta para la meta"]:(g[1]?[g[1].label,fu(g[1].target,g[1].unit),`Meta a diciembre · hoy ${fu(g[1].base,g[1].unit)}`]:null)
  ].filter(Boolean).slice(0,4);
  const toc=[["pl-metas","01","Metas"],["pl-ano","02","Hoja de ruta"],["pl-dinero","03","Presupuesto"],["pl-medir","04","Medición"]].filter(x=>x[0]!=="pl-metas"||g.length);
  return `<section class="box p7-exec rise"><div class="main"><span class="ey"><b>${P.year||2027}</b>Resumen ejecutivo</span><p class="head">${esc(line)}</p>
    <ol class="p7-keys">${keys.map(k=>`<li><b>${esc(k[0])}</b><span>${esc(k[1])}</span></li>`).join("")}</ol></div>
   <aside class="p7-fig" aria-label="El plan en cifras">${figs.map(f=>`<div><span class="k">${esc(f[0])}</span><span class="v ${f[3]?"ac":""}">${esc(f[1])}</span><span class="s">${esc(f[2])}</span></div>`).join("")}
    <div class="toc"><span class="k" style="padding:0 10px 4px">Contenido del plan</span><nav class="p7-toc" aria-label="Partes del plan">${toc.map(x=>`<button data-act="plGo" data-v="${x[0]}"><em>${x[1]}</em>${x[2]}</button>`).join("")}</nav></div></aside></section>`;
}

/* ---------- 01 metas ---------- */
function p27Goals(c,P,K){
  const gs=K.goals;const sel=Math.min(+(S.plG||0),gs.length-1);const g=gs[sel];const hasPj=gs.some(x=>x.pj!=null);
  const table=`<div style="overflow-x:auto"><table class="p7-gt"><thead><tr><th>Meta</th><th>Hoy</th><th>T1</th><th>T2</th><th>T3</th><th>Meta a diciembre</th>${hasPj?`<th>Al ritmo de hoy</th><th style="text-align:left">Estado</th>`:""}</tr></thead><tbody>
   ${gs.map((x,i)=>{const span=(x.target-x.base)||1;const w=x.pj!=null?Math.max(0,Math.min(100,(x.pj-x.base)/span*100)):0;
     return `<tr class="${i===sel?"on":""}" data-act="plGoal" data-v="${i}"><td class="lab"><button data-act="plGoal" data-v="${i}" aria-pressed="${i===sel}">${esc(x.label)}</button></td><td>${esc(fu(x.base,x.unit))}</td>${[0,1,2].map(q=>`<td class="q">${esc(fu(L(x.plan)[q]??"",x.unit))}</td>`).join("")}<td class="tg">${esc(fu(x.target,x.unit))}</td>
      ${hasPj?`<td class="pj"><span class="bul" data-tip="${tip(`<b>${esc(x.label)}</b>Al ritmo de hoy: ${esc(fu(x.pj??x.base,x.unit))} de ${esc(fu(x.target,x.unit))}`)}"><i style="width:${w}%"></i><u></u></span><b>${x.pj!=null?esc(fu(x.pj,x.unit)):"—"}</b></td><td style="text-align:left"><span class="pill2" style="--pc:${x.st[1]}"><i></i>${esc(x.st[0])}</span></td>`:""}</tr>`}).join("")}</tbody></table></div>`;
  /* curva de la meta elegida: meta por trimestre contra lo que proyecta el sistema */
  const W=640,H=250,pl=58,pr=128,pt=22,pb=32;const xs=["Hoy","T1","T2","T3","T4"];const X=i=>pl+i*(W-pl-pr)/4;
  const pv=[g.base,...L(g.plan)],jv=g.proj?[g.base,...L(g.proj)]:null;const all=[...pv,...(jv||[])];const lo=Math.min(...all),hi=Math.max(...all);const pad=(hi-lo)*.12||1;const y0=Math.max(0,lo-pad),y1=hi+pad;const Y=v=>H-pb-(v-y0)/(y1-y0)*(H-pb-pt);
  const path=a=>a.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(v).toFixed(1)).join("");
  const ticks=[0,1,2,3].map(i=>y0+(y1-y0)*i/3);const tl=v=>g.unit==="$"||g.unit==="Q"?fmk(v,g.unit==="$"?"USD":"GTQ"):fu(Math.round(v),g.unit);
  const close=jv&&Math.abs(Y(jv[4])-Y(pv[4]))<20;
  const svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Meta y proyección de ${esc(g.label)}">${ticks.map(v=>`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${pl-10}" y="${Y(v)+4}" text-anchor="end">${esc(tl(v))}</text>`).join("")}
    ${xs.map((x,i)=>`<text class="ax" x="${X(i)}" y="${H-10}" text-anchor="middle">${x}</text>`).join("")}
    ${jv?`<path d="${path(jv)}" fill="none" style="stroke:var(--fg)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`:""}
    <path d="${path(pv)}" fill="none" style="stroke:var(--bc)" stroke-width="2" stroke-dasharray="6 5" stroke-linecap="round"/>
    ${jv?jv.map((v,i)=>i?`<circle cx="${X(i)}" cy="${Y(v)}" r="4" style="fill:var(--fg)"/>`:"").join(""):""}
    ${pv.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="5" style="fill:var(--panel);stroke:var(--bc)" stroke-width="2"/>`).join("")}
    ${pv.map((v,i)=>`<rect x="${X(i)-24}" y="${pt}" width="48" height="${H-pb-pt}" fill="transparent" data-tip="${tip(`<b>${xs[i]}</b>Meta: ${esc(fu(v,g.unit))}${jv?"<br>Al ritmo de hoy: "+esc(fu(jv[i],g.unit)):""}`)}"/>`).join("")}
    <text class="vl" x="${X(4)+12}" y="${Y(pv[4])+(close?(Y(pv[4])<Y(jv[4])?-4:12):4)}" style="fill:var(--bc)">Meta ${esc(fu(pv[4],g.unit))}</text>
    ${jv?`<text class="vl" x="${X(4)+12}" y="${Y(jv[4])+(close?(Y(jv[4])<=Y(pv[4])?-4:12):4)}">Al ritmo de hoy ${esc(fu(jv[4],g.unit))}</text>`:""}</svg>`;
  const gap=g.pj!=null?g.target-g.pj:0;
  const side=`<div><h3>${esc(g.label)}</h3><p class="muted" style="font-size:13.5px;line-height:1.5">${g.pj==null?"La meta se repartió en partes iguales por trimestre. Cuando haya datos reales, aquí aparece la proyección.":gap>0?`Al ritmo de hoy faltarían ${esc(fu(gap,g.unit))} para la meta. Lo que cierra la diferencia está en la hoja de ruta: los eventos con stand y la temporada fuerte de pauta.`:"Al ritmo de hoy la meta se cumple. El sistema avisa si un trimestre queda debajo de la línea."}</p>
   <div class="p7-nums" style="margin-top:10px"><div><span>Punto de partida</span><b>${esc(fu(g.base,g.unit))}</b></div><div><span>Meta a diciembre</span><b style="color:var(--bc)">${esc(fu(g.target,g.unit))}</b></div>${g.pj!=null?`<div><span>Al ritmo de hoy</span><b>${esc(fu(g.pj,g.unit))}</b></div><div><span>Diferencia</span><b style="color:${gap>0?g.st[1]:"var(--ok)"}">${gap>0?"−"+esc(fu(gap,g.unit)):"Se cumple"}</b></div>`:""}</div></div>`;
  const risk=gs.filter(x=>x.st[2]==="bad"||x.st[2]==="mid");
  return `<section class="box rise tb-part" id="pl-metas">${sh2("01","Metas del año",gs.length===4?"Cuatro metas, repartidas por trimestre":"Las metas, repartidas por trimestre",`Cada meta tiene su punto de partida, lo que toca lograr cada trimestre y a dónde llegamos si seguimos al ritmo de hoy.${risk.length?` ${risk.length===1?"Una necesita":risk.length+" necesitan"} atención.`:""} Toca una meta para ver su curva.`)}
   ${table}<div class="p7-gsplit"><div class="p7-svg">${svg}<div class="lgd" style="margin-top:8px"><span><i style="background:var(--bc)"></i>Meta por trimestre</span>${g.proj?`<span><i style="background:var(--fg)"></i>Lo que proyecta el sistema con los datos de hoy</span>`:""}</div></div>${side}</div></section>`;
}

/* ---------- 02 hoja de ruta ---------- */
function p27Road(c,P,K){
  const q=S.plQ==null?"all":S.plQ;const months=q==="all"?[...Array(12).keys()]:[0,1,2].map(i=>(+q)*3+i);
  const items=K.items,cur=K.cur,mt=K.mt;const mx=Math.max(1,...mt);
  let sel=S.plM;if(sel==null||!months.includes(sel)){const now=new Date();sel=now.getFullYear()===P.year&&months.includes(now.getMonth())?now.getMonth():(months.find(m=>items.some(i=>i.m===m))??months[0])}
  const qs=L(P.quarters);const lanes=LANES.filter(l=>items.some(i=>laneOf(i.type)===l[0]));const showL=lanes.length?lanes:LANES.slice(0,3);const lastL=showL.length-1;
  const quarters=(q==="all"?[0,1,2,3]:[+q]).map(i=>`<button class="qh" data-act="plQ" data-v="${q==="all"?i:"all"}" data-tip="${tip(q==="all"?`<b>Ver solo el T${i+1}</b>${esc(fm(K.qt[i],cur))} · ${items.filter(x=>Math.floor(x.m/3)===i).length} acciones`:"<b>Volver a todo el año</b>")}"><b><em>T${i+1}</em>${qs[i]?esc(qs[i].theme):MESC[i*3]+" a "+MESC[i*3+2]}</b>${qs[i]&&qs[i].focus?`<span>${esc(qs[i].focus)}</span>`:""}</button>`).join("");
  const itBtn=(i,col,showM)=>`<button class="p7-it ${i.m===sel?"on":""}" style="--lc:${col}" data-act="plMonth" data-v="${i.m}" data-tip="${tip(`<b>${esc(i.title)}</b>${cap(MES[i.m])} · ${esc(TYPEL[i.type]||"")}${i.mode?" · "+esc(i.mode):""}${i.cost?"<br>"+esc(fm(i.cost,cur)):""}`)}">${showM?`<em>${MESC[i.m]}</em>`:""}<span>${esc(i.title)}</span></button>`;
  const mBtn=m=>`<button class="mh ${m===sel?"on":""}" data-act="plMonth" data-v="${m}" aria-pressed="${m===sel}" data-tip="${tip(`<b>${cap(MES[m])}</b>${esc(fm(mt[m],cur))} · ${items.filter(i=>i.m===m).length} acciones`)}"><b>${q==="all"?MESC[m]:MES[m]}</b><span class="bb"><i style="height:${Math.max(8,mt[m]/mx*100)}%"></i></span><small>${esc(fmk(mt[m],cur))}</small></button>`;
  /* todo el año: una columna por trimestre (se lee el título completo); un trimestre: una columna por mes */
  const cols=q==="all"?[0,1,2,3].map(i=>[i*3,i*3+1,i*3+2]):months.map(m=>[m]);
  const grid=`<div class="p7-gantt ${q==="all"?"y":"q"}" style="--cols:${cols.length}">
    <div class="c0" style="grid-row:span 2">Mes e inversión</div>${quarters.replace(/class="qh"/g,`class="qh" style="grid-column:span ${q==="all"?1:3}"`)}
    ${cols.map(ms=>`<div class="mhs">${ms.map(mBtn).join("")}</div>`).join("")}
    ${showL.map(([k,l,col],li)=>`<div class="ln ${li===lastL?"last":""}" style="--lc:${col}"><i></i>${l}</div>${cols.map(ms=>`<div class="cell ${ms.includes(sel)&&q!=="all"?"on":""} ${li===lastL?"last":""}">${items.filter(i=>ms.includes(i.m)&&laneOf(i.type)===k).map(i=>itBtn(i,col,q==="all")).join("")}</div>`).join("")}`).join("")}</div>`;
  const mi=items.filter(i=>i.m===sel);const qn=Math.floor(sel/3);const Q=qs[qn];
  const mb=K.rows.map(r=>[r.l,r.col,r.m[sel]]).filter(x=>x[2]>0);const tot=mt[sel];
  const detail=`<div class="p7-month" aria-live="polite"><div class="mm"><span class="ey"><b>${cap(MES[sel])} ${P.year||2027}</b>${Q?"T"+(qn+1)+" · "+esc(Q.theme):""}</span><h3>Qué se hace en ${MES[sel]}</h3>
     ${mi.length?`<table class="p7-acts"><thead><tr><th>Acción</th><th>Tipo</th><th>Cómo se mide</th><th class="r">Costo</th></tr></thead><tbody>${mi.map(i=>{const ln=LANES.find(l=>l[0]===laneOf(i.type));return `<tr><td style="--lc:${ln[2]}"><b><i></i>${esc(i.title)}</b><p>${i.mode?`${esc(i.mode)}. `:""}${esc(i.why||"")}</p></td><td class="ty">${esc(TYPEL[i.type]||ln[1])}</td><td>${esc(i.kpi||"—")}</td><td class="r" style="white-space:nowrap;font-weight:600">${i.cost?esc(fm(i.cost,cur)):"—"}</td></tr>`}).join("")}</tbody></table>`:`<p class="muted" style="margin-top:12px;font-size:14px">Este mes no hay acciones especiales; corren la pauta, el contenido y el correo de siempre.</p>`}</div>
     <div class="p7-mb"><span class="ey">Inversión del mes</span><span class="tot">${esc(fm(tot,cur))}</span>${mb.length?`<div class="p7-stack">${mb.map(x=>`<i style="width:${x[2]/tot*100}%;background:${x[1]}" data-tip="${tip(`<b>${esc(x[0])}</b>${esc(fm(x[2],cur))}`)}"></i>`).join("")}</div><div class="p7-leg">${mb.map(x=>`<div><i style="background:${x[1]}"></i>${esc(x[0])}<b>${esc(fm(x[2],cur))}</b></div>`).join("")}</div>`:`<p class="muted" style="font-size:13px">Suma de los costos de las acciones del mes.</p>`}</div></div>`;
  const ally=L(P.allYear).length?`<div class="p7-ally"><b>Todo el año:</b>${P.allYear.filter(i=>i.type!=="email").map(i=>{const ln=LANES.find(l=>l[0]===laneOf(i.type));return `<span style="--lc:${ln[2]}" data-tip="${tip(esc(i.why||i.title))}"><i></i>${esc(i.title)}</span>`}).join("")}</div>`:"";
  const seg=`<div class="seg" role="group" aria-label="Trimestre"><button data-act="plQ" data-v="all" aria-pressed="${q==="all"}">Todo el año</button>${[0,1,2,3].map(i=>`<button data-act="plQ" data-v="${i}" aria-pressed="${String(q)===String(i)}">T${i+1}</button>`).join("")}</div>`;
  return `<section class="box rise tb-part" id="pl-ano">${sh2("02","Hoja de ruta",qs.length?"El año en cuatro etapas":"El año, mes a mes",q==="all"?"Cada fila es un tipo de acción y cada columna un trimestre. Arriba, lo que se invierte cada mes. Toca un mes o una acción para ver el detalle.":"Cada fila es un tipo de acción y cada columna un mes. Toca un mes o una acción para ver el detalle.",seg)}
   ${ally}<div style="overflow-x:auto">${grid}</div>${detail}</section>`;
}

/* ---------- 03 presupuesto ---------- */
function p27Budget(c,P,K){
  const cur=K.cur,rows=[...K.rows].sort((a,b)=>b.t-a.t),total=K.total||1,mt=K.mt;
  const flat=Math.max(...mt)-Math.min(...mt)<1;const top=[...mt.keys()].sort((a,b)=>mt[b]-mt[a]).slice(0,3).sort((a,b)=>a-b);
  const sel=S.plM;const W=660,H=260,pl=50,pb=30,pt=12;const cw=(W-pl)/12;const mx=Math.max(...mt)*1.08||1;const Y=v=>H-pb-(v/mx)*(H-pb-pt);
  const ticks=[0,.25,.5,.75,1].map(f=>mx/1.08*f);const order=K.rows;
  const svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Inversión por mes y canal">${ticks.map(v=>`<line class="gl" x1="${pl}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${pl-8}" y="${Y(v)+4}" text-anchor="end">${esc(fmk(v,cur))}</text>`).join("")}
   ${mt.map((v,m)=>{let y0=H-pb;const x=pl+m*cw+cw*.22,w=cw*.56;return `<g class="col ${sel===m?"on":""}" data-act="plMonth" data-v="${m}" data-tip="${tip(`<b>${cap(MES[m])}: ${esc(fm(v,cur))}</b>${order.filter(r=>r.m[m]>0).map(r=>esc(r.l)+": "+esc(fmk(r.m[m],cur))).join("<br>")}`)}"><rect class="bgc" x="${pl+m*cw}" y="${pt}" width="${cw}" height="${H-pb-pt}" rx="4" fill="transparent"/>${order.map(r=>{const h=r.m[m]/mx*(H-pb-pt);if(h<=0)return "";y0-=h;return `<rect x="${x}" y="${(y0+1).toFixed(1)}" width="${w}" height="${Math.max(0,h-2).toFixed(1)}" rx="1.5" style="fill:${r.col}"/>`}).join("")}<text class="ax mlab" x="${pl+m*cw+cw/2}" y="${H-9}" text-anchor="middle">${MESC[m]}</text></g>`}).join("")}</svg>`;
  const qs=L(P.quarters);
  return `<section class="box rise tb-part" id="pl-dinero">${sh2("03","Presupuesto",`${esc(fm(K.total,cur))} para el año`,`El ${Math.round(rows[0].t/total*100)} % va a ${esc(rows[0].l.toLowerCase())}.${flat?"":` Los meses más fuertes son ${andJoin(top.map(m=>MES[m]))}, que coinciden con los eventos y la temporada de pauta de la hoja de ruta.`} Toca una columna para ver ese mes en la hoja de ruta.`)}
   <div class="p7-budget"><table class="p7-bt"><thead><tr><th>Canal</th><th>En el año</th><th>%</th></tr></thead><tbody>${rows.map(r=>`<tr><td><span class="nm"><i style="background:${r.col}"></i>${esc(r.l)}</span><span class="br"><i style="width:${r.t/rows[0].t*100}%;background:${r.col}"></i></span></td><td>${esc(fm(r.t,cur))}</td><td>${Math.round(r.t/total*100)} %</td></tr>`).join("")}</tbody>
    <tfoot><tr><td>Total</td><td>${esc(fm(K.total,cur))}</td><td>100 %</td></tr></tfoot></table>
   <div class="p7-cols p7-svg">${svg}<div class="p7-qsum">${K.qt.map((v,i)=>`<div><span>T${i+1}${qs[i]?" · "+esc(qs[i].theme):""}</span><b>${esc(fm(v,cur))}</b></div>`).join("")}</div></div></div></section>`;
}
function p27NoBudget(){return `<section class="box tb-part" id="pl-dinero">${sh2("03","Presupuesto","Falta la facturación para calcular el presupuesto","Con la facturación en Números e inversión, el sistema reparte la inversión del año por canal y por mes.",`<button class="btn" data-act="view" data-v="invest">Ir a Números e inversión</button>`)}</section>`}

/* ---------- 04 medición ---------- */
function p27Measure(c,P,K){
  const ms=L(P.measures).length?P.measures:DEF_MEASURES;const res=K.rows.find(r=>r.k==="reserva");
  return `<section class="box rise tb-part" id="pl-medir">${sh2("04","Medición","Cómo sabemos si el plan funciona","Cada indicador se revisa con datos reales y se compara contra la meta del mes. Si algo se separa, se corrige el mes siguiente, no al final del año.",`<button class="btn" data-act="view" data-v="track">Ver los indicadores ${si("arrow")}</button>`)}
   <div style="overflow-x:auto"><table class="p7-mt"><thead><tr><th>Indicador</th><th>Cómo se calcula</th><th>Meta</th><th>Cada cuánto se revisa</th></tr></thead><tbody>${ms.map(m=>`<tr><td><b>${esc(m.kpi)}</b></td><td>${esc(m.how||"")}</td><td class="m">${esc(m.target||"")}</td><td class="f">${esc(m.freq||"")}</td></tr>`).join("")}</tbody></table></div>
   <div class="p7-rules"><div><em>Regla 1</em><b>Revisión semanal</b>Cada lunes se comparan los indicadores contra la meta del mes y se ajusta la pauta.</div>
    <div><em>Regla 2</em><b>Mover la reserva</b>${res?`La reserva de ${esc(fm(res.t,K.cur))} se mueve al canal que mejor esté funcionando si un trimestre queda debajo de la meta.`:"Si un trimestre queda debajo de la meta, se mueve dinero al canal que mejor esté funcionando."}</div>
    <div><em>Regla 3</em><b>Cierre de trimestre</b>Al terminar cada trimestre se revisa el plan con la dirección y se aprueba el siguiente.</div></div></section>`;
}
A.plGo=b=>{const el=document.getElementById(b.dataset.v);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})};
A.plQ=b=>{S.plQ=b.dataset.v==="all"?"all":+b.dataset.v;S.plM=null;render()};
A.plMonth=b=>{S.plM=+b.dataset.v;if(S.plQ!=null&&S.plQ!=="all"&&Math.floor(S.plM/3)!==+S.plQ)S.plQ="all";const fromBudget=!!(b.closest&&b.closest(".p7-cols"));render();if(fromBudget){const el=document.querySelector(".p7-month");el&&el.scrollIntoView({behavior:"smooth",block:"center"})}};
A.plGoal=b=>{S.plG=+b.dataset.v;render()};
if(!A.p27Toggle)A.p27Toggle=()=>{S.p27Text=!S.p27Text;render()};

/* ======================================================================
   ESTRATEGIA DEL TRIMESTRE
   ====================================================================== */
function qElapsed(st){
  const now=new Date();const Q=quarterOf();
  /* trimestre que todavía no empieza (ej. la estrategia de T1 2027 armada en diciembre) */
  const fq=/T([1-4])\s*(\d{4})/.exec(String(st?.quarter||""));if(fq){const q0=new Date(+fq[2],(+fq[1]-1)*3,1);if(q0>now){const q1=new Date(q0.getFullYear(),q0.getMonth()+3,1);return {el:0,left:Math.ceil((q1-q0)/864e5),cm:-1,future:true,starts:Math.ceil((q0-now)/864e5)}}}
  const mi=MESC.indexOf(String((st?.months||[])[0]||"").toLowerCase());
  if(mi<0||(st?.quarter&&st.quarter!==Q.label)){const q0=new Date(now.getFullYear(),Math.floor(now.getMonth()/3)*3,1),q1=new Date(q0.getFullYear(),q0.getMonth()+3,1);return {el:(now-q0)/(q1-q0),left:Math.ceil((q1-now)/864e5),cm:now.getMonth()%3}}
  let q0=new Date(now.getFullYear(),mi,1);if(q0>now)q0=new Date(now.getFullYear()-1,mi,1);const q1=new Date(q0.getFullYear(),q0.getMonth()+3,1);
  return {el:Math.max(0,Math.min(1,(now-q0)/(q1-q0))),left:Math.max(0,Math.ceil((q1-now)/864e5)),cm:Math.max(0,Math.min(2,(now.getFullYear()-q0.getFullYear())*12+now.getMonth()-q0.getMonth()))};
}
const stState=(p,el)=>{const e=el*100;return p>=e-8?["Va bien","var(--ok)","ok"]:p>=e-25?["Va justo","var(--warn)","mid"]:["Atrasado","var(--bad)","late"]};
viewStrategy=function(c){
  boot();const an=anim("strategy");
  const X=window.TB;const st=S.strategy;const g=S.stratRun;const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const Q=st?.quarter?{label:st.quarter,months:st.months||quarterOf().months,range:st.range||""}:quarterOf();
  const list=L(st?.strategies);const T=qElapsed(st);
  const avg=list.length?Math.round(list.reduce((a,x)=>a+(Number(x.progress)||0),0)/list.length):0;
  const right=`${list.length&&!window.TB?kpi("Avance promedio",avg+"<small>%</small>")+kpi("Quedan",T.left+`<small>días</small>`):""}<button class="btn ${st?"":"ink"} lg" data-act="genStrat" ${ai&&!g.running?"":"disabled"}>${ic("spark")} ${st?"Rehacer con datos de hoy":"Generar estrategia"}</button>`;
  const head=greet("Estrategia del trimestre",`${esc(Q.label)}${Q.range?" · "+esc(Q.range):""} · Qué queremos lograr en ${esc(c.name)} este trimestre, por qué lo elegimos, cómo lo vamos a hacer y cómo lo medimos.`,right);
  const run=`${g.running?`<div class="thinkrow thinking">${loopSvg()} Cruzando ${S.trends.length} tendencias, ${S.comps.length} competidores, pipeline y campañas… <button class="btn sm" data-act="stopStrat">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  const geo=`<details class="box st2-geo"><summary>${si("eye")} Jugada extra: que la IA nos recomiende cuando el cliente pregunta</summary>${geoPlayPanel(c)}</details>`;
  if(!st)return head+run+`<div class="plx tb${an}">${emptyBox("Aún no hay estrategia para "+c.name,"Genérala con las tendencias, la competencia y los resultados que ya están cargados.")}${geo}</div>`;
  const rows=list.map((x,i)=>{const p=Math.max(0,Math.min(100,Number(x.progress)||0));return {...x,_i:i,p,s:stState(p,T.el),A:areaOf(x.area)}});
  const late=rows.filter(r=>r.s[2]==="late"),mid=rows.filter(r=>r.s[2]==="mid"),ok=rows.filter(r=>r.s[2]==="ok");
  const elp=Math.round(T.el*100);
  const verdict=T.future?`${Q.label} empieza en ${T.starts} ${T.starts===1?"día":"días"}. Son ${rows.length} objetivos; desde el primer día Brandloop mide cada uno contra su meta.`:`Ya pasó el ${elp} % del trimestre y el avance promedio es ${avg} %. ${ok.length} de ${rows.length} objetivos van bien${late.length?`; ${late.length===1?"el que necesita atención es":"necesitan atención"} ${andJoin(late.map(r=>"«"+r.title+"»"))}`:""}${mid.length?`; ${andJoin(mid.map(r=>"«"+r.title+"»"))} ${mid.length===1?"va":"van"} justo`:""}.`;
  const ruler=`<div class="st2-ruler" role="img" aria-label="Avance de cada objetivo comparado con el tiempo que ya pasó"><div class="bar"><span class="past" style="width:${elp}%"></span></div>
    ${(Q.months||[]).map((m,i)=>`<span class="mo" style="left:calc(14px + (100% - 28px)*${(i+.5)/3})">${esc(m)}</span>`).join("")}
    <div class="trk"><span class="today" style="left:${elp}%"><span>Hoy · ${elp} %</span></span>
    ${rows.map((r,k)=>{const ord=[...rows].sort((x,y)=>x.p-y.p).indexOf(r);const off=[0,-15,15,-30,30,-45,45][ord%7];return `<button class="dot" style="left:${r.p}%;--dc:${r.s[1]};top:calc(50% + ${off}px)" data-act="stOpen" data-v="${r._i}" data-tip="${tip(`<b>${esc(r.title)}</b>${r.p} % de avance · ${esc(r.s[0])}`)}" aria-label="${esc(r.title)}: ${r.p} %">${k+1}</button>`}).join("")}</div></div>`;
  const heroOld=`<section class="box hero one rise"><div><span class="ey">${si("target")} Cómo vamos</span><p class="lead">${esc(verdict)}</p>${st.positioning?`<p class="sub2"><b style="color:var(--fg)">Posicionamiento:</b> ${esc(st.positioning)}</p>`:""}</div><div>${ruler}<div class="lgd"><span><i style="background:var(--ok)"></i>Va bien</span><span><i style="background:var(--warn)"></i>Va justo</span><span><i style="background:var(--bad)"></i>Atrasado</span><span class="muted">Cada número es un objetivo; la raya rayada es el tiempo que ya pasó</span></div></div></section>`;
  const hero=window.TB?TB.hero({p:avg,t:elp,label:"avance promedio",ey:Q.label+" · cómo vamos",lead:verdict,notes:[["Posicionamiento:",st.positioning||""]],tiles:T.future?[["Objetivos",String(rows.length),"del trimestre"],["Campañas ancla",String(L(st.anchors).length),"planeadas"],["KPIs macro",String(L(st.board?.kpis).length),"en el tablero"],["Empieza en",T.starts+"<small>días</small>","el 1 de "+((Q.months||[])[0]||"")]]:[["Van bien",String(ok.length),"objetivos","ok"],["Van justo",String(mid.length),"objetivos","mid"],["Atrasados",String(late.length),"objetivos","late"],["Quedan",T.left+"<small>días</small>","del trimestre"]],extra:""}):heroOld;
  const open=S.stOpen;
  const ring=p=>{const r=31,C=2*Math.PI*r;return `<svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="${r}" fill="none" stroke="color-mix(in srgb,var(--fg) 9%,transparent)" stroke-width="7"/><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(p/100*C).toFixed(1)} ${C.toFixed(1)}"/></svg>`};
  const objs=`<section class="box rise${X?" tb-part":""}" id="st2-objs">${X?X.phead(2,"Objetivos SMART de "+Q.label,"Metas concretas de ventas, leads, tráfico o retención: cada una con su número de hoy, su meta al cierre y su avance. Toca «¿Por qué este objetivo?» para ver de dónde salió."):bh("flag","Objetivos",`Lo que queremos lograr en ${esc(Q.label)}`,"Cada objetivo tiene su número de hoy, su meta y su avance. Toca «¿Por qué este objetivo?» para ver de dónde salió y qué se hace cada mes.")}
   <div class="st2-objs">${rows.map((r,k)=>`<article class="st2-obj" id="st2-o${r._i}" style="--ac:${r.A[2]}"><div class="top"><div class="ring">${ring(r.p)}<b>${r.p}%</b></div><div style="min-width:0"><span class="ar2">${k+1} · ${esc(r.A[1])}</span><h3>${esc(r.title)}</h3><span class="pill2" style="--pc:${r.s[1]}"><i></i>${esc(r.s[0])}</span></div></div>
     ${r.objective?`<p style="font-size:14px;line-height:1.45">${esc(r.objective)}</p>`:""}
     <div class="ft"><div><span>Hoy${r.kpi?" · "+esc(r.kpi):""}</span><b>${esc(r.baseline||"Sin dato")}</b></div><div class="mt"><span>Meta al cierre</span><b>${esc(r.target||"—")}</b></div></div>
     ${S.canWrite?`<label style="font-size:12px;color:var(--muted)">Mover el avance<input type="range" min="0" max="100" step="5" value="${r.p}" id="sp2-${r._i}" data-act-change="stratProg" data-i="${r._i}" aria-label="Avance de ${esc(r.title)}"></label>`:""}
     <button class="why" data-act="stOpen" data-v="${r._i}" aria-expanded="${open===r._i}">¿Por qué este objetivo? ${ic("chev")}</button>
     ${open===r._i?`<div class="whyb rise">${r.why?`<span>${esc(r.why)}</span>`:""}${Object.keys(r.months||{}).length?(Q.months||[]).map(m=>`<span><b>${esc(cap(m))}:</b> ${esc(L((r.months||{})[m]).join("; ")||"—")}</span>`).join(""):""}${r.basedOn?`<span style="font-size:12px">Basado en: ${esc(r.basedOn)}</span>`:""}<span><button class="btn sm" data-act="ask" data-q="${esc("Ayúdame a ejecutar esta estrategia para "+c.name+": "+r.title+". Objetivo: "+(r.objective||"")+". Dame el plan de las próximas 2 semanas con piezas y tareas concretas.")}">Ejecutar con Loop</button></span></div>`:""}</article>`).join("")}</div></section>`;
  const plays=L(st.plays).length?st.plays:rows.slice(0,4).map(r=>({title:r.title,what:L(r.actions).join(". ")||L(Object.values(r.months||{}).flat()).slice(0,2).join(". "),objs:[r._i],months:[1,1,1],why:r.why}));
  const plIn=`<div class="st2-plays" style="--n:${Math.min(4,plays.length)}">${plays.map((p,i)=>`<article class="st2-play"><span class="no">${String(i+1).padStart(2,"0")}</span><h3>${esc(p.title)}</h3><p>${esc(p.what||"")}</p>
     <div class="st2-mt">${(Q.months||[]).map((m,j)=>`<span class="${L(p.months)[j]?"on":""}">${esc(m)}</span>`).join("")}</div>
     ${L(p.objs).length?`<div class="st2-tags">${p.objs.map(o=>rows[o]?`<span>Mueve: ${esc(rows[o].title)}</span>`:"").join("")}</div>`:""}
     ${p.why?`<span class="why2">${esc(p.why)}</span>`:""}</article>`).join("")}</div>`;
  const pl=`<section class="box rise">${bh("bolt",`Las ${plays.length} jugadas`,"Cómo lo vamos a lograr","Pocas jugadas, bien hechas. Cada una dice qué se hace, en qué meses y qué objetivo mueve.")}${plIn}</section>`;
  const fa=S.stratArea||"all";const areas=STRAT_AREAS.filter(([k])=>rows.some(x=>x.area===k));const vis=rows.filter(r=>fa==="all"||r.area===fa);
  const map=`<section class="box rise">${bh("cal","Mes a mes","Qué toca cada mes","Las acciones de cada objetivo en los tres meses del trimestre.",areas.length>1?`<div class="seg" role="group" aria-label="Área"><button data-act="stratArea" data-v="all" aria-pressed="${fa==="all"}">Todas</button>${areas.map(([k,l])=>`<button data-act="stratArea" data-v="${k}" aria-pressed="${fa===k}">${esc(l)}</button>`).join("")}</div>`:"")}
   <div style="overflow-x:auto"><div class="st2-map" style="min-width:760px"><div class="h">Objetivo</div>${(Q.months||[]).map((m,j)=>`<div class="h ${j===T.cm?"now":""}">${esc(m)}</div>`).join("")}
    ${vis.map(r=>`<div class="rt" style="--ac:${r.A[2]}"><i></i>${esc(r.title)}</div>${(Q.months||[]).map((m,j)=>`<div class="c ${j===T.cm?"now":""}">${esc(L((r.months||{})[m]).join(" · ")||"—")}</div>`).join("")}`).join("")}</div></div></section>`;
  const scoreT=`<div style="overflow-x:auto"><table class="st2-score"><thead><tr><th>Indicador</th><th>Punto de partida</th><th>Meta</th><th>Avance</th><th>Estado</th></tr></thead><tbody>${rows.map(r=>`<tr style="--ac:${r.A[2]}"><td><b>${esc(r.kpi||r.title)}</b><div class="muted" style="font-size:12.5px">${esc(r.title)}</div></td><td>${esc(r.baseline||"Sin dato")}</td><td><b>${esc(r.target||"—")}</b></td><td><div class="pb"><span><i style="width:${r.p}%"></i><u style="left:${elp}%"></u></span><b>${r.p}%</b></div></td><td><span class="pill2" style="--pc:${r.s[1]}"><i></i>${esc(r.s[0])}</span></td></tr>`).join("")}</tbody></table></div>`;
  const score=`<section class="box rise">${bh("chart","Qué se mide","El tablero del trimestre",`La raya marca dónde deberíamos ir hoy (${elp} % del trimestre). Si la barra no la alcanza, ese objetivo necesita atención.`)}
   ${scoreT}</section>`;
  const avoid=L(st.avoid).length?`<section class="box rise"><div class="bh"><div><span class="ey" style="color:var(--bad)">${si("x")} Lo que no vamos a hacer</span><h2>Para no perder el foco</h2></div></div><div class="st2-avoid">${st.avoid.map(a=>`<span>${si("x")}${esc(a)}</span>`).join("")}</div></section>`:"";
  const cmK=(Q.months||[])[T.cm];
  const tline=window.TB&&rows.length?TB.timeline({id:"st",ey:Q.label+" · línea de tiempo",title:"Cómo avanza cada objetivo",sub:"Toca un objetivo para ver su meta, lo que toca este mes y por qué lo elegimos.",periods:Q.months||[],cur:T.cm,now:elp,
    lanes:rows.map(r=>({t:r.title,p:r.p,c:r.A[2],s:r.s,d:`${r.objective?`<p>${esc(r.objective)}</p>`:""}<div class="kv"><div><span>Hoy${r.kpi?" · "+esc(r.kpi):""}</span><b>${esc(r.baseline||"—")}</b></div><div><span>Meta al cierre</span><b>${esc(r.target||"—")}</b></div></div>${cmK&&L((r.months||{})[cmK]).length?`<span class="lb">Este mes (${esc(cmK)})</span><ul>${L(r.months[cmK]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}${r.why?`<span class="lb">Por qué</span><p>${esc(r.why)}</p>`:""}`}))}):"";
  let body=`${hero}${tline}${objs}${pl}${score}${map}${avoid}`;
  if(X){const D=st.diag||{},U=st.audience||{},AN=L(st.anchors),BU=st.budget||{},BO=st.board||{},SW=D.swot||{};
    const hasD=!!(D.summary||L(D.worked).length||L(D.short).length||L(D.dates).length),hasU=!!(U.persona||U.value||L(U.angles).length),hasB=L(BU.blocks).length>0,hasK=L(BO.kpis).length>0;
    const redo=S.canWrite?" Se arma con «Rehacer con datos de hoy».":"";
    const nav=X.parts({ey:"Qué lleva el plan del trimestre",title:"Las 6 partes de un plan de marketing trimestral",sub:"Cada parte responde una pregunta: de dónde venimos, qué queremos, a quién le hablamos, qué vamos a hacer, con cuánto dinero y cómo sabremos si funciona. Toca una para ir a ella.",
      items:[{id:"st-diag",t:"Diagnóstico y cierre",d:"Qué funcionó, qué se quedó corto, fechas clave y FODA",ok:hasD},{id:"st2-objs",t:"Objetivos SMART",d:"Metas de ventas, leads, tráfico o retención",ok:rows.length>0},{id:"st-aud",t:"Audiencia y mensaje",d:"Buyer persona, propuesta de valor y ángulos creativos",ok:hasU},{id:"st-anc",t:"Campañas ancla",d:"Lanzamientos, temporadas, alianzas, contenido y embudo",ok:AN.length>0},{id:"st-bud",t:"Presupuesto",d:"Reparto por bloque y canal, y cuándo mover dinero",ok:hasB},{id:"st-board",t:"Tablero de control",d:"KPIs macro e hitos de revisión",ok:hasK}]});
    const sub=(t,h)=>h?`<div class="tb-sub"><span class="tb-lb">${esc(t)}</span>${h}</div>`:"";
    const diag=X.part("st-diag",1,"Diagnóstico y cierre del trimestre anterior","De dónde venimos: qué funcionó, qué se quedó corto, las fechas clave que vienen y un FODA rápido.",
      hasD?`${D.summary?`<p class="tb-txt">${esc(D.summary)}</p>`:""}${X.cols([["Qué funcionó",L(D.worked),"ok"],["Qué se quedó corto",L(D.short),"late"]])}${sub("Fechas clave y temporada",X.dates(L(D.dates)))}${sub("FODA rápido",X.swot({f:L(SW.f),o:L(SW.o),d:L(SW.d),a:L(SW.a)}))}`:X.empty("Todavía no hay diagnóstico."+redo+" Brandloop revisa la estrategia anterior y su avance."));
    const aud=X.part("st-aud",3,"Audiencia y mensaje","A quién priorizamos estos 3 meses, qué le prometemos y desde qué ángulos lo contamos.",
      hasU||st.positioning?`<div class="tb-aud"><div class="p"><span class="tb-lb">Buyer persona que priorizamos</span><b>${esc(U.persona||"Por definir")}</b></div><div class="p"><span class="tb-lb">Propuesta de valor</span><p class="v">${esc(U.value||st.positioning||"")}</p>${U.value&&st.positioning?`<p style="margin:10px 0 0;color:#8d94a1;font-size:13.5px">Posicionamiento: ${esc(st.positioning)}</p>`:""}</div></div>${L(U.angles).length?sub("Ángulos creativos del trimestre",`<div class="tb-chips">${U.angles.map(a=>`<span>${esc(a)}</span>`).join("")}</div>`):""}${hasU?"":X.empty("Falta el buyer persona y los ángulos."+redo)}`:X.empty("Todavía no hay audiencia ni mensaje."+redo));
    const KN={lanzamiento:"Lanzamiento",temporada:"Promo de temporada",alianza:"Alianza",contenido:"Contenido de fondo y SEO",embudo:"Mejora del embudo"};
    const anc=X.part("st-anc",4,"Campañas y proyectos ancla","Lo grande que sostiene el trimestre: cada campaña dice qué es, en qué meses corre y qué objetivo mueve.",
      AN.length?`<div class="tb-anc">${AN.map(a=>`<article class="tb-an"><span class="k">${esc(KN[String(a.kind).toLowerCase()]||a.kind||"Campaña")}</span><h3>${esc(a.title)}</h3>${a.what?`<p>${esc(a.what)}</p>`:""}<div class="ms">${(Q.months||[]).map((m,j)=>`<span class="${L(a.months)[j]?"on":""}">${esc(m)}</span>`).join("")}</div>${a.moves?`<span class="mv">Mueve: ${esc(a.moves)}</span>`:""}</article>`).join("")}</div>`:plIn);
    const fq=finOf(),kq=finCalc(fq),qt=kq.budget?kq.budget*3:0;
    const bud=X.part("st-bud",5,"Presupuesto por bloque y canal","Cuánto va a cada bloque (pauta, producción, herramientas y reserva para pruebas) y en qué casos se mueve dinero de un lado a otro.",
      hasB?`${X.bud({total:qt?money(qt,fq.currency):"",totalLabel:"Presupuesto del trimestre ("+(Math.round(fq.mktPct*10)/10)+" % de la facturación)",blocks:BU.blocks.map(b=>({...b,amt:qt?money(qt*b.pct/100,fq.currency):""}))})}${sub("Cuándo mover dinero",X.rules(L(BU.rules)))}${qt?"":`<p class="tb-empty" style="margin-top:12px">Con la facturación en Números e inversión se ven los montos de cada bloque. <button class="btn sm" data-act="view" data-v="invest">Ir a Números e inversión</button></p>`}`:X.empty("Todavía no hay reparto del presupuesto."+redo));
    const board=X.part("st-board",6,"Tablero de control trimestral","Los KPIs macro del negocio, el avance de cada objetivo y los hitos donde se revisa y se decide. Brandloop lo mide solo.",
      `${hasK?X.table(["KPI macro","De dónde sale el dato","Meta del trimestre"],BO.kpis.map(k=>[k.kpi,k.how||"—",k.target||"—"])):X.empty("Faltan los KPIs macro (CAC, ROI o ROAS, ingresos atribuibles, conversión)."+redo)}${sub("Avance de cada objetivo",scoreT)}${sub("Hitos de revisión",X.miles(L(BO.reviews)))}`);
    body=`${hero}${nav}${tline}${diag}${objs}${aud}${anc}${bud}${board}${map}${avoid}`}
  return head+run+`<div class="plx tb${an}">${body}${geo}${st.updatedAt?`<div class="pl-foot"><span>Actualizado ${esc(fmtTs(st.updatedAt))}</span></div>`:""}</div>`;
};
A.stOpen=b=>{const v=+b.dataset.v;const from=b.classList.contains("dot");S.stOpen=from?v:(S.stOpen===v?null:v);render();if(S.stOpen!=null){const el=document.getElementById("st2-o"+v);el&&el.scrollIntoView({behavior:"smooth",block:"nearest"})}};

/* ======================================================================
   AUDIENCIA
   ====================================================================== */
const PCOLS=["var(--c1)","var(--c3)","var(--c5)","var(--c2)","var(--c6)"];
const SCOLS=["var(--c1)","var(--c2)","var(--c3)","var(--c5)","var(--c6)","var(--c4)"];
const ini=n=>String(n||"?").replace(/^(Dra?\.|Lic\.)\s*/,"").replace(/,.*$/,"").split(/\s+/).slice(0,2).map(w=>w[0]||"").join("").toUpperCase();
function pNorm(p,i){
  const objs=L(p.objs).length?p.objs:L(p.objections).map(o=>{const m=String(o).split(/\s*(?::|→|—)\s+/);return {o:m[0],a:m.slice(1).join(" "),w:3}});
  const mot=L(p.motivations).length?p.motivations:L(p.goals).map((g,k)=>({t:g,w:Math.max(2,5-k)}));
  const chw=p.channelsW||Object.fromEntries(L(p.channels).map((c,k)=>[c,Math.max(40,85-k*12)]));
  return {...p,objs,mot,chw,content:L(p.content).slice(),color:PCOLS[i%PCOLS.length]};
}
viewAudience=function(c){
  boot();const an=anim("audience");
  const d=S.audience;const g=S.audRun;const ai=S.sample&&!S.sampleOff&&S.canWrite;const tab=S.audTab||"personas";
  const ps=L(d?.personas).map(pNorm);const segs=L(d?.market?.segments);
  const right=`${ps.length?kpi("Personas",ps.length):""}${segs.length?kpi("Segmentos",segs.length):""}<button class="btn ink lg" data-act="genAud" ${ai&&!g.running?"":"disabled"}>${ic("spark")} ${d?"Actualizar con IA":"Generar con IA"}</button>`;
  const head=greet("Audiencia",`Quiénes le compran a ${esc(c.name)}, qué los mueve, qué los frena, dónde están y qué contenido les funciona.`,right);
  const run=`${g.running?`<div class="thinkrow thinking">${loopSvg()} Analizando el mercado y armando las personas… <button class="btn sm" data-act="stopAud">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  const ctx=S.canWrite?`<details class="box"><summary style="cursor:pointer;font:600 15px/1.2 var(--display)">Mejorar el análisis con lo que sabes de tus clientes</summary><form class="au-ctx" data-form="audCtx" style="margin-top:12px"><div class="field"><label for="au-ctx">Lo que sabes de tus clientes</label><input type="text" id="au-ctx" data-draft="au-ctx-${esc(c.id)}" value="${esc(c.audCtx||"")}" placeholder="Ej. hoy nos compran empresas medianas de la capital; queremos llegar al interior"></div><button class="btn sm">Guardar contexto</button></form></details>`:"";
  if(!d)return head+run+`<div class="plx${an}">${emptyBox("Aún no hay análisis de audiencia","Genéralo con IA a partir del perfil de marca, las tendencias y la competencia.")}${ctx}</div>`;
  const top=[...ps].sort((a,b)=>(b.share||0)-(a.share||0))[0];
  const hasShare=segs.some(s=>s.share);
  const mixBar=(k,lbl)=>{const tot=segs.reduce((a,s)=>a+(+s[k]||0),0)||1;return `<div class="rw"><span>${lbl}</span><div class="st">${segs.map((s,i)=>{const v=(+s[k]||0)/tot*100;return v?`<i style="width:${v}%;background:${SCOLS[i%SCOLS.length]}" data-tip="${tip(`<b>${esc(s.name)}</b>${Math.round(v)} % de las ventas ${k==="share"?"hoy":"cuando se cumpla el plan"}`)}">${v>=11?Math.round(v)+"%":""}</i>`:""}).join("")}</div></div>`};
  const hero=`<section class="box hero rise"><div><span class="ey">${si("eye")} Lo que importa</span><p class="lead">${esc(d.market?.summary||"Así se ve la audiencia de "+c.name+".")}</p>${top?`<p class="sub2"><b style="color:var(--fg)">A quién priorizar:</b> ${esc(top.name)}, ${esc(String(top.role||"").toLowerCase())}${top.share?`, que hoy trae el ${top.share} % de las ventas`:""}.</p>`:""}</div>
   <div class="au-mix">${hasShare?`<div class="au-h" style="margin:0"><span>Quién nos compra hoy y a dónde vamos</span></div>${mixBar("share","Hoy")}${segs.some(s=>s.future)?mixBar("future","A dónde vamos"):""}`:""}<div class="lgd">${segs.map((s,i)=>`<span><i style="background:${SCOLS[i%SCOLS.length]}"></i>${esc(s.name)}</span>`).join("")}</div></div></section>`;
  const tabs=`<div class="seg" role="group" aria-label="Sección">${[["personas","Personas"],["market","Mercado y segmentos"],["story","Historia por nicho"]].map(([k,l])=>`<button data-act="audTab" data-v="${k}" aria-pressed="${tab===k}">${l}</button>`).join("")}</div>`;
  const body=tab==="market"?auMarket(c,d,segs):tab==="story"?auStory(c,d):auPersonas(c,ps);
  return head+run+`<div class="plx${an}">${hero}<div>${tabs}</div>${body}${ctx}<div class="pl-foot"><span>Actualizado ${esc(fmtTs(d.updatedAt))}. Es una propuesta de trabajo: valídala con datos reales de ventas.</span></div></div>`;
};
function auPersonas(c,ps){
  if(!ps.length)return `<div class="box"><p class="muted">Aún no hay personas.</p></div>`;
  const s0=Math.min(+(S.auSel||0),ps.length-1);const p=ps[s0];const oi=S.auObj==null?0:Math.min(+S.auObj,Math.max(0,p.objs.length-1));
  const cards=`<div class="au-people" style="--n:${ps.length}">${ps.map((x,i)=>`<button class="au-card" style="--pc:${x.color}" data-act="auSel" data-v="${i}" aria-pressed="${i===s0}"><span class="au-av">${esc(ini(x.name))}</span><b>${esc(x.name)}</b>${x.share?`<span class="sh"><b>${x.share}%</b><span>de las ventas</span></span>`:""}<span class="rl">${esc(x.role||"")}${x.segment?" · "+esc(x.segment):""}</span></button>`).join("")}</div>`;
  const mxo=Math.max(5,...p.objs.map(o=>o.w||3)),mxm=Math.max(5,...p.mot.map(m=>m.w||3));
  const rowsN=Math.max(p.objs.length,p.mot.length);
  const momap=`<div class="au-mo"><div class="colh l">Lo que lo frena</div><div class="axis"></div><div class="colh r">Lo que lo mueve</div>
    ${[...Array(rowsN).keys()].map(k=>{const o=p.objs[k],m=p.mot[k];return `${o?`<button class="au-o" data-act="auObj" data-v="${k}" aria-pressed="${k===oi}" style="grid-row:${k+2}"><span>${esc(o.o)}</span><i style="width:${(o.w||3)/mxo*100}%"></i>${k===oi?"":`<span class="tap">Toca para ver qué responder</span>`}</button>`:`<span class="sp1" style="grid-row:${k+2}"></span>`}${m?`<div class="au-m" style="grid-row:${k+2}"><span>${esc(m.t)}</span><i style="width:${(m.w||3)/mxm*100}%"></i></div>`:`<span class="sp3" style="grid-row:${k+2}"></span>`}`}).join("")}</div>
    ${p.objs[oi]&&p.objs[oi].a?`<div class="au-ans"><b>Si dice «${esc(p.objs[oi].o)}», respondemos</b>${esc(p.objs[oi].a)}</div>`:""}`;
  const ch=Object.entries(p.chw).sort((a,b)=>b[1]-a[1]);
  const first=String(p.name).split(/[ ,]/)[0];
  const det=`<section class="box au-det rise" style="--pc:${p.color}" aria-live="polite">
   <div class="au-who"><div class="au-h" style="margin:0"><span>Quién es</span></div>${p.quote?`<p class="q">${si("quote")}«${esc(p.quote)}»</p>`:""}<div class="meta">${p.role?`<span>${esc(p.role)}</span>`:""}${p.company?`<span>${esc(p.company)}</span>`:""}${p.age?`<span>${esc(p.age)} años</span>`:""}</div>
    ${p.trigger?`<div class="au-trig"><b>${si("bolt")} Qué lo hace comprar</b>${esc(p.trigger)}</div>`:""}
    <div><button class="btn sm" data-act="ask" data-q="${esc("Escribe 3 posts y un correo para "+p.name+" ("+(p.role||"")+"), usando lo que lo mueve y respondiendo sus objeciones.")}">${ic("spark")} Contenido para ${esc(first)}</button></div></div>
   <div><div class="au-h"><span>Mapa de motivaciones y objeciones</span></div>${momap}</div>
   <div style="display:flex;flex-direction:column;gap:22px"><div><div class="au-h"><span>Dónde está</span><span>Qué tanto lo usa</span></div><div class="au-bars">${ch.map(([k,v])=>`<div class="au-bar"><em>${esc(k)}</em><span><i style="width:${v}%;background:${CHC[k]||"var(--muted)"}"></i></span><b>${v}%</b></div>`).join("")}</div></div>
    ${p.content.length?`<div><div class="au-h"><span>Qué contenido le funciona</span><span>Puntaje</span></div><div class="au-cont">${p.content.sort((a,b)=>(b.score||0)-(a.score||0)).map(x=>`<div class="au-ct"><b>${esc(x.fmt)}</b><em>${x.score||""}</em><span>${esc(x.why||"")}</span></div>`).join("")}</div></div>`:""}</div></section>`;
  const allCh=[...new Set(ps.flatMap(x=>Object.keys(x.chw)))];
  const heat=allCh.length?`<section class="box rise">${bh("eye","Comparación","Dónde encontrar a cada uno","Entre más intenso el color, más usa ese canal. Sirve para decidir dónde poner la pauta y el contenido.")}
   <div style="overflow-x:auto"><div class="au-heat" style="grid-template-columns:190px repeat(${allCh.length},minmax(76px,1fr));min-width:${190+allCh.length*84}px"><span></span>${allCh.map(k=>`<span class="hh">${esc(k)}</span>`).join("")}
    ${ps.map(x=>`<span class="rh"><i style="background:${x.color}"></i>${esc(x.name)}</span>${allCh.map(k=>{const v=+x.chw[k]||0;return `<span class="hc" style="background:${v?`color-mix(in srgb,var(--c1) ${Math.round(6+v*.7)}%,var(--inner))`:"var(--inner)"};color:${v>58?"#fff":"var(--fg)"}" data-tip="${tip(`<b>${esc(x.name)}</b>${esc(k)}: ${v?v+" %":"casi no lo usa"}`)}">${v?v+"%":"·"}</span>`}).join("")}`).join("")}</div></div></section>`:"";
  return cards+det+heat;
}
function auMarket(c,d,segs){
  const box=(t,list,ico)=>`<div class="box"><div class="bh" style="margin-bottom:12px"><div><span class="ey">${si(ico)} ${t}</span></div></div><div style="display:flex;flex-direction:column;gap:10px">${L(list).map(x=>`<div class="au-li"><b>${esc(x.name)}</b><p class="muted">${esc(x.description||"")}</p>${x.approach?`<p><b style="font:inherit;font-weight:700">Cómo llegarle:</b> ${esc(x.approach)}</p>`:""}</div>`).join("")||`<p class="muted">Sin datos.</p>`}</div></div>`;
  return `<section class="box rise">${bh("target","Segmentos","Cómo se divide el mercado",segs.some(s=>s.share!=null)?"La barra llena es lo que cada segmento aporta hoy a las ventas; la rayada, lo que debería aportar cuando se cumpla el plan.":"")}
   <div class="au-segs">${segs.map((s,i)=>`<article class="au-seg" style="--sc:${SCOLS[i%SCOLS.length]}"><h3>${esc(s.name)}</h3><p>${esc(s.description||"")}</p>${s.share!=null?`<div class="nf"><em style="font-style:normal">Hoy</em><span><i style="width:${s.share}%"></i></span><b>${s.share}%</b></div>`:""}${s.future!=null?`<div class="nf f"><em style="font-style:normal">Meta</em><span><i style="width:${s.future}%"></i></span><b>${s.future}%</b></div>`:""}${s.approach?`<span class="ap"><b>Cómo llegarle:</b> ${esc(s.approach)}</span>`:""}</article>`).join("")}</div></section>
   <div class="grid2">${box("Clientes de hoy",d.current,"check")}${box("Clientes que vamos a buscar",d.future,"flag")}</div>`;
}
function auStory(c,d){
  const K=[["villain","El problema"],["hero","El héroe"],["guide","El guía"],["plan","El plan"],["success","El final feliz"]];
  return L(d.stories).map((s,i)=>`<section class="box rise" style="--sc:${SCOLS[i%SCOLS.length]}">${bh("quote",esc(s.niche),esc(s.hook),"",`<button class="btn sm" data-act="storyPost" data-q="${esc(s.hook+". "+(s.message||""))}" ${S.sample&&!S.sampleOff&&S.canWrite?"":"disabled"}>${ic("spark")} Convertir en carrusel</button>`)}
   <div class="au-story">${K.map(([k,l],j)=>`<div><span class="k">${j+1}</span><b>${l}${k==="guide"?" ("+esc(c.name)+")":""}</b><p>${esc(s[k]||"—")}</p></div>`).join("")}</div>
   ${s.message?`<div class="pl-verdict" style="--vc:var(--bc);margin-top:22px">${si("spark")}<span><b>Mensaje clave:</b> ${esc(s.message)}</span></div>`:""}</section>`).join("")||`<div class="box"><p class="muted">Aún no hay historias.</p></div>`;
}
A.auSel=b=>{S.auSel=+b.dataset.v;S.auObj=null;render()};
A.auObj=b=>{S.auObj=+b.dataset.v;render()};

/* ======================================================================
   ESTRATEGIA POR PRODUCTO (ajuste por marca: strategyBy:"product" + strategyUnits)
   Selector sobrio arriba de Plan 2027, Estrategia, Audiencia, Embudo, Indicadores,
   Historias por producto y Resultados en redes. «Todos» = vista consolidada.
   Los datos de cada línea viven en clients/<id>/docs/byproduct (units.<id>.plan27data, strategy, audience, funnel, metrics).
   La vista de una línea es de lectura: los cambios se hacen en «Todos».
   ====================================================================== */
(function(){
const BLP=window.BLP={};
const VIEWS=["plan","strategy","audience","funnel","track","prodstory","organic"];
BLP.VIEWS=VIEWS;
BLP.units=c=>c&&c.strategyBy==="product"&&Array.isArray(c.strategyUnits)&&c.strategyUnits.length?c.strategyUnits:null;
BLP.selId=c=>{const us=BLP.units(c);if(!us)return null;S.bpSel=S.bpSel||{};let v=S.bpSel[c.id];
  if(v==null){try{v=localStorage.getItem("bl-bp-"+c.id)||"all"}catch(e){v="all"}S.bpSel[c.id]=v}
  return us.some(x=>x.id===v)?v:"all"};
BLP.unit=c=>{const id=BLP.selId(c);return id&&id!=="all"?BLP.units(c).find(x=>x.id===id)||null:null};
BLP.load=c=>{const st=S._bp;if(st&&st.cid===c.id)return st;
  const o={cid:c.id,loaded:false,data:null};S._bp=o;
  const done=()=>{o.loaded=true;if(S._bp===o&&S.cid===c.id&&VIEWS.includes(S.view)&&BLP.unit(c))render()};
  try{S.db.doc(`clients/${c.id}/docs/byproduct`).get().then(d=>{o.data=d.exists?d.data():null;done()}).catch(done)}catch(e){o.loaded=true}
  return o};
BLP.data=c=>{const u=BLP.unit(c);if(!u)return null;const o=BLP.load(c);return (o.data&&o.data.units&&o.data.units[u.id])||null};
const inUnit=(u,name)=>!!u&&(L0(u.items).includes(name));
const L0=x=>Array.isArray(x)?x:[];
function css(){if(document.getElementById("bp-css"))return;const st=document.createElement("style");st.id="bp-css";st.textContent=`
.bp-bar{display:grid;gap:10px;margin:0;padding:12px 14px 12px 18px;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
.bp-l{display:flex;align-items:center;gap:14px;flex-wrap:wrap;min-width:0}
.bp-k{font:600 13px/1.2 var(--body);color:var(--muted);white-space:nowrap}
.bp-seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border:1px solid var(--line);border-radius:10px;background:var(--inner)}
.bp-seg button{appearance:none;border:0;background:transparent;color:var(--muted);font:500 13.5px/1 var(--body);padding:8px 13px;border-radius:7px;cursor:pointer;transition:background .16s ease-in-out,color .16s ease-in-out,box-shadow .16s ease-in-out}
.bp-seg button:hover{color:var(--fg)}
.bp-seg button:focus-visible{outline:2px solid var(--bc,var(--accent));outline-offset:1px}
.bp-seg button[aria-selected="true"]{background:var(--panel);color:var(--fg);font-weight:600;box-shadow:0 0 0 1px var(--line),0 1px 2px rgba(0,0,0,.06)}
.bp-d{margin:0;font-size:13.5px;line-height:1.45;color:var(--muted)}
.bp-d b{color:var(--fg);font-weight:600}
`;document.head.appendChild(st)}
BLP.bar=(c,view)=>{const us=BLP.units(c);if(!us)return "";css();
  const sel=BLP.selId(c),u=BLP.unit(c);const lines=us.some(x=>L0(x.items).length>1);
  const lab=lines?"Estrategia por línea":"Estrategia por producto";
  const d=u?(L0(u.items).length>1?`<b>${esc(u.name)}:</b> ${esc(L0(u.items).join(", ").replace(/, ([^,]*)$/," y $1"))}.`:`<b>${esc(u.name)}:</b> ${esc(u.desc||"")}`)
    :`<b>Vista consolidada</b> de ${us.length} ${lines?"líneas":"productos"}. Elige una para ver su propio plan, audiencia y metas.`;
  return `<nav class="bp-bar" aria-label="${lab}"><div class="bp-l"><span class="bp-k" id="bp-k">${lab}</span>
   <div class="bp-seg" role="tablist" aria-labelledby="bp-k"><button role="tab" aria-selected="${sel==="all"}" data-act="bpSel" data-v="all">Todos</button>${us.map(x=>`<button role="tab" aria-selected="${sel===x.id}" data-act="bpSel" data-v="${esc(x.id)}">${esc(x.name)}</button>`).join("")}</div></div>
   <p class="bp-d" aria-live="polite">${d}</p></nav>`};
/* pone el selector justo debajo del encabezado de la vista */
function place(html,bar){if(!bar)return html;const h=String(html);const t=h.trimStart();
  if(t.startsWith("<section class=\"greet")){const i=h.indexOf("</section>");if(i>=0)return h.slice(0,i+10)+bar+h.slice(i+10)}
  return bar+h}
const headOnly=h=>{const s=String(h),i=s.indexOf("</section>");return s.trimStart().startsWith("<section class=\"greet")&&i>=0?s.slice(0,i+10):""};
BLP.run=(c,view,orig)=>{
  if(!BLP.units(c))return orig(c);
  const u=BLP.unit(c);if(!u)return place(orig(c),BLP.bar(c,view));
  const keep={},set=(k,v)=>{if(!(k in keep))keep[k]=S[k];S[k]=v};
  let need=["plan","strategy","audience","funnel","track"].includes(view),d=null;
  if(need){d=BLP.data(c);
    if(!d){const o=BLP.load(c);set("canWrite",false);let h="";try{h=headOnly(orig(c))}catch(e){}finally{for(const k in keep)S[k]=keep[k]}
      return place(h,BLP.bar(c,view))+`<div class="plx"><div class="box"><div class="thinkrow thinking">${loopSvg()} ${o.loaded?"Esta línea todavía no tiene su estrategia.":"Cargando "+esc(u.name)+"…"}</div></div></div>`}}
  set("canWrite",false);
  if(view==="plan")set("_pl27",{cid:c.id,loaded:true,data:d.plan27data});
  if(view==="strategy")set("strategy",d.strategy);
  if(view==="audience")set("audience",d.audience);
  if(view==="funnel"){set("funnel",d.funnel);set("deals",[])}
  if(view==="track"){set("metrics",L0(d.metrics));set("organic",[]);set("ads",[]);set("emailcamps",[]);set("deals",(S.deals||[]).filter(x=>inUnit(u,x.product)))}
  if(view==="prodstory"&&S.prodstories){const P=L0(S.prodstories.products).filter(p=>p.unit===u.id||inUnit(u,p.name));set("prodstories",Object.assign({},S.prodstories,{products:P.length?P:L0(S.prodstories.products)}))}
  if(view==="organic")set("organic",L0(S.organic).filter(x=>x.kind!=="post"||x.unit===u.id));
  let html;try{html=orig(c)}finally{for(const k in keep)S[k]=keep[k]}
  return place(html,BLP.bar(c,view));
};
BLP.wrap=(view,fn)=>function(c){return BLP.run(c,view,fn)};
A.bpSel=b=>{const c=client();if(!c)return;const v=b.dataset.v;S.bpSel=S.bpSel||{};S.bpSel[c.id]=v;try{localStorage.setItem("bl-bp-"+c.id,v)}catch(e){}
  S.plG=null;S.plM=null;S.plQ=null;S.stOpen=null;S.fnSel=null;S.stratArea=null;S.auSel=null;S.auObj=null;S.spSel=null;S.vtFlt=null;render()};
})();
/* para planclaro.js: las piezas que comparte con esta vista */
window.PLX={p27Load,p27Derive,p27Calc,qElapsed,stState,boot,DEF_MEASURES,wrap:(v,fn)=>BLP.wrap(v,fn)};
viewPlan27=BLP.wrap("plan",viewPlan27);
viewStrategy=BLP.wrap("strategy",viewStrategy);
viewAudience=BLP.wrap("audience",viewAudience);

})();
