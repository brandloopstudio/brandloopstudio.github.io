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
.pinx-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:22px}
.pinx-t{display:grid;gap:2px;padding:14px 14px 12px;border:1px solid rgba(255,255,255,.5);border-radius:14px;background:rgba(5,4,9,.7);box-shadow:var(--pg)}
.pinx-t span{font-size:12.5px;color:#a9a3b8}.pinx-t b{white-space:nowrap;font-size:26px;font-weight:600;letter-spacing:-.02em;color:#fff;text-shadow:0 0 18px rgba(255,255,255,.28)}.pinx-t em{font-style:normal;font-size:11.5px;color:#8d879c}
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

/* ---------- carga de Métricas por red y Resultados en redes: la consola (Lu, 23 dic 2026) ----------
   Lu: «está bonito… no me termina de encantar… el texto está muy abajo… como el de las inteligencias artificiales me encantó;
   algo así creativo con esa línea de diseño». Sigue la línea del poste de Visibilidad en IA: un objeto con una idea.
   Una consola plateada con cuatro canales. En Métricas por red cada canal es una red (Instagram, Facebook, LinkedIn, TikTok):
   su pantalla de puntos LED se enciende con el logo y su medidor sube hasta lo que esa red pesa en seguidores de la marca
   (la red sin datos se queda baja y lo dice). En Resultados en redes los canales son formato, tema, día y hora.
   Al final, la pantalla grande de arriba enciende el logo de Brandloop: los cuatro canales en una sola lectura.
   El texto va pegado a la consola, no abajo. Ritmo tranquilo (~5 s). Desde el 23 dic 2:43 AM («quisiera algo con más movimiento»): piso de rejilla que corre hacia la luz, chispas, señales de cada red que vuelan a su canal, cámara que gira suave y zoom final a la pantalla del logo, se cierra sola o con un toque. */
const LOOPD=typeof LOOP_D!=="undefined"?LOOP_D:"M24 12C20 6.5 16.5 4 12.5 4a8 8 0 0 0 0 16c4 0 7.5-2.5 11.5-8s7.5-8 11.5-8a8 8 0 0 1 0 16c-4 0-7.5-2.5-11.5-8z";
const GL={ig:'<rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.6" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="12" cy="12" r="2.8" fill="none" stroke="#fff" stroke-width="1.9"/><circle cx="16.3" cy="7.7" r="1" fill="#fff"/>',fb:'<path d="M13.2 20v-6.2h2.1l.3-2.5h-2.4V9.8c0-.7.2-1.2 1.2-1.2h1.3V6.4c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.5v2.5h2.1V20z" fill="#fff"/>',li:'<rect x="6.3" y="9.6" width="2.4" height="7.6" fill="#fff"/><circle cx="7.5" cy="7.2" r="1.4" fill="#fff"/><path d="M10.6 9.6h2.3v1.1c.4-.7 1.2-1.3 2.5-1.3 2.4 0 2.8 1.6 2.8 3.6v4.2h-2.4v-3.7c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9v3.8h-2.4z" fill="#fff"/>',tt:'<path d="M14.6 5.5c.3 1.6 1.4 2.7 3 2.9v2.3c-1.1 0-2.1-.3-3-.9v4.6c0 2.4-1.9 4.1-4.2 4.1s-4-1.8-4-4 1.9-4.1 4.3-3.9v2.4c-1-.2-1.9.5-1.9 1.5 0 .9.7 1.6 1.6 1.6 1 0 1.7-.7 1.7-1.9V5.5z" fill="#fff"/>',
 fmt:'<rect x="5" y="5" width="6" height="6" rx="1.4" fill="#fff"/><rect x="13" y="5" width="6" height="6" rx="1.4" fill="#fff"/><rect x="5" y="13" width="6" height="6" rx="1.4" fill="#fff"/><rect x="13" y="13" width="6" height="6" rx="1.4" fill="#fff"/>',
 tem:'<path d="M9.5 4.5 8 19.5M16 4.5l-1.5 15M5 9h14.5M4.5 15H19" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/>',
 dia:'<rect x="4.5" y="6" width="15" height="13.5" rx="2.5" stroke="#fff" stroke-width="2" fill="none"/><path d="M4.5 10.5h15M8.5 4v4M15.5 4v4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><rect x="8" y="13" width="3" height="3" fill="#fff"/>',
 hor:'<circle cx="12" cy="12" r="7.5" stroke="#fff" stroke-width="2" fill="none"/><path d="M12 7.5V12l3 2" stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"/>'};
const CH={redes:[["ig","Instagram","#ff4f8b"],["fb","Facebook","#4f8bff"],["li","LinkedIn","#5ab4ff"],["tt","TikTok","#2fe0d8"]],
  organic:[["fmt","Formato","#ffb057"],["tem","Tema","#ff7a1a"],["dia","Día","#ffd36b"],["hor","Hora","#ff9a4a"]]};
const SAY={redes:[n=>"Leyendo "+n+"…","Juntando los números de tus redes","Listo: así le va a cada red"],
  organic:[n=>"Revisando el "+n.toLowerCase()+" de cada publicación…","Cruzando formato, tema, día y hora","Listo: esto es lo que funciona"]};
function rpCSS(){if(document.getElementById("rp-css"))return;const st=document.createElement("style");st.id="rp-css";st.textContent=`
.cnl{position:fixed;inset:0;z-index:410;display:grid;place-items:center;cursor:pointer;overflow:hidden;opacity:0;transition:opacity .3s ease;
 background:radial-gradient(60% 46% at 50% 44%,rgba(255,176,87,.55),transparent 70%),linear-gradient(180deg,#fff4ea 0%,#fbe3cc 50%,#f3cfae 100%)}
.cnl.in{opacity:1}.cnl.out{opacity:0;transition-duration:.4s}
.cnl-w{display:flex;flex-direction:column;align-items:center;gap:22px;transform:scale(clamp(.78,calc(100vh / 760px),1.2))}
.cnl-c{position:relative;padding:18px 18px 22px;border-radius:30px;background:linear-gradient(180deg,#fbfbfc 0%,#e4e7ea 46%,#c5c9ce 100%);
 box-shadow:inset 0 2px 0 #fff,inset 0 -4px 8px rgba(0,0,0,.12),0 10px 0 -3px #aab0b6,0 13px 0 -3px #8f959b,0 34px 50px rgba(90,50,20,.28);animation:cnUp .6s cubic-bezier(.22,1,.36,1) both}
@keyframes cnUp{from{opacity:0;transform:translateY(22px) scale(.97);filter:blur(6px)}}
.cnl-c .sc{position:absolute;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#9aa0a6 70%);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.cnl-c .sc.a{left:12px;top:12px}.cnl-c .sc.b{right:12px;top:12px}.cnl-c .sc.c{left:12px;bottom:12px}.cnl-c .sc.d{right:12px;bottom:12px}
.cnl-m{position:relative;height:84px;margin:0 6px 16px;border-radius:16px;background:#0a0a0b;overflow:hidden;box-shadow:inset 0 0 0 2px #050505,inset 0 0 22px rgba(0,0,0,.9)}
.cnl-m:before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.07) 1px,transparent 1.5px) 0 0/5px 5px}
.cnl-m svg{position:absolute;left:50%;top:50%;width:150px;height:auto;transform:translate(-50%,-50%);overflow:visible;opacity:0}
.cnl-m path{fill:none;stroke:#ff8a2a;stroke-width:4.2;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.cnl-m .dt{-webkit-mask:radial-gradient(circle,#000 1.2px,transparent 1.7px) 0 0/5px 5px;mask:radial-gradient(circle,#000 1.2px,transparent 1.7px) 0 0/5px 5px}
.cnl-m .gw{filter:blur(8px)}
.cnl.done .cnl-m svg{opacity:1;transition:opacity .2s}.cnl.done .cnl-m path{animation:cnDraw .9s cubic-bezier(.45,0,.55,1) forwards}
.cnl.done .cnl-m{box-shadow:inset 0 0 0 2px #050505,inset 0 0 22px rgba(0,0,0,.9),0 0 30px rgba(255,122,26,.45)}
@keyframes cnDraw{to{stroke-dashoffset:0}}
.cnl-r{display:flex;gap:12px}
.cnl-k{position:relative;width:96px;display:flex;flex-direction:column;align-items:center;gap:10px;padding:10px 8px 12px;border-radius:20px;background:linear-gradient(180deg,#f3f4f6,#d5d9dd);box-shadow:inset 0 1px 0 #fff,inset 0 -2px 5px rgba(0,0,0,.1);transition:transform .5s cubic-bezier(.4,0,.2,1)}
.cnl-k.cur{transform:translateY(-4px)}
.cnl-s{position:relative;width:78px;height:68px;border-radius:13px;background:#0a0a0b;overflow:hidden;box-shadow:inset 0 0 0 2px #050505,inset 0 0 16px rgba(0,0,0,.9);transition:box-shadow .5s}
.cnl-s:before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.08) .9px,transparent 1.4px) 0 0/4px 4px}
.cnl-s svg{position:absolute;left:50%;top:50%;width:54px;height:54px;transform:translate(-50%,-50%);opacity:0}
.cnl-s .dt{-webkit-mask:radial-gradient(circle,#000 1.05px,transparent 1.5px) 0 0/4px 4px;mask:radial-gradient(circle,#000 1.15px,transparent 1.55px) 0 0/4px 4px;filter:brightness(1.7) saturate(1.3)}
.cnl-s .gw{filter:blur(7px) saturate(1.4)}
.cnl-k.on .cnl-s .dt{opacity:1;animation:cnOn .6s steps(1,end)}.cnl-k.on .cnl-s .gw{opacity:.75}
.cnl-k.cur .cnl-s{box-shadow:inset 0 0 0 2px #050505,inset 0 0 16px rgba(0,0,0,.9),0 0 22px color-mix(in srgb,var(--c) 60%,transparent)}
@keyframes cnOn{0%{opacity:0}18%{opacity:1}30%{opacity:.15}44%{opacity:1}58%{opacity:.4}70%,100%{opacity:1}}
.cnl-v{display:flex;flex-direction:column-reverse;gap:3px;padding:6px;border-radius:9px;background:#141416;box-shadow:inset 0 0 0 1px #000}
.cnl-v i{width:30px;height:7px;border-radius:2px;background:#2a2a2e;transition:background .18s ease,box-shadow .18s ease;transition-delay:calc(var(--j)*55ms)}
.cnl-k.on .cnl-v i.lit{background:var(--c);box-shadow:0 0 8px var(--c)}
.cnl-k.on .cnl-v i.lit.hi{background:#fff;box-shadow:0 0 10px #fff}
.cnl.done .cnl-v i.lit{animation:cnPulse .9s ease-in-out}
@keyframes cnPulse{50%{filter:brightness(1.6)}}
.cnl-k b{font:600 12.5px/1 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:#3a3d42;letter-spacing:.01em}
.cnl-k em{font-style:normal;font:500 11px/1 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;color:#7a7e85;min-height:11px}
.cnl-t{margin:0;padding:12px 26px;border-radius:18px;background:rgba(40,22,10,.82);color:#fff;text-align:center;font:500 15px/1.3 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;box-shadow:0 12px 30px rgba(90,50,20,.25);animation:cnUp .6s .15s cubic-bezier(.22,1,.36,1) both;min-width:300px}
.cnl-t span{display:block;transition:opacity .25s}.cnl-t b{display:block;margin-top:6px;font-size:22px;font-weight:600;letter-spacing:-.01em}
/* escena (Lu, 23 dic: «los otros tenían un diseño en fondo… quisiera algo con más movimiento») */
.cnl-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.cnl-hz{position:absolute;left:-10%;right:-10%;top:44%;height:30%;background:radial-gradient(50% 60% at 50% 0%,rgba(255,122,26,.55),transparent 70%);filter:blur(10px);animation:cnHz 4s ease-in-out infinite alternate}
@keyframes cnHz{to{opacity:.7;transform:scaleX(1.08)}}
.cnl-fl{position:absolute;left:-60%;right:-60%;top:52%;height:120%;transform-origin:50% 0;transform:perspective(520px) rotateX(64deg);
 background:linear-gradient(rgba(255,122,26,.55) 1.5px,transparent 1.5px) 0 0/100% 60px,linear-gradient(90deg,rgba(255,122,26,.45) 1.5px,transparent 1.5px) 0 0/60px 100%;
 -webkit-mask:linear-gradient(#000,transparent 75%);mask:linear-gradient(#000,transparent 75%);animation:cnFl 1.2s linear infinite}
@keyframes cnFl{to{background-position:0 60px,0 0}}
.cnl-sk{position:absolute;left:-60%;right:-60%;bottom:48%;height:90%;transform-origin:50% 100%;transform:perspective(520px) rotateX(-64deg);
 background:linear-gradient(rgba(255,176,87,.28) 1px,transparent 1px) 0 0/100% 70px,linear-gradient(90deg,rgba(255,176,87,.22) 1px,transparent 1px) 0 0/70px 100%;
 -webkit-mask:linear-gradient(0deg,#000,transparent 70%);mask:linear-gradient(0deg,#000,transparent 70%);animation:cnSk 1.6s linear infinite}
@keyframes cnSk{to{background-position:0 -70px,0 0}}
.cnl-pt{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:#ff8a2a;box-shadow:0 0 8px #ff7a1a,0 0 18px rgba(255,122,26,.7);left:var(--x);top:var(--y);opacity:0;animation:cnPt var(--d) ease-in-out var(--w) infinite}
@keyframes cnPt{0%{opacity:0;transform:translateY(20px)}30%{opacity:.9}100%{opacity:0;transform:translateY(-90px)}}
.cnl-sg{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:11px;display:grid;place-items:center;background:var(--c);box-shadow:0 0 16px var(--c),0 0 34px var(--c);opacity:0;z-index:3;pointer-events:none;
 animation:cnSg .78s cubic-bezier(.55,0,.35,1) both;animation-delay:var(--w)}
.cnl-sg svg{width:20px;height:20px}
.cnl-sg.tr{width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;box-shadow:0 0 12px var(--c)}
@keyframes cnSg{0%{opacity:0;transform:translate(var(--fx),var(--fy)) scale(.6);filter:blur(4px)}15%{opacity:1}70%{filter:blur(3px)}96%{opacity:1;transform:translate(0,0) scale(1);filter:blur(0)}100%{opacity:0;transform:scale(.4)}}
.cnl-k:after{content:"";position:absolute;left:50%;top:44px;width:80px;height:80px;margin:-40px 0 0 -40px;border-radius:50%;border:2px solid var(--c);opacity:0;pointer-events:none}
.cnl-k.on:after{animation:cnRing .7s cubic-bezier(.22,1,.36,1)}
@keyframes cnRing{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(1.9)}}
.cnl-k.on .cnl-s{animation:cnFlash .5s ease-out}@keyframes cnFlash{0%{filter:brightness(2.4)}100%{filter:none}}
.cnl-w{perspective:1100px}
.cnl-cam{display:flex;flex-direction:column;align-items:center;gap:22px;transform-style:preserve-3d;animation:cnCam 4.4s cubic-bezier(.45,0,.55,1) both}
@keyframes cnCam{0%{transform:translateY(30px) rotateX(16deg) rotateY(-14deg) scale(.84)}55%{transform:translateY(0) rotateX(6deg) rotateY(6deg) scale(.97)}100%{transform:rotateX(0) rotateY(0) scale(1)}}
.cnl.zoom .cnl-cam{animation:cnZoom .75s cubic-bezier(.7,0,.84,0) forwards}
@keyframes cnZoom{from{transform:none;filter:blur(0)}to{transform:translateY(var(--zy)) scale(5.2);filter:blur(5px);opacity:0}}
.cnl.zoom .cnl-bg{transition:opacity .6s;opacity:0}
.cnl.zoom{background-color:#fff7ef}
@media (prefers-reduced-motion:reduce){.cnl-c,.cnl-t,.cnl-cam,.cnl-fl,.cnl-sk,.cnl-pt,.cnl-hz{animation:none}.cnl-sg{display:none}.cnl-k.on .cnl-s .dt,.cnl.done .cnl-v i.lit{animation:none}.cnl.done .cnl-m path{animation:none;stroke-dashoffset:0}}`;document.head.appendChild(st)}
let rpBusy=null;
function rpLoad(label,view){if(rpBusy||document.hidden)return;rpCSS();document.querySelectorAll(".blr,.bp,.rpl").forEach(x=>x.remove());
  view=CH[view]?view:"redes";const red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,C=CH[view],Y=SAY[view],c=typeof client==="function"?client():null;
  /* cuánto sube cada medidor: en Métricas por red, lo que pesa cada red en los seguidores de la marca (datos reales); sin datos, no sube */
  let lv=[7,8,6,9];if(view==="redes"){const D=data(),mx=Math.max(1,...D.R.map(r=>(D.by==="fol"?r.fol:r.seen)||0));lv=C.map(([k])=>{const r=D.R.find(x=>x.k===k)||{},v=(D.by==="fol"?r.fol:r.seen)||0;return v>0?Math.max(3,Math.round(3+7*Math.sqrt(v/mx))):0})}
  const has=i=>view!=="redes"||lv[i]>0;
  const led=(g,cls)=>`<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${g}</svg>`;
  const el=document.createElement("div");el.className="cnl";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=`<div class="cnl-bg" aria-hidden="true"><i class="cnl-sk"></i><i class="cnl-hz"></i><i class="cnl-fl"></i><i class="cnl-pt" style="--x:0%;--y:55%;--s:2px;--d:2.2s;--w:0.00s"></i><i class="cnl-pt" style="--x:37%;--y:78%;--s:3px;--d:2.7s;--w:0.17s"></i><i class="cnl-pt" style="--x:74%;--y:61%;--s:4px;--d:3.2s;--w:0.34s"></i><i class="cnl-pt" style="--x:11%;--y:84%;--s:2px;--d:3.7s;--w:0.51s"></i><i class="cnl-pt" style="--x:48%;--y:67%;--s:3px;--d:4.2s;--w:0.68s"></i><i class="cnl-pt" style="--x:85%;--y:90%;--s:4px;--d:2.2s;--w:0.85s"></i><i class="cnl-pt" style="--x:22%;--y:73%;--s:2px;--d:2.7s;--w:1.02s"></i><i class="cnl-pt" style="--x:59%;--y:56%;--s:3px;--d:3.2s;--w:1.19s"></i><i class="cnl-pt" style="--x:96%;--y:79%;--s:4px;--d:3.7s;--w:1.36s"></i><i class="cnl-pt" style="--x:33%;--y:62%;--s:2px;--d:4.2s;--w:1.53s"></i><i class="cnl-pt" style="--x:70%;--y:85%;--s:3px;--d:2.2s;--w:1.70s"></i><i class="cnl-pt" style="--x:7%;--y:68%;--s:4px;--d:2.7s;--w:1.87s"></i><i class="cnl-pt" style="--x:44%;--y:91%;--s:2px;--d:3.2s;--w:0.04s"></i><i class="cnl-pt" style="--x:81%;--y:74%;--s:3px;--d:3.7s;--w:0.21s"></i><i class="cnl-pt" style="--x:18%;--y:57%;--s:4px;--d:4.2s;--w:0.38s"></i><i class="cnl-pt" style="--x:55%;--y:80%;--s:2px;--d:2.2s;--w:0.55s"></i><i class="cnl-pt" style="--x:92%;--y:63%;--s:3px;--d:2.7s;--w:0.72s"></i><i class="cnl-pt" style="--x:29%;--y:86%;--s:4px;--d:3.2s;--w:0.89s"></i><i class="cnl-pt" style="--x:66%;--y:69%;--s:2px;--d:3.7s;--w:1.06s"></i><i class="cnl-pt" style="--x:3%;--y:92%;--s:3px;--d:4.2s;--w:1.23s"></i><i class="cnl-pt" style="--x:40%;--y:75%;--s:4px;--d:2.2s;--w:1.40s"></i><i class="cnl-pt" style="--x:77%;--y:58%;--s:2px;--d:2.7s;--w:1.57s"></i></div><div class="cnl-w"><div class="cnl-cam"><div class="cnl-c"><i class="sc a"></i><i class="sc b"></i><i class="sc c"></i><i class="sc d"></i>
     <div class="cnl-m"><svg class="gw" viewBox="-2 0 52 24" aria-hidden="true"><path d="${LOOPD}" pathLength="1"/></svg><svg class="dt" viewBox="-2 0 52 24" aria-hidden="true"><path d="${LOOPD}" pathLength="1"/></svg></div>
     <div class="cnl-r">${C.map(([k,n,col],i)=>`<div class="cnl-k" style="--c:${col}"><span class="cnl-s">${led(GL[k].replace(/#fff/g,col),"gw")}${led(GL[k].replace(/#fff/g,col),"dt")}</span>
       <span class="cnl-v">${Array.from({length:10},(_,j)=>`<i style="--j:${j}" class="${j<lv[i]?"lit":""}${j<lv[i]&&j===lv[i]-1&&lv[i]>2?" hi":""}"></i>`).join("")}</span><b>${esc(n)}</b><em></em></div>`).join("")}</div></div>
   <p class="cnl-t"><span data-cn>${esc(typeof Y[0]==="function"?Y[0](C[0][1]):Y[0])}</span><b>${esc(label)}${c&&c.name?" · "+esc(c.name):""}</b></p></div></div>`;
  document.body.appendChild(el);rpBusy=el;requestAnimationFrame(()=>el.classList.add("in"));
  const K=[...el.querySelectorAll(".cnl-k")],t=el.querySelector("[data-cn]");let gone=false;
  const say=x=>{if(t)t.textContent=x};
  const end=()=>{if(gone)return;gone=true;el.classList.add("out");setTimeout(()=>{el.remove();if(rpBusy===el)rpBusy=null},420)};
  el.addEventListener("click",end);
  if(red){K.forEach(k=>k.classList.add("on"));el.classList.add("done");say(Y[2]);setTimeout(end,900);return}
  const S0=650,ST=660,FLY=780;
  /* señales: cada red (o cada dato) llega volando desde un borde hasta su canal; al llegar, el canal se enciende */
  const fly=(k,i,t0)=>{const r=k.querySelector(".cnl-s").getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,W=innerWidth,H=innerHeight;
    const from=[[-cx-60,-cy*0.2],[W*0.2,-cy-60],[W*0.25-cx+W*0.55,-cy-60],[W-cx+60,H*0.1]][i]||[-cx,-cy];
    const col=C[i][2],g=GL[C[i][0]];
    [0,1,2].forEach(n=>{const d=document.createElement("i");d.className="cnl-sg"+(n?" tr":"");d.style.cssText=`left:${cx}px;top:${cy}px;--c:${col};--fx:${from[0]}px;--fy:${from[1]}px;--w:${t0+n*70}ms`;if(!n)d.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${g}</svg>`;el.appendChild(d);setTimeout(()=>d.remove(),t0+FLY+400)})};
  requestAnimationFrame(()=>K.forEach((k,i)=>fly(k,i,S0+i*ST-FLY+60)));
  K.forEach((k,i)=>setTimeout(()=>{if(gone)return;K.forEach(x=>x.classList.remove("cur"));k.classList.add("on","cur");k.querySelector("em").textContent=has(i)?"":"sin datos";say(Y[0](C[i][1]))},S0+i*ST));
  setTimeout(()=>{if(gone)return;K.forEach(x=>x.classList.remove("cur"));say(Y[1])},S0+4*ST);
  setTimeout(()=>{if(gone)return;el.classList.add("done");say(Y[2])},S0+4*ST+450);
  /* zoom final hacia la pantalla del logo, que abre la página */
  setTimeout(()=>{if(gone)return;const m=el.querySelector(".cnl-m").getBoundingClientRect();el.querySelector(".cnl-cam").style.setProperty("--zy",(innerHeight/2-(m.top+m.height/2))*1.1+"px");el.querySelector(".cnl-cam").style.transformOrigin="50% "+(m.top-el.querySelector(".cnl-cam").getBoundingClientRect().top+m.height/2)+"px";el.classList.add("zoom")},S0+4*ST+1500);
  setTimeout(end,S0+4*ST+2150)}

/* ---------- Métricas por red: las redes salen de la cabeza (Lu, 23 dic 2026, 8:58 PM) ----------
   Lu: «en métricas algo así, que salgan las redes así de la cabeza… y con un fondo vibrante» (collage de una mujer en blanco
   y negro con la cabeza abierta y cosas que salen apiladas). Collage editorial: foto en blanco y negro recortada con borde de
   papel (foto libre de Burst/Shopify, no la de la referencia), fondo vibrante con el degradado naranja de Brandloop y grano.
   La parte de arriba de la cabeza se levanta y sale volando; de adentro salen, una por una y con rebote, burbujas brillantes
   con el logo de cada red que la marca usa y sus seguidores reales; luego la cámara entra a la cabeza y aparece el logo. */
const HN={ig:["Instagram","radial-gradient(circle at 30% 110%,#ffd36b 0%,#ff7a1a 28%,#ee2a7b 55%,#6228d7 100%)"],fb:["Facebook","radial-gradient(circle at 35% 30%,#6aa8ff,#1877f2 60%,#0b4fb3)"],
  li:["LinkedIn","radial-gradient(circle at 35% 30%,#5fb0ff,#0a66c2 60%,#08457f)"],tt:["TikTok","radial-gradient(circle at 35% 30%,#3a3a44,#111116 65%)"]};
/* Carga de Métricas por red (v2): collage con la foto que eligió Lu, con cambios propios (espejo, tono, blusa recoloreada,
   otro encuadre). De la cabeza abierta salen, una por una, recortes de papel: logos reales de las redes de la marca,
   corazones, comentarios, gráficas y sus seguidores reales; luego la cámara entra a la cabeza y aparece el logo. */
const HS=(w,h,b)=>`<svg viewBox="0 0 ${w} ${h}">${b}</svg>`;
const HI={
 ig:()=>HS(48,48,`<defs><radialGradient id="hdIg" cx="30%" cy="107%" r="150%"><stop offset="0" stop-color="#ffd776"/><stop offset=".12" stop-color="#fdc468"/><stop offset=".38" stop-color="#fa7e1e"/><stop offset=".62" stop-color="#d62976"/><stop offset=".85" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></radialGradient></defs><rect width="48" height="48" rx="12" fill="url(#hdIg)"/><g transform="translate(4 4) scale(1.67)">${GL.ig}</g>`),
 fb:()=>HS(48,48,`<circle cx="24" cy="24" r="24" fill="#1877f2"/><g transform="translate(1 2) scale(1.92)">${GL.fb}</g>`),
 li:()=>HS(48,48,`<rect width="48" height="48" rx="9" fill="#0a66c2"/><g transform="translate(2 1) scale(1.8)">${GL.li}</g>`),
 tt:()=>HS(48,48,`<rect width="48" height="48" rx="11" fill="#111"/><g transform="translate(5.6 4.8) scale(1.5)"><g transform="translate(-.7 -.5)" opacity=".95">${GL.tt.replace(/#fff/g,"#25f4ee")}</g><g transform="translate(.7 .5)">${GL.tt.replace(/#fff/g,"#fe2c55")}</g>${GL.tt}</g>`),
 heart:c=>HS(48,44,`<path d="M24 42S2 28.6 2 14.2C2 6.9 7.6 2 13.8 2c4.4 0 8 2.4 10.2 6 2.2-3.6 5.8-6 10.2-6C40.4 2 46 6.9 46 14.2 46 28.6 24 42 24 42z" fill="${c||"#ff2d55"}"/><path d="M10 9.5c2.5-2.5 6.5-2.4 8.6.4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>`),
 com:()=>HS(56,48,`<path d="M8 2h40a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H24l-11 10v-10H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6z" fill="#fff"/><circle cx="17" cy="19" r="3.6" fill="#ff7a1a"/><circle cx="28" cy="19" r="3.6" fill="#ff5a2a"/><circle cx="39" cy="19" r="3.6" fill="#ff3d6e"/>`),
 bars:()=>HS(60,48,`<rect width="60" height="48" rx="4" fill="#fdf6ea"/><path d="M8 40h44" stroke="#2b1a5a" stroke-width="2" stroke-linecap="round"/><rect x="11" y="27" width="7" height="13" rx="1.5" fill="#ffb14a"/><rect x="21.5" y="20" width="7" height="20" rx="1.5" fill="#ff7a1a"/><rect x="32" y="14" width="7" height="26" rx="1.5" fill="#ff5a2a"/><rect x="42.5" y="7" width="7" height="33" rx="1.5" fill="#ff3d6e"/>`),
 line:()=>HS(60,44,`<rect width="60" height="44" rx="4" fill="#2b1a5a"/><path d="M7 33l11-8 9 5 12-13 13-6" fill="none" stroke="#ffb14a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M45 10l7-1-1 7" fill="none" stroke="#ffb14a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="25" r="2.6" fill="#fff"/><circle cx="27" cy="30" r="2.6" fill="#fff"/><circle cx="39" cy="17" r="2.6" fill="#fff"/>`),
 eye:()=>HS(48,48,`<circle cx="24" cy="24" r="24" fill="#fff"/><path d="M6 24s7-11 18-11 18 11 18 11-7 11-18 11S6 24 6 24z" fill="#2b1a5a"/><circle cx="24" cy="24" r="6.5" fill="#ffb14a"/><circle cx="24" cy="24" r="2.6" fill="#2b1a5a"/>`),
 post:()=>HS(48,56,`<rect width="48" height="56" rx="5" fill="#fff"/><rect x="4" y="4" width="40" height="32" rx="3" fill="#ffb14a"/><circle cx="15" cy="15" r="5" fill="#fff3e2"/><path d="M4 34l12-11 9 8 7-6 12 11v-4H4z" fill="#ff5a2a"/><path d="M4 36l12-10 9 8 7-6 12 8" fill="none"/><rect x="5" y="41" width="26" height="3.4" rx="1.7" fill="#2b1a5a"/><rect x="5" y="47.5" width="17" height="3.4" rx="1.7" fill="#c9bfd8"/><path d="M37 46.5c0 0-4-2.6-4-5.4 0-1.4 1-2.4 2.2-2.4.8 0 1.4.5 1.8 1.1.4-.6 1-1.1 1.8-1.1 1.2 0 2.2 1 2.2 2.4 0 2.8-4 5.4-4 5.4z" fill="#ff2d55"/>`),
 fmt:()=>HS(48,48,`<rect width="48" height="48" rx="8" fill="#2b1a5a"/><g transform="translate(0 0) scale(2)">${GL.fmt.replace(/#fff/g,"#ffb14a")}</g>`),
 tem:()=>HS(48,48,`<circle cx="24" cy="24" r="24" fill="#ff3d6e"/><g transform="scale(2)">${GL.tem}</g>`),
 dia:()=>HS(48,48,`<rect width="48" height="48" rx="7" fill="#fff"/><rect width="48" height="14" rx="7" fill="#ff5a2a"/><rect y="7" width="48" height="7" fill="#ff5a2a"/><circle cx="14" cy="7" r="2.4" fill="#fff"/><circle cx="34" cy="7" r="2.4" fill="#fff"/>${[0,1,2,3].map(i=>[0,1,2].map(j=>`<rect x="${8+i*9}" y="${19+j*9}" width="6" height="6" rx="1.4" fill="${i==2&&j==1?"#ff7a1a":"#e5dcef"}"/>`).join("")).join("")}`),
 hor:()=>HS(48,48,`<circle cx="24" cy="24" r="24" fill="#ffd36b"/><circle cx="24" cy="24" r="17" fill="#fff"/><path d="M24 13v11l7 5" stroke="#2b1a5a" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="24" cy="24" r="2.4" fill="#ff5a2a"/>`),
 share:()=>HS(48,48,`<circle cx="24" cy="24" r="24" fill="#ffd36b"/><path d="M27 14l10 9-10 9v-5.5c-7 0-11 2-14 7 1-8 5-13.5 14-14.5z" fill="#2b1a5a"/>`)};
const HL=[
 /* [qué, x% centro, y en anchos de escena, ancho %, giro] (los de atrás primero): un montón que sale de la cabeza */
 ["line",28,.16,24,-12],["n0",59,.10,19,10],["heart",43,.05,15,-8],["bars",75,.21,22,13],["com",15,.26,19,-16],
 ["n1",44,.19,20,5],["n2",63,.27,16,-9],["n3",29,.29,15,12],["heart2",80,.32,10,20],["share",13,.33,11,-10],["fol",47,.285,27,-3]];
/* Resultados en redes: lo que sale son publicaciones, formatos, temas, días y horas */
const HL2=[["post",27,.15,19,-12],["n0",59,.10,17,10],["heart",43,.05,13,-8],["dia",75,.21,18,13],["fmt",15,.26,16,-16],
 ["n1",44,.19,18,5],["hor",63,.27,15,-9],["tem",29,.30,13,12],["heart2",80,.32,9,20],["com",13,.32,14,-10],["fol",47,.285,27,-3]];
const HW={line:"crecimiento",bars:"interacción",eye:"alcance",heart:"me gusta",com:"comentarios",share:"compartidos",post:"publicaciones",fmt:"formatos",tem:"temas",dia:"días",hor:"horas"};
function headCSS(){if(document.getElementById("hd-css2"))return;const st=document.createElement("style");st.id="hd-css2";st.textContent=`
.hdl{position:fixed;inset:0;z-index:410;overflow:hidden;cursor:pointer;opacity:0;transition:opacity .3s ease;
 background:radial-gradient(60% 55% at 78% 22%,#ffd36b 0%,transparent 60%),radial-gradient(55% 65% at 12% 88%,#ff3d8b 0%,transparent 62%),linear-gradient(140deg,#ffa043 0%,#ff7a1a 38%,#ff5a2a 68%,#ff3d6e 100%)}
.hdl.in{opacity:1}.hdl.out{opacity:0;transition-duration:.45s}
.hdl:after{content:"";position:absolute;inset:-50%;z-index:7;opacity:.2;mix-blend-mode:multiply;pointer-events:none;
 background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");animation:hdGrain .5s steps(4) infinite}
@keyframes hdGrain{0%{transform:translate(0,0)}25%{transform:translate(-4%,3%)}50%{transform:translate(3%,-2%)}75%{transform:translate(-2%,-4%)}100%{transform:translate(0,0)}}
.hdl-bl{position:absolute;border-radius:50%;filter:blur(40px);opacity:.5;animation:hdBlob 5s ease-in-out infinite alternate}
.hdl-bl.a{width:44vw;height:44vw;left:-12vw;top:-14vw;background:#ffd36b}.hdl-bl.b{width:36vw;height:36vw;right:-8vw;bottom:-14vw;background:#ff3d8b;animation-delay:-2s}
@keyframes hdBlob{to{transform:translate(4vw,3vw) scale(1.12)}}
.hdl-t{position:absolute;left:50%;top:4.5vh;transform:translateX(-50%);margin:0;z-index:8;text-align:center;color:#fff;font:600 15px/1.3 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;text-shadow:0 2px 14px rgba(120,30,0,.35);animation:hdIn .6s .1s cubic-bezier(.22,1,.36,1) both;width:max-content;max-width:92vw}
.hdl-t b{display:block;margin-top:4px;font-size:clamp(22px,3vw,34px);font-weight:700;letter-spacing:-.02em}
.hdl-t span{display:inline-block;padding:5px 14px;border-radius:99px;background:rgba(255,255,255,.22);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
@keyframes hdIn{from{opacity:0;transform:translate(-50%,-10px)}}
.hdl-st{--w:min(88vw,calc(78vh * .8),600px);position:absolute;left:50%;bottom:0;width:var(--w);height:calc(var(--w) * 1.25);transform:translateX(-50%);transform-origin:44% 33%}
.hdl-st>*{position:absolute}
.hdl-sun{left:-14%;top:16%;width:128%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff3e2 0 58%,transparent 58.5%);opacity:.9;}
.hdl-sun:after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,rgba(255,122,26,.55) 1.4px,transparent 1.9px) 0 0/10px 10px;-webkit-mask:radial-gradient(circle,transparent 40%,#000 59%,transparent 59%);mask:radial-gradient(circle,transparent 40%,#000 59%,transparent 59%)}
.hdl-face{left:0;bottom:0;width:100%;height:auto;filter:drop-shadow(0 18px 30px rgba(90,20,0,.3))}
@keyframes hdUp{from{transform:translateY(40px);opacity:0}}
.hdl-op{left:9%;width:70%;top:calc(var(--w) * .378);height:calc(var(--w) * .09);border-radius:50%;z-index:2;
 background:radial-gradient(62% 70% at 50% 35%,#1d0b33 0%,#3a1660 45%,#ff5a2a 82%,#ffb14a 100%);box-shadow:0 0 0 calc(var(--w) * .007) #faf6ee}
.hdl-i{left:calc(var(--x) * 1%);top:calc(var(--w) * var(--y));width:calc(var(--s) * 1%);margin-left:calc(var(--s) * -.5%);opacity:0;z-index:3;
 transform:translate(calc((44 - var(--x)) * var(--w) / 100),calc(var(--w) * (.42 - var(--y)))) scale(.2) rotate(0);
 filter:drop-shadow(1.6px 0 0 #fffaf1) drop-shadow(-1.6px 0 0 #fffaf1) drop-shadow(0 1.6px 0 #fffaf1) drop-shadow(0 -1.6px 0 #fffaf1) drop-shadow(0 7px 10px rgba(70,15,0,.32))}
.hdl-i svg{display:block;width:100%;height:auto}
.hdl-i.go{animation:hdPop .8s cubic-bezier(.34,1.56,.64,1) forwards}
@keyframes hdPop{0%{opacity:0}18%{opacity:1}100%{opacity:1;transform:translate(0,0) rotate(calc(var(--r) * 1deg)) scale(1)}}
.hdl-i.go.idle{animation:hdBob 2.4s ease-in-out infinite alternate;opacity:1;transform:rotate(calc(var(--r) * 1deg))}
@keyframes hdBob{to{transform:translateY(calc(var(--w) * -.008)) rotate(calc((var(--r) + 2) * 1deg))}}
.hdl-fol{display:flex;align-items:center;gap:6%;padding:5% 7%;max-width:100%;overflow:hidden;border-radius:8px;background:#2b1a5a;color:#fff;font:700 calc(var(--w) * .032)/1.1 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;white-space:nowrap}
.hdl-fol svg{width:20%;flex:none}.hdl-fol small{display:block;font-weight:500;font-size:.66em;opacity:.8;margin-top:2px}
.hdl.hd-zoom .hdl-st{animation:hdZoom .8s cubic-bezier(.7,0,.84,0) forwards}
@keyframes hdZoom{to{transform:translateX(-50%) scale(2.6);opacity:0}}
.hdl-lg{position:absolute;left:50%;top:50%;width:min(30vw,240px);transform:translate(-50%,-50%) scale(.6);opacity:0;z-index:8}
.hdl-lg svg{width:100%;height:auto;overflow:visible;filter:drop-shadow(0 6px 20px rgba(120,30,0,.35))}
.hdl-lg path{fill:none;stroke:#fff;stroke-width:4.2;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.hdl.hd-logo .hdl-lg{animation:hdLg .5s cubic-bezier(.22,1,.36,1) forwards}.hdl.hd-logo .hdl-lg path{animation:cnDraw .8s .1s cubic-bezier(.45,0,.55,1) forwards}
.hdl.hd-logo .hdl-t{opacity:0;transition:opacity .3s}
@keyframes hdLg{to{opacity:1;transform:translate(-50%,-50%) scale(1)}}
@keyframes cnDraw{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.hdl:after,.hdl-bl,.hdl-t,.hdl-face,.hdl-sun{animation:none}}`;document.head.appendChild(st)}
function headLoad(label,view){const org=view==="organic";if(rpBusy||document.hidden)return;headCSS();document.querySelectorAll(".blr,.bp,.rpl,.cnl").forEach(x=>x.remove());
  const red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,c=typeof client==="function"?client():null,D=data();
  const used=D.R.filter(r=>r.fol||r.seen).map(r=>r.k);const N=used.length?used:["ig","fb","li","tt"];
  const pst='<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4" fill="#ffb14a"/><path d="M3 17l5-5 4 4 3-3 6 6" stroke="#2b1a5a" stroke-width="2" fill="none"/></svg>';const fol=D.T.fol;const pers='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="#ffb14a"/><path d="M3.5 21c.8-4.6 4.2-7 8.5-7s7.7 2.4 8.5 7z" fill="#ffb14a"/></svg>';
  const item=([k,x,y,w,r])=>{let h="";if(/^n\d$/.test(k)){const n=N[+k[1]];h=n?HI[n]():HI[["eye","eye","eye","eye"][+k[1]]]();k=n||"x"}
    else if(k==="heart2")h=HI.heart("#ff7a1a");else if(k==="fol")h=org?`<div class="hdl-fol">${pst}<span>${D.T.n?nf(D.T.n):"Tus posts"}<small>${D.T.n?(D.T.n===1?"publicación":"publicaciones")+" en 30 días":"del último mes"}</small></span></div>`:`<div class="hdl-fol">${pers}<span>${fol?nf(fol):"Tu gente"}<small>${fol?"seguidores":"en todas tus redes"}</small></span></div>`;else h=HI[k]();
    return `<span class="hdl-i" data-k="${k}" style="--x:${x};--y:${y};--s:${w};--r:${r}">${h}</span>`};
  const order=[5,1,6,7,2,0,3,4,8,9,10];
  const el=document.createElement("div");el.className="hdl";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=`<i class="hdl-bl a"></i><i class="hdl-bl b"></i>
   <p class="hdl-t"><span data-hd>${org?"Abriendo tus publicaciones":"Abriendo la cabeza de tus redes"}</span><b>${esc(label)}${c&&c.name?" · "+esc(c.name):""}</b></p>
   <div class="hdl-st" aria-hidden="true"><span class="hdl-sun"></span><img class="hdl-face" src="img/carga/cabeza2.webp" alt=""><span class="hdl-op"></span>${(org?HL2:HL).map(item).join("")}</div>
   <div class="hdl-lg" aria-hidden="true"><svg viewBox="-2 0 52 24"><path d="${LOOPD}" pathLength="1"/></svg></div>`;
  document.body.appendChild(el);rpBusy=el;requestAnimationFrame(()=>el.classList.add("in"));let gone=false;
  const t=el.querySelector("[data-hd]"),I=[...el.querySelectorAll(".hdl-i")],say=x=>{if(t)t.textContent=x};
  const end=()=>{if(gone)return;gone=true;el.classList.add("out");setTimeout(()=>{el.remove();if(rpBusy===el)rpBusy=null},460)};
  el.addEventListener("click",end);
  const at=(ms,f)=>setTimeout(()=>{if(!gone)f()},red?0:ms);
  const fin=org?"Así te fue en redes":"Así le va a cada red";
  if(red){el.classList.add("hd-open");I.forEach(b=>b.classList.add("go","idle"));say(fin);setTimeout(end,1200);return}
  const seen=[];el.classList.add("hd-open");at(450,()=>say(org?"Leyendo tus publicaciones…":"Leyendo tus redes…"));
  order.forEach((ix,j)=>at(550+j*230,()=>{const b=I[ix];if(!b)return;b.classList.add("go");setTimeout(()=>b.classList.add("idle"),800);const k=b.dataset.k,w=HN[k]?HN[k][0]:(org&&/^(post|fmt|tem|dia|hor)$/.test(k)?HW[k]:null);if(w&&!seen.includes(w)&&(org?!HN[k]:true)){seen.push(w);say("Leyendo "+seen.join(" · "))}}));
  const tB=550+order.length*230;
  at(tB+350,()=>say(fin));
  at(tB+1250,()=>el.classList.add("hd-zoom"));
  at(tB+1700,()=>el.classList.add("hd-logo"));
  setTimeout(end,tB+2750)}
window.blResPin={views:new Set(["redes","organic"]),show:(l,v)=>headLoad(l,v),label:v=>v==="redes"?"Métricas por red":"Resultados en redes",head:headLoad};
if(typeof window.viewRedes==="function"&&!window.viewRedes.__pinx){const w=wrap(window.viewRedes,"pinx-redes");w.__pinx=1;window.viewRedes=w}
if(typeof viewOrganic==="function"&&!viewOrganic.__pinx){const w=wrap(viewOrganic,"pinx-org");w.__pinx=1;viewOrganic=w}
})();
