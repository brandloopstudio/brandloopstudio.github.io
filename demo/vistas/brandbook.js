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
    <p class="bkm-p">Para compartirlo con un diseñador, una imprenta o alguien nuevo del equipo, descárgalo en PDF o en PowerPoint.</p>
    <button class="btn bkm-dl2" data-act="bkExp" data-v="pdf" ${S._bkPdf?"disabled":""}>${ic("export")} Descargar PDF</button>${foot(N)}</div>`]);
  P.push(["dark back",`<div class="bkm-in"><div class="bkm-bmid">${mbLogo(c,"h","dark",c.id==="brandloop"?44:54)}${c.tagline?`<p style="font-family:${k.DF}">${esc(c.tagline)}</p>`:""}${host?`<span>${esc(host)}</span>`:""}</div></div>`]);
  return {P,k,m,chs}}

function bkLabel(chs,p){const s=Math.floor(p/2);if(s===0)return "Portada e índice";if(s>chs.length)return "Cierre";return `Capítulo ${p2(s)} · ${chs[s-1][1]}`}
function viewBookMag(c){
  const {P,k,chs}=bkPages(c);const N=P.length,S2=N/2;
  let p=Math.max(0,Math.min(N-1,+S.bkPage||0));S.bkPage=p;const s=Math.floor(p/2);
  const snd=bkSndOn();const loading=!S.compass&&!S.compassSeen;
  const spreads=[];for(let i=0;i<S2;i++)spreads.push(`<div class="bkm-sp${i===s?" on":""}" data-s="${i}">${[0,1].map(j=>{const q=2*i+j,pg=P[q];return `<section class="bkm-pg ${j?"R":"L"} ${pg[0]}${q===p?" cur":""}" data-p="${q}" aria-label="Página ${q+1} de ${N}">${pg[1]}</section>`}).join("")}</div>`);
  const strip=[["0","Portada"],...chs.map((ch,i)=>[String(2*(i+1)),p2(i+1)+" "+ch[1]]),[String(N-2),"Cierre"]];
  return `<section class="greet"><div class="hello" style="flex:1 1 0;min-width:280px"><h1>Brand book</h1><p class="sub">El manual de ${esc(c.name)}, hoja por hoja.${loading?" Leyendo la marca…":""}</p></div>
   <div class="row"><button class="btn bkm-snd" data-act="bkSnd" aria-pressed="${snd}" title="Sonido al pasar la hoja">${bkSndIc(snd)}<span>${snd?"Sonido":"Sin sonido"}</span></button>${bhDlMenu([["bkExp","pdf","PDF","Para compartir o imprimir"],["bkExp","pptx","PowerPoint","Una hoja por diapositiva"]],S._bkPdf,S.bkPdfMsg)}</div></section>
  ${bhAdmBar(c)}
  <div class="bk mb bkm" data-pages="${N}" style="${mbVars(k)};--bkD:${k.D};--bkP:${k.P};--bkL:${k.L};--bkA:${k.A};--bkOnP:${k.onP}">
   <div class="bkm-stage"><button class="bkm-arr prev" data-act="bkPrev" aria-label="Hoja anterior" ${p===0?"disabled":""}>${mbI("arrow",20)}</button>
    <div class="bkm-book" role="region" aria-roledescription="libro" aria-label="Brand book de ${esc(c.name)}">${spreads.join("")}</div>
    <button class="bkm-arr next" data-act="bkNext" aria-label="Hoja siguiente" ${s>=S2-1?"disabled":""}>${mbI("arrow",20)}</button></div>
   <div class="bkm-bar"><span class="bkm-cnt" aria-live="polite">${esc(bkLabel(chs,p))}<em>${bkCount(p,N)}</em></span></div>
   <nav class="bkm-strip" aria-label="Ir a una parte del libro">${strip.map(x=>`<button data-act="bkPage" data-v="${x[0]}" aria-current="${Math.floor(+x[0]/2)===s}">${esc(x[1])}</button>`).join("")}</nav>
  </div>`}
/* viewBook: si la administradora subió un brand book en HTML se ve ese; si no, el libro tipo revista (abajo, «Brand book en HTML») */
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
async function bkPdf(kind){kind=kind==="pptx"?"pptx":"pdf";const c=client();if(!c)return;const set=t=>{S.bkPdfMsg=t;document.querySelectorAll(".bbh-dl>summary span").forEach(x=>{x.textContent=t});document.querySelectorAll(".bbh-dl>summary,.bkm-dl2,.bbh-dlm button").forEach(b=>{b.disabled=true;b.setAttribute("aria-disabled","true")})};
  if(S._bkPdf)return;S._bkPdf=1;document.querySelectorAll(".bbh-dl").forEach(d=>d.open=false);set("Preparando…");
  let host=null;
  try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");if(kind==="pdf")await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");else await loadScript(BH_PPTX);
    try{await document.fonts.ready}catch(e){}
    const {P,k}=bkPages(c);const W=800,H=1000,SC=1.5;
    host=document.createElement("div");host.className="bk mb bkm bkm-pdfhost";host.setAttribute("aria-hidden","true");
    host.style.cssText=`${mbVars(k)};--bkD:${k.D};--bkP:${k.P};--bkL:${k.L};--bkA:${k.A};--bkOnP:${k.onP};position:fixed;left:-20000px;top:0;width:${W}px;pointer-events:none`;
    document.body.appendChild(host);
    const shot=async(pg)=>{host.innerHTML=`<section class="bkm-pg bkm-pdfpg ${pg[0]}">${pg[1]}</section>`;const el=host.firstElementChild;
      el.style.width=W+"px";if(!/\bbody\b/.test(pg[0]))el.style.height=H+"px";
      await new Promise(r=>setTimeout(r,40));const bg=getComputedStyle(el).backgroundColor;
      const cv=await window.html2canvas(el,{scale:SC,useCORS:true,logging:false,onclone:bkFixColors,backgroundColor:bg&&bg!=="rgba(0, 0, 0, 0)"?bg:"#fbfaf7",width:W,height:el.offsetHeight,windowWidth:1400});return {cv,bg}};
    const doc=kind==="pdf"?new window.jspdf.jsPDF({orientation:"landscape",unit:"px",format:[2*W,H],hotfixes:["px_scaling"],compress:true}):null;let pp=null;if(kind==="pptx"){pp=new window.PptxGenJS();pp.defineLayout({name:"BKM",width:16,height:10});pp.layout="BKM";pp.title="Brand book "+c.name}
    const S2=P.length/2;
    for(let i=0;i<S2;i++){set(`Hoja ${i+1} de ${S2}…`);
      const out=document.createElement("canvas");out.width=2*W*SC;out.height=H*SC;const x=out.getContext("2d");
      for(let j=0;j<2;j++){const {cv,bg}=await shot(P[2*i+j]);x.fillStyle=bg&&bg!=="rgba(0, 0, 0, 0)"?bg:"#fbfaf7";x.fillRect(j*W*SC,0,W*SC,H*SC);
        const r=Math.min(1,(H*SC)/cv.height),w=cv.width*r,h=cv.height*r;x.drawImage(cv,j*W*SC+(W*SC-w)/2,0,w,h)}
      /* sombra del lomo */
      const gr=x.createLinearGradient(W*SC-40*SC,0,W*SC+40*SC,0);gr.addColorStop(0,"rgba(0,0,0,0)");gr.addColorStop(.5,"rgba(0,0,0,.14)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(W*SC-40*SC,0,80*SC,H*SC);
      const jp=out.toDataURL("image/jpeg",0.9);if(doc){if(i)doc.addPage([2*W,H],"landscape");doc.addImage(jp,"JPEG",0,0,2*W,H)}else{const sl=pp.addSlide();sl.addImage({data:jp,x:0,y:0,w:16,h:10})}await new Promise(r=>setTimeout(r,20))}
    if(doc)await saveFile(`Brand book ${c.name}.pdf`,doc.output("blob"));else{set("Armando el PowerPoint…");await saveFile(`Brand book ${c.name}.pptx`,await pp.write({outputType:"blob"}))}}
  catch(e){console.warn("bkPdf",e);toast(kind==="pdf"?"No se pudo armar el PDF. Prueba otra vez en un momento.":"No se pudo armar el PowerPoint. Prueba otra vez en un momento.")}
  finally{if(host)host.remove();S._bkPdf=0;S.bkPdfMsg="";document.querySelectorAll(".bbh-dl>summary,.bkm-dl2,.bbh-dlm button").forEach(b=>{b.disabled=false;b.removeAttribute("aria-disabled")});document.querySelectorAll(".bbh-dl>summary span").forEach(x=>x.textContent="Descargar")}}


/* =================== Brand book en HTML (Lu, 22 dic 2026: «que yo en el perfil de administrador pueda subir el HTML y ese es el que se vea… y que se pueda descargar en PDF, HTML o PowerPoint») ===================
   La administradora sube un archivo .html por marca desde esta misma pantalla (barra «Solo tú ves esto»). Se guarda en el
   almacenamiento de Brandloop (bucket assets, como texto) y la ficha de la marca guarda {url,name,size,at} en clients/<cid>.bookHtml.
   Mientras exista, la marca ve ese archivo en lugar del libro tipo revista.
   Seguridad: el HTML se muestra en un iframe con sandbox SIN allow-same-origin, así que su código no puede tocar la sesión ni los
   datos de la app. Para PDF y PowerPoint se vuelve a dibujar en un iframe aparte SIN scripts y se captura por secciones:
   cada [data-bb-page] o cada <section> de primer nivel es una hoja; si no hay secciones, se corta la página en hojas 16:9.
   El iframe vive en una capa fija fuera de #root (como el Inicio) para que render() no lo recargue. */
const BH={text:{},err:{},raf:0,layer:null,url:"",full:false};
const BH_PPTX="vistas/vendor/pptxgen.bundle.js";
const BH_MAX=15e6;
const bhAdm=()=>typeof ofAdm==="function"?ofAdm():false;
const bhKb=n=>n>=1e6?(n/1e6).toFixed(1).replace(".",",")+" MB":Math.max(1,Math.round(n/1e3))+" KB";
const bhIc={
  up:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
  code:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></svg>',
  full:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  shut:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
  lock:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  file:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  dl:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>'};

/* menú «Descargar»: [acción, formato, nombre, ayuda] */
function bhDlMenu(items,busy,msg){
  return `<details class="bbh-dl"><summary class="btn ink" ${busy?'aria-disabled="true"':""}>${bhIc.dl}<span>${esc(busy?(msg||"Preparando…"):"Descargar")}</span></summary>
   <div class="bbh-dlm" role="menu">${items.map(x=>`<button role="menuitem" data-act="${x[0]}" data-v="${x[1]}" ${busy?"disabled":""}><b>${esc(x[2])}</b><span>${esc(x[3])}</span></button>`).join("")}</div></details>`}

/* barra de la administradora (la marca no la ve) */
function bhAdmBar(c){
  if(!bhAdm())return "";const B=c.bookHtml&&c.bookHtml.url?c.bookHtml:c.bookPdf&&c.bookPdf.url?c.bookPdf:null;const isPdf=!!(B&&B===c.bookPdf);const busy=S._bhUp===c.id;
  const txt=busy?"Preparando y subiendo el archivo…":B?`${B.name||"brand-book.html"} · ${bhKb(B.size||0)}${B.origSize?" (achicado de "+bhKb(B.origSize)+")":""}${B.at?" · subido "+fmtTs(B.at):""}. ${c.name} ve este archivo.`:`Sube el brand book de ${c.name} en HTML o en PDF y es el que verá la marca, en lugar del libro automático. Si el PDF pesa mucho, Brandloop lo achica en tu computadora antes de subirlo.`;
  return `<section class="bbh-adm${B?" on":""}" aria-label="Brand book subido">
   <span class="bbh-adm-ic">${bhIc.code}</span>
   <div class="bbh-adm-t"><b>${isPdf?"Brand book en PDF":B?"Brand book en HTML":"Tu brand book"} <em>${bhIc.lock} Solo tú ves esto</em></b><span>${esc(txt)}</span></div>
   <div class="bbh-adm-a">${S._bhRm===c.id?`<span class="bbh-ask">¿Volver al libro automático?</span><button class="btn sm" data-act="bhRmNo">No</button><button class="btn sm danger" data-act="bhRmYes">Sí, volver</button>`:
    `${B?`<button class="btn sm" data-act="bhRm" ${busy?"disabled":""}>Quitar</button>`:""}${window.BLUP?BLUP.pill({id:"bbh-file",label:B?"Cambiar archivo":"Subir HTML o PDF",accept:".html,.htm,text/html,.pdf,application/pdf",size:"sm",disabled:busy}):`<label class="btn sm ${B?"":"ink"}" for="bbh-file" ${busy?'aria-disabled="true"':""}>${bhIc.up} ${B?"Cambiar archivo":"Subir HTML o PDF"}</label><input type="file" id="bbh-file" accept=".html,.htm,text/html,.pdf,application/pdf" hidden ${busy?"disabled":""}>`}`}</div>
  </section>`}

/* lo que ve la marca cuando hay HTML */
function viewBookHtml(c){
  const B=c.bookHtml;const t=BH.text[B.url];const er=BH.err[B.url];
  if(t==null&&!er)bhLoad(B.url);
  const busy=S._bkPdf;
  return `<section class="greet"><div class="hello" style="flex:1 1 0;min-width:260px"><h1>Brand book</h1><p class="sub">El manual de ${esc(c.name)}.</p></div>
   <div class="row"><button class="btn" data-act="bhFull" ${t==null?"disabled":""}>${bhIc.full}<span>Pantalla completa</span></button>
   ${bhDlMenu([["bhExp","pdf","PDF","Una hoja por sección"],["bhExp","pptx","PowerPoint","Una diapositiva por sección"],["bhExp","html","HTML","El archivo original, interactivo"]],busy||t==null,S.bkPdfMsg)}</div></section>
  ${bhAdmBar(c)}
  <div class="bbh-wrap">${er?`<div class="bbh-msg"><p>No se pudo abrir el brand book. Prueba otra vez en un momento.</p><button class="btn sm" data-act="bhRetry">Intentar de nuevo</button></div>`:
    t==null?`<div class="bbh-msg"><span class="bbh-spin" aria-hidden="true"></span><p>Abriendo el brand book…</p></div>`:`<div id="bbh-slot" class="bbh-slot" role="region" aria-label="Brand book de ${esc(c.name)}"></div>`}</div>`}

/* Lu (22 dic): marcas cuyo brand book lo da ella. Mientras no esté subido, la marca no ve el libro automático
   (no es el suyo): ve un aviso con su logo. La administradora ve la barra para subirlo (PDF hasta 300 MB). */
const BH_OWN=new Set(["bex"]);
function viewBookWait(c){const th=document.documentElement.dataset.theme;const dk=th==="dark"||(th!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);const lf=typeof logoFor==="function"?logoFor(c,dk):null;
  return `<section class="greet"><div class="hello" style="flex:1 1 0;min-width:260px"><h1>Brand book</h1><p class="sub">El manual de ${esc(c.name)}.</p></div></section>
  ${bhAdmBar(c)}
  <div class="bbh-wait"><span class="bbh-wait-lg">${lf?`<img src="${esc(lf.url)}" alt="${esc(c.name)}" style="${lf.f?"filter:"+lf.f:""}">`:`<b>${esc(c.name)}</b>`}</span>
   <h2>${bhAdm()?`Sube aquí el brand book de ${esc(c.name)}`:`Tu brand book está en camino`}</h2>
   <p>${bhAdm()?`Mientras no lo subas, ${esc(c.name)} ve este aviso y no el libro automático. El PDF puede pesar hasta 300 MB: si es pesado, Brandloop lo achica en tu computadora antes de subirlo y se ve con las hojas una debajo de otra.`:`Aquí vas a ver el brand book de ${esc(c.name)} en cuanto esté listo, con descarga en PDF, HTML o PowerPoint.`}</p></div>`}
function viewBook(c){if(c&&c.bookHtml&&c.bookHtml.url)return viewBookHtml(c);if(c&&c.bookPdf&&c.bookPdf.url)return viewBookPdf(c);if(c&&BH_OWN.has(c.id))return viewBookWait(c);return viewBookMag(c)}
window.viewBook=viewBook;

async function bhLoad(url){if(BH["p"+url])return;BH["p"+url]=1;
  try{const r=await fetch(url,{cache:"force-cache"});if(!r.ok)throw new Error("http "+r.status);BH.text[url]=await r.text();delete BH.err[url]}
  catch(e){console.warn("bhLoad",e);BH.err[url]=1}
  finally{delete BH["p"+url];if(S.view==="book")render()}}

/* el HTML se muestra tal cual, más dos ayudas: enlaces externos en pestaña nueva y anclas (#capítulo) que se mueven dentro del libro */
const BH_INJ='<base target="_blank"><script>(function(){document.addEventListener("click",function(e){var a=e.target&&e.target.closest&&e.target.closest("a[href^=\'#\']");if(!a)return;e.preventDefault();var id=decodeURIComponent(a.getAttribute("href").slice(1));var t=id?(document.getElementById(id)||document.getElementsByName(id)[0]):null;if(t)t.scrollIntoView({behavior:"smooth",block:"start"});else window.scrollTo({top:0,behavior:"smooth"})},true)})();<\/script>';
function bhDoc(html,extra){const inj=extra||BH_INJ;const m=/<head[^>]*>/i.exec(html);if(m)return html.slice(0,m.index+m[0].length)+inj+html.slice(m.index+m[0].length);const h=/<html[^>]*>/i.exec(html);if(h)return html.slice(0,h.index+h[0].length)+"<head>"+inj+"</head>"+html.slice(h.index+h[0].length);return "<!doctype html><head>"+inj+"</head>"+html}

/* capa fija con el iframe, encima de #bbh-slot */
function bhLayer(){if(BH.layer)return BH.layer;const d=document.createElement("div");d.className="bbh-layer";
  d.innerHTML=`<iframe title="Brand book" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads" referrerpolicy="no-referrer" allow="fullscreen"></iframe><button class="bbh-x" data-act="bhFull" aria-label="Salir de pantalla completa">${bhIc.shut}<span>Salir</span></button>`;
  document.body.appendChild(d);BH.layer=d;return d}
function bhPlace(){const s=document.getElementById("bbh-slot");const c=client();const B=c&&c.bookHtml;
  if(!s||S.gate||!B||BH.text[B.url]==null){if(BH.layer)BH.layer.style.display="none";if(!s&&BH.full)bhSetFull(false);BH.raf=0;return}
  const L=bhLayer(),f=L.querySelector("iframe");
  if(BH.url!==B.url){BH.url=B.url;f.srcdoc=bhDoc(BH.text[B.url])}
  L.style.visibility=!BH.full&&document.querySelector(".bbh-dl[open]")?"hidden":"";
  if(BH.full){Object.assign(L.style,{display:"block",top:"0px",left:"0px",width:innerWidth+"px",height:innerHeight+"px",clipPath:"none"})}
  else{const r=s.getBoundingClientRect(),m=(document.querySelector("main.main")||s).getBoundingClientRect();
    Object.assign(L.style,{display:"block",top:r.top+"px",left:r.left+"px",width:r.width+"px",height:r.height+"px",clipPath:`inset(${Math.max(0,m.top-r.top)}px 0 ${Math.max(0,r.bottom-innerHeight)}px 0 round 18px)`})}
  BH.raf=requestAnimationFrame(bhPlace)}
function bhSync(){if(!BH.raf)bhPlace()}
function bhSetFull(on){BH.full=!!on;document.documentElement.classList.toggle("bbh-full",BH.full);if(BH.layer)BH.layer.classList.toggle("full",BH.full);bhSync()}
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(BH.full)bhSetFull(false);document.querySelectorAll(".bbh-dl[open]").forEach(d=>d.open=false)});
/* el menú «Descargar» se cierra al tocar fuera */
document.addEventListener("click",e=>{document.querySelectorAll(".bbh-dl[open]").forEach(d=>{if(!d.contains(e.target))d.open=false})},true);
if(typeof render==="function"){const _r=render;render=function(){const out=_r.apply(this,arguments);try{bhSync()}catch(e){}return out}}

/* subir */
/* PDF pesado: se achica en la computadora de quien lo sube (nada sale a otros sitios). Cada hoja se dibuja con buena
   resolución para pantalla (2000 px del lado largo), se guarda en JPG y se arma un PDF nuevo del mismo tamaño de hoja. */
const BP_SHRINK=25e6;
async function bpShrink(file,onStep){const L=await bpLib();await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  const d=await L.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;const n=d.numPages;let pdf=null;
  for(let i=1;i<=n;i++){if(onStep)onStep(i,n);const pg=await d.getPage(i);const v0=pg.getViewport({scale:1});const k=2000/Math.max(v0.width,v0.height);const v=pg.getViewport({scale:k});
    const cv=document.createElement("canvas");cv.width=Math.round(v.width);cv.height=Math.round(v.height);const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);
    await pg.render({canvasContext:x,viewport:v}).promise;const url=cv.toDataURL("image/jpeg",.84);const w=v0.width,h=v0.height,o=w>h?"landscape":"portrait";
    if(!pdf){const {jsPDF}=window.jspdf;pdf=new jsPDF({unit:"pt",format:[w,h],orientation:o,compress:true})}else pdf.addPage([w,h],o);
    pdf.addImage(url,"JPEG",0,0,w,h,undefined,"FAST");try{pg.cleanup()}catch(e){}cv.width=cv.height=0}
  try{d.destroy()}catch(e){}return pdf.output("blob")}
async function bhUpload(file){const c=client();if(!c||!bhAdm())return;
  const isPdf=/\.pdf$/i.test(file.name||"")||/pdf/.test(file.type||"");const isHtml=/\.html?$/i.test(file.name||"")||/html/.test(file.type||"");
  if(!isPdf&&!isHtml){toast("Elige un archivo .html o .pdf");return}
  if(isHtml&&file.size>BH_MAX){toast("El archivo pesa más de 15 MB. Pon las imágenes como enlaces o comprímelas.");return}
  if(isPdf&&file.size>300e6){toast("El PDF pesa más de 300 MB. Expórtalo en calidad para pantalla y vuelve a subirlo.");return}
  if(!S.assets&&!window.blUpBrand){toast("Vuelve a entrar a Brandloop para subir archivos.");return}
  let text="";if(isHtml){try{text=await file.text()}catch(e){toast("No se pudo leer el archivo.");return}
    if(!/<(html|body|head|!doctype|section|div|main)[\s>]/i.test(text)){toast("Ese archivo no parece una página HTML.");return}}
  S._bhUp=c.id;const U=window.BLUP;if(U)U.start("bbh-file",file.name);render();let okUp=false;
  try{const name=String(file.name||(isPdf?"brand-book.pdf":"brand-book.html")).slice(0,80);
    let src=isHtml?new File([text],name.replace(/\.htm$/i,".html"),{type:"text/plain"}):file;let orig=0;
    if(isPdf&&file.size>BP_SHRINK){const sm=await bpShrink(file,(i,n)=>{if(U){U.start("bbh-file",`Achicando hoja ${i} de ${n}`);U.prog("bbh-file",Math.round(i/n*100))}});
      if(sm&&sm.size<file.size*.8){orig=file.size;src=new File([sm],name.replace(/\.pdf$/i,"")+" (web).pdf",{type:"application/pdf"})}if(U)U.start("bbh-file",src.name)}
    if(window.blUpBrand)window.blUpBrand.onp=p=>{if(U)U.prog("bbh-file",p)};
    const up=window.blUpBrand?await window.blUpBrand(src,c.id,"brandbook"):await S.assets.upload(src);
    if(isHtml)BH.text[up.url]=text;
    const rec={url:up.url,name,size:src.size,at:Date.now(),by:(V.user&&V.user.uname)||"",...(orig?{origSize:orig,origName:name}:{})};
    const ok=await write(()=>S.db.doc("clients/"+c.id).update({...(isPdf?{bookPdf:rec,bookHtml:null}:{bookHtml:rec,bookPdf:null}),updatedAt:Date.now()}),"Listo: "+c.name+" ya ve este brand book");
    okUp=!!ok;if(ok){S.bpPage=0;try{await S.db.collection(`clients/${c.id}/archivos`).add({name:src.name||name,url:up.url,path:up.id||"",size:src.size,type:isPdf?"application/pdf":"text/html",cat:"brandbook",kind:"file",at:Date.now(),by:rec.by})}catch(e){}}}
  catch(e){console.warn("bhUpload",e);toast("No se pudo subir el archivo. Prueba otra vez en un momento.")}
  finally{S._bhUp=null;if(window.blUpBrand)window.blUpBrand.onp=null;if(U){if(okUp)U.done("bbh-file");else U.fail("bbh-file")}render()}}
document.addEventListener("change",e=>{const el=e.target;if(el&&el.id==="bbh-file"&&el.files&&el.files[0]){const f=el.files[0];el.value="";bhUpload(f)}});

/* ---------- descargar el HTML subido: HTML, PDF o PowerPoint ---------- */
const bhWait=ms=>new Promise(r=>setTimeout(r,ms));
async function bhRender(html){const W=1280,H=720;const f=document.createElement("iframe");
  f.setAttribute("sandbox","allow-same-origin");f.setAttribute("aria-hidden","true");f.tabIndex=-1;
  f.style.cssText=`position:fixed;left:-30000px;top:0;width:${W}px;height:${H}px;border:0;pointer-events:none`;
  const css='<style>*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}</style>';
  await new Promise(res=>{f.onload=res;f.srcdoc=bhDoc(html,css);document.body.appendChild(f);setTimeout(res,8000)});
  const d=f.contentDocument;try{d.documentElement.classList.add("bb-export")}catch(e){}
  try{await Promise.race([d.fonts.ready,bhWait(4000)])}catch(e){}
  await Promise.race([Promise.all([...d.images].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r}))),bhWait(6000)]);
  await bhWait(150);return {f,d,W,H}}
function bhPages(d){const ok=e=>e.offsetHeight>=160&&e.offsetWidth>=300;
  let els=[...d.querySelectorAll("[data-bb-page]")].filter(ok);
  if(els.length<2)els=[...d.querySelectorAll("body > section, body > main > section, body > div > section, body > main > div > section, body > article > section")].filter(ok);
  return els.length>=2?els:null}
function bhBg(el,d){let e=el;while(e){const v=getComputedStyle(e).backgroundColor;if(v&&v!=="rgba(0, 0, 0, 0)"&&v!=="transparent")return v;e=e.parentElement}return "#ffffff"}
async function bhExport(kind){const c=client();if(!c||!c.bookHtml)return;const B=c.bookHtml;const text=BH.text[B.url];if(text==null)return;
  const base=`Brand book ${c.name}`;
  if(kind==="html"){await saveFile(base+".html",new Blob([text],{type:"text/html"}));return}
  if(S._bkPdf)return;S._bkPdf=1;const set=t=>{S.bkPdfMsg=t;document.querySelectorAll(".bbh-dl>summary span").forEach(x=>x.textContent=t);document.querySelectorAll(".bbh-dl").forEach(x=>x.open=false);document.querySelectorAll(".bbh-dlm button").forEach(b=>b.disabled=true)};
  set("Preparando…");let R=null;
  try{await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
    if(kind==="pdf")await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");else await loadScript(BH_PPTX);
    R=await bhRender(text);const {d,W,H}=R;const SC=1.5;const els=bhPages(d);const shots=[];
    if(els){for(let i=0;i<els.length;i++){set(`Hoja ${i+1} de ${els.length}…`);const el=els[i];const bg=bhBg(el,d);
        const cv=await window.html2canvas(el,{scale:SC,useCORS:true,logging:false,backgroundColor:bg,windowWidth:W,windowHeight:H,scrollX:0,scrollY:0});shots.push({cv,bg})}}
    else{set("Preparando las hojas…");const bd=d.body;const bg=bhBg(bd,d);const fullH=Math.max(bd.scrollHeight,d.documentElement.scrollHeight);
      const cv=await window.html2canvas(bd,{scale:SC,useCORS:true,logging:false,backgroundColor:bg,windowWidth:W,windowHeight:fullH,height:fullH,width:W,scrollX:0,scrollY:0});
      const ph=Math.round(H*SC);for(let y=0;y<cv.height;y+=ph){const h=Math.min(ph,cv.height-y);if(h<ph*.12&&shots.length)break;const o=document.createElement("canvas");o.width=cv.width;o.height=ph;const x=o.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,o.width,o.height);x.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);shots.push({cv:o,bg})}}
    if(!shots.length)throw new Error("sin hojas");
    if(kind==="pdf"){const J=window.jspdf.jsPDF;let doc=null;
      shots.forEach((s,i)=>{const w=s.cv.width/SC,h=s.cv.height/SC;const o=w>=h?"landscape":"portrait";if(!doc)doc=new J({orientation:o,unit:"px",format:[w,h],hotfixes:["px_scaling"],compress:true});else doc.addPage([w,h],o);doc.addImage(s.cv.toDataURL("image/jpeg",0.9),"JPEG",0,0,w,h)});
      await saveFile(base+".pdf",doc.output("blob"))}
    else{set("Armando el PowerPoint…");const pp=new window.PptxGenJS();pp.layout="LAYOUT_WIDE";pp.title=base;const SW=13.333,SH=7.5,R169=SH/SW;
      const hex=v=>{const m=String(v).match(/\d+(\.\d+)?/g);if(!m)return "FFFFFF";return m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,"0")).join("").toUpperCase()};
      for(const s of shots){const cv=s.cv;const chunks=[];
        if(cv.height/cv.width>R169*1.3){const ch=Math.round(cv.width*R169);for(let y=0;y<cv.height;y+=ch){const h=Math.min(ch,cv.height-y);if(h<ch*.15&&chunks.length)break;const o=document.createElement("canvas");o.width=cv.width;o.height=ch;const x=o.getContext("2d");x.fillStyle=s.bg;x.fillRect(0,0,o.width,o.height);x.drawImage(cv,0,y,cv.width,h,0,0,cv.width,h);chunks.push(o)}}
        else chunks.push(cv);
        for(const k of chunks){const sl=pp.addSlide();sl.background={color:hex(s.bg)};const r=Math.min(SW/k.width,SH/k.height);const w=k.width*r,h=k.height*r;sl.addImage({data:k.toDataURL("image/jpeg",0.9),x:(SW-w)/2,y:(SH-h)/2,w,h})}}
      await saveFile(base+".pptx",await pp.write({outputType:"blob"}))}}
  catch(e){console.warn("bhExport",e);toast(kind==="pdf"?"No se pudo armar el PDF. Prueba otra vez en un momento.":"No se pudo armar el PowerPoint. Prueba otra vez en un momento.")}
  finally{if(R&&R.f)R.f.remove();S._bkPdf=0;S.bkPdfMsg="";document.querySelectorAll(".bbh-dl>summary span").forEach(x=>x.textContent="Descargar");document.querySelectorAll(".bbh-dlm button").forEach(b=>b.disabled=false);document.querySelectorAll(".bbh-dl>summary").forEach(b=>b.removeAttribute("aria-disabled"))}}



/* =================== Brand book en PDF como revista (Lu, 22 dic: «si subo el PDF… tú lo vuelves así como libreta o librito, revista») ===================
   Si la marca tiene clients/<cid>.bookPdf (puesto desde «Archivos de la marca» en Conexiones o con «Subir PDF» aquí),
   se ve como revista: cada hoja del PDF se dibuja con pdf.js a imagen (se guardan en memoria) y pasa con un giro corto
   y el sonido de página. Una hoja en celular, dos en computadora (la portada sola). Descarga: el PDF original o PowerPoint. */
const BP={lib:null,doc:{},n:{},img:{},err:{},q:{}};
const PDFJS="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
async function bpLib(){if(BP.lib)return BP.lib;await loadScript(PDFJS+"pdf.min.js");const L=window.pdfjsLib;L.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.js";BP.lib=L;return L}
async function bpOpen(url){if(BP.doc[url])return BP.doc[url];if(BP.q["o"+url])return BP.q["o"+url];
  BP.q["o"+url]=(async()=>{const L=await bpLib();const d=await L.getDocument({url,disableAutoFetch:true,disableStream:false}).promise;BP.doc[url]=d;BP.n[url]=d.numPages;return d})();
  try{return await BP.q["o"+url]}catch(e){BP.err[url]=1;throw e}finally{delete BP.q["o"+url]}}
async function bpPage(url,i,w){const k=url+"#"+i+"@"+(w||0);const cache=BP.img[url]||(BP.img[url]={});if(cache[i]&&!w)return cache[i];if(BP.q[k])return BP.q[k];
  BP.q[k]=(async()=>{const d=await bpOpen(url);const pg=await d.getPage(i+1);const v0=pg.getViewport({scale:1});const W=w||Math.min(1500,Math.round(900*Math.min(2,window.devicePixelRatio||1)));
    const v=pg.getViewport({scale:W/v0.width});const cv=document.createElement("canvas");cv.width=Math.round(v.width);cv.height=Math.round(v.height);const x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);
    await pg.render({canvasContext:x,viewport:v}).promise;let src;if(w)src=cv.toDataURL("image/jpeg",.88);else{const bl=await new Promise(r=>cv.toBlob(r,"image/jpeg",.86));src=bl?URL.createObjectURL(bl):cv.toDataURL("image/jpeg",.86)}const out={src,w:cv.width,h:cv.height};if(!w)cache[i]=out;cv.width=cv.height=0;try{pg.cleanup()}catch(e){}return out})();
  try{return await BP.q[k]}finally{delete BP.q[k]}}
/* ---------- revista (Lu, 22 dic tarde: «que cargue como revista y que suene») ----------
   Hojas que se pasan con un giro 3D y el sonido de papel. Para que no se trabe: las hojas se dibujan antes de
   necesitarlas (las de adelante y atrás), se guardan como imágenes livianas y el giro solo empieza cuando la
   hoja siguiente ya está lista. El giro no vuelve a pintar la página: solo mueve la hoja. */
const bpMode=()=>{try{return localStorage.getItem("bl-bp-mode")==="scroll"?"scroll":"mag"}catch(e){return "mag"}};
const BM=window.BLBM={url:"",n:0,s:0,busy:false};
const bmMob=()=>{try{return matchMedia("(max-width:760px)").matches}catch(e){return false}};
const bmSpreads=n=>bmMob()?n:1+Math.ceil((n-1)/2);
const bmPages=(s,n)=>bmMob()?[null,s]:s===0?[null,0]:[2*s-1<n?2*s-1:null,2*s<n?2*s:null];
function bmImg(i){if(i==null)return "";const im=(BP.img[BM.url]||{})[i];return im?`<img src="${im.src}" alt="Página ${i+1}" draggable="false">`:`<span class="bbh-spin" aria-hidden="true"></span>`}
async function bmNeed(list){await Promise.all(list.filter(i=>i!=null&&i>=0&&i<BM.n).map(i=>bpPage(BM.url,i).then(im=>{const m=new Image();m.src=im.src;return m.decode?m.decode().catch(()=>{}):0}).catch(()=>{})))}
function bmAhead(){const s=BM.s,n=BM.n,want=[];for(let k=-2;k<=3;k++){const p=bmPages(s+k,n);want.push(p[0],p[1])}
  (async()=>{for(const i of want)if(i!=null&&i>=0&&i<n)try{await bpPage(BM.url,i)}catch(e){}bmPaint()})()}
function bmPaint(){const root=document.getElementById("bpm");if(!root||BM.busy)return;const [l,r]=bmPages(BM.s,BM.n);
  const L=root.querySelector(".bpm-l"),R=root.querySelector(".bpm-r");
  const set=(el,i)=>{if(!el)return;const k=i==null?"":String(i);if(el.dataset.i===k&&el.querySelector("img"))return;el.dataset.i=k;el.innerHTML=bmImg(i);el.classList.toggle("empty",i==null)};
  set(L,l);set(R,r);
  const N=bmSpreads(BM.n);root.querySelector(".bpm-prev").disabled=BM.s<=0;root.querySelector(".bpm-next").disabled=BM.s>=N-1;
  const t=root.querySelector(".bpm-cnt");if(t)t.textContent=l!=null&&r!=null?`Páginas ${l+1} y ${r+1} de ${BM.n}`:`Página ${(r??l)+1} de ${BM.n}`;
  const g=root.querySelector(".bpm-go");if(g){g.max=N;g.value=BM.s+1;g.style.setProperty("--v",(N>1?BM.s/(N-1)*100:0)+"%")}
  root.classList.toggle("cover",!bmMob()&&BM.s===0)}
function bmStep(d){if(BM.busy){BM.pd=Math.max(-3,Math.min(3,(BM.pd||0)+d));return}bmGo(BM.s+d)}
async function bmGo(to){const N=bmSpreads(BM.n);to=Math.max(0,Math.min(N-1,to));if(BM.busy||to===BM.s)return;const root=document.getElementById("bpm");if(!root)return;
  const dir=to>BM.s?1:-1;const from=bmPages(BM.s,BM.n),next=bmPages(to,BM.n);BM.busy=true;root.classList.add("wait");
  await bmNeed([from[0],from[1],next[0],next[1]]);root.classList.remove("wait");
  const reduce=bkReduced();bkSound();
  if(reduce){BM.s=to;BM.busy=false;bmPaint();bmAhead();return}
  const book=root.querySelector(".bpm-book");const mob=bmMob();const leaf=document.createElement("div");
  leaf.className="bpm-leaf "+(dir>0?"fwd":"bwd")+(mob?" mob":"");
  const front=mob?from[1]:dir>0?from[1]:from[0],back=dir>0?next[0]:next[1];
  leaf.innerHTML=`<div class="bpm-face f">${bmImg(front)}</div><div class="bpm-face b">${mob?"":bmImg(back)}</div>`;
  const L=root.querySelector(".bpm-l"),R=root.querySelector(".bpm-r");
  if(mob){R.dataset.i=String(next[1]);R.innerHTML=bmImg(next[1])}
  else if(dir>0){R.dataset.i=next[1]==null?"":String(next[1]);R.innerHTML=bmImg(next[1]);R.classList.toggle("empty",next[1]==null)}
  else{L.dataset.i=next[0]==null?"":String(next[0]);L.innerHTML=bmImg(next[0]);L.classList.toggle("empty",next[0]==null)}
  book.appendChild(leaf);void leaf.offsetWidth;leaf.classList.add("go");
  const done=()=>{if(!leaf.parentNode)return;leaf.remove();BM.s=to;BM.busy=false;bmPaint();bmAhead();const pd=BM.pd||0;if(pd){const d=Math.sign(pd);BM.pd=pd-d;bmGo(BM.s+d)}};
  leaf.addEventListener("transitionend",e=>{if(e.target===leaf)done()},{once:true});setTimeout(done,1100)}
function bpMagHTML(c,url,n){if(BM.url!==url){BM.url=url;BM.s=0}BM.n=n;BM.busy=false;BM.s=Math.min(BM.s,bmSpreads(n)-1);
  const ar=BP.ar[url]||.7071;const N=bmSpreads(n);setTimeout(()=>{bmPaint();bmAhead()},0);
  return `<div class="bpm" id="bpm" role="region" aria-roledescription="revista" aria-label="Brand book de ${esc(c.name)}" style="--ar:${ar}">
   <div class="bpm-stage"><button class="bkm-arr prev bpm-prev" data-act="bpmGo" data-n="-1" aria-label="Hoja anterior">${mbI("arrow",20)}</button>
    <div class="bpm-book"><div class="bpm-p bpm-l" data-act="bpmGo" data-n="-1"></div><div class="bpm-p bpm-r" data-act="bpmGo" data-n="1"></div><i class="bpm-gut" aria-hidden="true"></i></div>
    <button class="bkm-arr next bpm-next" data-act="bpmGo" data-n="1" aria-label="Hoja siguiente">${mbI("arrow",20)}</button></div>
   <div class="bpm-bar"><span class="bpm-cnt" aria-live="polite"></span><label class="sr" for="bpm-go">Ir a la hoja</label><input type="range" id="bpm-go" class="bpm-go bpf-go" min="1" max="${N}" value="${BM.s+1}"></div></div>`}
document.addEventListener("keydown",e=>{if(S.view!=="book"||!document.getElementById("bpm"))return;const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.id!=="bpm-go"||t.isContentEditable))return;
  if(e.key==="ArrowRight"){e.preventDefault();bmStep(1)}else if(e.key==="ArrowLeft"){e.preventDefault();bmStep(-1)}});
document.addEventListener("change",e=>{if(e.target&&e.target.id==="bpm-go")bmGo((+e.target.value||1)-1)});
let bmTx=null;document.addEventListener("touchstart",e=>{bmTx=e.target.closest&&e.target.closest(".bpm-book")?e.touches[0].clientX:null},{passive:true});
document.addEventListener("touchend",e=>{if(bmTx==null)return;const dx=e.changedTouches[0].clientX-bmTx;bmTx=null;if(Math.abs(dx)>50)bmStep(dx<0?1:-1)},{passive:true});
window.addEventListener("resize",()=>{if(document.getElementById("bpm")){BM.s=Math.min(BM.s,bmSpreads(BM.n)-1);bmPaint()}});
/* visor limpio: las hojas una debajo de otra; cada hoja se dibuja cuando se acerca a la pantalla */
BP.ar={};
async function bpAr(url){if(BP.ar[url])return BP.ar[url];const d=await bpOpen(url);const pg=await d.getPage(1);const v=pg.getViewport({scale:1});BP.ar[url]=v.width/v.height;return BP.ar[url]}
function bpFig(url,i,n){const im=(BP.img[url]||{})[i];const ar=BP.ar[url]||.7071;
  return `<figure class="bpv-pg${im?" on":""}" data-i="${i}" style="--ar:${im?im.w/im.h:ar}">${im?`<img src="${im.src}" alt="Página ${i+1} de ${n}" width="${im.w}" height="${im.h}" decoding="async">`:`<span class="bbh-spin" aria-hidden="true"></span>`}</figure>`}
let bpIO=null,bpCur=null;
function bpWatch(url){const root=document.querySelector(".bpv");if(!root)return;const n=BP.n[url]||0;
  if(bpIO)bpIO.disconnect();if(bpCur)bpCur.disconnect();
  const load=f=>{const i=+f.dataset.i;if(f.classList.contains("on"))return;bpPage(url,i).then(()=>{const g=document.querySelector(`.bpv-pg[data-i="${i}"]`);if(g&&!g.classList.contains("on"))g.outerHTML=bpFig(url,i,n)}).catch(()=>{const g=document.querySelector(`.bpv-pg[data-i="${i}"]`);if(g)g.classList.add("bad")})};
  bpIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){load(e.target);bpIO.unobserve(e.target)}}),{rootMargin:"1400px 0px"});
  root.querySelectorAll(".bpv-pg:not(.on)").forEach(f=>bpIO.observe(f));
  const cnt=document.querySelector(".bpv-cnt b");
  bpCur=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&cnt){const i=+e.target.dataset.i;S.bpPage=i;cnt.textContent=i+1}}),{rootMargin:"-45% 0px -45% 0px"});
  root.querySelectorAll(".bpv-pg").forEach(f=>bpCur.observe(f))}
function viewBookPdf(c){const B=c.bookPdf;const url=B.url;const n=BP.n[url];const er=BP.err[url];
  if((n==null||!BP.ar[url])&&!er)bpAr(url).then(()=>{if(S.view==="book")render()}).catch(()=>{BP.err[url]=1;if(S.view==="book")render()});
  const head=`<section class="greet"><div class="hello" style="flex:1 1 0;min-width:260px"><h1>Brand book</h1><p class="sub">El manual de ${esc(c.name)}${n?` · ${n} ${n===1?"página":"páginas"}`:""}${bpMode()==="mag"?". Pasa las hojas con las flechas, el teclado o deslizando":""}.</p></div>
   <div class="row"><div class="bpm-seg" role="group" aria-label="Cómo ver el brand book"><button data-act="bpMode" data-v="mag" aria-pressed="${bpMode()==="mag"}">Revista</button><button data-act="bpMode" data-v="scroll" aria-pressed="${bpMode()==="scroll"}">Hojas</button></div>
   ${bpMode()==="mag"?`<button class="btn bkm-snd" data-act="bkSnd" aria-pressed="${bkSndOn()}" title="Sonido al pasar la hoja">${bkSndIc(bkSndOn())}<span>${bkSndOn()?"Sonido":"Sin sonido"}</span></button>`:""}
   ${bhDlMenu([["bpExp","pdf","PDF","El archivo original"],["bpExp","pptx","PowerPoint","Una hoja por diapositiva"]],S._bkPdf||!n,S.bkPdfMsg)}</div></section>${bhAdmBar(c)}`;
  if(er)return head+`<div class="bbh-msg"><p>No se pudo abrir el brand book. Prueba otra vez en un momento.</p><button class="btn sm" data-act="bpRetry">Intentar de nuevo</button></div>`;
  if(!n||!BP.ar[url])return head+`<div class="bbh-msg"><span class="bbh-spin" aria-hidden="true"></span><p>Abriendo el brand book…</p></div>`;
  if(bpMode()==="mag")return head+bpMagHTML(c,url,n);
  setTimeout(()=>bpWatch(url),0);
  const cur=Math.max(0,Math.min(n-1,+S.bpPage||0));
  return head+`<div class="bpv" role="region" aria-label="Brand book de ${esc(c.name)}">${Array.from({length:n},(_,i)=>bpFig(url,i,n)).join("")}
   <div class="bpv-cnt" aria-hidden="true"><b>${cur+1}</b><span>de ${n}</span></div></div>`}
async function bpExport(kind){const c=client();if(!c||!c.bookPdf)return;const url=c.bookPdf.url;const base=`Brand book ${c.name}`;
  if(S._bkPdf)return;S._bkPdf=1;const set=t=>{S.bkPdfMsg=t;document.querySelectorAll(".bbh-dl>summary span").forEach(x=>x.textContent=t);document.querySelectorAll(".bbh-dlm button").forEach(b=>b.disabled=true)};set("Preparando…");
  try{if(kind==="pdf"){const r=await fetch(url);if(!r.ok)throw new Error("http "+r.status);await saveFile(base+".pdf",await r.blob());return}
    await loadScript(BH_PPTX);const d=await bpOpen(url);const n=d.numPages;const pp=new window.PptxGenJS();pp.title=base;let SW=13.333,SH=7.5;
    for(let i=0;i<n;i++){set(`Hoja ${i+1} de ${n}…`);const im=await bpPage(url,i,1600);if(i===0){const r=im.h/im.w;if(r>1){SH=10;SW=+(10/r).toFixed(3)}else{SW=13.333;SH=+(13.333*r).toFixed(3)}pp.defineLayout({name:"BPF",width:SW,height:SH});pp.layout="BPF"}
      const sl=pp.addSlide();const k=Math.min(SW/im.w,SH/im.h);const w=im.w*k,h=im.h*k;sl.addImage({data:im.src,x:(SW-w)/2,y:(SH-h)/2,w,h})}
    set("Armando el PowerPoint…");await saveFile(base+".pptx",await pp.write({outputType:"blob"}))}
  catch(e){console.warn("bpExport",e);toast(kind==="pdf"?"No se pudo descargar el PDF. Prueba otra vez en un momento.":"No se pudo armar el PowerPoint. Prueba otra vez en un momento.")}
  finally{S._bkPdf=0;S.bkPdfMsg="";document.querySelectorAll(".bbh-dl>summary span").forEach(x=>x.textContent="Descargar");document.querySelectorAll(".bbh-dlm button").forEach(b=>b.disabled=false);document.querySelectorAll(".bbh-dl>summary").forEach(b=>b.removeAttribute("aria-disabled"))}}

/* ruta: «book» no existe en el index; se atiende antes de caer en el Inicio */
if(typeof viewHome==="function"){const _home=viewHome;viewHome=function(c){if(S.view==="book")return viewBook(c);return _home.apply(this,arguments)}}

Object.assign(A,{
  bkGo:b=>{const c=client();if(!c)return;const i=chapters(c).findIndex(x=>x[0]===b.dataset.v);if(i>=0)bkTo(2*(i+1))},
  bkPage:b=>bkTo(+b.dataset.v||0),
  bkNext:()=>bkStep(1),
  bkPrev:()=>bkStep(-1),
  bkSnd:b=>{const on=!bkSndOn();try{localStorage.setItem("bl-bk-snd",on?"1":"0")}catch(e){}b.setAttribute("aria-pressed",on);b.innerHTML=bkSndIc(on)+`<span>${on?"Sonido":"Sin sonido"}</span>`;if(on)bkSound()},
  bkPdf:()=>bkPdf("pdf"),
  bkExp:b=>{document.querySelectorAll(".bbh-dl").forEach(x=>x.open=false);bkPdf(b.dataset.v)},
  bhExp:b=>{document.querySelectorAll(".bbh-dl").forEach(x=>x.open=false);bhExport(b.dataset.v)},
  bhFull:()=>bhSetFull(!BH.full),
  bpExp:b=>{document.querySelectorAll(".bbh-dl").forEach(x=>x.open=false);bpExport(b.dataset.v)},
  bpMode:b=>{try{localStorage.setItem("bl-bp-mode",b.dataset.v)}catch(e){}render()},
  bpmGo:b=>{if(b.classList&&b.classList.contains("empty"))return;bmStep(+b.dataset.n||0)},
  bpRetry:()=>{const c=client();if(c&&c.bookPdf){delete BP.err[c.bookPdf.url];render()}},
  bhRetry:()=>{const c=client();if(c&&c.bookHtml){delete BH.err[c.bookHtml.url];render()}},
  bhRm:()=>{const c=client();if(c){S._bhRm=c.id;render()}},
  bhRmNo:()=>{S._bhRm=null;render()},
  bhRmYes:async()=>{const c=client();S._bhRm=null;if(!c||!bhAdm())return render();await write(()=>S.db.doc("clients/"+c.id).update({bookHtml:null,bookPdf:null,updatedAt:Date.now()}),"Listo: "+c.name+" vuelve a ver el libro automático");BH.url="";render()},
  bkProd:b=>{S.spSel=b.dataset.v;S.view="prodstory";render()},
  bkPrint:()=>{try{document.body.classList.add("bbk-printing");setTimeout(()=>{try{window.print()}catch(e){}setTimeout(()=>document.body.classList.remove("bbk-printing"),800)},60)}catch(e){toast("Esta vista no deja imprimir.")}}
});

(function(){if(document.getElementById("bbk-css"))return;const st=document.createElement("style");st.id="bbk-css";st.textContent=`
.bkm{gap:14px;--bh:clamp(540px,calc(100vh - 300px),760px)}
.bkm-stage{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:12px;align-items:center}
.bkm-book{position:relative;height:var(--bh);perspective:2600px}
.bkm-sp{border-radius:16px;box-shadow:0 26px 40px -12px rgba(20,16,12,.28)}
.bkm-pg{contain:layout paint}
.bkm-leaf{will-change:transform;contain:layout}.bkm-face{contain:layout paint}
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
 .bkm-sp{box-shadow:none}.bkm-pg{box-shadow:0 14px 24px -8px rgba(20,16,12,.24)}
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
/* ---------- Brand book en HTML ---------- */
.bbh-dl{position:relative}
.bbh-dl>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px}.bbh-dl>summary::-webkit-details-marker{display:none}
.bbh-dl>summary[aria-disabled=true]{pointer-events:none;opacity:.7}
.bbh-dlm{position:absolute;right:0;top:calc(100% + 8px);z-index:60;min-width:248px;padding:6px;border-radius:16px;background:var(--panel);border:1px solid var(--line);box-shadow:0 18px 40px -12px rgba(15,12,8,.28);display:flex;flex-direction:column;gap:2px;animation:bbhIn .18s cubic-bezier(.2,.8,.2,1)}
.bbh-dlm button{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:11px}
.bbh-dlm button b{font-size:14px;font-weight:600;color:var(--fg)}.bbh-dlm button span{font-size:12.5px;color:var(--muted)}
.bbh-dlm button:hover,.bbh-dlm button:focus-visible{background:var(--inner)}.bbh-dlm button:disabled{opacity:.5;cursor:default}
@keyframes bbhIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
.bbh-adm{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:18px;border:1px dashed var(--line);background:var(--panel);margin:0 0 16px}
.bbh-adm.on{border-style:solid}
.bbh-adm-ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--inner);color:var(--accent,#ff7a1a)}
.bbh-adm-t{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px}
.bbh-adm-t b{font-size:14.5px;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.bbh-adm-t em{font-style:normal;font-weight:600;font-size:11.5px;color:var(--muted);display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:var(--inner)}.bbh-adm-t em .i{width:12px;height:12px}
.bbh-adm-t>span{font-size:13px;color:var(--muted);line-height:1.45;overflow-wrap:anywhere}
.bbh-adm-a{flex:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.bbh-adm-a label{cursor:pointer;display:inline-flex;align-items:center;gap:6px}.bbh-adm-a label[aria-disabled=true]{pointer-events:none;opacity:.6}
.bbh-ask{font-size:13px;font-weight:600}
.bbh-wrap{position:relative}
.bbh-slot{height:clamp(520px,calc(100vh - 230px),1200px);border-radius:18px;background:var(--inner);box-shadow:0 1px 0 var(--line),0 24px 48px -28px rgba(15,12,8,.35)}
.bbh-msg{height:clamp(360px,calc(100vh - 260px),760px);border-radius:18px;background:var(--panel);border:1px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:var(--muted);text-align:center;padding:24px}
.bbh-msg p{margin:0;font-size:15px}
.bbh-spin{width:28px;height:28px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--accent,#ff7a1a);animation:bbhSpin .8s linear infinite}
@keyframes bbhSpin{to{transform:rotate(360deg)}}
.bbh-layer{position:fixed;z-index:40;display:none;border-radius:18px;overflow:hidden;background:#fff}
.bbh-layer iframe{width:100%;height:100%;border:0;display:block;background:#fff}
.bbh-layer.full{z-index:100001;border-radius:0}
.bbh-x{display:none;position:absolute;top:14px;right:14px;z-index:2;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;border:0;cursor:pointer;font:600 13px/1 var(--body,system-ui);color:#fff;background:rgba(17,14,12,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.bbh-x .i{width:16px;height:16px}.bbh-layer.full .bbh-x{display:inline-flex}
.bbh-full #loopi,.bbh-full #bl-demo-bar{display:none!important}
.of-open .bbh-layer{display:none!important}
@media (max-width:700px){.bbh-adm{flex-wrap:wrap}.bbh-adm-a{width:100%;justify-content:flex-start}.bbh-slot{height:calc(100vh - 200px)}.bbh-dlm{right:auto;left:0}}
@media (prefers-reduced-motion:reduce){.bbh-dlm{animation:none}.bbh-spin{animation-duration:2s}}
.bbh-wait{margin-top:18px;border-radius:24px;padding:56px 24px;text-align:center;background:var(--panel);border:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:12px}.bbh-wait-lg img{height:46px;width:auto}.bbh-wait-lg b{font:700 26px var(--display)}.bbh-wait h2{margin:10px 0 0;font:700 22px var(--display);letter-spacing:-.01em}.bbh-wait p{margin:0;max-width:52ch;color:var(--muted);font-size:14.5px;line-height:1.5}
.bbh-adm .btn.danger{background:var(--bad);color:#fff;border-color:var(--bad)}
.bpm-seg{display:inline-flex;gap:2px;padding:3px;border-radius:12px;background:var(--inner);border:1px solid var(--line)}
.bpm-seg button{all:unset;cursor:pointer;font:600 13px var(--body);padding:8px 14px;border-radius:9px;color:var(--muted)}.bpm-seg button[aria-pressed=true]{background:var(--panel);color:var(--fg);box-shadow:0 1px 3px rgba(0,0,0,.18)}.bpm-seg button:focus-visible{outline:2px solid var(--accent)}
.bpm{display:flex;flex-direction:column;gap:16px;margin-top:6px}
.bpm-stage{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:14px;align-items:center}
.bpm-book{--h:clamp(380px,calc(100vh - 300px),820px);position:relative;justify-self:center;height:var(--h);width:min(100%,calc(var(--h) * var(--ar) * 2));aspect-ratio:calc(var(--ar) * 2);height:auto;max-height:var(--h);display:grid;grid-template-columns:1fr 1fr;perspective:2600px;filter:drop-shadow(0 26px 40px rgba(15,12,8,.38))}
.bpm-p{position:relative;overflow:hidden;background:#fff;display:grid;place-items:center;cursor:pointer;user-select:none}
.bpm-p img{display:block;width:100%;height:100%;object-fit:contain}
.bpm-l{border-radius:12px 2px 2px 12px}.bpm-r{border-radius:2px 12px 12px 2px}
.bpm-l::after{content:"";position:absolute;inset:0 0 0 auto;width:14%;background:linear-gradient(90deg,transparent,rgba(0,0,0,.16));pointer-events:none}
.bpm-r::after{content:"";position:absolute;inset:0 auto 0 0;width:14%;background:linear-gradient(270deg,transparent,rgba(0,0,0,.14));pointer-events:none}
.bpm-p.empty{background:transparent;cursor:default}.bpm-p.empty::after{display:none}
.bpm.cover .bpm-r{border-radius:12px}.bpm.cover .bpm-r::after{display:none}
.bpm-gut{position:absolute;left:50%;top:0;bottom:0;width:2px;transform:translateX(-1px);background:rgba(0,0,0,.12);pointer-events:none}.bpm.cover .bpm-gut{display:none}
.bpm.wait .bpm-book{cursor:progress}
.bpm-leaf{position:absolute;top:0;bottom:0;width:50%;transform-style:preserve-3d;z-index:3;transition:transform .78s cubic-bezier(.45,.05,.25,1);will-change:transform}
.bpm-leaf.fwd{left:50%;transform-origin:left center}.bpm-leaf.fwd.go{transform:rotateY(-180deg)}
.bpm-leaf.bwd{left:0;transform-origin:right center}.bpm-leaf.bwd.go{transform:rotateY(180deg)}
.bpm-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#fff;overflow:hidden}
.bpm-face img{display:block;width:100%;height:100%;object-fit:contain}
.bpm-face.b{transform:rotateY(180deg)}
.bpm-leaf.fwd .bpm-face.f{border-radius:2px 12px 12px 2px}.bpm-leaf.fwd .bpm-face.b{border-radius:12px 2px 2px 12px}
.bpm-leaf.bwd .bpm-face.f{border-radius:12px 2px 2px 12px}.bpm-leaf.bwd .bpm-face.b{border-radius:2px 12px 12px 2px}
.bpm-face::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(0,0,0,.18),transparent 30%,transparent 70%,rgba(0,0,0,.12));opacity:0;transition:opacity .78s}
.bpm-leaf.go .bpm-face::after{opacity:1}
.bpm-bar{display:flex;flex-direction:column;align-items:center;gap:10px}.bpm-cnt{font:600 13px var(--body);color:var(--muted)}
@media (max-width:760px){.bpm-stage{grid-template-columns:1fr;position:relative}.bpm-stage .bkm-arr{position:absolute;bottom:-56px;z-index:4}.bpm-stage .bkm-arr.prev{left:0}.bpm-stage .bkm-arr.next{right:0}
 .bpm-book{grid-template-columns:1fr;aspect-ratio:var(--ar);width:100%;max-height:none}.bpm-l{display:none}.bpm-r{border-radius:10px}.bpm-r::after,.bpm-gut{display:none}
 .bpm-leaf.mob{left:0;width:100%;transform-origin:left center;transition:transform .6s cubic-bezier(.45,.05,.25,1),opacity .6s}.bpm-leaf.mob.go{transform:rotateY(-100deg);opacity:.2}.bpm-leaf.mob.bwd{transform-origin:left center}
 .bpm-leaf.mob .bpm-face{border-radius:10px}.bpm-bar{padding:0 54px}}
@media (prefers-reduced-motion:reduce){.bpm-leaf{transition:none}}
.bpv{position:relative;display:flex;flex-direction:column;align-items:center;gap:22px;padding:6px 0 70px}
.bpv-pg{margin:0;width:min(100%,1080px,calc((100vh - 130px) * var(--ar,.7071)));aspect-ratio:var(--ar,.7071);background:#fff;border-radius:10px;box-shadow:0 1px 2px rgba(15,12,8,.08),0 18px 40px -22px rgba(15,12,8,.35);overflow:hidden;display:grid;place-items:center;content-visibility:auto;contain-intrinsic-size:auto 700px}
.bpv-pg img{display:block;width:100%;height:100%;object-fit:contain;animation:bpvIn .35s ease both}
.bpv-pg.bad .bbh-spin{animation:none;opacity:.25}
@keyframes bpvIn{from{opacity:0}to{opacity:1}}
.bpv-cnt{position:sticky;bottom:18px;align-self:center;display:inline-flex;align-items:baseline;gap:6px;padding:7px 14px;border-radius:999px;background:color-mix(in srgb,var(--panel) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid var(--line);font:500 13px var(--body);color:var(--muted);box-shadow:0 6px 18px -10px rgba(0,0,0,.35);margin-top:-48px}
.bpv-cnt b{color:var(--ink);font-weight:700}
@media (max-width:700px){.bpv{gap:12px}.bpv-pg{border-radius:6px}}
@media (prefers-reduced-motion:reduce){.bpv-pg img{animation:none}}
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
