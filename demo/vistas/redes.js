/* Métricas por red (Social Media → Métricas por red)
   Tablero tipo centro de control: se elige la red con la rueda (logo dentro del círculo y degradado con los
   colores reales de cada red) o con los botones de cada red; mientras se leen los datos, la rueda sale en grande.
   KPIs de audiencia, alcance, interacción y publicación, con comparación contra los 30 días anteriores.
   Solo usa lo que Brandloop ya guardó de cada red (clients/{id}/organic, se llena solo dos veces al día).
   Si una red no tiene datos, lo dice; no hay números inventados.
   Usa globales de app/index.html: S, A, esc, client, DIALS, dialHTML, dialSet, GROUPS_ALL, CLIENT_GROUPS. */
(function(){
"use strict";
const E=s=>esc(s==null?"":String(s));
const DAY=864e5;
const LOGO={
  ig:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".9" fill="#fff" stroke="none"/></svg>',
  fb:'<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M13.3 21v-7.4h2.5l.4-2.9h-2.9V8.9c0-.8.2-1.4 1.4-1.4h1.6V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.6v2.9h2.5V21z"/></svg>',
  li:'<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><rect x="5" y="9.4" width="3" height="9.6" rx=".3"/><circle cx="6.5" cy="5.9" r="1.8"/><rect x="10.3" y="9.4" width="2.9" height="9.6" rx=".3"/><path d="M12.9 12.6c.6-2 1.8-3.2 3.6-3.2s3.1 1.3 3.1 4.4V19h-3v-5.2c0-1.4-.5-2.2-1.6-2.2s-2 1-2 2.4z"/></svg>',
  tt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.8a4.4 4.4 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" fill="#25f4ee" transform="translate(-.6 -.4)"/><path d="M16.6 5.8a4.4 4.4 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" fill="#fe2c55" transform="translate(.6 .4)"/><path d="M16.6 5.8a4.4 4.4 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" fill="#fff"/></svg>'
};
/* colores reales de cada red; "hi" es el tono que brilla sobre fondo oscuro */
const NET={
  ig:{name:"Instagram",col:"#d62976",hi:"#ff4f9a",gr:"linear-gradient(120deg,#fcaf45,#fa7e1e,#f05a4f,#e1306c,#d62976,#e1306c,#f05a4f,#fa7e1e)"},
  fb:{name:"Facebook",col:"#1877f2",hi:"#4d9bff",gr:"linear-gradient(120deg,#0a4fd6,#1877f2,#42a5ff,#1877f2,#0a4fd6)"},
  li:{name:"LinkedIn",col:"#0a66c2",hi:"#3d97e8",gr:"linear-gradient(120deg,#004182,#0a66c2,#3d97e8,#0a66c2,#004182)"},
  tt:{name:"TikTok",col:"#fe2c55",hi:"#25f4ee",gr:"linear-gradient(120deg,#25f4ee,#0b0b0f 30%,#0b0b0f 70%,#fe2c55,#0b0b0f,#25f4ee)"}
};
const ORDER=["ig","fb","li","tt"];
/* los logos y colores de cada red también los usan Eye tracking y Resultados en redes (vistas/social.js) */
window.BL_NETS={LOGO,NET};
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const DIAS=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
const nf=n=>n==null||!isFinite(n)?"—":Math.round(Number(n)).toLocaleString("en-US");
const nk=n=>{n=Number(n)||0;return n>=1e4?(n/1e3).toFixed(n>=1e5?0:1).replace(/\.0$/,"")+" mil":nf(n)};
const p1=v=>v==null||!isFinite(v)?"—":(v*100).toFixed(1)+" %";
const pd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const fd=s=>{const d=pd(s);return d?`${d.getDate()} ${MES[d.getMonth()]}`:"sin fecha"};
const fts=t=>{const d=new Date(t);return `${d.getDate()} ${MES[d.getMonth()]}, ${d.toLocaleTimeString("es-GT",{hour:"numeric",minute:"2-digit"})}`};
const has=v=>v!=null&&v!==""&&isFinite(v);
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
/* ---------- datos ---------- */
/* los avisos de Windsor («Uh-oh, these are not your real numbers…») no son datos de la marca: se dejan fuera */
const fakeO=x=>/not ?your ?real|real ?numbers|uh-?oh/i.test(String(x&&x.id||"")+" "+String(x&&x.text||""));
const O=()=>((S.organicCid==null||S.organicCid===S.cid)?(S.organic||[]):[]).filter(x=>!fakeO(x));
/* un resumen sin ninguna cifra mayor que cero es una lectura vacía (la red no se pudo leer), no «0 seguidores» */
const sumOf=n=>{const m=(O().find(x=>x.id==="sum_"+n)||{}).m;return m&&Object.values(m).some(v=>+v>0)?m:null};
const postsOf=n=>O().filter(x=>x.net===n&&x.kind==="post"&&x.m);
const storiesOf=n=>O().filter(x=>x.net===n&&x.kind==="story"&&x.m);
const hasData=n=>!!sumOf(n)||postsOf(n).length>0;
const lastSync=n=>Math.max(0,...O().filter(x=>x.net===n).map(x=>Number(x.syncedAt)||0));
/* sin el permiso de estadísticas de Meta no hay alcance ni impresiones: esas cifras se ocultan, nunca se muestran en cero (Lu, 23 dic) */
const seenOk=n=>postsOf(n).some(x=>has(x.m.reach)||has(x.m.impressions));
const seenOf=(n,x)=>n==="ig"?(+x.m.reach||0):(+x.m.impressions||+x.m.reach||0);
const interOf=(n,x)=>(+x.m.likes||0)+(+x.m.comments||0)+(+x.m.shares||0)+(n==="ig"?(+x.m.saves||0):(+x.m.clicks||0));
const ageD=x=>{const d=pd(x.date);return d?(Date.now()-d.getTime())/DAY:null};
const win=(n,a,b)=>postsOf(n).filter(x=>{const g=ageD(x);return g!=null&&g>=a&&g<b});
function agg(n,L){const t={n:L.length,seen:0,reach:0,inter:0,likes:0,comments:0,shares:0,saves:0,clicks:0,impr:0};
  L.forEach(x=>{t.seen+=seenOf(n,x);t.reach+=+x.m.reach||0;t.inter+=interOf(n,x);t.likes+=+x.m.likes||0;t.comments+=+x.m.comments||0;t.shares+=+x.m.shares||0;t.saves+=+x.m.saves||0;t.clicks+=+x.m.clicks||0;t.impr+=+x.m.impressions||0});
  t.er=t.seen>0?t.inter/t.seen:null;return t}
function weekly(n){const W=12,v=Array.from({length:W},()=>[]);postsOf(n).forEach(x=>{const g=ageD(x);if(g==null||g<0)return;const a=Math.floor(g/7);if(a<W)v[W-1-a].push(x)});return v.map(L=>agg(n,L))}
const typeName=t=>{t=String(t||"").toUpperCase();return /CAROUSEL|DOCUMENT/.test(t)?"Carrusel":/VIDEO|REEL/.test(t)?"Video":/IMAGE|PHOTO/.test(t)?"Imagen":/ARTICLE|LINK/.test(t)?"Artículo o enlace":/NONE|TEXT/.test(t)?"Solo texto":""};
/* ---------- la rueda de red social ---------- */
DIALS.red={label:"Métricas de",
  opts:()=>ORDER.map(k=>{const s=sumOf(k),ok=hasData(k);
    return {k,l:NET[k].name,d:ok?(s&&has(s.followers)?nf(s.followers)+" seguidores":"Con datos de publicaciones"):"Sin datos de esta red",hue:NET[k].col,col:NET[k].col,gr:NET[k].gr,ic:LOGO[k]}}),
  set:o=>{S.rdNet=o.k;coachOff();paintNav();startLoad(900)}};
A.rdNet=b=>{const i=ORDER.indexOf(b.dataset.v);if(i<0)return;const el=document.querySelector(".rd-pick .bl-dial");if(el)dialSet(el,i);else{S.rdNet=b.dataset.v;startLoad(900)}};
A.rdStep=b=>{const el=document.querySelector(".rd-pick .bl-dial");if(el)dialSet(el,+el.dataset.cur+(+b.dataset.v))};
A.rdCoach=()=>coachOff();
A.rdExplain=()=>{S.rdExp=!expOn();ls("bl-rd-exp",S.rdExp?"1":"0");const o=document.getElementById("rd-out");if(o)o.classList.toggle("exp",S.rdExp);document.querySelectorAll('[data-act="rdExplain"]').forEach(b=>b.setAttribute("aria-pressed",S.rdExp))};
const expOn=()=>S.rdExp!=null?S.rdExp:ls("bl-rd-exp")!=="0";
/* ---------- carga ---------- */
function ready(){return S.organicCid===S.cid||Date.now()-(S.rdT0||0)>6000}
function loading(){return Date.now()<(S.rdUntil||0)||!ready()}
function startLoad(ms){S.rdT0=Date.now();S.rdUntil=Date.now()+(RM()?150:ms);clearTimeout(S.rdTm);paintOut();tick()}
function tick(){clearTimeout(S.rdTm);S.rdTm=setTimeout(()=>{if(S.view!=="redes")return;if(loading())return tick();paintOut()},120)}
function paintOut(){const sm=document.getElementById("rd-sum"),el=document.getElementById("rd-out");if(!sm||!el)return;const c=client();if(!c)return;const ld=loading(),n=curNet();
  const hero=document.querySelector(".rd-lay");if(hero){hero.style.setProperty("--hue",NET[n].col);hero.style.setProperty("--nc",NET[n].hi)}
  sm.dataset.st=el.dataset.st=ld?"load":"ok";el.style.setProperty("--nc",NET[n].hi);sm.innerHTML=ld?loaderHTML(n):sumHTML(c,n);el.innerHTML=ld?"":outHTML(c,n);if(!ld)S.rdShown=S.cid+":"+n;
  const al=document.getElementById("rd-all");if(al&&!ld)al.innerHTML=allHTML(n);else document.querySelectorAll(".rd-ac").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===n))}
function curNet(){return ORDER.includes(S.rdNet)?S.rdNet:(ORDER.find(hasData)||"ig")}
function loaderHTML(n){const N=NET[n];let dots="";for(let i=0;i<36;i++)dots+=`<i style="transform:rotate(${i*10}deg) translateY(-128px)"></i>`;
  const steps=n==="tt"?["Cuenta","Videos","Vistas","Interacciones"]:["Audiencia","Alcance","Interacción","Publicaciones"];
  return `<div class="rd-load" role="status" aria-live="polite">
    <div class="rd-ld-orb" aria-hidden="true"><div class="rd-ld-ring">${dots}</div><div class="rd-ld-ring r2"></div><div class="rd-ld-disc"><i class="gl" style="background-image:${N.gr}"></i><span class="rd-ld-ic">${LOGO[n]}</span></div></div>
    <p class="rd-ld-t">Leyendo las métricas de <b>${E(N.name)}</b></p>
    <ul class="rd-ld-s" aria-hidden="true">${steps.map((t,i)=>`<li style="animation-delay:${180+i*220}ms"><i></i>${E(t)}</li>`).join("")}</ul></div>`}
/* ---------- piezas del tablero ---------- */
function delta(cur,prev,kind){if(cur==null||prev==null||!isFinite(cur)||!isFinite(prev))return "";
  if(kind==="pts"){const d=(cur-prev)*100;if(Math.abs(d)<0.05)return `<span class="rd-d eq">igual que los 30 días anteriores</span>`;return `<span class="rd-d ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${Math.abs(d).toFixed(1)} pts <em>vs. 30 días anteriores</em></span>`}
  if(!prev)return cur?`<span class="rd-d up">▲ nuevo <em>sin datos en los 30 días anteriores</em></span>`:"";
  const d=(cur-prev)/prev;if(Math.abs(d)<0.005)return `<span class="rd-d eq">igual que los 30 días anteriores</span>`;
  return `<span class="rd-d ${d>0?"up":"dn"}">${d>0?"▲":"▼"} ${Math.round(Math.abs(d)*100)} % <em>vs. 30 días anteriores</em></span>`}
const tile=(t,i)=>`<article class="rd-k${t.big?" big":""}" style="animation-delay:${60+i*35}ms"><span class="rd-kl">${E(t.l)}</span><b class="rd-kv">${t.v}</b>${t.sub?`<span class="rd-ks">${t.sub}</span>`:""}${t.d||""}${t.sp||""}<p class="rd-kw">${E(t.w)}</p></article>`;
function group(title,tiles,i0,lead){tiles=tiles.filter(Boolean);if(!tiles.length&&!lead)return "";return `<section class="rd-g"><h3>${E(title)}</h3>${lead||""}<div class="rd-kg">${tiles.map((t,i)=>tile(t,i0+i)).join("")}</div></section>`}
function kpis(n,s){
  const C=agg(n,win(n,0,30)),P=agg(n,win(n,30,60)),W=weekly(n);
  const seenL=n==="ig"?"alcanzados":"impresiones";
  const fol=has(s.followers)?+s.followers:null;
  const aud=[],alc=[],int=[],pub=[];
  /* audiencia */
  aud.push({l:"Seguidores",v:nf(fol),big:1,sub:has(s.newF30)?`+${nf(s.newF30)} nuevos en 30 días${has(s.lostF30)?` · ${nf(s.lostF30)} ${+s.lostF30===1?"se fue":"se fueron"}`:""}`:"",w:"Cuántas cuentas siguen a la marca en esta red hoy."});
  if(has(s.newF30)&&fol){const net=s.newF30-(+s.lostF30||0),base=fol-net;aud.push({l:"Crecimiento de la comunidad",v:base>0?p1(net/base):"—",sub:`neto ${net>=0?"+":""}${nf(net)} en 30 días`,w:"Cuánto creció la comunidad en el mes, ya restando a quienes dejaron de seguir."})}
  if(fol&&C.n&&seenOk(n)){const r=(n==="ig"?C.reach:(C.reach||C.seen))/C.n;aud.push({l:"Comunidad alcanzada por publicación",v:p1(r/fol),sub:`${nf(r)} de ${nf(fol)} seguidores`,w:"De cada 100 seguidores, a cuántos llega en promedio cada publicación. Puede pasar de 100 % si llega a gente que no sigue la cuenta."})}
  if(n==="ig"&&has(s.engaged30))aud.push({l:"Personas que interactuaron",v:nf(s.engaged30),sub:"últimos 30 días",w:"Cuentas distintas que dieron me gusta, comentaron, guardaron o compartieron."});
  /* alcance */
  if(n==="ig"){if(has(s.reach30))alc.push({l:"Alcance de la cuenta",v:nk(s.reach30),big:1,sub:"últimos 30 días",w:"Personas distintas que vieron algo de la cuenta: publicaciones, historias o perfil."});
    if(has(s.views30))alc.push({l:"Vistas",v:nk(s.views30),sub:"últimos 30 días",w:"Veces que se vio el contenido, contando las repeticiones."})}
  else{if(has(s.impr30))alc.push({l:"Impresiones de la página",v:nk(s.impr30),big:1,sub:"últimos 30 días",w:"Veces que algo de la página apareció en la pantalla de alguien."});
    if(has(s.views30))alc.push({l:"Visitas al perfil",v:nf(s.views30),sub:"últimos 30 días",w:"Veces que alguien abrió la página de la marca."})}
  if(seenOk(n))alc.push({l:n==="ig"?"Alcance de las publicaciones":"Impresiones de las publicaciones",v:nk(C.seen),d:delta(C.seen,P.seen),sp:spark(W.map(x=>x.seen),"n"),w:"Suma de lo que lograron las publicaciones del último mes."});
  if(C.n&&seenOk(n))alc.push({l:"Promedio por publicación",v:nf(C.seen/C.n),sub:seenL,d:P.n?delta(C.seen/C.n,P.seen/P.n):"",w:"Cuánto logra, en promedio, cada publicación."});
  /* interacción */
  if(C.er!=null)int.push({l:"Tasa de interacción",v:p1(C.er),big:1,d:delta(C.er,P.er,"pts"),sp:spark(W.map(x=>x.er),"p"),w:n==="ig"?"Interacciones ÷ personas alcanzadas. De cada 100 que vieron, cuántas hicieron algo.":"Interacciones ÷ impresiones. De cada 100 veces que apareció, cuántas veces hicieron algo."});
  if(has(s.inter30))int.push({l:n==="ig"?"Interacciones de la cuenta":"Interacciones de la página",v:nf(s.inter30),sub:"últimos 30 días",w:n==="ig"?"Me gusta, comentarios, guardados y compartidos en todo el contenido.":"Reacciones, comentarios, compartidos y clics en todo el contenido."});
  if(C.n)int.push({l:"Interacciones por publicación",v:nf(C.inter/C.n),d:P.n?delta(C.inter/C.n,P.inter/P.n):"",w:"Promedio de interacciones que recibe cada publicación."});
  if(C.n)int.push({l:"Comentarios por publicación",v:(C.comments/C.n).toFixed(1),d:P.n?delta(C.comments/C.n,P.comments/P.n):"",w:"Las conversaciones que abre cada publicación. Es la señal más fuerte de interés."});
  if(n==="ig"&&C.reach){int.push({l:"Guardados por cada 100 alcanzados",v:(C.saves/C.reach*100).toFixed(2),w:"Cuánta gente guarda el contenido para volver a verlo. Indica que fue útil."});
    int.push({l:"Compartidos por cada 100 alcanzados",v:(C.shares/C.reach*100).toFixed(2),w:"Cuánta gente lo manda a otros. Es lo que hace que el contenido llegue más lejos."})}
  if(n!=="ig"&&C.n){int.push({l:"Clics en publicaciones",v:nf(C.clicks),d:delta(C.clicks,P.clicks),w:"Clics en enlaces, fotos o en «ver más» de las publicaciones del mes."});
    if(C.impr)int.push({l:"Tasa de clics",v:p1(C.clicks/C.impr),d:P.impr?delta(C.clicks/C.impr,P.clicks/P.impr,"pts"):"",w:"Clics ÷ impresiones. De cada 100 veces que apareció, cuántas veces hicieron clic."});
    if(C.seen)int.push({l:"Compartidos por cada 100 impresiones",v:(C.shares/C.seen*100).toFixed(2),w:"Cuántas veces alguien lo compartió con su red."})}
  /* publicación */
  const L90=win(n,0,90);
  pub.push({l:"Publicaciones",v:nf(C.n),big:1,sub:"últimos 30 días",d:delta(C.n,P.n),sp:spark(W.map(x=>x.n),"n"),w:"Cuántas publicaciones salieron en esta red en el último mes."});
  pub.push({l:"Ritmo",v:(win(n,0,84).length/12).toFixed(1),sub:"publicaciones por semana",w:"Promedio de las últimas 12 semanas. La constancia ayuda a que la red muestre más el contenido."});
  {const G={};L90.forEach(x=>{const d=pd(x.date);if(!d)return;const k=d.getDay();(G[k]=G[k]||[]).push(x)});const R=Object.entries(G).filter(([,L])=>L.length>=2).map(([k,L])=>[k,agg(n,L).er]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);
    if(R.length>=2)pub.push({l:"Mejor día para publicar",v:DIAS[+R[0][0]],sub:`${p1(R[0][1])} de interacción`,w:"El día con mejor tasa de interacción en los últimos 90 días (con al menos 2 publicaciones)."})}
  {const G={};L90.forEach(x=>{const t=typeName(x.type);if(!t)return;(G[t]=G[t]||[]).push(x)});const R=Object.entries(G).filter(([,L])=>L.length>=2).map(([k,L])=>[k,agg(n,L).er]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);
    if(R.length>=2)pub.push({l:"Formato que mejor funciona",v:R[0][0],sub:`${p1(R[0][1])} de interacción`,w:"El formato con mejor tasa de interacción en los últimos 90 días (con al menos 2 publicaciones)."})}
  const st=n==="ig"?storiesOf(n):[];
  if(st.length){const v=st.reduce((a,x)=>a+(+x.m.views||0),0),ex=st.reduce((a,x)=>a+(+x.m.exits||0),0),r=st.reduce((a,x)=>a+(+x.m.reach||0),0);
    pub.push({l:"Historias guardadas",v:nf(st.length),sub:`${nf(r/st.length)} alcanzados en promedio`,w:"Instagram borra las historias a las 24 horas; Brandloop guarda las de los últimos 7 días en cada lectura."});
    if(v)pub.push({l:"Salidas en historias",v:p1(ex/v),w:"De cada 100 vistas de una historia, cuántas veces la persona se salió. Más bajo es mejor."})}
  return {aud,alc,int,pub,W}}
const wkLab=(i,B)=>{const d=new Date(Date.now()-(B-1-i)*7*DAY-6*DAY);return `${d.getDate()} ${MES[d.getMonth()]}`};
function spark(vals,kind){const v=vals.map(x=>x==null?0:x);if(!v.some(Boolean))return "";const mx=Math.max(...v),w=120,h=32,B=v.length;
  const d=v.map((y,i)=>(i?"L":"M")+(i*w/(B-1)).toFixed(1)+","+(h-3-y/mx*(h-8)).toFixed(1)).join("");
  const pts=v.map((y,i)=>[(i/(B-1)*100).toFixed(2),((h-3-y/mx*(h-8))/h*100).toFixed(2),wkLab(i,B),kind==="p"?p1(vals[i]):nf(vals[i])]);
  return `<div class="rd-spw" data-sp="${E(JSON.stringify(pts))}"><svg class="rd-sp" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L${w},${h}L0,${h}Z" class="a"/><path d="${d}" class="l" pathLength="1"/></svg><i class="mk"></i></div>`}
function weekChart(n,W){if(!W.some(x=>x.seen))return "";const w=640,h=190,B=W.length,mx=Math.max(...W.map(x=>x.seen)),ers=W.map(x=>x.er),emx=Math.max(...ers.filter(x=>x!=null),0.0001);
  const bw=w/B*.56,x=i=>(i+.5)*w/B,yb=v=>h-22-v/mx*(h-46),ye=v=>h-22-v/emx*(h-46);
  const pts=ers.map((v,i)=>v==null?null:[x(i),ye(v)]),line=pts.filter(Boolean).map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("");
  const G=Array.from({length:B},()=>[]);postsOf(n).forEach(p=>{const g=ageD(p);if(g==null||g<0)return;const a=Math.floor(g/7);if(a<B)G[B-1-a].push(p)});
  const data=W.map((d,i)=>({l:wkLab(i,B),s:d.seen,e:d.er,n:d.n,p:G[i].slice().sort((a,b)=>interOf(n,b)-interOf(n,a)).slice(0,3).map(p=>({t:String(p.text||"Sin texto").slice(0,90),d:fd(p.date),s:seenOf(n,p),i:interOf(n,p),u:p.url||""}))}));
  return `<div class="rd-wcw" data-wk="${E(JSON.stringify(data))}" data-net="${n}" tabindex="0" aria-label="Gráfica semanal. Usa las flechas para recorrer las semanas.">
   <svg class="rd-wc" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E((n==="ig"?"Alcance":"Impresiones")+" y tasa de interacción por semana, últimas 12 semanas")}">
   <defs><linearGradient id="rdb-${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--nc);stop-opacity:.85"/><stop offset="1" style="stop-color:var(--nc);stop-opacity:.18"/></linearGradient><filter id="rdf-${n}" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="5"/></filter></defs>
   ${[.25,.5,.75,1].map(f=>`<line x1="0" x2="${w}" y1="${(h-22-f*(h-46)).toFixed(1)}" y2="${(h-22-f*(h-46)).toFixed(1)}" class="gd"/>`).join("")}
   <g class="bars">${W.map((d,i)=>`<rect data-i="${i}" x="${(x(i)-bw/2).toFixed(1)}" y="${yb(d.seen).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0,h-22-yb(d.seen)).toFixed(1)}" rx="4" fill="url(#rdb-${n})" style="animation-delay:${i*40}ms"/>`).join("")}</g>
   ${line?`<g class="lne"><path d="${line}" class="gw" filter="url(#rdf-${n})"/><path d="${line}" class="ln" pathLength="1"/>${pts.map((p,i)=>p?`<circle data-i="${i}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" class="pt"/>`:"").join("")}</g>`:""}
   <text x="0" y="${h-4}" class="ax">${E(wkLab(0,B))}</text><text x="${w}" y="${h-4}" class="ax" text-anchor="end">${E(wkLab(B-1,B))}</text></svg><i class="xh"></i></div>
   <div class="rd-lg"><button type="button" class="rd-lgb" data-s="bars" aria-pressed="true"><i class="bar"></i>${n==="ig"?"Alcance":"Impresiones"} de la semana</button><button type="button" class="rd-lgb" data-s="lne" aria-pressed="true"><i class="ln"></i>Tasa de interacción</button></div>
   <div class="rd-wkd" aria-live="polite"><p class="rd-wkh">Toca una semana para ver sus publicaciones.</p></div>`}
function dayStrip(n){const L=win(n,0,90),G=Array.from({length:7},()=>[]);L.forEach(x=>{const d=pd(x.date);if(d)G[d.getDay()].push(x)});
  const R=G.map(l=>agg(n,l)),mx=Math.max(...R.map(r=>r.er||0));if(!mx)return "";const ord=[1,2,3,4,5,6,0];
  return `<div class="rd-days">${ord.map((k,j)=>{const r=R[k],a=r.er?r.er/mx:0;return `<div class="rd-day" tabindex="0" style="--a:${(.08+a*.82).toFixed(2)};animation-delay:${j*50}ms" data-tip="${E(`<b>${DIAS[k]}</b>${r.n} ${r.n===1?"publicación":"publicaciones"} en 90 días<br>${r.er!=null?"Tasa de interacción: "+p1(r.er)+"<br>"+(n==="ig"?"Alcance":"Impresiones")+" promedio: "+nf(r.n?r.seen/r.n:0):"Sin publicaciones"}`)}"><b>${E(DIAS[k].slice(0,3))}</b><span>${r.er!=null?p1(r.er):"—"}</span><em>${r.n} ${r.n===1?"pub.":"pubs."}</em></div>`}).join("")}</div>`}
function mixBars(n){const G={};win(n,0,90).forEach(x=>{const t=typeName(x.type);if(t)(G[t]=G[t]||[]).push(x)});const R=Object.entries(G).map(([k,L])=>({k,a:agg(n,L)})).sort((a,b)=>b.a.n-a.a.n);if(!R.length)return "";
  const tot=R.reduce((s,r)=>s+r.a.n,0),mx=Math.max(...R.map(r=>r.a.er||0),.0001);
  return `<div class="rd-mix">${R.map((r,j)=>`<div class="rd-mr" tabindex="0" data-tip="${E(`<b>${r.k}</b>${r.a.n} de ${tot} publicaciones<br>Tasa de interacción: ${p1(r.a.er)}<br>${n==="ig"?"Alcance":"Impresiones"} promedio: ${nf(r.a.seen/r.a.n)}<br>Interacciones promedio: ${nf(r.a.inter/r.a.n)}`)}"><span class="k">${E(r.k)}</span><span class="b"><i style="width:${(r.a.n/tot*100).toFixed(1)}%;animation-delay:${j*80}ms"></i></span><span class="v">${Math.round(r.a.n/tot*100)} %</span><span class="e" style="--a:${((r.a.er||0)/mx).toFixed(2)}">${p1(r.a.er)}</span></div>`).join("")}<div class="rd-mh"><span></span><span>Parte de lo publicado</span><span></span><span>Interacción</span></div></div>`}
function topTable(n){const L=win(n,0,30).slice().sort((a,b)=>interOf(n,b)-interOf(n,a)).slice(0,5);if(!L.length)return "";
  const br=x=>{const m=x.m,a=[["Me gusta",m.likes],["Comentarios",m.comments],["Compartidos",m.shares]];if(n==="ig")a.push(["Guardados",m.saves]);else a.push(["Clics",m.clicks]);if(n!=="ig"&&m.reach)a.push(["Alcance",m.reach]);if(n==="ig"&&m.views)a.push(["Vistas",m.views]);return a.filter(z=>z[1]!=null)};
  return `<ol class="rd-top">${L.map((x,i)=>{const s=seenOf(n,x),e=s?interOf(n,x)/s:null;const t=String(x.text||"Sin texto").slice(0,140);
    return `<li><button type="button" class="rd-trow" aria-expanded="false"><span class="rk">${i+1}</span><div class="tx"><b>${E(t)}</b><span>${E(fd(x.date))}${typeName(x.type)?" · "+E(typeName(x.type)):""}</span></div><div class="nm"><b>${nf(s)}</b><span>${n==="ig"?"alcanzados":"impresiones"}</span></div><div class="nm"><b>${nf(interOf(n,x))}</b><span>interacciones</span></div><div class="nm hi"><b>${p1(e)}</b><span>tasa</span></div></button>
      <div class="rd-tb">${br(x).map(([l,v])=>`<div><b>${nf(v)}</b><span>${E(l)}</span></div>`).join("")}${x.url?`<a href="${E(x.url)}" target="_blank" rel="noopener">Ver publicación</a>`:""}</div></li>`}).join("")}</ol>`}
/* ---------- tasa de interacción: medidor, de qué está hecha y cómo va ---------- */
function erCard(n,W){const C=agg(n,win(n,0,30)),P=agg(n,win(n,30,60));if(C.er==null)return "";
  const ws=W.map(x=>x.er).filter(x=>x!=null),top=Math.max(C.er,P.er||0,...ws,0.0001)*1.25;
  const step=top>.2?.05:top>.08?.02:.01,mx=Math.ceil(top/step)*step,f=Math.min(1,C.er/mx),fp=P.er!=null?Math.min(1,P.er/mx):null;
  const R=78,cx=100,cy=100,a0=135,sw=270,pt=t=>{const a=(a0+sw*t)*Math.PI/180;return [(cx+R*Math.cos(a)).toFixed(1),(cy+R*Math.sin(a)).toFixed(1)]};
  const arc=t=>{const [x0,y0]=pt(0),[x1,y1]=pt(t);return `M${x0} ${y0}A${R} ${R} 0 ${sw*t>180?1:0} 1 ${x1} ${y1}`};
  const d=P.er!=null?(C.er-P.er)*100:null;
  const parts=(n==="ig"?[["Me gusta",C.likes,"#ff7aa8"],["Comentarios",C.comments,"#ffb347"],["Guardados",C.saves,"#7ee0c3"],["Compartidos",C.shares,"#8fb6ff"]]
    :[[n==="fb"?"Reacciones":"Me gusta",C.likes,"#8fb6ff"],["Comentarios",C.comments,"#ffb347"],["Compartidos",C.shares,"#7ee0c3"],["Clics",C.clicks,"#ff7aa8"]]).filter(p=>p[1]>0);
  const tot=parts.reduce((a,p)=>a+p[1],0)||1,lead=parts.slice().sort((a,b)=>b[1]-a[1])[0];
  const per100=Math.round(C.er*100),who=n==="ig"?"personas que vieron las publicaciones":"veces que aparecieron las publicaciones";
  const best=win(n,0,30).filter(x=>seenOf(n,x)>0).sort((a,b)=>interOf(n,b)/seenOf(n,b)-interOf(n,a)/seenOf(n,a))[0];
  const wl=W.map(x=>x.er);
  return `<article class="rd-er" style="--f:${f.toFixed(3)}">
    <div class="rd-erg"><svg viewBox="0 0 200 170" role="img" aria-label="${E("Tasa de interacción "+p1(C.er)+(P.er!=null?", antes "+p1(P.er):""))}">
      <defs><linearGradient id="rdeg-${n}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" style="stop-color:var(--nc);stop-opacity:.35"/><stop offset="1" style="stop-color:var(--nc)"/></linearGradient></defs>
      <path d="${arc(1)}" class="bg"/>${[0,.25,.5,.75,1].map(t=>{const a=(a0+sw*t)*Math.PI/180;return `<line x1="${(cx+(R-14)*Math.cos(a)).toFixed(1)}" y1="${(cy+(R-14)*Math.sin(a)).toFixed(1)}" x2="${(cx+(R-9)*Math.cos(a)).toFixed(1)}" y2="${(cy+(R-9)*Math.sin(a)).toFixed(1)}" class="tk"/>`}).join("")}
      <path d="${arc(1)}" class="val" stroke="url(#rdeg-${n})" pathLength="1" style="stroke-dasharray:${f.toFixed(3)} 1"/>
      ${fp!=null?(()=>{const [x,y]=pt(fp);return `<circle cx="${x}" cy="${y}" r="4.5" class="prev"><title>${E("30 días anteriores: "+p1(P.er))}</title></circle>`})():""}
      <text x="${pt(0)[0]}" y="${+pt(0)[1]+18}" class="sc" text-anchor="middle">0 %</text><text x="${pt(1)[0]}" y="${+pt(1)[1]+18}" class="sc" text-anchor="middle">${(mx*100).toFixed(0)} %</text></svg>
      <div class="rd-erv"><b>${p1(C.er)}</b>${d==null?`<span class="eq">sin mes anterior</span>`:`<span class="${Math.abs(d)<.05?"eq":d>0?"up":"dn"}">${Math.abs(d)<.05?"igual":(d>0?"▲ ":"▼ ")+Math.abs(d).toFixed(1)+" pts"}</span><em>antes ${p1(P.er)}</em>`}</div></div>
    <div class="rd-erb"><h4>Tasa de interacción</h4><p class="rd-erl">De cada 100 ${who}, ${n==="ig"?`<b>${per100}</b> ${per100===1?"interactuó":"interactuaron"}`:`hubo <b>${per100}</b> ${per100===1?"interacción":"interacciones"}`}${lead?`, la mayoría ${n==="ig"?"con":"fueron"} <b>${E(lead[0].toLowerCase())}</b> (${Math.round(lead[1]/tot*100)} %)`:""}.</p>
      ${parts.length?`<div class="rd-ers" role="img" aria-label="${E(parts.map(p=>p[0]+" "+Math.round(p[1]/tot*100)+" %").join(", "))}">${parts.map(p=>`<i style="flex:${p[1]};background:${p[2]}" data-tip="${E(`<b>${p[0]}</b>${nf(p[1])} en 30 días<br>${Math.round(p[1]/tot*100)} % de las interacciones<br>${(p[1]/(C.seen||1)*100).toFixed(2)} por cada 100 ${n==="ig"?"alcanzados":"impresiones"}`)}"></i>`).join("")}</div>
      <ul class="rd-erk">${parts.map(p=>`<li><i style="background:${p[2]}"></i><span>${E(p[0])}</span><b>${nf(p[1])}</b><em>${Math.round(p[1]/tot*100)} %</em></li>`).join("")}</ul>`:""}
      ${best?`<p class="rd-erx">La publicación con mejor tasa del mes: <b>${E(String(best.text||"Sin texto").slice(0,70))}</b> · ${p1(interOf(n,best)/seenOf(n,best))}</p>`:""}</div>
    <div class="rd-ert"><span class="rd-kl">Semana a semana</span>${spark(wl,"p").replace('class="rd-spw"','class="rd-spw big"')}<div class="rd-trx"><span>${E(wkLab(0,W.length))}</span><span>${E(wkLab(W.length-1,W.length))}</span></div></div>
    <p class="rd-kw">Se calcula como interacciones ÷ ${n==="ig"?"personas alcanzadas":"impresiones"} de las publicaciones de los últimos 30 días. Las interacciones son ${n==="ig"?"me gusta, comentarios, guardados y compartidos":"reacciones, comentarios, compartidos y clics"}.</p></article>`}
const NOSHARE={ig:"Instagram no comparte clics por publicación.",fb:"Facebook no comparte cuántas veces guardan una publicación.",li:"LinkedIn no comparte las apariciones en búsquedas ni los guardados.",tt:""};
function emptyHTML(c,n){const N=NET[n];
  return `<div class="rd-empty"><span class="rd-chip"><i class="gl" style="background-image:${N.gr}"></i>${LOGO[n]}</span>
    <div><h2>${E(N.name)} no tiene datos para ${E(c.name)}</h2><p>${n==="tt"?"TikTok todavía no está conectado a Brandloop. Cuando se conecte, aquí aparecerán sus seguidores, vistas, interacciones y videos.":`Brandloop aún no ha guardado métricas de ${E(N.name)} para esta marca. Aparecen aquí en cuanto la cuenta esté conectada y corra la primera lectura automática.`}</p>
    ${S.canWrite?`<button class="rd-btn" data-act="view" data-v="conexiones">Ver conexiones</button>`:""}</div></div>`}
/* ---------- resumen general: lo más importante de la red elegida ---------- */
function bestOf(n,keyFn){const G={};win(n,0,90).forEach(x=>{const k=keyFn(x);if(k==null||k==="")return;(G[k]=G[k]||[]).push(x)});
  const R=Object.entries(G).filter(([,L])=>L.length>=2).map(([k,L])=>[k,agg(n,L).er]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]);return R.length>=2?R[0]:null}
/* cápsula de neón del pin de Lu (22 dic): la luz llena la cápsula hasta este mes y la raya marca el mes anterior.
   Solo sale cuando hay los dos números reales para comparar. */
/* siempre sale: si falta el mes anterior se muestra solo el actual (cápsula llena, sin raya); nada inventado */
const capOk=m=>Array.isArray(m);
function capHTML(m,l){if(!capOk(m))return "";const a=has(m[0])?Math.max(0,+m[0]):0,b=has(m[1])?Math.max(0,+m[1]):null,mx=Math.max(a,b||0),f=mx>0?Math.max(.06,a/mx):.04,pv=b!=null&&mx>0?b/mx:null;
  return `<span class="nx-cap" role="img" aria-label="${E(l)}${pv!=null?": este mes contra el mes anterior":""}" style="--f:${f.toFixed(3)}${pv!=null?";--pv:"+pv.toFixed(3):""}"><i class="fl"></i>${pv!=null?'<i class="pv"></i>':""}<i class="kb"></i></span>`}
function sumHTML(c,n){const N=NET[n];if(!hasData(n))return emptyHTML(c,n);
  const s=sumOf(n)||{},C=agg(n,win(n,0,30)),P=agg(n,win(n,30,60)),fol=has(s.followers)?+s.followers:null;
  const last=lastSync(n),old=last&&Date.now()-last>2*DAY,handle=n==="ig"?(O().find(x=>x.id==="sum_ig")||{}).text:"";
  const seenW=n==="ig"?"alcance":"impresiones",seenL=n==="ig"?"Alcance de publicaciones":"Impresiones de publicaciones";
  const big=[
    ["Seguidores",nf(fol),has(s.newF30)?`<span class="rd-d up">+${nf(s.newF30-(+s.lostF30||0))} netos en 30 días</span>`:"",[fol,fol!=null&&has(s.newF30)?fol-(s.newF30-(+s.lostF30||0)):null]],
    seenOk(n)?[seenL,nk(C.seen),delta(C.seen,P.seen),[C.seen,P.seen]]:["Interacciones del mes",nf(C.inter),delta(C.inter,P.inter),[C.inter,P.inter]],
    C.er!=null?["Tasa de interacción",p1(C.er),delta(C.er,P.er,"pts"),[C.er,P.er]]:["Interacciones por publicación",C.n?nf(C.inter/C.n):"—",P.n&&C.n?delta(C.inter/C.n,P.inter/P.n):"",[C.n?C.inter/C.n:null,P.n?P.inter/P.n:null]],
    ["Publicaciones del mes",nf(C.n),delta(C.n,P.n),[C.n,P.n]]];
  const B=[];
  if(P.seen>0&&C.n&&seenOk(n)){const d=(C.seen-P.seen)/P.seen;B.push([d>=0?"up":"dn",`${n==="ig"?"El alcance de las publicaciones "+(d>=0?"subió":"bajó"):"Las impresiones de las publicaciones "+(d>=0?"subieron":"bajaron")} ${Math.round(Math.abs(d)*100)} % frente a los 30 días anteriores: ${nk(C.seen)} contra ${nk(P.seen)}.`])}
  else if(C.n&&seenOk(n))B.push(["eq",`Las ${C.n} publicaciones del mes sumaron ${nk(C.seen)} de ${seenW}.`]);
  else if(C.n)B.push(["eq",`Las ${C.n} publicaciones del mes sumaron ${nf(C.inter)} ${C.inter===1?"interacción":"interacciones"}.`]);
  if(C.er!=null){const d=P.er!=null?(C.er-P.er)*100:null;B.push([d==null?"eq":d>=0?"up":"dn",`${n==="ig"?"De cada 100 personas que vieron las publicaciones":"De cada 100 veces que aparecieron las publicaciones"}, hubo ${(C.er*100).toFixed(1)} interacciones${d==null||Math.abs(d)<.05?".":`, ${Math.abs(d).toFixed(1)} puntos ${d>0?"más":"menos"} que el mes anterior.`}`])}
  if(has(s.newF30)){const net=s.newF30-(+s.lostF30||0);B.push([net>0?"up":net<0?"dn":"eq",`La comunidad ${net>=0?"ganó":"perdió"} ${nf(Math.abs(net))} ${Math.abs(net)===1?"seguidor":"seguidores"} netos en 30 días${fol&&fol-net>0?` (${p1(net/(fol-net))})`:""}.`])}
  else if(fol&&C.n&&seenOk(n)){const r=(C.reach||C.seen)/C.n;B.push(["eq",`Cada publicación llega en promedio al ${p1(r/fol)} de los seguidores.`])}
  const bf=bestOf(n,x=>typeName(x.type)),bd=bestOf(n,x=>{const d=pd(x.date);return d?d.getDay():null});
  if(bf||bd)B.push(["star",`Lo que mejor funciona${bf?`: ${bf[0].toLowerCase()} (${p1(bf[1])} de interacción)`:""}${bf&&bd?" y":""}${bd?`${bf?"":":"} publicar los ${DIAS[+bd[0]].toLowerCase()}`:""}.`]);
  if(P.n&&C.n<P.n)B.push(["dn",`Se publicó menos: ${C.n} publicaciones contra ${P.n} el mes anterior.`]);
  const ico={up:"▲",dn:"▼",eq:"●",star:"★"};
  return `<div class="rd-sum">
    <div class="rd-sh"><span class="rd-chip"><i class="gl" style="background-image:${N.gr}"></i>${LOGO[n]}</span><div class="rd-hid"><h2>${E(N.name)}</h2><span>${handle?"@"+E(handle)+" · ":""}${E(c.name)}</span></div>
      <div class="rd-src ${old?"old":""}"><i></i>${last?`Última lectura ${E(fts(last))}`:"Sin fecha de lectura"}${old?" · sin actualizar desde entonces":""}</div></div>
    <div class="rd-big">${big.map(([l,v,d,m],i)=>`<div class="rd-bg${capOk(m)?" nx":""}" style="animation-delay:${80+i*60}ms"><span>${E(l)}</span><b>${v}</b>${d||""}${capHTML(m,l)}</div>`).join("")}</div>
    ${B.length?`<div class="rd-imp"><h3>Lo más importante</h3><ul>${B.slice(0,4).map(([t,x],i)=>`<li class="${t}" style="animation-delay:${260+i*70}ms"><i aria-hidden="true">${ico[t]}</i><span>${E(x)}</span></li>`).join("")}</ul></div>`:""}</div>`}
/* ---------- todas las redes de un vistazo ---------- */
function allHTML(n){const R=ORDER.map(k=>{const s=sumOf(k)||{},C=agg(k,win(k,0,30));return {k,ok:hasData(k),s,C}});
  const best=R.filter(r=>r.ok&&r.C.er!=null&&r.C.n>=2).sort((a,b)=>b.C.er-a.C.er)[0];
  return `<section class="rd-all" aria-label="Todas las redes"><div class="rd-ah"><h3>Todas las redes</h3><p>Últimos 30 días. Toca una red para verla en detalle.</p></div><div class="rd-ag">${R.map(r=>{const N=NET[r.k];
    return `<button type="button" class="rd-ac" data-act="rdNet" data-v="${r.k}" aria-pressed="${r.k===n}" style="--c:${N.hi}"><span class="t"><span class="rd-chip sm"><i class="gl" style="background-image:${N.gr}"></i>${LOGO[r.k]}</span><b>${E(N.name)}</b>${best&&best.k===r.k?`<em>Mejor respuesta</em>`:""}</span>
      ${r.ok?`<span class="f"><span>Seguidores</span><b>${nf(r.s.followers)}</b></span>${seenOk(r.k)?`<span class="f"><span>${r.k==="ig"?"Alcance":"Impresiones"}</span><b>${nk(r.C.seen)}</b></span>`:`<span class="f"><span>Interacciones</span><b>${nf(r.C.inter)}</b></span>`}${r.C.er!=null?`<span class="f"><span>Interacción</span><b>${p1(r.C.er)}</b></span>`:`<span class="f"><span>Por publicación</span><b>${r.C.n?nf(r.C.inter/r.C.n):"—"}</b></span>`}<span class="f"><span>Publicaciones</span><b>${nf(r.C.n)}</b></span>`
        :`<span class="na">${r.k==="tt"?"No está conectado":"Sin datos todavía"}</span>`}</button>`}).join("")}</div></section>`}
/* ---------- detalle ---------- */
function outHTML(c,n){if(!hasData(n))return "";
  const s=sumOf(n)||{},K=kpis(n,s);
  const wc=weekChart(n,K.W),ds=dayStrip(n),mx=mixBars(n),tt=topTable(n);
  return `<div class="rd-dh"><h2>Detalle de ${E(NET[n].name)}</h2><button type="button" class="rd-exp" data-act="rdExplain" aria-pressed="${expOn()}"><span class="sw"><i></i></span>Explicar cada dato</button></div>
   ${group("Audiencia",K.aud,0)}${group("Alcance",K.alc,4)}${group("Interacción",K.int.filter(t=>t.l!=="Tasa de interacción"),8,erCard(n,K.W))}${group("Publicación",K.pub,14)}
   ${wc?`<section class="rd-cock rd-pn"><div class="rd-ph"><h3>Semana a semana</h3><p>Últimas 12 semanas. Pasa el cursor o toca una semana para ver el detalle.</p></div>${wc}</section>`:""}
   ${ds||mx?`<div class="rd-two">${ds?`<section class="rd-cock rd-pn"><div class="rd-ph"><h3>Interacción por día</h3><p>Últimos 90 días. Más brillo, mejor respuesta.</p></div>${ds}</section>`:""}${mx?`<section class="rd-cock rd-pn"><div class="rd-ph"><h3>Mezcla de formatos</h3><p>Últimos 90 días.</p></div>${mx}</section>`:""}</div>`:""}
   ${tt?`<section class="rd-cock rd-pn"><div class="rd-ph"><h3>Las 5 publicaciones con más interacción</h3><p>Últimos 30 días.</p></div>${tt}</section>`:""}
   <p class="rd-foot">${E(NOSHARE[n]||"")} Contenido sin pauta; para ver qué temas y textos funcionan, abre <button class="lnk" data-act="view" data-v="organic">Resultados en redes</button>.</p>`}
/* ---------- guía para cambiar de red ----------
   · debajo de la rueda: flechas con el nombre de la red de arriba y de abajo, y puntos que muestran en cuál vas
   · las primeras veces: una mano que arrastra la rueda, y la rueda gira con ella */
function navHTML(cur){const P=ORDER[cur-1],N=ORDER[cur+1];
  const btn=(k,dir)=>`<button type="button" class="rd-nb" data-act="rdStep" data-v="${dir}" ${k?"":"disabled"} aria-label="${k?(dir<0?"Red de arriba: ":"Red de abajo: ")+NET[k].name:(dir<0?"No hay más redes arriba":"No hay más redes abajo")}"><span class="ar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${dir<0?"M6 15l6-6 6 6":"M6 9l6 6 6-6"}"/></svg></span>${k?`<span class="nm"><em>${dir<0?"Arriba":"Abajo"}</em>${E(NET[k].name)}</span>`:`<span class="nm"><em>${dir<0?"Arriba":"Abajo"}</em>No hay más</span>`}</button>`;
  return `${btn(P,-1)}<div class="rd-dots" aria-hidden="true">${ORDER.map((k,i)=>`<i class="${i===cur?"on":""}" style="--c:${NET[k].hi}"></i>`).join("")}</div>${btn(N,1)}`}
/* lista de redes junto al círculo: siempre a la vista, la activa con su rayo hacia el círculo */
function railHTML(cur){return `<div class="rd-rail" id="rd-rail"><span class="rd-rl">Elige una red</span>${ORDER.map((k,i)=>{const s=sumOf(k),ok=hasData(k);
  return `<button type="button" class="rd-ri${i===cur?" on":""}" data-act="rdNet" data-v="${k}" aria-pressed="${i===cur}" style="--c:${NET[k].hi}"><span class="rd-chip xs"><i class="gl" style="background-image:${NET[k].gr}"></i>${LOGO[k]}</span><span class="tx"><b>${E(NET[k].name)}</b><em>${ok?(s&&has(s.followers)?nf(s.followers)+" seguidores":"Con datos"):k==="tt"?"No conectado":"Sin datos"}</em></span><span class="ray" aria-hidden="true"></span></button>`}).join("")}</div>`}
function railPos(){const el=document.querySelector(".rd-pick .bl-dial"),rl=document.getElementById("rd-rail");if(!el||!rl)return;if(!el.dataset.ready)return setTimeout(railPos,120);
  const d=el.querySelector(".disc");rl.style.top=(d.offsetTop+d.offsetHeight/2)+"px";rl.style.width=Math.max(150,d.offsetLeft-22)+"px";rl.classList.add("ok")}
addEventListener("resize",()=>setTimeout(railPos,60));
function paintNav(){const rl=document.getElementById("rd-rail"),dl=document.querySelector(".rd-pick .bl-dial");if(rl&&dl){const i=+dl.dataset.cur;rl.querySelectorAll(".rd-ri").forEach((b,j)=>{b.classList.toggle("on",j===i);b.setAttribute("aria-pressed",j===i)})}const el=document.querySelector(".rd-pick .bl-dial"),nv=document.getElementById("rd-dnav"),pk=document.querySelector(".rd-lay");if(!el)return;const i=+el.dataset.cur;if(nv)nv.innerHTML=navHTML(i);if(pk&&ORDER[i])pk.style.setProperty("--hue",NET[ORDER[i]].col)}
const coachOn=()=>+(ls("bl-rd-coach")||0)<3;
function coachHTML(){if(!coachOn())return "";
  return `<div class="rd-coach" id="rd-coach" role="note"><div class="rd-hand" aria-hidden="true"><i class="tr"></i><svg viewBox="0 0 32 32"><path d="M12.5 15V6.5a2 2 0 0 1 4 0V14l1-.2a2 2 0 0 1 2.3 1.6l.1.6 1.1-.2a2 2 0 0 1 2.3 1.6l.1.5.6-.1a2 2 0 0 1 2.3 1.7l.4 3.2a8 8 0 0 1-2 6.3l-.7.8H14.2l-4.6-5.4a2.2 2.2 0 0 1 3-3.1l-.1-2.3z" fill="#fff" stroke="#0b0d12" stroke-width="1.4" stroke-linejoin="round"/></svg></div>
    <div class="rd-ct"><b>Desliza hacia abajo para pasar a la siguiente red</b><span>Y hacia arriba para volver. Funciona sobre la lista o sobre el círculo; la red que señala la flecha naranja es la que ves.</span><button type="button" class="rd-ok" data-act="rdCoach">Entendido</button></div></div>`}
function coachRun(){const co=document.getElementById("rd-coach"),el=document.querySelector(".rd-pick .bl-dial");if(!co||!el)return;if(!el.dataset.ready)return setTimeout(coachRun,200);
  ls("bl-rd-coach",String(+(ls("bl-rd-coach")||0)+1));if(RM())return;
  const ring=el.querySelector(".ring"),cur=+el.dataset.cur,dir=cur<ORDER.length-1?1:-1;co.classList.toggle("down",dir>0);
  const loop=()=>{if(!co.isConnected||co.classList.contains("off")||+el.dataset.cur!==cur){clearInterval(S.rdCo);return}
    setTimeout(()=>{if(co.isConnected&&!co.classList.contains("off"))ring.style.transform=`rotate(${(cur+dir*.75)*21}deg)`},450);
    setTimeout(()=>{if(+el.dataset.cur===cur)ring.style.transform=`rotate(${cur*21}deg)`},1650)};
  clearInterval(S.rdCo);loop();S.rdCo=setInterval(loop,3000)}
function coachOff(){const co=document.getElementById("rd-coach");clearInterval(S.rdCo);if(co){co.classList.add("off");setTimeout(()=>co.remove(),400)}ls("bl-rd-coach","9")}
/* ---------- vista ---------- */
window.viewRedes=function(c){
  const fresh=!document.querySelector(".rd-wrap");if(fresh||S.rdCid!==S.cid){S.rdCid=S.cid;S.rdT0=Date.now();S.rdUntil=Date.now()+(RM()?150:1500);tick()}
  if(fresh)setTimeout(coachRun,500);setTimeout(railPos,40);
  const n=curNet(),cur=ORDER.indexOf(n),ld=loading();if(!ld)setTimeout(()=>{S.rdShown=S.cid+":"+n},0);
  const st=ld?"load":S.rdShown===S.cid+":"+n?"done":"ok";
  return `<div class="rd-wrap"><section class="greet"><div class="hello"><h1>Métricas por red</h1><p class="sub">Lo más importante de ${E(c.name)} en cada red, y el detalle de cada número.</p></div></section>
   <div class="rd-lay" style="--hue:${NET[n].col};--nc:${NET[n].hi}">
     <div class="rd-pick"><div class="rd-dwrap">${dialHTML("red",cur)}${railHTML(cur)}${coachHTML()}</div>
       <p class="rd-howto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5"/></svg>Desliza hacia abajo para ver la siguiente red y hacia arriba para volver, o toca el nombre de una red.</p></div>
     <div class="rd-main"><div id="rd-sum" class="rd-sumw" data-st="${st}">${ld?loaderHTML(n):sumHTML(c,n)}</div>
       <div id="rd-out" class="rd-out${expOn()?" exp":""}" style="--nc:${NET[n].hi}" data-st="${st}">${ld?"":outHTML(c,n)}</div>
       <div id="rd-all">${allHTML(n)}</div></div></div></div></div>`};
/* ---------- interacción: gesto para cambiar de red y gráficas que responden ---------- */
if(!window.__rdInter){window.__rdInter=1;
  /* deslizar: hacia abajo pasa a la siguiente red, hacia arriba vuelve; sobre la lista o sobre el círculo */
  let G=null;const STEP=44;
  const dialEl=()=>document.querySelector(".rd-pick .bl-dial");
  /* sin capturar el puntero al tocar: así un toque en una red de la lista sigue siendo un clic sobre esa red */
  document.addEventListener("pointerdown",e=>{const w=e.target.closest&&e.target.closest(".rd-dwrap");if(!w||e.button>0||e.target.closest(".rd-ct"))return;const el=dialEl();if(!el)return;
    e.stopPropagation();G={y:e.clientY,c:+el.dataset.cur,moved:false,id:e.pointerId,w}},true);
  document.addEventListener("pointermove",e=>{if(!G||e.pointerId!==G.id)return;const dy=e.clientY-G.y;
    if(!G.moved&&Math.abs(dy)>8){G.moved=true;G.w.classList.add("drag");try{G.w.setPointerCapture(e.pointerId)}catch(_){}}
    if(!G.moved)return;e.stopPropagation();e.preventDefault();const el=dialEl();if(!el)return;const t=Math.max(0,Math.min(ORDER.length-1,G.c+Math.round(dy/STEP)));if(t!==+el.dataset.cur)dialSet(el,t)},true);
  const end=e=>{if(!G)return;G.w.classList.remove("drag");if(G.moved){const w=G.w;w.dataset.noclick="1";setTimeout(()=>delete w.dataset.noclick,80)}G=null};
  document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true);
  document.addEventListener("click",e=>{const w=e.target.closest&&e.target.closest(".rd-dwrap");if(w&&w.dataset.noclick){e.stopPropagation();e.preventDefault()}},true);
  /* rueda del mouse o dos dedos en el trackpad: un gesto = una red */
  let W={acc:0,done:false,t:0};
  document.addEventListener("wheel",e=>{const w=e.target.closest&&e.target.closest(".rd-dwrap");if(!w)return;e.preventDefault();e.stopPropagation();const el=dialEl();if(!el)return;
    const n=Date.now();if(n-W.t>220){W.acc=0;W.done=false}W.t=n;if(W.done)return;
    const dy=e.deltaMode===1?e.deltaY*16:e.deltaY;W.acc+=dy;if(Math.abs(W.acc)<40)return;W.done=true;dialSet(el,+el.dataset.cur+(W.acc>0?1:-1))},{capture:true,passive:false});
  /* teclado: flechas sobre la lista */
  document.addEventListener("keydown",e=>{const w=e.target.closest&&e.target.closest(".rd-dwrap");if(!w||e.target.closest(".bl-dial"))return;const d=e.key==="ArrowDown"?1:e.key==="ArrowUp"?-1:0;if(!d)return;e.preventDefault();const el=dialEl();if(!el)return;dialSet(el,+el.dataset.cur+d);const b=w.querySelectorAll(".rd-ri")[+el.dataset.cur];if(b)b.focus()});
  /* globo de detalle */
  let tip=null;const tipEl=()=>{if(!tip||!tip.isConnected){tip=document.createElement("div");tip.className="rd-tip";tip.setAttribute("role","tooltip");document.body.append(tip)}return tip};
  const showTip=(html,x,y)=>{const t=tipEl();t.innerHTML=html;t.classList.add("on");const r=t.getBoundingClientRect();let L=x+16,T=y-r.height-12;if(L+r.width>innerWidth-8)L=x-r.width-16;if(T<8)T=y+18;t.style.left=Math.max(8,L)+"px";t.style.top=T+"px"};
  const hideTip=()=>{if(tip)tip.classList.remove("on")};
  const wkData=w=>{if(!w._d)try{w._d=JSON.parse(w.dataset.wk)}catch(_){w._d=[]}return w._d};
  const wkTip=(w,i)=>{const d=wkData(w)[i];if(!d)return "";const ig=w.dataset.net==="ig";return `<b>Semana del ${E(d.l)}</b><span class="r"><i class="sq"></i>${ig?"Alcance":"Impresiones"}<em>${nf(d.s)}</em></span><span class="r"><i class="li"></i>Tasa de interacción<em>${p1(d.e)}</em></span><span class="r"><i class="no"></i>Publicaciones<em>${d.n}</em></span>`};
  const wkMark=(w,i)=>{w.querySelectorAll("[data-i]").forEach(z=>z.classList.toggle("hl",+z.dataset.i===i));const B=wkData(w).length,xh=w.querySelector(".xh");if(xh){xh.style.left=((i+.5)/B*100)+"%";xh.classList.toggle("on",i>=0)}};
  const wkIdx=(w,x)=>{const r=w.getBoundingClientRect(),B=wkData(w).length;return Math.max(0,Math.min(B-1,Math.floor((x-r.left)/r.width*B)))};
  const wkPin=(w,i)=>{const box=w.parentElement.querySelector(".rd-wkd");if(!box)return;if(+w.dataset.pin===i){delete w.dataset.pin;box.innerHTML=`<p class="rd-wkh">Toca una semana para ver sus publicaciones.</p>`;w.classList.remove("pinned");return}
    w.dataset.pin=i;w.classList.add("pinned");const d=wkData(w)[i],ig=w.dataset.net==="ig";
    box.innerHTML=`<div class="rd-wkb"><div class="h"><b>Semana del ${E(d.l)}</b><span>${d.n} ${d.n===1?"publicación":"publicaciones"} · ${nf(d.s)} ${ig?"alcanzados":"impresiones"} · ${p1(d.e)} de interacción</span></div>${d.p.length?`<ul>${d.p.map(p=>`<li><span class="t">${p.u?`<a href="${E(p.u)}" target="_blank" rel="noopener">${E(p.t)}</a>`:E(p.t)}<em>${E(p.d)}</em></span><span class="v"><b>${nf(p.s)}</b><em>${ig?"alcanzados":"impresiones"}</em></span><span class="v"><b>${nf(p.i)}</b><em>interacciones</em></span></li>`).join("")}</ul>`:`<p class="rd-wkh">No hubo publicaciones esa semana.</p>`}</div>`};
  document.addEventListener("pointermove",e=>{const t=e.target.closest&&e.target;if(!t)return;
    const w=t.closest(".rd-wcw");if(w){const i=wkIdx(w,e.clientX);wkMark(w,i);showTip(wkTip(w,i),e.clientX,e.clientY);return}
    const sp=t.closest(".rd-spw");if(sp){let P;try{P=JSON.parse(sp.dataset.sp)}catch(_){return}const r=sp.getBoundingClientRect(),i=Math.max(0,Math.min(P.length-1,Math.round((e.clientX-r.left)/r.width*(P.length-1)))),m=sp.querySelector(".mk");m.style.left=P[i][0]+"%";m.style.top=P[i][1]+"%";m.classList.add("on");showTip(`<b>Semana del ${E(P[i][2])}</b><span class="r">${E(P[i][3])}</span>`,e.clientX,e.clientY);return}
    const d=t.closest("[data-tip]");if(d&&d.closest(".rd-wrap")){showTip(d.dataset.tip,e.clientX,e.clientY);return}
    hideTip();document.querySelectorAll(".rd-wcw .xh.on").forEach(x=>{const w=x.closest(".rd-wcw");if(w.dataset.pin==null){x.classList.remove("on");w.querySelectorAll(".hl").forEach(z=>z.classList.remove("hl"))}else wkMark(w,+w.dataset.pin)});document.querySelectorAll(".rd-spw .mk.on").forEach(m=>m.classList.remove("on"))});
  document.addEventListener("scroll",hideTip,true);
  document.addEventListener("focusin",e=>{const d=e.target.closest&&e.target.closest("[data-tip]");if(d&&d.closest(".rd-wrap")){const r=d.getBoundingClientRect();showTip(d.dataset.tip,r.left+r.width/2,r.top)}});
  document.addEventListener("focusout",hideTip);
  document.addEventListener("click",e=>{const t=e.target.closest&&e.target;if(!t)return;
    const w=t.closest(".rd-wcw");if(w){wkPin(w,wkIdx(w,e.clientX));wkMark(w,+(w.dataset.pin??-1));return}
    const lg=t.closest(".rd-lgb");if(lg){const on=lg.getAttribute("aria-pressed")!=="true";lg.setAttribute("aria-pressed",on);const ww=lg.closest(".rd-pn").querySelector(".rd-wcw");if(ww)ww.classList.toggle("no-"+lg.dataset.s,!on);return}
    const tr=t.closest(".rd-trow");if(tr){const li=tr.closest("li"),op=!li.classList.contains("open");li.classList.toggle("open",op);tr.setAttribute("aria-expanded",op)}});
  document.addEventListener("keydown",e=>{const w=e.target.closest&&e.target.closest(".rd-wcw");if(!w)return;const B=wkData(w).length;let i=w.dataset.pin!=null?+w.dataset.pin:-1;
    if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();i=Math.max(0,Math.min(B-1,i+(e.key==="ArrowRight"?1:-1)));if(i<0)i=0;delete w.dataset.pin;wkPin(w,i);wkMark(w,i)}});
}

/* ---------- menú: Social Media → Métricas por red, antes de Resultados en redes ---------- */
try{[...(typeof GROUPS_ALL!=="undefined"?GROUPS_ALL:[]),...(typeof CLIENT_GROUPS!=="undefined"?CLIENT_GROUPS:[])].forEach(g=>{if(g[0]!=="social"||g[3].some(x=>x[0]==="redes"))return;const i=g[3].findIndex(x=>x[0]==="organic");g[3].splice(i<0?g[3].length:i,0,["redes","Métricas por red"])})}catch(e){console.warn("menú redes",e)}
document.head.insertAdjacentHTML("beforeend",`<style id="rd-css">
.rd-wrap{--ck:#07090d;--ck2:rgba(255,255,255,.045);--ckl:rgba(255,255,255,.08);--ckt:#eef0f4;--ckm:#8d94a1;display:flex;flex-direction:column;gap:20px}
.rd-wrap .greet{align-items:center}
.rd-exp{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 16px 0 10px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:600 14px var(--body);cursor:pointer}
.rd-exp .sw{width:38px;height:22px;border-radius:999px;background:var(--line);position:relative;transition:background 240ms cubic-bezier(.4,0,.2,1)}
.rd-exp .sw i{position:absolute;left:3px;top:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform 260ms cubic-bezier(.4,0,.2,1)}
.rd-exp[aria-pressed="true"] .sw{background:var(--accent)}.rd-exp[aria-pressed="true"] .sw i{transform:translateX(16px)}
.rd-exp:focus-visible,.rd-ac:focus-visible,.rd-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.rd-lay{display:grid;grid-template-columns:minmax(320px,420px) minmax(0,1fr);gap:20px;align-items:start}
.rd-pick{position:sticky;top:16px;display:grid;gap:10px;align-content:start;min-width:0;padding:10px 10px 14px;border-radius:30px;background:var(--ck);color:var(--ckt);overflow:hidden;isolation:isolate;box-shadow:0 24px 60px rgba(0,0,0,.25)}
.rd-pick::before,.rd-sumw::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(70% 55% at 100% 40%,color-mix(in srgb,var(--hue) 34%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/26px 100%;transition:background 600ms}
.rd-sumw::before{background:radial-gradient(50% 70% at 0% 0%,color-mix(in srgb,var(--nc) 22%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/26px 100%}
.rd-main{display:flex;flex-direction:column;gap:16px;min-width:0}
.rd-er{display:grid;grid-template-columns:220px minmax(0,1.3fr) minmax(0,1fr);gap:20px;align-items:center;padding:20px;border-radius:24px;background:radial-gradient(90% 120% at 0% 0%,color-mix(in srgb,var(--nc) 20%,var(--ck)),var(--ck) 65%);color:var(--ckt);position:relative;overflow:hidden;isolation:isolate;box-shadow:0 14px 40px rgba(0,0,0,.16);border:1px solid color-mix(in srgb,var(--nc) 30%,var(--ckl))}
.rd-out[data-st="ok"] .rd-er{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-erg{position:relative}
.rd-erg svg{width:100%;height:auto;display:block;overflow:visible}
.rd-erg .bg{fill:none;stroke:rgba(255,255,255,.08);stroke-width:14;stroke-linecap:round}
.rd-erg .val{fill:none;stroke-width:14;stroke-linecap:round;filter:drop-shadow(0 0 8px var(--nc));animation:rderg 1200ms 150ms cubic-bezier(.23,1,.32,1) both}
@keyframes rderg{from{stroke-dasharray:0 1}}
.rd-erg .tk{stroke:rgba(255,255,255,.25);stroke-width:1.5}
.rd-erg .prev{fill:var(--ck);stroke:#fff;stroke-width:2}
.rd-erg .sc{fill:var(--ckm);font:11px var(--body)}
.rd-erv{position:absolute;left:0;right:0;top:36%;display:grid;justify-items:center;gap:2px;text-align:center}
.rd-erv b{font:700 34px/1 var(--display);letter-spacing:-.02em;color:#fff;text-shadow:0 0 24px color-mix(in srgb,var(--nc) 50%,transparent);font-variant-numeric:tabular-nums}
.rd-erv span{font-size:12.5px;font-weight:700}.rd-erv span.up{color:#3ddc84}.rd-erv span.dn{color:#ff6b6b}.rd-erv span.eq{color:var(--ckm)}
.rd-erv em{font-style:normal;font-size:11.5px;color:var(--ckm)}
.rd-erb{display:grid;gap:10px;min-width:0}
.rd-erb h4{margin:0;font-size:17px;color:#fff}
.rd-erl{margin:0;font-size:14.5px;line-height:1.5;color:#d8dce3}.rd-erl b{color:#fff}
.rd-ers{display:flex;height:12px;border-radius:999px;overflow:hidden;gap:2px;background:rgba(255,255,255,.05)}
.rd-ers i{min-width:4px;cursor:pointer;transform-origin:left;animation:rdbar 900ms cubic-bezier(.23,1,.32,1) both;transition:filter 200ms}.rd-ers i:hover{filter:brightness(1.3)}
.rd-erk{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px}
.rd-erk li{display:flex;align-items:center;gap:8px;font-size:13px;color:#c3c8d1}.rd-erk li i{width:9px;height:9px;border-radius:3px;flex:none}.rd-erk li b{margin-left:auto;color:#fff;font-variant-numeric:tabular-nums}.rd-erk li em{font-style:normal;color:var(--ckm);width:36px;text-align:right;font-variant-numeric:tabular-nums}
.rd-erx{margin:0;font-size:12.5px;color:var(--ckm);line-height:1.45}.rd-erx b{color:#e3e6ec;font-weight:600}
.rd-ert{display:grid;gap:6px;min-width:0}
.rd-spw.big .rd-sp{height:90px}
.rd-trx{display:flex;justify-content:space-between;font-size:11.5px;color:var(--ckm)}
.rd-er .rd-kw{grid-column:1/-1;margin:0}
@media (max-width:1180px){.rd-er{grid-template-columns:200px minmax(0,1fr)}.rd-ert{grid-column:1/-1}}
@media (max-width:640px){.rd-er{grid-template-columns:minmax(0,1fr)}.rd-erg{max-width:240px;justify-self:center;width:100%}}
.rd-dwrap{position:relative;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}
.rd-dwrap.drag{cursor:grabbing}.rd-dwrap.drag .rd-ri{transition:none}
.rd-tip{position:fixed;z-index:200;pointer-events:none;min-width:170px;max-width:280px;padding:10px 12px;border-radius:14px;background:rgba(14,16,22,.94);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 40px rgba(0,0,0,.45);color:#e8ebf0;font:13px/1.45 var(--body);opacity:0;transform:translateY(4px);transition:opacity 160ms ease-out,transform 160ms ease-out;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.rd-tip.on{opacity:1;transform:none}
.rd-tip b{display:block;margin-bottom:4px;color:#fff;font-size:13.5px}
.rd-tip .r{display:flex;align-items:center;gap:8px}.rd-tip .r em{margin-left:auto;font-style:normal;font-weight:700;color:#fff;font-variant-numeric:tabular-nums;padding-left:12px}
.rd-tip i{width:9px;height:9px;border-radius:2px;flex:none}.rd-tip .sq{background:#4d9bff}.rd-tip .li{height:2px;width:12px;background:#fff}.rd-tip .no{border-radius:50%;background:#8d94a1}
.rd-wcw{position:relative;cursor:crosshair;outline-offset:4px}
.rd-wcw:focus-visible{outline:2px solid var(--accent)}
.rd-wcw .xh{position:absolute;top:0;bottom:22px;width:2px;margin-left:-1px;background:linear-gradient(transparent,rgba(255,255,255,.5),transparent);opacity:0;pointer-events:none;transition:left 120ms ease-out,opacity 160ms}
.rd-wcw .xh.on{opacity:1}
.rd-wc .bars rect{transform-box:fill-box;transform-origin:50% 100%;animation:rdgrow 700ms cubic-bezier(.23,1,.32,1) both;transition:opacity 200ms,filter 200ms}
.rd-wcw:hover .bars rect:not(.hl),.rd-wcw.pinned .bars rect:not(.hl){opacity:.45}
.rd-wc .bars rect.hl{filter:drop-shadow(0 0 10px var(--nc)) brightness(1.25)}
.rd-wc .ln{stroke-dasharray:1;stroke-dashoffset:1;animation:rddraw 1100ms 250ms cubic-bezier(.45,0,.55,1) forwards}
.rd-wc .pt{transition:r 200ms}.rd-wc .pt.hl{r:6;fill:var(--nc)}
.rd-wc .bars,.rd-wc .lne{transition:opacity 300ms}.rd-wcw.no-bars .bars,.rd-wcw.no-lne .lne{opacity:0}
@keyframes rdgrow{from{transform:scaleY(0)}}
@keyframes rddraw{to{stroke-dashoffset:0}}
.rd-lgb{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--ckl);background:rgba(255,255,255,.04);color:#c3c8d1;font:500 12.5px var(--body);cursor:pointer;transition:opacity 200ms,background 200ms}
.rd-lgb[aria-pressed="false"]{opacity:.45;text-decoration:line-through}
.rd-lgb:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.rd-wkd{min-height:24px}
.rd-wkh{margin:0;font-size:12.5px;color:var(--ckm)}
.rd-wkb{padding:14px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid color-mix(in srgb,var(--nc) 40%,var(--ckl));animation:blup 420ms cubic-bezier(.23,1,.32,1) both}
.rd-wkb .h{display:grid;gap:2px;margin-bottom:8px}.rd-wkb .h b{color:#fff}.rd-wkb .h span{font-size:12.5px;color:var(--ckm)}
.rd-wkb ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.rd-wkb li{display:grid;grid-template-columns:minmax(0,1fr) 90px 90px;gap:10px;align-items:center;font-size:13px}
.rd-wkb .t{display:grid;min-width:0}.rd-wkb .t a,.rd-wkb .t{color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rd-wkb .t em,.rd-wkb .v em{font-style:normal;font-size:11.5px;color:var(--ckm)}
.rd-wkb .v{display:grid;text-align:right}.rd-wkb .v b{color:#fff;font-variant-numeric:tabular-nums}
.rd-spw{position:relative;cursor:crosshair}
.rd-spw .mk{position:absolute;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px color-mix(in srgb,var(--nc) 50%,transparent),0 0 10px var(--nc);opacity:0;pointer-events:none;transition:left 100ms,top 100ms,opacity 150ms}
.rd-spw .mk.on{opacity:1}
.rd-sp .l{stroke-dasharray:1;stroke-dashoffset:1;animation:rddraw 900ms 200ms cubic-bezier(.45,0,.55,1) forwards}
.rd-day{cursor:default;transition:transform 200ms cubic-bezier(.23,1,.32,1),box-shadow 200ms;animation:blup 480ms cubic-bezier(.23,1,.32,1) both}
.rd-day:hover,.rd-day:focus-visible{transform:translateY(-3px);box-shadow:0 10px 24px color-mix(in srgb,var(--nc) 35%,transparent);outline:none}
.rd-mr{border-radius:10px;padding:4px;margin:-4px;transition:background 200ms}.rd-mr:hover,.rd-mr:focus-visible{background:rgba(255,255,255,.05);outline:none}
.rd-mr .b i{transform-origin:left;animation:rdbar 800ms cubic-bezier(.23,1,.32,1) both}
@keyframes rdbar{from{transform:scaleX(0)}}
.rd-wrap .rd-pick .bl-dial[data-dial="red"] .it,.rd-wrap .rd-pick .bl-dial[data-dial="red"] .lbl{visibility:hidden}
.rd-wrap .bl-dial[data-dial="red"] .disc .gl,.rd-ld-disc .gl,.rd-chip .gl{background-size:140% 140%!important}
.rd-rail{position:absolute;left:14px;top:50%;width:200px;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;z-index:2;pointer-events:none;opacity:0;transition:opacity 300ms}
.rd-rail.ok{opacity:1}
.rd-rl{font-size:13px;font-weight:600;color:#8d94a1;padding:0 4px 4px}
.rd-ri{pointer-events:auto;position:relative;display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 8px 6px 6px;border:0;border-radius:16px;background:transparent;color:#8d94a1;font:inherit;text-align:left;cursor:pointer;transition:background 320ms cubic-bezier(.23,1,.32,1),color 320ms,transform 320ms cubic-bezier(.23,1,.32,1)}
.rd-ri:hover{background:rgba(255,255,255,.05);color:#d8dce3}
.rd-ri:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.rd-ri .rd-chip.xs{width:36px;height:36px;box-shadow:none;opacity:.55;transition:opacity 320ms,box-shadow 320ms,transform 320ms cubic-bezier(.23,1,.32,1)}
.rd-ri .rd-chip.xs svg{width:18px;height:18px}
.rd-ri .tx{display:grid;line-height:1.2;min-width:0}.rd-ri .tx b{font-size:15px;white-space:nowrap}.rd-ri .tx em{font-style:normal;font-size:12px;opacity:.8;white-space:nowrap}
.rd-ri .ray{flex:1;min-width:12px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,var(--c));opacity:0;transform:scaleX(.2);transform-origin:left;transition:opacity 420ms,transform 520ms cubic-bezier(.23,1,.32,1)}
.rd-ri .ray::after{content:"";position:absolute;right:-2px;top:50%;width:0;height:0;margin-top:-5px;border-block:5px solid transparent;border-left:7px solid var(--accent)}
.rd-ri .ray{position:relative}
.rd-ri.on{color:#fff;background:rgba(255,255,255,.06);transform:translateX(4px)}
.rd-ri.on .tx b{font-size:18px}
.rd-ri.on .rd-chip.xs{opacity:1;transform:scale(1.08);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 0 22px var(--c)}
.rd-ri.on .ray{opacity:1;transform:none}
.rd-ri:not(.on) .ray::after{display:none}
.rd-sumw{position:relative;min-width:0;min-height:460px;display:flex;flex-direction:column;padding:20px;border-radius:30px;background:var(--ck);color:var(--ckt);overflow:hidden;isolation:isolate;box-shadow:0 24px 60px rgba(0,0,0,.22)}
.rd-sum{display:flex;flex-direction:column;gap:16px;height:100%}
.rd-sumw[data-st="ok"] .rd-sum>*{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-sh{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.rd-sh .rd-hid{flex:1 1 140px}
.rd-big{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px}
.rd-bg{display:grid;gap:3px;padding:16px;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid var(--ckl)}
/* ---- pin de neón (Lu, 22 dic): cápsula con luz y perilla blanca, líneas finas, degradado atardecer ---- */
.rd-bg.nx{position:relative;padding-right:52px;min-width:0;background:radial-gradient(120% 80% at 100% 100%,rgba(255,61,139,.14),transparent 60%),#07060b;border-color:rgba(255,120,180,.28);box-shadow:inset 0 0 0 1px rgba(255,255,255,.02)}
.nx-cap{position:absolute;right:14px;top:14px;bottom:14px;width:20px;border-radius:99px;border:1.5px solid color-mix(in srgb,var(--nc) 70%,#fff);box-shadow:0 0 12px color-mix(in srgb,var(--nc) 55%,transparent),inset 0 0 8px color-mix(in srgb,var(--nc) 35%,transparent);overflow:hidden}
.nx-cap .fl{position:absolute;left:0;right:0;bottom:0;height:calc(var(--f)*100%);background:linear-gradient(0deg,#5b2bff,#c13bff 45%,#ff3d8b 80%,#ffb36b);box-shadow:0 0 16px #ff3d8b;transform-origin:bottom;animation:nxUp .9s cubic-bezier(.23,1,.32,1) both}
.nx-cap .pv{position:absolute;left:-2px;right:-2px;bottom:calc(var(--pv)*100%);height:2px;background:#9fd0ff;box-shadow:0 0 8px #9fd0ff;opacity:.9}
.nx-cap .kb{position:absolute;left:2px;right:2px;height:16px;border-radius:99px;bottom:calc(var(--f)*100% - 9px);background:#fff;box-shadow:0 0 12px #fff,0 0 26px color-mix(in srgb,var(--nc) 80%,#fff);animation:nxKb .9s cubic-bezier(.23,1,.32,1) both}
@keyframes nxUp{from{transform:scaleY(0)}}
@keyframes nxKb{from{bottom:-9px}}
@media (prefers-reduced-motion:reduce){.nx-cap .fl,.nx-cap .kb{animation:none}}
.rd-bg span{font-size:12.5px;font-weight:600;color:var(--ckm);overflow-wrap:break-word;hyphens:auto;min-width:0}
/* Lu, 23 dic: «se sale de cuadros». El número va en una sola línea y se achica si no cabe; el texto nunca pasa por debajo de la cápsula */
.rd-bg b{white-space:nowrap;font-size:clamp(22px,2.6vw,34px)!important}.rd-bg>*{min-width:0;max-width:100%}
.rd-bg b{font:700 34px/1.05 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:#fff;text-shadow:0 0 26px color-mix(in srgb,var(--nc) 40%,transparent)}
.rd-sumw[data-st="ok"] .rd-bg{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-imp{padding:16px 18px;border-radius:20px;background:linear-gradient(140deg,color-mix(in srgb,var(--nc) 16%,rgba(255,255,255,.04)),rgba(255,255,255,.03));border:1px solid color-mix(in srgb,var(--nc) 30%,var(--ckl))}
.rd-imp h3{margin:0 0 10px;font-size:16px;color:#fff}
.rd-imp ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.rd-imp li{display:flex;gap:10px;align-items:flex-start;font-size:14.5px;line-height:1.45;color:#e3e6ec}
.rd-sumw[data-st="ok"] .rd-imp li{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-imp li i{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:11px;background:rgba(255,255,255,.08);color:#c3c8d1}
.rd-imp li.up i{background:rgba(61,220,132,.16);color:#3ddc84}.rd-imp li.dn i{background:rgba(255,107,107,.16);color:#ff6b6b}.rd-imp li.star i{background:color-mix(in srgb,var(--nc) 28%,transparent);color:#fff}
.rd-sumw .rd-empty{padding:8px}
.rd-chip.sm{width:34px;height:34px;box-shadow:none}.rd-chip.sm svg{width:17px;height:17px}
.rd-all{display:grid;gap:10px}
.rd-ah h3{margin:0;font-size:17px}.rd-ah p{margin:2px 0 0;font-size:13px;color:var(--muted)}
.rd-ag{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.rd-ac{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 12px;align-content:start;padding:14px;border-radius:22px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit;text-align:left;cursor:pointer;box-shadow:var(--shadow);transition:background 260ms,border-color 260ms,transform 180ms cubic-bezier(.23,1,.32,1)}
.rd-ac:hover{transform:translateY(-2px)}
.rd-ac .t{grid-column:1/-1;display:flex;align-items:center;gap:10px;flex-wrap:wrap}.rd-ac .t b{font-size:15px}
.rd-ac .t em{font-style:normal;font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:999px;background:var(--accent-soft);color:var(--accent)}
.rd-ac .f{display:grid}.rd-ac .f span{font-size:12px;color:var(--muted)}.rd-ac .f b{font:700 18px/1.2 var(--display);font-variant-numeric:tabular-nums}
.rd-ac .na{grid-column:1/-1;font-size:13px;color:var(--muted)}
.rd-ac[aria-pressed="true"]{background:var(--ck);border-color:var(--c);color:#fff;box-shadow:0 0 0 1px var(--c),0 16px 40px color-mix(in srgb,var(--c) 30%,transparent)}
.rd-ac[aria-pressed="true"] .f span,.rd-ac[aria-pressed="true"] .na{color:var(--ckm)}
.rd-dh{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:6px}.rd-dh h2{margin:0;font-size:20px}
.rd-wrap .rd-pick .bl-dial[data-dial="red"]{--dl-bg:transparent;--dl-disc:#15171c;--dl-disc2:#23262d;--dl-on:#fff;--dl-off:#7d8491;--dl-line:rgba(255,255,255,.1);height:460px;border:0;border-radius:22px;background:transparent}
.rd-wrap .rd-pick .bl-dial[data-dial="red"]::after{background:linear-gradient(#07090d,transparent 14%,transparent 86%,#07090d)}
.rd-wrap .rd-pick .bl-dial .it button{font-size:14px}
.rd-wrap .rd-pick .bl-dial .it.on button{font-size:20px;letter-spacing:.03em;text-shadow:0 0 18px color-mix(in srgb,var(--hue) 60%,transparent)}
.rd-wrap .rd-pick .bl-dial .lbl{font-size:15px;font-weight:600;color:#8d94a1}
.rd-wrap .rd-pick .bl-dial .orbit{border-color:rgba(255,255,255,.12);box-shadow:0 0 0 14px rgba(255,255,255,.015)}
.rd-wrap .rd-pick .bl-dial .disc.tinted{box-shadow:0 0 0 1px rgba(255,255,255,.08),0 30px 110px color-mix(in srgb,var(--dcol,#000) 60%,transparent)}
.rd-wrap .rd-pick .bl-dial-res{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);color:#eef0f4;margin:0 4px}
.rd-wrap .rd-pick .bl-dial-res .s{color:#a9afba}
.rd-dnav{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center;padding:0 4px}
.rd-nb{display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 12px 6px 6px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#fff;font:600 14px var(--body);cursor:pointer;text-align:left;transition:background 220ms,border-color 220ms,transform 180ms cubic-bezier(.23,1,.32,1)}
.rd-nb:last-child{flex-direction:row-reverse;text-align:right;padding:6px 6px 6px 12px}
.rd-nb:hover:not(:disabled){background:rgba(255,255,255,.09);border-color:color-mix(in srgb,var(--hue) 60%,transparent)}
.rd-nb:active:not(:disabled){transform:scale(.97)}
.rd-nb:disabled{opacity:.35;cursor:default}
.rd-nb:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.rd-nb .ar{flex:none;width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.08)}
.rd-nb .ar svg{width:20px;height:20px}
.rd-nb .nm{display:grid;min-width:0;line-height:1.2}.rd-nb .nm em{font-style:normal;font-weight:500;font-size:12px;color:#8d94a1}
.rd-dots{display:flex;flex-direction:column;gap:5px;align-items:center}
.rd-dots i{width:6px;height:6px;border-radius:999px;background:rgba(255,255,255,.22);transition:height 300ms cubic-bezier(.23,1,.32,1),background 300ms}
.rd-dots i.on{height:18px;background:var(--c);box-shadow:0 0 10px var(--c)}
.rd-howto{display:flex;align-items:center;gap:8px;margin:0;padding:0 8px;font-size:13px;line-height:1.4;color:#a9afba}
.rd-howto svg{flex:none;width:16px;height:16px;color:var(--accent)}
.rd-coach{position:absolute;inset:0;z-index:5;border-radius:22px;background:linear-gradient(90deg,rgba(7,9,13,.92),rgba(7,9,13,.55) 55%,rgba(7,9,13,0));display:flex;align-items:flex-end;padding:18px;pointer-events:none;transition:opacity 380ms cubic-bezier(.4,0,.2,1)}
.rd-coach.off{opacity:0}
.rd-ct{pointer-events:auto;display:grid;gap:6px;max-width:250px;padding:14px;border-radius:18px;background:rgba(18,20,26,.92);border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 40px rgba(0,0,0,.4);animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-ct b{font-size:15px;line-height:1.3;color:#fff}.rd-ct span{font-size:13px;line-height:1.45;color:#b5bbc6}
.rd-ok{justify-self:start;margin-top:4px;min-height:44px;padding:0 18px;border-radius:999px;border:0;background:var(--accent);color:#fff;font:700 14px var(--body);cursor:pointer}
.rd-ok:focus-visible{outline:2px solid #fff;outline-offset:2px}
.rd-hand{position:absolute;left:46%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;animation:rdhand 3s cubic-bezier(.45,0,.55,1) infinite}
.rd-coach.down .rd-hand{animation-name:rdhand2}
.rd-hand svg{width:100%;height:100%;filter:drop-shadow(0 6px 12px rgba(0,0,0,.5))}
.rd-hand .tr{position:absolute;left:12px;top:-70px;width:4px;height:84px;border-radius:999px;background:linear-gradient(transparent,color-mix(in srgb,var(--hue) 80%,#fff));opacity:0;animation:rdtrail 3s cubic-bezier(.45,0,.55,1) infinite}
.rd-coach.down .rd-hand .tr{top:auto;bottom:-50px;background:linear-gradient(color-mix(in srgb,var(--hue) 80%,#fff),transparent)}
@keyframes rdhand{0%,8%{transform:translateY(60px) scale(1);opacity:0}14%{opacity:1;transform:translateY(60px) scale(.9)}50%{transform:translateY(-60px) scale(.9)}62%{transform:translateY(-60px) scale(1);opacity:1}72%,100%{transform:translateY(-60px);opacity:0}}
@keyframes rdhand2{0%,8%{transform:translateY(-60px) scale(1);opacity:0}14%{opacity:1;transform:translateY(-60px) scale(.9)}50%{transform:translateY(60px) scale(.9)}62%{transform:translateY(60px) scale(1);opacity:1}72%,100%{transform:translateY(60px);opacity:0}}
@keyframes rdtrail{0%,16%{opacity:0}30%,50%{opacity:.9}64%,100%{opacity:0}}
.rd-out{display:flex;flex-direction:column;gap:14px;min-width:0}
.rd-cock{position:relative;background:var(--ck);color:var(--ckt);border-radius:26px;overflow:hidden;isolation:isolate;box-shadow:0 18px 50px rgba(0,0,0,.18)}
.rd-cock::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/100% 28px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/28px 100%;mask-image:radial-gradient(120% 90% at 0% 0%,#000,transparent 75%);-webkit-mask-image:radial-gradient(120% 90% at 0% 0%,#000,transparent 75%)}
.rd-cock::after{content:"";position:absolute;inset:auto auto -40% -10%;width:70%;height:120%;z-index:-1;background:radial-gradient(closest-side,color-mix(in srgb,var(--nc) 22%,transparent),transparent);pointer-events:none}
/* carga */
.rd-load{min-height:100%;display:grid;place-items:center;align-content:center;gap:14px;color:var(--ckt);padding:28px;position:relative;animation:blfade 260ms ease-out both}
.rd-load::before{content:"";position:absolute;inset:0;background:radial-gradient(closest-side,color-mix(in srgb,var(--nc) 26%,transparent),transparent 70%) center 38%/520px 520px no-repeat}
.rd-ld-orb{position:relative;width:280px;height:280px;display:grid;place-items:center}
.rd-ld-ring{position:absolute;inset:0;animation:rdspin 10s linear infinite}
.rd-ld-ring i{position:absolute;left:50%;top:50%;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#fff;opacity:.22}
.rd-ld-ring i:nth-child(9n+1){width:5px;height:5px;margin:-2.5px;background:var(--nc);opacity:1;box-shadow:0 0 12px var(--nc)}
.rd-ld-ring.r2{inset:22px;border-radius:50%;border:1px solid rgba(255,255,255,.08);border-top-color:var(--nc);animation:rdspin 1.6s cubic-bezier(.45,0,.55,1) infinite reverse}
.rd-ld-disc{position:relative;width:196px;height:196px;border-radius:50%;overflow:hidden;isolation:isolate;display:grid;place-items:center;background:#111;box-shadow:0 0 0 1px rgba(255,255,255,.06),0 26px 90px color-mix(in srgb,var(--nc) 55%,transparent);animation:rdbreath 2.4s cubic-bezier(.45,0,.55,1) infinite}
.rd-ld-disc .gl,.rd-chip .gl{position:absolute;inset:0;border-radius:50%;background-size:280% 280%;z-index:-1;animation:blgflow 3.2s ease-in-out infinite alternate}
.rd-ld-disc::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 28% 30%,rgba(255,255,255,.28),transparent 46%);pointer-events:none}
.rd-ld-ic{width:78px;height:78px;display:grid;place-items:center;animation:blic 620ms cubic-bezier(.23,1,.32,1) both}
.rd-ld-ic svg{width:100%;height:100%}
.rd-ld-t{position:relative;margin:4px 0 0;font-size:16px;color:var(--ckm)}.rd-ld-t b{color:#fff}
.rd-ld-s{position:relative;list-style:none;margin:0;padding:0;display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.rd-ld-s li{display:flex;align-items:center;gap:8px;font-size:13px;padding:7px 12px;border-radius:999px;background:var(--ck2);border:1px solid var(--ckl);color:#c9ced7;opacity:0;animation:blup 480ms cubic-bezier(.23,1,.32,1) both}
.rd-ld-s li i{width:6px;height:6px;border-radius:50%;background:var(--nc);box-shadow:0 0 8px var(--nc)}
@keyframes rdspin{to{transform:rotate(360deg)}}
@keyframes rdbreath{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
/* tablero */
.rd-out[data-st="ok"]>*{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-out[data-st="ok"]>*:nth-child(2){animation-delay:60ms}.rd-out[data-st="ok"]>*:nth-child(3){animation-delay:120ms}.rd-out[data-st="ok"]>*:nth-child(4){animation-delay:180ms}.rd-out[data-st="ok"]>*:nth-child(5){animation-delay:240ms}.rd-out[data-st="ok"]>*:nth-child(n+6){animation-delay:300ms}
.rd-chip{position:relative;width:60px;height:60px;flex:none;border-radius:50%;overflow:hidden;isolation:isolate;display:grid;place-items:center;background:#111;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 10px 34px color-mix(in srgb,var(--nc) 50%,transparent)}
.rd-chip svg{width:28px;height:28px}
.rd-hero{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:18px 22px}
.rd-hid{flex:1 1 180px}.rd-hid h2{margin:0;font-size:22px;letter-spacing:-.01em;color:#fff}.rd-hid span{font-size:14px;color:var(--ckm)}
.rd-src{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--ckm);padding:8px 12px;border-radius:999px;background:var(--ck2);border:1px solid var(--ckl)}
.rd-src i{flex:none;width:8px;height:8px;border-radius:50%;background:#3ddc84;box-shadow:0 0 10px #3ddc84}
.rd-src.old i{background:#ffb020;box-shadow:0 0 10px #ffb020}.rd-src.old{color:#ffd27a}
.rd-g{display:grid;gap:10px}
.rd-g h3{margin:6px 2px 0;font-size:15px;color:var(--fg);display:flex;align-items:center;gap:10px}
.rd-g h3::after{content:"";flex:1;height:1px;background:var(--line)}
.rd-kg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.rd-k{position:relative;display:flex;flex-direction:column;gap:4px;padding:16px 16px 14px;border-radius:20px;background:var(--ck);color:var(--ckt);overflow:hidden;isolation:isolate;box-shadow:0 10px 30px rgba(0,0,0,.12)}
.rd-k::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;padding:1px;background:linear-gradient(140deg,rgba(255,255,255,.14),rgba(255,255,255,.02) 40%,color-mix(in srgb,var(--nc) 35%,transparent));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.rd-k.big{background:radial-gradient(120% 120% at 0% 0%,color-mix(in srgb,var(--nc) 22%,var(--ck)),var(--ck) 60%)}
.rd-out[data-st="ok"] .rd-k{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-kl{font-size:12.5px;font-weight:600;color:var(--ckm)}
.rd-kv{font:700 28px/1.1 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:#fff}
.rd-k.big .rd-kv{font-size:34px;text-shadow:0 0 24px color-mix(in srgb,var(--nc) 45%,transparent)}
.rd-ks{font-size:12.5px;color:#c3c8d1}
.rd-d{font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums}.rd-d em{font-style:normal;font-weight:500;color:var(--ckm)}
.rd-d.up{color:#3ddc84}.rd-d.dn{color:#ff6b6b}.rd-d.eq{color:var(--ckm);font-weight:500}
.rd-sp{width:100%;height:32px;margin-top:4px}.rd-sp .a{fill:color-mix(in srgb,var(--nc) 18%,transparent)}.rd-sp .l{fill:none;stroke:var(--nc);stroke-width:1.8;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 4px var(--nc))}
.rd-kw{display:none;margin:6px 0 0;padding-top:8px;border-top:1px solid var(--ckl);font-size:12.5px;line-height:1.45;color:#aeb4bf}
.rd-out.exp .rd-kw{display:block}
.rd-pn{padding:18px 20px;display:flex;flex-direction:column;gap:10px}
.rd-ph h3{margin:0;font-size:16px;color:#fff}.rd-ph p{margin:2px 0 0;font-size:13px;color:var(--ckm)}
.rd-wc{width:100%;height:auto;display:block;overflow:visible}
.rd-wc .gd{stroke:rgba(255,255,255,.06)}
.rd-wc .ln{fill:none;stroke:#fff;stroke-width:2.2;stroke-linejoin:round;stroke-linecap:round}.rd-wc .gw{fill:none;stroke:var(--nc);stroke-width:8;opacity:.6}
.rd-wc .pt{fill:var(--ck);stroke:#fff;stroke-width:2}.rd-wc .ax{fill:var(--ckm);font:12px var(--body)}
.rd-lg{display:flex;gap:18px;flex-wrap:wrap;font-size:12.5px;color:var(--ckm)}.rd-lg span{display:flex;align-items:center;gap:8px}
.rd-lg .bar{width:12px;height:12px;border-radius:3px;background:var(--nc)}.rd-lg .ln{width:16px;height:2px;background:#fff;box-shadow:0 0 6px var(--nc)}
.rd-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
.rd-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.rd-day{display:grid;gap:2px;justify-items:center;padding:12px 4px;border-radius:14px;background:color-mix(in srgb,var(--nc) calc(var(--a)*100%),rgba(255,255,255,.03));border:1px solid var(--ckl);text-align:center}
.rd-day b{font-size:13px;color:#fff}.rd-day span{font-size:13px;font-weight:700;color:#fff;font-variant-numeric:tabular-nums}.rd-day em{font-style:normal;font-size:11.5px;color:rgba(255,255,255,.7)}
.rd-mix{display:grid;gap:10px}
.rd-mr,.rd-mh{display:grid;grid-template-columns:minmax(90px,1fr) minmax(0,2fr) 44px 64px;gap:10px;align-items:center;font-size:13px}
.rd-mr .k{color:#fff;font-weight:600}.rd-mr .b{height:10px;border-radius:999px;background:var(--ck2);overflow:hidden}
.rd-mr .b i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,color-mix(in srgb,var(--nc) 55%,transparent),var(--nc));box-shadow:0 0 10px var(--nc)}
.rd-mr .v{color:#c3c8d1;text-align:right;font-variant-numeric:tabular-nums}
.rd-mr .e{justify-self:end;padding:3px 8px;border-radius:999px;font-weight:700;font-variant-numeric:tabular-nums;color:#fff;background:color-mix(in srgb,var(--nc) calc(var(--a)*70%),rgba(255,255,255,.06))}
.rd-mh{font-size:12px;color:var(--ckm)}.rd-mh span:last-child{text-align:right}
.rd-top{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.rd-top li{border-radius:14px;background:var(--ck2);border:1px solid var(--ckl);overflow:hidden;transition:border-color 260ms,background 260ms}
.rd-top li:hover,.rd-top li.open{border-color:color-mix(in srgb,var(--nc) 45%,var(--ckl));background:rgba(255,255,255,.06)}
.rd-trow{width:100%;display:grid;grid-template-columns:32px minmax(0,1fr) 92px 92px 74px;gap:12px;align-items:center;padding:10px 12px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.rd-trow:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.rd-tb{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;align-items:center;max-height:0;opacity:0;padding:0 12px 0 56px;transition:max-height 420ms cubic-bezier(.23,1,.32,1),opacity 300ms,padding 300ms}
.rd-top li.open .rd-tb{max-height:220px;opacity:1;padding:4px 12px 14px 56px}
.rd-tb div{display:grid;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05)}.rd-tb b{font-size:16px;color:#fff;font-variant-numeric:tabular-nums}.rd-tb span{font-size:11.5px;color:var(--ckm)}
.rd-tb a{font-size:13px;font-weight:600;color:var(--nc)}
.rd-top .rk{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:13px;background:rgba(255,255,255,.07);color:#fff}
.rd-top li:first-child .rk{background:var(--nc);box-shadow:0 0 14px var(--nc)}
.rd-top .tx{display:grid;gap:2px;font-size:13.5px;color:#fff;min-width:0}.rd-top .tx a,.rd-top .tx b{color:#fff;font-weight:600;text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rd-top .tx a:hover{text-decoration:underline}
.rd-top .tx span{font-size:12px;color:var(--ckm)}
.rd-top .nm{display:grid;text-align:right}.rd-top .nm b{font-size:15px;color:#fff;font-variant-numeric:tabular-nums}.rd-top .nm span{font-size:11.5px;color:var(--ckm)}
.rd-top .nm.hi b{color:var(--nc)}
.rd-empty{display:flex;gap:20px;align-items:flex-start;padding:28px}
.rd-empty h2{margin:4px 0 6px;font-size:20px;color:#fff}.rd-empty p{margin:0 0 14px;color:#b5bbc6;line-height:1.5;max-width:56ch}
.rd-btn{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;font:600 14px var(--body);cursor:pointer}
.rd-foot{margin:0;font-size:13px;color:var(--muted)}
.rd-foot .lnk{border:0;background:none;padding:0;font:inherit;color:var(--accent);font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
@media (max-width:1080px){.rd-lay{grid-template-columns:minmax(0,1fr)}.rd-pick{position:static}.rd-wrap .rd-pick .bl-dial[data-dial="red"]{height:380px}.rd-two{grid-template-columns:minmax(0,1fr)}.rd-ag{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:1320px){.rd-big{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){.rd-big{grid-template-columns:repeat(2,minmax(0,1fr))}.rd-ag{grid-template-columns:minmax(0,1fr)}.rd-trow{grid-template-columns:28px minmax(0,1fr) 74px}.rd-tb{padding-left:12px!important}.rd-top .nm:not(.hi){display:none}.rd-ld-orb{transform:scale(.85)}.rd-mr,.rd-mh{grid-template-columns:minmax(70px,1fr) minmax(0,1.4fr) 40px 58px}}
@media (prefers-reduced-motion:reduce){.rd-erg .val,.rd-ers i{animation:none!important}.rd-wc .bars rect,.rd-mr .b i,.rd-day{animation:none!important}.rd-wc .ln,.rd-sp .l{animation:none!important;stroke-dashoffset:0}.rd-hand,.rd-hand .tr{animation:none!important;opacity:0}.rd-ld-ring,.rd-ld-disc,.rd-ld-disc .gl,.rd-chip .gl,.rd-out>*,.rd-k,.rd-ld-s li,.rd-bg,.rd-imp li{animation:none!important;opacity:1}}
</style>`);
})();