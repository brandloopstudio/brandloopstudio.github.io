/* Brandloop · Vista del feed
   Muestra las piezas de la parrilla como se verían publicadas: el perfil de Instagram en la grilla 3:4
   (como la muestra Instagram desde 2025) y el inicio de Instagram, Facebook y LinkedIn con el texto de cada red.
   También revisa el feed (portadas iguales seguidas, días sin publicar, piezas por aprobar) y deja probar otro orden
   arrastrando las piezas antes de cambiar las fechas.
   Depende de globales de app/index.html: S, A, client, esc, render, dzOf, postV, kindOf, STATUS, logoFor, write, col, toast. */
(function(){
"use strict";
const NETS={ig:{name:"Instagram",key:"Instagram",org:"ig"},fb:{name:"Facebook",key:"Facebook",org:"fb"},li:{name:"LinkedIn",key:"LinkedIn",org:"li"}};
const GRID_R=4/3; /* alto/ancho de la celda de la grilla de Instagram (3:4) */
const st=()=>S.feed||(S.feed={net:"ig",mode:"grid",crop:false,states:true,undated:false,order:null,orderKey:"",open:null,slide:0,hl:null});
const E=s=>typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const SV=(d,w=22)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
  grid:SV('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'),
  reel:SV('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 8h18M8 3l3 5M14 3l3 5"/><path d="M10 11.5v5l4.5-2.5z" fill="currentColor"/>'),
  tag:SV('<path d="M4 20c1.5-3.5 4.4-5 8-5s6.5 1.5 8 5"/><circle cx="12" cy="9" r="3.5"/><rect x="2.5" y="2.5" width="19" height="19" rx="4"/>'),
  heart:SV('<path d="M12 20s-7-4.4-9.2-9C1.4 7.9 3.4 4.5 6.8 4.5c2 0 3.5 1.1 5.2 3 1.7-1.9 3.2-3 5.2-3 3.4 0 5.4 3.4 4 6.5C19 15.6 12 20 12 20z"/>'),
  com:SV('<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.3A8.5 8.5 0 1 1 20.5 12z"/>'),
  send:SV('<path d="M21 3 10 14M21 3l-6.5 18-4-8-8-4z"/>'),
  save:SV('<path d="M6 3.5h12v17l-6-4.2-6 4.2z"/>'),
  multi:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 3h11a3 3 0 0 1 3 3v11h-2V6a1 1 0 0 0-1-1H7z" fill="#fff"/><rect x="3" y="7" width="14" height="14" rx="2.5" fill="#fff"/></svg>',
  play:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="#fff"/></svg>',
  more:SV('<circle cx="5" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="19" cy="12" r="1.2" fill="currentColor"/>'),
  globe:SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',13),
  like:SV('<path d="M7 11v9H4v-9zM7 11l4-7c1.4 0 2.3 1 2 2.5L12.5 10H18a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>',18),
  share:SV('<path d="M14 5l7 7-7 7v-4c-5 0-8 1.5-11 5 1-6 4-10 11-11z"/>',18),
  left:SV('<path d="m15 5-7 7 7 7"/>'),right:SV('<path d="m9 5 7 7-7 7"/>'),x:SV('<path d="M6 6l12 12M18 6 6 18"/>'),
  check:SV('<path d="m5 12.5 4.5 4.5L19 7.5"/>',16),drag:SV('<circle cx="9" cy="6" r="1.3" fill="currentColor"/><circle cx="15" cy="6" r="1.3" fill="currentColor"/><circle cx="9" cy="12" r="1.3" fill="currentColor"/><circle cx="15" cy="12" r="1.3" fill="currentColor"/><circle cx="9" cy="18" r="1.3" fill="currentColor"/><circle cx="15" cy="18" r="1.3" fill="currentColor"/>',16)
};
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const pd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const fdate=s=>{const d=pd(s);return d?`${d.getDate()} ${MES[d.getMonth()]}`:"Sin fecha"};
const nf=n=>n==null?"—":Number(n)>=10000?(Number(n)/1000).toLocaleString("es",{maximumFractionDigits:1})+" mil":Number(n).toLocaleString("es");

/* ---------- qué piezas entran ---------- */
const isFeedPiece=p=>{const f=String(p.format||"")+" "+String(p.channel||"");return !/histori|story|stories|email|correo|portada de facebook/i.test(f)&&!(String(p.channel||"")==="Web"&&!(p.variants||[]).some(v=>v.network!=="Web"))};
const onNet=(p,k)=>p.channel===k||(p.variants||[]).some(v=>v&&v.network===k);
const copyFor=(p,net)=>{const v=(p.variants||[]).find(x=>x&&x.network===NETS[net].key&&x.copy)||(p.variants||[]).find(x=>x&&x.copy);return {copy:v?v.copy:(p.caption||""),tags:v?(v.hashtags||[]):(p.hashtags||[])}};
const kindP=p=>typeof kindOf==="function"?kindOf(p.format):(/video|reel/i.test(p.format||"")?"video":/carrusel/i.test(p.format||"")?"carousel":"static");
function design(p,c){try{return typeof dzOf==="function"?dzOf(p,c):null}catch(e){return null}}
function sizeOf(p,c){const D=design(p,c);if(D)return [D.w||1080,D.h||1350,D.slides.length];if(p.video)return [p.vw||1080,p.vh||1920,1];return kindP(p)==="video"?[1080,1920,1]:[1080,1350,Math.max(1,kindP(p)==="carousel"?(p.scenes||[]).filter(Boolean).length:1)]}
/* la "firma" de una portada: la estructura de su primera lámina sin textos ni números, para ver si dos piezas usan la misma plantilla */
function coverSig(p,c){const D=design(p,c);if(!D)return "k:"+kindP(p)+":"+(p.layout||"")+":"+(p.theme||"");const h=String(D.slides[0]||"").replace(/>[^<]*</g,"><").replace(/\d+(\.\d+)?/g,"").replace(/\s+/g," ").slice(0,6000);let x=0;for(let i=0;i<h.length;i++)x=(x*31+h.charCodeAt(i))|0;return (D.style||D.by||"")+":"+(D.bg||"")+":"+x}

function pieces(ps,c){
  const F=st(),net=F.net;
  const mine=ps.filter(p=>isFeedPiece(p)&&(onNet(p,NETS[net].key)||!(p.variants||[]).length&&!p.channel));
  const base=mine.length?mine:ps.filter(isFeedPiece);
  const dated=base.filter(p=>p.date),undated=base.filter(p=>!p.date);
  let list=[...dated].sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.time||"").localeCompare(String(a.time||"")));
  if(F.undated)list=[...undated,...list];
  /* lo que ya está en el perfil: piezas anteriores al mes elegido (máx. 9) */
  const first=list.length?String(list[list.length-1].date||""):"";
  const ids=new Set(list.map(p=>p.id));
  const prev=first?(S.posts||[]).filter(p=>!p.campaign&&!ids.has(p.id)&&isFeedPiece(p)&&p.date&&String(p.date)<first&&onNet(p,NETS[net].key)&&design(p,c)).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,9):[];
  /* orden de prueba (arrastrar) */
  const key=(S.cid||"")+"|"+net+"|"+list.map(p=>p.id).sort().join(",");
  if(F.order&&F.orderKey===key){const by=new Map(list.map(p=>[p.id,p]));const o=F.order.map(id=>by.get(id)).filter(Boolean);if(o.length===list.length)list=o}else if(F.orderKey!==key){F.order=null;F.orderKey=key}
  return {list,prev,undated:undated.length,trial:!!F.order};
}

/* ---------- revisión del feed ---------- */
function review(list,c){
  const out=[];const sig=list.map(p=>coverSig(p,c));
  const done=i=>list[i]&&list[i].status==="published";const pairs=[];for(let i=0;i<list.length;i++){if(i%3<2&&i+1<list.length&&sig[i]===sig[i+1]&&!(done(i)&&done(i+1)))pairs.push([i,i+1]);if(i+3<list.length&&sig[i]===sig[i+3]&&!(done(i)&&done(i+3)))pairs.push([i,i+3])}
  if(pairs.length){const ids=[...new Set(pairs.flat())].map(i=>list[i].id);out.push({k:"same",tone:"warn",t:pairs.length===1?"Dos portadas seguidas con el mismo diseño":`${pairs.length} pares de portadas seguidas con el mismo diseño`,s:"Juntas en la grilla se ven repetidas. Cambia el estilo de una o muévelas.",ids})}
  const dated=list.filter(p=>p.date).map(p=>pd(p.date)).sort((a,b)=>a-b);let gap=0,ga=null,gb=null;for(let i=1;i<dated.length;i++){const d=Math.round((dated[i]-dated[i-1])/864e5);if(d>gap){gap=d;ga=dated[i-1];gb=dated[i]}}
  if(gap>5)out.push({k:"gap",tone:"info",t:`${gap} días sin publicar`,s:`Entre el ${ga.getDate()} de ${MES[ga.getMonth()]} y el ${gb.getDate()} de ${MES[gb.getMonth()]}. El perfil se ve quieto en esos días.`,ids:[]});
  const pend=list.filter(p=>p.status==="pending"||p.status==="changes"||p.status==="draft");
  if(pend.length)out.push({k:"pend",tone:"warn",t:`${pend.length} ${pend.length===1?"pieza espera":"piezas esperan"} aprobación`,s:"Se ven en el feed, pero no salen hasta que alguien las apruebe.",ids:pend.map(p=>p.id)});
  const nod=list.filter(p=>!p.real&&!design(p,c)&&!p.video);
  if(nod.length)out.push({k:"nod",tone:"info",t:`${nod.length} ${nod.length===1?"pieza aún no tiene":"piezas aún no tienen"} diseño final`,s:"Se muestran con su boceto. Al diseñarlas aparecen aquí como quedarán.",ids:nod.map(p=>p.id)});
  if(!out.length&&list.length)out.push({k:"ok",tone:"ok",t:"El feed se ve variado",s:"No hay portadas iguales juntas ni huecos largos entre publicaciones.",ids:[]});
  return out;
}

/* ---------- medios ---------- */
/* una lámina dentro de una caja con proporción fija, recortada al centro como lo hace la red */
function slideBox(p,c,i,ratio,cls=""){
  const [W,H]=sizeOf(p,c);const D=design(p,c);
  const inner=D?`<div class="dz fd-dz" data-pid="${E(p.id)}" data-slide="${i}" style="--dw:${W};--dh:${H};--br:${ratio}"></div>`
    :p.video?`<video class="fd-cv" src="${E(p.video)}" ${p.poster?`poster="${E(p.poster)}"`:""} muted playsinline preload="metadata"></video>`
    :`<canvas class="pv fd-cv" data-pid="${E(p.id)}" data-slide="${i}"></canvas>`;
  return `<div class="fd-box ${cls}" style="aspect-ratio:1/${ratio};--r:${ratio}">${inner}</div>`;
}
const feedRatio=(p,c)=>{const [W,H]=sizeOf(p,c);return Math.min(H/W,1.25)}; /* en el inicio la red muestra hasta 4:5 */
function cropMask(p,c){const [W,H]=sizeOf(p,c);const r=H/W,fr=feedRatio(p,c);
  /* la caja del inicio ya está recortada a fr; dentro de ella marcamos lo que queda en la grilla 3:4 */
  const rr=fr; if(rr<GRID_R){const v=rr/GRID_R;const s=(1-v)/2*100;return `<div class="fd-crop" style="--cx:${s}%;--cy:0%"><span>Así se recorta en la grilla</span></div>`}
  const v=GRID_R/rr;const s=(1-v)/2*100;return `<div class="fd-crop" style="--cx:0%;--cy:${s}%"><span>Así se recorta en la grilla</span></div>`;
}
function media(p,c,{crop=false}={}){const [,,n]=sizeOf(p,c);const fr=feedRatio(p,c);
  if(n>1)return `<div class="fd-car" tabindex="0" aria-label="Carrusel de ${n} láminas">${Array.from({length:n},(_,i)=>`<div class="fd-sl">${slideBox(p,c,i,fr)}${crop&&i===0?cropMask(p,c):""}</div>`).join("")}</div><div class="fd-dots">${Array.from({length:Math.min(n,10)},(_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`;
  return `<div class="fd-sl">${slideBox(p,c,0,fr)}${crop?cropMask(p,c):""}</div>`;
}

/* ---------- marca ---------- */
function org(c,net){const O=S.organic||[];const s=O.find(x=>x.id==="sum_"+NETS[net].org);return s||null}
function handle(c){const s=org(c,"ig");const u=s&&s.text?String(s.text):String(c.name||"marca").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9._]/g,"");return u.replace(/^@/,"")}
function avatar(c,size=56){let L=null;try{L=typeof logoFor==="function"?logoFor(c,true):null}catch(e){}const col=c.color||"#111";
  return `<span class="fd-av" style="--av:${size}px;background:${E(col)}">${L?`<img src="${E(L.url)}" alt="" style="${L.f?"filter:"+E(L.f):""}">`:`<b>${E(String(c.name||"?").slice(0,1))}</b>`}</span>`}
const capHTML=(t,max)=>{const s=String(t||"");const cut=s.length>max;return E(cut?s.slice(0,max).replace(/\s+\S*$/,""):s).replace(/\n/g,"<br>")+(cut?`<span class="fd-more">… más</span>`:"")};

/* ---------- Instagram: perfil ---------- */
function igProfile(c,L,F){const s=org(c,"ig");const m=(s&&s.m)||{};
  const tile=(p,i,old)=>{const [W,H,n]=sizeOf(p,c);const k=kindP(p);const hl=F.hl&&F.hl.includes(p.id);
    const badge=n>1?I.multi:(k==="video"||p.video)?I.play:"";
    return `<div role="button" tabindex="0" class="fd-t${old?" old":""}${hl?" hl":""}" data-act="feedOpen" data-id="${E(p.id)}" ${old||!S.canWrite?"":`draggable="true" data-fdrag="${E(p.id)}"`} aria-label="${E((p.title||"Pieza")+" · "+fdate(p.date))}" title="${E((p.title||"")+" · "+fdate(p.date))}">
      ${slideBox(p,c,0,GRID_R)}${badge?`<span class="fd-b">${badge}</span>`:""}
      ${F.states&&!old?`<span class="fd-st st-${E(p.status||"draft")}"><i></i>${E(fdate(p.date))}</span>`:""}</div>`};
  return `<div class="fd-ig">
    <div class="fd-igh"><b class="fd-user">${E(handle(c))}</b><span class="fd-ico">${I.more}</span></div>
    <div class="fd-prof">${avatar(c,76)}<div class="fd-stats"><span><b>${nf((m.media||0)+L.list.filter(p=>p.status!=="published").length||null)}</b>publicaciones</span><span><b>${nf(m.followers)}</b>seguidores</span><span><b>—</b>seguidos</span></div></div>
    <div class="fd-bio"><b>${E(c.name||"")}</b>${c.tagline||c.desc?`<span>${E(String(c.tagline||c.desc).slice(0,120))}</span>`:""}</div>
    <div class="fd-btns"><span>Seguir</span><span>Mensaje</span></div>
    <div class="fd-tabs"><span class="on">${I.grid}</span><span>${I.reel}</span><span>${I.tag}</span></div>
    ${L.list.length||L.prev.length?`<div class="fd-grid" data-fgrid>${L.list.map((p,i)=>tile(p,i,false)).join("")}${L.prev.map(p=>tile(p,0,true)).join("")}</div>`:`<div class="fd-empty">No hay piezas para Instagram con estos filtros.</div>`}
  </div>`;
}

/* ---------- inicio de cada red ---------- */
function igPost(p,c,F){const {copy,tags}=copyFor(p,"ig");return `<article class="fd-post" data-act="feedOpen" data-id="${E(p.id)}">
  <header class="fd-ph">${avatar(c,32)}<b>${E(handle(c))}</b>${F.states?`<span class="pill st-${E(p.status||"draft")}">${E((typeof STATUS!=="undefined"&&STATUS[p.status])||p.status||"")}</span>`:""}<span class="fd-ico">${I.more}</span></header>
  ${media(p,c,{crop:F.crop})}
  <div class="fd-acts">${I.heart}${I.com}${I.send}<span class="sp"></span>${I.save}</div>
  <p class="fd-cap"><b>${E(handle(c))}</b> ${capHTML(copy,140)}${tags.length?`<span class="fd-tags">${E(tags.slice(0,6).join(" "))}</span>`:""}</p>
  <span class="fd-when">${E(fdate(p.date))}${p.time?" · "+E(p.time):""}</span></article>`}
function fbPost(p,c,F){const {copy}=copyFor(p,"fb");return `<article class="fd-post fb" data-act="feedOpen" data-id="${E(p.id)}">
  <header class="fd-ph">${avatar(c,40)}<div class="fd-pn"><b>${E(c.name||"")}</b><span>${E(fdate(p.date))} · ${I.globe}</span></div>${F.states?`<span class="pill st-${E(p.status||"draft")}">${E((typeof STATUS!=="undefined"&&STATUS[p.status])||"")}</span>`:""}<span class="fd-ico">${I.more}</span></header>
  <p class="fd-txt">${capHTML(copy,220)}</p>
  ${media(p,c,{crop:false})}
  <div class="fd-bar"><span>${I.like} Me gusta</span><span>${I.com} Comentar</span><span>${I.share} Compartir</span></div></article>`}
function liPost(p,c,F){const {copy,tags}=copyFor(p,"li");const s=org(c,"li");return `<article class="fd-post li" data-act="feedOpen" data-id="${E(p.id)}">
  <header class="fd-ph">${avatar(c,44)}<div class="fd-pn"><b>${E(c.name||"")}</b><span>${s&&s.m&&s.m.followers?nf(s.m.followers)+" seguidores":"Página de empresa"}</span><span>${E(fdate(p.date))} · ${I.globe}</span></div>${F.states?`<span class="pill st-${E(p.status||"draft")}">${E((typeof STATUS!=="undefined"&&STATUS[p.status])||"")}</span>`:""}</header>
  <p class="fd-txt">${capHTML(copy,200)}${tags.length?` <span class="fd-tags">${E(tags.slice(0,4).join(" "))}</span>`:""}</p>
  ${media(p,c,{crop:false})}
  <div class="fd-bar"><span>${I.like} Recomendar</span><span>${I.com} Comentar</span><span>${I.share} Compartir</span><span>${I.send} Enviar</span></div></article>`}
function home(c,L,F){const fn=F.net==="fb"?fbPost:F.net==="li"?liPost:igPost;const list=[...L.list].sort((a,b)=>String(a.date||"0").localeCompare(String(b.date||"0")));
  return `<div class="fd-home ${F.net}">${F.net==="ig"?`<div class="fd-igh"><b class="fd-logo">Instagram</b><span class="fd-ico">${I.heart}${I.send}</span></div>`:F.net==="fb"?`<div class="fd-igh fb"><b class="fd-logo">facebook</b></div>`:`<div class="fd-igh li"><b class="fd-logo">in</b><span class="fd-srch">Buscar</span></div>`}
   ${list.length?list.map(p=>fn(p,c,F)).join(""):`<div class="fd-empty">No hay piezas para ${E(NETS[F.net].name)} con estos filtros.</div>`}</div>`}

/* ---------- ventana de una pieza ---------- */
function lightbox(c,F){const p=(typeof postV==="function"?postV(F.open):null)||(S.posts||[]).find(x=>x.id===F.open);if(!p)return "";
  const [W,H,n]=sizeOf(p,c);const i=Math.max(0,Math.min(F.slide||0,n-1));const {copy,tags}=copyFor(p,F.net);const w=S.canWrite;
  const nets=(p.variants||[]).filter(v=>v&&v.copy).map(v=>v.network).filter(x=>x!=="Web");
  return `<div class="fd-lb" role="dialog" aria-modal="true" aria-label="${E(p.title||"Pieza")}" data-fdlb>
   <button type="button" class="fd-lbx" data-act="feedClose" aria-label="Cerrar">${I.x}</button>
   <div class="fd-lbin">
    <div class="fd-lbm">${slideBox(p,c,i,H/W,"big")}
     ${n>1?`<button type="button" class="fd-nv l" data-act="feedSlide" data-n="-1" aria-label="Lámina anterior" ${i?"":"disabled"}>${I.left}</button><button type="button" class="fd-nv r" data-act="feedSlide" data-n="1" aria-label="Lámina siguiente" ${i<n-1?"":"disabled"}>${I.right}</button><span class="fd-cnt">${i+1} / ${n}</span>`:""}</div>
    <aside class="fd-lbs">
     <header class="fd-ph">${avatar(c,36)}<div class="fd-pn"><b>${E(F.net==="ig"?handle(c):c.name)}</b><span>${E(fdate(p.date))}${p.time?" · "+E(p.time):""} · ${E(p.format||"Post")}</span></div></header>
     <span class="pill st-${E(p.status||"draft")}">${E((typeof STATUS!=="undefined"&&STATUS[p.status])||p.status||"")}</span>
     <h3>${E(p.title||"")}</h3>
     <p class="fd-lbc">${E(copy).replace(/\n/g,"<br>")}${tags.length?`<span class="fd-tags">${E(tags.join(" "))}</span>`:""}</p>
     ${nets.length>1?`<p class="fd-lbn">Texto de ${E(NETS[F.net].name)}. También tiene versión para ${E(nets.filter(x=>x!==NETS[F.net].key).join(", "))}.</p>`:""}
     <div class="fd-lba">${w&&p.status!=="approved"&&p.status!=="published"?`<button class="btn ink sm" data-act="status" data-id="${E(p.id)}" data-s="approved">${I.check} Aprobar</button>`:""}
      ${w&&p.status!=="published"?`<button class="btn sm" data-act="feedChange" data-id="${E(p.id)}">Pedir cambios</button>`:""}
      <button class="btn ghost sm" data-act="feedCard" data-id="${E(p.id)}">Ver en la parrilla</button></div>
     ${w&&F.net==="ig"&&F.mode==="grid"&&lastIds.includes(p.id)&&lastIds.length>1?`<div class="fd-mv"><span>Probar en otro lugar de la grilla</span><button class="btn sm" data-act="feedMove" data-id="${E(p.id)}" data-n="-1" ${lastPos(p.id)>0?"":"disabled"}>${I.left} Antes</button><button class="btn sm" data-act="feedMove" data-id="${E(p.id)}" data-n="1" ${lastPos(p.id)<lastIds.length-1?"":"disabled"}>Después ${I.right}</button></div>`:""}
    </aside></div></div>`}

/* ---------- vista completa ---------- */
function feedView(ps,c){const F=st();if(F.net!=="ig"&&F.mode==="grid")F.mode="home";
  const L=pieces(ps,c);const R=review(L.list,c);lastR=R;lastIds=L.list.map(p=>p.id);
  if(F.hlk){const r=R.find(x=>x.k===F.hlk);F.hl=r&&r.ids.length?r.ids:null;if(!F.hl)F.hlk=null}
  if(F.open&&!(S.posts||[]).some(p=>p.id===F.open))F.open=null;
  const scr=F.scr||0;requestAnimationFrame(()=>{const el=document.querySelector(".fd-scr");if(el&&Math.abs(el.scrollTop-scr)>2)el.scrollTop=scr});
  const netBtn=k=>`<button type="button" data-act="feedNet" data-v="${k}" aria-pressed="${F.net===k}">${E(NETS[k].name)}</button>`;
  const tog=(k,label,dis)=>`<label class="fd-tg"><input type="checkbox" data-fdtog="${k}" ${F[k]?"checked":""} ${dis?"disabled":""}><span></span>${label}</label>`;
  const igMode=F.net==="ig"?`<div class="seg" role="group" aria-label="Pantalla"><button type="button" data-act="feedMode" data-v="grid" aria-pressed="${F.mode==="grid"}">Perfil</button><button type="button" data-act="feedMode" data-v="home" aria-pressed="${F.mode==="home"}">Inicio</button></div>`:"";
  const ordering=F.net==="ig"&&F.mode==="grid"&&S.canWrite&&L.list.length>1;
  return `<section class="fd-wrap">
   <div class="fd-phone"><div class="fd-scr">${F.net==="ig"&&F.mode==="grid"?igProfile(c,L,F):home(c,L,F)}</div></div>
   <aside class="fd-side">
    <div class="fd-card"><h3>Cómo se verá</h3>
     <div class="seg fd-nets" role="group" aria-label="Red">${netBtn("ig")}${netBtn("fb")}${netBtn("li")}</div>${igMode}
     <div class="fd-tgs">${tog("states","Mostrar fecha y estado")}${F.net==="ig"&&F.mode==="home"?tog("crop","Marcar el recorte de la grilla"):""}${L.undated?tog("undated",`Incluir ${L.undated} sin fecha`):""}</div>
     <p class="fd-note">${F.net==="ig"?"Instagram muestra el perfil en celdas 3:4. A una pieza 4:5 le recorta unos 34 px de cada lado; una 3:4 se ve completa.":F.net==="fb"?"Facebook muestra el texto arriba y la pieza completa hasta 4:5.":"LinkedIn muestra el texto arriba (corta en unas 3 líneas) y la pieza debajo."}</p></div>
    ${ordering?`<div class="fd-card"><h3>${I.drag} Probar otro orden</h3><p class="fd-note">Arrastra las piezas en la grilla para ver cómo combinan. No cambia nada hasta que apliques el orden.</p>
     ${L.trial?`<div class="fd-row"><button class="btn ink sm" data-act="feedApply">Aplicar este orden a las fechas</button><button class="btn ghost sm" data-act="feedReset">Volver al orden real</button></div>`:""}</div>`:""}
    <div class="fd-card"><h3>Revisión del feed</h3><ul class="fd-rev">${R.map(r=>`<li class="t-${r.tone}"><button type="button" data-act="feedHl" data-k="${r.k}" ${r.ids.length?"":"disabled"} aria-pressed="${F.hl&&F.hlk===r.k}"><i></i><span><b>${E(r.t)}</b><em>${E(r.s)}</em></span></button></li>`).join("")}</ul></div>
   </aside>
   ${F.open?lightbox(c,F):""}
  </section>`;
}

/* ---------- acciones ---------- */
let lastR=null,lastIds=[];const lastPos=id=>{const F=S.feed||{};const o=F.order&&F.order.length===lastIds.length?F.order:lastIds;return o.indexOf(id)};
Object.assign(A,{
  feedNet:b=>{const F=st();F.net=b.dataset.v;F.mode=F.net==="ig"?F.mode:"home";F.hl=null;F.hlk=null;F.scr=0;render()},
  feedMode:b=>{const F=st();F.mode=b.dataset.v;F.scr=0;render()},
  feedOpen:b=>{const F=st();F.open=b.dataset.id;F.slide=0;render()},
  feedClose:()=>{st().open=null;render()},
  feedSlide:b=>{const F=st();F.slide=(F.slide||0)+Number(b.dataset.n||0);render()},
  feedCard:b=>{const F=st();F.open=null;S.postView="cards";A.goPost&&A.goPost(b)},
  feedChange:b=>{const F=st();F.open=null;S.postView="cards";S.changeFor=b.dataset.id;A.goPost&&A.goPost(b);setTimeout(()=>{const t=document.getElementById("chg-"+b.dataset.id);if(t){t.focus({preventScroll:true});t.scrollIntoView({block:"center"})}},60)},
  feedMove:b=>{const F=st();const ids=(F.order&&F.order.length===lastIds.length?F.order:lastIds).slice();const a=ids.indexOf(b.dataset.id);const k=a+Number(b.dataset.n||0);if(a<0||k<0||k>=ids.length)return;ids.splice(a,1);ids.splice(k,0,b.dataset.id);F.order=ids;render()},
  feedHl:b=>{const F=st();if(F.hlk===b.dataset.k){F.hl=null;F.hlk=null}else{const r=(lastR||[]).find(x=>x.k===b.dataset.k);F.hl=r?r.ids:null;F.hlk=b.dataset.k}render()},
  feedReset:()=>{st().order=null;render()},
  feedApply:async()=>{const F=st();const c=client();if(!F.order||!S.canWrite)return;
    const list=F.order.map(id=>(S.posts||[]).find(p=>p.id===id)).filter(Boolean);
    const dates=list.map(p=>p.date).filter(Boolean).sort().reverse();
    if(dates.length!==list.length){toast&&toast("Pon fecha a todas las piezas antes de aplicar el orden");return}
    const ch=list.map((p,i)=>[p,dates[i]]).filter(([p,d])=>p.date!==d);
    if(!ch.length){F.order=null;render();return}
    const ok=await write(()=>Promise.all(ch.map(([p,d])=>col("posts").doc(p.id).update({date:d}))),`Orden aplicado: ${ch.length} ${ch.length===1?"pieza cambió":"piezas cambiaron"} de fecha`);
    if(ok!==false){F.order=null;render()}}
});
window.feedView=feedView;

document.addEventListener("change",e=>{const el=e.target;if(!el.dataset||el.dataset.fdtog==null)return;const F=st();F[el.dataset.fdtog]=el.checked;render()});
document.addEventListener("keydown",e=>{const F=S.feed;if(!F||!F.open||S.view!=="posts"||S.postView!=="feed")return;
  if(e.key==="Escape"){F.open=null;render()}else if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const c=client();const p=(S.posts||[]).find(x=>x.id===F.open);if(!p)return;const n=sizeOf(p,c)[2];const k=(F.slide||0)+(e.key==="ArrowRight"?1:-1);if(k>=0&&k<n){F.slide=k;render()}}});
document.addEventListener("click",e=>{const lb=e.target.closest&&e.target.closest("[data-fdlb]");if(lb&&e.target===lb){st().open=null;render()}});
document.addEventListener("keydown",e=>{const t=e.target;if((e.key==="Enter"||e.key===" ")&&t.classList&&t.classList.contains("fd-t")){e.preventDefault();t.click()}});
/* puntos del carrusel en el inicio; y recordar dónde iba la pantalla del teléfono entre un render y otro */
document.addEventListener("scroll",e=>{const t=e.target;if(t.classList&&t.classList.contains("fd-scr")){st().scr=t.scrollTop;return}if(!t.classList||!t.classList.contains("fd-car"))return;const n=t.children.length;const k=Math.round(t.scrollLeft/(t.clientWidth||1));const d=t.nextElementSibling;if(d&&d.classList.contains("fd-dots"))[...d.children].forEach((x,i)=>x.classList.toggle("on",i===Math.min(k,d.children.length-1)))},true);
/* arrastrar para probar otro orden */
let dragId=null;
document.addEventListener("dragstart",e=>{const t=e.target.closest&&e.target.closest("[data-fdrag]");if(!t)return;dragId=t.dataset.fdrag;t.classList.add("dragging");try{e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",dragId)}catch(_){}});
document.addEventListener("dragover",e=>{const t=e.target.closest&&e.target.closest("[data-fdrag]");if(!t||!dragId)return;e.preventDefault();document.querySelectorAll(".fd-t.over").forEach(x=>x!==t&&x.classList.remove("over"));t.classList.add("over")});
document.addEventListener("dragend",()=>{dragId=null;document.querySelectorAll(".fd-t.over,.fd-t.dragging").forEach(x=>x.classList.remove("over","dragging"))});
document.addEventListener("drop",e=>{const t=e.target.closest&&e.target.closest("[data-fdrag]");if(!t||!dragId)return;e.preventDefault();const F=st();
  const ids=[...document.querySelectorAll("[data-fgrid] [data-fdrag]")].map(x=>x.dataset.fdrag);const a=ids.indexOf(dragId),b=ids.indexOf(t.dataset.fdrag);dragId=null;if(a<0||b<0||a===b){render();return}
  const [m]=ids.splice(a,1);ids.splice(b,0,m);F.order=ids;render()});

/* ---------- estilos ---------- */
const css=`
.fd-wrap{display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:24px;align-items:start}
@media (max-width:900px){.fd-wrap{grid-template-columns:minmax(0,1fr)}.fd-side{order:-1}}
.fd-phone{background:#0b0b0c;border-radius:44px;padding:12px;box-shadow:0 30px 60px -20px rgba(0,0,0,.45),inset 0 0 0 1.5px #2b2b2e;max-width:420px;width:100%;margin:0 auto;position:sticky;top:12px}
.fd-scr{background:#fff;color:#0c0c0d;border-radius:34px;overflow:hidden auto;height:min(82vh,860px);scrollbar-width:none;font:14px/1.35 -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.fd-scr::-webkit-scrollbar{display:none}
.fd-igh{display:flex;align-items:center;justify-content:space-between;padding:16px 16px 8px;position:sticky;top:0;background:#fff;z-index:3}
.fd-user{font-size:18px;font-weight:700}.fd-logo{font:600 22px/1 "Grand Hotel","Billabong",cursive,-apple-system}.fd-igh.fb .fd-logo{font:800 26px/1 -apple-system,"Segoe UI",sans-serif;color:#0866ff;letter-spacing:-.04em}
.fd-igh.li{background:#fff}.fd-igh.li .fd-logo{background:#0a66c2;color:#fff;border-radius:5px;padding:3px 5px;font:800 18px/1 -apple-system,sans-serif}.fd-srch{flex:1;margin-left:10px;background:#eef3f8;border-radius:6px;padding:7px 10px;color:#666;font-size:13px}
.fd-ico{display:inline-flex;gap:14px;color:#0c0c0d}
.fd-prof{display:flex;align-items:center;gap:20px;padding:6px 16px}
.fd-av{width:var(--av);height:var(--av);border-radius:50%;flex:none;display:inline-grid;place-items:center;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.08)}
.fd-av img{width:66%;height:66%;object-fit:contain}.fd-av b{color:#fff;font-size:calc(var(--av)*.42)}
.fd-stats{flex:1;display:flex;justify-content:space-around;text-align:center}.fd-stats span{display:flex;flex-direction:column;font-size:13px;color:#333}.fd-stats b{font-size:17px;color:#0c0c0d}
.fd-bio{padding:8px 16px 4px;display:flex;flex-direction:column;gap:2px;font-size:13.5px}.fd-bio span{color:#333}
.fd-btns{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:10px 16px}.fd-btns span{background:#efefef;border-radius:8px;text-align:center;padding:7px;font-weight:600;font-size:13.5px}.fd-btns span:first-child{background:#0095f6;color:#fff}
.fd-tabs{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #dbdbdb;color:#8e8e8e}.fd-tabs span{display:grid;place-items:center;padding:10px}.fd-tabs .on{color:#0c0c0d;box-shadow:inset 0 -1.5px 0 #0c0c0d}
.fd-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px}
.fd-t{position:relative;display:block;cursor:pointer;background:#111;overflow:hidden;outline-offset:-3px;-webkit-user-select:none;user-select:none}
.fd-t:focus-visible{outline:3px solid var(--accent)}
.fd-t.old{filter:saturate(.85)}.fd-t.old::after{content:"";position:absolute;inset:0;background:rgba(255,255,255,.18)}
.fd-t.hl{outline:3px solid var(--accent);animation:fdpulse 1.4s ease-in-out infinite}
@keyframes fdpulse{50%{outline-color:transparent}}
.fd-t.dragging{opacity:.4}.fd-t.over{outline:3px dashed var(--accent)}
.fd-t[draggable="true"]{cursor:grab}
.fd-box{position:relative;overflow:hidden;background:#111;width:100%}
.fd-box .fd-dz{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100%,calc(100% * var(--br) * var(--dw) / var(--dh)));border-radius:0}
.fd-box .fd-cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.fd-b{position:absolute;top:6px;right:6px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5));line-height:0}
.fd-st{position:absolute;left:5px;bottom:5px;display:inline-flex;align-items:center;gap:4px;background:rgba(0,0,0,.62);color:#fff;font:600 10.5px/1 -apple-system,sans-serif;padding:4px 6px;border-radius:999px;backdrop-filter:blur(4px)}
.fd-st i{width:7px;height:7px;border-radius:50%;background:var(--pc,#aaa)}
.fd-empty{padding:40px 20px;text-align:center;color:#777}
.fd-home{background:#fff}.fd-home.fb{background:#e9ebee}.fd-home.li{background:#f4f2ee}
.fd-post{display:block;background:#fff;cursor:pointer;padding-bottom:10px}
.fd-home.fb .fd-post,.fd-home.li .fd-post{margin-bottom:8px}
.fd-ph{display:flex;align-items:center;gap:10px;padding:10px 12px}.fd-ph>b{font-size:13.5px}.fd-ph .pill{margin-left:auto;font-size:11px}.fd-ph .fd-ico{margin-left:auto}.fd-ph .pill+.fd-ico{margin-left:6px}
.fd-pn{display:flex;flex-direction:column;line-height:1.25;min-width:0}.fd-pn b{font-size:14px}.fd-pn span{font-size:12px;color:#65676b;display:inline-flex;align-items:center;gap:4px}
.fd-sl{position:relative}
.fd-car{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.fd-car::-webkit-scrollbar{display:none}.fd-car>.fd-sl{flex:0 0 100%;scroll-snap-align:start}
.fd-dots{display:flex;justify-content:center;gap:4px;padding-top:8px}.fd-dots i{width:6px;height:6px;border-radius:50%;background:#c7c7c7}.fd-dots i.on{background:#0095f6}
.fd-acts{display:flex;gap:14px;padding:8px 12px 4px;color:#0c0c0d}.fd-acts .sp{flex:1}
.fd-cap{margin:2px 12px;font-size:13.5px}.fd-more{color:#8e8e8e}.fd-tags{display:block;color:#00376b;margin-top:2px}
.fd-when{display:block;margin:4px 12px 0;color:#8e8e8e;font-size:11.5px}
.fd-txt{margin:0 12px 10px;font-size:14px;color:#050505}.fd-post.li .fd-txt .fd-tags{display:inline;color:#0a66c2}
.fd-bar{display:flex;justify-content:space-around;border-top:1px solid #e4e6eb;margin:8px 12px 0;padding-top:6px;color:#65676b;font-size:13px;font-weight:600}.fd-bar span{display:inline-flex;align-items:center;gap:5px}
.fd-crop{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 0 transparent}
.fd-crop::before{content:"";position:absolute;left:var(--cx);right:var(--cx);top:var(--cy);bottom:var(--cy);outline:2px dashed #fff;box-shadow:0 0 0 999px rgba(0,0,0,.45);mix-blend-mode:normal}
.fd-crop span{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);background:rgba(0,0,0,.7);color:#fff;font:600 11px/1 -apple-system,sans-serif;padding:5px 8px;border-radius:999px;white-space:nowrap}
.fd-side{display:flex;flex-direction:column;gap:16px}
.fd-card{background:var(--panel);border:1px solid var(--line);border-radius:var(--r-md,22px);padding:18px;display:flex;flex-direction:column;gap:12px}
.fd-card h3{margin:0;font:700 16px/1.2 var(--display);display:flex;align-items:center;gap:8px}
.fd-nets button{min-height:36px}
.fd-tgs{display:flex;flex-direction:column;gap:10px}
.fd-tg{display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer}.fd-tg input{position:absolute;opacity:0;width:1px;height:1px}
.fd-tg span{width:38px;height:22px;border-radius:999px;background:var(--inner);box-shadow:inset 0 0 0 1px var(--line);position:relative;flex:none;transition:background .2s}
.fd-tg span::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:var(--card);box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s cubic-bezier(.4,0,.2,1)}
.fd-tg input:checked+span{background:var(--accent)}.fd-tg input:checked+span::after{transform:translateX(16px)}
.fd-tg input:focus-visible+span{outline:2px solid var(--accent);outline-offset:2px}
.fd-note{margin:0;color:var(--muted);font-size:13.5px;line-height:1.45}
.fd-row{display:flex;gap:8px;flex-wrap:wrap}
.fd-rev{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.fd-rev button{all:unset;box-sizing:border-box;width:100%;display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:var(--inner);cursor:pointer}
.fd-rev button:disabled{cursor:default}.fd-rev button[aria-pressed="true"]{box-shadow:inset 0 0 0 2px var(--accent)}.fd-rev button:focus-visible{outline:2px solid var(--accent)}
.fd-rev i{width:9px;height:9px;border-radius:50%;margin-top:5px;flex:none;background:var(--info)}.fd-rev .t-warn i{background:var(--warn)}.fd-rev .t-ok i{background:var(--ok)}
.fd-rev span{display:flex;flex-direction:column;gap:2px}.fd-rev b{font-size:14px}.fd-rev em{font-style:normal;color:var(--muted);font-size:13px}
.fd-lb{position:fixed;inset:0;z-index:80;background:rgba(8,8,10,.78);display:grid;place-items:center;padding:24px;animation:fdin .22s cubic-bezier(.2,.7,.2,1)}
@keyframes fdin{from{opacity:0}to{opacity:1}}
.fd-lbin{display:grid;grid-template-columns:minmax(0,auto) minmax(260px,360px);max-width:min(1100px,100%);max-height:100%;background:var(--panel);border-radius:18px;overflow:hidden;animation:fdup .28s cubic-bezier(.2,.7,.2,1)}
@keyframes fdup{from{transform:translateY(16px);opacity:.4}to{transform:none;opacity:1}}
.fd-lbm{position:relative;background:#000;display:grid;place-items:center;min-width:0}
.fd-lbm .fd-box.big{width:min(560px,60vw,calc(84vh / var(--r)))}
.fd-nv{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.9);color:#111;display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}.fd-nv:disabled{opacity:0;pointer-events:none}.fd-nv.l{left:10px}.fd-nv.r{right:10px}
.fd-cnt{position:absolute;top:10px;right:10px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;font-weight:600;padding:4px 8px;border-radius:999px}
.fd-lbs{padding:18px;display:flex;flex-direction:column;gap:10px;overflow:auto;max-height:86vh;color:var(--fg)}
.fd-lbs .fd-ph{padding:0}.fd-lbs .fd-pn span{color:var(--muted)}.fd-lbs .pill{align-self:flex-start}
.fd-lbs h3{margin:0;font:700 17px/1.25 var(--display)}
.fd-lbc{margin:0;font-size:14px;line-height:1.5;white-space:normal}.fd-lbc .fd-tags{color:var(--info);margin-top:6px}
.fd-lbn{margin:0;color:var(--muted);font-size:12.5px}
.fd-mv{display:flex;gap:8px;flex-wrap:wrap;align-items:center;border-top:1px solid var(--line);padding-top:10px}.fd-mv span{width:100%;font-size:12.5px;color:var(--muted)}
.fd-lba{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:8px}
.fd-lbx{position:absolute;top:16px;right:16px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;cursor:pointer}
@media (max-width:760px){.fd-lbin{grid-template-columns:minmax(0,1fr);overflow:auto}.fd-lbm .fd-box.big{width:min(86vw,calc(60vh / var(--r)))}.fd-lb{padding:12px}}
@media (prefers-reduced-motion:reduce){.fd-lb,.fd-lbin,.fd-t.hl{animation:none}.fd-tg span,.fd-tg span::after{transition:none}}
`;
if(!document.getElementById("fd-css")){const s=document.createElement("style");s.id="fd-css";s.textContent=css;document.head.appendChild(s)}
window.__feed={pieces,review,coverSig,sizeOf,isFeedPiece,st};
})();
