/* Comparativa de pauta (Lu, 27 dic 2026: «comparar las pautas y que tú puedas llevar esa comparativa: ambos están generando, o esta ya
   no está generando»). No escoge un ganador: dice cómo va cada una. Dos pautas lado a lado, grandes, con un número principal (cuántos
   leads trajo) y los demás debajo; en medio, cómo van. Si una solo gasta y ya no trae, Brandloop la para solo y le pasa el dinero a la otra (Lu: «se debe cambiar
   automáticamente»); la pantalla cuenta qué se cambió, por qué y cuándo, y se puede deshacer.
   Es su propia opción del menú, junto a «Estrategia de pauta» y «Resultados de pauta».
   - Los posts se escogen desde la parrilla de la marca («habría que seleccionar desde la parrilla»). Solo los que llevan pauta
     tienen costo por resultado; los demás se pueden proponer para pauta, que no crea ni enciende nada.
   - Los números salen de clients/<id>/docs/pautaposts, que llena la función bl-ads leyendo Meta. Nada se inventa: si falta un dato, lo dice.
   - Cómo va cada una lo decide vistas/pauta-regla.js, la MISMA regla del agente que mueve el dinero: la pantalla y los avisos nunca se contradicen.
   - Un aviso puede abrir esta pantalla con sus dos posts: BL_compararPauta(idA, idB).
   El estilo sigue a «Métricas por red»: fondo negro, líneas finas y luz del color de cada quien. CSS con prefijo .pc- */
(function(){
"use strict";
if(typeof S==="undefined"||!window.PVX)return;
const {css,I,E,L}=window.PVX;
const G=()=>window.BL_REGLA_PAUTA;
const COL={a:"#ff8a3d",b:"#6aa8ff"};
const MESC=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const OBJ={lead:"Busca leads",mensaje:"Busca mensajes",venta:"Busca ventas",visita:"Busca visitas a la web",otro:"Busca que más gente lo vea"};
const fd=f=>`${+f.slice(8,10)} ${MESC[+f.slice(5,7)-1]}`;
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const nf=n=>Math.round(n).toLocaleString("en-US");
const RM=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const st=()=>S.pc&&S.pc.cid===S.cid?S.pc:(S.pc={cid:S.cid,rango:14});
const D0=()=>S.pautaPosts&&S.pautaPostsCid===S.cid?S.pautaPosts:null;
/* La versión de prueba trae varios casos de ejemplo; cada uno es un momento distinto, con sus propios cambios. Una marca real no tiene «casos». */
const idsDe=k=>[k.a,k.b||"nada"].sort().join(),casoDe=d=>{const q=st(),y=q.a&&q.b&&[q.a,q.b].sort().join();return y&&L(d&&d.casos).find(k=>idsDe(k)===y)};
const D=()=>{const d=D0();if(!d||!d.casos)return d;const k=casoDe(d);return {...d,posts:L(d.posts).map(u=>k&&k.u&&k.u[u.id]?{...u,...k.u[u.id]}:u),avisos:[...L(k&&k.avisos),...L(d.antes)]}};
const avisos=d=>L(d.avisos||(S.pautaMov&&S.pautaMovCid===S.cid?S.pautaMov.avisos:null)).filter(a=>a&&a.estado!=="simulado"&&a.estado!=="retirado");
/* dinero en centavos de la moneda de la cuenta */
function plata(d,fijo){const F=(d&&d.factor)||100,p=d&&d.moneda==="USD"?"US$\u00a0":d&&d.moneda&&d.moneda!=="GTQ"?d.moneda+"\u00a0":"Q\u00a0";
  return c=>{const v=c/F;return p+(fijo||(v<100&&Math.round(v*100)%100)?v.toFixed(2):Math.round(v).toLocaleString("en-US"))}}

/* ---------- los datos: se leen una vez por marca y se actualizan solos ---------- */
let _un=null,_u2=null,_u3=null,_cid=null;
function lee(){const id=S.cid;if(!id||_cid===id||!S.db)return;_cid=id;try{_un&&_un();_u2&&_u2();_u3&&_u3()}catch(e){}
  S.pautaMov=null;S.adsConn=null;
  S.pautaPosts=null;S.pautaPostsSeen=false;S.pautaPostsErr=false;
  const pinta=()=>{const nuevo=!S.pautaPostsSeen&&S.pautaPosts;S.pautaPostsSeen=true;if(nuevo||S.view==="comparativa")render()};
  _un=S.db.doc(`clients/${id}/docs/pautaposts`).onSnapshot(x=>{if(S.cid!==id)return;S.pautaPosts=x.exists?x.data():null;S.pautaPostsCid=id;pinta()},()=>{if(S.cid!==id)return;S.pautaPostsErr=true;pinta()});
  _u2=S.db.doc(`clients/${id}/docs/pautamov`).onSnapshot(x=>{if(S.cid!==id)return;S.pautaMov=x.exists?x.data():null;S.pautaMovCid=id;if(S.view==="comparativa")render()},()=>{});
  _u3=(S.rawdb||S.db).doc(`clients/${id}/docs/adsconn`).onSnapshot(x=>{if(S.cid!==id)return;S.adsConn=x.exists?x.data():null;S.adsConnCid=id;if(S.view==="comparativa")render()},()=>{})}

/* Está en todas las marcas y para toda la gente de la marca (Lu, 27 dic 2026: «tiene que estar para todos»). Sin pauta no se inventa
   nada: invita a conectar Meta o a leer los anuncios y enseña los posts reales de su parrilla.
   Regla de Lu para los textos: la gente no tiene por qué saber de pauta. Nada de topes, permisos ni palabras técnicas. */
const dir=()=>typeof ofAdm==="function"&&ofAdm(),conMeta=()=>!!(S.adsConn&&S.adsConnCid===S.cid&&S.adsConn.on&&S.adsConn.account);
/* leer Meta ahora: cada persona solo la de su marca, solo lectura (functions/bl-ads/leer.ts). Al abrir se actualiza sola si lo guardado tiene más de 20 horas */
const LEE={};
async function leeMeta(){const cid=S.cid,x=LEE[cid]||(LEE[cid]={});if(x.va||!S.canWrite||!conMeta()||!window.BL_FN)return;x.va=true;x.ya=Date.now();x.msg="";render();
  try{const r=await window.BL_FN("bl-ads-leer",{cid});x.permisos=r.permisos;x.vacia=!r.salto&&!r.guardado;x.msg=r.salto?"Falta escoger la cuenta de anuncios de esta marca en Conexiones.":r.guardado?"":"Ya revisamos: esta marca no ha tenido anuncios en los últimos 45 días."}
  catch(e){x.msg=e&&e.code==="paused"?"Esta marca está en pausa.":"Facebook no contestó. Prueba de nuevo en unos minutos."}
  x.va=false;if(S.cid===cid&&S.view==="comparativa")render()}
A.pcLee=()=>leeMeta();
const viejo=d=>d&&!d.ejemplo&&Date.now()-(d.at||0)>20*36e5;
/* cómo va la lectura. Lo de volver a conectar Meta solo se le dice a la directora, que es quien puede hacerlo */
function lectura(d){if((d&&d.ejemplo)||!conMeta())return "";const x=LEE[S.cid]||{};if(viejo(d)&&!x.ya)setTimeout(leeMeta,0);
  const p=dir()&&x.permisos&&!x.permisos.cambiar?"Para que Brandloop pueda parar un anuncio que ya no trae leads, hay que volver a conectar Meta en Conexiones.":"";
  return !x.va&&!x.msg&&!p?"":`<p class="pc-le" role="status">${x.va?'<i class="spin"></i> Trayendo los números de tus anuncios':E([d&&x.vacia?"En los últimos 45 días no hubo anuncios. Estos son los números de antes.":x.msg,p].filter(Boolean).join(" "))}</p>`}
/* todavía sin números: qué va a salir aquí, el paso que toca y los posts reales de la marca, primero los propuestos para pauta */
function sinPauta(){const x=LEE[S.cid]||{},con=conMeta(),w=S.canWrite,T=(S.posts||[]).filter(p=>p.date&&!p.trashed&&p.status!=="rejected").sort((a,b)=>(!!(b.ad&&b.ad.pautar)-!!(a.ad&&a.ad.pautar))||String(b.date).localeCompare(String(a.date))).slice(0,4);
  const [h,t,b]=!con?["Conecta Facebook e Instagram","Cuando la marca tenga anuncios, aquí vas a ver cuántos leads trae cada uno y cuál ya dejó de traer.",`<button class="pc-b si" data-act="view" data-v="conexiones">Ir a Conexiones</button>`]
    :x.vacia?["Todavía no hay anuncios para comparar","Cuando la marca tenga dos anuncios corriendo, aquí vas a ver cuántos leads trae cada uno.",`<button class="pc-b" data-act="pcLee">Volver a revisar</button>`]
    :["Mira cómo van tus anuncios","Con un clic traemos de Facebook e Instagram cuántos leads trae cada anuncio. No cambia nada en ellos.",`<button class="pc-b si" data-act="pcLee">Leer los anuncios</button>`];
  return `<section class="pc-p pc-ini"><h2>${h}</h2><p>${t}</p>${con?lectura(null):""}${x.va||!w?"":b}</section>${T.length?`<section class="pc-p pc-pos"><h3>Posts de tu parrilla que podrían ser anuncios</h3><p class="pc-nt">Proponerlos no gasta nada.</p><div class="pc-gd">${T.map(libre).join("")}</div></section>`:""}`}

const gasta=(u,d)=>G().suma(u,G().mas(d.hoy,-30),G().mas(d.hoy,-1)).gasto;
const foto=u=>{const p=L(u.posts).find(x=>x.img&&x.activo)||L(u.posts).find(x=>x.img);return p&&/^(https:\/\/|extras\/pauta\/)/.test(p.img)?p.img:""};
const est=(u,e)=>e.k==="pausa"?["En pausa","off"]:e.k==="genera"?["Generando "+G().nom(u.tipo,2),"on"]:e.k==="seco"?[(e.desde?`Estancada desde el ${fd(e.desde)}`:"Nunca generó "+G().nom(u.tipo,2)),"no"]:e.k==="duda"?["Por revisar","no"]:e.k==="alcance"?["Corriendo","on"]:["Todavía es pronto","new"];

/* ---------- cómo se une un anuncio de Meta con su post de la parrilla ----------
   Si el anuncio se hizo desde un post que publicó Brandloop, Meta devuelve el número de esa publicación y es el mismo que
   Brandloop guardó al publicarla (office/<id>/queue → res.ig y res.fb) o al leer la red (organic → postId). Si no hay ese
   dato, no se adivina por parecido: el anuncio sale aparte, como «fuera de la parrilla», y también se puede escoger. */
function enlaces(d){const R={},P=new Map((S.posts||[]).map(p=>[p.id,p])),Q=Object.entries(S.queue||{}),O=S.organic||[];
  L(d&&d.posts).forEach(u=>{const ids=new Set(L(u.posts).flatMap(p=>L(p.ids).map(String)));let id=null;
    if(ids.size){const q=Q.find(([,x])=>x&&x.res&&Object.values(x.res).some(v=>v&&ids.has(String(v))));if(q)id=q[1].post||q[0].split("~")[0];
      if(!P.has(id)){const o=O.find(x=>x.postId&&[...ids].some(i=>x.id==="ig_"+i||x.id==="fb_"+i));if(o)id=o.postId}}
    if(id&&P.has(id))R[u.id]=P.get(id)});return R}

/* cuáles dos se abren: los que pidió el aviso, los que escogió la persona o, si no, el par con una decisión más clara */
function par(d,q,desde,hasta,$){const P=L(d.posts).filter(u=>L(u.dias).length);const by=id=>P.find(u=>u.id===id||L(u.posts).some(p=>p.id===id));
  let a=by(q.a),b=by(q.b);if(a&&q.b==="nada")return {P,a,b:null};if(a&&b&&a!==b)return {P,a,b};
  const act=P.filter(u=>u.activa||u.parada).sort((x,y)=>gasta(y,d)-gasta(x,d));
  if(a||b){const o=a||b,r=[...act,...P].find(u=>u!==o&&u.tipo===o.tipo)||[...act,...P].find(u=>u!==o)||null;return a?{P,a,b:r}:{P,a:r||o,b:r?o:null}}
  let best=null;const V={una:5,duda:4,ninguna:3,ambas:2,pronto:1,distinto:0};
  for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const c=G().comparar(act[i],act[j],desde,hasta,$,P),v=V[c.estado];if(!best||v>best.v)best={v,a:act[i],b:act[j],g:c.gana||c.mejor}}
  if(best){return best.g==="b"?{P,a:best.b,b:best.a}:{P,a:best.a,b:best.b}}
  return {P,a:act[0]||P[0]||null,b:null}}

/* ---------- la barra de arriba: fechas ---------- */
function fechas(q,d,desde,hasta){const min=G().mas(d.hoy,-45),max=G().mas(d.hoy,-1);
  return `<div class="pc-f">${q.rango==="x"?`<div class="pc-fx"><label>Desde<input type="date" id="pc-d1" data-pc="desde" value="${desde}" min="${min}" max="${max}"></label><label>Hasta<input type="date" id="pc-d2" data-pc="hasta" value="${hasta}" min="${min}" max="${max}"></label></div>`:`<span class="pc-fr">${fd(desde)} al ${fd(hasta)}</span>`}
   <div class="pv-seg" role="group" aria-label="Fechas">${[7,14,30].map(n=>`<button class="${q.rango===n?"on":""}" aria-pressed="${q.rango===n}" data-act="pcRango" data-v="${n}">${n} días</button>`).join("")}<button class="${q.rango==="x"?"on":""}" aria-pressed="${q.rango==="x"}" data-act="pcRango" data-v="x">Otras</button></div></div>`}

/* ---------- cada post: grande, con un solo número principal y los demás debajo ---------- */
function numeros(q,u,s,otro,$){const N=G().nom,t=u.tipo,alc=t==="otro",per=q.rango==="x"?null:String(q.rango),f=per&&u.frec?Number(u.frec[per])||0:0;
  const big=alc?(s.imp?[$(Math.round(s.gasto/s.imp*1000)),"por cada mil vistas"]:["Sin vistas",""]):[nf(s.res),N(t,s.res)];
  const alt=!f&&q.rango==="x"?"Meta solo da este dato para 7, 14 y 30 días":"";
  return `<div class="pc-n"><b>${E(big[0])}</b><span>${E(big[1])}</span></div>
   <dl class="pc-k"><div><dt>${alc?"Vistas":"Por "+N(t,1)}</dt><dd>${alc?nf(s.imp):s.res?E($(Math.round(s.gasto/s.res))):`<small>${G().fem(t)?"Ninguna":"Ninguno"}</small>`}</dd></div><div><dt>Gasto</dt><dd>${E($(s.gasto))}</dd></div><div${alt?` title="${alt}"`:""}><dt>Lo vieron</dt><dd>${f?f.toFixed(1)+"<small> veces</small>":"<small>Sin dato</small>"}</dd></div></dl>`}
function ficha(k,q,u,s,c,$){const im=foto(u),n=L(u.posts).length,e=c[k==="a"?"ea":"eb"]||c.ea,[t,cl]=est(u,e),w=e.k==="genera"?"w":e.k==="seco"||e.k==="pausa"?"l":"";
  return `<article class="pc-c ${k} ${w}" style="--pcol:${COL[k]}"><button class="pc-im" data-act="pcAbre" data-v="${k}" aria-haspopup="dialog" aria-label="Cambiar «${E(u.nombre)}» por otro de la parrilla">${im?`<img src="${E(im)}" alt="">`:`<span class="pc-ni">${I("chart",26)}<span>Meta no compartió la imagen de este anuncio</span></span>`}<span class="pc-cb">${I("layers",15)}<span>Cambiar</span></span></button>
   <p class="pc-nm"><b>${E(u.nombre)}</b>${n>1?`<small>${n} versiones</small>`:""}</p><p class="pc-es ${cl}"><i></i>${E(t)}</p>${numeros(q,u,s,null,$)}</article>`}
const hueco=u=>`<article class="pc-c b pc-v"><button class="pc-im" data-act="pcAbre" data-v="b" aria-haspopup="dialog"><span class="pc-ni">${I("layers",28)}<b>Aquí va la siguiente pauta</b><span>Escógela de la parrilla para compararla con esta.</span><span class="pc-bt">Ver la parrilla</span></span></button><p class="pc-nt">La nueva no se enciende ni gasta sin tu sí.</p></article>`;

/* ---------- en medio: cómo van, qué se cambió y el dinero pasando a la otra ---------- */
const pausa=a=>L(a&&a.ajustes).filter(x=>x.pausar),va=(a,u)=>!!u&&L(a.ajustes).some(x=>x.id===u.id);
/* el cambio que explica lo que se ve: el último que paró a una de estas dos, o la sugerencia que espera un sí */
function cambio(d,c,A,B){const M=avisos(d);if(c.mejor)return M.find(a=>a.sugerencia&&["espera","hecho","frenado","deshecho"].includes(a.estado)&&va(a,A)&&va(a,B))||null;
  if(!["una","ninguna","parar"].includes(c.estado))return null;return M.find(a=>["hecho","a_medias","deshecho"].includes(a.estado)&&pausa(a).some(x=>[A,B].some(u=>u&&u.id===x.id&&(u.parada||a.estado==="deshecho"))))||null}
const cuando=a=>`${a.dia===(D()||{}).hoy?"Hoy":"El "+fd(a.dia)}${a.at?" a las "+new Date(a.at).toLocaleTimeString("es-GT",{hour:"numeric",minute:"2-digit"}):""}`;
/* lo que se movió: antes y después de cada una. «guarda» es lo de la parada que todavía no se le suma a la otra: no se gasta */
function traspaso(c,d,A,B,a){if(!A||!B)return null;const F=d.factor||100,x=c.gana||c.mejor;if(!x)return null;const W=x==="a"?A:B,P=x==="a"?B:A;
  if(a&&a.estado==="hecho"){const w=L(a.ajustes).find(y=>y.id===W.id),p=L(a.ajustes).find(y=>y.id===P.id);if(!w||!p||!(w.antes>0&&p.antes>0))return null;const n=v=>Math.round(v*F);return {hecho:!!p.pausar,w0:n(w.antes),w1:n(w.despues),p0:n(p.antes),p1:p.pausar?0:n(p.despues),g:n(a.guarda||0),total:n(w.antes)+n(p.antes),ladoW:x}}
  if(!c.mejor||!(W.diario>0&&P.diario>0))return null;const w=Math.round(W.diario*F),p=Math.round(P.diario*F),m=G().cuanto(p,w,Math.round((d.minDiario||0)*F));return m>0?{w0:w,w1:w+m,p0:p,p1:p-m,g:0,total:w+p,ladoW:x}:null}
const boton=(t,act,id,x="")=>`<button class="pc-b ${x}" data-act="${act}" data-id="${E(id)}">${E(t)}</button>`;
function deshace(d,q,a){if(!a||!a.deshacer||a.estado!=="hecho"||!(d.ejemplo||S.canWrite))return "";const n=pausa(a).length;
  return q.conf===a.id?`<div class="pc-bs"><p>${n?`Se ${n>1?"vuelven":"vuelve"} a encender ${E(pausa(a).map(x=>`«${x.nombre}»`).join(" y "))} y ${n>1?"vuelven":"vuelve"} a gastar.`:"Los presupuestos vuelven a como estaban."}</p>${boton("Sí, deshacer","pcDeshace",a.id,"si")}${boton("No","pcNo",a.id)}</div>`:`<div class="pc-bs">${boton("Deshacer","pcConf",a.id)}</div>`}
function centro(c,d,q,A,B,a){const t=traspaso(c,d,A,B,a),$=plata(d),$2=plata(d,1),hecho=a&&a.estado==="hecho",sug=c.mejor&&a&&a.estado==="espera";
  const lado=x=>{const g=t.ladoW===x,v0=g?t.w0:t.p0,v1=g?t.w1:t.p1;return `<div class="${x}" style="--pcol:${COL[x]}"><b ${!g&&t.hecho?"":`data-n0="${v0}" data-n1="${v1}"`}>${!g&&t.hecho?"Parada":E($2(v1))}</b><small>antes ${E($(v0))} al día</small></div>`};
  const bar=t&&t.hecho?`<div class="pc-br to-${t.ladoW}" style="--w1:${(t.w1/t.total*100).toFixed(2)}%;--k:${(t.w0/t.w1).toFixed(4)};--p0:${(t.p0/t.total*100).toFixed(2)}%"><i class="w"></i><i class="p"></i></div>`:t?`<div class="pc-tl"><i></i><i></i><i></i><span>${I("arrow",16)}</span></div>`:"";
  const pie=!t?"":t.hecho?(t.g?`${E($(t.g))} al día ya no se gastan. Se le van sumando de a poco.`:"Ya recibió todo el dinero."):`${hecho?"Así quedó.":"Así quedaría si tú dices que sí."}<br>El total sigue en ${E($(t.total))} al día.`;
  const luz=hecho?`<p class="pc-he"><i>${I("check",13)}</i>Cambio hecho. ${E(cuando(a))}</p>`:a&&a.estado==="deshecho"?`<p class="pc-he no">Lo regresaste a como estaba. No se vuelve a parar en 7 días.</p>`:"";
  return `<div class="pc-m ${c.estado}">${luz}<h2>${E(c.titular)}</h2><p>${E(c.mejor&&hecho?"Van bien las dos. Ya se le pasó una parte a la que cuesta menos.":c.detalle)}</p>
   ${t?`<div class="pc-tr to-${t.ladoW}" role="img" aria-label="${E(t.hecho?`Una se paró y la otra pasó de ${$(t.w0)} a ${$(t.w1)} al día.`:`Pasarían ${$(t.w1-t.w0)} al día. El total sigue en ${$(t.total)} al día.`)}"><div class="pc-tv">${lado("a")}${lado("b")}</div>${bar}<p>${pie}</p></div>`:""}
   ${sug&&(d.ejemplo||S.canWrite)?`<div class="pc-bs">${boton("Sí, pásale una parte","pcAprueba",a.id,"si")}${boton("Déjalas así","pcFrena",a.id)}</div>`:c.mejor&&a&&a.estado==="frenado"?`<p class="pc-he no">Se quedan como están.</p>`:""}${deshace(d,q,a)}
   ${c.falta&&c.falta.length?`<div class="pc-fa"><span>Para saberlo falta</span>${c.falta.map(f=>`<div><p><b>${E(f.que)}</b><em>${E(f.txt)}</em></p><div class="pc-pr"><i style="width:${Math.min(100,Math.max(2,f.va/f.meta*100)).toFixed(0)}%"></i></div></div>`).join("")}</div>`:""}</div>`}

/* ---------- una sola gráfica: lo que lleva sumado cada uno. Si la línea se queda plana, dejó de traer ---------- */
function lineas(A,B,desde,hasta,c){const N=G().nom,dias=[];for(let f=desde;f<=hasta;f=G().mas(f,1))dias.push(f);const n=dias.length;if(n<2)return "";
  const key=u=>u.tipo==="otro"?"imp":"res",igual=!B||A.tipo===B.tipo,que=u=>u.tipo==="otro"?"vistas":N(u.tipo,2);
  const U=[["a",A],["b",B]].filter(x=>x[1]).map(([q,u])=>{const m=new Map(L(u.dias).map(x=>[x.f,x]));let t=0;const i0=dias.findIndex(f=>m.has(f)&&m.get(f).gasto>0),v=dias.map(f=>m.get(f)||null),y=v.map((x,i)=>i0<0||i<i0?null:(t+=x?x[key(u)]:0));
    let ult=-1;v.forEach((x,i)=>{if(x&&x[key(u)]>0)ult=i});return {q,u,v,y,i0:i0<0?0:i0,t,ult}});
  const mx=Math.max(4,...U.map(x=>x.t)),X=i=>i/(n-1)*100,Y=v=>100-v/mx*100;
  const P=U.map(x=>x.y.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean));
  const mks=U.filter(x=>(c[x.q==="a"?"ea":"eb"]||{}).k==="seco"&&x.ult>=0&&x.ult<n-2);
  const junta=U.length>1&&Math.abs(Y(U[0].t)-Y(U[1].t))<11,datos=dias.map((f,i)=>({f:fd(f),v:U.map(x=>[x.u.nombre,x.v[i]?x.v[i][key(x.u)]:0,x.v[i]&&x.v[i].gasto>0?(x.u.tipo==="otro"?"vistas":N(x.u.tipo,x.v[i][key(x.u)])):"",x.q])}));
  return `<div class="pc-g${mks.length>1?" dosm":""}"><header><h3>${igual?`${cap1(que(A))} que van sumando`:"Resultados que van sumando"}</h3><p>Cuando la línea se queda plana, esa pauta se estancó.</p></header>
   <div class="pc-gx" data-g="${E(JSON.stringify(datos))}" role="img" aria-label="${E(U.map(x=>`${x.u.nombre}: ${x.t} ${que(x.u)}`).join(". "))}">
    <div class="pc-pl"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>${U.map(x=>`<linearGradient id="pcg-${x.q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COL[x.q]}" stop-opacity=".28"/><stop offset="1" stop-color="${COL[x.q]}" stop-opacity="0"/></linearGradient>`).join("")}</defs>
     ${[0,50,100].map(y=>`<line x1="0" x2="100" y1="${y}" y2="${y}" class="gd"/>`).join("")}
     ${U.map((x,j)=>{const l=P[j].map((p,i)=>(i?"L":"M")+p[0].toFixed(2)+" "+p[1].toFixed(2)).join("");return P[j].length?`<path d="${l}L100 100L${P[j][0][0].toFixed(2)} 100Z" fill="url(#pcg-${x.q})"/><path d="${l}" class="ln" stroke="${COL[x.q]}" pathLength="1"/>`:""}).join("")}</svg>
     ${mks.map((mk,j)=>`<div class="pc-mk ${X(mk.ult)>50?"iz":""}${j?" dos":""}" style="left:${X(mk.ult).toFixed(2)}%;--pcol:${COL[mk.q]}"><span>${fd(dias[mk.ult])}: ${G().fem(mk.u.tipo)?"última":"último"} ${E(N(mk.u.tipo,1))} de «${E(mk.u.nombre)}»</span><i style="top:${Y(mk.y[mk.ult]).toFixed(2)}%"></i></div>`).join("")}
     <div class="pc-cx" hidden></div><div class="pc-tt" hidden></div></div>
    <div class="pc-ey" aria-hidden="true">${U.map((x,j)=>`<b style="top:${(Y(x.t)+(junta?(x.t>=U[1-j].t&&!(x.t===U[1-j].t&&j)?-7:7):0)).toFixed(2)}%;color:${COL[x.q]}">${nf(x.t)}</b>`).join("")}</div>
   </div><div class="pc-ax"><span>${fd(desde)}</span><span>${fd(hasta)}</span></div>
   <ul class="pc-lg">${U.map(x=>`<li style="--pcol:${COL[x.q]}"><i></i>${E(x.u.nombre)}</li>`).join("")}</ul></div>`}

/* al lado de la gráfica: por qué, con los números, y qué se hizo o qué toca */
function sigue(c,d,A,B,a){if(!["una","ninguna","parar","duda"].includes(c.estado)&&!c.mejor)return "";const x=c.gana||c.mejor,W=x==="a"?A:B,P=x==="a"?B:A,hecho=a&&a.estado==="hecho";
  const h=c.mejor?(hecho?"Qué se hizo":"Qué toca"):c.estado==="duda"?"Qué toca":hecho?"Qué se hizo":"Qué toca";
  const que=hecho?a.hace:c.estado==="duda"?"Llenar el formulario una vez y ver si el lead llega. Mientras tanto, las dos siguen como están.":c.mejor?`Nada, si así te gusta. Si quieres, se pasa una parte de «${P.nombre}» a «${W.nombre}»: hasta ${Math.round(G().R.subeMax*100)} % más al día, sin gastar más en el mes.`:a&&a.estado==="deshecho"?"Nada por ahora: tú la dejaste corriendo.":c.accion;
  const quien=!d.vivo?"Por ahora Brandloop solo te avisa. No cambia nada en tus anuncios.":hecho&&!a.sugerencia?"Se hizo solo.":hecho?"Se hizo con tu sí.":c.mejor?"Solo se hace si tú dices que sí.":c.estado==="duda"||a?"":"Se hace solo en la próxima revisión del día.";
  const por=c.mejor?`<p>${E(c.paso)}</p>`:c.causas?L(c.causas).map(([n,t])=>`<p><b>${E(n)}.</b> ${E(t)}</p>`).join(""):c.estado==="duda"?"<p>Si solo fallara la pauta, la gente también dejaría de darle clic. Pararla sin saber podría apagar algo que sí funciona.</p>":`<p>${E(c.causa)}</p>${c.gana&&c.prueba?`<p>${E(c.prueba)}</p>`:""}`;
  return `<aside class="pc-ex"><div><h3>${c.mejor?"Qué tan distinto":c.estado==="duda"?"Por qué no se paró":"Por qué"}</h3>${por}</div><div><h3>${h}</h3><p>${E(que)}</p>${quien?`<p class="q">${E(quien)}</p>`:""}</div></aside>`}

/* ---------- el historial corto: qué se cambió, por qué y cuándo ---------- */
const EST={hecho:["Hecho","on"],a_medias:["A medias","no"],deshecho:["Deshecho","off"],espera:["Espera tu sí","no"],frenado:["Se dejó igual","off"],aviso:["Por revisar","no"],sin_cambio:["No se cambió","off"]};
function historial(d,q,arriba){const M=avisos(d).filter(a=>EST[a.estado]);if(!M.length)return "";const n=q.todos?M.length:4;
  return `<section class="pc-p pc-hi"><header><h3>Cambios en la pauta</h3>${M.length>4?`<button class="pc-b" data-act="pcTodos">${q.todos?"Ver menos":`Ver los ${M.length}`}</button>`:""}</header><ol>${M.slice(0,n).map(a=>`<li><time>${a.dia===d.hoy?"Hoy":fd(a.dia)}</time><div><b>${E(a.paso)}</b><p>${E(a.hace)}</p>${a.nota?`<p class="q">${E(a.nota)}</p>`:""}</div><span class="pc-es ${EST[a.estado][1]}"><i></i>${EST[a.estado][0]}</span></li>`).join("")}</ol></section>`}

/* ---------- la parrilla de la marca, para escoger ---------- */
const libre=p=>{const a=p.ad||{},w=S.canWrite;return `<div class="pc-t"><span class="im">${window.BL_piezaArt?window.BL_piezaArt(p,0,1.25,"mini"):""}</span><b>${E(p.title||"Pieza sin título")}</b><small>${fd(p.date)} · Sin pauta</small>${a.pautar?`<small class="pr">${I("check",14)} Propuesto para pauta</small>`:w?`<button class="pc-pp" data-act="pcPropone" data-id="${E(p.id)}">Proponer para pauta</button>`:""}</div>`};
const mesDe=x=>String(x||"").slice(0,7);
function parrilla(d,q,A,B){if(!q.abre)return "";const k=q.abre,otro=k==="a"?B:A,este=k==="a"?A:B,EN=enlaces(d),P=L(d.posts).filter(u=>L(u.dias).length),de=new Map();P.forEach(u=>{const p=EN[u.id];if(p)(de.get(p.id)||de.set(p.id,[]).get(p.id)).push(u)});
  const fuera=P.filter(u=>!EN[u.id]).sort((x,y)=>gasta(y,d)-gasta(x,d)),posts=(S.posts||[]).filter(p=>p.date&&!p.campaign),meses=[...new Set(posts.map(p=>mesDe(p.date)))].sort();
  const pref=este&&EN[este.id]||P.map(u=>EN[u.id]).filter(Boolean).sort((x,y)=>String(y.date).localeCompare(String(x.date)))[0],mes=meses.includes(q.mes)?q.mes:pref?mesDe(pref.date):meses.includes(mesDe(d.hoy))?mesDe(d.hoy):meses[meses.length-1],i=meses.indexOf(mes),solo=!!q.solo,$=plata(d),des=G().mas(d.hoy,-14),has=G().mas(d.hoy,-1);
  const num=u=>{const s=G().suma(u,des,has);return u.tipo==="otro"?OBJ.otro:s.res?`${$(Math.round(s.gasto/s.res))} por ${G().nom(u.tipo,1)}`:`Sin ${G().nom(u.tipo,2)} en 14 días`};
  const paga=(u,p)=>{const im=foto(u),ya=u===otro,on=u===este,dif=otro&&u.tipo!==otro.tipo&&!ya;return `<button class="pc-t si${on?" on":""}" data-act="pcElige" data-k="${k}" data-v="${E(u.id)}" ${ya?"disabled":""}><span class="im">${im?`<img src="${E(im)}" alt="" loading="lazy">`:p&&window.BL_piezaArt?window.BL_piezaArt(p,0,1.25,"mini"):`<span class="pc-ni">${I("chart",22)}</span>`}<em>${on?"Escogido":ya?"Ya está del otro lado":"Con pauta"}</em></span><b>${E(u.nombre)}</b><small>${p?fd(p.date)+" · ":""}${E(num(u))}</small>${dif?`<small class="df">${E(OBJ[u.tipo]||OBJ.otro)}</small>`:""}</button>`};
  const M=posts.filter(p=>mesDe(p.date)===mes).sort((x,y)=>(de.has(y.id)-de.has(x.id))||String(y.date).localeCompare(String(x.date))),pag=M.filter(p=>de.has(p.id)),lib=M.filter(p=>!de.has(p.id));
  return `<div class="pc-md" role="dialog" aria-modal="true" aria-label="Escoger un post de la parrilla"><button class="pc-mb" data-act="pcCierra" tabindex="-1" aria-label="Cerrar"></button><div class="pc-mp"><header><div><h2>Escoge de la parrilla</h2><p>Los posts con pauta tienen costo por lead y se pueden comparar.</p></div><button class="pc-xx" data-act="pcCierra" aria-label="Cerrar">${I("x",20)}</button></header>
   <div class="pc-mh">${meses.length?`<div class="pc-ms"><button data-act="pcMes" data-v="${E(meses[i-1]||"")}" ${i>0?"":"disabled"} aria-label="Mes anterior">${I("chev",18)}</button><b>${E(typeof monthLabel==="function"?monthLabel(mes):mes)}</b><button data-act="pcMes" data-v="${E(meses[i+1]||"")}" ${i<meses.length-1?"":"disabled"} aria-label="Mes siguiente">${I("chev",18)}</button></div>`:"<span></span>"}<div class="pv-seg" role="group" aria-label="Qué posts se ven"><button class="${solo?"":"on"}" aria-pressed="${!solo}" data-act="pcSolo" data-v="0">Todos</button><button class="${solo?"on":""}" aria-pressed="${solo}" data-act="pcSolo" data-v="1">Con pauta</button></div></div>
   <div class="pc-mc"><div class="pc-gd">${pag.flatMap(p=>de.get(p.id).map(u=>paga(u,p))).join("")}${solo?"":lib.map(libre).join("")}</div>${!pag.length&&(solo||!lib.length)?`<p class="pc-nt">Este mes no tiene posts${solo?" con pauta":""} en la parrilla.</p>`:""}
   ${fuera.length?`<h3>Con pauta, fuera de la parrilla</h3><p class="pc-nt">Anuncios que se hicieron directo en Meta.</p><div class="pc-gd">${fuera.map(u=>paga(u)).join("")}</div>`:""}</div></div></div>`}

/* ---------- la pantalla ---------- */
function cuerpo(){lee();let pr=[];const d=D(),q=st(),barra=(x="")=>`<div class="pc-top">${d&&d.ejemplo?`<span class="pc-ej">Ejemplo, no son datos reales</span>`:""}${x}</div>${d&&d.ejemplo&&L(d.casos).length?`<div class="pc-cs" role="group" aria-label="Casos de ejemplo"><span>Mira cada caso</span>${d.casos.map((k,i)=>`<button aria-pressed="${[k.a,k.b||"nada"].sort().join()===pr.join()}" data-act="pcCaso" data-v="${i}">${E(k.t)}</button>`).join("")}</div>`:""}`,aviso=t=>`${barra()}<section class="pc-p"><p class="pc-nt">${t}</p></section>`;
  if(!S.pautaPostsSeen||!G())return `${barra()}<section class="pc-p pc-car" role="status"><i class="spin"></i> Leyendo la pauta</section>`;
  if((!d||!d.hoy||!L(d.posts).length)&&!S.pautaPostsErr)return `${barra()}${sinPauta()}`;
  if(!d||!d.hoy||!L(d.posts).length)return aviso(S.pautaPostsErr?"No se pudo leer la pauta. Prueba de nuevo en un momento.":"Todavía no hay pautas para comparar. Cuando la cuenta de anuncios de Meta tenga posts corriendo, aparecen aquí con su imagen y sus números.");
  const $=plata(d),ayer=G().mas(d.hoy,-1);let hasta=q.rango==="x"?q.hasta||ayer:ayer,desde=q.rango==="x"?q.desde||G().mas(ayer,-13):G().mas(d.hoy,-q.rango);if(desde>hasta)[desde,hasta]=[hasta,desde];
  const {a:A,b:B}=par(d,q,desde,hasta,$);if(!A)return aviso("Todavía no hay pautas con gasto para comparar.");pr=[A.id,B?B.id:"nada"].sort();
  const c=B?G().comparar(A,B,desde,hasta,$,L(d.posts)):G().solo(A,ayer,$),s=u=>G().suma(u,desde,hasta),mv=cambio(d,c,A,B),key=[S.cid,A.id,B&&B.id,c.estado,mv&&mv.estado].join("|"),ex=sigue(c,d,A,B,mv);
  const nuevo=q.visto!==key;q.visto=key;if(nuevo)q.t0=performance.now();requestAnimationFrame(()=>anima(q.t0));
  return `${barra(fechas(q,d,desde,hasta))}${lectura(d)}<div class="pc${nuevo?" nuevo":""}">
   <section class="pc-p pc-st${B?([A,B].some(x=>x.nombre.length>19)?" largo":""):" uno"}">${ficha("a",q,A,s(A),c,$)}${centro(c,d,q,A,B,mv)}${B?ficha("b",q,B,s(B),c,$):hueco(A)}</section>
   <section class="pc-p pc-ab${ex?"":" sola"}">${lineas(A,B,desde,hasta,c)}${ex}</section>${historial(d,q)}
   <p class="pc-pie">Números de Meta${d.at?` leídos el ${E(new Date(d.at).toLocaleDateString("es-GT",{day:"numeric",month:"long"}))}`:""}.${d.vivo?` Una pauta se para sola solo después de ${G().R.minDias} días gastando sin traer nada.`:""}${B&&q.rango!==14&&c.estado!=="distinto"&&c.estado!=="pronto"?" Para decidir siempre se miran los últimos 14 días.":""}</p></div>${parrilla(d,q,A,B)}`}

window.viewComparativa=function(){css();estilo();
  return `<section class="greet"><div class="hello"><h1>Comparativa de pauta</h1><p class="sub">Cuántos leads trae cada una, si alguna se estancó, qué se cambió y por qué.</p></div><div class="row"><button class="btn" data-act="pcDudas">¿Dudas? Pregúntame</button><button class="btn" data-act="view" data-v="ads">Resultados de pauta</button></div></section>${cuerpo()}`};

/* los dos números cambian al mismo tiempo: lo que baja uno lo sube el otro, así que el total no se mueve en ningún momento */
let _raf=0;
function anima(ini){cancelAnimationFrame(_raf);const N=[...document.querySelectorAll(".pc-tr [data-n0]")];const t0=ini+450,T=1500;if(!N.length||RM()||performance.now()>t0+T)return;const $=plata(D(),1);
  const pon=k=>N.forEach(e=>{const a=+e.dataset.n0,b=+e.dataset.n1;e.textContent=$(a+(b>a?1:-1)*Math.round(Math.abs(b-a)*k))});pon(0);
  const paso=t=>{if(!N[0].isConnected)return;const x=Math.max(0,Math.min(1,(t-t0)/T)),k=x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;pon(k);if(x<1)_raf=requestAnimationFrame(paso)};_raf=requestAnimationFrame(paso)}

/* Loopi nunca encima del contenido (regla de Lu): mientras se ve esta comparación no flota; se abre con el botón de arriba */
const marca=()=>{if(S.cid&&S.db&&!S.gate)lee();const on=S.view==="comparativa"&&!S.gate,h=document.documentElement.classList;h.toggle("pc-on",on);h.toggle("pc-abierta",on&&!!(S.pc&&S.pc.abre))};
new MutationObserver(marca).observe(document.getElementById("app")||document.body,{childList:true});
A.pcDudas=()=>{const f=document.querySelector("#loopi .lp-fab");if(f&&!document.querySelector("#loopi.is-open"))f.click()};

/* ---------- acciones ---------- */
const foco=s=>{const e=document.querySelector(s);if(e)e.focus({preventScroll:true})};
A.pcRango=b=>{const q=st();q.rango=b.dataset.v==="x"?"x":+b.dataset.v;render()};
A.pcAbre=b=>{const q=st();q.abre=b.dataset.v;q.mes=null;render();foco(".pc-xx")};
A.pcCierra=()=>{const q=st(),k=q.abre;q.abre=null;render();if(k)foco(`.pc-c.${k} .pc-im`)};
A.pcMes=b=>{if(!b.dataset.v)return;st().mes=b.dataset.v;render()};
A.pcSolo=b=>{st().solo=b.dataset.v==="1";render()};
A.pcCaso=b=>{const d=D(),k=d&&L(d.casos)[+b.dataset.v];if(!k)return;const q=st();Object.assign(q,{a:k.b||k.a,b:k.b?k.a:"nada",rango:14,abre:null,conf:null});render()};
/* los botones de un cambio. En la versión de prueba solo cambian el ejemplo; en una marca real se lo piden a bl-ads, que revisa el tope antes */
async function decide(que,id){const q=st(),d=D0();q.conf=null;if(!d)return;
  if(d.ejemplo){const k=casoDe(d),a=k&&L(k.avisos).find(x=>x.id===id);if(!a)return render();
    if(que==="deshacer"){a.estado="deshecho";a.deshacer=false;a.hace="Todo volvió a como estaba.";k.u={...(k.u||{})};a.ajustes.forEach(x=>{k.u[x.id]={...(k.u[x.id]||{}),activa:true,parada:null,diario:x.antes}})}
    else if(que==="frenar"){a.estado="frenado";a.hace="Las dos se quedaron como estaban."}
    else{a.estado="hecho";a.deshacer=true;a.dia=d.hoy;a.at=Date.now();a.hace=a.hecho||a.hace;k.u={...(k.u||{})};a.ajustes.forEach(x=>{k.u[x.id]={...(k.u[x.id]||{}),diario:x.despues}})}
    return render()}
  render();try{const r=await window.BL_FN("bl-ads",{mode:"decidir",cid:S.cid,que,id});if(!r||r.error)throw r}catch(e){typeof toast==="function"&&toast(e&&e.error||"No se pudo guardar. Inténtalo en unos minutos.")}}
A.pcConf=b=>{st().conf=b.dataset.id;render();const e=document.querySelector('.pc-b.si');if(e)e.focus({preventScroll:true})};A.pcNo=()=>{st().conf=null;render()};
A.pcDeshace=b=>decide("deshacer",b.dataset.id);A.pcAprueba=b=>decide("aprobar",b.dataset.id);A.pcFrena=b=>decide("frenar",b.dataset.id);A.pcTodos=()=>{const q=st();q.todos=!q.todos;render()};
A.pcElige=b=>{const q=st(),d=D();if(!d)return;const x=par(d,q,G().mas(d.hoy,-14),G().mas(d.hoy,-1),plata(d));q.a=x.a&&x.a.id;q.b=x.b?x.b.id:null;q[b.dataset.k]=b.dataset.v;q.abre=null;render()};
/* solo deja la ficha «Se pauta» en el post, para revisarla después: no crea, no enciende y no gasta */
A.pcPropone=async b=>{const p=(S.posts||[]).find(x=>x.id===b.dataset.id);if(!p||!S.canWrite)return;const ad={...(p.ad||{}),pautar:true,platform:(p.ad&&p.ad.platform)||"Meta",why:(p.ad&&p.ad.why)||"Propuesto desde la Comparativa de pauta.",by:(V.user&&V.user.uname)||"",at:Date.now()};p.ad=ad;render();
  await write(()=>col("posts").doc(p.id).update({ad}),"Propuesto para pauta. No se enciende sin tu sí.")};
document.addEventListener("change",e=>{const k=e.target&&e.target.dataset&&e.target.dataset.pc;if(!k||!/^\d{4}-\d\d-\d\d$/.test(e.target.value))return;const q=st();const o=document.getElementById(k==="desde"?"pc-d2":"pc-d1");q[k]=e.target.value;if(o&&o.value)q[k==="desde"?"hasta":"desde"]=o.value;render()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.view==="comparativa"&&S.pc&&S.pc.abre)A.pcCierra();
  if(e.key==="Tab"&&S.pc&&S.pc.abre){const m=document.querySelector(".pc-mp");if(!m)return;const f=[...m.querySelectorAll("button:not([disabled])")];if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey?i<=0:i===f.length-1||i<0){e.preventDefault();f[e.shiftKey?f.length-1:0].focus()}}});
/* pasar el dedo o el cursor por la gráfica: ese día, cuántos trajo cada uno */
const mira=e=>{const g=e.target.closest&&e.target.closest(".pc-pl");document.querySelectorAll(".pc-tt,.pc-cx").forEach(x=>{if(!g||!g.contains(x))x.hidden=true});if(!g)return;const w=g.parentElement;let D0;try{D0=JSON.parse(w.dataset.g)}catch(x){return}const r=g.getBoundingClientRect(),n=D0.length,i=Math.max(0,Math.min(n-1,Math.round((e.clientX-r.left)/r.width*(n-1)))),x=i/(n-1)*100,c=g.querySelector(".pc-cx"),t=g.querySelector(".pc-tt");
  c.hidden=t.hidden=false;c.style.left=x+"%";t.style.left=x+"%";t.classList.toggle("iz",x>50);t.innerHTML=`<b>${E(D0[i].f)}</b>${D0[i].v.map(v=>`<span><i style="background:${COL[v[3]]}"></i>${v[2]?`${nf(v[1])} ${E(v[2])}`:"sin gasto"}</span>`).join("")}`};
document.addEventListener("pointermove",mira,{passive:true});document.addEventListener("pointerdown",mira,{passive:true});
/* lo que abre el botón «Muéstrame» de un aviso de pauta: aviso.ver.comparar = [de, a] */
window.BL_compararPauta=(a,b)=>{S.pc={cid:S.cid,rango:14,a:b||a,b:b?a:null};A.view({dataset:{v:"comparativa"}})};

function estilo(){if(document.getElementById("pc-css"))return;const s=document.createElement("style");s.id="pc-css";s.textContent=`
.pc-on #loopi:not(.is-open){display:none!important}.pc-abierta,.pc-abierta body{overflow:hidden}
.pc-top{--ckl:rgba(255,255,255,.1);display:flex;align-items:center;gap:12px 16px;flex-wrap:wrap;margin:0 0 16px}.pc-top .pv-seg{background:#0d1016}.pc-top .pv-seg button,.pc-mh .pv-seg button{min-height:44px;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center}
.pc-ej{font-size:13px;font-weight:650;padding:6px 13px;border-radius:999px;background:color-mix(in srgb,#f5c542 18%,transparent);color:color-mix(in srgb,#c98a00 70%,var(--ink,#111))}
.pc-f{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;margin-left:auto}.pc-fr{font-size:13.5px;color:var(--muted);white-space:nowrap}
.pc-fx{display:flex;gap:10px;flex-wrap:wrap}.pc-fx label{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)}.pc-fx input{width:auto!important;min-height:44px;padding:0 10px!important;border-radius:12px;font-size:14px}
.pc{display:flex;flex-direction:column;gap:18px;min-width:0}.pc *,.pc-md *{box-sizing:border-box}
.pc-p{position:relative;isolation:isolate;border-radius:30px;background:#050609;color:#eef0f4;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.2);min-width:0}
.pc-ini{display:flex;flex-direction:column;align-items:flex-start;gap:16px;padding:40px 34px}.pc-ini h2{margin:0;font:700 26px/1.2 var(--display);letter-spacing:-.02em;color:#fff}.pc-ini>p{margin:0;font-size:15.5px;line-height:1.55;color:#c9ced7;max-width:58ch}.pc-le{display:flex;align-items:center;gap:10px;margin:0 0 16px;font-size:14px;line-height:1.5;color:var(--muted)}.pc-ini .pc-le{color:#f5c542}
.pc-pos{margin-top:18px}.pc-pos h3{margin:0;font:700 19px/1.2 var(--display);letter-spacing:-.01em;color:#fff}.pc-pos>.pc-nt{margin:6px 0 18px}.pc-ini+.pc-pos{margin-top:18px}.pc-pos .pc-gd{grid-template-columns:repeat(4,minmax(0,1fr))}.pc-pos .pc-t:not(.si) .im{opacity:1}@media(max-width:900px){.pc-pos .pc-gd{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pc-car{display:flex;gap:12px;align-items:center;color:#c3c8d1}
.pc-st{display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,.94fr) minmax(0,1fr);gap:34px;align-items:start;overflow:hidden}
.pc-st::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(46% 60% at 0% 20%,color-mix(in srgb,${COL.a} 20%,transparent),transparent 72%),radial-gradient(46% 60% at 100% 20%,color-mix(in srgb,${COL.b} 18%,transparent),transparent 72%)}
.pc-c{min-width:0;display:flex;flex-direction:column}
.pc-im{all:unset;box-sizing:border-box;position:relative;display:block;width:100%;aspect-ratio:4/5;border-radius:22px;overflow:hidden;background:#12151c;cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.16);transition:box-shadow .3s,transform .3s cubic-bezier(.23,1,.32,1)}.pc-im:hover{transform:translateY(-2px)}
.pc-im>img{width:100%;height:100%;object-fit:cover;display:block;transition:filter .4s}
.pc-c.w .pc-im{box-shadow:0 0 0 2px var(--pcol),0 0 46px -6px color-mix(in srgb,var(--pcol) 62%,transparent)}.pc-c.l .pc-im>img{filter:saturate(.5) brightness(.66)}.pc-c.l .pc-im:hover>img{filter:none}
.pc-cb{position:absolute;right:12px;top:12px;display:inline-flex;align-items:center;gap:7px;min-height:36px;padding:0 13px;border-radius:999px;background:rgba(5,6,9,.78);color:#fff;font-size:13px;font-weight:650;box-shadow:0 0 0 1px rgba(255,255,255,.22);backdrop-filter:blur(8px)}
.pc-im:focus-visible,.pc-t:focus-visible,.pc-pp:focus-visible,.pc-xx:focus-visible,.pc-ms button:focus-visible{outline:2px solid #fff;outline-offset:3px}
.pc-nm{display:flex;align-items:baseline;justify-content:space-between;gap:4px 12px;flex-wrap:wrap;margin:16px 0 0;min-width:0}.pc-nm b{font-size:16.5px;font-weight:650;color:#fff;line-height:1.25;overflow-wrap:anywhere}.pc-nm small{font-size:13px;color:#a9afba}
.pc-es{--ec:#8d94a1;display:flex;align-items:center;gap:11px;margin:10px 0 0 4px;font-size:15px;font-weight:650;line-height:1.3;color:color-mix(in srgb,var(--ec) 62%,#fff)}.pc-es i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--ec);box-shadow:0 0 0 4px color-mix(in srgb,var(--ec) 24%,transparent)}.pc-es.on{--ec:#3ddc84}.pc-es.no{--ec:#f5b942}.pc-es.new{--ec:#9fb4d8}
.pc-cs{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:-12px 0 -8px}.pc-cs span{font-size:13.5px;color:var(--muted);margin-right:4px}.pc-cs button{all:unset;box-sizing:border-box;cursor:pointer;min-height:40px;display:inline-flex;align-items:center;padding:0 15px;border-radius:999px;font-size:13.5px;font-weight:600;color:var(--ink,#111);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink,#111) 24%,transparent)}.pc-cs button[aria-pressed=true]{background:var(--ink,#111);color:var(--canvas,#fff)}.pc-cs button:focus-visible{outline:2px solid #ff8a3d;outline-offset:2px}
.pc-n{margin:12px 0 0;display:flex;align-items:baseline;gap:4px 10px;flex-wrap:wrap}.pc-n b{font:700 clamp(38px,4vw,58px)/1 var(--display);letter-spacing:-.035em;font-variant-numeric:tabular-nums;color:#e4e7ec;white-space:nowrap}.pc-n span{font-size:15px;color:#c3c8d1}.pc-c.w .pc-n b{color:#fff;text-shadow:0 0 34px color-mix(in srgb,var(--pcol) 75%,transparent)}.pc-c.l .pc-n b{color:#949ba8}
.pc-k{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between;gap:10px;margin:16px 0 0;padding:14px 0 0;border-top:1px solid rgba(255,255,255,.13)}.pc-k dt{font-size:13px;color:#a9afba}.pc-k dd{margin:3px 0 0;font:650 18px/1.2 var(--display);color:#eef0f4;font-variant-numeric:tabular-nums;white-space:nowrap}.pc-k small{font:500 13px/1 inherit;color:#a9afba}
.pc-m{align-self:center;text-align:center;min-width:0;display:flex;flex-direction:column;align-items:center}.pc-m h2{margin:0;font:700 clamp(24px,2.35vw,33px)/1.14 var(--display);letter-spacing:-.025em;color:#fff;text-wrap:balance}.pc-m>p{margin:12px 0 0;font-size:15.5px;line-height:1.55;color:#c9ced7;text-wrap:pretty;max-width:46ch}
.pc-tr{width:100%;margin-top:30px}.pc-tv{display:flex;justify-content:space-between;gap:12px}.pc-tv>div{display:grid;gap:3px;text-align:left}.pc-tv>div.b{text-align:right}.pc-tv b{font:700 23px/1.1 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:color-mix(in srgb,var(--pcol) 78%,#fff);white-space:nowrap}.pc-tv small{font-size:13px;color:#a9afba;white-space:nowrap}
.pc-tl{position:relative;height:24px;margin:12px 0 10px}.pc-tl::before{content:"";position:absolute;left:4px;right:4px;top:10px;height:3px;border-radius:3px;background:linear-gradient(90deg,${COL.a},${COL.b});opacity:.62}
.pc-tl span{position:absolute;top:0;width:23px;height:23px;display:grid;place-items:center;border-radius:50%}.pc-tr.to-a .pc-tl span{left:0;color:${COL.a};transform:rotate(180deg)}.pc-tr.to-b .pc-tl span{right:0;color:${COL.b}}.pc-tl span svg{width:23px;height:23px;stroke-width:3;flex:none}
.pc-tl i{position:absolute;top:9px;left:0;width:26%;height:6px;border-radius:6px;opacity:0;filter:blur(.6px)}.pc-tr.to-a .pc-tl i{background:linear-gradient(90deg,#fff,color-mix(in srgb,${COL.a} 70%,transparent) 30%,transparent)}.pc-tr.to-b .pc-tl i{background:linear-gradient(270deg,#fff,color-mix(in srgb,${COL.b} 70%,transparent) 30%,transparent)}
.nuevo .pc-tr.to-a .pc-tl i{animation:pcToA .95s cubic-bezier(.65,0,.35,1) .45s both}.nuevo .pc-tr.to-b .pc-tl i{animation:pcToB .95s cubic-bezier(.65,0,.35,1) .45s both}.nuevo .pc-tl i:nth-child(2){animation-delay:.78s!important}.nuevo .pc-tl i:nth-child(3){animation-delay:1.1s!important}
@keyframes pcToA{0%{left:74%;opacity:0}18%{opacity:1}82%{opacity:1}100%{left:0;opacity:0}}@keyframes pcToB{0%{left:0;opacity:0}18%{opacity:1}82%{opacity:1}100%{left:74%;opacity:0}}
.pc-tr>p{margin:0;font-size:13.5px;line-height:1.5;color:#a9afba}
.pc-he{display:inline-flex;align-items:center;gap:9px;margin:0 0 16px!important;font-size:14px!important;font-weight:650;line-height:1.4!important;color:#8fe9b8!important}.pc-he i{flex:none;width:21px;height:21px;border-radius:50%;display:grid;place-items:center;background:#3ddc84;color:#04210f}.pc-he i svg{stroke-width:3.2}.pc-he.no{color:#c3c8d1!important}
.pc-br{position:relative;height:14px;margin:16px 0 14px;border-radius:99px;overflow:hidden;background:repeating-linear-gradient(115deg,rgba(255,255,255,.2) 0 2px,rgba(255,255,255,.06) 2px 8px)}.pc-br i{position:absolute;top:0;bottom:0}.pc-br .w{width:var(--w1)}.pc-br .p{width:var(--p0);transform:scaleX(0)}.pc-br.to-a .w{left:0;background:${COL.a};transform-origin:left}.pc-br.to-a .p{right:0;background:${COL.b};transform-origin:right}.pc-br.to-b .w{right:0;background:${COL.b};transform-origin:right}.pc-br.to-b .p{left:0;background:${COL.a};transform-origin:left}
.nuevo .pc-br .w{animation:pcW 1.5s cubic-bezier(.65,0,.35,1) .45s both}.nuevo .pc-br .p{animation:pcP 1.5s cubic-bezier(.65,0,.35,1) .45s both}@keyframes pcW{from{transform:scaleX(var(--k))}to{transform:none}}@keyframes pcP{from{transform:none}to{transform:scaleX(0)}}
.pc-bs{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:22px}.pc-bs p{flex:1 0 100%;margin:0 0 4px;font-size:14.5px;line-height:1.5;color:#eef0f4}.pc-b{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;padding:0 18px;border-radius:999px;font-size:14.5px;font-weight:650;color:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}.pc-b:hover{background:rgba(255,255,255,.09)}.pc-b.si{background:linear-gradient(180deg,#ff8a3d,#e85d0c);box-shadow:none}.pc-b:focus-visible{outline:2px solid #fff;outline-offset:3px}
.pc-hi header{display:flex;justify-content:space-between;align-items:center;gap:12px}.pc-hi h3{margin:0;font:700 19px/1.2 var(--display);letter-spacing:-.01em;color:#fff}.pc-hi ol{list-style:none;margin:10px 0 0;padding:0}.pc-hi li{display:grid;grid-template-columns:74px minmax(0,1fr) auto;gap:6px 20px;align-items:start;padding:18px 0;border-top:1px solid rgba(255,255,255,.11)}.pc-hi li:first-child{border-top:0}.pc-hi li:last-child{padding-bottom:0}.pc-hi time{font-size:14px;font-weight:650;color:#c3c8d1;padding-top:1px}.pc-hi li b{font-size:15px;font-weight:650;line-height:1.45;color:#fff}.pc-hi li p{margin:4px 0 0;font-size:14.5px;line-height:1.55;color:#c3c8d1;max-width:78ch}.pc-hi li p.q{font-size:13.5px;color:#a9afba}.pc-hi .pc-es{margin:1px 0 0;font-size:13.5px;white-space:nowrap}
.pc-fa{width:100%;display:grid;gap:14px;margin-top:26px;text-align:left}.pc-fa>span{font-size:13.5px;color:#a9afba}.pc-fa p{display:flex;justify-content:space-between;gap:12px;margin:0 0 8px;font-size:14.5px}.pc-fa p b{font-weight:600}.pc-fa em{font-style:normal;color:#c9ced7;white-space:nowrap;font-variant-numeric:tabular-nums}.pc-pr{height:8px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden}.pc-pr i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ff8a3d,#f5c542)}
.pc-ni{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:22px;text-align:center;font-size:14.5px;line-height:1.45;color:#b4bac5}.pc-ni>b{color:#fff;font:700 20px/1.2 var(--display);text-wrap:balance}.pc-ni>svg{color:#ffb37a}
.pc-v .pc-im{background:rgba(255,255,255,.025);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2)}.pc-bt{min-height:44px;display:inline-flex;align-items:center;padding:0 18px;border-radius:999px;background:linear-gradient(180deg,#ff8a3d,#e85d0c);color:#fff;font-size:14.5px;font-weight:700;margin-top:4px}
.pc-nt{margin:14px 0 0;font-size:14px;color:#a9afba;line-height:1.5}.pc-p:not(.pc-pos)>.pc-nt{margin:0;font-size:15px}.pc-pie{margin:-4px 6px 0;font-size:13px;line-height:1.5;color:var(--muted)}
.pc-ab{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr);gap:44px}.pc-ab.sola{grid-template-columns:minmax(0,1fr)}
.pc-g{min-width:0}.pc-g header h3,.pc-ex h3{margin:0;font:700 19px/1.2 var(--display);letter-spacing:-.01em;color:#fff}.pc-g header p{margin:5px 0 0;font-size:14px;color:#a9afba}
.pc-gx{position:relative;margin-top:44px;padding-right:44px}.pc-pl{position:relative;height:210px;touch-action:pan-y;cursor:crosshair}.pc-pl svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}.pc-pl .gd{stroke:rgba(255,255,255,.1);stroke-width:1;vector-effect:non-scaling-stroke}.pc-pl .ln{fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.pc-ey{position:absolute;right:0;top:0;height:210px;width:34px}.pc-ey b{position:absolute;left:0;transform:translateY(-50%);font:700 19px/1 var(--display);font-variant-numeric:tabular-nums}
.pc-mk{position:absolute;top:-10px;bottom:0;width:0;border-left:1.5px dashed color-mix(in srgb,var(--pcol) 75%,transparent)}.pc-mk span{position:absolute;left:0;bottom:100%;padding-bottom:9px;white-space:nowrap;font-size:13px;font-weight:600;color:color-mix(in srgb,var(--pcol) 72%,#fff)}.pc-mk.iz span{left:auto;right:0}.pc-mk i{position:absolute;left:-7px;width:12px;height:12px;border-radius:50%;margin-top:calc(-6px + 0px);background:#050609;box-shadow:0 0 0 3px var(--pcol)}
.pc-mk.dos span{bottom:calc(100% + 19px)}.dosm .pc-gx{margin-top:64px}
.pc-cx{position:absolute;top:0;bottom:0;width:1px;background:rgba(255,255,255,.5);pointer-events:none}.pc-tt{position:absolute;top:8px;margin-left:12px;padding:10px 13px;border-radius:12px;background:#1b202a;box-shadow:0 0 0 1px rgba(255,255,255,.18),0 14px 34px rgba(0,0,0,.5);display:grid;gap:5px;font-size:13.5px;white-space:nowrap;pointer-events:none;z-index:3}.pc-tt[hidden]{display:none}.pc-tt.iz{transform:translateX(calc(-100% - 24px))}.pc-tt span{display:flex;align-items:center;gap:8px;color:#d9dde4}.pc-tt i{width:9px;height:9px;border-radius:50%}
.pc-ax{display:flex;justify-content:space-between;padding-right:44px;margin-top:9px;font-size:13px;color:#a9afba}.pc-lg{display:flex;gap:8px 20px;flex-wrap:wrap;list-style:none;margin:14px 0 0;padding:0;font-size:14px;color:#d9dde4}.pc-lg li{display:flex;align-items:center;gap:8px}.pc-lg i{width:18px;height:3px;border-radius:3px;background:var(--pcol)}
.nuevo .pc-pl .ln{stroke-dasharray:1;animation:pcL 1.1s cubic-bezier(.4,0,.2,1) .2s both}@keyframes pcL{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.pc-ex{display:flex;flex-direction:column;justify-content:center;gap:26px;min-width:0}.pc-ex p{margin:8px 0 0;font-size:15px;line-height:1.55;color:#d3d7de;text-wrap:pretty}.pc-ex p.q{font-size:13.5px;color:#a9afba}
.pc-md{--ckl:rgba(255,255,255,.1);position:fixed;inset:0;z-index:380;display:grid;place-items:center;padding:28px}.pc-mb{all:unset;position:absolute;inset:0;background:rgba(3,4,7,.72);backdrop-filter:blur(6px)}
.pc-mp{position:relative;width:min(1060px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:28px;background:#0b0d12;color:#eef0f4;box-shadow:0 0 0 1px rgba(255,255,255,.16),0 40px 100px rgba(0,0,0,.6);overflow:hidden}.pc-mp>header{display:flex;justify-content:space-between;gap:16px;padding:24px 26px 0}.pc-mp h2{margin:0;font:700 24px/1.2 var(--display);letter-spacing:-.02em;color:#fff}.pc-mp header p{margin:6px 0 0;font-size:14.5px;color:#a9afba}
.pc-xx{all:unset;box-sizing:border-box;flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:rgba(255,255,255,.08);color:#fff}
.pc-mh{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:16px 26px;border-bottom:1px solid rgba(255,255,255,.1)}.pc-ms{display:flex;align-items:center;gap:6px}.pc-ms b{min-width:148px;text-align:center;font-size:15.5px;font-weight:650}.pc-ms button{all:unset;box-sizing:border-box;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;cursor:pointer;color:#fff}.pc-ms button:first-child svg{transform:rotate(180deg)}.pc-ms button:hover{background:rgba(255,255,255,.09)}.pc-ms button[disabled]{opacity:.3;cursor:default}
.pc-mc{overflow:auto;padding:22px 26px 28px;overscroll-behavior:contain}.pc-mc h3{margin:30px 0 0;font:700 17px/1.2 var(--display);color:#fff}.pc-mc h3+.pc-nt{margin:5px 0 14px}
.pc-gd{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:24px 16px;align-items:start}.pc-t{all:unset;box-sizing:border-box;display:flex;flex-direction:column;gap:5px;min-width:0}.pc-t.si{cursor:pointer}.pc-t .im{position:relative;display:block;aspect-ratio:4/5;border-radius:16px;overflow:hidden;background:#161a22;margin-bottom:5px;box-shadow:0 0 0 1px rgba(255,255,255,.12);transition:box-shadow .25s}.pc-t .im>img{width:100%;height:100%;object-fit:cover;display:block}.pc-t .im .pl-box{height:100%;aspect-ratio:auto!important}
.pc-t.si .im{box-shadow:0 0 0 2px #ff8a3d}.pc-t.si:hover .im{box-shadow:0 0 0 3px #ff8a3d,0 0 30px -4px rgba(255,138,61,.7)}.pc-t:not(.si) .im{opacity:.62}.pc-t[disabled]{opacity:.5;cursor:default}
.pc-t .im em{position:absolute;left:8px;top:8px;padding:6px 11px;border-radius:999px;font-style:normal;font-size:12.5px;font-weight:700;background:#ff8a3d;color:#1c0d02}.pc-t.on .im em{background:#fff;color:#111}.pc-t b{font-size:14.5px;font-weight:650;line-height:1.3;color:#fff;overflow-wrap:anywhere}.pc-t small{font-size:13px;line-height:1.35;color:#a9afba}.pc-t .df{color:#f5c542}.pc-t .pr{display:inline-flex;align-items:center;gap:6px;color:#6fe3a4;min-height:40px}
.pc-pp{all:unset;box-sizing:border-box;align-self:flex-start;min-height:40px;display:inline-flex;align-items:center;padding:0 13px;margin-top:4px;border-radius:999px;font-size:13px;font-weight:650;color:#fff;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,255,255,.28)}.pc-pp:hover{background:rgba(255,255,255,.09)}
@media(max-width:1240px){.pc-st{gap:24px;grid-template-columns:minmax(0,1fr) minmax(220px,.9fr) minmax(0,1fr);padding:22px}.pc-ab{gap:30px}}
@media(max-width:960px){.pc-st{grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 18px}.pc-m{order:3;grid-column:1/-1;max-width:460px;justify-self:center;width:100%}.pc-ab{grid-template-columns:minmax(0,1fr)}.pc-ex{flex-direction:row;gap:26px}.pc-ex>div{flex:1;min-width:0}.pc-f{margin-left:0}}
@media(max-width:560px){.pc-top{align-items:stretch}.pc-cs{flex-wrap:nowrap;overflow-x:auto;margin-inline:-4px;padding:2px 4px 6px;scrollbar-width:none}.pc-cs span,.pc-cs button{flex:none;white-space:nowrap}.pc-f{width:100%;justify-content:space-between}.pc-f .pv-seg{width:100%;display:grid;grid-template-columns:repeat(4,1fr);order:-1}.pc-f .pv-seg button{padding:8px 2px;font-size:13px}.pc-fx{width:100%;display:grid;grid-template-columns:1fr 1fr}.pc-fx label{flex-direction:column;align-items:stretch;gap:5px}.pc-fx input{width:100%!important}
 .pc-p{padding:16px 14px 22px;border-radius:24px}.pc-st{gap:26px 12px;padding:14px 12px 24px}.pc-im{border-radius:16px}.pc-cb{right:8px;top:8px;width:36px;min-height:36px;padding:0;justify-content:center}.pc-cb>span{display:none}.pc-nm{margin-top:12px}.pc-es{font-size:13.5px;gap:8px;align-items:flex-start;margin-top:7px;min-height:2.6em}.pc-es i{width:8px;height:8px;margin-top:5px}.pc-st.uno .pc-es{min-height:0}.pc-nm b{font-size:15px}.largo .pc-nm b{min-height:2.5em}.pc-n{margin-top:8px;flex-direction:column;gap:3px}.pc-n b{font-size:32px}.pc-n span{font-size:13.5px}.pc-k{grid-template-columns:1fr;gap:9px;margin-top:12px;padding-top:12px}.pc-k>div{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.pc-k dd{margin:0;font-size:16px}
 .pc-m{padding:0 6px}.pc-tr{margin-top:24px}.pc-st.uno{grid-template-columns:minmax(0,1fr)}.pc-st.uno .pc-m{order:2}.pc-st.uno .pc-v{order:3}.pc-st.uno .pc-v .pc-im{aspect-ratio:auto;height:240px}.pc-st.uno .pc-k{grid-template-columns:repeat(3,auto)}.pc-st.uno .pc-k>div{display:block}
 .pc-hi{padding:22px 16px}.pc-hi li{grid-template-columns:minmax(0,1fr) auto}.pc-hi li>div{grid-column:1/-1;grid-row:2}.pc-hi .pc-es{min-height:0;align-items:center;margin:0}.pc-hi .pc-es i{margin:0}
 .pc-ab{padding:22px 16px}.pc-ex{flex-direction:column}.pc-mk span{white-space:normal;width:150px;line-height:1.3}.pc-mk.dos span{bottom:calc(100% + 38px)}.dosm .pc-gx{margin-top:98px!important}.pc-gx{margin-top:58px;padding-right:36px}.pc-pl,.pc-ey{height:180px}.pc-ey{width:28px}.pc-ax{padding-right:36px}
 .pc-md{padding:0;place-items:end stretch}.pc-mp{max-height:92dvh;border-radius:24px 24px 0 0}.pc-mp>header{padding:20px 16px 0}.pc-mh{padding:12px 16px}.pc-ms b{min-width:128px}.pc-ms{width:100%;justify-content:space-between}.pc-mh .pv-seg{flex:1 0 100%;display:flex;flex-wrap:nowrap}.pc-mh .pv-seg button{flex:1}.pc-mc{padding:18px 16px 30px}.pc-gd{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 12px}}
@media(prefers-reduced-motion:reduce){.pc *,.pc-md *{animation:none!important;transition:none!important}.pc-pl .ln{stroke-dasharray:none!important}}
`;document.head.appendChild(s)}
})();
