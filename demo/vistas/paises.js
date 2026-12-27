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

/* ---------- buscador ---------- */
let ov=null;
function cerrar(){if(!ov)return;const o=ov;ov=null;document.removeEventListener("keydown",o.key,true);o.el.classList.remove("on");setTimeout(()=>o.el.remove(),220);if(o.antes&&document.contains(o.antes))try{o.antes.focus({preventScroll:true})}catch(e){}}
function abrir(o){cerrar();const ya=(o.ya||[]).map(normC),el=document.createElement("div");el.className="xp-ov";
  el.innerHTML=`<div class="xp-box" role="dialog" aria-modal="true" aria-labelledby="xp-t"><header><div><h2 id="xp-t">${esc(o.titulo)}</h2><p>${esc(o.sub||"")}</p></div><button type="button" class="xp-x" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></header>
   <label class="xp-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4.2-4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="text" id="xp-q" autocomplete="off" spellcheck="false" placeholder="Escribe un país, por ejemplo Puerto Rico" aria-label="Buscar un país"></label>
   <div class="xp-res" aria-live="polite"></div></div>`;
  const res=el.querySelector(".xp-res"),inp=el.querySelector("input");
  const fila=(f,por,i)=>{const t=f.k.some(k=>ya.includes(k));return `<button type="button" class="xp-op" data-n="${esc(f.n)}" style="--i:${i}" ${t&&!o.yaElegir?"disabled":""}><span class="xp-fl" aria-hidden="true">${bandera(f.iso)}</span><span class="xp-nm"><b>${esc(f.n)}</b><small>${esc(por?por+" · "+f.reg:f.reg)}</small></span>${t?`<span class="xp-ya">Ya está</span>`:""}</button>`};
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
  ov={el,key,antes:document.activeElement};document.addEventListener("keydown",key,true);pinta();document.body.appendChild(el);requestAnimationFrame(()=>{el.classList.add("on");inp.focus()})}

/* ---------- lo que ya se investigó de un país ---------- */
const L=x=>Array.isArray(x)?x:[];
const cut=(s,n)=>{s=String(s||"");return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,"")+"…":s};
const {tbHero,tbRing}=window.MK_UI||{tbHero:o=>`<section class="panel"><h2>${o.title}</h2>${o.foot||""}</section>`,tbRing:()=>""};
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

/* ---------- la página de un país que se explora ---------- */
const TABS=[["comp","Competidores"],["tend","Tendencias"],["opor","Oportunidades"],["busca","Qué busca la gente"],["datos","Datos y reglas"]];
const flecha=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const url=u=>/^https?:\/\//i.test(String(u||""))?String(u):"";
const dom=u=>{try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return "Fuente"}};
const fuentes=f=>{const F=[...new Set(L(f).map(url).filter(Boolean))].slice(0,2);return F.length?`<footer class="xp-fu">${F.map(u=>`<a class="cl-link" href="${esc(u)}" target="_blank" rel="noopener">${esc(cut(dom(u),28))}${flecha}</a>`).join("")}</footer>`:`<footer class="xp-fu"><span class="hint">Sin fuente publicada</span></footer>`};
const carta=(t,x,f,extra="")=>`<article class="tr-card mk-fade">${extra}<h3>${esc(t)}</h3>${x?`<p class="tr-sum">${esc(cut(x,240))}</p>`:""}${fuentes(f)}</article>`;
const rejilla=(H,no)=>H.length?`<div class="tr-grid">${H.join("")}</div>`:`<div class="empty"><b>${esc(no)}</b><span>Brandloop solo muestra lo que tiene fuente. Puedes volver a investigar más adelante.</span></div>`;
function cuerpo(t,c,p,K,M){const falta=x=>`<div class="empty"><b>${esc(x)}</b><span>Toca «Volver a investigar» para traerlo.</span></div>`;
  if(t==="comp"){if(!K)return falta("Falta el estudio de la competencia en "+p);
    return rejilla(L(K.data.competidores).map(k=>`<article class="tr-card mk-fade"><header class="tr-h"><span class="ct-pill" ${k.tipo==="directa"?'style="--tc:var(--accent)"':""}>${k.tipo==="directa"?"Competencia directa":"Competencia indirecta"}</span></header><h3>${esc(k.nombre)}</h3>${L(k.que_vende).length?`<p class="tr-sum">${esc(cut(L(k.que_vende).join(" · "),170))}</p>`:""}${k.diferencia?`<div class="tr-b"><b>En qué se diferencia</b><span>${esc(cut(k.diferencia,200))}</span></div>`:""}${fuentes([k.sitio].concat(L(k.fuente)))}</article>`),"No aparecieron competidores en "+p)}
  if(t==="opor"){if(!K)return falta("Faltan las oportunidades en "+p);return rejilla(L(K.data.oportunidades).map(o=>carta(o.idea,o.por_que,o.fuente)),"No aparecieron oportunidades con respaldo en "+p)}
  if(!M)return falta("Falta el estudio del mercado en "+p);const d=M.data;
  if(t==="tend")return rejilla(L(d.tendencias).map(x=>carta(x.tendencia,x.evidencia,x.fuente)),"No aparecieron tendencias en "+p);
  if(t==="busca")return rejilla(L(d.que_busca_la_gente).map(x=>carta(x.pregunta,"",x.fuente)),"No apareció qué busca la gente en "+p);
  return rejilla(L(d.datos).map(x=>carta(x.dato,x.fecha?"Dato de "+x.fecha:"Sin fecha publicada",x.fuente)).concat(L(d.regulacion).map(x=>carta(x.punto,"",x.fuente,`<header class="tr-h"><span class="ct-pill">Regla</span></header>`))),"No aparecieron datos ni reglas de "+p)}
function pagina(c,p){const K=est(c,p,"competencia"),M=est(c,p,"mercado"),hay=K||M,R=S.xpRun&&S.xpRun.cid===c.id&&normC(S.xpRun.p)===normC(p)?S.xpRun:null,otro=S.xpRun&&S.xpRun.on&&!R,adm=ofAdm();
  const esc_=/^esc/.test(S.view),fl=(BLPais.fila(p)||[0,"📍"])[1];
  const comp=K?L(K.data.competidores):[],dir=comp.filter(k=>k.tipo==="directa").length,op=K?L(K.data.oportunidades):[],at=Math.max(K?K.at||0:0,M?M.at||0:0);
  const nF=new Set([K,M].filter(Boolean).flatMap(r=>L(r.fuentes).map(f=>f&&f.url))).size;
  const boton=S.canWrite?`<div class="xp-go"><button class="btn accent lg" data-act="xpGo" ${R&&R.on||otro?"disabled":""}>${R&&R.on?'<span class="spin"></span> Investigando '+esc(p)+"…":ic("spark")+" "+(hay?"Volver a investigar":"Investigar "+esc(p))}</button>${R&&R.on?"":`<span>${otro?"Espera a que termine "+esc(S.xpRun.p)+".":adm?"Cuesta cerca de 2 centavos de dólar. Solo tú ves esto.":"Tarda un par de minutos."}</span>`}</div>`:"";
  const pasos=R&&R.on?`<ol class="xp-pasos" role="status">${PASOS.map(([t,n])=>`<li class="${R.ok.includes(t)?"ok":R.t===t?"on":""}"><i></i>${esc(n)}</li>`).join("")}</ol>`:"";
  const hero=tbHero({hue:"#ff7a1a",kicker:`<span class="xp-kf" aria-hidden="true">${fl}</span>Explorando ${esc(p)}`,
    title:hay?(K?`${comp.length} ${comp.length===1?"competidor":"competidores"} y ${op.length} ${op.length===1?"oportunidad":"oportunidades"} para ${esc(c.name)} en ${esc(p)}`:`Lo que se mueve en ${esc(p)}`):`Todavía no has investigado ${esc(p)}`,
    sub:hay?`Investigado el ${esc(fmtTs(at))}, con ${nF} ${nF===1?"fuente":"fuentes"}.`:`${esc(c.name)} aún no vende aquí. Mira el mercado antes de decidir.`,
    left:hay&&K?tbRing(comp.length?dir/comp.length:0,String(dir),"compiten<br>directo contigo","#ff7a1a"):`<ul class="dsh-pts"><li><span>Busca como alguien de <b>${esc(p)}</b></span></li><li><span>Cada dato trae su fuente</span></li><li><span>Lo que no encuentra, lo dice</span></li></ul>`,
    right:pasos||(op.length?`<span class="dsh-cap">Oportunidades que encontró</span><ol class="dsh-top">${op.slice(0,3).map((o,i)=>`<li style="--ic:#ff7a1a"><span class="dsh-tag">${i+1}</span><span>${esc(cut(o.idea,130))}</span></li>`).join("")}</ol>`:`<span class="dsh-cap">Lo que vas a ver</span><ol class="dsh-top">${["Quién compite ahí y qué vende","Qué se mueve en tu sector","Qué busca la gente y qué reglas hay"].map((x,i)=>`<li style="--ic:#ff7a1a"><span class="dsh-tag">${i+1}</span><span>${x}</span></li>`).join("")}</ol>`),
    foot:boton});
  const on=(S.xpT||{})[S.view]||(S.view==="trends"?"tend":"comp");
  const noE=[K,M].filter(Boolean).flatMap(r=>L(r.data.no_encontrado)).filter(Boolean);
  const cuerpoH=hay?`<section class="mk-blk"><div class="mk-tabs" role="tablist" aria-label="Lo que se investigó">${TABS.map(([k,l])=>`<button role="tab" data-act="xpTab" data-v="${k}" aria-selected="${on===k}">${l}</button>`).join("")}</div>${on==="datos"&&M&&M.data.resumen?`<p class="xp-res0">${esc(M.data.resumen)}</p>`:""}${cuerpo(on,c,p,K,M)}</section>${noE.length?`<details class="mk-more"><summary>Lo que no encontró</summary><ul class="xp-no0">${noE.slice(0,8).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>`:""}`:"";
  const si=S.xpSi&&normC(S.xpSi)===normC(p);
  const pie=S.canWrite&&!(R&&R.on)?`<section class="xp-pie">${si?`<div><b>¿Pasar ${esc(p)} a tus países?</b><p>Desde ese momento Brandloop lo mide solo cada 15 días, y los textos y el plan lo toman en cuenta.${adm?" Medirlo en las cuatro IA cuesta cerca de US$1 cada vez.":""}</p></div><div class="mk-row"><button class="btn ink" data-act="xpMio" data-v="${esc(p)}">Sí, ya vendemos ahí</button><button class="btn" data-act="xpSi" data-v="">Todavía no</button></div>`
    :`<div><b>¿${esc(c.name)} ya vende en ${esc(p)}?</b><p>Mientras lo exploras, nada corre solo.</p></div><div class="mk-row"><button class="btn" data-act="xpSi" data-v="${esc(p)}">Pasarlo a mis países</button><button class="btn ghost" data-act="xpQuita" data-v="${esc(p)}">Quitar de la lista</button></div>`}</section>`:"";
  return `<section class="greet"><div class="hello"><h1>Mercado en ${esc(p)}</h1><p class="sub">${esc_?`La escucha sigue a ${esc(c.name)} en los países donde vende. De ${esc(p)} ves el mercado: quién compite, tendencias y oportunidades.`:`Quién compite, qué se mueve, qué busca la gente y qué oportunidades hay antes de entrar.`}</p></div></section><div class="mk xp-pg"><div class="mk dshk">${hero}</div>${R&&R.err?errLine(R.err):""}${cuerpoH}${pie}</div>`}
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
.xp-kf{margin-right:7px}.xp-go .btn:disabled{opacity:.85}
.xp-op:hover:not(:disabled),.xp-op:focus-visible{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,transparent)}.xp-op:disabled{opacity:.5;cursor:default}
.xp-fl{font-size:24px;line-height:1;flex:none}.xp-nm{display:flex;flex-direction:column;min-width:0;flex:1}.xp-nm b{font-size:15px;line-height:1.25;overflow-wrap:anywhere}.xp-nm small{font-size:12.5px;color:var(--muted)}.xp-ya{font-size:12px;font-weight:600;color:var(--muted);flex:none}
.xp-no{margin:0;padding:22px;border-radius:16px;background:color-mix(in srgb,var(--fg) 4%,transparent);color:var(--muted);font-size:14.5px;line-height:1.5}.xp-no b{color:var(--fg)}
.xp-pg{gap:26px}.xp-go{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.xp-go>span{font-size:13.5px;color:#aab1bd}
.xp-pasos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}.xp-pasos li{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.04);color:#8d94a1;font-size:15px}.xp-pasos i{width:18px;height:18px;border-radius:50%;border:2px solid rgba(255,255,255,.22);flex:none}.xp-pasos .on{color:#fff}.xp-pasos .on i{border-color:#ff7a1a;border-right-color:transparent;animation:xpgira .9s linear infinite}.xp-pasos .ok{color:#fff}.xp-pasos .ok i{border-color:#3ddc84;background:#3ddc84}
@keyframes xpgira{to{transform:rotate(360deg)}}
.xp-fu{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:auto;padding-top:2px}.xp-fu .cl-link{max-width:100%;overflow:hidden}
.xp-res0{margin:0;max-width:72ch;font-size:15.5px;line-height:1.55}.xp-no0{margin:10px 0 0;padding-left:20px;color:var(--muted);font-size:14px;line-height:1.55}
.xp-pie{display:flex;justify-content:space-between;align-items:center;gap:16px 28px;flex-wrap:wrap;padding:20px 24px;border-radius:22px;border:1px solid var(--line);background:var(--panel)}.xp-pie>div:first-child{flex:1 1 300px;min-width:0}.xp-pie b{font-size:16px}.xp-pie p{margin:4px 0 0;color:var(--muted);font-size:14px;line-height:1.5;max-width:70ch}
.xp-ops{margin-top:28px}
/* aquí la ayuda se recoge en el margen de la página para no tapar las tarjetas */
body:has(.xp-pg) #loopi:not(.is-open):not(.lp-docked){right:3px!important;left:auto!important;top:auto!important;bottom:18px!important}
body:has(.xp-pg) #loopi:not(.is-open) :is(.lp-peek,.lp-say2,.lp-hello,.lp-dock>*){display:none!important}
body:has(.xp-pg) #loopi:not(.is-open) .lp-fab{width:36px;height:36px}
body:has(.xp-pg) #loopi:not(.is-open) .lp-dock{height:36px;padding:0}
body:has(.xp-pg) #loopi:not(.is-open) .lp-dock::after{content:"?";font:700 17px/1 var(--display);color:var(--fg)}
@media(max-width:720px){body:has(.xp-pg) #loopi:not(.is-open) .lp-fab{width:32px;height:32px}body:has(.xp-pg) #loopi:not(.is-open) .lp-dock{height:32px}}
@media(max-width:640px){.geo-q>.ph{flex-wrap:wrap}.geo-q>.ph .t{flex:1 1 100%}.xp-ov{padding:0;place-items:end center}.xp-box{border-radius:26px 26px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom));max-height:88dvh}.xp-grid{grid-template-columns:1fr}.xp-pg .mk-tabs{flex-wrap:nowrap;overflow-x:auto;max-width:100%;scrollbar-width:none}.xp-pg .mk-tabs button{flex:none}.xp-go .btn{width:100%}}
@media(prefers-reduced-motion:reduce){.xp-op,.xp-pasos i{animation:none!important}.xp-box{transition:none}}
</style>`);
})();
