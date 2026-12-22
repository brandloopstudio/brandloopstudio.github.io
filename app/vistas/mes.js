/* Pantalla del plan del mes.
   Sale la primera vez que cada persona entra a Brandloop en un mes nuevo (el día 1 o el primer día que entre).
   Secuencia: chispa → disco con el logo y el anillo de avance mientras se lee el plan → explosión de líneas → «Tu plan de enero está listo».
   Enseña por qué se lleva un plan cada mes con los datos de la marca: cómo cerró el mes pasado, qué toca este mes y tres razones cortas.
   Usa globales de app/index.html si existen: S, V, client, genPlan, render, LOOP_D. También corre sola (vista previa) con BLMES.open(ctx). */
(function(){
"use strict";
const LOOP=typeof LOOP_D!=="undefined"?LOOP_D:"M24 12C20 6.5 16.5 4 12.5 4a8 8 0 0 0 0 16c4 0 7.5-2.5 11.5-8s7.5-8 11.5-8a8 8 0 0 1 0 16c-4 0-7.5-2.5-11.5-8z";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mKey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
const mName=k=>{const[y,m]=k.split("-").map(Number);return new Date(y,m-1,1).toLocaleDateString("es",{month:"long"})};
const prevKey=k=>{const[y,m]=k.split("-").map(Number);return mKey(new Date(y,m-2,1))};
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const TYPEL={stand:"Evento con stand",networking:"Networking",premio:"Premiación",gremial:"Gremial",pauta:"Pauta",email:"Email",contenido:"Contenido"};

function css(){if(document.getElementById("blm-css"))return;const st=document.createElement("style");st.id="blm-css";st.textContent=`
.blm{position:fixed;inset:0;z-index:420;color:#f6f2ee;background:#0b0a0a;font-family:"Plus Jakarta Sans","Figtree",system-ui,sans-serif;overflow:hidden auto;isolation:isolate;opacity:0;transition:opacity .45s cubic-bezier(.22,1,.36,1)}
.blm.on{opacity:1}.blm.off{opacity:0;transition-duration:.3s}
.blm *{box-sizing:border-box}.blm-res{text-align:left}
.blm-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;
 background:radial-gradient(60% 55% at 50% 38%,rgba(255,122,26,.20),transparent 70%),radial-gradient(40% 40% at 85% 0%,rgba(255,176,87,.10),transparent 70%),#0b0a0a}
.blm-bg::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:56px 56px;
 -webkit-mask:radial-gradient(70% 60% at 50% 40%,#000 30%,transparent 80%);mask:radial-gradient(70% 60% at 50% 40%,#000 30%,transparent 80%)}
.blm-bg::after{content:"";position:absolute;inset:-50%;opacity:.07;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.blm-x{position:fixed;top:18px;right:18px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.04);color:#f6f2ee;display:grid;place-items:center;cursor:pointer;z-index:3;transition:background .2s,transform .2s}
.blm-x:hover{background:rgba(255,255,255,.1)}.blm-x:focus-visible,.blm button:focus-visible{outline:2px solid #ffa65a;outline-offset:3px}
.blm-x svg{width:18px;height:18px}
.blm-in{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:72px 24px 48px;transition:padding .8s cubic-bezier(.22,1,.36,1)}
.blm.done .blm-in{justify-content:flex-start;padding-top:56px}
/* escenario central */
.blm-stage{position:relative;width:300px;height:300px;flex:none;transition:width .9s cubic-bezier(.22,1,.36,1),height .9s cubic-bezier(.22,1,.36,1),margin .9s cubic-bezier(.22,1,.36,1)}
.blm.done .blm-stage{width:150px;height:150px;margin-bottom:6px}
.blm-stage>*{position:absolute;inset:0;margin:auto}
.blm-spark,.blm-burst{width:100%;height:100%;overflow:visible}
.blm-spark{opacity:0;transform:scale(.4) rotate(-30deg);filter:blur(4px)}
.blm.p-spark .blm-spark{animation:blmSpark .9s cubic-bezier(.22,1,.36,1) forwards}
@keyframes blmSpark{0%{opacity:0;transform:scale(.3) rotate(-40deg);filter:blur(6px)}55%{opacity:1;filter:blur(0)}100%{opacity:0;transform:scale(1.05) rotate(10deg);filter:blur(2px)}}
.blm-spark line{stroke-linecap:round}
.blm-disc{width:168px;height:168px;opacity:0;transform:scale(.55);filter:blur(8px);transition:opacity .55s cubic-bezier(.22,1,.36,1),transform .7s cubic-bezier(.34,1.4,.64,1),filter .55s ease-out}
.blm.p-load .blm-disc{opacity:1;transform:scale(1);filter:blur(0)}
.blm.p-out .blm-disc{opacity:0;transform:scale(.08);filter:blur(10px);transition:opacity .35s ease-in,transform .38s cubic-bezier(.55,0,.75,.2),filter .35s ease-in}
.blm-ring{position:absolute;inset:-34px;width:calc(100% + 68px);height:calc(100% + 68px);overflow:visible;transform:rotate(-90deg)}
.blm-ring .tr{fill:none;stroke:rgba(255,166,90,.13);stroke-width:2}
.blm-ring .pr{fill:none;stroke:url(#blmG);stroke-width:3.2;stroke-linecap:round;filter:drop-shadow(0 0 6px rgba(255,122,26,.7));transition:stroke-dashoffset .9s cubic-bezier(.4,0,.2,1)}
.blm-ring .hd{fill:#ffd2a8;filter:drop-shadow(0 0 6px #ff7a1a)}
.blm-halo{position:absolute;inset:-14px;border-radius:50%;border:1px solid rgba(255,166,90,.22);animation:blmHalo 2.4s cubic-bezier(.22,1,.36,1) infinite}
.blm-halo.b{animation-delay:1.2s}
@keyframes blmHalo{0%{transform:scale(.92);opacity:.0}25%{opacity:.9}100%{transform:scale(1.42);opacity:0}}
.blm-core{position:absolute;inset:0;border-radius:50%;background:linear-gradient(140deg,#2a160b 0%,#9c3d0a 40%,#ff7a1a 76%,#ffb057 100%);box-shadow:0 0 0 1px rgba(255,190,130,.25) inset,0 18px 60px -10px rgba(255,106,0,.55),0 0 90px rgba(255,106,0,.22);display:grid;place-items:center;overflow:hidden}
.blm-core::before{content:"";position:absolute;inset:0;background:radial-gradient(60% 50% at 30% 22%,rgba(255,255,255,.32),transparent 60%)}
.blm-core svg{width:62%;position:relative}
.blm-core .lb{stroke:rgba(255,248,242,.28)}
.blm-core .lr{stroke:#fff8f2;stroke-dasharray:30 70;animation:blmRun 1.6s linear infinite}
@keyframes blmRun{to{stroke-dashoffset:-100}}
.blm.done .blm-core .lr{stroke-dasharray:none;animation:none}
.blm-burst{opacity:0}
.blm.p-burst .blm-burst,.blm.done .blm-burst{opacity:1}
.blm-burst line{stroke-linecap:round;stroke-dasharray:var(--l) 400;stroke-dashoffset:var(--l)}
/* al terminar, el disco vuelve pequeño como sello */
.blm.done .blm-disc{opacity:1;transform:scale(.62);filter:blur(0);transition:opacity .5s ease-out,transform .8s cubic-bezier(.34,1.4,.64,1)}
.blm.done .blm-ring .pr{stroke-dashoffset:0!important}
.blm.done .blm-ring .hd{opacity:0}
/* texto */
.blm-copy{text-align:center;max-width:620px;margin-top:22px;min-height:96px}
.blm-copy h1{font-size:clamp(26px,3.4vw,38px);line-height:1.12;font-weight:600;letter-spacing:-.022em;margin:0;color:#fff}
.blm-copy h1 em{font-style:normal;background:linear-gradient(90deg,#ffb057,#ff7a1a);-webkit-background-clip:text;background-clip:text;color:transparent}
.blm-copy .st{margin:12px auto 0;font-size:15.5px;line-height:1.5;color:rgba(246,242,238,.66);min-height:24px}
.blm-in-anim{animation:blmUp .6s cubic-bezier(.22,1,.36,1) both}
@keyframes blmUp{0%{opacity:0;transform:translateY(14px);filter:blur(5px)}100%{opacity:1;transform:none;filter:blur(0)}}
.blm-steps{display:flex;gap:6px;justify-content:center;margin-top:16px}
.blm-steps i{width:22px;height:3px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden;position:relative}
.blm-steps i.on::after,.blm-steps i.ok::after{content:"";position:absolute;inset:0;background:#ff7a1a;transform-origin:left;animation:blmFill 1.1s cubic-bezier(.4,0,.2,1) both}
.blm-steps i.ok::after{animation:none}
@keyframes blmFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.blm.done .blm-steps{display:none}
/* resultado */
.blm-res{width:min(1040px,100%);margin-top:30px;display:none}
.blm.done .blm-res{display:block}
.blm-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;align-items:stretch}
@media (max-width:820px){.blm-grid{grid-template-columns:1fr}}
.blm-card{position:relative;border-radius:22px;padding:24px 26px;background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.025));border:1px solid rgba(255,255,255,.09);box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 60px -30px rgba(0,0,0,.8);backdrop-filter:blur(10px)}
.blm-r{opacity:0}
.blm.done .blm-r{animation:blmUp .7s cubic-bezier(.22,1,.36,1) both;animation-delay:var(--dl,0s)}
.blm-k{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#ffa65a;margin:0 0 12px}
.blm-k svg{width:16px;height:16px}
.blm-focus{font-size:19px;line-height:1.45;font-weight:500;color:#fff;margin:0 0 18px;text-wrap:pretty}
.blm-obj{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.blm-obj li{display:grid;grid-template-columns:28px minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid rgba(255,255,255,.07);align-items:start}
.blm-obj li:first-child{border-top:0;padding-top:4px}
.blm-obj.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:22px}.blm-obj.two li:nth-child(2){border-top:0;padding-top:4px}
@media (max-width:560px){.blm-obj.two{grid-template-columns:1fr}.blm-obj.two li:nth-child(2){border-top:1px solid rgba(255,255,255,.07);padding-top:12px}}
.blm-obj .n{width:28px;height:28px;border-radius:9px;background:rgba(255,122,26,.14);color:#ffa65a;font-weight:700;font-size:13px;display:grid;place-items:center}
.blm-obj b{display:block;font-weight:600;font-size:15px;line-height:1.4;color:#f6f2ee}
.blm-obj span{display:block;font-size:13.5px;color:rgba(246,242,238,.58);margin-top:2px}
.blm-side{display:flex;flex-direction:column;gap:16px}
.blm-big{display:flex;align-items:baseline;gap:10px;margin:2px 0 8px}
.blm-big strong{font-size:44px;line-height:1;font-weight:600;letter-spacing:-.03em;color:#fff}
.blm-big span{font-size:15px;color:rgba(246,242,238,.66)}
.blm-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden;margin:6px 0 12px}
.blm-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#ff7a1a,#ffb057);box-shadow:0 0 12px rgba(255,122,26,.6);transform-origin:left;transform:scaleX(0);transition:transform 1.2s cubic-bezier(.22,1,.36,1) .6s}
.blm.done .blm-bar i{transform:scaleX(var(--v))}
.blm-p{font-size:14.5px;line-height:1.5;color:rgba(246,242,238,.72);margin:0}
.blm-road{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.blm-road li{display:flex;gap:10px;align-items:baseline;font-size:14.5px;line-height:1.4}
.blm-road li::before{content:"";width:7px;height:7px;border-radius:50%;background:#ff7a1a;box-shadow:0 0 8px #ff7a1a;flex:none;transform:translateY(-1px)}
.blm-road small{display:block;color:rgba(246,242,238,.55);font-size:13px}
.blm-why{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:16px}
@media (max-width:820px){.blm-why{grid-template-columns:1fr}}
.blm-why .blm-card{padding:20px 22px}
.blm-why h3{font-size:16px;font-weight:600;margin:12px 0 6px;color:#fff;letter-spacing:-.01em}
.blm-why p{font-size:14px;line-height:1.5;color:rgba(246,242,238,.66);margin:0}
.blm-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,122,26,.12);border:1px solid rgba(255,122,26,.25);color:#ffa65a}
.blm-ic svg{width:20px;height:20px}
.blm-why-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:30px 2px 0}
.blm-why-h h2{font-size:20px;font-weight:600;letter-spacing:-.015em;margin:0;color:#fff}
.blm-why-h span{font-size:14px;color:rgba(246,242,238,.55)}
.blm-acts{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:28px}
.blm-b{min-height:48px;padding:0 24px;border-radius:999px;font:600 15px/1 inherit;font-family:inherit;cursor:pointer;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);color:#f6f2ee;transition:transform .2s cubic-bezier(.22,1,.36,1),background .2s,box-shadow .2s}
.blm-b:hover{background:rgba(255,255,255,.09)}
.blm-b:active{transform:scale(.97)}
.blm-b.pri{background:linear-gradient(135deg,#ff8a2a,#f2620a);border-color:transparent;color:#1b0d04;box-shadow:0 10px 30px -8px rgba(255,106,0,.7)}
.blm-b.pri:hover{box-shadow:0 14px 36px -8px rgba(255,106,0,.85)}
.blm-b[disabled]{opacity:.55;cursor:default}
.blm-empty{max-width:560px;margin:0 auto;text-align:center}
.blm-empty .blm-p{font-size:16px}
@media (prefers-reduced-motion:reduce){.blm *,.blm{animation-duration:1ms!important;animation-delay:0s!important;transition-duration:1ms!important}}
`;document.head.appendChild(st)}

const I={
 x:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
 target:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/></svg>`,
 cycle:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/></svg>`,
 sales:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><path d="M6 15l4-4 3 3 5-6"/><path d="M15 8h3v3"/></svg>`,
 flag:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>`,
 map:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z"/><path d="M9 4v14M15 6v14"/></svg>`,
 check:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-5"/></svg>`
};

/* chispa: rayos finos de distinto largo, como en la referencia */
function sparkSvg(){let s="";const n=16;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(i%2?.12:0),r0=4,r1=26+((i*37)%5)*7;const c=i%3===0?"#ffd2a8":i%3===1?"#ff9a4a":"#ff7a1a";
 s+=`<line x1="${(150+Math.cos(a)*r0).toFixed(1)}" y1="${(150+Math.sin(a)*r0).toFixed(1)}" x2="${(150+Math.cos(a)*r1).toFixed(1)}" y2="${(150+Math.sin(a)*r1).toFixed(1)}" stroke="${c}" stroke-width="${i%2?1:1.6}" opacity="${i%2?.7:1}"/>`}
 return `<svg class="blm-spark" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="3" fill="#fff3e6"/>${s}</svg>`}
/* explosión final: muchas líneas que salen del centro */
function burstSvg(){let s="";const n=64;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+((i*53)%7)*.02,r0=34+((i*29)%4)*6,r1=118+((i*41)%7)*7,l=Math.round(12+((i*17)%6)*7);
 const c=["#ffd2a8","#ffb057","#ff7a1a","#ff9a4a","#fff3e6"][i%5];
 s+=`<line x1="${(150+Math.cos(a)*r0).toFixed(1)}" y1="${(150+Math.sin(a)*r0).toFixed(1)}" x2="${(150+Math.cos(a)*r1).toFixed(1)}" y2="${(150+Math.sin(a)*r1).toFixed(1)}" stroke="${c}" stroke-width="${i%3?1.1:1.8}" style="--l:${l};--d:${(((i*13)%9)*.018).toFixed(3)}s"/>`}
 return `<svg class="blm-burst" viewBox="0 0 300 300" aria-hidden="true">${s}</svg>`}
const R=96,C=2*Math.PI*R;
function discHtml(){return `<div class="blm-disc" aria-hidden="true"><span class="blm-halo"></span><span class="blm-halo b"></span>
 <svg class="blm-ring" viewBox="0 0 236 236"><defs><linearGradient id="blmG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb057"/><stop offset="1" stop-color="#ff6a00"/></linearGradient></defs>
  <circle class="tr" cx="118" cy="118" r="${R}"/><circle class="pr" cx="118" cy="118" r="${R}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}"/><circle class="hd" cx="${118+R}" cy="118" r="3.4"/></svg>
 <div class="blm-core"><svg viewBox="0 0 48 24"><path class="lb" d="${LOOP}" fill="none" stroke-width="3.4" stroke-linecap="round"/><path class="lr" d="${LOOP}" pathLength="100" fill="none" stroke-width="3.4" stroke-linecap="round"/></svg></div></div>`}

/* los rayos salen del centro y se apagan mientras aparece el resumen */
function burst(el){el.querySelectorAll(".blm-burst line").forEach((ln,i)=>{if(!ln.animate)return;let L=84;try{L=ln.getTotalLength()}catch(e){}const l=+ln.style.getPropertyValue("--l")||20;
 ln.getAnimations().forEach(a=>a.cancel());ln.style.strokeDasharray=l+" "+(L+80);
 ln.animate([{strokeDashoffset:l,opacity:1},{strokeDashoffset:-(L*.6),opacity:1,offset:.6},{strokeDashoffset:-(L+6),opacity:0}],{duration:1150,delay:((i*13)%9)*22,easing:"cubic-bezier(.22,.9,.3,1)",fill:"both"})})}
/* ---------- datos ---------- */
function objDone(o){return Math.max(0,Math.min(100,Number(o&&o.progress)||0))}
function sumPrev(p){const o=(p&&p.objectives)||[];if(!o.length)return null;const v=o.map(objDone);return {n:o.length,ok:v.filter(x=>x>=100).length,avg:Math.round(v.reduce((a,b)=>a+b,0)/v.length)}}

/* ---------- el componente ---------- */
let cur=null;
async function open(ctx){
 if(cur)close(true);css();
 const mk=ctx.month,mn=mName(mk),pn=mName(prevKey(mk));
 const steps=[`Revisando cómo cerró ${pn}`,"Cruzando tendencias y competencia","Ajustando las metas con tus números",`Ordenando las semanas de ${mn}`];
 const el=document.createElement("div");el.className="blm p-spark";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-labelledby","blm-t");
 el.innerHTML=`<div class="blm-bg" aria-hidden="true"></div><button class="blm-x" type="button" aria-label="Cerrar">${I.x}</button>
  <div class="blm-in"><div class="blm-stage">${sparkSvg()}${discHtml()}${burstSvg()}</div>
   <div class="blm-copy"><h1 id="blm-t" class="blm-in-anim">Preparando tu plan de ${E(mn)}</h1><p class="st" aria-live="polite"></p><div class="blm-steps" aria-hidden="true">${steps.map(()=>"<i></i>").join("")}</div></div>
   <div class="blm-res"></div></div>`;
 document.body.appendChild(el);
 const prevFocus=document.activeElement;
 const st={el,ctx,closed:false,prevFocus};cur=st;
 const onKey=e=>{if(e.key==="Escape")close();if(e.key==="Tab"){const f=[...el.querySelectorAll("button:not([disabled])")];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};
 st.onKey=onKey;document.addEventListener("keydown",onKey);
 el.querySelector(".blm-x").onclick=()=>close();
 document.documentElement.style.overflow="hidden";
 requestAnimationFrame(()=>{el.classList.add("on");el.querySelector(".blm-x").focus({preventScroll:true})});
 const pr=el.querySelector(".pr"),hd=el.querySelector(".hd"),stp=el.querySelector(".st"),bars=[...el.querySelectorAll(".blm-steps i")];
 const setP=v=>{pr.style.strokeDashoffset=(C*(1-v)).toFixed(1);const a=v*Math.PI*2;hd.setAttribute("cx",(118+Math.cos(a)*R).toFixed(1));hd.setAttribute("cy",(118+Math.sin(a)*R).toFixed(1))};
 const setStep=i=>{stp.innerHTML=`<span class="blm-in-anim" style="display:inline-block">${E(steps[i])}…</span>`;bars.forEach((b,j)=>{b.className=j<i?"ok":j===i?"on":""})};
 st.load=async(fetcher)=>{
  const fast=RM();
  if(!fast){await wait(820)}if(st.closed)return;
  el.classList.remove("p-spark");el.classList.add("p-load");
  let data=null,done=false;const pf=fetcher().then(d=>{data=d;done=true}).catch(()=>{data=null;done=true});
  // avance visible: cada paso dura lo mismo; si los datos tardan, el anillo se queda cerca del final
  for(let i=0;i<steps.length;i++){if(st.closed)return;setStep(i);setP((i+1)/(steps.length+.6));await wait(fast?40:950)}
  while(!done){if(st.closed)return;await wait(200)}
  setP(1);bars.forEach(b=>b.className="ok");await wait(fast?10:650);if(st.closed)return;
  el.classList.remove("p-load");el.classList.add("p-out");await wait(fast?10:360);
  el.classList.remove("p-out");el.classList.add("p-burst");if(!fast)burst(el);await wait(fast?10:820);
  return data};
 const data=await st.load(ctx.fetch);if(st.closed)return;
 showRes(st,data);
}
function showRes(st,data){
 const {el,ctx}=st;const mk=ctx.month,mn=mName(mk),pn=mName(prevKey(mk));
 const plan=data&&data.plan,prev=sumPrev(data&&data.prev),road=(data&&data.road)||[];
 const has=!!(plan&&(plan.objectives||[]).length);
 const h1=el.querySelector("#blm-t");
 h1.innerHTML=has?`Tu plan de <em>${E(mn)}</em> está listo`:`<em>${E(cap(mn))}</em> todavía no tiene plan`;
 h1.classList.remove("blm-in-anim");void h1.offsetWidth;h1.classList.add("blm-in-anim");
 el.querySelector(".st").innerHTML=`<span class="blm-in-anim" style="display:inline-block">${E(ctx.brand)} · ${E(cap(mn))} ${E(mk.slice(0,4))}</span>`;
 const objs=has?plan.objectives.slice(0,4):[];
 const prevCard=prev?`<div class="blm-card blm-r" style="--dl:.18s"><p class="blm-k">${I.check} Así cerró ${E(pn)}</p>
   <div class="blm-big"><strong>${prev.ok} de ${prev.n}</strong><span>objetivos cumplidos</span></div>
   <div class="blm-bar"><i style="--v:${(prev.ok/prev.n).toFixed(2)}"></i></div>
   <p class="blm-p">${prev.avg?`Avance promedio de ${prev.avg} %. Lo que funcionó se repite este mes y lo que no, se ajusta.`:`Nadie anotó el avance de los objetivos. Este mes, medirlo es lo que permite saber qué funcionó.`}</p></div>`
  :`<div class="blm-card blm-r" style="--dl:.18s"><p class="blm-k">${I.check} Así cerró ${E(pn)}</p><p class="blm-p">${E(cap(pn))} no tuvo plan con objetivos, así que no hay con qué comparar. Desde ${E(mn)}, cada mes se mide contra su meta.</p></div>`;
 const roadCard=road.length?`<div class="blm-card blm-r" style="--dl:.26s"><p class="blm-k">${I.map} Del plan del año, en ${E(mn)}</p><ul class="blm-road">${road.slice(0,3).map(r=>`<li><span>${E(r.title)}${r.type?`<small>${E(TYPEL[r.type]||r.type)}</small>`:""}</span></li>`).join("")}</ul></div>`:"";
 const why=[[I.target,"Publicas con propósito","Cada pieza empuja un objetivo del mes, no solo llena el calendario."],[I.cycle,"Mides y corriges","Al cierre se compara contra la meta. Lo que funcionó se repite y lo que no, se cambia."],[I.sales,"Llegas a ventas","Los objetivos se cuentan en contactos, reuniones y clientes, no solo en likes."]];
 const whyHtml=`<div class="blm-why-h blm-r" style="--dl:.32s"><h2>Por qué un plan cada mes</h2><span>El mercado cambia cada mes, y el plan también.</span></div>
  <div class="blm-why">${why.map((w,i)=>`<div class="blm-card blm-r" style="--dl:${(.38+i*.07).toFixed(2)}s"><span class="blm-ic">${w[0]}</span><h3>${E(w[1])}</h3><p>${E(w[2])}</p></div>`).join("")}</div>`;
 let main;
 if(has){main=`<div class="blm-card blm-r" style="--dl:.1s"><p class="blm-k">${I.flag} El enfoque de ${E(mn)}</p>${plan.focus?`<p class="blm-focus">${E(plan.focus)}</p>`:""}${plan.message&&plan.message.key?`<p class="blm-p" style="margin:-6px 0 16px"><b style="color:#ffa65a;font-weight:600">Mensaje clave:</b> ${E(plan.message.key)}</p>`:""}
   <ol class="blm-obj">${objs.map((o,i)=>`<li><span class="n">${i+1}</span><div><b>${E(o.text)}</b>${o.kpi||o.target?`<span>${E([o.kpi,o.target?"meta: "+o.target:""].filter(Boolean).join(" · "))}</span>`:""}</div></li>`).join("")}</ol></div>`}
 else{const parts=[["Cómo cerró el mes pasado","Resultados contra la meta y qué se aprendió."],["Objetivos SMART","Con KPI y meta: contactos, reuniones, clientes."],["Público y mensaje clave","A quién le hablamos y qué le decimos."],["Estrategia por canal","Qué se hace en cada canal y cada cuánto."],["Storytelling del mes","La historia de un producto o de un tipo de cliente."],["Oportunidades nuevas","Tendencias, fechas o formatos para aprovechar."],["Semanas y presupuesto","Las acciones de cada semana y cuánto se invierte."],["Medición automática","Brandloop mide solo y avisa si algo se separa."]];
  main=`<div class="blm-card blm-r" style="--dl:.1s"><p class="blm-k">${I.flag} El plan de ${E(mn)}</p><p class="blm-focus">${ctx.canCreate?`Brandloop lo arma con tendencias, competencia, audiencia y los números de la marca. Toma un par de minutos y después lo puedes ajustar.`:`Tu equipo está armando el plan de ${E(mn)}. Cuando esté listo lo vas a ver en el Inicio.`}</p>
   <ol class="blm-obj two">${parts.map((x,i)=>`<li><span class="n">${i+1}</span><div><b>${E(x[0])}</b><span>${E(x[1])}</span></div></li>`).join("")}</ol></div>`}
 const acts=has?`<button class="blm-b pri" type="button" data-blm="go">Ver mi plan del mes</button><button class="blm-b" type="button" data-blm="close">Ahora no</button>`
  :ctx.canCreate?`<button class="blm-b pri" type="button" data-blm="make">Crear el plan de ${E(mn)}</button><button class="blm-b" type="button" data-blm="close">Ahora no</button>`
  :`<button class="blm-b pri" type="button" data-blm="close">Entendido</button>`;
 el.querySelector(".blm-res").innerHTML=`<div class="blm-grid">${main}<div class="blm-side">${prevCard}${roadCard}</div></div>${whyHtml}<div class="blm-acts blm-r" style="--dl:.6s">${acts}</div>`;
 el.classList.remove("p-burst");el.classList.add("done");
 el.querySelectorAll("[data-blm]").forEach(b=>b.onclick=async()=>{const a=b.dataset.blm;
  if(a==="close")return close();
  if(a==="go"){close();if(ctx.onGo)ctx.onGo();return}
  if(a==="make"){b.disabled=true;await remake(st)}});
 setTimeout(()=>{const p=el.querySelector(".blm-b.pri");if(p&&!st.closed)p.focus({preventScroll:true})},700);
}
/* crear el plan desde la pantalla: vuelve a la animación de carga mientras la IA trabaja */
async function remake(st){
 const {el,ctx}=st;el.querySelector(".blm-res").innerHTML="";el.classList.remove("done");
 const h1=el.querySelector("#blm-t");h1.textContent="Preparando tu plan de "+mName(ctx.month);
 el.querySelectorAll(".pr").forEach(p=>p.style.strokeDashoffset=C.toFixed(1));
 el.classList.add("p-spark");
 const data=await st.load(async()=>{await ctx.create();return ctx.fetch()});if(st.closed)return;
 showRes(st,data);
}
function close(now){const st=cur;if(!st)return;st.closed=true;cur=null;document.removeEventListener("keydown",st.onKey);document.documentElement.style.overflow="";
 const el=st.el;if(now){el.remove()}else{el.classList.add("off");setTimeout(()=>el.remove(),320)}
 try{if(st.prevFocus&&st.prevFocus.focus)st.prevFocus.focus({preventScroll:true})}catch(e){}
 if(st.ctx.onClose)st.ctx.onClose()}

/* Lu, 22 dic: al entrar al plan siempre sale esta carga. Versión corta: chispa → disco con el logo → explosión, sin el resumen. */
async function flash(title,steps){
 if(cur||document.querySelector(".blm-flash"))return;css();
 const el=document.createElement("div");el.className="blm p-spark blm-flash";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
 el.innerHTML=`<div class="blm-bg" aria-hidden="true"></div><div class="blm-in"><div class="blm-stage">${sparkSvg()}${discHtml()}${burstSvg()}</div>
  <div class="blm-copy"><h1 class="blm-in-anim">${E(title)}</h1><p class="st"></p><div class="blm-steps" aria-hidden="true">${steps.map(()=>"<i></i>").join("")}</div></div></div>`;
 document.body.appendChild(el);let gone=false;
 const end=()=>{if(gone)return;gone=true;el.classList.add("off");setTimeout(()=>el.remove(),320)};
 el.addEventListener("click",end);el.style.cursor="pointer";
 requestAnimationFrame(()=>el.classList.add("on"));
 const fast=RM(),pr=el.querySelector(".pr"),hd=el.querySelector(".hd"),stp=el.querySelector(".st"),bars=[...el.querySelectorAll(".blm-steps i")];
 const setP=v=>{pr.style.strokeDashoffset=(C*(1-v)).toFixed(1);const a=v*Math.PI*2;hd.setAttribute("cx",(118+Math.cos(a)*R).toFixed(1));hd.setAttribute("cy",(118+Math.sin(a)*R).toFixed(1))};
 await wait(fast?10:520);if(gone)return;el.classList.remove("p-spark");el.classList.add("p-load");
 for(let i=0;i<steps.length;i++){if(gone)return;stp.innerHTML=`<span class="blm-in-anim" style="display:inline-block">${E(steps[i])}…</span>`;bars.forEach((b,j)=>{b.className=j<i?"ok":j===i?"on":""});setP((i+1)/(steps.length+.4));await wait(fast?30:430)}
 setP(1);bars.forEach(b=>b.className="ok");await wait(fast?10:320);if(gone)return;
 el.classList.remove("p-load");el.classList.add("p-out");await wait(fast?10:340);if(gone)return;
 el.classList.remove("p-out");el.classList.add("p-burst");if(!fast)burst(el);await wait(fast?10:700);end()}
window.BLMES={open,close,mName,flash};

/* ---------- conexión con la app ---------- */
const seenKey=mk=>"bl-mes-"+((typeof V!=="undefined"&&V.user&&V.user.uname)||"anon")+"-"+mk;
function appCtx(){
 const c=typeof client==="function"?client():null;if(!c)return null;
 const mk=mKey(new Date()),cid=c.id;
 const doc=p=>S.db.doc(p).get().then(d=>d.exists?d.data():null).catch(()=>null);
 const canCreate=!!(S.canWrite&&S.sample&&!S.sampleOff&&typeof genPlan==="function"&&S.month===mk&&!(typeof V!=="undefined"&&V.user&&V.user.role!=="admin"));
 return {month:mk,brand:c.name,canCreate,
  fetch:async()=>{const [plan,prev,p27]=await Promise.all([doc(`clients/${cid}/plan/${mk}`),doc(`clients/${cid}/plan/${prevKey(mk)}`),doc(`clients/${cid}/docs/plan27data`)]);
   const mi=+mk.slice(5)-1,yr=+mk.slice(0,4);const road=p27&&(+p27.year||yr)===yr?(p27.items||[]).filter(x=>+x.m===mi&&x.title):[];
   return {plan,prev,road}},
  create:async()=>{await genPlan();while(S.planRun&&S.planRun.running)await wait(400)},
  onGo:()=>{if(typeof A!=="undefined"&&A.view)A.view({dataset:{v:"mes"}});else{S.view="mes";render()}}};
}
/* se llama al final de cada render(): abre la pantalla una sola vez por persona y por mes */
window.blMesSync=function(){
 try{
  if(cur||typeof S==="undefined"||!S.db||S.gate||S.tour||S.uiTour||S.offline)return;
  if(typeof V!=="undefined"&&V.enabled&&!V.user)return;
  if(document.querySelector(".welcome,#plan-gate"))return;
  const force=!window.__blMesF&&/[#&?]pantalla-del-mes\b/.test(location.hash+location.search);if(force)window.__blMesF=1;
  const mk=mKey(new Date());if(!force&&localStorage.getItem(seenKey(mk)))return;
  const ctx=appCtx();if(!ctx)return;
  localStorage.setItem(seenKey(mk),String(Date.now()));
  open(ctx);
 }catch(e){}
};
/* para volver a verla a mano: blMesOpen() en la consola o #pantalla-del-mes en la dirección */
window.blMesOpen=function(){const ctx=appCtx();if(ctx)open(ctx)};
})();
