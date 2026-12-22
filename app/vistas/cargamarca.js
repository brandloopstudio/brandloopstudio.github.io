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
