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
/* ---------- datos reales para la cabecera (Lu, 23 dic: «no sale arriba nada que ver») ----------
   La flor del pin es una gráfica de verdad: un pétalo por red con datos, más largo cuanto más seguidores tiene
   (o más alcance, si ninguna red trae seguidores). Al lado, los totales de todas las redes. Nada inventado:
   si una red no tiene lectura, no tiene pétalo; si ninguna tiene, se dice. */
const NETS=[["ig","Instagram",["#ff3d8b","#ffd36b"]],["fb","Facebook",["#7b3bff","#ff3d8b"]],["li","LinkedIn",["#9fc6ff","#7b3bff"]],["tt","TikTok",["#ff8a3d","#ffd36b"]]];
const fakeO=x=>/not ?your ?real|real ?numbers|uh-?oh/i.test(String(x&&x.id||"")+" "+String(x&&x.text||""));
const pd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const nf=n=>Math.round(Number(n)).toLocaleString("en-US");
const nk=n=>{n=Number(n)||0;return n>=1e4?(n/1e3).toFixed(n>=1e5?0:1).replace(/\.0$/,"")+" mil":nf(n)};
const esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function data(){const own=((S.organicCid==null||S.organicCid===S.cid)?(S.organic||[]):[]).filter(x=>x&&!fakeO(x));const now=Date.now();
  const R=NETS.map(([k,name,g])=>{const sm=(own.find(x=>x.id==="sum_"+k)||{}).m||{};const fol=+sm.followers>0?+sm.followers:null;
    const P=own.filter(x=>x.net===k&&x.kind==="post"&&x.m&&x.date).filter(x=>{const d=pd(x.date);return d&&(now-d)/864e5>=0&&(now-d)/864e5<30});
    let seen=0,inter=0;P.forEach(x=>{const m=x.m;seen+=k==="ig"?(+m.reach||0):(+m.impressions||+m.reach||0);inter+=(+m.likes||0)+(+m.comments||0)+(+m.shares||0)+(k==="ig"?(+m.saves||0):(+m.clicks||0))});
    return {k,name,g,fol,seen,inter,n:P.length}});
  const T={fol:R.reduce((a,r)=>a+(r.fol||0),0),seen:R.reduce((a,r)=>a+r.seen,0),inter:R.reduce((a,r)=>a+r.inter,0),n:R.reduce((a,r)=>a+r.n,0)};
  const byFol=R.some(r=>r.fol);const P=R.filter(r=>byFol?r.fol:r.seen>0);return {R,T,P,by:byFol?"fol":"seen"}}
const tiles=D=>{const T=D.T,er=T.seen>0?T.inter/T.seen:null,f=D.R.filter(r=>r.fol).map(r=>r.name);
  const t=(l,v,s)=>`<div class="pinx-t"><span>${l}</span><b>${v}</b><em>${s}</em></div>`;
  return `<div class="pinx-tiles">${t("Seguidores",T.fol?nf(T.fol):"—",f.length?"en "+f.join(", "):"sin lectura de seguidores")}${t("Alcance","" +(T.seen?nk(T.seen):"—"),"últimos 30 días")}${t("Interacción",er!=null?(er*100).toFixed(1).replace(".0","")+" %":"—",T.inter?nf(T.inter)+" interacciones":"últimos 30 días")}${t("Publicaciones",T.n?nf(T.n):"0","últimos 30 días")}</div>`};
function css(){if(document.getElementById("pinx-css"))return;const st=document.createElement("style");st.id="pinx-css";st.textContent=`
.pinx{--pl:rgba(255,255,255,.62);--pg:0 0 0 .5px rgba(255,255,255,.25),0 0 14px rgba(255,255,255,.14),inset 0 0 18px rgba(255,255,255,.035);
 position:relative;isolation:isolate;background:#050409;color:#fff;border-radius:30px;padding:26px 26px 30px;margin:-6px 0 0;overflow:hidden}
.pinx:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(40% 30% at 85% 0%,rgba(255,61,139,.16),transparent 70%),radial-gradient(35% 30% at 0% 100%,rgba(123,59,255,.14),transparent 70%)}
.pinx .greet{position:relative;padding:6px 4px 10px;margin-bottom:6px}
.pinx .greet h1{color:#fff;font-weight:600;letter-spacing:-.03em;text-shadow:0 0 30px rgba(255,255,255,.18)}
.pinx .greet .sub{color:#b9b3c8;max-width:52ch}
.pinx .greet .hello{position:relative;z-index:2}
/* escena */
/* Métricas por red: cabecera con la flor de datos y los totales de todas las redes */
.pinx-redes .greet{display:block;min-height:0}
.pinx-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:22px;max-width:760px}
.pinx-t{display:grid;gap:2px;padding:14px 14px 12px;border:1px solid rgba(255,255,255,.5);border-radius:14px;background:rgba(5,4,9,.7);box-shadow:var(--pg)}
.pinx-t span{font-size:12.5px;color:#a9a3b8}.pinx-t b{font-size:26px;font-weight:600;letter-spacing:-.02em;color:#fff;text-shadow:0 0 18px rgba(255,255,255,.28)}.pinx-t em{font-style:normal;font-size:11.5px;color:#8d879c}
/* lista de redes de la izquierda: sin la rueda cortada, todas las redes a la vista */
.pinx .rd-pick .bl-dial{position:absolute!important;inset:0;opacity:0!important;visibility:hidden;pointer-events:none}
.pinx .rd-pick .rd-coach,.pinx .rd-pick .rd-howto,.pinx .rd-pick .bl-dial-res{display:none!important}
.pinx .rd-pick .rd-dwrap{position:relative;padding:18px 12px 14px}
.pinx .rd-rail{position:static!important;transform:none!important;width:auto!important;top:auto!important;opacity:1!important;pointer-events:auto;gap:8px}
.pinx .rd-rl{font-size:14px;color:#fff;padding:0 6px 6px}
.pinx .rd-ri{color:#cfc9dc}.pinx .rd-ri.on{background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.55),0 0 18px rgba(255,255,255,.12)}
@keyframes pxGrow{from{opacity:0;transform:scale(.2)}}
@media (max-width:1180px){.pinx-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@keyframes pxSpin{to{transform:rotate(360deg)}}@keyframes pxFloat{50%{transform:rotate(-20deg) translateY(-8px)}}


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
  /* Lu, 23 dic: el pin es la animación de carga al entrar (rpLoad, abajo), no un adorno arriba: la página queda solo con sus datos */
  if(cls==="pinx-redes")h=String(h).replace(/(<p class="sub">[\s\S]*?<\/p>)/,`$1${tiles(data())}`);
  return `<div class="pinx ${cls}">${h}</div>`}}

/* ---------- carga del pin (Lu, 23 dic 2026): «te mandé un video que es el que tiene que aparecer antes y luego ya te lleva a la página
   cada vez que seleccionas las opciones». Escenas del video, en el mismo orden y cortadas igual de seco: los pilares con la bola blanca,
   la flor de pétalos, los anillos con el huevo blanco, el rectángulo rosa con su ranura, los rayos celestes con las franjas,
   el marco rosa con el cubo que gira, la barra de franjas, la barra en diagonal, y al final (en lugar del texto del video)
   el logo de Brandloop que se dibuja con el nombre de la sección. Se cierra sola, con un toque o con Esc. ---------- */
const LOOPD=typeof LOOP_D!=="undefined"?LOOP_D:"M24 12C20 6.5 16.5 4 12.5 4a8 8 0 0 0 0 16c4 0 7.5-2.5 11.5-8s7.5-8 11.5-8a8 8 0 0 1 0 16c-4 0-7.5-2.5-11.5-8z";
const BLO="#ff7a1a",PNK="#ff4fa3",RED="#ff2d55";
const SC=[
 /* 1 pilares */ `<path d="M0 470H360" class="w"/><rect x="70" y="250" width="220" height="220" class="w"/><rect x="34" y="388" width="104" height="82" fill="${SKY}"/><rect x="222" y="388" width="104" height="82" fill="${SKY}"/>
  <rect x="150" y="300" width="62" height="170" fill="#050409" class="w"/><g class="up"><rect x="156" y="272" width="58" height="58" fill="${RED}" transform="rotate(-6 185 300)"/></g><circle cx="166" cy="258" r="21" fill="#fff" class="gl drop"/>`,
 /* 2 flor */ `<defs><radialGradient id="rpP" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${PNK}"/><stop offset="1" stop-color="${VIO}"/></radialGradient><radialGradient id="rpQ"><stop offset="0" stop-color="#2a0f5e"/><stop offset="1" stop-color="#9b5cff"/></radialGradient></defs>
  <g class="spin">${[[0,-88],[88,0],[0,88],[-88,0]].map(([x,y])=>`<circle cx="${180+x}" cy="${320+y}" r="98" fill="url(#rpP)" opacity=".92"/>`).join("")}${[[0,-40],[40,0],[0,40],[-40,0]].map(([x,y])=>`<circle cx="${180+x}" cy="${320+y}" r="40" fill="url(#rpQ)"/>`).join("")}</g>
  <circle cx="180" cy="320" r="160" class="w"/><circle cx="180" cy="320" r="22" fill="#2a0f5e" class="w"/><rect x="128" y="132" width="76" height="26" rx="13" fill="#fff" class="gl" transform="rotate(-10 166 145)"/>`,
 /* 3 anillos */ `<g class="grow"><circle cx="180" cy="300" r="176" fill="none" stroke="${YEL}" stroke-width="1.6" class="g2"/><circle cx="180" cy="306" r="162" class="w"/><circle cx="180" cy="300" r="96" fill="none" stroke="${YEL}" stroke-width="1.4"/><circle cx="180" cy="312" r="88" fill="none" stroke="${PNK}" stroke-width="1.6" class="g2"/></g>
  <ellipse cx="180" cy="478" rx="34" ry="50" fill="#fff" class="gl drop"/>`,
 /* 4 rectángulo rosa */ `<rect x="74" y="106" width="212" height="428" fill="${PNK}" class="glp"/><path d="M180 106V534" stroke="rgba(255,255,255,.5)" stroke-width="1.2"/><circle cx="180" cy="196" r="15" fill="#3a0d28"/>
  <g class="slide"><rect x="132" y="320" width="96" height="34" fill="#1a0a14" stroke="#fff" stroke-width="1"/></g>`,
 /* 5 rayos y franjas */ `<g class="ray">${[-62,-48,-36].map(a=>`<path d="M220 186L${220+Math.cos(a*Math.PI/180)*-320} ${186+Math.sin(a*Math.PI/180)*320}" stroke="${SKY}" stroke-width="16" opacity=".85" stroke-linecap="round"/>`).join("")}</g>
  ${[PNK,PNK,RED,RED,YEL,YEL,"#fff","#fff","#fff","#fff"].map((c,i)=>`<path d="M0 ${212+i*17}H206" stroke="${c}" stroke-width="${i<6?7:2}" opacity="${i<6?1:.6}"/>`).join("")}
  <path d="M230 200V380H360" class="w"/><circle cx="220" cy="186" r="22" fill="#fff" class="gl"/><rect x="214" y="490" width="14" height="14" class="w" transform="rotate(12 221 497)"/>`,
 /* 6 marco rosa y cubo */ `<rect x="12" y="12" width="336" height="616" fill="none" stroke="${PNK}" stroke-width="10" class="glp"/><g class="spin2"><rect x="110" y="250" width="140" height="140" fill="#050409" stroke="#fff" stroke-width="1.4"/><path d="M110 250L150 230L250 250Z M250 390L262 300L250 250Z" fill="#fff" opacity=".9"/></g>
  <rect x="280" y="80" width="46" height="70" rx="23" fill="#fff" class="gl" transform="rotate(30 303 115)"/><rect x="196" y="420" width="34" height="62" rx="17" fill="#fff" class="gl" transform="rotate(35 213 451)"/>`,
 /* 7 barra de franjas */ `<g class="rise">${[YEL,"#fff",VIO,SKY,RED,PNK,"#fff",YEL].map((c,i)=>`<rect x="${136+i*11}" y="196" width="11" height="384" fill="${c}"/>`).join("")}</g><circle cx="186" cy="560" r="18" fill="#050409" class="ball"/>`,
 /* 8 barra en diagonal */ `<defs><linearGradient id="rpD" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${YEL}"/><stop offset=".4" stop-color="${ORA}"/><stop offset=".65" stop-color="${RED}"/><stop offset="1" stop-color="${SKY}"/></linearGradient></defs>
  <g transform="rotate(40 180 320)"><g class="slide2"><rect x="110" y="100" width="140" height="440" class="w"/><rect x="128" y="130" width="104" height="380" fill="url(#rpD)" class="glp"/></g></g><rect x="26" y="520" width="80" height="140" rx="40" fill="#fff" class="gl" transform="rotate(40 66 590)"/>`
];
function rpCSS(){if(document.getElementById("rp-css"))return;const st=document.createElement("style");st.id="rp-css";st.textContent=`
.rpl{position:fixed;inset:0;z-index:410;display:grid;place-items:center;background:#050409;cursor:pointer;opacity:0;transition:opacity .2s ease}
.rpl.on{opacity:1}.rpl.off{opacity:0;transition-duration:.3s}
.rpl-st{position:relative;height:min(82vh,680px);aspect-ratio:9/16;max-width:92vw}
.rpl-st svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.rpl .sc{opacity:0;transform-origin:180px 320px;animation:rpCut var(--d) cubic-bezier(.45,0,.55,1) both;animation-delay:var(--t)}
.rpl .sc *{animation-delay:var(--t)!important}
@keyframes rpCut{0%{opacity:0;filter:blur(10px);transform:scale(1.05)}22%{opacity:1;filter:blur(0);transform:none}78%{opacity:1;filter:blur(0);transform:none}100%{opacity:0;filter:blur(12px);transform:scale(.96)}}
.rpl-cap{position:absolute;left:0;right:0;bottom:3%;margin:0;text-align:center;font:600 21px/1.25 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:#fff;letter-spacing:-.01em;text-shadow:0 0 18px rgba(255,255,255,.45),0 2px 12px #050409;opacity:0;animation:rpCap var(--d) cubic-bezier(.45,0,.55,1) both;animation-delay:var(--t);padding:0 6%}
@keyframes rpCap{0%{opacity:0;transform:translateY(14px);filter:blur(6px)}24%{opacity:1;transform:none;filter:blur(0)}76%{opacity:1;transform:none;filter:blur(0)}100%{opacity:0;transform:translateY(-10px);filter:blur(6px)}}
.rpl-pr{position:absolute;left:50%;bottom:-18px;display:flex;gap:6px;transform:translateX(-50%)}.rpl-pr i{width:34px;height:3px;border-radius:3px;background:rgba(255,255,255,.18);overflow:hidden;position:relative}
.rpl-pr i:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#ffb057,#ff6a00);transform:scaleX(0);transform-origin:left;animation:rpBar var(--d) linear forwards;animation-delay:var(--t)}@keyframes rpBar{to{transform:none}}
.rpl .w{fill:none;stroke:rgba(255,255,255,.75);stroke-width:1.3;filter:drop-shadow(0 0 4px rgba(255,255,255,.6))}
.rpl .gl{filter:drop-shadow(0 0 10px #fff) drop-shadow(0 0 22px rgba(255,255,255,.5))}
.rpl .glp{filter:drop-shadow(0 0 14px ${PNK})}.rpl .g2{filter:drop-shadow(0 0 6px currentColor)}
.rpl .drop{animation:rpDrop var(--d) cubic-bezier(.45,0,.55,1) both;transform-box:fill-box;transform-origin:center}
@keyframes rpDrop{from{transform:translateY(-60px)}60%{transform:translateY(6px)}to{transform:none}}
.rpl .up{animation:rpUp var(--d) cubic-bezier(.22,1,.36,1) both}@keyframes rpUp{from{transform:translateY(40px)}}
.rpl .spin{transform-origin:180px 320px;animation:rpSpin var(--d) cubic-bezier(.45,0,.55,1) both}@keyframes rpSpin{from{transform:rotate(-30deg) scale(.86)}to{transform:rotate(18deg) scale(1.06)}}
.rpl .spin2{transform-origin:180px 320px;animation:rpSpin2 var(--d) cubic-bezier(.45,0,.55,1) both}@keyframes rpSpin2{from{transform:rotate(-20deg)}to{transform:rotate(28deg)}}
.rpl .grow{transform-origin:180px 300px;animation:rpGrow var(--d) cubic-bezier(.22,1,.36,1) both}@keyframes rpGrow{from{transform:scale(.7)}}
.rpl .slide{animation:rpSl var(--d) cubic-bezier(.45,0,.55,1) both}@keyframes rpSl{from{transform:translateY(-90px)}}
.rpl .slide2{animation:rpSl2 var(--d) cubic-bezier(.45,0,.55,1) both}@keyframes rpSl2{from{transform:translateY(80px)}}
.rpl .ray{transform-origin:220px 186px;animation:rpRay var(--d) cubic-bezier(.45,0,.55,1) both}@keyframes rpRay{from{transform:rotate(-12deg)}}
.rpl .rise{animation:rpRise var(--d) cubic-bezier(.22,1,.36,1) both;filter:blur(1.2px) saturate(1.2)}@keyframes rpRise{from{transform:translateY(60px) scaleY(.8)}}
.rpl .ball{animation:rpBall var(--d) cubic-bezier(.45,0,.55,1) both}@keyframes rpBall{to{transform:translateY(-300px)}}
.rpl-end{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;opacity:0;animation:rpEnd .45s cubic-bezier(.22,1,.36,1) both;animation-delay:var(--t)}
@keyframes rpEnd{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
.rpl-end svg{position:static;width:120px;height:auto;overflow:visible}
.rpl-end path{fill:none;stroke:url(#rpL);stroke-width:3.6;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;animation:rpDraw .7s cubic-bezier(.45,0,.55,1) forwards;animation-delay:var(--t);filter:drop-shadow(0 0 8px ${BLO})}
@keyframes rpDraw{to{stroke-dashoffset:0}}
.rpl-end p{margin:0;text-align:center;font:500 14px/1.3 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:rgba(255,255,255,.6)}
.rpl-end p b{display:block;margin-top:6px;font:600 22px/1.2 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:#fff;letter-spacing:-.01em;text-shadow:0 0 18px rgba(255,255,255,.35)}
@media (prefers-reduced-motion:reduce){.rpl .sc,.rpl-cap,.rpl-pr{display:none}.rpl-end{animation:none;opacity:1}.rpl-end path{animation:none;stroke-dashoffset:0}}`;document.head.appendChild(st)}
let rpBusy=null;
/* Lu, 23 dic: «va muy rápido y no lo entiendo… dale lógica y sentido con Brandloop». Cuatro escenas del pin, cada una
   cuenta un paso de lo que hace la página, con su frase, más lentas y fundidas (ease in/out y desenfoque de movimiento). */
const STORY={
 redes:[[0,"Entramos a cada red de la marca"],[4,"Juntamos sus números"],[2,"Medimos alcance e interacción"],[1,"Te mostramos qué funciona"]],
 organic:[[0,"Revisamos cada publicación"],[4,"Ordenamos formatos y temas"],[2,"Medimos los mejores días y horas"],[1,"Te mostramos qué funciona"]]};
function rpLoad(label,view){if(rpBusy||document.hidden)return;rpCSS();document.querySelectorAll(".blr,.bp").forEach(x=>x.remove());
  const rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,ST=STORY[view]||STORY.redes,D=1000,O=240,n=ST.length,tEnd=rm?0:n*D-80;
  const el=document.createElement("div");el.className="rpl";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  const sty=i=>`--t:${i*D}ms;--d:${D+O}ms`;
  el.innerHTML=`<div class="rpl-st"><svg viewBox="0 0 360 640" aria-hidden="true">${ST.map(([k],i)=>`<g class="sc" style="${sty(i)}">${SC[k]}</g>`).join("")}</svg>
    ${ST.map(([,t],i)=>`<p class="rpl-cap" style="${sty(i)}">${esc(t)}</p>`).join("")}
    <div class="rpl-pr" aria-hidden="true">${ST.map((_,i)=>`<i style="--t:${i*D}ms;--d:${D}ms"></i>`).join("")}</div>
    <div class="rpl-end" style="--t:${tEnd}ms"><svg viewBox="-2 0 52 24" aria-hidden="true"><defs><linearGradient id="rpL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb057"/><stop offset="1" stop-color="#ff6a00"/></linearGradient></defs><path d="${LOOPD}" pathLength="1"/></svg>
    <p>Abriendo<b>${esc(label)}</b></p></div></div>`;
  document.body.appendChild(el);rpBusy=el;let gone=false;
  const end=()=>{if(gone)return;gone=true;el.classList.add("off");setTimeout(()=>{el.remove();if(rpBusy===el)rpBusy=null},320)};
  el.addEventListener("click",end);requestAnimationFrame(()=>el.classList.add("on"));setTimeout(end,tEnd+(rm?500:1150))}
window.blResPin={views:new Set(["redes","organic"]),show:(l,v)=>rpLoad(l,v),label:v=>v==="redes"?"Métricas por red":"Resultados en redes"};
if(typeof window.viewRedes==="function"&&!window.viewRedes.__pinx){const w=wrap(window.viewRedes,"pinx-redes");w.__pinx=1;window.viewRedes=w}
if(typeof viewOrganic==="function"&&!viewOrganic.__pinx){const w=wrap(viewOrganic,"pinx-org");w.__pinx=1;viewOrganic=w}
})();
