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
function flower(D){const cx=150,cy=150,val=r=>D.by==="fol"?(r.fol||0):r.seen,mx=Math.max(1,...D.R.map(val));
  /* cuatro pétalos fijos en X, como la flor del pin: uno por red; la red sin lectura queda como contorno */
  let defs="",pet="",lab="";D.R.forEach((r,i)=>{const v=val(r),ok=v>0,L=ok?58+66*Math.sqrt(v/mx):56,w=ok?Math.min(42,20+L*.2):24,a=-135+i*90,rad=a*Math.PI/180;
    if(ok)defs+=`<linearGradient id="pxp-${r.k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.g[1]}"/><stop offset="1" stop-color="${r.g[0]}"/></linearGradient>`;
    pet+=`<path class="pt${ok?"":" no"}" style="--d:${i*120}ms" transform="translate(${cx} ${cy}) rotate(${a+90})" d="M0 0C${w} ${-L*.32} ${w*.85} ${-L} 0 ${-L}C${-w*.85} ${-L} ${-w} ${-L*.32} 0 0Z"${ok?` fill="url(#pxp-${r.k})"`:""}><title>${esc(r.name)}: ${ok?(D.by==="fol"?nf(v)+" seguidores":nk(v)+" alcanzadas en 30 días"):"sin lectura todavía"}</title></path>`;
    const lx=cx+Math.cos(rad)*(L+14),ly=cy+Math.sin(rad)*(L+14),an=Math.cos(rad)>0?"start":"end",dy=Math.sin(rad)<0?-10:14;
    lab+=`<text x="${lx.toFixed(1)}" y="${(ly+dy).toFixed(1)}" text-anchor="${an}" class="ln${ok?"":" no"}">${esc(r.name)}</text><text x="${lx.toFixed(1)}" y="${(ly+dy+15).toFixed(1)}" text-anchor="${an}" class="lv">${ok?(D.by==="fol"?nf(v):nk(v)):"sin datos"}</text>`});
  const N=D.P.length;
  return `<svg class="pinx-fl" viewBox="0 0 300 300" role="img" aria-label="${N?`${D.by==="fol"?"Seguidores":"Alcance de 30 días"} por red: `+D.P.map(r=>r.name+" "+(D.by==="fol"?nf(r.fol):nk(r.seen))).join(", "):"Todavía no hay lecturas de redes"}"><defs>${defs}</defs>
    <circle cx="${cx}" cy="${cy}" r="138" class="c1"/><circle cx="${cx}" cy="${cy}" r="92" class="c2"/><circle cx="${cx}" cy="${cy}" r="46" class="c2"/>
    <g class="pets">${pet}</g><circle cx="${cx}" cy="${cy}" r="11" class="core"/>${lab}</svg>`}
/* escena de cabecera: túnel de marcos, franjas y perilla del pin, con la flor de datos */
const scene=D=>`<div class="pinx-sc"><div class="tun" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i style="--k:${i}"></i>`).join("")}</div>
  <span class="knob" aria-hidden="true"></span><span class="stripes" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
  <figure class="flw">${flower(D)}<figcaption>${D.P.length?(D.by==="fol"?"Seguidores por red":"Alcance por red, 30 días"):""}</figcaption></figure></div>`;
const tiles=D=>{const T=D.T,er=T.seen>0?T.inter/T.seen:null,f=D.R.filter(r=>r.fol).map(r=>r.name);
  const t=(l,v,s)=>`<div class="pinx-t"><span>${l}</span><b>${v}</b><em>${s}</em></div>`;
  return `<div class="pinx-tiles">${t("Seguidores",T.fol?nf(T.fol):"—",f.length?"en "+f.join(", "):"sin lectura de seguidores")}${t("Alcance","" +(T.seen?nk(T.seen):"—"),"últimos 30 días")}${t("Interacción",er!=null?(er*100).toFixed(1).replace(".0","")+" %":"—",T.inter?nf(T.inter)+" interacciones":"últimos 30 días")}${t("Publicaciones",T.n?nf(T.n):"0","últimos 30 días")}</div>`};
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
.pinx-sc .flw{position:absolute;right:4%;top:50%;width:300px;margin:0;transform:translateY(-50%);pointer-events:auto}
.pinx-sc .flw figcaption{text-align:center;font-size:12px;color:#a9a3b8;margin-top:-6px}
.pinx-fl{display:block;width:100%;height:auto;overflow:visible}
.pinx-fl .c1,.pinx-fl .c2{fill:none;stroke:rgba(255,255,255,.55);stroke-width:1;filter:drop-shadow(0 0 5px rgba(255,255,255,.35))}.pinx-fl .c2{stroke:rgba(255,255,255,.22)}
.pinx-fl .pt{filter:drop-shadow(0 0 10px rgba(255,61,139,.45));transform-box:view-box;animation:pxGrow 900ms cubic-bezier(.23,1,.32,1) both;animation-delay:var(--d)}
.pinx-fl .pt.no{fill:none;stroke:rgba(255,255,255,.35);stroke-dasharray:3 4;filter:none}.pinx-fl .ln.no{fill:#8d879c}
.pinx-fl .core{fill:#050409;stroke:#fff;stroke-width:1.5}
.pinx-fl .ln{fill:#fff;font-size:12px;font-weight:600}.pinx-fl .lv{fill:#cfc9dc;font-size:12px}
.pinx-sc .knob{position:absolute;right:calc(4% + 262px);top:18%;width:20px;height:38px;border-radius:99px;background:#fff;box-shadow:0 0 14px #fff,0 0 30px rgba(255,255,255,.55);transform:rotate(-28deg);animation:pxFloat 6s ease-in-out infinite}
.pinx-sc .stripes{position:absolute;left:18%;top:22px;display:grid;gap:5px;width:110px}
.pinx-sc .stripes i{height:7px;background:${SKY};opacity:.85}.pinx-sc .stripes i:nth-child(n+3){background:${SUN}}
/* Métricas por red: cabecera con la flor de datos y los totales de todas las redes */
.pinx-redes .greet{display:grid;grid-template-columns:minmax(0,1fr) 380px;align-items:end;min-height:330px}
.pinx-redes .pinx-sc{position:relative;right:auto;top:auto;width:auto;height:330px;grid-column:2;grid-row:1}
.pinx-redes .pinx-sc .flw{right:40px}
.pinx-redes .pinx-sc .tun{-webkit-mask:radial-gradient(closest-side at 60% 50%,transparent 62%,#000 64%);mask:radial-gradient(closest-side at 60% 50%,transparent 62%,#000 64%);opacity:.7}
.pinx-redes .pinx-sc .stripes{left:-10px;top:10px;width:90px}.pinx-redes .pinx-sc .knob{right:auto;left:-28px;top:auto;bottom:40px}
.pinx-org .pinx-sc .flw{width:230px}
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
@media (max-width:1180px){.pinx-redes .greet{grid-template-columns:minmax(0,1fr)}.pinx-redes .pinx-sc{grid-column:1;grid-row:auto;height:320px}.pinx-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
@keyframes pxSpin{to{transform:rotate(360deg)}}@keyframes pxFloat{50%{transform:rotate(-20deg) translateY(-8px)}}
@media (prefers-reduced-motion:reduce){.pinx-fl .pt,.pinx-sc .knob{animation:none}}
@media (max-width:900px){.pinx-org .pinx-sc{opacity:.45;width:100%}}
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
  const D=data();h=String(h).replace(/(<section class="greet[^"]*">)/,`$1${scene(D)}`);
  if(cls==="pinx-redes")h=h.replace(/(<p class="sub">[\s\S]*?<\/p>)/,`$1${tiles(D)}`);
  return `<div class="pinx ${cls}">${h}</div>`}}
if(typeof window.viewRedes==="function"&&!window.viewRedes.__pinx){const w=wrap(window.viewRedes,"pinx-redes");w.__pinx=1;window.viewRedes=w}
if(typeof viewOrganic==="function"&&!viewOrganic.__pinx){const w=wrap(viewOrganic,"pinx-org");w.__pinx=1;viewOrganic=w}
})();
