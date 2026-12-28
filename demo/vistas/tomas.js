/* Brandloop · Videos desde una idea (Lu, 28 dic 2026). Contenido › Editor de video, solo para la dirección.
   Enseña el camino completo de un video: la idea que escribió la marca en «Contenidos del próximo mes», su ADN, el guion,
   las escenas con el texto exacto que recibe ImagineArt, el resultado, el video armado y los cambios que se piden.
   Todo lo que se ve sale de la función bl-tomas; aquí no se inventa ningún avance. Nada se genera sin tocar un botón que
   dice cuántos créditos usa. Usa los créditos del plan de ImagineArt de Lu (docs/VIDEOS-CON-IMAGINEART.md).
   Carga después de video.js, que se queda igual en la otra pestaña. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof bodyView!=="function")return;
const E=s=>esc(s==null?"":String(s));
const adm=()=>typeof ofAdm==="function"?ofAdm():false;
const TM={cid:null,tab:null,r:null,err:"",sel:null,det:null,mk:null,ver:{},open:{},ed:null,nota:{},ped:"",cap:null,conf:null,up:null,busy:"",t:null,aviso:""};
window.BL_TOMAS=TM;
const fn=(mode,b)=>window.BL_FN("bl-tomas",{mode,cid:TM.cid,...(b||{})});
const I=p=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICO={idea:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',adn:'<path d="M7 3c0 6 10 6 10 12M17 3c0 6-10 6-10 12M7 21c0-2 1-3.5 2.6-4.8M17 21c0-2-1-3.5-2.6-4.8M8.5 6h7M8.5 18h7"/>',guion:'<path d="M6 3.5h9l4 4v13H6z"/><path d="M9.5 11h6M9.5 14.5h6"/>',gen:'<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16.5v4M16.5 18.5h4"/>',cam:'<path d="M4 6.5h11v11H4z"/><path d="M15 10.5l5-3v9l-5-3"/>',ok:'<path d="M5 12.5 10 17 19 7.5"/>',lapiz:'<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',baja:'<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>',atras:'<path d="M14.5 5.5 8 12l6.5 6.5"/>',mas:'<path d="M12 5v14M5 12h14"/>',menos:'<path d="M5 12h14"/>',sig:'<path d="M9.5 5.5 16 12l-6.5 6.5"/>'};
const FM=[["9:16","Reel y TikTok"],["3:4","Feed vertical"],["1:1","Cuadrado"],["16:9","Horizontal"]];
const cr=n=>{n=Math.round((+n||0)*100)/100;return `${n} ${n===1?"crédito":"créditos"}`};
const seg=n=>{n=Math.max(0,Math.round(+n||0));return `${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`};
const CAMINO=new Set(["aprobada","enviando","en_proceso"]);
const ERR={sin_conexion:"Falta conectar ImagineArt",sin_saldo_leido:"ImagineArt no respondió cuántos créditos quedan. Intenta otra vez en un momento",apagado:"La generación está apagada. Enciéndela en Ajustes",pausada:"La marca está en pausa",tope_marca:"Esta marca ya llegó a su tope de créditos del mes",sin_creditos:"No alcanzan los créditos del plan",cambio_costo:"El costo cambió. Revisa la escena y vuelve a intentar",ya_pedida:"Esa escena ya se pidió",hay_otra:"Esa escena ya tiene una versión nueva sin generar",vacio:"Escribe algo primero",muchas:"Un video lleva hasta 12 escenas",muy_grande:"El video pesa más de 500 MB",paused:"La marca está en pausa"};
const di=(e,d)=>toast(ERR[e&&e.code]||d||"No se pudo completar. Intenta otra vez");

/* ---------- datos ---------- */
async function carga(fresco){const cid=TM.cid;if(!cid||TM.leyendo)return;TM.leyendo=1;
  try{const r=await fn("estado",{fresco:!!fresco});if(cid!==TM.cid)return;TM.r=r;TM.err=""}catch(e){if(cid===TM.cid)TM.err=(e&&e.code)||"failed"}
  finally{TM.leyendo=0;if(cid===TM.cid)pinta();else carga()}}
/* los enlaces firmados cambian en cada lectura: se conserva el que ya está en pantalla para no reiniciar los videos */
function junta(a,d){const T=Date.now(),v={};if(a&&a.id===d.id&&T-(a.at||0)<5400000){a.tomas.concat(a.finales).forEach(x=>{if(x.url)v[x.id]=x.url});d.at=a.at}else d.at=T;d.tomas.concat(d.finales).forEach(x=>{if(x.url&&v[x.id])x.url=v[x.id]});return d}
async function detalle(modo){const cid=TM.cid,id=TM.sel;if(!id)return;
  try{const d=junta(TM.det,await fn(modo||"pieza",{id}));if(cid!==TM.cid||id!==TM.sel)return;const igual=TM.det&&JSON.stringify(TM.det)===JSON.stringify(d),antes=TM.det&&TM.det.id===d.id?TM.det.tomas.filter(t=>CAMINO.has(t.estado)).length:0;TM.det=d;
    if(antes>d.tomas.filter(t=>CAMINO.has(t.estado)).length)carga(true);if(!igual)pinta()}
  catch(e){if(id===TM.sel&&!TM.det){TM.sel=null;toast("No se pudo abrir ese video");pinta()}}
  reloj()}
function reloj(){clearTimeout(TM.t);if(!TM.sel||!TM.det||!TM.det.tomas.some(t=>CAMINO.has(t.estado)))return;TM.t=setTimeout(()=>{if(S.view!=="video"||TM.tab!=="idea")return;if(document.hidden)return reloj();detalle("avance")},window.BL_DEMO?1500:8000)}
function abre(id){clearTimeout(TM.t);Object.assign(TM,{sel:id,det:null,mk:null,ver:{},open:{},ed:null,nota:{},ped:"",cap:null,conf:null,up:null,fin:null});detalle();pinta();scrollTo({top:0})}
async function hace(k,modo,b,ok){if(TM.busy)return false;TM.busy=k;pinta();try{await fn(modo,{id:TM.sel,...(b||{})});if(ok)toast(ok);return true}catch(e){di(e);return false}finally{TM.busy="";await detalle();pinta()}}

/* ---------- la idea y el ADN que entran al video ---------- */
const TIPO={lanzamiento:"Lanzamiento o promo",tema:"Tema o idea",fecha:"Fecha importante",producto:"Producto o servicio",ejemplo:"Ejemplo que le gusta",propia:"Escrita aquí"};
function ideas(){const o=[];for(const [mes,d] of Object.entries(S.wishes||{}))for(const x of ((d||{}).items||[]))if(x&&(x.text||x.link))o.push({mes,x});return o.sort((a,b)=>b.mes.localeCompare(a.mes)||(b.x.at||0)-(a.x.at||0))}
const mesL=k=>{try{return monthLabel(k)}catch(e){return k}};
const fecha=d=>{try{return fmtDY(d)}catch(e){return d}};
function deIdea(mes,x){return {texto:x.text||"",tipo:x.kind||"tema",fecha:x.date||"",enlace:x.link||"",imagenes:(x.imgs||[]).map(i=>i&&i.url).filter(Boolean),mes,id:x.id||"",por:x.by||""}}
function adn(c,idea){const h=S.howwork||{},d=(S.wishes||{})[idea.mes]||{},b=c.brain||{};
  const evita=[h.noDecir,d.avoid,...(Array.isArray(b.noHace)?b.noHace:[b.noHace])].map(x=>String(x||"").trim()).filter(Boolean).join("; ");
  let texto="";try{texto=brandCtx(c)}catch(e){}
  return {voz:[c.voice,c.tone].map(x=>String(x||"").trim().replace(/\.+$/,"")).filter(Boolean).join(". "),colores:brandPal(c).map(p=>p.hex).filter(Boolean),evita,texto}}
/* la petición con la que se escribe el guion: idea + ADN + reglas. Es el único lugar donde se decide cómo llega la idea al video */
function peticion(c,idea,a,fm,n){return `Eres guionista y directora de arte de videos cortos para redes. Convierte la idea de la marca en el guion y las ${n} escenas de un video ${fm}.

LA IDEA, TAL COMO LA ESCRIBIÓ LA MARCA (manda sobre todo lo demás)
Tipo: ${TIPO[idea.tipo]||"Idea"}${idea.fecha?`\nFecha: ${idea.fecha}`:""}${idea.enlace?`\nEnlace de referencia: ${idea.enlace} (no lo puedes abrir: no supongas qué hay ahí)`:""}
"""${idea.texto||"Sin texto, solo una referencia."}"""

LA MARCA
${a.texto}
Colores de la marca: ${a.colores.join(", ")||"sin definir"}${a.evita?`\nNo mencionar ni mostrar: ${a.evita}`:""}

REGLAS
- Cada escena cuenta una parte de esta idea. Nada de relleno ni escenas que servirían para cualquier marca.
- No inventes datos, precios, fechas, clientes, logros ni productos. Si la idea no lo dice y la marca tampoco, no va.
- La primera escena tiene que detener a quien pasa el dedo. La última deja claro qué hacer.
- «voz» es lo que se dice en esa escena, en el idioma y el trato de la marca: frases cortas y naturales. Si cuentas un hecho, la voz dice de dónde sale.
- «que» es lo que se ve, en español, en una frase sencilla.
- «prompt» es esa misma escena en inglés para un generador de imágenes: sujeto, acción, lugar, luz, encuadre y estilo. Foto real y natural, sin aspecto de IA. Usa los colores de la marca en la luz, la ropa o los objetos, no como un filtro.
- El mismo estilo visual en todas las escenas; si una persona se repite, descríbela igual cada vez. Incluye mujeres, no solo hombres. Nunca personas reales o famosas.
- En las imágenes no puede haber letras, logos, marcas de otros, pantallas ni interfaces: eso se pone después, al armar el video.

Responde SOLO con JSON: {"titulo":"máximo 60 letras","escenas":[{"voz":"","que":"","prompt":""}]}`}
async function escribe(){const c=client(),m=TM.mk;if(!c||!m||m.w)return;const texto=(m.idea.texto||"").trim();if(!texto&&!m.idea.enlace){toast("Escribe la idea primero");return}
  const cid=TM.cid;m.w=1;pinta();
  try{const a=adn(c,m.idea),q=peticion(c,m.idea,a,m.fm,m.n),d=await(window.BL_DEMO_GUION?window.BL_DEMO_GUION(m.n):S.sample.json(q,{cache:false}));
    const es=(Array.isArray(d&&d.escenas)?d.escenas:[]).filter(x=>x&&(x.prompt||x.que)).slice(0,12);if(!es.length)throw {code:"vacio_ia"};
    const r=await fn("crear",{titulo:String(d.titulo||"").slice(0,120),formato:m.fm,idea:m.idea,adn:a,guion:es.map(x=>String(x.voz||"").replace(/\s+/g," ").trim()).filter(Boolean).join("\n"),escenas:es.map(x=>({que:x.que,prompt:x.prompt,tipo:"imagen"}))});
    if(cid!==TM.cid)return;const i=m.idea;
    /* la idea recuerda que ya tiene video, para no hacerla dos veces */
    if(i.id&&i.mes&&S.canWrite)try{await wishMutate(i.mes,L=>L.map(x=>x.id===i.id?{...x,video:r.id}:x))}catch(e){}
    abre(r.id);carga()}
  catch(e){if(cid!==TM.cid)return;m.w=0;di(e,"No se pudo escribir el guion. Intenta otra vez");pinta()}}

/* ---------- piezas de la pantalla ---------- */
const sg=(act,l,o,v,x)=>`<div class="tm-sg" role="group" aria-label="${E(l)}">${o.map(([k,t])=>`<button type="button" data-act="${act}" data-v="${E(k)}"${x||""} aria-pressed="${v===k}">${E(t)}</button>`).join("")}</div>`;
const con=()=>(TM.r||{}).conexion||{};
const listo=()=>!!(con().conectada&&con().lista&&((TM.r||{}).ajustes||{}).activo);
const cab=(n,t,p,x)=>`<div class="tb-phd"><span class="n">${n}</span><div class="t"><h2>${t}</h2>${p?`<p>${p}</p>`:""}</div>${x||""}</div>`;
function caminoHTML(){const P=[["idea","Idea","Lo que la marca escribe en Contenidos del próximo mes"],["adn","ADN","Su voz, sus colores y lo que no se dice"],["guion","Guion y escenas","Sale una propuesta que puedes corregir"],["gen","ImagineArt","Hace cada escena y queda guardada aquí"],["cam","Video y cambios","Se arma, se piden cambios y va a la parrilla"]];
  return `<ol class="tm-cam" aria-label="Camino de un video">${P.map(([i,t,d])=>`<li><span class="k">${I(ICO[i])}</span><b>${t}</b><p>${d}</p></li>`).join("")}</ol>`}
function conexHTML(c){const r=TM.r,k=con(),a=(r||{}).ajustes||{};
  const av={ok:["ok","ImagineArt quedó conectado."],no:["mal","No se dio el permiso. Cuando quieras, vuelve a tocar Conectar ImagineArt."],vencido:["mal","El permiso tardó demasiado y venció. Vuelve a tocar Conectar ImagineArt."],error:["mal","ImagineArt no terminó de conectar. Vuelve a intentarlo."]}[TM.aviso];
  const msg=av?`<p class="tm-av ${av[0]}" role="status">${av[1]}</p>`:"";
  if(!k.conectada)return `<section class="box rise tm-con">${msg}<div class="tm-cx"><span class="tm-ic">${I(ICO.gen)}</span><div><h2>${k.vencio?"Vuelve a entrar a ImagineArt":"Conecta tu cuenta de ImagineArt"}</h2><p>Se usan los créditos de tu plan, sin pagar aparte. Entras en la página de ImagineArt y das permiso una sola vez; Brandloop nunca ve tu contraseña.</p></div><button type="button" class="btn accent" data-act="tmConecta"${TM.busy==="con"?" disabled":""}>${TM.busy==="con"?"Abriendo…":"Conectar ImagineArt"}</button></div></section>`;
  const p=a.tope_marca?Math.min(100,(+r.usado||0)/a.tope_marca*100):0;
  return `<section class="box rise tm-con">${msg}<div class="tm-cx"><div class="tm-num"><b>${k.creditos==null?"–":Math.round(k.creditos*10)/10}</b><span>créditos en tu plan de ImagineArt</span></div>
    <div class="tm-uso"><span><b>${r.usado||0}</b> de ${a.tope_marca} usados por ${E(c.name)} este mes</span><i style="--p:${p.toFixed(1)}%"></i></div>
    <button type="button" class="tm-sw" role="switch" aria-checked="${!!a.activo}" data-act="tmActivo"><i></i><span>${a.activo?"Generación encendida":"Generación apagada"}</span></button></div>
    <details class="tm-det" data-tmo="aj"${TM.open.aj?" open":""}><summary>Ajustes</summary><div class="tm-ajs">
      <div><span><b>Tope por marca al mes</b><em>Créditos que puede usar cada marca</em></span><div class="tm-nu"><button type="button" data-act="tmTope" data-d="-10" aria-label="Bajar 10">${I(ICO.menos)}</button><b>${a.tope_marca}</b><button type="button" data-act="tmTope" data-d="10" aria-label="Subir 10">${I(ICO.mas)}</button></div></div>
      <div><span><b>Para el movimiento</b><em>${a.clip==="kling-3.0-pro"?"Más calidad, cerca de 1 crédito por segundo":"Más barato, cerca de 0.2 créditos por segundo"}</em></span>${sg("tmClip","Modelo de video",(r.modelos||[]).filter(m=>m.tipo==="clip").map(m=>[m.id,m.nombre]),a.clip)}</div>
      <div><span><b>Cuenta conectada</b><em>${E(k.cuenta||"ImagineArt")}</em></span><div class="tm-row"><button type="button" class="btn sm" data-act="tmFresco">Actualizar créditos</button><button type="button" class="btn sm" data-act="tmSuelta">${TM.conf==="suelta"?"Toca otra vez para desconectar":"Desconectar"}</button></div></div>
    </div></details></section>`}
function ideaCard({mes,x}){const v=x.video&&((TM.r||{}).list||[]).some(p=>p.id===x.video);
  return `<article class="wb-card"><div class="top"><span class="k">${I(ICO.idea)}${E(TIPO[x.kind]||TIPO.tema)}</span><span class="dt">${E(x.date?fecha(x.date):mesL(mes))}</span></div>${x.text?`<p>${E(x.text)}</p>`:`<p>${E(x.link)}</p>`}
    <div class="ft"><span class="pend">${x.by?"@"+E(x.by):""}</span><span class="spacer"></span>${v?`<button type="button" class="btn sm" data-act="tmAbre" data-v="${E(x.video)}">Ver su video</button>`:`<button type="button" class="btn sm accent" data-act="tmDe" data-m="${E(mes)}" data-v="${E(x.id)}">Hacer video</button>`}</div></article>`}
function ideasHTML(c){const L=ideas(),n=TM.open.todas?L.length:6;
  return `<section class="box rise">${cab(L.length,`Ideas de ${E(c.name)}`,"Llegan solas desde «Contenidos del próximo mes». Elige una y Brandloop arma el guion con el ADN de la marca.",`<button type="button" class="btn sm" data-act="view" data-v="wish">Ver la ficha del mes</button>`)}
    ${L.length?`<div class="wb-grid">${L.slice(0,n).map(ideaCard).join("")}</div>${L.length>n?`<button type="button" class="btn sm tm-mas" data-act="tmTodas">Ver las ${L.length} ideas</button>`:""}`:`<p class="tm-vac">${E(c.name)} todavía no ha escrito ideas. Mientras tanto puedes escribir una aquí abajo.</p>`}
    <form class="tm-new" data-form="tmPropia"><label for="tm-propia">O escribe una idea</label><div><textarea id="tm-propia" data-tm="propia" rows="2" maxlength="1200" placeholder="Qué quieres contar, para quién y qué debe hacer quien lo ve">${E(TM.propia||"")}</textarea><button type="button" class="btn accent" data-act="tmDe">Hacer video</button></div></form></section>`}
const EST=p=>p.estado==="parrilla"?["ok","En la parrilla"]:p.cambios?["on",p.cambios===1?"1 cambio pendiente":p.cambios+" cambios pendientes"]:p.final?["ok","Video armado"]:p.camino?["on","Generando"]:p.listas?["",`${p.listas} de ${p.escenas} escenas listas`]:["","Guion por revisar"];
function listaHTML(){const L=(TM.r||{}).list||[];if(!L.length)return "";
  return `<section class="box rise">${cab(L.length,"Videos en camino","Toca uno para ver de dónde salió, sus escenas y sus cambios.")}<div class="tm-li">${L.map(p=>{const [k,t]=EST(p);return `<button type="button" data-act="tmAbre" data-v="${E(p.id)}"><span class="p">${p.foto?p.clip?`<video src="${E(p.foto)}#t=0.1" muted playsinline preload="metadata"></video>`:`<img src="${E(p.foto)}" alt="" loading="lazy">`:I(ICO.cam)}</span><span class="t"><b>${E(p.titulo)}</b><em class="${k}">${E(t)}</em></span></button>`}).join("")}</div></section>`}

/* antes de escribir el guion: la idea se puede afinar y se elige el formato */
function mkHTML(c){const m=TM.mk,i=m.idea,a=adn(c,i);
  if(m.w)return `<section class="box rise tm-wr" role="status"><span class="tm-gira"></span><h2>Escribiendo el guion</h2><p>Se está leyendo la idea y el ADN de ${E(c.name)}. Todavía no se gasta ningún crédito de ImagineArt.</p></section>`;
  return `<section class="box rise">${cab(I(ICO.idea),"La idea de este video",`${E(TIPO[i.tipo]||"Idea")}${i.mes?" para "+E(mesL(i.mes)):""}${i.por?", escrita por @"+E(i.por):""}. Puedes completarla antes de seguir.`,`<button type="button" class="btn sm" data-act="tmCierra">Cancelar</button>`)}
    <textarea id="tm-idea" data-tm="idea" rows="4" maxlength="1500" aria-label="La idea">${E(i.texto)}</textarea>
    ${i.imagenes.length?`<div class="tm-ref">${i.imagenes.map(u=>`<img src="${E(u)}" alt="Referencia de la marca" loading="lazy">`).join("")}</div>`:""}
    <div class="tm-dos"><div class="tm-op"><b>Formato</b>${sg("tmFm","Formato",FM.map(f=>[f[0],f[0]]),m.fm)}<em>${FM.find(f=>f[0]===m.fm)[1]}</em></div><div class="tm-op"><b>Escenas</b>${sg("tmN","Escenas",[[4,"4"],[6,"6"],[8,"8"]].map(x=>[String(x[0]),x[1]]),String(m.n))}<em>Se pueden sumar o quitar después</em></div></div>
    <div class="tm-se"><b>Se suma del ADN de ${E(c.name)}</b>${adnHTML(a)}</div>
    <div class="tm-row fin"><button type="button" class="btn accent lg" data-act="tmEscribe">Escribir guion y escenas</button><span class="hint">No gasta créditos de ImagineArt.</span></div></section>`}
function adnHTML(a){return `<dl class="tm-adn">${a.voz?`<div><dt>Cómo suena</dt><dd>${E(a.voz)}</dd></div>`:""}${a.colores.length?`<div><dt>Colores</dt><dd class="tm-pal">${a.colores.map(x=>`<i style="background:${E(x)}" title="${E(x)}"></i>`).join("")}</dd></div>`:""}${a.evita?`<div><dt>No se dice</dt><dd>${E(a.evita)}</dd></div>`:""}</dl>`}

/* ---------- un video ---------- */
function grupos(d){const g={};d.tomas.forEach(t=>(g[t.n]=g[t.n]||[]).push(t));return Object.keys(g).map(Number).sort((a,b)=>a-b).map(n=>g[n].sort((a,b)=>a.version-b.version))}
const verDe=g=>g.find(t=>t.version===TM.ver[g[0].n])||g[g.length-1];
const bajar=(u,n)=>`${E(u)}${/\?/.test(u)?"&":"?"}download=${encodeURIComponent(n)}`;
function escenaHTML(d,g,i){const t=verDe(g),b=t.estado==="borrador",f=t.estado==="fallida",ed=TM.ed===t.id,vivo=CAMINO.has(t.estado),k="t"+t.id,ok=listo(),ult=t===g[g.length-1];
  const re=t.desde&&g.find(x=>x.id===t.desde&&x.url&&x.tipo==="imagen");
  const media=t.estado==="lista"&&t.url?t.tipo==="clip"?`<video src="${E(t.url)}" controls playsinline loop preload="metadata"></video>`:`<img src="${E(t.url)}" alt="${E(t.que)}" loading="lazy">`
    :`<div class="tm-ph${vivo?" on":""}${re?" re":""}">${re?`<img src="${E(re.url)}" alt="">`:""}<span class="nn">${i+1}</span><p>${E(t.que||t.base)}</p>${vivo?`<em><span class="tm-gira"></span>${t.estado==="en_proceso"?"ImagineArt la está haciendo":"Enviando"}</em>`:f?`<em class="mal">No se pudo hacer</em>`:t.estado==="dudosa"?`<em class="mal">Se cortó al pedirla</em>`:""}</div>`;
  const vs=g.length>1?`<div class="tm-vs" role="group" aria-label="Versiones">${g.map(x=>`<button type="button" data-act="tmVer" data-n="${x.n}" data-v="${x.version}" aria-pressed="${x===t}">V${x.version}</button>`).join("")}</div>`:"";
  let pie="";
  if(ed)pie=`<label>Qué se ve<textarea data-tm="ed-que" id="tm-ed-que" rows="2" maxlength="400">${E(TM.edq)}</textarea></label><label>Texto para ImagineArt, en inglés<textarea data-tm="ed-prompt" id="tm-ed-prompt" rows="6" maxlength="1800">${E(TM.edp)}</textarea></label><div class="tm-row"><button type="button" class="btn sm accent" data-act="tmGuardaE">Guardar</button><button type="button" class="btn sm" data-act="tmEdNo">Cancelar</button></div>`;
  else if(b||f){const caro=t.est>1&&TM.conf===t.id;
    pie=`${t.nota?`<p class="tm-no"><b>Cambio pedido</b>${E(t.nota)}</p>`:""}${f&&t.error?`<p class="tm-no mal"><b>Lo que respondió ImagineArt</b>${E(t.error)}</p>`:""}
      ${t.desde?"":sg("tmTipo","Tipo de escena",[["imagen","Imagen"],["clip","Video"]],t.tipo,` data-t="${E(t.id)}"`)}
      ${t.tipo==="clip"?`<div class="tm-nu s"><button type="button" data-act="tmSeg" data-t="${E(t.id)}" data-d="-1" aria-label="Un segundo menos"${t.segundos<=3?" disabled":""}>${I(ICO.menos)}</button><b>${t.segundos} s</b><button type="button" data-act="tmSeg" data-t="${E(t.id)}" data-d="1" aria-label="Un segundo más"${t.segundos>=15?" disabled":""}>${I(ICO.mas)}</button></div>`:""}
      ${f?`<button type="button" class="btn" data-act="tmOtra" data-t="${E(t.id)}">Prepararla otra vez</button>`:`<button type="button" class="btn accent" data-act="tmGenera" data-t="${E(t.id)}"${ok&&!TM.busy?"":" disabled"}>${caro?`Sí, usar ${cr(t.est)}`:`Generar · ${cr(t.est)}`}</button>`}
      <div class="tm-lk"><button type="button" data-act="tmEd" data-t="${E(t.id)}">Editar</button><button type="button" data-act="tmQuita" data-t="${E(t.id)}">Quitar</button></div>`}
  else if(t.estado==="lista")pie=`<p class="tm-que">${E(t.que)}</p>${ult?`<div class="tm-cb"><textarea data-tm="nota" data-t="${E(t.id)}" id="tm-n-${E(t.id)}" rows="2" maxlength="600" aria-label="Qué cambiar en esta escena" placeholder="Qué cambiarías de esta escena">${E(TM.nota[t.id]||"")}</textarea><button type="button" class="btn sm" data-act="tmCambio" data-t="${E(t.id)}">Pedir cambio</button></div>`:""}
      <div class="tm-lk">${t.tipo==="imagen"&&ult?`<button type="button" data-act="tmAnima" data-t="${E(t.id)}">Ponerla en movimiento</button>`:""}<a href="${bajar(t.url,`escena-${i+1}-v${t.version}`)}" download>Descargar</a><span>${t.real==null?`Cerca de ${cr(t.est)}`:`Usó ${cr(t.real)}`}</span></div>`;
  else if(t.estado==="dudosa")pie=`<p class="tm-no mal"><b>No se sabe si llegó</b>Revisa en ImagineArt antes de pedirla otra vez, porque pudo cobrarse.</p><button type="button" class="btn sm" data-act="tmCambio" data-t="${E(t.id)}">Prepararla otra vez</button>`;
  return `<article class="tm-es" style="--ar:${d.formato.replace(":","/")}"><div class="m">${media}${vs}</div><div class="b">${pie}<details class="tm-pr" data-tmo="${k}"${TM.open[k]?" open":""}><summary>Texto que recibe ImagineArt</summary><p>${E(t.prompt)}</p></details></div></article>`}
function piezaHTML(c,d){const i=d.ficha.idea||{},a={voz:"",colores:[],evita:"",texto:"",...(d.ficha.adn||{})},G=grupos(d),pend=G.map(g=>g[g.length-1]).filter(t=>t.estado==="borrador"),suma=Math.round(pend.reduce((s,t)=>s+t.est,0)*100)/100,F=d.finales,fin=F.find(f=>f.n===TM.fin)||F[F.length-1],ln=(d.ficha.guion||"").split("\n").filter(Boolean),ajA=((TM.r||{}).ajustes||{}).activo;
  const falta=!con().conectada?`<p class="tm-av">Para generar falta conectar ImagineArt. El guion y las escenas ya se pueden corregir.</p>`:!ajA?`<p class="tm-av">La generación está apagada. Se enciende en la página anterior, junto a tus créditos.</p>`:"";
  const s1=`<section class="box rise">${cab(1,"La idea",`${E(TIPO[i.tipo]||"Idea")}${i.fecha?", "+E(fecha(i.fecha)):""}`)}<blockquote class="tm-q">${E(i.texto||i.enlace)}</blockquote>${i.enlace&&i.texto?`<a class="wish-ln" href="${E(i.enlace)}" target="_blank" rel="noopener"><span>${E(i.enlace.replace(/^https?:\/\/(www\.)?/i,""))}</span></a>`:""}${(i.imagenes||[]).length?`<div class="tm-ref">${i.imagenes.map(u=>`<img src="${E(u)}" alt="Referencia de la marca" loading="lazy">`).join("")}</div>`:""}<p class="tm-de">${i.mes?`Viene de «Contenidos del próximo mes», ${E(mesL(i.mes))}${i.por?`, la escribió @${E(i.por)}`:""}.`:"La escribiste aquí."}</p></section>`;
  const s2=`<section class="box rise">${cab(2,`El ADN de ${E(c.name)}`,"Con esto se escribió el guion.")}${adnHTML(a)}${a.texto?`<details class="tm-pr" data-tmo="adn"${TM.open.adn?" open":""}><summary>Ver todo lo que se leyó de la marca</summary><p>${E(a.texto)}</p></details>`:""}</section>`;
  const s3=`<section class="box rise">${cab(3,"El guion","Lo que se dice en cada escena.",TM.ed==="guion"?"":`<button type="button" class="btn sm" data-act="tmGuion">${I(ICO.lapiz)}Editar</button>`)}${TM.ed==="guion"?`<textarea id="tm-guion" data-tm="guion" rows="${Math.max(5,ln.length+2)}" maxlength="4000" aria-label="Guion, una línea por escena">${E(TM.edg)}</textarea><div class="tm-row fin"><button type="button" class="btn accent sm" data-act="tmGuionOk">Guardar guion</button><button type="button" class="btn sm" data-act="tmEdNo">Cancelar</button></div>`:ln.length?`<ol class="tm-gu">${ln.map(x=>`<li>${E(x)}</li>`).join("")}</ol>`:`<p class="tm-vac">Este video no lleva voz.</p>`}</section>`;
  const s4=`<section class="box rise">${cab(4,"Las escenas","Primero como imagen, que cuesta poco. Las que te gusten se ponen en movimiento.",pend.length>1?`<button type="button" class="btn accent" data-act="tmTodo"${listo()&&!TM.busy?"":" disabled"}>${TM.conf==="todo"?`Sí, usar ${cr(suma)}`:`Generar las ${pend.length} · ${cr(suma)}`}</button>`:"")}${falta}<div class="tm-gr">${G.map((g,k)=>escenaHTML(d,g,k)).join("")}${TM.ed==="nueva"?`<article class="tm-es nu"><div class="b"><label>Qué se ve<textarea data-tm="ed-que" id="tm-ed-que" rows="4" maxlength="400" placeholder="Una frase: quién, qué hace y dónde">${E(TM.edq)}</textarea></label><div class="tm-row"><button type="button" class="btn sm accent" data-act="tmGuardaE">Agregar</button><button type="button" class="btn sm" data-act="tmEdNo">Cancelar</button></div></div></article>`:G.length<12?`<button type="button" class="tm-ad" data-act="tmNueva">${I(ICO.mas)}<span>Agregar escena</span></button>`:""}</div></section>`;
  const up=TM.up;
  const s5=`<section class="box rise">${cab(5,"El video armado",F.length?"Cada versión queda guardada.":"Cuando lo armes con estas escenas, súbelo aquí.",fin?`<a class="btn sm" href="${bajar(fin.url,(d.titulo||"video")+".mp4")}" download>${I(ICO.baja)}Descargar</a>`:"")}
    ${fin?`<div class="tm-fin" style="--ar:${d.formato.replace(":","/")}"><video id="tm-fin" src="${E(fin.url)}" controls playsinline preload="metadata"></video></div>${F.length>1?`<div class="tm-vs c">${F.map(f=>`<button type="button" data-act="tmFin" data-v="${f.n}" aria-pressed="${f===fin}">V${f.n}</button>`).join("")}</div>`:""}`:""}
    ${up!=null?`<div class="tm-up" id="tm-up" style="--p:${up}%"><i></i><span>Subiendo el video</span><b>${up} %</b></div>`:window.BLUP?window.BLUP.pill({id:"tm-file",label:F.length?"Subir otra versión":"Subir el video armado",accept:"video/mp4,video/quicktime,video/webm,.mov",size:"sm"}):""}
    ${fin?d.estado==="parrilla"?`<div class="tm-ok">${I(ICO.ok)}<span>Está en la parrilla, en «Por aprobar».</span><button type="button" class="btn sm" data-act="view" data-v="posts">Ver parrilla</button></div>`:`<div class="tm-cap"><label for="tm-cap">Texto del post</label><textarea id="tm-cap" data-tm="cap" rows="3" maxlength="2200" placeholder="Se puede dejar vacío y escribirlo en la parrilla">${E(TM.cap||"")}</textarea><button type="button" class="btn accent" data-act="tmParr" data-v="${E(fin.id)}">Mandar a la parrilla</button></div>`:""}</section>`;
  const P=d.cambios.filter(x=>!x.hecho).length;
  const s6=`<section class="box rise">${cab(6,"Los cambios",fin?"Pausa el video donde quieras el cambio y escríbelo.":"Se piden aquí en cuanto haya un video armado.",P?`<span class="tm-pi">${P===1?"1 pendiente":P+" pendientes"}</span>`:"")}
    ${fin?`<div class="tm-cb g"><textarea id="tm-ped" data-tm="ped" rows="3" maxlength="1200" aria-label="Qué cambiar en el video" placeholder="Por ejemplo: esta escena más corta">${E(TM.ped)}</textarea><button type="button" class="btn accent" data-act="tmPide" data-v="${E(fin.id)}">Pedir cambio</button></div>`:""}
    ${d.cambios.length?`<ul class="tm-cl">${d.cambios.slice().reverse().map(x=>`<li class="${x.hecho?"ok":""}"><button type="button" role="checkbox" aria-checked="${x.hecho}" aria-label="Marcar como hecho" data-act="tmHecho" data-v="${E(x.id)}">${I(ICO.ok)}</button><div><p>${E(x.texto)}</p><span>${x.segundo!=null?`<button type="button" data-act="tmIr" data-v="${x.segundo}">Ir a ${seg(x.segundo)}</button>`:""}${(f=>f?"Versión "+f.n:"")(F.find(f=>f.id===x.final))}${x.por?" · @"+E(x.por):""}</span></div></li>`).join("")}</ul>`:fin?`<p class="tm-vac">Todavía no hay cambios pedidos.</p>`:""}</section>`;
  return `<div class="tm-top"><button type="button" class="btn sm" data-act="tmCierra">${I(ICO.atras)}Todos los videos</button><span class="spacer"></span><button type="button" class="btn sm" data-act="tmArch">${TM.conf==="arch"?"Toca otra vez para quitarlo":"Quitar video"}</button></div>
    <header class="tm-h"><h2>${E(d.titulo)}</h2><p>${E(d.formato)} · ${E((FM.find(f=>f[0]===d.formato)||["",""])[1])}</p></header>
    <div class="tm-dos">${s1}${s2}</div>${s3}${s4}<div class="tm-dos">${s5}${s6}</div>`}
function html(c){
  if(TM.err&&!TM.r)return `<section class="box tm-wr"><h2>No se pudo abrir esta parte</h2><p>Revisa tu conexión y vuelve a intentar.</p><button type="button" class="btn accent" data-act="tmFresco">Intentar otra vez</button></section>`;
  if(TM.sel)return TM.det?piezaHTML(c,TM.det):`<div class="tm-sk"></div><div class="tm-sk"></div>`;
  if(TM.mk)return mkHTML(c);
  if(!TM.r)return `<div class="tm-sk c"></div><div class="tm-sk"></div>`;
  return caminoHTML()+conexHTML(c)+ideasHTML(c)+listaHTML()}
function pinta(){const el=document.getElementById("tm"),c=client();if(!el||!c||S.view!=="video"||TM.tab!=="idea")return;
  const a=document.activeElement,id=a&&/^tm-/.test(a.id||"")?a.id:"",p=a&&a.selectionStart,q=a&&a.selectionEnd,v=document.getElementById("tm-fin"),vs=v&&{src:v.getAttribute("src"),t:v.currentTime,on:!v.paused};
  el.classList.add("ya");el.innerHTML=html(c);
  const n=id&&document.getElementById(id);if(n){n.focus({preventScroll:true});try{n.setSelectionRange(p,q)}catch(e){}}
  const w=document.getElementById("tm-fin");if(w&&vs&&w.getAttribute("src")===vs.src&&vs.t){w.currentTime=vs.t;if(vs.on)w.play().catch(()=>{})}}
/* al cambiar de marca se borra todo lo de la anterior: nada de una marca se ve en otra */
function marca(cid){clearTimeout(TM.t);Object.assign(TM,{cid,r:null,err:"",sel:null,det:null,mk:null,ver:{},open:{},ed:null,nota:{},ped:"",cap:null,conf:null,up:null,busy:"",propia:"",fin:null,t0:Date.now()});carga()}
function vista(c){css();
  if(TM.cid!==c.id)marca(c.id);
  else if(Date.now()-(TM.t0||0)>20000){TM.t0=Date.now();carga();if(TM.sel)detalle()}else if(TM.sel)reloj();
  return `<section class="greet"><div class="hello"><h1>Videos desde una idea</h1><p class="sub">De lo que la marca pide a un video listo, sin salir de Brandloop.</p></div></section><div class="tb tm" id="tm">${html(c)}</div>`}

/* ---------- la pestaña dentro de «Editor de video» ---------- */
const pest=()=>`<div class="tm-tabs" role="tablist" aria-label="Editor de video">${[["idea","Desde una idea"],["grabado","Desde un video grabado"]].map(([k,t])=>`<button type="button" role="tab" data-act="tmTab" data-v="${k}" aria-selected="${TM.tab===k}">${t}</button>`).join("")}</div>`;
const _bv=bodyView;bodyView=function(c){if(S.view!=="video"||!c||!adm())return _bv(c);if(!TM.tab)TM.tab="idea";css();return pest()+(TM.tab==="idea"?vista(c):_bv(c))};
/* en «Contenidos del próximo mes» cada idea puede volverse video */
if(typeof wishCardTB==="function"){const _w=wishCardTB;wishCardTB=function(x,c,month){const h=_w.apply(this,arguments);if(!adm()||!x||!(x.text||x.link)||!S.canWrite)return h;css();return h.replace('<span class="spacer"></span>',`<span class="spacer"></span>${x.video?`<button type="button" class="btn sm" data-act="tmAbre" data-v="${E(x.video)}">Ver video</button>`:`<button type="button" class="btn sm" data-act="tmDe" data-m="${E(month)}" data-v="${E(x.id)}">Hacer video</button>`}`)}}
const alVideo=()=>{TM.tab="idea";if(S.view!=="video"&&A.view)A.view({dataset:{v:"video"}});else pinta()};
const toma=id=>((TM.det||{}).tomas||[]).find(t=>t.id===id);
const dosVeces=k=>{if(TM.conf===k){TM.conf=null;return true}TM.conf=k;pinta();clearTimeout(TM.ct);TM.ct=setTimeout(()=>{if(TM.conf===k){TM.conf=null;pinta()}},6000);return false};
const guardaE=(t,ch)=>hace("e"+t.id,"escena",{toma:t.id,escena:{que:t.que,prompt:t.base,tipo:t.tipo,segundos:t.segundos||5,...ch}});
async function ajusta(p){const a=(TM.r||{}).ajustes;if(!a)return;const antes={...a};Object.assign(a,p);pinta();try{TM.r.ajustes=(await fn("ajustes",{ajustes:p})).ajustes}catch(e){TM.r.ajustes=antes;di(e)}pinta()}
Object.assign(A,{
  tmTab:b=>{TM.tab=b.dataset.v;render()},
  tmConecta:async()=>{if(TM.busy)return;TM.busy="con";TM.aviso="";pinta();try{const r=await fn("conectar");if(!/^https:\/\/([a-z0-9-]+\.)*(imagine\.art|vyro\.ai)\//.test(r.url||""))throw {};if(window.BL_DEMO){TM.busy="";TM.aviso="ok";return carga(true)}location.assign(r.url)}catch(e){TM.busy="";di(e,"ImagineArt no respondió. Intenta otra vez en un momento");pinta()}},
  tmSuelta:async()=>{if(!dosVeces("suelta"))return;try{await fn("desconectar");toast("ImagineArt desconectado")}catch(e){di(e)}carga()},
  tmFresco:()=>{TM.err="";carga(true)},
  tmActivo:()=>ajusta({activo:!((TM.r||{}).ajustes||{}).activo}),
  tmTope:b=>ajusta({tope_marca:Math.max(0,Math.min(1000,((TM.r||{}).ajustes||{}).tope_marca+ +b.dataset.d))}),
  tmClip:b=>ajusta({clip:b.dataset.v}),
  tmTodas:()=>{TM.open.todas=1;pinta()},
  tmDe:b=>{let idea;if(b.dataset.v){const x=(((S.wishes||{})[b.dataset.m]||{}).items||[]).find(q=>q.id===b.dataset.v);if(!x)return;idea=deIdea(b.dataset.m,x)}else{const t=(TM.propia||"").trim();if(!t)return toast("Escribe la idea primero");idea={texto:t,tipo:"propia",fecha:"",enlace:"",imagenes:[],mes:"",id:"",por:""}}
    const mk={idea,fm:"9:16",n:6,w:0};if(TM.cid!==S.cid)marca(S.cid);Object.assign(TM,{mk,sel:null,det:null});alVideo();scrollTo({top:0})},
  tmFm:b=>{TM.mk.fm=b.dataset.v;pinta()},tmN:b=>{TM.mk.n=+b.dataset.v;pinta()},tmEscribe:escribe,
  tmAbre:b=>{if(TM.cid!==S.cid)marca(S.cid);abre(b.dataset.v);alVideo()},
  tmCierra:()=>{clearTimeout(TM.t);Object.assign(TM,{sel:null,det:null,mk:null,ed:null,conf:null});carga();pinta();scrollTo({top:0})},
  tmArch:async()=>{if(!dosVeces("arch"))return;try{await fn("archivar",{id:TM.sel});toast("Video quitado");A.tmCierra()}catch(e){di(e)}},
  tmVer:b=>{TM.ver[b.dataset.n]=+b.dataset.v;pinta()},
  tmTipo:b=>{const t=toma(b.dataset.t);if(t&&t.tipo!==b.dataset.v)guardaE(t,{tipo:b.dataset.v})},
  tmSeg:b=>{const t=toma(b.dataset.t);if(t)guardaE(t,{segundos:t.segundos+ +b.dataset.d})},
  tmOtra:b=>{const t=toma(b.dataset.t);if(t)guardaE(t,{})},
  tmEd:b=>{const t=toma(b.dataset.t);if(t){Object.assign(TM,{ed:t.id,edq:t.que,edp:t.base});pinta()}},
  tmNueva:()=>{Object.assign(TM,{ed:"nueva",edq:"",edp:""});pinta();const n=document.getElementById("tm-ed-que");n&&n.focus()},
  tmEdNo:()=>{TM.ed=null;pinta()},
  tmGuardaE:async()=>{const n=TM.ed==="nueva",t=n?null:toma(TM.ed);if(!TM.edq.trim())return toast("Escribe qué se ve");const e={que:TM.edq,prompt:n?TM.edq:TM.edp||TM.edq,tipo:t?t.tipo:"imagen",segundos:t?t.segundos||5:5};if(await hace("ed","escena",{...(t?{toma:t.id}:{}),escena:e})){TM.ed=null;pinta()}},
  tmQuita:b=>hace("q","quitar",{toma:b.dataset.t}),
  tmGenera:b=>{const t=toma(b.dataset.t);if(!t||(t.est>1&&!dosVeces(t.id)))return;hace("g","aprobar",{tomas:[{id:t.id,max:t.est}]},"Pedida a ImagineArt")},
  tmTodo:()=>{const p=grupos(TM.det).map(g=>g[g.length-1]).filter(t=>t.estado==="borrador");if(!p.length||!dosVeces("todo"))return;hace("g","aprobar",{tomas:p.map(t=>({id:t.id,max:t.est}))},"Pedidas a ImagineArt")},
  tmCambio:async b=>{const t=toma(b.dataset.t);if(!t)return;const nota=(TM.nota[t.id]||"").trim();if(!nota&&t.estado!=="dudosa")return toast("Escribe qué cambiarías");delete TM.ver[t.n];if(await hace("c","cambio",{toma:t.id,nota},"Versión nueva preparada. Falta generarla"))delete TM.nota[t.id]},
  tmAnima:b=>{const t=toma(b.dataset.t);if(!t)return;delete TM.ver[t.n];hace("a","animar",{toma:t.id,segundos:5},"Preparada. Elige los segundos y genérala")},
  tmGuion:()=>{TM.ed="guion";TM.edg=TM.det.ficha.guion||"";pinta()},
  tmGuionOk:async()=>{if(await hace("gu","ficha",{guion:TM.edg},"Guion guardado")){TM.ed=null;pinta()}},
  tmFin:b=>{TM.fin=+b.dataset.v;pinta()},
  tmPide:async b=>{const v=document.getElementById("tm-fin"),t=TM.ped.trim();if(!t)return toast("Escribe el cambio");if(await hace("p","pedir",{texto:t,final:b.dataset.v,segundo:v&&v.currentTime>.3?Math.round(v.currentTime*10)/10:null},"Cambio guardado")){TM.ped="";pinta()}},
  tmHecho:b=>{const x=TM.det.cambios.find(q=>q.id===b.dataset.v);if(x)hace("h","hecho",{cambio:x.id,hecho:!x.hecho})},
  tmIr:b=>{const v=document.getElementById("tm-fin");if(v){v.currentTime=+b.dataset.v;v.scrollIntoView({block:"center",behavior:"smooth"})}},
  tmParr:b=>hace("pa","parrilla",{final:b.dataset.v,caption:TM.cap||""},"Ya está en la parrilla, en Por aprobar")
});
async function sube(f){if(!f||TM.up!=null)return;if(!/^video\//.test(f.type||"")&&!/\.(mp4|mov|webm)$/i.test(f.name||""))return toast("Sube un video MP4 o MOV");if(f.size>500*1024*1024)return toast(ERR.muy_grande);
  const id=TM.sel;TM.up=0;pinta();
  try{const r=await fn("subir",{id,name:f.name,size:f.size});
    if(!window.BL_DEMO)await new Promise((ok,ko)=>{const x=new XMLHttpRequest();x.open("PUT",r.url);x.setRequestHeader("content-type",f.type||"video/mp4");x.upload.onprogress=e=>{if(!e.lengthComputable||TM.sel!==id)return;TM.up=Math.round(e.loaded/e.total*100);const el=document.getElementById("tm-up");if(el){el.style.setProperty("--p",TM.up+"%");el.querySelector("b").textContent=TM.up+" %"}};x.onload=()=>x.status>=200&&x.status<300?ok():ko({});x.onerror=()=>ko({});x.send(f)});
    await fn("subido",{id,final:r.final});TM.fin=null;toast("Video guardado")}catch(e){di(e,"No se pudo subir. Revisa tu conexión e intenta otra vez")}
  TM.up=null;await detalle();pinta()}
document.addEventListener("change",e=>{const t=e.target;if(t&&t.id==="tm-file"&&t.files&&t.files.length){const f=t.files[0];t.value="";sube(f)}});
document.addEventListener("input",e=>{const t=e.target,k=t&&t.dataset&&t.dataset.tm;if(!k)return;if(k==="nota")TM.nota[t.dataset.t]=t.value;else if(k==="idea"){if(TM.mk)TM.mk.idea.texto=t.value}else TM[{propia:"propia","ed-que":"edq","ed-prompt":"edp",guion:"edg",cap:"cap",ped:"ped"}[k]]=t.value});
document.addEventListener("toggle",e=>{const k=e.target&&e.target.dataset&&e.target.dataset.tmo;if(k)TM.open[k]=e.target.open?1:0},true);
/* regreso de ImagineArt: ?imagineart=ok|no|vencido|error */
try{const q=new URLSearchParams(location.search).get("imagineart");if(q&&/^(ok|no|vencido|error)$/.test(q)){TM.aviso=q;TM.tab="idea";history.replaceState(history.state,"",location.pathname+location.hash)}}catch(e){}

function css(){if(document.getElementById("tm-css"))return;const st=document.createElement("style");st.id="tm-css";st.textContent=`
.tm-tabs{display:inline-flex;gap:4px;padding:5px;border-radius:999px;background:var(--panel);border:1px solid var(--line);align-self:flex-start;max-width:100%}
.tm-tabs button{min-height:42px;padding:0 18px;border:0;border-radius:999px;background:none;color:var(--muted);font:600 14.5px var(--body);cursor:pointer}.tm-tabs button[aria-selected="true"]{background:var(--ink);color:var(--on-ink)}
.tm{display:flex;flex-direction:column;gap:18px;min-width:0}.tm .box{min-width:0}.tb.tm.ya .rise,.tb.tm.ya .wb-card{animation:none}.tm .spacer{flex:1}
.tm .btn{min-height:44px}.tm .btn.sm{min-height:38px}.tm .btn:disabled{opacity:.4}.tm a.btn{text-decoration:none}.tm .btn .i{width:17px;height:17px}
.tm .tb-phd{flex-wrap:wrap}.tm .tb-phd .t{flex:1 1 220px}.tm .tb-phd .n .i{width:22px;height:22px}
.tm textarea{width:100%;min-height:0;padding:12px 14px;border-radius:14px;font:500 15px/1.5 var(--body);resize:vertical}.tm textarea::placeholder{color:#8d94a1}
.tm-cam{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.tm-cam li{position:relative;display:grid;gap:6px;align-content:start;padding:18px;border-radius:22px;background:var(--panel);border:1px solid var(--line)}.tm-cam li:not(:last-child)::after{content:"";position:absolute;right:-12px;top:37px;width:12px;height:2px;background:var(--accent);opacity:.55}
.tm-cam .k{width:40px;height:40px;display:grid;place-items:center;border-radius:13px;background:var(--accent-soft);color:var(--accent)}.tm-cam .i{width:21px;height:21px}.tm-cam b{font-size:15.5px;margin-top:4px}.tm-cam p{margin:0;font-size:13.5px;line-height:1.45;color:var(--muted)}
.tm-con{display:grid;gap:16px}.tm-cx{display:flex;align-items:center;gap:18px 26px;flex-wrap:wrap}.tm-cx>div:not(.tm-num):not(.tm-uso){flex:1 1 320px;min-width:0}.tm-cx h2{margin:0;font:600 21px/1.25 var(--display);color:#fff}.tm-cx p{margin:6px 0 0;color:#a3a9b5;font-size:14.5px;line-height:1.5;max-width:66ch}
.tm-ic{width:54px;height:54px;flex:none;display:grid;place-items:center;border-radius:17px;color:#1b0d04;background:linear-gradient(135deg,#ffb057,#ff6a00)}.tm-ic .i{width:28px;height:28px}
.tm-num{display:grid;gap:4px}.tm-num b{font:600 46px/1 var(--display);color:#fff;font-variant-numeric:tabular-nums}.tm-num span,.tm-uso span{font-size:14px;color:#a3a9b5}.tm-uso{flex:1 1 240px;display:grid;gap:10px;min-width:0}.tm-uso b{color:#fff}.tm-uso i{height:8px;border-radius:9px;background:linear-gradient(90deg,#ff7a1a,#ffb057) 0/var(--p) 100% no-repeat rgba(255,255,255,.09)}
.tm-sw{display:inline-flex;align-items:center;gap:12px;min-height:44px;padding:0 6px;border:0;background:none;color:#eef0f4;font:600 14.5px var(--body);cursor:pointer}.tm-sw i{position:relative;width:46px;height:27px;border-radius:99px;background:rgba(255,255,255,.18);transition:background .2s}.tm-sw i::after{content:"";position:absolute;left:3px;top:3px;width:21px;height:21px;border-radius:50%;background:#fff;transition:transform .2s cubic-bezier(.3,.7,.2,1)}.tm-sw[aria-checked="true"] i{background:#1f9a62}.tm-sw[aria-checked="true"] i::after{transform:translateX(19px)}
.tm-av{margin:0 0 4px;padding:12px 16px;border-radius:14px;background:rgba(255,122,26,.12);border:1px solid rgba(255,122,26,.34);color:#ffd9bd;font-size:14.5px;line-height:1.45}.tm-av.ok{background:rgba(67,207,140,.12);border-color:rgba(67,207,140,.4);color:#a9efcb}.tm-gr+.tm-av,.tm-av+.tm-gr{margin-top:14px}
.tm-det summary,.tm-pr summary{cursor:pointer;font:600 14px var(--body);color:#ffb782;min-height:38px;display:flex;align-items:center;gap:8px;list-style:none}.tm-det summary::-webkit-details-marker,.tm-pr summary::-webkit-details-marker{display:none}.tm-det summary::after,.tm-pr summary::after{content:"";width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;rotate:45deg;translate:0 -2px;transition:rotate .2s}.tm-det[open]>summary::after,.tm-pr[open]>summary::after{rotate:225deg;translate:0 2px}
.tm-ajs{display:grid}.tm-ajs>div{display:flex;align-items:center;justify-content:space-between;gap:12px 20px;flex-wrap:wrap;padding:14px 0;border-top:1px solid rgba(255,255,255,.08)}.tm-ajs span{display:grid;gap:2px}.tm-ajs span b{font-size:15px;color:#fff}.tm-ajs em,.tm-op em{font-style:normal;font-size:13.5px;color:#a3a9b5}
.tm-nu{display:flex;align-items:center;gap:8px}.tm-nu b{min-width:44px;text-align:center;font-size:17px;color:#fff;font-variant-numeric:tabular-nums}.tm-nu button{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#eef0f4;cursor:pointer}.tm-nu button:disabled{opacity:.35}.tm-nu .i{width:17px;height:17px}
.tm-sg{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);justify-self:start}.tm-sg button{min-height:38px;padding:0 16px;border:0;border-radius:12px;background:none;color:#a3a9b5;font:600 14px var(--body);cursor:pointer}.tm-sg button[aria-pressed="true"]{background:#eef0f4;color:#14171f}
.tm-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.tm-row.fin{margin-top:18px}.tm .hint{color:#a3a9b5;font-size:14px}
.tm .wb-card p{display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.tm-mas{margin-top:14px}
.tm-new{margin-top:20px;padding-top:18px;border-top:1px solid rgba(255,255,255,.08);display:grid;gap:10px}.tm-new label,.tm-cap label{font:600 14.5px var(--body);color:#fff}.tm-new>div{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap}.tm-new textarea{flex:1 1 320px;width:auto}
.tm-vac{margin:0;color:#a3a9b5;font-size:14.5px;line-height:1.5}
.tm-li{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:12px}.tm-li button{display:flex;align-items:center;gap:14px;padding:10px;border-radius:20px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.04);color:#eef0f4;text-align:left;cursor:pointer;min-width:0;transition:border-color .2s}.tm-li button:hover{border-color:rgba(255,255,255,.3)}
.tm-li .p{width:60px;height:92px;flex:none;border-radius:13px;overflow:hidden;display:grid;place-items:center;background:rgba(255,255,255,.06);color:#8d94a1}.tm-li .p img,.tm-li .p video{width:100%;height:100%;object-fit:cover;display:block}.tm-li .p .i{width:24px;height:24px}.tm-li .t{display:grid;gap:5px;min-width:0}.tm-li b{font-size:15px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.tm-li em{font-style:normal;font-size:13.5px;color:#a3a9b5}.tm-li em.ok{color:#5fe0a1}.tm-li em.on{color:#ffb782}
.tm-dos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}.box .tm-dos{margin:18px 0}.tm-op{display:grid;gap:9px;align-content:start}.tm-op>b,.tm-se>b{font-size:14.5px;color:#fff}
.tm-se{display:grid;gap:12px;padding:18px;border-radius:18px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.08)}
.tm-adn{margin:0;display:grid;gap:14px}.tm-adn>div{display:grid;gap:5px}.tm-adn dt{font-size:13.5px;font-weight:600;color:#a3a9b5}.tm-adn dd{margin:0;font-size:15px;line-height:1.5;color:#eef0f4;overflow-wrap:anywhere}.tm-pal{display:flex;flex-wrap:wrap;gap:8px}.tm-pal i{width:34px;height:34px;border-radius:11px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
.tm-ref{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.tm-ref img{width:86px;height:86px;object-fit:cover;border-radius:14px}
.tm-wr{display:grid;justify-items:center;text-align:center;gap:12px;padding-block:64px!important}.tm-wr h2{margin:0;font:600 24px var(--display);color:#fff}.tm-wr p{margin:0;color:#a3a9b5;max-width:48ch;line-height:1.5}
.tm-gira{display:inline-block;width:18px;height:18px;flex:none;border-radius:50%;border:2.5px solid rgba(255,255,255,.18);border-top-color:#ff7a1a;animation:tmgi .9s linear infinite}.tm-wr .tm-gira{width:42px;height:42px;border-width:4px}@keyframes tmgi{to{transform:rotate(360deg)}}
.tm-top{display:flex;gap:10px;flex-wrap:wrap}.tm .tm-top .btn{background:var(--panel)!important;color:var(--fg)!important;border-color:var(--line)!important}
.tm-h h2{margin:0;font:600 clamp(24px,3vw,34px)/1.15 var(--display);letter-spacing:-.02em;color:var(--fg);text-wrap:balance;overflow-wrap:anywhere}.tm-h p{margin:6px 0 0;color:var(--muted)}
.tm-q{margin:0;padding:2px 0 2px 18px;border-left:3px solid #ff7a1a;font:500 18px/1.55 var(--body);color:#fff;white-space:pre-line;overflow-wrap:anywhere}.tm-de{margin:14px 0 0;font-size:14px;color:#a3a9b5;line-height:1.5}.tm .wish-ln{margin-top:12px}
.tm-es .tm-pr{margin-top:auto}.tm-pr{border-top:1px solid rgba(255,255,255,.08);padding-top:4px}.box>.tm-pr{margin-top:16px}.tm-pr p{margin:4px 0 8px;font-size:13.5px;line-height:1.55;color:#c3c8d2;white-space:pre-line;overflow-wrap:anywhere;max-height:260px;overflow:auto}
.tm-gu{margin:0;padding:0;list-style:none;counter-reset:g;display:grid;gap:4px}.tm-gu li{counter-increment:g;display:grid;grid-template-columns:34px minmax(0,1fr);align-items:baseline;padding:9px 0;font-size:16px;line-height:1.5;color:#eef0f4;max-width:90ch}.tm-gu li+li{border-top:1px solid rgba(255,255,255,.06)}.tm-gu li::before{content:counter(g);font:700 14px var(--display);color:#ffa65a}
.tm-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(250px,100%),1fr));gap:16px}
.tm-es{display:flex;flex-direction:column;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);overflow:hidden;min-width:0}.tm-es .m{position:relative;aspect-ratio:var(--ar);max-height:440px;width:100%;background:#0e1116;overflow:hidden}.tm-es .m>img,.tm-es .m>video{width:100%;height:100%;object-fit:contain;display:block}
.tm-es:has(.tm-ph:not(.re)) .m{aspect-ratio:auto}.tm-ph{position:relative;min-height:150px;display:flex;flex-direction:column;gap:10px;padding:16px;height:100%}.tm-ph.re{padding-top:62px;justify-content:flex-end}.tm-ph.re>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.tm-ph.re::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(rgba(8,9,12,.5),rgba(8,9,12,.86))}.tm-ph.re>:not(img){position:relative;z-index:2}.tm-ph.re em{margin-top:0}.tm-ph .nn{font:700 26px/1 var(--display);color:#ffa65a}.tm-ph p{margin:0;font:500 16px/1.45 var(--body);color:#eef0f4;overflow-wrap:anywhere}.tm-ph em{margin-top:auto;display:flex;align-items:center;gap:10px;font-style:normal;font-size:14px;font-weight:600;color:#ffb782}.tm-ph em.mal{color:#ff9b9b}.tm-ph.on{background:linear-gradient(100deg,transparent 30%,rgba(255,122,26,.1) 50%,transparent 70%) 0 0/220% 100%;animation:tmsk 2s linear infinite}@keyframes tmsk{to{background-position:-220% 0}}
.tm-es .b{flex:1;display:flex;flex-direction:column;gap:12px;padding:14px 16px;min-width:0}.tm-es .b .btn{width:100%}.tm-es .tm-row .btn{width:auto;flex:1}.tm-es label{display:grid;gap:7px;font:600 13.5px var(--body);color:#c3c8d2}.tm-que{margin:0;font-size:14.5px;line-height:1.45;color:#eef0f4;overflow-wrap:anywhere}
.tm-es .tm-sg{display:grid;grid-template-columns:1fr 1fr;justify-self:stretch}.tm-nu.s{justify-content:space-between}
.tm-lk{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;font-size:14px;color:#a3a9b5}.tm-lk button,.tm-lk a,.tm-cl span button{min-height:36px;display:inline-flex;align-items:center;padding:0;border:0;background:none;color:#ffb782;font:600 14px var(--body);cursor:pointer;text-decoration:none}.tm-lk button:hover,.tm-lk a:hover{text-decoration:underline}
.tm-no{margin:0;padding:11px 13px;border-radius:13px;background:rgba(255,122,26,.1);font-size:14px;line-height:1.45;color:#ffd9bd;overflow-wrap:anywhere}.tm-no b{display:block;font-size:13px;color:#ffb782}.tm-no.mal{background:rgba(255,107,107,.1);color:#ffd0d0}.tm-no.mal b{color:#ff9b9b}
.tm-vs{position:absolute;left:10px;top:10px;display:flex;gap:4px;padding:4px;border-radius:13px;background:rgba(8,9,12,.78)}.tm-vs button{min-width:38px;min-height:34px;border:0;border-radius:10px;background:none;color:#c3c8d2;font:600 13.5px var(--body);cursor:pointer}.tm-vs button[aria-pressed="true"]{background:#eef0f4;color:#14171f}.tm-vs.c{position:static;justify-self:center;background:rgba(255,255,255,.06);width:max-content;margin:14px auto 0}
.tm-cb{display:grid;gap:9px}.tm-ad{min-height:150px;display:grid;place-content:center;justify-items:center;gap:8px;border-radius:20px;border:1.5px dashed rgba(255,255,255,.2);background:none;color:#a3a9b5;font:600 14.5px var(--body);cursor:pointer}.tm-ad:hover{color:#fff;border-color:rgba(255,255,255,.45)}
.tm-fin{aspect-ratio:var(--ar);max-height:560px;margin:0 auto 14px;border-radius:20px;overflow:hidden;background:#000;max-width:100%}.tm-fin video{width:100%;height:100%;display:block}
.tm-up{position:relative;display:flex;justify-content:space-between;gap:12px;padding:15px 18px;border-radius:16px;background:rgba(255,255,255,.06);color:#fff;font-weight:600;overflow:hidden;isolation:isolate}.tm-up i{position:absolute;inset:0;z-index:-1;width:var(--p);background:rgba(255,122,26,.35);transition:width .25s linear}
.tm-cap{display:grid;gap:10px;margin-top:18px}.tm-ok{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:18px;color:#a9efcb;font-weight:600;font-size:14.5px}.tm-ok .i{width:22px;height:22px}.tm-ok span{flex:1 1 180px}
.tm-pi{padding:8px 14px;border-radius:99px;background:rgba(255,122,26,.16);color:#ffb782;font:600 13.5px var(--body)}
.tm-cl{list-style:none;margin:18px 0 0;padding:0;display:grid}.tm-cl li{display:flex;gap:14px;padding:13px 0;border-top:1px solid rgba(255,255,255,.08)}.tm-cl li>button{width:30px;height:30px;flex:none;display:grid;place-items:center;border-radius:10px;border:1.5px solid rgba(255,255,255,.3);background:none;color:transparent;cursor:pointer;position:relative}.tm-cl li>button::before{content:"";position:absolute;inset:-8px}.tm-cl li>button .i{width:17px;height:17px;stroke-width:2.6}.tm-cl li.ok>button{background:#1f9a62;border-color:#1f9a62;color:#fff}.tm-cl p{margin:3px 0 0;line-height:1.5;color:#eef0f4;overflow-wrap:anywhere}.tm-cl li.ok p{color:#8d94a1;text-decoration:line-through}.tm-cl span{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;font-size:13.5px;color:#a3a9b5}
.tm-sk{min-height:300px;border-radius:26px;background:linear-gradient(100deg,var(--panel) 30%,var(--inner) 50%,var(--panel) 70%) 0 0/220% 100%;animation:tmsk 1.6s linear infinite}.tm-sk.c{min-height:120px}
.tm :focus-visible,.tm-tabs :focus-visible{outline:2px solid #ff7a1a;outline-offset:2px}
@media (max-width:1180px){.tm-cam{grid-template-columns:repeat(auto-fit,minmax(190px,1fr))}.tm-cam li::after{display:none}}
@media (max-width:900px){.tm-dos{grid-template-columns:minmax(0,1fr)}}
@media (max-width:560px){.tm-tabs{display:grid;grid-template-columns:1fr 1fr;align-self:stretch;border-radius:20px}.tm-tabs button{padding:0 8px;border-radius:15px;font-size:13.5px;line-height:1.2}.tb.tm.tb .box{padding:20px 16px}.tm-cam{grid-template-columns:minmax(0,1fr);gap:8px}.tm-cam li{grid-template-columns:40px minmax(0,1fr);gap:2px 14px;padding:13px}.tm-cam .k{grid-row:1/3}.tm-cam b{margin:0}.tm-cx .btn,.tm-new .btn,.tm-row.fin .btn.lg{width:100%}.tm-q{font-size:16.5px}.tm-sg button{padding:0 13px}}
@media (prefers-reduced-motion:reduce){.tm *,.tm *::before,.tm *::after{animation:none!important;transition:none!important}}
`;document.head.appendChild(st)}
})();
