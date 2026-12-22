/* Tablero: el estilo de «Métricas por red» para la Estrategia del trimestre y el Plan del mes.
   Tarjetas oscuras con cuadrícula fina y brillo naranja, un medidor grande arriba y cifras que se leen de un vistazo.
   Se aplica con la clase .tb en el contenedor de la vista; las tarjetas (.box y .panel) toman los colores del tablero
   en modo claro y oscuro, igual que Métricas por red. Expone window.TB con el medidor, las cifras y el encabezado. */
(function(){
"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp=v=>Math.max(0,Math.min(100,Math.round(Number(v)||0)));

/* medidor doble: el anillo de afuera es el tiempo que ya pasó, el de adentro el avance */
function gauge(p,t,label){p=clamp(p);t=clamp(t);const R1=88,R2=70,C1=2*Math.PI*R1,C2=2*Math.PI*R2;
 const tk=Array.from({length:40},(_,i)=>{const a=i/40*Math.PI*2-Math.PI/2,r0=R1+10,r1=R1+(i%5?14:18);return `<line x1="${(110+Math.cos(a)*r0).toFixed(1)}" y1="${(110+Math.sin(a)*r0).toFixed(1)}" x2="${(110+Math.cos(a)*r1).toFixed(1)}" y2="${(110+Math.sin(a)*r1).toFixed(1)}"/>`}).join("");
 const ta=t/100*Math.PI*2-Math.PI/2;
 return `<div class="tb-g" role="img" aria-label="${E(label)}: ${p} %. Tiempo que ya pasó: ${t} %">
  <svg viewBox="0 0 220 220"><defs><linearGradient id="tbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb057"/><stop offset="1" stop-color="#ff6a00"/></linearGradient></defs>
   <g class="tk">${tk}</g>
   <circle class="r1b" cx="110" cy="110" r="${R1}"/><circle class="r1" cx="110" cy="110" r="${R1}" stroke-dasharray="${(t/100*C1).toFixed(1)} ${C1.toFixed(1)}" transform="rotate(-90 110 110)"/>
   <circle class="r2b" cx="110" cy="110" r="${R2}"/><circle class="r2" cx="110" cy="110" r="${R2}" stroke-dasharray="${(p/100*C2).toFixed(1)} ${C2.toFixed(1)}" transform="rotate(-90 110 110)"/>
   <circle class="now" cx="${(110+Math.cos(ta)*R1).toFixed(1)}" cy="${(110+Math.sin(ta)*R1).toFixed(1)}" r="4.5"/></svg>
  <div class="v"><b>${p}<small>%</small></b><span>${E(label)}</span></div></div>`}

/* cifras grandes: [etiqueta, valor, nota, tono] tono = ok | mid | late | "" */
const tiles=a=>`<div class="tb-tiles">${a.filter(Boolean).map(([l,v,n,t])=>`<div class="tb-tile${t?" "+t:""}"><span class="l">${E(l)}</span><b>${v}</b>${n?`<span class="n">${E(n)}</span>`:""}</div>`).join("")}</div>`;

/* encabezado del tablero: medidor a la izquierda, lectura en el centro, cifras a la derecha */
const hero=o=>`<section class="tb-hero rise"><div class="tb-hl">${gauge(o.p,o.t,o.label)}<div class="tb-lg"><span><i class="a"></i>Avance</span><span><i class="b"></i>Tiempo que ya pasó</span></div></div>
 <div class="tb-hm"><span class="tb-ey">${E(o.ey||"")}</span><p class="tb-lead">${E(o.lead||"")}</p>${(o.notes||[]).filter(x=>x&&x[1]).map(([k,v])=>`<p class="tb-note"><b>${E(k)}</b> ${E(v)}</p>`).join("")}</div>
 <div class="tb-hr">${tiles(o.tiles||[])}</div>${o.extra||""}</section>`;

/* anillo chico para cada objetivo */
const ring=(p,col)=>{p=clamp(p);const r=26,C=2*Math.PI*r;return `<div class="tb-ring" style="--rc:${col||"#ff7a1a"}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="b"/><circle cx="32" cy="32" r="${r}" class="v" stroke-dasharray="${(p/100*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/></svg><b>${p}%</b></div>`};


/* línea de tiempo interactiva: cada objetivo es un carril que avanza sobre el periodo; «Hoy» brilla de arriba a abajo.
   o={id,ey,title,sub,periods:[texto],cur:índice del periodo en curso,now:%,lanes:[{t,p,c,s:[estado,color],d:html}]} */
function timeline(o){const id=E(o.id||"tbl"),L=o.lanes||[],P=o.periods||[];const now=clamp(o.now);
 const sel=Math.max(0,L.findIndex(x=>x.s&&x.s[2]==="late"));
 return `<section class="tb-tl rise" data-tbl="${id}"><div class="tb-tlh"><div><span class="tb-ey">${E(o.ey||"")}</span><h2>${E(o.title||"")}</h2>${o.sub?`<p>${E(o.sub)}</p>`:""}</div></div>
  <div class="tb-tlb"><div class="tb-tlm">
   <div class="tb-tlp" style="--n:${P.length}">${P.map((x,i)=>`<span class="${i===o.cur?"on":""}">${E(x)}</span>`).join("")}</div>
   <div class="tb-tlr" style="--nowf:${(now/100).toFixed(3)}"><span class="tb-now" aria-hidden="true"><b>Hoy</b></span>
    ${L.map((x,i)=>{const p=clamp(x.p);return `<button class="tb-ln${i===sel?" sel":""}" type="button" data-tbi="${i}" style="--lc:${x.c||"#ff7a1a"};--p:${p}%" aria-pressed="${i===sel}" aria-label="${E(x.t)}: ${p} %">
     <span class="nm"><i></i>${E(x.t)}</span><span class="tr"><span class="fl"></span><span class="pt">${p}%</span></span></button>`}).join("")}
    <div class="tb-tlg" style="--n:${P.length}" aria-hidden="true">${P.map(()=>"<i></i>").join("")}</div></div>
   <p class="tb-tln">La línea brillante es hoy (${now} % del periodo). Si un carril no la alcanza, ese objetivo va detrás.</p></div>
  <aside class="tb-tld" aria-live="polite">${L.map((x,i)=>`<div class="tb-dd${i===sel?" on":""}" data-tbd="${i}"><span class="st" style="--sc:${x.s?x.s[1]:"#ff7a1a"}"><i></i>${E(x.s?x.s[0]:"")}</span><h3>${E(x.t)}</h3>${x.d||""}</div>`).join("")}</aside></div></section>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".tb-ln");if(!b)return;const w=b.closest("[data-tbl]");if(!w)return;const i=b.dataset.tbi;
 w.querySelectorAll(".tb-ln").forEach(x=>{const on=x===b;x.classList.toggle("sel",on);x.setAttribute("aria-pressed",on)});
 w.querySelectorAll(".tb-dd").forEach(x=>x.classList.toggle("on",x.dataset.tbd===i))});


/* ---------- partes del plan: enseñan qué lleva un plan y muestran cada parte ---------- */
const pad2=i=>String(i).padStart(2,"0");
/* índice «Qué lleva este plan»: cada parte con su número, para qué sirve y si ya está; al tocarla baja a esa parte */
const parts=o=>`<nav class="tb-parts rise" aria-label="${E(o.title)}"><div class="tb-pth"><span class="tb-ey">${E(o.ey||"")}</span><h2>${E(o.title)}</h2>${o.sub?`<p>${E(o.sub)}</p>`:""}</div>
 <ol>${(o.items||[]).map((x,i)=>`<li><button type="button" data-tbgo="${E(x.id)}" class="${x.ok?"ok":""}"><span class="n">${pad2(i+1)}</span><b>${E(x.t)}</b><span class="d">${E(x.d||"")}</span><span class="s">${x.ok?"Listo":"Por armar"}</span></button></li>`).join("")}</ol></nav>`;
/* encabezado numerado de una parte */
const phead=(n,t,why,extra)=>`<div class="tb-phd"><span class="n">${pad2(n)}</span><div class="t"><h2>${E(t)}</h2>${why?`<p>${E(why)}</p>`:""}</div>${extra||""}</div>`;
const part=(id,n,t,why,inner,extra)=>`<section class="box tb-part rise" id="${E(id)}">${phead(n,t,why,extra)}${inner}</section>`;
const empty=t=>`<p class="tb-empty">${E(t)}</p>`;
/* listas lado a lado: [[título, lista, tono]] tono = ok | late | "" */
const cols=a=>`<div class="tb-cols">${a.filter(x=>x&&(x[1]||[]).length).map(([t,l,tone])=>`<div class="tb-col ${tone||""}"><span class="h"><i></i>${E(t)}</span><ul>${l.map(x=>`<li>${E(x)}</li>`).join("")}</ul></div>`).join("")}</div>`;
/* FODA en cuatro cuadros */
const swot=s=>{const q=[["Fortalezas",s.f,"ok"],["Oportunidades",s.o,"ac"],["Debilidades",s.d,"mid"],["Amenazas",s.a,"late"]].filter(x=>(x[1]||[]).length);
 return q.length?`<div class="tb-swot">${q.map(([t,l,c])=>`<div class="${c}"><span class="h">${t}</span><ul>${l.map(x=>`<li>${E(x)}</li>`).join("")}</ul></div>`).join("")}</div>`:""};
/* fechas clave en fila */
const dates=a=>a.length?`<div class="tb-dates">${a.map(x=>`<div><b>${E(x.when)}</b><span>${E(x.what)}</span></div>`).join("")}</div>`:"";
/* presupuesto: barra repartida y una fila por bloque. o={total,blocks:[{name,pct,amt,note}]} */
const BC=["#ff7a1a","#5aa9ff","#43cf8c","#c38bff","#f2b841","#ff5f8a"];
const bud=o=>{const B=(o.blocks||[]).filter(b=>Number(b.pct)>0);const tot=B.reduce((a,b)=>a+Number(b.pct),0)||1;
 return `${o.total?`<div class="tb-bt"><span>${E(o.totalLabel||"Total")}</span><b>${E(o.total)}</b></div>`:""}<div class="tb-bbar" role="img" aria-label="Reparto del presupuesto">${B.map((b,i)=>`<i style="width:${(b.pct/tot*100).toFixed(1)}%;--bc:${BC[i%BC.length]}" title="${E(b.name)}: ${Math.round(b.pct)} %"></i>`).join("")}</div>
 <div class="tb-brows">${B.map((b,i)=>`<div class="tb-brow" style="--bc:${BC[i%BC.length]}"><i></i><div class="t"><b>${E(b.name)}</b>${b.note?`<span>${E(b.note)}</span>`:""}</div><span class="p">${Math.round(b.pct)} %</span>${b.amt?`<b class="a">${E(b.amt)}</b>`:""}</div>`).join("")}</div>`};
/* reglas «si pasa esto, se hace esto» */
const rules=(a,title)=>a.length?`<div class="tb-rules">${title?`<span class="tb-lb">${E(title)}</span>`:""}${a.map(r=>`<div class="tb-rule"><span class="if"><em>Si</em>${E(r.if)}</span><span class="ar" aria-hidden="true">→</span><span class="then">${E(r.then)}</span></div>`).join("")}</div>`:"";
/* hitos de revisión en una línea */
const miles=a=>a.length?`<div class="tb-miles" style="--n:${a.length}">${a.map((x,i)=>`<div class="m${x.on?" on":""}"><i></i><b>${E(x.when)}</b><span>${E(x.what)}</span></div>`).join("")}</div>`:"";
/* tarjetas de cifras con detalle: [{v,l,n}] */
const nums=a=>`<div class="tb-nums">${a.map(x=>`<div class="tb-num"><b>${E(x.v)}</b><span class="l">${E(x.l)}</span>${x.n?`<span class="n">${E(x.n)}</span>`:""}</div>`).join("")}</div>`;
/* tabla simple: cabeceras y filas de texto; la primera columna va en negrita */
const table=(h,rows)=>`<div class="tb-tbl" style="--c:${h.length}"><div class="hd">${h.map(x=>`<span>${E(x)}</span>`).join("")}</div>${rows.map(r=>`<div class="r">${r.map((x,i)=>i?`<span>${E(x)}</span>`:`<b>${E(x)}</b>`).join("")}</div>`).join("")}</div>`;
/* pasos de un flujo: [{who,t,d}] */
const flow=a=>`<ol class="tb-flow">${a.map((x,i)=>`<li><span class="n">${i+1}</span><span class="w">${E(x.who)}</span><b>${E(x.t)}</b>${x.d?`<p>${E(x.d)}</p>`:""}</li>`).join("")}</ol>`;
/* calendario del mes: o={y,m (1-12),today,items:[{d,t,k,ch}]} k = pieza | plan | activacion | campana */
const KL={pieza:"Pieza en la parrilla",plan:"Pieza planeada",activacion:"Activación",campana:"Campaña"};
function cal(o){const y=o.y,m=o.m,dim=new Date(y,m,0).getDate(),first=(new Date(y,m-1,1).getDay()+6)%7;const by={};(o.items||[]).forEach(x=>{const d=Math.max(1,Math.min(dim,Number(x.d)||1));(by[d]=by[d]||[]).push(x)});
 const cells=[];for(let i=0;i<first;i++)cells.push(`<div class="c x"></div>`);
 for(let d=1;d<=dim;d++){const L=by[d]||[];cells.push(`<div class="c${d===o.today?" now":""}${L.length?" has":""}"><span class="d">${d}</span>${L.slice(0,3).map(x=>`<span class="ev ${E(x.k||"pieza")}" title="${E((x.ch?x.ch+" · ":"")+x.t)}">${x.ch?`<em>${E(x.ch)}</em>`:""}${E(x.t)}</span>`).join("")}${L.length>3?`<span class="more">+${L.length-3} más</span>`:""}</div>`)}
 return `<div class="tb-cal"><div class="wd">${["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"].map(x=>`<span>${x}</span>`).join("")}</div><div class="g">${cells.join("")}</div>
  <div class="tb-cl">${Object.entries(KL).filter(([k])=>(o.items||[]).some(x=>(x.k||"pieza")===k)).map(([k,l])=>`<span class="${k}"><i></i>${l}</span>`).join("")}</div></div>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-tbgo]");if(!b)return;const t=document.getElementById(b.dataset.tbgo);if(t){t.scrollIntoView({behavior:"smooth",block:"start"});t.classList.remove("tb-flash");void t.offsetWidth;t.classList.add("tb-flash")}});

window.TB={gauge,tiles,hero,ring,timeline,E,parts,phead,part,empty,cols,swot,dates,bud,rules,miles,nums,table,flow,cal};

if(!document.getElementById("tb-css"))document.head.insertAdjacentHTML("beforeend",`<style id="tb-css">
.tb{--ck:#07090d;--ckt:#eef0f4;--ckm:#8d94a1;--ckl:rgba(255,255,255,.08);--ck2:rgba(255,255,255,.045)}
/* tarjetas del tablero: oscuras con cuadrícula fina y brillo naranja, en modo claro y oscuro */
.tb.tb .box,.tb.tb .panel,.tb-hero{position:relative;isolation:isolate;overflow:hidden;background:var(--ck);color:var(--ckt);border:1px solid rgba(255,255,255,.06);border-radius:26px;box-shadow:0 20px 50px -24px rgba(0,0,0,.55);
 --fg:#eef0f4;--muted:#8d94a1;--faint:#5d6470;--line:rgba(255,255,255,.08);--inner:rgba(255,255,255,.045);--panel:rgba(255,255,255,.035);--card:rgba(255,255,255,.04);--ink:#eef0f4;--on-ink:#0b0c10;--accent-soft:rgba(255,122,26,.14);--hair:rgba(255,255,255,.08);color-scheme:dark}
.tb.tb .box::before,.tb.tb .panel::before,.tb-hero::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(55% 80% at 100% 0%,rgba(255,122,26,.16),transparent 70%),linear-gradient(rgba(255,255,255,.026) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.026) 1px,transparent 1px) 0 0/26px 100%}
.tb.tb .box{padding:26px 28px}
.tb.tb .panel{padding:22px 24px}
.tb.tb .box .box,.tb.tb .panel .panel{box-shadow:none;border-radius:18px}
.tb.tb .bh{border-bottom-color:rgba(255,255,255,.08)}
.tb.tb .bh h2,.tb.tb .panel h2{color:#fff}
.tb.tb .ey{color:#ffa65a}
.tb.tb input[type=range]{accent-color:#ff7a1a}
.tb.tb .bar{background:rgba(255,255,255,.08)}
.tb.tb .bar i{background:linear-gradient(90deg,#ff7a1a,#ffb057);box-shadow:0 0 10px rgba(255,122,26,.5)}
.tb.tb textarea,.tb.tb input[type=text],.tb.tb input[type=number],.tb.tb select{background:rgba(255,255,255,.05);color:#eef0f4;border-color:rgba(255,255,255,.12)}
.tb.tb .btn:not(.accent):not(.ink):not(.ok){background:rgba(255,255,255,.06);color:#eef0f4;border-color:rgba(255,255,255,.14)}
/* encabezado con medidor */
.tb-hero{display:grid;grid-template-columns:240px minmax(0,1.3fr) minmax(260px,1fr);gap:26px;align-items:center;padding:26px 28px}
.tb-hero>.tb-full{grid-column:1/-1}
@media (max-width:1100px){.tb-hero{grid-template-columns:220px minmax(0,1fr)}.tb-hr{grid-column:1/-1}}
@media (max-width:640px){.tb-hero{grid-template-columns:1fr}.tb-hl{justify-self:center}}
.tb-hl{display:grid;gap:10px;justify-items:center}
.tb-g{position:relative;width:220px;max-width:100%}
.tb-g svg{display:block;width:100%;height:auto;overflow:visible}
.tb-g .tk line{stroke:rgba(255,255,255,.14);stroke-width:1.4}
.tb-g .r1b{fill:none;stroke:rgba(255,255,255,.06);stroke-width:5}
.tb-g .r1{fill:none;stroke:rgba(255,255,255,.38);stroke-width:5;stroke-linecap:round;animation:tbArc 1.1s cubic-bezier(.22,1,.36,1) both}
.tb-g .r2b{fill:none;stroke:rgba(255,122,26,.12);stroke-width:14}
.tb-g .r2{fill:none;stroke:url(#tbg);stroke-width:14;stroke-linecap:round;filter:drop-shadow(0 0 8px rgba(255,122,26,.75));animation:tbArc 1.3s .12s cubic-bezier(.22,1,.36,1) both}
.tb-g .now{fill:#fff;filter:drop-shadow(0 0 6px #fff)}
@keyframes tbArc{from{stroke-dasharray:0 600}}
.tb-g .v{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:2px}
.tb-g .v b{font:700 46px/1 var(--display);letter-spacing:-.03em;color:#fff;text-shadow:0 0 26px rgba(255,122,26,.55);font-variant-numeric:tabular-nums}
.tb-g .v b small{font-size:20px;margin-left:2px;color:#ffb057}
.tb-g .v span{font-size:12.5px;color:#8d94a1;max-width:120px;line-height:1.3}
.tb-lg{display:flex;gap:14px;font-size:12px;color:#8d94a1}.tb-lg span{display:inline-flex;align-items:center;gap:6px}
.tb-lg i{width:10px;height:10px;border-radius:50%}.tb-lg i.a{background:#ff7a1a;box-shadow:0 0 8px #ff7a1a}.tb-lg i.b{background:rgba(255,255,255,.45)}
.tb-hm{min-width:0;display:flex;flex-direction:column;gap:10px}
.tb-ey{font:600 12.5px/1 var(--body);letter-spacing:.06em;text-transform:uppercase;color:#ffa65a}
.tb-lead{margin:0;font:500 clamp(19px,1.9vw,24px)/1.38 var(--display);letter-spacing:-.015em;color:#fff;text-wrap:pretty}
.tb-note{margin:0;font-size:14.5px;line-height:1.5;color:rgba(238,240,244,.78)}.tb-note b{color:#ffa65a;font-weight:600;margin-right:4px}
.tb-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tb-tile{padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:4px;min-width:0}
.tb-tile .l{font-size:12.5px;color:#8d94a1}
.tb-tile b{font:700 26px/1.05 var(--display);letter-spacing:-.02em;color:#fff;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.tb-tile b small{font-size:14px;color:#8d94a1;margin-left:3px;font-weight:500}
.tb-tile .n{font-size:12px;color:#8d94a1}
.tb-tile.ok b{color:#43cf8c}.tb-tile.mid b{color:#f2b841}.tb-tile.late b{color:#ff6b6b}
.tb-hero.rise,.tb.tb .rise{animation:tbUp .55s cubic-bezier(.22,1,.36,1) both}
.tb.tb .rise:nth-child(2){animation-delay:.05s}.tb.tb .rise:nth-child(3){animation-delay:.1s}.tb.tb .rise:nth-child(4){animation-delay:.15s}
@keyframes tbUp{from{opacity:0;transform:translateY(12px);filter:blur(4px)}to{opacity:1;transform:none;filter:blur(0)}}
/* anillo por objetivo */
.tb-ring{position:relative;width:64px;height:64px;flex:none}.tb-ring svg{width:100%;height:100%;display:block}
.tb-ring .b{fill:none;stroke:rgba(255,255,255,.08);stroke-width:6}
.tb-ring .v{fill:none;stroke:var(--rc);stroke-width:6;stroke-linecap:round;filter:drop-shadow(0 0 5px var(--rc));animation:tbArc 1s .2s cubic-bezier(.22,1,.36,1) both}
.tb-ring b{position:absolute;inset:0;display:grid;place-items:center;font:700 14px var(--display);color:#fff;font-variant-numeric:tabular-nums}
/* objetivos del mes en tarjetas */
.tb-objs{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.tb-obj{display:flex;flex-direction:column;gap:12px;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);min-width:0}
.tb-obj .top{display:flex;gap:14px;align-items:center;min-width:0}
.tb-obj h3{font:600 15.5px/1.35 var(--body);margin:0;color:#fff}
.tb-obj .ft{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#8d94a1;border-top:1px solid rgba(255,255,255,.07);padding-top:10px}
.tb-obj .ft b{display:block;color:#eef0f4;font-size:14px;font-weight:600}
.tb-obj .x{margin-left:auto;align-self:flex-start;background:none;border:0;color:#8d94a1;cursor:pointer;min-width:32px;min-height:32px;border-radius:8px}
.tb-obj .x:hover{background:rgba(255,255,255,.08);color:#fff}
.tb-obj label{font-size:12px;color:#8d94a1;display:flex;flex-direction:column;gap:4px}
/* semanas en línea de tiempo */
.tb-weeks{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.tb-week{position:relative;padding:16px 18px 16px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}
.tb-week.now{border-color:rgba(255,122,26,.55);box-shadow:0 0 0 1px rgba(255,122,26,.25) inset,0 0 26px -6px rgba(255,122,26,.45)}
.tb-week .h{display:flex;justify-content:space-between;align-items:center;font:600 13px var(--body);color:#ffa65a;margin-bottom:8px}
.tb-week .h em{font-style:normal;font-size:11.5px;color:#1b0d04;background:#ff7a1a;border-radius:999px;padding:3px 8px}
.tb-week ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.45}
details.tb-edit{border-top:1px solid rgba(255,255,255,.08);padding-top:12px}
details.tb-edit summary{cursor:pointer;font:600 13.5px var(--body);color:#ffa65a;min-height:32px;display:flex;align-items:center}

/* línea de tiempo */
.tb-tl{position:relative;isolation:isolate;overflow:hidden;background:var(--ck);color:var(--ckt);border:1px solid rgba(255,255,255,.06);border-radius:26px;box-shadow:0 20px 50px -24px rgba(0,0,0,.55);padding:26px 28px;
 --fg:#eef0f4;--muted:#8d94a1;--line:rgba(255,255,255,.08);color-scheme:dark}
.tb-tl::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(45% 70% at 0% 100%,rgba(255,122,26,.14),transparent 70%),linear-gradient(rgba(255,255,255,.026) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.026) 1px,transparent 1px) 0 0/26px 100%}
.tb-tlh h2{font:600 24px/1.2 var(--display);letter-spacing:-.02em;color:#fff;margin:8px 0 0}.tb-tlh p{margin:6px 0 0;color:#8d94a1;font-size:14.5px;max-width:70ch}
.tb-tlb{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:22px;margin-top:22px;align-items:stretch}
@media (max-width:1000px){.tb-tlb{grid-template-columns:1fr}}
.tb-tlm{min-width:0;display:flex;flex-direction:column;gap:8px}
.tb-tlp{display:grid;grid-template-columns:200px repeat(var(--n),minmax(0,1fr));gap:0;font:600 12.5px var(--body);color:#8d94a1;text-transform:capitalize}
.tb-tlp::before{content:""}
.tb-tlp span{padding:0 10px 8px;border-left:1px solid rgba(255,255,255,.08);display:flex;gap:8px;align-items:center}
.tb-tlp span.on{color:#fff;box-shadow:inset 0 -2px #ff7a1a}.tb-tlp span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb-tlr{position:relative;display:flex;flex-direction:column;gap:8px}
.tb-tlg{position:absolute;left:200px;right:0;top:0;bottom:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));pointer-events:none;z-index:0}
.tb-tlg i{border-left:1px solid rgba(255,255,255,.07)}
.tb-now{position:absolute;top:-30px;bottom:-6px;left:calc(200px + (100% - 200px) * var(--nowf));width:2px;margin-left:-1px;background:linear-gradient(#ffb057,#ff6a00);box-shadow:0 0 14px 2px rgba(255,122,26,.7);z-index:2;pointer-events:none}
.tb-now b{position:absolute;top:-2px;left:8px;font:700 11px var(--body);color:#ffb057;white-space:nowrap}
.tb-now::after{content:"";position:absolute;bottom:-5px;left:-4px;width:10px;height:10px;border-radius:50%;background:#ffb057;box-shadow:0 0 12px #ff7a1a;animation:tbPulse 2s ease-in-out infinite}
@keyframes tbPulse{50%{box-shadow:0 0 22px 4px #ff7a1a}}
.tb-ln{position:relative;z-index:1;display:grid;grid-template-columns:200px minmax(0,1fr);align-items:center;min-height:52px;padding:0;border:1px solid transparent;border-radius:14px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .2s,border-color .2s}
.tb-ln:hover{background:rgba(255,255,255,.035)}
.tb-ln.sel{background:rgba(255,255,255,.05);border-color:color-mix(in srgb,var(--lc) 45%,transparent)}
.tb-ln:focus-visible{outline:2px solid #ff7a1a;outline-offset:2px}
.tb-ln .nm{display:flex;align-items:center;gap:10px;padding:0 12px;font:600 14px/1.3 var(--body);color:#eef0f4;min-width:0}
.tb-ln .nm i{width:9px;height:9px;border-radius:50%;flex:none;background:var(--lc);box-shadow:0 0 8px var(--lc)}
.tb-ln .tr{position:relative;height:12px;margin-right:52px;border-radius:999px;background:rgba(255,255,255,.06)}
.tb-ln .fl{position:absolute;left:0;top:0;bottom:0;width:var(--p);border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--lc) 35%,transparent),var(--lc));box-shadow:0 0 14px -2px var(--lc);transform-origin:left;animation:tbFill 1.2s .15s cubic-bezier(.22,1,.36,1) both}
.tb-ln .fl::after{content:"";position:absolute;right:-5px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:#fff;box-shadow:0 0 10px var(--lc),0 0 0 3px color-mix(in srgb,var(--lc) 45%,transparent)}
@keyframes tbFill{from{transform:scaleX(0)}}
.tb-ln .pt{position:absolute;left:calc(var(--p) + 12px);top:50%;transform:translateY(-50%);font:700 13px var(--display);color:#fff;font-variant-numeric:tabular-nums}
.tb-tln{margin:4px 0 0;font-size:12.5px;color:#8d94a1}
@media (max-width:640px){.tb-ln{grid-template-columns:110px minmax(0,1fr)}.tb-tlp{grid-template-columns:110px repeat(var(--n),minmax(0,1fr));font-size:11px}.tb-tlp span{padding:0 4px 8px}.tb-tlg{left:110px}.tb-now{left:calc(110px + (100% - 110px) * var(--nowf))}.tb-ln .nm{font-size:12.5px}}
.tb-tld{position:relative;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);padding:20px;min-height:220px}
.tb-dd{display:none;flex-direction:column;gap:10px}.tb-dd.on{display:flex;animation:tbUp .4s cubic-bezier(.22,1,.36,1) both}
.tb-dd h3{margin:0;font:600 18px/1.3 var(--display);color:#fff}
.tb-dd .st{display:inline-flex;align-items:center;gap:7px;font:600 12.5px var(--body);color:var(--sc)}.tb-dd .st i{width:8px;height:8px;border-radius:50%;background:var(--sc);box-shadow:0 0 8px var(--sc)}
.tb-dd p{margin:0;font-size:14px;line-height:1.5;color:rgba(238,240,244,.82)}
.tb-dd .kv{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tb-dd .kv div{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.045)}
.tb-dd .kv span{display:block;font-size:12px;color:#8d94a1}.tb-dd .kv b{font:700 18px var(--display);color:#fff}
.tb-dd ul{margin:0;padding-left:18px;font-size:14px;line-height:1.5;display:flex;flex-direction:column;gap:4px}
.tb-dd .lb{font:600 12px var(--body);color:#ffa65a;letter-spacing:.04em;text-transform:uppercase;margin-top:4px}
/* partes del plan */
.tb-parts{position:relative;isolation:isolate;overflow:hidden;background:var(--ck);color:var(--ckt);border:1px solid rgba(255,255,255,.06);border-radius:26px;padding:24px 26px;box-shadow:0 20px 50px -24px rgba(0,0,0,.55);color-scheme:dark}
.tb-parts::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(40% 90% at 100% 100%,rgba(255,122,26,.13),transparent 70%)}
.tb-pth h2{font:600 22px/1.2 var(--display);letter-spacing:-.02em;color:#fff;margin:8px 0 0}.tb-pth p{margin:6px 0 0;color:#8d94a1;font-size:14px;max-width:72ch}
.tb-parts ol{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
@media (max-width:1180px){.tb-parts ol{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:640px){.tb-parts ol{grid-template-columns:1fr 1fr}}
.tb-parts button{width:100%;height:100%;text-align:left;display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:16px;border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.035);color:#eef0f4;cursor:pointer;font:inherit;transition:border-color .2s,background .2s,transform .2s cubic-bezier(.22,1,.36,1)}
.tb-parts button:hover{border-color:rgba(255,122,26,.5);background:rgba(255,122,26,.07);transform:translateY(-2px)}
.tb-parts button:focus-visible{outline:2px solid #ff7a1a;outline-offset:2px}
.tb-parts .n{font:700 13px var(--display);color:#ff9a45;font-variant-numeric:tabular-nums}
.tb-parts b{font:600 14.5px/1.3 var(--body);color:#fff}
.tb-parts .d{font-size:12.5px;line-height:1.4;color:#8d94a1;flex:1}
.tb-parts .s{align-self:flex-start;font:600 11.5px var(--body);border-radius:999px;padding:3px 9px;background:rgba(255,255,255,.07);color:#aab0bb}
.tb-parts .ok .s{background:rgba(67,207,140,.14);color:#5fe0a1}
.tb-phd{display:flex;align-items:flex-start;gap:16px;margin-bottom:18px}
.tb-phd .n{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:14px;font:700 15px var(--display);color:#1b0d04;background:linear-gradient(135deg,#ffb057,#ff6a00);box-shadow:0 8px 22px -8px rgba(255,122,26,.8)}
.tb-phd .t{flex:1;min-width:0}.tb-phd h2{margin:0;font:600 22px/1.2 var(--display);letter-spacing:-.02em;color:#fff}.tb-phd p{margin:5px 0 0;color:#8d94a1;font-size:14px;line-height:1.45;max-width:72ch}
.tb-part{scroll-margin-top:84px}
.tb-flash{animation:tbFlash 1.2s ease-out}
@keyframes tbFlash{0%{box-shadow:0 0 0 2px #ff7a1a,0 0 40px -6px rgba(255,122,26,.8)}100%{box-shadow:0 20px 50px -24px rgba(0,0,0,.55)}}
.tb-empty{margin:0;padding:14px 16px;border-radius:14px;border:1px dashed rgba(255,255,255,.14);color:#8d94a1;font-size:14px}
.tb-lb{display:block;font:600 12px var(--body);color:#ffa65a;letter-spacing:.04em;text-transform:uppercase;margin:0 0 10px}
.tb-sub{margin-top:20px}
.tb-txt{margin:0 0 14px;font-size:15px;line-height:1.55;color:rgba(238,240,244,.88);max-width:80ch}
.tb-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.tb-col{padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}
.tb-col .h{display:flex;align-items:center;gap:8px;font:600 13.5px var(--body);color:#fff;margin-bottom:8px}.tb-col .h i{width:8px;height:8px;border-radius:50%;background:#ff7a1a}
.tb-col.ok .h i{background:#43cf8c}.tb-col.late .h i{background:#ff6b6b}
.tb-col ul,.tb-swot ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.45}
.tb-swot{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media (max-width:700px){.tb-swot{grid-template-columns:1fr}}
.tb-swot>div{padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid color-mix(in srgb,var(--sc,#ff7a1a) 30%,transparent)}
.tb-swot .ok{--sc:#43cf8c}.tb-swot .ac{--sc:#5aa9ff}.tb-swot .mid{--sc:#f2b841}.tb-swot .late{--sc:#ff6b6b}
.tb-swot .h{display:flex;align-items:center;gap:8px;font:600 13px var(--body);color:var(--sc);margin-bottom:6px}.tb-swot .h::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--sc);box-shadow:0 0 8px var(--sc)}
.tb-dates{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px}
.tb-dates>div{flex:0 0 auto;min-width:150px;max-width:220px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}
.tb-dates b{display:block;font:700 14px var(--display);color:#ffb057}.tb-dates span{font-size:13px;line-height:1.4;color:rgba(238,240,244,.85)}
.tb-bt{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}.tb-bt span{color:#8d94a1;font-size:13px}.tb-bt b{font:700 26px var(--display);color:#fff;letter-spacing:-.02em}
.tb-bbar{display:flex;height:14px;border-radius:999px;overflow:hidden;background:rgba(255,255,255,.06);gap:2px}
.tb-bbar i{display:block;height:100%;background:var(--bc);box-shadow:0 0 14px -2px var(--bc);transform-origin:left;animation:tbFill .9s cubic-bezier(.22,1,.36,1) both}
.tb-brows{display:flex;flex-direction:column;margin-top:12px}
.tb-brow{display:grid;grid-template-columns:12px minmax(0,1fr) auto auto;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.06)}
.tb-brow>i{width:10px;height:10px;border-radius:3px;background:var(--bc)}.tb-brow .t b{display:block;font:600 14px var(--body);color:#fff}.tb-brow .t span{font-size:12.5px;color:#8d94a1}
.tb-brow .p{font:600 13px var(--body);color:#aab0bb;font-variant-numeric:tabular-nums}.tb-brow .a{font:700 15px var(--display);color:#fff;font-variant-numeric:tabular-nums;min-width:90px;text-align:right}
.tb-rules{display:flex;flex-direction:column;gap:8px}
.tb-rule{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);font-size:14px;line-height:1.45}
.tb-rule em{font-style:normal;font:700 11px var(--body);text-transform:uppercase;letter-spacing:.05em;color:#ffa65a;margin-right:8px}
.tb-rule .ar{color:#ff7a1a;font-size:18px}.tb-rule .then{color:#fff;font-weight:600}
@media (max-width:640px){.tb-rule{grid-template-columns:1fr}.tb-rule .ar{display:none}}
.tb-miles{position:relative;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px;padding-top:18px}
.tb-miles::before{content:"";position:absolute;left:6px;right:6px;top:24px;height:2px;background:linear-gradient(90deg,rgba(255,122,26,.7),rgba(255,122,26,.12))}
.tb-miles .m{position:relative;display:flex;flex-direction:column;gap:4px;padding-top:22px}
.tb-miles .m i{position:absolute;top:0;left:0;width:14px;height:14px;border-radius:50%;background:#07090d;border:2px solid #ff7a1a}
.tb-miles .m.on i{background:#ff7a1a;box-shadow:0 0 12px #ff7a1a}
.tb-miles b{font:700 13.5px var(--display);color:#ffb057}.tb-miles span{font-size:13px;line-height:1.4;color:rgba(238,240,244,.85)}
@media (max-width:700px){.tb-miles{grid-template-columns:1fr}.tb-miles::before{display:none}}
.tb-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.tb-num{padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:4px}
.tb-num b{font:700 30px/1 var(--display);letter-spacing:-.03em;color:#fff;font-variant-numeric:tabular-nums}
.tb-num .l{font:600 13.5px var(--body);color:#eef0f4}.tb-num .n{font-size:12.5px;line-height:1.4;color:#8d94a1}
.tb-tbl{display:flex;flex-direction:column;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,.07)}
.tb-tbl .hd,.tb-tbl .r{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:14px;padding:12px 16px;font-size:14px;line-height:1.45}
.tb-tbl .hd{background:rgba(255,255,255,.05);font:600 12px var(--body);color:#8d94a1;text-transform:uppercase;letter-spacing:.04em}
.tb-tbl .r{border-top:1px solid rgba(255,255,255,.06)}.tb-tbl .r:hover{background:rgba(255,255,255,.03)}.tb-tbl .r b{color:#fff}.tb-tbl .r span{color:rgba(238,240,244,.82)}
@media (max-width:760px){.tb-tbl .hd{display:none}.tb-tbl .r{grid-template-columns:1fr;gap:4px}}
.tb-flow{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;counter-reset:f}
.tb-flow li{position:relative;padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:6px}
.tb-flow .n{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font:700 13px var(--display);color:#ff9a45;border:1.5px solid rgba(255,122,26,.6)}
.tb-flow .w{font:600 11.5px var(--body);text-transform:uppercase;letter-spacing:.05em;color:#8d94a1}.tb-flow b{font:600 15px/1.3 var(--body);color:#fff}.tb-flow p{margin:0;font-size:13.5px;line-height:1.45;color:rgba(238,240,244,.8)}
.tb-cal .wd,.tb-cal .g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.tb-cal .wd span{font:600 12px var(--body);color:#8d94a1;padding:0 6px 4px}
.tb-cal .c{min-height:92px;border-radius:12px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.06);padding:6px;display:flex;flex-direction:column;gap:4px;min-width:0}
.tb-cal .c.x{background:none;border-color:transparent}.tb-cal .c.has{background:rgba(255,255,255,.05)}
.tb-cal .c.now{border-color:#ff7a1a;box-shadow:0 0 0 1px rgba(255,122,26,.35) inset,0 0 22px -6px rgba(255,122,26,.6)}
.tb-cal .d{font:600 12px var(--body);color:#8d94a1}.tb-cal .c.now .d{color:#ffb057}
.tb-cal .ev{display:block;font-size:11.5px;line-height:1.3;padding:4px 6px;border-radius:7px;background:rgba(255,122,26,.16);color:#ffd2ad;border-left:2px solid #ff7a1a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb-cal .ev em{font-style:normal;font-weight:700;margin-right:4px}
.tb-cal .ev.activacion{background:rgba(90,169,255,.14);color:#c6e0ff;border-color:#5aa9ff}.tb-cal .ev.campana{background:rgba(195,139,255,.15);color:#e6d2ff;border-color:#c38bff}
.tb-cal .ev.plan{background:rgba(255,122,26,.06);color:#ffc89c;border:1px dashed rgba(255,122,26,.55);border-left-width:2px}
.tb-cal .more{font-size:11px;color:#8d94a1;padding-left:4px}
.tb-cl{display:flex;flex-wrap:wrap;gap:16px;margin-top:12px;font-size:12.5px;color:#aab0bb}.tb-cl span{display:inline-flex;align-items:center;gap:7px}.tb-cl i{width:10px;height:10px;border-radius:3px;background:#ff7a1a}
.tb-cl .activacion i{background:#5aa9ff}.tb-cl .plan i{background:none;border:1.5px dashed #ff7a1a}.tb-cl .campana i{background:#c38bff}
@media (max-width:760px){.tb-cal .c{min-height:56px}.tb-cal .ev{font-size:0;padding:0;height:6px;border-left:0;border-radius:3px}.tb-cal .ev em{display:none}}
.tb-anc{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px}
.tb-an{padding:18px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:10px}
.tb-an .k{align-self:flex-start;font:600 11.5px var(--body);border-radius:999px;padding:3px 10px;background:rgba(255,122,26,.15);color:#ffb782}
.tb-an h3{margin:0;font:600 17px/1.3 var(--display);color:#fff}.tb-an p{margin:0;font-size:14px;line-height:1.5;color:rgba(238,240,244,.82)}
.tb-an .ms{display:flex;gap:6px}.tb-an .ms span{flex:1;text-align:center;font:600 11.5px var(--body);text-transform:capitalize;padding:5px 0;border-radius:8px;background:rgba(255,255,255,.05);color:#6c7380}
.tb-an .ms span.on{background:rgba(255,122,26,.2);color:#ffb782}
.tb-an .mv{font-size:12.5px;color:#8d94a1}
.tb-aud{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);gap:14px}@media (max-width:860px){.tb-aud{grid-template-columns:1fr}}
.tb-aud .p{padding:18px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}
.tb-aud .p b{display:block;font:600 17px/1.35 var(--display);color:#fff;margin-top:6px}
.tb-aud .v{font:600 19px/1.4 var(--display);color:#fff;margin:6px 0 0;letter-spacing:-.01em}
.tb-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.tb-chips span{font-size:13px;padding:6px 12px;border-radius:999px;background:rgba(255,122,26,.12);color:#ffc89c;border:1px solid rgba(255,122,26,.25)}
/* ficha del mes (contenidos del próximo mes) */
.wb-ring{position:relative;width:180px;height:180px}
.wb-ring svg{width:100%;height:100%;overflow:visible}
.wb-ring .b{fill:none;stroke:rgba(255,255,255,.08);stroke-width:10}
.wb-ring .v{fill:none;stroke:url(#tbg);stroke:#ff7a1a;stroke-width:10;stroke-linecap:round;filter:drop-shadow(0 0 10px rgba(255,122,26,.65));transition:stroke-dasharray 1s cubic-bezier(.22,1,.36,1)}
.wb-ring.off .v{stroke:#5d6470;filter:none}
.wb-ring .v2{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.wb-ring .v2 b{font:700 54px/1 var(--display);letter-spacing:-.04em;color:#fff}.wb-ring .v2 b.sm{font-size:24px}
.wb-ring .v2 span{font-size:12.5px;color:#8d94a1;max-width:110px;margin-top:4px}
.wb-strip{position:relative;display:flex;gap:4px;margin-top:16px;padding-top:6px}
.wb-strip>div{position:relative;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;min-width:0}.wb-strip .a{min-width:130px}
.wb-strip .o{background:linear-gradient(90deg,rgba(255,122,26,.28),rgba(255,122,26,.12));border:1px solid rgba(255,122,26,.45)}
.wb-strip .a{background:rgba(90,169,255,.12);border:1px solid rgba(90,169,255,.35)}
.wb-strip b{font:700 13px var(--display);color:#fff;white-space:nowrap}.wb-strip span{font-size:12px;color:rgba(238,240,244,.75);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wb-strip .now{position:absolute;top:-6px;bottom:-6px;width:2px;margin-left:-1px;background:#fff;box-shadow:0 0 10px #fff;border-radius:2px}
.wb-strip .now em{position:absolute;bottom:-18px;left:50%;transform:translateX(-50%);font:700 11px var(--body);font-style:normal;color:#fff;white-space:nowrap}
.wb-hero{margin-bottom:6px}
.tb .wish-mn{align-items:center;gap:10px}.tb .wish-mn .btn{background:var(--card);color:var(--ink);border:1px solid var(--line)}
.wb-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;counter-reset:none}
@media (max-width:860px){.wb-steps{grid-template-columns:1fr}}
.wb-steps li{position:relative;display:flex;flex-direction:column;gap:6px;padding:18px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08)}
.wb-steps .k{display:grid;place-items:center;width:32px;height:32px;border-radius:10px;font:700 14px var(--display);color:#1b0d04;background:linear-gradient(135deg,#ffb057,#ff6a00)}
.wb-steps b{font:600 15.5px/1.3 var(--body);color:#fff}.wb-steps p{margin:0;font-size:14px;line-height:1.5;color:rgba(238,240,244,.78)}
.wb-inbox{display:flex;flex-wrap:wrap;align-items:center;gap:12px;justify-content:space-between;margin-top:14px;padding:14px 16px;border-radius:16px;background:rgba(255,122,26,.08);border:1px solid rgba(255,122,26,.3);color:rgba(238,240,244,.9);font-size:14px;line-height:1.45}.wb-inbox b{color:#ffc89c}
.wb-more>summary{list-style:none;cursor:pointer;display:flex;flex-direction:column;gap:4px}.wb-more>summary::-webkit-details-marker{display:none}
.wb-more>summary b{font:600 18px/1.3 var(--display);color:#fff}.wb-more>summary b::after{content:" +";color:#ffa65a}.wb-more[open]>summary b::after{content:" –"}
.wb-more>summary span{font-size:14px;color:#8d94a1}.wb-more[open]>summary{margin-bottom:14px}
.wb-more .panel{background:transparent;border:0;box-shadow:none;padding:0}.wb-more .panel .ph{display:none}
.wb-kinds{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
@media (max-width:980px){.wb-kinds{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:560px){.wb-kinds{grid-template-columns:1fr 1fr}}
.wb-k{display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:16px;border-radius:18px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.035);color:#eef0f4;font:inherit;text-align:left;cursor:pointer;transition:border-color .2s,background .2s,transform .2s cubic-bezier(.22,1,.36,1)}
.wb-k:hover{transform:translateY(-2px);border-color:rgba(255,122,26,.45)}
.wb-k:focus-visible{outline:2px solid #ff7a1a;outline-offset:2px}
.wb-k .i{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.06);color:#ffb782}.wb-k .i svg{width:22px;height:22px}
.wb-k b{font:600 14.5px/1.25 var(--body);color:#fff}.wb-k .d{font-size:12.5px;line-height:1.35;color:#8d94a1}
.wb-k.on{border-color:#ff7a1a;background:linear-gradient(160deg,rgba(255,122,26,.22),rgba(255,122,26,.05));box-shadow:0 0 0 1px rgba(255,122,26,.35) inset,0 12px 30px -14px rgba(255,122,26,.7)}
.wb-k.on .i{background:linear-gradient(135deg,#ffb057,#ff6a00);color:#1b0d04}
.wb-write{display:flex;flex-direction:column;gap:12px;margin-top:18px;padding:18px;border-radius:20px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08)}
.wb-q{font:600 17px/1.3 var(--display);color:#fff}
.wb-write textarea{min-height:120px;resize:vertical;width:100%;padding:14px 16px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.25);color:#fff;font:400 15.5px/1.5 var(--body)}
.wb-write textarea:focus,.wb-chip input:focus{outline:2px solid #ff7a1a;outline-offset:1px;border-color:transparent}
.wb-write textarea::placeholder,.wb-chip input::placeholder{color:#6c7380}
.wb-extra{display:flex;flex-wrap:wrap;gap:10px}
.wb-chip{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(0,0,0,.2);color:#aab0bb;font-size:13px;cursor:pointer}
.wb-chip.grow{flex:1 1 260px}.wb-chip span{white-space:nowrap}
.wb-chip input{flex:1;min-width:0;border:0;background:none;color:#fff;font:inherit;font-size:14px;color-scheme:dark;min-height:40px}
.wb-chip.up{color:#ffb782;border-style:dashed;border-color:rgba(255,122,26,.5)}.wb-chip.up svg{width:16px;height:16px}
.wb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.wb-card{display:flex;flex-direction:column;gap:10px;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);animation:tbUp .45s cubic-bezier(.22,1,.36,1) both}
.wb-card.done{border-color:rgba(67,207,140,.4)}
.wb-card .top{display:flex;align-items:center;gap:8px}
.wb-card .k{display:inline-flex;align-items:center;gap:6px;font:600 12px var(--body);color:#ffb782;background:rgba(255,122,26,.12);border-radius:999px;padding:4px 10px}.wb-card .k svg{width:14px;height:14px}
.wb-card .dt{font:600 12.5px var(--body);color:#fff}
.wb-card .x{margin-left:auto}
.wb-card p{margin:0;font-size:14.5px;line-height:1.5;color:rgba(238,240,244,.9);white-space:pre-wrap}
.wb-card .ft{display:flex;align-items:center;gap:8px;margin-top:auto;font-size:12.5px}.wb-card .ft .ok{color:#5fe0a1;font-weight:600}.wb-card .ft .pend{color:#8d94a1}
.wish-adm .wb-form{background:none;border:0;box-shadow:none;padding:14px 0 0}.wish-adm .wb-form::before{display:none}
.tb .wish-bar{background:rgba(255,122,26,.1);border-color:rgba(255,122,26,.35);color:#eef0f4}
@media (prefers-reduced-motion:reduce){.tb *,.tb-hero,.tb-tl *,.tb-parts *{animation:none!important}}
</style>`);
})();
