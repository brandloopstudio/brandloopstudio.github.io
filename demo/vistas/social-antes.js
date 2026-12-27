/* Social Media: feed por red, eye tracking, resultados por red y perfiles de LinkedIn (ronda 3)
   Reemplaza viewMirada, viewOrganic y viewPeople; envuelve viewPosts solo cuando S.postView==="feed".
   Usa globales de app/index.html: S, A, esc, ic, render, client, postV, dzOf, kindOf, STATUS, logoFor, write, col,
   toast, mirPts, MIR_META, miradaRun, miradaVer, curMF, postMonths, monthLabel, personDetail, personForm. */
(function(){
"use strict";
const E=s=>esc(s==null?"":String(s));
const DAY=864e5;
const SV=(d,w)=>`<svg viewBox="0 0 24 24" width="${w||16}" height="${w||16}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
  grid:SV('<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/>',14),
  reel:SV('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M3.5 8.5h17M9 3.5l2.5 5M14.5 3.5l2.5 5"/><path d="M10.3 12v4.6l3.9-2.3z"/>',14),
  tag:SV('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="12" cy="10.5" r="3"/><path d="M6.5 20c1.2-2.7 3.1-4 5.5-4s4.3 1.3 5.5 4"/>',14),
  multi:'<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M7 3h11a3 3 0 0 1 3 3v11h-2V6a1 1 0 0 0-1-1H7z" fill="#fff"/><rect x="3" y="7" width="14" height="14" rx="2.5" fill="#fff"/></svg>',
  play:'<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="#fff"/></svg>',
  like:SV('<path d="M7 11v9H4v-9zM7 11l4-7c1.4 0 2.3 1 2 2.5L12.5 10H18a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/>',17),
  com:SV('<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.3A8.5 8.5 0 1 1 20.5 12z"/>',17),
  share:SV('<path d="M14 5l7 7-7 7v-4c-5 0-8 1.5-11 5 1-6 4-10 11-11z"/>',17),
  send:SV('<path d="M21 3 10 14M21 3l-6.5 18-4-8-8-4z"/>',17),
  globe:SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',12),
  x:SV('<path d="M6 6l12 12M18 6 6 18"/>',18),left:SV('<path d="m15 5-7 7 7 7"/>',18),right:SV('<path d="m9 5 7 7-7 7"/>',18),
  check:SV('<path d="m5 12.5 4.5 4.5L19 7.5"/>',15),no:SV('<path d="M6 6l12 12M18 6 6 18"/>',14),
  up:SV('<path d="M12 19V5M5 12l7-7 7 7"/>',13),down:SV('<path d="M12 5v14M19 12l-7 7-7-7"/>',13),
  link:SV('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',15),
  eye:SV('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',15),
  heart:SV('<path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6.1-8.5 11.2-8.5 11.2z"/>',22),
  bubble:SV('<path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.3A8.5 8.5 0 1 1 20.5 12z"/>',22),
  plane:SV('<path d="M21 3 10 14M21 3l-6.5 18-4-8-8-4z"/>',22),
  mark:SV('<path d="M6 3.5h12v17l-6-4.5-6 4.5z"/>',22),
  home:SV('<path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>',24),
  search:SV('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',24),
  plus:SV('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M12 8v8M8 12h8"/>',24),
  dots:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>',
  back:SV('<path d="m15 5-7 7 7 7"/>',24),
  bell:SV('<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',22),
  people:SV('<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.8-3.4 3.3-5 6.5-5s5.7 1.6 6.5 5"/><circle cx="17" cy="9" r="2.6"/><path d="M17.5 14.5c2.3.2 3.7 1.6 4 4"/>',24),
  bag:SV('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',24),
  code:SV('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',18)
};
const NETS={ig:{name:"Instagram",key:"Instagram",col:"var(--ch-ig)"},fb:{name:"Facebook",key:"Facebook",col:"var(--ch-fb)"},li:{name:"LinkedIn",key:"LinkedIn",col:"var(--ch-li)"},tt:{name:"TikTok",key:"TikTok",col:"var(--ch-tt)"}};
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const MESL=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIAS=["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
const pd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const fd=s=>{const d=pd(s);return d?`${d.getDate()} ${MES[d.getMonth()]}`:"Sin fecha"};
const fts=t=>{const d=new Date(t);return `${d.getDate()} ${MES[d.getMonth()]}`};
const nf=n=>n==null||isNaN(n)?"—":Math.round(Number(n)).toLocaleString("en-US");
const nk=n=>{n=Number(n)||0;return n>=1e4?(n/1e3).toFixed(n>=1e5?0:1).replace(/\.0$/,"")+" mil":nf(n)};
const pc=(v,d)=>(Number(v)*100).toFixed(d==null?1:d)+" %";
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const plural=(n,a,b)=>n===1?a:(b||a+"s");
const first=n=>String(n||"").replace(/^(dra?\.|ing\.|lic\.)\s*/i,"").split(/\s+/)[0]||"";
const inits=n=>String(n||"?").replace(/^(dra?\.|ing\.|lic\.)\s*/i,"").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const hashN=s=>{let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const fdz=()=>window.__feed||{};
const isFeedPiece=p=>fdz().isFeedPiece?fdz().isFeedPiece(p):!/histori|story|email/i.test(p.format||"");
const onNet=(p,k)=>p.channel===k||(p.variants||[]).some(v=>v&&v.network===k);
const kindP=p=>typeof kindOf==="function"?kindOf(p.format):"static";
function design(p,c){try{return dzOf(p,c)}catch(e){return null}}
function sizeOf(p,c){if(p.real)return [1080,1350,1];const D=design(p,c);if(D)return [D.w||1080,D.h||1350,(D.slides||[]).length||1];const k=kindP(p);if(k==="video")return [1080,1920,1];return [1080,1350,k==="carousel"?Math.max(1,(p.scenes||[]).filter(Boolean).length):1]}
/* lámina dentro de una caja de proporción fija, recortada al centro */
function piece(p,c,i,ratio,cls){const [W,H]=sizeOf(p,c);const D=design(p,c);
  const inner=p.real?`<img class="so-rimg" src="${E(p.rimg)}" alt="${E(p.title||"Publicación")}" loading="lazy">`:D?`<div class="dz so-dz" data-pid="${E(p.id)}" data-slide="${i||0}" style="--dw:${W};--dh:${H}"></div>`
    :p.video?`<video class="so-cv" src="${E(p.video)}" muted playsinline preload="metadata"></video>`
    :`<canvas class="pv so-cv" data-pid="${E(p.id)}" data-slide="${i||0}"></canvas>`;
  return `<div class="so-box ${cls||""}" style="aspect-ratio:1/${ratio}">${inner}</div>`}
const copyFor=(p,key)=>{const v=(p.variants||[]).find(x=>x&&x.network===key&&x.copy)||(p.variants||[]).find(x=>x&&x.copy);return {copy:v?v.copy:(p.caption||""),tags:v?(v.hashtags||[]):(p.hashtags||[])}};
const cut=(t,n)=>{t=String(t||"");return t.length>n?t.slice(0,n).replace(/\s+\S*$/,""):t};
function logoImg(c,dark,cls){let L=null;try{L=logoFor(c,!!dark)}catch(e){}return L?`<img class="${cls||""}" src="${E(L.url)}" alt="" style="${L.f?"filter:"+E(L.f):""}">`:`<b class="${cls||""}">${E(inits(c.name))}</b>`}
const handle0=c=>String(c.name||"marca").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9._]/g,"");
/* Lu (22 dic): la portada y la foto de perfil tienen que ser las reales de cada red, no una puesta «por poner».
   Salen de la conexión de Meta (clients/{marca}/docs/social): bl-conexiones guarda cada día la foto y la portada reales.
   Si no hay conexión o la red no deja leerlas, se ve un espacio neutro; el aviso de qué falta lo ve solo la agencia. */
let CURNET="ig";
const metaCfg=()=>(S.socialCfg&&S.socialCfg.meta&&S.socialCfg.meta.on)?S.socialCfg.meta:null;
const httpsU=u=>/^https:\/\/[^\s"'<>]+$/.test(String(u||""))?String(u):"";
/* Lu (22 dic): «tienes que tomar la interfaz de cada marca… BEX tiene Instagram, Facebook, LinkedIn. Tú te inventaste los datos».
   Lo publicado de verdad y el perfil real (foto, portada, seguidores) de cada marca se leen de app/data/redes/{marca}.json,
   tomado de sus redes públicas. Si existe la conexión de Meta, su foto y portada mandan. Sin datos, no se inventa nada:
   se usa el logo de la marca y no se muestra ninguna cifra. */
const RL={};
function realOf(c){c=c||(typeof client==="function"?client():null);const id=c&&c.id;if(!id)return null;const r=RL[id];
  if(r===undefined){RL[id]=null;try{fetch("data/redes/"+encodeURIComponent(id)+".json",{cache:"no-cache"}).then(x=>x.ok?x.json():null).then(j=>{RL[id]=j&&j.profile?{...j,base:"data/redes/"+id+"/"}:false;if(j&&S.cid===id&&(S.view==="posts"||S.view==="cal"))render()}).catch(()=>{RL[id]=false})}catch(e){RL[id]=false}return null}
  return r||null}
const RMAP={};
function realPosts(c){const R=realOf(c);if(!R||!Array.isArray(R.posts))return [];
  return R.posts.map(x=>{const id="r:"+(c&&c.id)+":"+x.id;if(RMAP[id])return RMAP[id];const v=[];const n=x.nets||{};
    if(n.ig)v.push({network:"Instagram",copy:x.copy&&x.copy.ig||"",hashtags:x.tags||[]});
    if(n.fb)v.push({network:"Facebook",copy:x.copy&&(x.copy.fb||x.copy.ig)||"",hashtags:x.tags||[]});
    if(n.li)v.push({network:"LinkedIn",copy:x.copy&&(x.copy.li||x.copy.ig)||"",hashtags:x.tags||[]});
    const p={id,real:true,status:"published",date:x.date,time:x.time||"",title:x.title||"",format:x.format||"Post",channel:v[0]?v[0].network:"Instagram",variants:v,
      rimg:R.base+x.img,rnets:n,pinned:!!x.pinned};return RMAP[id]=p})}
const realByNet=(p,key)=>{const k={Instagram:"ig",Facebook:"fb",LinkedIn:"li"}[key];return (p.rnets&&p.rnets[k])||{}};
window.BL_REAL={of:realOf,posts:realPosts,byNet:realByNet};
const fakeO=x=>/not ?your ?real|real ?numbers|uh-?oh/i.test(String(x&&x.id||"")+" "+String(x&&x.text||""));
function realProf(net){const m=metaCfg();const pr=m?(m.profile||{}):{};const pg=m?((m.pages||[])[0]||{}):{};const R=realOf();const rp=R&&R.profile;const ru=f=>R&&f?R.base+f:"";
  let pic="",cover="",user="";
  if(net==="fb"){pic=httpsU(pr.fbPic)||(m&&/^\d+$/.test(String(m.page||""))?`https://graph.facebook.com/${m.page}/picture?type=large`:"");cover=httpsU(pr.fbCover)}
  if(net==="ig"){pic=httpsU(pr.igPic);user=pr.igUser||pg.igUser||""}
  /* la foto guardada de las redes reales de la marca (app/data/redes) manda: la de la conexión puede venir vieja o ser el logo */
  if(rp){if(rp.pic)pic=ru(rp.pic);if(!cover&&rp[net]&&rp[net].cover)cover=ru(rp[net].cover);if(!user&&rp.handle)user=rp.handle}
  return {pic,cover,user}}
const handle=c=>{const so=(S.organic||[]).find(x=>x.id==="sum_ig");const u=realProf("ig").user||(so&&!fakeO(so)?so.text:"");return u?String(u).replace(/^@/,""):handle0(c)};
const isAdm=()=>!!(typeof V!=="undefined"&&V&&V.user&&V.user.role==="admin");
const avImg=(net,c)=>{const r=realProf(net);if(r.pic)return `<img class="rp" src="${E(r.pic)}" alt="Foto de perfil de ${E(c.name)}" loading="lazy" referrerpolicy="no-referrer">`;let L=null;try{L=logoFor(c,true)}catch(e){}return L?`<img class="lgo" src="${E(L.url)}" alt="${E(c.name)}" style="${L.f?"filter:"+E(L.f):""}">`:""};
const coverBg=net=>{const r=realProf(net);return r.cover?`background:#111 url('${E(r.cover)}') center/cover no-repeat`:"background:linear-gradient(120deg,var(--bc2,#2a2a2a),color-mix(in srgb,var(--bc2,#2a2a2a) 45%,#000))"};
const orgSum=net=>{const o=(S.organic||[]).find(x=>x.id==="sum_"+net);const m=o&&!fakeO(o)?{...(o.m||{})}:{};if(!(+m.followers>0)){delete m.followers;delete m.media;delete m.follows}
  const R=realOf();const rp=R&&R.profile&&R.profile[net];if(rp&&m.followers==null){["followers","media","follows"].forEach(k=>{if(rp[k]!=null)m[k]=rp[k]})}return m};
/* cuántas publicaciones muestra el perfil: las que ya tiene la red + lo que viene */
const pubN=(s,list)=>s.media!=null?s.media+list.filter(p=>!p.real&&p.status!=="published").length:list.length;
const sched=()=>setTimeout(paintAll,30);

/* =====================================================================
   1. VISTA DEL FEED
   ===================================================================== */
const FS=()=>S.soFeed||(S.soFeed={net:"ig",states:true,crop:true,open:null,slide:0,hl:null,dev:"cel",igm:"perfil"});
function feedPieces(c,net){const mf=curMF();const key=NETS[net].key;
  let ps=(S.posts||[]).filter(p=>!p.campaign&&isFeedPiece(p)&&p.date&&(mf==="all"||String(p.date).startsWith(mf)));
  const on=ps.filter(p=>onNet(p,key));if(on.length)ps=on;
  /* lo que ya salió de verdad en la red + lo que se va a subir, en orden */
  const ym=/^\d{4}-\d{2}$/.test(mf)?mf:null;const rp=realPosts(c).filter(p=>onNet(p,key)&&(!ym||p.date.slice(0,7)<=ym));
  const rd=new Set(rp.map(p=>p.date));ps=ps.filter(p=>!(p.status==="published"&&rd.has(p.date)));ps=ps.concat(rp);
  return ps.sort((a,b)=>String(b.date).localeCompare(String(a.date))||String(b.time||"").localeCompare(String(a.time||"")))}
const stDot=s=>`<i class="so-sd st-${E(s||"draft")}"></i>`;
function igFrame(c,list,F){const s=orgSum("ig");const r=F.crop?4/3:5/4;
  const tile=p=>{const n=sizeOf(p,c)[2];const k=kindP(p);const hl=F.hl&&F.hl.includes(p.id);
    return `<button type="button" class="so-igt${hl?" hl":""}" data-act="soOpen" data-id="${E(p.id)}" aria-label="${E((p.title||"Pieza")+", "+fd(p.date))}">${piece(p,c,0,r)}
      ${n>1?`<span class="so-badge">${I.multi}</span>`:k==="video"||k==="motion"?`<span class="so-badge">${I.play}</span>`:""}
      ${F.states?`<span class="so-when">${stDot(p.status)}${E(fd(p.date))}</span>`:""}</button>`};
  return `<div class="so-ig">
    <header class="so-igh"><span class="so-igav${realProf("ig").pic?"":" none"}">${avImg("ig",c)||`<b>${E(String(c.name||"?").slice(0,1).toUpperCase())}</b>`}</span>
     <div class="so-igi"><div class="so-igr"><b>${E(handle(c))}</b><span class="so-fbtn blue">Seguir</span><span class="so-fbtn">Enviar mensaje</span></div>
      <div class="so-igs"><span><b>${nf(pubN(s,list))}</b> publicaciones</span>${s.followers!=null?`<span><b>${nf(s.followers)}</b> seguidores</span>`:""}${s.follows!=null?`<span><b>${nf(s.follows)}</b> seguidos</span>`:""}</div>
      <div class="so-igb"><b>${E(c.name)}</b><span>${E(c.tagline||"")}</span><a>${E(String(c.website||"").replace(/^https?:\/\//,""))}</a></div></div></header>
    <nav class="so-igtabs"><span class="on">${I.grid} PUBLICACIONES</span><span>${I.reel} REELS</span><span>${I.tag} ETIQUETADAS</span></nav>
    <div class="so-iggrid">${list.map(tile).join("")}</div></div>`}
function postMedia(p,c){const [W,H,n]=sizeOf(p,c);const r=Math.min(H/W,1.25);
  if(n>1)return `<div class="so-car">${Array.from({length:Math.min(n,10)},(_,i)=>`<div class="so-csl">${piece(p,c,i,r)}</div>`).join("")}</div><div class="so-cdots">${Array.from({length:Math.min(n,10)},(_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`;
  return piece(p,c,0,r)}
function fbFrame(c,list,F){const s=orgSum("fb");const L=avImg("fb",c)||`<b>${E(String(c.name||"?").slice(0,1).toUpperCase())}</b>`;
  const post=p=>{const {copy}=copyFor(p,"Facebook");const hl=F.hl&&F.hl.includes(p.id);return `<article class="so-fbp${hl?" hl":""}" data-act="soOpen" data-id="${E(p.id)}" role="button" tabindex="0">
    <header><span class="so-av${realProf("fb").pic?"":" none"}">${L}</span><div><b>${E(c.name)}</b><span>${E(fd(p.date))}${p.time?" · "+E(p.time):""} · ${I.globe}</span></div>${F.states?`<em class="so-stl">${stDot(p.status)}${E(STATUS[p.status]||"")}</em>`:""}</header>
    <p>${E(cut(copy,190))}${copy.length>190?`<span class="so-more">… Ver más</span>`:""}</p>${postMedia(p,c)}
    <footer><span>${I.like} Me gusta</span><span>${I.com} Comentar</span><span>${I.share} Compartir</span></footer></article>`};
  return `<div class="so-fb"><div class="so-fbcover" style="${coverBg("fb")}"></div>
    <div class="so-fbhead"><span class="so-fbav${realProf("fb").pic?"":" none"}">${L}</span><div><h3>${E(c.name)}</h3><span>${s.followers!=null?nk(s.followers)+" seguidores · ":""}${E(c.industry||"Empresa")}</span></div><div class="so-fbacts"><span class="so-fbtn blue">${I.like} Me gusta</span><span class="so-fbtn">${I.com} Mensaje</span></div></div>
    <nav class="so-fbtabs"><span class="on">Publicaciones</span><span>Información</span><span>Fotos</span><span>Videos</span></nav>
    <div class="so-fbbody"><aside class="so-fbside"><h4>Detalles</h4><p>${E(c.tagline||"")}</p><ul><li>Página · ${E(c.industry||"")}</li><li>${E(c.country||"Guatemala")}</li><li>${E(String(c.website||"").replace(/^https?:\/\//,""))}</li></ul></aside>
     <div class="so-fbfeed">${list.map(post).join("")||`<p class="so-empty">No hay piezas para Facebook en este mes.</p>`}</div></div></div>`}
function liFrame(c,list,F){const s=orgSum("li");const L=avImg("li",c)||`<b>${E(String(c.name||"?").slice(0,1).toUpperCase())}</b>`;
  const post=p=>{const {copy,tags}=copyFor(p,"LinkedIn");const hl=F.hl&&F.hl.includes(p.id);return `<article class="so-lip${hl?" hl":""}" data-act="soOpen" data-id="${E(p.id)}" role="button" tabindex="0">
    <header><span class="so-av li${realProf("li").pic?"":" none"}">${L}</span><div><b>${E(c.name)}</b>${s.followers!=null?`<span>${nf(s.followers)} seguidores</span>`:""}<span>${E(fd(p.date))} · ${I.globe}</span></div>${F.states?`<em class="so-stl">${stDot(p.status)}${E(STATUS[p.status]||"")}</em>`:""}</header>
    <p>${E(cut(copy,210))}${copy.length>210?`<span class="so-more">…más</span>`:""}${tags.length?` <span class="so-tags">${E(tags.slice(0,3).join(" "))}</span>`:""}</p>${postMedia(p,c)}
    <footer><span>${I.like} Recomendar</span><span>${I.com} Comentar</span><span>${I.share} Compartir</span><span>${I.send} Enviar</span></footer></article>`};
  return `<div class="so-li"><div class="so-licover"><div class="so-licv" style="${coverBg("li")}"></div>
     <div class="so-lihead"><span class="so-lilogo${realProf("li").pic?"":" none"}">${L}</span><h3>${E(c.name)}</h3><p>${E(c.tagline||"")}</p><span class="so-lim">${E(c.industry||"")} · ${E(c.country||"Guatemala")}${s.followers!=null?" · "+nf(s.followers)+" seguidores":""}</span>
      <div class="so-liacts"><span class="so-libtn blue">+ Seguir</span><span class="so-libtn">Visitar sitio web</span></div></div>
     <nav class="so-litabs"><span>Inicio</span><span>Acerca de</span><span class="on">Publicaciones</span><span>Empleos</span><span>Personas</span></nav></div>
    <div class="so-lifeed">${list.map(post).join("")||`<p class="so-empty">No hay piezas para LinkedIn en este mes.</p>`}</div></div>`}
/* ---------- marcos de celular: así se ven las piezas en la app de cada red ---------- */
const avatar=(c,cls)=>`<span class="ph-av ${cls||""}${realProf(CURNET).pic?"":" none"}">${avImg(CURNET,c)||`<b>${E(String(c.name||"?").slice(0,1).toUpperCase())}</b>`}</span>`;
const tagsTxt=t=>t&&t.length?` <span class="ph-tag">${E(t.slice(0,4).join(" "))}</span>`:"";
const stChip=(p,F)=>F.states?`<span class="ph-st">${stDot(p.status)}${E(STATUS[p.status]||"")}${p.time?" · "+E(p.time):""}</span>`:"";
function phMedia(p,c,ratio){const [W,H,n]=sizeOf(p,c);const r=ratio||Math.min(H/W,1.25);
  return `<div class="ph-media">${piece(p,c,0,r)}${n>1?`<span class="ph-cnt">1/${Math.min(n,10)}</span>`:""}</div>${n>1?`<div class="ph-dots">${Array.from({length:Math.min(n,10)},(_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}`}
function phone(inner,net,bar){return `<div class="phn ${net}"><div class="ph-scr"><div class="ph-sb"><b>9:41</b><span class="ph-isl"></span><span class="ph-sig"><i></i><i></i><i></i><i></i><svg viewBox="0 0 26 12" width="24" height="11" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="1.6" fill="currentColor"/><rect x="23.5" y="4" width="1.8" height="4" rx=".9" fill="currentColor" opacity=".45"/></svg></span></div>
   <div class="ph-body">${inner}</div>${bar||""}<span class="ph-home"></span></div></div>`}
function igPhone(c,list,F){const s=orgSum("ig");const h=handle(c);const mode=F.igm==="inicio"?"inicio":"perfil";
  const top=`<div class="ph-igtop">${mode==="perfil"?`<span class="ph-ic">${I.back}</span><b>${E(h)}</b><span class="ph-ic">${I.bell}</span><span class="ph-ic">${I.dots}</span>`:`<b class="ph-igwm">Instagram</b><span class="ph-ic">${I.heart}</span><span class="ph-ic">${I.plane}</span>`}</div>`;
  const bar=`<nav class="ph-igbar"><span class="${mode==="inicio"?"on":""}">${I.home}</span><span>${I.search}</span><span>${I.plus}</span><span>${I.reel.replace(/width="14" height="14"/,'width="24" height="24"')}</span><span class="ph-me ${mode==="perfil"?"on":""}">${avatar(c,"xs")}</span></nav>`;
  if(mode==="inicio"){
    const post=p=>{const {copy,tags}=copyFor(p,"Instagram");const hl=F.hl&&F.hl.includes(p.id);return `<article class="ph-igp${hl?" hl":""}" data-act="soOpen" data-id="${E(p.id)}" role="button" tabindex="0">
      <header>${avatar(c,"sm ring")}<div><b>${E(h)}</b>${F.states?`<span>${stDot(p.status)}${E(STATUS[p.status]||"")}</span>`:""}</div><span class="ph-ic">${I.dots}</span></header>
      ${phMedia(p,c)}
      <div class="ph-igact"><span>${I.heart}</span><span>${I.bubble}</span><span>${I.plane}</span><span class="r">${I.mark}</span></div>
      <p class="ph-cap"><b>${E(h)}</b> ${E(cut(copy,120))}${copy.length>120?`<span class="ph-more">… más</span>`:""}${copy.length<=120?tagsTxt(tags):""}</p>
      <span class="ph-date">${E(fd(p.date))}</span></article>`};
    return phone(top+`<div class="ph-stories">${[c.name,...list.slice(0,4).map(p=>p.title)].slice(0,5).map((t,i)=>`<span class="ph-story">${i===0?avatar(c,"lg ring"):`<span class="ph-av lg ring blank"></span>`}<em>${E(i===0?"Tu historia":"")}</em></span>`).join("")}</div>`+(list.map(post).join("")||`<p class="ph-empty">No hay piezas para Instagram en este mes.</p>`),"ig",bar)}
  const tile=p=>{const n=sizeOf(p,c)[2];const k=kindP(p);const hl=F.hl&&F.hl.includes(p.id);
    return `<button type="button" class="so-igt ph-t${hl?" hl":""}" data-act="soOpen" data-id="${E(p.id)}" aria-label="${E((p.title||"Pieza")+", "+fd(p.date))}">${piece(p,c,0,F.crop?4/3:5/4)}
      ${n>1?`<span class="so-badge">${I.multi}</span>`:k==="video"||k==="motion"?`<span class="so-badge">${I.play}</span>`:""}
      ${F.states?`<span class="so-when">${stDot(p.status)}${E(fd(p.date))}</span>`:""}</button>`};
  const web=String(c.website||"").replace(/^https?:\/\//,"").replace(/\/$/,"");
  return phone(top+`<div class="ph-igpro">${avatar(c,"xl ring")}<div class="ph-igst"><b>${E(c.name)}</b><div><span><b>${nf(pubN(s,list))}</b>publicaciones</span>${s.followers!=null?`<span><b>${nk(s.followers)}</b>seguidores</span>`:""}${s.follows!=null?`<span><b>${nk(s.follows)}</b>seguidos</span>`:""}</div></div></div>
    <div class="ph-igbio">${c.industry?`<span class="ph-cat">${E(c.industry)}</span>`:""}${c.tagline?`<span>${E(c.tagline)}</span>`:""}${web?`<a>${I.link} ${E(web)}</a>`:""}</div>
    <div class="ph-igbt"><span class="blue">Seguir</span><span>Mensaje</span><span>Contacto</span></div>
    <nav class="ph-igtabs"><span class="on">${I.grid.replace(/width="14" height="14"/,'width="22" height="22"')}</span><span>${I.reel.replace(/width="14" height="14"/,'width="22" height="22"')}</span><span>${I.tag.replace(/width="14" height="14"/,'width="22" height="22"')}</span></nav>
    <div class="ph-iggrid">${list.map(tile).join("")}</div>`,"ig",bar)}
function fbPhone(c,list,F){const s=orgSum("fb");
  const post=p=>{const {copy}=copyFor(p,"Facebook");const hl=F.hl&&F.hl.includes(p.id);return `<article class="ph-fbp${hl?" hl":""}" data-act="soOpen" data-id="${E(p.id)}" role="button" tabindex="0">
    <header>${avatar(c,"sm")}<div><b>${E(c.name)}</b><span>${E(fd(p.date))} · ${I.globe}</span></div>${stChip(p,F)}<span class="ph-ic">${I.dots}</span></header>
    <p>${E(cut(copy,150))}${copy.length>150?`<span class="ph-more">… Ver más</span>`:""}</p>${phMedia(p,c)}
    <footer><span>${I.like} Me gusta</span><span>${I.com} Comentar</span><span>${I.share} Compartir</span></footer></article>`};
  const top=`<div class="ph-fbtop"><b>facebook</b><span class="ph-ic r">${I.plus}</span><span class="ph-ic">${I.search}</span><span class="ph-ic">${I.bubble}</span></div>`;
  const bar=`<nav class="ph-fbbar"><span>${I.home}</span><span>${I.reel.replace(/width="14" height="14"/,'width="24" height="24"')}</span><span>${I.people}</span><span>${I.bag}</span><span>${I.bell}</span><span class="on">${avatar(c,"xs")}</span></nav>`;
  return phone(top+`<div class="ph-fbcv" style="${coverBg("fb")}"></div>
    <div class="ph-fbhd">${avatar(c,"xl")}<h3>${E(c.name)}</h3><span>${s.followers!=null?nk(s.followers)+" seguidores":""}${s.followers!=null&&c.industry?" · ":""}${c.industry?E(c.industry):""}</span><div class="ph-fbbt"><span class="blue">${I.like} Me gusta</span><span>${I.com} Mensaje</span></div></div>
    <nav class="ph-fbtabs"><span class="on">Publicaciones</span><span>Información</span><span>Fotos</span></nav>
    <div class="ph-fbfeed">${list.map(post).join("")||`<p class="ph-empty">No hay piezas para Facebook en este mes.</p>`}</div>`,"fb",bar)}
function liPhone(c,list,F){const s=orgSum("li");
  const post=p=>{const {copy,tags}=copyFor(p,"LinkedIn");const hl=F.hl&&F.hl.includes(p.id);return `<article class="ph-lip${hl?" hl":""}" data-act="soOpen" data-id="${E(p.id)}" role="button" tabindex="0">
    <header>${avatar(c,"sm sq")}<div><b>${E(c.name)}</b>${s.followers!=null?`<span>${nf(s.followers)} seguidores</span>`:""}<span>${E(fd(p.date))} · ${I.globe}</span></div>${stChip(p,F)}<span class="ph-ic">${I.dots}</span></header>
    <p>${E(cut(copy,140))}${copy.length>140?`<span class="ph-more">…más</span>`:tagsTxt(tags)}</p>${phMedia(p,c)}
    <footer><span>${I.like}<em>Recomendar</em></span><span>${I.com}<em>Comentar</em></span><span>${I.share}<em>Compartir</em></span><span>${I.send}<em>Enviar</em></span></footer></article>`};
  const top=`<div class="ph-litop">${avatar(c,"xs")}<span class="ph-lis">${I.search.replace(/width="24" height="24"/,'width="16" height="16"')} Buscar</span><span class="ph-ic">${I.bubble}</span></div>`;
  const bar=`<nav class="ph-libar"><span>${I.home}<em>Inicio</em></span><span>${I.people}<em>Red</em></span><span>${I.plus}<em>Publicar</em></span><span>${I.bell}<em>Avisos</em></span><span>${I.bag}<em>Empleos</em></span></nav>`;
  return phone(top+`<div class="ph-licv" style="${coverBg("li")}"></div>
    <div class="ph-lihd">${avatar(c,"xl sq")}<h3>${E(c.name)}</h3>${c.tagline?`<p>${E(c.tagline)}</p>`:""}<span>${E(c.industry||"")}${c.industry?" · ":""}${E(c.country||"Guatemala")}${s.followers!=null?" · "+nk(s.followers)+" seguidores":""}</span><div class="ph-libt"><span class="blue">+ Seguir</span><span>Visitar sitio web</span></div></div>
    <nav class="ph-litabs"><span>Inicio</span><span>Acerca de</span><span class="on">Publicaciones</span></nav>
    <div class="ph-lifeed">${list.map(post).join("")||`<p class="ph-empty">No hay piezas para LinkedIn en este mes.</p>`}</div>`,"li",bar)}
function postOf(id){return RMAP[id]||(typeof postV==="function"?postV(id):null)||(S.posts||[]).find(x=>x.id===id)||null}
function feedLightbox(c,F){const p=postOf(F.open);if(!p)return "";
  const [W,H,n]=sizeOf(p,c);const i=Math.max(0,Math.min(F.slide||0,n-1));const {copy,tags}=copyFor(p,NETS[F.net].key);const w=S.canWrite;
  return `<div class="so-lb" role="dialog" aria-modal="true" aria-label="${E(p.title||"Pieza")}" data-solb>
   <div class="so-lbin"><div class="so-lbm">${piece(p,c,i,H/W,"big")}
     ${n>1?`<button type="button" class="so-nv l" data-act="soSlide" data-n="-1" aria-label="Lámina anterior" ${i?"":"disabled"}>${I.left}</button><button type="button" class="so-nv r" data-act="soSlide" data-n="1" aria-label="Lámina siguiente" ${i<n-1?"":"disabled"}>${I.right}</button>`:""}</div>
    <aside class="so-lbs"><button type="button" class="so-x" data-act="soClose" aria-label="Cerrar">${I.x}</button>
     <span class="so-eb">${E(NETS[F.net].name)} · ${E(fd(p.date))}${p.time?" · "+E(p.time):""}</span>
     <h3>${E(p.title||"")}</h3><span class="so-stl big">${stDot(p.status)}${E(STATUS[p.status]||"")} · ${E(p.format||"Post")}${n>1?` · ${n} láminas`:""}</span>
     <div class="so-lbc"><span class="so-lbl">Texto para ${E(NETS[F.net].name)}</span><p>${E(copy).replace(/\n/g,"<br>")}</p>${tags.length?`<p class="so-tags">${E(tags.join(" "))}</p>`:""}</div>
     ${p.real?realStats(p,NETS[F.net].key):""}
     <div class="so-lba">${p.real?realLink(p,NETS[F.net].key,"btn sm"):""}${w&&!p.real&&p.status!=="approved"&&p.status!=="published"?`<button class="btn ink sm" data-act="status" data-id="${E(p.id)}" data-s="approved">${I.check} Aprobar</button>`:""}
      ${w&&!p.real&&p.status!=="published"?`<button class="btn sm" data-act="feedChange" data-id="${E(p.id)}">Pedir cambios</button>`:""}
      ${p.real?"":`<button class="btn ghost sm" data-act="feedCard" data-id="${E(p.id)}">Ver en la parrilla</button>`}</div></aside></div></div>`}
const realStats=(p,key)=>{const m=realByNet(p,key);const R=[["likes",key==="LinkedIn"?"Reacciones":"Me gusta"],["comments","Comentarios"],["shares",key==="LinkedIn"?"Veces compartido":"Compartidos"]].filter(([k])=>m[k]!=null);
  return R.length?`<div class="so-fig3">${R.map(([k,l])=>`<div><b>${nf(m[k])}</b><span>${l}</span></div>`).join("")}</div>`:""};
const realLink=(p,key,cls)=>{const u=realByNet(p,key).url||((p.rnets&&p.rnets.ig)||{}).url||"";return /^https:\/\/(www\.)?(instagram|facebook|linkedin)\.com\//.test(u)?`<a class="${cls}" href="${E(u)}" target="_blank" rel="noopener">Ver en ${E(u.includes("instagram")?"Instagram":u.includes("facebook")?"Facebook":"LinkedIn")}</a>`:""};
/* el post abierto dentro del celular: imagen o carrusel, texto completo, fecha y reacciones, como en la app */
function phPost(c,p,F,net){const key=NETS[net].key;const [W,H,n]=sizeOf(p,c);const i=Math.max(0,Math.min(F.slide||0,n-1));const r=Math.min(H/W,1.25);const {copy,tags}=copyFor(p,key);const h=handle(c);
  const m=p.real?realByNet(p,key):{};const likeL=net==="li"?"reacciones":"Me gusta";
  const media=`<div class="ph-pvm">${piece(p,c,i,r)}${n>1?`<button type="button" class="ph-pvn l" data-act="soSlide" data-n="-1" aria-label="Lámina anterior" ${i?"":"disabled"}>${I.left}</button><button type="button" class="ph-pvn r" data-act="soSlide" data-n="1" aria-label="Lámina siguiente" ${i<n-1?"":"disabled"}>${I.right}</button><span class="ph-cnt">${i+1}/${n}</span>`:""}</div>${n>1?`<div class="ph-dots">${Array.from({length:n},(_,k)=>`<i class="${k===i?"on":""}"></i>`).join("")}</div>`:""}`;
  const st=p.real?"":`<span class="ph-st" style="margin:6px 12px 0">${stDot(p.status)}${E(STATUS[p.status]||"")}${p.time?" · "+E(p.time):""}</span>`;
  const link=p.real?realLink(p,key,""):"";
  let body;
  if(net==="ig")body=`<article class="ph-igp"><header>${avatar(c,"sm ring")}<div><b>${E(h)}</b></div><span class="ph-ic">${I.dots}</span></header>${media}
    <div class="ph-igact"><span>${I.heart}</span><span>${I.bubble}</span><span>${I.plane}</span><span class="r">${I.mark}</span></div>
    ${m.likes!=null?`<div class="ph-likes">${nf(m.likes)} Me gusta</div>`:""}<p class="ph-pvtxt"><b>${E(h)}</b> ${E(copy)}${tags.length?" "+E(tags.join(" ")):""}</p>
    <span class="ph-date">${E(fd(p.date))}</span>${st}${link?`<span class="ph-real">Publicado · ${link}</span>`:""}</article>`;
  else body=`<article class="${net==="fb"?"ph-fbp":"ph-lip"}"><header>${avatar(c,net==="li"?"sm sq":"sm")}<div><b>${E(c.name)}</b><span>${E(fd(p.date))} · ${I.globe}</span></div></header>
    <p class="ph-pvtxt">${E(copy)}${tags.length?" "+E(tags.join(" ")):""}</p>${media}
    ${m.likes!=null?`<div class="ph-likes" style="padding-top:8px">${nf(m.likes)} ${likeL}${m.shares?` · ${nf(m.shares)} veces compartido`:""}</div>`:""}
    <footer><span>${I.like} ${net==="li"?"Recomendar":"Me gusta"}</span><span>${I.com} Comentar</span><span>${I.share} Compartir</span></footer>${st}${link?`<span class="ph-real">Publicado · ${link}</span>`:""}</article>`;
  return `<div class="ph-pv" role="dialog" aria-label="${E(p.title||"Publicación")}"><div class="ph-pvtop"><button type="button" data-act="soClose" aria-label="Volver">${I.back}</button><b>${net==="ig"?"Publicaciones":E(c.name)}</b></div><div class="ph-pvb">${body}</div></div>`}
function profCard(net){const r=realProf(net),m=metaCfg(),nm={ig:"Instagram",fb:"Facebook",li:"LinkedIn"}[net];
  const why=net==="li"?"LinkedIn todavía no deja leer la foto ni la portada de la página desde Brandloop.":!m?"La marca no ha conectado Meta en Conexiones.":"Se llenan en la revisión diaria de conexiones.";
  const row=(l,ok)=>`<li><i class="${ok?"ok":"no"}"></i><span>${l}</span><b>${ok?"Real":"No disponible"}</b></li>`;
  return `<div class="so-card so-prof"><h3>Perfil de ${nm}</h3><ul>${row("Foto de perfil",!!r.pic)}${net!=="ig"?row("Portada",!!r.cover):""}${net==="ig"?row("Usuario",!!r.user):""}</ul>${(!r.pic||(net!=="ig"&&!r.cover))?`<p class="so-note">${why} Mientras tanto se ve un espacio neutro, sin inventar la foto. Este aviso solo lo ve la agencia.</p>`:""}</div>`}
function socFeed(c){const F=FS();const net=["ig","fb","li"].includes(F.net)?F.net:"ig";CURNET=net;const list=feedPieces(c,net);
  const R=fdz().review?fdz().review(list,c):[];
  if(F.hlk){const r=R.find(x=>x.k===F.hlk);F.hl=r&&r.ids.length?r.ids:null;if(!F.hl)F.hlk=null}
  const mk=postMonths().keys,mf=curMF(),mi=mk.indexOf(mf);
  const pend=list.filter(p=>["pending","changes","draft"].includes(p.status)).length,pub=list.filter(p=>p.status==="published").length;
  const mesTxt=mf==="all"||!/^\d{4}-\d{2}$/.test(mf)?"todos los meses":MESL[+mf.slice(5)-1];
  const lead=!list.length?`No hay piezas de feed en ${E(mesTxt)}.`
    :`${list.length} ${plural(list.length,"pieza")} en el ${E(NETS[net].name)} de ${E(mesTxt)}: ${pub} ${plural(pub,"publicada")}${pend?`, ${pend} ${pend===1?"espera":"esperan"} aprobación`:""}. ${R.some(r=>r.k==="same")?"Hay portadas con el mismo diseño juntas; conviene separarlas.":"Las portadas no se repiten seguidas."}`;
  const tab=k=>`<button type="button" role="tab" aria-selected="${net===k}" data-act="soNet" data-v="${k}"><i style="background:${NETS[k].col}"></i>${NETS[k].name}</button>`;
  /* Lu, 22 dic 10:01 AM: la vista de celular se veía mal; queda solo la de computadora */
  const cel=false;let frame=cel?(net==="fb"?fbPhone(c,list,F):net==="li"?liPhone(c,list,F):igPhone(c,list,F)):net==="fb"?fbFrame(c,list,F):net==="li"?liFrame(c,list,F):igFrame(c,list,F);
  const op=F.open?postOf(F.open):null;if(cel&&op)frame=frame.replace('<span class="ph-home"></span>',phPost(c,op,F,net)+'<span class="ph-home"></span>');
  const url=net==="ig"?"instagram.com/"+handle(c):net==="fb"?"facebook.com/"+handle(c):"linkedin.com/company/"+handle(c);
  const tog=(k,l)=>`<label class="so-tg"><input type="checkbox" data-sotog="${k}" ${F[k]?"checked":""}><span></span>${l}</label>`;
  sched();
  return `<section class="greet so-greet"><div class="hello"><h1>Vista del feed</h1><p class="sub">Así se verán las piezas de la parrilla en cada red, antes de publicarlas. Toca una pieza para ver su texto y aprobarla.</p></div>
    <div class="so-month">${mk.length>1?`<button class="so-ib" data-act="mf" data-v="${E(mk[Math.max(0,mi-1)])}" ${mi>0?"":"disabled"} aria-label="Mes anterior">${I.left}</button>`:""}<b>${E(/^\d{4}-\d{2}$/.test(mf)?monthLabel(mf):"Todos los meses")}</b>${mk.length>1?`<button class="so-ib" data-act="mf" data-v="${E(mk[Math.min(mk.length-1,mi+1)])}" ${mi>=0&&mi<mk.length-1?"":"disabled"} aria-label="Mes siguiente">${I.right}</button>`:""}</div></section>
   <div class="so-tabs" role="tablist" aria-label="Red social">${tab("ig")}${tab("fb")}${tab("li")}</div>
   <p class="so-lead">${lead}</p>
   <section class="so-feedwrap${cel?" cel":""}">${cel?`<div class="ph-stage">${frame}</div>`:`<div class="so-win"><div class="so-bar"><i></i><i></i><i></i><span>${E(url)}</span></div><div class="so-scr ${net}">${frame}</div></div>`}
    <aside class="so-side">
     <div class="so-card"><h3>Este mes en ${E(NETS[net].name)}</h3><div class="so-fig3"><div><b>${list.length}</b><span>piezas</span></div><div><b>${pub}</b><span>publicadas</span></div><div><b>${pend}</b><span>por aprobar</span></div></div>
      ${net==="ig"&&cel?`<div class="ph-seg" role="group" aria-label="Qué ver"><button type="button" data-act="soIgm" data-v="perfil" aria-pressed="${F.igm!=="inicio"}">Perfil</button><button type="button" data-act="soIgm" data-v="inicio" aria-pressed="${F.igm==="inicio"}">Inicio</button></div>`:""}<div class="so-tgs">${tog("states","Mostrar fecha y estado")}${net==="ig"?tog("crop","Ver el recorte del perfil (3:4)"):""}</div>
      <p class="so-note">${net==="ig"?"Las piezas son 4:5. En la cuadrícula del perfil Instagram las recorta a 3:4; por eso el titular y el logo van en el cuadro central.":net==="fb"?"Facebook muestra el texto arriba (unas 3 líneas) y la pieza completa hasta 4:5.":"LinkedIn corta el texto en unas 3 líneas; lo importante va al inicio. Los carruseles se suben como PDF."}</p></div>
     ${isAdm()?profCard(net):""}
     <div class="so-card"><h3>Revisión del feed</h3><ul class="so-rev">${R.map(r=>`<li><button type="button" data-act="soHl" data-k="${E(r.k)}" ${r.ids.length?"":"disabled"} aria-pressed="${F.hlk===r.k}"><i class="t-${E(r.tone)}"></i><span><b>${E(r.t)}</b><em>${E(r.s)}</em></span></button></li>`).join("")}</ul></div>
     <details class="so-card so-det"><summary><h3>Orden de publicación</h3><span>${list.length}</span></summary><ol class="so-ord">${[...list].reverse().map(p=>`<li><button type="button" data-act="soOpen" data-id="${E(p.id)}"><span class="d">${E(fd(p.date))}</span><span class="t">${E(p.title||"Sin título")}</span>${stDot(p.status)}</button></li>`).join("")}</ol></details>
    </aside></section>${F.open&&!cel?feedLightbox(c,{...F,net}):""}`}
const _viewPosts=viewPosts;
/* si algo de una pieza falla, la vista no se queda en blanco: se muestra la parrilla de siempre y el error queda en la consola */
viewPosts=function(c){if(S.postView!=="feed")return _viewPosts(c);try{return socFeed(c)}catch(e){try{console.error("Vista del feed",e)}catch(_){}const pv=S.postView;S.postView="cards";try{return _viewPosts(c)}finally{S.postView=pv}}};

/* =====================================================================
   2. EYE TRACKING PREDICTIVO
   ===================================================================== */
/* estilo de «Métricas por red»: logo de cada red en su círculo con el degradado real y medidor circular */
const NK={Instagram:"ig",Facebook:"fb",LinkedIn:"li",TikTok:"tt"};
const netK=n=>NK[n]||(NETS[n]?n:null);
const netHi=n=>{const k=netK(n),B=window.BL_NETS;return B&&B.NET[k]?B.NET[k].hi:"#ff7a1a"};
function chip(n,sz){const k=netK(n),B=window.BL_NETS;if(!B||!B.NET[k])return `<i class="so-dot" style="background:${k&&NETS[k]?NETS[k].col:"var(--faint)"}"></i>`;
  return `<span class="so-chip${sz?" "+sz:""}" style="--g:${B.NET[k].gr};--c:${B.NET[k].hi}" aria-hidden="true"><i></i>${B.LOGO[k]}</span>`}
const stCol=st=>st==="ok"?"#3ddc84":st==="mid"?"#ffb547":st==="low"?"#ff6b6b":"#8d94a1";
function gauge(v,col,label,cls){const r=54,C=2*Math.PI*r,len=C*.75,f=v==null?0:Math.max(0,Math.min(100,v))/100*len;
  return `<div class="so-gg${cls?" "+cls:""}" style="--gc:${col}"><svg viewBox="0 0 140 140" aria-hidden="true"><circle class="bg" cx="70" cy="70" r="${r}" stroke-dasharray="${len.toFixed(1)} ${C.toFixed(1)}" transform="rotate(135 70 70)"/><circle class="val" cx="70" cy="70" r="${r}" stroke-dasharray="${f.toFixed(1)} ${C.toFixed(1)}" transform="rotate(135 70 70)"/></svg><div class="v"><b>${v==null?"—":v}</b><span>${label}</span></div></div>`}
const META=()=>typeof MIR_META==="object"?MIR_META:{logo:5,titular:25,cta:10};
const pts=(L,l)=>typeof mirPts==="function"?mirPts(L,l):null;
const stOf=s=>s==null?"none":s>=80?"ok":s>=55?"mid":"low";
const stTxt={ok:"Se ve bien",mid:"Por mejorar",low:"Se ve poco",none:"Sin medir"};
function mirList(c){const mf=curMF();
  return (S.posts||[]).filter(p=>!p.campaign&&isFeedPiece(p)&&design(p,c)&&(p.atencion||mf==="all"||String(p.date||"").startsWith(mf))).map(p=>{const a=p.atencion&&p.atencion.lectura?p.atencion:null;const L=a?a.lectura:null;
    const pa=a?pts(L,"a"):null,pb=a&&a.b?pts(L,"b"):null;const uso=!!(a&&p.design&&p.design.by==="atencion"&&p.design.rid===a.rid);return {p,a,L,pa,pb,uso,cur:uso?pb:pa,best:pb!=null&&pa!=null?Math.max(pa,pb):pa,net:p.channel||"Instagram"}})
   .sort((x,y)=>(x.a?0:1)-(y.a?0:1)||String(y.p.date||"").localeCompare(String(x.p.date||"")))}
function heatData(it,lado){const R=(it.a&&it.a[lado])||(it.a&&it.a.a)||{};const L=it.L||{};const sh={};(L.reparto||[]).forEach(r=>sh[r.rol]=(lado==="b"&&r.despues!=null?r.despues:r.antes)||0);
  const box=Object.assign({},R.box||{});(R.el||[]).forEach(e=>{if(!box[e.rol])box[e.rol]=e.caja});
  return {w:R.w||1080,h:R.h||1350,fx:R.fx||[],box,sh,ord:(L.orden||[]).map(o=>o.rol),m:R.mapa&&R.mapa.d?R.mapa:null}}
function heatCanvas(it,lado){if(!it.a)return "";return `<canvas class="so-heat" data-heat="${E(JSON.stringify(heatData(it,lado)))}" aria-hidden="true"></canvas>`}
function orderSvg(it,lado){const H=heatData(it,lado);const P0=H.ord.map(r=>{const b=H.box[r];return b?[b[0]+b[2]/2,b[1]+b[3]/2]:null}).filter(Boolean);
  const P=P0.length>=2?P0:H.fx.slice(0,5);if(!P.length)return "";const r=34;
  return `<svg class="so-ordsvg" viewBox="0 0 ${H.w} ${H.h}" aria-hidden="true"><rect width="${H.w}" height="${H.h}" fill="rgba(0,0,0,.28)"/><polyline points="${P.map(p=>p.join(",")).join(" ")}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 12"/>${P.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#15171d" stroke="#fff" stroke-width="5"/><text x="${p[0]}" y="${p[1]}" fill="#fff" font-size="34" font-weight="700" text-anchor="middle" dominant-baseline="central" font-family="system-ui,sans-serif">${i+1}</text>`).join("")}</svg>`}
function paintHeat(cv){if(cv.dataset.done===cv.dataset.heat)return;let H;try{H=JSON.parse(cv.dataset.heat)}catch(e){return}
  const k=10,w=Math.round(H.w/k),h=Math.round(H.h/k);const o=document.createElement("canvas");o.width=w;o.height=h;const x=o.getContext("2d");x.globalCompositeOperation="lighter";
  const blob=(cx,cy,rad,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.beginPath();x.arc(cx,cy,rad,0,7);x.fill()};
  if(H.m){/* mapa real del modelo de atención (UNISAL): se pinta tal cual sobre la pieza */const sm=document.createElement("canvas");sm.width=H.m.w;sm.height=H.m.h;const sx=sm.getContext("2d");const id=sx.createImageData(H.m.w,H.m.h);const raw=atob(H.m.d);for(let i=0;i<raw.length;i++){id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=255;id.data[i*4+3]=Math.round(Math.sqrt(raw.charCodeAt(i)/255)*255)}/* raíz: deja ver también las zonas que reciben pocas miradas */sx.putImageData(id,0,0);x.globalCompositeOperation="source-over";x.imageSmoothingEnabled=true;x.drawImage(sm,0,0,w,h)}else{Object.keys(H.box).forEach(r=>{const b=H.box[r],s=(H.sh[r]||8)/100;const n=Math.max(2,Math.round(b[2]*b[3]/60000));for(let i=0;i<n;i++){const t=(i+.5)/n;blob((b[0]+b[2]*(.15+.7*((t*7.3)%1)))/k,(b[1]+b[3]*(.3+.4*((t*3.1)%1)))/k,Math.max(5,Math.min(b[2],b[3])/k*.42),Math.min(.4,s*1.3)/Math.sqrt(n))}});
  H.fx.forEach((f,i)=>blob(f[0]/k,f[1]/k,9,Math.max(.1,.38-i*.025)));}
  const d=x.getImageData(0,0,w,h),D=d.data;let mx=1;for(let i=0;i<D.length;i+=4)mx=Math.max(mx,D[i+3]);
  const ramp=t=>t<.4?[40+t/.4*210,170+t/.4*40,90-t/.4*50]:t<.75?[250,210-(t-.4)/.35*110,40-(t-.4)/.35*20]:[250-(t-.75)/.25*40,100-(t-.75)/.25*65,20+(t-.75)/.25*10];
  for(let i=0;i<D.length;i+=4){const t=D[i+3]/mx;if(t<.12){D[i+3]=0;continue}const c2=ramp(t);D[i]=c2[0];D[i+1]=c2[1];D[i+2]=c2[2];D[i+3]=Math.round(Math.min(.78,Math.pow(t,.75)*.85)*255)}
  x.globalCompositeOperation="source-over";x.putImageData(d,0,0);cv.width=w*4;cv.height=h*4;const z=cv.getContext("2d");z.imageSmoothingEnabled=true;z.filter="blur(6px)";z.drawImage(o,0,0,w*4,h*4);cv.dataset.done=cv.dataset.heat}
function paintAll(){document.querySelectorAll("canvas.so-heat").forEach(paintHeat)}
let paintQ=0;new MutationObserver(()=>{if(paintQ)return;paintQ=requestAnimationFrame(()=>{paintQ=0;if(document.querySelector("canvas.so-heat"))paintAll()})}).observe(document.documentElement,{childList:true,subtree:true});
function bullet(name,v,meta,b,es){const mx=Math.max(meta*2.2,v,b||0);/* el estado que manda el servidor (cuenta también si la mirada llega a tiempo) gana sobre el cálculo solo con el porcentaje */const st=es==="bien"?"ok":es==="regular"?"mid":es==="mal"?"low":v>=meta?"ok":v>=meta/2?"mid":"low";
  return `<div class="so-bul"><div class="so-bulh"><b>${E(name)}</b><span><em class="t-${st}">${v}</em> de cada 100 miradas${es==="bien"&&v<meta?" · la mirada llega a tiempo":""}${b!=null&&b!==v?` · con ajuste ${b}`:""}</span></div><div class="so-bulb"><i style="width:${Math.min(100,v/mx*100)}%" class="t-${st}"></i>${b!=null&&b>v?`<i class="aj" style="left:${v/mx*100}%;width:${(b-v)/mx*100}%"></i>`:""}<u style="left:${meta/mx*100}%" title="Lo ideal: ${meta} o más"></u></div></div>`}
/* solo quien puede medir ve los botones de medir (en vivo: la administradora); el dueño de la marca ve un estado tranquilo */
const mirPuede=()=>{try{return typeof miradaOk!=="function"||miradaOk()}catch(e){return true}};
function mirDetail(it,c){const M=S.soMirV||"calor";const hasB=!!(it.a&&it.a.b);const lado=hasB&&S.soMirL==="b"?"b":"a";
  if(!it.a)return `<aside class="so-mdet so-dk" style="--nc:${netHi(it.net)}"><span class="so-eb">${chip(it.net,"xs")}${E(it.net)} · ${E(fd(it.p.date))}</span><h3>${E(it.p.title||"Sin título")}</h3><div class="so-mfig">${piece(it.p,c,0,1.25)}</div>${mirPuede()?`<p class="so-note">Todavía no está medida. Tarda unos segundos y no cambia nada del diseño.</p><div class="so-lba"><button class="btn ink" data-act="miradaRun" data-id="${E(it.p.id)}">${I.eye} Medir ahora</button></div>`:`<p class="so-note">Todavía no tiene medición. Cuando esté lista, aquí verás dónde mira la gente.</p>`}</aside>`;
  const L=it.L,sc=lado==="b"?it.pb:it.pa,st=stOf(sc);const meta=META();
  const ov=M==="calor"?heatCanvas(it,lado):M==="orden"?orderSvg(it,lado):"";
  return `<aside class="so-mdet so-dk" style="--nc:${netHi(it.net)}"><span class="so-eb">${chip(it.net,"xs")}${E(it.net)} · ${E(fd(it.p.date))} · medida el ${E(fts(it.a.at||Date.now()))}</span><h3>${E(it.p.title||"Sin título")}</h3>
   <div class="so-score">${gauge(sc,stCol(st),"de 100","sm")}<span class="so-stt" style="--tc:${stCol(st)}"><i></i>${E(stTxt[st])}</span>${hasB?`<div class="so-seg sm" role="group" aria-label="Versión"><button data-act="soMirL" data-v="a" aria-pressed="${lado==="a"}">Original · ${it.pa}</button><button data-act="soMirL" data-v="b" aria-pressed="${lado==="b"}">Ajustada · ${it.pb}</button></div>`:""}</div>
   <div class="so-seg" role="group" aria-label="Cómo ver la pieza">${[["calor","Mapa de calor"],["orden","Orden de lectura"],["diseno","Diseño"]].map(([k,l])=>`<button data-act="soMirV" data-v="${k}" aria-pressed="${M===k}">${l}</button>`).join("")}</div>
   <div class="so-mfig">${piece(it.p,c,0,1.25)}${ov}</div>
   <p class="so-cap">${M==="calor"?"Rojo: donde más se mira. Amarillo: se mira poco. Sin color: casi nadie mira ahí.":M==="orden"?"El recorrido de la mirada en los primeros 3 segundos.":"La pieza tal como está en la parrilla."}</p>
   <h4>En qué orden la leen</h4><ol class="so-steps">${(L.orden||[]).map(o=>`<li><b>${E(o.nombre)}</b><span>${E(o.cuando||"")}</span></li>`).join("")}</ol>
   <h4>Qué tanto se ve cada cosa</h4>${(L.semaforo||[]).map(s=>bullet(s.nombre,s.antes,meta[s.rol]||10,s.despues,s.estado)).join("")}
   <p class="so-cap">La línea vertical marca lo ideal.${hasB?" La parte verde clara es lo que gana con el ajuste.":""}</p>
   <h4>Qué mejorar</h4>${(L.consejos||[]).length?`<ul class="so-todo">${L.consejos.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p class="so-note">Nada urgente: el logo, el titular y el botón se ven bien.</p>`}
   <div class="so-lba">${mirPuede()?`<button class="btn sm" data-act="miradaRun" data-id="${E(it.p.id)}">${I.eye} Medir de nuevo</button>`:""}${!window.BL_DEMO?`<button class="btn ghost sm" data-act="miradaVer" data-id="${E(it.p.id)}">Abrir medición completa</button>`:""}</div></aside>`}
viewMirada=function(c){const all=mirList(c);const F=S.soMirF||"all",N=S.soMirN||"all";
  const its=all.filter(it=>(N==="all"||it.net===N)&&(F==="all"||(F==="none"?!it.a:F==="ok"?stOf(it.cur)==="ok":it.a&&stOf(it.cur)!=="ok")));
  const med=all.filter(it=>it.a);
  if(!S.soMir||!all.some(it=>it.p.id===S.soMir))S.soMir=(its.find(it=>it.a&&stOf(it.pa)!=="ok")||its[0]||{p:{}}).p.id;
  const sel=all.find(it=>it.p.id===S.soMir);
  const meta=META();const roles=["logo","titular","cta"].map(rol=>{const v=med.map(it=>(it.L.semaforo||[]).find(s=>s.rol===rol)).filter(Boolean);
    return {rol,nombre:(v[0]||{}).nombre||rol,a:Math.round(avg(v.map(s=>s.antes))),b:Math.round(avg(v.map(s=>s.despues!=null?s.despues:s.antes))),mal:v.filter(s=>(s.estado?s.estado!=="bien":s.antes<meta[rol])).length,n:v.length}});
  const worst=[...roles].sort((x,y)=>y.mal-x.mal)[0];const sa=Math.round(avg(med.map(it=>it.cur).filter(v=>v!=null))),sb=Math.round(avg(med.map(it=>it.best).filter(v=>v!=null)));
  const low=med.filter(it=>stOf(it.cur)!=="ok").length,sin=all.length-med.length;
  const lead=!med.length?"Todavía no hay piezas medidas este mes. Mide una para ver dónde mira la gente.":
    `${worst.mal?`${worst.nombre} se ve poco en ${worst.mal} de ${med.length} piezas.`:"Lo importante se ve en todas las piezas medidas."} ${sb>sa?`Con los ajustes que propone Brandloop, el puntaje promedio sube de ${sa} a ${sb}.`:`El puntaje promedio es ${sa} de 100.`}`;
  const nets=[...new Set(all.map(it=>it.net))];
  const card=it=>{const cur=it.uso?it.pb:it.pa;const st=stOf(cur);const on=it.p.id===S.soMir;const V=S.soMirT==="calor";
    return `<button type="button" class="so-mc${on?" on":""}${it.a?"":" off"}" data-act="soMir" data-id="${E(it.p.id)}" aria-pressed="${on}"><div class="so-mth">${piece(it.p,c,0,1.25)}${V&&it.a?heatCanvas(it,"a"):""}</div>
      <span class="so-mt">${E(it.p.title||"Sin título")}</span><span class="so-mm">${chip(it.net,"xs")}${E(it.net)} · ${E(fd(it.p.date))}</span>
      <span class="so-ms">${it.a?`<b>${cur}</b><em class="t-${st}"><i></i>${E(stTxt[st])}</em>`:`<em class="t-none"><i></i>Sin medir</em>`}</span></button>`};
  const segB=(act,cur,k,l)=>`<button data-act="${act}" data-v="${E(k)}" aria-pressed="${cur===k}">${E(l)}</button>`;
  sched();
  const sst=med.length?stOf(sa):"none";
  if(!document.querySelector(".mx-page"))mirEntrada();
  return `<div class="mx-page">
   <section class="greet so-greet"><div class="hello"><h1>Eye tracking predictivo</h1><p class="sub">Dónde mira la gente en los primeros 3 segundos de cada pieza.</p></div></section>
   <section class="so-dk mx-hero" style="--nc:${stCol(sst)}">
    <div class="mx-orb">${gauge(med.length?sa:null,stCol(sst),"puntaje promedio")}<span class="so-stt" style="--tc:${stCol(sst)}"><i></i>${E(med.length?stTxt[sst]:"Sin medir")}</span></div>
    <div class="mx-mid"><span class="so-eb">${E(c.name)} · primeros 3 segundos</span><p class="mx-lead">${E(lead)}</p>
     <div class="mx-mini"><div><b>${med.length}<small> de ${all.length}</small></b><span>piezas medidas</span></div><div><b>${low}</b><span>por mejorar</span></div>${med.length&&sb>sa?`<div><b class="up">${sb}</b><span>con los ajustes</span></div>`:""}</div></div>
    ${roles.some(r=>r.n)?`<div class="so-roles"><h4>Qué tanto se ve cada cosa</h4>${roles.filter(r=>r.n).map(r=>bullet(r.nombre,r.a,meta[r.rol],r.b)).join("")}<p class="so-cap">La línea blanca marca lo ideal.</p></div>`:""}</section>
   <section class="mx-list">
    <header class="mx-lh"><div><h2>Tus piezas</h2><span>${its.length} ${its.length===1?"pieza":"piezas"}</span></div>
     <div class="so-seg r" role="group" aria-label="Miniaturas">${segB("soMirT",S.soMirT||"diseno","diseno","Diseño")}${segB("soMirT",S.soMirT||"diseno","calor","Mapa de calor")}</div></header>
    <div class="so-tools mx-tools">${nets.length>1?`<div class="so-seg so-netseg" role="group" aria-label="Red">${segB("soMirN",N,"all","Todas las redes")}${nets.map(n=>`<button data-act="soMirN" data-v="${E(n)}" aria-pressed="${N===n}">${chip(n,"xs")}${E(n)}</button>`).join("")}</div>`:""}
     <div class="so-seg" role="group" aria-label="Estado">${segB("soMirF",F,"all","Todas")}${segB("soMirF",F,"low","Por mejorar")}${segB("soMirF",F,"ok","Se ven bien")}${sin?segB("soMirF",F,"none",`Sin medir · ${sin}`):""}</div></div>
    <div class="so-mwrap"><div class="so-mgrid">${its.map(card).join("")||`<p class="so-empty">No hay piezas con este filtro.</p>`}</div>${sel?mirDetail(sel,c):""}</div>
   </section>
   <p class="so-foot">Predicción con un modelo de atención entrenado con estudios reales de la mirada. No usa cámaras ni personas.</p></div>`};

/* =====================================================================
   OJO DE CARGA del eye tracking (pins de Lu, 22 dic): diseño del pin «Búsqueda»
   (ojo centrado, luz con grano que sube desde abajo, iris con rayas) con los
   colores del pin «Eyes» (azul cobalto con grano, blanco, iris amarillo, pupila negra).
   Aparece al entrar a Eye tracking y mientras se mide; luego se descubre la pantalla.
   ===================================================================== */
const EYE_RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function eyeGrain(w,h,seed){const cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d");const d=x.createImageData(w,h),D=d.data;
  let a=seed>>>0||1;const rnd=()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return (a>>>0)/4294967296};
  const cx=w/2,cy=h*1.02;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;
    /* azul cobalto: más claro al centro, más hondo en las orillas */
    const dx=(i-cx)/(w*.62),dy=(j-h*.5)/(h*.9),v=Math.min(1,Math.sqrt(dx*dx+dy*dy));
    let r=43-18*v,g=95-38*v,b=208-70*v;const n=(rnd()-.5)*34;r+=n*.6;g+=n*.7;b+=n;
    /* luz con grano que sube desde abajo hasta el ojo */
    const lx=(i-cx)/(w*.34),ly=(j-cy)/(h*.7),L=Math.max(0,1-Math.sqrt(lx*lx+ly*ly));const p=Math.pow(L,1.35);
    if(rnd()<p*.92){const t=.55+rnd()*.45;r+= (255-r)*t;g+=(255-g)*t;b+=(255-b)*t}
    D[k]=r;D[k+1]=g;D[k+2]=b;D[k+3]=255}
  x.putImageData(d,0,0);return cv}
function eyeSvg(){const bars=[[18,30],[27,22],[36,28],[62,18],[71,30],[80,24],[118,26],[127,16],[158,30],[167,22],[205,20],[214,30],[223,18],[262,28],[271,20],[312,24],[321,32],[330,18]];
  const B=bars.map(([g,l])=>`<rect x="-2.2" y="${-37-l-4}" width="4.4" height="${l+4}" rx="1" transform="rotate(${g})"/>`).join("");
  return `<svg class="ey-svg" viewBox="-230 -140 460 280" aria-hidden="true">
   <defs>
    <clipPath id="eyA"><path class="ey-lidp" d="M-210 0 C-120 -128 120 -128 210 0 C120 128 -120 128 -210 0Z"/></clipPath>
    <radialGradient id="eyS" cx="0" cy="0" r="210" gradientUnits="userSpaceOnUse"><stop offset=".45" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d6f5"/></radialGradient>
    <radialGradient id="eyI" cx="0" cy="0" r="80" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd84d"/><stop offset=".7" stop-color="#f4b400"/><stop offset="1" stop-color="#d98e00"/></radialGradient>
    <filter id="eyN" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 -.18"/></filter>
   </defs>
   <g class="ey-lid">
    <g clip-path="url(#eyA)">
     <rect x="-230" y="-140" width="460" height="280" fill="url(#eyS)"/>
     <g class="ey-iris">
      <circle r="84" fill="none" stroke="#f4b400" stroke-width="2.4" opacity=".9"/>
      <circle r="76" fill="url(#eyI)"/>
      <g class="ey-bars" fill="#0b0d12">${B}</g>
      <circle class="ey-pu" r="34" fill="#0b0d12"/>
      <circle cx="-13" cy="-14" r="5.5" fill="#fff" opacity=".85"/>
     </g>
     <rect x="-230" y="-140" width="460" height="280" filter="url(#eyN)" opacity=".55"/>
    </g>
   </g></svg>`}
function eyeOverlay(o){o=o||{};const rm=EYE_RM();const ms=o.ms||(rm?650:1700);
  if(document.querySelector(".ey-ov"))return Promise.resolve();
  const ov=document.createElement("div");ov.className="ey-ov"+(rm?" rm":"");ov.setAttribute("role","status");ov.setAttribute("aria-live","polite");
  const steps=o.steps||[];
  ov.innerHTML=`<canvas class="ey-bg" aria-hidden="true"></canvas><div class="ey-c"><div class="ey-tx"><p class="ey-t">${E(o.title||"Eye tracking predictivo")}</p>${o.sub||steps.length?`<p class="ey-s">${E(o.sub||steps[0])}</p>`:""}${o.bar?`<div class="ey-bar"><i></i></div>`:""}</div>${eyeSvg()}</div>`;
  document.body.appendChild(ov);if(!rm)ov.querySelector(".ey-lid").setAttribute("transform","scale(1 .03)");
  const cv=ov.querySelector(".ey-bg");const W=Math.max(320,Math.round(innerWidth/2)),H=Math.max(240,Math.round(innerHeight/2));
  const fr=[];const nF=rm?1:3;for(let i=0;i<nF;i++)fr.push(eyeGrain(W,H,1234+i*7919));
  cv.width=W;cv.height=H;const cx=cv.getContext("2d");cx.drawImage(fr[0],0,0);
  const t0=performance.now();let raf,fi=0,lastF=0;const sub=ov.querySelector(".ey-s"),bar=ov.querySelector(".ey-bar i"),iris=ov.querySelector(".ey-iris"),bars=ov.querySelector(".ey-bars"),pu=ov.querySelector(".ey-pu"),lid=ov.querySelector(".ey-lid");let k=0;
  const ease=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3);
  const loop=now=>{if(!ov.isConnected)return;const e=Math.max(0,now-t0);
    if(!rm){if(now-lastF>90&&fr.length>1){fi=(fi+1)%fr.length;cx.drawImage(fr[fi],0,0);lastF=now}
      const open=ease((e-160)/520);const blink=(e>ms*.58&&e<ms*.58+220)?1-Math.sin((e-ms*.58)/220*Math.PI)*.92:1;
      lid.setAttribute("transform",`scale(1 ${Math.max(.03,open*blink).toFixed(3)})`);
      bars.setAttribute("transform",`rotate(${(e*.15)%360})`);
      const lx=Math.sin(e/620)*14,ly=Math.sin(e/910)*5;iris.setAttribute("transform",`translate(${lx} ${ly})`);
      pu.setAttribute("r",(32+4*Math.sin(e/380)).toFixed(2))}
    if(bar)bar.style.width=(o.until?Math.min(94,(1-Math.exp(-e/ms*1.4))*100):Math.min(100,e/ms*100))+"%";
    if(sub&&steps.length>1){const i=Math.min(steps.length-1,Math.floor(e/ms*steps.length));if(i!==k){k=i;sub.textContent=steps[i]}}
    raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
  const wait=o.until?Promise.allSettled([o.until,new Promise(r=>setTimeout(r,ms))]):new Promise(r=>setTimeout(r,ms));
  return wait.then(()=>new Promise(r=>{ov.classList.add("out");setTimeout(()=>{cancelAnimationFrame(raf);ov.remove();r()},rm?120:420)}))}
function mirEntrada(){eyeOverlay({title:"Eye tracking predictivo",sub:"Preparando tus piezas"})}
/* la medición también usa este ojo (base.js lo llama desde blScan("eye")) */
window.BLEyeLoader=o=>eyeOverlay(Object.assign({bar:true,ms:EYE_RM()?900:4000},o||{}));
/* en la versión de prueba la medición se simula aquí (no hay servidor); fuera de la prueba usa la medición real */
function demoMeasure(id){const p=(S.posts||[]).find(x=>x.id===id);if(!p)return null;let a=hashN(id+":"+Date.now());const r=()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296};
  const L=Math.round(3+r()*7),T=Math.round(16+r()*22),C=Math.round(5+r()*9),meta=META();const need=L<meta.logo||T<meta.titular||C<meta.cta;
  /* igual que el servidor: «bien» si se mira lo suficiente o si la mirada llega a tiempo */const vis=(rol,n)=>n>=meta[rol]*.75;const est=(rol,n)=>n>=meta[rol]||vis(rol,n)?"bien":n>=meta[rol]/2?"regular":"mal";
  const sem=[["logo","El logo",L],["titular","El titular",T],["cta","El botón",C]].map(([rol,nm,v])=>({rol,nombre:nm,estado:est(rol,v),antes:v,despues:need?Math.min(rol==="titular"?44:16,v+4+Math.round(r()*6)):null,frase:""}));
  const box={titular:[90,160,900,280],imagen:[90,480,900,560],cta:[680,1150,320,96],logo:[90,1160,210,80]};
  const fx=[];["titular","imagen","cta","logo"].filter(rol=>rol==="imagen"||vis(rol,{titular:T,cta:C,logo:L}[rol])).forEach((rol,i)=>{const b=box[rol];for(let j=0;j<4-Math.min(i,2);j++)fx.push([Math.round(b[0]+b[2]*(.2+.6*r())),Math.round(b[1]+b[3]*(.3+.4*r()))])});
  const weak=sem.filter(s=>s.estado!=="bien");
  const lect={titular:weak.length?weak.map((s,i)=>i?s.nombre.toLowerCase():s.nombre).join(" y ")+(weak.length===1?" se ve poco":" se ven poco"):"Lo importante se ve",semaforo:sem,
    orden:[["titular","Titular"],["imagen","Imagen"],["cta","Botón"],["logo","Logo"]].filter(([rol])=>rol==="imagen"||vis(rol,{titular:T,cta:C,logo:L}[rol])).map(([rol,nm],i)=>({rol,n:i+1,nombre:nm,cuando:["en el primer segundo","al segundo 1","al segundo 2","al segundo 3"][i]})),
    reparto:[{rol:"titular",nombre:"Titular",antes:T},{rol:"imagen",nombre:"Imagen",antes:26},{rol:"cta",nombre:"Botón",antes:C},{rol:"logo",nombre:"Logo",antes:L},{rol:"_resto",nombre:"El resto",antes:Math.max(8,74-T-C-L)}],
    consejos:weak.map(s=>s.rol==="logo"?"Subir el logo al cuadro central y darle más tamaño.":s.rol==="cta"?"Usar el color de acento en el botón y separarlo de la foto.":"Hacer el titular más grande y con más contraste que la imagen."),
    problemas:weak.map(s=>({texto:s.nombre+" se ve poco.",gravedad:s.estado==="mal"?"alta":"media"})),formato:"1080×1350",segundos:3};
  return {at:Date.now(),rid:"demo-"+id+"-"+Date.now(),pz:"pz-"+id,lectura:lect,a:{w:1080,h:1350,fx,box,el:[]},b:need?{w:1080,h:1350,fx:fx.map(f=>[f[0],Math.max(120,f[1]-40)]),box,el:[]}:null}}
async function soMedir(b){const id=b&&b.dataset&&b.dataset.id;if(!id)return;
  if(!window.BL_DEMO)return miradaRun(id);
  await new Promise(r=>setTimeout(r,1800));const at=demoMeasure(id);if(!at)return;
  const i=S.posts.findIndex(x=>x.id===id);if(i>=0)S.posts[i]={...S.posts[i],atencion:at};S.soMir=id;S.soMirF="all";
  await write(()=>col("posts").doc(id).update({atencion:at}),S.view==="mirada"?"Medición lista":"Medición lista: la ves en Eye tracking predictivo");render()}

/* =====================================================================
   3. RESULTADOS EN REDES (análisis orgánico)
   ===================================================================== */
const inter=x=>{const m=x.m||{};return (+m.likes||0)+(+m.comments||0)+(+m.saves||0)+(+m.shares||0)};
const erOf=x=>{const r=+(x.m||{}).reach||0;return r?inter(x)/r:0};
function groupBy(list,fn){const g={};list.forEach(x=>{const k=fn(x);if(k==null||k==="")return;(g[k]=g[k]||[]).push(x)});
  return Object.keys(g).map(k=>({k,n:g[k].length,er:avg(g[k].map(erOf)),reach:avg(g[k].map(x=>+x.m.reach||0)),com:avg(g[k].map(x=>+x.m.comments||0)),sav:avg(g[k].map(x=>+x.m.saves||0)),its:g[k]})).sort((a,b)=>b.er-a.er)}
const slotOf=h=>{const x=+String(h||"").split(":")[0];return x<10?"Mañana":x<15?"Mediodía":x<19?"Tarde":"Noche"};
const SLOTS=["Mañana","Mediodía","Tarde","Noche"],DOW=[1,2,3,4,5,6,0],DOWL=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
const wdOf=x=>x.wd!=null?+x.wd:(pd(x.date)||new Date()).getDay();
function orgData(net,days){const O=(S.organic||[]).filter(x=>x.net===net&&x.kind==="post"&&x.m&&!fakeO(x));const now=Date.now();
  const age=x=>(now-(pd(x.date)||new Date(0)).getTime())/DAY;
  return {cur:O.filter(x=>age(x)<=days),prev:O.filter(x=>age(x)>days&&age(x)<=days*2),all:O}}
function analyze(net,days){const D=orgData(net,days);const L=D.cur.length>=6?D.cur:D.all.filter(x=>(Date.now()-pd(x.date))/DAY<=90);
  const er=avg(L.map(erOf)),erP=avg(D.prev.map(erOf)),reach=L.reduce((a,x)=>a+(+x.m.reach||0),0),reachP=D.prev.reduce((a,x)=>a+(+x.m.reach||0),0);
  const fmt=groupBy(L,x=>x.type),tema=groupBy(L,x=>x.tema),copy=groupBy(L,x=>x.copy);
  const dayG=groupBy(L,x=>wdOf(x)),slotG=groupBy(L,x=>slotOf(x.hour));
  const cells={};L.forEach(x=>{const k=wdOf(x)+"|"+slotOf(x.hour);(cells[k]=cells[k]||[]).push(erOf(x))});
  const ranked=[...L].sort((a,b)=>erOf(b)-erOf(a));
  return {L,er,erP:D.prev.length?erP:null,reach,reachP:D.prev.length?reachP:null,fmt,tema,copy,dayG,slotG,cells,best:ranked.slice(0,3),worst:ranked.slice(-3).reverse(),days:D.cur.length>=6?days:90,n:L.length}}
function whyOf(x,A){const f=A.fmt.find(g=>g.k===x.type),t=A.tema.find(g=>g.k===x.tema),cp=A.copy.find(g=>g.k===x.copy),d=A.dayG.find(g=>+g.k===wdOf(x));
  const rel=g=>g&&A.er?g.er/A.er:1;const good=erOf(x)>=A.er;
  const cand=[["el formato "+String(x.type||"").toLowerCase(),rel(f)],["el tema "+String(x.tema||"").toLowerCase(),rel(t)],["el texto («"+String(x.copy||"").toLowerCase()+"»)",rel(cp)],["el día ("+(DIAS[wdOf(x)]||"")+")",rel(d)]].filter(z=>!/\(\)|«»/.test(z[0]));
  cand.sort((a,b)=>good?b[1]-a[1]:a[1]-b[1]);const parts=cand.slice(0,2).map(z=>z[0]);
  const m=x.m||{};const stand=good?(m.saves>m.comments*2?`${nf(m.saves)} guardados`:`${nf(m.comments)} comentarios`):`${nf(inter(x))} interacciones de ${nk(m.reach)} personas`;
  return (good?"Le ayudó ":"Le pesó ")+parts.join(" y ")+". "+(good?"Destaca: ":"Solo ")+stand+"."}
function hbars(G,A,label){if(!G.length)return `<p class="so-note">Sin datos suficientes.</p>`;const mx=Math.max(...G.map(g=>g.er),A.er)*1.12;const okG=G.filter(g=>g.n>=2);const top=okG[0],bot=okG[okG.length-1];
  return `<div class="so-hb" role="list" aria-label="${E(label)}">${G.map(g=>`<div class="so-hbr${g===top?" top":g===bot&&okG.length>2?" bot":""}" role="listitem" title="${E(g.k)}: ${pc(g.er)} de interacción · alcance promedio ${nf(g.reach)} · ${g.n} ${plural(g.n,"pieza")}">
    <span class="l">${E(g.k)}<em>${g.n} ${plural(g.n,"pieza")}</em></span><span class="b"><i style="width:${(g.er/mx*100).toFixed(1)}%"></i><u style="left:${(A.er/mx*100).toFixed(1)}%"></u></span><span class="v">${pc(g.er)}</span></div>`).join("")}</div>`}
function heatGrid(A){const vals=Object.values(A.cells).map(avg);const mx=Math.max(...vals,0.0001),mn=Math.min(...vals,mx);
  let bestK=null,bv=-1;Object.keys(A.cells).forEach(k=>{const v=avg(A.cells[k]);if(v>bv){bv=v;bestK=k}});
  return `<div class="so-hg"><span></span>${SLOTS.map(s=>`<span class="h">${s}</span>`).join("")}${DOW.map((d,i)=>`<span class="h r">${DOWL[i]}</span>${SLOTS.map(s=>{const c2=A.cells[d+"|"+s];if(!c2)return `<span class="c e" title="Sin publicaciones">—</span>`;const v=avg(c2),t=mx>mn?(v-mn)/(mx-mn):1;
    return `<span class="c${bestK===d+"|"+s?" best":""}${t>.55?" dk":""}" style="--t:${(10+t*72).toFixed(0)}%" title="${E(DIAS[d])} · ${E(s.toLowerCase())}: ${pc(v)} de interacción · ${c2.length} ${plural(c2.length,"pieza")}">${(v*100).toFixed(1)}</span>`}).join("")}`).join("")}</div><p class="so-cap">Tasa de interacción promedio (%) por día y franja. Más intenso el color, mejor. Recuadrada, la mejor combinación.</p>`}
function trendChart(net){const O=(S.organic||[]).filter(x=>x.net===net&&x.kind==="post"&&x.m&&!fakeO(x));const now=Date.now();const W=12;const wk=Array.from({length:W},()=>({r:0,n:0,e:[]}));
  O.forEach(x=>{const a=Math.floor((now-pd(x.date))/DAY/7);if(a>=0&&a<W){const b=wk[W-1-a];b.r+=+x.m.reach||0;b.n++;b.e.push(erOf(x))}});
  const vals=wk.map(w=>w.r);const mx=Math.max(...vals,1)*1.15;const w=640,h=190,pl=50,pr=12,pt=12,pb=28;const X=i=>pl+i*(w-pl-pr)/(W-1),Y=v=>pt+(h-pt-pb)*(1-v/mx);
  const P=vals.map((v,i)=>[X(i),Y(v)]);const path=P.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
  const ticks=[0,.5,1].map(t=>mx/1.15*t);const tk=v=>mx>=1.15e4?(v/1000).toFixed(1).replace(/\.0$/,"")+" mil":nf(v);const lab=i=>{const d=new Date(now-(W-1-i)*7*DAY);return `${d.getDate()} ${MES[d.getMonth()]}`};
  return `<svg class="so-line" viewBox="0 0 ${w} ${h}" role="img" aria-label="Personas alcanzadas por semana, últimas 12 semanas">${ticks.map(t=>`<line x1="${pl}" x2="${w-pr}" y1="${Y(t)}" y2="${Y(t)}" class="gl"/><text x="${pl-8}" y="${Y(t)+4}" text-anchor="end">${tk(t)}</text>`).join("")}
    <defs><linearGradient id="nxLn" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#5b2bff"/><stop offset=".5" stop-color="#ff3d8b"/><stop offset="1" stop-color="#ffb36b"/></linearGradient><linearGradient id="nxAr" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ff3d8b" stop-opacity=".38"/><stop offset="1" stop-color="#5b2bff" stop-opacity="0"/></linearGradient></defs>
    <path d="${path}L${P[W-1][0]},${h-pb}L${P[0][0]},${h-pb}Z" class="ar nx" style="--nc:${netHi(net)}"/><path d="${path}" class="ln nx" style="--nc:${netHi(net)}"/>
    ${P.map((p,i)=>`<g class="pt"><title>Semana del ${lab(i)}: ${nf(vals[i])} personas alcanzadas · ${wk[i].n} ${plural(wk[i].n,"pieza")}${wk[i].e.length?" · "+pc(avg(wk[i].e))+" de interacción":""}</title><rect x="${p[0]-14}" y="${pt}" width="28" height="${h-pt-pb}" fill="transparent"/><circle cx="${p[0]}" cy="${p[1]}" r="${i===W-1?4.5:3}" style="--nc:${netHi(net)}"/></g>`).join("")}
    ${[0,4,8,11].map(i=>`<text x="${X(i)}" y="${h-8}" text-anchor="middle">${lab(i)}</text>`).join("")}</svg>
  <div class="so-fig3 t"><div><b>${nk(Math.max(...vals))}</b><span>mejor semana (${lab(vals.indexOf(Math.max(...vals)))})</span></div><div><b>${nk(avg(vals))}</b><span>promedio semanal</span></div><div><b>${(wk.reduce((a,w)=>a+w.n,0)/W).toFixed(1)}</b><span>piezas por semana</span></div></div>`}
function spark(net){const O=(S.organic||[]).filter(x=>x.net===net&&x.kind==="post"&&x.m&&!fakeO(x));const now=Date.now();const W=12,v=Array(W).fill(0);O.forEach(x=>{const a=Math.floor((now-pd(x.date))/DAY/7);if(a>=0&&a<W)v[W-1-a]+=+x.m.reach||0});
  const mx=Math.max(...v,1);return `<svg viewBox="0 0 120 30" preserveAspectRatio="none" class="so-spk" aria-hidden="true"><path d="${v.map((y,i)=>(i?"L":"M")+(i*120/(W-1)).toFixed(1)+","+(28-y/mx*24).toFixed(1)).join("")}" style="--nc:${netHi(net)}"/></svg>`}
function thumbOf(x,c){const p=x.postId&&(S.posts||[]).find(q=>q.id===x.postId);if(p&&design(p,c))return piece(p,c,0,1.25,"so-th");
  const g=/video|reel/i.test(x.type||"")?I.reel:/carrusel|documento/i.test(x.type||"")?I.grid:/enlace/i.test(x.type||"")?I.link:I.tag;return `<div class="so-box so-th so-txtth" style="aspect-ratio:4/5" title="${E(x.type||"")}">${g}</div>`}
function recs(A,net){const out=[];const ok=g=>g&&g.n>=2;const f=A.fmt.filter(ok),t=A.tema.filter(ok),cp=A.copy.filter(ok);
  const nm=new Date();nm.setMonth(nm.getMonth()+1);const mes=MESL[nm.getMonth()];
  if(f[0]&&t[0])out.push([`Haz más piezas de formato «${f[0].k.toLowerCase()}» con tema ${t[0].k.toLowerCase()}: al menos ${net==="li"?2:3} por semana en ${mes}.`,`Son lo que mejor funciona: ${pc(f[0].er)} y ${pc(t[0].er)} de interacción, contra ${pc(A.er)} del promedio.`]);
  const days=A.dayG.filter(ok).slice(0,2),sl=A.slotG.filter(ok)[0],wd=A.dayG.filter(ok).slice(-1)[0];
  if(days.length&&sl)out.push([`Publica los ${days.map(d=>{const n=DIAS[+d.k]||"";return /s$/.test(n)?n:n+"s"}).join(" y los ")}, ${sl.k==="Mañana"?"en la mañana":sl.k==="Mediodía"?"al mediodía":sl.k==="Tarde"?"en la tarde":"en la noche"}.`,`Son los días y la franja con más interacción (${pc(days[0].er)} y ${pc(sl.er)}).${wd&&days.indexOf(wd)<0?` El ${DIAS[+wd.k]} es el día más flojo.`:""}`]);
  const q=A.copy.find(g=>g.k==="Pregunta al final"),base=avg(A.L.map(x=>+x.m.comments||0));
  if(cp[0])out.push([`Escribe más textos del tipo «${cp[0].k.toLowerCase()}».`,q&&base&&q.com>base?`Las piezas que cierran con una pregunta reciben ${(q.com/base).toFixed(1)} veces los comentarios del promedio.`:`Tienen ${pc(cp[0].er)} de interacción.`]);
  const w=t[t.length-1],wc=cp[cp.length-1];if(w&&t.length>2)out.push([`Baja «${w.k.toLowerCase()}» a una de cada cinco piezas y acompáñalo de un dato útil.`,`Hoy es el tema que menos interesa: ${pc(w.er)} de interacción${wc&&wc.k==="Directo a la venta"?`; los textos que van directo a la venta se quedan en ${pc(wc.er)}`:""}.`]);
  if(A.reachP){const d=(A.reach-A.reachP)/A.reachP;if(d<-.05)out.unshift([`Recupera el alcance: publica con más constancia y prueba el formato «${(f[0]||{k:"carrusel"}).k.toLowerCase()}» con temas de personas.`,`El alcance bajó ${Math.round(-d*100)} % frente a los ${A.days} días anteriores.`])}
  return out.slice(0,4)}
viewOrganic=function(c){const per=S.soPer||90;const nets=["ig","fb","li","tt"].filter(n=>(S.organic||[]).some(x=>x.net===n&&x.kind==="post"&&!fakeO(x)));
  if(!nets.length)return `<section class="greet so-greet"><div class="hello"><h1>Resultados en redes</h1><p class="sub">Aún no hay redes conectadas para ${E(c.name)}. Cuando se conecten, aquí verás qué contenido funciona en cada una.</p></div></section>`;
  const net=nets.includes(S.soNet)?S.soNet:nets[0];const A=analyze(net,per);
  const card=n=>{const B=analyze(n,per);const s=orgSum(n);const d=B.erP!=null?(B.er-B.erP)*100:null;return `<button type="button" role="tab" aria-selected="${n===net}" class="so-nc" data-act="soNetO" data-v="${n}" style="--nc:${netHi(n)}">
     <span class="nm">${chip(n,"sm")}${NETS[n].name}<em>${nk(s.followers)} seguidores</em></span>
     <span class="er">${pc(B.er)}<em>interacción</em></span>${d==null?"":`<span class="dl ${d>=0?"up":"dn"}">${d>=0?I.up:I.down}${Math.abs(d).toFixed(1)} pts</span>`}${spark(n)}</button>`};
  const okG=G=>G.filter(g=>g.n>=2);const bf=okG(A.fmt)[0],bt=okG(A.tema)[0],wt=okG(A.tema).slice(-1)[0];
  const lead=bf&&bt?`En ${NETS[net].name} funcionan mejor las piezas de formato «${bf.k.toLowerCase()}» y el tema ${bt.k.toLowerCase()}: ${(bt.er/A.er).toFixed(1)} veces la interacción promedio. Lo que menos le gusta a la gente: ${wt?wt.k.toLowerCase():"—"} (${wt?pc(wt.er):"—"}).`:`Todavía hay pocas publicaciones en ${NETS[net].name} para sacar conclusiones.`;
  const s=orgSum(net);const dR=A.reachP?(A.reach-A.reachP)/A.reachP:null;const dE=A.erP!=null?(A.er-A.erP)*100:null;
  /* cápsula de neón (pin de Lu, 22 dic): este periodo contra el anterior; solo con los dos números reales */
  const ok=v=>v!=null&&v!==""&&isFinite(v);const cap=(m,l)=>{if(!m)return "";const a=ok(m[0])?Math.max(0,+m[0]):0,b=ok(m[1])?Math.max(0,+m[1]):null,mx=Math.max(a,b||0),f=mx>0?Math.max(.06,a/mx):.04,pv=b!=null&&mx>0?b/mx:null;return `<span class="nx-cap" role="img" aria-label="${E(l)}${pv!=null?": este periodo contra el anterior":""}" style="--f:${f.toFixed(3)}${pv!=null?";--pv:"+pv.toFixed(3):""}"><i class="fl"></i>${pv!=null?'<i class="pv"></i>':""}<i class="kb"></i></span>`};
  const fig=(l,v,d,u,note,m)=>`<div${cap(m,l)?' class="nx"':""}>${cap(m,l)}<span>${l}</span><b>${v}</b>${d==null?`<em class="mu">${note||`últimos ${A.days} días`}</em>`:`<em class="${d>=0?"up":"dn"}" title="Comparado con los ${A.days} días anteriores">${d>=0?I.up:I.down} ${u==="pts"?Math.abs(d).toFixed(1)+" pts":Math.round(Math.abs(d)*100)+" %"}<i>vs. ${A.days} días antes</i></em>`}</div>`;
  const R=recs(A,net);const nm=new Date();nm.setMonth(nm.getMonth()+1);
  /* Lu (22 dic): todo resultado tiene que llevar a la publicación real, para poder verla y demostrarlo */
  const lnk=x=>/^https:\/\/[^\s"'<>]+$/.test(String(x.url||""))?String(x.url):"";
  const row=(x,good)=>{const u=lnk(x);const th=thumbOf(x,c);return `<li class="so-pr"><div class="so-prt">${u?`<a href="${E(u)}" target="_blank" rel="noopener" aria-label="Abrir la publicación en ${E(NETS[net].name)}">${th}</a>`:th}</div><div class="so-prb"><b>${E(cut(x.text||"Sin texto",120))}</b><span class="so-mm">${E([x.type,x.tema,fd(x.date)].filter(Boolean).join(" · "))}</span><p>${E(whyOf(x,A))}</p>${u?`<a class="so-plink" href="${E(u)}" target="_blank" rel="noopener">Ver la publicación en ${E(NETS[net].name)} ${I.link}</a>`:`<span class="so-mm">Sin enlace a la publicación</span>`}</div>
    <div class="so-prv"><b class="${good?"":"lo"}">${pc(erOf(x))}</b><span>${nk(x.m.reach)} alcanzados</span></div></li>`};
  const ot=["best","likes","trend"].includes(S.soOT)?S.soOT:"best";const ch=["fmt","tema","copy","day"].includes(S.soOC)?S.soOC:"fmt";
  const otab=(k,l)=>`<button type="button" role="tab" data-act="soOT" data-v="${k}" aria-selected="${ot===k}">${l}</button>`;
  const ctab=(k,l)=>`<button type="button" data-act="soOC" data-v="${k}" aria-pressed="${ch===k}">${l}</button>`;
  const chartBody=ch==="fmt"?`<p class="so-cap">Tasa de interacción promedio por formato. La línea punteada es el promedio de la red (${pc(A.er)}).</p>${hbars(A.fmt,A,"Por formato")}`:ch==="tema"?`<p class="so-cap">La misma medida, por el tema de cada pieza.</p>${hbars(A.tema,A,"Por tema")}`:ch==="copy"?`<p class="so-cap">Cómo está escrito el texto que acompaña la pieza.</p>${hbars(A.copy,A,"Por tipo de texto")}`:heatGrid(A);
  const body=ot==="best"?`<section class="so-g2"><article class="so-card"><h3>Las que mejor funcionaron</h3><ul class="so-prl">${A.best.map(x=>row(x,true)).join("")}</ul></article>
    <article class="so-card"><h3>Las que menos funcionaron</h3><ul class="so-prl">${A.worst.map(x=>row(x,false)).join("")}</ul></article></section>`
   :ot==="likes"?`<article class="so-card so-one"><div class="so-oneh"><h3>Qué le gusta más a la gente</h3><div class="so-seg sm" role="group" aria-label="Agrupar por">${ctab("fmt","Formato")}${ctab("tema","Tema")}${ctab("copy","Texto")}${ctab("day","Día y hora")}</div></div>${chartBody}</article>`
   :`<section class="so-g2 w"><article class="so-card"><h3>Tendencia</h3><p class="so-cap">Personas alcanzadas por semana, últimas 12 semanas.${dR!=null?` En los últimos ${A.days} días el alcance ${dR>=0?"subió":"bajó"} ${Math.round(Math.abs(dR)*100)} %.`:""}</p>${trendChart(net)}</article>
    <article class="so-card"><h3>Qué hacer en ${MESL[nm.getMonth()]}</h3><ol class="so-recs">${R.map(r=>`<li><b>${E(r[0])}</b><span>${E(r[1])}</span></li>`).join("")}</ol></article></section>`;
  sched();
  return `<section class="greet so-greet"><div class="hello"><h1>Resultados en redes</h1><p class="sub">Qué funciona y qué no en el contenido sin pauta de ${E(c.name)}, red por red: formatos, temas, textos, días y horas.</p></div>
     <div class="so-seg" role="group" aria-label="Periodo"><button data-act="soPer" data-v="30" aria-pressed="${per===30}">Últimos 30 días</button><button data-act="soPer" data-v="90" aria-pressed="${per===90}">Últimos 90 días</button></div></section>
   <div class="so-org" style="--nc:${netHi(net)}">
   <div class="so-ncs" role="tablist" aria-label="Red social">${nets.map(card).join("")}</div>
   <section class="so-leadbox org so-dk" style="--nc:${netHi(net)}"><div class="so-orgl"><div class="so-orb" aria-hidden="true"><span class="rg"></span>${chip(net,"xl")}</div><div><span class="so-eb">${E(NETS[net].name)} · últimos ${A.days} días</span><p>${E(lead)}</p></div></div><div class="so-figs">${fig("Personas alcanzadas",nk(A.reach),dR,null,null,[A.reach,A.reachP])}${fig("Interacciones",nk(A.L.reduce((a,x)=>a+inter(x),0)),null,null,null,[A.L.reduce((a,x)=>a+inter(x),0),null])}${fig("Tasa de interacción",pc(A.er),dE,"pts",null,[A.er,A.erP])}${fig("Seguidores nuevos",nf(s.newF30),null,null,"últimos 30 días",[s.newF30,null])}</div></section>
   <div class="so-otabs" role="tablist" aria-label="Qué ver">${otab("best","Lo que funcionó")}${otab("likes","Qué le gusta a la gente")}${otab("trend","Tendencia y qué hacer")}</div>
   ${body}
   </div><p class="so-foot">${A.n} publicaciones de ${E(NETS[net].name)} en los últimos ${A.days} días. Tasa de interacción = (me gusta + comentarios + guardados + compartidos) ÷ personas alcanzadas.${window.BL_DEMO?" Datos de ejemplo.":" Se actualiza sola dos veces al día."}</p>`};

/* =====================================================================
   4. PERFILES DE LINKEDIN (conexión de cada persona)
   ===================================================================== */
const LIST={connected:["Conectado","ok"],invited:["Invitación enviada","mid"],none:["Falta conectar","none"],expired:["Conexión vencida","low"]};
function liState(p){const L=p.li||{};if(L.status==="connected"&&L.exp&&L.exp<Date.now())return "expired";return LIST[L.status]?L.status:"none"}
function liCard(p){const st=liState(p),L=p.li||{},on=p.id===S.pSel;const [lb,tone]=LIST[st];const left=L.exp?Math.ceil((L.exp-Date.now())/DAY):0;
  const life=st==="connected"?Math.max(0,Math.min(100,left/60*100)):0;const S2=L.stats;
  return `<article class="so-pc${on?" on":""}"><header><span class="so-ini">${E(inits(p.name))}</span><div><b>${E(p.name)}</b><span>${E(p.role||"Sin cargo")}</span></div><em class="t-${tone}"><i></i>${lb}</em></header>
   ${st==="connected"?`<div class="so-life"><div class="so-lifeh"><span>Conectado el ${E(fts(L.at))}</span><span class="${left<=15?"warn":""}">${left<=15?`Vence en ${left} ${plural(left,"día")}`:`Vence el ${E(fts(L.exp))}`}</span></div><div class="so-lifeb"><i class="${left<=15?"warn":""}" style="width:${life}%"></i></div></div>
     ${S2?`<div class="so-pst"><div><b>${nk(S2.impr)}</b><span>impresiones</span></div><div><b>${nf(S2.react)}</b><span>reacciones</span></div><div><b>${nf(S2.com)}</b><span>comentarios</span></div><div><b>${nf(S2.fol)}</b><span>seguidores nuevos</span></div></div><p class="so-cap">Sus publicaciones de los últimos 30 días${window.BL_DEMO?" (ejemplo)":""}. Leer estas cifras requiere que LinkedIn apruebe a Brandloop.</p>`:""}`
    :st==="invited"?`<p class="so-note">Le enviamos el enlace el ${E(fts(L.sent))}. Cuando entre con su LinkedIn y acepte, queda conectado.</p>`
    :st==="expired"?`<p class="so-note">La conexión venció. ${E(p.name)} tiene que volver a entrar con su LinkedIn; si sigue con sesión abierta, es un clic.</p>`
    :`<p class="so-note">Mientras no se conecte, Brandloop prepara sus textos y ${E(p.name)} los publica a mano.</p>`}
   <div class="so-pca">${st==="connected"?`${left<=15?`<button class="btn ink sm" data-act="soLiOpen" data-id="${E(p.id)}">Renovar conexión</button>`:""}<button class="btn ghost sm" data-act="soLiOff" data-id="${E(p.id)}" ${S.canWrite?"":"disabled"}>Desconectar</button>`
     :`<button class="btn ink sm" data-act="soLiOpen" data-id="${E(p.id)}">${I.link} Conectar su LinkedIn</button><button class="btn ghost sm" data-act="soLiInv" data-id="${E(p.id)}">${st==="invited"?"Reenviar el enlace":"Enviarle el enlace"}</button>`}
    <button class="btn ghost sm so-r" data-act="pSel" data-id="${E(p.id)}" aria-pressed="${on}">Ver su contenido</button></div></article>`}
function liConsent(){const id=S.soLi;const p=(S.people||[]).find(x=>x.id===id);if(!p)return "";
  return `<div class="so-lb" role="dialog" aria-modal="true" aria-label="Conectar LinkedIn de ${E(p.name)}" data-solb><div class="so-cons">
   <button type="button" class="so-x" data-act="soLiClose" aria-label="Cerrar">${I.x}</button>
   <span class="so-eb">Simulación · así lo verá ${E(p.name)} en LinkedIn</span>
   <div class="so-consw"><div class="so-consh"><span class="so-lin">in</span><span class="so-dots">···</span><span class="so-ini sm">BL</span></div>
    <h3>Brandloop quiere acceder a tu cuenta de LinkedIn</h3><p class="so-mm">Sesión iniciada como ${E(p.name)}</p>
    <ul>${["Usar tu nombre y tu foto","Crear publicaciones en tu nombre","Ver las estadísticas de tus publicaciones"].map(t=>`<li>${I.check}${E(t)}</li>`).join("")}</ul>
    <p class="so-cap">Puedes quitar este permiso cuando quieras desde la configuración de tu LinkedIn.</p>
    <div class="so-consb"><button class="btn sm" data-act="soLiClose">Cancelar</button><button class="btn ink sm" data-act="soLiOk" data-id="${E(p.id)}" ${S.canWrite?"":"disabled"}>Permitir</button></div></div>
   <p class="so-note">En la versión real, ${E(p.name)} abre esta pantalla desde un enlace, en su propio teléfono o computadora. Aquí es una simulación: no se abre LinkedIn ni se conecta nada.</p></div></div>`}
viewPeople=function(c){const ps=[...(S.people||[])].sort((a,b)=>(a.order||0)-(b.order||0)||(a.createdAt||0)-(b.createdAt||0));
  if(!S.pSel||!ps.some(p=>p.id===S.pSel))S.pSel=ps[0]?.id||null;const sel=ps.find(p=>p.id===S.pSel);
  const con=ps.filter(p=>liState(p)==="connected"),soon=con.filter(p=>p.li.exp&&p.li.exp-Date.now()<15*DAY),miss=ps.filter(p=>liState(p)!=="connected");
  const lead=!ps.length?"Agrega a las personas de la empresa que van a publicar en LinkedIn con su propia cuenta.":`${con.length} de ${ps.length} ${ps.length===1?"perfil conectado":"perfiles conectados"}.${miss.length?` Falta conectar a ${miss.map(p=>p.name).join(" y ")}.`:""}${soon.length?` La conexión de ${soon.map(p=>p.name).join(" y ")} vence pronto: hay que renovarla.`:""}`;
  const can=[["Publicar en su nombre","Textos, imágenes, documentos (PDF) y videos, solo cuando la persona o la directora aprueban la pieza."],["Leer cómo le fue a cada publicación","Impresiones, personas alcanzadas, reacciones, comentarios, compartidos, guardados, clics y seguidores nuevos."],["Leer cómo crece su perfil","Cuántas personas vieron su perfil y cuántos seguidores tiene."]];
  const cant=[["Entrar a su cuenta o ver su contraseña","La persona inicia sesión en LinkedIn, nunca en Brandloop."],["Leer sus mensajes o su lista de contactos","LinkedIn no da ese acceso a otras apps."],["Leer su feed o publicaciones de otras personas","LinkedIn tiene ese permiso cerrado."],["Quedar conectado para siempre","La conexión dura 60 días; después la persona la renueva."]];
  return `<section class="greet so-greet"><div class="hello"><h1>Perfiles de LinkedIn</h1><p class="sub">Las personas de ${E(c.name)} que publican en LinkedIn con su propia cuenta. Cada una conecta su perfil una vez y Brandloop publica lo que se aprueba.</p></div>
    ${liRoom(c)?`<button class="btn ink" data-act="newPerson" ${S.canWrite?"":"disabled"}>${typeof ic==="function"?ic("plus"):""} Agregar persona</button>`:""}</section>
   ${liSwitch(c)}
   ${S.showNewPerson||!ps.length?personForm(null,c):""}
   ${ps.length?`<p class="so-lead">${E(lead)}</p><section class="so-pcs">${ps.map(liCard).join("")}</section>`:""}
   <h2 class="so-h2">Cómo se conecta cada LinkedIn</h2>
   <section class="so-flow">${[["1","Brandloop le manda un enlace","Por WhatsApp o correo, a la persona que va a publicar: CEO, CTO, gerente."],["2","Entra con su propio LinkedIn","Acepta los permisos una sola vez. Nadie más ve su contraseña."],["3","Queda conectado 60 días","Brandloop publica lo que se aprueba y trae sus estadísticas. Antes de vencer, avisa para renovar."]].map(s=>`<div><span class="n">Paso ${s[0]}</span><b>${E(s[1])}</b><p>${E(s[2])}</p></div>`).join("")}</section>
   <section class="so-g2"><article class="so-card"><h3>Qué podrá hacer Brandloop</h3><ul class="so-cl yes">${can.map(x=>`<li>${I.check}<div><b>${E(x[0])}</b><span>${E(x[1])}</span></div></li>`).join("")}</ul><p class="so-cap">Publicar se puede desde el primer día. Leer estadísticas requiere que LinkedIn apruebe a Brandloop (ver la nota para el desarrollador).</p></article>
    <article class="so-card"><h3>Qué no podrá hacer</h3><ul class="so-cl no">${cant.map(x=>`<li>${I.no}<div><b>${E(x[0])}</b><span>${E(x[1])}</span></div></li>`).join("")}</ul></article></section>
   <details class="so-dev"><summary>${I.code}<span><b>Nota para el desarrollador</b><em>Qué hay que configurar en LinkedIn Developers</em></span></summary><div class="so-devb">
    <ol>
     <li><b>App en LinkedIn Developers</b> (linkedin.com/developers), asociada a la página de LinkedIn de la empresa. Registrar la URL de retorno HTTPS exacta. Inicio de sesión OAuth 2.0 de tres pasos: cada persona autoriza con su propia cuenta.</li>
     <li><b>Producto «Share on LinkedIn»</b> (autoservicio): permiso <code>w_member_social</code> para publicar en nombre de la persona (<code>POST /v2/ugcPosts</code>, o la Posts API versionada). Límite: 150 llamadas por persona al día.</li>
     <li><b>Producto «Sign In with LinkedIn using OpenID Connect»</b> (autoservicio): <code>openid</code> y <code>profile</code> para nombre y foto.</li>
     <li><b>Estadísticas: «Community Management API»</b>, con solicitud y revisión de LinkedIn. Permisos <code>r_member_postAnalytics</code> (<code>GET /rest/memberCreatorPostAnalytics</code>: impresiones, alcance, reacciones, comentarios, compartidos, guardados, envíos, clics y seguidores nuevos) y <code>r_member_profileAnalytics</code> (vistas del perfil y seguidores). Empieza en nivel Development (500 llamadas por app al día); el nivel Standard pide un video de cada caso de uso. LinkedIn pide solicitarla en una app nueva sin otros productos.</li>
     <li><b>Tokens:</b> duran 60 días. La renovación automática solo se da a socios aprobados; si no, la persona vuelve a autorizar (si sigue con sesión abierta, sin volver a ver los permisos). Cambiar los permisos pedidos invalida los tokens anteriores.</li>
     <li><b>Cerrado:</b> <code>r_member_social</code> (leer las publicaciones de la persona) no acepta solicitudes hoy.</li>
    </ol>
    <p class="so-cap">La documentación oficial no dice si la Community Management API exige una empresa registrada o un correo corporativo; se confirma en el formulario de solicitud.</p></div></details>
   ${sel?`<h2 class="so-h2">Contenido de ${E(sel.name)}</h2><div class="so-ppx">${personDetail(sel,c)}</div>`:""}
   ${S.soLi?liConsent():""}`};

/* ---------- acciones ---------- */
Object.assign(A,{
  soNet:b=>{const F=FS();F.net=b.dataset.v;F.hl=null;F.hlk=null;F.open=null;render()},
  soOpen:b=>{const F=FS();F.open=b.dataset.id;F.slide=0;render()},
  soDev:b=>{FS().dev=b.dataset.v;render()},
  soIgm:b=>{FS().igm=b.dataset.v;render()},
  soClose:()=>{FS().open=null;render()},
  soSlide:b=>{const F=FS();F.slide=(F.slide||0)+Number(b.dataset.n||0);render()},
  soHl:b=>{const F=FS();if(F.hlk===b.dataset.k){F.hl=null;F.hlk=null}else{F.hlk=b.dataset.k}render()},
  soMir:b=>{S.soMir=b.dataset.id;S.soMirL="a";render()},soMirV:b=>{S.soMirV=b.dataset.v;render()},soMirL:b=>{S.soMirL=b.dataset.v;render()},
  soMirF:b=>{S.soMirF=b.dataset.v;render()},soMirN:b=>{S.soMirN=b.dataset.v;render()},soMirT:b=>{S.soMirT=b.dataset.v;render()},
  soPer:b=>{S.soPer=+b.dataset.v;render()},soNetO:b=>{S.soNet=b.dataset.v;render()},soOT:b=>{S.soOT=b.dataset.v;render()},soOC:b=>{S.soOC=b.dataset.v;render()},
  soLiOpen:b=>{S.soLi=b.dataset.id;render()},soLiClose:()=>{S.soLi=null;render()},
  soLiOk:async b=>{const id=b.dataset.id;const p=(S.people||[]).find(x=>x.id===id);S.soLi=null;if(!p)return render();const now=Date.now();
    const li={status:"connected",at:now,exp:now+60*DAY,by:"La persona, con su propia cuenta"};
    await write(()=>col("people").doc(id).update({li}),`${first(p.name)} quedó conectado a LinkedIn`);render()},
  soLiOff:async b=>{const id=b.dataset.id;const p=(S.people||[]).find(x=>x.id===id);if(!p)return;await write(()=>col("people").doc(id).update({li:{status:"none"}}),"LinkedIn desconectado");render()},
  soLiInv:async b=>{const id=b.dataset.id;const p=(S.people||[]).find(x=>x.id===id);if(!p)return;
    if(window.BL_DEMO){if(S.canWrite)await write(()=>col("people").doc(id).update({li:{status:"invited",sent:Date.now()}}));toast(`Prueba: en la versión real se copia un enlace para que ${first(p.name)} conecte su LinkedIn`);render();return}
    toast("El enlace de conexión estará disponible cuando la app de LinkedIn esté configurada")}
});
/* medir: en la prueba se simula; base.js la envuelve con la animación de carga */
A.miradaRun=soMedir;

document.addEventListener("change",e=>{const el=e.target;if(!el.dataset||el.dataset.sotog==null)return;const F=FS();F[el.dataset.sotog]=el.checked;render()});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(S.soLi){S.soLi=null;render();return}const F=S.soFeed;if(F&&F.open&&S.view==="posts"){F.open=null;render()}});
document.addEventListener("click",e=>{const lb=e.target.closest&&e.target.closest("[data-solb]");if(lb&&e.target===lb){if(S.soLi)S.soLi=null;else if(S.soFeed)S.soFeed.open=null;render()}});
document.addEventListener("keydown",e=>{const t=e.target;if((e.key==="Enter"||e.key===" ")&&t.matches&&t.matches(".so-fbp,.so-lip")){e.preventDefault();t.click()}});
document.addEventListener("scroll",e=>{const t=e.target;if(!t.classList||!t.classList.contains("so-car"))return;const k=Math.round(t.scrollLeft/(t.clientWidth||1));const d=t.nextElementSibling;if(d&&d.classList.contains("so-cdots"))[...d.children].forEach((x,i)=>x.classList.toggle("on",i===k))},true);

/* ---------- estilos ---------- */
const css=`
.so-greet{flex-wrap:nowrap;align-items:flex-end}.so-greet .hello{flex:1 1 420px}
.so-lead{margin:0;font:500 19px/1.45 var(--display);color:var(--fg);max-width:80ch;letter-spacing:-.01em}
.so-h2{font:600 22px/1.2 var(--display);letter-spacing:-.02em;margin:10px 0 -4px}
.so-eb{font-size:12.5px;font-weight:600;color:var(--muted);letter-spacing:.01em}
.so-cap{margin:0;color:var(--muted);font-size:13px;line-height:1.45}
.so-note{margin:0;color:var(--muted);font-size:14px;line-height:1.5}
.so-foot{color:var(--muted);font-size:13px;margin:4px 0 0}
.so-empty{color:var(--muted);padding:24px;text-align:center}
.so-card{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:12px;min-width:0}
.so-card h3{margin:0;font:600 16px/1.25 var(--display);letter-spacing:-.01em}
.so-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.so-g2.w{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}
@media (max-width:1000px){.so-g2,.so-g2.w{grid-template-columns:minmax(0,1fr)}}
.so-seg{display:inline-flex;gap:2px;padding:3px;border:1px solid var(--line);border-radius:10px;background:var(--panel);flex-wrap:wrap}
.so-seg button{border:0;background:none;font:600 13px/1 var(--body);color:var(--muted);padding:8px 12px;border-radius:7px;cursor:pointer;min-height:32px}
.so-seg button[aria-pressed="true"]{background:var(--inner);color:var(--fg);box-shadow:inset 0 0 0 1px var(--line)}
.so-seg button:hover{color:var(--fg)}.so-seg.sm button{padding:6px 10px;font-size:12.5px;min-height:28px}
.so-seg button:focus-visible,.so-tabs button:focus-visible,.so-nc:focus-visible,.so-mc:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.so-ib{width:32px;height:32px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--fg);display:grid;place-items:center;cursor:pointer}.so-ib:disabled{opacity:.35;cursor:default}
.so-month{display:flex;align-items:center;gap:10px}.so-month b{font:600 15px var(--display);min-width:130px;text-align:center}
.so-tabs{display:flex;gap:28px;border-bottom:1px solid var(--line)}
.so-tabs button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:10px 0 12px;font:600 15px var(--display);color:var(--muted);box-shadow:inset 0 -2px 0 transparent}
.so-tabs button i{width:8px;height:8px;border-radius:50%}.so-tabs button[aria-selected="true"]{color:var(--fg);box-shadow:inset 0 -2px 0 var(--fg)}
.so-sd{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--faint);flex:none}
.so-sd.st-published{background:var(--ok)}.so-sd.st-approved{background:var(--info)}.so-sd.st-pending,.so-sd.st-changes{background:var(--warn)}
.so-stl{display:inline-flex;align-items:center;gap:6px;font-style:normal;font-size:12px;color:#65676b;font-weight:600;margin-left:auto;white-space:nowrap}
.so-stl.big{margin:0;font-size:13.5px;color:var(--muted)}
.t-ok{--tc:var(--ok)}.t-mid,.t-warn{--tc:var(--warn)}.t-low{--tc:var(--bad)}.t-none,.t-info{--tc:var(--faint)}
/* feed */
.so-feedwrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:20px;align-items:start}
@media (max-width:1100px){.so-feedwrap{grid-template-columns:minmax(0,1fr)}}
.so-win{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.04),0 12px 32px -18px rgba(0,0,0,.25)}
.so-bar{display:flex;align-items:center;gap:6px;padding:10px 14px;background:var(--inner);border-bottom:1px solid var(--line)}.so-bar i{width:9px;height:9px;border-radius:50%;background:var(--line)}
.so-bar span{margin-left:12px;flex:1;max-width:360px;background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:4px 10px;font-size:12px;color:var(--muted)}
.so-scr{height:min(78vh,820px);overflow:auto;color:#0c0c0d;background:#fff;font:14px/1.38 -apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;scrollbar-width:thin}
.so-scr.fb{background:#f0f2f5}.so-scr.li{background:#f4f2ee}
.so-box{position:relative;overflow:hidden;background:#111;width:100%}
.so-box .so-dz{position:absolute;left:0;top:50%;transform:translateY(-50%);width:100%}
.so-box .so-cv{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.so-ig{max-width:860px;margin:0 auto;padding:28px 28px 40px}
.so-igh{display:flex;gap:48px;align-items:center;padding:0 24px 28px;border-bottom:1px solid #dbdbdb}
.so-igav{width:128px;height:128px;border-radius:50%;flex:none;display:grid;place-items:center;background:#fff;box-shadow:0 0 0 1px #dbdbdb;overflow:hidden}.so-igav img{width:72%;height:72%;object-fit:contain}
.so-igi{display:flex;flex-direction:column;gap:14px;min-width:0}
.so-igr{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.so-igr b{font-size:20px;font-weight:400;margin-right:8px}
.so-fbtn{display:inline-flex;align-items:center;gap:6px;background:#efefef;border-radius:8px;padding:6px 14px;font-weight:600;font-size:13.5px;color:#0c0c0d}.so-fbtn.blue{background:#0095f6;color:#fff}
.so-igs{display:flex;gap:30px;font-size:15px;flex-wrap:wrap}.so-igs b{font-weight:600}
.so-igb{display:flex;flex-direction:column;gap:2px;font-size:14px}.so-igb a{color:#00376b;font-weight:600}
.so-igtabs{display:flex;justify-content:center;gap:56px;font-size:12px;font-weight:600;letter-spacing:.06em;color:#737373}
.so-igtabs span{display:inline-flex;align-items:center;gap:6px;padding:16px 0}.so-igtabs .on{color:#0c0c0d;box-shadow:inset 0 1px 0 #0c0c0d}
.so-iggrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px}
.so-igt{all:unset;position:relative;display:block;cursor:pointer;overflow:hidden;background:#111}
.so-igt::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,0);transition:background .18s ease}.so-igt:hover::after{background:rgba(0,0,0,.12)}
.so-igt:focus-visible,.so-igt.hl{outline:3px solid var(--accent);outline-offset:-3px}
.so-badge{position:absolute;top:8px;right:8px;line-height:0;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5));z-index:1}
.so-when{position:absolute;left:8px;bottom:8px;z-index:1;display:inline-flex;align-items:center;gap:6px;background:rgba(15,15,17,.72);color:#fff;font:600 12px/1 -apple-system,sans-serif;padding:6px 8px;border-radius:6px}
.so-fbcover{height:190px;background:linear-gradient(120deg,var(--bc2),color-mix(in srgb,var(--bc2) 55%,#000));display:grid;place-items:center;border-radius:0 0 10px 10px;max-width:940px;margin:0 auto}
.so-cvlogo{max-height:64px;max-width:40%;opacity:.95}
.so-fbhead{max-width:940px;margin:-36px auto 0;padding:0 28px 16px;display:flex;align-items:flex-end;gap:16px;border-bottom:1px solid #ced0d4}
.so-fbhead h3{margin:0;font:700 28px/1.15 -apple-system,"Segoe UI",sans-serif;color:#050505}.so-fbhead span{color:#65676b;font-size:14px}.so-fbhead>div:nth-child(2){flex:1;padding-bottom:6px}
.so-fbav{width:116px;height:116px;border-radius:50%;border:4px solid #fff;display:grid;place-items:center;overflow:hidden;flex:none}.so-fbav img{width:66%;height:66%;object-fit:contain}
.so-fbacts{display:flex;gap:8px;padding-bottom:8px}.so-fbacts .so-fbtn{background:#e4e6eb}.so-fbacts .so-fbtn.blue{background:#0866ff}
.so-fbtabs{max-width:940px;margin:0 auto;display:flex;gap:4px;padding:0 20px}.so-fbtabs span{padding:14px 14px;color:#65676b;font-weight:600;font-size:14.5px}.so-fbtabs .on{color:#0866ff;box-shadow:inset 0 -3px 0 #0866ff}
.so-fbbody{max-width:940px;margin:0 auto;display:grid;grid-template-columns:240px minmax(0,1fr);gap:16px;padding:16px}
.so-fbside{background:#fff;border-radius:8px;padding:14px 16px;align-self:start;box-shadow:0 1px 2px rgba(0,0,0,.1)}.so-fbside h4{margin:0 0 8px;font-size:18px}.so-fbside p{margin:0 0 10px;color:#050505;font-size:14px}.so-fbside ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;color:#65676b;font-size:14px}
.so-fbfeed,.so-lifeed{display:flex;flex-direction:column;gap:12px;min-width:0}
.so-fbp,.so-lip{background:#fff;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,.12);cursor:pointer;overflow:hidden}
.so-fbp.hl,.so-lip.hl{box-shadow:0 0 0 3px var(--accent)}.so-fbp:focus-visible,.so-lip:focus-visible{outline:3px solid var(--accent)}
.so-fbp header,.so-lip header{display:flex;gap:10px;align-items:center;padding:12px 16px}.so-fbp header>div,.so-lip header>div{display:flex;flex-direction:column;line-height:1.25;min-width:0}
.so-fbp header b,.so-lip header b{font-size:14.5px;color:#050505}.so-fbp header span,.so-lip header span{font-size:12.5px;color:#65676b;display:inline-flex;align-items:center;gap:4px}
.so-av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;overflow:hidden;flex:none}.so-av img{width:66%;height:66%;object-fit:contain}.so-av b{color:#fff}
.so-av.li{border-radius:4px;width:48px;height:48px;background:#fff;box-shadow:0 0 0 1px #e0dfdc}
.so-fbp>p,.so-lip>p{margin:0 16px 12px;font-size:14.5px;color:#050505;line-height:1.42}.so-more{color:#65676b;font-weight:600}
.so-tags{color:#0a66c2;font-weight:600}
.so-fbp footer,.so-lip footer{display:flex;justify-content:space-around;border-top:1px solid #e4e6eb;margin:8px 16px 0;padding:6px 0 8px;color:#65676b;font-weight:600;font-size:13.5px}.so-fbp footer span,.so-lip footer span{display:inline-flex;gap:6px;align-items:center}
.so-car{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.so-car::-webkit-scrollbar{display:none}.so-csl{flex:0 0 100%;scroll-snap-align:start}
.so-cdots{display:flex;justify-content:center;gap:4px;padding-top:8px}.so-cdots i{width:6px;height:6px;border-radius:50%;background:#c7c7c7}.so-cdots i.on{background:#0a66c2}
.so-li{max-width:720px;margin:0 auto;padding:20px 16px 40px;display:flex;flex-direction:column;gap:12px}
.so-licover{background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 0 0 1px #e0dfdc}
.so-licv{height:110px;background:linear-gradient(100deg,color-mix(in srgb,var(--bc2) 85%,#000),var(--bc2))}
.so-lihead{padding:0 24px 12px;display:flex;flex-direction:column;gap:4px}
.so-lilogo{width:92px;height:92px;margin-top:-46px;background:none;border-radius:0;box-shadow:none;display:grid;place-items:center;overflow:hidden}.so-lilogo img{width:76%;height:76%;object-fit:contain}
.so-lihead h3{margin:8px 0 0;font:600 24px/1.2 -apple-system,"Segoe UI",sans-serif}.so-lihead p{margin:0;font-size:15px}.so-lim{color:#666;font-size:13.5px}
.so-liacts{display:flex;gap:8px;margin-top:10px}.so-libtn{border:1px solid #0a66c2;color:#0a66c2;border-radius:999px;padding:6px 16px;font-weight:600;font-size:14.5px}.so-libtn.blue{background:#0a66c2;color:#fff}
.so-litabs{display:flex;gap:4px;border-top:1px solid #e8e8e8;padding:0 16px}.so-litabs span{padding:13px 10px;font-weight:600;font-size:14px;color:#666}.so-litabs .on{color:#01754f;box-shadow:inset 0 -2px 0 #01754f}
.so-side{display:flex;flex-direction:column;gap:14px;position:sticky;top:12px}
.so-side .so-card{padding:18px}
.so-fig3{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.so-fig3 div{padding:12px 0;display:flex;flex-direction:column}.so-fig3 div+div{border-left:1px solid var(--line);padding-left:12px}
.so-fig3 b{font:600 26px/1 var(--display);letter-spacing:-.02em}.so-fig3.t{margin-top:6px}.so-fig3.t b{font-size:22px}.so-fig3 span{font-size:13px;color:var(--muted);margin-top:4px}
.so-tgs{display:flex;flex-direction:column;gap:10px}
.so-tg{display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer}.so-tg input{position:absolute;opacity:0;width:1px;height:1px}
.so-tg span{width:34px;height:20px;border-radius:999px;background:var(--inner);box-shadow:inset 0 0 0 1px var(--line);position:relative;flex:none;transition:background .2s ease}
.so-tg span::after{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:var(--panel);box-shadow:0 1px 2px rgba(0,0,0,.3);transition:transform .2s ease}
.so-tg input:checked+span{background:var(--ink)}.so-tg input:checked+span::after{transform:translateX(14px)}.so-tg input:focus-visible+span{outline:2px solid var(--accent);outline-offset:2px}
.so-rev,.so-ord{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.so-rev li+li{border-top:1px solid var(--line)}
.so-rev button{all:unset;box-sizing:border-box;width:100%;display:flex;gap:10px;align-items:flex-start;padding:10px 4px;cursor:pointer;border-radius:6px}
.so-rev button:disabled{cursor:default}.so-rev button[aria-pressed="true"]{background:var(--inner)}.so-rev button:focus-visible{outline:2px solid var(--accent)}
.so-rev i{width:8px;height:8px;border-radius:50%;margin-top:6px;flex:none;background:var(--tc)}
.so-rev span{display:flex;flex-direction:column;gap:2px}.so-rev b{font-size:14px;font-weight:600}.so-rev em{font-style:normal;color:var(--muted);font-size:13px;line-height:1.4}
.so-ord{max-height:300px;overflow:auto}
.so-ord button{all:unset;box-sizing:border-box;width:100%;display:grid;grid-template-columns:52px minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 4px;cursor:pointer;border-radius:6px;font-size:13.5px}
.so-ord button:hover{background:var(--inner)}.so-ord .d{color:var(--muted);font-variant-numeric:tabular-nums}.so-ord .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.so-lb{position:fixed;inset:0;z-index:80;background:rgba(10,11,14,.62);display:grid;place-items:center;padding:24px;animation:soFade .2s ease-out}
@keyframes soFade{from{opacity:0}to{opacity:1}}
.ph-av.none,.so-igav.none,.so-av.none,.so-fbav.none,.so-lilogo.none{background:#141414!important;color:#fff!important;display:grid;place-items:center}
.so-lilogo.none{border-radius:8px}
img.rp{width:100%!important;height:100%!important;object-fit:cover!important;display:block}
img.lgo{width:68%!important;height:68%!important;object-fit:contain!important}
.so-rimg{width:100%;height:100%;object-fit:cover;display:block}
.ph-body{min-height:0;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.ph-body .so-igt,.ph-body .ph-igp,.ph-body .ph-fbp,.ph-body .ph-lip{cursor:pointer}
/* post abierto dentro del celular, como en la app de la red */
.ph-pv{position:absolute;inset:48px 0 0;z-index:5;background:#fff;display:flex;flex-direction:column;animation:phIn .32s cubic-bezier(.22,1,.36,1)}
.phn.fb .ph-pv{background:#fff}.phn.li .ph-pv{background:#fff}
@keyframes phIn{from{transform:translateX(18%);opacity:0}to{transform:none;opacity:1}}
.ph-pvtop{flex:none;display:flex;align-items:center;gap:12px;padding:6px 12px 10px;border-bottom:1px solid #efefef}.ph-pvtop b{font-size:16px}
.ph-pvtop button{border:0;background:none;padding:4px;display:grid;place-items:center;color:#0c0c0d;cursor:pointer}
.ph-pvb{flex:1;min-height:0;overflow:auto;scrollbar-width:none;padding-bottom:40px}.ph-pvb::-webkit-scrollbar{display:none}
.ph-pvm{position:relative}.ph-pvm .so-box{background:#111}
.ph-pvn{position:absolute;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,255,255,.88);display:grid;place-items:center;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25)}.ph-pvn.l{left:8px}.ph-pvn.r{right:8px}.ph-pvn:disabled{opacity:0;pointer-events:none}
.ph-likes{padding:0 12px 4px;font-size:13.5px;font-weight:600}
.ph-pvtxt{margin:0;padding:4px 12px 8px;font-size:13.5px;white-space:pre-wrap}
.ph-real{display:inline-flex;align-items:center;gap:5px;margin:2px 12px 0;font-size:11.5px;color:#737373}
.ph-real a{color:#00376b;font-weight:600}
.ph-av img,.so-igav img,.so-av img,.so-fbav img,.so-lilogo img{width:100%;height:100%;object-fit:cover;border-radius:inherit;filter:none}
.so-otabs{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--panel);border:1px solid var(--line);align-self:flex-start;flex-wrap:wrap;margin:8px 0 2px}
.so-otabs button{border:0;background:none;padding:9px 16px;border-radius:999px;font:inherit;font-weight:600;font-size:14px;color:var(--muted);cursor:pointer}.so-otabs button[aria-selected=true]{background:var(--fg);color:var(--panel)}
.so-oneh{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:6px}.so-oneh h3{margin:0}
.so-plink{display:inline-flex;align-items:center;gap:6px;margin-top:8px;font-size:13px;font-weight:600;color:var(--accent);text-decoration:none}.so-plink:hover{text-decoration:underline}.so-plink svg{width:14px;height:14px}
.so-prt a{display:block;border-radius:inherit}
.so-prof ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}.so-prof li{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;font-size:13.5px}
.so-prof li i{width:8px;height:8px;border-radius:50%}.so-prof li i.ok{background:var(--ok)}.so-prof li i.no{background:var(--warn)}.so-prof li b{font-size:12.5px;color:var(--muted);font-weight:600}
.so-det summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center}.so-det summary::-webkit-details-marker{display:none}.so-det summary h3{margin:0}.so-det summary span{font-size:12.5px;color:var(--muted)}.so-det[open] summary{margin-bottom:10px}
.so-lbin{display:grid;grid-template-columns:minmax(0,auto) minmax(300px,380px);max-width:min(1080px,100%);max-height:100%;background:var(--panel);border-radius:12px;overflow:hidden;border:1px solid var(--line)}
.so-lbm{position:relative;background:#0b0b0c;display:grid;place-items:center;min-width:0}
.so-lbm .so-box.big{width:min(520px,56vw,calc(84vh * .8))}
.so-nv{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#111;display:grid;place-items:center;cursor:pointer}.so-nv:disabled{opacity:0;pointer-events:none}.so-nv.l{left:12px}.so-nv.r{right:12px}
.so-lbs{position:relative;padding:22px;display:flex;flex-direction:column;gap:12px;overflow:auto;max-height:86vh;color:var(--fg)}
.so-lbs h3{margin:0;font:600 20px/1.25 var(--display);letter-spacing:-.01em;padding-right:30px}
.so-lbc{border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:8px}.so-lbc p{margin:0;font-size:14.5px;line-height:1.55}
.so-lbl{font-size:12.5px;font-weight:600;color:var(--muted)}
.so-lba{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:8px}
.so-x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:8px;border:1px solid var(--line);background:var(--panel);color:var(--fg);display:grid;place-items:center;cursor:pointer}
@media (max-width:760px){.so-lbin{grid-template-columns:minmax(0,1fr);overflow:auto}.so-lbm .so-box.big{width:min(86vw,46vh)}}
/* eye tracking */
.so-kpis{display:flex;border:1px solid var(--line);border-radius:12px;background:var(--panel)}
.so-kpis div{display:flex;flex-direction:column;gap:4px;padding:12px 18px;min-width:120px}.so-kpis div+div{border-left:1px solid var(--line)}
.so-kpis span{font-size:12.5px;color:var(--muted);font-weight:600}.so-kpis b{font:600 28px/1 var(--display);letter-spacing:-.02em}.so-kpis small{font-size:14px;color:var(--muted);font-weight:500;margin-left:2px}
.so-leadbox{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(300px,1fr);gap:32px;align-items:center;background:var(--panel);border:1px solid var(--line);border-left:3px solid var(--fg);border-radius:12px;padding:24px 28px}
.so-leadbox>p{margin:0;font:500 22px/1.4 var(--display);letter-spacing:-.015em;color:var(--fg)}
.so-leadbox.org{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}
@media (max-width:1000px){.so-leadbox,.so-leadbox.org{grid-template-columns:minmax(0,1fr)}}
.so-roles{display:flex;flex-direction:column;gap:12px}
.so-bul{display:flex;flex-direction:column;gap:6px}
.so-bulh{display:flex;justify-content:space-between;gap:10px;font-size:13.5px}.so-bulh b{font-weight:600}.so-bulh span{color:var(--muted)}.so-bulh em{font-style:normal;font-weight:700;color:var(--tc)}
.so-bulb{position:relative;height:8px;background:var(--inner);border-radius:4px}
.so-bulb i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:var(--tc)}.so-bulb i.aj{background:color-mix(in srgb,var(--ok) 35%,transparent);border-radius:0 4px 4px 0}
.so-bulb u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--fg);margin-left:-1px;border-radius:1px}
.so-tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.so-tools .r{margin-left:auto}
.so-mwrap{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:20px;align-items:start}
@media (max-width:1180px){.so-mwrap{grid-template-columns:minmax(0,1fr) 340px}}
@media (max-width:960px){.so-mwrap{grid-template-columns:minmax(0,1fr)}}
.so-mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:16px}
.so-mc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:8px 8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--panel);transition:border-color .15s ease,box-shadow .15s ease}
.so-mc:hover{border-color:var(--faint)}.so-mc.on{border-color:var(--fg);box-shadow:0 0 0 1px var(--fg)}
.so-mc.off .so-mth{opacity:.55}
.so-mth{position:relative;border-radius:6px;overflow:hidden}
.so-mt{font-size:13.5px;font-weight:600;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em;padding:0 2px}
.so-mm{font-size:12.5px;color:var(--muted);padding:0 2px}
.so-ms{display:flex;align-items:baseline;gap:8px;padding:0 2px}.so-ms b{font:600 22px/1 var(--display);letter-spacing:-.02em}
.so-ms em,.so-pc header em{font-style:normal;font-size:12.5px;font-weight:600;color:var(--muted);display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.so-ms em i,.so-pc header em i{width:7px;height:7px;border-radius:50%;background:var(--tc)}
.so-heat{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.so-ordsvg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.so-mdet{position:sticky;top:12px;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:12px;max-height:calc(100vh - 24px);overflow:auto}
.so-mdet h3{margin:0;font:600 19px/1.25 var(--display);letter-spacing:-.01em}.so-mdet h4{margin:6px 0 0;font:600 14px var(--display)}
.so-mfig{position:relative;border-radius:8px;overflow:hidden}.so-mdet>*,.so-lbs>*{flex-shrink:0}
.so-score{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}.so-score>b{font:600 40px/1 var(--display);letter-spacing:-.03em}.so-score>span{color:var(--muted);font-size:14px}.so-score .so-seg{margin-left:auto}
.so-steps{margin:0;padding:0;list-style:none;counter-reset:s;display:flex;flex-direction:column}
.so-steps li{counter-increment:s;display:grid;grid-template-columns:26px 1fr auto;gap:10px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}
.so-steps li::before{content:counter(s);width:22px;height:22px;border-radius:50%;background:var(--ink);color:var(--on-ink);display:grid;place-items:center;font-size:12px;font-weight:700}
.so-steps span{color:var(--muted);font-size:13px}
.so-todo{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.45}
/* resultados */
.so-ncs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
@media (max-width:1000px){.so-ncs{grid-template-columns:repeat(2,minmax(0,1fr))}}
.so-nc{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:grid;grid-template-columns:1fr auto;gap:8px 10px;padding:16px 16px 12px;border:1px solid var(--line);border-radius:12px;background:var(--panel);transition:border-color .15s ease}
.so-nc:hover{border-color:var(--faint)}.so-nc[aria-selected="true"]{border-color:var(--fg);box-shadow:0 0 0 1px var(--fg)}
.so-nc .nm{grid-column:1/-1;display:flex;align-items:center;gap:8px;font:600 14.5px var(--display)}.so-nc .nm i{width:8px;height:8px;border-radius:50%}.so-nc .nm em{margin-left:auto;font:500 12.5px var(--body);color:var(--muted);font-style:normal}
.so-nc .er{font:600 24px/1 var(--display);letter-spacing:-.02em;display:flex;flex-direction:column;gap:4px}.so-nc .er em{font:500 12.5px var(--body);color:var(--muted);letter-spacing:0;font-style:normal}
.so-nc .dl{align-self:start;justify-self:end;display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:600}
.up{color:var(--ok)}.dn{color:var(--bad)}.mu{color:var(--muted)}
.so-spk{grid-column:1/-1;width:100%;height:30px}.so-spk path{fill:none;stroke:var(--nc);stroke-width:1.6;vector-effect:non-scaling-stroke}
.so-figs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-left:1px solid var(--line)}
.so-figs>div{display:flex;flex-direction:column;gap:6px;padding:4px 16px}.so-figs>div+div{border-left:1px solid var(--line)}
.so-figs span{font-size:12.5px;color:var(--muted);font-weight:600}.so-figs b{font:600 26px/1 var(--display);letter-spacing:-.02em}
.so-figs em{font-style:normal;font-size:12.5px;font-weight:600;line-height:1.35}.so-figs em svg{vertical-align:-2px}.so-figs em i{display:block;font-style:normal;font-weight:500;color:var(--muted)}
.so-hb{display:flex;flex-direction:column}
.so-hbr{display:grid;grid-template-columns:minmax(120px,38%) minmax(0,1fr) 58px;gap:12px;align-items:center;padding:7px 0;border-bottom:1px solid var(--line)}
.so-hbr:last-child{border-bottom:0}
.so-hbr .l{font-size:14px;display:flex;flex-direction:column;line-height:1.25}.so-hbr .l em{font-style:normal;font-size:12px;color:var(--muted)}
.so-hbr .b{position:relative;height:10px;background:var(--inner);border-radius:3px}
.so-hbr .b i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:var(--faint)}
.so-hbr.top .b i{background:var(--fg)}
.so-hbr .b u{position:absolute;top:-4px;bottom:-4px;width:0;border-left:1.5px dashed var(--muted)}
.so-hbr .v{text-align:right;font-weight:600;font-size:14px;font-variant-numeric:tabular-nums}.so-hbr.bot .v{color:var(--bad)}
.so-hg{display:grid;grid-template-columns:44px repeat(4,minmax(0,1fr));gap:4px}
.so-hg .h{font-size:12.5px;color:var(--muted);text-align:center;padding:2px 0}.so-hg .h.r{text-align:left;align-self:center}
.so-hg .c{height:34px;border-radius:5px;display:grid;place-items:center;font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums;background:color-mix(in srgb,var(--fg) var(--t),var(--inner));color:var(--fg)}
.so-hg .c.dk{color:var(--panel)}
.so-hg .c.e{background:none;color:var(--faint);box-shadow:inset 0 0 0 1px var(--line)}.so-hg .c.best{box-shadow:0 0 0 2px var(--accent)}
.so-line{width:100%;height:auto;display:block}.so-line text{font-size:11px;fill:var(--muted);font-family:var(--body)}.so-line .gl{stroke:var(--line);stroke-width:1}
.so-line .ln{fill:none;stroke:var(--nc);stroke-width:2;stroke-linejoin:round}.so-line .ar{fill:var(--nc);opacity:.08}.so-line circle{fill:var(--nc);stroke:var(--panel);stroke-width:2}
.so-recs{margin:0;padding:0;list-style:none;counter-reset:r;display:flex;flex-direction:column}
.so-recs li{counter-increment:r;display:grid;grid-template-columns:30px 1fr;gap:2px 10px;padding:12px 0;border-bottom:1px solid var(--line)}.so-recs li:last-child{border-bottom:0}
.so-recs li::before{content:counter(r,decimal-leading-zero);grid-row:1/3;font:600 14px var(--display);color:var(--accent);padding-top:1px}
.so-recs b{font-size:14.5px;font-weight:600;line-height:1.4}.so-recs span{font-size:13.5px;color:var(--muted);line-height:1.45}
.so-prl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.so-pr{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;padding:12px 0;border-bottom:1px solid var(--line);align-items:start}.so-pr:last-child{border-bottom:0}
.so-prt{border-radius:6px;overflow:hidden}.so-prb{display:flex;flex-direction:column;gap:3px;min-width:0}.so-prb b{font-size:14.5px;font-weight:600;line-height:1.3}
.so-prb p{margin:3px 0 0;font-size:13.5px;color:var(--muted);line-height:1.45}
.so-prv{text-align:right;display:flex;flex-direction:column;gap:2px}.so-prv b{font:600 20px/1 var(--display);letter-spacing:-.02em}.so-prv b.lo{color:var(--bad)}.so-prv span{font-size:12.5px;color:var(--muted);white-space:nowrap}
.so-box.so-txtth{background:var(--inner);display:grid;place-items:center;color:var(--muted);box-shadow:inset 0 0 0 1px var(--line)}.so-txtth svg{width:22px;height:22px}
/* personas */
.so-pcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(380px,1fr));gap:16px}
.so-pc{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:20px;display:flex;flex-direction:column;gap:14px}
.so-pc.on{border-color:var(--fg)}
.so-pc header{display:flex;gap:12px;align-items:center}.so-pc header>div{display:flex;flex-direction:column;flex:1;min-width:0}.so-pc header b{font:600 16px var(--display)}.so-pc header span{font-size:13.5px;color:var(--muted)}
.so-ini{width:44px;height:44px;border-radius:50%;background:var(--inner);box-shadow:inset 0 0 0 1px var(--line);display:grid;place-items:center;font:600 15px var(--display);color:var(--fg);flex:none}.so-ini.sm{width:30px;height:30px;font-size:11px}
.so-life{display:flex;flex-direction:column;gap:6px}.so-lifeh{display:flex;justify-content:space-between;font-size:13px;color:var(--muted)}.so-lifeh .warn{color:var(--warn);font-weight:600}
.so-lifeb{height:4px;border-radius:2px;background:var(--inner)}.so-lifeb i{display:block;height:100%;border-radius:2px;background:var(--ok)}.so-lifeb i.warn{background:var(--warn)}
.so-pst{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.so-pst div{padding:10px 0;display:flex;flex-direction:column;gap:3px}.so-pst div+div{padding-left:12px;border-left:1px solid var(--line)}.so-pst b{font:600 20px/1 var(--display)}.so-pst span{font-size:12.5px;color:var(--muted)}
.so-pca{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.so-pca .so-r{margin-left:auto}
.so-flow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:1px solid var(--line);border-radius:12px;background:var(--panel)}
.so-flow>div{padding:20px 22px;display:flex;flex-direction:column;gap:6px}.so-flow>div+div{border-left:1px solid var(--line)}
.so-flow .n{font:600 13px var(--display);color:var(--accent)}.so-flow b{font:600 16px/1.3 var(--display)}.so-flow p{margin:0;color:var(--muted);font-size:14px;line-height:1.5}
@media (max-width:900px){.so-flow{grid-template-columns:1fr}.so-flow>div+div{border-left:0;border-top:1px solid var(--line)}}
.so-cl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}
.so-cl li{display:grid;grid-template-columns:20px 1fr;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}.so-cl li:last-child{border-bottom:0}
.so-cl li>svg{margin-top:2px}.so-cl.yes li>svg{color:var(--ok)}.so-cl.no li>svg{color:var(--bad)}
.so-cl div{display:flex;flex-direction:column;gap:2px}.so-cl b{font-size:14.5px;font-weight:600}.so-cl span{font-size:13.5px;color:var(--muted);line-height:1.45}
.so-dev{border:1px solid var(--line);border-radius:12px;background:var(--panel)}
.so-dev summary{list-style:none;cursor:pointer;display:flex;gap:12px;align-items:center;padding:16px 20px}.so-dev summary::-webkit-details-marker{display:none}
.so-dev summary>svg{color:var(--muted)}.so-dev summary span{display:flex;flex-direction:column}.so-dev summary b{font:600 15px var(--display)}.so-dev summary em{font-style:normal;color:var(--muted);font-size:13px}
.so-dev summary::after{content:"Ver";margin-left:auto;font-size:13px;font-weight:600;color:var(--muted)}.so-dev[open] summary::after{content:"Ocultar"}
.so-devb{padding:0 20px 18px;display:flex;flex-direction:column;gap:10px}
.so-devb ol{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:9px;font-size:14px;line-height:1.55}
.so-devb code{font:12.5px/1.3 ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--inner);border:1px solid var(--line);border-radius:4px;padding:1px 5px}
.so-cons{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:22px;width:min(460px,100%);display:flex;flex-direction:column;gap:14px}
.so-consw{background:#fff;color:#1d1d1d;border-radius:10px;border:1px solid #e0dfdc;padding:22px;display:flex;flex-direction:column;gap:10px;font-family:-apple-system,"Segoe UI",sans-serif}
.so-consh{display:flex;align-items:center;justify-content:center;gap:12px}.so-lin{width:30px;height:30px;border-radius:5px;background:#0a66c2;color:#fff;font:800 17px/30px -apple-system,sans-serif;text-align:center}.so-dots{color:#999;letter-spacing:2px}
.so-consw .so-ini{background:#f3f2ef;color:#1d1d1d;box-shadow:inset 0 0 0 1px #e0dfdc}
.so-consw h3{margin:4px 0 0;text-align:center;font-size:18px;font-weight:600}.so-consw .so-mm{text-align:center;color:#666}
.so-consw ul{list-style:none;margin:6px 0;padding:0;display:flex;flex-direction:column;gap:8px;font-size:14px}.so-consw li{display:flex;gap:8px;align-items:center}.so-consw li svg{color:#057642}
.so-consw .so-cap{color:#666}
.so-consb{display:flex;justify-content:flex-end;gap:8px}.so-consw .btn.ink{background:#0a66c2;border-color:#0a66c2;color:#fff}.so-consw .btn{background:#fff;color:#0a66c2;border-color:#0a66c2}
.so-ppx .pp-hero{border-radius:12px;box-shadow:none;border:1px solid var(--line)}
.so-ppx .pp-banner{height:84px;background:#17191e!important}
.so-ppx .pp-logo img{height:34px}
.so-ppx .pav2,.so-ppx .pav2.xl{background:var(--panel)!important;color:var(--fg)!important;box-shadow:inset 0 0 0 1px var(--line)!important;border-color:var(--panel)}
.so-ppx .pav2.xl{width:92px;height:92px;font-size:30px;font-weight:600}
.so-ppx .pp-hb{margin-top:-46px}.so-ppx .pp-ht h2{font-weight:600;letter-spacing:-.01em}
.so-ppx .li-card,.so-ppx .panel{border-radius:12px;box-shadow:none;border:1px solid var(--line)}
@media (prefers-reduced-motion:reduce){.so-lb{animation:none}}
/* celular */
.so-feedwrap.cel{grid-template-columns:minmax(0,1fr) 300px}
.ph-stage{display:grid;place-items:center;padding:26px 10px 30px;border-radius:24px;background:radial-gradient(420px 300px at 50% 40%,color-mix(in srgb,var(--accent,#ff7a1a) 12%,transparent),transparent 70%),color-mix(in srgb,var(--ink,#111) 3%,transparent)}
.phn{display:block;width:min(390px,100%);aspect-ratio:390/812;max-height:min(84vh,812px);padding:11px;border-radius:56px;background:linear-gradient(145deg,#2b2b2e,#0d0d0f 40%,#1c1c1f);box-shadow:0 0 0 1.5px #3a3a3e inset,0 40px 80px -30px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.4);position:relative}
.ph-scr{position:relative;height:100%;border-radius:46px;overflow:hidden;background:#fff;color:#0c0c0d;display:flex;flex-direction:column;font:14px/1.36 -apple-system,"SF Pro Text","Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.ph-sb{height:48px;flex:none;display:flex;align-items:center;justify-content:space-between;padding:0 28px 0 34px;font-size:15px;position:relative;z-index:3;background:inherit}
.ph-sb b{font-weight:600}.ph-isl{position:absolute;left:50%;top:10px;transform:translateX(-50%);width:118px;height:34px;border-radius:20px;background:#000}
.ph-sig{display:flex;align-items:flex-end;gap:2px}.ph-sig i{width:3px;background:currentColor;border-radius:1px}.ph-sig i:nth-child(1){height:4px}.ph-sig i:nth-child(2){height:6px}.ph-sig i:nth-child(3){height:8px}.ph-sig i:nth-child(4){height:10px;margin-right:6px}
.ph-body{flex:1;overflow:auto;scrollbar-width:none}.ph-body::-webkit-scrollbar{display:none}
.ph-home{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);width:134px;height:5px;border-radius:3px;background:#0c0c0d;opacity:.85;z-index:4}
.ph-ic{display:inline-grid;place-items:center;color:inherit}
.ph-av{display:inline-grid;place-items:center;border-radius:50%;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.08);overflow:hidden;flex:none}
.ph-av img{width:78%;height:78%;object-fit:contain}.ph-av b{font-size:14px}
.ph-av.xs{width:26px;height:26px}.ph-av.sm{width:34px;height:34px}.ph-av.lg{width:62px;height:62px}.ph-av.xl{width:78px;height:78px}.ph-av.sq{border-radius:6px}
.ph-av.ring{box-shadow:0 0 0 2px #fff,0 0 0 4px #d62976;background:#fff}.ph-av.blank{background:#efefef}
.ph-more{color:#737373}.ph-tag{color:#00376b}.ph-empty{padding:30px 20px;text-align:center;color:#737373}
.ph-media{position:relative}.ph-media .so-box{background:#111}
.ph-cnt{position:absolute;top:10px;right:10px;padding:3px 8px;border-radius:12px;background:rgba(0,0,0,.6);color:#fff;font-size:12px}
.ph-dots{display:flex;justify-content:center;gap:4px;padding:8px 0 0}.ph-dots i{width:6px;height:6px;border-radius:50%;background:#c7c7c7}.ph-dots i.on{background:#0095f6}
.ph-st{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#555;background:#f2f2f2;border-radius:999px;padding:2px 8px;white-space:nowrap}
.hl{outline:3px solid var(--accent,#ff7a1a);outline-offset:-3px}
/* instagram */
.ph-igtop{position:sticky;top:0;z-index:2;background:#fff;display:flex;align-items:center;gap:16px;padding:6px 14px 10px}.ph-igtop b{flex:1;font-size:17px}
.ph-igwm{font-family:"Billabong","Snell Roundhand","Segoe Script",cursive!important;font-weight:400!important;font-size:27px!important;letter-spacing:.01em}
.ph-igpro{display:flex;align-items:center;gap:16px;padding:6px 14px 10px}
.ph-igst{flex:1;min-width:0}.ph-igst>b{display:block;font-size:14px;margin-bottom:4px}.ph-igst>div{display:flex;justify-content:space-between;gap:8px}
.ph-igst span{display:flex;flex-direction:column;font-size:11.5px;line-height:1.25;color:#262626;min-width:0}.ph-igst span b{font-size:16px}
.ph-igbio{display:flex;flex-direction:column;gap:1px;padding:0 16px 10px;font-size:13.5px}.ph-cat{color:#737373}.ph-igbio a{color:#00376b;display:inline-flex;align-items:center;gap:4px;font-weight:500}
.ph-igbt{display:flex;gap:6px;padding:0 16px 12px}.ph-igbt span{flex:1;text-align:center;padding:7px 0;border-radius:8px;background:#efefef;font-weight:600;font-size:13.5px}.ph-igbt .blue{background:#0095f6;color:#fff}
.ph-igtabs{display:flex;border-top:1px solid #dbdbdb}.ph-igtabs span{flex:1;display:grid;place-items:center;padding:10px 0;color:#a8a8a8}.ph-igtabs .on{color:#0c0c0d;box-shadow:inset 0 -1.5px 0 #0c0c0d}
.ph-iggrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px;padding-bottom:70px}
.ph-t .so-when{font-size:10px}
.ph-igbar,.ph-fbbar,.ph-libar{position:absolute;left:0;right:0;bottom:0;z-index:3;display:flex;justify-content:space-around;align-items:center;padding:8px 6px 24px;background:rgba(255,255,255,.97);border-top:1px solid #efefef}
.ph-igbar span{display:grid;place-items:center;color:#0c0c0d}.ph-me .ph-av{box-shadow:0 0 0 1px #dbdbdb}.ph-me.on .ph-av{box-shadow:0 0 0 1.5px #0c0c0d}
.ph-stories{display:flex;gap:12px;padding:4px 12px 12px;border-bottom:1px solid #efefef;overflow:hidden}.ph-story{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px}.ph-story em{font-style:normal;color:#262626}
.ph-igp{cursor:pointer;padding-bottom:14px}.ph-igp:last-child{padding-bottom:80px}
.ph-igp header{display:flex;align-items:center;gap:10px;padding:10px 12px}.ph-igp header div{flex:1;display:flex;flex-direction:column;font-size:13px}.ph-igp header span{font-size:11.5px;color:#737373;display:inline-flex;align-items:center;gap:4px}
.ph-igact{display:flex;gap:16px;padding:10px 12px 6px}.ph-igact .r{margin-left:auto}
.ph-cap{margin:0;padding:0 12px;font-size:13.5px}.ph-date{display:block;padding:4px 12px 0;font-size:11px;color:#737373;text-transform:uppercase;letter-spacing:.02em}
/* facebook */
.phn.fb .ph-scr{background:#f0f2f5}.phn.fb .ph-sb{background:#fff}
.ph-fbtop{position:sticky;top:0;z-index:2;background:#fff;display:flex;align-items:center;gap:10px;padding:4px 14px 10px}.ph-fbtop b{flex:1;color:#1877f2;font:700 27px/1 "Helvetica Neue",Arial,sans-serif;letter-spacing:-.04em}
.ph-fbtop .ph-ic{width:36px;height:36px;border-radius:50%;background:#e4e6eb}.ph-fbtop .ph-ic svg{width:19px;height:19px}
.ph-fbcv{height:120px;background:linear-gradient(135deg,var(--bc2),color-mix(in srgb,var(--bc2) 55%,#000));display:grid;place-items:center}.ph-cvl{max-height:44px;max-width:60%;opacity:.95}
.ph-fbhd{background:#fff;padding:0 16px 12px;display:flex;flex-direction:column;gap:3px}.ph-fbhd .ph-av{margin-top:-44px;box-shadow:0 0 0 4px #fff}.ph-fbhd h3{margin:6px 0 0;font-size:21px}.ph-fbhd>span{color:#65676b;font-size:13px}
.ph-fbbt{display:flex;gap:8px;margin-top:10px}.ph-fbbt span{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 0;border-radius:8px;background:#e4e6eb;font-weight:600;font-size:14px}.ph-fbbt .blue{background:#1877f2;color:#fff}
.ph-fbtabs{display:flex;gap:6px;background:#fff;padding:0 12px 10px;border-bottom:1px solid #ddd}.ph-fbtabs span{padding:7px 12px;border-radius:999px;font-weight:600;font-size:13.5px;color:#65676b}.ph-fbtabs .on{background:#e7f3ff;color:#1877f2}
.ph-fbfeed{display:flex;flex-direction:column;gap:8px;padding:8px 0 80px}
.ph-fbp{background:#fff;cursor:pointer}.ph-fbp header{display:flex;align-items:center;gap:9px;padding:12px 12px 6px}.ph-fbp header div{flex:1;display:flex;flex-direction:column;font-size:14px}.ph-fbp header span{font-size:12px;color:#65676b;display:inline-flex;align-items:center;gap:4px}
.ph-fbp p{margin:0;padding:0 12px 10px;font-size:14px}
.ph-fbp footer,.ph-lip footer{display:flex;justify-content:space-around;border-top:1px solid #e4e6eb;margin:8px 12px 0;padding:8px 0;color:#65676b;font-size:13px;font-weight:600}.ph-fbp footer span,.ph-lip footer span{display:inline-flex;align-items:center;gap:5px}
.ph-fbbar span{color:#65676b;display:grid;place-items:center}.ph-fbbar .on .ph-av{box-shadow:0 0 0 2px #1877f2}
/* linkedin */
.phn.li .ph-scr{background:#f4f2ee}.phn.li .ph-sb{background:#fff}
.ph-litop{position:sticky;top:0;z-index:2;background:#fff;display:flex;align-items:center;gap:10px;padding:4px 14px 10px}
.ph-lis{flex:1;display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:6px;background:#edf3f8;color:#5e5e5e;font-size:14px}
.ph-licv{height:90px;background:linear-gradient(120deg,var(--bc2),color-mix(in srgb,var(--bc2) 50%,#0a66c2))}
.ph-lihd{background:#fff;padding:0 16px 14px;display:flex;flex-direction:column;gap:3px}.ph-lihd .ph-av{margin-top:-40px;box-shadow:0 0 0 3px #fff}.ph-lihd h3{margin:8px 0 0;font-size:20px}.ph-lihd p{margin:0;font-size:14px}.ph-lihd>span{font-size:12.5px;color:#666}
.ph-libt{display:flex;gap:8px;margin-top:10px}.ph-libt span{flex:1;text-align:center;padding:7px 0;border-radius:999px;box-shadow:inset 0 0 0 1px #0a66c2;color:#0a66c2;font-weight:600;font-size:14px}.ph-libt .blue{background:#0a66c2;color:#fff}
.ph-litabs{display:flex;background:#fff;border-top:1px solid #e8e8e8;border-bottom:1px solid #e8e8e8}.ph-litabs span{flex:1;text-align:center;padding:11px 0;font-weight:600;font-size:13.5px;color:#666}.ph-litabs .on{color:#01754f;box-shadow:inset 0 -2px 0 #01754f}
.ph-lifeed{display:flex;flex-direction:column;gap:8px;padding:8px 0 80px}
.ph-lip{background:#fff;cursor:pointer}.ph-lip header{display:flex;align-items:flex-start;gap:9px;padding:12px 12px 6px}.ph-lip header div{flex:1;display:flex;flex-direction:column;font-size:14px;line-height:1.3}.ph-lip header span{font-size:12px;color:#666;display:inline-flex;align-items:center;gap:4px}
.ph-lip p{margin:0;padding:0 12px 10px;font-size:14px}.ph-lip footer span{flex-direction:column;gap:2px}.ph-lip footer em{font-style:normal;font-size:11.5px}
.ph-libar span{display:flex;flex-direction:column;align-items:center;gap:2px;color:#666}.ph-libar em{font-style:normal;font-size:10.5px}
.ph-seg{display:inline-flex;gap:3px;padding:3px;border-radius:999px;background:var(--inner,#f2f2f2);margin:0 6px 10px 0}
.ph-seg button{border:0;background:none;padding:6px 14px;border-radius:999px;font:600 12.5px inherit;color:var(--muted);cursor:pointer}.ph-seg button[aria-pressed=true]{background:var(--panel,#fff);color:inherit;box-shadow:0 1px 3px rgba(0,0,0,.12)}
@media (max-width:980px){.so-feedwrap.cel{grid-template-columns:1fr}}
/* ===== estilo «Métricas por red» para Eye tracking y Resultados en redes (centro de control oscuro, logos de cada red) ===== */
.so-dk{--panel:#0c0f15;--line:rgba(255,255,255,.09);--fg:#eef0f4;--muted:#9aa1ad;--inner:rgba(255,255,255,.07);--faint:rgba(255,255,255,.3);--ink:#fff;--on-ink:#0c0f15;--nc:#ff7a1a;color:var(--fg);background:radial-gradient(60% 80% at 0% 0%,color-mix(in srgb,var(--nc) 22%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/26px 100%,#07090d!important;border:1px solid color-mix(in srgb,var(--nc) 26%,rgba(255,255,255,.08))!important;border-radius:26px!important;box-shadow:0 22px 56px rgba(0,0,0,.22)}
.so-dk .so-cap,.so-dk .so-mm,.so-dk .so-eb{color:var(--muted)}
.so-dk h3,.so-dk h4{color:#fff}
.so-chip{position:relative;flex:none;display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;overflow:hidden;isolation:isolate;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 0 16px color-mix(in srgb,var(--c) 45%,transparent)}
.so-chip>i{position:absolute;inset:0;z-index:-1;background:var(--g);background-size:140% 140%}
.so-chip svg{width:56%;height:56%}
.so-chip.xs{width:20px;height:20px;box-shadow:0 0 0 1px rgba(255,255,255,.1)}
.so-chip.sm{width:28px;height:28px}
.so-chip.xl{width:84px;height:84px;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 0 46px color-mix(in srgb,var(--c) 60%,transparent)}
.so-dot{width:8px;height:8px;border-radius:50%;display:inline-block;flex:none}
.so-eb .so-chip,.so-mm .so-chip{vertical-align:-5px;margin-right:6px}
.so-chip>i,.so-nc .nm .so-chip>i{position:absolute;inset:0;width:auto;height:auto;border-radius:0}
.so-gg{position:relative;width:170px;aspect-ratio:1}
.so-gg svg{width:100%;height:100%;display:block;overflow:visible}
.so-gg .bg{fill:none;stroke:rgba(255,255,255,.09);stroke-width:12;stroke-linecap:round}
.so-gg .val{fill:none;stroke:var(--gc);stroke-width:12;stroke-linecap:round;filter:drop-shadow(0 0 8px var(--gc));animation:sogg 1100ms 120ms cubic-bezier(.23,1,.32,1) both}
@keyframes sogg{from{stroke-dasharray:0 400}}
.so-gg .v{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:2px;text-align:center}
.so-gg .v b{font:700 46px/1 var(--display);letter-spacing:-.03em;color:#fff;text-shadow:0 0 24px color-mix(in srgb,var(--gc) 55%,transparent);font-variant-numeric:tabular-nums}
.so-gg .v span{font-size:12px;color:var(--muted)}
.so-gg.sm{width:104px}.so-gg.sm .v b{font-size:30px}.so-gg.sm .v span{font-size:11px}
.so-stt{display:inline-flex;align-items:center;gap:7px;padding:5px 12px;border-radius:999px;background:color-mix(in srgb,var(--tc) 14%,transparent);border:1px solid color-mix(in srgb,var(--tc) 40%,transparent);color:#fff;font-size:12.5px;font-weight:600;white-space:nowrap}
.so-stt i{width:7px;height:7px;border-radius:50%;background:var(--tc);box-shadow:0 0 8px var(--tc)}
/* eye tracking: tablero */
.mx-hero{display:grid;grid-template-columns:200px minmax(0,1.05fr) minmax(280px,1fr);gap:28px;align-items:center;padding:24px 28px}
.mx-orb{display:grid;justify-items:center;gap:10px}
.mx-mid{display:grid;gap:14px;min-width:0}
.mx-lead{margin:0;font:500 21px/1.42 var(--display);letter-spacing:-.015em;color:#fff}
.mx-mini{display:flex;gap:10px;flex-wrap:wrap}
.mx-mini div{display:grid;gap:4px;padding:10px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);min-width:110px}
.mx-mini b{font:700 24px/1 var(--display);color:#fff;letter-spacing:-.02em}.mx-mini b.up{color:#3ddc84}.mx-mini small{font-size:13px;color:var(--muted);font-weight:500}
.mx-mini span{font-size:12px;color:var(--muted)}
.mx-hero .so-roles{padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08)}
.mx-hero .so-roles h4{margin:0;font:600 14px var(--display)}
.so-dk .so-bulh b{color:#fff}
.so-dk .so-bulb{height:10px;border-radius:6px;background:rgba(255,255,255,.07)}
.so-dk .so-bulb i:not(.aj){border-radius:6px;box-shadow:0 0 10px color-mix(in srgb,var(--tc) 60%,transparent)}
.so-dk .so-bulb u{background:#fff;box-shadow:0 0 6px rgba(255,255,255,.6)}
.so-dk{--ok:#3ddc84;--warn:#ffb547;--bad:#ff6b6b}
.so-netseg button{display:inline-flex;align-items:center;gap:7px}
.so-mdet.so-dk{padding:22px}
.so-mdet.so-dk .so-score{align-items:center;gap:14px}
.so-mdet.so-dk .so-score .so-seg{margin-left:0}
.so-dk .so-seg{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.1)}
.so-dk .so-seg button[aria-pressed="true"]{background:rgba(255,255,255,.12);color:#fff;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--nc) 45%,rgba(255,255,255,.1))}
.so-dk .so-steps li::before{background:var(--nc);color:#0c0f15;box-shadow:0 0 10px color-mix(in srgb,var(--nc) 60%,transparent)}
.so-dk .so-mfig{border-radius:14px;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
.so-dk .btn{background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.14)}
.so-mc.on{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent),0 10px 26px color-mix(in srgb,var(--accent) 22%,transparent)}
@media (max-width:1180px){.mx-hero{grid-template-columns:180px minmax(0,1fr)}.mx-hero .so-roles{grid-column:1/-1}}
@media (max-width:640px){.mx-hero{grid-template-columns:minmax(0,1fr);padding:20px}.mx-orb{justify-self:center}}

/* eye tracking: orden de la pantalla (22 dic) */
.mx-page{display:flex;flex-direction:column;gap:24px}
.mx-page>.so-greet{margin-bottom:-6px}
.mx-list{display:flex;flex-direction:column;gap:16px;padding:22px;border-radius:22px;background:var(--panel);border:1px solid var(--line)}
.mx-lh{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
.mx-lh>div{display:flex;align-items:baseline;gap:10px}.mx-lh h2{margin:0;font:600 20px/1.2 var(--display);letter-spacing:-.01em}.mx-lh span{font-size:13px;color:var(--muted)}
.mx-tools{padding-bottom:4px;border-bottom:1px solid var(--line)}
.mx-list .so-mwrap{margin-top:4px}
.mx-list .so-mc{background:var(--bg,var(--panel))}
.mx-page .so-foot{margin:0;font-size:12.5px;color:var(--muted);text-align:center}
/* ojo de carga */
.ey-ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#1d4bb8;animation:eyIn .28s cubic-bezier(.23,1,.32,1) both}
.ey-ov.out{animation:eyOut .42s cubic-bezier(.4,0,.2,1) both}
.ey-ov.rm,.ey-ov.rm.out{animation-duration:.12s}
.ey-bg{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.ey-c{position:relative;display:grid;justify-items:center;gap:34px;width:min(78vw,460px);margin-top:-6vh}
.ey-tx{display:grid;justify-items:center;gap:6px;text-align:center}
.ey-svg{width:100%;height:auto;overflow:visible;filter:drop-shadow(0 18px 40px rgba(6,18,60,.45))}
.ey-t{margin:0;font:600 15px/1.2 var(--display,system-ui);letter-spacing:.02em;color:#fff}
.ey-s{margin:0;font-size:13px;color:rgba(255,255,255,.78);min-height:1.3em}
.ey-bar{width:160px;height:3px;border-radius:2px;background:rgba(255,255,255,.24);overflow:hidden;margin-top:8px}.ey-bar i{display:block;height:100%;width:0;background:#f4b400;border-radius:2px}
@keyframes eyIn{from{opacity:0}to{opacity:1}}
@keyframes eyOut{from{opacity:1}to{opacity:0;transform:scale(1.03);filter:blur(4px)}}
@media (prefers-reduced-motion:reduce){.ey-ov,.ey-ov.out{animation-duration:.12s}.ey-ov.out{transform:none;filter:none}}
/* resultados en redes: tarjetas de cada red y tablero */
.so-org{display:flex;flex-direction:column;gap:20px}
.so-org .so-nc{background:#07090d;color:#eef0f4;border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:16px 16px 12px;box-shadow:0 12px 30px rgba(0,0,0,.14);transition:border-color .2s,box-shadow .2s,transform .2s cubic-bezier(.23,1,.32,1)}
.so-org .so-nc:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--nc) 45%,transparent)}
.so-org .so-nc[aria-selected="true"]{border-color:var(--nc);box-shadow:0 0 0 1px var(--nc),0 14px 36px color-mix(in srgb,var(--nc) 30%,transparent);background:radial-gradient(90% 120% at 0% 0%,color-mix(in srgb,var(--nc) 22%,#07090d),#07090d 65%)}
.so-org .so-nc .nm{gap:10px;color:#fff}
.so-org .so-nc .nm em,.so-org .so-nc .er em{color:#9aa1ad}
.so-org .so-nc .er{color:#fff}
.so-org .so-nc .dl.up{color:#3ddc84}.so-org .so-nc .dl.dn{color:#ff6b6b}
.so-org .so-spk path{stroke:var(--nc);filter:drop-shadow(0 0 4px color-mix(in srgb,var(--nc) 60%,transparent))}
.so-leadbox.so-dk{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)!important;gap:28px;padding:26px 28px}
.so-leadbox.so-dk>.so-orgl p,.so-leadbox.so-dk>p{margin:6px 0 0;font:500 21px/1.42 var(--display);letter-spacing:-.015em;color:#fff}
.so-orgl{display:flex;align-items:center;gap:22px;min-width:0}
.so-orb{position:relative;flex:none;width:124px;height:124px;display:grid;place-items:center}
.so-orb .rg{position:absolute;inset:0;border-radius:50%;border:1px dashed color-mix(in srgb,var(--nc) 55%,transparent);animation:soorb 24s linear infinite}
.so-orb .rg::after{content:"";position:absolute;top:-4px;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:var(--nc);box-shadow:0 0 12px var(--nc)}
@keyframes soorb{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.so-orb .rg,.so-gg .val{animation:none}}
.so-leadbox.so-dk .so-figs{border-left:0;gap:10px}
.so-leadbox.so-dk .so-figs>div{padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
.so-leadbox.so-dk .so-figs>div+div{border-left:1px solid rgba(255,255,255,.08)}
.so-leadbox.so-dk .so-figs b{color:#fff}
.so-leadbox.so-dk .so-figs em.up{color:#3ddc84}.so-leadbox.so-dk .so-figs em.dn{color:#ff6b6b}
.so-org .so-card{--panel:#0c0f15;--line:rgba(255,255,255,.08);--fg:#eef0f4;--muted:#9aa1ad;--inner:rgba(255,255,255,.07);--faint:rgba(255,255,255,.28);--bad:#ff6b6b;color:var(--fg);background:linear-gradient(rgba(255,255,255,.022) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.022) 1px,transparent 1px) 0 0/26px 100%,#07090d;border:1px solid rgba(255,255,255,.08);border-radius:22px;box-shadow:0 14px 36px rgba(0,0,0,.14)}
.so-org .so-card h3{color:#fff}
.so-org .so-cap,.so-org .so-card .so-mm{color:var(--muted)}
.so-org .so-hbr .b{height:10px;border-radius:6px}
.so-org .so-hbr .b i{background:rgba(255,255,255,.26);border-radius:6px}
.so-org .so-hbr.top .b i{background:var(--nc);box-shadow:0 0 12px color-mix(in srgb,var(--nc) 60%,transparent)}
.so-org .so-hbr .b u{border-left-color:rgba(255,255,255,.6)}
.so-org .so-hg .c{background:color-mix(in srgb,var(--nc) var(--t),rgba(255,255,255,.04));color:#fff}
.so-org .so-hg .c.dk{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.so-org .so-hg .c.best{box-shadow:0 0 0 2px #fff,0 0 16px var(--nc)}
.so-org .so-recs li::before{color:var(--nc)}
.so-org .so-prv b{color:#fff}.so-org .so-prv b.lo{color:#ff6b6b}
.so-org .so-line circle{stroke:#07090d}
.so-org .so-line .ln{filter:drop-shadow(0 0 6px color-mix(in srgb,var(--nc) 60%,transparent))}
.so-org .so-line .ar{opacity:.16}
/* ---- pin de neón (Lu, 22 dic): barras con luz de atardecer y perilla blanca, línea con degradado ---- */
.so-org .so-hbr .b{height:12px;border-radius:99px;background:#07060b;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
.so-org .so-hbr .b i{border-radius:99px;background:linear-gradient(90deg,#5b2bff,#c13bff 45%,#ff3d8b 80%,#ffb36b);box-shadow:0 0 14px rgba(255,61,139,.55);animation:nxW .9s cubic-bezier(.23,1,.32,1) both;transform-origin:left}
.so-org .so-hbr .b i:after{content:"";position:absolute;right:-6px;top:50%;width:20px;height:16px;margin-top:-8px;border-radius:99px;background:#fff;box-shadow:0 0 10px #fff,0 0 22px #ff3d8b}
.so-org .so-hbr .b u{border-left:2px solid #9fd0ff;box-shadow:0 0 8px #9fd0ff}
.so-org .so-hg .c{background:color-mix(in srgb,#ff3d8b var(--t),#0b0912);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.so-org .so-line .ln.nx{stroke:url(#nxLn);stroke-width:2.6;filter:drop-shadow(0 0 7px rgba(255,61,139,.6))}
.so-org .so-line .ar.nx{fill:url(#nxAr);opacity:1}
.so-org .so-line circle{fill:#fff;stroke:#ff3d8b;filter:drop-shadow(0 0 5px #fff)}
.so-leadbox.so-dk .so-figs{grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))}.so-org .so-figs>div{min-width:0}.so-org .so-figs b{white-space:nowrap;font-size:clamp(22px,2.2vw,26px)}.so-org .so-figs span,.so-org .so-figs em{overflow-wrap:break-word;min-width:0}
.so-org .so-figs>div.nx{position:relative;padding-right:44px;background:radial-gradient(120% 80% at 100% 100%,rgba(255,61,139,.14),transparent 60%),#07060b;border-color:rgba(255,120,180,.28)}
@keyframes nxW{from{transform:scaleX(0)}}
@media (prefers-reduced-motion:reduce){.so-org .so-hbr .b i{animation:none}}
@media (max-width:980px){.so-leadbox.so-dk{grid-template-columns:minmax(0,1fr)!important}.so-orb{width:96px;height:96px}.so-chip.xl{width:64px;height:64px}}
`;
if(!document.getElementById("so-css")){const st=document.createElement("style");st.id="so-css";st.textContent=css;document.head.appendChild(st)}
/* estrategia por producto: selector de línea o producto (ver plan.js) */
if(window.BLP)viewOrganic=BLP.wrap("organic",viewOrganic);
})();
