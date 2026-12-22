/* Inicio de Brandloop · tablero (dic 2026)
   Sigue el pin de referencia que eligió Lu (tablero oscuro tipo "fusedash"): un marco con barra de título,
   el mapa de la región como lienzo de fondo, widgets flotando a la izquierda (cifras grandes, medio anillo,
   radar, matriz de burbujas), la leyenda del mapa abajo a la derecha y a un costado el panel de Loopi
   con la pregunta que brilla, tarjetas de recomendación paginadas, preguntas sugeridas y su caja para escribir.
   Debajo, una banda de widgets de vidrio: publicaciones, redes del mes, interacción por mes y calendario.
   Todo sale de los datos reales de la marca abierta (window.parent.BLHome). Si una cifra no existe, se dice;
   no hay números inventados. Abierto por fuera de la app muestra una marca de ejemplo marcada como tal.
   Lee de inicio.html: window.DZB (puente con el bloque principal). */
(function(){
"use strict";
const Z=window.DZB;if(!Z)return;
const {$,esc,RM,store,MP,ORDER,CN,CAK}=Z;
const E=s=>esc(s==null?"":String(s));
const html=document.documentElement;
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const MESL=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const DIA=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const NETS={ig:{n:"Instagram",c:"#e1306c"},fb:{n:"Facebook",c:"#3b82f6"},li:{n:"LinkedIn",c:"#38a1e8"},tt:{n:"TikTok",c:"#2fd3cf"},yt:{n:"YouTube",c:"#ef4444"},x:{n:"X",c:"#9ca3af"},web:{n:"Web",c:"#a78bfa"},mail:{n:"Correo",c:"#f59e0b"}};
const NK=s=>{s=String(s||"").toLowerCase();return /insta/.test(s)?"ig":/face/.test(s)?"fb":/linked/.test(s)?"li":/tiktok/.test(s)?"tt":/you ?tube/.test(s)?"yt":/^x$|twitter/.test(s)?"x":/correo|mail/.test(s)?"mail":/web|blog/.test(s)?"web":null};
const LOGO={
 ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".9" fill="currentColor" stroke="none"/></svg>',
 fb:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.3 21v-7.4h2.5l.4-2.9h-2.9V8.9c0-.8.2-1.4 1.4-1.4h1.6V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.6v2.9h2.5V21z"/></svg>',
 li:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="9.4" width="3" height="9.6" rx=".3"/><circle cx="6.5" cy="5.9" r="1.8"/><rect x="10.3" y="9.4" width="2.9" height="9.6" rx=".3"/><path d="M12.9 12.6c.6-2 1.8-3.2 3.6-3.2s3.1 1.3 3.1 4.4V19h-3v-5.2c0-1.4-.5-2.2-1.6-2.2s-2 1-2 2.4z"/></svg>',
 tt:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.8a4.4 4.4 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z"/></svg>',
 yt:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 8.2a2.6 2.6 0 0 0-1.8-1.8C17.6 6 12 6 12 6s-5.6 0-7.2.4A2.6 2.6 0 0 0 3 8.2 27 27 0 0 0 2.6 12 27 27 0 0 0 3 15.8a2.6 2.6 0 0 0 1.8 1.8C6.4 18 12 18 12 18s5.6 0 7.2-.4a2.6 2.6 0 0 0 1.8-1.8 27 27 0 0 0 .4-3.8 27 27 0 0 0-.4-3.8zM10.2 14.6V9.4l4.6 2.6z"/></svg>'
};
const IC={
 back:'<path d="m15 6-6 6 6 6"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
 open:'<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',swap:'<path d="M4 8h13l-3-3"/><path d="M20 16H7l3 3"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 send:'<path d="M5 12h13"/><path d="m13 6 6 6-6 6"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',down:'<path d="m6 9 6 6 6-6"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',chev:'<path d="m9 6 6 6-6 6"/>',pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>'
};
const ic=(k,w)=>`<svg class="dzi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w||1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const pad=n=>String(n).padStart(2,"0");
const ds=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||""));return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const nf=n=>Math.round(+n||0).toLocaleString("es-GT");
const nk=n=>{n=+n||0;return n>=1e6?(n/1e6).toFixed(1).replace(".0","")+" M":n>=1e4?(n/1e3).toFixed(1).replace(".0","")+" mil":nf(n)};
const W={kpis:"Cifras del mes",donut:"Listas contra por revisar",radar:"Piezas por día de la semana",bubbles:"Piezas por red y semana",legend:"Leyenda del mapa",pubs:"Publicaciones",nets:"Redes del mes",inter:"Interacción por mes",cal:"Calendario"};
const D0={open:store.get("bl-dz-ai",true),hide:store.get("bl-dz-hide",[]),page:0,mf:"all",wpop:false};
const st=D0;

/* ---------- datos ---------- */
function sample(){
 const t=new Date(),P=[],ch=["Instagram","Instagram","LinkedIn","Facebook","Instagram","LinkedIn","TikTok"],ti=["Tu primera pieza","Una guía en carrusel","Detrás de cámaras","Testimonio de cliente","Novedad del mes","Pregunta de la semana","Consejo rápido"];
 for(let i=-26;i<=22;i++){if((i*7+31)%5===0||(i*3+11)%4===0)continue;const d=new Date(t);d.setDate(t.getDate()+i);const k=(i+40)%7;
  P.push({id:"s"+i,title:ti[k],channel:ch[k],variants:k%2?[{network:"Facebook"}]:[],date:ds(d),status:i<-1?"published":i<4?(k%3?"pending":"changes"):(k%2?"approved":"draft")})}
 const org=[];for(let m=5;m>=0;m--)for(let j=0;j<6+(m*5)%4;j++){const d=new Date(t.getFullYear(),t.getMonth()-m,2+j*4);org.push({net:j%3?"ig":"li",date:ds(d),inter:40+((m*17+j*29)%90)})}
 return {name:"Tu marca",logo:"",ops:["gt"],exp:["sv","cr"],posts:P,org,plan:{pct:58,n:6,k:4},deals:{open:7},ofRev:2,esc:{n:24,sent:[46,41,13]},sample:true};
}
function data(){
 const H=Z.H,b=Z.B[Z.S.b];if(!H||!b)return sample();
 const dz=H.dash||{};
 return {name:b.name,logo:b.logo||"",ops:b.ops||[],exp:b.exp||[],posts:H.posts||[],org:dz.org||[],plan:dz.plan||null,deals:dz.deals||null,ofRev:(H.tasks||[]).filter(t=>t.st==="revisar").length,esc:H.esc||null,sync:dz.sync||0,admin:!!H.admin};
}
function netsOf(p){const s=new Set();const a=NK(p.channel);if(a)s.add(a);(p.variants||[]).forEach(v=>{const k=NK(v&&(v.network||v.net||v.channel));if(k)s.add(k)});return [...s]}
const READY=s=>s==="approved"||s==="published";
function calc(d){
 const now=new Date(),today=ds(now),mk=today.slice(0,7),P=d.posts.filter(p=>p.date);
 const mon=P.filter(p=>p.date.startsWith(mk)),ready=mon.filter(p=>READY(p.status)).length,rev=mon.length-ready;
 const pend=d.posts.filter(p=>p.status==="pending").length;
 const nc={};mon.forEach(p=>netsOf(p).forEach(k=>nc[k]=(nc[k]||0)+1));const nTop=Object.entries(nc).sort((a,b)=>b[1]-a[1]);
 /* radar: últimos 90 días publicados contra lo que viene */
 const a90=new Date(now);a90.setDate(now.getDate()-90);const pub=[0,0,0,0,0,0,0],prog=[0,0,0,0,0,0,0];
 P.forEach(p=>{const x=pd(p.date);if(!x)return;const w=x.getDay();if(p.status==="published"&&x>=a90&&p.date<=today)pub[w]++;else if(p.date>=today&&p.status!=="published")prog[w]++});
 /* burbujas: 4 semanas atrás y 4 adelante */
 const mon0=new Date(now);mon0.setHours(0,0,0,0);mon0.setDate(mon0.getDate()-((mon0.getDay()+6)%7));
 const wk=Array.from({length:8},(_,i)=>{const s=new Date(mon0);s.setDate(mon0.getDate()+(i-4)*7);return s});
 const rows={};P.forEach(p=>{const x=pd(p.date);if(!x)return;const i=Math.floor((x-wk[0])/864e5/7);if(i<0||i>7)return;netsOf(p).forEach(k=>{(rows[k]=rows[k]||Array(8).fill(0))[i]++})});
 const rk=Object.keys(rows).sort((a,b)=>rows[b].reduce((x,y)=>x+y,0)-rows[a].reduce((x,y)=>x+y,0)).slice(0,5);
 /* publicadas en 30 días */
 const a30=new Date(now);a30.setDate(now.getDate()-30);const pub30=P.filter(p=>p.status==="published"&&pd(p.date)>=a30&&p.date<=today).length;
 const a60=new Date(now);a60.setDate(now.getDate()-60);const pub60=P.filter(p=>p.status==="published"&&pd(p.date)>=a60&&pd(p.date)<a30).length;
 /* interacción por mes, de lo que Brandloop leyó de las redes */
 const months=Array.from({length:6},(_,i)=>new Date(now.getFullYear(),now.getMonth()-5+i,1));
 const im=months.map(m=>{const k=ds(m).slice(0,7);const L=d.org.filter(o=>String(o.date||"").startsWith(k));return {m,n:L.length,v:L.reduce((a,o)=>a+(+o.inter||0),0)}});
 /* próximos 7 días */
 const nx=Array.from({length:7},(_,i)=>{const x=new Date(now);x.setDate(now.getDate()+i);const k=ds(x);return {d:x,n:P.filter(p=>p.date===k).length}});
 return {today,mk,mon,ready,rev,pend,nTop,pub,prog,wk,rows,rk,pub30,pub60,im,nx,days:P.filter(p=>p.date.startsWith(mk))};
}

/* ---------- piezas del tablero ---------- */
const head=(t,s,act,lbl)=>`<div class="dz-wh"><div><h3>${E(t)}</h3>${s?`<p>${E(s)}</p>`:""}</div>${act?`<button class="dz-ib" type="button" data-dz-go="${E(act)}" aria-label="${E(lbl||"Abrir "+t)}" title="${E(lbl||"Abrir "+t)}">${ic("open")}</button>`:""}</div>`;
const on=k=>!st.hide.includes(k);
function kpisHTML(d,c){
 const ml=MESL[new Date().getMonth()];
 const t=[["Piezas del mes",c.mon.length?nf(c.mon.length):"0",`en la parrilla de ${ml}`],
  ["Listas para salir",c.mon.length?Math.round(c.ready/c.mon.length*100)+"%":"—",c.mon.length?`${c.ready} de ${c.mon.length} aprobadas o publicadas`:"sin piezas este mes"],
  ["Red con más piezas",c.nTop.length?NETS[c.nTop[0][0]].n:"—",c.nTop.length?`${c.nTop[0][1]} ${c.nTop[0][1]===1?"pieza":"piezas"} este mes`:"sin piezas este mes"]];
 return `<div class="dz-kp" data-w="kpis">${t.map((x,i)=>`<article class="dz-w dz-k" style="--i:${i}"><div class="dz-wh"><h3>${E(x[0])}</h3><button class="dz-ib" type="button" data-dz-go="posts" aria-label="Abrir la parrilla" title="Abrir la parrilla">${ic("swap")}</button></div><b class="dz-num${x[1].length>8?" sm":""}">${E(x[1])}</b><span class="dz-sub">${E(x[2])}</span></article>`).join("")}</div>`;
}
function donutHTML(c){
 const tot=c.ready+c.rev,a=tot?c.rev/tot:0,b=tot?c.ready/tot:0;
 const R=64,cx=110,cy=86;const arc=(f,left)=>{if(f<=0)return "";const ang=Math.PI*Math.min(f,1);const s=left?Math.PI/2:-Math.PI/2;const sx=cx+R*Math.cos(s),sy=cy-R*Math.sin(s)*-1;
  /* medio círculo vertical: izquierda = por revisar, derecha = listas; la fracción ocupa su mitad */
  return ""};
 /* dibujo como en el pin: dos semicírculos que llenan su lado según la proporción */
 const ra=Math.max(18,R*Math.sqrt(a||0)),rb=Math.max(18,R*Math.sqrt(b||0));
 const half=(r,left,cls)=>`<path class="${cls}" d="M${cx},${cy-r} A${r},${r} 0 0 ${left?0:1} ${cx},${cy+r} Z"/>`;
 const rings=[R+10,R+20,R+30].map((r,i)=>`<circle cx="${cx}" cy="${cy}" r="${r}" class="dz-ring" style="opacity:${.5-i*.13}"/>`).join("");
 return `<article class="dz-w dz-dn" data-w="donut">${head("Listas contra por revisar","Piezas de este mes","posts","Abrir la parrilla")}
  ${tot?`<div class="dz-dnw"><svg viewBox="0 0 220 172" role="img" aria-label="${c.rev} por revisar y ${c.ready} listas este mes">${rings}<line x1="${cx}" x2="${cx}" y1="${cy-R-30}" y2="${cy+R+30}" class="dz-ax"/>${half(ra,true,"o")}${half(rb,false,"v")}
   <text x="${cx-R-36}" y="${cy+4}" class="dz-tl" text-anchor="middle">${c.rev}</text><text x="${cx+R+36}" y="${cy+4}" class="dz-tl" text-anchor="middle">${c.ready}</text></svg>
   <div class="dz-lg2"><span><i class="o"></i>Por revisar</span><span><i class="v"></i>Listas</span></div></div>`:`<p class="dz-empty">Todavía no hay piezas en la parrilla de este mes.</p>`}</article>`;
}
function radarHTML(c){
 const s1=c.pub,s2=c.prog,mx=Math.max(1,...s1,...s2),N=7,cx=110,cy=92,R=66,ord=[1,2,3,4,5,6,0];
 const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/N,r=R*v/mx;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]};
 const grid=[.25,.5,.75,1].map(f=>`<polygon class="dz-rg" points="${ord.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/N;return (cx+R*f*Math.cos(a)).toFixed(1)+","+(cy+R*f*Math.sin(a)).toFixed(1)}).join(" ")}"/>`).join("");
 const spokes=ord.map((_,i)=>{const a=-Math.PI/2+i*2*Math.PI/N;return `<line class="dz-rg" x1="${cx}" y1="${cy}" x2="${(cx+R*Math.cos(a)).toFixed(1)}" y2="${(cy+R*Math.sin(a)).toFixed(1)}"/>`}).join("");
 const lab=ord.map((w,i)=>{const a=-Math.PI/2+i*2*Math.PI/N;return `<text class="dz-tl sm" x="${(cx+(R+16)*Math.cos(a)).toFixed(1)}" y="${(cy+(R+16)*Math.sin(a)+4).toFixed(1)}" text-anchor="middle">${DIA[w]}</text>`}).join("");
 const poly=(s,cls)=>{const p=ord.map((w,i)=>pt(i,s[w]));return `<polygon class="dz-rp ${cls}" points="${p.map(q=>q[0].toFixed(1)+","+q[1].toFixed(1)).join(" ")}"/>${p.map((q,i)=>`<circle class="dz-rd ${cls}" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3"><title>${DIA[ord[i]]}: ${s[ord[i]]}</title></circle>`).join("")}`};
 const any=s1.some(Boolean)||s2.some(Boolean);
 return `<article class="dz-w dz-ra" data-w="radar">${head("Piezas por día de la semana","Publicadas en 90 días y programadas","cal","Abrir el calendario")}
  ${any?`<svg viewBox="0 0 220 190" role="img" aria-label="Publicadas y programadas por día de la semana">${grid}${spokes}${poly(s1,"v")}${poly(s2,"o")}${lab}</svg><div class="dz-lg2"><span><i class="v"></i>Publicadas</span><span><i class="o"></i>Programadas</span></div>`:`<p class="dz-empty">Todavía no hay piezas con fecha.</p>`}</article>`;
}
function bubblesHTML(c){
 const cur=4,mx=Math.max(1,...c.rk.flatMap(k=>c.rows[k]));
 const th=c.wk.map((s,i)=>`<th scope="col" class="${i===cur?"cur":""}">${s.getDate()} ${MES[s.getMonth()]}</th>`).join("");
 const tr=c.rk.map(k=>`<tr><th scope="row">${E(NETS[k].n)}</th>${c.rows[k].map((v,i)=>{const r=v?Math.round(11+11*Math.sqrt(v/mx)):4;return `<td class="${i===cur?"cur":""}"><span class="dz-b ${i<cur?"v":"o"}${v?"":" z"}" style="--s:${r*2}px;--d:${(i*30+c.rk.indexOf(k)*40)}ms" title="${E(NETS[k].n)}, semana del ${c.wk[i].getDate()} ${MES[c.wk[i].getMonth()]}: ${v} ${v===1?"pieza":"piezas"}">${v?v:""}</span></td>`}).join("")}</tr>`).join("");
 return `<article class="dz-w dz-bu" data-w="bubbles">${head("Piezas por red y semana","4 semanas atrás y 4 por venir","cal","Abrir el calendario")}
  ${c.rk.length?`<div class="dz-bt"><table><thead><tr><th></th>${th}</tr></thead><tbody>${tr}</tbody></table></div><div class="dz-lg2"><span><i class="v"></i>Semanas pasadas</span><span><i class="o"></i>Esta semana y las que vienen</span></div>`:`<p class="dz-empty">Todavía no hay piezas en estas 8 semanas.</p>`}</article>`;
}
function legendHTML(d){
 const e=d.esc,n=e&&e.n?e.n:0;
 const seg=[["all","Todos"],["op","Vendes"],["ex","Por explorar"]];
 return `<aside class="dz-w dz-leg" data-w="legend" aria-label="Leyenda del mapa">
  <div class="dz-wh"><h3>Leyenda</h3><button class="dz-ib" type="button" data-dz-act="countries" aria-label="Elegir países" title="Elegir países">${ic("pin")}</button></div>
  <div class="dz-seg" role="group" aria-label="Qué países resaltar">${seg.map(([k,l])=>`<button type="button" data-dz-mf="${k}" aria-pressed="${st.mf===k}">${l}</button>`).join("")}</div>
  <div class="dz-keys"><span><i class="op"></i>Vendes aquí · ${d.ops.length}</span><span><i class="ex"></i>Por explorar · ${d.exp.length}</span></div>
  <div class="dz-lm"><div class="dz-wh"><h4>Menciones</h4><span class="dz-sub">30 días</span></div>
   ${n?`<b class="dz-num xs">${nf(n)}</b><div class="dz-sent" role="img" aria-label="Positivas ${e.sent[0]}%, neutras ${e.sent[1]}%, negativas ${e.sent[2]}%"><i style="width:${e.sent[0]}%" class="p"></i><i style="width:${e.sent[1]}%" class="n"></i><i style="width:${e.sent[2]}%" class="m"></i></div><div class="dz-scale"><span>Positivas ${e.sent[0]}%</span><span>Negativas ${e.sent[2]}%</span></div>`:`<p class="dz-empty sm">Sin menciones guardadas en los últimos 30 días.</p>`}
  </div></aside>`;
}

/* ---------- mapa ---------- */
function mapHTML(){return `<svg class="dz-map" id="dz-map" role="img" aria-label="Mapa de la región con los países donde vende la marca y los que está explorando"></svg><div class="dz-tip" id="dz-tip" role="status"></div>`}
function mapDraw(d){
 const svg=document.getElementById("dz-map");if(!svg)return;const M=MP(),P=M.paths;
 const cls=k=>d.ops.includes(k)?"op":d.exp.includes(k)?"ex":ORDER.includes(k)?"rg":"far";
 const dim=k=>st.mf!=="all"&&cls(k)!==st.mf;
 svg.innerHTML=`<defs><pattern id="dz-dots" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".8" class="dz-dot"/></pattern><filter id="dz-gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs>
  <g id="dz-mg">${Object.keys(P).map(k=>`<path d="${P[k]}" class="c ${cls(k)}${dim(k)?" dim":""}" data-k="${k}" ${ORDER.includes(k)&&P[k]?`tabindex="0" role="button" aria-label="${E(CN[k]||k)}"`:""}/>`).join("")}
  ${[...d.ops,...d.exp].filter(k=>P[k]).map(k=>`<path d="${P[k]}" class="gl ${cls(k)}${dim(k)?" dim":""}" filter="url(#dz-gl)"/>`).join("")}</g>
  <g id="dz-sp"></g>`;
 /* encuadre: los países de la marca quedan en la mitad derecha, como en el pin */
 const g=svg.querySelector("#dz-mg");const foc=[...d.ops,...d.exp,...CAK].filter(k=>P[k]);let bb=null;
 foc.forEach(k=>{const el=g.querySelector(`path.c[data-k="${k}"]`);if(!el)return;try{const b=el.getBBox();bb=bb?{x1:Math.min(bb.x1,b.x),y1:Math.min(bb.y1,b.y),x2:Math.max(bb.x2,b.x+b.width),y2:Math.max(bb.y2,b.y+b.height)}:{x1:b.x,y1:b.y,x2:b.x+b.width,y2:b.y+b.height}}catch(e){}});
 const r=svg.getBoundingClientRect(),Wd=r.width||900,Hd=r.height||600,cv=document.getElementById("dz-canvas"),wl=cv&&cv.querySelector(".dz-wl"),lg=cv&&cv.querySelector(".dz-leg");
 /* zona libre del lienzo: a la derecha de los widgets (en pantallas angostas el mapa va solo y usa todo) */
 const side=wl&&getComputedStyle(svg).position==="absolute",x0=side?wl.getBoundingClientRect().right-r.left+24:16,x1=Wd-16,y0=16,y1=Hd-(side&&lg?Math.min(lg.offsetHeight+24,Hd*.42):16);
 if(bb){const bw=Math.max(1,bb.x2-bb.x1),bh=Math.max(1,bb.y2-bb.y1),aw=Math.max(80,x1-x0),ah=Math.max(80,y1-y0),sc=Math.min(aw/bw,ah/bh)*.86,vw=Wd/sc,vh=Hd/sc,x=(bb.x1+bw/2)-(x0+aw/2)/sc,y=(bb.y1+bh/2)-(y0+ah/2)/sc;
  svg.setAttribute("viewBox",`${x.toFixed(1)} ${y.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}`)}
 else svg.setAttribute("viewBox",`0 0 ${M.W||1000} ${M.H||620}`);
 svg.setAttribute("preserveAspectRatio","xMidYMid slice");
 /* marcas en forma de aguja sobre cada país de la marca (el pin pone una por estado) */
 const sp=svg.querySelector("#dz-sp"),vb=svg.viewBox.baseVal,u=vb.width/100;
 sp.innerHTML=[...d.ops,...d.exp].filter(k=>M.cent&&M.cent[k]&&P[k]).map((k,i)=>{const [x,y]=M.cent[k],h=(d.ops.includes(k)?4.2:3)*u,w=.55*u;return `<path class="sp ${cls(k)}${dim(k)?" dim":""}" style="--d:${i*80}ms" d="M${(x-w).toFixed(1)},${y.toFixed(1)} L${x.toFixed(1)},${(y-h).toFixed(1)} L${(x+w).toFixed(1)},${y.toFixed(1)} Z"/>`}).join("");
}
function tipAt(k,ev,d){
 const t=document.getElementById("dz-tip"),cv=document.getElementById("dz-canvas");if(!t||!cv)return;
 if(!k){t.classList.remove("on");return}
 const isO=d.ops.includes(k),isE=d.exp.includes(k);
 t.innerHTML=`<b>${E(CN[k]||k)}</b><span>${isO?"Vendes aquí":isE?"País por explorar":"Fuera de tu investigación"}</span>${isO||isE?`<button type="button" class="dz-lnk" data-dz-go="trends">Ver en Mercado ${ic("chev",2)}</button>`:""}`;
 const r=cv.getBoundingClientRect();let x=(ev.clientX||0)-r.left+14,y=(ev.clientY||0)-r.top+14;
 if(!ev.clientX){const el=ev.target.getBoundingClientRect();x=el.left-r.left+el.width/2;y=el.top-r.top+el.height/2}
 x=Math.min(x,r.width-230);y=Math.min(y,r.height-120);t.style.left=x+"px";t.style.top=y+"px";t.classList.add("on");
}

/* ---------- panel de Loopi (el asistente del pin) ---------- */
function recs(d,c){
 const R=[];
 if(c.pend)R.push({t:"Piezas por aprobar",s:"Nada se publica sin tu visto bueno.",n:c.pend,txt:`${c.pend} ${c.pend===1?"pieza espera":"piezas esperan"} tu visto bueno.`,viz:netBars(d.posts.filter(p=>p.status==="pending")),go:"review",b:"Revisar"});
 {const tot=c.nx.reduce((a,x)=>a+x.n,0),empty=c.nx.filter(x=>!x.n).length;
  R.push({t:"Tus próximos 7 días",s:"Piezas con fecha en la parrilla.",txt:tot?`${tot} ${tot===1?"pieza programada":"piezas programadas"}${empty?`; ${empty} ${empty===1?"día queda":"días quedan"} sin publicación`:""}.`:"No hay piezas programadas para esta semana.",viz:weekBars(c.nx),go:"cal",b:"Ver calendario"})}
 if(d.plan&&d.plan.n)R.push({t:"Plan del mes",s:`${d.plan.k} de ${d.plan.n} objetivos ya tienen dato.`,txt:`El plan de ${MESL[new Date().getMonth()]} va en ${d.plan.pct} %.`,viz:ringViz(d.plan.pct),go:"plan",b:"Ver plan"});
 if(d.ofRev)R.push({t:"Entregas de tus agentes",s:"Listas en la oficina.",txt:`${d.ofRev} ${d.ofRev===1?"entrega espera":"entregas esperan"} tu revisión.`,go:"office",b:"Ir a la oficina"});
 if(d.esc&&d.esc.n)R.push({t:"Lo que dicen de la marca",s:"Social listening, 30 días.",txt:`${nf(d.esc.n)} menciones: ${d.esc.sent[0]} % positivas y ${d.esc.sent[2]} % negativas.`,go:"escucha",b:"Ver menciones"});
 if(d.deals&&d.deals.open!=null)R.push({t:"Prospectos abiertos",s:"En tu pipeline de ventas.",txt:`${nf(d.deals.open)} ${+d.deals.open===1?"prospecto sigue abierto":"prospectos siguen abiertos"}.`,go:"pipe",b:"Ver ventas"});
 return R;
}
function netBars(L){const cnt={};L.forEach(p=>netsOf(p).forEach(k=>cnt[k]=(cnt[k]||0)+1));const E2=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);if(!E2.length)return "";const mx=Math.max(...E2.map(x=>x[1]));
 return `<div class="dz-mb">${E2.map(([k,v])=>`<div><span>${E(NETS[k].n)}</span><i style="--w:${Math.round(v/mx*100)}%"></i><b>${v}</b></div>`).join("")}</div>`}
function weekBars(nx){const mx=Math.max(1,...nx.map(x=>x.n));return `<div class="dz-wb" role="img" aria-label="Piezas por día, próximos 7 días">${nx.map(x=>`<span><i class="${x.n?"":"z"}" style="--h:${x.n?Math.round(18+x.n/mx*82):6}%"></i><small>${DIA[x.d.getDay()].slice(0,1)}</small></span>`).join("")}</div>`}
function ringViz(p){const r=26,C=2*Math.PI*r;return `<svg class="dz-rv" viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="${r}" class="bg"/><circle cx="35" cy="35" r="${r}" class="fg" stroke-dasharray="${(C*Math.min(100,p)/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 35 35)"/><text x="35" y="40" text-anchor="middle">${p}%</text></svg>`}
function aiHTML(d,c){
 const R=recs(d,c),i=Math.min(st.page,Math.max(0,R.length-1)),r=R[i];
 const sum=[c.pend?`${c.pend} ${c.pend===1?"pieza espera":"piezas esperan"} tu aprobación`:"no hay piezas esperando tu aprobación",`${c.nx.reduce((a,x)=>a+x.n,0)} salen en los próximos 7 días`,d.plan&&d.plan.n?`el plan del mes va en ${d.plan.pct} %`:""].filter(Boolean);
 const Q=["¿Qué publico esta semana?","¿Cómo voy contra el plan?","Dame ideas para un carrusel"];
 return `<aside class="dz-ai" id="dz-ai" aria-label="Loopi, tu asistente">
  <div class="dz-aih"><span class="dz-lo"><img src="img/loopi-cara.webp" alt=""></span><b>Loopi</b><span class="sp"></span><button class="dz-ib" type="button" data-dz-act="newq" aria-label="Nueva pregunta" title="Nueva pregunta">${ic("plus")}</button><button class="dz-ib" type="button" data-dz-act="aiClose" aria-label="Cerrar el panel de Loopi" title="Cerrar el panel">${ic("x")}</button></div>
  <div class="dz-aib">
   <div class="dz-ctx"><button type="button" class="dz-lnk" data-dz-go="${d.plan&&d.plan.n?"plan":"posts"}">${E(d.name)}: ${d.plan&&d.plan.n?`plan del mes al ${d.plan.pct} %`:`${c.mon.length} piezas este mes`}</button>${ic("clock")}<b>Resumen</b></div>
   <div class="dz-q"><span>¿Qué debo revisar hoy?</span></div>
   <h4>Para hoy</h4>
   <p class="dz-ans">${E(sum.join(", ").replace(/^./,x=>x.toUpperCase()))}.</p>
   ${r?`<article class="dz-rc" aria-live="polite"><div class="dz-wh"><div><h3>${E(r.t)}</h3><p>${E(r.s)}</p></div></div>
    <div class="dz-rci">${r.viz?`<div class="dz-rcv">${r.viz}</div>`:""}<p>${E(r.txt)}</p><button type="button" class="dz-use" data-dz-go="${E(r.go)}">${E(r.b)} ${ic("chev",2)}</button></div></article>
    ${R.length>1?`<nav class="dz-pg" aria-label="Recomendaciones"><button type="button" class="dz-ib" data-dz-pg="${i-1}" ${i?"":"disabled"} aria-label="Anterior">${ic("back",2)}</button>${R.map((_,j)=>`<button type="button" class="dz-pn" data-dz-pg="${j}" aria-current="${j===i}" aria-label="Recomendación ${j+1}">${j+1}</button>`).join("")}<button type="button" class="dz-ib" data-dz-pg="${i+1}" ${i<R.length-1?"":"disabled"} aria-label="Siguiente">${ic("chev",2)}</button></nav>`:""}`:""}
   <p class="dz-dis">Loopi puede equivocarse. Revisa los datos antes de decidir.</p>
  </div>
  <div class="dz-aif"><span class="dz-sug">Preguntas sugeridas</span><div class="dz-chips">${Q.map(q=>`<button type="button" class="dz-chip" data-dz-ask="${E(q)}">${E(q)}</button>`).join("")}</div>
   <form class="dz-ask" data-dz-form="ask"><label class="sr" for="dz-askin">Pregúntale a Loopi</label><input id="dz-askin" type="text" placeholder="Pregúntale a Loopi…" autocomplete="off"><button type="submit" class="dz-snd" aria-label="Enviar pregunta">${ic("send",2)}</button></form></div>
 </aside>`;
}

/* ---------- banda de widgets de vidrio (segunda parte del pin) ---------- */
function bandHTML(d,c){
 const pubs=on("pubs")?`<article class="dz-w dz-g dz-pub" data-w="pubs">${head("Publicaciones","","posts","Abrir la parrilla")}<b class="dz-num xl">${nf(c.pub30)}</b><span class="dz-sub">publicadas en los últimos 30 días${c.pub60||c.pub30?` · ${c.pub60} los 30 anteriores`:""}</span></article>`:"";
 const top=c.nTop.slice(0,3),tot=c.mon.length;
 const nets=on("nets")?`<article class="dz-w dz-g dz-nets" data-w="nets">${head("Redes del mes","Parte de las piezas de este mes","redes","Abrir métricas por red")}
  ${top.length?`<div class="dz-rings">${top.map(([k,v])=>{const p=Math.round(v/tot*100),r=30,C=2*Math.PI*r;return `<div class="dz-rgi" style="--nc:${NETS[k].c}"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="${r}" class="bg"/><circle cx="38" cy="38" r="${r}" class="fg" stroke-dasharray="${(C*p/100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 38 38)"/></svg><span class="dz-nl">${LOGO[k]||E(NETS[k].n[0])}</span><div><b class="dz-num md">${p}<small>%</small></b><span>${E(NETS[k].n)}</span></div></div>`}).join("")}</div>`:`<p class="dz-empty">Todavía no hay piezas este mes.</p>`}</article>`:"";
 const mx=Math.max(1,...c.im.map(x=>x.v)),hasI=c.im.some(x=>x.v);
 const inter=on("inter")?`<article class="dz-w dz-g dz-int" data-w="inter">${head("Interacción por mes","Me gusta, comentarios, compartidos y guardados","redes","Abrir métricas por red")}
  ${hasI?`<div class="dz-chv">${c.im.map(x=>`<span>${x.v?nk(x.v):"—"}</span>`).join("")}</div><div class="dz-bars" role="img" aria-label="Interacciones por mes, últimos 6 meses">${c.im.map((x,i)=>`<span><i style="--h:${x.v?Math.max(6,Math.round(x.v/mx*100)):0}%;--d:${i*60}ms" title="${MESL[x.m.getMonth()]}: ${nf(x.v)} interacciones en ${x.n} publicaciones"></i><small>${MES[x.m.getMonth()]}</small></span>`).join("")}</div>
   <span class="dz-sub">${d.sync?`Según lo que Brandloop leyó de tus redes.`:"Según lo que Brandloop leyó de tus redes."}</span>`:`<p class="dz-empty">Brandloop todavía no tiene métricas guardadas de tus redes para estos meses.</p><button type="button" class="dz-lnk" data-dz-go="conexiones">Revisar conexiones ${ic("chev",2)}</button>`}</article>`:"";
 const now=new Date(),y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1),off=(first.getDay()+6)%7,nd=new Date(y,m+1,0).getDate();
 const per={};c.days.forEach(p=>{per[p.date]=(per[p.date]||0)+1});
 let cells="";for(let i=0;i<off;i++)cells+=`<span></span>`;for(let dd=1;dd<=nd;dd++){const k=`${y}-${pad(m+1)}-${pad(dd)}`,n=per[k]||0,wd=new Date(y,m,dd).getDay();cells+=`<button type="button" class="dz-day${n?" dz-has":""}${k===c.today?" dz-now":""}${wd===0||wd===6?" dz-we":""}" data-dz-go="cal" aria-label="${dd} de ${MESL[m]}: ${n} ${n===1?"pieza":"piezas"}" title="${n} ${n===1?"pieza":"piezas"}">${dd}</button>`}
 const cal=on("cal")?`<article class="dz-w dz-g dz-cal" data-w="cal">${head(MESL[m][0].toUpperCase()+MESL[m].slice(1)+" "+y,"Días con piezas en la parrilla","cal","Abrir el calendario")}<div class="dz-cg"><span class="h">L</span><span class="h">M</span><span class="h">M</span><span class="h">J</span><span class="h">V</span><span class="h">S</span><span class="h">D</span>${cells}</div></article>`:"";
 const any=pubs||nets||inter||cal;
 return any?`<section class="dz-band" id="dz-band" aria-label="Contenido y redes">${pubs}${nets}${inter}${cal}</section>`:"";
}

/* ---------- todo junto ---------- */
function frameHTML(d,c){
 const vis=Object.keys(W).filter(on).length;
 const mark=d.logo?`<img src="${E(d.logo)}" alt="" class="dz-bl">`:`<span class="dz-mono" aria-hidden="true">${E((d.name||"B").slice(0,1))}</span>`;
 const left=[on("kpis")?kpisHTML(d,c):"",(on("donut")||on("radar"))?`<div class="dz-two">${on("donut")?donutHTML(c):""}${on("radar")?radarHTML(c):""}</div>`:"",on("bubbles")?bubblesHTML(c):""].join("");
 return `<div class="dz-frame${st.open?"":" noai"}">
  <div class="dz-main">
   <header class="dz-top"><span class="dz-brand">${mark}<b>${E(d.name)}</b></span><span class="dz-sep" aria-hidden="true"></span><h1 class="dz-ttl">Resumen</h1>${d.sample?`<span class="dz-pill sample">Datos de ejemplo</span>`:""}
    <span class="sp"></span>
    <button type="button" class="dz-ib dz-th" data-dz-act="theme" aria-label="Cambiar entre claro y oscuro" title="Claro u oscuro">${ic(html.dataset.theme==="light"?"moon":"sun")}</button>
    ${st.open?"":`<button type="button" class="dz-pill btn" data-dz-act="aiOpen"><img src="img/loopi-cara.webp" alt="" class="dz-pa">Loopi</button>`}
    ${c.pend?`<button type="button" class="dz-cta" data-dz-go="review">Revisar ${c.pend} ${c.pend===1?"pieza":"piezas"}</button>`:""}
   </header>
   <div class="dz-bar"><nav class="dz-tabs" aria-label="Vistas"><button type="button" aria-current="page">Vista general</button></nav>
    <form class="dz-srch" data-dz-form="search" role="search"><label class="sr" for="dz-q">Buscar en Brandloop</label>${ic("search")}<input id="dz-q" type="search" placeholder="Buscar" autocomplete="off"></form>
    <span class="sp"></span>
    <div class="dz-wp"><button type="button" class="dz-ib" data-dz-act="wpop" aria-label="Elegir widgets" aria-expanded="${st.wpop}">${ic("gear")}</button>
     <button type="button" class="dz-pill btn" data-dz-act="wpop" aria-expanded="${st.wpop}"><b>${vis}</b> Widgets</button>
     ${st.wpop?`<div class="dz-pop" role="dialog" aria-label="Elegir widgets"><b>Qué ver en tu resumen</b>${Object.entries(W).map(([k,l])=>`<label><input type="checkbox" data-dz-w="${k}" ${on(k)?"checked":""}> ${E(l)}</label>`).join("")}</div>`:""}</div>
   </div>
   <div class="dz-canvas" id="dz-canvas">${mapHTML()}
    <div class="dz-wl">${left||`<p class="dz-empty">Elige qué widgets ver con el botón «Widgets».</p>`}</div>
    ${on("legend")?legendHTML(d):""}
   </div>
  </div>
  ${st.open?aiHTML(d,c):""}
 </div>${bandHTML(d,c)}`;
}
let LAST=null;
function render(){
 const box=document.getElementById("t-dash");if(!box)return;
 const d=data(),c=calc(d);LAST={d,c};
 const ae=document.activeElement,aid=ae&&ae.id,val=aid&&ae.value;
 box.innerHTML=frameHTML(d,c);
 requestAnimationFrame(()=>mapDraw(d));
 if(aid){const el=document.getElementById(aid);if(el){el.focus();if(val!=null&&"value" in el)el.value=val}}
}
window.dzRender=render;

/* ---------- acciones ---------- */
function go(v){
 if(v==="review"){if(Z.BL){try{Z.BL.go("posts")}catch(e){}return}const b=document.getElementById("apOpen");if(b){b.scrollIntoView({behavior:RM?"auto":"smooth",block:"center"});setTimeout(()=>b.click(),RM?0:350)}return}
 if(Z.BL){try{Z.BL.go(v)}catch(e){}return}
 Z.toast("En Brandloop esto abre la sección correspondiente.");
}
function ask(q){q=String(q||"").trim();if(!q)return;try{if(Z.BL&&window.parent.loopiAsk){window.parent.loopiAsk(q);return}}catch(e){}Z.toast("En Brandloop esto se lo pregunta a Loopi.")}
document.addEventListener("click",e=>{
 const g=e.target.closest("[data-dz-go]");if(g){e.preventDefault();go(g.dataset.dzGo);return}
 const p=e.target.closest("[data-dz-pg]");if(p&&!p.disabled){st.page=+p.dataset.dzPg;render();const n=document.querySelector(`.dz-pn[aria-current="true"]`);if(n)n.focus();return}
 const q=e.target.closest("[data-dz-ask]");if(q){ask(q.dataset.dzAsk);return}
 const f=e.target.closest("[data-dz-mf]");if(f){st.mf=f.dataset.dzMf;document.querySelectorAll("[data-dz-mf]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.dzMf===st.mf));if(LAST)mapDraw(LAST.d);return}
 const a=e.target.closest("[data-dz-act]");
 if(a){const k=a.dataset.dzAct;
  if(k==="aiClose"||k==="aiOpen"){st.open=k==="aiOpen";store.set("bl-dz-ai",st.open);render();const t=document.querySelector(st.open?'[data-dz-act="aiClose"]':'[data-dz-act="aiOpen"]');if(t)t.focus();return}
  if(k==="newq"){const i=document.getElementById("dz-askin");if(i)i.focus();return}
  if(k==="wpop"){st.wpop=!st.wpop;render();return}
  if(k==="theme"){const t=document.getElementById("theme");if(t)t.click();return}
  if(k==="countries"){try{Z.regDlg()}catch(err){}return}
 }
 if(st.wpop&&!e.target.closest(".dz-wp")){st.wpop=false;render()}
 const cv=e.target.closest("#dz-map path.c");if(cv&&LAST)tipAt(cv.dataset.k,e,LAST.d);else if(!e.target.closest("#dz-tip"))tipAt(null);
});
document.addEventListener("change",e=>{const w=e.target.closest("[data-dz-w]");if(!w)return;const k=w.dataset.dzW;st.hide=w.checked?st.hide.filter(x=>x!==k):[...st.hide,k];store.set("bl-dz-hide",st.hide);render()});
document.addEventListener("submit",e=>{const f=e.target.closest("[data-dz-form]");if(!f)return;e.preventDefault();const i=f.querySelector("input"),v=i.value.trim();if(!v)return;
 if(f.dataset.dzForm==="ask"){ask(v);i.value=""}else{if(Z.BL){try{Z.BL.search(v)}catch(err){}}else Z.toast("En Brandloop esto busca en toda la plataforma.")}});
document.addEventListener("mousemove",e=>{if(!LAST||RM&&false)return;const p=e.target.closest&&e.target.closest("#dz-map path.c");if(p&&(LAST.d.ops.includes(p.dataset.k)||LAST.d.exp.includes(p.dataset.k)||ORDER.includes(p.dataset.k)))tipAt(p.dataset.k,e,LAST.d);else if(!(e.target.closest&&e.target.closest("#dz-tip")))tipAt(null)});
document.addEventListener("keydown",e=>{const p=e.target.closest&&e.target.closest("#dz-map path.c");if(p&&(e.key==="Enter"||e.key===" ")){e.preventDefault();tipAt(p.dataset.k,{target:p},LAST.d)}if(e.key==="Escape"){tipAt(null);if(st.wpop){st.wpop=false;render()}}});
document.addEventListener("focusin",e=>{const p=e.target.closest&&e.target.closest("#dz-map path.c");if(p&&LAST)tipAt(p.dataset.k,{target:p},LAST.d)});
let rt;addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(LAST)mapDraw(LAST.d)},120)});

/* ---------- montaje ---------- */
const sec=document.createElement("section");sec.className="dz";sec.id="t-dash";sec.setAttribute("aria-label","Resumen de la marca");
const anchor=document.getElementById("t-head");if(anchor)anchor.parentNode.insertBefore(sec,anchor);
html.classList.add("dz-on");
/* el recorrido de Loopi apunta al tablero nuevo */
try{const T=Z.TOUR;if(T&&T[0])T[0]=["#dz-canvas",T[0][1],"Tu marca de un vistazo","Arriba, las cifras del mes y cómo se reparten tus piezas. En el mapa, donde vendes y donde estás explorando: toca un país para verlo."];
 if(T&&T[1])T[1]=["#dz-band",T[1][1],"Contenido y redes","Lo publicado, qué red lleva más piezas este mes, la interacción por mes y los días con piezas en el calendario."];
 const L=Z.LQ;if(L)L.forEach(x=>{if(x[2]==="#t-map")x[2]="#dz-canvas"})}catch(e){}
render();
})();
