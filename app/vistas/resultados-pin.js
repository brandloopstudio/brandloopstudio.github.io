/* Resultados con la interfaz del pin de Lu (22 dic 2026, pin 552887291769131712).
   Lu: «en las dos opciones de resultados yo te mandé una interfaz específica para esas dos» (Métricas por red y Resultados en redes).
   Lo que tiene el pin, y lo que se toma de él:
   · fondo negro puro, todo dibujado con líneas blancas finas que brillan (marcos rectangulares, túneles en perspectiva);
   · rellenos con degradado de atardecer: rosa, magenta, morado, naranja, amarillo y celeste;
   · cápsulas blancas encendidas como perilla, círculos concéntricos finos y una flor de pétalos con ese degradado;
   · franjas horizontales celeste y rosa.
   Aquí se arma con eso el marco de las dos páginas: escena de cabecera (flor dentro de círculos y túnel), tarjetas con marco
   de luz blanca, barras y gráficas con el degradado, perillas blancas. Los datos son los mismos: solo lo que Brandloop guarda. */
(function(){
"use strict";
if(typeof S==="undefined")return;
const SUN="#ff3d8b",VIO="#7b3bff",ORA="#ff8a3d",YEL="#ffd36b",SKY="#9fc6ff";
/* degradados para las gráficas SVG (se usan con fill/stroke: url(#...)) */
function defs(){if(document.getElementById("pinx-defs"))return;const d=document.createElement("div");d.id="pinx-defs";d.setAttribute("aria-hidden","true");
  d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
  d.innerHTML=`<svg width="0" height="0"><defs>
   <linearGradient id="pxSunV" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${VIO}"/><stop offset=".45" stop-color="${SUN}"/><stop offset=".8" stop-color="${ORA}"/><stop offset="1" stop-color="${YEL}"/></linearGradient>
   <linearGradient id="pxSunH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${VIO}"/><stop offset=".5" stop-color="${SUN}"/><stop offset=".85" stop-color="${ORA}"/><stop offset="1" stop-color="${YEL}"/></linearGradient>
   <linearGradient id="pxArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SUN}" stop-opacity=".45"/><stop offset="1" stop-color="${VIO}" stop-opacity="0"/></linearGradient>
  </defs></svg>`;document.body.appendChild(d)}
/* escena de cabecera del pin: flor de pétalos dentro de círculos finos, túnel de marcos y una perilla blanca */
const scene=()=>`<div class="pinx-sc" aria-hidden="true"><div class="tun">${[0,1,2,3,4].map(i=>`<i style="--k:${i}"></i>`).join("")}</div>
  <div class="flw"><span class="c1"></span><span class="c2"></span><span class="pet"></span><span class="core"></span></div><span class="knob"></span><span class="stripes"><i></i><i></i><i></i><i></i></span></div>`;
function css(){if(document.getElementById("pinx-css"))return;const st=document.createElement("style");st.id="pinx-css";st.textContent=`
.pinx{--pl:rgba(255,255,255,.62);--pg:0 0 0 .5px rgba(255,255,255,.25),0 0 14px rgba(255,255,255,.14),inset 0 0 18px rgba(255,255,255,.035);
 position:relative;isolation:isolate;background:#050409;color:#fff;border-radius:30px;padding:26px 26px 30px;margin:-6px 0 0;overflow:hidden}
.pinx:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(40% 30% at 85% 0%,rgba(255,61,139,.16),transparent 70%),radial-gradient(35% 30% at 0% 100%,rgba(123,59,255,.14),transparent 70%)}
.pinx .greet{position:relative;min-height:190px;display:flex;align-items:flex-end;gap:16px;padding:6px 4px 10px;margin-bottom:6px}
.pinx .greet h1{color:#fff;font-weight:600;letter-spacing:-.03em;text-shadow:0 0 30px rgba(255,255,255,.18)}
.pinx .greet .sub{color:#b9b3c8;max-width:52ch}
.pinx .greet .hello{position:relative;z-index:2}
/* escena */
.pinx-sc{position:absolute;right:0;top:-26px;width:min(56%,620px);height:250px;pointer-events:none;z-index:1}
.pinx-sc .tun{position:absolute;inset:0;-webkit-mask:linear-gradient(90deg,transparent,#000 35%);mask:linear-gradient(90deg,transparent,#000 35%)}
.pinx-sc .tun i{position:absolute;left:50%;top:52%;width:calc(120px + var(--k)*90px);height:calc(70px + var(--k)*48px);transform:translate(-50%,-50%);border:1px solid rgba(255,255,255,calc(.5 - var(--k)*.08));box-shadow:0 0 10px rgba(255,255,255,calc(.18 - var(--k)*.03))}
.pinx-sc .flw{position:absolute;right:8%;top:50%;width:200px;height:200px;transform:translateY(-50%)}
.pinx-sc .c1,.pinx-sc .c2{position:absolute;border-radius:50%;border:1px solid rgba(255,255,255,.55);box-shadow:0 0 12px rgba(255,255,255,.2)}
.pinx-sc .c1{inset:0}.pinx-sc .c2{inset:28%}
.pinx-sc .pet{position:absolute;inset:8%;border-radius:50%;background:conic-gradient(from 0deg,${SUN},${VIO},${SUN},${ORA},${YEL},${SUN},${VIO},${SUN});
 -webkit-mask:radial-gradient(22% 42% at 50% 26%,#000 96%,transparent 100%),radial-gradient(22% 42% at 50% 74%,#000 96%,transparent 100%),radial-gradient(42% 22% at 26% 50%,#000 96%,transparent 100%),radial-gradient(42% 22% at 74% 50%,#000 96%,transparent 100%);mask:radial-gradient(22% 42% at 50% 26%,#000 96%,transparent 100%),radial-gradient(22% 42% at 50% 74%,#000 96%,transparent 100%),radial-gradient(42% 22% at 26% 50%,#000 96%,transparent 100%),radial-gradient(42% 22% at 74% 50%,#000 96%,transparent 100%);filter:blur(.4px) saturate(1.1);animation:pxSpin 26s linear infinite;opacity:.95}
.pinx-sc .core{position:absolute;inset:44%;border-radius:50%;border:1.5px solid rgba(255,255,255,.8);background:#050409}
.pinx-sc .knob{position:absolute;right:calc(8% + 168px);top:30%;width:22px;height:40px;border-radius:99px;background:#fff;box-shadow:0 0 14px #fff,0 0 30px rgba(255,255,255,.55);transform:rotate(-28deg);animation:pxFloat 6s ease-in-out infinite}
.pinx-sc .stripes{position:absolute;left:30%;top:22px;display:grid;gap:5px;width:120px}
.pinx-sc .stripes i{height:7px;background:${SKY};opacity:.85}.pinx-sc .stripes i:nth-child(n+3){background:${SUN}}
@keyframes pxSpin{to{transform:rotate(360deg)}}@keyframes pxFloat{50%{transform:rotate(-20deg) translateY(-8px)}}
@media (prefers-reduced-motion:reduce){.pinx-sc .pet,.pinx-sc .knob{animation:none}}
@media (max-width:900px){.pinx-sc{opacity:.45;width:100%}}
/* tarjetas: marco de luz blanca sobre negro, como los rectángulos del pin */
.pinx .rd-cock,.pinx .rd-sumw,.pinx .rd-pick .rd-dwrap,.pinx .rd-k,.pinx .rd-bg,.pinx .rd-imp,.pinx .rd-ac,.pinx .rd-er,.pinx .rd-wkb,
.pinx .so-nc,.pinx .so-leadbox,.pinx .so-card,.pinx .so-figs>div{background:rgba(5,4,9,.86)!important;border:1px solid var(--pl)!important;box-shadow:var(--pg)!important;border-radius:14px!important}
.pinx .rd-k,.pinx .rd-bg,.pinx .so-figs>div{border-color:rgba(255,255,255,.42)!important}
.pinx .rd-ac[aria-pressed="true"],.pinx .so-nc[aria-selected="true"]{border-color:#fff!important;box-shadow:0 0 0 1px #fff,0 0 22px rgba(255,255,255,.35),0 0 40px rgba(255,61,139,.25)!important}
.pinx h2,.pinx h3,.pinx .rd-dh h2{color:#fff;letter-spacing:-.01em}
.pinx .rd-kl,.pinx .rd-ph p,.pinx .rd-foot,.pinx .so-cap{color:#a9a3b8!important}
.pinx .rd-kv,.pinx .rd-bg b,.pinx .so-figs b{color:#fff;text-shadow:0 0 18px rgba(255,255,255,.28)}
/* gráficas con el degradado de atardecer */
.pinx .rd-wc .bars rect{fill:url(#pxSunV)!important;filter:drop-shadow(0 0 6px rgba(255,61,139,.45))}
.pinx .rd-wc .ln{stroke:#fff!important;filter:drop-shadow(0 0 6px #fff)}.pinx .rd-wc .gw{stroke:#fff!important;opacity:.35}.pinx .rd-wc .pt{fill:#fff!important;stroke:${SUN}!important}
.pinx .rd-wc .gd{stroke:rgba(255,255,255,.14)!important}
.pinx .rd-sp .l{stroke:url(#pxSunH)!important}.pinx .rd-sp .a{fill:url(#pxArea)!important}
.pinx .rd-erg .val{stroke:url(#pxSunH)!important;filter:drop-shadow(0 0 8px rgba(255,61,139,.55))}.pinx .rd-erg .bg{stroke:rgba(255,255,255,.12)!important}
.pinx .rd-erg .prev{fill:#fff!important;stroke:${SKY}!important}
.pinx .rd-day{background:linear-gradient(0deg,rgba(255,61,139,calc(var(--a)*.9)),rgba(123,59,255,calc(var(--a)*.6)))!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:10px!important}
.pinx .rd-mr .b{background:#050409!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.pinx .rd-mr .b i{background:linear-gradient(90deg,${SKY},${SUN})!important;box-shadow:0 0 12px rgba(255,61,139,.45)}
.pinx .rd-ers i{filter:saturate(1.2)}
.pinx .rd-trow{border-color:rgba(255,255,255,.18)!important}
.pinx .so-hg .c{background:linear-gradient(0deg,color-mix(in srgb,${SUN} var(--t),transparent),color-mix(in srgb,${VIO} var(--t),transparent))!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)!important}
.pinx .so-hg .c.best{box-shadow:0 0 0 2px #fff,0 0 18px #fff!important}
.pinx .so-line .ln,.pinx .so-line .ln.nx{stroke:url(#pxSunH)!important}.pinx .so-line .ar,.pinx .so-line .ar.nx{fill:url(#pxArea)!important;opacity:1!important}
.pinx .so-spk path{stroke:url(#pxSunH)!important}
.pinx .so-otabs,.pinx .so-seg{background:transparent!important;border:1px solid rgba(255,255,255,.35);box-shadow:none!important}
.pinx .so-otabs button,.pinx .so-seg button{color:#cfc9dc!important}
.pinx .so-otabs button[aria-selected="true"],.pinx .so-otabs button[aria-pressed="true"],.pinx .so-seg button[aria-pressed="true"]{background:#fff!important;color:#050409!important;box-shadow:0 0 16px rgba(255,255,255,.45)!important}
.pinx .so-orb .rg{border:1px solid rgba(255,255,255,.6)!important;box-shadow:0 0 12px rgba(255,255,255,.2)}
/* con el marco del pin, interacción por día y mezcla de formatos van una debajo de otra para que respiren */
.pinx .rd-two{grid-template-columns:minmax(0,1fr)!important}
.pinx .so-seg{position:relative;z-index:3;background:rgba(5,4,9,.9)!important}
.pinx .so-figs>div.nx{padding-right:30px!important}.pinx .so-figs .nx-cap{width:12px;right:10px}.pinx .so-figs .nx-cap .kb{height:10px;bottom:calc(var(--f)*100% - 6px)}
/* cápsulas: la perilla blanca del pin */
.pinx .nx-cap{border-color:#fff!important;box-shadow:0 0 12px rgba(255,255,255,.45),inset 0 0 8px rgba(255,255,255,.12)!important}
`;document.head.appendChild(st)}
function wrap(f,cls){return function(c){let h="";try{h=f.apply(this,arguments)}catch(e){throw e}
  css();defs();
  /* la escena va dentro del saludo de la página, a la derecha */
  h=String(h).replace(/(<section class="greet[^"]*">)/,`$1${scene()}`);
  return `<div class="pinx ${cls}">${h}</div>`}}
if(typeof window.viewRedes==="function"&&!window.viewRedes.__pinx){const w=wrap(window.viewRedes,"pinx-redes");w.__pinx=1;window.viewRedes=w}
if(typeof viewOrganic==="function"&&!viewOrganic.__pinx){const w=wrap(viewOrganic,"pinx-org");w.__pinx=1;viewOrganic=w}
})();
