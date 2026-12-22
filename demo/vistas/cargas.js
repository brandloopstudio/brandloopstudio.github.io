/* Brandloop · revisión de Lu del 22 de diciembre 2026.
   1) Pantalla de carga al entrar a cada sección: el cubo que se arma y forma el logo de Brandloop (pins de Lu:
      círculo de puntos que gira y se junta, y cubo Rubik que gira). El Plan usa la carga de siempre, «Preparando tu plan»
      (vistas/mes.js → BLMES.flash). Visibilidad en IA, Social listening y Eye tracking tienen la suya y no se tocan.
   2) Mystery Shopper (Mercado): precios e información de la empresa y de su competencia, con la evidencia de cada dato.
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
const OWN=new Set(["home","office","agents","geo","escucha","escMen","escComp","escAlert","escCom","escInf","mirada","mirPz","mirAB","mirHist","mirRec","loop","intake","access","newclient"]);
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
let last="";
function onRender(){try{
  if(S.gate||S.tour||S.uiTour||!S.cid)return;
  if(typeof V!=="undefined"&&V.enabled&&!V.user)return;
  if(document.querySelector(".blm:not(.blm-flash)"))return;
  const v=String(S.view||"home");const key=S.cid+"|"+v.split(":")[0];
  if(key===last)return;const first=!last;last=key;
  if(first&&v==="home")return;
  if(OWN.has(v))return;
  if(PLAN[v]){planLoad(v);return}
  cube(viewLabel(v))}catch(e){}}
if(typeof render==="function"){const r0=render;render=function(){const out=r0.apply(this,arguments);onRender();return out}}
window.blCube=cube;

/* =====================================================================
   2) MYSTERY SHOPPER
   ===================================================================== */
const CH=["WhatsApp","Teléfono","Sitio web","Visita","Correo","Redes sociales","Chat del sitio"];
let MY={cid:"",items:null,busy:false};
function myLoad(){const cid=S.cid;if(!cid||MY.busy||(MY.cid===cid&&MY.items))return;MY={cid,items:null,busy:true};
  S.db.collection(`clients/${cid}/mystery`).get().then(s=>{if(MY.cid!==cid)return;const L=(s.docs||[]).map(d=>({id:d.id,...d.data()}));MY.items=L.sort((a,b)=>String(b.date||"").localeCompare(String(a.date||""))||(b.updatedAt||0)-(a.updatedAt||0));MY.busy=false;if(S.view==="mystery")render()})
   .catch(()=>{if(MY.cid!==cid)return;MY.items=[];MY.busy=false;if(S.view==="mystery")render()})}
function myCSS(){if(document.getElementById("my-css"))return;const st=document.createElement("style");st.id="my-css";st.textContent=`
.my{display:flex;flex-direction:column;gap:26px}
.my-hero{position:relative;overflow:hidden;border-radius:26px;min-height:300px;display:grid;grid-template-columns:minmax(220px,340px) minmax(0,1fr);background:#0d0d0d;color:#eee;box-shadow:0 20px 50px -24px rgba(0,0,0,.6);isolation:isolate}
.my-hero::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.22;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E")}
.my-fig{position:relative;background:radial-gradient(48% 58% at 50% 46%,#f3f3f3 0%,#9a9a9a 28%,#3a3a3a 62%,#111 100%)}
.my-fig svg{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:86%;height:auto}
.my-q{font:700 64px/1 Georgia,serif;fill:#fff;filter:drop-shadow(0 0 10px #fff) drop-shadow(0 0 22px rgba(255,255,255,.8));animation:myQ 3.6s ease-in-out infinite}
@keyframes myQ{50%{opacity:.75}}
.my-p{position:absolute;width:4px;height:7px;border-radius:50%;background:#fff;opacity:.7;filter:blur(.4px);animation:myP 9s linear infinite}
@keyframes myP{from{transform:translateY(20px) rotate(0)}to{transform:translateY(-60px) rotate(40deg);opacity:0}}
.my-hb{position:relative;z-index:1;padding:28px 30px;display:flex;flex-direction:column;gap:16px;background:linear-gradient(90deg,rgba(13,13,13,.0),#0d0d0d 18%)}
.my-k{font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.5);font-weight:600}
.my-hb h1{margin:0;font-size:clamp(28px,3vw,40px);letter-spacing:-.02em;color:#fff}.my-hb p{margin:0;color:rgba(255,255,255,.66);max-width:58ch;line-height:1.5}
.my-st{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.my-st div{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:16px;padding:12px 14px;min-width:0}
.my-st span{display:block;font-size:12px;color:rgba(255,255,255,.55)}.my-st b{display:block;font-size:22px;font-weight:600;color:#fff;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.my-sec{display:flex;flex-direction:column;gap:14px}.my-sh{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}.my-sh h2{margin:0;font:700 21px/1.2 var(--display)}.my-sh p{margin:4px 0 0;color:var(--muted);font-size:14px}
.my-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:14px}
.my-card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px 20px;display:flex;flex-direction:column;gap:12px}
.my-card.me{border-color:color-mix(in srgb,var(--accent) 50%,var(--line));box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 12%,transparent)}
.my-ch{display:flex;align-items:center;gap:12px}.my-ch h3{margin:0;font:700 17px var(--display)}.my-ch em{font-style:normal;font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:999px;background:var(--accent);color:#fff}
.my-row{border-top:1px solid var(--line);padding-top:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px}
.my-row h4{margin:0;font-size:14.5px;font-weight:600}.my-row .pr{font:700 18px var(--display);text-align:right;white-space:nowrap}
.my-row .mt{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px 14px;font-size:12.5px;color:var(--muted)}
.my-row .cn{grid-column:1/-1;margin:0;font-size:13.5px;line-height:1.45;color:var(--muted)}
.my-row .ft{grid-column:1/-1;display:flex;gap:12px;align-items:center}.my-row a{font-size:12.5px;font-weight:600;color:var(--accent);text-decoration:none}.my-row a:hover{text-decoration:underline}
.my-del{border:0;background:none;color:var(--muted);font:inherit;font-size:12px;cursor:pointer;margin-left:auto}.my-del:hover{color:var(--bad)}
.my-agent{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center;background:var(--panel);border:1px dashed var(--line);border-radius:18px;padding:18px 20px}
.my-agent .ic{width:46px;height:46px;border-radius:14px;background:#111;color:#fff;display:grid;place-items:center;font:700 22px Georgia,serif;box-shadow:0 0 18px rgba(0,0,0,.25)}
.my-agent b{display:block;font-size:15px}.my-agent p{margin:4px 0 0;font-size:13.5px;color:var(--muted);line-height:1.5}
.my-form{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:20px 22px}
.my-fg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 14px}.my-fg .field{margin:0}.my-fg .w2{grid-column:span 2}.my-fg .w3{grid-column:1/-1}
.my-empty{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:28px;text-align:center;color:var(--muted)}.my-empty b{display:block;color:var(--fg);font-size:16px;margin-bottom:6px}
@media (max-width:900px){.my-hero{grid-template-columns:1fr}.my-fig{min-height:220px}.my-st{grid-template-columns:1fr 1fr}.my-fg{grid-template-columns:1fr}.my-fg .w2{grid-column:auto}}
@media (prefers-reduced-motion:reduce){.my-q,.my-p{animation:none}}`;document.head.appendChild(st)}
function myFig(){const P=[[18,30,0],[72,22,2.4],[34,60,4.1],[80,64,6],[12,78,1.2],[58,40,7.3]];
  return `<div class="my-fig" aria-hidden="true">${P.map(p=>`<i class="my-p" style="left:${p[0]}%;top:${p[1]}%;animation-delay:-${p[2]}s"></i>`).join("")}
  <svg viewBox="0 0 300 300"><defs><radialGradient id="myRim" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#1b1b1b"/><stop offset=".85" stop-color="#0a0a0a"/><stop offset="1" stop-color="#5a5a5a"/></radialGradient></defs>
  <path d="M150 52c-30 0-50 23-50 54 0 21 9 38 22 48-36 10-70 33-82 66-6 16-8 40-8 80h236c0-40-2-64-8-80-12-33-46-56-82-66 13-10 22-27 22-48 0-31-20-54-50-54z" fill="url(#myRim)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>
  <text class="my-q" x="150" y="130" text-anchor="middle">?</text></svg></div>`}
function viewMystery(c){myCSS();myLoad();const L=MY.cid===c.id?MY.items:null;const w=S.canWrite;
  const comps=(S.comps||[]).filter(k=>typeof inCtry!=="function"||inCtry(c,k));
  const all=L||[];const brands=[c.name,...comps.map(k=>k.short||k.name)];
  const byB={};all.forEach(x=>{const b=x.brand||c.name;(byB[b]=byB[b]||[]).push(x)});
  const order=Object.keys(byB).sort((a,b)=>(a===c.name?-1:b===c.name?1:byB[b].length-byB[a].length));
  const lastD=all.map(x=>x.date).filter(Boolean).sort().pop();
  const resp=all.map(x=>String(x.response||"")).filter(Boolean);
  const hero=`<section class="my-hero">${myFig()}<div class="my-hb"><span class="my-k">Mystery Shopper</span><h1>Lo que ve un cliente cuando pregunta</h1>
   <p>Precios, planes, condiciones y qué tan rápido responden ${E(c.name)} y su competencia, cada dato con su fecha y su evidencia.</p>
   <div class="my-st"><div><span>Registros</span><b>${all.length}</b></div><div><span>Marcas revisadas</span><b>${order.length}</b></div><div><span>Última revisión</span><b>${lastD?E(lastD.split("-").reverse().join("/")):"—"}</b></div><div><span>Con evidencia</span><b>${all.filter(x=>/^https:\/\//.test(x.url||"")).length}</b></div></div></div></section>`;
  const agent=adm()?`<div class="my-agent"><span class="ic" aria-hidden="true">?</span><div><b>Agente de Mystery Shopper</b><p>Va a preguntar como cliente por WhatsApp, chat y formularios, anotar precio, condiciones y tiempo de respuesta, y guardar la captura como evidencia, una vez al mes por marca. Lo construye el desarrollador (está en el documento de agentes). Mientras tanto, los registros se agregan aquí a mano. Solo tú ves este aviso.</p></div></div>`:"";
  const row=x=>`<div class="my-row"><h4>${E(x.product||"Sin producto")}</h4><span class="pr">${E(x.price||"—")}</span>
    <div class="mt">${x.channel?`<span>${E(x.channel)}</span>`:""}${x.response?`<span>Respondió en ${E(x.response)}</span>`:""}${x.date?`<span>Revisado el ${E(x.date.split("-").reverse().join("/"))}</span>`:""}</div>
    ${x.cond?`<p class="cn">${E(x.cond)}</p>`:""}${x.notes?`<p class="cn">${E(x.notes)}</p>`:""}
    <div class="ft">${/^https:\/\//.test(x.url||"")?`<a href="${E(x.url)}" target="_blank" rel="noopener">Ver evidencia</a>`:`<span class="cn" style="margin:0">Sin enlace de evidencia</span>`}${w?`<button class="my-del" data-act="myDel" data-id="${E(x.id)}">Quitar</button>`:""}</div></div>`;
  const cards=L==null?`<div class="my-empty"><div class="thinkrow thinking">${typeof loopSvg==="function"?loopSvg():""} Cargando registros…</div></div>`:
   all.length?`<div class="my-grid">${order.map(b=>`<article class="my-card ${b===c.name?"me":""}"><div class="my-ch"><h3>${E(b)}</h3>${b===c.name?"<em>Tú</em>":""}<span class="hint" style="margin-left:auto">${byB[b].length} ${byB[b].length===1?"registro":"registros"}</span></div>${byB[b].map(row).join("")}</article>`).join("")}</div>`:
   `<div class="my-empty"><b>Todavía no hay registros</b>${w?"Agrega el primero abajo: qué preguntaste, a quién, cuánto cuesta y la evidencia.":"Tu equipo los agrega aquí."}</div>`;
  const today=new Date().toISOString().slice(0,10);const d=S.drafts;
  const form=w?`<section class="my-sec"><div class="my-sh"><div><h2>Agregar un registro</h2><p>Un dato por registro, con la fecha en que lo revisaste y el enlace o captura que lo prueba.</p></div></div>
   <form class="my-form" data-form="myst"><div class="my-fg">
    <div class="field"><label for="my-brand">Marca</label><select id="my-brand" data-draft="my-brand">${brands.map(b=>`<option ${d["my-brand"]===b?"selected":""}>${E(b)}</option>`).join("")}</select></div>
    <div class="field w2"><label for="my-product">Producto o plan</label><input id="my-product" data-draft="my-product" value="${E(d["my-product"]||"")}" placeholder="Plan mensual, servicio, paquete…" required></div>
    <div class="field"><label for="my-price">Precio</label><input id="my-price" data-draft="my-price" value="${E(d["my-price"]||"")}" placeholder="Q 450 al mes"></div>
    <div class="field"><label for="my-channel">Canal</label><select id="my-channel" data-draft="my-channel">${CH.map(x=>`<option ${d["my-channel"]===x?"selected":""}>${x}</option>`).join("")}</select></div>
    <div class="field"><label for="my-response">Tiempo de respuesta</label><input id="my-response" data-draft="my-response" value="${E(d["my-response"]||"")}" placeholder="2 horas"></div>
    <div class="field w3"><label for="my-cond">Condiciones e información de la empresa</label><textarea id="my-cond" data-draft="my-cond" rows="2" placeholder="Contrato mínimo, formas de pago, qué incluye, quién atendió…">${E(d["my-cond"]||"")}</textarea></div>
    <div class="field"><label for="my-date">Fecha de revisión</label><input type="date" id="my-date" data-draft="my-date" value="${E(d["my-date"]||today)}"></div>
    <div class="field w2"><label for="my-url">Enlace de evidencia</label><input type="url" id="my-url" data-draft="my-url" value="${E(d["my-url"]||"")}" placeholder="https://…"></div>
   </div><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn ink">${typeof ic==="function"?ic("plus"):""} Guardar registro</button></div></form></section>`:"";
  return `<div class="my">${hero}${agent}<section class="my-sec"><div class="my-sh"><div><h2>Comparación por marca</h2><p>Tu marca primero, luego cada competidor con lo que se le preguntó.</p></div></div>${cards}</section>${form}</div>`};
if(typeof F!=="undefined")F.myst=async()=>{const d=S.drafts,c=typeof client==="function"?client():null;if(!c)return;const g=k=>String(d["my-"+k]||"").trim();
  if(!g("product")){toast&&toast("Escribe el producto o plan");return}
  const url=g("url");if(url&&!/^https:\/\//.test(url)){toast&&toast("El enlace de evidencia tiene que empezar con https://");return}
  const it={brand:g("brand")||c.name,product:g("product").slice(0,140),price:g("price").slice(0,60),channel:g("channel")||CH[0],response:g("response").slice(0,40),cond:g("cond").slice(0,600),date:g("date")||new Date().toISOString().slice(0,10),url:url.slice(0,500),order:Date.now(),updatedAt:Date.now()};
  const ok=await write(()=>col("mystery").add(it),"Registro guardado");
  if(ok!==false){["product","price","response","cond","url"].forEach(k=>delete d["my-"+k]);MY.items=null;MY.cid="";render()}};
if(typeof A!=="undefined"){
  A.myDel=async b=>{const ok=await write(()=>col("mystery").doc(b.dataset.id).delete(),"Registro quitado");if(ok!==false){MY.items=null;MY.cid="";render()}};
}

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
.bdp{width:794px;height:1123px;background:#fff;color:#1d1d1f;box-sizing:border-box;padding:64px 72px 70px;display:flex;flex-direction:column;font-family:var(--bdB);position:relative;overflow:hidden}
.bdp *{box-sizing:border-box}
.bdp-hd{display:flex;justify-content:space-between;align-items:center;gap:20px;padding-bottom:18px;border-bottom:2px solid var(--bdP)}
.bdp-hd .lg img{display:block;max-height:40px;max-width:220px}.bdp-hd .lg .mb-lg{--h:38px}
.bdp-hd .ty{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#6b6b70;font-weight:700;text-align:right}.bdp-hd .ty b{display:block;color:var(--bdP);letter-spacing:.06em;font-size:12px;margin-top:3px}
.bdp-ti{margin:34px 0 8px;font:700 34px/1.12 var(--bdD);letter-spacing:-.02em;color:#151515}
.bdp-meta{display:flex;flex-wrap:wrap;gap:6px 26px;font-size:12.5px;color:#55565b;margin-bottom:26px}.bdp-meta b{color:#1d1d1f;font-weight:600}
.bdp-bd{flex:1;min-height:0;overflow:hidden;font-size:13.5px;line-height:1.62}
.bdp-bd h2{font:700 16px/1.3 var(--bdD);color:var(--bdP);margin:20px 0 6px}.bdp-bd h2:first-child{margin-top:0}
.bdp-bd p{margin:0 0 10px}.bdp-bd ul{margin:0 0 10px;padding-left:20px}.bdp-bd li{margin:0 0 4px}
.bdp-bd table{width:100%;border-collapse:collapse;margin:4px 0 14px;font-size:13px}.bdp-bd th{background:var(--bdP);color:var(--bdOn);text-align:left;padding:8px 10px;font-weight:600}.bdp-bd td{padding:8px 10px;border-bottom:1px solid #e6e6e8}.bdp-bd tr:nth-child(even) td{background:#f7f7f8}
.bdp-ft{display:flex;justify-content:space-between;gap:16px;padding-top:14px;margin-top:14px;border-top:1px solid #e3e3e6;font-size:11px;color:#77787d}
.bdp::after{content:"";position:absolute;left:0;right:0;bottom:0;height:8px;background:var(--bdP)}
.bdp.cont .bdp-ti,.bdp.cont .bdp-meta{display:none}.bdp.cont .bdp-bd{margin-top:26px}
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
function bdVars(c){const k=typeof mbK==="function"?mbK(c):{P:c.color||"#ff7a1a",onP:"#fff",DF:"var(--display)",BF:"var(--body)"};return `--bdP:${k.P};--bdOn:${k.onP||"#fff"};--bdD:${k.DF};--bdB:${k.BF}`}
function bdLogo(c){try{if(typeof mbLogo==="function")return mbLogo(c,"h","light",38)}catch(e){}return c.logoUrl?`<img src="${E(c.logoUrl)}" alt="${E(c.name)}">`:`<b style="font-size:20px">${E(c.name)}</b>`}
function bdPage(c,o,cont,body,n,tot){const T=DT.find(x=>x[0]===o.type)||DT[0];const site=String(c.website||"").replace(/^https?:\/\//,"").replace(/\/$/,"");
  return `<div class="bdp${cont?" cont":""}" style="${bdVars(c)}"><div class="bdp-hd"><span class="lg">${bdLogo(c)}</span><span class="ty">${E(T[2])}${o.ref?`<b>${E(o.ref)}</b>`:""}</span></div>
   <h1 class="bdp-ti">${E(o.title||T[2])}</h1><div class="bdp-meta">${o.to?`<span>Para: <b>${E(o.to)}</b></span>`:""}<span>Fecha: <b>${E(o.date?o.date.split("-").reverse().join("/"):"")}</b></span><span>De: <b>${E(c.name)}</b></span></div>
   <div class="bdp-bd">${body}</div><div class="bdp-ft"><span>${E(c.name)}${site?" · "+E(site):""}</span><span>Página ${n} de ${tot}</span></div></div>`}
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
    const T=DT.find(x=>x[0]===o.type)||DT[0];const k=typeof mbK==="function"?mbK(c):{P:"#ff7a1a",onP:"#fff",fd:"",fb:""};const fd=k.fd||"Arial",fb=k.fb||"Arial";
    const logo=c.logoUrl&&/^https:\/\//.test(c.logoUrl)?`<img src="${E(c.logoUrl)}" height="40" alt="${E(c.name)}">`:`<b style="font-size:18pt">${E(c.name)}</b>`;
    const body=bdBlocks(o.text).join("").replace(/<h2>/g,`<h2 style="font-family:'${fd}';color:${k.P};font-size:13pt;margin:14pt 0 4pt">`).replace(/<th>/g,`<th style="background:${k.P};color:${k.onP};text-align:left;padding:5pt 7pt">`).replace(/<td>/g,`<td style="border-bottom:1px solid #ddd;padding:5pt 7pt">`).replace(/<table>/g,`<table style="width:100%;border-collapse:collapse">`);
    const html=`<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${E(o.title||T[2])}</title></head><body style="font-family:'${fb}',Arial,sans-serif;font-size:11pt;color:#1d1d1f">
     <table style="width:100%;border-bottom:2px solid ${k.P}"><tr><td>${logo}</td><td style="text-align:right;font-size:8pt;letter-spacing:2px;color:#6b6b70">${E(T[2].toUpperCase())}${o.ref?`<br><b style="color:${k.P}">${E(o.ref)}</b>`:""}</td></tr></table>
     <h1 style="font-family:'${fd}';font-size:24pt;margin:22pt 0 4pt">${E(o.title||T[2])}</h1><p style="color:#55565b;font-size:9.5pt">${o.to?`Para: <b>${E(o.to)}</b> &nbsp; · &nbsp; `:""}Fecha: <b>${E(o.date.split("-").reverse().join("/"))}</b> &nbsp; · &nbsp; De: <b>${E(c.name)}</b></p>${body}
     <p style="margin-top:24pt;border-top:1px solid #ddd;padding-top:6pt;font-size:8pt;color:#77787d">${E(c.name)}${c.website?" · "+E(String(c.website).replace(/^https?:\/\//,"").replace(/\/$/,"")):""}</p></body></html>`;
    const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff",html],{type:"application/msword"}));a.download=bdName(c,o)+".doc";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);toast("Documento de Word descargado")};
}
})();
