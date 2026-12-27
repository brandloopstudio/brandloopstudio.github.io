/* Brandloop · Pantalla de carga de Marca (Lu, 22 dic 2026, pin 955185402187600420).
   Al entrar a Brand book y a Brújula de marca sale la apertura del pin: fondo azul, un disco negro con cuatro
   píldoras de degradado que giran como molinete alrededor de una esfera, un anillo amarillo que crece y se vuelve
   hexágono naranja con tres puntos que orbitan. Después se abre la página. Un clic la cierra antes. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof render!=="function")return;
const VIEWS={book:"Brand book",compass:"Brújula de marca"};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
function css(){if(document.getElementById("mkl-css"))return;const s=document.createElement("style");s.id="mkl-css";s.textContent=`
.mkl{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;background:#2a5ee8;color:#fff;opacity:0;transition:opacity .35s ease;cursor:pointer}
.mkl.in{opacity:1}.mkl.out{opacity:0;transition:opacity .4s ease}
.mkl-st{position:relative;width:min(300px,62vw);aspect-ratio:1}
.mkl-st>*{position:absolute;left:50%;top:50%;translate:-50% -50%}
.mkl-disc{width:56%;aspect-ratio:1;border-radius:50%;background:#0b0b0d;box-shadow:0 20px 50px -18px rgba(0,0,0,.55);scale:0;animation:mklPop .55s cubic-bezier(.34,1.56,.64,1) .1s forwards;z-index:3}
.mkl-wheel{position:absolute;inset:0;animation:mklSpin 2.4s cubic-bezier(.6,0,.35,1) .35s infinite}
.mkl-wheel{container-type:size}
.mkl-p{position:absolute;left:50%;top:50%;width:44%;height:19%;margin:-9.5% 0 0 -22%;border-radius:999px;background:linear-gradient(90deg,#ff4f3a 0%,#ff8a2b 55%,#ffc23a 100%);box-shadow:inset 0 -3px 6px rgba(120,20,0,.35),inset 0 3px 5px rgba(255,255,255,.35)}
.mkl-p::after{content:"";position:absolute;right:-2%;top:50%;width:46%;aspect-ratio:1;translate:0 -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0%,#ffd5cf 22%,#ff8d86 55%,#e2453f 100%);box-shadow:0 2px 6px rgba(0,0,0,.35)}
.mkl-p:nth-child(1){transform:rotate(0deg) translate(9cqw,-21cqw)}.mkl-p:nth-child(2){transform:rotate(90deg) translate(9cqw,-21cqw)}.mkl-p:nth-child(3){transform:rotate(180deg) translate(9cqw,-21cqw)}.mkl-p:nth-child(4){transform:rotate(270deg) translate(9cqw,-21cqw)}
.mkl-core{position:absolute;left:50%;top:50%;width:26%;aspect-ratio:1;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7d6 0%,#ffd970 35%,#e8a92a 75%,#b9761a 100%);box-shadow:0 3px 10px rgba(0,0,0,.4)}
.mkl.alt .mkl-p{background:linear-gradient(90deg,#7d8cff 0%,#c3c9ff 55%,#ffd6e6 100%)}.mkl.alt .mkl-p::after{background:radial-gradient(circle at 35% 30%,#fff 0%,#dfe3ff 30%,#8fa0ff 70%,#5a6be8 100%)}
.mkl-ring{width:56%;aspect-ratio:1;border-radius:50%;border:clamp(16px,6vw,26px) solid #ffb21e;box-sizing:content-box;opacity:0;scale:.6;animation:mklRing .7s cubic-bezier(.34,1.56,.64,1) .75s forwards;z-index:2}
.mkl-hex{width:96%;aspect-ratio:1;opacity:0;scale:.7;z-index:1;animation:mklHex .7s cubic-bezier(.34,1.56,.64,1) 1.45s forwards}
.mkl-hex>i.h{position:absolute;inset:0;clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%);background:linear-gradient(135deg,#ff7a1a 0%,#ffb21e 40%,#8a2d12 78%,#2b0f08 100%)}
.mkl-orb{position:absolute;inset:0;animation:mklSpin 3.2s linear 1.45s infinite}
.mkl-orb i{position:absolute;width:9%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0%,#ffd5df 45%,#f59ab0 100%);box-shadow:0 2px 6px rgba(0,0,0,.3)}
.mkl-orb i:nth-child(1){left:83%;top:4%}.mkl-orb i:nth-child(2){left:2%;top:58%}.mkl-orb i:nth-child(3){left:62%;top:86%}
.mkl.hx .mkl-ring{animation:mklRingOut .45s ease forwards}
.mkl-tx{margin:0;display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font-family:var(--body,system-ui)}
.mkl-tx span{font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.78}.mkl-tx b{font:700 20px var(--display,system-ui);letter-spacing:-.01em}
@keyframes mklPop{to{scale:1}}
@keyframes mklSpin{to{rotate:360deg}}
@keyframes mklRing{to{opacity:1;scale:1}}
@keyframes mklRingOut{from{opacity:1;scale:1}to{opacity:0;scale:1.15}}
@keyframes mklHex{to{opacity:1;scale:1}}
@media (prefers-reduced-motion:reduce){.mkl *{animation:none!important}.mkl-disc,.mkl-hex{scale:1;opacity:1}.mkl-ring{opacity:0}}`;document.head.appendChild(s)}
function loader(view,c){if(document.hidden||document.querySelector(".mkl"))return;css();
  const red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el=document.createElement("div");el.className="mkl"+(view==="compass"?" alt":"");el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=`<div class="mkl-st" aria-hidden="true"><div class="mkl-hex"><i class="h"></i><div class="mkl-orb"><i></i><i></i><i></i></div></div><div class="mkl-ring"></div>
   <div class="mkl-disc"><div class="mkl-wheel"><i class="mkl-p"></i><i class="mkl-p"></i><i class="mkl-p"></i><i class="mkl-p"></i></div><b class="mkl-core"></b></div></div>
   <p class="mkl-tx"><span>Abriendo</span><b>${esc(VIEWS[view])}${c&&c.name?" · "+esc(c.name):""}</b></p>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("in"));
  let gone=false;const end=()=>{if(gone)return;gone=true;el.classList.add("out");setTimeout(()=>el.remove(),420)};
  el.addEventListener("click",end);
  if(red){setTimeout(end,650);return}
  setTimeout(()=>{if(!gone)el.classList.add("hx")},1450);
  setTimeout(end,2700)}
let lastK="";const r0=render;
render=function(){const out=r0.apply(this,arguments);try{
  if(S.gate||S.tour||S.uiTour||!S.cid||(typeof V!=="undefined"&&V.enabled&&!V.user)){lastK="";return out}
  const v=String(S.view||"").split(":")[0];const k=S.cid+"|"+v;
  if(k!==lastK){const prevCid=lastK.split("|")[0];lastK=k;if(VIEWS[v]&&(!prevCid||prevCid===S.cid))loader(v,typeof client==="function"?client():null)}}catch(e){}return out};
window.BLMKL={loader};
})();

/* Lu, 22 dic 2026 10:05 PM: «que sea la paleta de colores de Brandloop» (naranja #d0540f → #ff7a1a → #ffb057). */
/* Lu, 22 dic 2026 (pin 857654322823600915): «en Competencia, Tendencias y Oportunidades de negocio este… y en vez del logo del final que sea el de Brandloop».
   Fondo crema, anillos de cuadritos azules que giran y se juntan en uno solo; ese estalla en un degradado pastel
   donde aparece el lazo de Brandloop en blanco; el fondo vuelve a crema y queda el lazo a color con el nombre. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof render!=="function")return;
const VIEWS={comp:"Competencia",trends:"Tendencias",innovation:"Oportunidades de negocio"};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const LD=typeof LOOP_D!=="undefined"?LOOP_D:"M24 12C20 6.5 16.5 4 12.5 4a8 8 0 0 0 0 16c4 0 7.5-2.5 11.5-8s7.5-8 11.5-8a8 8 0 0 1 0 16c-4 0-7.5-2.5-11.5-8z";
const RINGS=[[11,7,.05],[20,11,.052],[30,15,.055],[41,19,.05],[53,23,.045],[66,27,.04]];
function css(){if(document.getElementById("mkq-css"))return;const s=document.createElement("style");s.id="mkq-css";s.textContent=`
.mkq{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#fbf9f4;color:#111;opacity:0;transition:opacity .3s ease;cursor:pointer;--u:min(100vw,100vh)}
.mkq.in{opacity:1}.mkq.out{opacity:0;transition:opacity .4s ease}
.mkq>*{position:absolute;left:50%;top:50%;translate:-50% -50%}
.mkq-sw{width:0;height:0;animation:mkqGo 1.25s cubic-bezier(.55,0,.75,.2) forwards}
.mkq-r{position:absolute;left:0;top:0;width:0;height:0;animation:mkqSpin var(--d) linear infinite}
.mkq-r.b{animation-direction:reverse}
.mkq-r i{position:absolute;left:0;top:0;width:calc(var(--s) * var(--u));aspect-ratio:1;margin:calc(var(--s) * var(--u) / -2);border-radius:34%;background:linear-gradient(135deg,#ffb057,#ff7a1a 55%,#d0540f);transform:rotate(var(--a)) translateX(calc(var(--r) * var(--u) / 100)) rotate(calc(var(--a) * -1 + var(--t)))}
.mkq-one{width:calc(.12 * var(--u));aspect-ratio:1;border-radius:34%;background:linear-gradient(90deg,#ffb057 0%,#ff7a1a 50%,#d0540f 100%);opacity:0;scale:.2;animation:mkqOne .5s cubic-bezier(.34,1.56,.64,1) 1.05s forwards,mkqBurst .55s cubic-bezier(.7,0,.3,1) 1.6s forwards}
.mkq-bg{inset:0;left:0;top:0;translate:none;opacity:0;animation:mkqBg .5s ease 1.7s forwards,mkqBgOut .6s ease 2.75s forwards}
.mkq-bg i{position:absolute;border-radius:50%;filter:blur(calc(.08 * var(--u)))}
.mkq-bg i:nth-child(1){left:-10%;top:-20%;width:70%;height:90%;background:#ffb057;animation:mkqDrift 3s ease-in-out infinite alternate}
.mkq-bg i:nth-child(2){left:30%;top:10%;width:55%;height:80%;background:#ffd9b0;animation:mkqDrift 2.6s ease-in-out infinite alternate-reverse}
.mkq-bg i:nth-child(3){left:55%;top:-10%;width:60%;height:90%;background:#ff7a1a;animation:mkqDrift 3.4s ease-in-out infinite alternate}
.mkq-bg i:nth-child(4){left:5%;top:45%;width:70%;height:70%;background:#f29a5a;animation:mkqDrift 2.8s ease-in-out infinite alternate-reverse}
.mkq-bg{background:#fff1e3}
.mkq-mk{display:flex;flex-direction:column;align-items:center;gap:calc(.03 * var(--u));translate:-50% -50%}
.mkq-lp{position:relative;width:calc(.16 * var(--u));aspect-ratio:2.1;scale:2.6;opacity:0;animation:mkqLogo .55s cubic-bezier(.34,1.4,.64,1) 1.95s forwards,mkqLogoIn .7s cubic-bezier(.65,0,.35,1) 2.75s forwards}
.mkq-lp svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mkq-lp path{fill:none;stroke-width:4.4;stroke-linecap:round;stroke-dasharray:120;stroke-dashoffset:120;animation:mkqDraw .7s ease 1.95s forwards}
.mkq-lp .w path{stroke:#fff}.mkq-lp .c{opacity:0;animation:mkqFadeIn .5s ease 2.85s forwards}.mkq-lp .w{animation:mkqFadeOut .5s ease 2.85s forwards}
.mkq-tx{margin:0;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;opacity:0;translate:0 10px;animation:mkqUp .5s cubic-bezier(.2,.8,.2,1) 3.05s forwards}
.mkq-tx .blwm{font-size:clamp(22px,4.2vw,34px);color:#111}.mkq-tx .blwm svg path{stroke:#111}
.mkq-tx .mkq-v{font:500 13px var(--body,system-ui);letter-spacing:.12em;text-transform:uppercase;color:#6b6f76}
@keyframes mkqGo{0%{scale:1.1;rotate:0deg}85%{opacity:1}100%{scale:.04;rotate:200deg;opacity:0}}
@keyframes mkqSpin{to{rotate:360deg}}
@keyframes mkqOne{to{opacity:1;scale:1}}
@keyframes mkqBurst{to{scale:14;border-radius:50%;filter:blur(30px);opacity:0}}
@keyframes mkqBg{to{opacity:1}}@keyframes mkqBgOut{to{opacity:0}}
@keyframes mkqDrift{to{translate:8% 6%;scale:1.12}}
@keyframes mkqLogo{to{opacity:1}}@keyframes mkqLogoIn{to{scale:1}}
@keyframes mkqDraw{to{stroke-dashoffset:0}}
@keyframes mkqFadeIn{to{opacity:1}}@keyframes mkqFadeOut{to{opacity:0}}
@keyframes mkqUp{to{opacity:1;translate:0 0}}
@media (prefers-reduced-motion:reduce){.mkq *{animation:none!important}.mkq-sw,.mkq-one,.mkq-bg,.mkq-lp .w{display:none}.mkq-lp{opacity:1;scale:1}.mkq-lp path{stroke-dashoffset:0}.mkq-lp .c,.mkq-tx{opacity:1;translate:0 0}}`;document.head.appendChild(s)}
function dots(){let h="";RINGS.forEach(([r,n,s],k)=>{let d="";for(let j=0;j<n;j++){const a=360*j/n+k*13,t=k*9;d+=`<i style="--a:${a.toFixed(1)}deg;--r:${r};--s:${s.toFixed(3)};--t:${t}deg"></i>`}
  h+=`<div class="mkq-r${k%2?" b":""}" style="--d:${(2.2+k*.35).toFixed(2)}s">${d}</div>`});return h}
function loader(view,c){if(document.hidden||document.querySelector(".mkq,.mkl"))return;css();
  const red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wm=typeof wordmark==="function"?wordmark():"<b>Brandloop</b>";
  const el=document.createElement("div");el.className="mkq";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=`<div class="mkq-sw" aria-hidden="true">${dots()}</div><div class="mkq-one" aria-hidden="true"></div>
   <div class="mkq-bg" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
   <div class="mkq-mk"><div class="mkq-lp" aria-hidden="true"><svg class="w" viewBox="2.6 1.8 42.8 20.4"><path d="${LD}"/></svg>
    <svg class="c" viewBox="2.6 1.8 42.8 20.4"><defs><linearGradient id="mkq-g" x1="0" x2="1"><stop offset="0" stop-color="#d0540f"/><stop offset=".5" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffb057"/></linearGradient></defs><path d="${LD}" stroke="url(#mkq-g)" style="stroke-dashoffset:0;animation:none"/></svg></div>
   <p class="mkq-tx">${wm}<span class="mkq-v">${esc(typeof xpPag==="function"&&xpPag(c)?"Mercado en "+xpPag(c):VIEWS[view])}${c&&c.name?" · "+esc(c.name):""}</span></p></div>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("in"));
  let gone=false;const end=()=>{if(gone)return;gone=true;el.classList.add("out");setTimeout(()=>el.remove(),420)};
  el.addEventListener("click",end);setTimeout(end,red?700:4100)}
let lastK="";const r0=render;
render=function(){const out=r0.apply(this,arguments);try{
  if(S.gate||S.tour||S.uiTour||!S.cid||(typeof V!=="undefined"&&V.enabled&&!V.user)){lastK="";return out}
  const v=String(S.view||"").split(":")[0];const k=S.cid+"|"+v;
  if(k!==lastK){const prevCid=lastK.split("|")[0];lastK=k;if(VIEWS[v]&&(!prevCid||prevCid===S.cid))loader(v,typeof client==="function"?client():null)}}catch(e){}return out};
window.BLMKQ={loader};
})();
