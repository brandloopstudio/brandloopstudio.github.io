/* Brandloop · Brand book (revisión de Lu, 21 dic 2026: «marca debería ser tipo un brand book»).
   Una sola página que se lee como el manual de la marca, capítulo por capítulo, con lo que Brandloop ya sabe de ella:
   esencia y tono (Brújula), logo, colores, letras, audiencia, aplicaciones, productos y página web.
   No inventa nada: cada capítulo sale de los datos de la marca y se esconde si la marca no los tiene
   (por ejemplo, sin página web no aparece ese capítulo). Las pantallas de detalle (Brújula, Perfil, Identidad,
   Historias por producto, Página web) siguen igual; cada capítulo lleva a la suya.
   Usa las piezas de vistas/marca.js (mbK, mbLogo, mbSwatches, mbVariants…). Carga antes de vistas/menu.js. */
(function(){
"use strict";
if(typeof mbK!=="function"||typeof GROUPS_ALL==="undefined")return;

/* la opción «Brand book» va primero en Marca: al tocar Marca se abre el libro */
try{const g=GROUPS_ALL.find(x=>x[3].some(it=>it[0]==="compass"||it[0]==="brand"));if(g&&!g[3].some(it=>it[0]==="book"))g[3].unshift(["book","Brand book"])}catch(e){}

const L=x=>Array.isArray(x)?x:[];
const yr=()=>new Date().getFullYear();
const hostOf=u=>String(u||"").replace(/^https?:\/\//,"").replace(/\/.*$/,"");

function chapters(c){
  const m=mbCpModel(c,S.compass);const P=L(S.prodstories&&S.prodstories.products);const a=S.webaudit;
  const hasBook=typeof BOOKS!=="undefined"&&!!(BOOKS[c.id]||c.book);
  return [
    ["esencia","Esencia","Para qué existe y qué promete",!!(m.purpose||m.vision||m.values.length),"compass","Brújula de marca"],
    ["voz","Personalidad y tono","Cómo es y cómo habla",!!(m.archetype||m.words.length||m.tone.words.length||m.tone.examples.length||L(c.dos).length||L(c.donts).length),"compass","Brújula de marca"],
    ["logo","Logo","Versiones y cómo usarlo",true,"identity","Identidad visual"],
    ["color","Color","La paleta y cuánto se usa cada color",true,"identity","Identidad visual"],
    ["letras","Tipografía","Las letras de títulos y textos",true,"identity","Identidad visual"],
    ["audiencia","Audiencia","A quién le habla",m.audience.length>0,"audience","Audiencia"],
    ["aplicaciones","Aplicaciones","La marca puesta en piezas",true,"identity","Identidad visual"],
    ["productos","Productos","La historia de cada producto",P.length>0,"prodstory","Historias por producto"],
    ["web","Página web","Lo que dice su página hoy",!!(c.website||(a&&a.summary)),"web","Página web"],
    ["oficial","Brand book oficial","El manual que entregó la marca",hasBook,null,""]
  ].filter(x=>x[3]);
}

function head(n,ch){return `<header class="bbk-chh"><span class="bbk-n">${String(n).padStart(2,"0")}</span><div><h2>${esc(ch[1])}</h2><p>${esc(ch[2])}</p></div>${ch[4]?`<button class="bbk-go" data-act="view" data-v="${ch[4]}">Abrir ${esc(ch[5])} ${mbI("arrow",14)}</button>`:""}</header>`}

function chEsencia(c,k,m){
  return `<div class="bbk-ess"><div class="bbk-quote"><span class="bbk-lb">Para qué existimos</span><blockquote style="font-family:${k.DF}">${esc(m.purpose||c.tagline||"")}</blockquote></div>
   <dl class="bbk-dl">${m.promise&&m.promise!==m.purpose?`<div><dt>Promesa</dt><dd>${esc(m.promise)}</dd></div>`:""}${m.vision?`<div><dt>Visión</dt><dd>${esc(m.vision)}</dd></div>`:""}${m.diff&&m.diff.line?`<div><dt>Diferencia</dt><dd>${esc(m.diff.line)}</dd></div>`:""}</dl>
   ${m.values.length?`<div class="bbk-vals" style="grid-template-columns:repeat(${Math.min(m.values.length,6)===4?2:Math.min(m.values.length,3)},minmax(0,1fr))">${m.values.slice(0,6).map((v,i)=>`<div class="bbk-val"><span>${String(i+1).padStart(2,"0")}</span><b style="font-family:${k.DF}">${esc(v.name||"")}</b>${v.desc?`<p>${esc(v.desc)}</p>`:""}</div>`).join("")}</div>`:""}</div>`}

function chVoz(c,k,m){
  const ex=m.tone.examples.filter(x=>x&&(x.yes||x.no)).slice(0,4);
  const words=[...new Set([...m.words,...m.tone.words].filter(Boolean))].slice(0,8);
  return `<div class="bbk-voz">${m.archetype?`<div class="bbk-arch"><span class="bbk-lb">Arquetipo</span><b style="font-family:${k.DF}">${esc(m.archetype.name||"")}</b>${m.archetype.desc||m.archetype.line?`<p>${esc(m.archetype.desc||m.archetype.line)}</p>`:""}</div>`:""}
   ${words.length?`<div class="bbk-words"><span class="bbk-lb">Así suena</span><div>${words.map(w=>`<span>${esc(w)}</span>`).join("")}</div></div>`:""}
   ${ex.length?`<div class="bbk-ex"><div class="bbk-exh"><span>Decimos</span><span>No decimos</span></div>${ex.map(x=>`<div class="bbk-exr"><p class="y">${esc(x.yes||"")}</p><p class="n">${esc(x.no||"")}</p></div>`).join("")}</div>`:""}
   ${mbDoDont(c)}</div>`}

function chAudiencia(c,k,m){
  return `<div class="bbk-aud">${m.audience.slice(0,3).map(p=>`<article class="bbk-per"><div class="bbk-perh">${typeof mbAvatar==="function"?mbAvatar(0,k,p.name,p.name,48):""}<div><b>${esc(p.name||"")}</b><span>${esc(p.role||"")}</span></div></div>
    ${p.quote?`<p class="bbk-pq" style="font-family:${k.DF}">“${esc(p.quote)}”</p>`:""}
    ${L(p.wants).length?`<div class="bbk-pl"><span>Busca</span><p>${esc(L(p.wants).slice(0,3).join(" · "))}</p></div>`:""}
    ${L(p.pains).length?`<div class="bbk-pl"><span>Le preocupa</span><p>${esc(L(p.pains).slice(0,3).join(" · "))}</p></div>`:""}</article>`).join("")}</div>`}

function chApps(c,k,m){
  const head0=m.promise||c.tagline||c.name;
  return `<div class="bbk-apps"><div class="bbk-app"><div class="bbk-appst" style="background:${k.L}">${mbCard(c,k)}</div><span>Tarjeta de presentación · pasa el cursor para ver el reverso</span></div>
   <div class="bbk-app"><div class="bbk-appst" style="background:${k.L}"><div class="bbk-post">${mbPost(c,k,head0,c.industry||"",c.website?hostOf(c.website):"Conoce más","color")}</div></div><span>Post para redes con los colores de la marca</span></div></div>`}

function chProductos(c,k){
  const P=L(S.prodstories&&S.prodstories.products);const TI={now:["Se pauta","ok"],content:["Va en contenido","info"],no:["No se pauta","mu"]};
  return `<div class="bbk-prods"${Math.min(P.length,6)===4?' style="grid-template-columns:repeat(2,minmax(0,1fr))"':""}>${P.slice(0,6).map(p=>{const t=TI[p.tier]||null;const a=typeof mbArc==="function"?mbArc(p):{};const msg=p.message||(a.solution&&a.solution.t)||"";
    return `<button class="bbk-prod" data-act="bkProd" data-v="${esc(p.name||"")}"><span class="bbk-prodn" style="font-family:${k.DF}">${esc(p.name||"")}</span>${msg?`<p>${esc(msg)}</p>`:""}${t?`<span class="bbk-tag ${t[1]}">${t[0]}</span>`:""}</button>`}).join("")}</div>
   ${P.length>6?`<p class="hint" style="margin-top:10px">Y ${P.length-6} productos más en Historias por producto.</p>`:""}`}

function chWeb(c,k){
  const a=S.webaudit;const sc=a&&a.score!=null?Number(a.score):null;
  return `<div class="bbk-web"><div class="bbk-webl"><span class="bbk-lb">Página</span>${c.website?`<a href="${esc(c.website)}" target="_blank" rel="noopener" style="font-family:${k.DF}">${esc(hostOf(c.website))}</a>`:`<b>Sin página registrada</b>`}
    ${a&&a.summary?`<p>${esc(a.summary)}</p>`:`<p>Aún no se ha analizado. Brandloop la revisa desde «Página web».</p>`}${a&&a.updatedAt?`<p class="hint">Revisada ${esc(fmtTs(a.updatedAt))}</p>`:""}</div>
   ${sc!=null?`<div class="bbk-webs">${mbRing(sc,120,10,mbScoreC(sc),"")}<span><b>${sc}</b>/100</span><small>Puntaje de la página</small></div>`:""}</div>`}

/* =================== Brand book tipo revista (Lu, 22 dic: «tipo revista, que suene al cambiar la página y se pueda descargar») ===================
   Cada marca abre su brand book como un libro: portada e índice, y por cada capítulo una hoja de apertura con los colores
   de la marca a la izquierda y el contenido a la derecha. Las hojas pasan con un giro 3D y el sonido de una página
   (hecho con Web Audio, sin archivos). En celular se ve una hoja a la vez. «Descargar PDF» arma el archivo directo. */
function chBody(c,k,m,id){
  if(id==="esencia")return chEsencia(c,k,m);
  if(id==="voz")return chVoz(c,k,m);
  if(id==="logo")return mbVariants(c,k,true)+`<h3 class="bbk-h3">Cómo usarlo</h3>`+mbRulesVis(c,k);
  if(id==="color")return mbSwatches(c,k,150);
  if(id==="letras")return mbTypeSpec(c,k,true);
  if(id==="audiencia")return chAudiencia(c,k,m);
  if(id==="aplicaciones")return chApps(c,k,m);
  if(id==="productos")return chProductos(c,k);
  if(id==="web")return chWeb(c,k);
  if(id==="oficial")return bookPanel(c);
  return ""}
const p2=n=>String(n).padStart(2,"0");
/* las hojas: [clase, html] en orden; dos por pliego */
function bkPages(c){
  const k=mbK(c),m=mbCpModel(c,S.compass),chs=chapters(c),pal=brandPal(c).slice(0,6),f=c.fonts||{};
  const fonts=[f.display,f.body].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(" y ");
  const host=c.website?hostOf(c.website):"";
  const foot=(n,dark)=>`<footer class="bkm-ft"><span>${esc(c.name)} · Brand book</span><span>${p2(n)}</span></footer>`;
  const P=[];
  /* portada */
  P.push(["dark cover",`<div class="bkm-in"><span class="bkm-kick">Brand book · ${yr()}</span>
    <div class="bkm-clogo">${mbLogo(c,"h","dark",c.id==="brandloop"?40:48)}</div>
    <div class="bkm-cmid"><h1 style="font-family:${k.DF}">${esc(c.tagline||m.promise||m.purpose||c.name)}</h1>${m.summary||c.industry?`<p>${esc(m.summary||c.industry)}</p>`:""}</div>
    <div class="bkm-cmeta"><div class="bkm-dots">${pal.map(p=>`<i style="background:${esc(p.hex)}" title="${esc(p.name||p.hex)}"></i>`).join("")}</div>${fonts?`<span>${esc(fonts)}</span>`:""}</div></div>`]);
  /* índice */
  P.push(["paper",`<div class="bkm-in"><span class="bkm-kick">Contenido</span><h2 class="bkm-h" style="font-family:${k.DF}">Lo que hay en este libro</h2>
    <nav class="bkm-toc" aria-label="Capítulos">${chs.map((ch,i)=>`<button data-act="bkGo" data-v="${ch[0]}"><span>${p2(i+1)}</span><b>${esc(ch[1])}</b><em>${esc(ch[2])}</em><i>${p2(2*(i+1)+1)}</i></button>`).join("")}</nav>
    ${foot(2)}</div>`]);
  chs.forEach((ch,i)=>{const n=2*(i+1);
    P.push(["dark open",`<div class="bkm-in"><span class="bkm-kick">Capítulo ${p2(i+1)}</span><div class="bkm-wm" aria-hidden="true">${mbLogo(c,"sym","monoW",260)}</div>
      <div class="bkm-omid"><span class="bkm-on" style="font-family:${k.DF}">${p2(i+1)}</span><h2 style="font-family:${k.DF}">${esc(ch[1])}</h2><p>${esc(ch[2])}</p>
      ${ch[4]?`<button class="bkm-open" data-act="view" data-v="${ch[4]}">Abrir ${esc(ch[5])} ${mbI("arrow",14)}</button>`:""}</div>${foot(n+1,1)}</div>`]);
    P.push(["paper body",`<div class="bkm-in"><header class="bkm-rh"><span>${p2(i+1)} · ${esc(ch[1])}</span><span>${esc(c.name)}</span></header>
      <div class="bkm-scroll" tabindex="0" aria-label="${esc(ch[1])}"><div class="bbk-body">${chBody(c,k,m,ch[0])}</div></div>${foot(n+2)}</div>`]);
  });
  const N=2*(chs.length+1)+1;
  P.push(["paper note",`<div class="bkm-in"><span class="bkm-kick">Cierre</span><h2 class="bkm-h" style="font-family:${k.DF}">Un libro que se actualiza solo</h2>
    <p class="bkm-p">Este brand book se arma con lo que Brandloop sabe de ${esc(c.name)}. Cuando cambia la brújula, la paleta, los productos o la página web, el libro cambia con ellos.</p>
    <p class="bkm-p">Para compartirlo con un diseñador, una imprenta o alguien nuevo del equipo, descárgalo en PDF.</p>
    <button class="btn bkm-dl2" data-act="bkPdf" ${S._bkPdf?"disabled":""}>${ic("export")} Descargar PDF</button>${foot(N)}</div>`]);
  P.push(["dark back",`<div class="bkm-in"><div class="bkm-bmid">${mbLogo(c,"h","dark",c.id==="brandloop"?44:54)}${c.tagline?`<p style="font-family:${k.DF}">${esc(c.tagline)}</p>`:""}${host?`<span>${esc(host)}</span>`:""}</div></div>`]);
  return {P,k,m,chs}}

function bkLabel(chs,p){const s=Math.floor(p/2);if(s===0)return "Portada e índice";if(s>chs.length)return "Cierre";return `Capítulo ${p2(s)} · ${chs[s-1][1]}`}
function viewBook(c){
  const {P,k,chs}=bkPages(c);const N=P.length,S2=N/2;
  let p=Math.max(0,Math.min(N-1,+S.bkPage||0));S.bkPage=p;const s=Math.floor(p/2);
  const snd=bkSndOn();const loading=!S.compass&&!S.compassSeen;
  const spreads=[];for(let i=0;i<S2;i++)spreads.push(`<div class="bkm-sp${i===s?" on":""}" data-s="${i}">${[0,1].map(j=>{const q=2*i+j,pg=P[q];return `<section class="bkm-pg ${j?"R":"L"} ${pg[0]}${q===p?" cur":""}" data-p="${q}" aria-label="Página ${q+1} de ${N}">${pg[1]}</section>`}).join("")}</div>`);
  const strip=[["0","Portada"],...chs.map((ch,i)=>[String(2*(i+1)),p2(i+1)+" "+ch[1]]),[String(N-2),"Cierre"]];
  return `<section class="greet"><div class="hello" style="flex:1 1 0;min-width:280px"><h1>Brand book</h1><p class="sub">El manual de ${esc(c.name)}, hoja por hoja.${loading?" Leyendo la marca…":""}</p></div>
   <div class="row"><button class="btn bkm-snd" data-act="bkSnd" aria-pressed="${snd}" title="Sonido al pasar la hoja">${bkSndIc(snd)}<span>${snd?"Sonido":"Sin sonido"}</span></button><button class="btn ink bkm-dl" data-act="bkPdf" ${S._bkPdf?"disabled":""}>${ic("export")} <span>${esc(S._bkPdf?(S.bkPdfMsg||"Preparando…"):"Descargar PDF")}</span></button></div></section>
  <div class="bk mb bkm" data-pages="${N}" style="${mbVars(k)};--bkD:${k.D};--bkP:${k.P};--bkL:${k.L};--bkA:${k.A};--bkOnP:${k.onP}">
   <div class="bkm-stage"><button class="bkm-arr prev" data-act="bkPrev" aria-label="Hoja anterior" ${p===0?"disabled":""}>${mbI("arrow",20)}</button>
    <div class="bkm-book" role="region" aria-roledescription="libro" aria-label="Brand book de ${esc(c.name)}">${spreads.join("")}</div>
    <button class="bkm-arr next" data-act="bkNext" aria-label="Hoja siguiente" ${s>=S2-1?"disabled":""}>${mbI("arrow",20)}</button></div>
   <div class="bkm-bar"><span class="bkm-cnt" aria-live="polite">${esc(bkLabel(chs,p))}<em>${bkCount(p,N)}</em></span></div>
   <nav class="bkm-strip" aria-label="Ir a una parte del libro">${strip.map(x=>`<button data-act="bkPage" data-v="${x[0]}" aria-current="${Math.floor(+x[0]/2)===s}">${esc(x[1])}</button>`).join("")}</nav>
  </div>`}
window.viewBook=viewBook;
function bkCount(p,N){const mob=bkMob();if(mob)return `Página ${p+1} de ${N}`;const a=2*Math.floor(p/2);return `Páginas ${a+1} y ${a+2} de ${N}`}
const bkMob=()=>{try{return window.matchMedia("(max-width:900px)").matches}catch(e){return false}};
const bkReduced=()=>{try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};

/* ---------- sonido de hoja: ruido filtrado que baja de agudo a grave + un golpe suave ---------- */
function bkSndOn(){try{return localStorage.getItem("bl-bk-snd")!=="0"}catch(e){return true}}
function bkSndIc(on){return `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/>${on?'<path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>':'<path d="m17 9 5 6M22 9l-5 6"/>'}</svg>`}
let AC=null;
function bkSound(){if(!bkSndOn())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
  const t=AC.currentTime,len=.34,sr=AC.sampleRate,buf=AC.createBuffer(1,Math.floor(sr*len),sr),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++){const x=i/d.length;d[i]=(Math.random()*2-1)*Math.pow(1-x,1.4)*(0.6+0.4*Math.sin(x*38))}
  const src=AC.createBufferSource();src.buffer=buf;const bp=AC.createBiquadFilter();bp.type="bandpass";bp.Q.value=0.9;bp.frequency.setValueAtTime(2500,t);bp.frequency.exponentialRampToValueAtTime(700,t+len);
  const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.16,t+0.035);g.gain.exponentialRampToValueAtTime(0.0001,t+len);
  src.connect(bp).connect(g).connect(AC.destination);src.start(t);src.stop(t+len);
  const o=AC.createOscillator(),og=AC.createGain();o.type="sine";o.frequency.setValueAtTime(120,t+.24);o.frequency.exponentialRampToValueAtTime(55,t+.36);
  og.gain.setValueAtTime(0.0001,t+.24);og.gain.exponentialRampToValueAtTime(0.07,t+.25);og.gain.exponentialRampToValueAtTime(0.0001,t+.38);o.connect(og).connect(AC.destination);o.start(t+.24);o.stop(t+.4)}catch(e){}}

/* ---------- pasar la hoja (sin render: solo clases en el DOM) ---------- */
let busy=false;
function bkSync(root,p){const N=+root.dataset.pages,s=Math.floor(p/2),S2=N/2;S.bkPage=p;
  root.querySelectorAll(".bkm-sp").forEach(x=>{x.classList.toggle("on",+x.dataset.s===s);x.classList.remove("under","hideL","hideR")});
  root.querySelectorAll(".bkm-pg").forEach(x=>x.classList.toggle("cur",+x.dataset.p===p));
  const mob=bkMob();const pv=root.querySelector(".bkm-arr.prev"),nx=root.querySelector(".bkm-arr.next");
  if(pv)pv.disabled=p===0;if(nx)nx.disabled=mob?p>=N-1:s>=S2-1;
  const c=client();const chs=c?chapters(c):[];const ct=root.querySelector(".bkm-cnt");if(ct)ct.innerHTML=esc(bkLabel(chs,p))+"<em>"+bkCount(p,N)+"</em>";
  root.querySelectorAll(".bkm-strip button").forEach(b=>{const on=Math.floor(+b.dataset.v/2)===s;b.setAttribute("aria-current",on);if(on&&b.parentElement.scrollWidth>b.parentElement.clientWidth)b.parentElement.scrollLeft=b.offsetLeft-b.parentElement.clientWidth/2+b.clientWidth/2});
  const cur=root.querySelector(".bkm-pg.cur .bkm-scroll");if(cur)cur.scrollTop=0}
function bkTo(p){const root=document.querySelector(".bkm");if(!root||busy)return;const N=+root.dataset.pages;p=Math.max(0,Math.min(N-1,p));const cur=+S.bkPage||0;if(p===cur)return;
  const mob=bkMob();bkSound();
  if(mob){const fwd=p>cur;bkSync(root,p);const el=root.querySelector(".bkm-pg.cur");if(el&&!bkReduced()){el.classList.remove("in-f","in-b");void el.offsetWidth;el.classList.add(fwd?"in-f":"in-b")}return}
  const s0=Math.floor(cur/2),s1=Math.floor(p/2);if(s0===s1){bkSync(root,p);return}
  if(bkReduced()){bkSync(root,p);return}
  const A0=root.querySelector(`.bkm-sp[data-s="${s0}"]`),B=root.querySelector(`.bkm-sp[data-s="${s1}"]`),book=root.querySelector(".bkm-book");if(!A0||!B||!book){bkSync(root,p);return}
  const fwd=s1>s0;busy=true;
  B.classList.add("under");A0.classList.add(fwd?"hideR":"hideL");
  const front=A0.querySelector(fwd?".R":".L").cloneNode(true),back=B.querySelector(fwd?".L":".R").cloneNode(true);
  [front,back].forEach(x=>{x.classList.remove("L","R","cur");x.removeAttribute("data-p");x.querySelectorAll("[id]").forEach(e=>e.removeAttribute("id"))});
  const leaf=document.createElement("div");leaf.className="bkm-leaf "+(fwd?"fwd":"bwd");leaf.setAttribute("aria-hidden","true");
  front.classList.add("bkm-face","front");back.classList.add("bkm-face","back");leaf.append(front,back);book.appendChild(leaf);
  requestAnimationFrame(()=>requestAnimationFrame(()=>leaf.classList.add("go")));
  let done=false;const end=()=>{if(done)return;done=true;leaf.remove();bkSync(root,p);busy=false};
  leaf.addEventListener("transitionend",e=>{if(e.target===leaf)end()});setTimeout(end,1100)}
function bkStep(d){const root=document.querySelector(".bkm");if(!root)return;const p=+S.bkPage||0;if(bkMob())bkTo(p+d);else bkTo(2*(Math.floor(p/2)+d))}
document.addEventListener("keydown",e=>{if(S.view!=="book"||!document.querySelector(".bkm"))return;const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;
  if(e.key==="ArrowRight"){e.preventDefault();bkStep(1)}else if(e.key==="ArrowLeft"){e.preventDefault();bkStep(-1)}});
/* gesto en celular: deslizar */
let tx=null;document.addEventListener("touchstart",e=>{tx=e.target.closest&&e.target.closest(".bkm-book")?e.touches[0].clientX:null},{passive:true});
document.addEventListener("touchend",e=>{if(tx==null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>60)bkStep(dx<0?1:-1)},{passive:true});

/* ---------- PDF directo: cada pliego en una hoja horizontal ---------- */
/* html2canvas 1.4 no entiende color-mix(): en la copia que captura, cada color se pasa a rgb() */
const BK_PROPS=["color","background-color","background-image","border-top-color","border-right-color","border-bottom-color","border-left-color","outline-color","box-shadow","text-decoration-color","fill","stroke","caret-color"];
function bkRgb(v){return String(v).replace(/color\(srgb\s+([-\d.e]+)\s+([-\d.e]+)\s+([-\d.e]+)(?:\s*\/\s*([-\d.e%]+))?\)/g,(m,r,g,b,a)=>{const k=x=>Math.max(0,Math.min(255,Math.round(parseFloat(x)*255)));let al=a==null?1:(String(a).endsWith("%")?parseFloat(a)/100:parseFloat(a));return `rgba(${k(r)},${k(g)},${k(b)},${isNaN(al)?1:al})`})}
function bkFixColors(doc){try{const w=doc.defaultView;const st=doc.createElement("style");st.textContent="*::before,*::after{background-image:none!important;box-shadow:none!important}";doc.head.appendChild(st);
  doc.querySelectorAll(".bkm-pdfhost *, .bkm-pdfhost").forEach(el=>{const cs=w.getComputedStyle(el);for(const p of BK_PROPS){const v=cs.getPropertyValue(p);if(v&&/color\(|oklab|oklch|color-mix/.test(v))el.style.setProperty(p,bkRgb(v).replace(/okl(ab|ch)\([^)]*\)/g,"rgba(0,0,0,0)"),"important")}})}catch(e){}}
async function bkPdf(btn){const c=client();if(!c)return;const set=t=>{S.bkPdfMsg=t;document.querySelectorAll(".bkm-dl span").forEach(x=>{x.textContent=t});document.querySelectorAll(".bkm-dl,.bkm-dl2").forEach(b=>b.disabled=true)};
  if(S._bkPdf)return;S._bkPdf=1;document.querySelectorAll(".bkm-dl,.bkm-dl2").forEach(b=>b.disabled=true);set("Preparando…");
  let host=null;
  try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    try{await document.fonts.ready}catch(e){}
    const {P,k}=bkPages(c);const W=800,H=1000,SC=1.5;
    host=document.createElement("div");host.className="bk mb bkm bkm-pdfhost";host.setAttribute("aria-hidden","true");
    host.style.cssText=`${mbVars(k)};--bkD:${k.D};--bkP:${k.P};--bkL:${k.L};--bkA:${k.A};--bkOnP:${k.onP};position:fixed;left:-20000px;top:0;width:${W}px;pointer-events:none`;
    document.body.appendChild(host);
    const shot=async(pg)=>{host.innerHTML=`<section class="bkm-pg bkm-pdfpg ${pg[0]}">${pg[1]}</section>`;const el=host.firstElementChild;
      el.style.width=W+"px";if(!/\bbody\b/.test(pg[0]))el.style.height=H+"px";
      await new Promise(r=>setTimeout(r,40));const bg=getComputedStyle(el).backgroundColor;
      const cv=await window.html2canvas(el,{scale:SC,useCORS:true,logging:false,onclone:bkFixColors,backgroundColor:bg&&bg!=="rgba(0, 0, 0, 0)"?bg:"#fbfaf7",width:W,height:el.offsetHeight,windowWidth:1400});return {cv,bg}};
    const doc=new window.jspdf.jsPDF({orientation:"landscape",unit:"px",format:[2*W,H],hotfixes:["px_scaling"],compress:true});
    const S2=P.length/2;
    for(let i=0;i<S2;i++){set(`Hoja ${i+1} de ${S2}…`);
      const out=document.createElement("canvas");out.width=2*W*SC;out.height=H*SC;const x=out.getContext("2d");
      for(let j=0;j<2;j++){const {cv,bg}=await shot(P[2*i+j]);x.fillStyle=bg&&bg!=="rgba(0, 0, 0, 0)"?bg:"#fbfaf7";x.fillRect(j*W*SC,0,W*SC,H*SC);
        const r=Math.min(1,(H*SC)/cv.height),w=cv.width*r,h=cv.height*r;x.drawImage(cv,j*W*SC+(W*SC-w)/2,0,w,h)}
      /* sombra del lomo */
      const gr=x.createLinearGradient(W*SC-40*SC,0,W*SC+40*SC,0);gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(.5,"rgba(0,0,0,.14)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(W*SC-40*SC,0,80*SC,H*SC);
      if(i)doc.addPage([2*W,H],"landscape");doc.addImage(out.toDataURL("image/jpeg",0.9),"JPEG",0,0,2*W,H);await new Promise(r=>setTimeout(r,20))}
    await saveFile(`Brand book ${c.name}.pdf`,doc.output("blob"))}
  catch(e){console.warn("bkPdf",e);toast("No se pudo armar el PDF. Prueba otra vez en un momento."+((window.BL_DEBUG_BK||/bkdebug/.test(location.search))?" ["+(e&&(e.message||e))+"]":""))}
  finally{if(host)host.remove();S._bkPdf=0;S.bkPdfMsg="";document.querySelectorAll(".bkm-dl,.bkm-dl2").forEach(b=>b.disabled=false);document.querySelectorAll(".bkm-dl span").forEach(x=>x.textContent="Descargar PDF")}}

/* ruta: «book» no existe en el index; se atiende antes de caer en el Inicio */
if(typeof viewHome==="function"){const _home=viewHome;viewHome=function(c){if(S.view==="book")return viewBook(c);return _home.apply(this,arguments)}}

Object.assign(A,{
  bkGo:b=>{const c=client();if(!c)return;const i=chapters(c).findIndex(x=>x[0]===b.dataset.v);if(i>=0)bkTo(2*(i+1))},
  bkPage:b=>bkTo(+b.dataset.v||0),
  bkNext:()=>bkStep(1),
  bkPrev:()=>bkStep(-1),
  bkSnd:b=>{const on=!bkSndOn();try{localStorage.setItem("bl-bk-snd",on?"1":"0")}catch(e){}b.setAttribute("aria-pressed",on);b.innerHTML=bkSndIc(on)+`<span>${on?"Sonido":"Sin sonido"}</span>`;if(on)bkSound()},
  bkPdf:b=>bkPdf(b),
  bkProd:b=>{S.spSel=b.dataset.v;S.view="prodstory";render()},
  bkPrint:()=>{try{document.body.classList.add("bbk-printing");setTimeout(()=>{try{window.print()}catch(e){}setTimeout(()=>document.body.classList.remove("bbk-printing"),800)},60)}catch(e){toast("Esta vista no deja imprimir.")}}
});

(function(){if(document.getElementById("bbk-css"))return;const st=document.createElement("style");st.id="bbk-css";st.textContent=`
.bkm{gap:14px;--bh:clamp(540px,calc(100vh - 300px),760px)}
.bkm-stage{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:12px;align-items:center}
.bkm-book{position:relative;height:var(--bh);perspective:2600px;filter:drop-shadow(0 26px 40px rgba(20,16,12,.22))}
.bkm-sp{position:absolute;inset:0;display:none}.bkm-sp.on,.bkm-sp.under{display:block}.bkm-sp.under{z-index:1}.bkm-sp.on{z-index:2}
.bkm-sp.hideR .R,.bkm-sp.hideL .L{visibility:hidden}
.bkm-pg{position:absolute;top:0;bottom:0;width:50%;overflow:hidden}
.bkm-pg.L{left:0;border-radius:16px 2px 2px 16px}.bkm-pg.R{left:50%;border-radius:2px 16px 16px 2px}
.bkm-pg.L:after,.bkm-pg.R:after{content:"";position:absolute;top:0;bottom:0;width:46px;pointer-events:none;z-index:3}
.bkm-pg.L:after{right:0;background:linear-gradient(90deg,transparent,rgba(0,0,0,.12))}.bkm-pg.R:after{left:0;background:linear-gradient(270deg,transparent,rgba(0,0,0,.14))}
.bkm-pg.paper{--panel:#fff;--inner:#f3f1ec;--card:#fff;--line:#e7e2da;--fg:#18140f;--ink:#18140f;--on-ink:#fff;--muted:#6f6860;--faint:#a9a29a;--ok:#1f9a62;--warn:#c48407;--bad:#d23f3f;--info:#3d6fe0;color-scheme:light;background:#fbfaf7;color:var(--fg)}
.bkm-pg.dark{background:radial-gradient(120% 90% at 100% 0%,color-mix(in srgb,var(--bkP) 34%,transparent),transparent 60%),var(--bkD);color:#fff}
.bkm-in{position:relative;height:100%;display:flex;flex-direction:column;padding:44px 48px 34px;gap:16px}
.bkm-kick{font:600 12px/1 var(--body);letter-spacing:.16em;text-transform:uppercase;opacity:.6}
.bkm-ft{margin-top:auto;display:flex;justify-content:space-between;font-size:11.5px;letter-spacing:.06em;opacity:.55;padding-top:12px}
.bkm-pg.R .bkm-ft{flex-direction:row}.bkm-pg.L .bkm-ft{flex-direction:row-reverse}
/* portada */
.bkm-pg.cover .bkm-in{padding:52px 54px 44px}
.bkm-clogo{margin-top:18px}.bkm-clogo .mb-lg{--h:48px}
.bkm-cmid{margin-top:auto;display:flex;flex-direction:column;gap:14px}
.bkm-cmid h1{margin:0;font-size:clamp(30px,3.1vw,46px);line-height:1.06;letter-spacing:-.02em;font-weight:700;color:#fff;max-width:16ch}
.bkm-cmid p{max-width:44ch;color:rgba(255,255,255,.74);font-size:15px;line-height:1.55}
.bkm-cmeta{display:flex;align-items:center;gap:16px;flex-wrap:wrap;color:rgba(255,255,255,.68);font-size:13px;margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.14)}
.bkm-dots{display:flex}.bkm-dots i{width:24px;height:24px;border-radius:50%;border:2px solid var(--bkD);margin-left:-6px;box-shadow:0 0 0 1px rgba(255,255,255,.2)}.bkm-dots i:first-child{margin-left:0}
/* índice */
.bkm-h{margin:4px 0 4px;font-size:26px;line-height:1.12;letter-spacing:-.02em;font-weight:700}
.bkm-toc{display:flex;flex-direction:column;border-top:1px solid var(--line);overflow:auto;min-height:0}
.bkm-toc button{all:unset;cursor:pointer;display:grid;grid-template-columns:36px 1fr auto;column-gap:12px;align-items:baseline;padding:7px 6px;font-size:14px;border-bottom:1px solid var(--line);transition:padding .25s ease,background .25s ease}
.bkm-toc button:hover,.bkm-toc button:focus-visible{padding-left:14px;background:var(--inner)}
.bkm-toc span{font:700 13px/1.6 var(--display);color:var(--bkP)}.bkm-toc b{font-size:15px;font-weight:600}.bkm-toc em{display:none}.bkm-toc i{grid-row:1;grid-column:3;font-style:normal;font-size:12px;color:var(--muted)}
/* apertura de capítulo */
.bkm-pg.open .bkm-in{padding:52px 54px 40px}
.bkm-wm{position:absolute;right:-40px;bottom:-30px;opacity:.07;pointer-events:none}.bkm-wm .mb-lg{--h:260px}
.bkm-omid{margin:auto 0;display:flex;flex-direction:column;gap:12px}
.bkm-on{font-size:clamp(80px,9vw,140px);line-height:.85;font-weight:700;letter-spacing:-.05em;color:var(--bkP)}
.bkm-omid h2{margin:6px 0 0;font-size:clamp(28px,2.8vw,42px);line-height:1.05;letter-spacing:-.02em;font-weight:700;color:#fff}
.bkm-omid p{color:rgba(255,255,255,.7);font-size:16px;max-width:34ch}
.bkm-open{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;margin-top:10px;font-size:13.5px;font-weight:600;color:#fff;border-bottom:1px solid rgba(255,255,255,.35);padding-bottom:3px;width:max-content}.bkm-open:hover{border-color:#fff}
/* hoja de contenido */
.bkm-pg.body .bkm-in{padding:30px 34px 26px;gap:12px}
.bkm-rh{display:flex;justify-content:space-between;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding-bottom:12px;border-bottom:1px solid var(--line)}
.bkm-scroll{flex:1;min-height:0;overflow:auto;padding:6px 6px 6px 0;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.bkm-scroll:focus-visible{outline:2px solid var(--bkP);outline-offset:4px;border-radius:8px}
.bkm-p{max-width:46ch;line-height:1.6;color:var(--muted);font-size:15px}
.bkm-dl2{align-self:flex-start;margin-top:8px}
/* contraportada */
.bkm-bmid{margin:auto;display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center}.bkm-bmid .mb-lg{--h:54px}.bkm-bmid p{color:rgba(255,255,255,.75);font-size:16px;max-width:30ch}.bkm-bmid span{font-size:13px;color:rgba(255,255,255,.55);letter-spacing:.04em}
/* hoja que gira */
.bkm-leaf{position:absolute;top:0;bottom:0;width:50%;z-index:5;transform-style:preserve-3d;transition:transform .8s cubic-bezier(.45,.05,.25,1)}
.bkm-leaf.fwd{left:50%;transform-origin:left center}.bkm-leaf.fwd.go{transform:rotateY(-180deg)}
.bkm-leaf.bwd{left:0;transform-origin:right center}.bkm-leaf.bwd.go{transform:rotateY(180deg)}
.bkm-face{position:absolute;inset:0;width:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.bkm-face.back{transform:rotateY(180deg)}
.bkm-leaf.fwd .front{border-radius:2px 16px 16px 2px}.bkm-leaf.fwd .back{border-radius:16px 2px 2px 16px}.bkm-leaf.bwd .front{border-radius:16px 2px 2px 16px}.bkm-leaf.bwd .back{border-radius:2px 16px 16px 2px}
.bkm-face:before{content:"";position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .8s ease}
.bkm-leaf.fwd .front:before{background:linear-gradient(90deg,rgba(0,0,0,.22),transparent 60%)}.bkm-leaf.fwd .back:before{background:linear-gradient(270deg,rgba(0,0,0,.22),transparent 60%)}
.bkm-leaf.bwd .front:before{background:linear-gradient(270deg,rgba(0,0,0,.22),transparent 60%)}.bkm-leaf.bwd .back:before{background:linear-gradient(90deg,rgba(0,0,0,.22),transparent 60%)}
.bkm-leaf.go .bkm-face:before{opacity:1}
/* controles */
.bkm-arr{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:var(--fg);display:grid;place-items:center;cursor:pointer;box-shadow:var(--shadow);transition:transform .2s ease,opacity .2s}
.bkm-arr.prev svg{transform:scaleX(-1)}.bkm-arr:hover:not(:disabled){transform:scale(1.06)}.bkm-arr:disabled{opacity:.35;cursor:default}
.bkm-bar{display:flex;justify-content:center}
.bkm-cnt{display:flex;gap:12px;align-items:baseline;font-size:14px;font-weight:600}.bkm-cnt em{font-style:normal;font-weight:500;font-size:13px;color:var(--muted)}
.bkm-strip{display:flex;gap:6px;overflow-x:auto;padding:4px 2px 6px;scrollbar-width:none;justify-content:safe center}.bkm-strip::-webkit-scrollbar{display:none}
.bkm-strip button{all:unset;cursor:pointer;white-space:nowrap;font-size:12.5px;font-weight:600;padding:7px 13px;border-radius:999px;color:var(--muted);border:1px solid var(--line);background:var(--panel)}
.bkm-strip button:hover,.bkm-strip button:focus-visible{color:var(--fg)}.bkm-strip button[aria-current=true]{background:var(--fg);color:var(--panel);border-color:var(--fg)}
.bkm-snd[aria-pressed=false]{opacity:.7}
/* contenido dentro de una hoja (media página): rejillas más angostas */
.bkm-pg .mb-vtiles,.bkm-pg .mb-rules{grid-template-columns:repeat(2,minmax(0,1fr))}
.bkm-pg .mb-type{grid-template-columns:1fr}
.bkm-pg .bbk-apps,.bkm-pg .bbk-aud{grid-template-columns:1fr}
.bkm-pg .bbk-vals{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.bkm-pg .bbk-prods{grid-template-columns:repeat(2,minmax(0,1fr))!important}
.bkm-pg .bbk-dl{grid-template-columns:1fr}
.bkm-pg .mb-sw{grid-template-columns:repeat(2,minmax(0,1fr))}
.bkm-pg .bbk-appst{min-height:240px;padding:22px}
.bkm-pg .mb-lg img{background:none!important}
/* PDF: hojas fuera de pantalla sin desplazamiento interno */
.bkm-pdfhost .bkm-pg{position:relative;left:auto;top:auto;bottom:auto;border-radius:0}.bkm-pdfhost .bkm-pg:after{display:none}
.bkm-pdfhost .bkm-scroll{overflow:visible;flex:none}.bkm-pdfhost .bkm-in{min-height:1000px}.bkm-pdfhost .mb-in{animation:none!important;opacity:1!important;transform:none!important}
/* celular: una hoja a la vez */
@media (max-width:900px){
 .bkm{--bh:min(78vh,680px)}
 .bkm-stage{grid-template-columns:1fr;position:relative}.bkm-arr{position:absolute;bottom:-58px;z-index:6}.bkm-arr.prev{left:0}.bkm-arr.next{right:0}
 .bkm-book{filter:drop-shadow(0 14px 24px rgba(20,16,12,.2))}
 .bkm-pg{display:none;width:100%;left:0!important;border-radius:16px!important}.bkm-pg:after{display:none}
 .bkm-pg.cur{display:block}
 .bkm-pg.in-f{animation:bkmF .36s cubic-bezier(.2,.8,.2,1)}.bkm-pg.in-b{animation:bkmB .36s cubic-bezier(.2,.8,.2,1)}
 .bkm-in{padding:30px 26px 22px}.bkm-pg.cover .bkm-in,.bkm-pg.open .bkm-in{padding:34px 28px 26px}
 .bkm-bar{min-height:44px;align-items:center;padding:0 54px}.bkm-cnt{flex-direction:column;align-items:center;gap:2px;text-align:center}
}
@keyframes bkmF{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}@keyframes bkmB{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.bkm-leaf{transition:none}.bkm-pg.in-f,.bkm-pg.in-b{animation:none}.bkm-toc button,.bkm-arr{transition:none}}
@media print{body.bbk-printing *{visibility:hidden}body.bbk-printing .bkm,body.bbk-printing .bkm *{visibility:visible}body.bbk-printing .bkm{position:absolute;left:0;top:0;width:100%}
 body.bbk-printing .bkm-arr,body.bbk-printing .bkm-strip,body.bbk-printing .bkm-bar,body.bbk-printing .bkm-open,body.bbk-printing .bkm-dl2{display:none}
 body.bbk-printing .bkm-book{height:auto;filter:none}body.bbk-printing .bkm-sp{display:block!important;position:static}
 body.bbk-printing .bkm-pg{display:block!important;position:relative;left:auto!important;width:100%;min-height:100vh;break-after:page;page-break-after:always;border-radius:0}
 body.bbk-printing .bkm-scroll{overflow:visible}
 body.bbk-printing *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
.bbk-body{min-width:0;display:flex;flex-direction:column;gap:16px}
.bbk-h3{margin:10px 0 0;font-size:15px}
.bbk-lb{display:block;font:600 12px/1.2 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.bbk-quote blockquote{margin:0;font-size:clamp(22px,2.2vw,30px);line-height:1.2;letter-spacing:-.01em;font-weight:600;max-width:32ch}
.bbk-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin:0}
.bbk-dl div{padding-top:12px;border-top:1px solid var(--line)}.bbk-dl dt{font-size:12.5px;color:var(--muted);margin-bottom:4px}.bbk-dl dd{margin:0;font-size:14.5px;line-height:1.5}
.bbk-vals{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.bbk-val{padding:16px;border-radius:16px;background:var(--inner)}.bbk-val span{font-size:12px;font-weight:700;color:var(--bkP)}.bbk-val b{display:block;font-size:17px;margin:6px 0 4px}.bbk-val p{margin:0;font-size:13.5px;color:var(--muted);line-height:1.45}
.bbk-voz{display:flex;flex-direction:column;gap:18px}
.bbk-arch b{font-size:24px;letter-spacing:-.01em}.bbk-arch p{margin:6px 0 0;color:var(--muted);max-width:60ch}
.bbk-words div{display:flex;flex-wrap:wrap;gap:8px}.bbk-words div span{padding:8px 14px;border-radius:999px;background:color-mix(in srgb,var(--bkP) 12%,transparent);color:var(--ink);font-weight:600;font-size:14px}
.bbk-ex{border:1px solid var(--line);border-radius:16px;overflow:hidden}
.bbk-exh,.bbk-exr{display:grid;grid-template-columns:1fr 1fr}
.bbk-exh span{padding:10px 16px;font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:var(--inner);color:var(--muted)}
.bbk-exr p{margin:0;padding:12px 16px;border-top:1px solid var(--line);font-size:14px;line-height:1.45}.bbk-exr .n{color:var(--muted);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--bad) 60%,transparent)}
.bbk-aud{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.bbk-per{padding:18px;border-radius:18px;background:var(--inner);display:flex;flex-direction:column;gap:12px}
.bbk-perh{display:flex;align-items:center;gap:12px}.bbk-perh b{display:block}.bbk-perh span{font-size:13px;color:var(--muted)}
.bbk-pq{margin:0;font-size:17px;line-height:1.35}
.bbk-pl span{font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}.bbk-pl p{margin:3px 0 0;font-size:13.5px;line-height:1.45}
.bbk-apps{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
.bbk-app{display:flex;flex-direction:column;gap:8px}.bbk-app>span{font-size:13px;color:var(--muted)}
.bbk-appst{border-radius:18px;padding:28px;display:grid;place-items:center;min-height:300px}
.bbk-post{width:min(100%,260px)}
.bbk-tag{align-self:flex-start;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--card)}.bbk-tag.ok{color:var(--ok)}.bbk-tag.info{color:var(--bkP)}.bbk-tag.mu{color:var(--muted)}
.bbk-web{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.bbk-webl{flex:1 1 320px;min-width:0}.bbk-webl a{font-size:24px;font-weight:700;color:var(--ink);text-decoration:none;border-bottom:2px solid var(--bkP)}.bbk-webl p{margin:12px 0 0;max-width:62ch;line-height:1.5}
.bbk-webs{position:relative;display:grid;place-items:center;text-align:center}.bbk-webs>span{position:absolute;top:38px;font-size:13px;color:var(--muted)}.bbk-webs>span b{font-size:28px;color:var(--ink)}.bbk-webs small{margin-top:6px;color:var(--muted)}
.bbk .mb-rule .mbx-st .mb-lg{max-width:84%}.bbk .mb-rule.mbx-no .mbx-st>span{max-width:58%}.bbk .mb-rule.mbx-no .mbx-st .mb-lg{max-width:100%}.bbk .mb-rule .mbx-st .mb-lg svg{max-width:100%;height:auto;max-height:var(--h)}
body.bbk-printing .bbk-tabs,body.bbk-printing .bbk-cact,body.bbk-printing .bbk-go{display:none}
body.bbk-printing .bbk-ch{break-inside:avoid-page;page-break-inside:avoid;border:0}body.bbk-printing .bbk-chh{position:static}
body.bbk-printing *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;document.head.appendChild(st)})();
})();
