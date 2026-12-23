/* Brandloop · revisión de Lu del 22 de diciembre 2026.
   1) Pantalla de carga al entrar a cada sección: el cubo que se arma y forma el logo de Brandloop (pins de Lu:
      círculo de puntos que gira y se junta, y cubo Rubik que gira). El Plan usa la carga de siempre, «Preparando tu plan»
      (vistas/mes.js → BLMES.flash). Visibilidad en IA, Social listening y Eye tracking tienen la suya y no se tocan.
   2) Mystery Shopper (Mercado): lo hace un agente al cierre de cada mes (bl-agent, modo mystery); con la escena del pin de Lu.
   3) Documentos con marca (Presentaciones): minutas, cotizaciones, cartas, requerimientos, propuestas, informes y actas;
      se pega el texto y se descarga en PDF o Word, ya con el logo, los colores y la letra de la marca.
   Carga antes de menu.js para que las dos vistas nuevas entren al menú. */
(function(){
"use strict";
if(typeof S==="undefined")return;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const LOOP=typeof LOOP_D!=="undefined"?LOOP_D:"M24 12C20 6.5 16.5 4 12.5 4a8 8 0 0 0 0 16c4 0 7.5-2.5 11.5-8s7.5-8 11.5-8a8 8 0 0 1 0 16c-4 0-7.5-2.5-11.5-8z";
const adm=()=>typeof ofAdm==="function"?ofAdm():true;

/* ---------- vistas nuevas en el menú ---------- */
try{[...(typeof GROUPS_ALL!=="undefined"?GROUPS_ALL:[])].forEach(g=>{
  if(g[0]==="market"&&!g[3].some(x=>x[0]==="mystery")){const i=g[3].findIndex(x=>x[0]==="comp");g[3].splice(i<0?g[3].length:i+1,0,["mystery","Mystery Shopper"])}
  if(g[3].some(x=>x[0]==="docs")&&!g[3].some(x=>x[0]==="bdocs")){const i=g[3].findIndex(x=>x[0]==="docs");g[3].splice(i<0?g[3].length:i+1,0,["bdocs","Documentos con marca"])}
})}catch(e){}
if(typeof bodyView==="function"){const _bv=bodyView;bodyView=function(c){if(S.view==="mystery")return viewMystery(c);if(S.view==="bdocs")return viewBDocs(c);return _bv(c)}}

/* =====================================================================
   1) PANTALLAS DE CARGA
   ===================================================================== */
const OWN=new Set(["home","office","agents","geo","escucha","escMen","escComp","escAlert","escCom","escInf","mirada","mirPz","mirAB","mirHist","mirRec","loop","intake","access","newclient","book","compass","comp","trends","trends:sector","trends:social","innovation"]);/* estas cinco tienen su propia carga (vistas/cargamarca.js) */
const PLAN={plan:["Preparando tu plan 2027",["Leyendo tus metas del año","Cruzando tendencias y competencia","Ordenando los meses"]],
  mes:[null,["Revisando cómo cerró el mes pasado","Cruzando tendencias y competencia","Ajustando las metas con tus números","Ordenando las semanas"]],
  strategy:["Preparando tu estrategia del trimestre",["Revisando el avance","Cruzando tendencias y competencia","Ordenando las prioridades"]]};
function viewLabel(v){try{for(const g of (typeof GROUPS_ALL!=="undefined"?GROUPS_ALL:[]))for(const it of g[3])if(it[0]===v)return it[1]}catch(e){}
  const L={book:"Brand book",mystery:"Mystery Shopper",bdocs:"Documentos con marca",conexiones:"Conexiones",trends:"Tendencias"};return L[String(v).split(":")[0]]||""}
function cubeCSS(){if(document.getElementById("blr-css"))return;const st=document.createElement("style");st.id="blr-css";st.textContent=`
.blr{position:fixed;inset:0;z-index:410;display:grid;place-items:center;background:radial-gradient(60% 55% at 50% 45%,rgba(255,122,26,.16),transparent 70%),rgba(11,10,10,.92);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .22s ease;cursor:pointer}
.blr.on{opacity:1}.blr.off{opacity:0;transition-duration:.28s}
.blr-in{display:flex;flex-direction:column;align-items:center;gap:26px}.blr-in .blr-scene{margin-bottom:34px}
.blr-scene{width:132px;height:132px;perspective:640px}
.blr-cube{position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:rotateX(-28deg) rotateY(-38deg);animation:blrSpin 1.05s cubic-bezier(.55,.08,.25,1) forwards}
@keyframes blrSpin{0%{transform:rotateX(-28deg) rotateY(-38deg) scale(.86)}35%{transform:rotateX(-38deg) rotateY(-200deg) rotateZ(8deg) scale(1)}70%{transform:rotateX(-14deg) rotateY(-330deg) scale(1)}100%{transform:rotateX(0deg) rotateY(-360deg) scale(1.08)}}
.blr-f{position:absolute;inset:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:4px;padding:5px;background:#120e0b;border-radius:14px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05);backface-visibility:hidden}
.blr-f.f1{transform:translateZ(66px)}.blr-f.f2{transform:rotateY(180deg) translateZ(66px)}.blr-f.f3{transform:rotateY(90deg) translateZ(66px)}.blr-f.f4{transform:rotateY(-90deg) translateZ(66px)}.blr-f.f5{transform:rotateX(90deg) translateZ(66px)}.blr-f.f6{transform:rotateX(-90deg) translateZ(66px)}
.blr-s{border-radius:7px;background:var(--c,#ff7a1a);transition:background .14s ease;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.18)}
.blr-f.f1 .blr-s{transform-style:preserve-3d}
.blr.lg .blr-f.f1 .blr-s{background:#1a1410 var(--lg) no-repeat;background-size:300% 300%;box-shadow:inset 0 0 0 1px rgba(255,122,26,.14);animation:blrFlip .42s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i)*38ms)}
@keyframes blrFlip{from{transform:rotateY(180deg);opacity:.4}to{transform:none;opacity:1}}
.blr.lg .blr-f.f1{background:#1a1410;gap:0;padding:0;box-shadow:0 0 0 1px rgba(255,122,26,.25),0 20px 60px -10px rgba(255,122,26,.45)}
.blr.lg .blr-f.f1 .blr-s{border-radius:0}
.blr-t{margin:0;font:500 15px/1.3 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:rgba(246,239,231,.62);letter-spacing:.01em;text-align:center;min-height:20px}
.blr-t b{display:block;margin-top:6px;font:600 22px/1.2 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:#fff;letter-spacing:-.01em;animation:blrUp .5s .15s cubic-bezier(.22,1,.36,1) both}
@keyframes blrUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.blr-dots{display:flex;gap:7px}.blr-dots i{width:7px;height:7px;border-radius:50%;background:#ff7a1a;opacity:.25;animation:blrDot 1s ease-in-out infinite}.blr-dots i:nth-child(2){animation-delay:.15s;background:#ffb057}.blr-dots i:nth-child(3){animation-delay:.3s;background:#ffd2a8}
@keyframes blrDot{50%{opacity:1;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.blr-cube{animation:none;transform:none}.blr.lg .blr-f.f1 .blr-s,.blr-dots i{animation:none}}`;document.head.appendChild(st)}
const PAL=["#ff7a1a","#ffb057","#ff9a4a","#2a1d14","#ffc48a","#e5520f","#c94407"];
const LGURL="url(\"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-8 -20 64 64'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ffb057'/><stop offset='1' stop-color='#ff6a00'/></linearGradient></defs><path d='${LOOP}' fill='none' stroke='url(#g)' stroke-width='4' stroke-linecap='round'/></svg>`)+"\")";
let busy=null;
function cube(label){if(busy||document.hidden)return;cubeCSS();
  const el=document.createElement("div");el.className="blr";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  const face=f=>`<div class="blr-f f${f}">${Array.from({length:9},(_,i)=>`<i class="blr-s" style="--i:${i};--c:${PAL[(i*3+f*5)%PAL.length]}${f===1?`;background-position:${(i%3)*50}% ${Math.floor(i/3)*50}%`:""}"></i>`).join("")}</div>`;
  el.innerHTML=`<div class="blr-in"><div class="blr-scene"><div class="blr-cube">${[1,2,3,4,5,6].map(face).join("")}</div></div><p class="blr-t">Abriendo<b>${E(label||"Brandloop")}</b></p><div class="blr-dots" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
  el.style.setProperty("--lg",LGURL);document.body.appendChild(el);busy=el;
  const fast=RM();let t=0,gone=false;
  const end=()=>{if(gone)return;gone=true;clearInterval(t);el.classList.add("off");setTimeout(()=>{el.remove();if(busy===el)busy=null},300)};
  el.addEventListener("click",end);
  requestAnimationFrame(()=>el.classList.add("on"));
  if(fast){el.classList.add("lg");setTimeout(end,450);return}
  const st=[...el.querySelectorAll(".blr-f:not(.f1) .blr-s, .blr-f.f1 .blr-s")];
  t=setInterval(()=>{for(let k=0;k<6;k++){const s=st[(Math.random()*st.length)|0];s.style.setProperty("--c",PAL[(Math.random()*PAL.length)|0])}},90);
  setTimeout(()=>{clearInterval(t);el.classList.add("lg")},980);
  setTimeout(end,1650)}
function planLoad(v){const p=PLAN[v];if(!p||!window.BLMES||!BLMES.flash)return false;
  let title=p[0];if(!title){const n=BLMES.mName?BLMES.mName(new Date().getFullYear()+"-"+String(new Date().getMonth()+1).padStart(2,"0")):"";title="Preparando tu plan de "+n}
  BLMES.flash(title,p[1]);return true}
/* cambio de marca (Lu, 22 dic: al pasarse a otra cuenta salía «Abriendo Contenidos del próximo mes»):
   se abre la marca elegida en su Inicio y la transición, breve, muestra solo el logo sin fondo y el nombre de esa marca */
function brandFlash(c){if(!c||document.hidden)return;
  if(!document.getElementById("blb-css")){const st=document.createElement("style");st.id="blb-css";st.textContent=`
.blb{position:fixed;inset:0;z-index:420;display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity .22s ease;background:rgba(246,246,248,.9);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
html[data-theme=dark] .blb{background:rgba(14,14,18,.88)}
.blb.on{opacity:1}.blb.off{opacity:0;transition-duration:.28s}
.blb-in{display:flex;flex-direction:column;align-items:center;gap:14px;transform:translateY(10px) scale(.96);opacity:0;transition:transform .5s cubic-bezier(.22,1,.36,1),opacity .4s ease}
.blb.on .blb-in{transform:none;opacity:1}
.blb-in img{max-width:min(240px,60vw);max-height:96px;object-fit:contain}
.blb-in b{font:600 22px/1.2 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;letter-spacing:-.01em;color:#111}
html[data-theme=dark] .blb-in b{color:#fff}
@media (prefers-reduced-motion:reduce){.blb,.blb-in{transition:none}}`;document.head.appendChild(st)}
  document.querySelectorAll(".blb,.bp,.blr").forEach(x=>x.remove());
  const dark=document.documentElement.getAttribute("data-theme")==="dark";let L=null;try{L=typeof logoFor==="function"?logoFor(c,dark):null}catch(e){}
  const el=document.createElement("div");el.className="blb";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=`<div class="blb-in">${L&&L.url?`<img src="${E(L.url)}" alt="" style="${L.f?`filter:${E(L.f)}`:""}">`:""}<b>${E(c.name||"")}</b></div>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("on"));let gone=false;
  const end=()=>{if(gone)return;gone=true;el.classList.add("off");setTimeout(()=>el.remove(),300)};
  el.addEventListener("click",end);setTimeout(end,RM()?350:850)}
let last="",lastCid="";
function onRender(){try{
  if(S.gate||S.tour||S.uiTour||!S.cid)return;
  if(typeof V!=="undefined"&&V.enabled&&!V.user)return;
  if(document.querySelector(".blm:not(.blm-flash)"))return;
  const v=String(S.view||"home");const key=S.cid+"|"+v.split(":")[0];
  if(key===last)return;const first=!last;last=key;
  const nueva=lastCid&&lastCid!==S.cid;lastCid=S.cid;
  if(nueva){brandFlash(typeof client==="function"?client():null);return}
  if(first&&v==="home")return;
  if(OWN.has(v))return;
  if(PLAN[v]){planLoad(v);return}
  if(v==='mystery'){myLoader(typeof client==='function'?client():null);return}
  /* redes sociales: la escena del pin de Lu (vistas/redespin.js) en lugar del cubo */
  const v0=v.split(":")[0];
  /* Métricas por red y Resultados en redes: la carga del video del pin de Lu del 22 dic (vistas/resultados-pin.js) */
  if(window.blResPin&&window.blResPin.views.has(v0)){window.blResPin.show(window.blResPin.label(v0),v0);return}
  if(window.blPin&&window.blPin.views.has(v0)){window.blPin.show(window.blPin.label(v0));return}
  cube(viewLabel(v))}catch(e){}}
if(typeof render==="function"){const r0=render;render=function(){const out=r0.apply(this,arguments);onRender();return out}}
window.blCube=cube;
/* Seguro de las pantallas de carga (Lu, 22 dic 7:25 PM, Safari: «Abriendo Métricas por red» se quedó pegada encima).
   Ninguna pantalla de carga puede quedarse: cada una se cierra sola a los 6 s aunque su temporizador falle,
   y también con un toque, con Esc o al cambiar de sección. Si el navegador no corre el código, la CSS la desvanece igual. */
(function(){const SEL=".blr,.bp,.blb,.mkl,.mkq,.myl,.ipll,.rpl,.cnl,.hdl",MAX=6000;
  if(!document.getElementById("bl-ld-safe")){const st=document.createElement("style");st.id="bl-ld-safe";
    st.textContent=SEL.split(",").map(x=>x+"{animation:blLdSafe .4s "+(x===".rpl"||x===".cnl"||x===".hdl"?"8.5s":"6.5s")+" forwards}").join("")+"@keyframes blLdSafe{to{opacity:0;visibility:hidden;pointer-events:none}}";document.head.appendChild(st)}
  const kill=el=>{try{el.style.transition="opacity .25s ease";el.style.opacity="0";el.style.pointerEvents="none";setTimeout(()=>{el.remove()},280)}catch(e){}};
  const sweep=all=>{const now=Date.now();document.querySelectorAll(SEL).forEach(el=>{if(!el.dataset.blt){el.dataset.blt=String(now);return}if(all||now-(+el.dataset.blt)>((el.classList.contains("rpl")||el.classList.contains("cnl")||el.classList.contains("hdl"))?8000:MAX))kill(el)});if(busy&&!busy.isConnected)busy=null};
  setInterval(()=>sweep(false),1000);
  document.addEventListener("keydown",e=>{if(e.key==="Escape")sweep(true)});
  let lastV=S.view;setInterval(()=>{if(S.view!==lastV){lastV=S.view;document.querySelectorAll(SEL).forEach(el=>{if(el.dataset.blt&&Date.now()-(+el.dataset.blt)>1200)kill(el)})}},400);
})();

/* =====================================================================
   2) MYSTERY SHOPPER
   Lu, 22 dic: «el mystery shopper tiene que ser un agente… eso ya debería estar generado… una vez cada fin de mes».
   Lo hace solo el agente (bl-agent, modo mystery). Desde el 22 dic 10:50 AM revisa a la COMPETENCIA de la marca como cliente incógnito
   y guarda clients/<cid>/docs/mystery. Nadie llena nada a mano. La interfaz es la del pin de Lu: la silueta a contraluz
   que gira la cabeza, con el signo de pregunta encendido en la cara (no una imagen fija ni el cubo).
   ===================================================================== */
let MY={cid:"",doc:undefined,busy:false};
function myLoad(force){const cid=S.cid;if(!cid||!S.db)return;if(!force&&(MY.busy||MY.cid===cid&&MY.doc!==undefined))return;MY={cid,doc:MY.cid===cid?MY.doc:undefined,busy:true};
  S.db.doc(`clients/${cid}/docs/mystery`).get().then(d=>{if(MY.cid!==cid)return;MY.doc=d&&d.exists?d.data():null;MY.busy=false;if(S.view==="mystery")render()})
   .catch(()=>{if(MY.cid!==cid)return;MY.doc=null;MY.busy=false;if(S.view==="mystery")render()})}
function myCSS(){if(document.getElementById("my-css"))return;const st=document.createElement("style");st.id="my-css";st.textContent=`
.my{display:flex;flex-direction:column;gap:26px}
/* escena del pin: silueta a contraluz, niebla, rayos, polvo que flota y grano */
.my-sc{position:relative;overflow:hidden;isolation:isolate;background:#4a4a4a;perspective:900px}
.my-sc .fog{position:absolute;inset:-10%;background:radial-gradient(48% 62% at 53% 36%,#ffffff 0%,#efefef 12%,#d3d3d3 30%,#ababab 55%,#8b8b8b 80%,#6c6c6c 100%);animation:myBreath 7s ease-in-out infinite}
.my-sc .rays{display:none;position:absolute;left:54%;top:42%;width:170%;aspect-ratio:1;transform:translate(-50%,-50%);background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.045) 0 5deg,transparent 5deg 17deg);-webkit-mask:radial-gradient(closest-side,#000 4%,transparent 52%);mask:radial-gradient(closest-side,#000 4%,transparent 52%);filter:blur(6px);animation:myRays 90s linear infinite;mix-blend-mode:screen}
.my-sc .grain{position:absolute;inset:0;opacity:.28;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");animation:myGrain .5s steps(4) infinite}
.my-sc .vig{position:absolute;inset:0;background:radial-gradient(90% 95% at 54% 40%,transparent 50%,rgba(0,0,0,.42) 100%);pointer-events:none;z-index:2}
.my-sc .grain{z-index:2}.my-dust{z-index:2}
.my3d{position:absolute;inset:0;z-index:1}.my3d-c{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;filter:drop-shadow(0 0 1.5px rgba(255,255,255,.85)) drop-shadow(0 0 16px rgba(255,255,255,.45))}
.my-sc.on3d .my-man{display:none}
/* Lu, 22 dic 3:38 PM: salía primero la cabeza dibujada chiquita y luego el busto grande; ahora solo sale el busto (la silueta dibujada queda de respaldo si no hay 3D) */
.my-sc.wait3d:not(.on3d) .my-man{opacity:0}.my-sc .my-man{transition:opacity .25s ease}.my3d{opacity:0;transition:opacity .35s ease}.my-sc.on3d .my3d{opacity:1}
.my-man{position:absolute;left:54%;bottom:-2%;width:min(34%,300px);transform:translateX(-50%);transform-style:preserve-3d}
.my-man .body{display:block;width:100%;height:auto;filter:drop-shadow(0 0 1px rgba(255,255,255,.7)) drop-shadow(0 0 14px rgba(255,255,255,.35))}
.my-head{position:absolute;left:50%;bottom:91%;width:44%;aspect-ratio:.82;transform:translateX(-50%);transform-style:preserve-3d}
.my-head svg{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 0 1px rgba(255,255,255,.75)) drop-shadow(0 0 12px rgba(255,255,255,.4))}
.my-head .q{font:700 64px/1 Georgia,"Times New Roman",serif;fill:#fff;transform-box:fill-box;transform-origin:center;animation:myQ 3.2s ease-in-out infinite}
.my-dust{position:absolute;width:4px;height:8px;border-radius:50%;background:#fff;filter:blur(.6px);opacity:0;box-shadow:0 0 8px rgba(255,255,255,.8);animation:myDust 11s linear infinite}
@keyframes myTurn{0%,12%{transform:translateX(-50%) rotateY(-34deg)}40%,58%{transform:translateX(-50%) rotateY(6deg)}86%,100%{transform:translateX(-50%) rotateY(-34deg)}}
@keyframes myQs{0%,12%{transform:translateX(-7px)}40%,58%{transform:translateX(3px)}86%,100%{transform:translateX(-7px)}}
@keyframes myQ{0%,100%{opacity:1}45%{opacity:.78}50%{opacity:.95}55%{opacity:.7}}
@keyframes myBreath{50%{transform:scale(1.04);filter:brightness(1.06)}}
@keyframes myRays{to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes myGrain{0%{transform:translate(0,0)}25%{transform:translate(-6px,4px)}50%{transform:translate(5px,-5px)}75%{transform:translate(-3px,-6px)}}
@keyframes myDust{0%{opacity:0;transform:translate(0,30px) rotate(0)}12%{opacity:.85}80%{opacity:.6}100%{opacity:0;transform:translate(60px,-140px) rotate(160deg)}}
.my-hero{border-radius:26px;aspect-ratio:16/7.2;min-height:300px;box-shadow:0 22px 54px -26px rgba(0,0,0,.55)}
.my-sum{display:grid;grid-template-columns:auto minmax(0,1fr);gap:22px 28px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:22px 26px}
.my-sum .my-ring{color:var(--fg)}.my-sum .my-ring span{color:var(--muted)}
.my-sum h1{margin:6px 0 14px;font-size:clamp(22px,2.3vw,30px);line-height:1.18;letter-spacing:-.02em;font-weight:600}
.my-sum .my-k{color:var(--muted)}
.my-sum .my-st div{background:color-mix(in srgb,var(--fg) 5%,transparent);border-color:var(--line)}.my-sum .my-st span{color:var(--muted)}.my-sum .my-st b{color:var(--fg)}
.my-hero .ov{position:absolute;inset:0;z-index:3;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:20px;padding:28px 30px;background:linear-gradient(90deg,rgba(12,12,12,.86) 0%,rgba(12,12,12,.55) 34%,transparent 60%),linear-gradient(0deg,rgba(12,12,12,.7) 0%,transparent 45%)}
.my-hero .tx{max-width:640px;display:flex;flex-direction:column;gap:12px;align-self:stretch;justify-content:space-between}
.my-k{font-size:12.5px;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.62);font-weight:600}
.my-hero h1{margin:0;font-size:clamp(24px,2.6vw,34px);line-height:1.15;letter-spacing:-.02em;color:#fff;font-weight:600}
.my-hero .sub{margin:0;color:rgba(255,255,255,.7);font-size:14.5px;line-height:1.5}
.my-st{display:flex;flex-wrap:wrap;gap:10px}.my-st div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.13);border-radius:14px;padding:9px 12px;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.my-st span{display:block;font-size:11.5px;color:rgba(255,255,255,.6)}.my-st b{display:block;font-size:18px;font-weight:600;color:#fff;margin-top:2px;white-space:nowrap}
.my-ring{position:relative;width:150px;height:150px;display:grid;place-items:center;color:#fff;text-align:center}.my-ring svg{position:absolute;inset:0}
.my-ring b{display:block;font:700 40px/1 var(--display);letter-spacing:-.02em}.my-ring span{display:block;font-size:11.5px;color:rgba(255,255,255,.65);margin-top:4px;line-height:1.3}
.my-sec{display:flex;flex-direction:column;gap:14px}.my-sh h2{margin:0;font:700 21px/1.2 var(--display)}.my-sh p{margin:4px 0 0;color:var(--muted);font-size:14px}
.my-tabs{display:flex;gap:10px;flex-wrap:wrap}
.my-tab{display:flex;align-items:center;gap:10px;border:1px solid var(--line);background:var(--panel);border-radius:16px;padding:10px 14px;cursor:pointer;font:inherit;color:inherit;min-width:150px;text-align:left}
.my-tab[aria-selected=true]{border-color:var(--fg);box-shadow:0 0 0 2px color-mix(in srgb,var(--fg) 14%,transparent)}
.my-tab .lg{width:30px;height:30px;flex:none;display:grid;place-items:center}.my-tab .lg svg{width:30px;height:30px}
.my-tab .nm{display:block;font-weight:600;font-size:14px}.my-tab .my-bar{display:block;height:5px;border-radius:3px;background:var(--line);margin-top:6px;width:96px;overflow:hidden}.my-tab .my-bar i{display:block;height:100%;border-radius:3px}
.my-tab .sc{margin-left:auto;font:700 18px var(--display)}
.my-det{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:20px 22px;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px 26px}
.my-det .seen{grid-column:1/-1;display:flex;align-items:center;gap:14px}.my-det .seen .lg{width:34px;height:34px;flex:none}.my-det .seen .lg svg{width:34px;height:34px}.my-det .seen p{margin:0;font-size:16px;line-height:1.5}
.my-det h4{margin:0 0 8px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.my-det ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}.my-det li{display:flex;gap:9px;font-size:14px;line-height:1.45}
.my-det li::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;margin-top:6px;background:var(--dc)}
.my-det .facts{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;color:var(--muted);border-top:1px solid var(--line);padding-top:12px}.my-det .facts b{color:var(--fg);font-weight:600}
.my-det a,.my-fx a,.my-pr a,.my-fd a{color:var(--accent);font-weight:600;text-decoration:none;font-size:13px}.my-det a:hover,.my-fx a:hover,.my-pr a:hover,.my-fd a:hover{text-decoration:underline}
.my-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
.my-card{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
.my-card h3{margin:0;font:700 17px var(--display)}
.my-fx{display:flex;flex-direction:column;gap:10px;margin:0;padding:0;list-style:none}
.my-fx li{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:12px;align-items:start;border-top:1px solid var(--line);padding-top:10px}.my-fx li:first-child{border-top:0;padding-top:0}
.my-fx .n{width:34px;height:34px;border-radius:11px;background:#111;color:#fff;display:grid;place-items:center;font:700 15px var(--display)}
.my-fx b{display:block;font-size:15px}.my-fx span{display:block;font-size:13.5px;color:var(--muted);line-height:1.45;margin-top:2px}
.my-imp{font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:999px;white-space:nowrap;background:color-mix(in srgb,var(--ic) 16%,transparent);color:var(--ic)}
.my-pr{display:flex;flex-direction:column;gap:10px}
.my-pr .r{display:grid;grid-template-columns:28px minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:start;border-top:1px solid var(--line);padding-top:10px}.my-pr .r:first-child{border-top:0;padding-top:0}
.my-pr .ic{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:14px;color:#fff;background:var(--ic)}
.my-pr small{display:block;font-size:11.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}.my-pr p{margin:0;font-size:14px;line-height:1.45}
.my-fd{display:flex;flex-direction:column;gap:10px}.my-fd .f{border-left:3px solid var(--fc);padding:2px 0 2px 12px}.my-fd b{display:block;font-size:14.5px}.my-fd p{margin:2px 0 4px;font-size:13.5px;color:var(--muted);line-height:1.45}
.my-hist{display:flex;align-items:flex-end;gap:10px;height:90px}.my-hist div{flex:1;max-width:60px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:11.5px;color:var(--muted)}.my-hist i{display:block;width:100%;border-radius:8px 8px 4px 4px;background:linear-gradient(color-mix(in srgb,var(--fg) 85%,transparent),color-mix(in srgb,var(--fg) 30%,transparent))}
.my-run{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:var(--panel);border:1px dashed var(--line);border-radius:16px;padding:12px 16px;font-size:13.5px}.my-run .tag{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.my-run p{margin:0;flex:1;min-width:220px;color:var(--muted)}.my-run p b{color:var(--fg)}
.my-run button{border:0;border-radius:12px;background:#111;color:#fff;font:600 13.5px inherit;padding:9px 16px;cursor:pointer}.my-run button[disabled]{opacity:.55;cursor:default}
.my-wait{border-radius:26px;aspect-ratio:16/8;min-height:340px}.my-wait .ov{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;padding:30px;background:linear-gradient(0deg,rgba(12,12,12,.8),transparent 55%);color:#fff}
.my-wait .ov b{font-size:22px;font-weight:600}.my-wait .ov span{color:rgba(255,255,255,.7);font-size:14.5px;max-width:54ch;line-height:1.5}
/* carga al entrar a la sección: la misma escena a pantalla completa (en lugar del cubo) */
.myl{position:fixed;inset:0;z-index:410;opacity:0;transition:opacity .3s ease;cursor:pointer}.myl.on{opacity:1}.myl.off{opacity:0;transition-duration:.35s}
.myl .tx{position:absolute;left:0;right:0;bottom:9vh;z-index:3;text-align:center;color:rgba(255,255,255,.7);font:500 15px/1.3 "Plus Jakarta Sans","Figtree",system-ui,sans-serif}.myl .tx b{display:block;margin-top:6px;font-size:22px;font-weight:600;color:#fff}
.my-ini{width:30px;height:30px;border-radius:8px;display:inline-grid;place-items:center;font:700 12px var(--display);background:color-mix(in srgb,var(--fg) 8%,transparent)}
.my-tb{display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-radius:20px;overflow:hidden}
.my-tr{display:grid;grid-template-columns:minmax(170px,1.6fr) repeat(3,minmax(0,1fr)) minmax(0,1.1fr) minmax(120px,1fr);gap:12px;align-items:center;padding:12px 18px;border:0;border-top:1px solid var(--line);background:none;font:inherit;color:inherit;text-align:left;width:100%}
.my-tr.hd{border-top:0;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600;padding:12px 18px 8px}
button.my-tr{cursor:pointer;transition:background .18s ease}button.my-tr:hover{background:color-mix(in srgb,var(--fg) 4%,transparent)}button.my-tr.on{background:color-mix(in srgb,var(--fg) 7%,transparent);box-shadow:inset 3px 0 0 var(--fg)}
.my-tr .nm{display:flex;align-items:center;gap:10px;min-width:0}.my-tr .nm b{font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.my-tr .rv b{font-size:14px}.my-tr small{color:var(--muted);font-size:12px}
.my-tr .ex{display:flex;align-items:center;gap:10px}.my-tr .ex .my-bar{flex:1;height:6px;border-radius:3px;background:var(--line);overflow:hidden}.my-tr .ex .my-bar i{display:block;height:100%;border-radius:3px}.my-tr .ex b{font:700 16px var(--display);min-width:24px;text-align:right}
.my-yn{display:inline-flex;align-items:center;gap:7px;font-size:13.5px}.my-yn i{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11.5px;font-weight:700;color:#fff;background:var(--ic);flex:none}
.my-cp{background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:22px 24px;display:flex;flex-direction:column;gap:20px}
.my-cp header{display:flex;align-items:center;gap:14px}.my-cp header>div{display:flex;flex-direction:column;gap:5px;min-width:0}.my-cp header b{font:700 19px/1.2 var(--display)}
.my-th{align-self:flex-start;font-size:11.5px;font-weight:600;padding:3px 9px;border-radius:999px;color:var(--tc);background:color-mix(in srgb,var(--tc) 14%,transparent)}
.my-cp .go{margin-left:auto;border:1px solid var(--line);border-radius:12px;padding:8px 14px;font-weight:600;font-size:13.5px;color:var(--fg);text-decoration:none;white-space:nowrap}.my-cp .go:hover{border-color:var(--fg)}
.my-cp .vd{margin:0;font-size:18px;line-height:1.45;max-width:70ch}
.my-fts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.my-ft{border:1px solid var(--line);border-radius:16px;padding:13px 15px;display:flex;flex-direction:column;gap:4px}.my-ft span{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;font-weight:600}.my-ft b{font:700 17px var(--display)}.my-ft p{margin:2px 0 0;font-size:13.5px;line-height:1.45;color:var(--muted)}
.my-ft a,.my-chs a small,.my-vs a{color:var(--accent);font-weight:600;text-decoration:none;font-size:13px}
.my-vs{border-top:1px solid var(--line);padding-top:18px}.my-vs h3{margin:0 0 12px;font:700 17px var(--display)}.my-vs .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.my-cp h4{margin:0 0 8px;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.my-vs ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}.my-vs li{display:flex;gap:9px;font-size:14px;line-height:1.45}.my-vs li::before{content:"";flex:none;width:8px;height:8px;border-radius:50%;margin-top:6px;background:var(--dc)}
.my-ft:last-child:nth-child(3n+2){grid-column:span 2}.my-vs .tk{align-self:start;background:color-mix(in srgb,var(--fg) 5%,transparent);border-radius:14px;padding:12px 14px}.my-vs .tk p{margin:0;font-size:14.5px;line-height:1.5;font-weight:500}
.my-chs>div{display:flex;flex-wrap:wrap;gap:10px}.my-chs a{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:14px;padding:7px 12px;text-decoration:none;color:var(--fg);font-size:13.5px}.my-chs a:hover{border-color:var(--fg)}.my-chs .lg{width:22px;height:22px;display:grid;place-items:center}.my-chs .lg svg{width:22px;height:22px}.my-chs a small{color:var(--muted);font-weight:400}
.my-fd2 .my-fd{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 22px}
@media (max-width:900px){.my-tr.hd{display:none}.my-tr{grid-template-columns:1fr 1fr;gap:8px 14px}.my-tr .nm,.my-tr .ex{grid-column:1/-1}.my-tr>[data-l]:not(.ex)::before{content:attr(data-l);display:block;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:2px}.my-fts,.my-vs .g,.my-fd2 .my-fd{grid-template-columns:1fr}.my-cp header{flex-wrap:wrap}.my-cp .go{margin-left:0}}
@media (max-width:900px){.my-hero{aspect-ratio:4/3.4;min-height:0}.my-wait{aspect-ratio:3/4}.my-sum{grid-template-columns:1fr;justify-items:start}.my-man{left:50%;width:46%;bottom:auto;top:30%}.my-det,.my-g2{grid-template-columns:1fr}.my-ring{width:120px;height:120px}}
@media (prefers-reduced-motion:reduce){.my-sc *{animation:none!important}}`;document.head.appendChild(st)}
/* la escena: cuerpo fijo + cabeza que gira en 3D con el signo encendido en la cara */
function myScene(cls){const D=[[16,62,0],[24,30,3.1],[72,24,5.6],[80,58,1.8],[38,74,7.4],[62,82,4.2],[88,38,8.8]];
  return `<div class="my-sc wait3d ${cls||""}" aria-hidden="true"><div class="fog"></div><div class="rays"></div>
  ${D.map(p=>`<i class="my-dust" style="left:${p[0]}%;top:${p[1]}%;animation-delay:-${p[2]}s"></i>`).join("")}
  <div class="my-man"><svg class="body" viewBox="0 0 300 220"><defs><linearGradient id="myB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262626"/><stop offset=".55" stop-color="#0e0e0e"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>
   <path d="M122 0c0 14-3 26-10 34C70 42 30 60 16 98 8 120 4 160 2 220h296c-2-60-6-100-14-122-14-38-54-56-96-64-7-8-10-20-10-34z" fill="url(#myB)" stroke="rgba(255,255,255,.6)" stroke-width="1"/></svg>
   <div class="my-head"><svg viewBox="0 0 100 122"><defs><radialGradient id="myH" cx="38%" cy="40%" r="70%"><stop offset="0" stop-color="#2c2c2c"/><stop offset=".7" stop-color="#0f0f0f"/><stop offset="1" stop-color="#060606"/></radialGradient>
    <filter id="myGl" filterUnits="userSpaceOnUse" x="-30" y="-30" width="160" height="180"><feGaussianBlur stdDeviation="1.2" result="a"/><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b"/><feGaussianBlur in="SourceGraphic" stdDeviation="10" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="b"/><feMergeNode in="a"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <path d="M50 2C24 2 8 22 8 50c0 20 6 36 16 48 6 8 10 14 12 24h28c2-10 6-16 12-24 10-12 16-28 16-48C92 22 76 2 50 2z" fill="url(#myH)" stroke="rgba(255,255,255,.65)" stroke-width=".9"/><text class="q" x="47" y="78" text-anchor="middle" filter="url(#myGl)">?</text></svg></div></div>
  <div class="my3d"></div><div class="vig"></div><div class="grain"></div></div>`}
/* el busto 3D del pin se monta sobre cada escena; si el navegador no tiene WebGL, queda la silueta dibujada */
const MY3URL=new URL("mystery3d.js?v=20261222quieta",(document.currentScript&&document.currentScript.src)||location.href.replace(/[^/]*$/,"vistas/")).href;
let MY3=null,MYP=null,MYPok=false;
function myMount(){const ph=document.querySelector(".my-sc:not(.myl-sc) .my3d:not([data-on])");
  /* la escena de la página usa un solo busto que se reutiliza entre renders (no se crea uno nuevo cada vez) */
  if(ph){const sc=ph.closest(".my-sc"),fb=()=>{const x=MYP&&MYP.closest(".my-sc");if(x&&!x.classList.contains("on3d"))x.classList.remove("wait3d")};
    if(!MYP){MYP=document.createElement("div");MYP.className="my3d";(MY3=MY3||import(MY3URL)).then(m=>m.mount(MYP)).then(stop=>{MYPok=!!stop;if(MYPok)MYP.closest(".my-sc")?.classList.add("on3d");else fb()}).catch(()=>{MY3=null;fb()})}
    ph.replaceWith(MYP);if(MYPok)sc?.classList.add("on3d");else setTimeout(fb,1800)}}
function myMountLoader(el){const h=el.querySelector(".my3d");if(!h)return null;let stop=null,dead=false;const sc=el.querySelector(".my-sc");const fb=()=>{if(sc&&!sc.classList.contains("on3d"))sc.classList.remove("wait3d")};setTimeout(fb,1800);
  (MY3=MY3||import(MY3URL)).then(m=>m.mount(h)).then(s=>{stop=s;if(dead&&s)s();else if(s)sc?.classList.add("on3d");else fb()}).catch(fb);
  return ()=>{dead=true;if(stop)stop()}}
function myLoader(c){if(document.hidden)return;myCSS();const el=document.createElement("div");el.className="myl";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=myScene()+`<p class="tx">Entrando como cliente<b>Mystery Shopper${c&&c.name?" · "+E(c.name):""}</b></p>`;
  el.firstElementChild.style.cssText="position:absolute;inset:0";el.firstElementChild.classList.add("myl-sc");document.body.appendChild(el);const kill=myMountLoader(el);
  let gone=false;const end=()=>{if(gone)return;gone=true;el.classList.add("off");setTimeout(()=>{el.remove();if(kill)kill()},380)};
  el.addEventListener("click",end);requestAnimationFrame(()=>el.classList.add("on"));setTimeout(end,RM()?500:2600)}
window.blMystery=myLoader;
const MYN={web:["Sitio web","Sitios y blogs"],instagram:["Instagram","Instagram"],facebook:["Facebook","Facebook"],linkedin:["LinkedIn","LinkedIn"],tiktok:["TikTok","TikTok"],youtube:["YouTube","YouTube"],google:["Google y reseñas","Prensa"],x:["X","X"]};
const myCol=v=>v>=75?"var(--ok,#1f9d55)":v>=50?"var(--warn,#d97706)":"var(--bad,#dc2626)";
const myLg=k=>{const n=(MYN[k]||[])[1];const d=typeof DX_NET!=="undefined"&&n?DX_NET[n]:null;return `<span class="lg">${d?d.s:""}</span>`};
const myName=(x,d)=>d&&x.name?x.name:(MYN[x.key]||[])[0]||x.name||x.key;
const fmtD=d=>{const m=String(d||"").match(/^(\d{4})-(\d\d)-(\d\d)/);if(!m)return "";const M=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];return `${+m[3]} de ${M[+m[2]-1]}`};
const mesN=mm=>{const M=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];const m=String(mm||"").match(/^(\d{4})-(\d\d)/);return m?M[+m[2]-1]:""};
function nextRun(){const d=new Date();const y=d.getFullYear(),m=d.getMonth();const last=new Date(y,m+1,0);const t=d.getDate()>=last.getDate()?new Date(y,m+2,0):last;return fmtD(t.toISOString().slice(0,10))}
function ring(v){const r=64,C=2*Math.PI*r,p=Math.max(0,Math.min(100,v||0))/100;return `<div class="my-ring" role="img" aria-label="Puntaje general ${v} de 100"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--line)" stroke-width="10"/><circle cx="75" cy="75" r="${r}" fill="none" stroke="${myCol(v)}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 75 75)"/></svg><div><b>${v}</b><span>de 100</span></div></div>`}
function runBar(c){if(!adm()||!window.BL_FN)return "";const busy=S.myRun===c.id;const d=MY.doc,pg=S.myProg;
  const err=d&&d.error&&(!d.at||d.errorAt>d.at)?`<br><b>La última corrida falló:</b> ${E(String(d.error).slice(0,160))}`:"";
  const left=d&&d.v===2&&(d.plan||[]).length;
  return `<div class="my-run" role="region" aria-label="Correr a mano"><span class="tag">Solo dirección</span><p>${busy?`El agente está entrando como cliente a la competencia, uno por uno${pg&&pg.n?` (${pg.i} de ${pg.n})`:""}. Tarda un par de minutos por competidor.`:left?`Faltan ${left} ${left===1?"competidor":"competidores"} por revisar este mes.`:"El agente revisa solo a la competencia el último día de cada mes en las marcas fijas. Puedes correrlo ahora para esta marca."}${err}</p><button data-act="myRun" ${busy||S.myRun?"disabled":""}>${busy?"Revisando…":left?"Seguir revisando":"Correr ahora"}</button></div>`}
/* Lu, 22 dic 10:50 AM: «el mystery shopper tiene que ser con la competencia». Cada mes el agente entra como cliente
   incógnito a los competidores principales (doc v:2, comps[]), y la pantalla los compara contra la marca. */
const MYT={alta:["Amenaza alta","#d4493a"],media:["Amenaza media","#e08a1e"],vigilar:["Vigilar","#c9a412"],baja:["Amenaza baja","#8a8f98"]};
const myLogo=(x,s)=>typeof window.BL_compLogo==="function"?window.BL_compLogo({id:x.id,name:x.full||x.name,short:x.name,url:x.url,site:x.url,logo:x.logo},s):`<span class="my-ini">${E(String(x.name||"?").slice(0,2).toUpperCase())}</span>`;
const MYY={si:["✓","var(--ok,#1f9d55)"],parcial:["~","var(--warn,#d97706)"],no:["✕","var(--bad,#dc2626)"]};
const myMark=(v,t)=>{const o=MYY[v]||MYY.no;return `<span class="my-yn" style="--ic:${o[1]}"><i aria-hidden="true">${o[0]}</i>${E(t)}</span>`};
const myA=(u,t)=>u?` <a href="${E(u)}" target="_blank" rel="noopener">${t||"Ver"}</a>`:"";
function myWait(c,t,s){return `<div class="my">${runBar(c)}<section class="my-sc wait3d my-wait">${myScene().replace(/^<div class="my-sc [^"]*"[^>]*>/,"").replace(/<\/div>$/,"")}<div class="ov"><span class="my-k">Mystery Shopper</span><b>${t}</b><span>${s}</span></div></section></div>`}
function viewMystery(c){myCSS();myLoad();setTimeout(myMount,0);const d=MY.cid===c.id?MY.doc:undefined;
  if(d===undefined)return myWait(c,"Entrando como cliente…",`Leyendo la última revisión de la competencia de ${E(c.name)}.`);
  const TO={alta:0,media:1,vigilar:2,baja:3};const K=d&&d.v===2?[...(d.comps||[])].sort((a,b)=>(TO[a.threat]??9)-(TO[b.threat]??9)||(b.score||0)-(a.score||0)):[];
  if(!K.length)return myWait(c,"La revisión de la competencia está en camino",`Un agente entra como cliente incógnito a los competidores principales de ${E(c.name)}: su sitio, sus precios, si ofrecen demo, qué piden en sus formularios, sus redes y sus reseñas. Después los compara con ${E(c.name)}. Lo hace solo, al cierre de cada mes. La próxima revisión es el ${E(nextRun())}.`);
  const on=K.find(x=>x.id===S.myK)||K[0],n=K.length;
  const cnt=f=>K.filter(f).length;
  const avg=Math.round(K.reduce((a,x)=>a+(x.score||0),0)/n);const best=[...K].sort((a,b)=>(b.score||0)-(a.score||0))[0];
  /* Lu, 22 dic 2:46 PM: la escena del busto va solo en la carga al entrar; la página empieza con el resumen */
  const hero=`<section class="my-sum">${ring(avg)}<div><span class="my-k">Mystery Shopper · revisión del ${E(fmtD(d.date))}</span><h1>Entramos como cliente a ${n} ${n===1?"competidor":"competidores"} de ${E(c.name)}</h1>
    <div class="my-st"><div><span>Muestran precios</span><b>${cnt(x=>x.price&&x.price.shown==="si")} de ${n}</b></div><div><span>Ofrecen demo</span><b>${cnt(x=>x.demo&&x.demo.has==="si")} de ${n}</b></div><div><span>Mejor experiencia</span><b>${E(best.name)}</b></div><div><span>Próxima revisión</span><b>${E(nextRun())}</b></div></div></div></section>`;
  /* cuadro: lo que encuentra un cliente en cada uno, de un vistazo */
  const tbl=`<section class="my-sec"><div class="my-sh"><h2>Lo que encuentra un cliente en cada uno</h2><p>Toca un competidor para ver su revisión completa.</p></div>
   <div class="my-tb" role="table" aria-label="Comparación de competidores"><div class="my-tr hd" role="row"><span role="columnheader">Competidor</span><span role="columnheader">Precios</span><span role="columnheader">Demo</span><span role="columnheader">Formulario</span><span role="columnheader">Reseñas</span><span role="columnheader">Experiencia</span></div>
   ${K.map(x=>{const pr=x.price||{},dm=x.demo||{},fm=x.form||{},rv=x.reviews||{};return `<button class="my-tr${x===on?" on":""}" role="row" data-act="myK" data-v="${E(x.id)}" aria-pressed="${x===on}"><span class="nm" role="cell">${myLogo(x,30)}<b>${E(x.name)}</b></span>
     <span role="cell" data-l="Precios">${myMark(pr.shown,pr.shown==="si"?"Los muestra":pr.shown==="parcial"?"A medias":"No los muestra")}</span>
     <span role="cell" data-l="Demo">${myMark(dm.has==="si"?"si":"no",dm.has==="si"?"Sí":"No")}</span>
     <span role="cell" data-l="Formulario">${myMark(fm.has==="si"?"si":"no",fm.has==="si"?"Sí":"No")}</span>
     <span role="cell" data-l="Reseñas" class="rv">${rv.rating?`<b>${E(rv.rating)}</b>${rv.where?` <small>${E(String(rv.where).replace(/\s*\(.*$/,""))}</small>`:""}`:`<small>Sin reseñas públicas</small>`}</span>
     <span role="cell" data-l="Experiencia" class="ex"><span class="my-bar"><i style="width:${x.score||0}%;background:${myCol(x.score||0)}"></i></span><b>${x.score||0}</b></span></button>`}).join("")}</div></section>`;
  /* ficha del competidor elegido */
  const t=MYT[on.threat]||null,pr=on.price||{},dm=on.demo||{},fm=on.form||{},cl=on.clarity||{},rv=on.reviews||{},vs=on.vs||{},sp=on.speed&&on.speed.score!=null?on.speed:null;
  const tile=(h,v,s,u)=>`<div class="my-ft"><span>${h}</span><b>${v}</b>${s?`<p>${E(s)}${myA(u)}</p>`:u?`<p>${myA(u)}</p>`:""}</div>`;
  const li=(L,col)=>L&&L.length?`<ul style="--dc:${col}">${L.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p class="hint" style="margin:0">Nada que destacar.</p>`;
  const chs=(on.channels||[]).filter(x=>x&&x.url);
  const det=`<section class="my-sec"><div class="my-sh"><h2>${E(on.name)} visto como cliente</h2><p>Revisado el ${E(fmtD(String(new Date(on.at||Date.now()).toISOString()).slice(0,10)))}. Solo lo público: nadie les escribió ni llenó sus formularios.</p></div>
   <article class="my-cp"><header>${myLogo(on,44)}<div><b>${E(on.full||on.name)}</b>${t?`<span class="my-th" style="--tc:${t[1]}">${t[0]}</span>`:""}</div><a class="go" href="${E(on.url)}" target="_blank" rel="noopener">Ver su sitio</a></header>
    ${on.verdict?`<p class="vd">${E(on.verdict)}</p>`:""}
    <div class="my-fts">${tile("Precios",pr.shown==="si"?"Los muestra":pr.shown==="parcial"?"A medias":"No los muestra",pr.what,pr.url)}${tile("Demo",dm.has==="si"?"La ofrece":"No ofrece",dm.how,dm.url)}${tile("Formulario",fm.has==="si"?"Tiene":"No tiene",fm.asks?(fm.has==="si"&&!/^no /i.test(fm.asks)?"Pide: ":"")+fm.asks:"",fm.url)}${tile("Se entiende qué vende",(cl.score||0)+"/100",cl.says,"")}${tile("Reseñas",rv.rating?E(rv.rating):"Sin reseñas",(rv.count||String(rv.where||"").replace(/\s*\(.*$/,""))+(rv.says?(rv.count||rv.where?". ":"")+rv.says:""),rv.url)}${sp?tile("Velocidad en celular",sp.score+"/100",sp.lcp?"Carga en "+sp.lcp:"",sp.url):""}</div>
    <div class="my-vs"><h3>Frente a ${E(c.name)}</h3><div class="g"><div><h4>Le gana a ${E(c.name)} en</h4>${li(vs.better,"var(--bad,#dc2626)")}</div><div><h4>${E(c.name)} está mejor en</h4>${li(vs.worse,"var(--ok,#1f9d55)")}</div>${vs.take?`<div class="tk"><h4>Qué hacer</h4><p>${E(vs.take)}</p></div>`:""}</div></div>
    ${chs.length?`<div class="my-chs"><h4>Sus canales</h4><div>${chs.map(x=>`<a href="${E(x.url)}" target="_blank" rel="noopener" title="${E(x.seen||"")}">${myLg(x.key)}<span>${E((MYN[x.key]||[])[0]||x.key)}</span><b style="color:${myCol(x.score||0)}">${x.score||0}</b>${x.lastPost?`<small>${E(fmtD(x.lastPost))}</small>`:""}</a>`).join("")}</div></div>`:""}
    ${(on.findings||[]).length?`<div class="my-fd2"><h4>Lo que vio, con su evidencia</h4><div class="my-fd">${on.findings.map(x=>`<div class="f" style="--fc:${x.kind==="mal"?"var(--bad,#dc2626)":"var(--ok,#1f9d55)"}"><b>${E(x.title)}</b><p>${E(x.detail)}</p><a href="${E(x.url)}" target="_blank" rel="noopener">Ver dónde</a></div>`).join("")}</div></div>`:""}
   </article></section>`;
  const H=(d.hist||[]).filter(h=>h&&h.month&&h.overall!=null);const hist=H.length>1?`<article class="my-card"><h3>La competencia mes a mes</h3><div class="my-hist">${H.map(h=>`<div><b style="color:var(--fg)">${h.overall}</b><i style="height:${Math.max(6,h.overall*.6)}px"></i>${mesN(h.month)}</div>`).join("")}</div></article>`:"";
  return `<div class="my">${runBar(c)}${hero}${tbl}${det}${hist}</div>`};
if(typeof A!=="undefined"){
  A.myK=b=>{S.myK=b.dataset.v||"";render()};
  /* revisa un competidor por llamada hasta terminar (máx. 6 llamadas) */
  A.myRun=async()=>{const c=typeof client==="function"?client():null;if(!adm()||!c||S.myRun||!window.BL_FN)return;
    if(typeof pausaDe==="function"&&pausaDe(c.id)){toast&&toast(typeof pauseMsg==="function"?pauseMsg():"Marca en pausa");return}
    const d=MY.doc,cont=d&&d.v===2&&(d.plan||[]).length;S.myRun=c.id;S.myProg={i:1,n:cont?(d.plan||[]).length:0};render();let ok=false;
    try{for(let i=0;i<6;i++){const r=await window.BL_FN("bl-agent",{cid:c.id,run:"mystery",fresh:i===0&&!cont});ok=true;
        if(!r||!r.left)break;S.myProg={i:(S.myProg.i||1)+1,n:Math.max(S.myProg.n||0,(S.myProg.i||1)+r.left)};myLoad(true);render()}
      toast&&toast("Revisión de la competencia lista")}
    catch(_){toast&&toast(ok?"Se revisó una parte. Puedes seguir en unos minutos.":"No se pudo correr ahora. Intenta de nuevo en unos minutos.")}
    finally{S.myRun=null;S.myProg=null;myLoad(true);render()}};
}
try{if(typeof SPEND_ACTS!=="undefined")SPEND_ACTS.add("myRun")}catch(_){}

/* =====================================================================
   3) DOCUMENTOS CON MARCA
   ===================================================================== */
const DT=[["minuta","Minuta","Minuta de reunión"],["cotizacion","Cotización","Cotización"],["carta","Carta","Carta"],["requerimiento","Requerimiento","Requerimiento"],["propuesta","Propuesta","Propuesta"],["informe","Informe","Informe"],["acta","Acta","Acta"]];
const HINT={minuta:"# Asistentes\n- Nombre, cargo\n\n# Acuerdos\n- …\n\n# Próximos pasos\n- Quién · qué · cuándo",cotizacion:"Producto o servicio | Cantidad | Precio\nPlan mensual | 1 | Q 1,500\n\nCondiciones: …",carta:"Estimada …:\n\nEscriba aquí su carta.\n\nAtentamente,",requerimiento:"# Qué se necesita\n…\n\n# Para cuándo\n…",propuesta:"# Objetivo\n…\n\n# Qué incluye\n- …\n\n# Inversión\n…",informe:"# Resumen\n…\n\n# Resultados\n- …",acta:"# Asistentes\n- …\n\n# Puntos tratados\n- …\n\n# Acuerdos\n- …"};
let BD={type:"minuta"};
function bdCSS(){if(document.getElementById("bd-css"))return;const st=document.createElement("style");st.id="bd-css";st.textContent=`
.bd{display:grid;grid-template-columns:minmax(300px,420px) minmax(0,1fr);gap:22px;align-items:start}
.bd-l{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:20px 22px;display:flex;flex-direction:column;gap:14px;position:sticky;top:16px}
.bd-types{display:flex;flex-wrap:wrap;gap:6px}.bd-types button{border:1px solid var(--line);background:var(--inner);color:var(--fg);border-radius:999px;padding:7px 13px;font:600 13px var(--body);cursor:pointer}
.bd-types button[aria-pressed=true]{background:var(--fg);color:var(--panel);border-color:var(--fg)}
.bd-l .field{margin:0}.bd-l textarea{min-height:240px;font:14px/1.5 var(--body)}
.bd-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bd-acts{display:flex;gap:8px;flex-wrap:wrap}
.bd-help{margin:0;font-size:12.5px;color:var(--muted);line-height:1.5}.bd-help code{font-size:12px;background:var(--inner);padding:1px 5px;border-radius:5px}
.bd-r{display:flex;flex-direction:column;gap:16px;align-items:center;min-width:0}
.bd-wrap{width:100%;display:flex;flex-direction:column;align-items:center;gap:16px}
.bd-scale{width:min(100%,640px);aspect-ratio:794/1123;position:relative;overflow:hidden;border-radius:6px;box-shadow:0 14px 40px -18px rgba(0,0,0,.35),0 0 0 1px var(--line)}
.bd-scale>.bdp{position:absolute;left:0;top:0;transform-origin:0 0}
.bdp{width:794px;height:1123px;background:#fff;color:#1d1d1f;box-sizing:border-box;padding:0;display:flex;flex-direction:column;font-family:var(--bdB);position:relative;overflow:hidden}
.bdp *{box-sizing:border-box}
.bdp-top{position:relative;color:#fff;padding:40px 64px 34px;background:radial-gradient(ellipse 70% 95% at 94% 0%,var(--bdKg) 0%,transparent 70%),radial-gradient(ellipse 60% 95% at 0% 100%,var(--bdGg) 0%,transparent 70%),var(--bdN)}
.bdp-hd{display:flex;justify-content:space-between;align-items:center;gap:20px}
.bdp-hd .lg img{display:block;max-height:38px;max-width:220px}.bdp-hd .lg .mb-lg{--h:36px}
.bdp-hd .ty{display:flex;flex-direction:column;align-items:flex-end;gap:7px}
.bdp-hd .ty span{font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;font-weight:800;color:var(--bdK);border:1px solid var(--bdKl);border-radius:999px;padding:6px 13px 5px}
.bdp-hd .ty b{font-size:12px;letter-spacing:.08em;color:rgba(255,255,255,.82);font-weight:600}
.bdp-k{display:flex;align-items:center;gap:12px;margin:34px 0 12px;font-size:10.5px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:var(--bdK)}
.bdp-k::before{content:"";width:26px;height:1.5px;background:var(--bdK)}
.bdp-ti{margin:0;font:700 36px/1.06 var(--bdD);letter-spacing:-.035em;color:#fff;max-width:20ch}
.bdp-meta{display:flex;flex-wrap:wrap;gap:10px 34px;margin-top:24px;padding-top:16px;border-top:1px solid rgba(255,255,255,.12)}
.bdp-meta span{display:flex;flex-direction:column;gap:4px;font-size:9.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.5)}
.bdp-meta b{font-size:13px;font-weight:600;letter-spacing:0;text-transform:none;color:#fff}
.bdp-in{flex:1;min-height:0;display:flex;flex-direction:column;padding:34px 64px 0}
.bdp-bd{flex:1;min-height:0;overflow:hidden;font-size:13.5px;line-height:1.62}
.bdp-bd h2{display:flex;align-items:center;gap:10px;font:800 11.5px/1.3 var(--bdB);letter-spacing:.16em;text-transform:uppercase;color:var(--bdP);margin:24px 0 9px}.bdp-bd h2:first-child{margin-top:0}
.bdp-bd h2::before{content:"";flex:none;width:22px;height:2px;background:var(--bdP)}
.bdp-bd p{margin:0 0 10px}.bdp-bd ul{margin:0 0 12px;padding-left:20px}.bdp-bd li{margin:0 0 5px}.bdp-bd li::marker{color:var(--bdP)}
.bdp-bd table{width:100%;border-collapse:collapse;margin:4px 0 16px;font-size:13px}.bdp-bd th{background:var(--bdN);color:#fff;text-align:left;padding:9px 11px;font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}.bdp-bd th:first-child{box-shadow:inset 3px 0 0 var(--bdK)}.bdp-bd td{padding:9px 11px;border-bottom:1px solid #e6e6e8}.bdp-bd tr:nth-child(even) td{background:var(--bdT)}
.bdp-ft{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:14px 0 30px;margin-top:14px;border-top:1px solid #e3e3e6;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#7a7b80}
.bdp-ft>span:first-child{display:flex;align-items:center;gap:10px}.bdp-ft>span:first-child::before{content:"";width:22px;height:2px;background:var(--bdP)}
.bdp::after{content:"";position:absolute;left:0;right:0;bottom:0;height:6px;background:linear-gradient(90deg,var(--bdG),var(--bdK))}
.bdp.cont .bdp-top{padding:26px 64px}.bdp.cont .bdp-k,.bdp.cont .bdp-ti,.bdp.cont .bdp-meta{display:none}
.bd-host{position:fixed;left:-10000px;top:0;pointer-events:none}
@media (max-width:1100px){.bd{grid-template-columns:1fr}.bd-l{position:static}}`;document.head.appendChild(st)}
function bdBlocks(txt){const out=[];const lines=String(txt||"").replace(/\r/g,"").split("\n");let i=0;
  while(i<lines.length){const l=lines[i];
    if(!l.trim()){i++;continue}
    if(/^#{1,3}\s+/.test(l)){out.push(`<h2>${E(l.replace(/^#{1,3}\s+/,""))}</h2>`);i++;continue}
    if(/^\s*[-•*]\s+/.test(l)){const it=[];while(i<lines.length&&/^\s*[-•*]\s+/.test(lines[i])){it.push(lines[i].replace(/^\s*[-•*]\s+/,""));i++}out.push(`<ul>${it.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`);continue}
    if(l.split("|").length>=2&&l.includes("|")){const rows=[];while(i<lines.length&&lines[i].includes("|")){const r=lines[i].split("|").map(x=>x.trim());if(!r.every(x=>/^:?-{2,}:?$/.test(x)||!x))rows.push(r);i++}
      const n=Math.max(...rows.map(r=>r.length));out.push(`<table><thead><tr>${rows[0].concat(Array(n-rows[0].length).fill("")).map(x=>`<th>${E(x)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.concat(Array(n-r.length).fill("")).map(x=>`<td>${E(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);continue}
    const p=[];while(i<lines.length&&lines[i].trim()&&!/^#{1,3}\s+/.test(lines[i])&&!/^\s*[-•*]\s+/.test(lines[i])&&!lines[i].includes("|")){p.push(lines[i]);i++}
    out.push(`<p>${p.map(E).join("<br>")}</p>`)}
  return out}
/* línea «Innovadora» (Lu, 22 dic): banda oscura de la marca con dos brillos suaves, etiqueta con su línea, título grande y apretado,
   datos como etiquetas pequeñas, subtítulos con línea de acento y una franja de color al pie. Todo en hex o rgba: html2canvas no lee color-mix(). */
const bdHx=h=>{h=String(h||"").trim();if(/^#[0-9a-f]{3}$/i.test(h))h="#"+h.slice(1).split("").map(x=>x+x).join("");return /^#[0-9a-f]{6}$/i.test(h)?h.toUpperCase():null};
const bdRgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const bdLu=h=>{const [r,g,b]=bdRgb(h);return .2126*r+.7152*g+.0722*b};
const bdMix=(a,b,t)=>{const A=bdRgb(a),B=bdRgb(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")};
const bdA=(h,a)=>{const [r,g,b]=bdRgb(h);return `rgba(${r},${g},${b},${a})`};
function bdKit(c){const k=typeof mbK==="function"?mbK(c):{P:c.color||"#ff7a1a",DF:"var(--display)",BF:"var(--body)"};
  const P=bdHx(k.P)||bdHx(c.color)||"#F26A0A",A=bdHx(k.A)||P;let N=bdHx(k.D)||bdMix(P,"#000000",.86);if(bdLu(N)>70)N=bdMix(P,"#000000",.86);
  const K=bdLu(P)>=88?P:bdLu(A)>=88?A:bdMix(P,"#FFFFFF",.55),Pw=bdLu(P)<170?P:N,G=bdMix(A,N,.2);
  return {P,A,N,K,Pw,G,fd:k.fd||"",fb:k.fb||"",DF:k.DF||"var(--display)",BF:k.BF||"var(--body)"}}
function bdVars(c){const k=bdKit(c);return `--bdP:${k.Pw};--bdN:${k.N};--bdK:${k.K};--bdKl:${bdA(k.K,.5)};--bdKg:${bdA(k.K,.2)};--bdG:${k.G};--bdGg:${bdA(k.G,.3)};--bdT:${bdA(k.Pw,.045)};--bdD:${k.DF};--bdB:${k.BF}`}
function bdLogo(c){try{if(typeof mbLogo==="function")return mbLogo(c,"h","dark",36)}catch(e){}const u=c.logoOnDark||c.logoUrl;return u?`<img src="${E(u)}" alt="${E(c.name)}"${c.logoOnDark?"":' style="filter:brightness(0) invert(1)"'}>`:`<b style="font-size:20px;color:#fff">${E(c.name)}</b>`}
function bdPage(c,o,cont,body,n,tot){const T=DT.find(x=>x[0]===o.type)||DT[0];const site=String(c.website||"").replace(/^https?:\/\//,"").replace(/\/$/,"");
  const p2=x=>String(x).padStart(2,"0");
  return `<div class="bdp${cont?" cont":""}" style="${bdVars(c)}"><div class="bdp-top"><div class="bdp-hd"><span class="lg">${bdLogo(c)}</span><span class="ty"><span>${E(T[1])}</span>${o.ref?`<b>${E(o.ref)}</b>`:""}</span></div>
   <div class="bdp-k">${E(T[2])} · ${E(c.name)}</div><h1 class="bdp-ti">${E(o.title||T[2])}</h1><div class="bdp-meta">${o.to?`<span>Para<b>${E(o.to)}</b></span>`:""}<span>Fecha<b>${E(o.date?o.date.split("-").reverse().join("/"):"")}</b></span><span>De<b>${E(c.name)}</b></span></div></div>
   <div class="bdp-in"><div class="bdp-bd">${body}</div><div class="bdp-ft"><span>${E(c.name)}${site?" · "+E(site):""}</span><span>${p2(n)} / ${p2(tot)}</span></div></div></div>`}
function bdOpts(){const d=S.drafts;return {type:BD.type,title:String(d["bd-title"]||"").trim(),to:String(d["bd-to"]||"").trim(),ref:String(d["bd-ref"]||"").trim(),date:String(d["bd-date"]||new Date().toISOString().slice(0,10)),text:String(d["bd-text"]||"")}}
/* reparte los bloques en hojas A4 midiendo en una copia fuera de pantalla */
function bdPaginate(c,o){bdCSS();const blocks=bdBlocks(o.text);const host=document.createElement("div");host.className="bd-host";document.body.appendChild(host);
  const pages=[];let cur=[];const fits=(arr,cont)=>{host.innerHTML=bdPage(c,o,cont,arr.join(""),1,1);const b=host.querySelector(".bdp-bd");return b.scrollHeight<=b.clientHeight+1};
  for(const bl of blocks){cur.push(bl);if(!fits(cur,pages.length>0)&&cur.length>1){cur.pop();pages.push(cur);cur=[bl]}}
  pages.push(cur);host.remove();const tot=pages.length;return pages.map((p,i)=>bdPage(c,o,i>0,p.join("")||(i===0?`<p style="color:#9a9aa0">${E("Pega tu texto a la izquierda y aquí ves cómo queda.")}</p>`:""),i+1,tot))}
function bdPreview(){const c=typeof client==="function"?client():null;const box=document.getElementById("bd-pv");if(!c||!box)return;
  const pg=bdPaginate(c,bdOpts());box.innerHTML=pg.map(h=>`<div class="bd-scale">${h}</div>`).join("");bdFit()}
function bdFit(){document.querySelectorAll(".bd-scale").forEach(s=>{const p=s.firstElementChild;if(p)p.style.transform=`scale(${s.clientWidth/794})`})}
window.addEventListener("resize",()=>{if(S.view==="bdocs")bdFit()});
document.addEventListener("input",e=>{const id=e.target&&e.target.id;if(S.view==="bdocs"&&/^bd-/.test(id||"")){clearTimeout(BD.t);BD.t=setTimeout(bdPreview,160)}});
function viewBDocs(c){bdCSS();const o=bdOpts();const T=DT.find(x=>x[0]===BD.type)||DT[0];setTimeout(bdPreview,0);
  return `<section class="greet"><div class="hello" style="flex:1 1 0;min-width:300px"><h1>Documentos con marca</h1><p class="sub">Elige el tipo, pega el texto y descárgalo con el logo, los colores y la letra de ${E(c.name)}.</p></div></section>
  <div class="bd"><form class="bd-l" onsubmit="return false"><div class="bd-types" role="group" aria-label="Tipo de documento">${DT.map(x=>`<button type="button" data-act="bdType" data-v="${x[0]}" aria-pressed="${x[0]===BD.type}">${x[1]}</button>`).join("")}</div>
   <div class="field"><label for="bd-title">Título</label><input id="bd-title" data-draft="bd-title" value="${E(o.title)}" placeholder="${E(T[2])}"></div>
   <div class="bd-two"><div class="field"><label for="bd-to">Para</label><input id="bd-to" data-draft="bd-to" value="${E(o.to)}" placeholder="Nombre o empresa"></div><div class="field"><label for="bd-ref">Número o referencia</label><input id="bd-ref" data-draft="bd-ref" value="${E(o.ref)}" placeholder="Opcional"></div></div>
   <div class="field"><label for="bd-date">Fecha</label><input type="date" id="bd-date" data-draft="bd-date" value="${E(o.date)}"></div>
   <div class="field"><label for="bd-text">Texto</label><textarea id="bd-text" data-draft="bd-text" placeholder="${E(HINT[BD.type]||"")}">${E(o.text)}</textarea></div>
   <p class="bd-help">Pega el texto tal cual. Si quieres: <code># Título</code> para un subtítulo, <code>- </code> para viñetas y columnas separadas con <code>|</code> para una tabla.</p>
   <div class="bd-acts"><button type="button" class="btn ink" data-act="bdPdf">${typeof ic==="function"?ic("export"):""} Descargar PDF</button><button type="button" class="btn" data-act="bdDoc">Descargar Word</button></div></form>
   <div class="bd-r"><div class="bd-wrap" id="bd-pv" aria-label="Vista previa del documento"></div></div></div>`};
const bdName=(c,o)=>{const T=DT.find(x=>x[0]===o.type)||DT[0];return (T[1]+" "+c.name+(o.ref?" "+o.ref:"")).replace(/[\\/:*?"<>|]+/g," ").trim()};
if(typeof A!=="undefined"){
  A.bdType=b=>{BD.type=b.dataset.v;render()};
  A.bdPdf=async b=>{const c=client();if(!c)return;const o=bdOpts();if(!o.text.trim()){toast("Pega el texto primero");return}
    const lb=b.innerHTML;b.disabled=true;b.textContent="Armando PDF…";const host=document.createElement("div");host.className="bd-host";document.body.appendChild(host);
    try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
      try{await document.fonts.ready}catch(e){}
      const pages=bdPaginate(c,o);const {jsPDF}=window.jspdf;const pdf=new jsPDF({unit:"pt",format:"a4"});
      for(let i=0;i<pages.length;i++){b.textContent=`Hoja ${i+1} de ${pages.length}…`;host.innerHTML=pages[i];const el=host.firstElementChild;
        const cv=await window.html2canvas(el,{scale:2,width:794,height:1123,backgroundColor:"#ffffff",useCORS:true,logging:false,onclone:(d,x)=>{try{if(typeof mirColoresSeguros==="function")mirColoresSeguros(d,x)}catch(e){}}});
        if(i)pdf.addPage();pdf.addImage(cv.toDataURL("image/jpeg",.93),"JPEG",0,0,595.28,841.89)}
      pdf.save(bdName(c,o)+".pdf");toast("PDF descargado")}
    catch(e){toast("No se pudo armar el PDF. Intenta de nuevo.")}
    finally{host.remove();b.disabled=false;b.innerHTML=lb}};
  A.bdDoc=()=>{const c=client();if(!c)return;const o=bdOpts();if(!o.text.trim()){toast("Pega el texto primero");return}
    const T=DT.find(x=>x[0]===o.type)||DT[0];const k=bdKit(c);const fd=k.fd||"Arial",fb=k.fb||"Arial";
    const logo=c.logoUrl&&/^https:\/\//.test(c.logoUrl)?`<img src="${E(c.logoUrl)}" height="40" alt="${E(c.name)}">`:`<b style="font-size:18pt">${E(c.name)}</b>`;
    const body=bdBlocks(o.text).join("").replace(/<h2>/g,`<h2 style="font-family:'${fb}';color:${k.Pw};font-size:9.5pt;letter-spacing:2pt;text-transform:uppercase;margin:16pt 0 5pt;border-left:3pt solid ${k.Pw};padding-left:7pt">`).replace(/<th>/g,`<th style="background:${k.N};color:#ffffff;text-align:left;padding:5pt 7pt;font-size:8.5pt;letter-spacing:1.5pt;text-transform:uppercase">`).replace(/<td>/g,`<td style="border-bottom:1px solid #ddd;padding:5pt 7pt">`).replace(/<table>/g,`<table style="width:100%;border-collapse:collapse">`);
    const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${E(o.title||T[2])}</title></head><body style="font-family:'${fb}',Arial,sans-serif;font-size:11pt;color:#1d1d1f">
     <table style="width:100%"><tr><td>${logo}</td><td style="text-align:right;font-size:8pt;letter-spacing:2px;color:${k.Pw};font-weight:bold">${E(T[1].toUpperCase())}${o.ref?`<br><span style="color:#55565b">${E(o.ref)}</span>`:""}</td></tr></table>
     <table style="width:100%;border-collapse:collapse;margin-top:10pt"><tr><td style="background:${k.N};padding:18pt 20pt;border-bottom:4pt solid ${k.K}"><p style="margin:0 0 6pt;font-size:8pt;letter-spacing:2.5pt;color:${k.K};font-weight:bold">${E(T[2].toUpperCase())} · ${E(c.name.toUpperCase())}</p><p style="margin:0;font-family:'${fd}';font-size:24pt;font-weight:bold;color:#ffffff;line-height:1.1">${E(o.title||T[2])}</p><p style="margin:10pt 0 0;font-size:9pt;color:#c9c9cf">${o.to?`Para: <b style="color:#ffffff">${E(o.to)}</b> &nbsp; · &nbsp; `:""}Fecha: <b style="color:#ffffff">${E(o.date.split("-").reverse().join("/"))}</b> &nbsp; · &nbsp; De: <b style="color:#ffffff">${E(c.name)}</b></p></td></tr></table>${body}
     <p style="margin-top:24pt;border-top:1px solid #ddd;padding-top:6pt;font-size:8pt;color:#77787d">${E(c.name)}${c.website?" · "+E(String(c.website).replace(/^https?:\/\//,"").replace(/\/$/,"")):""}</p></body></html>`;
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff",html],{type:"application/msword"}));a.download=bdName(c,o)+".doc";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast("Documento de Word descargado")};
}
})();
