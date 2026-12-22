/* Brandloop · interfaz de redes sociales con el pin de Lu (22 dic 2026)
   Pin: íconos de redes de vidrio 3D que bajan en diagonal y cruzan un anillo de luz, sobre un degradado azul a verde agua,
   y al final aparece el logo. Lu: «para el tema de redes sociales me gustaría que fuera esta interfaz… en contenido,
   parrilla, mejor usamos ese que el cubo», y «que corra un poco más rápido, no tan lento, pero tampoco tan rápido».
   Es la pantalla de carga de las secciones de Contenido (parrilla, calendario, vista del feed, próximo mes, LinkedIn)
   y de Resultados en redes, en lugar del cubo. Velocidad media con ease in/out y desenfoque de movimiento. */
(function(){
"use strict";
if(typeof S==="undefined")return;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const VIEWS=new Set(["posts","cal","wish","feed","people","organic"]);
/* glifos blancos de cada red (sin el cuadro de color: el vidrio pone el color) */
const G={
 ig:'<rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.6" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="16.3" cy="7.7" r="1" fill="#fff"/>',
 fb:'<path d="M13.2 20v-6.2h2.1l.3-2.5h-2.4V9.8c0-.7.2-1.2 1.2-1.2h1.3V6.4c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.5v2.5h2.1V20z" fill="#fff"/>',
 li:'<rect x="6.3" y="9.6" width="2.4" height="7.6" fill="#fff"/><circle cx="7.5" cy="7.2" r="1.4" fill="#fff"/><path d="M10.6 9.6h2.3v1.1c.4-.7 1.2-1.3 2.5-1.3 2.4 0 2.8 1.6 2.8 3.6v4.2h-2.4v-3.7c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9v3.8h-2.4z" fill="#fff"/>',
 tt:'<path d="M14.6 5.5c.3 1.6 1.4 2.7 3 2.9v2.3c-1.1 0-2.1-.3-3-.9v4.6c0 2.4-1.9 4.1-4.2 4.1s-4-1.8-4-4 1.9-4.1 4.3-3.9v2.4c-1-.2-1.9.5-1.9 1.5 0 .9.7 1.6 1.6 1.6 1 0 1.7-.7 1.7-1.9V5.5z" fill="#fff"/>',
 yt:'<path d="M10 8.6v6.8l5.8-3.4z" fill="#fff"/>',
 x:'<path d="M7 6.5h2.9l2.6 3.6 3-3.6h1.3l-3.7 4.4 4.2 6.6h-2.9l-2.8-4-3.4 4H6.9l4.1-4.8z" fill="#fff"/>',
 wa:'<path d="M12 5.6a6.4 6.4 0 0 0-5.5 9.7l-.9 3.1 3.2-.8A6.4 6.4 0 1 0 12 5.6z" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M9.9 9.2c.2-.4.4-.4.6-.4h.4c.1 0 .3 0 .4.3l.6 1.4c0 .1 0 .3-.1.4l-.4.5c-.1.1-.1.2 0 .4.4.7 1 1.3 1.8 1.7.2.1.3.1.4 0l.5-.6c.1-.1.3-.2.4-.1l1.4.7c.1.1.2.2.2.3 0 .6-.4 1.2-1 1.3-.6.1-1.4.1-2.9-.6-1.8-.9-2.9-2.6-3-2.8-.1-.2-.7-1-.7-1.9 0-.9.4-1.3.5-1.5z" fill="#fff"/>',
 pin:'<path d="M12.3 5.4c-3.6 0-5.4 2.6-5.4 4.7 0 1.3.5 2.4 1.5 2.8.2.1.3 0 .4-.2l.2-.6c0-.2 0-.3-.1-.4-.3-.4-.5-.9-.5-1.6 0-2.1 1.5-3.9 4-3.9 2.2 0 3.4 1.3 3.4 3.1 0 2.4-1 4.3-2.6 4.3-.9 0-1.5-.7-1.3-1.6.3-1 .7-2.1.7-2.9 0-.7-.4-1.2-1.1-1.2-.9 0-1.6.9-1.6 2.2 0 .8.3 1.3.3 1.3l-1.1 4.5c-.3 1.3 0 3 0 3.1 0 .1.1.1.2 0 .1-.1 1-1.3 1.4-2.5l.5-2c.3.5 1 .9 1.8.9 2.4 0 4-2.2 4-5.1 0-2.2-1.8-4.3-4.6-4.3z" fill="#fff"/>'};
const COL={ig:["#f9ce34","#ee2a7b","#6228d7"],fb:["#5aa2ff","#1877f2"],li:["#3a9be0","#0a66c2"],tt:["#3a3a3a","#0b0b0b"],yt:["#ff6b6b","#e00000"],x:["#3a3a3a","#000"],wa:["#5fe38a","#1ea952"],pin:["#ff5a6e","#d50f2a"]};
const ORDER=["ig","tt","li","fb","yt","ig","x","pin","li","wa","fb","tt","ig","yt","li","fb"];
function glass(k,sz){const c=COL[k];const g=c.length>2?`linear-gradient(140deg,${c[0]}cc,${c[1]}cc 55%,${c[2]}cc)`:`linear-gradient(140deg,${c[0]}d9,${c[1]}d9)`;
  return `<span class="bp-ic" style="--g:${g};width:${sz}px;height:${sz}px"><svg viewBox="0 0 24 24" aria-hidden="true">${G[k]}</svg></span>`}
function css(){if(document.getElementById("bp-css"))return;const st=document.createElement("style");st.id="bp-css";st.textContent=`
.bp{position:fixed;inset:0;z-index:410;overflow:hidden;cursor:pointer;opacity:0;transition:opacity .24s ease;
 background:radial-gradient(55% 45% at 52% 48%,rgba(255,255,255,.16),transparent 70%),linear-gradient(155deg,#0a2fa3 0%,#0b5cc0 34%,#11a1b7 72%,#4f9a86 100%)}
.bp.on{opacity:1}.bp.off{opacity:0;transition-duration:.3s}
.bp-ic{position:absolute;left:0;top:0;display:grid;place-items:center;border-radius:28%;background:var(--g);will-change:transform,filter;
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.55),inset 0 10px 18px rgba(255,255,255,.35),inset 0 -8px 14px rgba(0,0,0,.18),0 14px 26px -10px rgba(0,30,80,.5)}
.bp-ic::after{content:"";position:absolute;inset:6%;border-radius:inherit;background:linear-gradient(150deg,rgba(255,255,255,.55),rgba(255,255,255,0) 42%);pointer-events:none}
.bp-ic svg{width:58%;height:58%;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))}
.bp-ring{position:absolute;left:50%;top:48%;width:min(300px,62vw);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:4px solid #fff;
 box-shadow:0 0 16px rgba(255,255,255,.95),0 0 60px rgba(255,255,255,.5),inset 0 0 22px rgba(255,255,255,.6);z-index:5;transition:transform .5s cubic-bezier(.65,0,.35,1),opacity .4s ease}
.bp.end .bp-ring{transform:translate(-50%,-50%) scale(.2);opacity:0}
.bp-logo{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%) scale(.7);opacity:0;z-index:6;display:grid;place-items:center;transition:transform .55s cubic-bezier(.22,1,.36,1),opacity .45s ease}
.bp-logo img{max-width:min(260px,58vw);max-height:110px;filter:brightness(0) invert(1) drop-shadow(0 6px 18px rgba(0,30,80,.35))}
.bp-logo b{font:700 42px/1 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:#fff;letter-spacing:-.02em}
.bp.end .bp-logo{opacity:1;transform:translate(-50%,-50%) scale(1)}
.bp-t{position:absolute;left:0;right:0;bottom:12vh;text-align:center;margin:0;font:500 15px/1.3 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:rgba(255,255,255,.8);z-index:6}
.bp-t b{display:block;margin-top:6px;font:600 23px/1.2 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:#fff;letter-spacing:-.01em}`;document.head.appendChild(st)}
let busy=null;
function logoHtml(c){try{const L=typeof logoFor==="function"?logoFor(c,true):null;if(L&&L.url)return `<img src="${E(L.url)}" alt="${E(c.name)}">`}catch(e){}
  return c?`<b>${E(c.short||c.name)}</b>`:`<b>Brandloop</b>`}
function show(label){if(busy||document.hidden||RM())return;css();const c=typeof client==="function"?client():null;
  const el=document.createElement("div");el.className="bp";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  const W=innerWidth,H=innerHeight,sz=Math.max(54,Math.min(92,Math.round(Math.min(W,H)*.1)));
  el.innerHTML=ORDER.map(k=>glass(k,sz)).join("")+`<span class="bp-ring"></span><span class="bp-logo">${logoHtml(c)}</span><p class="bp-t">Abriendo<b>${E(label||"tus redes")}</b></p>`;
  document.body.appendChild(el);busy=el;requestAnimationFrame(()=>el.classList.add("on"));
  const ics=[...el.querySelectorAll(".bp-ic")],n=ics.length;
  /* trayectoria: de arriba a la derecha hacia abajo a la izquierda, curvándose a través del anillo */
  const P0=[W*1.05,-H*.2],P2=[W*-.08,H*1.2],M=[W*.5,H*.48],C=[(M[0]-.25*P0[0]-.25*P2[0])/.5,(M[1]-.25*P0[1]-.25*P2[1])/.5];
  const seed=ics.map((_,j)=>({o:j/n,dx:((j*53)%90)-45,rz:((j*71)%70)-35,ry:((j*29)%70)-35,s:.75+((j*17)%30)/100}));
  const T=1700,ease=t=>t+.5/(2*Math.PI)*Math.sin(2*Math.PI*t);let t0=0,raf=0,gone=false;
  function frame(ts){if(!t0)t0=ts;const k=(ts-t0)/T;
    ics.forEach((ic,j)=>{const sd=seed[j];let t=(k*1.15-sd.o*.9);const vis=t>-.02&&t<1.02;t=Math.max(0,Math.min(1,t));const u=ease(t);
      const a=(1-u)*(1-u),b=2*u*(1-u),cc=u*u;const x=a*P0[0]+b*C[0]+cc*P2[0]+sd.dx*(1-Math.exp(-Math.pow((u-.5)/.2,2))),y=a*P0[1]+b*C[1]+cc*P2[1];
      const f=Math.exp(-Math.pow((u-.5)/.14,2)),sp=1+.5*Math.cos(2*Math.PI*t);const s=sd.s*(.8+.45*f);
      ic.style.opacity=vis?"1":"0";
      ic.style.transform=`translate(${(x-sz/2).toFixed(1)}px,${(y-sz/2).toFixed(1)}px) perspective(600px) rotateY(${(sd.ry*(1-f)).toFixed(1)}deg) rotateZ(${(sd.rz*(1-f*.7)).toFixed(1)}deg) scale(${s.toFixed(3)})`;
      const bl=Math.max(0,sp-1)*2.2+(1-f)*.4;ic.style.filter=bl>.3?`blur(${bl.toFixed(2)}px)`:"none";ic.style.zIndex=String(f>.5?7:3)});
    if(k<1.55&&!gone)raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);
  const end=()=>{if(gone)return;gone=true;cancelAnimationFrame(raf);el.classList.add("off");setTimeout(()=>{el.remove();if(busy===el)busy=null},320)};
  el.addEventListener("click",end);
  setTimeout(()=>el.classList.add("end"),1500);
  setTimeout(end,2350)}
function labelOf(v){if(v==="posts")return S.postView==="feed"?"Vista del feed":"Parrilla diaria";
  const L={cal:"Calendario",wish:"Contenidos del próximo mes",feed:"Vista del feed",people:"Perfiles de LinkedIn",organic:"Resultados en redes"};return L[v]||""}
window.blPin={views:VIEWS,show,label:labelOf};
})();
