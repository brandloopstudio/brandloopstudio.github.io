/* Brandloop · Editor de video (Lu, 27 dic 2026), para todas las marcas.
   La persona sube un video hablando a la cámara y vuelve editado con la identidad de esa marca: palabras clave gigantes,
   acercamientos, recorte del fondo, gráficos, sonidos y logo. Hay tres estilos: Con todo, Intermedio y Limpio. Cada marca puede dejar uno fijo y cambiarlo cuando quiera.
   La pantalla enseña cómo se va editando: original y editado lado a lado, la lista de pasos y la línea de tiempo.
   Todo lo que se ve sale del trabajo real (función bl-video, modos estado y detalle); aquí no se inventa ningún avance.
   Los topes (videos por cuenta, rondas de cambios) son ajustes que solo cambia la directora.
   Mientras la máquina que edita no esté conectada, solo la administradora ve esta sección, y para ella el video se edita aquí
   mismo, en su computadora (modo «aquí»): no se sube, no queda en ninguna marca y se borra al aceptarlo o rechazarlo.
   Carga antes de menu.js. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof bodyView!=="function")return;
const E=s=>esc(s==null?"":String(s));
const adm=()=>typeof ofAdm==="function"?ofAdm():false;
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const MAXS=180,MINS=5;                                   /* segundos: lo que edita bien y a un costo sano */
const VD={cid:null,r:null,err:"",sel:null,det:null,f:null,fotos:[],logo:null,marca:null,estilo:null,nota:"",up:null,cam:null,aj:null,t:null,seen:{}};
window.BL_VIDEO=VD;

const PASOS=[["preparar","Preparar tu video",3],["escribir","Escuchar y escribir lo que dices",6],["guion","Elegir las palabras clave",5],["cortar","Quitar silencios y muletillas",3],["recortar","Separarte del fondo",30],["revisar","Armar las escenas y revisar que nada se encime",3],["dibujar","Dibujar cada cuadro",38],["sonido","Poner los sonidos y el volumen",9],["entregar","Dejarlo en tu parrilla",3]];
const PESO=[4,22,5,1,24,1,40,2,1];                       /* cuánto pesa cada paso cuando se edita en esta computadora */
const NESC={gancho:"Gancho",carrusel:"Tarjetas",papel:"Papel",primer_plano:"Primer plano",marco:"Recorte",lista:"Lista",foto:"Tu foto",limpio:"Respiro",muro:"Muro",revista:"Portada",tira:"Película",garabato:"Trazos",aro:"Listón",ecos:"Siluetas",cierre:"Logo"};
const ESTILOS={collage:["Con todo","Fondos de color, recortes, tarjetas y muchos cambios de escena."],cine:["Intermedio","Tu video real con acercamientos y palabras grandes detrás de ti."],limpio:["Limpio","Solo tú, cortes suaves y palabras clave con el color de la marca."]};
const I=(p,c)=>`<svg class="${c||"i"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICO={play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',pausa:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',ok:'<path d="M5 12.5 10 17 19 7.5"/>',baja:'<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>',foto:'<rect x="3.5" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m4.5 17 5-4.5 3.5 3 3-2.5 4 3.5"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',mas:'<path d="M12 5v14M5 12h14"/>',menos:'<path d="M5 12h14"/>',cam:'<rect x="3" y="6.5" width="12.5" height="11" rx="3"/><path d="m15.5 11 5.5-3v8l-5.5-3"/>',atras:'<path d="M15 5l-7 7 7 7"/>'};
const seg=n=>{n=Math.max(0,Math.round(+n||0));return `${Math.floor(n/60)}:${String(n%60).padStart(2,"0")}`};
const s1=n=>(Math.round(n*10)/10).toString().replace(".",",");
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const dia=t=>{const d=new Date(+t||0);return `${d.getDate()} de ${MES[d.getMonth()]}`};
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;

/* ---------- colores de la marca para las muestras de estilo ---------- */
function tonos(c){const h=[...brandPal(c).map(p=>p.hex),c.color].filter(x=>/^#[0-9a-f]{6}$/i.test(x||""));
  const f=x=>{const [r,g,b]=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b);return {x,l:.299*r+.587*g+.114*b,s:M?(M-m)/M:0}};
  const L=h.map(f);const viv=L.filter(o=>o.l>.18&&o.l<.9&&o.s>.25).sort((a,b)=>b.s*(1-Math.abs(b.l-.5))-a.s*(1-Math.abs(a.l-.5)))[0]||f("#8a8f99");const osc=L.filter(o=>o.l<.32).sort((a,b)=>a.l-b.l)[0]||f("#17120e");
  return {ac:viv.x,tx:osc.x,on:viv.l>.62?osc.x:"#ffffff"}}
const BUSTO='M100 268V232c0-34 24-52 52-58 8-2 12-8 12-16v-10c-13-9-21-26-21-46 0-34 18-56 45-56s45 22 45 56c0 20-8 37-21 46v10c0 8 4 14 12 16 28 6 52 24 52 58v36z';
const FUENTE=/^[A-Za-z0-9 ]{2,40}$/;
const claro=x=>{let v=[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));for(let i=0;i<14&&(.299*v[0]+.587*v[1]+.114*v[2])<125;i++)v=v.map(n=>Math.round(n+(255-n)*.14));return `rgb(${v})`};  /* para que el color se lea sobre oscuro */
/* La muestra se mueve como el estilo de verdad, con el color, la letra y el logo de la marca. Si ya hay video elegido, sale un cuadro de ese video. */
function muestra(c,k){k=ESTILOS[k]?k:"collage";const T=tonos(c),fo=VD.f&&VD.f.cuadro,ft=((c||{}).fonts||{}).display,fam=ft&&FUENTE.test(ft)?`'${ft}',`:"",lg=VD.logo?VD.logo.url:c.logoOnDark||c.logoUrl||"";
  if(fam&&typeof ensureFontLink==="function")ensureFontLink("https://fonts.googleapis.com/css2?family="+ft.trim().replace(/ +/g,"+")+":wght@400;700&display=swap");
  const bu=`<svg class="vd-bu" viewBox="60 36 256 232" preserveAspectRatio="xMidYMax meet"><path d="${BUSTO}" fill="#3b3f48"${k==="collage"?' stroke="#fff" stroke-width="12" stroke-linejoin="round" paint-order="stroke"':""}/><path d="M188 46c27 0 45 22 45 56 0 20-8 37-21 46v10c0 8 4 14 12 16 28 6 52 24 52 58v36h-60c10-60 6-150-28-222z" fill="rgba(0,0,0,.16)"/></svg>`;
  const yo=fo?`<img class="vd-yo" src="${E(fo)}" alt="">`:bu,w=(a,b)=>`<b class="u">${a}</b><b class="d">${b}</b>`;
  const x={collage:`<i class="ry"></i><i class="pa"></i>${w("tu idea","al frente")}<span class="qu">${yo}</span><i class="li"><em>${"tu idea al frente · ".repeat(6)}</em></i><i class="ca a"></i><i class="ca b"></i>`,
    cine:`<span class="qu">${yo}</span><i class="hl"></i>${w("tu idea","con luz")}${fo?"":`<span class="qu fr">${yo}</span>`}<i class="on">${"<u></u>".repeat(15)}</i>`,
    limpio:`<span class="qu">${yo}</span><i class="gl"></i><span class="fr1"><small>tu mensaje</small><b>claro</b></span><span class="fr2"><small>una idea</small><b>a la vez</b></span>`}[k];
  return `<span class="vd-mu ${k==="collage"?"coll":k}${fo?" foto":""}" style="--ac:${T.ac};--tx:${T.tx};--on:${T.on};--lz:${claro(T.ac)};--fm:${fam}var(--display)" aria-hidden="true">${x}${lg?`<img class="lg" src="${E(lg)}" alt="">`:""}</span>`}

/* ---------- servidor ---------- */
const fn=(mode,b)=>window.BL_FN("bl-video",{mode,cid:VD.cid,...(b||{})});
const abierto=()=>!!(VD.r&&VD.r.cupo&&(VD.r.abierto||VD.r.editor));
const aqui=()=>!!(adm()&&VD.r&&VD.r.nav&&!abierto());    /* se edita en la computadora de la directora */
async function carga(){const cid=VD.cid;if(!cid||VD.busy)return;VD.busy=1;
  try{const r=await fn("estado");if(cid!==VD.cid)return;VD.r=r||{};VD.err="";if(!VD.estilo)VD.estilo=(r&&(r.fijo||r.estilo))||"collage";
    const L=VD.r.list||[];for(const j of L)if(j.status==="listo_app"&&j.post)await aParrilla(cid,j);
    if(!VD.sel){const v=L.find(j=>vivo(j));if(v)abre(v.id)}}
  catch(e){if(cid===VD.cid){VD.r=VD.r||{};VD.err=(e&&e.code)||"failed"}}
  finally{VD.busy=0;if(cid===VD.cid)pinta()}
  if(cid===VD.cid&&VD.marca==null)fotosMarca(cid)}
const vivo=j=>j&&(j.status==="en_cola"||j.status==="editando");
/* marcas sin llave de agentes: la página guarda la pieza en la parrilla con la llave de quien está dentro */
async function aParrilla(cid,j){if(S.cid!==cid||!S.canWrite)return;try{await S.db.doc(`clients/${cid}/posts/video-${j.id}`).set(j.post);await window.BL_FN("bl-video",{mode:"importado",cid,id:j.id});j.postId="video-"+j.id;j.status="listo"}catch(e){}}
async function detalle(id){if(id==="aqui")return;const cid=VD.cid;try{const d=await fn("detalle",{id});if(cid!==VD.cid||VD.sel!==id)return;const a=VD.det;VD.det=d;
    if(a&&a.id===d.id&&a.status===d.status&&vivo(d)&&document.getElementById("vd-steps"))parche(a,d);else{if(a&&a.id===d.id&&vivo(a)&&!vivo(d)){toast(d.status==="error"?"No se pudo editar ese video":"Tu video está listo");carga()}pinta()}}
  catch(e){if(VD.sel===id&&!VD.det){VD.sel=null;toast("No se pudo abrir ese video");pinta()}}
  reloj()}
function reloj(){clearTimeout(VD.t);if(!VD.sel||VD.sel==="aqui"||(VD.det&&!vivo(VD.det)))return;VD.t=setTimeout(()=>{if(S.view!=="video")return;if(document.hidden)return reloj();detalle(VD.sel)},window.BL_DEMO?1200:5000)}
function abre(id){VD.sel=id;VD.det=null;VD.cam=null;detalle(id)}
async function fotosMarca(cid){VD.marca=[];try{const q=await S.db.collection(`clients/${cid}/archivos`).get();if(cid!==VD.cid)return;
    VD.marca=q.docs.map(d=>d.data()).filter(x=>x&&/^https:/.test(x.url||"")&&/\/object\/public\/assets\//.test(x.url)&&(/^image\/(png|jpe?g|webp)/.test(x.type||"")||/\.(png|jpe?g|webp)$/i.test(x.name||""))).slice(0,12).map(x=>({url:x.url,name:x.name||"Foto de la marca"}));if(VD.marca.length)pinta()}catch(e){}}

/* ---------- subir ---------- */
function put(url,file,type,on){return new Promise((ok,ko)=>{const x=new XMLHttpRequest();x.open("PUT",url);x.setRequestHeader("content-type",type);x.upload.onprogress=e=>{if(e.lengthComputable&&on)on(e.loaded/e.total)};x.onload=()=>x.status>=200&&x.status<300?ok():ko({code:"upload"});x.onerror=()=>ko({code:"network"});x.send(file)})}
function mide(file){return new Promise(ok=>{const url=URL.createObjectURL(file),v=document.createElement("video");v.preload="metadata";v.muted=true;v.onloadedmetadata=()=>ok({url,dur:v.duration,w:v.videoWidth,h:v.videoHeight});v.onerror=()=>ok({url,dur:0,w:0,h:0});v.src=url})}
async function elige(file){if(!file)return;if(!/^video\//.test(file.type||"")&&!/\.(mp4|mov|m4v|webm)$/i.test(file.name||"")){toast("Sube un video MP4 o MOV");return}
  if(file.size>1024*1024*1024){toast("El video pesa más de 1 GB. Grábalo en 1080p y vuelve a subirlo");return}
  const m=await mide(file);if(isFinite(m.dur)&&m.dur){if(aqui()&&m.dur>95){toast("Por ahora aquí se editan videos de hasta 90 segundos");return}if(m.dur>MAXS+1){toast("El video dura más de 3 minutos. Sube uno más corto");return}if(m.dur<MINS){toast("El video es muy corto. Graba al menos 5 segundos");return}}
  if(VD.f)URL.revokeObjectURL(VD.f.url);const f=VD.f={file,...m};pinta();cuadro(f).then(u=>{if(u&&VD.f===f){f.cuadro=u;pinta()}})}
/* un cuadro del video elegido, para enseñarlo en las muestras de estilo; si el navegador no puede leerlo, queda la silueta */
function cuadro(f){return new Promise(ok=>{const v=document.createElement("video"),t=setTimeout(()=>ok(""),8000),fin=u=>{clearTimeout(t);v.removeAttribute("src");ok(u)};v.muted=true;v.playsInline=true;v.preload="auto";v.onerror=()=>fin("");v.onloadeddata=()=>{v.currentTime=Math.min(1.2,(f.dur||2)/3)};v.onseeked=()=>{try{const g=document.createElement("canvas"),k=Math.min(1,540/v.videoWidth);g.width=Math.round(v.videoWidth*k);g.height=Math.round(v.videoHeight*k);g.getContext("2d").drawImage(v,0,0,g.width,g.height);fin(g.toDataURL("image/jpeg",.8))}catch(e){fin("")}};v.src=f.url})}
async function achica(file){const im=await createImageBitmap(file),k=Math.min(1,1600/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);const g=cv.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,cv.width,cv.height);g.drawImage(im,0,0,cv.width,cv.height);return new Promise(ok=>cv.toBlob(ok,"image/jpeg",.9))}
const ES_LOGO=/logo|isotipo|imagotipo|isologo/i;
/* el logo se guarda con su transparencia; si trae fondo liso, el motor se lo quita */
async function ponLogo(f){if(!f)return;if(!/^image\//.test(f.type||"")){toast("Sube el logo como imagen, de preferencia PNG");return}const url=URL.createObjectURL(f),ok=await new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src=url});if(!ok){URL.revokeObjectURL(url);toast("No se pudo leer ese logo. Prueba con un PNG");return}quitaLogo();VD.logo={url,name:f.name};pinta()}
function quitaLogo(){if(VD.logo&&/^blob:/.test(VD.logo.url))URL.revokeObjectURL(VD.logo.url);VD.logo=null}
async function sumaFotos(fs){for(const f of [...fs]){if(aqui()&&!VD.logo&&ES_LOGO.test(f.name||"")){await ponLogo(f);if(VD.logo)toast("Esa imagen es un logo: la puse como el logo de este video");continue}if(VD.fotos.length>=6){toast("Puedes sumar hasta 6 fotos");break}if(!/^image\//.test(f.type||""))continue;try{const b=await achica(f);VD.fotos.push({blob:b,url:URL.createObjectURL(b),name:f.name})}catch(e){toast("No se pudo leer una de las fotos")}}pinta()}
async function manda(){const c=client(),f=VD.f;if(!c||!f||VD.up)return;if(aqui())return edita(c,f);const cid=VD.cid;VD.up={p:0,t:"Subiendo tu video"};pinta();
  const prop=VD.fotos.filter(x=>x.blob);
  try{const r=await fn("subir",{name:f.file.name,size:f.file.size,fotos:prop.length});
    const avanza=p=>{if(!VD.up)return;VD.up.p=p;const el=document.getElementById("vd-up");if(el){el.style.setProperty("--p",(p*100).toFixed(1)+"%");const n=el.querySelector("em");if(n)n.textContent=Math.round(p*100)+" %"}};
    if(window.BL_DEMO){for(let i=1;i<=12;i++){await new Promise(k=>setTimeout(k,110));avanza(i/12)}}
    else{for(let i=0;i<prop.length;i++)if(r.fotos&&r.fotos[i])await put(r.fotos[i].url,prop[i].blob,"image/jpeg");await put(r.url,f.file,f.file.type||"video/mp4",avanza)}
    let k=0;const imagenes=VD.fotos.map(x=>x.blob?{foto:k++,desc:x.name||""}:{url:x.url,desc:x.name||""});
    const brand={name:c.name,tono:c.voice||c.tone||"",logoUrl:c.logoUrl||"",logoOnDark:c.logoOnDark||"",color:c.color||"",palette:brandPal(c).map(p=>p.hex)};
    await fn("encolar",{id:r.id,estilo:VD.estilo,imagenes,notas:VD.nota,brand});
    if(cid!==VD.cid)return;URL.revokeObjectURL(f.url);VD.f=null;VD.fotos=[];VD.nota="";VD.up=null;abre(r.id);carga();pinta();scrollTo({top:0,behavior:RM()?"auto":"smooth"})}
  catch(e){if(cid!==VD.cid)return;VD.up=null;toast(e&&e.code==="sin_cupo"?"Ya no quedan videos disponibles":e&&e.code==="paused"?"La marca está en pausa":"No se pudo subir. Revisa tu conexión e intenta otra vez");carga();pinta()}}

/* ---------- editar aquí: el motor corre en esta computadora ---------- */
let motor;
async function trae(){if(!motor){const r=await fn("nav-motor");const u=URL.createObjectURL(new Blob([r.codigo],{type:"text/javascript"}));try{motor=await import(u)}finally{URL.revokeObjectURL(u)}}return motor}
const NOTA_AQUI="No se pudo editar en esta computadora. Abre Brandloop otra vez en Chrome y vuelve a intentar.";
async function edita(c,f){const cid=VD.cid,k=VD.vez=(VD.vez||0)+1,sigo=()=>VD.cid===cid&&VD.vez===k;let id="",luz=null;const est=ESTILOS[VD.estilo]?VD.estilo:"collage";
  VD.sel="aqui";VD.vivo=null;VD.det={id:"aqui",aqui:1,name:f.file.name.replace(/\.[a-z0-9]+$/i,""),status:"editando",estilo:est,original:f.url,avance:{paso:"preparar",pct:0}};pinta();scrollTo({top:0,behavior:RM()?"auto":"smooth"});
  const pon=(ch,av)=>{if(!sigo())return;const a=VD.det;VD.det={...a,...ch,avance:{...a.avance,...(av||{})}};if(S.view!=="video")return;if(ch.status||!document.getElementById("vd-steps"))pinta();else{parche(a,VD.det);vivoPon()}};
  try{luz=await navigator.wakeLock.request("screen")}catch(e){}
  try{const m=await trae();VD.vivo=document.createElement("canvas");VD.vivo.width=540;VD.vivo.height=960;
    const r=await m.edita({file:f.file,estilo:est,base:new URL("editor/",document.baseURI).href,marca:{name:c.name,color:c.color||"",fonts:c.fonts||{},palette:brandPal(c).map(p=>p.hex),logoUrl:VD.logo?VD.logo.url:c.logoUrl||"",logoOnDark:VD.logo?VD.logo.url:c.logoOnDark||""},fotos:VD.fotos.map(x=>x.url),lienzo:VD.vivo,seguir:sigo,
      piensa:async(palabras,dur)=>{const pide=()=>fn("nav-guion",{palabras,dur,notas:VD.nota,brand:{name:c.name,tono:c.voice||c.tone||""},imagenes:VD.fotos.map(x=>x.name||"")});
        try{let g;try{g=await pide()}catch(e){if(e&&e.code!=="guion_fallo"&&e.code!=="network")throw e;g=await pide()}id=g.id;return g}catch(e){throw Object.assign(new Error(String((e&&e.message)||e)),{code:e&&e.code,amable:e&&e.code==="tope_dia"?"Ya se hicieron todas las pruebas de hoy. Mañana se puede otra vez.":"No se pudieron elegir las palabras clave, así que no lo edité a medias. Intenta otra vez en un minuto."})}},
      paso:(p,pct,x)=>pon({},{paso:p,pct,...(x||{})})});
    if(!sigo())return;pon({status:"listo",prueba:id,informe:r.informe,avisos:r.avisos||[],file:r.video,final:URL.createObjectURL(r.video),poster:r.poster?URL.createObjectURL(r.poster):"",caption:r.guion.caption||"",hashtags:r.guion.hashtags||[],name:r.guion.titulo||VD.det.name});toast("Tu video está listo");
    fn("nav-fin",{id,que:"listo",informe:r.informe}).catch(()=>{})}
  catch(e){if(window.console)console.error("editor:",e);if(sigo()){pon({status:"error",error:(e&&e.amable)||NOTA_AQUI});fn("nav-fin",{id,que:"error",informe:{error:String((e&&e.message)||(e&&e.code)||e).slice(0,300),nav:navigator.userAgent.slice(0,200),paso:VD.det&&VD.det.avance.paso}}).catch(()=>{})}}
  finally{VD.vivo=null;try{luz&&luz.release()}catch(e){}}}
function vivoPon(){const d=VD.det,el=document.getElementById("vd-edi");if(!el||!d||!d.aqui||!VD.vivo||d.status!=="editando"||!["dibujar","sonido","entregar"].includes(d.avance.paso)||VD.vivo.parentNode===el)return;el.innerHTML='<span class="vd-cap">Así se va dibujando</span>';el.prepend(VD.vivo)}
function suelta(){const d=VD.det||{};if(d.aqui)[d.final,d.poster].forEach(u=>u&&URL.revokeObjectURL(u));if(VD.f)URL.revokeObjectURL(VD.f.url);VD.f=null;VD.fotos=[];quitaLogo();VD.nota="";VD.cam=null;VD.sel=null;VD.det=null}
async function decide(que){const d=VD.det;if(!d||!d.aqui)return;const nota=(VD.cam&&VD.cam.txt||"").trim();suelta();pinta();scrollTo({top:0});toast(que==="aceptado"?"Aceptado. El video de prueba ya se quitó":"Rechazado. El video de prueba ya se quitó");try{await fn("nav-fin",{id:d.prueba,que,nota})}catch(e){}}
window.addEventListener&&window.addEventListener("beforeunload",e=>{if(VD.det&&VD.det.aqui&&VD.det.status!=="error"){e.preventDefault();e.returnValue=""}});

/* ---------- la mesa: pasos, texto y línea de tiempo ---------- */
const iPaso=d=>d.status==="listo"||d.status==="listo_app"||d.status==="importado"?PASOS.length:d.status==="en_cola"?-1:Math.max(0,PASOS.findIndex(p=>p[0]===((d.avance||{}).paso||"preparar")));
function total(d){const k=iPaso(d);if(k>=PASOS.length)return 1;let s=0;const W=i=>d.aqui?PESO[i]:PASOS[i][2];PASOS.forEach((p,i)=>{if(i<k)s+=W(i);else if(i===k)s+=W(i)*(+((d.avance||{}).pct)||0)});return s/100}
function dato(d,k){const a=d.avance||{};
  if(k==="preparar"&&a.original)return `${seg(a.original)} de grabación`;
  if(k==="escribir"&&a.descarga&&!a.palabras)return `Descargando lo necesario (${a.descarga} MB). Solo pasa la primera vez`;
  if(k==="escribir"&&a.palabras)return pl(a.palabras.length,"palabra","palabras");
  if(k==="guion"&&a.escenas)return pl(a.escenas.reduce((n,e)=>n+(e.g||[]).length,0),"palabra clave","palabras clave");
  if(k==="cortar"&&a.cortes&&a.original){const q=a.original-a.cortes.reduce((n,c)=>n+c[1]-c[0],0);return q>.15?`${s1(q)} s de silencio fuera`:"No había silencios que quitar"}
  if(k==="revisar"&&a.escenas)return `${pl(a.escenas.length,"escena","escenas")}${a.revision?a.revision.arreglos?`, ${pl(a.revision.arreglos,"corrección","correcciones")}`:", todo en su lugar":""}`;
  return ""}
function pasosHTML(d){const k=iPaso(d),a=d.avance||{};return PASOS.map((p,i)=>{const st=i<k?"ok":i===k?"on":"";const x=dato(d,p[0]);const pc=i===k&&a.pct>0&&a.pct<1?Math.round(a.pct*100)+" %":"";
  return `<li class="${st}"${st==="on"?' aria-current="step"':""}><i>${i<k?I(ICO.ok):""}</i><span><b>${d.aqui&&p[0]==="entregar"?"Guardar el video":p[1]}</b>${x&&i<=k?`<em>${E(x)}</em>`:""}</span>${pc?`<u>${pc}</u>`:""}</li>`}).join("")}
function palabrasHTML(d){const P=(d.avance||{}).palabras;if(!P||!P.length)return `<p class="vd-vac">Aquí aparece lo que dices en el video, con las palabras clave marcadas.</p>`;
  const nuevo=VD.seen.pal!==d.id+P.some(w=>w.k);VD.seen.pal=d.id+P.some(w=>w.k);
  return `<p class="vd-pal${nuevo&&!RM()?" in":""}">${P.map((w,i)=>`<span style="--i:${Math.min(i,60)}"${w.k?' class="k"':""}>${E(w.w)}</span>`).join(" ")}</p>`}
function tiempoHTML(d){const a=d.avance||{},es=a.escenas,k=iPaso(d),D=(es&&a.final)||a.original||0;
  if(!D)return `<div class="vd-tl vac"><p>La línea de tiempo se llena mientras se edita.</p></div>`;
  const x=t=>Math.max(0,Math.min(100,t/D*100)),blo=(i,f,h,cl,tt)=>`<span class="${cl}" style="left:${x(i).toFixed(2)}%;width:${Math.max(.4,x(f)-x(i)).toFixed(2)}%"${tt?` title="${E(tt)}"`:""}>${h||""}</span>`;
  const paso=D>90?15:D>40?10:D>18?5:2;let rg="";for(let t=0;t<D-.4;t+=paso)rg+=`<span style="left:${x(t).toFixed(2)}%">${seg(t)}</span>`;
  const V=es?es.map((e,i)=>blo(e.i,e.f,`<b>${NESC[e.t]||""}</b>`,"es t"+(e.t==="cierre"?"c":i%3),`${NESC[e.t]||""}, ${s1(e.f-e.i)} s`)).join("")
    :a.cortes?a.cortes.map(c=>blo(c[0],c[1],"","es t0")).join(""):blo(0,D,"<b>Tu video</b>","es raw");
  const G=es?es.filter(e=>(e.g||[]).length).map(e=>blo(e.i,e.f,`<b>${E(e.g.join(" "))}</b>`,"kw",e.g.join(", "))).join(""):"";
  const W=a.palabras?a.palabras.map((w,i)=>`<i class="${w.k?"k":""}" style="left:${x(w.s).toFixed(2)}%;height:${28+((w.w||"").length*13+i*17)%62}%"></i>`).join(""):"";
  const son=es&&k>=7?es.map(e=>`<i style="left:${x(e.i).toFixed(2)}%"></i>`).join(""):"";
  const av=k===6?`<div class="vd-av" style="width:${(Math.min(1,+a.pct||0)*100).toFixed(1)}%"></div>`:"";
  return `<div class="vd-tl" data-d="${D}"><div class="vd-tls"><div class="vd-rg"><em></em><div>${rg}</div></div>
    <div class="vd-tr"><em>Video</em><div class="v">${V}${av}</div></div>
    <div class="vd-tr"><em>Palabras</em><div class="g">${G||'<s></s>'}</div></div>
    <div class="vd-tr"><em>Voz</em><div class="w">${W||'<s></s>'}</div></div>
    <div class="vd-tr"><em>Sonidos</em><div class="s">${son||'<s></s>'}</div></div>
    <div class="vd-ph" hidden><i></i></div></div></div>`}
function vistasHTML(d){const v=(d.avance||{}).vistas||[];return v.length?`${v.map((u,i)=>`<img src="${E(u)}" alt="" style="--i:${i};--n:${v.length}">`).join("")}<span class="vd-cap">Cuadros ya editados</span>`:`<div class="vd-esp">${muestra(client(),d.estilo)}<p>${d.status==="en_cola"?"En espera para empezar":"Aquí verás los primeros cuadros en cuanto estén"}</p></div>`}
/* avance sin volver a pintar la página, para que los videos no se reinicien */
function parche(a,d){const q=(id,h)=>{const el=document.getElementById(id);if(el&&el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}};const A=a.avance||{},B=d.avance||{};
  q("vd-steps",pasosHTML(d));if(JSON.stringify([A.palabras])!==JSON.stringify([B.palabras]))q("vd-pal",palabrasHTML(d));q("vd-time",tiempoHTML(d));if((A.vistas||[]).length!==(B.vistas||[]).length)q("vd-edi",vistasHTML(d));
  const t=total(d),p=document.getElementById("vd-tot");if(p){p.style.setProperty("--p",(t*100).toFixed(1)+"%");p.setAttribute("aria-valuenow",Math.round(t*100));p.querySelector("b").textContent=Math.round(t*100)+" %"}}
function mesa(c,d){const listo=!vivo(d)&&d.status!=="error",t=total(d);
  if(d.status==="error")return `<section class="vd-mesa err"><div class="vd-mh"><button class="vd-bk" data-act="vdCierra">${I(ICO.atras)}Volver</button></div><h2>No se pudo editar este video</h2><p>${d.aqui?E(d.error):"Pasa cuando no se escucha a la persona o el archivo llegó incompleto. Este video no cuenta en tu cupo."}</p>${adm()&&d.error&&!d.aqui?`<p class="vd-adm">Solo lo ves tú: ${E(d.error)}</p>`:""}<div class="vd-row"><button class="btn accent lg" data-act="vdReintenta">Intentar otra vez</button><button class="btn lg" data-act="vdCierra">Subir otro video</button></div></section>`;
  const head=listo?`<div class="vd-lt"><span class="vd-okb">${I(ICO.ok)}</span><div><h2>Tu video está listo</h2><p>${d.aqui?tardo(d):d.postId?"Ya está en la parrilla, en «Por aprobar».":E(d.name||"")}</p></div></div>
      <div class="vd-row">${d.final?`<a class="btn accent" ${d.aqui?`href="${E(d.final)}" download="${E((d.name||"video")+".mp4")}"`:`href="${E(d.final)}${/\?/.test(d.final)?"&":"?"}download=${encodeURIComponent((d.name||"video")+".mp4")}" download`}>${I(ICO.baja)}Descargar</a>`:""}${d.aqui?"":`<button class="btn" data-act="view" data-v="posts">Ver en la parrilla</button>`}</div>`
    :`<div class="vd-lt"><div><h2>${d.status==="en_cola"?"Tu video está en la fila":"Editando tu video"}</h2><p>${d.aqui?"Se edita en esta computadora. Deja esta pestaña abierta y a la vista.":"Puedes cerrar esta página: el trabajo sigue solo."}</p></div></div>
      <div class="vd-tot" id="vd-tot" role="progressbar" aria-label="Avance de la edición" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(t*100)}" style="--p:${(t*100).toFixed(1)}%"><i></i><b>${Math.round(t*100)} %</b></div>`;
  return `<section class="vd-mesa${listo?" listo":""}"><div class="vd-mh"><button class="vd-bk" data-act="${d.aqui?"vdPara":"vdCierra"}">${I(ICO.atras)}${d.aqui?listo?"Salir de la prueba":"Detener":"Tus videos"}</button><span class="vd-tag">${(ESTILOS[d.estilo]||ESTILOS.collage)[0]}</span></div>
   <header class="vd-mhd">${head}</header>${listo&&(d.avisos||[]).length?`<div class="vd-ojo" role="status">${d.avisos.map(x=>`<p>${E(x)}</p>`).join("")}</div>`:""}
   <div class="vd-tri"><figure class="vd-tel"><div class="vd-scr">${d.original?`<video id="vd-ori" src="${E(d.original)}" muted playsinline preload="metadata"${listo?"":" loop autoplay"}></video>`:""}</div><figcaption>Original</figcaption></figure>
    <figure class="vd-tel ed"><div class="vd-scr" id="vd-edi">${listo&&d.final?`<video id="vd-fin" src="${E(d.final)}"${d.poster?` poster="${E(d.poster)}"`:""} playsinline preload="metadata"></video><button class="vd-play" data-act="vdPlay" aria-label="Reproducir los dos videos">${I(ICO.play)}</button>`:vistasHTML(d)}</div><figcaption>Editado</figcaption></figure>
    <div class="vd-lado">${listo?`<h3>Lo que hizo Brandloop</h3>`:`<h3>Paso a paso</h3>`}<ol class="vd-steps" id="vd-steps">${pasosHTML(d)}</ol></div></div>
   <div id="vd-time">${tiempoHTML(d)}</div>
   <div class="vd-txt"><h3>Lo que dices</h3><div id="vd-pal">${palabrasHTML(d)}</div></div></section>
   ${listo?d.aqui?veredicto(d):despues(c,d):""}`}
function tardo(d){const s=Math.round(((d.informe||{}).tiempos||{}).total/1000);return s?`Se editó en esta computadora en ${s<60?pl(s,"segundo","segundos"):`${Math.floor(s/60)} min ${s%60} s`}.`:"Se editó en esta computadora."}
function veredicto(d){const o=VD.cam||(VD.cam={txt:"",estilo:"collage"});return `<div class="vd-dos"><section class="vd-card vd-ver"><h3>¿Aceptas este video?</h3><p class="hint">Es una prueba: ninguna marca lo ve. Al aceptarlo o rechazarlo se quita de Brandloop. Si lo quieres guardar, descárgalo antes.</p><textarea id="vd-cam" data-vd="cam" rows="3" maxlength="1200" placeholder="Si algo no te gustó, escríbelo aquí">${E(o.txt)}</textarea><div class="vd-row"><button class="btn accent lg" data-act="vdDecide" data-v="aceptado">Aceptar</button><button class="btn lg" data-act="vdDecide" data-v="rechazado">Rechazar</button></div></section>
   <section class="vd-card"><h3>Texto para publicarlo</h3>${d.caption?`<p class="vd-cp">${E(d.caption)}</p>${(d.hashtags||[]).length?`<p class="vd-hs">${d.hashtags.map(h=>"#"+E(String(h).replace(/^#/,""))).join(" ")}</p>`:""}<div class="vd-row"><button class="btn sm" data-act="vdCopia">${ic("copy")}Copiar texto</button></div>`:`<p class="hint">Este video no trae texto.</p>`}</section></div>`}
function despues(c,d){const q=+d.cambios||0,o=VD.cam||(VD.cam={txt:"",estilo:d.estilo||"collage"}),otro=o.estilo!==(d.estilo||"collage");
  return `<div class="vd-dos"><section class="vd-card"><h3>Texto para publicarlo</h3>${d.caption?`<p class="vd-cp">${E(d.caption)}</p>${(d.hashtags||[]).length?`<p class="vd-hs">${d.hashtags.map(h=>"#"+E(String(h).replace(/^#/,""))).join(" ")}</p>`:""}<div class="vd-row"><button class="btn sm" data-act="vdCopia">${ic("copy")}Copiar texto</button></div>`:`<p class="hint">Este video no trae texto.</p>`}</section>
   <section class="vd-card"><h3>¿Quieres cambiar algo?</h3>${q>0?`<p class="hint">Te ${q===1?"queda 1 ronda":`quedan ${q} rondas`} de cambios en este video.</p><textarea id="vd-cam" data-vd="cam" rows="3" maxlength="1200" placeholder="Por ejemplo: resalta «sin enganche» y quita la última frase">${E(o.txt)}</textarea>
     <div class="vd-sg" role="group" aria-label="Estilo">${Object.keys(ESTILOS).map(k=>`<button data-act="vdCamE" data-v="${k}" aria-pressed="${o.estilo===k}">${ESTILOS[k][0]}</button>`).join("")}</div>
     <div class="vd-row"><button class="btn accent" id="vd-camb" data-act="vdCambia"${o.txt.trim()||otro?"":" disabled"}>Volver a editar</button></div>`:`<p class="hint">Ya usaste los cambios de este video.</p>`}</section></div>`}

/* ---------- inicio: subir ---------- */
function fijoHTML(c){const r=VD.r;if(!r||VD.err)return "";const f=ESTILOS[r.fijo]?r.fijo:"",v=VD.estilo,n=E(c.name);
  return `<div class="vd-fj"><p class="hint">${f===v?`${ESTILOS[f][0]} es el estilo fijo de ${n}. Sale elegido en cada video.`:f?`El estilo fijo de ${n} es ${ESTILOS[f][0]}. Este video saldrá en ${ESTILOS[v][0]}.`:`${n} todavía no tiene un estilo fijo.`}</p>${f===v?`<button class="btn sm" data-act="vdFijo" data-v="">Quitar fijo</button>`:`<button class="btn sm" data-act="vdFijo" data-v="${v}">Dejar «${ESTILOS[v][0]}» fijo</button>`}</div>`}
function logoHTML(c){const u=VD.logo?VD.logo.url:c.logoOnDark||c.logoUrl||"",osc=!VD.logo&&!!c.logoOnDark;
  return `<section class="vd-card"><h3>Logo</h3><div class="vd-lg"><span class="vd-lgi${osc?" osc":""}">${u?`<img src="${E(u)}" alt="Logo que saldrá en el video">`:I(ICO.foto)}</span><div><p class="hint">${VD.logo?"Este logo sale en todo el video y en el cierre.":u?`El de ${E(c.name)} sale en todo el video y en el cierre.`:`${E(c.name)} no tiene logo guardado. Súbelo para que salga en el video.`}</p><div class="vd-row"><label class="btn sm vd-ll" tabindex="0" role="button">${u?"Usar otro":"Subir logo"}<input type="file" id="vd-lo" accept="image/png,image/svg+xml,image/webp,image/jpeg" hidden></label>${VD.logo?`<button class="btn sm" data-act="vdSinLogo">Volver al de la marca</button>`:""}</div></div></div></section>`}
function sube(c){const f=VD.f,r=VD.r||{},cu=r.cupo,aq=aqui(),ab=abierto()||aq,sin=!aq&&cu&&cu.quedan<=0,no=!ab||sin||VD.err,ok=f&&!VD.up&&!no;
  const caja=f?`<div class="vd-scr"><video src="${E(f.url)}" muted loop autoplay playsinline></video></div><div class="vd-fi"><b>${E(f.file.name)}</b><span>${f.dur?seg(f.dur)+" · ":""}${(f.file.size/1048576).toFixed(0)} MB</span></div>${VD.up?"":`<button class="btn sm" data-act="vdQuita">Elegir otro</button>`}`
    :`<div class="vd-dz"><span class="vd-dzi">${I(ICO.cam)}</span><h2>Sube tu video</h2><p>Habla a la cámara, en vertical y con buena luz. De 5 segundos a ${aq?"90 segundos":"3 minutos"}.</p>${window.BLUP?window.BLUP.pill({id:"vd-in",label:"Elegir video",accept:"video/mp4,video/quicktime,video/webm,.mov,.m4v",disabled:!!no}):""}</div>`;
  return `<div class="vd-ini"><section class="vd-sube${f?" con":""}">${caja}</section>
   <div class="vd-op"><section class="vd-card"><h3>Estilo</h3><div class="vd-est" role="radiogroup" aria-label="Estilo de edición">${Object.keys(ESTILOS).map(k=>`<button role="radio" aria-checked="${VD.estilo===k}" data-act="vdEstilo" data-v="${k}">${muestra(c,k)}<span><b>${ESTILOS[k][0]}</b><em>${ESTILOS[k][1]}</em></span></button>`).join("")}</div>${fijoHTML(c)}</section>
    ${aq?logoHTML(c):""}<section class="vd-card"><h3>Fotos de apoyo <small>opcional</small></h3><p class="hint">Sin fotos también queda completo. Si las sumas, salen cuando hablas de ellas.</p>
     <div class="vd-fo">${VD.fotos.map((x,i)=>`<span class="vd-ft"><img src="${E(x.url)}" alt="${E(x.name||"Foto")}"><button data-act="vdSinFoto" data-i="${i}" aria-label="Quitar foto">${I(ICO.x)}</button></span>`).join("")}${VD.fotos.length<6?`<label class="vd-ad" tabindex="0" role="button">${I(ICO.foto)}<span>Sumar</span><input type="file" id="vd-fo" accept="image/*" multiple hidden></label>`:""}</div>
     ${VD.marca&&VD.marca.length?`<p class="vd-mm">Material de ${E(c.name)}</p><div class="vd-fo ma">${VD.marca.map((x,i)=>{const on=VD.fotos.some(q=>q.url===x.url)||(VD.logo&&VD.logo.url===x.url);return `<button class="vd-ft" data-act="vdMarca" data-i="${i}" aria-pressed="${on}" aria-label="${on?"Quitar":"Usar"} ${E(x.name)}"><img src="${E(x.url)}" alt="" loading="lazy">${on?`<i>${I(ICO.ok)}</i>`:""}</button>`}).join("")}</div>`:""}</section>
    <section class="vd-card"><h3>Algo que quieras cuidar <small>opcional</small></h3><textarea id="vd-no" data-vd="nota" rows="2" maxlength="1200" placeholder="Por ejemplo: resalta la fecha del evento">${E(VD.nota)}</textarea></section>
    <div class="vd-go">${VD.up?`<div class="vd-up" id="vd-up" style="--p:${(VD.up.p*100).toFixed(1)}%" role="status"><i></i><span>${E(VD.up.t)}</span><em>${Math.round(VD.up.p*100)} %</em></div>`:`<button class="btn accent lg" data-act="vdManda"${ok?"":" disabled"}>Editar mi video</button><p class="hint">${sin?`Ya usaste los videos de ${cu.periodo==="mes"?"este mes":"tu cuenta"}.${cu.renueva?` Se renuevan el ${dia(cu.renueva)}.`:""}`:!f?"Primero elige tu video.":aq?"Se edita en esta computadora, con los colores y el logo de "+E(c.name)+".":"Lleva los colores y el logo de "+E(c.name)+"."}</p>`}</div></div></div>`}
function listaHTML(){const L=((VD.r||{}).list||[]);if(!L.length)return "";const ES={en_cola:"En la fila",editando:"Editando",listo:"Listo",listo_app:"Listo",error:"No se pudo editar"};
  return `<section class="vd-tus"><h3>Tus videos</h3><div class="vd-li">${L.map(j=>`<button data-act="vdAbre" data-v="${E(j.id)}"><span class="p">${j.poster?`<img src="${E(j.poster)}" alt="" loading="lazy">`:I(ICO.cam)}</span><span class="t"><b>${E(j.name||"Video")}</b><em class="${E(j.status)}">${ES[j.status]||""}${j.createdAt?` · ${dia(j.createdAt)}`:""}</em></span></button>`).join("")}</div></section>`}
function ajusHTML(){if(!adm())return "";const a=VD.aj||(VD.r&&VD.r.ajustes);if(!a)return "";const st=(k,l,h)=>`<div class="vd-aj"><span><b>${l}</b><em>${h}</em></span><div class="vd-nu"><button data-act="vdAj" data-k="${k}" data-d="-1" aria-label="Menos">${I(ICO.menos)}</button><b>${a[k]}</b><button data-act="vdAj" data-k="${k}" data-d="1" aria-label="Más">${I(ICO.mas)}</button></div></div>`;
  const sg=(k,l,h,o)=>`<div class="vd-aj"><span><b>${l}</b><em>${h}</em></span><div class="vd-sg" role="group" aria-label="${l}">${o.map(([v,t])=>`<button data-act="vdAj" data-k="${k}" data-v="${v}" aria-pressed="${a[k]===v}">${t}</button>`).join("")}</div></div>`;
  return `<section class="vd-card vd-ajs"><h3>Ajustes para todas las marcas <small>solo los ves tú</small></h3>${st("porCuenta","Videos por cuenta","Los que cada marca puede subir")}${sg("periodo","Cada cuánto se renuevan","Al mes o una sola vez",[["mes","Al mes"],["total","En total"]])}${st("cambios","Rondas de cambios","Por cada video ya editado")}${sg("estilo","Estilo de entrada","Para las marcas sin estilo fijo",Object.keys(ESTILOS).map(k=>[k,ESTILOS[k][0]]))}</section>`}

/* ---------- vista ---------- */
function html(c){const r=VD.r,cu=r&&r.cupo;
  const gr=`<section class="greet"><div class="hello"><h1>Editor de video</h1><p class="sub">Sube a una persona hablando a la cámara y vuelve editado con la identidad de ${E(c.name)}.</p></div>${cu&&!aqui()?`<div class="vd-cu" title="${cu.renueva?"Se renuevan el "+dia(cu.renueva):""}"><b>${cu.quedan}</b><span>${cu.quedan===1?"video disponible":"videos disponibles"}<em>${cu.periodo==="mes"?"este mes":"en tu cuenta"}, de ${cu.tope}</em></span></div>`:""}</section>`;
  if(!r)return gr+`<div class="vd-ini"><div class="vd-sk a"></div><div class="vd-sk"></div></div>`;
  const av=aqui()?`<p class="vd-adm">Solo lo ves tú. Es una prueba: el video se edita en esta computadora, no se sube a internet ni queda en ninguna marca, y se quita cuando lo aceptes o lo rechaces.</p>`:adm()&&!abierto()?`<p class="vd-adm">Solo lo ves tú: falta conectar la máquina que edita los videos. Hasta entonces las marcas no ven esta sección.</p>`:"";
  if(VD.sel)return gr+av+(VD.det?mesa(c,VD.det):`<div class="vd-sk a"></div>`);
  return gr+av+sube(c)+listaHTML()+ajusHTML()}
function pinta(){const el=document.getElementById("vd"),c=client();if(!el||!c||S.view!=="video")return;const a=document.activeElement,id=a&&a.id,p=a&&a.selectionStart;el.innerHTML=html(c);const n=id&&document.getElementById(id);if(n&&/^vd-(cam|no)$/.test(id)){n.focus({preventScroll:true});try{n.setSelectionRange(p,p)}catch(e){}}monta()}
window.viewVideo=function(c){css();if(VD.cid!==c.id){clearTimeout(VD.t);Object.assign(VD,{cid:c.id,r:null,err:"",sel:null,det:null,f:null,fotos:[],logo:null,marca:null,estilo:null,nota:"",up:null,cam:null,aj:null,busy:0,seen:{}});carga()}else if(!VD.t0||Date.now()-VD.t0>20000)carga();VD.t0=Date.now();if(VD.sel)reloj();setTimeout(monta,0);return `<div class="vd" id="vd">${html(c)}</div>`};
const _bv=bodyView;bodyView=function(c){return S.view==="video"&&c?viewVideo(c):_bv(c)};

/* los dos videos juntos: el original se coloca en el mismo momento que el editado, saltando lo que se cortó */
function origen(t){const C=((VD.det||{}).avance||{}).cortes;if(!C||!C.length)return t;let a=0;for(const c of C){const l=c[1]-c[0];if(t<=a+l)return c[0]+t-a;a+=l}return C[C.length-1][1]}
function monta(){vivoPon();const f=document.getElementById("vd-fin"),o=document.getElementById("vd-ori");if(!f||f.dataset.m)return;f.dataset.m=1;const b=document.querySelector(".vd-play"),ph=document.querySelector(".vd-ph");
  const pon=()=>{if(ph){const d=+((document.querySelector(".vd-tl")||{}).dataset||{}).d||f.duration;ph.hidden=false;ph.style.setProperty("--x",Math.min(1,f.currentTime/d))}};
  const cuadra=()=>{if(o&&o.readyState>0){const t=origen(f.currentTime);if(Math.abs(o.currentTime-t)>.3)o.currentTime=t}pon()};
  f.addEventListener("play",()=>{b.classList.add("on");b.innerHTML=I(ICO.pausa);b.setAttribute("aria-label","Pausar");cuadra();o&&o.play().catch(()=>{});const g=()=>{if(!f.isConnected||f.paused)return;pon();requestAnimationFrame(g)};g()});
  f.addEventListener("pause",()=>{b.classList.remove("on");b.innerHTML=I(ICO.play);b.setAttribute("aria-label","Reproducir los dos videos");o&&o.pause()});
  f.addEventListener("timeupdate",cuadra);f.addEventListener("seeked",cuadra);f.addEventListener("ended",()=>{f.currentTime=0})}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest(".vd-mesa.listo .vd-tl .vd-tr>div");if(!t)return;const f=document.getElementById("vd-fin"),r=t.getBoundingClientRect();if(f&&f.duration){f.currentTime=Math.max(0,Math.min(f.duration-.05,(e.clientX-r.left)/r.width*(+t.closest(".vd-tl").dataset.d||f.duration)))}});

/* ---------- acciones ---------- */
Object.assign(A,{
  vdEstilo:b=>{VD.estilo=b.dataset.v;pinta()},
  vdFijo:async b=>{const cid=VD.cid,r=VD.r,v=b.dataset.v,a=r.fijo||"";r.fijo=v;pinta();try{await fn("estilo",{estilo:v});if(cid===VD.cid)toast(v?`${ESTILOS[v][0]} quedó fijo para esta marca`:"Esta marca ya no tiene estilo fijo")}catch(e){r.fijo=a;if(cid===VD.cid){toast("No se pudo guardar el estilo. Intenta otra vez");pinta()}}},
  vdQuita:()=>{if(VD.f)URL.revokeObjectURL(VD.f.url);VD.f=null;pinta()},
  vdSinLogo:()=>{quitaLogo();pinta()},
  vdSinFoto:b=>{VD.fotos.splice(+b.dataset.i,1);pinta()},
  vdMarca:b=>{const x=(VD.marca||[])[+b.dataset.i];if(!x)return;if(aqui()&&ES_LOGO.test(x.name||"")){if(VD.logo&&VD.logo.url===x.url)quitaLogo();else{quitaLogo();VD.logo={url:x.url,name:x.name};toast("La puse como el logo de este video")}return pinta()}const i=VD.fotos.findIndex(q=>q.url===x.url);if(i>=0)VD.fotos.splice(i,1);else if(VD.fotos.length>=6)return toast("Puedes sumar hasta 6 fotos");else VD.fotos.push({url:x.url,name:x.name});pinta()},
  vdManda:manda,
  vdAbre:b=>{abre(b.dataset.v);pinta();scrollTo({top:0})},
  vdCierra:()=>{clearTimeout(VD.t);VD.sel=null;VD.det=null;carga();pinta()},
  vdPara:()=>{if(VD.det&&VD.det.status==="listo"&&!VD.sal){VD.sal=1;setTimeout(()=>{VD.sal=0},4000);return toast("Al salir se quita el video. Toca otra vez para salir")}VD.sal=0;VD.vez=(VD.vez||0)+1;if(VD.det&&VD.det.status==="listo")suelta();else{VD.sel=null;VD.det=null}pinta()},
  vdDecide:b=>decide(b.dataset.v),
  vdPlay:()=>{const f=document.getElementById("vd-fin");if(!f)return;f.paused?f.play().catch(()=>toast("No se pudo reproducir el video")):f.pause()},
  vdCopia:()=>{const d=VD.det||{};navigator.clipboard.writeText([d.caption,(d.hashtags||[]).map(h=>"#"+String(h).replace(/^#/,"")).join(" ")].filter(Boolean).join("\n\n")).then(()=>toast("Texto copiado")).catch(()=>toast("No se pudo copiar"))},
  vdCamE:b=>{if(VD.cam){VD.cam.estilo=b.dataset.v;pinta()}},
  vdCambia:async b=>{const o=VD.cam,id=VD.sel;if(!o||!id)return;b.disabled=true;try{await fn("cambios",{id,notas:o.txt,estilo:o.estilo});VD.cam=null;VD.det=null;detalle(id);pinta();scrollTo({top:0})}catch(e){toast(e&&e.code==="sin_cambios"?"Ya usaste los cambios de este video":"No se pudo pedir el cambio. Intenta otra vez");b.disabled=false}},
  vdReintenta:async()=>{const id=VD.sel;if(id==="aqui"){VD.sel=null;VD.det=null;return manda()}try{await fn("reintentar",{id});VD.det=null;detalle(id);pinta()}catch(e){toast("No se pudo volver a intentar")}},
  vdAj:async b=>{const a={...(VD.aj||(VD.r||{}).ajustes||{})};if(b.dataset.d)a[b.dataset.k]=Math.max(0,Math.min(b.dataset.k==="cambios"?10:50,a[b.dataset.k]+ +b.dataset.d));else a[b.dataset.k]=b.dataset.v;VD.aj=a;pinta();clearTimeout(VD.ajT);VD.ajT=setTimeout(async()=>{try{await fn("ajustes",{ajustes:a});VD.aj=null;toast("Ajustes guardados");carga()}catch(e){VD.aj=null;toast("No se pudieron guardar los ajustes");carga()}},900)}
});
document.addEventListener("change",e=>{const t=e.target;if(!t||!t.files||!t.files.length)return;if(t.id==="vd-in"){const f=t.files[0];t.value="";elige(f)}else if(t.id==="vd-fo"){const f=[...t.files];t.value="";sumaFotos(f)}else if(t.id==="vd-lo"){const f=t.files[0];t.value="";ponLogo(f)}});
document.addEventListener("input",e=>{const t=e.target,k=t&&t.dataset&&t.dataset.vd;if(k==="nota")VD.nota=t.value;else if(k==="cam"&&VD.cam){VD.cam.txt=t.value;const b=document.getElementById("vd-camb");if(b)b.disabled=!t.value.trim()&&VD.cam.estilo===((VD.det||{}).estilo||"collage")}});
document.addEventListener("keydown",e=>{const l=e.target&&e.target.closest&&e.target.closest(".vd-ad,.vd-ll");if(l&&(e.key==="Enter"||e.key===" ")){e.preventDefault();l.querySelector("input").click()}});

/* ---------- entrada al menú: Contenido → Editor de video ---------- */
try{if(typeof GROUPS_ALL!=="undefined")GROUPS_ALL.forEach(g=>{if(g[0]==="social"&&!g[3].some(x=>x[0]==="video")){const i=g[3].findIndex(x=>x[0]==="subir");g[3].splice(i<0?g[3].length:i+1,0,["video","Editor de video"])}})}catch(e){}

function css(){if(document.getElementById("vd-css"))return;const st=document.createElement("style");st.id="vd-css";st.textContent=`
.vd{--ck:#07090d;--ckl:rgba(255,255,255,.09);--ckt:#eef0f4;--ckm:#9aa1ae;display:flex;flex-direction:column;gap:20px;min-width:0}
.vd h2,.vd h3{text-wrap:balance}.vd h3{font-size:17px}.vd h3 small{font:500 13px var(--body);color:var(--muted);margin-left:6px}
.vd .hint{font-size:13.5px;color:var(--muted);line-height:1.45}
.vd-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.vd .btn{min-height:44px}.vd .btn.sm{min-height:38px}.vd .btn:disabled{opacity:.45;cursor:default}.vd a.btn{text-decoration:none;color:var(--on-accent)}
.vd-adm{padding:12px 16px;border-radius:16px;background:color-mix(in srgb,var(--warn) 13%,var(--panel));border:1px solid color-mix(in srgb,var(--warn) 34%,transparent);font-size:14px;line-height:1.45}
.vd-cu{display:flex;align-items:center;gap:14px;padding:12px 20px 12px 16px;border-radius:22px;background:var(--panel);border:1px solid var(--line)}
.vd-cu>b{font:600 38px/1 var(--display);color:var(--accent);font-variant-numeric:tabular-nums}.vd-cu span{display:grid;font-size:14px;font-weight:600;line-height:1.35}.vd-cu em{font-style:normal;font-weight:500;color:var(--muted);font-size:13px}
.vd-card{display:grid;gap:12px;align-content:start;padding:20px;border-radius:24px;background:var(--panel);border:1px solid var(--line);min-width:0}
.vd textarea{width:100%;resize:vertical;min-height:64px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--inner);font:500 15px/1.5 var(--body)}
.vd-sk{min-height:420px;border-radius:28px;background:linear-gradient(100deg,var(--panel) 30%,var(--inner) 50%,var(--panel) 70%) 0 0/220% 100%;animation:vdsk 1.5s linear infinite}@keyframes vdsk{to{background-position:-220% 0}}
/* subir */
.vd-ini{display:grid;grid-template-columns:minmax(300px,400px) minmax(0,1fr);gap:20px;align-items:start}
.vd-op{display:grid;gap:16px;min-width:0}
.vd-sube{position:sticky;top:16px;display:grid;justify-items:center;align-content:center;gap:14px;min-height:520px;padding:26px 20px;border-radius:30px;background:var(--ck);color:var(--ckt);overflow:hidden;isolation:isolate;text-align:center}
.vd-sube::before,.vd-mesa::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(70% 50% at 100% 0%,color-mix(in srgb,var(--bc,var(--accent)) 34%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/26px 100%}
.vd-dz{display:grid;justify-items:center;gap:14px;max-width:300px}.vd-dz h2{font-size:26px;color:#fff}.vd-dz p{color:var(--ckm);line-height:1.5}
.vd-dzi{width:76px;height:76px;display:grid;place-items:center;border-radius:24px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px var(--ckl);color:#fff}.vd-dzi svg{width:34px;height:34px}
.vd-sube .btn.sm{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.2);color:#fff}.vd-sube.con .vd-scr{width:min(240px,100%)}.vd-fi{display:grid;gap:2px;max-width:100%}.vd-fi b{font-size:14.5px;overflow-wrap:anywhere;color:#fff}.vd-fi span{font-size:13px;color:var(--ckm)}
.vd-scr{position:relative;width:100%;aspect-ratio:9/16;border-radius:24px;overflow:hidden;background:#101319;box-shadow:0 0 0 5px #1b1f27,0 0 0 6px rgba(255,255,255,.1),0 24px 50px rgba(0,0,0,.45)}
.vd-scr video,.vd-scr>canvas,.vd-scr>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.vd-est{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.vd-est>button{display:grid;gap:12px;padding:10px 10px 14px;border-radius:20px;border:1px solid var(--line);background:var(--inner);text-align:left;cursor:pointer;transition:border-color .2s,box-shadow .2s;min-width:0;align-content:start}
.vd-est>button[aria-checked="true"]{border-color:var(--accent);box-shadow:0 0 0 1px var(--accent)}
.vd-est b{font-size:15.5px}.vd-est button>span:last-child{display:grid;gap:3px;padding:0 6px}.vd-est em{font-style:normal;font-size:13px;line-height:1.4;color:var(--muted)}
.vd-mu{position:relative;display:block;height:250px;border-radius:14px;overflow:hidden;isolation:isolate;container-type:inline-size;background:#0d0f13}
.vd-mu .lg{position:absolute;left:7%;top:5%;z-index:6;width:26%;height:9%;object-fit:contain;object-position:left top}
.vd-mu .qu{position:absolute;inset:0;display:block;z-index:2}.vd-mu .vd-bu{position:absolute;left:0;right:0;bottom:-2px;width:100%;height:62%;overflow:visible}.vd-mu .vd-yo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.vd-mu>b{position:absolute;left:0;right:0;top:19%;text-align:center;z-index:1;line-height:1;white-space:nowrap;text-transform:uppercase}
.vd-mu .u,.vd-mu .fr1{animation:vda 5s cubic-bezier(.2,.8,.2,1) infinite}.vd-mu .d,.vd-mu .fr2{animation:vdb 5s cubic-bezier(.2,.8,.2,1) infinite}
.vd-mu.coll{background:var(--ac)}.vd-mu.coll .ry{position:absolute;inset:-60%;background:repeating-conic-gradient(from 0deg at 50% 55%,rgba(0,0,0,.09) 0 9deg,transparent 9deg 18deg);animation:vdry 26s linear infinite}
.vd-mu.coll .pa{position:absolute;inset:0;background:radial-gradient(circle at 50% 60%,var(--ac) 28%,transparent 29%) 0 0/9px 9px,#f7f1e8;animation:vdpp 5s steps(1) infinite}
.vd-mu.coll>b{font:400 23.5cqw/1 Anton,Impact,"Arial Narrow",sans-serif;color:var(--on)}.vd-mu.coll>.d{color:var(--tx)}.vd-mu.coll .qu{animation:vdbr 5s ease-in-out infinite}
.vd-mu.coll.foto .qu{inset:36% 23% 9%;border:4px solid #fff;border-radius:12px;overflow:hidden;box-shadow:0 10px 22px rgba(0,0,0,.3);z-index:3}
.vd-mu .li{position:absolute;left:-10%;right:-10%;bottom:13%;z-index:4;padding:3px 0;background:var(--tx);color:#fff;transform:rotate(-5deg);overflow:hidden;font:400 8cqw/1.25 Anton,Impact,sans-serif;text-transform:uppercase;white-space:nowrap}.vd-mu .li em{display:inline-block;font-style:normal;font-size:inherit;color:inherit;animation:vdli 9s linear infinite}
.vd-mu .ca{position:absolute;bottom:30%;width:21%;height:27%;border-radius:8px;border:3px solid #fff;background:linear-gradient(160deg,var(--ac),var(--tx));box-shadow:0 8px 16px rgba(0,0,0,.28);z-index:3}.vd-mu .ca.a{left:-3%;transform:rotate(-9deg);animation:vdca 5s ease-in-out infinite}.vd-mu .ca.b{right:-3%;transform:rotate(9deg);animation:vdca 5s -2.5s ease-in-out infinite}
.vd-mu.cine{background:radial-gradient(60% 50% at 50% 44%,color-mix(in srgb,var(--ac) 46%,#0c0d11),#0a0b0e 78%)}.vd-mu.cine .qu,.vd-mu.limpio.foto .qu{transform-origin:50% 45%;animation:vdzo 5s ease-in-out infinite}.vd-mu.cine .fr{z-index:3}
.vd-mu.cine .hl{position:absolute;inset:0;z-index:2;background:linear-gradient(rgba(5,6,8,.55),transparent 55%,rgba(5,6,8,.7))}
.vd-mu.cine>b{z-index:2;font:800 20cqw/1 var(--fm);letter-spacing:-.03em;word-spacing:.14em;color:#fff;text-shadow:0 0 26px var(--ac),0 0 8px color-mix(in srgb,var(--ac) 60%,transparent)}.vd-mu.cine>.d{color:var(--lz)}
.vd-mu.cine .on{position:absolute;left:9%;right:9%;bottom:7%;height:15%;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:0 7%;border-radius:10px;background:rgba(20,21,26,.72);border:1px solid rgba(255,255,255,.16)}.vd-mu.cine u{width:3px;height:62%;border-radius:2px;background:var(--lz);animation:vdon 1.1s ease-in-out infinite alternate}.vd-mu.cine u:nth-child(3n){animation-delay:-.4s}.vd-mu.cine u:nth-child(3n+1){animation-delay:-.8s}.vd-mu.cine u:nth-child(4n){height:34%}
.vd-mu.limpio{background:radial-gradient(80% 50% at 78% 22%,color-mix(in srgb,var(--ac) 30%,#3a3f49),#1b1e25 80%)}.vd-mu.limpio .vd-bu path:first-child{fill:#565c69}.vd-mu.limpio .qu{transform-origin:50% 60%;animation:vdco 5s steps(1) infinite}.vd-mu.limpio .gl{position:absolute;inset:auto 0 0;height:55%;z-index:3;background:linear-gradient(transparent,rgba(5,6,8,.82))}
.vd-mu.limpio.foto::before{content:"";position:absolute;inset:0 0 auto;height:34%;z-index:3;background:linear-gradient(rgba(5,6,8,.5),transparent)}.vd-mu.limpio .fr1,.vd-mu.limpio .fr2{position:absolute;left:10%;right:6%;bottom:12%;z-index:4;display:grid;gap:1px;padding:0;animation-name:vdfa}.vd-mu.limpio .fr2{animation-name:vdfb}.vd-mu.limpio small{font:600 7.4cqw/1.2 var(--fm);color:#fff}.vd-mu.limpio b{font:800 20cqw/1.02 var(--fm);letter-spacing:-.04em;word-spacing:.12em;color:var(--lz);white-space:nowrap}
.vd-fj{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:2px}.vd-fj .hint{flex:1 1 220px}
@keyframes vda{0%{opacity:0;transform:translateY(24%)}8%,44%{opacity:1;transform:none}50%,100%{opacity:0;transform:none}}@keyframes vdb{0%,50%{opacity:0;transform:translateY(24%)}58%,94%{opacity:1;transform:none}100%{opacity:0;transform:none}}
@keyframes vdfa{0%{opacity:0;transform:translateX(9%)}12%,42%{opacity:1;transform:none}48%,100%{opacity:0;transform:none}}@keyframes vdfb{0%,50%{opacity:0;transform:translateX(9%)}62%,92%{opacity:1;transform:none}98%,100%{opacity:0;transform:none}}
@keyframes vdpp{0%{opacity:0}50%,100%{opacity:1}}@keyframes vdbr{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg) translateY(-1.5%)}}@keyframes vdli{to{transform:translateX(-33.33%)}}@keyframes vdca{50%{translate:0 -9%}}@keyframes vdzo{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}@keyframes vdco{0%{transform:scale(1)}50%,100%{transform:scale(1.24)}}@keyframes vdon{to{transform:scaleY(.3)}}
@keyframes vdry{to{transform:rotate(360deg)}}
.vd-lg{display:flex;gap:16px;align-items:center;flex-wrap:wrap}.vd-lg>div{flex:1 1 200px;min-width:0}.vd-lg .hint{margin:0 0 10px}.vd-lgi{flex:none;width:148px;height:88px;border-radius:14px;display:grid;place-items:center;padding:14px;box-sizing:border-box;background:#f1f1ee;color:#6b6b66;overflow:hidden}.vd-lgi.osc{background:#17171a}.vd-lgi img{max-width:100%;max-height:100%;object-fit:contain;display:block}.vd-ll{cursor:pointer}
.vd-ojo{margin:14px 0 0;padding:12px 16px;border-radius:16px;background:color-mix(in srgb,var(--warn) 13%,var(--panel));border:1px solid color-mix(in srgb,var(--warn) 34%,transparent);font-size:14px;line-height:1.45}.vd-ojo p{margin:0}.vd-ojo p+p{margin-top:6px}
.vd-fo{display:flex;flex-wrap:wrap;gap:10px}.vd-ft{position:relative;width:76px;height:76px;padding:0;border:0;border-radius:14px;overflow:hidden;background:var(--inner)}.vd-ft img{width:100%;height:100%;object-fit:cover;display:block}
.vd-ft button{position:absolute;right:0;top:0;width:32px;height:32px;border:0;display:grid;place-items:center;background:rgba(10,11,14,.72);color:#fff;border-radius:0 0 0 12px;cursor:pointer}.vd-ft button svg{width:14px;height:14px}
button.vd-ft{cursor:pointer}button.vd-ft[aria-pressed="true"]{box-shadow:0 0 0 2px var(--panel),0 0 0 4px var(--accent)}.vd-ft>i{position:absolute;inset:0;display:grid;place-items:center;background:rgba(10,11,14,.45);color:#fff}
.vd-ad{width:76px;height:76px;display:grid;place-content:center;justify-items:center;gap:4px;border-radius:14px;border:1.5px dashed var(--line);color:var(--muted);font-size:12.5px;font-weight:600;cursor:pointer}.vd-ad:hover{color:var(--fg);border-color:var(--muted)}
.vd-mm{font-size:13.5px;font-weight:600}
.vd-go{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.vd-go .btn{min-width:200px}
.vd-up{position:relative;display:flex;justify-content:space-between;gap:12px;width:100%;padding:16px 20px;border-radius:18px;background:var(--panel);border:1px solid var(--line);overflow:hidden;isolation:isolate;font-weight:600}.vd-up i{position:absolute;inset:0;z-index:-1;width:var(--p);background:var(--accent-soft);transition:width .25s linear}.vd-up em{font-style:normal;font-variant-numeric:tabular-nums}
/* mesa de edición */
.vd-mesa{position:relative;display:grid;gap:20px;padding:18px 22px 22px;border-radius:30px;background:var(--ck);color:var(--ckt);overflow:hidden;isolation:isolate;box-shadow:0 24px 60px rgba(0,0,0,.25);min-width:0}
.vd-mesa.err{justify-items:start}.vd-mesa.err p{color:var(--ckm);max-width:60ch}.vd-mesa.err .vd-adm{color:var(--fg)}
.vd-mesa h2{font-size:clamp(22px,2.6vw,30px);color:#fff}.vd-mesa h3{color:#fff;font-size:15.5px}
.vd-mh{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%}.vd-bk{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px 0 8px;border:0;border-radius:999px;background:rgba(255,255,255,.06);color:var(--ckt);font-weight:600;font-size:14px;cursor:pointer}.vd-bk svg{width:18px;height:18px}
.vd-tag{padding:7px 14px;border-radius:999px;background:rgba(255,255,255,.08);font-size:13px;font-weight:600}
.vd-mhd{display:flex;justify-content:space-between;align-items:center;gap:18px 28px;flex-wrap:wrap}.vd-lt{display:flex;align-items:center;gap:14px;min-width:0}.vd-lt p{color:var(--ckm);margin-top:4px}
.vd-okb{width:52px;height:52px;flex:none;display:grid;place-items:center;border-radius:50%;background:#1f9a62;color:#fff;animation:vdpop .5s cubic-bezier(.2,.9,.3,1.2) both}.vd-okb svg{width:26px;height:26px;stroke-width:2.6}@keyframes vdpop{from{transform:scale(.4);opacity:0}}
.vd-mesa .btn:not(.accent){background:rgba(255,255,255,.08);border-color:var(--ckl);color:#fff}
.vd-tot{position:relative;flex:1 1 240px;max-width:420px;height:44px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden;display:grid;align-items:center;isolation:isolate}.vd-tot i{position:absolute;inset:0;z-index:-1;width:var(--p);min-width:44px;border-radius:999px;background:linear-gradient(90deg,var(--accent),var(--accent-hi));transition:width .8s cubic-bezier(.3,.7,.2,1)}.vd-tot b{padding:0 18px;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px rgba(0,0,0,.45)}
.vd-tri{display:grid;grid-template-columns:minmax(0,230px) minmax(0,230px) minmax(260px,1fr);gap:26px;align-items:start}
.vd-tel{margin:0;display:grid;gap:14px;justify-items:center;min-width:0;padding:6px}.vd-tel figcaption{font-size:14px;font-weight:600;color:var(--ckm)}.vd-tel.ed figcaption{color:#fff}
.vd-tel.ed .vd-scr{box-shadow:0 0 0 5px #1b1f27,0 0 0 7px var(--accent),0 24px 60px color-mix(in srgb,var(--accent) 24%,transparent)}
.vd-scr>img{opacity:0;animation:vdvis calc(var(--n)*2.2s) linear infinite;animation-delay:calc(var(--i)*2.2s)}.vd-scr>img:only-of-type{animation:none;opacity:1}
@keyframes vdvis{0%{opacity:0;transform:scale(1.03)}4%,18%{opacity:1;transform:none}24%,100%{opacity:0}}
.vd-cap{position:absolute;left:10px;right:10px;bottom:12px;padding:7px 10px;border-radius:12px;background:rgba(8,9,12,.78);color:#fff;font-size:12.5px;font-weight:600;text-align:center}
.vd-esp{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:16px;padding:18px;text-align:center}.vd-esp .vd-mu{width:100%;height:auto;aspect-ratio:1;opacity:.5}.vd-esp p{font-size:13.5px;color:var(--ckm);line-height:1.45}
.vd-play{position:absolute;inset:0;border:0;background:transparent;color:#fff;display:grid;place-items:center;cursor:pointer}.vd-play svg{width:30px;height:30px;padding:19px;box-sizing:content-box;border-radius:50%;background:rgba(8,9,12,.62);transition:opacity .2s}.vd-play.on svg{opacity:0}.vd-play.on:hover svg,.vd-play.on:focus-visible svg{opacity:1}
.vd-lado{display:grid;gap:12px;min-width:0}
.vd-steps{list-style:none;margin:0;padding:0;display:grid;gap:4px}
.vd-steps li{display:flex;align-items:center;gap:12px;min-height:44px;padding:6px 12px 6px 8px;border-radius:14px;color:#7d8492;transition:background .3s,color .3s}.vd-steps li>i{width:26px;height:26px;flex:none;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2);display:grid;place-items:center}
.vd-steps li>span{display:grid;min-width:0;line-height:1.35}.vd-steps b{font-weight:600;font-size:14.5px}.vd-steps em{font-style:normal;font-size:13px;color:var(--ckm)}.vd-steps u{margin-left:auto;text-decoration:none;font-weight:700;font-variant-numeric:tabular-nums;color:var(--accent-hi)}
.vd-steps li.ok{color:var(--ckt)}.vd-steps li.ok>i{background:#1f9a62;box-shadow:none;color:#fff}.vd-steps li.ok>i svg{width:15px;height:15px;stroke-width:2.8}
.vd-steps li.on{color:#fff;background:rgba(255,255,255,.07)}.vd-steps li.on>i{box-shadow:inset 0 0 0 3px rgba(255,255,255,.12);position:relative}.vd-steps li.on>i::after{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid transparent;border-top-color:var(--accent);animation:vdgi .9s linear infinite}@keyframes vdgi{to{transform:rotate(360deg)}}
#vd-time{min-width:0;overflow-x:auto;border-radius:20px;background:rgba(255,255,255,.035);box-shadow:inset 0 0 0 1px var(--ckl)}
.vd-tl{min-width:640px;padding:14px 16px 16px}.vd-tl.vac{min-width:0;padding:34px 16px;text-align:center;color:var(--ckm)}
.vd-tls{position:relative;display:grid;gap:8px}
.vd-rg,.vd-tr{display:grid;grid-template-columns:76px minmax(0,1fr);align-items:center}.vd-tr>em{font-style:normal;font-size:13px;font-weight:600;color:var(--ckm)}
.vd-rg>div{position:relative;height:16px}.vd-rg span{position:absolute;font-size:12px;color:#7d8492;font-variant-numeric:tabular-nums}
.vd-tr>div{position:relative;height:34px;border-radius:9px;background:rgba(255,255,255,.04);overflow:hidden}.vd-mesa.listo .vd-tr>div{cursor:pointer}.vd-tr>.v{height:44px}
.vd-tr s{position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.03) 0 8px,transparent 8px 16px)}
.vd-tr .es,.vd-tr .kw{position:absolute;top:0;bottom:0;border-radius:8px;box-shadow:inset 0 0 0 1.5px var(--ck);display:grid;align-items:center;overflow:hidden;animation:vdcr .6s cubic-bezier(.2,.8,.2,1) both;transform-origin:left}@keyframes vdcr{from{transform:scaleX(0);opacity:0}}
.vd-tr .es b,.vd-tr .kw b{padding:0 9px;font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}
.es.raw{background:#2a2f3a}.es.t0{background:color-mix(in srgb,var(--accent) 62%,#14161c)}.es.t1{background:color-mix(in srgb,var(--accent) 38%,#1b1e26)}.es.t2{background:#39404e}.es.tc{background:#f3ece3}.vd-tr .es.tc b{color:#17120e}
.vd-tr .kw{background:rgba(255,255,255,.14)}
.vd-tr .w i{position:absolute;bottom:50%;transform:translateY(50%);width:3px;border-radius:3px;background:#5b6373}.vd-tr .w i.k{background:var(--accent)}
.vd-tr .s i{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 3px;border-radius:4px;rotate:45deg;background:#7cc7a4}
.vd-av{position:absolute;left:0;top:0;bottom:0;border-right:2px solid #fff;background:rgba(255,255,255,.18);transition:width .8s linear}
.vd-ph{position:absolute;left:76px;right:0;top:18px;bottom:0;pointer-events:none}.vd-ph i{position:absolute;top:0;bottom:0;left:calc(var(--x,0)*100%);width:2px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.vd-txt{display:grid;gap:10px}.vd-vac{color:var(--ckm);font-size:14.5px}.vd-pal{font-size:17px;line-height:1.75;color:#b9bfca;max-width:90ch;max-height:260px;overflow:auto}.vd-pal .k{color:#fff;font-weight:700;background:color-mix(in srgb,var(--accent) 48%,transparent);border-radius:7px;padding:2px 6px;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.vd-pal.in span{animation:vdpa .4s calc(var(--i)*26ms) both}@keyframes vdpa{from{opacity:0}}
.vd-dos{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.vd-cp{line-height:1.6;white-space:pre-line;overflow-wrap:anywhere}.vd-hs{color:var(--accent);font-weight:600;font-size:14px;overflow-wrap:anywhere}
.vd-sg{display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:var(--inner);border:1px solid var(--line);justify-self:start}.vd-sg button{min-height:38px;padding:0 16px;border:0;border-radius:999px;background:none;font-weight:600;font-size:14px;cursor:pointer;color:var(--muted)}.vd-sg button[aria-pressed="true"]{background:var(--ink);color:var(--on-ink)}
.vd-tus{display:grid;gap:12px}.vd-li{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:12px}
.vd-li button{display:flex;align-items:center;gap:14px;padding:10px;border-radius:20px;border:1px solid var(--line);background:var(--panel);text-align:left;cursor:pointer;min-width:0}.vd-li button:hover{border-color:var(--muted)}
.vd-li .p{width:54px;height:84px;flex:none;border-radius:12px;overflow:hidden;background:var(--ck);color:var(--ckm);display:grid;place-items:center}.vd-li .p img{width:100%;height:100%;object-fit:cover}
.vd-li .t{display:grid;gap:4px;min-width:0}.vd-li b{font-size:15px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.vd-li em{font-style:normal;font-size:13px;color:var(--muted)}.vd-li em.editando,.vd-li em.en_cola{color:var(--accent)}.vd-li em.error{color:var(--bad)}
.vd-ajs{gap:6px}.vd-ajs h3{margin-bottom:6px}.vd-aj{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 0;border-top:1px solid var(--line);flex-wrap:wrap}.vd-aj>span{display:grid}.vd-aj>span b{font-size:15px;font-weight:600}.vd-aj em{font-style:normal;font-size:13px;color:var(--muted)}
.vd-nu{display:flex;align-items:center;gap:6px}.vd-nu b{min-width:34px;text-align:center;font-size:17px;font-variant-numeric:tabular-nums}.vd-nu button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--inner);display:grid;place-items:center;cursor:pointer}
.vd :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media (max-width:1180px){.vd-tri{grid-template-columns:repeat(2,minmax(0,230px));justify-content:center}.vd-lado{grid-column:1/-1}.vd-ini{grid-template-columns:minmax(260px,330px) minmax(0,1fr)}}
@media (max-width:860px){.vd-ini,.vd-dos{grid-template-columns:minmax(0,1fr)}.vd-sube{position:relative;top:0;min-height:340px}.vd-tri{gap:14px}.vd-mesa{padding:14px 14px 18px;border-radius:24px}.vd-tot{max-width:none;flex-basis:100%}}
@media (max-width:520px){.vd-card{padding:16px}.vd-est em{display:none}.vd-est{gap:8px}.vd-est>button{padding:6px 6px 10px}.vd-mu{height:170px}.vd-scr{border-radius:18px}.vd-go .btn{width:100%}.vd-cu{width:100%}.vd-pal{font-size:16px}.vd-mhd .btn{flex:1}}
@media (prefers-reduced-motion:reduce){.vd-mu>.d,.vd-mu .fr2,.vd-mu .pa{opacity:0}.vd *,.vd *::before,.vd *::after{animation:none!important;transition:none!important}.vd-scr>img:first-child{opacity:1}}
`;document.head.appendChild(st);const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Anton&display=swap";document.head.appendChild(l)}
})();
