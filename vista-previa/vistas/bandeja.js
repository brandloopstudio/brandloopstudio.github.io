/* Brandloop · «Comentarios de las marcas» (solo dirección). Pedido de Lu, 22 dic 2026:
   «en cada cosa donde ellos puedan comentar, me tiene que aparecer a mí, BEX, IsiCare… todo separado».
   Un solo lugar con todo lo que las marcas escriben dentro de Brandloop: ideas de «Contenidos del próximo mes»,
   cambios pedidos en posts de la parrilla, en posts de LinkedIn, en entregas de la oficina y en «Así trabajamos».
   La fuente es la misma que usa la app del celular (Brandloop Control): la función bl-control, modo «comentarios»,
   y los mismos «leídos» (control/leidas). Si la función no responde (versión de prueba), se arma aquí con los mismos datos.
   Carga antes de menu.js para que la vista entre al menú de la directora (las marcas no la ven). */
(function(){
"use strict";
if(typeof S==="undefined")return;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const adm=()=>typeof ofAdm==="function"?ofAdm():false;

try{const g=(typeof GROUPS_ALL!=="undefined"?GROUPS_ALL:[]).find(x=>x[0]==="home");if(g&&!g[3].some(x=>x[0]==="bandeja"))g[3].push(["bandeja","Comentarios de las marcas"])}catch(e){}
if(typeof bodyView==="function"){const _bv=bodyView;bodyView=function(c){if(S.view==="bandeja")return viewBandeja(c);return _bv(c)}}

const BQ={busy:false,at:0,data:null,err:"",tipo:"",marca:""};
const TIPOS=[["idea","Ideas del próximo mes"],["post","Cambios en posts"],["linkedin","LinkedIn"],["oficina","Oficina"],["ficha","Así trabajamos"]];
const TIC={idea:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 post:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 15l4-4 5 5 3-3 4 4"/>',
 linkedin:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 10v6M8 7.5v.01M12 16v-3.5a2 2 0 0 1 4 0V16M12 10v6"/>',
 oficina:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
 ficha:'<path d="M5 4h10l4 4v12H5z"/><path d="M9 12h6M9 16h4"/>'};
const tIc=t=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TIC[t]||TIC.ficha}</svg>`;
const leidas=()=>(BQ.data&&BQ.data.leidas)||{};
const esNueva=x=>!leidas()[x.id];
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const mesN=k=>MESES[Number(String(k).slice(5,7))-1]||k;
const fechaN=f=>{const p=String(f).split("-");return p[2]&&MESES[+p[1]-1]?(+p[2])+" de "+MESES[+p[1]-1]:String(f)};
const hace=t=>{const m=Math.round((Date.now()-t)/6e4);if(m<1)return "ahora";if(m<60)return "hace "+m+" min";const h=Math.round(m/60);if(h<24)return "hace "+h+(h===1?" hora":" horas");const d=Math.round(h/24);return d===1?"ayer":d<7?"hace "+d+" días":new Date(t).toLocaleDateString("es",{day:"numeric",month:"short"})};

async function token(){try{const r=await window.BLSB.auth.getSession();return r&&r.data&&r.data.session&&r.data.session.access_token}catch(e){return null}}
async function api(mode,body){const tk=await token();if(!tk||!window.BL_SB_URL)throw new Error("sin_sesion");
  const r=await fetch(`${window.BL_SB_URL}/functions/v1/bl-control?mode=${mode}`,{method:"POST",headers:{"content-type":"application/json",apikey:window.BL_SB_KEY,authorization:"Bearer "+tk},body:JSON.stringify(body||{})});
  const j=await r.json().catch(()=>({}));if(!r.ok||j.error)throw new Error((j.error&&j.error.code)||("http_"+r.status));return j}

/* respaldo (versión de prueba o si la función no responde): las mismas fuentes, leídas con la sesión de la directora */
async function local(){
  const out=[],corte=Date.now()-60*864e5;const KW={lanzamiento:"Lanzamiento o promo",tema:"Tema o idea",fecha:"Fecha importante",producto:"Producto o servicio",ejemplo:"Ejemplo que le gusta"};
  const yo=(V.user&&V.user.uname)||"";const q=by=>({quien:by?"@"+String(by).replace(/^@/,""):"Alguien de la marca"});
  for(const k of S.clients||[]){const cid=k.id;
    try{const s=await S.db.collection(`clients/${cid}/wishes`).get();s.docs.forEach(d=>{const w=d.data()||{},mes=d.id;
      (w.items||[]).forEach(x=>{if(!x||!(+x.at>corte)||x.role==="admin")return;out.push({id:`w-${cid}-${mes}-${x.id}`,cid,tipo:"idea",donde:"Contenidos del próximo mes",vista:"wish",mes,titulo:`Idea para ${mesN(mes)}: ${KW[x.kind]||"Idea"}${x.date?" · "+fechaN(x.date):""}`,texto:[x.text,x.link,(x.imgs||[]).length?(x.imgs.length+" imagen(es) de referencia"):""].filter(Boolean).join(" · "),at:+x.at,hecho:!!x.done,...q(x.by)})});
      if(w.notesAt&&+w.notesAt>corte&&w.notesRole!=="admin"&&(w.avoid||w.goal||w.material))out.push({id:`wn-${cid}-${mes}-${w.notesAt}`,cid,tipo:"idea",donde:"Contenidos del próximo mes",vista:"wish",mes,titulo:`Notas para ${mesN(mes)}`,texto:[w.avoid?"No mencionar: "+w.avoid:"",w.goal?"Meta: "+w.goal:"",w.material?"Material que puede dar: "+w.material:""].filter(Boolean).join(" · "),at:+w.notesAt,...q(w.notesBy)});
      if(w.sentAt&&+w.sentAt>corte)out.push({id:`ws-${cid}-${mes}-${w.sentAt}`,cid,tipo:"idea",donde:"Contenidos del próximo mes",vista:"wish",mes,titulo:`Terminó su ficha de ideas para ${mesN(mes)}`,texto:`${(w.items||[]).filter(Boolean).length} ideas en total.`,at:+w.sentAt,...q(w.sentBy||w.by)})})}catch(e){}
    try{const s=await S.db.collection(`clients/${cid}/posts`).get();s.docs.forEach(d=>{const p=d.data()||{};(Array.isArray(p.changeLog)?p.changeLog:[]).forEach(h=>{if(!h||!(+h.at>corte)||(S.me&&h.by===S.me.id))return;out.push({id:`c-${cid}-${d.id}-${h.at}`,cid,tipo:"post",donde:"Parrilla",vista:"posts",ref:d.id,titulo:`Pidió cambios en «${String(p.title||"un post").slice(0,90)}»`,texto:String(h.txt||""),at:+h.at,quien:"Alguien de la marca"})})})}catch(e){}
    try{const s=await S.db.collection(`clients/${cid}/lposts`).get();s.docs.forEach(d=>{const p=d.data()||{};if(p.status!=="changes"||!p.comment||!(+p.decidedAt>corte)||(S.me&&p.decidedBy===S.me.id))return;out.push({id:`l-${cid}-${d.id}-${p.decidedAt}`,cid,tipo:"linkedin",donde:"Perfiles de LinkedIn",vista:"people",titulo:`Pidió cambios en el post de LinkedIn «${String(p.title||"").slice(0,80)}»`,texto:String(p.comment),at:+p.decidedAt,quien:"Alguien de la marca"})})}catch(e){}
    try{const d=await S.db.doc(`clients/${cid}/docs/howwork`).get();const h=d.exists?d.data():null;if(h&&h.voiceReq&&h.voiceReq.text&&+h.voiceReq.at>corte&&h.by!==yo)out.push({id:`h-${cid}-${h.voiceReq.at}`,cid,tipo:"ficha",donde:"Así trabajamos con su marca",vista:"wish",titulo:"Pidió cambiar el idioma o el trato",texto:String(h.voiceReq.text),at:+h.voiceReq.at,hecho:!!h.voiceReq.done,...q(h.by)})}catch(e){}
    try{const s=await S.rawdb.collection(`office/${cid}/tasks`).get();s.docs.forEach(d=>{const t=d.data()||{};if(t.st!=="cambios"||!t.fb||!(+t.ua>corte)||t.by===yo)return;out.push({id:`o-${cid}-${d.id}-${t.ua}`,cid,tipo:"oficina",donde:"Oficina",vista:"office",titulo:"Pidió cambios en una entrega",texto:String(t.fb),at:+t.ua,...q(t.by)})})}catch(e){}
  }
  let le={};try{const d=await S.rawdb.doc("control/leidas").get();le=d.exists?d.data():{}}catch(e){try{le=JSON.parse(localStorage.getItem("bl-bandeja-leidas")||"{}")}catch(x){}}
  return {at:Date.now(),comentarios:out.sort((a,z)=>z.at-a.at),leidas:le,local:true};
}
async function cargar(force){
  if(BQ.busy||(!force&&BQ.data&&Date.now()-BQ.at<60e3))return;BQ.busy=true;BQ.err="";if(S.view==="bandeja")render();
  try{BQ.data=await api("comentarios")}catch(e){try{BQ.data=await local()}catch(x){BQ.err="No se pudo cargar la bandeja. Vuelve a intentarlo en un momento."}}
  BQ.at=Date.now();BQ.busy=false;if(S.view==="bandeja")render();
}
async function leer(ids){ids=ids.filter(id=>!leidas()[id]);if(!ids.length)return;const L=BQ.data.leidas=BQ.data.leidas||{};ids.forEach(id=>L[id]=Date.now());render();
  if(BQ.data.local){try{localStorage.setItem("bl-bandeja-leidas",JSON.stringify(L))}catch(e){}try{await S.rawdb.doc("control/leidas").set(L)}catch(e){}return}
  try{await api("leer",{ids})}catch(e){}}

const brand=cid=>(S.clients||[]).find(k=>k.id===cid)||{id:cid,name:cid};
const logo=(k,dark)=>{const u=dark?(k.logoOnDark||k.logoUrl||k.logo):(k.logoUrl||k.logo||k.logoOnDark);return u?`<img class="bq-lo" src="${E(u)}" alt="${E(k.name)}" loading="lazy">`:`<span class="bq-av" style="--bc:${E(k.color||"#ff7a1a")}">${E(String(k.name||"?").slice(0,1))}</span>`};

function card(x){const n=esNueva(x);
  return `<article class="bq-it${n?" new":""}"><span class="bq-ic t-${E(x.tipo)}">${tIc(x.tipo)}</span><div class="bq-b">
   <div class="bq-m"><span class="bq-ch">${E(x.donde||"")}</span><span>${E(x.quien||"")}</span><span>· ${E(hace(x.at))}</span>${n?`<span class="bq-new">Nuevo</span>`:""}${x.hecho?`<span class="bq-ok">✓ Ya atendido</span>`:""}</div>
   <b class="bq-t">${E(x.titulo||"")}</b>${x.texto?`<p class="bq-q">${E(x.texto)}</p>`:""}
   <div class="bq-a"><button class="btn sm" data-act="bqOpen" data-id="${E(x.id)}">Abrir donde lo escribió</button>${n?`<button class="btn sm ghost" data-act="bqRead" data-id="${E(x.id)}">Marcar como leído</button>`:""}</div></div></article>`}

function viewBandeja(c){
  css();if(!adm())return typeof emptyBox==="function"?emptyBox("Solo para la dirección","Esta bandeja la ve la dirección de Brandloop."):"";
  if(!BQ.data&&!BQ.busy)cargar();
  const all=((BQ.data&&BQ.data.comentarios)||[]).filter(x=>!BQ.tipo||x.tipo===BQ.tipo);
  const L=BQ.marca?all.filter(x=>x.cid===BQ.marca):all;const nuevas=l=>l.filter(esNueva).length;
  const by={};all.forEach(x=>(by[x.cid]=by[x.cid]||[]).push(x));
  const ids=Object.keys(by).sort((a,z)=>nuevas(by[z])-nuevas(by[a])||brand(a).name.localeCompare(brand(z).name,"es"));
  const nN=nuevas(all),tot=(BQ.data&&BQ.data.comentarios||[]).length;
  const head=`<section class="tb-hero rise bq-hero"><div class="tb-hl"><div class="bq-big"><b>${nN}</b><span>${nN===1?"comentario nuevo":"comentarios nuevos"}</span></div></div>
   <div class="tb-hm"><span class="tb-ey">Comentarios de las marcas</span><p class="tb-lead">Todo lo que tus marcas escriben dentro de Brandloop, separado por marca y en orden de llegada.</p>
   <p class="tb-note">Ideas para el contenido del mes siguiente, cambios que piden en posts de la parrilla o de LinkedIn, en entregas de la oficina y en «Así trabajamos». Es la misma bandeja de la pestaña Comentarios de Brandloop Control en tu celular: lo que marques como leído aquí, queda leído allá.</p></div>
   ${window.TB&&TB.tiles?`<div class="tb-hr">${TB.tiles([["Marcas que escribieron",String(Object.keys(by).length),"últimos 60 días"],["Ideas del próximo mes",String((BQ.data&&BQ.data.comentarios||[]).filter(x=>x.tipo==="idea"&&!/^ws-/.test(x.id)).length),""],["Cambios pedidos",String((BQ.data&&BQ.data.comentarios||[]).filter(x=>x.tipo!=="idea").length),"posts, LinkedIn y oficina"],["En total",String(tot),""]])}</div>`:""}</section>`;
  const tabs=`<div class="bq-tabs" role="tablist" aria-label="Marca"><button role="tab" data-act="bqMarca" data-v="" aria-selected="${!BQ.marca}"><span>Todas</span><b>${nN||all.length}</b></button>${ids.map(id=>{const k=brand(id),n=nuevas(by[id]);const hasL=!!(k.logoUrl||k.logo||k.logoOnDark);return `<button role="tab" data-act="bqMarca" data-v="${E(id)}" aria-selected="${BQ.marca===id}" aria-label="${E(k.name)}" title="${E(k.name)}">${hasL?logo(k):`<span>${E(k.name)}</span>`}<b class="${n?"n":""}">${n||by[id].length}</b></button>`}).join("")}</div>
   <div class="filters bq-f" role="group" aria-label="Tipo de comentario"><button data-act="bqTipo" data-v="" aria-pressed="${!BQ.tipo}">Todo</button>${TIPOS.map(([k,l])=>`<button data-act="bqTipo" data-v="${k}" aria-pressed="${BQ.tipo===k}">${E(l)}</button>`).join("")}<span class="spacer"></span><button class="bq-btn" data-act="bqReload" ${BQ.busy?"disabled":""}>${BQ.busy?"Actualizando…":"Actualizar"}</button>${nuevas(L)?`<button class="bq-btn on" data-act="bqReadAll">Marcar ${BQ.marca?"esta marca":"todo"} como leído</button>`:""}</div>`;
  let list;
  if(!BQ.data)list=`<section class="box"><div class="thinkrow thinking">${typeof loopSvg==="function"?loopSvg():""} Juntando lo que escribieron tus marcas…</div></section>`;
  else if(!L.length)list=`<section class="box"><p class="tb-empty">${BQ.tipo||BQ.marca?"No hay comentarios con este filtro.":"Ninguna marca ha escrito en Brandloop en los últimos 60 días. Cuando una deje una idea o pida un cambio, aparece aquí y te llega al celular."}</p></section>`;
  else{const grupos=BQ.marca?[BQ.marca]:ids;list=grupos.map(id=>{const l=(BQ.marca?L:by[id]||[]);if(!l.length)return "";const k=brand(id),n=nuevas(l);
    return `<section class="box rise bq-g"><div class="tb-phd"><span class="bq-lg">${logo(k,true)}</span><div class="t"><h2>${E(k.name)}</h2><p>${l.length} ${l.length===1?"comentario":"comentarios"}${n?` · <b class="bq-nn">${n} ${n===1?"nuevo":"nuevos"}</b>`:""}</p></div></div><div class="bq-list">${l.map(card).join("")}</div></section>`}).join("")}
  return `<section class="greet"><div class="hello"><h1>Comentarios de las marcas</h1><p class="sub">Lo que escriben tus clientes, en un solo lugar.</p></div></section>
   <div class="tb" style="display:flex;flex-direction:column;gap:18px">${BQ.err?`<p class="tb-empty">${E(BQ.err)}</p>`:""}${head}${tabs}${list}</div>`;
}
window.viewBandeja=viewBandeja;window.BQ_LOAD=cargar;window.BQ_DATA=()=>BQ.data;

const ACT={
 bqMarca:b=>{BQ.marca=b.dataset.v||"";render()},
 bqTipo:b=>{BQ.tipo=b.dataset.v||"";render()},
 bqReload:()=>cargar(true),
 bqRead:b=>leer([b.dataset.id]),
 bqReadAll:()=>{const l=((BQ.data&&BQ.data.comentarios)||[]).filter(x=>(!BQ.marca||x.cid===BQ.marca)&&(!BQ.tipo||x.tipo===BQ.tipo));leer(l.map(x=>x.id))},
 bqOpen:b=>{const x=((BQ.data&&BQ.data.comentarios)||[]).find(y=>y.id===b.dataset.id);if(!x)return;leer([x.id]);
   if(x.cid!==S.cid&&typeof selectClient==="function")selectClient(x.cid);if(x.mes)S.wishMonth=x.mes;S.view=x.vista||"home";S.menu=false;
   try{history.pushState({bl:S.view},"","#"+S.view)}catch(e){}render();window.scrollTo({top:0})}
};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-act]");if(!b||!ACT[b.dataset.act])return;e.preventDefault();e.stopImmediatePropagation();ACT[b.dataset.act](b)},true);

let cssOn=false;function css(){if(cssOn)return;cssOn=true;const s=document.createElement("style");s.textContent=`
.bq-hero{grid-template-columns:200px minmax(0,1.3fr) minmax(260px,1fr)}
.bq-big{display:grid;place-items:center;width:168px;height:168px;border-radius:50%;background:radial-gradient(circle at 50% 40%,rgba(255,122,26,.28),rgba(255,122,26,.04) 70%);border:1px solid rgba(255,122,26,.35);box-shadow:0 0 40px -10px rgba(255,122,26,.6) inset;text-align:center}
.bq-big b{display:block;font:700 56px/1 var(--display);letter-spacing:-.04em;color:#fff}.bq-big span{display:block;font-size:12.5px;color:#8d94a1;max-width:110px;margin:4px auto 0}
.bq-tabs{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:thin}
.bq-tabs button{flex:none;display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 14px var(--body);cursor:pointer;transition:border-color .2s,transform .2s cubic-bezier(.22,1,.36,1)}
.bq-tabs button:hover{transform:translateY(-1px);border-color:rgba(255,122,26,.5)}
.bq-tabs button[aria-selected="true"]{border-color:#ff7a1a;box-shadow:0 0 0 1px rgba(255,122,26,.35) inset,0 10px 26px -14px rgba(255,122,26,.8)}
.bq-tabs b{min-width:24px;padding:2px 8px;border-radius:999px;background:var(--line);font-size:12.5px;text-align:center}.bq-tabs b.n{background:#ff7a1a;color:#1b0d04}
.bq-f{flex-wrap:wrap;align-items:center}
.bq-btn{padding:8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:600 13.5px var(--body);cursor:pointer}.bq-btn:hover{border-color:#ff7a1a}.bq-btn.on{background:#ff7a1a;border-color:#ff7a1a;color:#1b0d04}.bq-btn[disabled]{opacity:.6;cursor:default}
.bq-lo{display:block;width:auto;height:26px;max-width:90px;object-fit:contain}.bq-lg .bq-lo{height:40px;max-width:120px}
.bq-av{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:var(--bc);color:#fff;font:700 13px var(--display)}.bq-lg .bq-av{width:44px;height:44px;border-radius:14px;font-size:18px}
.bq-lg{flex:none;display:grid;place-items:center;min-width:48px;height:48px}
.bq-nn{color:#ffa65a}
.bq-list{display:flex;flex-direction:column;gap:12px}
.bq-it{display:flex;gap:14px;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08);transition:border-color .2s}
.bq-it.new{border-color:rgba(255,122,26,.45);background:linear-gradient(160deg,rgba(255,122,26,.1),rgba(255,255,255,.02))}
.bq-ic{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:13px;background:rgba(255,255,255,.06);color:#ffb782}.bq-ic svg{width:22px;height:22px}
.bq-ic.t-post{color:#8fc3ff}.bq-ic.t-linkedin{color:#7fb5ff}.bq-ic.t-oficina{color:#b9a3ff}.bq-ic.t-ficha{color:#9ee6b8}
.bq-b{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.bq-m{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;font-size:12.5px;color:#8d94a1}
.bq-ch{padding:3px 10px;border-radius:999px;background:rgba(255,122,26,.12);border:1px solid rgba(255,122,26,.3);color:#ffc89c;font-weight:600}
.bq-new{padding:2px 8px;border-radius:999px;background:#ff7a1a;color:#1b0d04;font-weight:700}.bq-ok{color:#7fd8a0;font-weight:600}
.bq-t{font:600 15.5px/1.35 var(--body);color:#fff}
.bq-q{margin:0;padding:10px 14px;border-left:3px solid #ff7a1a;border-radius:0 12px 12px 0;background:rgba(255,255,255,.04);color:rgba(238,240,244,.9);font-size:14.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
.bq-a{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}
@media (max-width:1100px){.bq-hero{grid-template-columns:180px minmax(0,1fr)}}
@media (max-width:640px){.bq-hero{grid-template-columns:1fr}.bq-it{padding:14px}.bq-ic{width:36px;height:36px}}
@media (prefers-reduced-motion:reduce){.bq-tabs button{transition:none}}`;document.head.appendChild(s)}
})();
