/* Brandloop · investigar cualquier país (Lu, 27 dic 2026).
   «Que yo escoja en qué países; los principales, Centroamérica, Estados Unidos y México; y si quiero buscar Puerto Rico,
   poder hacerlo sin que alguien lo habilite.»
   - countries: donde está la marca. Se miden solos cada 15 días (bl-nightly) y son los que usan los textos y el plan.
   - explore: los que la marca solo quiere conocer. Nada corre solo; se investigan cuando alguien toca «Investigar».
   Lo investigado queda en clients/{marca}/research con su país y sus fuentes. Si un país no trae datos, se dice.
   La lista sale de vistas/paises-lista.js (herramientas/paises/generar.mjs). */
(function(){
"use strict";
const FILAS=(window.BL_PAISES||[]).map(([iso,n,reg,al])=>({iso,n,reg,al:al||[],k:[n].concat(al||[]).map(x=>normC(x))}));
const POR=new Map();FILAS.forEach(f=>f.k.forEach(k=>{if(!POR.has(k))POR.set(k,f)}));
const bandera=iso=>/^[A-Z]{2}$/.test(iso||"")?String.fromCodePoint(...[...iso].map(ch=>127397+ch.charCodeAt(0))):"📍";
const de=x=>POR.get(normC(x))||null;
try{FILAS.forEach(f=>f.k.forEach(k=>{if(!GEO_ISO[k])GEO_ISO[k]=f.iso}))}catch(e){}
/* primero los que empiezan igual, luego los que traen la palabra; con o sin tildes, en español o en inglés */
function buscar(q){const s=normC(q);if(!s)return [];const out=[];
  FILAS.forEach(f=>{let p=9,por="";f.k.forEach((k,i)=>{const v=k===s?0:k.startsWith(s)?1:k.split(/[\s-]+/).some(w=>w.startsWith(s))?2:s.length>2&&k.includes(s)?3:9;const w=v+(i?.5:0);if(v<9&&w<p){p=w;por=i?f.al[i-1]:""}});if(p<9)out.push({f,p,por})});
  return out.sort((a,b)=>a.p-b.p||a.f.n.localeCompare(b.f.n,"es")).slice(0,8)}

/* ---------- la silueta real de cada país (data/mundo/siluetas.json, Natural Earth, dominio público) ---------- */
const BASE=((document.currentScript&&document.currentScript.src)||"").replace(/vistas\/[^/]*$/,"");
let SIL=null,silP=null;
function siluetas(){if(SIL||silP||typeof fetch!=="function")return;silP=fetch(BASE+"data/mundo/siluetas.json?v=1").then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{SIL=d;pinta0()}).catch(()=>{silP=null})}
function pinta0(){document.querySelectorAll(".xp-map[data-iso]:empty").forEach(e=>{e.innerHTML=mapa(e.dataset.iso)});document.querySelectorAll(".xp-mini[data-iso]:empty").forEach(e=>{e.innerHTML=mini(e.dataset.iso)})}
const vistos=new Set();
const mini=k=>{const g=SIL&&SIL[k];return g?`<svg viewBox="0 0 ${g[0]} ${g[1]}"><path d="${g[2]}"/></svg>`:""};
/* el país con puntos de luz y sus ciudades; las ciudades son solo referencia del mapa, no datos de la investigación */
function mapa(k){const g=SIL&&SIL[k];if(!SIL)return "";if(!g)return `<div class="xp-geo sin"><span aria-hidden="true">${bandera(k)}</span></div>`;
  const [w,h,d,ciu]=g,nu=!vistos.has(k);if(nu)setTimeout(()=>vistos.add(k),2600);
  return `<div class="xp-geo ${nu?"nu":""}" style="--r:${(w/h).toFixed(3)}"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><pattern id="xpp-${k}" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="6.5" cy="6.5" r="2.5" fill="#ffb273"/></pattern><linearGradient id="xpb-${k}"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#ffd2ad" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="xpc-${k}"><path d="${d}"/></clipPath></defs><path class="f" d="${d}"/><path class="p" d="${d}" fill="url(#xpp-${k})"/><g clip-path="url(#xpc-${k})"><rect class="s" x="0" y="0" width="${Math.round(w*.34)}" height="${h}" fill="url(#xpb-${k})" style="--w:${w}px"/></g><path class="l" d="${d}" pathLength="1"/></svg>${ciu.map(([n,x,y],i)=>`<span class="xp-ciu ${x/w>.6?"iz":""}" style="left:${(x/w*100).toFixed(1)}%;top:${(y/h*100).toFixed(1)}%;--i:${i}"><i></i>${esc(n)}</span>`).join("")}</div>`}

/* ---------- buscador ---------- */
let ov=null;
function cerrar(){if(!ov)return;const o=ov;ov=null;document.removeEventListener("keydown",o.key,true);o.el.classList.remove("on");setTimeout(()=>o.el.remove(),220);if(o.antes&&document.contains(o.antes))try{o.antes.focus({preventScroll:true})}catch(e){}}
function abrir(o){cerrar();const ya=(o.ya||[]).map(normC),el=document.createElement("div");el.className="xp-ov";
  el.innerHTML=`<div class="xp-box" role="dialog" aria-modal="true" aria-labelledby="xp-t"><header><div><h2 id="xp-t">${esc(o.titulo)}</h2><p>${esc(o.sub||"")}</p></div><button type="button" class="xp-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
   <label class="xp-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4.2-4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="text" id="xp-q" autocomplete="off" spellcheck="false" placeholder="Escribe un país, por ejemplo Puerto Rico" aria-label="Buscar un país"></label>
   <div class="xp-res" aria-live="polite"></div></div>`;
  const res=el.querySelector(".xp-res"),inp=el.querySelector("input");
  const fila=(f,por,i)=>{const t=f.k.some(k=>ya.includes(k));return `<button type="button" class="xp-op" data-n="${esc(f.n)}" style="--i:${i}" ${t&&!o.yaElegir?"disabled":""}><span class="xp-fl" aria-hidden="true">${bandera(f.iso)}</span><span class="xp-nm"><b>${esc(f.n)}</b><small>${esc(por?por+" · "+f.reg:f.reg)}</small></span>${t?`<span class="xp-ya">Ya está</span>`:`<span class="xp-mini" data-iso="${f.iso}" aria-hidden="true">${mini(f.iso)}</span>`}</button>`};
  const pinta=()=>{const q=inp.value.trim();if(!q){res.innerHTML=`<span class="xp-cap">Los principales</span><div class="xp-grid">${CA.map((x,i)=>{const f=de(x[0]);return f?fila(f,"",i):""}).join("")}</div>`;return}
    const L=buscar(q);res.innerHTML=L.length?`<div class="xp-grid">${L.map((x,i)=>fila(x.f,x.por,i)).join("")}</div>`:`<p class="xp-no"><b>No encontramos «${esc(q)}».</b> Revisa cómo está escrito. Si es una ciudad, busca su país.</p>`};
  const pick=b=>{const n=b.dataset.n,t=ya.includes(normC(n));cerrar();(t?o.yaElegir:o.elegir)(n)};
  el.addEventListener("click",e=>{if(e.target===el||e.target.closest(".xp-x")){cerrar();return}const b=e.target.closest(".xp-op");if(b&&!b.disabled)pick(b)});
  inp.addEventListener("input",pinta);
  const key=e=>{if(e.key==="Escape"){e.stopPropagation();cerrar();return}
    const F=[...el.querySelectorAll("button:not([disabled]),input")];
    if(e.key==="Tab"){const a=F.indexOf(document.activeElement);if(e.shiftKey&&a<=0){e.preventDefault();F[F.length-1].focus()}else if(!e.shiftKey&&a===F.length-1){e.preventDefault();F[0].focus()}return}
    const O=[...res.querySelectorAll(".xp-op:not([disabled])")];
    if(e.key==="Enter"&&document.activeElement===inp){e.preventDefault();if(inp.value.trim()&&O[0])pick(O[0]);return}
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){const a=O.indexOf(document.activeElement);if(a<0&&e.key==="ArrowUp")return;e.preventDefault();const n=e.key==="ArrowDown"?O[Math.min(O.length-1,a+1)]:a===0?inp:O[a-1];if(n)n.focus()}};
  ov={el,key,antes:document.activeElement};document.addEventListener("keydown",key,true);pinta();document.body.appendChild(el);siluetas();requestAnimationFrame(()=>{el.classList.add("on");inp.focus()})}

/* ---------- lo que ya se investigó de un país ---------- */
const L=x=>Array.isArray(x)?x:[];
const cut=(s,n)=>{s=String(s||"");return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,"")+"…":s};
const est=(c,p,t)=>c&&c.id===S.cid?(S.research||[]).filter(r=>r.task===t&&r.data&&normC(r.country)===normC(p)).sort((a,b)=>(b.at||0)-(a.at||0))[0]||null:null;
const rivales=(c,p)=>{const r=est(c,p,"competencia");return r?L(r.data.competidores).map(k=>k.nombre).filter(Boolean):[]};
window.BLPais={iso:x=>(de(x)||{}).iso||"",nombre:x=>(de(x)||{}).n||"",fila:x=>{const f=de(x);return f?[f.n,bandera(f.iso),f.iso]:undefined},bandera,buscar:q=>buscar(q).map(x=>x.f.n),abrir,cerrar,rivales};

const ver=(c,p)=>{try{localStorage.setItem("bl-xctry-"+c.id,p)}catch(e){}if(!XP_VIEWS.includes(S.view))S.view="comp";render();window.scrollTo({top:0})};
const guarda=(c,patch,ok)=>write(()=>S.db.doc("clients/"+c.id).update({...patch,updatedAt:Date.now()}),ok).then(r=>{if(r)Object.assign(c,patch);return r});
A.xpOpen=()=>{const c=client();if(!c)return;const mios=ctryList(c);
  abrir({titulo:"¿Qué país quieres investigar?",sub:"Cualquiera del mundo. Queda en tu lista y lo investigas cuando quieras.",ya:mios.concat(xpList(c)),
    yaElegir:n=>{const x=xpList(c).find(y=>normC(y)===normC(n));if(x)ver(c,x);else{try{localStorage.removeItem("bl-xctry-"+c.id);localStorage.setItem("bl-ctry-"+c.id,mios.find(y=>normC(y)===normC(n))||n)}catch(e){}render()}},
    elegir:async n=>{if(await guarda(c,{explore:xpList(c).concat(n)},n+" ya está en los países que exploras"))ver(c,n)}})};
A.xpQuita=async b=>{const c=client(),p=b.dataset.v;if(!c)return;if(await guarda(c,{explore:xpList(c).filter(x=>normC(x)!==normC(p))},p+" salió de tu lista. Lo investigado queda guardado.")){S.xpSi=null;try{localStorage.removeItem("bl-xctry-"+c.id)}catch(e){}render()}};
A.xpSi=b=>{S.xpSi=b.dataset.v||null;render()};
A.xpMio=async b=>{const c=client(),p=b.dataset.v;if(!c)return;const nl=ctryList(c).concat(p);
  if(await guarda(c,{countries:nl,country:nl[0],explore:xpList(c).filter(x=>normC(x)!==normC(p))},p+" ya es uno de tus países")){S.xpSi=null;try{localStorage.removeItem("bl-xctry-"+c.id);localStorage.setItem("bl-ctry-"+c.id,p)}catch(e){}render()}};
A.xpTab=b=>{(S.xpT||(S.xpT={}))[S.view]=b.dataset.v;render()};
A.xpK=b=>{S.xpKi={p:b.dataset.p,i:+b.dataset.i};render()};

/* Dos estudios seguidos: competencia y mercado. La marca y el país quedan fijos desde el inicio: si la persona
   cambia de pantalla o de marca mientras corre, el resultado se guarda donde se pidió. */
const PASOS=[["competencia","Quién compite ahí"],["mercado","Qué se mueve, qué busca la gente y qué reglas hay"]];
A.xpGo=async()=>{const c=client(),p=c&&xpAct(c);if(!c||!p||!window.BL_FN||(S.xpRun&&S.xpRun.on))return;
  const cid=c.id,C=S.db.collection("clients/"+cid+"/research"),R=S.xpRun={on:true,cid,p,t:PASOS[0][0],ok:[],err:null};render();let e0=null;
  for(const [t] of PASOS){R.t=t;render();
    try{const d=await window.BL_FN("bl-research",{cid,task:t,brand:c.name,country:p,industry:c.industry||"",website:c.website||""});
      if(!d||!d.data)throw {message:"sin resultados"};
      if(!await write(()=>C.add({task:t,country:p,data:d.data,fuentes:d.fuentes||[],model:d.model||"",deep:false,usd:d.usd||null,at:Date.now(),createdBy:myId()})))break;
      R.ok.push(t)}
    catch(e){e0=e;if(e&&["paused","rate_limited","sin_clave"].includes(e.code))break}}
  R.on=false;if(e0){const adm=ofAdm();R.err=e0.code==="paused"?pauseMsg():e0.code==="rate_limited"?"Llegaste al límite de investigaciones de hoy. Mañana puedes seguir.":(R.ok.length?"Una parte no se pudo traer. ":"No se pudo investigar ahora. ")+"Intenta de nuevo en unos minutos."+(adm&&(e0.message||e0.code)?" (Solo tú lo ves: "+(e0.message||e0.code)+")":"")}
  else toast(p+" ya está investigado");render()};
try{SPEND_ACTS.add("xpGo")}catch(e){}

/* ---------- la página de un país que se explora ----------
   Lu, 27 dic: «se podría mejorar visualmente». Un tablero con el lenguaje de Métricas por red: el país de verdad, los números
   grandes que abren cada parte, y cada parte con su forma (órbita, línea, buscador…) en vez de tarjetas iguales. */
const I=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const TABS=[["comp","Competidores","#ff7a1a","Quién compite ahí",I('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8.5"/><circle cx="18" cy="6" r="1.6" fill="currentColor"/>')],
  ["tend","Tendencias","#8d7dff","Qué se mueve en tu sector",I('<path d="M3.5 17l5.5-6 4 3.5 7-8"/><path d="M15.5 6.5H20V11"/>')],
  ["opor","Oportunidades","#35d48a","Por dónde entrar",I('<path d="M12 3.5l2.4 5.6 6.1.5-4.6 4 1.4 6L12 16.4 6.7 19.6l1.4-6-4.6-4 6.1-.5z"/>')],
  ["busca","Qué busca la gente","#35b6ff","Sus preguntas de verdad",I('<circle cx="10.8" cy="10.8" r="6.3"/><path d="M20 20l-4.6-4.6"/>')],
  ["datos","Datos y reglas","#ffc24a","Lo que hay que saber",I('<path d="M12 3.5l7.5 2.8v5.2c0 4.4-3 7.6-7.5 9-4.500-1.400-7.500-4.600-7.500-9V6.300z"/><path d="M8.800 12l2.300 2.300 4.200-4.500"/>')]];
const flecha=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const url=u=>/^https?:\/\//i.test(String(u||""))?String(u):"";
const dom=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return "Fuente"}};
const fuentes=f=>{const F=[...new Set(L(f).map(url).filter(Boolean))].slice(0,2);return F.length?`<footer class="xp-fu">${F.map(u=>`<a class="cl-link" href="${esc(u)}" target="_blank" rel="noopener">${esc(cut(dom(u),28))}${flecha}</a>`).join("")}</footer>`:`<footer class="xp-fu"><span class="hint">Sin fuente publicada</span></footer>`};
const carta=(t,x,f,extra="")=>`<article class="tr-card mk-fade">${extra}<h3>${esc(t)}</h3>${x?`<p class="tr-sum">${esc(cut(x,240))}</p>`:""}${fuentes(f)}</article>`;
const vacio=(b,x)=>`<div class="xp-vac"><b>${esc(b)}</b><span>${x||"Brandloop solo muestra lo que tiene fuente. Puedes volver a investigar más adelante."}</span></div>`;
const letras=n=>String(n||"").replace(/\(.*?\)/g,"").split(/[\s·,.-]+/).filter(w=>w&&!/^(de|del|la|las|el|los|y|e|the|of|and)$/i.test(w)).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"·";
/* competidores en órbita: adentro los directos, afuera los indirectos. Es la clasificación de la investigación, no una medida */
function orbita(c,p,K){const T=K.map((k,i)=>({k,i,d:k.tipo==="directa"})),sel=S.xpKi&&S.xpKi.p===p&&T[S.xpKi.i]?S.xpKi.i:0,D=T.filter(t=>t.d),N=T.filter(t=>!t.d);
  const pone=(A,r,g)=>A.map((t,j)=>{const a=(120+g+(j+.5)*(300/A.length))*Math.PI/180;return `<button type="button" class="xp-nd ${t.d?"d":""} ${A.length>7?"ch":""}" id="xpn-${t.i}" data-act="xpK" data-p="${esc(p)}" data-i="${t.i}" aria-pressed="${t.i===sel}" aria-label="${esc(t.k.nombre)}" title="${esc(t.k.nombre)}" style="left:${(50+r*Math.cos(a)).toFixed(1)}%;top:${(50+r*Math.sin(a)).toFixed(1)}%;--i:${t.i}">${esc(letras(t.k.nombre))}</button>`}).join("");
  const lg=typeof logoFor==="function"?logoFor(c,true):null,av=lg?`<img src="${esc(lg.url)}" alt="${esc(c.name)}" ${lg.f?`style="filter:${lg.f}"`:""}>`:`<b>${esc(letras(c.name))}</b>`;
  return `<div class="xp-comp"><div class="xp-orb"><span class="xp-an a1"></span><span class="xp-an a2"></span><span class="xp-yo">${av}</span>${D.length?`<em class="xp-et e1">Directa</em>`:""}${N.length?`<em class="xp-et e2">Indirecta</em>`:""}${pone(D,26,0)}${pone(N,43,D.length?18:0)}</div>
  <div class="xp-lis">${T.map(({k,i,d})=>`<article class="${i===sel?"on":""}"><button type="button" id="xpk-${i}" data-act="xpK" data-p="${esc(p)}" data-i="${i}" aria-expanded="${i===sel}"><i class="${d?"d":""}">${esc(letras(k.nombre))}</i><b>${esc(k.nombre)}</b><span>${d?"Directa":"Indirecta"}</span></button>${i===sel?`<div class="xp-de">${L(k.que_vende).length?`<div class="xp-ch">${L(k.que_vende).slice(0,5).map(v=>`<span>${esc(cut(v,60))}</span>`).join("")}</div>`:""}${k.diferencia?`<p>${esc(cut(k.diferencia,220))}</p>`:""}${fuentes([k.sitio].concat(L(k.fuente)))}</div>`:""}</article>`).join("")}</div></div>`}
function cuerpo(t,c,p,K,M){const falta=x=>vacio(x,"Toca «Volver a investigar» para traerlo.");
  if(t==="comp"){if(!K)return falta("Falta el estudio de la competencia en "+p);return L(K.data.competidores).length?orbita(c,p,L(K.data.competidores)):vacio("No aparecieron competidores en "+p)}
  if(t==="opor"){if(!K)return falta("Faltan las oportunidades en "+p);const O=L(K.data.oportunidades);
    return O.length?`<ol class="xp-ops1">${O.map((o,i)=>`<li style="--i:${i}"><span class="n">${i+1}</span><h3>${esc(o.idea)}</h3>${o.por_que?`<p>${esc(cut(o.por_que,240))}</p>`:""}${fuentes(o.fuente)}</li>`).join("")}</ol>`:vacio("No aparecieron oportunidades con respaldo en "+p)}
  if(!M)return falta("Falta el estudio del mercado en "+p);const d=M.data;
  if(t==="tend"){const X=L(d.tendencias);return X.length?`<ol class="xp-lin">${X.map((x,i)=>`<li style="--i:${i}"><i></i><div><h3>${esc(x.tendencia)}</h3>${x.evidencia?`<p>${esc(cut(x.evidencia,240))}</p>`:""}${fuentes(x.fuente)}</div></li>`).join("")}</ol>`:vacio("No aparecieron tendencias en "+p)}
  if(t==="busca"){const X=L(d.que_busca_la_gente),lupa=TABS[3][4];return X.length?`<div class="xp-bus"><div class="q">${lupa}<b>${esc(X[0].pregunta)}</b>${fuentes(X[0].fuente)}</div>${X.length>1?`<ul>${X.slice(1).map((x,i)=>`<li style="--i:${i}">${lupa}<span>${esc(x.pregunta)}</span>${fuentes(x.fuente)}</li>`).join("")}</ul>`:""}</div>`:vacio("No apareció qué busca la gente en "+p)}
  const A=L(d.datos),B=L(d.regulacion),tr=(X,h,k)=>X.length?`<div class="xp-col ${k}"><h3>${h}</h3><ul>${X.map((x,i)=>`<li style="--i:${i}">${k==="r"?TABS[4][4]:"<i></i>"}<div><p>${esc(x.dato||x.punto)}</p>${x.dato?`<small>${x.fecha?"Dato de "+esc(x.fecha):"Sin fecha publicada"}</small>`:""}${fuentes(x.fuente)}</div></li>`).join("")}</ul></div>`:"";
  return (d.resumen?`<p class="xp-res0">${esc(d.resumen)}</p>`:"")+(A.length||B.length?`<div class="xp-dos">${tr(A,"Datos","d")}${tr(B,"Reglas del país","r")}</div>`:vacio("No aparecieron datos ni reglas de "+p))}
/* en el celular los números se deslizan: el que está abierto queda a la vista */
const aLaVista=()=>{const t=document.querySelector(".xp-tiles"),a=t&&t.querySelector("[aria-selected=true]");if(!a||t.scrollWidth<=t.clientWidth)return;const x=a.getBoundingClientRect(),y=t.getBoundingClientRect();t.scrollLeft+=x.left-y.left-(y.width-x.width)/2};
/* solo se anima lo que la persona acaba de abrir; si la app se redibuja sola, nada vuelve a aparecer */
let visto="";const nuevo=k=>k!==visto&&(visto=k,true);
function pagina(c,p){if(typeof requestAnimationFrame==="function")requestAnimationFrame(aLaVista);const K=est(c,p,"competencia"),M=est(c,p,"mercado"),hay=K||M,R=S.xpRun&&S.xpRun.cid===c.id&&normC(S.xpRun.p)===normC(p)?S.xpRun:null,otro=S.xpRun&&S.xpRun.on&&!R,adm=ofAdm(),run=R&&R.on;
  const esc_=/^esc/.test(S.view),iso=BLPais.iso(p),op=K?L(K.data.oportunidades):[],at=Math.max(K?K.at||0:0,M?M.at||0:0);siluetas();
  const nF=new Set([K,M].filter(Boolean).flatMap(r=>L(r.fuentes).map(f=>f&&f.url))).size,m=M?M.data:{};
  const num={comp:K?L(K.data.competidores).length:null,opor:K?op.length:null,tend:M?L(m.tendencias).length:null,busca:M?L(m.que_busca_la_gente).length:null,datos:M?L(m.datos).length+L(m.regulacion).length:null};
  const boton=S.canWrite?`<div class="xp-go"><button class="btn accent lg" data-act="xpGo" ${run||otro?"disabled":""}>${run?'<span class="spin"></span> Investigando '+esc(p)+"…":ic("spark")+" "+(hay?"Volver a investigar":"Investigar "+esc(p))}</button>${run?"":`<span>${otro?"Espera a que termine "+esc(S.xpRun.p)+".":adm?"Cuesta cerca de 2 centavos de dólar. Solo tú ves esto.":"Tarda un par de minutos."}</span>`}</div>`:"";
  const medio=run?`<ol class="xp-pasos" role="status">${PASOS.map(([t,n])=>`<li class="${R.ok.includes(t)?"ok":R.t===t?"on":""}"><i></i>${esc(n)}</li>`).join("")}</ol>`:op.length?`<button type="button" class="xp-uno" data-act="xpTab" data-v="opor"><small>La primera oportunidad que encontró</small><b>${esc(cut(op[0].idea,120))}</b></button>`:"";
  const sub=(esc_?`La escucha sigue a ${esc(c.name)} solo en los países donde vende. `:"")+(hay?`Investigado el ${esc(fmtTs(at))}, con ${nF} ${nF===1?"fuente":"fuentes"}.`:`${esc(c.name)} aún no vende aquí. Mira el mercado antes de decidir.`);
  const on=(S.xpT||{})[S.view]||(S.view==="trends"?"tend":"comp"),act=TABS.find(t=>t[0]===on)||TABS[0];
  const fichas=hay?`<div class="xp-tiles" role="tablist" aria-label="Lo que se investigó">${TABS.map(([k,l,h,,i])=>`<button type="button" role="tab" id="xpt-${k}" data-act="xpTab" data-v="${k}" aria-selected="${on===k}" style="--hue:${h}">${i}<span>${l}</span><b>${num[k]==null?"–":num[k]}</b></button>`).join("")}</div>`
    :`<div class="xp-tiles no">${TABS.map(([,l,h,x,i])=>`<div style="--hue:${h}">${i}<span>${l}</span><small>${x}</small></div>`).join("")}</div>`;
  const noE=[K,M].filter(Boolean).flatMap(r=>L(r.data.no_encontrado)).filter(Boolean);
  const si=S.xpSi&&normC(S.xpSi)===normC(p);
  const pie=S.canWrite&&!run?`<section class="xp-pie">${si?`<div><b>¿Pasar ${esc(p)} a tus países?</b><p>Desde ese momento Brandloop lo mide solo cada 15 días, y los textos y el plan lo toman en cuenta.${adm?" Medirlo en las cuatro IA cuesta cerca de US$1 cada vez.":""}</p></div><div class="mk-row"><button class="btn ink" data-act="xpMio" data-v="${esc(p)}">Sí, ya vendemos ahí</button><button class="btn" data-act="xpSi" data-v="">Todavía no</button></div>`
    :`<div><b>¿${esc(c.name)} ya vende en ${esc(p)}?</b><p>Mientras lo exploras, nada corre solo.</p></div><div class="mk-row"><button class="btn" data-act="xpSi" data-v="${esc(p)}">Pasarlo a mis países</button><button class="btn ghost" data-act="xpQuita" data-v="${esc(p)}">Quitar de la lista</button></div>`}</section>`:"";
  return `<div class="mk xp-pg"><section class="xp-bd ${run?"run":""}" style="--hue:${hay?act[2]:"#ff7a1a"}"><div class="xp-top"><div class="xp-tx"><div><h1>Mercado en ${esc(p)}</h1><p class="sub">${sub}</p></div>${medio}${boton}</div><div class="xp-map" data-iso="${esc(iso)}">${mapa(iso)}</div></div>${fichas}${hay?`<div class="xp-cu ${nuevo([c.id,p,on,S.xpKi&&S.xpKi.p===p?S.xpKi.i:""].join())?"nu":""}" role="tabpanel" aria-labelledby="xpt-${on}">${cuerpo(on,c,p,K,M)}</div>`:""}</section>${R&&R.err?errLine(R.err):""}${noE.length?`<details class="mk-more"><summary>Lo que no encontró</summary><ul class="xp-no0">${noE.slice(0,8).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`:""}${pie}</div>`}
/* Visibilidad en IA de un país que se explora y no se ha medido: dice qué falta, no que se está midiendo */
window.xpIa=function(c,prompts){const p=geoCtry(c),adm=ofAdm(),n=Math.min(12,prompts.length);
  return `<section class="xp-pie xp-ia mk-fade"><div><b>Todavía no les hemos preguntado a las IA por ${esc(c.name)} en ${esc(p)}</b><p>${n?`Hay ${n} ${n===1?"pregunta lista":"preguntas listas"}. Toca «Medir en las IA ahora» y aparece a quién recomiendan.`:"Escribe abajo las preguntas que haría un cliente de ese país, guárdalas y toca «Medir en las IA ahora»."}${adm?` Medir ${n||6} preguntas cuesta cerca de US$${((n||6)*3*.17).toFixed(0)}. Solo tú ves esto.`:""}</p></div></section>`};
if(typeof bodyView==="function"){const _b=bodyView;bodyView=function(c){const p=c&&S.view!=="geo"?xpAct(c):null;return p?pagina(c,p):_b(c)}}
/* Oportunidades de negocio: las que salieron de los países que se exploran */
if(typeof viewInnovation==="function"){const _i=viewInnovation;viewInnovation=function(c){const h=_i(c),X=xpList(c).map(p=>[p,est(c,p,"competencia")]).filter(x=>x[1]&&L(x[1].data.oportunidades).length);if(!X.length)return h;
  return h+`<section class="mk mk-blk xp-ops"><div class="mk-bh"><h2>En países que exploras</h2><p>Lo que encontró la investigación de cada país, con su fuente.</p></div><div class="tr-grid">${X.flatMap(([p,r])=>L(r.data.oportunidades).slice(0,3).map(o=>carta(o.idea,o.por_que,o.fuente,`<header class="tr-h"><span class="ct-pill">${(BLPais.fila(p)||[0,"📍"])[1]} ${esc(p)}</span></header>`))).join("")}</div></section>`}}

document.head.insertAdjacentHTML("beforeend",`<style id="xp-css">
.xp-ov{position:fixed;inset:0;z-index:900;display:grid;place-items:center;padding:20px;background:rgba(7,9,13,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .2s ease}
.xp-ov.on{opacity:1}
.xp-box{width:min(640px,100%);max-height:min(680px,calc(100dvh - 40px));display:flex;flex-direction:column;gap:18px;padding:26px;border-radius:28px;background:var(--panel);color:var(--fg);box-shadow:0 30px 80px rgba(0,0,0,.35);transform:translateY(16px);transition:transform .32s cubic-bezier(.23,1,.32,1);overflow:hidden}
.xp-ov.on .xp-box{transform:none}
.xp-box header{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}.xp-box h2{margin:0;font:700 24px/1.2 var(--display);letter-spacing:-.01em}.xp-box header p{margin:6px 0 0;color:var(--muted);font-size:14.5px;line-height:1.45}
.xp-x{flex:none;width:40px;height:40px;border:0;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--fg) 7%,transparent);color:inherit;cursor:pointer}.xp-x svg{width:18px;height:18px}.xp-x:hover{background:color-mix(in srgb,var(--fg) 13%,transparent)}
.xp-in{display:flex;align-items:center;gap:12px;padding:0 18px;height:56px;border-radius:18px;border:1.5px solid var(--line);background:color-mix(in srgb,var(--fg) 3%,transparent);transition:border-color .2s}.xp-in:focus-within{border-color:var(--accent)}.xp-in svg{width:20px;height:20px;flex:none;opacity:.55}
.xp-in input{flex:1;min-width:0;height:100%;border:0!important;background:none!important;box-shadow:none!important;outline:0!important;padding:0!important;font:500 17px/1.2 inherit;font-family:inherit;color:inherit}
.xp-res{display:flex;flex-direction:column;gap:10px;overflow:auto;min-height:0;margin:0 -6px;padding:0 6px 4px}.xp-cap{font-size:12.5px;font-weight:600;color:var(--muted)}
.xp-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.xp-op{display:flex;align-items:center;gap:12px;min-width:0;padding:11px 14px;border-radius:16px;border:1px solid var(--line);background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .18s,border-color .18s,transform .18s;animation:xpin .32s calc(var(--i)*22ms) cubic-bezier(.23,1,.32,1) both}
@keyframes xpin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.xp-go .btn:disabled{opacity:.85}
.xp-op:hover:not(:disabled),.xp-op:focus-visible{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,transparent)}.xp-op:disabled{opacity:.5;cursor:default}
.xp-fl{font-size:24px;line-height:1;flex:none}.xp-nm{display:flex;flex-direction:column;min-width:0;flex:1}.xp-nm b{font-size:15px;line-height:1.25;overflow-wrap:anywhere}.xp-nm small{font-size:12.5px;color:var(--muted)}.xp-ya{font-size:12px;font-weight:600;color:var(--muted);flex:none}
.xp-no{margin:0;padding:22px;border-radius:16px;background:color-mix(in srgb,var(--fg) 4%,transparent);color:var(--muted);font-size:14.5px;line-height:1.5}.xp-no b{color:var(--fg)}
.xp-pg{gap:26px}.xp-go{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.xp-go>span{font-size:13.5px;color:#aab1bd}
.xp-pasos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}.xp-pasos li{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.04);color:#8d94a1;font-size:15px}.xp-pasos i{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.22);flex:none}.xp-pasos .on{color:#fff}.xp-pasos .on i{border-color:#ff7a1a;border-right-color:transparent;animation:xpgira .9s linear infinite}.xp-pasos .ok{color:#fff}.xp-pasos .ok i{border-color:#3ddc84;background:#3ddc84}
@keyframes xpgira{to{transform:rotate(360deg)}}
.xp-fu{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:auto;padding-top:2px}.xp-fu .cl-link{max-width:100%;overflow:hidden}
.xp-res0{margin:0 0 20px;max-width:72ch;font-size:16px;line-height:1.55;color:#d3d8e0}.xp-no0{margin:10px 0 0;padding-left:20px;color:var(--muted);font-size:14px;line-height:1.55}
.xp-pie{display:flex;justify-content:space-between;align-items:center;gap:16px 28px;flex-wrap:wrap;padding:20px 24px;border-radius:22px;border:1px solid var(--line);background:var(--panel)}.xp-pie>div:first-child{flex:1 1 300px;min-width:0}.xp-pie b{font-size:16px}.xp-pie p{margin:4px 0 0;color:var(--muted);font-size:14px;line-height:1.5;max-width:70ch}
.xp-ops{margin-top:28px}
/* tablero del país */
.xp-bd{--t:#eef0f4;--m:#a3abb8;--ln:rgba(255,255,255,.09);position:relative;isolation:isolate;overflow:hidden;min-width:0;border-radius:30px;background:#07090d;color:var(--t);padding:34px 34px 30px;display:flex;flex-direction:column;gap:26px;border:1px solid rgba(255,255,255,.07);box-shadow:0 24px 60px rgba(0,0,0,.22)}
.xp-bd::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(48% 420px at 82% 150px,rgba(255,122,26,.26),transparent 72%),radial-gradient(60% 380px at 10% 100%,color-mix(in srgb,var(--hue) 20%,transparent),transparent 72%),linear-gradient(rgba(255,255,255,.026) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.026) 1px,transparent 1px) 0 0/26px 100%}
.xp-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:34px;align-items:center;min-height:318px}
.xp-tx{display:flex;flex-direction:column;gap:22px;min-width:0;align-items:flex-start}
.xp-tx h1{margin:0;font:700 clamp(32px,3.7vw,52px)/1.04 var(--display);letter-spacing:-.025em;color:#fff;text-wrap:balance;overflow-wrap:break-word}.xp-tx .sub{margin:12px 0 0;color:var(--m);font-size:15.5px;line-height:1.5;max-width:46ch}
.xp-uno{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:5px;max-width:100%;padding:2px 0 2px 18px;border-left:3px solid #35d48a;transition:border-color .2s}.xp-uno small{font-size:13.5px;color:var(--m)}.xp-uno b{font:600 20px/1.28 var(--display);color:#fff;letter-spacing:-.01em}.xp-uno:hover b{color:#8ff0c1}.xp-uno:focus-visible{outline:2px solid #35d48a;outline-offset:6px;border-radius:4px}
.xp-go{display:flex;align-items:center;gap:12px 16px;flex-wrap:wrap}.xp-go>span{font-size:13.5px;color:var(--m)}
.xp-map{display:grid;place-items:center;min-width:0;height:318px;padding:22px 26px;box-sizing:border-box;container-type:size}
.xp-geo{position:relative;aspect-ratio:var(--r);width:min(100cqw,calc(100cqh*var(--r)))}.xp-geo svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 22px rgba(255,122,26,.42))}
.xp-geo .f{fill:rgba(255,122,26,.13)}.xp-geo .l{fill:none;stroke:#ff9040;stroke-width:1.7;stroke-linejoin:round;vector-effect:non-scaling-stroke}.xp-geo .s{opacity:0}
.xp-geo.sin{aspect-ratio:1;height:min(200px,100cqh);width:auto;border-radius:50%;display:grid;place-items:center;font-size:76px;background:rgba(255,122,26,.1);box-shadow:0 0 0 1px rgba(255,144,64,.5),0 0 60px rgba(255,122,26,.3)}
.xp-geo.nu .p{animation:xpfade 900ms 500ms ease-out both}.xp-geo.nu .f{animation:xpfade 900ms 200ms ease-out both}.xp-geo.nu .xp-ciu{animation:xpfade 500ms calc(1100ms + var(--i)*140ms) ease-out both}.xp-geo.nu svg{animation:xpmapa 1100ms cubic-bezier(.23,1,.32,1) both}
@keyframes xpfade{from{opacity:0}}@keyframes xpmapa{from{opacity:0;transform:scale(.9);filter:blur(10px) drop-shadow(0 0 22px rgba(255,122,26,.42))}}
.xp-ciu{position:absolute;display:flex;align-items:center;gap:8px;height:20px;margin:-10px 0 0 -5px;font:600 13px/1 var(--body);color:#fff;white-space:nowrap;text-shadow:0 0 5px #07090d,0 0 8px #07090d,0 1px 3px #07090d}.xp-ciu.iz{flex-direction:row-reverse;transform:translateX(calc(-100% + 10px))}
.xp-ciu i{flex:none;width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px rgba(255,122,26,.4),0 0 16px 3px #ff7a1a}
.xp-bd.run .xp-geo .s{opacity:1;animation:xpscan 2.2s cubic-bezier(.45,0,.55,1) infinite}@keyframes xpscan{from{transform:translateX(calc(var(--w)*-.4))}to{transform:translateX(var(--w))}}
.xp-tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.xp-tiles>*{all:unset;box-sizing:border-box;position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px 8px;align-items:start;align-content:space-between;min-width:0;padding:16px 18px;border-radius:20px;background:rgba(255,255,255,.035);box-shadow:inset 0 0 0 1px var(--ln);transition:background .2s,box-shadow .25s,transform .2s}
.xp-tiles>button{cursor:pointer}.xp-tiles span{font-size:14px;font-weight:600;line-height:1.25;color:#c9cfd8;order:1;grid-column:1/-1;min-height:2.5em}.xp-tiles svg{width:24px;height:24px;color:var(--hue);order:3;align-self:end;margin-bottom:3px}.xp-tiles b{order:2;align-self:end;font:700 38px/1 var(--display);letter-spacing:-.03em;color:#fff;font-variant-numeric:tabular-nums}.xp-tiles.no span{min-height:0}.xp-tiles.no svg{order:0;grid-column:1/-1;margin:0}.xp-tiles.no>*{gap:8px;align-content:start}.xp-tiles small{order:3;grid-column:1/-1;font-size:13.5px;line-height:1.4;color:var(--m)}
.xp-tiles>button:hover{background:rgba(255,255,255,.07)}.xp-tiles>button:active{transform:scale(.98)}.xp-tiles>button:focus-visible{outline:2px solid var(--hue);outline-offset:3px}
.xp-tiles>[aria-selected=true]{background:color-mix(in srgb,var(--hue) 17%,#0b0e14);box-shadow:inset 0 0 0 1.5px var(--hue),0 12px 34px -12px color-mix(in srgb,var(--hue) 70%,transparent)}.xp-tiles>[aria-selected=true] span{color:#fff}
.xp-cu{min-width:0}.xp-bd .xp-fu{margin:0;padding:0}.xp-bd .cl-link{color:color-mix(in srgb,var(--hue) 62%,#fff);font-size:13.5px;min-height:28px;display:inline-flex;align-items:center;gap:5px}.xp-bd .hint{color:var(--m);font-size:13px}
.xp-vac{display:grid;gap:6px;justify-items:center;text-align:center;padding:44px 20px;border-radius:20px;background:rgba(255,255,255,.035)}.xp-vac b{font-size:17px;color:#fff}.xp-vac span{color:var(--m);font-size:14.5px;max-width:52ch;line-height:1.5}
/* competidores en órbita */
.xp-comp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:34px;align-items:center}
.xp-orb{position:relative;width:min(100%,420px);aspect-ratio:1;justify-self:center}
.xp-an{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}.xp-an.a1{inset:24%;background:radial-gradient(circle,rgba(255,122,26,.24),rgba(255,122,26,.05) 72%);box-shadow:inset 0 0 0 1.5px rgba(255,144,64,.55),0 0 44px rgba(255,122,26,.16)}.xp-an.a2{inset:7%}
.xp-yo{position:absolute;left:50%;top:50%;width:26%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;display:grid;place-items:center;overflow:hidden;background:#12161e;box-shadow:0 0 0 1px rgba(255,255,255,.18),0 0 30px rgba(255,122,26,.35);color:#fff}.xp-yo img{width:76%;height:60%;object-fit:contain}.xp-yo b{font:700 20px/1 var(--display)}
.xp-et{position:absolute;left:50%;transform:translate(-50%,-50%);padding:4px 10px;border-radius:99px;background:#0b0e14;font:600 12.5px/1.2 var(--body);font-style:normal;color:var(--m)}.xp-et.e1{top:76%;color:#ffb27a}.xp-et.e2{top:93%}
.xp-nd{all:unset;box-sizing:border-box;cursor:pointer;position:absolute;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;display:grid;place-items:center;font:700 15px/1 var(--display);color:#e6e9ee;background:#1c212b;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2),0 8px 20px rgba(0,0,0,.45);transition:transform .25s cubic-bezier(.23,1,.32,1),box-shadow .25s,background .2s}.xp-nd.d{background:#5a2a0b;color:#ffe3cd;box-shadow:inset 0 0 0 1.5px #ff9040,0 8px 20px rgba(0,0,0,.45)}.xp-nd.ch{width:44px;height:44px;margin:-22px 0 0 -22px;font-size:13px}
.xp-nd:hover{transform:scale(1.1)}.xp-nd[aria-pressed=true]{background:#ff7a1a;color:#1a0d04;transform:scale(1.16);box-shadow:0 0 0 5px rgba(255,122,26,.26),0 0 34px rgba(255,122,26,.7)}.xp-nd:focus-visible{outline:2px solid #fff;outline-offset:4px}
.xp-lis{display:flex;flex-direction:column;gap:6px;min-width:0}.xp-lis article{border-radius:18px;transition:background .2s}.xp-lis article.on{background:rgba(255,255,255,.055);box-shadow:inset 0 0 0 1px var(--ln)}
.xp-lis article>button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;align-items:center;gap:12px;padding:10px 16px 10px 12px;min-height:56px;border-radius:18px}.xp-lis article:not(.on)>button:hover{background:rgba(255,255,255,.04)}.xp-lis article>button:focus-visible{outline:2px solid var(--hue);outline-offset:-2px}
.xp-lis i{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font:700 12.5px/1 var(--display);font-style:normal;background:#1c212b;color:#e6e9ee;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}.xp-lis i.d{background:#5a2a0b;color:#ffe3cd;box-shadow:inset 0 0 0 1.5px #ff9040}.xp-lis b{flex:1;min-width:0;font-size:16px;line-height:1.3;color:#fff;overflow-wrap:anywhere}.xp-lis button>span{flex:none;font-size:13px;color:var(--m)}
.xp-de{padding:2px 18px 16px 60px;display:flex;flex-direction:column;gap:12px}.xp-cu.nu .xp-de{animation:xpin .32s cubic-bezier(.23,1,.32,1) both}.xp-de p{margin:0;font-size:15px;line-height:1.5;color:#d3d8e0}.xp-ch{display:flex;flex-wrap:wrap;gap:6px}.xp-ch span{padding:5px 11px;border-radius:99px;background:rgba(255,122,26,.15);color:#ffc79e;font-size:13px;line-height:1.3}
/* oportunidades, tendencias, búsquedas, datos */
.xp-ops1{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:14px}.xp-ops1 li{display:flex;flex-direction:column;gap:10px;min-width:0;padding:22px;border-radius:22px;background:linear-gradient(165deg,rgba(53,212,138,.17),rgba(53,212,138,.03) 62%);box-shadow:inset 0 0 0 1px rgba(53,212,138,.24)}.xp-cu.nu .xp-ops1 li{animation:xpin .42s calc(var(--i)*60ms) cubic-bezier(.23,1,.32,1) both}.xp-ops1 .n{font:700 54px/.9 var(--display);letter-spacing:-.04em;color:#35d48a}.xp-ops1 h3{margin:8px 0 0;font:650 19px/1.28 var(--display);color:#fff}.xp-ops1 p{margin:0;font-size:15px;line-height:1.5;color:#c3cad4}.xp-ops1 .xp-fu{margin-top:auto}
.xp-lin{list-style:none;margin:0;padding:6px 0 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:30px 0}.xp-lin li{position:relative;padding:34px 26px 0 0;min-width:0}.xp-cu.nu .xp-lin li{animation:xpin .42s calc(var(--i)*70ms) cubic-bezier(.23,1,.32,1) both}.xp-lin li::before{content:"";position:absolute;left:0;right:0;top:9px;height:2px;background:linear-gradient(90deg,#8d7dff,rgba(141,125,255,.35))}.xp-lin i{position:absolute;left:0;top:1px;width:18px;height:18px;border-radius:50%;background:#8d7dff;box-shadow:0 0 0 5px rgba(141,125,255,.22),0 0 24px #8d7dff}.xp-lin h3{margin:0;font:650 19px/1.3 var(--display);color:#fff}.xp-lin p{margin:8px 0 6px;font-size:15px;line-height:1.5;color:#c3cad4}
.xp-bus{max-width:820px;margin:0 auto;border-radius:28px;background:rgba(255,255,255,.045);box-shadow:inset 0 0 0 1px rgba(53,182,255,.4),0 20px 60px -20px rgba(53,182,255,.4);overflow:hidden}.xp-bus svg{flex:none}.xp-bus .q,.xp-bus li{display:flex;align-items:center;gap:14px;padding:14px 24px}.xp-bus .q{min-height:68px;box-sizing:border-box;border-bottom:1px solid rgba(53,182,255,.26);color:#35b6ff}.xp-bus .q>svg{width:24px;height:24px}.xp-bus .q b{flex:1;min-width:0;font:600 19px/1.35 var(--display);color:#fff}.xp-bus ul{list-style:none;margin:0;padding:8px 0}.xp-bus li{color:#7f8896}.xp-cu.nu .xp-bus li{animation:xpin .36s calc(var(--i)*60ms) cubic-bezier(.23,1,.32,1) both}.xp-bus li>svg{width:18px;height:18px;margin:0 3px}.xp-bus li>span{flex:1;min-width:0;font-size:16px;line-height:1.4;color:#dfe3e9}.xp-bus .xp-fu{flex:none;flex-wrap:nowrap}.xp-bus .xp-fu a:nth-child(n+2){display:none}.xp-bus .xp-fu svg{width:15px;height:15px;margin:0}
.xp-dos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px}.xp-col{min-width:0;padding:22px 24px;border-radius:22px;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px var(--ln)}.xp-col h3{margin:0 0 14px;font:650 18px/1.3 var(--display);color:#fff}.xp-col ul{list-style:none;margin:0;padding:0;display:grid;gap:18px}.xp-col li{display:flex;gap:14px;align-items:flex-start}.xp-col li>div{min-width:0}.xp-col li>i{flex:none;width:9px;height:9px;margin-top:7px;border-radius:50%;background:#ffc24a;box-shadow:0 0 14px #ffc24a}.xp-col li>svg{flex:none;width:22px;height:22px;color:#ffc24a}.xp-col p{margin:0;font-size:15.5px;line-height:1.45;color:#eef0f4}.xp-col small{display:block;margin-top:3px;font-size:13px;color:var(--m)}
.xp-mini{flex:none;width:46px;height:40px;display:grid;place-items:center;color:var(--fg);opacity:.2;transition:opacity .2s,color .2s}.xp-mini svg{width:100%;height:100%;fill:currentColor}.xp-op:hover .xp-mini,.xp-op:focus-visible .xp-mini{opacity:1;color:var(--accent)}
@media(max-width:1180px){.xp-top{grid-template-columns:1fr;gap:8px;min-height:0}.xp-map{height:230px;order:-1}.xp-comp{grid-template-columns:1fr;gap:22px}}
@media(max-width:900px){.xp-tiles{display:flex;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none;margin:0 -20px;padding:4px 20px}.xp-tiles::-webkit-scrollbar{display:none}.xp-tiles>*{flex:0 0 146px;scroll-snap-align:center}}
@media(max-width:640px){.xp-bd{padding:20px;border-radius:26px;gap:22px}.xp-map{height:180px;padding:14px 8px}.xp-ciu{font-size:12.5px}.xp-de{padding-left:18px}.xp-orb{width:min(100%,330px)}.xp-nd{width:46px;height:46px;margin:-23px 0 0 -23px;font-size:14px}.xp-bus .q,.xp-bus li{flex-wrap:wrap;padding:14px 18px;gap:6px 12px}.xp-bus .xp-fu{flex-basis:100%;padding-left:36px}.xp-tx .xp-go,.xp-tx .xp-go .btn{width:100%}}
/* aquí la ayuda se recoge en el margen de la página para no tapar las tarjetas */
body:has(.xp-pg) #loopi:not(.is-open):not(.lp-docked){right:3px!important;left:auto!important;top:auto!important;bottom:18px!important}
body:has(.xp-pg) #loopi:not(.is-open) :is(.lp-peek,.lp-say2,.lp-hello,.lp-dock>*){display:none!important}
body:has(.xp-pg) #loopi:not(.is-open) .lp-fab{width:36px;height:36px}
body:has(.xp-pg) #loopi:not(.is-open) .lp-dock{height:36px;padding:0}
body:has(.xp-pg) #loopi:not(.is-open) .lp-dock::after{content:"?";font:700 17px/1 var(--display);color:var(--fg)}
@media(max-width:720px){body:has(.xp-pg) #loopi:not(.is-open) .lp-fab{width:32px;height:32px}body:has(.xp-pg) #loopi:not(.is-open) .lp-dock{height:32px}}
@media(max-width:640px){.geo-q>.ph{flex-wrap:wrap}.geo-q>.ph .t{flex:1 1 100%}.xp-ov{padding:0;place-items:end center}.xp-box{border-radius:26px 26px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom));max-height:88dvh}.xp-grid{grid-template-columns:1fr}.xp-go .btn{width:100%}}
@media(prefers-reduced-motion:reduce){.xp-op,.xp-pasos i,.xp-geo,.xp-geo *,.xp-de,.xp-cu li{animation:none!important}.xp-box{transition:none}}
</style>`);
})();
