/* Brandloop · Documentos con marca en carpetas (Lu, 22 dic 2026).
   Cuatro carpetas, cada una con su formato (pin de carpetas de vidrio + vista general tipo «Kintsugi»):
   1) Cotizaciones (A4): «Propuesta ejecutiva» de varias hojas como la cotización de BEX (portada, índice, secciones,
      inversión, contacto) y dos estilos de factura de los pins de Lu: «Degradado» y «Clara».
   2) Minutas y documentos (A4 vertical): «Editorial» (caso de estudio con datos destacados), «Con portada» (portada,
      índice y hojas) e «Innovadora» (la línea ya aprobada).
   3) Libro interactivo (A4 horizontal): cuaderno con espiral, hojas que se pasan; «Espiral» y «Limpio».
   4) Presentaciones (16:9): «Cuadrícula» (su favorito), «Corporativa» y «Oscura».
   Todo con el logo, los colores y las letras de la marca, sobre una cuadrícula fija (alineación, jerarquía, espacio).
   La marca cambia el logo de su cliente (se le quita el fondo blanco), edita todo, sube su propio archivo, trae el texto
   de un PDF y descarga en PDF, PowerPoint o HTML. Se guarda en clients/<cid>/bdocs (cifrado con la llave de la marca);
   logos y archivos van al almacenamiento (marcas/<cid>/docs/…). Nada de datos de clientes en el repositorio.
   Reemplaza la vista «Documentos con marca» (S.view==="bdocs"). Carga después de vistas/cargas.js. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof bodyView!=="function")return;
try{if(typeof SECRET_COLS!=="undefined")SECRET_COLS.add("bdocs")}catch(e){}
const E=s=>(typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
const I=(n,sz)=>typeof ic==="function"?ic(n):"";
const say=m=>{try{toast(m)}catch(e){}};
const H2C="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",JSPDF="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",PPTX="vistas/vendor/pptxgen.bundle.js",
  PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",PDFW="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const SZ={a4:[794,1123],book:[1123,794],slide:[1280,720]};

/* ---------- formatos y estilos ---------- */
const FM=[
 {k:"cot",n:"Cotizaciones",d:"Cotizaciones y propuestas con precios",sz:"a4",styles:[["ejecutiva","Propuesta ejecutiva","Varias hojas: portada, secciones, inversión y contacto"],["degradado","Degradado","Una hoja con encabezado de color y tabla redondeada"],["clara","Clara","Una hoja blanca con banda de color"]]},
 {k:"doc",n:"Minutas y documentos",d:"Minutas, cartas, informes y actas en hoja vertical",sz:"a4",styles:[["editorial","Editorial","Título grande, resumen y datos destacados"],["portada","Con portada","Portada, índice y hojas numeradas"],["innovadora","Innovadora","Banda oscura de la marca y acentos"]]},
 {k:"libro",n:"Libro interactivo",d:"Un cuaderno con espiral que se hojea",sz:"book",styles:[["espiral","Espiral","Panel de color y espiral a la izquierda"],["limpio","Limpio","Hoja blanca con línea de acento"]]},
 {k:"pres",n:"Presentaciones",d:"Láminas horizontales 16:9",sz:"slide",styles:[["grid","Cuadrícula","Fondo claro con cuadrícula y fichas de dato"],["corporativa","Corporativa","Gris claro con círculos de la marca"],["oscura","Oscura","Fondo de la marca y acentos de color"]]}];
const FMk=k=>FM.find(f=>f.k===k)||FM[0];
const SUBS=[["minuta","Minuta"],["propuesta","Propuesta"],["informe","Informe"],["carta","Carta"],["acta","Acta"],["requerimiento","Requerimiento"]];
const STARTER={
 cot:"# Quiénes somos\n\n# Qué incluye\n- \n\n# Cómo trabajamos\n",
 minuta:"# Asistentes\n- \n\n# Temas\n- \n\n# Acuerdos\n- \n\n# Próximos pasos\n- ",
 propuesta:"# Objetivo\n\n# Qué incluye\n- \n\n# Cómo lo hacemos\n\n# Próximos pasos\n- ",
 informe:"# Resumen\n\n# Resultados\n\n# Recomendaciones\n- ",
 carta:"",acta:"# Asistentes\n- \n\n# Orden del día\n- \n\n# Acuerdos\n- ",requerimiento:"# Qué se necesita\n\n# Para cuándo\n\n# Responsables\n- ",
 libro:"# Introducción\n\n# Nuestra historia\n\n# Lo que hacemos\n",
 pres:"# Agenda\n- \n\n# El reto\n\n# La propuesta\n- \n\n# Próximos pasos\n- "};
const CUR=[["Q","Q"],["USD","USD"],["$","$"],["€","€"],["MXN","MXN"]];

/* ---------- colores (todo en hex o rgba: html2canvas no lee color-mix) ---------- */
const hx=h=>{h=String(h||"").trim();if(/^#[0-9a-f]{3}$/i.test(h))h="#"+h.slice(1).split("").map(x=>x+x).join("");return /^#[0-9a-f]{6}$/i.test(h)?h.toUpperCase():null};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lu=h=>{const [r,g,b]=rgb(h);return .2126*r+.7152*g+.0722*b};
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")};
const ra=(h,a)=>{const [r,g,b]=rgb(h);return `rgba(${r},${g},${b},${a})`};
function kit(c,ck){let k={};try{k=typeof mbK==="function"?mbK(c):{}}catch(e){}
  const P=hx(k.P)||hx(c.color)||"#F26A0A",A=hx(k.A)||P;let D=hx(k.D)||mix(P,"#000000",.86);if(lu(D)>70)D=mix(P,"#000000",.86);
  const L0=hx(k.L);const L=L0&&lu(L0)>205?L0:mix(P,"#FFFFFF",.94);
  const acc=ck==="A"?A:ck==="D"?mix(D,"#FFFFFF",lu(D)<40?.25:0):P;
  return {P,A,D,L,acc,ai:lu(acc)>160?mix(acc,"#000000",.42):acc,al:lu(acc)<120?mix(acc,"#FFFFFF",.5):acc,oa:lu(acc)>150?"#141414":"#FFFFFF",
    DF:k.DF||"var(--display)",BF:k.BF||"var(--body)",fd:k.fd||"",fb:k.fb||""}}
function vars(k){return `--a:${k.acc};--ai:${k.ai};--al:${k.al};--oa:${k.oa};--at:${ra(k.acc,.1)};--at2:${ra(k.acc,.2)};--at3:${ra(k.acc,.35)};--d:${k.D};--d2:${mix(k.D,"#FFFFFF",.07)};--d3:${mix(k.D,"#FFFFFF",.16)};--l:${k.L};--l2:${mix(k.L,k.acc,.06)};--g1:${k.acc};--g2:${mix(k.A===k.acc?k.P:k.A,k.acc,.25)};--df:${k.DF};--bf:${k.BF}`}
function logo(c,on,h){try{if(typeof mbLogo==="function")return mbLogo(c,"h",on,h)}catch(e){}
  const u=on==="light"?c.logoUrl:(c.logoOnDark||c.logoUrl);return u?`<img src="${E(u)}" alt="${E(c.name)}" style="height:${h}px;width:auto;${on!=="light"&&!c.logoOnDark?"filter:brightness(0) invert(1)":""}">`:`<b style="font-size:${Math.round(h*.6)}px">${E(c.name)}</b>`}
const cLogo=(d,h)=>d.toLogo&&/^(https:\/\/|data:image\/)/.test(d.toLogo)?`<img class="dm-cl" src="${E(d.toLogo)}" alt="${E(d.to||"Cliente")}" style="height:${h}px">`:"";
const site=c=>String(c.website||"").replace(/^https?:\/\//,"").replace(/\/$/,"");
const p2=n=>String(n).padStart(2,"0");
const fdate=s=>{if(!s)return"";const [y,m,d]=String(s).split("-");const M=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];return d&&m?`${+d} de ${M[+m-1]} de ${y}`:s};
const num=v=>{const n=Number(String(v??"").replace(/[^0-9.\-]/g,""));return isFinite(n)?n:0};
const money=(v,cur)=>`${cur||"Q"} ${num(v).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
function totals(d){const sub=(d.items||[]).reduce((a,i)=>a+num(i.q||0)*num(i.p||0),0);const disc=sub*num(d.disc)/100;const base=sub-disc;const tax=base*num(d.tax)/100;return {sub,disc,tax,total:base+tax}}

/* ---------- texto: # sección, ## subtítulo, - viñeta, !! 73% | dato, > cita, a | b tabla ---------- */
function parse(txt){const L=String(txt||"").replace(/\r/g,"").split("\n");const secs=[];let cur={t:"",b:[]};const push=b=>cur.b.push(b);let i=0;
  while(i<L.length){const l=L[i];const t=l.trim();
    if(!t){i++;continue}
    if(/^#\s+/.test(t)){if(cur.t||cur.b.length)secs.push(cur);cur={t:t.replace(/^#\s+/,""),b:[]};i++;continue}
    if(/^#{2,3}\s+/.test(t)){push({k:"h",v:t.replace(/^#+\s+/,"")});i++;continue}
    if(/^!!/.test(t)){const [a,...r]=t.replace(/^!!\s*/,"").split("|");if(a.trim())push({k:"st",v:a.trim(),t:r.join("|").trim()});i++;continue}
    if(/^>\s?/.test(t)){push({k:"q",v:t.replace(/^>\s?/,"")});i++;continue}
    if(/^[-•*]\s*/.test(t)&&!/^-{3,}$/.test(t)){const it=[];while(i<L.length&&/^\s*[-•*]\s*/.test(L[i])&&!/^\s*-{3,}\s*$/.test(L[i])){const v=L[i].replace(/^\s*[-•*]\s*/,"").trim();if(v)it.push(v);i++}if(it.length)push({k:"ul",v:it});continue}
    if(t.includes("|")){const rows=[];while(i<L.length&&L[i].includes("|")&&!/^!!/.test(L[i].trim())){const r=L[i].split("|").map(x=>x.trim());if(!r.every(x=>!x||/^:?-{2,}:?$/.test(x)))rows.push(r.filter((x,j)=>x||j<r.length-1||r.length<3));i++}if(rows.length)push({k:"tb",v:rows});continue}
    const p=[];while(i<L.length&&L[i].trim()&&!/^(#|!!|>|[-•*]\s*)/.test(L[i].trim())&&!L[i].includes("|")){p.push(L[i].trim());i++}push({k:"p",v:p.join(" ")})}
  if(cur.t||cur.b.length)secs.push(cur);return secs}
function blk(b,o){o=o||{};
  if(b.k==="p")return `<p class="dm-p">${E(b.v)}</p>`;
  if(b.k==="h")return `<h4 class="dm-h4">${E(b.v)}</h4>`;
  if(b.k==="q")return `<blockquote class="dm-q">${E(b.v)}</blockquote>`;
  if(b.k==="st")return `<div class="dm-sts"><div class="dm-st"><b>${E(b.v)}</b><span>${E(b.t)}</span></div></div>`;
  if(b.k==="ul"){if(o.tiles&&b.v.length<=3&&b.v.every(x=>x.length<=150))return `<div class="dm-tiles n${b.v.length}">${b.v.map((x,i)=>`<div class="dm-tile"><i>${p2(i+1)}</i><span>${E(x)}</span></div>`).join("")}</div>`;
    return `<ul class="dm-ul">${b.v.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`}
  if(b.k==="tb"){const n=Math.max(...b.v.map(r=>r.length));const fill=r=>r.concat(Array(n-r.length).fill(""));return `<div class="dm-tb" style="--n:${n}"><div class="dm-tr th">${fill(b.v[0]).map(x=>`<span>${E(x)}</span>`).join("")}</div>${b.v.slice(1).map(r=>`<div class="dm-tr">${fill(r).map(x=>`<span>${E(x)}</span>`).join("")}</div>`).join("")}</div>`}
  return ""}
/* junta datos seguidos en una sola fila */
function blocks(sec,o){const out=[];let st=[];const flush=()=>{if(st.length){out.push(`<div class="dm-sts n${Math.min(st.length,4)}">${st.map(b=>`<div class="dm-st"><b>${E(b.v)}</b><span>${E(b.t)}</span></div>`).join("")}</div>`);st=[]}};
  for(const b of sec.b){if(b.k==="st"){st.push(b);if(st.length===4)flush();continue}flush();out.push(blk(b,o))}flush();
  if(!out.length&&o&&o.ph)out.push(`<p class="dm-p dm-ph">${E(o.ph)}</p>`);return out}

/* ---------- reparto en hojas: mide en una copia fuera de pantalla ---------- */
function host(){let h=document.getElementById("dm-host");if(!h){h=document.createElement("div");h.id="dm-host";h.className="dm-hostbox";document.body.appendChild(h)}return h}
function flow(build,bls){pcss();const h=host();const pages=[];let cur=[];
  const fits=(arr,i)=>{h.innerHTML=build(arr.join(""),i);const b=h.querySelector(".dm-body");return !b||b.scrollHeight<=b.clientHeight+2};
  for(const bl of bls){cur.push(bl);if(!fits(cur,pages.length)&&cur.length>1){cur.pop();pages.push(cur);cur=[bl]}}
  pages.push(cur);h.innerHTML="";return pages.map(p=>p.join(""))}

/* ===================== PLANTILLAS ===================== */
const ftr=(c,n,t,cls)=>`<footer class="dm-ft ${cls||""}"><span>${E(c.name)}${site(c)?" · "+E(site(c)):""}</span><span>${p2(n)} / ${p2(t)}</span></footer>`;
const CUR_OF=d=>d.cur||"Q";
function itemRows(d,ph){const it=(d.items||[]).filter(i=>i.d||i.x||num(i.p));const cur=CUR_OF(d);
  if(!it.length)return [`<div class="dm-row dm-ph"><span>01</span><b>Escribe el primer concepto<small>Detalle o alcance</small></b><span>—</span><span>1</span><span>—</span></div>`];
  return it.map((i,n)=>`<div class="dm-row"><span>${p2(n+1)}</span><b>${E(i.d||"Concepto")}${i.x?`<small>${E(i.x)}</small>`:""}</b><span>${E(money(i.p,cur))}</span><span>${E(String(num(i.q||1)))}</span><span>${E(money(num(i.q||1)*num(i.p),cur))}</span></div>`)}
function totBox(d,cls){const t=totals(d),cur=CUR_OF(d);
  return `<div class="dm-tot ${cls||""}"><div><span>Subtotal</span><b>${E(money(t.sub,cur))}</b></div>${num(d.disc)?`<div><span>Descuento ${E(String(num(d.disc)))}%</span><b>− ${E(money(t.disc,cur))}</b></div>`:""}${num(d.tax)?`<div><span>Impuesto ${E(String(num(d.tax)))}%</span><b>${E(money(t.tax,cur))}</b></div>`:""}<div class="dm-gt"><span>Total</span><b>${E(money(t.total,cur))}</b></div></div>`}
function notesBox(d,ph){const pay=String(d.pay||"").trim(),nt=String(d.notes||"").trim();
  if(!pay&&!nt)return ph?`<div class="dm-terms dm-ph"><h5>Forma de pago y condiciones</h5><p>Escribe cómo se paga y las condiciones.</p></div>`:"";
  const lines=s=>s.split("\n").map(x=>x.replace(/^[-•*]\s*/,"").trim()).filter(Boolean);
  return `<div class="dm-terms">${pay?`<div><h5>Forma de pago</h5>${lines(pay).map(x=>`<p>${E(x)}</p>`).join("")}</div>`:""}${nt?`<div><h5>Condiciones</h5>${lines(nt).map(x=>`<p>${E(x)}</p>`).join("")}</div>`:""}</div>`}
const sign=d=>{const k=d.contact||{};return k.n?`<div class="dm-sign"><i></i><b>${E(k.n)}</b><span>${E(k.r||"")}</span></div>`:""};

/* ---- Cotización · Degradado ---- */
function cotDeg(c,d,k,ph){const T="dm-pg a4 t-deg";const cur=CUR_OF(d);
  const head=`<header class="deg-hd"><div class="deg-top"><span class="dm-lg">${logo(c,"dark",34)}</span><div class="deg-meta"><span>Fecha<b>${E(fdate(d.date))}</b></span>${d.valid?`<span>Válida hasta<b>${E(fdate(d.valid))}</b></span>`:""}</div></div>
    <div class="deg-mid"><div><h1>Cotización</h1><span class="deg-ref">${d.ref?"# "+E(d.ref):""}</span></div><div class="deg-to">${cLogo(d,30)}<small>Para</small><b>${E(d.to||"Nombre del cliente")}</b>${d.toSub?`<span>${E(d.toSub)}</span>`:""}</div></div></header>`;
  const thead=`<div class="dm-row th"><span>No.</span><b>Concepto</b><span>Precio</span><span>Cant.</span><span>Total</span></div>`;
  const bls=[...itemRows(d,ph),`<div class="deg-foot">${notesBox(d,ph)}<div class="deg-r">${totBox(d)}${sign(d)}</div></div>`];
  const build=(body,i)=>`<div class="${T}${i?" cont":""}" style="${vars(k)}">${i?`<header class="deg-hd sm"><span class="dm-lg">${logo(c,"dark",24)}</span><b>Cotización ${E(d.ref||"")}</b></header>`:head}<div class="dm-body"><div class="deg-tbl">${thead}${body}</div></div>${ftr(c,i+1,0)}</div>`;
  const pg=flow(build,bls);return pg.map((b,i)=>build(b,i).replace(/<span>\d\d \/ 00<\/span>/,`<span>${p2(i+1)} / ${p2(pg.length)}</span>`))}
/* ---- Cotización · Clara ---- */
function cotClara(c,d,k,ph){const T="dm-pg a4 t-cla";
  const head=`<header class="cla-hd"><div class="cla-b"><span class="dm-lg">${logo(c,"light",36)}</span></div><div class="cla-t"><h1>Cotización</h1><span>${E(fdate(d.date))}</span>${d.ref?`<span># ${E(d.ref)}</span>`:""}</div></header>
   <div class="cla-pt"><div><small>De</small><b>${E(c.name)}</b>${site(c)?`<span>${E(site(c))}</span>`:""}</div><div class="cla-to">${cLogo(d,28)}<small>Para</small><b>${E(d.to||"Nombre del cliente")}</b>${d.toSub?`<span>${E(d.toSub)}</span>`:""}</div>${d.valid?`<div><small>Válida hasta</small><b>${E(fdate(d.valid))}</b></div>`:""}</div>`;
  const thead=`<div class="dm-row th"><span>No.</span><b>Concepto</b><span>Precio</span><span>Cant.</span><span>Total</span></div>`;
  const ct=d.contact||{};
  const bls=[...itemRows(d,ph),`<div class="cla-sum"><div class="cla-th">Gracias por su confianza</div>${totBox(d,"cla")}</div>`,`<div class="cla-cols"><div><h5>Contacto</h5>${ct.n?`<p>${E(ct.n)}${ct.r?" · "+E(ct.r):""}</p>`:""}${ct.t?`<p>${E(ct.t)}</p>`:""}${ct.e?`<p>${E(ct.e)}</p>`:""}${!ct.n&&!ct.t&&!ct.e?`<p class="dm-ph">Nombre, teléfono y correo</p>`:""}</div>${notesBox(d,ph).replace('class="dm-terms','class="dm-terms cla')}</div>`];
  const build=(body,i)=>`<div class="${T}${i?" cont":""}" style="${vars(k)}">${i?`<header class="cla-hd sm"><span class="dm-lg">${logo(c,"light",24)}</span><b>Cotización ${E(d.ref||"")}</b></header>`:head}<div class="dm-body"><div class="cla-tbl">${thead}${body}</div></div>${ftr(c,i+1,0,"cla")}</div>`;
  const pg=flow(build,bls);return pg.map((b,i)=>build(b,i).replace(/<span>\d\d \/ 00<\/span>/,`<span>${p2(i+1)} / ${p2(pg.length)}</span>`))}
/* ---- Cotización · Propuesta ejecutiva (como la de BEX) ---- */
function cotEje(c,d,k,ph){const V=vars(k);const secs=parse(d.text).filter(s=>s.t||s.b.length);const out=[];const arc=`<svg class="eje-arc" viewBox="0 0 794 1123" preserveAspectRatio="none" aria-hidden="true"><path d="M-40 900 C 260 760, 560 420, 860 -40" fill="none" stroke="${ra(k.al,.85)}" stroke-width="2"/><path d="M-40 960 C 300 800, 600 470, 900 0" fill="none" stroke="${ra(k.al,.25)}" stroke-width="1"/></svg>`;
  const pgH=(inner,cls,n)=>`<div class="dm-pg a4 t-eje ${cls||""}" style="${V}">${inner}${n?`<footer class="eje-ft"><span class="dm-lg">${logo(c,"dark",16)}</span><span>— ${p2(n)}</span></footer>`:""}</div>`;
  out.push(pgH(`${arc}<div class="eje-glow"></div><div class="eje-cv"><span class="dm-lg">${logo(c,"dark",46)}</span><div class="eje-cvt"><span class="eje-k">${E(d.kicker||"Propuesta")}</span><h1>${E(d.title||"Título de la propuesta")}</h1>${d.sub2?`<p>${E(d.sub2)}</p>`:""}<div class="eje-to"><i></i><small>Preparado para</small>${cLogo(d,34)}<b>${E(d.to||"Nombre del cliente")}</b></div></div><span class="eje-date">${E(fdate(d.date))}${d.ref?" · "+E(d.ref):""}</span></div>`,"cv"));
  // secciones (cada una en su hoja; si no cabe, sigue en otra)
  const secPages=[];secs.forEach((s,si)=>{const bl=blocks(s,{tiles:true,ph:ph?"Escribe aquí el contenido de esta sección":""});
    const build=(body,i)=>pgH(`<div class="eje-in">${i?"":`<span class="eje-n">${p2(si+1)} <i></i></span><h2>${E(s.t||"Sección")}</h2>`}<div class="dm-body eje-body">${body}</div></div>`,"",1);
    const pg=flow(build,bl);pg.forEach((b,i)=>secPages.push({si,i,body:b,t:s.t}))});
  const invN=secs.length+1;
  const hasIdx=secs.length>1;const first=2+(hasIdx?1:0);
  if(hasIdx){const items=secs.map((s,i)=>{const pn=first+secPages.findIndex(p=>p.si===i);return `<li><span>${p2(i+1)}</span><b>${E(s.t||"Sección")}</b><i></i><em>${p2(pn)}</em></li>`});
    items.push(`<li><span>${p2(invN)}</span><b>${E(d.planName?"Inversión":"Inversión")}</b><i></i><em>${p2(first+secPages.length)}</em></li>`);
    out.push(pgH(`<div class="eje-in"><h2 class="eje-big">Contenido</h2><ol class="eje-idx">${items.join("")}</ol></div>`,"",2))}
  secPages.forEach((p,j)=>{const s=secs[p.si];out.push(pgH(`<div class="eje-in">${p.i?"":`<span class="eje-n">${p2(p.si+1)} <i></i></span><h2>${E(s.t||"Sección")}</h2>`}<div class="dm-body eje-body">${p.body}</div></div>`,"",out.length+1))});
  // inversión
  const t=totals(d),cur=CUR_OF(d);const it=(d.items||[]).filter(i=>i.d||num(i.p));
  const rows=it.length?it.map(i=>`<div class="eje-r"><span class="eje-dot"></span><span><b>${E(i.d||"Concepto")}</b>${i.x?`<small>${E(i.x)}</small>`:""}</span><em>${num(i.q||1)>1?E(String(num(i.q)))+" × ":""}${E(money(i.p,cur))}</em></div>`).join(""):`<div class="eje-r dm-ph"><span class="eje-dot"></span><span><b>Escribe el primer concepto</b><small>Detalle o alcance</small></span><em>—</em></div>`;
  const nt=String(d.notes||"").split("\n").map(x=>x.replace(/^[-•*]\s*/,"").trim()).filter(Boolean);
  out.push(pgH(`<div class="eje-in"><span class="eje-n">${p2(invN)} <i></i></span><h2>Inversión</h2>
    <div class="eje-plan"><div class="eje-ph"><span class="eje-gem"></span><b>${E(d.planName||"Propuesta económica")}</b></div><div class="eje-rh"><span>Concepto</span><span>Costo</span></div>${rows}
     <div class="eje-chips">${num(d.disc)?`<span>Descuento ${E(String(num(d.disc)))}%</span>`:""}${num(d.tax)?`<span>Impuesto ${E(String(num(d.tax)))}%</span>`:""}${d.valid?`<span>Válida hasta ${E(fdate(d.valid))}</span>`:""}<span class="on">Total ${E(money(t.total,cur))}</span></div></div>
    ${d.pay?`<div class="eje-pay"><h5>Forma de pago</h5><p>${E(d.pay)}</p></div>`:""}
    <div class="eje-sigs"><span>Nombre de contacto</span><span>Teléfono</span><span>Firma</span></div>
    ${nt.length?`<div class="eje-obs"><h5>Observaciones</h5><ul>${nt.map(x=>`<li>${E(x)}</li>`).join("")}</ul></div>`:ph?`<div class="eje-obs dm-ph"><h5>Observaciones</h5><ul><li>Escribe las condiciones de la propuesta</li></ul></div>`:""}</div>`,"",out.length+1));
  const ct=d.contact||{};
  out.push(pgH(`<div class="eje-in eje-ct"><div class="eje-cth">${ct.n?`<h2>${E(ct.n)}</h2>`:`<h2 class="dm-ph">Nombre de contacto</h2>`}${ct.r?`<p>${E(ct.r)}</p>`:""}${ct.t?`<p class="eje-tel">${E(ct.t)}</p>`:""}</div>
    <div class="eje-card"><span class="dm-lg">${logo(c,"dark",40)}</span><div>${ct.e?`<p>${E(ct.e)}</p>`:""}${site(c)?`<p>${E(site(c))}</p>`:""}${c.address?`<p>${E(c.address)}</p>`:""}</div></div>${d.toLogo?`<div class="eje-cl"><small>Preparado para</small>${cLogo(d,46)}<b>${E(d.to||"")}</b></div>`:""}</div>`,"",out.length+1));
  out.push(pgH(`${arc}<div class="eje-glow b"></div><div class="eje-back"><span class="dm-lg">${logo(c,"dark",64)}</span><i></i></div>`,"cv"));
  return out}

/* ---- Documento · Editorial ---- */
function docEdi(c,d,k,ph){const secs=parse(d.text);const subN=(SUBS.find(s=>s[0]===d.sub)||SUBS[0])[1];
  const intro=secs[0]&&!secs[0].t?secs.shift():null;const lead=intro?intro.b.filter(b=>b.k==="p").map(b=>b.v).join(" "):"";
  const stats=intro?intro.b.filter(b=>b.k==="st").slice(0,3):[];
  const head=`<header class="edi-hd"><span class="dm-lg">${logo(c,"light",26)}</span><span class="edi-tag">${E(subN)}${d.ref?" · "+E(d.ref):""}</span></header>
   <div class="edi-k"><i></i>${E(subN)}</div><h1 class="edi-ti">${E(d.title||"Título del documento")}</h1>
   <div class="edi-ov"><div><h3>Resumen</h3>${lead?`<p>${E(lead)}</p>`:`<p class="dm-ph">Escribe un párrafo antes de la primera sección y aparece aquí como resumen.</p>`}</div>
    <aside class="edi-card">${cLogo(d,28)}<b>${E(d.to||"Para")}</b><span>${E(fdate(d.date))}</span>${stats.length?`<div class="edi-sts">${stats.map(s=>`<div><b>${E(s.v)}</b><span>${E(s.t)}</span></div>`).join("")}</div>`:""}</aside></div>`;
  const bls=[];secs.forEach(s=>{if(s.t)bls.push(`<h2 class="dm-h2">${E(s.t)}</h2>`);blocks(s,{tiles:true,ph:ph?"Escribe aquí el contenido":""}).forEach(b=>bls.push(b))});
  if(intro)intro.b.filter(b=>b.k!=="p"&&b.k!=="st").forEach(b=>bls.unshift(blk(b,{tiles:true})));
  const build=(body,i)=>`<div class="dm-pg a4 t-edi${i?" cont":""}" style="${vars(k)}">${i?`<header class="edi-hd"><span class="dm-lg">${logo(c,"light",22)}</span><span class="edi-tag">${E(d.title||subN)}</span></header>`:head}<div class="dm-body">${body}</div><footer class="dm-ft edi"><span><i></i>${E(site(c)||c.name)}</span><span>${p2(i+1)} / 00</span></footer></div>`;
  const pg=flow(build,bls);return pg.map((b,i)=>build(b,i).replace(/<span>\d\d \/ 00<\/span>/,`<span>${p2(i+1)} / ${p2(pg.length)}</span>`))}
/* ---- Documento · Con portada ---- */
function docPor(c,d,k,ph){const secs=parse(d.text).filter(s=>s.t||s.b.length);const subN=(SUBS.find(s=>s[0]===d.sub)||SUBS[0])[1];const V=vars(k);
  const bls=[];const at=[];secs.forEach((s,si)=>{if(s.t){bls.push(`<h2 class="dm-h2" data-s="${si}">${E(s.t)}</h2>`)}blocks(s,{ph:ph?"Escribe aquí el contenido":""}).forEach(b=>bls.push(b))});
  const build=(body,i)=>`<div class="dm-pg a4 t-por" style="${V}"><header class="por-hd"><span class="dm-lg">${logo(c,"light",22)}</span><span>${E(d.title||subN)}</span></header><div class="dm-body">${body}</div><footer class="por-ft"><span>${E(c.name)}</span><b>${p2(i+3)}</b></footer></div>`;
  const pg=flow(build,bls);const pageOf=si=>{const j=pg.findIndex(b=>b.includes(`data-s="${si}"`));return j<0?3:j+3};
  const cover=`<div class="dm-pg a4 t-por cv" style="${V}"><div class="por-top"><span class="por-o"></span><span class="por-o b"></span><span class="dm-lg">${logo(c,"dark",40)}</span><div><span class="por-k">${E(subN)}</span><h1>${E(d.title||"Título del documento")}</h1>${d.sub2?`<p>${E(d.sub2)}</p>`:""}</div></div>
    <div class="por-bot"><div><small>Para</small>${cLogo(d,30)}<b>${E(d.to||"Nombre del cliente")}</b></div><div><small>Fecha</small><b>${E(fdate(d.date))}</b></div>${d.ref?`<div><small>Referencia</small><b>${E(d.ref)}</b></div>`:""}</div></div>`;
  const idx=`<div class="dm-pg a4 t-por" style="${V}"><header class="por-hd"><span class="dm-lg">${logo(c,"light",22)}</span><span>${E(d.title||subN)}</span></header><div class="por-idx"><h2>Contenido</h2><ol>${secs.filter(s=>s.t).map((s,i)=>`<li><b>${E(s.t)}</b><i></i><span>${p2(pageOf(secs.indexOf(s)))}</span></li>`).join("")||`<li class="dm-ph"><b>Las secciones aparecen aquí</b><i></i><span>03</span></li>`}</ol></div><footer class="por-ft"><span>${E(c.name)}</span><b>02</b></footer></div>`;
  return [cover,idx,...pg.map((b,i)=>build(b,i))]}
/* ---- Documento · Innovadora ---- */
function docInn(c,d,k,ph){const secs=parse(d.text);const subN=(SUBS.find(s=>s[0]===d.sub)||SUBS[0])[1];
  const bls=[];secs.forEach(s=>{if(s.t)bls.push(`<h2 class="dm-h2">${E(s.t)}</h2>`);blocks(s,{ph:ph?"Escribe aquí el contenido":""}).forEach(b=>bls.push(b))});
  const build=(body,i)=>`<div class="dm-pg a4 t-inn${i?" cont":""}" style="${vars(k)}"><div class="inn-top"><div class="inn-hd"><span class="dm-lg">${logo(c,"dark",32)}</span><span class="inn-ty"><span>${E(subN)}</span>${d.ref?`<b>${E(d.ref)}</b>`:""}</span></div>
   ${i?"":`<div class="inn-k">${E(subN)} · ${E(c.name)}</div><h1>${E(d.title||"Título del documento")}</h1><div class="inn-meta">${d.to||d.toLogo?`<span>Para${cLogo(d,22)}<b>${E(d.to||"")}</b></span>`:""}<span>Fecha<b>${E(fdate(d.date))}</b></span><span>De<b>${E(c.name)}</b></span></div>`}</div>
   <div class="dm-body inn-body">${body}</div>${ftr(c,i+1,0,"inn")}</div>`;
  const pg=flow(build,bls);return pg.map((b,i)=>build(b,i).replace(/<span>\d\d \/ 00<\/span>/,`<span>${p2(i+1)} / ${p2(pg.length)}</span>`))}

/* ---- Libro ---- */
const RINGS=n=>`<div class="lb-rings" aria-hidden="true">${Array.from({length:n},()=>"<i></i>").join("")}</div>`;
function libro(c,d,k,ph){const V=vars(k);const st=d.style==="limpio"?"t-lbl":"t-lbe";const all=parse(d.text);const intro=all[0]&&!all[0].t?all.shift():null;const secs=all.filter(s=>s.t||s.b.length);const out=[];const lead=d.sub2||(intro?intro.b.filter(b=>b.k==="p").map(b=>b.v).join(" "):"");
  out.push(`<div class="dm-pg book ${st} cv" style="${V}">${RINGS(13)}<div class="lb-cv"><span class="dm-lg">${logo(c,st==="t-lbe"?"dark":"light",44)}</span><div><span class="lb-k">${E(d.kicker||c.name)}</span><h1>${E(d.title||"Título del libro")}</h1>${lead?`<p>${E(lead)}</p>`:""}</div><div class="lb-to">${d.to||d.toLogo?`<small>Para</small>${cLogo(d,30)}<b>${E(d.to||"")}</b>`:""}<span>${E(fdate(d.date))}</span></div></div></div>`);
  secs.forEach((s,si)=>{const bl=blocks(s,{ph:ph?"Escribe aquí el contenido de este capítulo":""});
    const build=(body,i)=>`<div class="dm-pg book ${st}" style="${V}">${RINGS(13)}<aside class="lb-side"><span class="lb-n">${p2(si+1)}</span><b>${E(s.t||"Capítulo")}</b>${i?`<em>continúa</em>`:""}</aside><div class="lb-main"><header class="lb-hd"><span class="dm-lg">${logo(c,"light",20)}</span><span>Capítulo ${p2(si+1)}</span></header>${i?"":`<h2>${E(s.t||"Capítulo")}</h2>`}<div class="dm-body lb-body">${body}</div></div></div>`;
    flow(build,bl).forEach((b,i)=>out.push(build(b,i)))});
  out.push(`<div class="dm-pg book ${st} cv back" style="${V}">${RINGS(13)}<div class="lb-back"><span class="dm-lg">${logo(c,st==="t-lbe"?"dark":"light",52)}</span>${site(c)?`<span>${E(site(c))}</span>`:""}</div></div>`);
  return out}

/* ---- Presentación ---- */
function pres(c,d,k,ph){const V=vars(k);const st=d.style==="corporativa"?"t-pco":d.style==="oscura"?"t-pdk":"t-pgr";const all=parse(d.text);const intro=all[0]&&!all[0].t?all.shift():null;const secs=all.filter(s=>s.t||s.b.length);const lead=d.sub2||(intro?intro.b.filter(b=>b.k==="p").map(b=>b.v).join(" "):"");const N=secs.length+2;
  const hd=(n,dark)=>`<header class="ps-hd"><span class="dm-lg">${logo(c,dark?"dark":"light",22)}</span><span>${E(d.title||"")}<b>${p2(n)}</b></span></header>`;
  const isDark=i=>st==="t-pdk"||(st==="t-pgr"&&i%3===1);
  const out=[];
  out.push(`<div class="dm-pg slide ${st} ps-cv${st==="t-pdk"?" dk":""}" style="${V}">${hd(1,st==="t-pdk")}<div class="ps-cvl"><span class="ps-chip">${E(d.kicker||(d.to?"Para "+d.to:c.name))}</span><h1>${E(d.title||"Título de la presentación")}</h1>${lead?`<p>${E(lead)}</p>`:`<p class="dm-ph">Escribe un subtítulo corto</p>`}<div class="ps-meta"><span class="ps-btn">${E(fdate(d.date))}</span>${d.ref?`<span>${E(d.ref)}</span>`:""}</div></div>
    <div class="ps-cvr"><div class="ps-circ"><span class="dm-lg">${logo(c,"dark",56)}</span></div>${d.toLogo?`<div class="ps-tile">${cLogo(d,34)}</div>`:`<div class="ps-tile acc"><b>${p2(secs.length)}</b><span>temas</span></div>`}</div></div>`);
  secs.forEach((s,i)=>{const dk=isDark(i);const sts=s.b.filter(b=>b.k==="st");const uls=s.b.filter(b=>b.k==="ul").flatMap(b=>b.v);const ps=s.b.filter(b=>b.k==="p").map(b=>b.v);const q=s.b.find(b=>b.k==="q");const tb=s.b.find(b=>b.k==="tb");const n=i+2;
    let inner;
    if(q&&!uls.length&&!sts.length)inner=`<div class="ps-quote"><span>“</span><blockquote>${E(q.v)}</blockquote>${s.t?`<b>${E(s.t)}</b>`:""}</div>`;
    else if(sts.length>=2)inner=`<div class="ps-two"><div><span class="ps-k">${p2(n-1)}</span><h2>${E(s.t||"")}</h2>${ps[0]?`<p>${E(ps[0])}</p>`:""}</div><div class="ps-sts n${Math.min(sts.length,4)}">${sts.slice(0,4).map((x,j)=>`<div class="${j===0?"acc":""}"><b>${E(x.v)}</b><span>${E(x.t)}</span></div>`).join("")}</div></div>`;
    else if(tb)inner=`<div class="ps-one"><span class="ps-k">${p2(n-1)}</span><h2>${E(s.t||"")}</h2>${blk(tb)}</div>`;
    else if(uls.length)inner=`<div class="ps-two"><div><span class="ps-k">${p2(n-1)}</span><h2>${E(s.t||"")}</h2>${ps[0]?`<p>${E(ps[0])}</p>`:""}${sts[0]?`<div class="ps-badge"><b>${E(sts[0].v)}</b><span>${E(sts[0].t)}</span></div>`:""}</div><ul class="ps-ul${uls.length>4?" two":""}">${uls.slice(0,8).map(x=>`<li><i></i><span>${E(x)}</span></li>`).join("")}</ul></div>`;
    else inner=`<div class="ps-two txt"><div><span class="ps-k">${p2(n-1)}</span><h2>${E(s.t||"")}</h2>${ps.length?ps.slice(0,2).map(x=>`<p>${E(x)}</p>`).join(""):ph?`<p class="dm-ph">Escribe aquí el texto de esta lámina, o viñetas con «-» y datos con «!!».</p>`:""}</div><div class="ps-big"><b>${sts[0]?E(sts[0].v):p2(n-1)}</b>${sts[0]?`<span>${E(sts[0].t)}</span>`:""}</div></div>`;
    out.push(`<div class="dm-pg slide ${st}${dk?" dk":""}" style="${V}">${hd(n,dk)}${inner}</div>`)});
  const ct=d.contact||{};
  out.push(`<div class="dm-pg slide ${st} dk ps-end" style="${V}">${hd(N,true)}<div class="ps-endi"><h2>Gracias</h2><p>${[ct.n,ct.r].filter(Boolean).map(E).join(" · ")}</p><p>${[ct.t,ct.e,site(c)].filter(Boolean).map(E).join("  ·  ")}</p><div class="ps-logos"><span class="dm-lg">${logo(c,"dark",40)}</span>${d.toLogo?`<i></i>${cLogo(d,36)}`:""}</div></div></div>`);
  return out}

function pages(c,d,ph){const k=kit(c,d.color);pcss();
  if(d.fmt==="cot")return d.style==="degradado"?cotDeg(c,d,k,ph):d.style==="clara"?cotClara(c,d,k,ph):cotEje(c,d,k,ph);
  if(d.fmt==="doc")return d.style==="portada"?docPor(c,d,k,ph):d.style==="innovadora"?docInn(c,d,k,ph):docEdi(c,d,k,ph);
  if(d.fmt==="libro")return libro(c,d,k,ph);
  return pres(c,d,k,ph)}
const szOf=d=>SZ[FMk(d.fmt).sz];

/* ===================== ESTILOS DE LAS HOJAS ===================== */
const PCSS=`
.dm-hostbox{position:fixed;left:-30000px;top:0;pointer-events:none;visibility:hidden}
.dm-pg{position:relative;overflow:hidden;box-sizing:border-box;background:#fff;color:#1c1c1f;font-family:var(--bf);font-size:13.5px;line-height:1.6;-webkit-font-smoothing:antialiased}
.dm-pg *{box-sizing:border-box}.dm-pg.a4{width:794px;height:1123px}.dm-pg.book{width:1123px;height:794px}.dm-pg.slide{width:1280px;height:720px}
.dm-pg h1,.dm-pg h2,.dm-pg h3,.dm-pg h4,.dm-pg h5{font-family:var(--df);margin:0;line-height:1.12}
.dm-pg p{margin:0 0 10px}.dm-lg{display:inline-flex;align-items:center}.dm-lg img{display:block;width:auto}.dm-lg .mb-lg{display:inline-flex}
.dm-cl{display:block;width:auto;max-width:180px;object-fit:contain}
.dm-body{flex:1;min-height:0;overflow:hidden}
.dm-ph{opacity:.42;font-style:italic}.dm-export .dm-ph{display:none!important}
.dm-p{margin:0 0 11px}
.dm-h2{display:flex;align-items:center;gap:10px;font:800 11.5px/1.3 var(--bf)!important;letter-spacing:.16em;text-transform:uppercase;color:var(--ai);margin:24px 0 10px!important}.dm-h2:first-child{margin-top:0!important}
.dm-h2::before{content:"";width:22px;height:2px;background:var(--a);flex:none}
.dm-h4{font:700 14px/1.3 var(--bf)!important;margin:14px 0 6px!important}
.dm-ul{margin:0 0 12px;padding:0 0 0 18px}.dm-ul li{margin:0 0 6px}.dm-ul li::marker{color:var(--a)}
.dm-q{margin:6px 0 16px;padding:12px 18px;border-left:3px solid var(--a);background:var(--at);font-size:15px;font-style:italic}
.dm-sts{display:grid;grid-template-columns:repeat(var(--c,3),1fr);gap:12px;margin:6px 0 18px}.dm-sts.n1{--c:1}.dm-sts.n2{--c:2}.dm-sts.n3{--c:3}.dm-sts.n4{--c:4}
.dm-st{padding:14px 16px;border-radius:12px;background:var(--at);border:1px solid var(--at2)}.dm-st b{display:block;font:700 26px/1.05 var(--df);color:var(--ai);letter-spacing:-.02em}.dm-st span{display:block;margin-top:6px;font-size:11.5px;line-height:1.4;color:#55565b}
.dm-tiles{display:grid;gap:12px;margin:8px 0 18px}.dm-tiles.n1{grid-template-columns:1fr}.dm-tiles.n2{grid-template-columns:1fr 1fr}.dm-tiles.n3{grid-template-columns:1fr 1fr 1fr}
.dm-tile{padding:16px;border-radius:12px;background:var(--a);color:var(--oa);font-size:12.5px;line-height:1.45}.dm-tile i{display:block;font:800 10px var(--bf);letter-spacing:.16em;opacity:.75;margin-bottom:8px;font-style:normal}
.dm-tb{margin:4px 0 16px;border-radius:10px;overflow:hidden;border:1px solid #e6e6e9;font-size:12.5px}.dm-tr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}.dm-tr span{padding:8px 11px;border-top:1px solid #ececef}
.dm-tr.th span{background:var(--d);color:#fff;font-weight:700;font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;border-top:0}
.dm-ft{position:absolute;left:64px;right:64px;bottom:26px;display:flex;justify-content:space-between;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#8a8b90}
/* filas de conceptos */
.dm-row{display:grid;grid-template-columns:44px minmax(0,1fr) 108px 52px 118px;gap:8px;align-items:center;padding:11px 14px;font-size:12.5px}.dm-row>span{text-align:right;font-variant-numeric:tabular-nums}.dm-row>span:first-child{text-align:left;color:#8a8b90;font-weight:700}
.dm-row b{font-weight:600;display:flex;flex-direction:column}.dm-row small{font-weight:400;color:#77787d;font-size:11px;margin-top:2px}
.dm-row.th{font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
.dm-tot>div{display:flex;justify-content:space-between;gap:16px;padding:6px 2px;font-size:12.5px}.dm-tot b{font-variant-numeric:tabular-nums}
.dm-gt{margin-top:8px;padding:12px 16px!important;border-radius:999px;background:linear-gradient(90deg,var(--g1),var(--g2));color:var(--oa);font-size:14px!important}.dm-gt b{font-size:16px}
.dm-terms h5{font:800 10.5px/1.3 var(--bf);letter-spacing:.14em;text-transform:uppercase;margin:0 0 6px;color:#1c1c1f}.dm-terms p{margin:0 0 4px;font-size:11.5px;color:#55565b}.dm-terms>div+div{margin-top:14px}
.dm-sign{margin-top:26px;text-align:center}.dm-sign i{display:block;height:1px;background:#c9c9ce;margin:0 auto 8px;width:170px}.dm-sign b{display:block;font-size:12.5px}.dm-sign span{font-size:11px;color:#77787d}
/* Degradado */
.t-deg{display:flex;flex-direction:column;padding:0 0 70px;background:#fff}
.deg-hd{position:relative;padding:40px 56px 86px;color:#fff;background:linear-gradient(110deg,var(--g1) 0%,var(--g2) 100%)}
.deg-hd::after{content:"";position:absolute;left:28px;right:28px;bottom:-1px;height:44px;background:#fff;border-radius:22px 22px 0 0}
.deg-top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}.deg-meta{display:flex;gap:26px;text-align:right}.deg-meta span{display:flex;flex-direction:column;font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;opacity:.78}.deg-meta b{font-size:12.5px;letter-spacing:0;text-transform:none;opacity:1;margin-top:3px}
.deg-mid{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;margin-top:34px}.deg-mid h1{font-size:50px;font-weight:800;letter-spacing:-.03em;text-transform:uppercase;color:#fff}.deg-ref{font-size:13px;font-weight:600;opacity:.85}
.deg-to{display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:3px;max-width:260px}.deg-to small{font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;opacity:.78}.deg-to b{font-size:15px}.deg-to span{font-size:11.5px;opacity:.85}.deg-to .dm-cl{margin-bottom:4px}
.deg-hd.sm{padding:26px 56px 56px;display:flex;justify-content:space-between;align-items:center}.deg-hd.sm b{font-size:13px}
.t-deg .dm-body{padding:0 44px;display:flex;flex-direction:column}
.deg-tbl{display:flex;flex-direction:column;gap:6px}.t-deg .dm-row{border-radius:12px}.t-deg .dm-row:nth-child(even){background:#f3f3f5}.t-deg .dm-row.th{background:transparent;color:#55565b;border-bottom:1px solid #e5e5e8;border-radius:0}
.deg-foot{display:grid;grid-template-columns:1fr 280px;gap:34px;margin-top:22px;padding:0 10px}
/* Clara */
.t-cla{display:flex;flex-direction:column;padding:56px 60px 70px;background:#fff}
.cla-hd{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}.cla-t{display:flex;flex-direction:column;align-items:flex-end;gap:2px}.cla-t h1{font-size:40px;font-weight:800;letter-spacing:-.02em;color:var(--ai);text-transform:uppercase}.cla-t span{font-size:12px;color:#55565b}
.cla-hd.sm{align-items:center;margin-bottom:18px}.cla-hd.sm b{font-size:13px;color:var(--ai)}
.cla-pt{display:grid;grid-template-columns:1fr 1fr auto;gap:24px;margin:34px 0 26px;padding-top:22px;border-top:1px solid #e6e6e9}.cla-pt small{display:block;font-size:10px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--ai);margin-bottom:4px}.cla-pt b{display:block;font-size:14px}.cla-pt span{font-size:11.5px;color:#66676c}.cla-to .dm-cl{margin-bottom:6px}
.cla-tbl .dm-row{border-bottom:1px solid #ececef}.cla-tbl .dm-row.th{background:var(--a);color:var(--oa);border:0;border-radius:6px}
.cla-sum{display:grid;grid-template-columns:1fr 300px;gap:30px;align-items:end;margin-top:18px}.cla-th{font:700 20px/1.2 var(--df);color:var(--ai)}
.dm-tot.cla .dm-gt{border-radius:6px;background:var(--d);color:#fff}
.cla-cols{display:grid;grid-template-columns:1fr 2fr;gap:30px;margin-top:34px;padding-top:16px;border-top:3px solid var(--a)}.cla-cols h5{font:800 10.5px/1.3 var(--bf);letter-spacing:.14em;text-transform:uppercase;margin:0 0 6px}.cla-cols p{font-size:11.5px;color:#55565b;margin:0 0 3px}
.dm-terms.cla{display:grid;grid-template-columns:1fr 1fr;gap:24px}.dm-terms.cla>div+div{margin-top:0}
.dm-ft.cla{left:60px;right:60px}
/* Propuesta ejecutiva */
.t-eje{background:var(--d);color:#e9e9ec}.t-eje .dm-p,.t-eje .dm-ul{color:#c9cad0;font-size:13px}.t-eje .dm-st{background:var(--d2);border-color:var(--d3)}.t-eje .dm-st b{color:var(--al)}.t-eje .dm-st span{color:#a9aab0}.t-eje .dm-q{background:var(--d2);color:#e9e9ec}
.t-eje .dm-tile{background:var(--d2);color:#e3e3e7;border:1px solid var(--d3)}.t-eje .dm-tile i{color:var(--al);opacity:1}.t-eje .dm-h4{color:#fff}.t-eje .dm-tb{border-color:var(--d3)}.t-eje .dm-tr span{border-color:var(--d3);color:#d5d6db}.t-eje .dm-tr.th span{background:var(--a);color:var(--oa)}
.eje-arc{position:absolute;inset:0;width:100%;height:100%}.eje-glow{position:absolute;right:-180px;top:-160px;width:620px;height:620px;border-radius:50%;background:radial-gradient(circle,var(--at3) 0%,rgba(0,0,0,0) 65%)}.eje-glow.b{right:auto;left:50%;top:50%;transform:translate(-50%,-50%)}
.eje-cv{position:relative;height:100%;padding:64px 60px 70px;display:flex;flex-direction:column;justify-content:space-between}
.eje-cvt{max-width:560px}.eje-k{display:block;font-size:11px;font-weight:800;letter-spacing:.32em;text-transform:uppercase;color:var(--al);margin-bottom:16px}
.eje-cv h1{font-size:44px;font-weight:700;letter-spacing:-.02em;color:#fff;text-transform:uppercase;line-height:1.06}.eje-cv p{margin:16px 0 0;font-size:15px;color:#c9cad0}
.eje-to{display:flex;flex-direction:column;gap:6px;margin-top:40px}.eje-to i{width:44px;height:2px;background:var(--a)}.eje-to small{font-size:10px;font-weight:700;letter-spacing:.24em;text-transform:uppercase;color:#a9aab0;margin-top:8px}.eje-to b{font-size:15px;color:#fff}
.eje-date{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#a9aab0}
.eje-in{position:relative;height:100%;padding:60px 60px 80px;display:flex;flex-direction:column}
.eje-n{display:flex;align-items:center;gap:10px;font-size:11px;font-weight:700;color:#a9aab0;letter-spacing:.1em}.eje-n i{width:34px;height:1px;background:var(--a)}
.eje-in h2{font-size:32px;font-weight:600;color:var(--al);margin:10px 0 24px!important;letter-spacing:-.01em}.eje-in h2.eje-big{font-size:40px;margin-bottom:34px!important}
.eje-body{flex:1}
.eje-idx{list-style:none;margin:0;padding:0}.eje-idx li{display:flex;align-items:center;gap:16px;padding:14px 0;border-bottom:1px solid var(--d3);font-size:14px}.eje-idx span{color:var(--al);font-size:11px;font-weight:700;width:22px}.eje-idx b{font-weight:500;color:#e9e9ec}.eje-idx i{flex:1}.eje-idx em{font-style:normal;color:#a9aab0;font-size:12px}
.eje-ft{position:absolute;left:60px;right:60px;bottom:28px;display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#8d8e94}
.eje-plan{border:1px solid var(--d3);border-radius:16px;overflow:hidden;background:var(--d2)}.eje-ph{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid var(--d3);font-size:15px}.eje-ph b{color:#fff;font-weight:600}.eje-gem{width:14px;height:14px;border-radius:3px;transform:rotate(45deg);background:var(--a)}
.eje-rh{display:flex;justify-content:space-between;padding:10px 20px;font-size:9.5px;letter-spacing:.2em;text-transform:uppercase;color:#8d8e94}
.eje-r{display:grid;grid-template-columns:16px 1fr auto;gap:12px;align-items:center;padding:14px 20px;border-top:1px solid var(--d3)}.eje-r b{display:block;font-size:12px;font-weight:600;color:#e9e9ec;text-transform:uppercase;letter-spacing:.02em}.eje-r small{display:block;font-size:11px;color:#a9aab0;margin-top:2px}.eje-r em{font-style:normal;font-weight:700;font-size:16px;color:#fff;white-space:nowrap}
.eje-dot{width:14px;height:14px;border-radius:50%;background:var(--a)}
.eje-chips{display:flex;flex-wrap:wrap;gap:8px;padding:14px 20px;border-top:1px solid var(--d3)}.eje-chips span{font-size:10.5px;padding:6px 12px;border-radius:999px;border:1px solid var(--d3);color:#c9cad0}.eje-chips .on{background:var(--a);color:var(--oa);border-color:var(--a);font-weight:700}
.eje-pay{margin-top:20px}.eje-pay h5,.eje-obs h5{font:700 11px var(--bf);letter-spacing:.14em;text-transform:uppercase;color:var(--al);margin:0 0 8px}.eje-pay p{font-size:12.5px;color:#c9cad0}
.eje-sigs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px;margin:30px 0 8px}.eje-sigs span{padding-top:8px;border-top:1px solid #8d8e94;font-size:10.5px;color:#a9aab0}
.eje-obs{margin-top:22px}.eje-obs ul{margin:0;padding-left:16px;columns:2;column-gap:26px}.eje-obs li{font-size:11px;color:#b9bac0;margin-bottom:6px;break-inside:avoid}.eje-obs li::marker{color:var(--a)}
.eje-ct{justify-content:center;gap:34px}.eje-cth h2{font-size:38px;margin:0 0 6px!important}.eje-cth p{color:#c9cad0;font-size:14px}.eje-tel{color:#a9aab0!important}
.eje-card{display:flex;align-items:center;gap:28px;padding:26px 28px;border:1px solid var(--d3);border-radius:16px;background:var(--d2)}.eje-card p{margin:0 0 4px;font-size:12.5px;color:#c9cad0}
.eje-cl{display:flex;flex-direction:column;gap:8px}.eje-cl small{font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:#a9aab0}.eje-cl b{color:#fff}
.eje-back{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px}.eje-back i{width:56px;height:2px;background:var(--a)}
/* Editorial */
.t-edi{display:flex;flex-direction:column;padding:50px 60px 74px;background:#fff}
.edi-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:30px}.edi-tag{font-size:9.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#55565b;padding:6px 10px;border:1px solid #dcdce0;border-radius:6px}
.edi-k{display:flex;align-items:center;gap:8px;font-size:10.5px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:#1c1c1f;margin-bottom:12px}.edi-k i{width:9px;height:9px;background:var(--a)}
.edi-ti{font-size:40px!important;font-weight:300!important;letter-spacing:-.03em;line-height:1.08!important;color:#141416;max-width:620px}
.edi-ov{display:grid;grid-template-columns:1fr 230px;gap:28px;margin:30px 0 28px}.edi-ov h3{font-size:20px;font-weight:400;margin-bottom:10px!important}.edi-ov p{font-size:13px;color:#3a3b40}
.edi-card{align-self:start;padding:16px;border-radius:12px;background:var(--l);border:1px solid var(--at2);display:flex;flex-direction:column;gap:4px}.edi-card b{font-size:13.5px}.edi-card>span{font-size:11px;color:#66676c}.edi-card .dm-cl{margin-bottom:6px}
.edi-sts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px}.edi-sts div{background:#fff;border:1px solid var(--at2);border-radius:8px;padding:8px 6px;text-align:center}.edi-sts b{display:block;font:700 15px/1 var(--df);color:var(--ai)}.edi-sts span{display:block;font-size:9px;line-height:1.3;color:#66676c;margin-top:4px}
.t-edi .dm-h2{font:400 22px/1.2 var(--df)!important;letter-spacing:-.01em;text-transform:none;color:#141416;margin:26px 0 12px!important}.t-edi .dm-h2::before{display:none}
.t-edi .dm-tile{background:var(--at);color:#1c1c1f;border:1px solid var(--at2)}.t-edi .dm-tile i{color:var(--ai);opacity:1}
.dm-ft.edi{left:60px;right:60px}.dm-ft.edi span:first-child{display:flex;align-items:center;gap:8px}.dm-ft.edi i{width:8px;height:8px;background:var(--a)}
/* Con portada */
.t-por{display:flex;flex-direction:column;padding:44px 60px 74px;background:#fff}
.t-por.cv{padding:0}.por-top{position:relative;overflow:hidden;height:66%;background:var(--a);color:var(--oa);padding:56px 60px;display:flex;flex-direction:column;justify-content:space-between}
.por-o{position:absolute;right:-120px;top:-90px;width:440px;height:440px;border-radius:50%;border:70px solid ${"rgba(255,255,255,.12)"}}.por-o.b{right:auto;left:-160px;top:auto;bottom:-220px;width:380px;height:380px;border-width:50px}
.por-k{display:block;font-size:11px;font-weight:800;letter-spacing:.26em;text-transform:uppercase;opacity:.8;margin-bottom:14px}.por-top h1{font-size:46px;font-weight:700;letter-spacing:-.03em;max-width:600px}.por-top p{margin-top:14px;font-size:15px;opacity:.88;max-width:520px}
.por-bot{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:24px;padding:40px 60px}.por-bot small{display:block;font-size:10px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:var(--ai);margin-bottom:6px}.por-bot b{font-size:14px}.por-bot .dm-cl{margin-bottom:6px}
.por-hd{display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;margin-bottom:26px;border-bottom:1px solid #ececef;font-size:10.5px;color:#77787d;letter-spacing:.06em}
.t-por .dm-h2{font:700 22px/1.2 var(--df)!important;letter-spacing:-.01em;text-transform:none;color:var(--ai);margin:24px 0 10px!important}.t-por .dm-h2::before{display:none}
.por-ft{position:absolute;left:60px;right:60px;bottom:26px;display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#8a8b90;letter-spacing:.1em;text-transform:uppercase}.por-ft b{width:28px;height:28px;border-radius:50%;background:var(--a);color:var(--oa);display:grid;place-items:center;font-size:11px;letter-spacing:0}
.por-idx h2{font-size:30px;font-weight:700;margin-bottom:30px!important}.por-idx ol{list-style:none;margin:0;padding:0;counter-reset:x}.por-idx li{display:flex;align-items:baseline;gap:12px;padding:12px 0;border-bottom:1px dashed #dcdce0;font-size:14px}.por-idx li::before{counter-increment:x;content:counter(x,decimal-leading-zero);color:var(--ai);font-weight:800;font-size:11px}.por-idx i{flex:1}.por-idx span{color:#77787d;font-size:12px}
/* Innovadora */
.t-inn{display:flex;flex-direction:column;padding:0 0 70px}
.inn-top{position:relative;padding:40px 64px 34px;color:#fff;background:radial-gradient(ellipse 70% 95% at 94% 0%,var(--at3) 0%,rgba(0,0,0,0) 70%),var(--d)}
.inn-hd{display:flex;justify-content:space-between;align-items:center}.inn-ty{display:flex;flex-direction:column;align-items:flex-end;gap:7px}.inn-ty span{font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;font-weight:800;color:var(--al);border:1px solid var(--at3);border-radius:999px;padding:6px 13px 5px}.inn-ty b{font-size:12px;color:rgba(255,255,255,.82)}
.inn-k{display:flex;align-items:center;gap:12px;margin:30px 0 12px;font-size:10.5px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:var(--al)}.inn-k::before{content:"";width:26px;height:1.5px;background:var(--al)}
.inn-top h1{font-size:36px;font-weight:700;letter-spacing:-.035em;max-width:20ch}
.inn-meta{display:flex;flex-wrap:wrap;gap:10px 34px;margin-top:24px;padding-top:16px;border-top:1px solid rgba(255,255,255,.12)}.inn-meta span{display:flex;flex-direction:column;gap:4px;font-size:9.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.5)}.inn-meta b{font-size:13px;letter-spacing:0;text-transform:none;color:#fff;font-weight:600}
.t-inn.cont .inn-top{padding:26px 64px}
.inn-body{padding:30px 64px 0}
.t-inn::after{content:"";position:absolute;left:0;right:0;bottom:0;height:6px;background:linear-gradient(90deg,var(--g2),var(--g1))}
/* Libro */
.lb-rings{position:absolute;left:12px;top:30px;bottom:30px;width:36px;display:flex;flex-direction:column;justify-content:space-between;z-index:3}
.lb-rings i{position:relative;display:block;height:16px}.lb-rings i::before{content:"";position:absolute;left:18px;top:3px;width:10px;height:10px;border-radius:50%;background:#2a2a2e;box-shadow:inset 0 1px 2px rgba(0,0,0,.6)}
.lb-rings i::after{content:"";position:absolute;left:-2px;top:6px;width:28px;height:4px;border-radius:4px;background:linear-gradient(180deg,#f4f4f6,#9a9aa0 60%,#5c5c62)}
.t-lbe,.t-lbl{display:flex;padding-left:58px;background:#fff}
.lb-side{width:36%;background:var(--a);color:var(--oa);padding:56px 38px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.lb-n{font:800 120px/0.9 var(--df);letter-spacing:-.05em;color:transparent;-webkit-text-stroke:2px ${"rgba(255,255,255,.7)"}}
.lb-side b{font:700 26px/1.15 var(--df);letter-spacing:-.02em}.lb-side em{font-size:11px;letter-spacing:.2em;text-transform:uppercase;opacity:.75;font-style:normal}
.lb-main{flex:1;min-width:0;padding:46px 54px 52px;display:flex;flex-direction:column}
.lb-hd{display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:var(--ai);margin-bottom:22px}
.lb-main h2{font-size:30px;font-weight:700;letter-spacing:-.02em;color:var(--ai);margin-bottom:18px!important}
.lb-body{columns:2;column-gap:34px;font-size:12.5px;line-height:1.62}.lb-body>*{break-inside:avoid}
.t-lbl .lb-side{background:#fff;color:#1c1c1f;border-right:3px solid var(--a)}.t-lbl .lb-n{-webkit-text-stroke:2px var(--a)}.t-lbl .lb-rings i::before{background:#d8d8dd}
.lb-cv{flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:60px 70px;background:var(--a);color:var(--oa)}.t-lbl .lb-cv{background:#fff;color:#1c1c1f;border-left:6px solid var(--a)}
.lb-k{display:block;font-size:11px;font-weight:800;letter-spacing:.26em;text-transform:uppercase;opacity:.8;margin-bottom:14px}.lb-cv h1{font-size:54px;font-weight:800;letter-spacing:-.035em;max-width:760px;line-height:1.02}.lb-cv p{margin-top:16px;font-size:16px;opacity:.88;max-width:620px}
.lb-to{display:flex;align-items:center;gap:14px;font-size:13px}.lb-to small{font-size:10px;letter-spacing:.2em;text-transform:uppercase;opacity:.75}.lb-to span{margin-left:auto;opacity:.8}
.lb-back{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:var(--d);color:#c9cad0;font-size:13px}.t-lbl .lb-back{background:#fff;color:#55565b}
/* Presentación · Cuadrícula */
.t-pgr{background-color:var(--l);background-image:linear-gradient(${"rgba(0,0,0,.045)"} 1px,transparent 1px),linear-gradient(90deg,${"rgba(0,0,0,.045)"} 1px,transparent 1px);background-size:64px 64px;color:#18181b}
.t-pgr::before{content:"";position:absolute;right:-200px;top:-240px;width:720px;height:720px;border-radius:50%;background:radial-gradient(circle,var(--at2) 0%,rgba(255,255,255,0) 65%)}
.dm-pg.slide{padding:54px 80px 60px;display:flex;flex-direction:column}
.ps-hd{position:relative;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#77787d;margin-bottom:44px}.ps-hd span:last-child{display:flex;gap:14px;align-items:center}.ps-hd b{color:#18181b;font-weight:700}
.dm-pg.slide.dk{background:var(--d);background-image:linear-gradient(${"rgba(255,255,255,.04)"} 1px,transparent 1px),linear-gradient(90deg,${"rgba(255,255,255,.04)"} 1px,transparent 1px);background-size:64px 64px;color:#f1f1f3}.dm-pg.slide.dk .ps-hd{color:#a9aab0}.dm-pg.slide.dk .ps-hd b{color:#fff}
.dm-pg.slide.dk::before{background:radial-gradient(circle,var(--at3) 0%,rgba(0,0,0,0) 65%)}
.dm-pg.slide.ps-cv{display:grid;grid-template-columns:54% 46%;grid-template-rows:auto 1fr}.ps-cv .ps-hd{grid-column:1/-1}
.ps-cvl{position:relative;display:flex;flex-direction:column;justify-content:center;padding-bottom:40px}
.ps-chip{align-self:flex-start;font-size:13px;font-weight:600;padding:8px 16px;border-radius:999px;background:#fff;border:1px solid ${"rgba(0,0,0,.08)"};margin-bottom:24px}.dm-pg.dk .ps-chip{background:var(--d2);border-color:var(--d3)}
.ps-cvl h1{font-size:64px;font-weight:700;letter-spacing:-.035em;line-height:1.02}.ps-cvl p{margin:22px 0 0;font-size:19px;line-height:1.5;color:#55565b;max-width:560px}.dm-pg.dk .ps-cvl p{color:#c9cad0}
.ps-meta{display:flex;align-items:center;gap:22px;margin-top:34px;font-size:15px;font-weight:600}.ps-btn{padding:13px 24px;border-radius:10px;background:var(--d);color:#fff}.dm-pg.dk .ps-btn{background:var(--a);color:var(--oa)}
.ps-cvr{position:relative;display:flex;align-items:center;justify-content:center}
.ps-circ{width:400px;height:400px;border-radius:50%;background:var(--d);display:grid;place-items:center;box-shadow:0 40px 80px -40px ${"rgba(0,0,0,.5)"}}.dm-pg.dk .ps-circ{background:var(--d2);border:1px solid var(--d3)}
.ps-tile{position:absolute;left:4%;top:16%;min-width:150px;padding:22px;border-radius:20px;background:#fff;box-shadow:0 24px 50px -20px ${"rgba(0,0,0,.35)"};display:grid;place-items:center}.ps-tile.acc{background:var(--a);color:var(--oa)}.ps-tile b{font:700 46px/1 var(--df)}.ps-tile span{font-size:13px;font-weight:600}
.ps-two{position:relative;flex:1;display:grid;grid-template-columns:5fr 6fr;gap:60px;align-items:center}
.ps-k{display:block;font-size:14px;font-weight:700;color:var(--ai);margin-bottom:16px;letter-spacing:.1em}.dm-pg.dk .ps-k{color:var(--al)}
.dm-pg.slide h2{font-size:48px;font-weight:700;letter-spacing:-.03em;line-height:1.05}.ps-two p{margin-top:20px;font-size:18px;line-height:1.55;color:#55565b}.dm-pg.dk .ps-two p{color:#c9cad0}
.ps-ul{list-style:none;margin:0;padding:0;display:grid;gap:14px}.ps-ul.two{grid-template-columns:1fr 1fr}
.ps-ul li{position:relative;display:flex;gap:14px;align-items:flex-start;padding:18px 20px;border-radius:16px;background:#fff;border:1px solid ${"rgba(0,0,0,.06)"};font-size:17px;line-height:1.4;box-shadow:0 16px 30px -24px ${"rgba(0,0,0,.4)"}}
.dm-pg.dk .ps-ul li{background:var(--d2);border-color:var(--d3)}
.ps-ul i{flex:none;width:22px;height:22px;border-radius:50%;background:var(--a);margin-top:1px;position:relative}.ps-ul i::after{content:"";position:absolute;left:7px;top:4px;width:5px;height:10px;border:solid var(--oa);border-width:0 2px 2px 0;transform:rotate(45deg)}
.ps-sts{display:grid;gap:16px;grid-template-columns:1fr 1fr}.ps-sts div{position:relative;padding:26px;border-radius:20px;background:#fff;border:1px solid ${"rgba(0,0,0,.06)"};box-shadow:0 20px 40px -28px ${"rgba(0,0,0,.45)"}}
.dm-pg.dk .ps-sts div{background:var(--d2);border-color:var(--d3)}.ps-sts div.acc{background:var(--a);color:var(--oa);border-color:var(--a)}
.ps-sts b{display:block;font:700 46px/1 var(--df);letter-spacing:-.03em}.ps-sts span{display:block;margin-top:10px;font-size:15px;line-height:1.4;opacity:.8}
.ps-badge{display:inline-flex;flex-direction:column;margin-top:26px;padding:18px 22px;border-radius:16px;background:var(--a);color:var(--oa)}.ps-badge b{font:700 34px/1 var(--df)}.ps-badge span{font-size:13px;margin-top:6px}
.ps-big{display:grid;place-items:center;align-content:center;width:380px;height:380px;justify-self:center;border-radius:50%;background:var(--d);color:#fff;text-align:center;padding:40px}.dm-pg.dk .ps-big{background:var(--a);color:var(--oa)}
.ps-big b{font:800 92px/1 var(--df);letter-spacing:-.04em}.ps-big span{font-size:16px;margin-top:10px;opacity:.85}
.ps-one{flex:1}.ps-one .dm-tb{margin-top:24px;font-size:15px}
.ps-quote{flex:1;display:flex;flex-direction:column;justify-content:center;max-width:960px}.ps-quote span{font:700 140px/0.6 var(--df);color:var(--a)}.ps-quote blockquote{margin:20px 0 26px;font:500 40px/1.25 var(--df);letter-spacing:-.02em}.ps-quote b{font-size:16px;color:var(--ai)}.dm-pg.dk .ps-quote b{color:var(--al)}
.ps-endi{flex:1;display:flex;flex-direction:column;justify-content:center}.ps-endi h2{font-size:86px;margin-bottom:18px!important}.ps-endi p{font-size:18px;color:#c9cad0;margin:0 0 6px}
.ps-logos{display:flex;align-items:center;gap:26px;margin-top:40px}.ps-logos i{width:1px;height:40px;background:var(--d3)}
/* Presentación · Corporativa */
.t-pco{background:#f4f5f7;color:#16171a}.t-pco::before{content:"";position:absolute;right:-160px;bottom:-260px;width:620px;height:620px;border-radius:50%;background:var(--a);opacity:.95}
.t-pco::after{content:"";position:absolute;right:220px;bottom:-140px;width:300px;height:300px;border-radius:50%;border:2px solid var(--a);opacity:.5}
.t-pco .ps-circ{background:#fff;box-shadow:0 30px 70px -40px ${"rgba(0,0,0,.35)"}}.t-pco .ps-circ .mb-lg,.t-pco .ps-circ img{filter:none}
.t-pco.dk{background:var(--d)}.t-pco .ps-ul li,.t-pco .ps-sts div{background:#fff}.t-pco.dk .ps-ul li,.t-pco.dk .ps-sts div{background:var(--d2)}
.t-pco .ps-big{background:transparent;border:3px solid var(--a);color:var(--ai)}
/* Presentación · Oscura */
.t-pdk{background:var(--d);color:#f1f1f3}.t-pdk::before{content:"";position:absolute;left:-200px;bottom:-300px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,var(--at3) 0%,rgba(0,0,0,0) 65%)}
`;
function pcss(){if(document.getElementById("dm-pcss"))return;const s=document.createElement("style");s.id="dm-pcss";s.textContent=PCSS;document.head.appendChild(s)}

/* ===================== DATOS ===================== */
const X=()=>(S.dm=S.dm||{list:{},busy:{},f:null,id:null,doc:null,pick:false,rm:null,save:"",libro:null});
const col=cid=>`clients/${cid}/bdocs`;
async function load(cid,force){const x=X();if(!S.db||x.busy[cid]||(x.list[cid]&&!force))return;x.busy[cid]=1;
  try{const s=await S.db.collection(col(cid)).get();x.list[cid]=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.updatedAt||b.at||0)-(a.updatedAt||a.at||0))}
  catch(e){console.warn("bdocs",e);x.list[cid]=x.list[cid]||[]}finally{delete x.busy[cid];if(S.view==="bdocs"||S.view==="docs")render()}}
const rid=()=>Date.now().toString(36)+Array.from(crypto.getRandomValues(new Uint8Array(4)),b=>b.toString(16).padStart(2,"0")).join("");
const today=()=>new Date().toISOString().slice(0,10);
const plus=(days)=>new Date(Date.now()+days*864e5).toISOString().slice(0,10);
function newDoc(c,fmt,style){const x=X();const L=x.list[c.id]||[];const n=L.filter(d=>d.fmt===fmt&&d.kind!=="file").length+1;const yr=new Date().getFullYear();
  const pre={cot:"COT",doc:"DOC",libro:"LIB",pres:"PRE"}[fmt];
  const d={id:rid(),kind:"doc",fmt,style,title:"",sub2:"",kicker:"",to:"",toSub:"",toLogo:"",date:today(),ref:`${pre}-${yr}-${p2(n).padStart(3,"0")}`,color:"P",at:Date.now(),by:(V.user&&V.user.uname)||"",updatedAt:Date.now()};
  if(fmt==="cot")Object.assign(d,{valid:plus(15),cur:/guatemala|^gt$/i.test(String(c.country||""))?"Q":"USD",items:[{d:"",x:"",q:1,p:""}],disc:"",tax:"",notes:"",pay:"",planName:"",contact:{n:"",r:"",t:"",e:""},text:style==="ejecutiva"?STARTER.cot:""});
  if(fmt==="doc")Object.assign(d,{sub:"minuta",text:STARTER.minuta});
  if(fmt==="libro")Object.assign(d,{text:STARTER.libro});
  if(fmt==="pres")Object.assign(d,{text:STARTER.pres,contact:{n:"",r:"",t:"",e:""}});
  return d}
let saveT=null;
function queueSave(){const x=X();x.save="Guardando…";paintSave();clearTimeout(saveT);saveT=setTimeout(saveNow,900)}
async function saveNow(){const x=X();const c=client();const d=x.doc;if(!c||!d||!S.db)return;d.updatedAt=Date.now();
  try{const sv=JSON.parse(JSON.stringify(d));delete sv._cid;await S.db.doc(`${col(c.id)}/${d.id}`).set(sv);const L=x.list[c.id]||(x.list[c.id]=[]);const i=L.findIndex(z=>z.id===d.id);const cp=JSON.parse(JSON.stringify(d));if(i<0)L.unshift(cp);else L[i]=cp;x.save="Guardado"}
  catch(e){console.warn("bdocs save",e);x.save="No se pudo guardar"}paintSave()}
function paintSave(){const el=document.getElementById("dm-save");if(el){el.textContent=X().save||"";el.dataset.s=X().save==="Guardado"?"ok":X().save==="Guardando…"?"busy":"bad"}}

/* subir a almacenamiento (logos de clientes y archivos propios) */
async function upFile(file,cid,cat){if(window.blUpBrand)return window.blUpBrand(file,cid,cat||"docs");if(S.assets)return S.assets.upload(file);throw new Error("noassets")}
/* quita el fondo blanco o casi blanco del logo del cliente (regla de Lu: logos siempre sin fondo) */
async function noWhite(file){if(!/^image\/(png|jpe?g|webp)$/.test(file.type||""))return file;
  const url=URL.createObjectURL(file);try{const img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url});
    const W=Math.min(img.naturalWidth,1200),H=Math.round(img.naturalHeight*W/img.naturalWidth);const cv=document.createElement("canvas");cv.width=W;cv.height=H;const g=cv.getContext("2d");g.drawImage(img,0,0,W,H);
    const im=g.getImageData(0,0,W,H),p=im.data;const corner=[0,(W-1)*4,(H-1)*W*4,((H-1)*W+W-1)*4].every(o=>p[o+3]>200&&p[o]>232&&p[o+1]>232&&p[o+2]>232);
    if(!corner)return file;
    for(let o=0;o<p.length;o+=4){const m=Math.min(p[o],p[o+1],p[o+2]);if(m>=244)p[o+3]=0;else if(m>=226)p[o+3]=Math.round(p[o+3]*(244-m)/18)}
    g.putImageData(im,0,0);const blob=await new Promise(r=>cv.toBlob(r,"image/png"));return new File([blob],String(file.name||"logo").replace(/\.[a-z]+$/i,"")+"-sin-fondo.png",{type:"image/png"})}
  catch(e){return file}finally{URL.revokeObjectURL(url)}}

/* ===================== VISTA ===================== */
const FOLD_IC={cot:'<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M9 12h6M9 16h4M14 3v5h5"/>',doc:'<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4"/>',libro:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',pres:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>'};
const svgI=n=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${n}</svg>`;
const TH={};
function thumb(c,d,w){const [W,Hh]=szOf(d);const key=d.id+":"+(d.updatedAt||0)+":"+(c.updatedAt||0);let h=TH[key];if(!h){try{h=pages(c,d,true)[0]}catch(e){h=""}TH[key]=h}
  return `<span class="dmt" style="--w:${W};--h:${Hh};aspect-ratio:${W}/${Hh};width:${w}px;max-width:100%"><span class="dmt-in" style="transform:scale(calc(${w} / ${W}))">${h}</span></span>`}
function fileTile(f){const ext=(String(f.name||"").match(/\.([a-z0-9]+)$/i)||[,"archivo"])[1].toUpperCase();const img=/^(https:\/\/|data:image\/)/.test(f.url||"")&&/^image\//.test(f.type||"");
  return img?`<img src="${E(f.url)}" alt="" loading="lazy">`:`<span class="dmx-ext">${E(ext)}</span>`}
const fmtD=t=>t?new Date(t).toLocaleDateString("es",{day:"numeric",month:"short"}):"";

function viewHome(c){const x=X();const L=x.list[c.id]||[];const k=kit(c,"P");
  const per=FM.map(f=>({f,its:L.filter(d=>d.fmt===f.k)}));const tot=L.length;
  const folder=({f,its})=>{const docs=its.filter(d=>d.kind!=="file").slice(0,2);
    const smp=f.styles.slice(0,2).map(([st])=>{const m=newDoc(c,f.k,st);m.id="muestra-"+st;m.updatedAt=0;return m});
    const sheets=(docs.length?docs:smp).map(d=>`<i class="dmf-sh">${thumb(c,d,150)}</i>`).join("");
    return `<button class="dmf" data-act="dmOpen" data-v="${f.k}" aria-label="Abrir ${E(f.n)}, ${its.length} archivo${its.length===1?"":"s"}"><span class="dmf-back"></span><span class="dmf-papers">${sheets}</span>
     <span class="dmf-front"><span class="dmf-ic">${svgI(FOLD_IC[f.k])}</span><b>${E(f.n)}</b><small>${its.length?`${its.length} archivo${its.length===1?"":"s"} · ${fmtD(its[0].updatedAt||its[0].at)}`:E(f.d)}</small></span></button>`};
  const rec=L.slice(0,5);
  const sw=[k.P,k.A,k.D,k.L].filter((v,i,a)=>a.indexOf(v)===i);
  return `<div class="dmx dmx-glass" style="--g1:${k.P};--g2:${k.A||k.P};--g3:${k.D}">
   <section class="dmx-main"><header class="dmx-hd"><div><nav class="dmx-crumb" aria-label="Ruta"><span>Presentaciones</span><span>Documentos con marca</span></nav><h1>Documentos con marca</h1><p>Elige una carpeta, arma el documento con la marca de ${E(c.name)} y descárgalo.</p></div></header>
    <div class="dmf-grid">${per.map(folder).join("")}</div></section>
   <aside class="dmx-info" aria-label="Información"><h2>Información</h2>
    <div class="dmx-card"><span>Documentos</span><b>${tot}</b><div class="dmx-bars">${per.map(({f,its})=>`<div><span>${E(f.n)}</span><i style="--p:${tot?Math.round(its.length/tot*100):0}%"></i><em>${its.length}</em></div>`).join("")}</div></div>
    <div class="dmx-card"><span>La marca en cada hoja</span><div class="dmx-lg"><span class="dmx-lgl">${logo(c,"light",30)}</span><span class="dmx-lgd">${logo(c,"dark",30)}</span></div><div class="dmx-sw">${sw.map(h=>`<i style="background:${h}" title="${h}"></i>`).join("")}</div><small>${E([k.fd,k.fb].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(" · ")||"Letras de la marca")}</small></div>
    ${rec.length?`<div class="dmx-card"><span>Recientes</span><ul class="dmx-rec">${rec.map(d=>`<li><button data-act="${d.kind==="file"?"dmFileOpen":"dmEdit"}" data-id="${E(d.id)}"><i>${svgI(FOLD_IC[d.fmt]||FOLD_IC.doc)}</i><span><b>${E(d.kind==="file"?d.name:(d.title||FMk(d.fmt).n))}</b><small>${E(FMk(d.fmt).n)} · ${fmtD(d.updatedAt||d.at)}</small></span></button></li>`).join("")}</ul></div>`:""}
   </aside></div>`}

function viewFolder(c){const x=X();const f=FMk(x.f);const L=(x.list[c.id]||[]).filter(d=>d.fmt===f.k);
  const styles=`<div class="dmx-styles">${f.styles.map(([s,n,dsc])=>{const smp=newDoc(c,f.k,s);smp.id="muestra-"+s;smp.updatedAt=0;return `<button class="dmx-sty" data-act="dmNew" data-v="${s}"><span class="dmx-stt">${thumb(c,smp,f.sz==="a4"?180:260)}</span><b>${E(n)}</b><small>${E(dsc)}</small></button>`}).join("")}</div>`;
  const item=d=>{const ask=x.rm===d.id;if(d.kind==="file")return `<article class="dmx-it file"><a class="dmx-pv" href="${E(d.url)}" target="_blank" rel="noopener" aria-label="Abrir ${E(d.name)}">${fileTile(d)}</a><div class="dmx-mt"><b title="${E(d.name)}">${E(d.name)}</b><small>Subido · ${fmtD(d.at)}</small></div>
     <div class="dmx-ac">${ask?`<span>¿Borrar?</span><button class="btn sm" data-act="dmRmNo">No</button><button class="btn sm dmx-danger" data-act="dmRmYes" data-id="${E(d.id)}">Borrar</button>`:`<a class="btn sm" href="${E(d.url)}" target="_blank" rel="noopener" download>Abrir</a>${/\.pdf$/i.test(d.name||"")?`<button class="btn sm" data-act="dmFromPdf" data-id="${E(d.id)}">Volver editable</button>`:""}<button class="btn sm ghost" data-act="dmRm" data-id="${E(d.id)}" aria-label="Borrar ${E(d.name)}">Borrar</button>`}</div></article>`;
    const sn=(f.styles.find(s=>s[0]===d.style)||[,""])[1];
    return `<article class="dmx-it"><button class="dmx-pv" data-act="dmEdit" data-id="${E(d.id)}" aria-label="Editar ${E(d.title||f.n)}">${thumb(c,d,f.sz==="a4"?210:300)}</button><div class="dmx-mt"><b>${E(d.title||"Sin título")}</b><small>${E([sn,d.to,fmtD(d.updatedAt||d.at)].filter(Boolean).join(" · "))}</small></div>
     <div class="dmx-ac">${ask?`<span>¿Borrar?</span><button class="btn sm" data-act="dmRmNo">No</button><button class="btn sm dmx-danger" data-act="dmRmYes" data-id="${E(d.id)}">Borrar</button>`:`<button class="btn sm ink" data-act="dmEdit" data-id="${E(d.id)}">Editar</button><button class="btn sm" data-act="dmDup" data-id="${E(d.id)}">Duplicar</button><button class="btn sm ghost" data-act="dmRm" data-id="${E(d.id)}" aria-label="Borrar ${E(d.title||"documento")}">Borrar</button>`}</div></article>`};
  return `<div class="dmx one"><section class="dmx-main"><header class="dmx-hd"><div><nav class="dmx-crumb" aria-label="Ruta"><button data-act="dmHome">Documentos con marca</button><span>${E(f.n)}</span></nav><h1>${E(f.n)}</h1><p>${E(f.d)}. Empieza con un estilo o sube el tuyo.</p></div>
    <div class="dmx-hda">${window.BLUP?BLUP.pill({id:"dm-file",label:"Sube el tuyo",accept:".pdf,.pptx,.ppt,.docx,.doc,.key,.html,.htm,image/*",size:"sm"}):`<label class="btn sm" for="dm-file">Sube el tuyo</label><input type="file" id="dm-file" hidden>`}</div></header>
   <h2 class="dmx-h2">Nuevo, con la marca de ${E(c.name)}</h2>${styles}
   <h2 class="dmx-h2">En esta carpeta <span>${L.length}</span></h2>
   ${!x.list[c.id]?`<p class="hint" role="status">Cargando…</p>`:L.length?`<div class="dmx-items sz-${f.sz}">${L.map(item).join("")}</div>`:`<p class="dmx-empty">Todavía no hay nada aquí. Elige un estilo arriba o sube tu archivo.</p>`}</section></div>`}

function fld(id,lab,val,o){o=o||{};return `<div class="field${o.cls?" "+o.cls:""}"><label for="dm-${id}">${E(lab)}</label>${o.area?`<textarea id="dm-${id}" data-dm="${id}" rows="${o.rows||3}" placeholder="${E(o.ph||"")}">${E(val||"")}</textarea>`:`<input id="dm-${id}" data-dm="${id}" type="${o.type||"text"}" value="${E(val||"")}" placeholder="${E(o.ph||"")}"${o.step?` step="${o.step}"`:""}>`}</div>`}
function viewEditor(c){const x=X();const d=x.doc;const f=FMk(d.fmt);const k=kit(c,d.color);
  const sty=`<div class="dme-seg" role="group" aria-label="Estilo">${f.styles.map(([s,n])=>`<button type="button" data-act="dmStyle" data-v="${s}" aria-pressed="${d.style===s}">${E(n)}</button>`).join("")}</div>`;
  const cols=[["P",k.P,"Principal"],["A",k.A,"Acento"],["D",mix(k.D,"#FFFFFF",.25),"Oscuro"]];
  const color=`<div class="dme-sw" role="group" aria-label="Color de acento">${cols.map(([v,h,n])=>`<button type="button" data-act="dmColor" data-v="${v}" aria-pressed="${(d.color||"P")===v}" title="${E(n)}"><i style="background:${h}"></i>${E(n)}</button>`).join("")}</div>`;
  const logoBox=`<div class="field"><span class="dme-lab">Logo del cliente</span><div class="dme-logo">${d.toLogo?`<span class="dme-lp">${cLogo(d,34)}</span><button type="button" class="btn sm ghost" data-act="dmLogoRm">Quitar</button>`:""}${window.BLUP?BLUP.pill({id:"dm-logo",label:d.toLogo?"Cambiar":"Subir logo",accept:"image/png,image/jpeg,image/webp,image/svg+xml",size:"sm"}):`<label class="btn sm" for="dm-logo">Subir logo</label><input type="file" id="dm-logo" hidden accept="image/*">`}</div><small class="dme-hint">Si tiene fondo blanco, se lo quito solo.</small></div>`;
  const tools=`<div class="dme-tools" role="group" aria-label="Insertar">${[["sec","# Sección"],["ul","- Viñeta"],["st","!! Dato"],["q","> Cita"],["tb","Tabla"]].map(([v,l])=>`<button type="button" data-act="dmIns" data-v="${v}">${E(l)}</button>`).join("")}</div>`;
  const content=(lab,help)=>`<div class="field"><label for="dm-text">${E(lab)}</label>${tools}<textarea id="dm-text" data-dm="text" rows="12" spellcheck="true">${E(d.text||"")}</textarea><small class="dme-hint">${help}</small></div>
    <div class="dme-pdf">${window.BLUP?BLUP.pill({id:"dm-pdf",label:"Traer texto de un PDF",accept:".pdf,application/pdf",size:"sm"}):""}<small class="dme-hint">Cada hoja del PDF se vuelve una sección que puedes editar.</small></div>`;
  let form="";
  const top=`<details class="dme-g" open><summary>Diseño</summary><div class="field"><span class="dme-lab">Estilo</span>${sty}</div><div class="field"><span class="dme-lab">Color de acento</span>${color}</div></details>`;
  if(d.fmt==="cot"){const it=d.items||[];
    form=`<details class="dme-g" open><summary>Datos</summary>${d.style==="ejecutiva"?fld("title","Título de la portada",d.title,{ph:"Software para la gestión del backoffice"})+fld("kicker","Línea sobre el título",d.kicker,{ph:"Propuesta"}):""}
     <div class="dme-2">${fld("to","Cliente",d.to,{ph:"Nombre de la empresa"})}${d.style!=="ejecutiva"?fld("toSub","Contacto del cliente",d.toSub,{ph:"Nombre y cargo"}):fld("ref","Número",d.ref)}</div>${logoBox}
     <div class="dme-3">${fld("date","Fecha",d.date,{type:"date"})}${fld("valid","Válida hasta",d.valid,{type:"date"})}${d.style!=="ejecutiva"?fld("ref","Número",d.ref):`<div class="field"><label for="dm-cur">Moneda</label><select id="dm-cur" data-dm="cur">${CUR.map(([v,l])=>`<option value="${v}"${d.cur===v?" selected":""}>${E(l)}</option>`).join("")}</select></div>`}</div></details>
     ${d.style==="ejecutiva"?`<details class="dme-g"><summary>Secciones de la propuesta</summary>${content("Contenido","Cada «# Título» es una hoja. Usa «- » para viñetas y «!! 77% | texto» para un dato destacado.")}</details>`:""}
     <details class="dme-g" open><summary>Conceptos y precios</summary>${d.style==="ejecutiva"?fld("planName","Nombre del plan",d.planName,{ph:"Plan 1 · Fee mensual"}):""}
      <div class="dme-items">${it.map((r,i)=>`<div class="dme-it"><input id="dm-it-${i}-d" aria-label="Concepto ${i+1}" data-dmi="${i}.d" value="${E(r.d||"")}" placeholder="Concepto"><input id="dm-it-${i}-x" aria-label="Detalle ${i+1}" data-dmi="${i}.x" value="${E(r.x||"")}" placeholder="Detalle (opcional)"><input id="dm-it-${i}-q" aria-label="Cantidad ${i+1}" data-dmi="${i}.q" value="${E(r.q??1)}" inputmode="decimal" placeholder="Cant."><input id="dm-it-${i}-p" aria-label="Precio ${i+1}" data-dmi="${i}.p" value="${E(r.p??"")}" inputmode="decimal" placeholder="Precio"><button type="button" class="dme-x" data-act="dmItemRm" data-v="${i}" aria-label="Quitar concepto ${i+1}">×</button></div>`).join("")}</div>
      <button type="button" class="btn sm" data-act="dmItemAdd">+ Agregar concepto</button>
      <div class="dme-3">${d.style!=="ejecutiva"?`<div class="field"><label for="dm-cur">Moneda</label><select id="dm-cur" data-dm="cur">${CUR.map(([v,l])=>`<option value="${v}"${d.cur===v?" selected":""}>${E(l)}</option>`).join("")}</select></div>`:""}${fld("disc","Descuento %",d.disc,{ph:"0"})}${fld("tax","Impuesto %",d.tax,{ph:"0"})}</div>
      <p class="dme-total">Total: <b id="dm-tot">${E(money(totals(d).total,CUR_OF(d)))}</b></p></details>
     <details class="dme-g"><summary>Pago, condiciones y contacto</summary>${fld("pay","Forma de pago",d.pay,{area:true,rows:2,ph:"50% al firmar y 50% al entregar"})}${fld("notes","Condiciones u observaciones (una por línea)",d.notes,{area:true,rows:4})}
      <div class="dme-2">${fld("contact.n","Tu nombre",(d.contact||{}).n)}${fld("contact.r","Cargo",(d.contact||{}).r)}</div><div class="dme-2">${fld("contact.t","Teléfono",(d.contact||{}).t)}${fld("contact.e","Correo",(d.contact||{}).e,{type:"email"})}</div></details>`}
  else{const lab={doc:"Contenido del documento",libro:"Capítulos del libro",pres:"Láminas"}[d.fmt];
    const help={doc:"«# Título» abre una sección; un párrafo antes de la primera sección es el resumen. «- » viñetas, «!! 73% | texto» datos, «> » cita, columnas con «|» para una tabla.",
      libro:"Cada «# Título» es un capítulo con su hoja de color. Si no cabe, sigue en la hoja siguiente.",
      pres:"Cada «# Título» es una lámina. Con viñetas sale en fichas; con «!!» sale como datos; con «> » como cita."}[d.fmt];
    form=`<details class="dme-g" open><summary>Datos</summary>${d.fmt==="doc"?`<div class="field"><label for="dm-sub">Tipo</label><select id="dm-sub" data-dm="sub">${SUBS.map(([v,l])=>`<option value="${v}"${d.sub===v?" selected":""}>${E(l)}</option>`).join("")}</select></div>`:""}
      ${fld("title","Título",d.title)}${d.fmt!=="doc"||d.style==="portada"?fld("sub2","Subtítulo",d.sub2):""}${d.fmt!=="doc"?fld("kicker",d.fmt==="pres"?"Etiqueta de la portada":"Línea sobre el título",d.kicker,{ph:d.fmt==="pres"?"Para "+(d.to||"el cliente"):c.name}):""}
      <div class="dme-2">${fld("to","Para",d.to,{ph:"Cliente o equipo"})}${fld("date","Fecha",d.date,{type:"date"})}</div>${logoBox}${fld("ref","Referencia",d.ref)}</details>
     <details class="dme-g" open><summary>${E(lab)}</summary>${content(lab,help)}</details>
     ${d.fmt==="pres"?`<details class="dme-g"><summary>Contacto de la última lámina</summary><div class="dme-2">${fld("contact.n","Nombre",(d.contact||{}).n)}${fld("contact.r","Cargo",(d.contact||{}).r)}</div><div class="dme-2">${fld("contact.t","Teléfono",(d.contact||{}).t)}${fld("contact.e","Correo",(d.contact||{}).e,{type:"email"})}</div></details>`:""}`}
  const ask=x.rm===d.id;
  setTimeout(preview,0);
  return `<div class="dme"><header class="dme-hd"><nav class="dmx-crumb" aria-label="Ruta"><button data-act="dmHome">Documentos con marca</button><button data-act="dmOpen" data-v="${f.k}">${E(f.n)}</button><span>${E(d.title||"Sin título")}</span></nav>
    <div class="dme-act"><span class="dme-save" id="dm-save" role="status" data-s="${x.save==="Guardado"?"ok":""}">${E(x.save||"")}</span>${d.fmt==="libro"?`<button class="btn sm" data-act="dmBook">${svgI(FOLD_IC.libro)} Hojear</button>`:""}
     <details class="dme-dl"><summary class="btn sm ink">${I("export")} Descargar</summary><div><button data-act="dmExp" data-v="pdf">PDF</button><button data-act="dmExp" data-v="pptx">PowerPoint</button><button data-act="dmExp" data-v="html">HTML interactivo</button></div></details>
     <button class="btn sm" data-act="dmDup" data-id="${E(d.id)}">Duplicar</button>${ask?`<span class="dme-ask">¿Borrar?</span><button class="btn sm" data-act="dmRmNo">No</button><button class="btn sm dmx-danger" data-act="dmRmYes" data-id="${E(d.id)}">Borrar</button>`:`<button class="btn sm ghost" data-act="dmRm" data-id="${E(d.id)}">Borrar</button>`}</div></header>
   <div class="dme-wrap"><form class="dme-l" onsubmit="return false" aria-label="Editar documento">${top}${form}</form><div class="dme-r"><p class="dme-tip"><b>Haz clic en cualquier texto de la hoja</b> y escríbelo ahí mismo. Se guarda solo.</p><div class="dme-pv sz-${f.sz}" id="dm-pv" aria-label="Documento: haz clic en un texto para editarlo"></div></div></div>
   ${x.libro!=null?bookViewer(c,d):""}</div>`}

function preview(){const x=X();const c=client();const box=document.getElementById("dm-pv");if(!c||!box||!x.doc)return;
  const d=x.doc;const [W,Hh]=szOf(d);let pg=[];try{pg=pages(c,d,true)}catch(e){console.warn("dm preview",e)}
  if(ED.el&&box.contains(ED.el)){ED.pend=1;return}
  box.innerHTML=pg.map((h,i)=>`<div class="dme-sc" style="aspect-ratio:${W}/${Hh}" data-w="${W}"><span class="dme-n">${i+1}</span>${h}</div>`).join("");tagEd(box,d);fit()}
/* editar sobre la hoja (Lu, 22 dic: «no deja editar nada»): se hace clic en cualquier texto del documento y se escribe ahí.
   Los datos (título, cliente, contacto…) van a su campo; el resto del texto se cambia dentro del contenido. Se guarda solo. */
const ED={el:null,pend:0};
const PHS={title:["Título de la propuesta","Título del documento","Título del libro","Título de la presentación","Sin título"],kicker:["Propuesta"],to:["Nombre del cliente","Cliente","Para"]};
const EDF=["title","sub2","kicker","to","toSub","ref","contact.n","contact.r","contact.t","contact.e","notes","pay","planName"];
const getP=(o,k)=>k.split(".").reduce((a,p)=>a==null?a:a[p],o);
function tagEd(box,d){const txt=String(d.text||"");
  box.querySelectorAll(".dm-pg *").forEach(el=>{if(el.closest("svg")||el.children.length||/^(IMG|SVG|STYLE|SCRIPT)$/.test(el.tagName))return;const t=(el.textContent||"").trim();if(!t||t.length>600)return;
    const f=EDF.find(k=>{const v=String(getP(d,k)||"").trim();return v?v===t:(PHS[k]||[]).includes(t)});
    if(f){el.dataset.ed=f;el.title="Clic para editar";return}
    const clean=t.replace(/^[-•·\d.]+\s+/,"");if(clean.length>1&&txt.includes(clean)){el.dataset.edt=clean;el.title="Clic para editar"}})}
function edStart(el){const x=X();if(!x.doc)return;if(ED.el&&ED.el!==el)edEnd();ED.el=el;el.contentEditable="plaintext-only";if(el.contentEditable!=="plaintext-only")el.contentEditable="true";el.spellcheck=true;el.classList.add("dm-editing");el.focus();
  const ph=el.dataset.ed&&!String(getP(x.doc,el.dataset.ed)||"").trim();try{const r=document.createRange();r.selectNodeContents(el);if(!ph)r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}catch(e){}}
function edInput(el){const x=X();const d=x.doc;if(!d)return;const v=(el.textContent||"").replace(/\s+/g," ").trim();
  if(el.dataset.ed){setPath(d,el.dataset.ed,v);const f=document.getElementById("dm-"+el.dataset.ed);if(f&&f.value!==v)f.value=v}
  else if(el.dataset.edt){const old=el.dataset.edt;const t=String(d.text||"");const i=t.indexOf(old);if(i>=0&&v){d.text=t.slice(0,i)+v+t.slice(i+old.length);el.dataset.edt=v;const ta=document.getElementById("dm-text");if(ta)ta.value=d.text}}
  const tt=document.getElementById("dm-tot");if(tt&&d.fmt==="cot")tt.textContent=money(totals(d).total,CUR_OF(d));queueSave()}
function edEnd(){const el=ED.el;if(!el)return;ED.el=null;el.contentEditable="false";el.classList.remove("dm-editing");if(ED.pend){ED.pend=0;render();return}preview()}
document.addEventListener("click",e=>{if(S.view!=="bdocs")return;const el=e.target.closest&&e.target.closest("#dm-pv [data-ed],#dm-pv [data-edt]");if(el){if(ED.el!==el)edStart(el);return}
  const pg=e.target.closest&&e.target.closest("#dm-pv .dm-pg");if(pg&&!ED.el){const ta=document.getElementById("dm-text");if(ta){const g=ta.closest("details");if(g)g.open=true;ta.focus();ta.scrollIntoView({block:"center",behavior:"smooth"})}}});
document.addEventListener("input",e=>{if(ED.el&&e.target===ED.el)edInput(ED.el)},true);
document.addEventListener("focusout",e=>{if(ED.el&&e.target===ED.el)setTimeout(()=>{if(ED.el&&document.activeElement!==ED.el)edEnd()},0)});
document.addEventListener("keydown",e=>{if(ED.el&&e.target===ED.el&&(e.key==="Escape"||(e.key==="Enter"&&!e.shiftKey))){e.preventDefault();ED.el.blur()}},true);
function fit(){document.querySelectorAll(".dme-sc").forEach(s=>{const p=s.querySelector(".dm-pg");if(p)p.style.transform=`scale(${s.clientWidth/(+s.dataset.w)})`})}
window.addEventListener("resize",()=>{if(S.view==="bdocs")fit()});

/* hojear el libro: una hoja a la vez, con espiral, que se pasa hacia la izquierda */
function bookViewer(c,d){const x=X();const pg=pages(c,d,false);const i=Math.max(0,Math.min(pg.length-1,x.libro||0));
  return `<div class="dmb" role="dialog" aria-modal="true" aria-label="Hojear ${E(d.title||"libro")}"><div class="dmb-top"><b>${E(d.title||"Libro")}</b><span>${i+1} de ${pg.length}</span><button class="btn sm" data-act="dmBookX">Cerrar</button></div>
   <div class="dmb-stage"><button class="dmb-nav" data-act="dmBookGo" data-v="-1" aria-label="Hoja anterior" ${i?"":"disabled"}>‹</button><div class="dmb-pg" id="dmb-pg" style="aspect-ratio:1123/794" data-w="1123">${pg[i]}</div><button class="dmb-nav" data-act="dmBookGo" data-v="1" aria-label="Hoja siguiente" ${i<pg.length-1?"":"disabled"}>›</button></div>
   <input type="range" class="dmb-r" id="dmb-r" min="1" max="${pg.length}" value="${i+1}" aria-label="Ir a la hoja"></div>`}
function bookFit(){const s=document.getElementById("dmb-pg");if(!s)return;const p=s.querySelector(".dm-pg");if(p)p.style.transform=`scale(${s.clientWidth/1123})`}

/* ===================== DESCARGAS ===================== */
async function capture(pg,W,Hh,onStep){await loadScript(H2C);try{await document.fonts.ready}catch(e){}pcss();
  const h=document.createElement("div");h.className="dm-hostbox dm-export";h.style.visibility="visible";h.style.left="-30000px";document.body.appendChild(h);const out=[];
  try{for(let i=0;i<pg.length;i++){if(onStep)onStep(i,pg.length);h.innerHTML=pg[i];const el=h.firstElementChild;
      await Promise.all([...el.querySelectorAll("img")].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r;setTimeout(r,4000)})));
      const cv=await window.html2canvas(el,{scale:2,width:W,height:Hh,backgroundColor:null,useCORS:true,logging:false,onclone:(dd,xx)=>{try{if(typeof mirColoresSeguros==="function")mirColoresSeguros(dd,xx)}catch(e){}}});
      out.push(cv.toDataURL("image/jpeg",.92))}}finally{h.remove()}return out}
const fname=(c,d)=>(FMk(d.fmt).n.replace(/s$/,"")+" "+c.name+" "+(d.title||d.to||d.ref||"")).replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim();
async function exportDoc(kind,b){const c=client();const d=X().doc;if(!c||!d)return;const [W,Hh]=szOf(d);const lb=b?b.textContent:"";const say2=t=>{if(b)b.textContent=t};
  try{const pg=pages(c,d,false);
    if(kind==="html"){await saveFile(fname(c,d)+".html",new Blob([htmlDoc(c,d,pg,W,Hh)],{type:"text/html"}));say("HTML descargado");return}
    const imgs=await capture(pg,W,Hh,(i,n)=>say2(`Hoja ${i+1} de ${n}…`));
    if(kind==="pdf"){await loadScript(JSPDF);const {jsPDF}=window.jspdf;const pw=W*.75,ph=Hh*.75;const pdf=new jsPDF({unit:"pt",format:[pw,ph],orientation:W>Hh?"landscape":"portrait"});
      imgs.forEach((u,i)=>{if(i)pdf.addPage([pw,ph],W>Hh?"landscape":"portrait");pdf.addImage(u,"JPEG",0,0,pw,ph)});pdf.save(fname(c,d)+".pdf");say("PDF descargado")}
    else{await loadScript(PPTX);const P=new window.PptxGenJS();P.defineLayout({name:"BLDOC",width:W/96,height:Hh/96});P.layout="BLDOC";imgs.forEach(u=>{const s=P.addSlide();s.addImage({data:u,x:0,y:0,w:W/96,h:Hh/96})});await P.writeFile({fileName:fname(c,d)+".pptx"});say("PowerPoint descargado")}}
  catch(e){console.warn("dm export",e);say("No se pudo armar el archivo. Intenta de nuevo.")}
  finally{if(b)b.textContent=lb}}
function htmlDoc(c,d,pg,W,Hh){const k=kit(c,d.color);const fonts=[k.fd,k.fb].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i);
  const book=d.fmt==="libro";
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(d.title||FMk(d.fmt).n)} · ${E(c.name)}</title>
${fonts.length?`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fonts.map(f=>"family="+encodeURIComponent(f)+":wght@300;400;500;600;700;800").join("&")}&display=swap">`:""}
<style>:root{--body:system-ui,-apple-system,"Segoe UI",sans-serif;--display:system-ui,-apple-system,"Segoe UI",sans-serif}${PCSS}
body{margin:0;background:#e7e7ea;font-family:var(--body)}.wrap{display:flex;flex-direction:column;align-items:center;gap:28px;padding:36px 16px}.sc{width:min(100%,${W}px);aspect-ratio:${W}/${Hh};position:relative;overflow:hidden;border-radius:6px;box-shadow:0 20px 50px -24px rgba(0,0,0,.45)}.sc>.dm-pg{position:absolute;left:0;top:0;transform-origin:0 0}
.dm-ph{display:none!important}
${book?`.bk{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;perspective:2200px}.bk .sc{width:min(96vw,calc((100vh - 120px) * ${W/Hh}));transform-origin:0 50%;transition:transform .55s cubic-bezier(.6,.05,.3,1),opacity .55s}.bk .sc.out{transform:rotateY(-100deg);opacity:0}.bk .sc.in{transform:rotateY(60deg);opacity:0;transition:none}
.bar{display:flex;gap:12px;align-items:center;font:600 14px system-ui}.bar button{all:unset;cursor:pointer;width:44px;height:44px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:22px;box-shadow:0 8px 20px -10px rgba(0,0,0,.4)}.bar button:disabled{opacity:.35;cursor:default}`:""}</style></head><body>
${book?`<div class="bk"><div class="sc" id="sc"></div><div class="bar"><button id="pv" aria-label="Hoja anterior">‹</button><span id="nn"></span><button id="nx" aria-label="Hoja siguiente">›</button></div></div><template id="pgs">${pg.map(h=>`<section>${h}</section>`).join("")}</template>`:`<div class="wrap">${pg.map(h=>`<div class="sc">${h}</div>`).join("")}</div>`}
<script>(function(){var W=${W};function fit(){document.querySelectorAll(".sc").forEach(function(s){var p=s.querySelector(".dm-pg");if(p)p.style.transform="scale("+(s.clientWidth/W)+")"})}
${book?`var P=[].slice.call(document.getElementById("pgs").content.querySelectorAll("section")).map(function(s){return s.innerHTML}),i=0,sc=document.getElementById("sc"),busy=false;
function show(){sc.innerHTML=P[i];document.getElementById("nn").textContent=(i+1)+" / "+P.length;document.getElementById("pv").disabled=!i;document.getElementById("nx").disabled=i>=P.length-1;fit()}
function go(n){var j=i+n;if(busy||j<0||j>=P.length)return;busy=true;sc.classList.add("out");setTimeout(function(){i=j;sc.classList.remove("out");sc.classList.add("in");show();requestAnimationFrame(function(){requestAnimationFrame(function(){sc.classList.remove("in");busy=false})})},520)}
document.getElementById("pv").onclick=function(){go(-1)};document.getElementById("nx").onclick=function(){go(1)};document.addEventListener("keydown",function(e){if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1)});
var tx=null;document.addEventListener("touchstart",function(e){tx=e.touches[0].clientX},{passive:true});document.addEventListener("touchend",function(e){if(tx==null)return;var dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>50)go(dx<0?1:-1)},{passive:true});show();`:""}
window.addEventListener("resize",fit);fit()})();<\/script></body></html>`}

/* ===================== TRAER TEXTO DE UN PDF ===================== */
async function pdfText(src){await loadScript(PDFJS);const lib=window.pdfjsLib;if(!lib)throw new Error("pdfjs");lib.GlobalWorkerOptions.workerSrc=PDFW;
  const doc=await lib.getDocument(src).promise;const secs=[];
  for(let n=1;n<=Math.min(doc.numPages,60);n++){const page=await doc.getPage(n);const tc=await page.getTextContent();
    const items=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],h:Math.abs(i.transform[3])||Math.abs(i.transform[0])||10}));
    if(!items.length)continue;
    // líneas por altura
    items.sort((a,b)=>b.y-a.y||a.x-b.x);const lines=[];for(const it of items){const l=lines.find(l=>Math.abs(l.y-it.y)<it.h*.45);if(l){l.p.push(it);l.h=Math.max(l.h,it.h)}else lines.push({y:it.y,h:it.h,p:[it]})}
    lines.forEach(l=>{l.p.sort((a,b)=>a.x-b.x);l.t=l.p.map(x=>x.s).join(" ").replace(/\s+/g," ").trim()});
    const hs=lines.map(l=>l.h).sort((a,b)=>a-b);const med=hs[Math.floor(hs.length/2)]||10;
    const big=lines.filter(l=>l.h>=med*1.45&&l.t.length>2&&l.t.length<90&&!/^\d+$/.test(l.t)).sort((a,b)=>b.h-a.h);
    const title=big[0]?big.filter(l=>Math.abs(l.h-big[0].h)<.5&&Math.abs(l.y-big[0].y)<big[0].h*2.6).sort((a,b)=>b.y-a.y).map(l=>l.t).join(" "):"";
    const body=lines.filter(l=>!(title&&title.includes(l.t)&&l.h>=med*1.45)&&!/^[\d\s]{1,5}$/.test(l.t)&&!/[↗→]\s*$/.test(l.t));
    const out=[];let para=[];let prevY=null;
    const flush=()=>{if(para.length){out.push(para.join(" ").replace(/\s+([,.;:])/g,"$1"));para=[]}};
    for(const l of body){const gap=prevY==null?0:prevY-l.y;if(/^[•·▪●\-–]\s*/.test(l.t)){flush();out.push("- "+l.t.replace(/^[•·▪●\-–]\s*/,""));prevY=l.y;continue}
      if(gap>l.h*2.1)flush();para.push(l.t);if(/[.:!?]$/.test(l.t)&&l.t.length<60)flush();prevY=l.y}flush();
    const txt=out.join("\n\n").trim();if(txt.length<12&&!title)continue;secs.push(`# ${title||"Hoja "+n}\n\n${txt}`)}
  return secs.join("\n\n")}

/* ===================== CSS DE LA PANTALLA ===================== */
function ucss(){pcss();if(document.getElementById("dm-ucss"))return;const s=document.createElement("style");s.id="dm-ucss";s.textContent=`
.dmx{display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:18px;align-items:start}.dmx.one{grid-template-columns:minmax(0,1fr)}
.dmx-main,.dmx-info{background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:22px 24px;box-shadow:var(--shadow);min-width:0}
.dmx-hd{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px}.dmx-hd h1{margin:6px 0 4px;font:700 clamp(22px,2.2vw,28px)/1.15 var(--display);letter-spacing:-.02em}.dmx-hd p{margin:0;color:var(--muted);font-size:14px}
.dmx-crumb{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12.5px;color:var(--muted)}.dmx-crumb>*+*::before{content:"/";margin-right:6px;opacity:.5}.dmx-crumb button{all:unset;cursor:pointer;color:var(--muted)}.dmx-crumb button:hover{color:var(--fg);text-decoration:underline}.dmx-crumb>span:last-child{color:var(--fg);font-weight:600}
.dmf-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:22px 18px}
.dmf{all:unset;box-sizing:border-box;cursor:pointer;position:relative;aspect-ratio:1/.92;display:block;border-radius:22px;isolation:isolate}
.dmf:focus-visible{outline:3px solid var(--accent);outline-offset:4px}
.dmf-back{position:absolute;inset:12% 0 0 0;border-radius:18px;background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 22%,var(--inner)),color-mix(in srgb,var(--accent) 8%,var(--inner)));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.dmf-back::before{content:"";position:absolute;left:0;top:-10%;width:42%;height:16%;border-radius:14px 14px 0 0;background:inherit}
.dmf-papers{position:absolute;left:10%;right:10%;top:4%;height:62%;z-index:1}
.dmf-sh{position:absolute;left:0;right:0;top:0;bottom:0;border-radius:8px;background:#fff;box-shadow:0 10px 24px -14px rgba(0,0,0,.45);overflow:hidden;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.dmf-sh:first-child{transform:rotate(-5deg) translate(-6%,6%)}.dmf-sh:nth-child(2){transform:rotate(4deg) translate(8%,10%)}
.dmf:hover .dmf-sh:first-child{transform:rotate(-8deg) translate(-12%,-8%)}.dmf:hover .dmf-sh:nth-child(2){transform:rotate(6deg) translate(12%,-4%)}
.dmf-sh .dmt{width:100%;height:100%;aspect-ratio:auto!important}.dmf-sh.ph{padding:16% 12%;display:flex;flex-direction:column;gap:9px}.dmf-sh.ph b{height:7px;border-radius:4px;background:#ebe9e5}.dmf-sh.ph b:first-child{width:55%;background:color-mix(in srgb,var(--accent) 55%,#fff)}
.dmf-front{position:absolute;left:0;right:0;bottom:0;height:52%;z-index:2;border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;background:color-mix(in srgb,var(--panel) 62%,transparent);backdrop-filter:blur(14px) saturate(1.3);-webkit-backdrop-filter:blur(14px) saturate(1.3);border:1px solid color-mix(in srgb,var(--fg) 10%,transparent);box-shadow:0 18px 30px -22px rgba(0,0,0,.5);transition:transform .35s}
.dmf:hover .dmf-front{transform:translateY(2px)}
.dmf-ic{position:absolute;right:14px;top:14px;width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--accent);color:var(--on-accent,#fff)}.dmf-ic .i{width:17px;height:17px}
.dmf-front b{font-size:15px;font-weight:650}.dmf-front small{font-size:12px;color:var(--muted)}
.dmt{display:block;position:relative;overflow:hidden;width:100%}.dmt-in{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}.dmt-in>.dm-pg{transform:none}
.dmf-sh .dmt-in{transform:scale(calc(150 / var(--w)))!important}
.dmx-info h2{margin:0 0 14px;font:650 15px var(--body)}.dmx-card{padding:14px;border-radius:16px;background:var(--inner);margin-bottom:12px}.dmx-card>span{display:block;font-size:12px;color:var(--muted);margin-bottom:6px}.dmx-card>b{font:700 28px/1 var(--display)}
.dmx-bars{display:flex;flex-direction:column;gap:7px;margin-top:12px}.dmx-bars>div{display:grid;grid-template-columns:1fr 70px 18px;gap:8px;align-items:center;font-size:12px}.dmx-bars i{height:6px;border-radius:9px;background:var(--line);position:relative;overflow:hidden}.dmx-bars i::after{content:"";position:absolute;inset:0 auto 0 0;width:var(--p);background:var(--accent);border-radius:inherit}.dmx-bars em{font-style:normal;text-align:right;color:var(--muted)}
.dmx-lg{padding:10px 0}.dmx-lgd{display:none}[data-theme="dark"] .dmx-lgl{display:none}[data-theme="dark"] .dmx-lgd{display:inline-flex}.dmx-sw{display:flex;gap:6px;margin:4px 0 8px}.dmx-sw i{width:26px;height:26px;border-radius:8px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}.dmx-card small{font-size:12px;color:var(--muted)}
.dmx-rec{list-style:none;margin:0;padding:0}.dmx-rec button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;gap:10px;align-items:center;padding:7px 4px;border-radius:10px}.dmx-rec button:hover{background:var(--panel)}.dmx-rec i{width:30px;height:30px;border-radius:9px;background:var(--panel);display:grid;place-items:center;flex:none}.dmx-rec .i{width:15px;height:15px}.dmx-rec span{min-width:0;display:flex;flex-direction:column}.dmx-rec b{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dmx-rec small{font-size:11.5px;color:var(--muted)}
.dmx-h2{display:flex;align-items:center;gap:8px;font:650 14px var(--body);margin:26px 0 12px}.dmx-h2:first-of-type{margin-top:0}.dmx-h2 span{font-size:12px;color:var(--muted);background:var(--inner);border-radius:99px;padding:2px 8px}
.dmx-styles{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px}
.dmx-sty{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:4px;padding:12px;border-radius:16px;background:var(--inner);border:1px solid transparent;transition:border-color .2s,transform .2s}.dmx-sty:hover{border-color:var(--accent);transform:translateY(-2px)}.dmx-sty:focus-visible{outline:3px solid var(--accent)}
.dmx-stt{display:flex;justify-content:center;border-radius:8px;overflow:hidden;box-shadow:0 10px 24px -16px rgba(0,0,0,.45);margin-bottom:8px;max-height:220px}.dmx-sty b{font-size:14px}.dmx-sty small{font-size:12px;color:var(--muted)}
.dmx-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px}.dmx-items.sz-book,.dmx-items.sz-slide{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}
.dmx-it{display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:16px;background:var(--inner)}
.dmx-pv{all:unset;box-sizing:border-box;cursor:pointer;display:flex;justify-content:center;border-radius:10px;overflow:hidden;background:var(--panel);max-height:300px}.dmx-pv img{display:block;width:100%;height:200px;object-fit:cover}
.dmx-ext{display:grid;place-items:center;height:160px;font:800 22px var(--display);color:var(--muted)}
.dmx-mt{display:flex;flex-direction:column;padding:0 4px}.dmx-mt b{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dmx-mt small{font-size:12px;color:var(--muted)}
.dmx-ac{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.dmx-ac>span{font-size:12.5px;font-weight:600}
.dmx-danger{background:var(--bad)!important;color:#fff!important;border-color:var(--bad)!important}
.dmx-empty{padding:22px;border:1.5px dashed var(--line);border-radius:16px;text-align:center;color:var(--muted);font-size:14px}
.dme-hd{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 16px}
.dme-act{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.dme-save{font-size:12.5px;color:var(--muted);min-width:70px;text-align:right}.dme-save[data-s=ok]{color:var(--ok)}.dme-save[data-s=bad]{color:var(--bad)}.dme-ask{font-size:12.5px;font-weight:600}
.dme-dl{position:relative}.dme-dl>summary{list-style:none}.dme-dl>summary::-webkit-details-marker{display:none}.dme-dl>div{position:absolute;right:0;top:calc(100% + 6px);z-index:20;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:6px;box-shadow:0 18px 40px -16px rgba(0,0,0,.4);display:flex;flex-direction:column;min-width:190px}.dme-dl>div button{all:unset;cursor:pointer;padding:9px 12px;border-radius:8px;font-size:13.5px}.dme-dl>div button:hover{background:var(--inner)}
.dme-wrap{display:grid;grid-template-columns:minmax(320px,400px) minmax(0,1fr);gap:20px;align-items:start}
.dme-l{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:8px 18px 16px;position:sticky;top:12px;max-height:calc(100vh - 40px);overflow:auto}
.dme-g{border-bottom:1px solid var(--line);padding:10px 0}.dme-g:last-child{border-bottom:0}.dme-g>summary{cursor:pointer;font:650 14px var(--body);padding:6px 0;list-style:none;display:flex;justify-content:space-between}.dme-g>summary::-webkit-details-marker{display:none}.dme-g>summary::after{content:"+";color:var(--muted)}.dme-g[open]>summary::after{content:"–"}
.dme-l .field{margin:10px 0 0}.dme-lab{display:block;font-size:12.5px;font-weight:600;margin-bottom:6px;color:var(--muted)}.dme-hint{display:block;font-size:11.5px;color:var(--muted);margin-top:5px;line-height:1.4}
.dme-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dme-3{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.dme-seg{display:flex;flex-wrap:wrap;gap:6px}.dme-seg button{border:1px solid var(--line);background:var(--inner);color:var(--fg);border-radius:999px;padding:7px 13px;font:600 12.5px var(--body);cursor:pointer}.dme-seg button[aria-pressed=true]{background:var(--fg);color:var(--panel);border-color:var(--fg)}
.dme-sw{display:flex;gap:6px;flex-wrap:wrap}.dme-sw button{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);background:var(--inner);color:var(--fg);border-radius:999px;padding:5px 12px 5px 6px;font:600 12.5px var(--body);cursor:pointer}.dme-sw i{width:18px;height:18px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}.dme-sw button[aria-pressed=true]{border-color:var(--fg);box-shadow:0 0 0 1px var(--fg)}
.dme-logo{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.dme-lp{display:inline-flex;padding:6px 10px;border-radius:10px;background:repeating-conic-gradient(var(--inner) 0 25%,var(--panel) 0 50%) 0 0/12px 12px}
.dme-tools{display:flex;flex-wrap:wrap;gap:5px;margin:2px 0 6px}.dme-tools button{border:1px solid var(--line);background:var(--inner);color:var(--fg);border-radius:8px;padding:4px 9px;font:600 12px var(--mono,ui-monospace,monospace);cursor:pointer}
.dme-l textarea{font:13.5px/1.55 var(--body);min-height:120px}
.dme-pdf{margin-top:10px}
.dme-items{display:flex;flex-direction:column;gap:8px;margin:8px 0 10px}.dme-it{display:grid;grid-template-columns:1.4fr 1.2fr 56px 86px 28px;gap:6px;align-items:center}.dme-it input{min-width:0;padding:8px 9px;font-size:13px}
.dme-x{all:unset;cursor:pointer;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;color:var(--muted);font-size:18px}.dme-x:hover{background:var(--inner);color:var(--bad)}
.dme-total{margin:10px 0 0;font-size:14px}.dme-total b{font-variant-numeric:tabular-nums}
.dme-r{min-width:0}.dme-pv{display:flex;flex-direction:column;align-items:center;gap:18px}
#dm-pv [data-ed],#dm-pv [data-edt]{cursor:text;border-radius:3px;transition:outline-color .15s,background .15s;outline:2px dashed transparent;outline-offset:4px}
#dm-pv [data-ed]:hover,#dm-pv [data-edt]:hover{outline-color:rgba(59,130,246,.75)}
#dm-pv .dm-editing{outline:2px solid #3b82f6!important;background:rgba(59,130,246,.10);caret-color:#3b82f6}
.dme-tip{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted);margin:0 0 10px}.dme-tip b{color:var(--fg)}
.dme-sc{position:relative;width:min(100%,720px);overflow:hidden;border-radius:6px;box-shadow:0 18px 44px -22px rgba(0,0,0,.45),0 0 0 1px var(--line);background:#fff}.dme-pv.sz-slide .dme-sc,.dme-pv.sz-book .dme-sc{width:min(100%,980px)}
.dme-sc>.dm-pg{position:absolute;left:0;top:0;transform-origin:0 0}.dme-n{position:absolute;right:8px;top:8px;z-index:5;font:600 11px var(--body);color:#fff;background:rgba(0,0,0,.45);border-radius:99px;padding:2px 8px}
.dmb{position:fixed;inset:0;z-index:200;background:rgba(14,14,16,.82);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:18px}
.dmb-top{display:flex;align-items:center;gap:16px;color:#fff;width:min(96vw,1200px)}.dmb-top b{flex:1;font-size:15px}.dmb-top span{font-size:13px;opacity:.75}
.dmb-stage{display:flex;align-items:center;gap:14px;width:min(96vw,1260px);perspective:2200px}
.dmb-pg{position:relative;flex:1;max-height:calc(100vh - 170px);overflow:hidden;border-radius:6px;box-shadow:0 30px 70px -30px rgba(0,0,0,.8);transform-origin:0 50%}.dmb-pg>.dm-pg{position:absolute;left:0;top:0;transform-origin:0 0}
.dmb-pg.out{transition:transform .5s cubic-bezier(.6,.05,.3,1),opacity .5s;transform:rotateY(-100deg);opacity:0}.dmb-pg.in{transform:rotateY(60deg);opacity:0}.dmb-pg.go{transition:transform .5s cubic-bezier(.2,.7,.2,1),opacity .4s}
.dmb-nav{all:unset;cursor:pointer;flex:none;width:46px;height:46px;border-radius:50%;background:#fff;color:#111;display:grid;place-items:center;font-size:24px}.dmb-nav:disabled{opacity:.3;cursor:default}
.dmb-r{width:min(80vw,600px)}
@media (max-width:1100px){.dmx{grid-template-columns:1fr}.dme-wrap{grid-template-columns:1fr}.dme-l{position:static;max-height:none}}
@media (max-width:560px){.dmf-grid{grid-template-columns:1fr 1fr;gap:14px}.dmf-front{padding:10px 12px;height:auto;min-height:46%}.dmf-front b{font-size:13px;line-height:1.2;padding-right:30px}.dmf-front small{display:none}.dmf-ic{width:26px;height:26px;right:10px;top:10px;border-radius:8px}.dmf-ic .i{width:14px;height:14px}.dmx-main,.dmx-info{padding:16px}.dme-it{grid-template-columns:1fr 1fr 28px}.dme-it input:nth-child(2){grid-column:1/3}.dme-3{grid-template-columns:1fr 1fr}.dmx-styles{grid-template-columns:1fr}.dmx-sty{min-width:0}.dmb-nav{display:none}}

/* carpetas de vidrio sobre un fondo difuminado con los colores de la marca (pin de Lu 637259416073302814) */
.dmx-glass{position:relative;isolation:isolate;padding:26px;border-radius:28px;overflow:hidden;color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--g3) 70%,#3a5a8c) 0%,color-mix(in srgb,var(--g1) 45%,#7d6f86) 62%,color-mix(in srgb,var(--g2) 60%,#c9825a) 100%)}
.dmx-glass::before{content:"";position:absolute;inset:-20%;z-index:-1;background:radial-gradient(40% 35% at 18% 22%,color-mix(in srgb,var(--g1) 70%,transparent),transparent 70%),radial-gradient(45% 40% at 85% 85%,color-mix(in srgb,var(--g2) 75%,transparent),transparent 70%),radial-gradient(35% 30% at 70% 15%,rgba(255,255,255,.22),transparent 70%);filter:blur(40px)}
.dmx-glass .dmx-main,.dmx-glass .dmx-info{background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 20px 50px -30px rgba(0,0,0,.5);backdrop-filter:blur(18px) saturate(1.3);-webkit-backdrop-filter:blur(18px) saturate(1.3)}
.dmx-glass h1,.dmx-glass h2,.dmx-glass .dmx-crumb span,.dmx-glass b{color:#fff}.dmx-glass p,.dmx-glass small,.dmx-glass .dmx-crumb{color:rgba(255,255,255,.78)}
.dmx-glass .dmx-card{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18)}
.dmx-glass .dmx-card>span,.dmx-glass .dmx-bars span,.dmx-glass .dmx-bars em{color:rgba(255,255,255,.85)}
.dmx-glass .dmx-bars i{background:rgba(255,255,255,.18)}
.dmx-glass .dmx-rec button{color:#fff}.dmx-glass .dmx-rec i{background:rgba(255,255,255,.16);color:#fff}
.dmx-glass .dmf-back{background:rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.35);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.dmx-glass .dmf-front{background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(30,26,40,.28));border:1px solid rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),0 14px 30px -18px rgba(0,0,0,.45);backdrop-filter:blur(16px) saturate(1.4);-webkit-backdrop-filter:blur(16px) saturate(1.4)}
.dmx-glass .dmf-front b{color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.35)}.dmx-glass .dmf-front small{color:rgba(255,255,255,.8)}
.dmx-glass .dmf-ic{background:rgba(255,255,255,.92);color:var(--g3)}
.dmx-glass .dmf-sh{box-shadow:0 12px 26px -14px rgba(0,0,0,.55)}
@media (max-width:560px){.dmx-glass{padding:14px;border-radius:20px}}
@media (prefers-reduced-motion:reduce){.dmf-sh,.dmf-front,.dmx-sty,.dmb-pg{transition:none!important}}`;document.head.appendChild(s)}

function viewDocs2(c){ucss();const x=X();if(!x.list[c.id])load(c.id);
  if(x.doc&&x.doc._cid!==c.id){x.doc=null;x.f=null}
  const lead=`<section class="greet"><div class="hello" style="flex:1 1 0;min-width:300px"><h1 class="sr">Documentos con marca</h1></div></section>`;
  if(x.doc)return viewEditor(c);
  if(x.f)return viewFolder(c);
  return viewHome(c)}
const _bv=bodyView;bodyView=function(c){if(S.view==="bdocs"&&c)return viewDocs2(c);return _bv.apply(this,arguments)};

/* ===================== EVENTOS ===================== */
function setPath(o,path,v){const ks=path.split(".");let t=o;for(let i=0;i<ks.length-1;i++){t=t[ks[i]]=t[ks[i]]||{}}t[ks[ks.length-1]]=v}
let pvT=null;
document.addEventListener("input",e=>{const el=e.target;if(S.view!=="bdocs")return;const x=X();if(!x.doc)return;
  if(el.dataset&&el.dataset.dm){setPath(x.doc,el.dataset.dm,el.value)}
  else if(el.dataset&&el.dataset.dmi){const [i,f]=el.dataset.dmi.split(".");(x.doc.items[+i]||(x.doc.items[+i]={}))[f]=el.value}
  else if(el.id==="dmb-r"){x.libro=(+el.value||1)-1;render();return}
  else return;
  const t=document.getElementById("dm-tot");if(t&&x.doc.fmt==="cot")t.textContent=money(totals(x.doc).total,CUR_OF(x.doc));
  clearTimeout(pvT);pvT=setTimeout(preview,180);queueSave()});
document.addEventListener("change",e=>{const el=e.target;if(S.view!=="bdocs")return;const x=X();
  if(el.tagName==="SELECT"&&el.dataset.dm&&x.doc){setPath(x.doc,el.dataset.dm,el.value);if(el.dataset.dm==="sub"){const cur=String(x.doc.text||"").trim();const known=Object.values(STARTER).map(s=>s.trim());if(!cur||known.includes(cur))x.doc.text=STARTER[el.value]||""; render()}else preview();queueSave();return}
  if(el.id==="dm-logo"&&el.files&&el.files[0]){const f=el.files[0];el.value="";logoUp(f);return}
  if(el.id==="dm-file"&&el.files&&el.files[0]){const f=el.files[0];el.value="";fileUp(f);return}
  if(el.id==="dm-pdf"&&el.files&&el.files[0]){const f=el.files[0];el.value="";pdfIn(f);return}});
async function logoUp(f){const c=client();const x=X();if(!c||!x.doc)return;const U=window.BLUP;if(!/^image\//.test(f.type||"")){say("Elige una imagen: PNG, JPG, WEBP o SVG");return}
  if(f.size>8e6){say("El logo pesa más de 8 MB");return}U&&U.start("dm-logo",f.name);
  try{const g=await noWhite(f);if(window.blUpBrand)window.blUpBrand.onp=p=>U&&U.prog("dm-logo",p);const r=await upFile(g,c.id,"docs");x.doc.toLogo=r.url;U&&U.done("dm-logo","Listo");queueSave();render()}
  catch(e){console.warn("dm logo",e);U&&U.fail("dm-logo");say("No se pudo subir el logo")}finally{if(window.blUpBrand)window.blUpBrand.onp=null}}
async function fileUp(f){const c=client();const x=X();if(!c||!x.f)return;const U=window.BLUP;if(f.size>50e6){say("El archivo pesa más de 50 MB. Súbelo a Drive y guarda el enlace en Conexiones.");return}
  U&&U.start("dm-file",f.name);
  try{if(window.blUpBrand)window.blUpBrand.onp=p=>U&&U.prog("dm-file",p);const r=await upFile(f,c.id,"docs");const rec={id:rid(),kind:"file",fmt:x.f,name:String(f.name||"archivo").slice(0,120),url:r.url,path:r.id||"",size:f.size,type:f.type||"",at:Date.now(),updatedAt:Date.now(),by:(V.user&&V.user.uname)||""};
    await S.db.doc(`${col(c.id)}/${rec.id}`).set(rec);(x.list[c.id]=x.list[c.id]||[]).unshift(rec);U&&U.done("dm-file");render()}
  catch(e){console.warn("dm file",e);U&&U.fail("dm-file");say("No se pudo subir el archivo")}finally{if(window.blUpBrand)window.blUpBrand.onp=null}}
async function pdfIn(f){const x=X();if(!x.doc)return;const U=window.BLUP;U&&U.start("dm-pdf",f.name);
  try{const buf=new Uint8Array(await f.arrayBuffer());U&&U.prog("dm-pdf",40);const t=await pdfText({data:buf});if(!t.trim()){U&&U.fail("dm-pdf","Sin texto");say("Ese PDF no tiene texto que se pueda leer (puede ser solo imágenes).");return}
    const cur=String(x.doc.text||"").trim();const known=Object.values(STARTER).map(s=>s.trim());x.doc.text=!cur||known.includes(cur)?t:cur+"\n\n"+t;U&&U.done("dm-pdf","Texto listo");queueSave();render()}
  catch(e){console.warn("dm pdf",e);U&&U.fail("dm-pdf");say("No se pudo leer el PDF")}}
function insert(kind){const ta=document.getElementById("dm-text");const x=X();if(!ta||!x.doc)return;const S0={sec:"\n# Nueva sección\n",ul:"\n- \n",st:"\n!! 0% | Qué significa\n",q:"\n> Una frase para destacar\n",tb:"\nColumna | Columna | Columna\nDato | Dato | Dato\n"}[kind]||"";
  const a=ta.selectionStart??ta.value.length;ta.value=ta.value.slice(0,a)+S0+ta.value.slice(ta.selectionEnd??a);x.doc.text=ta.value;ta.focus();const p=a+S0.length-1;try{ta.setSelectionRange(p,p)}catch(e){}preview();queueSave()}
function openDoc(c,id){const x=X();const d=(x.list[c.id]||[]).find(z=>z.id===id);if(!d)return;if(d.kind==="file"){window.open(d.url,"_blank","noopener");return}x.doc=JSON.parse(JSON.stringify(d));x.doc._cid=c.id;x.f=d.fmt;x.save="";x.rm=null;x.libro=null;render();window.scrollTo({top:0})}
Object.assign(A,{
  dmHome:()=>{const x=X();if(x.doc)saveNow();x.doc=null;x.f=null;x.rm=null;render()},
  dmOpen:b=>{const x=X();if(x.doc)saveNow();x.doc=null;x.f=b.dataset.v;x.rm=null;render();window.scrollTo({top:0})},
  dmNew:b=>{const c=client();const x=X();if(!c||!x.f)return;const d=newDoc(c,x.f,b.dataset.v);d._cid=c.id;x.doc=d;x.save="";render();saveNow();window.scrollTo({top:0})},
  dmEdit:b=>{const c=client();if(c)openDoc(c,b.dataset.id)},
  dmFileOpen:b=>{const c=client();if(c)openDoc(c,b.dataset.id)},
  dmDup:async b=>{const c=client();const x=X();if(!c)return;const src=x.doc&&x.doc.id===b.dataset.id?x.doc:(x.list[c.id]||[]).find(z=>z.id===b.dataset.id);if(!src)return;
    const d=JSON.parse(JSON.stringify(src));d.id=rid();d.title=(d.title||"Sin título")+" (copia)";d.at=d.updatedAt=Date.now();delete d._cid;try{await S.db.doc(`${col(c.id)}/${d.id}`).set(d);(x.list[c.id]=x.list[c.id]||[]).unshift(d);say("Copia lista");openDoc(c,d.id)}catch(e){say("No se pudo duplicar")}},
  dmRm:b=>{X().rm=b.dataset.id;render()},dmRmNo:()=>{X().rm=null;render()},
  dmRmYes:async b=>{const c=client();const x=X();const id=b.dataset.id;if(!c)return;try{await S.db.doc(`${col(c.id)}/${id}`).delete();x.list[c.id]=(x.list[c.id]||[]).filter(z=>z.id!==id);if(x.doc&&x.doc.id===id)x.doc=null;x.rm=null;say("Borrado");render()}catch(e){say("No se pudo borrar")}},
  dmStyle:b=>{const x=X();if(!x.doc)return;const s=b.dataset.v;x.doc.style=s;if(x.doc.fmt==="cot"&&s==="ejecutiva"&&!String(x.doc.text||"").trim())x.doc.text=STARTER.cot;queueSave();render()},
  dmColor:b=>{const x=X();if(!x.doc)return;x.doc.color=b.dataset.v;queueSave();render()},
  dmItemAdd:()=>{const x=X();if(!x.doc)return;(x.doc.items=x.doc.items||[]).push({d:"",x:"",q:1,p:""});render();setTimeout(()=>{const l=document.querySelectorAll(".dme-it");const i=l[l.length-1]&&l[l.length-1].querySelector("input");i&&i.focus()},20)},
  dmItemRm:b=>{const x=X();if(!x.doc)return;x.doc.items.splice(+b.dataset.v,1);if(!x.doc.items.length)x.doc.items.push({d:"",x:"",q:1,p:""});queueSave();render()},
  dmLogoRm:()=>{const x=X();if(!x.doc)return;x.doc.toLogo="";queueSave();render()},
  dmIns:b=>insert(b.dataset.v),
  dmExp:b=>{const d=b.closest("details");if(d)d.open=false;exportDoc(b.dataset.v,document.querySelector(".dme-dl>summary"))},
  dmBook:()=>{X().libro=0;render();setTimeout(bookFit,10)},
  dmBookX:()=>{X().libro=null;render()},
  dmBookGo:b=>{const x=X();const s=document.getElementById("dmb-pg");const n=+b.dataset.v;if(!s||s.classList.contains("out"))return;s.classList.add("out");
    setTimeout(()=>{x.libro=Math.max(0,(x.libro||0)+n);render();const t=document.getElementById("dmb-pg");if(t){bookFit();t.classList.add("in");requestAnimationFrame(()=>requestAnimationFrame(()=>{t.classList.add("go");t.classList.remove("in")}))}},480)},
  dmFromPdf:async b=>{const c=client();const x=X();if(!c)return;const f=(x.list[c.id]||[]).find(z=>z.id===b.dataset.id);if(!f)return;b.disabled=true;b.textContent="Leyendo…";
    try{const t=await pdfText(f.url);const d=newDoc(c,x.f,FMk(x.f).styles[0][0]);d.text=t;d.title=String(f.name||"").replace(/\.pdf$/i,"");d._cid=c.id;x.doc=d;render();saveNow()}
    catch(e){console.warn(e);say("No se pudo leer el PDF");b.disabled=false;b.textContent="Volver editable"}}
});
document.addEventListener("keydown",e=>{if(S.view!=="bdocs")return;const x=X();if(x.libro==null)return;if(e.key==="Escape")A.dmBookX();if(e.key==="ArrowRight"||e.key==="ArrowLeft"){const b=document.querySelector(`.dmb-nav[data-v="${e.key==="ArrowRight"?1:-1}"]`);if(b&&!b.disabled)A.dmBookGo(b)}});
document.addEventListener("click",e=>{document.querySelectorAll(".dme-dl[open]").forEach(d=>{if(!d.contains(e.target))d.open=false})},true);
if(typeof render==="function"){const _r=render;render=function(){if(S.view==="bdocs"&&ED.el&&document.activeElement===ED.el){ED.pend=1;return}const o=_r.apply(this,arguments);if(S.view==="bdocs"){try{fit();bookFit()}catch(e){}}return o}}
window.BLDOCS={pages,kit,parse,pdfText,list:cid=>X().list[cid]||null,load:cid=>load(cid),count:(c,d)=>{try{return pages(c,d,true).length}catch(e){return 0}}};
})();
