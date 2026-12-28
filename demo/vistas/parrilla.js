/* Brandloop · Parrilla y calendario
   - Calendario del mes: solo el calendario, a todo lo ancho, con la miniatura de cada pieza.
     Tocar cualquier pieza (programada o ya publicada) abre la pieza dentro de Brandloop.
   - Parrilla diaria: al entrar se arma con la misma pantalla de carga del Inicio (tarjetas que se reparten)
     y arriba giran las piezas del mes alrededor de una luz. Tocar una pieza la abre.
   - Visor de piezas: diseño grande, láminas, copy por red, métricas si ya salió y aprobar o pedir cambios.
   Depende de globales de app/index.html: S, A, render, client, esc, ic, chVar, chIco, STATUS, dzOf, postV, dims,
   kindOf, monthLabel, smHead, todayStr, pad, dowIx, DOW, normDay, pLangs, LANG_SH, planDistribute, calIc, dShort, chLabel. */
(function(){
"use strict";
const E=s=>typeof esc==="function"?esc(s):String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const SV=(d,w)=>`<svg viewBox="0 0 24 24" width="${w||18}" height="${w||18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={x:SV('<path d="M18 6 6 18M6 6l12 12"/>'),l:SV('<path d="m15 18-6-6 6-6"/>'),r:SV('<path d="m9 18 6-6-6-6"/>'),
  ext:SV('<path d="M7 17 17 7M8 7h9v9"/>',15),check:SV('<path d="M20 6 9 17l-5-5"/>',16),grid:SV('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',15),
  multi:SV('<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',14),play:SV('<path d="m7 4 13 8-13 8z" fill="currentColor"/>',13)};
const NK={Instagram:"ig",Facebook:"fb",LinkedIn:"li",TikTok:"tt"},KN={ig:"Instagram",fb:"Facebook",li:"LinkedIn",tt:"TikTok"};
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const pd=s=>{const [y,m,d]=String(s||"").slice(0,10).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
const fLong=s=>{if(!s)return "Sin fecha";const d=pd(s);return `${DIAS[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()]}`};
const fShort=s=>{if(!s)return "Sin fecha";const d=pd(s);return `${d.getDate()} ${MES[d.getMonth()].slice(0,3)}`};
const nf=n=>Number(n||0).toLocaleString("es-GT");
const netsOf=p=>{const v=(p.variants||[]).map(x=>x&&x.network).filter(Boolean);const n=v.length?v:[p.channel];return [...new Set(n.filter(Boolean))]};
const icoNet=n=>{try{return typeof chIco==="function"?chIco(n):""}catch(e){return ""}};
const copyFor=(p,n)=>{const v=(p.variants||[]).find(x=>x&&x.network===n&&x.copy)||(p.variants||[]).find(x=>x&&x.copy);return {copy:v?v.copy:(p.caption||""),tags:v?(v.hashtags||[]):(p.hashtags||[])}};
function designOf(p){try{const c=client();return c&&typeof dzOf==="function"?dzOf(p,c):null}catch(e){return null}}
function sizeOf(p){if(Array.isArray(p.uploads)&&p.uploads.length)return [1080,1350,p.uploads.length];const D=designOf(p);if(D)return [D.w||1080,D.h||1350,(D.slides||[]).length||1];let wh=[1080,1350];try{wh=dims(p)}catch(e){}return [wh[0],wh[1],1]}
/* lámina de la pieza dentro de una caja de proporción fija */
function art(p,i,ratio,cls){const [W,H]=sizeOf(p);const D=designOf(p);
  const up=Array.isArray(p.uploads)?p.uploads.filter(u=>/^https:\/\//.test(String(u))):[];
  if(up.length){const u=up[Math.min(i||0,up.length-1)];return `<div class="pl-box ${cls||""}" style="aspect-ratio:1/${ratio||1.25}">${/\.(mp4|mov|webm)(\?|$)/i.test(u)?`<video class="pl-cv" src="${E(u)}" muted playsinline preload="metadata"></video>`:`<img class="pl-cv pl-upimg" src="${E(u)}" alt="" loading="lazy">`}</div>`}
  const inner=D?`<div class="dz pl-dz" data-pid="${E(p.id)}" data-slide="${i||0}" style="--dw:${W};--dh:${H}"></div>`
    :p.video&&/^https:\/\//.test(p.video)?`<video class="pl-cv" src="${E(p.video)}" muted playsinline preload="metadata"></video>`
    :`<canvas class="pv pl-cv" data-pid="${E(p.id)}" data-slide="${i||0}"></canvas>`;
  return `<div class="pl-box ${cls||""}" style="aspect-ratio:1/${ratio||1.25}">${inner}</div>`}

window.BL_piezaArt=art;/* la usa «Comparar posts» para escoger desde la parrilla */

/* ============ elementos del mes ============ */
/* lo publicado de verdad en las redes de la marca (app/data/redes/{marca}.json, lo lee social.js): con su portada real */
function realGroups(month,net){const R=window.BL_REAL;const c=typeof client==="function"?client():null;if(!R||!c)return [];
  return R.posts(c).filter(p=>String(p.date).startsWith(month)).map(p=>{const n=p.rnets||{};const nets=[n.ig?"Instagram":null,n.fb?"Facebook":null,n.li?"LinkedIn":null].filter(Boolean);const m={};
    nets.forEach(x=>{const v=R.byNet(p,x);const o={};["likes","comments","shares"].forEach(k=>{if(v[k]!=null)o[k]=v[k]});m[x]=o});
    return {k:"r:"+p.id,d:p.date,text:(p.variants[0]||{}).copy||p.title,title:p.title,url:(n.ig||{}).url||"",nets,m,img:p.rimg,time:p.time||"",real:true}}).filter(g=>g.nets.length&&(net==="all"||g.nets.includes(net)))}
const realDays=()=>{const R=window.BL_REAL;const c=typeof client==="function"?client():null;return new Set(R&&c?R.posts(c).map(p=>p.date):[])};
/* una pieza de Brandloop ya publicada el mismo día que una publicación real es la misma: queda la real, con su portada */
const notDupe=(p,rd)=>!(p.status==="published"&&rd.has(p.date));
const fakeOrg=x=>/not ?your ?real|real ?numbers|uh-?oh/i.test(String(x.id||"")+" "+String(x.text||""));
function orgGroups(month,net){const NKl={Instagram:"ig",Facebook:"fb",LinkedIn:"li"};
  const ps=(S.posts||[]).filter(p=>p.date&&p.date.startsWith(month));
  const og={};(S.organic||[]).filter(x=>x.kind==="post"&&!fakeOrg(x)&&String(x.date||"").startsWith(month)&&KN[x.net]&&(net==="all"||NKl[net]===x.net)).forEach(x=>{const d=String(x.date).slice(0,10);const key=d+"|"+String(x.text||"").slice(0,60).toLowerCase().replace(/\s+/g," ");
    const g=og[key]||(og[key]={k:"o:"+key,d,text:x.text||"",url:x.url||"",nets:[],m:{},postId:x.postId||null,time:String(x.date).slice(11,16)});g.nets.push(KN[x.net]);if(x.url&&!g.url)g.url=x.url;if(x.m)g.m[KN[x.net]]=x.m});
  const rg=realGroups(month,net);const rd=new Set(rg.map(g=>g.d));
  return [...rg,...Object.values(og).filter(g=>!rd.has(g.d)&&!ps.some(p=>p.status==="published"&&p.date===g.d&&g.nets.includes(p.channel)))]}
let LIST=[];/* lo que el visor puede recorrer con las flechas */
const itemOf=k=>LIST.find(x=>x.k===k);
let SPINX=[];/* lo que gira en el Inicio, para que el visor lo encuentre aunque la parrilla muestre otro mes */
function setList(arr){LIST=SPINX.length?[...arr,...SPINX.filter(x=>!arr.some(y=>y.k===x.k))]:arr}
/* Lu (22 dic, 8:43 AM): «dentro del app sí quiero que siga girando los posts… tal vez en el dashboard principal».
   El Inicio pide aquí las portadas del mes: piezas de Brandloop y lo ya publicado de verdad, de cada carrusel solo la portada. */
function spinCover(p){const up=Array.isArray(p.uploads)?p.uploads.filter(u=>/^https:\/\//.test(String(u))&&!/\.(mp4|mov|webm)(\?|$)/i.test(String(u))):[];return up[0]||""}
window.blSpin=function(){try{const t=new Date(),m0=S.month||`${t.getFullYear()}-${pad(t.getMonth()+1)}`;
  const prev=k=>{const [y,m]=k.split("-").map(Number);const d=new Date(y,m-2,1);return `${d.getFullYear()}-${pad(d.getMonth()+1)}`};
  const take=m=>{const rd=realDays();const ps=(S.posts||[]).filter(p=>!p.campaign&&notDupe(p,rd)&&String(p.date||"").slice(0,7)===m);let og=[];try{og=orgGroups(m,"all")}catch(e){og=[]}
    return [...ps.map(p=>({k:"p:"+p.id,p,d:p.date||""})),...og.map(g=>({k:g.k,g,d:g.d||""}))]};
  let L=take(m0);if(L.length<6)L=[...L,...take(prev(m0))];
  L=L.sort((a,b)=>String(b.d).localeCompare(String(a.d))).slice(0,12);SPINX=L.map(x=>x.p?{k:x.k,p:x.p}:{k:x.k,g:x.g});
  return L.map(x=>x.p?{k:x.k,pid:x.p.id,img:spinCover(x.p),title:x.p.title||"Pieza",nets:netsOf(x.p).map(n=>NK[n]).filter(Boolean),st:x.p.status||"draft",d:x.d}
    :{k:x.k,img:x.g.img||"",title:x.g.title||String(x.g.text||"Publicación").slice(0,60),nets:(x.g.nets||[]).map(n=>NK[n]).filter(Boolean),st:"published",d:x.d,real:true})}catch(e){console.warn("blSpin",e);return []}};
window.blSpinOpen=function(k){if(!SPINX.some(x=>x.k===k))return;S.view="posts";if(S.postView==="feed")S.postView="cards";S.bellOpen=false;try{history.pushState({bl:"posts"},"","#posts")}catch(e){}render();
  setTimeout(()=>{A.plOpen({dataset:{k}})},60)};

/* ============ visor de una pieza ============ */
function orgFor(p){const o=(S.organic||[]).filter(x=>x.kind==="post"&&(x.postId===p.id||(p.status==="published"&&String(x.date||"").slice(0,10)===p.date&&netsOf(p).includes(KN[x.net]))));const m={};let url="";o.forEach(x=>{if(x.m)m[KN[x.net]]=x.m;if(!url&&x.url)url=x.url});return {m,url}}
const realUrl=u=>/^https:\/\/[^\s"'<>]+$/.test(String(u||""))&&!/example/.test(u)?u:"";
function metricsHTML(m){if(!m)return "";const R=[["reach","Alcance"],["likes","Me gusta"],["comments","Comentarios"],["saves","Guardados"],["shares","Compartidos"]];const v=R.filter(([k])=>m[k]!=null&&m[k]!==0);if(!v.length)return "";
  return `<div class="pl-met">${v.map(([k,l])=>`<div><b>${nf(m[k])}</b><span>${l}</span></div>`).join("")}</div>`}
function viewer(){const V=S.plV;if(!V)return "";const it=itemOf(V.k);if(!it){S.plV=null;return ""}const idx=LIST.indexOf(it),n=LIST.length;const c=client();
  const nav=`${n>1?`<button type="button" class="pl-vn l" data-act="plStep" data-n="-1" aria-label="Pieza anterior" ${idx>0?"":"disabled"}>${I.l}</button><button type="button" class="pl-vn r" data-act="plStep" data-n="1" aria-label="Pieza siguiente" ${idx<n-1?"":"disabled"}>${I.r}</button>`:""}`;
  let left="",right="";
  if(it.p){const p=(typeof postV==="function"?postV(it.p.id):null)||it.p;const nets=netsOf(p);const net=nets.includes(V.net)?V.net:nets[0];const [W,H,ns]=sizeOf(p);const sl=Math.max(0,Math.min(V.slide||0,ns-1));
    const {copy,tags}=copyFor(p,net);const O=orgFor(p);const url=realUrl(O.url);const w=S.canWrite;const st=p.status||"draft";
    left=`<div class="pl-vart" style="--ar:${(W/H).toFixed(4)}">${art(p,sl,H/W,"big")}${ns>1?`<button type="button" class="pl-sn l" data-act="plSlide" data-n="-1" aria-label="Lámina anterior" ${sl?"":"disabled"}>${I.l}</button><button type="button" class="pl-sn r" data-act="plSlide" data-n="1" aria-label="Lámina siguiente" ${sl<ns-1?"":"disabled"}>${I.r}</button><div class="pl-dots">${Array.from({length:ns},(_,i)=>`<i class="${i===sl?"on":""}"></i>`).join("")}</div>`:""}</div>`;
    right=`<span class="pl-eb">${E(fLong(p.date))}${p.time?" · "+E(p.time):""}</span><h2>${E(p.title||"Pieza sin título")}</h2>
      <div class="pl-meta"><span class="pl-st st-${E(st)}"><i></i>${E((typeof STATUS==="object"&&STATUS[st])||st)}</span><span>${E(p.format||"Post")}${ns>1?` · ${ns} láminas`:""}</span></div>
      <div class="pl-nets" role="tablist" aria-label="Red">${nets.map(x=>`<button type="button" role="tab" aria-selected="${x===net}" data-act="plNet" data-v="${E(x)}" style="${typeof chVar==="function"?chVar(x):""}">${icoNet(x)}<span>${E(x)}</span></button>`).join("")}</div>
      <div class="pl-copy"><span class="pl-lbl">Texto para ${E(net)}</span><p>${E(copy||"Esta pieza todavía no tiene texto.").replace(/\n/g,"<br>")}</p>${tags.length?`<p class="pl-tags">${E(tags.join(" "))}</p>`:""}</div>
      ${st==="published"?metricsHTML(O.m[net]||Object.values(O.m)[0]):""}
      <div class="pl-acts">${w&&st!=="approved"&&st!=="published"?`<button class="pl-b pri" data-act="status" data-id="${E(p.id)}" data-s="approved">${I.check} Aprobar</button>`:""}
        ${w&&st!=="published"?`<button class="pl-b" data-act="plChange" data-id="${E(p.id)}">Pedir cambios</button>`:""}
        <button class="pl-b ghost" data-act="plCard" data-id="${E(p.id)}">${I.grid} Ver en la parrilla</button>
        ${url?`<a class="pl-b ghost" href="${E(url)}" target="_blank" rel="noopener">Ver publicación ${I.ext}</a>`:""}</div>`;
  }else{const g=it.g;const net=g.nets.includes(V.net)?V.net:g.nets[0];const url=realUrl(g.url);
    left=g.img?`<div class="pl-vart" style="--ar:.8"><div class="pl-box" style="aspect-ratio:1/1.25"><img class="pl-cv" src="${E(g.img)}" alt="${E(g.title||"Publicación")}"></div></div>`:`<div class="pl-vtxt" style="${typeof chVar==="function"?chVar(net):""}"><span class="pl-vtn">${icoNet(net)} ${E(c?c.name:"")}</span><p>${E(String(g.text||"Publicación sin texto").slice(0,600))}</p><span class="pl-vtf">Ya salió en ${E(g.nets.join(" y "))}</span></div>`;
    right=`<span class="pl-eb">${E(fLong(g.d))}${g.time&&g.time!=="00:00"?" · "+E(g.time):""}</span><h2>${g.title?E(g.title):E(String(g.text||"Publicación").replace(/\s+/g," ").slice(0,80))+(String(g.text||"").length>80?"…":"")}</h2>
      <div class="pl-meta"><span class="pl-st st-published"><i></i>Publicado</span><span>Leído de ${E(g.nets.join(" y "))}</span></div>
      ${g.nets.length>1?`<div class="pl-nets" role="tablist" aria-label="Red">${g.nets.map(x=>`<button type="button" role="tab" aria-selected="${x===net}" data-act="plNet" data-v="${E(x)}" style="${typeof chVar==="function"?chVar(x):""}">${icoNet(x)}<span>${E(x)}</span></button>`).join("")}</div>`:""}
      ${metricsHTML(g.m[net])}
      ${g.img?`<div class="pl-copy"><span class="pl-lbl">Texto publicado</span><p>${E(g.text||"").replace(/\n/g,"<br>")}</p></div>`:`<p class="pl-note">Esta publicación salió directo en la red; Brandloop no guarda su diseño, solo el texto y los números.</p>`}
      <div class="pl-acts">${url?`<a class="pl-b pri" href="${E(url)}" target="_blank" rel="noopener">Ver en ${E(net)} ${I.ext}</a>`:""}</div>`}
  return `<div class="pl-v" role="dialog" aria-modal="true" aria-label="Pieza del calendario" data-plv>
    <div class="pl-vin"><div class="pl-vtop"><span class="pl-cnt">${idx+1} de ${n}</span><button type="button" class="pl-x" data-act="plClose" aria-label="Cerrar">${I.x}</button></div>
     <div class="pl-vg"><div class="pl-vl">${left}</div><aside class="pl-vr">${right}</aside></div>${nav}</div></div>`}

/* ============ 1. CALENDARIO DEL MES ============ */
function calCell(p){const nets=netsOf(p);const st=p.status||"draft";
  return `<button type="button" class="pl-ce st-${E(st)}" data-act="plOpen" data-k="p:${E(p.id)}" style="${typeof chVar==="function"?chVar(nets[0]):""}" title="${E(p.title||"")}">
   <span class="pl-th">${art(p,0,1.25,"mini")}</span><span class="pl-ct">${p.time?`<b>${E(p.time)}</b>`:""}<span>${E(p.title||"Pieza")}</span><span class="pl-cn">${nets.map(n=>`<i class="dot" style="${typeof chVar==="function"?chVar(n):""}"></i>`).join("")}<em>${E((typeof STATUS==="object"&&STATUS[st])||"")}</em></span></span></button>`}
function orgCell(g){return `<button type="button" class="pl-ce pub" data-act="plOpen" data-k="${E(g.k)}" style="${typeof chVar==="function"?chVar(g.nets[0]):""}" title="${E(g.title||g.text)}">
   ${g.img?`<span class="pl-th"><span class="pl-box" style="aspect-ratio:1/1.25"><img class="pl-cv" src="${E(g.img)}" alt="" loading="lazy"></span></span>`:`<span class="pl-th pl-thx">${icoNet(g.nets[0])}</span>`}<span class="pl-ct"><span>${E(String(g.title||g.text||"Publicación").replace(/\s+/g," ").slice(0,70))}</span><span class="pl-cn">${g.nets.map(n=>`<i class="dot" style="${typeof chVar==="function"?chVar(n):""}"></i>`).join("")}<em>Publicado</em></span></span></button>`}
const _viewCal=typeof viewCal==="function"?viewCal:null;
/* Lu (22 dic): el calendario sigue su pin (1103593083722873970): a la izquierda la semana por horas con cada
   publicación como tarjeta blanca (raya del color de su red, portada real y redes), a la derecha un panel del color
   de la marca con buscador, el mes en pequeño con puntos por día y abajo la tarjeta blanca del día elegido. */
const pds=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return pds(d)};
const monOf=s=>{const d=pd(s);d.setDate(d.getDate()-((d.getDay()+6)%7));return pds(d)};
const MS=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const DCORTO=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"],DLARGO=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
function monthItems(month,net){const onN=p=>net==="all"||p.channel===net||(p.variants||[]).some(v=>v.network===net);
  const rdC=realDays();const ps=(S.posts||[]).filter(p=>p.date&&p.date.startsWith(month)&&onN(p)&&notDupe(p,rdC));
  let gs=[];try{gs=orgGroups(month,net)}catch(e){gs=[]}
  return {ps,gs,items:[...gs.map(g=>({k:g.k,g,d:g.d,t:g.time||"",nets:g.nets,title:String(g.title||g.text||"Publicación").replace(/\s+/g," ")})),
    ...ps.map(p=>({k:"p:"+p.id,p,d:p.date,t:p.time||"",nets:netsOf(p),title:p.title||"Pieza"}))]}}
const tSort=(a,b)=>(a.d+(a.t||"99")).localeCompare(b.d+(b.t||"99"));
const stOf=x=>x.p?(x.p.status||"draft"):"published";
const stTxt=x=>x.g?"Publicado":((typeof STATUS==="object"&&STATUS[stOf(x)])||"");
function cwCover(x,cls){if(x.g)return x.g.img?`<span class="${cls}"><img src="${E(x.g.img)}" alt="" loading="lazy"></span>`:`<span class="${cls} cw-cvx" style="${typeof chVar==="function"?chVar(x.nets[0]):""}">${icoNet(x.nets[0])}</span>`;
  return `<span class="${cls}">${art(x.p,0,1.25,"mini")}</span>`}
const cwNets=x=>`<span class="cw-nets">${x.nets.map(n=>`<span class="cw-net" style="${typeof chVar==="function"?chVar(n):""}" title="${E(n)}">${icoNet(n)}</span>`).join("")}</span>`;
function cwCard(x,i){return `<button type="button" class="cw-card st-${E(stOf(x))}" data-act="plOpen" data-k="${E(x.k)}" style="${typeof chVar==="function"?chVar(x.nets[0]):""};--i:${i}" title="${E(x.title)}">
   <i class="cw-dash"></i><span class="cw-cr">${cwCover(x,"cw-cv")}<span class="cw-tt">${E(cut0(x.title,60))}</span></span>
   <span class="cw-ft">${cwNets(x)}<em>${x.t?E(x.t)+" · ":""}${E(stTxt(x))}</em></span></button>`}
const cut0=(s,n)=>{s=String(s||"");return s.length>n?s.slice(0,n-1).trim()+"…":s};
function cwRow(x){return `<button type="button" class="cw-li" data-act="plOpen" data-k="${E(x.k)}" style="${typeof chVar==="function"?chVar(x.nets[0]):""}">${cwCover(x,"cw-lcv")}
   <span class="cw-lt"><b>${E(cut0(x.title,64))}</b><span>${x.t?E(x.t)+" · ":""}${x.d!==S.calSel?E(fShort(x.d))+" · ":""}${E(stTxt(x))}</span></span>${cwNets(x)}</button>`}
window.viewCal=viewCal=function(c){try{
  const t=todayStr();const net=S.calNet||"all";
  if(!S.calSel||String(S.calSel).slice(0,7)!==S.month)S.calSel=t.startsWith(S.month)?t:null;
  const cur=monthItems(S.month,net);
  if(!S.calSel){const f=cur.items.slice().sort(tSort)[0];S.calSel=f?f.d:`${S.month}-01`}
  const sel=S.calSel,wk0=monOf(sel),wkD=Array.from({length:7},(_,i)=>addD(wk0,i));
  const months=[...new Set(wkD.map(d=>d.slice(0,7)))];const pool={};pool[S.month]=cur.items;months.forEach(m=>{if(!pool[m])pool[m]=monthItems(m,net).items});
  const inWk=[].concat(...months.map(m=>pool[m])).filter(x=>wkD.includes(x.d)).sort(tSort);
  const hOf=x=>{const h=parseInt(String(x.t||"").slice(0,2),10);return isNaN(h)?null:h};
  const hrs=inWk.map(hOf).filter(h=>h!=null);const now=new Date(),nowH=now.getHours();
  let h0=hrs.length?Math.max(0,Math.min(...hrs)-1):9,h1=hrs.length?Math.min(23,Math.max(...hrs)+1):16;
  if(wkD.includes(t)){h0=Math.min(h0,Math.max(0,nowH-1));h1=Math.max(h1,Math.min(23,nowH+1))}
  while(h1-h0<5){if(h1<23)h1++;else h0--}
  const noT=inWk.filter(x=>hOf(x)==null);let k=0;
  const head=`<div class="cw-gh"><span class="cw-corner" aria-hidden="true">${I.r}</span>${wkD.map(d=>{const dd=pd(d);return `<button type="button" class="cw-dh${d===sel?" on":""}${d===t?" today":""}" data-act="calDay" data-v="${d}"><span>${DLARGO[dd.getDay()]}</span><b>${dd.getDate()}</b></button>`}).join("")}</div>`;
  const rowFor=(lab,fn,cls)=>`<div class="cw-r ${cls||""}"><span class="cw-h">${lab}</span>${wkD.map(d=>{const L=inWk.filter(x=>x.d===d&&fn(x));
    const nl=(cls!=="cw-nt"&&d===t&&lab==String(nowH))?`<span class="cw-now" style="top:${(now.getMinutes()/60*100).toFixed(1)}%" aria-label="Ahora"><i></i></span>`:"";
    return `<div class="cw-c${d===sel?" on":""}${d===t?" today":""}">${nl}${L.map(x=>cwCard(x,k++)).join("")}</div>`}).join("")}</div>`;
  const rows=(noT.length?rowFor("Sin hora",x=>hOf(x)==null,"cw-nt"):"")+Array.from({length:h1-h0+1},(_,i)=>h0+i).map(h=>rowFor(String(h),x=>hOf(x)===h)).join("");
  /* panel del color de la marca */
  const [y,m]=S.month.split("-").map(Number);const first=new Date(y,m-1,1),days=new Date(y,m,0).getDate(),lead=first.getDay();
  const prevDays=new Date(y,m-1,0).getDate();const cells=[];
  for(let i=lead-1;i>=0;i--)cells.push(`<span class="cw-md out">${prevDays-i}</span>`);
  for(let d=1;d<=days;d++){const ds=`${S.month}-${pad(d)}`;const L=cur.items.filter(x=>x.d===ds);const ns=[...new Set([].concat(...L.map(x=>x.nets)))].slice(0,3);
    cells.push(`<button type="button" class="cw-md${ds===sel?" on":""}${ds===t?" today":""}" data-act="calDay" data-v="${ds}" aria-label="${d} de ${MES[m-1]}${L.length?", "+L.length+(L.length===1?" publicación":" publicaciones"):""}" aria-pressed="${ds===sel}">${d}${ns.length?`<span class="cw-dots">${ns.map(n=>`<i style="${typeof chVar==="function"?chVar(n):""}"></i>`).join("")}</span>`:""}</button>`)}
  const tail=(7-cells.length%7)%7;for(let i=1;i<=tail;i++)cells.push(`<span class="cw-md out">${i}</span>`);
  const q=String(S.calQ||"").trim().toLowerCase();
  const found=q?cur.items.filter(x=>(x.title+" "+(x.g?x.g.text:(x.p.caption||""))).toLowerCase().includes(q)).sort(tSort):null;
  const dayL=cur.items.filter(x=>x.d===sel).sort(tSort);const sd=pd(sel);
  const card=found?`<div class="cw-dc"><div class="cw-dch"><h3>${found.length} ${found.length===1?"resultado":"resultados"}</h3><button type="button" class="cw-more" data-act="calQClear" aria-label="Borrar búsqueda">${I.x}</button></div>
    ${found.length?`<div class="cw-ls">${found.slice(0,8).map(cwRow).join("")}</div>`:`<p class="cw-empty">No hay publicaciones con «${E(S.calQ)}» en ${E(MES[m-1])}.</p>`}</div>`
   :`<div class="cw-dc"><div class="cw-dch"><h3>${DLARGO[sd.getDay()]} ${sd.getDate()} de ${MES[sd.getMonth()]}</h3><span class="cw-cnt">${dayL.length}</span></div>
    ${dayL.length?`<div class="cw-ls">${dayL.map(cwRow).join("")}</div>`:`<p class="cw-empty">Nada programado este día.</p>`}
    <button type="button" class="cw-sub" data-act="view" data-v="wish">Pedir contenido para el próximo mes</button></div>`;
  const side=`<aside class="cw-side" aria-label="Mes y día elegido"><label class="cw-q">${SV('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',17)}<input id="cw-q" type="search" placeholder="Buscar publicación" value="${E(S.calQ||"")}" autocomplete="off"></label>
    <div class="cw-mh"><b>${E(MES[m-1].charAt(0).toUpperCase()+MES[m-1].slice(1))} ${y}</b><span><button type="button" data-act="month" data-n="-1" aria-label="Mes anterior">${I.l}</button><button type="button" data-act="month" data-n="1" aria-label="Mes siguiente">${I.r}</button></span></div>
    <div class="cw-mg">${DCORTO.map(d=>`<span class="cw-dw">${d}</span>`).join("")}${cells.join("")}</div>${card}</aside>`;
  /* encabezado de la semana */
  const lg=typeof logoFor==="function"?logoFor(c,false):null;
  const wkL=(()=>{const a=pd(wkD[0]),b=pd(wkD[6]);return a.getMonth()===b.getMonth()?`${a.getDate()} – ${b.getDate()} ${MS[b.getMonth()]}`:`${a.getDate()} ${MS[a.getMonth()]} – ${b.getDate()} ${MS[b.getMonth()]}`})();
  const pubN=cur.items.filter(x=>stOf(x)==="published").length,pend=cur.ps.filter(p=>p.status==="pending"||p.status==="changes").length,prog=cur.ps.filter(p=>p.status!=="published").length;
  const NETS=["Instagram","Facebook","TikTok","LinkedIn"];
  const top=`<header class="cw-top"><div class="cw-brand">${lg&&lg.url?`<img src="${E(lg.url)}" alt="${E(c.name)}" style="${lg.f?"filter:"+lg.f:""}">`:`<b>${E(c.name)}</b>`}<span>Calendario de contenido</span></div>
    <div class="cw-wk"><button type="button" data-act="calWk" data-n="-1" aria-label="Semana anterior">${I.l}</button><b>${E(wkL)}</b><button type="button" data-act="calWk" data-n="1" aria-label="Semana siguiente">${I.r}</button>${!wkD.includes(t)?`<button type="button" class="cw-hoy" data-act="calDay" data-v="${t}">Hoy</button>`:""}</div>
    <div class="pl-fil cw-fil" role="group" aria-label="Red"><button data-act="calNet" data-v="all" aria-pressed="${net==="all"}">Todas</button>${NETS.map(n=>`<button data-act="calNet" data-v="${n}" aria-pressed="${net===n}" aria-label="${n}" style="${typeof chVar==="function"?chVar(n):""}">${icoNet(n)}</button>`).join("")}</div></header>`;
  const all=[].concat(...months.map(mm=>pool[mm])).concat(cur.items).filter((x,i,a)=>a.findIndex(z=>z.k===x.k)===i).sort(tSort);setList(all.map(x=>x.p?{k:x.k,p:x.p}:{k:x.k,g:x.g}));
  const nextWith=(()=>{const fut=S.posts.filter(p=>p.date&&p.date>S.month+"-31").map(p=>p.date.slice(0,7)).sort();return fut[0]||null})();
  const dist=S.canWrite&&typeof planDistribute==="function"?(()=>{const st=S.drafts["dist-start"]||"2026-11-04";const dw=S.distDows||[1,2,3,4];const pl=planDistribute(st,dw);if(!pl.length)return "";
    const DL=[[1,"Lun"],[2,"Mar"],[3,"Mié"],[4,"Jue"],[5,"Vie"],[6,"Sáb"],[0,"Dom"]];
    return `<details class="dist pl-dist" ${S.distOpen?"open":""}><summary>${typeof calIc==="function"?calIc():""} <b>Repartir la parrilla</b><span class="hint">${pl.length} ${pl.length===1?"pieza sin fecha":"piezas sin fecha"} o con fecha pasada</span></summary>
     <div class="dist-b"><div class="field"><label for="dist-start">Empezar a publicar el</label><input type="date" id="dist-start" data-draft="dist-start" data-act-change="distStart" value="${E(st)}"></div>
     <div class="field"><span class="lbl" style="font-size:12px">Días de publicación</span><div class="chips">${DL.map(([n,l])=>`<button data-act="distDow" data-v="${n}" aria-pressed="${dw.includes(n)}">${l}</button>`).join("")}</div></div>
     <ul class="dist-l">${pl.slice(0,12).map(([p,ds])=>`<li><span>${E(typeof dShort==="function"?dShort(ds):ds)}</span><b>${E(p.title)}</b></li>`).join("")}${pl.length>12?`<li class="hint">y ${pl.length-12} más…</li>`:""}</ul>
     <button class="btn ink sm" data-act="distGo">Repartir ${pl.length} piezas</button></div></details>`})():"";
  const anim=S.calAnim?" cw-anim":"";if(S.calAnim)setTimeout(()=>{S.calAnim=0},900);
  const sk=sel+"|"+net;if(S.calSk!==sk){S.calSk=sk;setTimeout(()=>{const w=document.querySelector(".cw-gw");if(!w)return;const col=w.querySelector(".cw-dh.on");const first=w.querySelector(".cw-card");
    const left=col?Math.max(0,col.offsetLeft-52-8):0;const top=first?Math.max(0,first.closest(".cw-r").offsetTop-60):0;try{w.scrollTo({left,top,behavior:RM()||!S.calAnim?"auto":"smooth"})}catch(e){w.scrollLeft=left;w.scrollTop=top}},60)}
  return `<section class="pl-calh cw-h2"><div><h2>Calendario de ${E(MES[m-1])}</h2><p>${E(c.name)}${net!=="all"?" · "+E(net):""} · ${pubN} ${pubN===1?"publicada":"publicadas"} · ${prog} ${prog===1?"programada":"programadas"}${pend?` · <b>${pend} por aprobar</b>`:""}</p></div></section>
   ${dist}
   <section class="cw${anim}" aria-label="Calendario de contenido"><div class="cw-main">${top}
     <div class="cw-gw"><div class="cw-g">${head}${rows}</div></div>
     ${!inWk.length?`<p class="cw-wempty">Esta semana no hay publicaciones.${!cur.items.length&&nextWith?` <button type="button" class="cw-link" data-act="calGo" data-v="${E(nextWith)}">Ver ${E(monthLabel(nextWith))}</button>`:""}</p>`:""}
     <footer class="pl-leg cw-leg"><span><i class="lg st-published"></i>Publicada</span><span><i class="lg st-approved"></i>Aprobada</span><span><i class="lg st-pending"></i>Por aprobar</span><span><i class="lg st-draft"></i>Borrador</span><span class="pl-legh">Toca una publicación para abrirla</span></footer></div>
    ${side}</section>${viewer()}`;
 }catch(e){console.warn("calendario",e);return _viewCal?_viewCal(c):""}};

/* ============ 2. PARRILLA DIARIA: carga y órbita ============ */
let orb={t:0,run:false,last:0,drag:null,v:0,pause:false};
function stagePieces(){const mf=typeof curMF==="function"?curMF():S.month;
  const rdS=realDays();const ps=(S.posts||[]).filter(p=>!p.campaign&&notDupe(p,rdS)&&(mf==="all"||(mf==="none"?!p.date:String(p.date||"").slice(0,7)===mf)));
  const rank={pending:0,changes:1,draft:2,approved:3,published:4};
  return ps.sort((a,b)=>(rank[a.status]??5)-(rank[b.status]??5)||String(a.date||"9").localeCompare(String(b.date||"9")))}
/* Lu (22 dic): giran TODAS las piezas del mes, también las publicaciones reales que trajo la red; de cada carrusel solo la portada */
function orgCard(g){const t=String(g.text||"Publicación").replace(/\s+/g," ");if(g.img)return `<button type="button" class="pl-oc st-pub" data-act="plOpen" data-k="${E(g.k)}" aria-label="Abrir ${E(g.title||"publicación")}, ${E(fLong(g.d))}"><span class="pl-box" style="aspect-ratio:1/1.25"><img class="pl-cv" src="${E(g.img)}" alt="" loading="lazy"></span><span class="pl-ocn">${g.nets.slice(0,3).map(n=>`<i style="${typeof chVar==="function"?chVar(n):""}">${icoNet(n)}</i>`).join("")}</span></button>`;return `<button type="button" class="pl-oc st-pub" data-act="plOpen" data-k="${E(g.k)}" aria-label="Abrir publicación del ${E(fLong(g.d))}"><span class="pl-box pl-orgc" style="${typeof chVar==="function"?chVar(g.nets[0]):""}"><span class="pl-orgi">${icoNet(g.nets[0])}</span><span class="pl-orgt">${E(t.slice(0,90))}${t.length>90?"…":""}</span><span class="pl-orgd">${E(fLong(g.d))}</span></span><span class="pl-ocn">${g.nets.slice(0,3).map(n=>`<i style="${typeof chVar==="function"?chVar(n):""}">${icoNet(n)}</i>`).join("")}</span></button>`}
function stage(c){const all=stagePieces();const mf0=typeof curMF==="function"?curMF():S.month;const om=/^\d{4}-\d{2}$/.test(mf0)?mf0:S.month;
  let org=[];try{org=orgGroups(om,"all").sort((a,b)=>String(b.d).localeCompare(String(a.d)))}catch(e){org=[]}
  if(!all.length&&!org.length)return "";const MAX=10;const show=all.slice(0,MAX),showO=org.slice(0,Math.max(0,MAX-show.length));
  setList([...all.map(p=>({k:"p:"+p.id,p})),...org.map(g=>({k:g.k,g}))]);
  const cnt=s=>all.filter(p=>p.status===s).length;const pend=cnt("pending")+cnt("changes");const mf=typeof curMF==="function"?curMF():S.month;
  const mes=/^\d{4}-\d{2}$/.test(mf)?MES[+mf.slice(5)-1]:"todos los meses";
  return `<section class="pl-stage" aria-label="Piezas de ${E(mes)}">
   <div class="pl-sl"><span class="pl-seb">Parrilla de ${E(mes)}</span><h2>${pend?`${pend} ${pend===1?"pieza espera":"piezas esperan"} tu visto bueno`:all.length?"Todo está al día":`${org.length} ${org.length===1?"publicación":"publicaciones"} de ${E(mes)}`}</h2>
    <ul class="pl-sk">${[[all.length,"piezas"],[cnt("approved"),"aprobadas"],[cnt("published"),"publicadas"],[cnt("draft"),"borradores"],[org.length,"ya en redes"]].filter((x,i)=>x[0]||(i===0&&!org.length)).map(x=>`<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join("")}</ul>
    ${pend&&all[0]?`<button type="button" class="pl-go" data-act="plOpen" data-k="p:${E(all[0].id)}">Revisar ${pend} ${pend===1?"pieza":"piezas"} ${I.r}</button>`:""}
    <span class="pl-hint">Cada pieza pasa por el anillo · arrastra para adelantar · tócala para abrirla</span></div>
   <div class="pl-orbit pl-flow" id="pl-orbit"><span class="pl-halo"></span><span class="pl-pring" aria-hidden="true"></span>
    ${show.map((p,j)=>`<button type="button" class="pl-oc st-${E(p.status||"draft")}" data-act="plOpen" data-k="p:${E(p.id)}" aria-label="Abrir ${E(p.title||"pieza")}">${art(p,0,1.25,"oc")}<span class="pl-ocn">${netsOf(p).slice(0,3).map(n=>`<i style="${typeof chVar==="function"?chVar(n):""}">${icoNet(n)}</i>`).join("")}</span></button>`).join("")}${showO.map(orgCard).join("")}</div></section>`}
/* Lu (22 dic, pin de redes): las piezas bajan en diagonal como en el video y pasan por un anillo de luz al centro;
   la que está dentro del anillo se ve grande y nítida. Velocidad media (un poco más rápida que el pin), con ease in/out:
   frenan al cruzar el anillo y aceleran al salir, con un leve desenfoque de movimiento en los extremos. */
const FLOW_MS=13000,EASE_A=.32;
function flowAt(t,W,H){const P0=[W*1.02,-H*.18],P2=[W*.04,H*1.18],M=[W*.54,H*.5];const C=[(M[0]-.25*P0[0]-.25*P2[0])/.5,(M[1]-.25*P0[1]-.25*P2[1])/.5];
  const u=t+EASE_A/(2*Math.PI)*Math.sin(2*Math.PI*t);const a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;
  return {x:a*P0[0]+b*C[0]+c*P2[0],y:a*P0[1]+b*C[1]+c*P2[1],u,sp:1+EASE_A*Math.cos(2*Math.PI*t)}}
function placeOrbit(){const el=document.getElementById("pl-orbit");if(!el){orb.run=false;return false}const cs=[...el.querySelectorAll(".pl-oc")],n=cs.length;if(!n)return true;
  const W=el.clientWidth,H=el.clientHeight;let best=null,bf=0;
  cs.forEach((c,j)=>{const t=((orb.t+j/n)%1+1)%1;const q=flowAt(t,W,H);const f=Math.exp(-Math.pow((q.u-.5)/.11,2));
    const r0=((j*73)%50)-25,ry=((j*37)%60)-30;const s=.48+.66*f,rot=(r0*(1-f)).toFixed(1),rY=(ry*(1-f)).toFixed(1),rX=(12*(1-f)).toFixed(1);
    const edge=Math.min(q.u,1-q.u),op=Math.max(0,Math.min(1,edge*7));
    c.style.transform=`translate(-50%,-50%) translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) rotateX(${rX}deg) rotateY(${rY}deg) rotateZ(${rot}deg) scale(${s.toFixed(3)})`;
    c.style.zIndex=String(10+Math.round(f*40));c.style.opacity=op.toFixed(2);
    const bl=(1-f)*1.1+Math.max(0,q.sp-1)*.9;c.style.filter=`brightness(${(.78+.22*f).toFixed(2)})${bl>.25?` blur(${bl.toFixed(2)}px)`:""}`;
    c.classList.toggle("front",f>.86);if(f>bf){bf=f;best=c}});
  el.classList.toggle("lit",bf>.86);return true}
function tick(ts){if(!orb.run)return;const dt=orb.last?Math.min(50,ts-orb.last):16;orb.last=ts;
  if(!orb.drag){if(Math.abs(orb.v)>.00002){orb.t+=orb.v*dt;orb.v*=.93}else if(!orb.pause&&!RM())orb.t+=dt/FLOW_MS}
  if(placeOrbit())requestAnimationFrame(tick);else orb.run=false}
function startOrbit(){const el=document.getElementById("pl-orbit");if(!el)return;placeOrbit();
  if(!el.__w){el.__w=1;el.addEventListener("pointerenter",()=>orb.pause=true);el.addEventListener("pointerleave",()=>{orb.pause=false});
    el.addEventListener("pointerdown",e=>{orb.drag={x:e.clientX,t:orb.t,lx:e.clientX,lt:performance.now(),moved:false}});
    window.addEventListener("pointermove",e=>{const d=orb.drag;if(!d)return;const dx=e.clientX-d.x;if(Math.abs(dx)>4)d.moved=true;orb.t=d.t-dx*.0011;const now=performance.now();orb.v=-(e.clientX-d.lx)*.0011/Math.max(8,now-d.lt);d.lx=e.clientX;d.lt=now;placeOrbit()});
    window.addEventListener("pointerup",()=>{const d=orb.drag;orb.drag=null;if(d&&d.moved){el.__nc=Date.now()}});
    el.addEventListener("click",e=>{if(el.__nc&&Date.now()-el.__nc<250){e.stopPropagation();e.preventDefault()}},true)}
  if(!orb.run){orb.run=true;orb.last=0;requestAnimationFrame(tick)}}
/* pantalla de carga: las piezas se reparten como en el Inicio */
function loader(list,mes){if(RM())return;const old=document.getElementById("pl-ld");if(old)old.remove();
  const cards=list.slice(0,5);const m=(cards.length-1)/2;
  const d=document.createElement("div");d.id="pl-ld";d.className="pl-ld";d.setAttribute("role","status");
  d.innerHTML=`<div class="pl-ldst">${cards.map((p,j)=>{const o=j-m;return `<div class="pl-ldc" style="--x:${o*96}px;--y:${Math.abs(o)*14}px;--r:${o*7}deg;--ry:${o*-10}deg;--s:${(1-Math.abs(o)*.06).toFixed(2)};animation-delay:${(j*.09).toFixed(2)}s,${(1.3+j*.15).toFixed(2)}s;z-index:${10-Math.abs(Math.round(o))}">${art(p,0,1.25,"ld")}</div>`}).join("")}
    <div class="pl-ldt"><b>Preparando tu parrilla</b><span>${list.length} ${list.length===1?"pieza":"piezas"} de ${E(mes)}, con su copy por red</span><div class="pl-bar"><i></i></div></div></div>`;
  document.body.appendChild(d);try{mountDesigns();drawPreviews()}catch(e){}
  requestAnimationFrame(()=>d.classList.add("on"));setTimeout(()=>{d.classList.add("out");setTimeout(()=>d.remove(),320)},1750)}
const _viewPosts=viewPosts;
window.viewPosts=viewPosts=function(c){const html=_viewPosts(c);if(S.postView==="feed")return html;
  try{let st=stage(c);const key=S.cid+"|"+(typeof curMF==="function"?curMF():"");
    if(st&&S.plLd!==key){S.plLd=key}
    if(S.plCalGo){S.plCalGo=0;setTimeout(()=>{const el=document.querySelector(".pl-incal");if(el)el.scrollIntoView({behavior:RM()?"auto":"smooth",block:"start"})},420)}
    setTimeout(startOrbit,40);
    if(S.plUpGo){S.plUpGo=0;setTimeout(()=>{const el=document.querySelector(".pl-upbar");if(el)el.scrollIntoView({behavior:RM()?"auto":"smooth",block:"start"})},420)}
    /* Lu (21 y 22 dic): arriba giran las piezas; abajo «solo el calendario», y al tocar una pieza abre ese post.
       La lista larga de antes queda guardada al final, cerrada, para editar, aprobar o crear piezas. */
    const V0=S.plV;S.plV=null;let cal="";try{cal=window.viewCal(c)}catch(e){cal=""}S.plV=V0;const calL=LIST.slice();
    if(st){const sl=LIST.slice();st=stage(c);const seen=new Set(LIST.map(x=>x.k));setList([...LIST,...calL.filter(x=>!seen.has(x.k))])}else setList(calL);
    const cut=html.indexOf("</section>");const head=cut<0?"":html.slice(0,cut+10),rest=cut<0?html:html.slice(cut+10);
    const n=(S.posts||[]).length;
    return head+upPanel()+st+(cal?`<div class="pl-incal">${cal}</div>`:"")+`<details class="pl-all"${S.plAll?" open":""}><summary data-act="plAll"><b>Todas las piezas en lista</b><span>${n} ${n===1?"pieza":"piezas"} · para editar, aprobar, pedir cambios o crear una nueva</span></summary><div class="pl-allb">${rest}</div></details>`+viewer()}catch(e){console.warn("parrilla",e);return html}};

/* ============ subir posts a mano (Lu, 22 dic): solo la administradora; se ordenan solos por fecha ============ */
const UPNETS=["Instagram","Facebook","LinkedIn","TikTok"];
function upPanel(){if(!(typeof ofAdm==="function"&&ofAdm()))return "";const o=S.plUp;
  const bar=`<div class="pl-upbar"><span>¿Un post no llegó solo? Súbelo aquí y se acomoda por su fecha en la parrilla y el calendario.</span><button type="button" class="pl-upbtn" data-act="plUp" aria-expanded="${!!o}">${o?"Cerrar":"Subir post"}</button></div>`;
  if(!o)return bar;const busy=S.busyX==="plup";const t=new Date();const d0=S.drafts["pu-date"]||`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}`;
  return bar+`<section class="pl-up" aria-label="Subir post a mano"><div class="pl-upg">
   <label class="pl-upf"><span>Imágenes o video del post</span><input type="file" id="pu-files" accept="image/*,video/mp4,video/quicktime,video/webm" multiple><small>Si es carrusel, elige las láminas en orden. La primera es la portada.</small></label>
   <div class="pl-upc"><span class="pl-upl">Redes</span><div class="pl-upn">${UPNETS.map(n=>`<label><input type="checkbox" id="pu-n-${n}" ${n==="Instagram"?"checked":""}> ${E(n)}</label>`).join("")}</div>
    <div class="pl-up2"><label><span class="pl-upl">Fecha</span><input type="date" id="pu-date" data-draft="pu-date" value="${E(d0)}"></label><label><span class="pl-upl">Hora</span><input type="time" id="pu-time" data-draft="pu-time" value="${E(S.drafts["pu-time"]||"")}"></label>
    <label><span class="pl-upl">Estado</span><select id="pu-st" data-draft="pu-st">${[["published","Ya publicado"],["approved","Aprobado, por publicar"],["pending","Por aprobar"]].map(x=>`<option value="${x[0]}" ${(S.drafts["pu-st"]||"published")===x[0]?"selected":""}>${x[1]}</option>`).join("")}</select></label></div>
    <label><span class="pl-upl">Copy</span><textarea id="pu-cap" data-draft="pu-cap" rows="4" placeholder="El texto del post, con sus hashtags">${E(S.drafts["pu-cap"]||"")}</textarea></label>
    <label><span class="pl-upl">Enlace al post (si ya está publicado)</span><input type="url" id="pu-url" data-draft="pu-url" placeholder="https://www.instagram.com/p/…" value="${E(S.drafts["pu-url"]||"")}"></label>
    <button type="button" class="pl-go" data-act="plUpSave" ${busy?"disabled":""}>${busy?"Subiendo…":"Guardar post"}</button></div></div></section>`}
async function plUpSave(){if(!(typeof ofAdm==="function"&&ofAdm()))return;const inp=document.getElementById("pu-files");const files=[...((inp&&inp.files)||[])];
  const g=id=>{const el=document.getElementById(id);return el?String(el.value||"").trim():""};const nets=UPNETS.filter(n=>{const el=document.getElementById("pu-n-"+n);return el&&el.checked});
  if(!files.length){toast("Elige al menos una imagen o un video.");return}if(!nets.length){toast("Elige al menos una red.");return}
  if(files.some(f=>f.size>40e6)){toast("Un archivo pesa más de 40 MB.");return}if(!S.assets){toast("Necesitas permiso de Editor para subir archivos.");return}
  const date=g("pu-date"),time=g("pu-time"),cap=g("pu-cap"),st=g("pu-st")||"published",url=g("pu-url");
  S.busyX="plup";render();try{const urls=[];for(const f of files){const r=await S.assets.upload(f);urls.push(r.url)}
    const tags=(cap.match(/#[\p{L}\p{N}_]+/gu)||[]).slice(0,30);const title=(cap.replace(/#[\p{L}\p{N}_]+/gu,"").replace(/\s+/g," ").trim().slice(0,70))||"Post subido a mano";
    const vid=urls.length===1&&/\.(mp4|mov|webm)(\?|$)/i.test(urls[0]);
    const doc={title,channel:nets[0],format:vid?"Reel / video":urls.length>1?"Carrusel":"Post",caption:cap,hashtags:tags,visual:"",date,time,status:st,comment:"",source:"subido-a-mano",uploads:urls,
      variants:nets.map(n=>({network:n,copy:cap,hashtags:tags})),createdAt:Date.now(),createdBy:typeof myId==="function"?myId():""};
    if(vid)doc.video=urls[0];if(/^https:\/\//.test(url))doc.url=url;if(st==="published")doc.publishedAt=Date.now();
    const ok=await write(()=>col("posts").add(doc),"Post guardado. Ya está en la parrilla por su fecha.");
    if(ok){["pu-cap","pu-url","pu-time"].forEach(k=>delete S.drafts[k]);S.plUp=false}}catch(e){toast("No se pudo subir el post.")}finally{S.busyX=null;render()}}

/* ============ un solo calendario (Lu, 22 dic): vive junto a la parrilla ============
   «Calendario del mes» ya no es otra pantalla: el botón «Calendario» de arriba y cualquier enlace al calendario
   abren la Parrilla diaria y bajan hasta su calendario. */
/* Lu, 22 dic 3:50 PM: «¿dónde está para yo subir manualmente los post?». «Subir post» en el menú de Contenido
   abre la Parrilla diaria con el formulario de subir ya abierto (solo la administradora). */
if(typeof A.view==="function"){const _v0=A.view;A.view=function(b,e){if(b&&b.dataset&&b.dataset.v==="subir"){S.plUp=true;S.plUpGo=1;S.postView="cards";return _v0.call(this,{dataset:{v:"posts"}},e)}return _v0.apply(this,arguments)}}
if(typeof bodyView==="function"){const _b0=bodyView;bodyView=function(c){if(S.view==="subir"){S.view="posts";if(S.postView==="feed")S.postView="cards";S.plUp=true;S.plUpGo=1;try{history.replaceState({bl:"posts"},"","#posts")}catch(e){}}return _b0(c)}}
if(typeof A.view==="function"){const _view=A.view;A.view=function(b,e){if(b&&b.dataset&&b.dataset.v==="cal"){S.plCalGo=1;S.postView="cards";return _view.call(this,{dataset:{v:"posts"}},e)}return _view.apply(this,arguments)}}
if(typeof bodyView==="function"){const _bv=bodyView;bodyView=function(c){if(S.view==="cal"){S.view="posts";if(S.postView==="feed")S.postView="cards";S.plCalGo=1;try{history.replaceState({bl:"posts"},"","#posts")}catch(e){}}return _bv(c)}}
/* ============ acciones ============ */
function mountLater(){setTimeout(()=>{try{mountDesigns();drawPreviews()}catch(e){}},20)}
Object.assign(A,{
  plUp:()=>{S.plUp=!S.plUp;render()},
  calWk:b=>{const n=+b.dataset.n||0;const base=S.calSel||todayStr();const d=addD(base,7*n);if(d.slice(0,7)!==S.month){S.month=d.slice(0,7);if(typeof subPlan==="function")try{subPlan()}catch(e){}}S.calSel=d;S.calAnim=1;render()},
  calDay:b=>{const d=b.dataset.v;if(!d)return;if(d.slice(0,7)!==S.month){S.month=d.slice(0,7);if(typeof subPlan==="function")try{subPlan()}catch(e){}}S.calSel=d;S.calAnim=1;render()},
  calQClear:()=>{S.calQ="";render()},
  plUpSave:()=>plUpSave(),
  plOpen:b=>{const k=b.dataset.k;const it=itemOf(k);if(!it)return;S.plV={k,slide:0,net:null,from:S.view};render();mountLater();setTimeout(()=>document.querySelector(".pl-x")?.focus({preventScroll:true}),40)},
  plClose:()=>{S.plV=null;render()},
  plAll:(b,e)=>{if(e&&e.preventDefault)e.preventDefault();S.plAll=!S.plAll;render()},
  plStep:b=>{const V=S.plV;if(!V)return;const i=LIST.findIndex(x=>x.k===V.k)+(+b.dataset.n||0);if(i<0||i>=LIST.length)return;S.plV={...V,k:LIST[i].k,slide:0};render();mountLater()},
  plSlide:b=>{const V=S.plV;if(!V)return;V.slide=Math.max(0,(V.slide||0)+(+b.dataset.n||0));render();mountLater()},
  plNet:b=>{const V=S.plV;if(!V)return;V.net=b.dataset.v;render();mountLater()},
  plCard:b=>{S.plV=null;S.postView="cards";if(A.goPost)A.goPost(b)},
  plChange:b=>{S.plV=null;S.postView="cards";S.changeFor=b.dataset.id;if(A.goPost)A.goPost(b);setTimeout(()=>{const t=document.getElementById("chg-"+b.dataset.id);if(t){t.focus({preventScroll:true});t.scrollIntoView({block:"center"})}},80)}
});
document.addEventListener("keydown",e=>{if(!S.plV)return;if(e.key==="Escape"){S.plV=null;render()}else if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;A.plStep({dataset:{n:e.key==="ArrowRight"?1:-1}})}});
document.addEventListener("input",e=>{const el=e.target;if(!el||el.id!=="cw-q")return;S.calQ=el.value;const p0=el.selectionStart;render();const n=document.getElementById("cw-q");if(n){n.focus({preventScroll:true});try{n.setSelectionRange(p0,p0)}catch(x){}}});
document.addEventListener("click",e=>{const v=e.target.closest&&e.target.closest("[data-plv]");if(v&&e.target===v){S.plV=null;render()}});

/* ============ estilos ============ */
if(!document.getElementById("pl-css")){const st=document.createElement("style");st.id="pl-css";st.textContent=`
/* calendario con el pin de Lu (1103593083722873970) */
.cw{--cwp:var(--bc,#3d5cf5);display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:18px;padding:18px;border-radius:30px;background:color-mix(in srgb,var(--ink,#111) 4%,var(--panel,#fff));box-shadow:0 0 0 1px var(--line,rgba(0,0,0,.06)),0 30px 60px -36px rgba(20,24,60,.35);margin-bottom:8px}
.cw-main{min-width:0;display:flex;flex-direction:column;gap:14px;padding:6px 4px 0}
.cw-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:2px 6px}
.cw-brand{display:flex;align-items:center;gap:10px;margin-right:auto;min-width:0}.cw-brand img{height:26px;max-width:120px;object-fit:contain;background:none}.cw-brand span{font-size:14px;color:var(--muted)}.cw-brand b{font-size:15px}
.cw-wk{display:inline-flex;align-items:center;gap:6px}.cw-wk b{font-size:13.5px;font-weight:600;min-width:118px;text-align:center}
.cw-wk button{all:unset;cursor:pointer;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;color:var(--muted);transition:background .2s,color .2s}.cw-wk button:hover,.cw-wk button:focus-visible{background:color-mix(in srgb,var(--cwp) 12%,transparent);color:var(--ink,#111)}
.cw-wk .cw-hoy{width:auto;padding:0 12px;height:30px;border-radius:999px;font-size:12.5px;font-weight:600;color:var(--cwp);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--cwp) 45%,transparent)}
.cw-gw{background:var(--panel,#fff);border-radius:18px;box-shadow:0 0 0 1px var(--line,rgba(0,0,0,.07));overflow:auto;max-height:640px;overscroll-behavior:contain}
.cw-g{min-width:calc(52px + 7 * 158px)}
.cw-gh,.cw-r{display:grid;grid-template-columns:52px repeat(7,minmax(0,1fr))}
.cw-h,.cw-corner{position:sticky;left:0;z-index:2;background:var(--panel,#fff)}.cw-corner{z-index:4}
.cw-gh{position:sticky;top:0;z-index:3;background:var(--panel,#fff);border-bottom:1px solid var(--line,rgba(0,0,0,.08))}
.cw-corner{display:grid;place-items:center;color:var(--muted);border-right:1px solid var(--line,rgba(0,0,0,.08))}.cw-corner svg{width:13px;height:13px;transform:rotate(90deg)}
.cw-dh{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 4px 11px;border-right:1px solid var(--line,rgba(0,0,0,.08));font-size:13.5px;color:var(--muted);transition:color .2s,background .2s}
.cw-dh b{font-size:12px;font-weight:600;width:24px;height:24px;border-radius:50%;display:grid;place-items:center}.cw-dh.on{color:var(--ink,#111);font-weight:600}.cw-dh.on b{background:var(--cwp);color:#fff}.cw-dh.today:not(.on) b{color:var(--cwp)}
.cw-dh:hover,.cw-dh:focus-visible{background:color-mix(in srgb,var(--cwp) 6%,transparent)}
.cw-r{min-height:74px;border-bottom:1px solid var(--line,rgba(0,0,0,.07))}.cw-r:last-child{border-bottom:0}
.cw-h{font-size:12.5px;color:var(--muted);padding:10px 0 0;text-align:center;border-right:1px solid var(--line,rgba(0,0,0,.08))}.cw-nt .cw-h{font-size:10.5px;line-height:1.2;padding:12px 4px 0}
.cw-c{position:relative;padding:7px 6px;display:flex;flex-direction:column;gap:7px;border-right:1px solid var(--line,rgba(0,0,0,.07));min-width:0}.cw-c:last-child{border-right:0}
.cw-c.on{background:color-mix(in srgb,var(--cwp) 3.5%,transparent)}
.cw-now{position:absolute;left:0;right:0;height:2px;background:color-mix(in srgb,var(--cwp) 85%,#6b4cff);z-index:2;pointer-events:none}.cw-now i{position:absolute;left:-5px;top:-4px;width:10px;height:10px;border-radius:50%;background:inherit}
.cw-card{all:unset;box-sizing:border-box;position:relative;z-index:1;display:flex;flex-direction:column;gap:8px;padding:10px 10px 9px;border-radius:12px;background:var(--panel,#fff);cursor:pointer;min-width:0;
 box-shadow:0 0 0 1px var(--line,rgba(0,0,0,.05)),0 14px 26px -16px rgba(20,24,60,.32);transition:transform .32s cubic-bezier(.22,.61,.36,1),box-shadow .32s cubic-bezier(.22,.61,.36,1)}
.cw-card:hover,.cw-card:focus-visible{transform:translateY(-2px);box-shadow:0 0 0 1.5px var(--chc,var(--cwp)),0 20px 30px -16px rgba(20,24,60,.42)}
.cw-dash{display:block;width:18px;height:3px;border-radius:3px;background:var(--chc,var(--cwp))}
.cw-cr{display:flex;gap:8px;align-items:flex-start;min-width:0}
.cw-cv{flex:none;width:34px;border-radius:7px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.06)}.cw-cv img{display:block;width:100%;aspect-ratio:1/1.25;object-fit:cover}
.cw-cvx{height:42px;display:grid!important;place-items:center;background:color-mix(in srgb,var(--chc,#888) 12%,transparent);color:var(--chc,#555)}.cw-cvx svg{width:15px;height:15px}
.cw-tt{font-size:12px;line-height:1.3;font-weight:500;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;min-width:0}
.cw-ft{display:flex;align-items:center;gap:6px;min-width:0}.cw-ft em{font-style:normal;font-size:10.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cw-card.st-published .cw-ft em{color:#15803d}.cw-card.st-pending .cw-ft em,.cw-card.st-changes .cw-ft em{color:#b45309}
.cw-nets{display:inline-flex;flex:none}.cw-net{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:var(--panel,#fff);color:var(--chc,#555);box-shadow:0 0 0 1.5px var(--panel,#fff),0 0 0 2.5px color-mix(in srgb,var(--chc,#888) 30%,transparent)}
.cw-net+.cw-net{margin-left:-5px}.cw-net svg{width:11px;height:11px}.cw-net .chico{display:grid;place-items:center}
.cw-wempty{margin:0;padding:0 8px;color:var(--muted);font-size:13.5px}.cw-link{all:unset;cursor:pointer;color:var(--cwp);font-weight:600}
.cw-leg{padding:0 8px 4px}
/* panel del color de la marca */
.cw-side{position:relative;display:flex;flex-direction:column;gap:14px;padding:14px;border-radius:26px;color:#fff;min-width:0;
 background:linear-gradient(165deg,color-mix(in srgb,var(--cwp) 92%,#fff 8%),color-mix(in srgb,var(--cwp) 82%,#0b1030 18%));box-shadow:0 24px 44px -26px color-mix(in srgb,var(--cwp) 70%,#000)}
.cw-q{display:flex;align-items:center;gap:10px;height:46px;padding:0 16px;border-radius:999px;background:rgba(0,0,0,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.cw-q svg{flex:none;opacity:.9}.cw-q input{all:unset;flex:1;min-width:0;font-size:13.5px;color:#fff}.cw-q input::placeholder{color:rgba(255,255,255,.72)}
.cw-mh{display:flex;align-items:center;justify-content:space-between;padding:6px 10px 0}.cw-mh b{font-size:16px;font-weight:600}
.cw-mh button{all:unset;cursor:pointer;width:30px;height:30px;border-radius:50%;display:inline-grid;place-items:center;transition:background .2s}.cw-mh button:hover,.cw-mh button:focus-visible{background:rgba(255,255,255,.16)}
.cw-mg{display:grid;grid-template-columns:repeat(7,1fr);gap:4px 0;padding:0 4px;text-align:center}
.cw-dw{font-size:11.5px;opacity:.85;padding:4px 0 6px}
.cw-md{all:unset;box-sizing:border-box;position:relative;justify-self:center;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:13.5px;font-weight:500;cursor:pointer;transition:background .25s,color .25s}
.cw-md:hover,.cw-md:focus-visible{background:rgba(255,255,255,.16)}.cw-md.out{opacity:.38;cursor:default}.cw-md.out:hover{background:none}
.cw-md.today:not(.on){box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.7)}.cw-md.on{background:#fff;color:var(--cwp);font-weight:700}
.cw-dots{position:absolute;left:50%;bottom:1px;transform:translateX(-50%);display:flex;gap:2px}.cw-dots i{width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.08)}.cw-md.on .cw-dots{bottom:-6px}.cw-md.on .cw-dots i{background:var(--cwp)}
.cw-dc{flex:1 1 auto;margin-top:4px;background:var(--panel,#fff);color:var(--ink,#111);border-radius:22px;padding:18px 16px 16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 20px 34px -22px rgba(0,0,0,.45)}
.cw-dch{display:flex;align-items:center;justify-content:space-between;gap:10px}.cw-dch h3{margin:0;font-size:15px;font-weight:600}
.cw-cnt{min-width:26px;height:26px;padding:0 8px;border-radius:999px;display:grid;place-items:center;font-size:12px;font-weight:700;background:color-mix(in srgb,var(--cwp) 12%,transparent);color:var(--cwp)}
.cw-more{all:unset;cursor:pointer;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:var(--muted)}.cw-more:hover{background:color-mix(in srgb,var(--ink,#111) 6%,transparent)}
.cw-ls{display:flex;flex-direction:column;max-height:300px;overflow:auto;margin:0 -6px}
.cw-li{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;padding:9px 6px;border-bottom:1px solid var(--line,rgba(0,0,0,.07));border-radius:10px;transition:background .2s}.cw-li:last-child{border-bottom:0}
.cw-li:hover,.cw-li:focus-visible{background:color-mix(in srgb,var(--cwp) 7%,transparent)}
.cw-lcv{flex:none;width:36px;border-radius:7px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.06)}.cw-lcv img{display:block;width:100%;aspect-ratio:1/1.25;object-fit:cover}
.cw-lt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.cw-lt b{font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cw-lt span{font-size:11.5px;color:var(--muted)}
.cw-empty{margin:0;font-size:13px;color:var(--muted);padding:4px 0 2px}
.cw-sub{all:unset;cursor:pointer;align-self:center;margin-top:4px;padding:9px 18px;border-radius:10px;background:var(--cwp);color:#fff;font-size:13px;font-weight:600;text-align:center;transition:transform .25s cubic-bezier(.22,.61,.36,1),box-shadow .25s}
.cw-sub:hover,.cw-sub:focus-visible{transform:translateY(-1px);box-shadow:0 10px 20px -10px var(--cwp)}
/* movimiento: entrada fade + slide up con ease, a velocidad media, con un poco de desenfoque */
.cw-anim .cw-card{animation:cwIn .46s cubic-bezier(.22,.61,.36,1) both;animation-delay:calc(var(--i,0)*38ms)}
.cw-anim .cw-dc{animation:cwIn .42s cubic-bezier(.22,.61,.36,1) both}
@keyframes cwIn{from{opacity:0;transform:translateY(12px);filter:blur(5px)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.cw-anim .cw-card,.cw-anim .cw-dc{animation:none}}
@media (max-width:1100px){.cw{grid-template-columns:1fr}.cw-side{order:-1}.cw-mg,.cw-mh{max-width:420px;width:100%;margin:0 auto}}
@media (max-width:600px){.cw{padding:10px;border-radius:22px;gap:12px}.cw-gw{max-height:520px}.cw-g{min-width:calc(46px + 7 * 140px)}.cw-top{gap:10px}.cw-brand span{display:none}.cw-md{width:32px;height:32px}}
.pl-box{display:block;position:relative;overflow:hidden;background:#141110;width:100%}
.pl-box .pl-dz{position:absolute;left:0;top:50%;transform:translateY(-50%);width:100%}
.pl-box .pl-cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
/* calendario */
.pl-calh{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:8px 0 16px}
.pl-calh h2{margin:0;font-size:40px;line-height:1.05;letter-spacing:-.03em}.pl-calh p{margin:4px 0 0;color:var(--muted);font-size:14px}.pl-calh p b{color:#c2410c;font-weight:600}
.pl-calc{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.pl-fil{display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:var(--panel,#fff);box-shadow:0 0 0 1px var(--line,rgba(0,0,0,.08))}
.pl-fil button{height:32px;min-width:32px;padding:0 12px;border-radius:999px;border:0;background:none;color:var(--muted);font:600 13px inherit;cursor:pointer;display:inline-grid;place-items:center}
.pl-fil button svg{width:16px;height:16px}.pl-fil button[aria-pressed=true]{background:var(--accent,#ff7a1a);color:#fff}
.pl-mnav{display:inline-flex;align-items:center;gap:8px}.pl-mnav b{font-size:14px;min-width:130px;text-align:center}
.pl-ib{width:34px;height:34px;border-radius:50%;border:0;background:var(--panel,#fff);box-shadow:0 0 0 1px var(--line,rgba(0,0,0,.08));display:grid;place-items:center;cursor:pointer;color:inherit}
.pl-dist{margin:0 0 14px}
.pl-cal{background:var(--panel,#fff);border-radius:22px;box-shadow:0 0 0 1px var(--line,rgba(0,0,0,.06)),0 18px 40px -28px rgba(20,10,0,.25);padding:14px;overflow:hidden}
.pl-dow,.pl-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.pl-dow span{font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);padding:2px 8px 8px}
.pl-mc{min-height:128px;border-radius:14px;padding:8px;background:color-mix(in srgb,var(--ink,#111) 2.5%,transparent);display:flex;flex-direction:column;gap:6px;min-width:0}
.pl-mc.we{background:color-mix(in srgb,var(--ink,#111) 4%,transparent)}.pl-mc.out{background:none}.pl-mc.past .pl-mh span{opacity:.55}
.pl-mc.today{box-shadow:inset 0 0 0 1.5px #ff7a1a;background:color-mix(in srgb,#ff7a1a 6%,transparent)}
.pl-mh{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:600;padding:0 2px}
.pl-mc.today .pl-mh span{background:#ff7a1a;color:#fff;border-radius:999px;padding:1px 7px}.pl-mh em{font-style:normal;font-size:11px;color:var(--muted)}
.pl-ce{all:unset;box-sizing:border-box;display:flex;gap:7px;align-items:center;padding:5px;border-radius:10px;background:var(--panel,#fff);box-shadow:0 0 0 1px var(--line,rgba(0,0,0,.07)),0 4px 10px -8px rgba(0,0,0,.4);cursor:pointer;min-width:0;transition:transform .15s,box-shadow .15s}
.pl-ce:hover,.pl-ce:focus-visible{transform:translateY(-1px);box-shadow:0 0 0 1.5px var(--chc,#ff7a1a),0 10px 18px -12px rgba(0,0,0,.45)}
.pl-th{flex:none;width:34px;border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.06)}
.pl-thx{height:42px;display:grid;place-items:center;background:color-mix(in srgb,var(--chc,#888) 12%,transparent);color:var(--chc,#555)}.pl-thx svg{width:16px;height:16px}
.pl-ct{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:11.5px;line-height:1.25}
.pl-ct>span:first-of-type{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-weight:500}.pl-ct b{font-size:11px;color:var(--muted);font-weight:600}
.pl-cn{display:flex;align-items:center;gap:3px}.pl-cn .dot{width:6px;height:6px;border-radius:50%;background:var(--chc);display:inline-block}.pl-cn em{font-style:normal;font-size:10.5px;color:var(--muted);margin-left:3px}
.pl-ce.st-published .pl-cn em,.pl-ce.pub .pl-cn em{color:#15803d}.pl-ce.st-pending .pl-cn em,.pl-ce.st-changes .pl-cn em{color:#b45309}
.pl-leg{display:flex;flex-wrap:wrap;align-items:center;gap:16px;padding:14px 6px 2px;font-size:12.5px;color:var(--muted)}
.pl-leg span{display:inline-flex;align-items:center;gap:6px}.pl-leg .lg{width:9px;height:9px;border-radius:50%}.pl-legh{margin-left:auto}
.lg.st-published,.pl-st.st-published i{background:#22c55e}.lg.st-approved,.pl-st.st-approved i{background:#6366f1}.lg.st-pending,.pl-st.st-pending i,.pl-st.st-changes i{background:#f59e0b}.lg.st-draft,.pl-st.st-draft i{background:#a8a29e}
@media (max-width:900px){.pl-mc{min-height:92px;padding:5px}.pl-ct{display:none}.pl-ce{padding:2px;justify-content:center}.pl-th{width:100%}}
/* escenario de la parrilla */
.pl-stage{position:relative;display:grid;grid-template-columns:minmax(240px,330px) 1fr;gap:10px;margin:18px 0 22px;padding:28px;border-radius:26px;overflow:hidden;color:#f6efe8;
 background:radial-gradient(520px 260px at 66% 58%,rgba(255,122,26,.22),transparent 70%),radial-gradient(800px 400px at 100% 0,rgba(120,80,255,.10),transparent 60%),linear-gradient(160deg,#16110e,#0b0908 70%);box-shadow:0 30px 60px -30px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.06)}
.pl-stage::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:34px 34px;mask:radial-gradient(70% 80% at 60% 50%,#000,transparent);pointer-events:none}
.pl-sl{position:relative;z-index:2;display:flex;flex-direction:column;gap:14px;align-self:center}
.pl-seb{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#ffb27a}
.pl-sl h2{margin:0;font-size:30px;line-height:1.08;letter-spacing:-.02em;color:#fff}
.pl-sk{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,96px));gap:8px}
.pl-sk li{padding:10px 10px 9px;border-radius:14px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
.pl-sk b{display:block;font-size:22px;font-variant-numeric:tabular-nums;color:#fff}.pl-sk span{font-size:11.5px;color:#a99d93}
.pl-go{all:unset;cursor:pointer;align-self:flex-start;display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:999px;background:#ff7a1a;color:#fff;font-weight:600;font-size:15px;box-shadow:0 10px 30px -8px rgba(255,122,26,.7)}
.pl-go:hover{filter:brightness(1.06)}.pl-go svg{width:16px;height:16px}
.pl-hint{font-size:12px;color:#8a7f76}
.pl-orbit{position:relative;height:380px;perspective:1200px;cursor:grab;touch-action:pan-y;z-index:1}
.pl-orbit:active{cursor:grabbing}
.pl-ring{position:absolute;left:50%;top:52%;width:80%;aspect-ratio:3.6;transform:translate(-50%,-50%);border-radius:50%;border:1.5px solid rgba(255,150,70,.35);box-shadow:0 0 0 1px rgba(255,122,26,.08),0 0 40px rgba(255,122,26,.18) inset}
.pl-light{position:absolute;left:50%;top:48%;width:140px;height:140px;margin:-70px 0 0 -70px;border-radius:50%;background:radial-gradient(circle,#fff6e6 0%,#ffcf8a 16%,rgba(255,138,40,.6) 38%,rgba(255,122,26,0) 70%);filter:blur(2px);animation:pl-pulse 4s ease-in-out infinite}
@keyframes pl-pulse{50%{transform:scale(1.08);opacity:.85}}
.pl-oc{all:unset;position:absolute;left:50%;top:52%;width:116px;cursor:pointer;transform-style:preserve-3d;will-change:transform;border-radius:12px;-webkit-box-reflect:below 4px linear-gradient(transparent 74%,rgba(255,255,255,.18))}
.pl-oc .pl-box{border-radius:12px;box-shadow:0 22px 40px -12px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.1)}
.pl-oc.front .pl-box{box-shadow:0 26px 50px -12px rgba(0,0,0,.6),0 0 0 2px rgba(255,140,60,.6),0 0 34px rgba(255,122,26,.35)}
.pl-oc.st-pending::after,.pl-oc.st-changes::after{content:"";position:absolute;top:-4px;right:-4px;width:12px;height:12px;border-radius:50%;background:#f59e0b;box-shadow:0 0 0 3px #16110e,0 0 12px #f59e0b}
.pl-ocn{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);display:flex;gap:3px}
.pl-ocn i{width:20px;height:20px;border-radius:6px;display:grid;place-items:center;background:#fff;color:var(--chc,#333);box-shadow:0 2px 6px rgba(0,0,0,.35)}.pl-ocn svg{width:11px;height:11px}
.pl-ring,.pl-light{display:none}
/* escenario con el pin de redes: degradado azul a verde agua, anillo de luz y piezas de vidrio que lo cruzan */
.pl-stage{background:radial-gradient(60% 70% at 62% 48%,rgba(255,255,255,.16),transparent 70%),linear-gradient(155deg,#0a2fa3 0%,#0b5cc0 34%,#11a1b7 72%,#4f9a86 100%)!important;color:#fff}
.pl-stage::before{opacity:.35}
.pl-seb{color:rgba(255,255,255,.82)!important}.pl-sk li{background:rgba(255,255,255,.12)!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)!important;backdrop-filter:blur(6px)}.pl-sk span,.pl-hint{color:rgba(255,255,255,.78)!important}
.pl-flow{height:420px;perspective:1100px;overflow:visible}
.pl-flow .pl-oc{left:0;top:0;width:128px;-webkit-box-reflect:none;transition:opacity .2s linear}
.pl-flow .pl-oc .pl-box{border-radius:18px;box-shadow:0 18px 36px -14px rgba(0,20,60,.55),inset 0 0 0 1px rgba(255,255,255,.35)}
.pl-flow .pl-oc .pl-box::after{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(140deg,rgba(255,255,255,.38),rgba(255,255,255,0) 38%,rgba(255,255,255,0) 70%,rgba(255,255,255,.18));pointer-events:none}
.pl-flow .pl-oc.front .pl-box{box-shadow:0 26px 50px -14px rgba(0,20,60,.6),0 0 0 2px rgba(255,255,255,.9),0 0 30px rgba(255,255,255,.55)}
.pl-pring{position:absolute;left:54%;top:50%;width:min(250px,56%);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:3.5px solid #fff;box-shadow:0 0 14px rgba(255,255,255,.9),0 0 46px rgba(255,255,255,.45),inset 0 0 18px rgba(255,255,255,.55);pointer-events:none;z-index:30;transition:box-shadow .35s ease,transform .35s cubic-bezier(.22,1,.36,1)}
.pl-flow.lit .pl-pring{box-shadow:0 0 18px #fff,0 0 70px rgba(255,255,255,.65),inset 0 0 26px rgba(255,255,255,.7);transform:translate(-50%,-50%) scale(1.03)}
.pl-halo{position:absolute;left:54%;top:50%;width:420px;height:420px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.22),transparent 62%);pointer-events:none}
.pl-flow .pl-ocn i{box-shadow:0 2px 8px rgba(0,30,80,.35)}
@media (max-width:860px){.pl-flow{height:340px}.pl-flow .pl-oc{width:104px}.pl-pring{width:200px}}
@media (prefers-reduced-motion:reduce){.pl-pring{transition:none}}
.pl-upimg{width:100%;height:100%;object-fit:cover;display:block}
.pl-upbar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 18px;border-radius:18px;border:1px solid color-mix(in srgb,var(--accent) 35%,var(--line));background:color-mix(in srgb,var(--accent) 6%,var(--panel));margin:0 0 14px;font-size:14px;color:var(--fg)}
.pl-upbtn{all:unset;cursor:pointer;font-weight:600;font-size:14px;padding:10px 18px;border-radius:999px;background:var(--accent);color:#fff;box-shadow:0 6px 16px -6px color-mix(in srgb,var(--accent) 60%,transparent)}.pl-upbtn:focus-visible{outline:2px solid var(--fg);outline-offset:3px}
.pl-up{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:20px 22px;margin:0 0 16px}
.pl-upg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:20px}
.pl-upf{display:flex;flex-direction:column;gap:8px;justify-content:center;align-items:flex-start;padding:22px;border-radius:16px;border:2px dashed color-mix(in srgb,var(--accent) 40%,var(--line));background:color-mix(in srgb,var(--accent) 5%,transparent);font-weight:600}
.pl-upf small{font-weight:400;color:var(--muted);font-size:12.5px}
.pl-upc{display:flex;flex-direction:column;gap:12px}.pl-upc label{display:flex;flex-direction:column;gap:5px}.pl-upl{font-size:12.5px;color:var(--muted);font-weight:600}
.pl-upn{display:flex;gap:14px;flex-wrap:wrap}.pl-upn label{flex-direction:row;align-items:center;gap:6px;font-size:14px}
.pl-up2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.pl-up input[type=date],.pl-up input[type=time],.pl-up input[type=url],.pl-up select,.pl-up textarea{border:1px solid var(--line);border-radius:12px;padding:9px 12px;background:var(--inner,transparent);color:var(--fg);font:inherit}
@media (max-width:860px){.pl-upg,.pl-up2{grid-template-columns:1fr}}
.pl-floor{position:absolute;left:6%;right:6%;bottom:6%;height:90px;background:radial-gradient(50% 100% at 50% 100%,rgba(255,122,26,.16),transparent 75%);pointer-events:none}
.pl-orgc{aspect-ratio:4/5;display:flex;flex-direction:column;gap:8px;padding:12px;background:linear-gradient(160deg,#241a14,#120d0a);color:#f6efe8;text-align:left;overflow:hidden}
.pl-orgi{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;background:#fff;color:var(--chc,#333)}.pl-orgi svg{width:14px;height:14px}
.pl-orgt{font-size:11.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.pl-orgd{margin-top:auto;font-size:10.5px;color:#a99d93}
@media (max-width:860px){.pl-stage{grid-template-columns:1fr;padding:20px}.pl-orbit{height:300px}.pl-oc{width:98px}}
/* carga */
.pl-ld{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:radial-gradient(600px 400px at 50% 45%,rgba(255,122,26,.22),transparent 70%),rgba(8,6,5,.94);backdrop-filter:blur(6px);opacity:0;transition:opacity .25s}
.pl-ld.on{opacity:1}.pl-ld.out{opacity:0}
.pl-ldst{position:relative;width:min(560px,92vw);height:340px;perspective:1100px}
.pl-ldc{position:absolute;left:50%;top:50%;width:150px;margin:-104px 0 0 -75px;border-radius:14px;overflow:hidden;transform-style:preserve-3d;box-shadow:0 30px 60px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.12),0 0 40px rgba(255,122,26,.25);animation:pl-deal 1.3s cubic-bezier(.22,1,.36,1) both,pl-float 3s ease-in-out infinite}
.pl-ldc::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.4) 45%,rgba(255,200,140,.22) 52%,transparent 64%);background-size:260% 100%;mix-blend-mode:screen;animation:pl-sheen 1.8s ease-in-out infinite}
@keyframes pl-deal{0%{transform:translate3d(0,120px,-200px) rotateX(60deg) scale(.6);opacity:0}60%{opacity:1}100%{transform:translate3d(var(--x),var(--y),0) rotateY(var(--ry)) rotateZ(var(--r)) scale(var(--s))}}
@keyframes pl-float{50%{transform:translate3d(var(--x),calc(var(--y) - 10px),0) rotateY(calc(var(--ry) * -1)) rotateZ(var(--r)) scale(var(--s))}}
@keyframes pl-sheen{0%{background-position:120% 0}100%{background-position:-60% 0}}
.pl-ldt{position:absolute;left:0;right:0;bottom:-74px;text-align:center}
.pl-ldt b{display:block;font-size:28px;font-weight:600;letter-spacing:-.02em;color:#f6efe8}.pl-ldt span{font-size:13.5px;color:#a99d93}
.pl-bar{width:220px;height:4px;border-radius:4px;background:rgba(255,255,255,.08);margin:14px auto 0;position:relative}
.pl-bar i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:4px;background:linear-gradient(90deg,transparent,#ff7a1a);box-shadow:0 0 12px #ff7a1a;animation:pl-load 1.6s cubic-bezier(.22,1,.36,1) forwards}
.pl-bar i::after{content:"";position:absolute;right:-5px;top:-4px;width:12px;height:12px;border-radius:50%;background:#ffd28a;box-shadow:0 0 14px #ff9a3a}
@keyframes pl-load{to{width:100%}}
/* visor */
.pl-v{position:fixed;inset:0;z-index:8000;background:rgba(10,8,7,.82);backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px;animation:pl-fade .2s ease}
@keyframes pl-fade{from{opacity:0}}
.pl-incal{margin-top:26px}
.pl-all{margin-top:26px;border:1px solid var(--line);border-radius:18px;background:var(--panel);overflow:hidden}
.pl-all>summary{list-style:none;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding:16px 20px}.pl-all>summary::-webkit-details-marker{display:none}
.pl-all>summary b{font:600 16px var(--display)}.pl-all>summary span{font-size:13px;color:var(--muted)}.pl-all[open]>summary{border-bottom:1px solid var(--line)}
.pl-allb{padding:18px 20px}
.pl-vin{position:relative;width:min(1180px,100%);max-height:calc(100vh - 40px);display:flex;flex-direction:column;gap:10px}
.pl-vtop{display:flex;justify-content:space-between;align-items:center;color:#cfc6be;font-size:13px}
.pl-x{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center;cursor:pointer}.pl-x:hover{background:rgba(255,255,255,.18)}
.pl-vg{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:18px;min-height:0;align-items:stretch}
.pl-vl{display:grid;place-items:center;min-height:0;border-radius:22px;background:radial-gradient(500px 300px at 50% 50%,rgba(255,122,26,.14),transparent 70%),#0e0b0a;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);padding:22px}
.pl-vart{position:relative;width:min(100%,calc((100vh - 140px) * var(--ar)));max-width:560px}
.pl-vart .pl-box{border-radius:14px;box-shadow:0 30px 70px -20px rgba(0,0,0,.7)}
.pl-sn{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#111;display:grid;place-items:center;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.3)}
.pl-sn.l{left:-14px}.pl-sn.r{right:-14px}.pl-sn:disabled{opacity:0;pointer-events:none}
.pl-dots{display:flex;gap:5px;justify-content:center;margin-top:12px}.pl-dots i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.3)}.pl-dots i.on{background:#ff7a1a;width:16px;border-radius:4px}
.pl-vtxt{width:min(100%,460px);aspect-ratio:4/5;border-radius:16px;background:#fff;color:#1c1917;padding:26px;display:flex;flex-direction:column;gap:14px;box-shadow:0 30px 70px -20px rgba(0,0,0,.7)}
.pl-vtn{display:inline-flex;align-items:center;gap:8px;font-weight:600;font-size:14px}.pl-vtn svg{width:18px;height:18px;color:var(--chc)}
.pl-vtxt p{margin:0;font-size:16px;line-height:1.55;flex:1;overflow:auto}.pl-vtf{font-size:12px;color:#78716c}
.pl-vr{background:#17120f;border-radius:22px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07);padding:24px;display:flex;flex-direction:column;gap:14px;color:#efe7df;overflow:auto;max-height:calc(100vh - 110px)}
.pl-eb{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#ffb27a}
.pl-vr h2{margin:0;font-size:24px;line-height:1.15;letter-spacing:-.02em;color:#fff}
.pl-meta{display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px;color:#a99d93}
.pl-st{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.07);color:#fff;font-weight:600;font-size:12.5px}.pl-st i{width:7px;height:7px;border-radius:50%}
.pl-nets{display:flex;gap:6px;flex-wrap:wrap}
.pl-nets button{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 12px;border-radius:999px;border:0;background:rgba(255,255,255,.06);color:#cfc6be;font:500 13px inherit;cursor:pointer}
.pl-nets button svg{width:15px;height:15px}.pl-nets button[aria-selected=true]{background:#fff;color:#111}
.pl-copy{background:rgba(255,255,255,.04);border-radius:14px;padding:14px 16px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.pl-lbl{font-size:11.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:#8a7f76}
.pl-copy p{margin:8px 0 0;font-size:14.5px;line-height:1.6;color:#efe7df}.pl-copy .pl-tags{color:#7cb3ff;font-size:13.5px}
.pl-met{display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:8px}
.pl-met div{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05)}.pl-met b{display:block;font-size:20px;color:#fff;font-variant-numeric:tabular-nums}.pl-met span{font-size:11.5px;color:#a99d93}
.pl-note{margin:0;font-size:12.5px;color:#8a7f76}
.pl-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:auto;padding-top:4px}
.pl-b{display:inline-flex;align-items:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;border:0;background:rgba(255,255,255,.1);color:#fff;font:600 13.5px inherit;cursor:pointer;text-decoration:none}
.pl-b:hover{background:rgba(255,255,255,.16)}.pl-b.pri{background:#ff7a1a}.pl-b.pri:hover{filter:brightness(1.06)}.pl-b.ghost{background:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}
.pl-b svg{width:15px;height:15px}.pl-cal .pl-b{background:var(--ink,#111);height:32px}
.pl-vn{position:absolute;top:50%;width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;display:grid;place-items:center;cursor:pointer}
.pl-vn.l{left:-62px}.pl-vn.r{right:-62px}.pl-vn:disabled{opacity:.25;cursor:default}
@media (max-width:1320px){.pl-vn.l{left:8px}.pl-vn.r{right:8px}.pl-vn{top:auto;bottom:8px}}
@media (max-width:900px){.pl-vg{grid-template-columns:1fr}.pl-vin{overflow:auto}.pl-vr{max-height:none}}
`;document.head.appendChild(st)}
})();
