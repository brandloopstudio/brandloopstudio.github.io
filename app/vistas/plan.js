/* Vistas rediseñadas (plan) para la versión de prueba. Reemplazan funciones view* de index.html.
   Plan 2027 · Estrategia del trimestre · Audiencia · Embudo de ventas */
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
 stand:'<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
 net:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.8-3 2.8-4.5 5-4.5s4.2 1.5 5 4.5M11 19c.8-3 2.8-4.5 5-4.5s4.2 1.5 5 4.5"/>',
 award:'<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5"/>',
 guild:'<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
 ads:'<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 9a4 4 0 0 1 0 6"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13 7 4 4"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
 chart:'<path d="M4 20V4M4 20h16"/><path d="m7 15 4-4 3 3 5-6"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M14.5 9.5c-.5-1-1.4-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.9 2.5 2-1 2-2.5 2c-1.2 0-2.1-.5-2.6-1.5M12 6.5v1.5M12 16v1.5"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 quote:'<path d="M9 7H5v6h4l-2 4M19 7h-4v6h4l-2 4"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
};
const si=(n,cls="pi")=>`<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SI[n]||SI.spark}</svg>`;
const CHC={Instagram:"var(--ch-ig)",Facebook:"var(--ch-fb)",LinkedIn:"var(--ch-li)",TikTok:"var(--ch-tt)",Web:"var(--ch-web)",Email:"var(--ch-mail)",WhatsApp:"#25a35a",Eventos:"#b7791f",Google:"#3d6fe0"};

/* tooltip flotante para [data-tip] dentro de las vistas del grupo */
function tipInit(){
  if(window.__plTip)return;window.__plTip=1;
  const t=document.createElement("div");t.className="plx-tip";t.setAttribute("role","tooltip");document.body.appendChild(t);
  const show=(el,x,y)=>{t.innerHTML=el.getAttribute("data-tip");t.classList.add("on");const w=t.offsetWidth,h=t.offsetHeight;let l=x+14,tp=y-h-12;if(l+w>innerWidth-10)l=x-w-14;if(tp<8)tp=y+18;t.style.left=l+"px";t.style.top=tp+"px"};
  document.addEventListener("mousemove",e=>{const el=e.target.closest&&e.target.closest(".plx [data-tip]");if(!el){t.classList.remove("on");return}show(el,e.clientX,e.clientY)});
  document.addEventListener("focusin",e=>{const el=e.target.closest&&e.target.closest(".plx [data-tip]");if(!el)return;const r=el.getBoundingClientRect();show(el,r.left+r.width/2,r.top)});
  document.addEventListener("focusout",()=>t.classList.remove("on"));
  document.addEventListener("scroll",()=>t.classList.remove("on"),true);
  /* simulador del embudo: actualiza sin volver a dibujar la vista */
  document.addEventListener("input",e=>{const el=e.target;if(el.classList&&el.classList.contains("fn2-sim"))fnSimUpdate(el)});
}

/* ================= estilos ================= */
function css(){
  if(document.getElementById("plx-css"))return;
  const st=document.createElement("style");st.id="plx-css";st.textContent=`
.plx{display:flex;flex-direction:column;gap:18px;min-width:0;--pl-ev:#e0662b;--pl-aw:#b7791f;--pl-gr:#3d6fe0;--pl-pa:#d6457a;--pl-em:#1f9a62;--pl-co:#7d5ce0}
:root[data-theme="dark"] .plx{--pl-ev:#ff8a4c;--pl-aw:#e3b04b;--pl-gr:#7c9bff;--pl-pa:#f07aa6;--pl-em:#43cf8c;--pl-co:#a68bff}
.plx-tip{position:fixed;z-index:200;pointer-events:none;max-width:280px;padding:9px 12px;border-radius:12px;background:var(--fg);color:var(--panel);font:500 12.5px/1.45 var(--body);box-shadow:0 12px 30px -10px rgba(0,0,0,.4);opacity:0;transform:translateY(4px);transition:opacity .12s,transform .12s}
.plx-tip.on{opacity:1;transform:none}.plx-tip b{font-weight:700;display:block}
.plx .pi{width:18px;height:18px;flex:none}
.plx .box{background:var(--panel);border:1px solid var(--line);border-radius:26px;padding:24px;box-shadow:var(--shadow);min-width:0;position:relative}
.plx .bh{display:flex;align-items:flex-end;justify-content:space-between;gap:12px 20px;flex-wrap:wrap;margin-bottom:18px}
.plx .bh h2{font:600 22px/1.2 var(--display);letter-spacing:-.015em;margin-top:8px}
.plx .bh p{color:var(--muted);font-size:14px;margin-top:4px;max-width:78ch;line-height:1.5}
.plx .ey{display:inline-flex;align-items:center;gap:8px;font:700 11.5px/1 var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--bc)}
.plx .ey .pi{width:15px;height:15px}
.plx .seg{display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:var(--inner);flex-wrap:wrap}
.plx .seg button{border:0;background:none;padding:8px 14px;border-radius:999px;font:600 13px/1 var(--body);color:var(--muted);cursor:pointer;min-height:36px;transition:background .2s,color .2s}
.plx .seg button[aria-pressed="true"]{background:var(--panel);color:var(--fg);box-shadow:0 1px 2px rgba(0,0,0,.08),0 4px 12px -4px rgba(0,0,0,.12)}
.plx .seg button:hover{color:var(--fg)}
.plx .pill2{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font:600 12.5px/1 var(--body);background:color-mix(in srgb,var(--pc,var(--muted)) 14%,transparent);color:var(--pc,var(--muted));white-space:nowrap}
.plx .pill2 i{width:7px;height:7px;border-radius:50%;background:currentColor}
.plx .muted{color:var(--muted)}
.plx .lead{font:500 clamp(21px,2.1vw,27px)/1.3 var(--display);letter-spacing:-.02em;text-wrap:balance}
.plx.anim .rise{animation:plRise .5s cubic-bezier(.2,.7,.2,1) both}.plx.anim .rise:nth-child(2){animation-delay:.05s}.plx.anim .rise:nth-child(3){animation-delay:.1s}.plx.anim .rise:nth-child(4){animation-delay:.15s}
@keyframes plRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.plx.anim .rise{animation:none}}
.plx .hero{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,1fr);gap:28px;align-items:center;overflow:hidden;background:radial-gradient(120% 140% at 100% 0%,color-mix(in srgb,var(--bc) 15%,transparent) 0%,transparent 55%),var(--panel)}
.plx .hero .lead{margin-top:12px}
.plx .hero .sub2{color:var(--muted);margin-top:12px;font-size:14.5px;max-width:64ch;line-height:1.5}
@media(max-width:980px){.plx .hero{grid-template-columns:1fr}}
.plx .hero.one{grid-template-columns:1fr;gap:6px}.plx .hero.one .lead{max-width:62ch}
.plx .grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
@media(max-width:980px){.plx .grid2{grid-template-columns:1fr}}
.plx .au-h{font:700 12px/1 var(--body);text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-bottom:12px;display:flex;justify-content:space-between;gap:8px}
.plx .lgd{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px}.plx .lgd span{display:inline-flex;gap:6px;align-items:center}.plx .lgd i{width:9px;height:9px;border-radius:3px}

/* ---------- Plan 2027 ---------- */
.pl-steps{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pl-steps button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:30px 1fr;gap:2px 10px;padding:13px 14px;border-radius:18px;background:color-mix(in srgb,var(--inner) 85%,transparent);border:1px solid var(--line);transition:transform .2s,border-color .2s}
.pl-steps button:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--bc) 45%,var(--line))}
.pl-steps button:focus-visible{outline:2px solid var(--bc);outline-offset:2px}
.pl-steps b{font:600 14px/1.2 var(--display);align-self:end}.pl-steps span:not(.n){font-size:12.5px;color:var(--muted);line-height:1.35;grid-column:2}
.pl-steps .n{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--bc);color:#fff;font:700 13px/1 var(--body);grid-row:span 2;align-self:center}
.pl-goals{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
@media(max-width:1100px){.pl-goals{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pl-goal{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:22px;background:var(--inner);border:1.5px solid transparent;transition:border-color .2s,transform .2s,background .2s;min-width:0}
.pl-goal:hover{transform:translateY(-2px)}
.pl-goal[aria-pressed="true"]{border-color:var(--bc);background:color-mix(in srgb,var(--bc) 7%,var(--inner))}
.pl-goal:focus-visible{outline:2px solid var(--bc);outline-offset:2px}
.pl-goal .gl{font:600 13.5px/1.3 var(--body);color:var(--muted);min-height:2.6em}
.pl-goal .gv{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.pl-goal .gv b{font:600 34px/1 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.pl-goal .gv span{font-size:13px;color:var(--muted)}
.pl-track{position:relative;height:10px;border-radius:99px;background:color-mix(in srgb,var(--fg) 8%,transparent);margin:8px 6px 20px;display:block}
.pl-track .fill{position:absolute;inset:0 auto 0 0;border-radius:99px;background:linear-gradient(90deg,color-mix(in srgb,var(--bc) 25%,transparent),color-mix(in srgb,var(--bc) 60%,transparent))}
.pl-track .ms{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;background:var(--panel);border:2.5px solid var(--bc);transform:translate(-50%,-50%)}
.pl-track .ms em{position:absolute;top:13px;left:50%;transform:translateX(-50%);font:700 10.5px/1 var(--body);font-style:normal;color:var(--muted)}
.pl-track .pj{position:absolute;top:-6px;bottom:-6px;width:3px;border-radius:2px;background:var(--fg);transform:translateX(-50%)}
.pl-goal .gn{font-size:12.5px;line-height:1.4;display:flex;gap:6px;align-items:flex-start;font-weight:600}
.pl-goal .gn .pi{width:15px;height:15px;margin-top:1px}
.pl-qtabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-bottom:16px}
.pl-qtabs button{all:unset;box-sizing:border-box;cursor:pointer;padding:12px 14px;border-radius:16px;border:1px solid var(--line);display:flex;flex-direction:column;gap:3px;min-height:64px;transition:background .2s,border-color .2s}
.pl-qtabs button b{font:600 13.5px/1.2 var(--display)}.pl-qtabs button span{font-size:12px;color:var(--muted);line-height:1.3}
.pl-qtabs button:hover{border-color:color-mix(in srgb,var(--bc) 45%,var(--line))}
.pl-qtabs button[aria-pressed="true"]{background:var(--fg);border-color:var(--fg)}.pl-qtabs button[aria-pressed="true"] b{color:var(--panel)}.pl-qtabs button[aria-pressed="true"] span{color:color-mix(in srgb,var(--panel) 72%,transparent)}
.pl-qtabs button:focus-visible{outline:2px solid var(--bc);outline-offset:2px}
@media(max-width:900px){.pl-qtabs{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pl-tl{display:grid;grid-template-columns:128px repeat(var(--cols),minmax(0,1fr));border:1px solid var(--line);border-radius:20px;overflow:hidden;min-width:900px}
.pl-tl .hd{all:unset;box-sizing:border-box;cursor:pointer;padding:10px 8px 8px;display:flex;flex-direction:column;gap:6px;border-bottom:1px solid var(--line);border-left:1px solid var(--line);background:var(--inner);min-width:0;transition:background .2s}
.pl-tl .hd:hover{background:color-mix(in srgb,var(--bc) 8%,var(--inner))}
.pl-tl .hd:focus-visible{outline:2px solid var(--bc);outline-offset:-2px}
.pl-tl .hd b{font:700 12px/1 var(--body);text-transform:uppercase;letter-spacing:.06em}
.pl-tl .hd .bb{height:34px;display:flex;align-items:flex-end}.pl-tl .hd .bb i{display:block;width:100%;border-radius:5px 5px 2px 2px;background:color-mix(in srgb,var(--bc) 30%,transparent)}
.pl-tl .hd small{font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}
.pl-tl .hd.on{background:color-mix(in srgb,var(--bc) 14%,var(--inner))}.pl-tl .hd.on .bb i{background:var(--bc)}.pl-tl .hd.on b{color:var(--bc)}
.pl-tl .corner{background:var(--inner);border-bottom:1px solid var(--line);padding:10px 14px;display:flex;align-items:flex-end;font-size:12px;color:var(--muted)}
.pl-tl .ln{padding:10px 12px;display:flex;align-items:center;gap:8px;font:600 13px/1.2 var(--body);border-bottom:1px solid var(--line);min-height:62px;color:var(--lc)}
.pl-tl .ln span{color:var(--fg)}
.pl-tl .cell{border-left:1px solid var(--line);border-bottom:1px solid var(--line);padding:6px;display:flex;flex-direction:column;gap:4px;min-width:0;min-height:62px}
.pl-tl .cell.on{background:color-mix(in srgb,var(--bc) 5%,transparent)}
.pl-tl .last{border-bottom:0}
.pl-chip{all:unset;box-sizing:border-box;cursor:pointer;padding:6px 8px;border-radius:9px;background:color-mix(in srgb,var(--lc) 15%,var(--panel));border-left:3px solid var(--lc);font:600 11px/1.25 var(--body);color:var(--fg);overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;hyphens:auto;-webkit-box-orient:vertical;transition:transform .15s,box-shadow .15s}
.pl-chip:hover{transform:translateY(-1px);box-shadow:0 6px 14px -8px var(--lc)}
.pl-chip:focus-visible{outline:2px solid var(--lc);outline-offset:1px}
.pl-tl.q{min-width:0}.pl-tl.q .pl-chip{font-size:13px;padding:8px 10px;-webkit-line-clamp:3}
.pl-month{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:22px;margin-top:18px;padding:20px;border-radius:22px;background:var(--inner)}
@media(max-width:1000px){.pl-month{grid-template-columns:1fr}}
.pl-month h3{font:600 20px/1.2 var(--display);letter-spacing:-.01em;margin-top:8px}
.pl-acts{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px;margin-top:14px}
.pl-act{background:var(--panel);border-radius:18px;padding:14px 16px;border:1px solid var(--line);display:flex;flex-direction:column;gap:8px;border-top:3px solid var(--lc)}
.pl-act .at{display:flex;align-items:center;gap:8px;color:var(--lc);font:700 11.5px/1 var(--body);text-transform:uppercase;letter-spacing:.06em}
.pl-act .at em{margin-left:auto;font-style:normal;color:var(--fg);font-size:13px;letter-spacing:0;text-transform:none;font-variant-numeric:tabular-nums}
.pl-act h4{font:600 15.5px/1.3 var(--display);margin:0}
.pl-act p{font-size:13.5px;line-height:1.45;color:var(--muted)}
.pl-act .kp{font-size:12.5px;display:flex;gap:6px;align-items:flex-start;color:var(--fg);padding-top:8px;border-top:1px dashed var(--line);margin-top:auto}
.pl-act .kp .pi{width:15px;height:15px;color:var(--bc)}
.pl-mb{display:flex;flex-direction:column;gap:12px}
.pl-mb .tot{font:600 32px/1 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.pl-stack{display:flex;height:14px;border-radius:99px;overflow:hidden;gap:2px}
.pl-stack i{display:block;height:100%}
.pl-leg{display:flex;flex-direction:column;gap:7px;font-size:13px}
.pl-leg div{display:flex;align-items:center;gap:8px}.pl-leg i{width:10px;height:10px;border-radius:3px;flex:none}.pl-leg b{margin-left:auto;font-variant-numeric:tabular-nums}
.pl-allyear{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.pl-budget{display:grid;grid-template-columns:minmax(260px,.85fr) minmax(0,1.6fr);gap:32px;align-items:center}
@media(max-width:1000px){.pl-budget{grid-template-columns:1fr}}
.pl-chs{display:flex;flex-direction:column;gap:14px}
.pl-ch{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:baseline}
.pl-ch .nm{display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px}.pl-ch .nm i{width:10px;height:10px;border-radius:3px}
.pl-ch .am{font:600 15px/1 var(--display);font-variant-numeric:tabular-nums}
.pl-ch .br{grid-column:1/-1;height:8px;border-radius:99px;background:color-mix(in srgb,var(--fg) 7%,transparent);overflow:hidden}.pl-ch .br i{display:block;height:100%;border-radius:99px}
.pl-ch .pc{grid-column:1/-1;font-size:12px;color:var(--muted);margin-top:-2px}
.pl-cols svg,.pl-proj svg{width:100%;height:auto;display:block;overflow:visible}
.pl-cols .ax,.pl-proj .ax{font:500 11.5px var(--body);fill:var(--muted)}
.pl-cols .gl,.pl-proj .gl{stroke:var(--line)}
.pl-cols g.col{cursor:pointer}.pl-cols g.col:hover rect.sg{opacity:.85}.pl-cols g.col.on .mlab{fill:var(--bc);font-weight:700}
.pl-cols g.col.on rect.bgc{fill:color-mix(in srgb,var(--bc) 7%,transparent)}
.pl-measure{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:32px}
@media(max-width:1000px){.pl-measure{grid-template-columns:1fr}}
.pl-proj .vl{font:700 12px var(--body);fill:var(--fg)}
.pl-gsel{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.pl-gsel button{all:unset;cursor:pointer;padding:8px 12px;border-radius:99px;border:1px solid var(--line);font:600 12.5px/1 var(--body);color:var(--muted)}
.pl-gsel button[aria-pressed="true"]{border-color:var(--bc);color:var(--bc);background:color-mix(in srgb,var(--bc) 8%,transparent)}
.pl-gsel button:focus-visible{outline:2px solid var(--bc)}
.pl-verdict{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:16px;background:color-mix(in srgb,var(--vc,var(--ok)) 10%,transparent);margin-top:12px;font-size:14px;line-height:1.45}
.pl-verdict .pi{color:var(--vc,var(--ok));margin-top:1px}
.pl-kpis{display:flex;flex-direction:column}
.pl-kpi{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:3px 12px;padding:13px 0;border-bottom:1px solid var(--line);align-items:center}
.pl-kpi:last-child{border-bottom:0}
.pl-kpi .ki{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--bc) 12%,transparent);color:var(--bc);grid-row:span 2}
.pl-kpi b{font:600 15px/1.25 var(--display)}.pl-kpi .kt{font:700 13.5px/1.2 var(--body);text-align:right;font-variant-numeric:tabular-nums}
.pl-kpi .kh{font-size:12.5px;color:var(--muted);line-height:1.35}.pl-kpi .kf{font-size:12px;color:var(--muted);text-align:right;white-space:nowrap}
.pl-foot{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;color:var(--muted);font-size:13px;padding:0 4px}

/* ---------- Estrategia ---------- */
.st2-ruler{position:relative;padding:64px 14px 52px;margin-top:6px}
.st2-ruler .bar{height:12px;border-radius:99px;background:color-mix(in srgb,var(--bc) 16%,transparent);position:relative}
.st2-ruler .past{position:absolute;inset:0 auto 0 0;border-radius:99px;background:repeating-linear-gradient(-45deg,color-mix(in srgb,var(--fg) 16%,transparent) 0 5px,transparent 5px 10px)}
.st2-ruler .mo{position:absolute;bottom:6px;font:700 11px/1 var(--body);color:var(--muted);text-transform:uppercase;letter-spacing:.08em;transform:translateX(-50%)}
.st2-ruler .trk{position:absolute;left:14px;right:14px;top:64px;height:12px}
.st2-ruler .today{position:absolute;top:-40px;bottom:-34px;width:2px;background:var(--fg);transform:translateX(-50%)}
.st2-ruler .today span{position:absolute;top:-22px;left:50%;transform:translateX(-50%);font:700 11px/1 var(--body);background:var(--fg);color:var(--panel);padding:5px 8px;border-radius:7px;white-space:nowrap}
.st2-ruler .dot{all:unset;position:absolute;top:50%;width:24px;height:24px;border-radius:50%;transform:translate(-50%,-50%);background:var(--dc);border:3px solid var(--panel);box-shadow:0 2px 8px -2px rgba(0,0,0,.35);cursor:pointer;display:grid;place-items:center;font:700 11px/1 var(--body);color:#fff;transition:transform .15s}
.st2-ruler .dot:hover{transform:translate(-50%,-50%) scale(1.15)}
.st2-ruler .dot:focus-visible{outline:2px solid var(--fg);outline-offset:2px}
.st2-objs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.st2-obj{border-radius:22px;padding:18px;background:var(--inner);display:flex;flex-direction:column;gap:12px;border-top:4px solid var(--ac);min-width:0}
.st2-obj .top{display:flex;gap:14px;align-items:flex-start}
.st2-obj .ring{flex:none;position:relative;width:76px;height:76px}
.st2-obj .ring svg{width:76px;height:76px;transform:rotate(-90deg)}
.st2-obj .ring b{position:absolute;inset:0;display:grid;place-items:center;font:700 18px/1 var(--display);font-variant-numeric:tabular-nums}
.st2-obj .ar2{font:700 11px/1 var(--body);text-transform:uppercase;letter-spacing:.08em;color:var(--ac)}
.st2-obj h3{font:600 17px/1.25 var(--display);margin:6px 0 8px}
.st2-obj .ft{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.st2-obj .ft div{background:var(--panel);border-radius:12px;padding:9px 11px}.st2-obj .ft span{display:block;font-size:11.5px;color:var(--muted)}.st2-obj .ft b{font:600 16px/1.2 var(--display);font-variant-numeric:tabular-nums}
.st2-obj .ft div.mt b{color:var(--ac)}
.st2-obj .why{all:unset;cursor:pointer;display:flex;align-items:center;gap:6px;font:600 13px/1.2 var(--body);color:var(--fg);margin-top:auto}
.st2-obj .why:focus-visible{outline:2px solid var(--bc)}
.st2-obj .why svg{transition:transform .2s;width:16px;height:16px}.st2-obj .why[aria-expanded="true"] svg{transform:rotate(180deg)}
.st2-obj .whyb{font-size:13.5px;line-height:1.5;color:var(--muted);display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;background:var(--panel)}
.st2-obj .whyb b{color:var(--fg)}
.st2-obj input[type=range]{width:100%;accent-color:var(--ac)}
.st2-plays{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:14px}
@media(max-width:1100px){.st2-plays{grid-template-columns:repeat(2,minmax(0,1fr))}}
.st2-play{border-radius:22px;padding:20px;display:flex;flex-direction:column;gap:12px;position:relative;overflow:hidden;background:linear-gradient(170deg,color-mix(in srgb,var(--bc) 11%,var(--inner)),var(--inner) 60%);min-width:0}
.st2-play .no{font:600 54px/.9 var(--display);letter-spacing:-.04em;color:var(--bc)}
.st2-play h3{font:600 18px/1.25 var(--display)}
.st2-play p{font-size:13.5px;line-height:1.5}
.st2-play .why2{font-size:12.5px;color:var(--muted);line-height:1.45;margin-top:auto;padding-top:10px;border-top:1px dashed var(--line)}
.st2-mt{display:flex;gap:4px}.st2-mt span{flex:1;text-align:center;padding:7px 0;border-radius:8px;font:700 11px/1 var(--body);text-transform:uppercase;letter-spacing:.06em;background:color-mix(in srgb,var(--fg) 6%,transparent);color:var(--faint)}
.st2-mt span.on{background:var(--bc);color:#fff}
.st2-tags{display:flex;gap:6px;flex-wrap:wrap}.st2-tags span{font:600 12px/1.25 var(--body);padding:5px 9px;border-radius:99px;background:var(--panel);border:1px solid var(--line)}
.st2-map{display:grid;grid-template-columns:200px repeat(3,minmax(0,1fr));border:1px solid var(--line);border-radius:20px;overflow:hidden}
.st2-map>div{padding:12px 14px;border-bottom:1px solid var(--line);border-left:1px solid var(--line);font-size:13.5px;line-height:1.4;min-width:0}
.st2-map>div.h{background:var(--inner);font:700 12px/1 var(--body);text-transform:uppercase;letter-spacing:.07em;display:flex;align-items:center;gap:8px}
.st2-map>div.h.now{color:var(--bc)}.st2-map>div.h.now:after{content:"Ahora";font-size:10.5px;letter-spacing:.04em;padding:3px 7px;border-radius:99px;background:var(--bc);color:#fff}
.st2-map>div.rt{border-left:0;font-weight:600;display:flex;align-items:center;gap:8px}.st2-map>div.rt i{width:9px;height:9px;border-radius:50%;background:var(--ac);flex:none}
.st2-map>div.c.now{background:color-mix(in srgb,var(--bc) 6%,transparent)}
.st2-map>div:first-child{border-left:0}
.st2-score{width:100%;border-collapse:collapse}
.st2-score th{text-align:left;font:700 11.5px/1 var(--body);text-transform:uppercase;letter-spacing:.07em;color:var(--muted);padding:0 10px 10px}
.st2-score td{padding:12px 10px;border-top:1px solid var(--line);font-size:14px;vertical-align:middle}
.st2-score td b{font:600 15px/1.2 var(--display)}
.st2-score .pb{display:flex;align-items:center;gap:10px;min-width:180px}.st2-score .pb>span{flex:1;height:8px;border-radius:99px;background:color-mix(in srgb,var(--fg) 7%,transparent);position:relative}
.st2-score .pb>span i{position:absolute;inset:0 auto 0 0;border-radius:99px;background:var(--ac)}
.st2-score .pb>span u{position:absolute;top:-5px;bottom:-5px;width:2px;background:var(--fg);opacity:.6}
.st2-avoid{display:flex;gap:8px;flex-wrap:wrap}.st2-avoid span{display:inline-flex;gap:6px;align-items:center;padding:9px 13px;border-radius:12px;background:color-mix(in srgb,var(--bad) 8%,transparent);font-size:13.5px}.st2-avoid .pi{color:var(--bad);width:15px;height:15px}
.st2-geo>summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px;font:600 16px/1.2 var(--display)}
.st2-geo>summary::-webkit-details-marker{display:none}
.st2-geo>summary .pi{color:var(--bc)}.st2-geo[open]>summary{margin-bottom:14px}

/* ---------- Audiencia ---------- */
.au-mix{display:flex;flex-direction:column;gap:12px}
.au-mix .rw{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:center;font-size:12.5px;color:var(--muted);font-weight:600}
.au-mix .st{display:flex;height:36px;gap:3px}
.au-mix .st i{display:flex;align-items:center;justify-content:center;border-radius:9px;font:700 12px/1 var(--body);font-style:normal;color:#fff;min-width:0;overflow:hidden;white-space:nowrap;transition:filter .15s}
.au-mix .st i:hover{filter:brightness(1.1)}
.au-people{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px}
@media(max-width:900px){.au-people{grid-template-columns:1fr}}
.au-card{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:56px minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:16px;border-radius:22px;background:var(--panel);border:1.5px solid var(--line);box-shadow:var(--shadow);transition:transform .2s,border-color .2s}
.au-card:hover{transform:translateY(-2px)}
.au-card[aria-pressed="true"]{border-color:var(--pc);background:color-mix(in srgb,var(--pc) 7%,var(--panel))}
.au-card:focus-visible{outline:2px solid var(--pc);outline-offset:2px}
.au-av{width:56px;height:56px;border-radius:18px;display:grid;place-items:center;font:700 19px/1 var(--display);color:#fff;background:radial-gradient(circle at 30% 25%,color-mix(in srgb,#fff 35%,var(--pc)),var(--pc) 55%,color-mix(in srgb,#000 30%,var(--pc)));position:relative;overflow:hidden;grid-row:span 2}
.au-av:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(135deg,rgba(255,255,255,.12) 0 2px,transparent 2px 7px)}
.au-card b{font:600 16px/1.2 var(--display);align-self:end}.au-card .rl{font-size:12.5px;color:var(--muted);line-height:1.3;align-self:start}
.au-card .sh{grid-row:1/span 2;grid-column:3;text-align:right}.au-card .sh b{display:block;font-size:24px;color:var(--pc);font-variant-numeric:tabular-nums}.au-card .sh span{font-size:11px;color:var(--muted)}
.au-det{display:grid;grid-template-columns:minmax(240px,.85fr) minmax(0,1.3fr) minmax(250px,1fr);gap:26px;border-top:4px solid var(--pc)}
@media(max-width:1150px){.au-det{grid-template-columns:1fr 1fr}.au-det>:first-child{grid-column:1/-1}}
.au-who{display:flex;flex-direction:column;gap:14px}
.au-who .q{font:500 21px/1.35 var(--display);letter-spacing:-.01em;position:relative;padding-top:32px}
.au-who .q .pi{position:absolute;top:0;left:0;width:26px;height:26px;color:var(--pc)}
.au-who .meta{display:flex;flex-wrap:wrap;gap:6px}
.au-who .meta span{font:600 12px/1 var(--body);padding:6px 10px;border-radius:99px;background:var(--inner)}
.au-trig{padding:14px;border-radius:16px;background:color-mix(in srgb,var(--pc) 10%,transparent);font-size:14px;line-height:1.45}
.au-trig b{display:flex;gap:6px;align-items:center;color:var(--pc);font-size:12px;text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px}
.au-mo{display:grid;grid-template-columns:minmax(0,1fr) 2px minmax(0,1fr);gap:0 14px}
.au-mo .axis{background:var(--line);grid-column:2;grid-row:1/span 20}
.au-mo .colh{font:700 11.5px/1 var(--body);text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px}
.au-mo .colh.l{text-align:right;color:var(--bad);grid-column:1}.au-mo .colh.r{color:var(--ok);grid-column:3}
.au-o,.au-m{all:unset;box-sizing:border-box;display:flex;flex-direction:column;gap:5px;padding:8px 0;font-size:13px;line-height:1.3;min-width:0}
.au-o{grid-column:1;align-items:flex-end;text-align:right;cursor:pointer}.au-m{grid-column:3}.au-mo .sp1{grid-column:1}.au-mo .sp3{grid-column:3}
.au-o:focus-visible{outline:2px solid var(--bad);outline-offset:2px;border-radius:6px}
.au-o i,.au-m i{display:block;height:9px;border-radius:99px}
.au-o i{background:color-mix(in srgb,var(--bad) 55%,transparent)}.au-m i{background:color-mix(in srgb,var(--ok) 75%,transparent)}
.au-o[aria-pressed="true"]{font-weight:700}.au-o[aria-pressed="true"] i{background:var(--bad)}
.au-o .tap{font-size:11px;color:var(--muted);font-weight:500}
.au-ans{margin-top:14px;padding:14px 16px;border-radius:16px;background:var(--inner);font-size:14px;line-height:1.5;border-left:3px solid var(--bad)}
.au-ans b{display:block;font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin-bottom:4px}
.au-bars{display:flex;flex-direction:column;gap:9px}
.au-bar{display:grid;grid-template-columns:86px minmax(0,1fr) 40px;gap:10px;align-items:center;font-size:13px}
.au-bar>span{height:10px;border-radius:99px;background:color-mix(in srgb,var(--fg) 7%,transparent);overflow:hidden}.au-bar>span i{display:block;height:100%;border-radius:99px}
.au-bar>em{font-style:normal;font-weight:600}
.au-bar b{text-align:right;font-variant-numeric:tabular-nums}
.au-cont{display:flex;flex-direction:column;gap:8px}
.au-ct{padding:10px 12px;border-radius:14px;background:var(--inner);display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px}
.au-ct b{font-size:13.5px}.au-ct em{font-style:normal;font:700 13px/1 var(--body);color:var(--pc);align-self:center;grid-row:span 2;grid-column:2}
.au-ct span{font-size:12px;color:var(--muted)}
.au-heat{display:grid;gap:4px;font-size:12.5px}
.au-heat .hh{font:700 11.5px/1.2 var(--body);color:var(--muted);text-align:center;padding:4px}
.au-heat .rh{font-weight:600;display:flex;align-items:center;gap:8px;padding-right:6px}.au-heat .rh i{width:9px;height:9px;border-radius:50%;flex:none}
.au-heat .hc{border-radius:10px;min-height:40px;display:grid;place-items:center;font:700 12px/1 var(--body);font-variant-numeric:tabular-nums}
.au-segs{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.au-seg{padding:18px;border-radius:20px;background:var(--inner);display:flex;flex-direction:column;gap:10px;border-top:4px solid var(--sc)}
.au-seg h3{font:600 16px/1.25 var(--display)}.au-seg p{font-size:13.5px;color:var(--muted);line-height:1.45}
.au-seg .nf{display:grid;grid-template-columns:50px minmax(0,1fr) 38px;gap:8px;align-items:center;font-size:12px;color:var(--muted)}
.au-seg .nf>span{height:8px;border-radius:99px;background:color-mix(in srgb,var(--fg) 7%,transparent);overflow:hidden}.au-seg .nf i{display:block;height:100%;background:var(--sc);border-radius:99px}
.au-seg .nf.f i{background:repeating-linear-gradient(-45deg,var(--sc) 0 4px,color-mix(in srgb,var(--sc) 45%,transparent) 4px 8px)}
.au-seg .nf b{color:var(--fg);text-align:right;font-variant-numeric:tabular-nums}
.au-seg .ap{font-size:13px;padding-top:10px;border-top:1px dashed var(--line);margin-top:auto}
.au-story{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:0;position:relative;margin-top:8px}
.au-story:before{content:"";position:absolute;left:10%;right:10%;top:22px;height:2px;background:linear-gradient(90deg,var(--bad),var(--bc),var(--ok))}
.au-story>div{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:0 10px;position:relative}
.au-story .k{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--panel);border:2px solid var(--sc);color:var(--sc);font:700 15px/1 var(--display)}
.au-story b{font:700 11.5px/1.2 var(--body);text-transform:uppercase;letter-spacing:.07em;color:var(--muted)}
.au-story p{font-size:13.5px;line-height:1.45}
@media(max-width:900px){.au-story{grid-template-columns:1fr;gap:14px}.au-story:before{display:none}}
.au-ctx{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap}
.au-ctx .field{flex:1 1 320px}
.au-li{padding:12px 14px;border-radius:14px;background:var(--inner)}.au-li b{font:600 15px/1.25 var(--display)}.au-li p{font-size:13.5px;margin-top:4px}

/* ---------- Embudo ---------- */
.fn2-why{display:flex;gap:14px;align-items:flex-start;padding:16px 18px;border-radius:18px;background:color-mix(in srgb,var(--bc) 8%,var(--panel));border:1px solid color-mix(in srgb,var(--bc) 22%,var(--line));font-size:14.5px;line-height:1.5}
.fn2-why .pi{width:22px;height:22px;color:var(--bc);margin-top:1px}
.fn2-main{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(320px,1fr);gap:26px;align-items:start}
@media(max-width:1050px){.fn2-main{grid-template-columns:1fr}}
.fn2-fun{display:flex;flex-direction:column;align-items:center;padding-top:4px}
.fn2-band{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 20px;height:66px;border-radius:16px;color:#fff;background:color-mix(in srgb,var(--bc) calc(100% - var(--i)*13%),#16110d);transition:transform .2s,box-shadow .2s;min-width:250px}
:root[data-theme="dark"] .fn2-band{background:color-mix(in srgb,var(--bc) calc(100% - var(--i)*13%),#f6f1ea);color:#16110d}
.fn2-band:hover{transform:scale(1.015)}
.fn2-band[aria-pressed="true"]{box-shadow:0 0 0 3px var(--panel),0 0 0 6px var(--bc),0 14px 30px -14px var(--bc)}
.fn2-band:focus-visible{outline:3px solid var(--fg);outline-offset:3px}
.fn2-band b{font:600 16px/1.15 var(--display)}.fn2-band small{display:block;font-size:12px;opacity:.85;font-weight:500;margin-top:2px}
.fn2-band .n{font:600 24px/1 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.02em;text-align:right}
.fn2-gap{display:flex;align-items:center;gap:10px;padding:8px 0;font-size:12.5px;color:var(--muted)}
.fn2-gap .cv{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:99px;font:700 13px/1 var(--body);background:color-mix(in srgb,var(--gc) 14%,transparent);color:var(--gc)}
.fn2-gap .cv .pi{width:14px;height:14px}
.fn2-gap.worst .cv{box-shadow:0 0 0 2px var(--gc)}
.fn2-det{display:flex;flex-direction:column;gap:14px;background:var(--inner);border-radius:22px;padding:20px}
.fn2-det h3{font:600 24px/1.15 var(--display);letter-spacing:-.02em}
.fn2-nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.fn2-nums div{padding:12px;border-radius:14px;background:var(--panel)}.fn2-nums span{display:block;font-size:11.5px;color:var(--muted);line-height:1.25;min-height:2.5em}.fn2-nums b{font:600 20px/1.1 var(--display);font-variant-numeric:tabular-nums}
.fn2-blk{padding:14px 16px;border-radius:16px;background:var(--panel);font-size:14px;line-height:1.5}
.fn2-blk b.t{display:flex;gap:6px;align-items:center;font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin-bottom:4px}
.fn2-blk.do{background:color-mix(in srgb,var(--bc) 12%,var(--panel))}.fn2-blk.do b.t{color:var(--bc)}
.fn2-blk.drop b.t{color:var(--bad)}
.fn2-ideas{display:flex;flex-direction:column;gap:8px}
.fn2-idea{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:14px;background:var(--panel);font-size:13.5px;flex-wrap:wrap}
.fn2-idea .ia{display:flex;gap:6px;align-items:center}
.fn2-sim{width:100%;accent-color:var(--bc);margin:12px 0 6px}
.fn2-simbox{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:28px;align-items:center}
@media(max-width:900px){.fn2-simbox{grid-template-columns:1fr}}
.fn2-res{display:flex;gap:22px;align-items:flex-end;flex-wrap:wrap}
.fn2-res div span{display:block;font-size:12px;color:var(--muted);margin-bottom:4px}.fn2-res div b{font:600 38px/1 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.03em}
.fn2-res .up b{color:var(--ok)}
.fn2-journey{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px;counter-reset:fj}
.fn2-journey div{position:relative;padding:16px;border-radius:18px;background:var(--inner);display:flex;flex-direction:column;gap:4px}
.fn2-journey div:before{counter-increment:fj;content:counter(fj);width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--bc);color:#fff;font:700 12px/1 var(--body);margin-bottom:6px}
.fn2-journey div:not(:last-child):after{content:"";position:absolute;right:-11px;top:28px;width:10px;height:2px;background:var(--bc);opacity:.5}
.fn2-journey b{font:600 15px/1.2 var(--display)}.fn2-journey span{font-size:13px;color:var(--muted)}
.fn2-tmb{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media(max-width:900px){.fn2-tmb{grid-template-columns:1fr}}
.fn2-tmb>div{padding:18px;border-radius:20px;background:var(--inner);display:flex;flex-direction:column;gap:10px}
.fn2-tmb h3{font:600 16px/1.25 var(--display)}.fn2-tmb .tg{font:700 11px/1 var(--body);letter-spacing:.1em;color:var(--bc)}
.fn2-tmb .qa b{display:block;font-size:13.5px}.fn2-tmb .qa p{font-size:13px;color:var(--muted)}
.fn2-tmb ul{margin:0;padding-left:18px;font-size:13.5px;display:flex;flex-direction:column;gap:3px}
`;
  document.head.appendChild(st);
}
function boot(){css();tipInit()}
/* la entrada animada solo corre al abrir la vista, no en cada clic */
function anim(k){const key=k+"|"+(S.cid||"");if(window.__plxLast===key)return "";window.__plxLast=key;return " anim"}

/* encabezado común, igual que el resto de vistas */
const greet=(title,sub,right)=>`<section class="greet"><div class="hello"><h1>${esc(title)}</h1><p class="sub">${sub}</p></div>${right||""}</section>`;
const kpi=(l,v)=>`<div class="kpi"><span class="lbl">${esc(l)}</span><span class="num">${v}</span></div>`;
const bh=(icon,ey,h2,p,extra)=>`<div class="bh"><div><span class="ey">${si(icon)} ${ey}</span><h2>${h2}</h2>${p?`<p>${p}</p>`:""}</div>${extra||""}</div>`;

/* ======================================================================
   PLAN 2027
   ====================================================================== */
const LANES=[["eventos","Eventos y stands","var(--pl-ev)","stand"],["premios","Premiaciones","var(--pl-aw)","award"],["gremiales","Gremiales","var(--pl-gr)","guild"],["pauta","Pauta","var(--pl-pa)","ads"],["email","Email marketing","var(--pl-em)","mail"],["contenido","Contenido","var(--pl-co)","pen"]];
const laneOf=t=>t==="stand"||t==="networking"?"eventos":t==="premio"?"premios":t==="gremial"?"gremiales":t==="pauta"?"pauta":t==="email"?"email":"contenido";
const TYPEL={stand:"Con stand",networking:"Networking",premio:"Premiación",gremial:"Gremial",pauta:"Pauta",email:"Email",contenido:"Contenido"};
const BCH=[["pauta","Pauta digital","var(--pl-pa)"],["eventos","Eventos, stands y premios","var(--pl-ev)"],["contenido","Contenido y producción","var(--pl-co)"],["gremiales","Gremiales","var(--pl-gr)"],["email","Email marketing","var(--pl-em)"],["herramientas","Herramientas","#8a8f98"],["reserva","Reserva","color-mix(in srgb,var(--fg) 28%,transparent)"]];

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
  if(f&&f.revenue>0){const y=f.revenue*(f.mktPct??8)/100;const tot=Object.values(f.alloc).reduce((a,b)=>a+(+b||0),0)||1;const sh=k=>Math.round(y*(+f.alloc[k]||0)/tot);
    budget={pauta:Array(12).fill(sh("ads")),eventos:Array(12).fill(sh("events")),contenido:Array(12).fill(sh("content")),gremiales:Array(12).fill(sh("assoc")),email:Array(12).fill(0),herramientas:Array(12).fill(sh("tools")),reserva:Array(12).fill(sh("other"))}}
  return {year:2027,currency:f?.currency||"GTQ",headline:"",goals,quarters:[],items,allYear,budget,measures:[],derived:true};
}
const DEF_MEASURES=[{kpi:"Leads calificados",how:"Contactos que pasan a Oportunidades",freq:"Cada semana",target:"Según la meta del mes"},{kpi:"Costo por lead",how:"Gasto de pauta ÷ leads",freq:"Cada semana",target:"Bajar mes a mes"},{kpi:"Ventas nuevas",how:"Oportunidades ganadas",freq:"Cada mes",target:"La meta del trimestre"},{kpi:"Retorno de cada evento",how:"Ventas del evento ÷ lo invertido",freq:"Al mes del evento",target:"3 veces lo invertido"}];

viewPlan27=function(c){
  boot();const an=anim("plan");
  const t=(S.ofTasks||[]).find(x=>x.id==="plan2027")||null;
  let txt=(t&&t.out)||(S.plan27&&S.plan27.out)||"";const adm=ofAdm();
  if(!adm)txt=txt.split(/\n\s*#{1,4}\s*Para tu revisi[oó]n/i)[0].replace(/\n\s*Cambios aplicados:[^\n]*$/i,"");
  const stt=t?t.st:(S.plan27&&S.plan27.out?"aprobado":""),lab={trabajando:"En preparación",cambios:"Con cambios pedidos",revisar:"Listo para que lo revises",aprobado:"Aprobado"}[stt]||"";
  const ld=p27Load(c);
  const P=ld.data||(ld.loaded?p27Derive(c,txt):null);
  const cur=P?.currency||"GTQ";
  const yearTot=P&&P.budget?BCH.reduce((a,[k])=>a+L(P.budget[k]).reduce((x,y)=>x+(+y||0),0),0):0;
  const acts=P?L(P.items).length+L(P.allYear).length:0;
  const right=`${yearTot?kpi("Inversión 2027",esc(fmk(yearTot,cur))):""}${acts?kpi("Acciones en el año",acts):""}${t?`<div class="row" style="align-items:center;gap:10px;position:relative"><span class="pill" style="--pc:${stt==="aprobado"?"var(--ok)":stt==="revisar"?"var(--warn)":"var(--faint)"}">${esc(lab)}</span>${stt==="revisar"?`<button class="btn ok" data-act="ofApprove" data-id="plan2027">Aprobar</button><button class="btn" data-act="ofOpen" data-id="plan2027">Pedir cambios</button>`:""}</div>`:""}`;
  const head=greet("Plan 2027",`El plan de crecimiento de ${esc(c.name)} para todo el año, de lo grande a lo pequeño: metas, trimestres, lo que se hace cada mes, cuánto cuesta y cómo se mide.`,right);
  if(S.p27Text&&txt)return head+`<div class="plx${an}"><div class="pl-foot"><span>Texto completo del equipo</span><button class="btn sm" data-act="p27Toggle">Ver como tablero</button></div><section class="dash" style="${cvars(c)};--c2:var(--c)">${ofMd(txt)}</section></div>${ofSheet(c)}`;
  if(!P)return head+`<div class="plx${an}"><div class="box"><div class="thinkrow thinking">${loopSvg()} Cargando el plan…</div></div></div>`;
  const empty=!L(P.items).length&&!L(P.allYear).length&&!L(P.goals).length;
  if(empty)return head+`<div class="plx${an}">${p27Hero(c,P,txt)}${p27Timeline(c,P)}</div>${ofSheet(c)}`;
  const note=stt==="revisar"?`<div class="pl-verdict" style="--vc:var(--warn);margin:0">${si("flag")}<span><b>Borrador para tu revisión.</b> Revísalo y apruébalo, o pide cambios y el equipo lo rehace esta madrugada.</span></div>`:"";
  return head+`<div class="plx${an}">${note}${p27Hero(c,P,txt)}${L(P.goals).length?p27Goals(c,P):""}${p27Timeline(c,P)}${P.budget?p27Budget(c,P):p27NoBudget()}${p27Measure(c,P)}
   <div class="pl-foot"><span>${P.derived?"Armado con el texto del equipo, la estrategia y los números de la marca.":`Actualizado ${esc(fmtTs(P.updatedAt||Date.now()))}. El sistema recalcula la proyección cada semana.`}</span>${txt?`<button class="btn sm" data-act="p27Toggle">Ver texto completo del equipo</button>`:""}</div></div>${ofSheet(c)}`;
};
function p27Hero(c,P,txt){
  const g=L(P.goals)[0];
  const line=P.headline||(g?`La meta principal de 2027 es pasar de ${fu(g.base,g.unit)} a ${fu(g.target,g.unit)} en ${String(g.label).toLowerCase()}.`:(txt?`El equipo armó el plan de ${c.name} para 2027. Abajo está, mes a mes.`:`El plan de ${c.name} para 2027 todavía se está armando.`));
  const steps=[["pl-metas","Metas del año","Qué queremos lograr"],["pl-ano","Trimestres y meses","Qué se hace y cuándo"],["pl-dinero","Presupuesto","Cuánto va a cada canal"],["pl-medir","Medición","Cómo sabemos si funciona"]];
  return `<section class="box hero rise"><div><span class="ey">${si("target")} La conclusión</span><p class="lead">${esc(line)}</p><p class="sub2">El sistema analiza y proyecta; tú solo revisas. Toca cada parte para ir directo.</p></div>
   <nav class="pl-steps" aria-label="Partes del plan">${steps.map((s,i)=>`<button data-act="plGo" data-v="${s[0]}"><span class="n">${i+1}</span><b>${s[1]}</b><span>${s[2]}</span></button>`).join("")}</nav></section>`;
}
function p27Goals(c,P){
  const sel=Math.min(+(S.plG||0),P.goals.length-1);
  return `<section class="box rise" id="pl-metas">${bh("flag","1 · Metas del año",`Lo que ${esc(c.name)} debe lograr en 2027`,"La barra va del punto de partida a la meta. Los círculos son lo que toca lograr cada trimestre y la raya oscura es a dónde llegaríamos si seguimos al ritmo de hoy.")}
   <div class="pl-goals">${P.goals.map((g,i)=>{const span=(g.target-g.base)||1;const X=v=>Math.max(0,Math.min(100,(v-g.base)/span*100));const pj=g.proj?L(g.proj).slice(-1)[0]:null;
     const ok=pj==null||pj>=g.target*.97;const gap=pj!=null?g.target-pj:0;
     return `<button class="pl-goal" data-act="plGoal" data-v="${i}" aria-pressed="${i===sel}"><span class="gl">${esc(g.label)}</span><span class="gv"><b>${esc(fu(g.target,g.unit))}</b><span>hoy ${esc(fu(g.base,g.unit))}</span></span>
      <span class="pl-track" data-tip="${tip(`<b>${esc(g.label)}</b>Hoy ${esc(fu(g.base,g.unit))} · meta ${esc(fu(g.target,g.unit))}${pj!=null?"<br>Al ritmo de hoy: "+esc(fu(pj,g.unit)):""}`)}"><span class="fill" style="width:${pj!=null?X(pj):100}%"></span>${L(g.plan).map((v,q)=>`<span class="ms" style="left:${X(v)}%"><em>T${q+1}</em></span>`).join("")}${pj!=null?`<span class="pj" style="left:${X(pj)}%"></span>`:""}</span>
      <span class="gn" style="color:${ok?"var(--ok)":"var(--warn)"}">${si(ok?"check":"bolt")}<span>${pj==null?"Meta repartida por trimestre":ok?"Al ritmo de hoy, se cumple":`Al ritmo de hoy faltarían ${esc(fu(gap,g.unit))}`}</span></span></button>`}).join("")}</div></section>`;
}
function p27Timeline(c,P){
  const q=S.plQ==null?"all":S.plQ;const months=q==="all"?[...Array(12).keys()]:[0,1,2].map(i=>(+q)*3+i);
  const items=L(P.items);const tot=m=>P.budget?BCH.reduce((a,[k])=>a+(+L(P.budget[k])[m]||0),0):items.filter(i=>i.m===m).reduce((a,i)=>a+(i.cost||0),0);
  const mx=Math.max(1,...[...Array(12).keys()].map(tot));
  let sel=S.plM;if(sel==null||!months.includes(sel)){const now=new Date();sel=now.getFullYear()===P.year&&months.includes(now.getMonth())?now.getMonth():(months.find(m=>items.some(i=>i.m===m))??months[0])}
  const qs=L(P.quarters);const lanes=LANES.filter(l=>items.some(i=>laneOf(i.type)===l[0]));const showL=lanes.length?lanes:LANES.slice(0,3);
  const cols=months.length;const lastL=showL.length-1;
  const grid=`<div class="pl-tl ${q==="all"?"":"q"}" style="--cols:${cols}">
    <div class="corner">Mes e inversión</div>${months.map(m=>`<button class="hd ${m===sel?"on":""}" data-act="plMonth" data-v="${m}" aria-pressed="${m===sel}" data-tip="${tip(`<b>${cap(MES[m])}</b>${esc(fm(tot(m),P.currency))} · ${items.filter(i=>i.m===m).length} acciones`)}"><b>${q==="all"?MESC[m]:MES[m]}</b><span class="bb"><i style="height:${Math.max(6,tot(m)/mx*100)}%"></i></span><small>${esc(fmk(tot(m),P.currency))}</small></button>`).join("")}
    ${showL.map(([k,l,col,icn],li)=>`<div class="ln ${li===lastL?"last":""}" style="--lc:${col}">${si(icn)}<span>${l}</span></div>${months.map(m=>`<div class="cell ${m===sel?"on":""} ${li===lastL?"last":""}">${items.filter(i=>i.m===m&&laneOf(i.type)===k).map(i=>`<button class="pl-chip" style="--lc:${col}" data-act="plMonth" data-v="${m}" data-tip="${tip(`<b>${esc(i.title)}</b>${esc(TYPEL[i.type]||"")}${i.mode?" · "+esc(i.mode):""}${i.cost?"<br>"+esc(fm(i.cost,P.currency)):""}`)}">${esc(i.title)}</button>`).join("")}</div>`).join("")}`).join("")}</div>`;
  const mi=items.filter(i=>i.m===sel);const qn=Math.floor(sel/3);const Q=qs[qn];
  const mb=P.budget?BCH.map(([k,l,col])=>[l,col,+L(P.budget[k])[sel]||0]).filter(x=>x[2]>0):[];const mt=mb.reduce((a,x)=>a+x[2],0)||tot(sel);
  const detail=`<div class="pl-month" aria-live="polite"><div><span class="ey">${si("cal")} ${cap(MES[sel])} ${P.year}${Q?" · T"+(qn+1)+" · "+esc(Q.theme):""}</span><h3>Qué se hace en ${MES[sel]}</h3>
     ${mi.length?`<div class="pl-acts">${mi.map(i=>{const ln=LANES.find(l=>l[0]===laneOf(i.type));return `<article class="pl-act" style="--lc:${ln[2]}"><span class="at">${si(i.type==="networking"?"net":ln[3])} ${esc(TYPEL[i.type]||ln[1])}${i.cost?`<em>${esc(fm(i.cost,P.currency))}</em>`:""}</span><h4>${esc(i.title)}</h4>${i.mode?`<p><b style="color:var(--fg)">${esc(i.mode)}.</b> ${esc(i.why||"")}</p>`:i.why?`<p>${inlineMd(i.why)}</p>`:""}${i.kpi?`<span class="kp">${si("target")}<span>Cómo se mide: ${esc(i.kpi)}</span></span>`:""}</article>`}).join("")}</div>`:`<p class="muted" style="margin-top:10px">Este mes no hay acciones especiales; corren la pauta, el contenido y el correo de siempre.</p>`}</div>
     <div class="pl-mb"><span class="ey" style="color:var(--muted)">${si("coin")} Inversión del mes</span><span class="tot">${esc(fm(mt,P.currency))}</span>${mb.length?`<div class="pl-stack">${mb.map(x=>`<i style="width:${x[2]/mt*100}%;background:${x[1]}" data-tip="${tip(`<b>${esc(x[0])}</b>${esc(fm(x[2],P.currency))}`)}"></i>`).join("")}</div><div class="pl-leg">${mb.map(x=>`<div><i style="background:${x[1]}"></i>${esc(x[0])}<b>${esc(fmk(x[2],P.currency))}</b></div>`).join("")}</div>`:`<p class="muted" style="font-size:13px">Suma de los costos de las acciones del mes.</p>`}</div></div>`;
  return `<section class="box rise" id="pl-ano">${bh("cal","2 · Trimestres y meses","El año, mes a mes","Elige un trimestre para acercarte. Toca un mes o una acción para ver el detalle y cuánto cuesta.")}
   <div class="pl-qtabs" role="group" aria-label="Trimestre"><button data-act="plQ" data-v="all" aria-pressed="${q==="all"}"><b>Todo el año</b><span>${items.length} acciones en 12 meses</span></button>${[0,1,2,3].map(i=>`<button data-act="plQ" data-v="${i}" aria-pressed="${String(q)===String(i)}"><b>T${i+1}${qs[i]?" · "+esc(qs[i].theme):""}</b><span>${qs[i]?esc(qs[i].focus):MESC[i*3]+" a "+MESC[i*3+2]}</span></button>`).join("")}</div>
   ${L(P.allYear).length?`<div class="pl-allyear"><span class="pill2" style="--pc:var(--fg)">Todo el año</span>${P.allYear.map(i=>{const ln=LANES.find(l=>l[0]===laneOf(i.type));return `<span class="pill2" style="--pc:${ln[2]}" data-tip="${tip(esc(i.why||i.title))}"><i></i>${esc(i.title)}</span>`}).join("")}</div>`:""}
   <div style="overflow-x:auto">${grid}</div>${detail}</section>`;
}
function p27Budget(c,P){
  const cur=P.currency;const rows=BCH.map(([k,l,col])=>({k,l,col,m:L(P.budget[k]).map(v=>+v||0)})).map(r=>({...r,t:r.m.reduce((a,b)=>a+b,0)})).filter(r=>r.t>0);
  const total=rows.reduce((a,r)=>a+r.t,0)||1;const byT=[...rows].sort((a,b)=>b.t-a.t);
  const mt=[...Array(12).keys()].map(m=>rows.reduce((a,r)=>a+r.m[m],0));const flat=Math.max(...mt)-Math.min(...mt)<1;
  const top=[...mt.keys()].sort((a,b)=>mt[b]-mt[a]).slice(0,3).sort((a,b)=>a-b);
  const sel=S.plM;const W=720,H=250,pl=48,pb=28,pt=12;const cw=(W-pl)/12;const mx=Math.max(...mt)*1.08||1;const Y=v=>H-pb-(v/mx)*(H-pb-pt);
  const ticks=[0,.25,.5,.75,1].map(f=>mx/1.08*f);
  const svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Inversión por mes y canal">${ticks.map(v=>`<line class="gl" x1="${pl}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${pl-8}" y="${Y(v)+4}" text-anchor="end">${esc(fmk(v,cur))}</text>`).join("")}
   ${mt.map((v,m)=>{let y0=H-pb;const x=pl+m*cw+cw*.18,w=cw*.64;return `<g class="col ${sel===m?"on":""}" data-act="plMonth" data-v="${m}" data-tip="${tip(`<b>${cap(MES[m])}: ${esc(fm(v,cur))}</b>${rows.filter(r=>r.m[m]>0).map(r=>esc(r.l)+": "+esc(fmk(r.m[m],cur))).join("<br>")}`)}"><rect class="bgc" x="${pl+m*cw}" y="${pt}" width="${cw}" height="${H-pb-pt}" rx="8" fill="transparent"/>${rows.map(r=>{const h=r.m[m]/mx*(H-pb-pt);if(h<=0)return "";y0-=h;return `<rect class="sg" x="${x}" y="${y0+1}" width="${w}" height="${Math.max(0,h-2)}" rx="3" fill="${r.col}"/>`}).join("")}<text class="ax mlab" x="${pl+m*cw+cw/2}" y="${H-8}" text-anchor="middle">${MESC[m]}</text></g>`}).join("")}</svg>`;
  return `<section class="box rise" id="pl-dinero">${bh("coin","3 · Presupuesto",`Se invierten ${esc(fm(total,cur))} en el año`,`El ${Math.round(byT[0].t/total*100)} % va a ${esc(byT[0].l.toLowerCase())}.${flat?"":` Los meses más fuertes son ${top.map(m=>MES[m]).join(", ").replace(/, ([^,]*)$/," y $1")}.`} Pasa el cursor por cada columna para ver el detalle; toca una para ver ese mes en la línea de tiempo.`)}
   <div class="pl-budget"><div class="pl-chs">${byT.map(r=>`<div class="pl-ch"><span class="nm"><i style="background:${r.col}"></i>${esc(r.l)}</span><span class="am">${esc(fm(r.t,cur))}</span><span class="br"><i style="width:${r.t/byT[0].t*100}%;background:${r.col}"></i></span><span class="pc">${Math.round(r.t/total*100)} % del total · ${esc(fmk(r.t/12,cur))} al mes en promedio</span></div>`).join("")}</div>
   <div class="pl-cols">${svg}</div></div></section>`;
}
function p27NoBudget(){return `<section class="box" id="pl-dinero">${bh("coin","3 · Presupuesto","Falta la facturación para calcular el presupuesto","Con la facturación en Números e inversión, el sistema reparte la inversión del año por canal y por mes.",`<button class="btn" data-act="view" data-v="invest">Ir a Números e inversión</button>`)}</section>`}
function p27Measure(c,P){
  const gs=L(P.goals);const sel=Math.min(+(S.plG||0),Math.max(0,gs.length-1));const g=gs[sel];const ms=L(P.measures).length?P.measures:DEF_MEASURES;
  let chart="";
  if(g){const W=600,H=250,pl=62,pr=120,pt=26,pb=34;const xs=["Hoy","T1","T2","T3","T4"];const X=i=>pl+i*(W-pl-pr)/4;
    const pv=[g.base,...L(g.plan)],jv=g.proj?[g.base,...L(g.proj)]:null;const all=[...pv,...(jv||[])];const lo=Math.min(...all),hi=Math.max(...all);const pad=(hi-lo)*.14||1;const y0=lo-pad,y1=hi+pad;const Y=v=>H-pb-(v-y0)/(y1-y0)*(H-pb-pt);
    const path=a=>a.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(v).toFixed(1)).join("");
    const ticks=[0,1,2,3].map(i=>y0+(y1-y0)*i/3);const tl=v=>g.unit==="$"||g.unit==="Q"?fmk(v,g.unit==="$"?"USD":"GTQ"):fu(Math.round(v),g.unit);
    const pj=jv?jv[4]:null;const gap=pj!=null?g.target-pj:0;const close=jv&&Math.abs(Y(jv[4])-Y(pv[4]))<18;
    chart=`<div class="pl-proj"><div class="pl-gsel" role="group" aria-label="Meta">${gs.map((x,i)=>`<button data-act="plGoal" data-v="${i}" aria-pressed="${i===sel}">${esc(x.label)}</button>`).join("")}</div>
     <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Meta y proyección de ${esc(g.label)}">${ticks.map(v=>`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${pl-10}" y="${Y(v)+4}" text-anchor="end">${esc(tl(v))}</text>`).join("")}
      ${xs.map((x,i)=>`<text class="ax" x="${X(i)}" y="${H-10}" text-anchor="middle">${x}</text>`).join("")}
      ${jv?`<path d="${path(jv)} L${X(4)},${H-pb} L${X(0)},${H-pb}Z" fill="color-mix(in srgb,var(--fg) 5%,transparent)"/><path d="${path(jv)}" fill="none" stroke="var(--fg)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`:""}
      <path d="${path(pv)}" fill="none" stroke="var(--bc)" stroke-width="2.6" stroke-dasharray="7 6" stroke-linecap="round"/>
      ${jv?jv.map((v,i)=>i?`<circle cx="${X(i)}" cy="${Y(v)}" r="4.5" fill="var(--fg)" opacity=".8"/>`:"").join(""):""}
      ${pv.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="6" fill="var(--panel)" stroke="var(--bc)" stroke-width="2.5"/>`).join("")}
      ${pv.map((v,i)=>`<rect x="${X(i)-22}" y="${pt}" width="44" height="${H-pb-pt}" fill="transparent" data-tip="${tip(`<b>${xs[i]}</b>Meta: ${esc(fu(v,g.unit))}${jv?"<br>Proyección: "+esc(fu(jv[i],g.unit)):""}`)}"/>`).join("")}
      <text class="vl" x="${X(4)+12}" y="${Y(pv[4])+(close?-6:4)}" style="fill:var(--bc)">Meta ${esc(fu(pv[4],g.unit))}</text>
      ${jv?`<text class="vl" x="${X(4)+12}" y="${Y(jv[4])+(close?14:4)}">Al ritmo de hoy ${esc(fu(jv[4],g.unit))}</text>`:""}</svg>
     <div class="lgd" style="margin-top:6px"><span><i style="background:var(--bc)"></i>Meta por trimestre</span>${jv?`<span><i style="background:var(--fg)"></i>Lo que proyecta el sistema con los datos de hoy</span>`:""}</div>
     ${jv?`<div class="pl-verdict" style="--vc:${gap>0?"var(--warn)":"var(--ok)"}">${si(gap>0?"bolt":"check")}<span>${gap>0?`<b>Al ritmo de hoy faltarían ${esc(fu(gap,g.unit))} para la meta.</b> Lo que cierra la diferencia son los eventos con stand y la temporada fuerte de pauta. Si un trimestre queda debajo de la línea, se mueve dinero de la reserva al canal que mejor esté funcionando.`:`<b>Al ritmo de hoy se cumple la meta.</b> El sistema avisa si un trimestre queda debajo de la línea.`}</span></div>`:""}</div>`}
  return `<section class="box rise" id="pl-medir">${bh("chart","4 · Medición, lo más importante","Cómo sabemos si el plan funciona","Cada meta se compara contra lo que proyecta el sistema con los datos reales. Si las líneas se separan, se ajusta el mes siguiente, no al final del año.")}
   <div class="pl-measure">${chart||`<p class="muted">Cuando el plan tenga metas con números, aquí se ve la meta contra la proyección.</p>`}
   <div><div class="au-h"><span>Lo que se mide</span><span>Meta · cada cuánto</span></div><div class="pl-kpis">${ms.map((m,i)=>`<div class="pl-kpi"><span class="ki">${si(["target","coin","cal","flag","chart"][i%5])}</span><b>${esc(m.kpi)}</b><span class="kt">${esc(m.target||"")}</span><span class="kh">${esc(m.how||"")}</span><span class="kf">${esc(m.freq||"")}</span></div>`).join("")}</div></div></div></section>`;
}
A.plGo=b=>{const el=document.getElementById(b.dataset.v);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})};
A.plQ=b=>{S.plQ=b.dataset.v==="all"?"all":+b.dataset.v;S.plM=null;render()};
A.plMonth=b=>{S.plM=+b.dataset.v;if(S.plQ!=null&&S.plQ!=="all"&&Math.floor(S.plM/3)!==+S.plQ)S.plQ="all";render()};
A.plGoal=b=>{S.plG=+b.dataset.v;render()};

/* ======================================================================
   ESTRATEGIA DEL TRIMESTRE
   ====================================================================== */
function qElapsed(st){
  const now=new Date();const Q=quarterOf();
  const mi=MESC.indexOf(String((st?.months||[])[0]||"").toLowerCase());
  if(mi<0||(st?.quarter&&st.quarter!==Q.label)){const q0=new Date(now.getFullYear(),Math.floor(now.getMonth()/3)*3,1),q1=new Date(q0.getFullYear(),q0.getMonth()+3,1);return {el:(now-q0)/(q1-q0),left:Math.ceil((q1-now)/864e5),cm:now.getMonth()%3}}
  let q0=new Date(now.getFullYear(),mi,1);if(q0>now)q0=new Date(now.getFullYear()-1,mi,1);const q1=new Date(q0.getFullYear(),q0.getMonth()+3,1);
  return {el:Math.max(0,Math.min(1,(now-q0)/(q1-q0))),left:Math.max(0,Math.ceil((q1-now)/864e5)),cm:Math.max(0,Math.min(2,(now.getFullYear()-q0.getFullYear())*12+now.getMonth()-q0.getMonth()))};
}
const stState=(p,el)=>{const e=el*100;return p>=e-8?["Va bien","var(--ok)","ok"]:p>=e-25?["Va justo","var(--warn)","mid"]:["Atrasado","var(--bad)","late"]};
const andJoin=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];
viewStrategy=function(c){
  boot();const an=anim("strategy");
  const st=S.strategy;const g=S.stratRun;const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const Q=st?.quarter?{label:st.quarter,months:st.months||quarterOf().months,range:st.range||""}:quarterOf();
  const list=L(st?.strategies);const T=qElapsed(st);
  const avg=list.length?Math.round(list.reduce((a,x)=>a+(Number(x.progress)||0),0)/list.length):0;
  const right=`${list.length?kpi("Avance promedio",avg+"<small>%</small>")+kpi("Quedan",T.left+`<small>días</small>`):""}<button class="btn ${st?"":"ink"} lg" data-act="genStrat" ${ai&&!g.running?"":"disabled"}>${ic("spark")} ${st?"Rehacer con datos de hoy":"Generar estrategia"}</button>`;
  const head=greet("Estrategia del trimestre",`${esc(Q.label)}${Q.range?" · "+esc(Q.range):""} · Qué queremos lograr en ${esc(c.name)} este trimestre, por qué lo elegimos, cómo lo vamos a hacer y cómo lo medimos.`,right);
  const run=`${g.running?`<div class="thinkrow thinking">${loopSvg()} Cruzando ${S.trends.length} tendencias, ${S.comps.length} competidores, pipeline y campañas… <button class="btn sm" data-act="stopStrat">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  const geo=`<details class="box st2-geo"><summary>${si("eye")} Jugada extra: que la IA nos recomiende cuando el cliente pregunta</summary>${geoPlayPanel(c)}</details>`;
  if(!st)return head+run+`<div class="plx${an}">${emptyBox("Aún no hay estrategia para "+c.name,"Genérala con las tendencias, la competencia y los resultados que ya están cargados.")}${geo}</div>`;
  const rows=list.map((x,i)=>{const p=Math.max(0,Math.min(100,Number(x.progress)||0));return {...x,_i:i,p,s:stState(p,T.el),A:areaOf(x.area)}});
  const late=rows.filter(r=>r.s[2]==="late"),mid=rows.filter(r=>r.s[2]==="mid"),ok=rows.filter(r=>r.s[2]==="ok");
  const elp=Math.round(T.el*100);
  const verdict=`Ya pasó el ${elp} % del trimestre y el avance promedio es ${avg} %. ${ok.length} de ${rows.length} objetivos van bien${late.length?`; ${late.length===1?"el que necesita atención es":"necesitan atención"} ${andJoin(late.map(r=>"«"+r.title+"»"))}`:""}${mid.length?`; ${andJoin(mid.map(r=>"«"+r.title+"»"))} ${mid.length===1?"va":"van"} justo`:""}.`;
  const ruler=`<div class="st2-ruler" role="img" aria-label="Avance de cada objetivo comparado con el tiempo que ya pasó"><div class="bar"><span class="past" style="width:${elp}%"></span></div>
    ${(Q.months||[]).map((m,i)=>`<span class="mo" style="left:calc(14px + (100% - 28px)*${(i+.5)/3})">${esc(m)}</span>`).join("")}
    <div class="trk"><span class="today" style="left:${elp}%"><span>Hoy · ${elp} %</span></span>
    ${rows.map((r,k)=>{const ord=[...rows].sort((x,y)=>x.p-y.p).indexOf(r);const off=[0,-15,15,-30,30,-45,45][ord%7];return `<button class="dot" style="left:${r.p}%;--dc:${r.s[1]};top:calc(50% + ${off}px)" data-act="stOpen" data-v="${r._i}" data-tip="${tip(`<b>${esc(r.title)}</b>${r.p} % de avance · ${esc(r.s[0])}`)}" aria-label="${esc(r.title)}: ${r.p} %">${k+1}</button>`}).join("")}</div></div>`;
  const hero=`<section class="box hero one rise"><div><span class="ey">${si("target")} Cómo vamos</span><p class="lead">${esc(verdict)}</p>${st.positioning?`<p class="sub2"><b style="color:var(--fg)">Posicionamiento:</b> ${esc(st.positioning)}</p>`:""}</div><div>${ruler}<div class="lgd"><span><i style="background:var(--ok)"></i>Va bien</span><span><i style="background:var(--warn)"></i>Va justo</span><span><i style="background:var(--bad)"></i>Atrasado</span><span class="muted">Cada número es un objetivo; la raya rayada es el tiempo que ya pasó</span></div></div></section>`;
  const open=S.stOpen;
  const ring=p=>{const r=31,C=2*Math.PI*r;return `<svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="${r}" fill="none" stroke="color-mix(in srgb,var(--fg) 9%,transparent)" stroke-width="7"/><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--ac)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(p/100*C).toFixed(1)} ${C.toFixed(1)}"/></svg>`};
  const objs=`<section class="box rise" id="st2-objs">${bh("flag","Objetivos",`Lo que queremos lograr en ${esc(Q.label)}`,"Cada objetivo tiene su número de hoy, su meta y su avance. Toca «¿Por qué este objetivo?» para ver de dónde salió y qué se hace cada mes.")}
   <div class="st2-objs">${rows.map((r,k)=>`<article class="st2-obj" id="st2-o${r._i}" style="--ac:${r.A[2]}"><div class="top"><div class="ring">${ring(r.p)}<b>${r.p}%</b></div><div style="min-width:0"><span class="ar2">${k+1} · ${esc(r.A[1])}</span><h3>${esc(r.title)}</h3><span class="pill2" style="--pc:${r.s[1]}"><i></i>${esc(r.s[0])}</span></div></div>
     ${r.objective?`<p style="font-size:14px;line-height:1.45">${esc(r.objective)}</p>`:""}
     <div class="ft"><div><span>Hoy${r.kpi?" · "+esc(r.kpi):""}</span><b>${esc(r.baseline||"Sin dato")}</b></div><div class="mt"><span>Meta al cierre</span><b>${esc(r.target||"—")}</b></div></div>
     ${S.canWrite?`<label style="font-size:12px;color:var(--muted)">Mover el avance<input type="range" min="0" max="100" step="5" value="${r.p}" id="sp2-${r._i}" data-act-change="stratProg" data-i="${r._i}" aria-label="Avance de ${esc(r.title)}"></label>`:""}
     <button class="why" data-act="stOpen" data-v="${r._i}" aria-expanded="${open===r._i}">¿Por qué este objetivo? ${ic("chev")}</button>
     ${open===r._i?`<div class="whyb rise">${r.why?`<span>${esc(r.why)}</span>`:""}${Object.keys(r.months||{}).length?(Q.months||[]).map(m=>`<span><b>${esc(cap(m))}:</b> ${esc(L((r.months||{})[m]).join("; ")||"—")}</span>`).join(""):""}${r.basedOn?`<span style="font-size:12px">Basado en: ${esc(r.basedOn)}</span>`:""}<span><button class="btn sm" data-act="ask" data-q="${esc("Ayúdame a ejecutar esta estrategia para "+c.name+": "+r.title+". Objetivo: "+(r.objective||"")+". Dame el plan de las próximas 2 semanas con piezas y tareas concretas.")}">Ejecutar con Loop</button></span></div>`:""}</article>`).join("")}</div></section>`;
  const plays=L(st.plays).length?st.plays:rows.slice(0,4).map(r=>({title:r.title,what:L(r.actions).join(". ")||L(Object.values(r.months||{}).flat()).slice(0,2).join(". "),objs:[r._i],months:[1,1,1],why:r.why}));
  const pl=`<section class="box rise">${bh("bolt",`Las ${plays.length} jugadas`,"Cómo lo vamos a lograr","Pocas jugadas, bien hechas. Cada una dice qué se hace, en qué meses y qué objetivo mueve.")}
   <div class="st2-plays" style="--n:${Math.min(4,plays.length)}">${plays.map((p,i)=>`<article class="st2-play"><span class="no">${String(i+1).padStart(2,"0")}</span><h3>${esc(p.title)}</h3><p>${esc(p.what||"")}</p>
     <div class="st2-mt">${(Q.months||[]).map((m,j)=>`<span class="${L(p.months)[j]?"on":""}">${esc(m)}</span>`).join("")}</div>
     ${L(p.objs).length?`<div class="st2-tags">${p.objs.map(o=>rows[o]?`<span>Mueve: ${esc(rows[o].title)}</span>`:"").join("")}</div>`:""}
     ${p.why?`<span class="why2">${esc(p.why)}</span>`:""}</article>`).join("")}</div></section>`;
  const fa=S.stratArea||"all";const areas=STRAT_AREAS.filter(([k])=>rows.some(x=>x.area===k));const vis=rows.filter(r=>fa==="all"||r.area===fa);
  const map=`<section class="box rise">${bh("cal","Mes a mes","Qué toca cada mes","Las acciones de cada objetivo en los tres meses del trimestre.",areas.length>1?`<div class="seg" role="group" aria-label="Área"><button data-act="stratArea" data-v="all" aria-pressed="${fa==="all"}">Todas</button>${areas.map(([k,l])=>`<button data-act="stratArea" data-v="${k}" aria-pressed="${fa===k}">${esc(l)}</button>`).join("")}</div>`:"")}
   <div style="overflow-x:auto"><div class="st2-map" style="min-width:760px"><div class="h">Objetivo</div>${(Q.months||[]).map((m,j)=>`<div class="h ${j===T.cm?"now":""}">${esc(m)}</div>`).join("")}
    ${vis.map(r=>`<div class="rt" style="--ac:${r.A[2]}"><i></i>${esc(r.title)}</div>${(Q.months||[]).map((m,j)=>`<div class="c ${j===T.cm?"now":""}">${esc(L((r.months||{})[m]).join(" · ")||"—")}</div>`).join("")}`).join("")}</div></div></section>`;
  const score=`<section class="box rise">${bh("chart","Qué se mide","El tablero del trimestre",`La raya marca dónde deberíamos ir hoy (${elp} % del trimestre). Si la barra no la alcanza, ese objetivo necesita atención.`)}
   <div style="overflow-x:auto"><table class="st2-score"><thead><tr><th>Indicador</th><th>Punto de partida</th><th>Meta</th><th>Avance</th><th>Estado</th></tr></thead><tbody>${rows.map(r=>`<tr style="--ac:${r.A[2]}"><td><b>${esc(r.kpi||r.title)}</b><div class="muted" style="font-size:12.5px">${esc(r.title)}</div></td><td>${esc(r.baseline||"Sin dato")}</td><td><b>${esc(r.target||"—")}</b></td><td><div class="pb"><span><i style="width:${r.p}%"></i><u style="left:${elp}%"></u></span><b>${r.p}%</b></div></td><td><span class="pill2" style="--pc:${r.s[1]}"><i></i>${esc(r.s[0])}</span></td></tr>`).join("")}</tbody></table></div></section>`;
  const avoid=L(st.avoid).length?`<section class="box rise"><div class="bh"><div><span class="ey" style="color:var(--bad)">${si("x")} Lo que no vamos a hacer</span><h2>Para no perder el foco</h2></div></div><div class="st2-avoid">${st.avoid.map(a=>`<span>${si("x")}${esc(a)}</span>`).join("")}</div></section>`:"";
  return head+run+`<div class="plx${an}">${hero}${objs}${pl}${score}${map}${avoid}${geo}${st.updatedAt?`<div class="pl-foot"><span>Actualizado ${esc(fmtTs(st.updatedAt))}</span></div>`:""}</div>`;
};
A.stOpen=b=>{const v=+b.dataset.v;const from=b.classList.contains("dot");S.stOpen=from?v:(S.stOpen===v?null:v);render();if(S.stOpen!=null){const el=document.getElementById("st2-o"+v);el&&el.scrollIntoView({behavior:"smooth",block:"nearest"})}};

/* ======================================================================
   AUDIENCIA
   ====================================================================== */
const PCOLS=["var(--bc)","#3d6fe0","#1f9a62","#b5462b","#7d5ce0"];
const SCOLS=["var(--bc)","#3d6fe0","#1f9a62","#b7791f","#7d5ce0","#d6457a"];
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
    ${ps.map(x=>`<span class="rh"><i style="background:${x.color}"></i>${esc(x.name)}</span>${allCh.map(k=>{const v=+x.chw[k]||0;return `<span class="hc" style="background:${v?`color-mix(in srgb,${x.color} ${Math.round(12+v*.78)}%,var(--inner))`:"var(--inner)"};color:${v>58?"#fff":"var(--fg)"}" data-tip="${tip(`<b>${esc(x.name)}</b>${esc(k)}: ${v?v+" %":"casi no lo usa"}`)}">${v?v+"%":"·"}</span>`}).join("")}`).join("")}</div></div></section>`:"";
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
   EMBUDO DE VENTAS
   ====================================================================== */
const FN_MAP={visitantes:"atraccion",interesados:"interaccion",leads:"conversion",oportunidades:"conversion",clientes:"fidelizacion"};
function fnFlow(d){
  if(L(d?.flow).length)return {flow:d.flow,src:d.period||""};
  /* sin datos del embudo: se arma con la pauta y el pipeline que ya están cargados */
  const ads=L(S.ads),deals=L(S.deals);const sum=k=>ads.reduce((a,x)=>a+(+x[k]||0),0);
  const imp=sum("impressions"),clk=sum("clicks"),ld=sum("leads")+sum("messages");const op=deals.filter(x=>["meeting","proposal","won"].includes(x.stage)).length,won=deals.filter(x=>x.stage==="won").length;
  if(imp&&clk)return {flow:[{k:"visitantes",label:"Nos ven",n:imp,desc:"Personas que vieron los anuncios."},{k:"interesados",label:"Dan clic",n:clk,desc:"Tocaron un anuncio."},{k:"leads",label:"Nos escriben",n:ld,desc:"Mensajes y formularios."},{k:"oportunidades",label:"Reunión o propuesta",n:op,desc:"Oportunidades en el pipeline."},{k:"clientes",label:"Compran",n:won,desc:"Ventas ganadas."}].filter((x,i)=>i<2||x.n>0),src:"Pauta y pipeline cargados"};
  const an=L(d?.anatomy);if(an.length)return {flow:an.map(a=>({k:a.k,label:(FN_ANAT.find(x=>x[0]===a.k)||[])[1]||a.k,n:N(a.goal),desc:a.metric?"Se mide con: "+a.metric:"",action:L(a.how).join(", ")})),src:"Metas del embudo",goal:true};
  return {flow:[],src:""};
}
function fnCalc(flow){
  const conv=flow.slice(0,-1).map((x,i)=>{const nx=flow[i+1];const r=pct(nx.n,x.n);const b=+x.bench||0;return {i,r,b,lost:Math.max(0,x.n-nx.n),ratio:b?r/b:null}});
  const worst=conv.length?[...conv].sort((a,b)=>(a.ratio??a.r/100)-(b.ratio??b.r/100))[0]:null;
  return {conv,worst};
}
viewFunnel=function(c){
  boot();const an=anim("funnel");
  const d=S.funnel;
  const why=`<div class="fn2-why">${si("bolt")}<span><b>¿Para qué sirve?</b> Para ver en qué paso se pierden los interesados antes de comprar y qué hacer justo ahí. Arreglar el paso más débil suele traer más clientes que gastar más en pauta.</span></div>`;
  const right=`<div class="row" style="position:relative"><button class="btn" data-act="view" data-v="pauta">Estrategia de pauta</button></div>`;
  if(!d)return greet("Embudo de ventas","Dónde se pierden los interesados de "+esc(c.name)+" y qué hacer en cada paso.",right)+`<div class="plx${an}">${why}${S.funnelSeen?emptyBox("Aún no hay embudo para esta marca","El agente de estrategia lo agrega aquí."):`<div class="box"><div class="thinkrow thinking">${loopSvg()} Cargando…</div></div>`}</div>`;
  const F=fnFlow(d);const flow=F.flow;const K=fnCalc(flow);const first=flow[0],last=flow[flow.length-1];
  const rate=first&&last&&first.n?last.n/first.n:0;const base=rate>=.01?100:rate>=.001?1000:10000;const perB=rate*base;
  const kp=flow.length>1?kpi(F.goal?"Meta de clientes":"Compran",fmtN(last.n))+kpi(`De cada ${fmtN(base)} que nos ven`,(perB>=10?fmtN(perB):perB.toFixed(1).replace(".0",""))+`<small>compran</small>`):"";
  const head=greet("Embudo de ventas",`Dónde se pierden los interesados de ${esc(c.name)} y qué hacer en cada paso${F.src?" · "+esc(F.src):""}.`,kp+right);
  if(flow.length<2)return head+`<div class="plx${an}">${why}${fnRest(c,d)}</div>`;
  const sel=Math.min(S.fnSel==null?(K.worst?K.worst.i:0):+S.fnSel,flow.length-1);const s=flow[sel];
  const w=K.worst;const wa=flow[w.i],wb=flow[w.i+1];
  const hero=`<section class="box hero rise"><div><span class="ey">${si("target")} La conclusión</span><p class="lead">La mayor fuga está entre «${esc(wa.label)}» y «${esc(wb.label)}»: solo pasa el ${pf(w.r)}${w.b?`, cuando lo esperado es ${pf(w.b)}`:""}. Ahí se pierden ${fmtN(w.lost)} personas.</p>${wa.action?`<p class="sub2"><b style="color:var(--fg)">Qué hacer:</b> ${esc(wa.action)}</p>`:""}</div>
   <div class="fn2-res"><div><span>Pasan de «${esc(wa.label)}» a «${esc(wb.label)}»</span><b style="color:var(--bad)">${pf(w.r)}</b></div>${w.b?`<div><span>Lo esperado</span><b style="color:var(--muted)">${pf(w.b)}</b></div>`:""}<div style="flex-basis:100%"><button class="btn sm" data-act="fnSel" data-v="${w.i}">Ver qué hacer en ese paso ${ic("arrow")}</button></div></div></section>`;
  const nmin=Math.max(1,Math.min(...flow.map(x=>x.n||1))),n0=Math.max(nmin+1,first.n||1);const LW=n=>38+62*(Math.log(Math.max(n,1))-Math.log(nmin))/(Math.log(n0)-Math.log(nmin));
  const gcol=cv=>cv.ratio==null?"var(--muted)":cv.ratio>=1?"var(--ok)":cv.ratio>=.8?"var(--warn)":"var(--bad)";
  const fun=`<div class="fn2-fun" role="group" aria-label="Etapas del embudo">${flow.map((x,i)=>{const wd=Math.max(38,Math.min(100,LW(x.n||1)));const cv=K.conv[i];
    return `<button class="fn2-band" style="width:${wd}%;--i:${i}" data-act="fnSel" data-v="${i}" aria-pressed="${i===sel}" data-tip="${tip(`<b>${esc(x.label)}</b>${fmtN(x.n)} personas${x.desc?"<br>"+esc(x.desc):""}`)}"><span><b>${esc(x.label)}</b>${x.channel?`<small>${esc(x.channel)}</small>`:""}</span><span class="n">${fmtN(x.n)}</span></button>
     ${cv?`<div class="fn2-gap ${w.i===i?"worst":""}" style="--gc:${gcol(cv)}"><span class="cv">${si("down")}${pf(cv.r)} pasa</span><span>se pierden ${fmtN(cv.lost)}${cv.b?` · lo esperado es ${pf(cv.b)}`:""}</span></div>`:""}`}).join("")}</div>`;
  const inn=sel?K.conv[sel-1]:null,out=K.conv[sel];
  const stK=FN_MAP[s.k]||"";const S1=(d.stages||{})[stK]||{};const ideas=L(S1.ideas);const IS={ok:["Aprobada","var(--ok)"],no:["Descartada","var(--muted)"],pending:["Por decidir","var(--warn)"]};
  const det=`<div class="fn2-det" aria-live="polite"><span class="ey">${si("eye")} Paso ${sel+1} de ${flow.length}</span><h3>${esc(s.label)}</h3>${s.desc?`<p class="muted" style="font-size:14px">${esc(s.desc)}</p>`:""}
    <div class="fn2-nums"><div><span>Personas en este paso</span><b>${fmtN(s.n)}</b></div><div><span>Llegan desde el paso anterior</span><b>${inn?pf(inn.r):"—"}</b></div><div><span>Pasan al siguiente</span><b style="color:${out?gcol(out):"inherit"}">${out?pf(out.r):"—"}</b></div></div>
    ${s.drop?`<div class="fn2-blk drop"><b class="t">${si("x")} Por qué se van</b>${esc(s.drop)}</div>`:""}
    ${s.action?`<div class="fn2-blk do"><b class="t">${si("bolt")} Qué hacer</b>${esc(s.action)}</div>`:""}
    ${L(S1.tactics).length?`<div><div class="au-h"><span>Lo que ya hacemos aquí</span></div><div class="st2-tags">${S1.tactics.map(x=>`<span>${esc(x)}</span>`).join("")}</div></div>`:""}
    ${ideas.length?`<div><div class="au-h"><span>Ideas para el próximo mes</span></div><div class="fn2-ideas">${ideas.map((x,i)=>{const q=IS[x.status]||IS.pending;return `<div class="fn2-idea"><span><b>${esc(x.t)}</b>${x.channel?` <span class="muted">· ${esc(x.channel)}${x.month?" · "+esc(x.month):""}</span>`:""}</span><span class="ia"><span class="pill2" style="--pc:${q[1]}"><i></i>${q[0]}</span>${S.canWrite?`<button class="btn sm" data-act="fnIdea" data-st="${stK}" data-i="${i}" data-v="ok" aria-pressed="${x.status==="ok"}">Aprobar</button><button class="btn sm ghost" data-act="fnIdea" data-st="${stK}" data-i="${i}" data-v="no" aria-pressed="${x.status==="no"}">Descartar</button>`:""}</span></div>`}).join("")}</div></div>`:""}</div>`;
  const main=`<section class="box rise">${bh("chart","El embudo","De vernos a comprarnos","El ancho de cada franja es cuánta gente llega. Entre franjas está cuántos pasan al siguiente paso: verde si va como se espera, amarillo si va un poco abajo y rojo si ahí se está perdiendo gente. Toca una franja para ver qué hacer.")}<div class="fn2-main">${fun}${det}</div></section>`;
  const wr=w.r,wmax=Math.max(wr*2,w.b?w.b*1.4:wr*1.5);const tail=flow.slice(w.i+1).map((x,j,a)=>j?pct(x.n,a[j-1].n):100).slice(1);const v0=w.b&&w.b>wr?w.b:Math.min(wmax,wr*1.3);let n1=wa.n*v0/100;tail.forEach(t=>n1=n1*t/100);
  const sim=`<section class="box rise">${bh("spark","El sistema proyecta","¿Y si mejoramos el paso más débil?",`Mueve la barra para ver cuántos clientes más habría si mejora el paso de «${esc(wa.label)}» a «${esc(wb.label)}», con todo lo demás igual.`)}
   <div class="fn2-simbox"><div><label for="fn2-sim" style="font-weight:600;font-size:14px">Pasa el <b id="fn2-simv">${pf(v0)}</b> de las personas que llegan a «${esc(wa.label)}»</label><input class="fn2-sim" id="fn2-sim" type="range" min="${wr.toFixed(2)}" max="${wmax.toFixed(2)}" step="0.1" value="${v0.toFixed(2)}" data-a="${wa.n}" data-last="${last.n}" data-tail="${esc(JSON.stringify(tail))}"><div class="muted" style="display:flex;justify-content:space-between;font-size:12px"><span>Hoy ${pf(wr)}</span>${w.b?`<span>Esperado ${pf(w.b)}</span>`:""}<span>${pf(wmax)}</span></div></div>
   <div class="fn2-res"><div><span>Clientes hoy</span><b>${fmtN(last.n)}</b></div><div class="up"><span>Con la mejora</span><b id="fn2-simr">${fmtN(n1)}</b></div><div class="up"><span>Clientes más</span><b id="fn2-simd">+${fmtN(Math.max(0,n1-last.n))}</b></div></div></div></section>`;
  return head+`<div class="plx${an}">${why}${hero}${main}${sim}${fnRest(c,d)}${d.updatedAt?`<div class="pl-foot"><span>Actualizado ${esc(fmtTs(d.updatedAt))}</span></div>`:""}</div>`;
};
function fnSimUpdate(el){
  const r=+el.value,a=+el.dataset.a;let tail=[];try{tail=JSON.parse(el.dataset.tail||"[]")}catch(e){}
  let n=a*r/100;tail.forEach(t=>n=n*t/100);
  const base=+el.dataset.last;const v=document.getElementById("fn2-simv"),R=document.getElementById("fn2-simr"),D=document.getElementById("fn2-simd");
  if(v)v.textContent=pf(r);if(R)R.textContent=fmtN(n);if(D)D.textContent="+"+fmtN(Math.max(0,n-base));
}
function fnRest(c,d){
  const j=L(d.journey);const tmb=d.tmb||{};
  return `${j.length?`<section class="box rise">${bh("flag","Viaje del cliente",`Cómo llega un cliente a ${esc(c.name)}`,"")}<div class="fn2-journey" style="--n:${j.length}">${j.map(x=>`<div><b>${esc(x.label)}</b><span>${esc(x.desc||"")}</span></div>`).join("")}</div></section>`:""}
   ${Object.keys(tmb).length?`<section class="box rise">${bh("pen","Contenido por paso","Qué decirle a cada quien","Arriba del embudo se da a conocer la marca; en medio se muestra cómo ayudamos; abajo se convence para comprar.")}<div class="fn2-tmb">${FN_TMB.map(([k,l,dd])=>{const T=tmb[k]||{};return `<div><span class="tg">${l}</span><h3>${esc(dd)}</h3>${L(T.qa).map(x=>`<div class="qa"><b>${esc(x.q)}</b><p>${esc(x.a)}</p></div>`).join("")}${L(T.content).length?`<ul>${T.content.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}</div>`}).join("")}</div></section>`:""}
   ${L(d.objectives).length?`<section class="box rise">${bh("target","Para atraer y fidelizar","Objetivos y lo que usamos para lograrlos","")}<div class="grid2">${d.objectives.map(o=>`<div class="au-li"><b>${esc(o.name)}</b>${L(o.strategies).map(s=>`<p><b style="font:inherit;font-weight:700">${esc(s.t)}:</b> <span class="muted">${esc(s.d||"")}</span></p>`).join("")}</div>`).join("")}</div></section>`:""}`;
}
A.fnSel=b=>{S.fnSel=+b.dataset.v;render()};
})();
