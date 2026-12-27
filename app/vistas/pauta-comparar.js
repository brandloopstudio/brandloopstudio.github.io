/* Comparar posts de pauta (Lu, 27 dic 2026: «cómo vamos a comparar los posts de pauta… cómo vamos a hacer esa comparativa»).
   Es una pestaña dentro de «Estrategia de pauta»: dos posts lado a lado con su imagen y las mismas preguntas para los dos
   (cuánto cuesta cada resultado, cuántos trajo, cuánto gastó y cuántas veces lo vio la misma persona) y arriba, en una frase,
   cuál se queda con el dinero y por qué.
   - Los números salen de clients/<id>/docs/pautaposts, que llena la función bl-ads leyendo Meta. Nada se inventa: si falta un dato, lo dice.
   - Quién gana lo decide vistas/pauta-regla.js, la MISMA regla del agente que mueve el dinero: la pantalla y los avisos nunca se contradicen.
   - Un aviso puede abrir esta pantalla con sus dos posts: BL_compararPauta(idA, idB).
   Todo el CSS usa el prefijo .pc- y se inyecta una sola vez. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof viewPauta!=="function"||!window.PVX)return;
const {css,I,E,L,panel}=window.PVX;
const G=()=>window.BL_REGLA_PAUTA;
const PREV=viewPauta;
const COL={a:"#ff8a3d",b:"#6aa8ff"};
const MESC=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const OBJ={lead:"Busca leads",mensaje:"Busca mensajes",venta:"Busca ventas",visita:"Busca visitas a la web",otro:"Busca que más gente lo vea"};
const fd=f=>`${+f.slice(8,10)} ${MESC[+f.slice(5,7)-1]}`;
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
const st=()=>S.pc&&S.pc.cid===S.cid?S.pc:(S.pc={cid:S.cid,on:false,rango:14});
const D=()=>S.pautaPosts&&S.pautaPostsCid===S.cid?S.pautaPosts:null;
/* dinero en centavos de la moneda de la cuenta */
function plata(d){const F=(d&&d.factor)||100,p=d&&d.moneda==="USD"?"US$\u00a0":d&&d.moneda&&d.moneda!=="GTQ"?d.moneda+"\u00a0":"Q\u00a0";
  return c=>{const v=c/F;return p+(v<100&&Math.round(v*100)%100?v.toFixed(2):Math.round(v).toLocaleString("en-US"))}}

/* ---------- los datos: se leen una vez por marca y se actualizan solos ---------- */
let _un=null,_cid=null;
function lee(){const id=S.cid;if(!id||_cid===id||!S.db)return;_cid=id;try{_un&&_un()}catch(e){}
  S.pautaPosts=null;S.pautaPostsSeen=false;
  _un=S.db.doc(`clients/${id}/docs/pautaposts`).onSnapshot(x=>{if(S.cid!==id)return;S.pautaPosts=x.exists?x.data():null;S.pautaPostsCid=id;S.pautaPostsSeen=true;if(S.view==="pauta"&&st().on)render()},()=>{if(S.cid!==id)return;S.pautaPostsSeen=true;S.pautaPostsErr=true;if(S.view==="pauta"&&st().on)render()})}

const gasta=(u,d)=>G().suma(u,G().mas(d.hoy,-30),G().mas(d.hoy,-1)).gasto;
const foto=u=>{const p=L(u.posts).find(x=>x.img&&x.activo)||L(u.posts).find(x=>x.img);return p?p.img:""};
const okImg=u=>/^(https:\/\/|extras\/pauta\/)/.test(u)?u:"";
const est=(u,d)=>{const n=L(u.dias).filter(x=>x.gasto>0).length;return !u.activa?["En pausa","off"]:n<7?["Empezó hace poco","new"]:["Corriendo","on"]};
/* cuáles dos se abren: los que pidió el aviso, los que escogió la persona o, si no, el par con una decisión más clara */
function par(d,q,desde,hasta,$){const P=L(d.posts).filter(u=>L(u.dias).length);const by=id=>P.find(u=>u.id===id||L(u.posts).some(p=>p.id===id));
  let a=by(q.a),b=by(q.b);if(a&&b&&a!==b)return {P,a,b};
  const act=P.filter(u=>u.activa).sort((x,y)=>gasta(y,d)-gasta(x,d));
  if(a||b){const o=a||b,r=[...act,...P].find(u=>u!==o&&u.tipo===o.tipo)||[...act,...P].find(u=>u!==o)||null;return a?{P,a,b:r}:{P,a:r||o,b:r?o:null}}
  let best=null;const V={gana:3,parejo:2,pronto:1,distinto:0};
  for(let i=0;i<act.length;i++)for(let j=i+1;j<act.length;j++){const c=G().comparar(act[i],act[j],desde,hasta,$),v=V[c.estado]+(c.como==="seco"?.5:0);if(!best||v>best.v)best={v,a:act[i],b:act[j],g:c.gana}}
  if(best){return best.g==="b"?{P,a:best.b,b:best.a}:{P,a:best.a,b:best.b}}
  return {P,a:act[0]||P[0]||null,b:null}}

/* ---------- piezas ---------- */
const tabs=on=>`<div class="pv pc-tabs"><div class="pv-seg" role="tablist" aria-label="Pauta"><button role="tab" aria-selected="${!on}" class="${on?"":"on"}" data-act="pcTab" data-v="0">Estrategia</button><button role="tab" aria-selected="${on}" class="${on?"on":""}" data-act="pcTab" data-v="1">Comparar posts</button></div></div>`;

function fechas(q,d,desde,hasta){const min=G().mas(d.hoy,-45),max=G().mas(d.hoy,-1);
  return `<div class="pc-f"><div class="pv-seg" role="group" aria-label="Fechas">${[7,14,30].map(n=>`<button class="${q.rango===n?"on":""}" aria-pressed="${q.rango===n}" data-act="pcRango" data-v="${n}">${n} días</button>`).join("")}<button class="${q.rango==="x"?"on":""}" aria-pressed="${q.rango==="x"}" data-act="pcRango" data-v="x">Otras fechas</button></div>
   ${q.rango==="x"?`<div class="pc-fx"><label>Desde<input type="date" id="pc-d1" data-pc="desde" value="${desde}" min="${min}" max="${max}"></label><label>Hasta<input type="date" id="pc-d2" data-pc="hasta" value="${hasta}" min="${min}" max="${max}"></label></div>`:`<span class="pc-fr">${fd(desde)} al ${fd(hasta)}</span>`}</div>`}

function lista(k,q,d,x,otro,P){if(q.abre!==k)return "";const f=p=>{const [t,c]=est(p,d),im=okImg(foto(p));
    return `<button role="option" aria-selected="${p===x}" class="pc-op${p===x?" on":""}" data-act="pcElige" data-k="${k}" data-v="${E(p.id)}">${im?`<img src="${E(im)}" alt="" loading="lazy">`:`<i class="ph">${I("chart",16)}</i>`}<span><b>${E(p.nombre)}</b><small>${E(OBJ[p.tipo]||OBJ.otro)} · ${E(t.toLowerCase())}</small></span></button>`};
  const R=P.filter(p=>p!==otro),m=otro?R.filter(p=>p.tipo===otro.tipo):R,n=otro?R.filter(p=>p.tipo!==otro.tipo):[];
  return `<div class="pc-ls" role="listbox" aria-label="Escoge un post">${m.length?`${otro?`<em>Se puede comparar con «${E(otro.nombre)}»</em>`:""}${m.map(f).join("")}`:""}${n.length?`<em>Buscan otra cosa</em>${n.map(f).join("")}`:""}</div>`}

function ficha(k,q,d,u,otro,P,c){const im=okImg(foto(u)),n=L(u.posts).length,[t,cl]=est(u,d),w=c&&c.estado==="gana"?(c.gana===k?"w":"l"):"";
  return `<article class="pc-c ${w}" style="--pcol:${COL[k]}"><button class="pc-pk" data-act="pcAbre" data-v="${k}" aria-haspopup="listbox" aria-expanded="${q.abre===k}"><i></i><b>${E(u.nombre)}</b>${I("chev",18)}</button>${lista(k,q,d,u,otro,P)}
   <div class="pc-im">${im?`<img src="${E(im)}" alt="Anuncio «${E(u.nombre)}»">`:`<div class="pc-ni">${I("chart",26)}<span>Meta no compartió la imagen de este anuncio</span></div>`}</div>${w==="w"?`<span class="pc-w">${I("check",15)} Se queda con el dinero</span>`:""}
   <p class="pc-s"><span class="${cl}">${E(t)}</span>${n>1?`<span>${n} versiones</span>`:""}</p></article>`}
const hueco=u=>`<article class="pc-c pc-v"><div class="pc-im"><div class="pc-ni">${I("spark",28)}<b>Aquí va el siguiente post</b><span>${u?`Uno nuevo que busque ${E(G().nom(u.tipo,2))}, para compararlo con este.`:""}</span>${S.canWrite?`<button class="pc-bt" data-act="view" data-v="posts">Preparar otro post</button>`:""}<small>No se enciende ni gasta sin tu sí.</small></div></div></article>`;

/* cada pregunta: el mismo renglón para los dos, con una barra que crece desde el centro */
function fila(t,s,A,B){const mx=Math.max(A.n||0,(B&&B.n)||0)||1;const lado=(x,k)=>x?`<div class="pc-x ${k}${x.best?" best":""}"><b>${E(x.v)}</b>${x.s?`<small>${E(x.s)}</small>`:""}</div><div class="pc-br ${k}${x.best?" best":""}"><i style="--w:${x.n?Math.max(3,x.n/mx*100).toFixed(1):0}%;--pcol:${COL[k]}"></i></div>`:"";
  return `<div class="pc-r${B?"":" uno"}"><div class="pc-q"><b>${E(t)}</b><span>${E(s)}</span></div>${lado(A,"a")}${lado(B,"b")}</div>`}
function filas(d,q,A,B,a,b,$){const N=G().nom,t=A.tipo,igual=!B||B.tipo===t,alc=igual&&t==="otro",per=q.rango==="x"?null:String(q.rango);
  const cu=(u,s)=>{if(alc)return s.imp?{v:$(Math.round(s.gasto/s.imp*1000)),n:s.gasto/s.imp}:{v:"Sin vistas"};return s.res?{v:$(Math.round(s.gasto/s.res)),n:s.gasto/s.res,s:igual?"":"por "+N(u.tipo,1)}:{v:u.tipo==="otro"?"No aplica":`Sin ${N(u.tipo,2)}`,mal:1}};
  const rs=(u,s)=>alc?{v:s.imp.toLocaleString("en-US"),n:s.imp}:{v:String(s.res),n:s.res,s:igual?"":N(u.tipo,s.res)};
  const fr=u=>{const v=per&&u.frec?Number(u.frec[per]):0;return v?{v:v.toFixed(1)+" veces",n:v}:{v:per?"Sin dato":"No disponible"}};
  const g=(u,s)=>({v:$(s.gasto),n:s.gasto});
  const best=(x,y,menos)=>{if(!igual||!y||(!x.n&&!y.n))return;const m=!x.n?y:!y.n?x:x.n===y.n?null:(menos?x.n<y.n:x.n>y.n)?x:y;if(m)m.best=1};
  const c=[cu(A,a),B&&cu(B,b)],r=[rs(A,a),B&&rs(B,b)],f=[fr(A),B&&fr(B)];best(c[0],c[1],1);best(r[0],r[1],0);
  return `<div class="pc-rs">${fila(alc?"Costo por cada mil vistas":igual?`Costo por ${N(t,1)}`:"Costo por resultado","Mientras más bajo, mejor",c[0],c[1])}
   ${fila(alc?"Vistas":igual?cap1(N(t,2)):"Resultados",alc?"Veces que se mostró":!B?"Lo que ha traído":igual?(G().fem(t)?"Las que trajo cada uno":"Los que trajo cada uno"):"Lo que trajo cada uno",r[0],r[1])}
   ${fila("Gasto","Lo que se ha pagado a Meta",g(A,a),B&&g(B,b))}
   ${fila("Lo vio la misma persona",per?"En esas fechas. Más de 3 por semana cansa":"Meta solo lo da para 7, 14 y 30 días",f[0],f[1])}</div>`}

/* día por día: las dos gráficas con la misma escala y las mismas fechas */
function diario(A,B,desde,hasta,$){const N=G().nom,U=[["a",A],["b",B]].filter(x=>x[1]),k=u=>u.tipo==="otro"?"imp":"res",dias=[];for(let f=desde;f<=hasta;f=G().mas(f,1))dias.push(f);
  const V=U.map(([q,u])=>{const m=new Map(L(u.dias).map(x=>[x.f,x]));return {q,u,v:dias.map(f=>m.get(f)||null)}}),same=U.length<2||A.tipo===B.tipo,mxs=V.map(x=>Math.max(1,...x.v.map(y=>y?y[k(x.u)]:0))),mx=Math.max(...mxs),que=u=>u.tipo==="otro"?"vistas":N(u.tipo,2);
  return panel({t:same?`${cap1(que(A))} por día`:"Día por día",ic:"chart",d:120,s:dias.length<=14?"Un 0 es un día en que gastó y no trajo nada.":"Un espacio vacío es un día en que gastó y no trajo nada."},`<div class="pc-g">${V.map((x,i)=>{const M=same?mx:mxs[i];return `<div class="pc-gr" style="--pcol:${COL[x.q]}"><p><i></i><b>${E(x.u.nombre)}</b></p><div class="pc-ba" role="img" aria-label="${E(que(x.u)+" por día de "+x.u.nombre+": "+x.v.map(y=>y?y[k(x.u)]:0).join(", "))}">${x.v.map((y,j)=>{const n=y?y[k(x.u)]:0,s=y&&y.gasto>0;return `<span class="${s?"":"no"}" title="${E(fd(dias[j]))}: ${s?`${n.toLocaleString("en-US")} ${E(x.u.tipo==="otro"?"vistas":N(x.u.tipo,n))}, ${E($(y.gasto))}`:"sin gasto"}"><i style="height:${n?Math.max(7,n/M*100).toFixed(0):0}%"></i>${dias.length<=14?`<em>${n||(s?"0":"")}</em>`:""}</span>`}).join("")}</div></div>`}).join("")}
   <div class="pc-ax"><span>${fd(desde)}</span><span>${fd(hasta)}</span></div></div>`)}

/* arriba: la decisión en una frase */
function decision(c,d,q,A,B){const k=c.estado==="gana"?c.gana:"",ic={gana:"check",parar:"flag",pronto:"clock",parejo:"layers",distinto:"why",bien:"check"}[c.estado]||"why";
  return `<div class="pc-de ${c.estado}" style="--pcol:${k?COL[k]:c.estado==="parar"?"#f5c542":"#a9afba"}"><span class="ic">${I(ic,24)}</span><div><h2>${E(c.titular)}</h2><p>${E(c.detalle)}</p></div></div>
   ${c.falta&&c.falta.length?`<div class="pc-fa"><span>Para poder decidir falta</span>${c.falta.map(f=>`<div><p><b>${E(f.que)}</b><em>${E(f.txt)}</em></p><div class="pc-pr"><i style="width:${Math.min(100,Math.max(2,f.va/f.meta*100)).toFixed(0)}%"></i></div></div>`).join("")}</div>`:""}`}
/* abajo: qué pasó, por qué y qué sigue, solo cuando hay algo que hacer */
function sigue(c,d,A,B){if(c.estado!=="gana"&&c.estado!=="parar")return "";const W=c.gana==="a"?A:B,P=c.gana==="a"?B:A;
  const quien=!d.vivo?"Por ahora Brandloop solo compara. No mueve dinero en Meta.":d.nivel==="auto"?"Se hace solo y te queda el aviso con los números.":d.nivel==="avisar"?"Te avisa un día antes, por si quieres frenarlo.":"Espera tu sí antes de hacerlo.";
  const x=c.estado==="gana"?[["Qué pasó",c.paso],["Por qué",c.causa||c.prueba],["Qué sigue",`Pasar el dinero de «${P.nombre}» a «${W.nombre}» de a poco, sin gastar más en el mes.`]]:[["Qué pasó",c.paso],["Por qué",c.causa],["Qué sigue","Parar este y preparar otro. El nuevo se enciende solo con tu sí."]];
  return panel({t:"La decisión, explicada",ic:"why",d:160},`<div class="pc-ex">${x.map(([t,s],i)=>`<div class="${i===2?"on":""}"><b>${E(t)}</b><p>${E(s)}</p></div>`).join("")}</div><p class="pc-nt">${E(quien)}</p>`)}

function cuerpo(){lee();const d=D();
  if(!S.pautaPostsSeen||!G())return `<div class="pv"><section class="pv-pn pc-car" role="status"><i class="spin"></i> Leyendo los posts de pauta</section></div>`;
  if(!d||!d.hoy||!L(d.posts).length)return `<div class="pv">${panel({t:"Comparar posts",ic:"chart"},`<div class="pv-empty">${S.pautaPostsErr?"No se pudieron leer los posts de pauta. Prueba de nuevo en un momento.":"Todavía no hay posts de pauta para comparar. Cuando la cuenta de anuncios de Meta tenga posts corriendo, aparecen aquí con su imagen y sus números."}</div>`)}</div>`;
  const q=st(),$=plata(d),ayer=G().mas(d.hoy,-1);let hasta=q.rango==="x"?q.hasta||ayer:ayer,desde=q.rango==="x"?q.desde||G().mas(ayer,-13):G().mas(d.hoy,-q.rango);if(desde>hasta)[desde,hasta]=[hasta,desde];
  const {P,a:A,b:B}=par(d,q,desde,hasta,$);if(!A)return `<div class="pv">${panel({t:"Comparar posts",ic:"chart"},`<div class="pv-empty">Todavía no hay posts de pauta con gasto para comparar.</div>`)}</div>`;
  const c=B?G().comparar(A,B,desde,hasta,$):G().solo(A,ayer,$),sa=G().suma(A,desde,hasta),sb=B&&G().suma(B,desde,hasta);
  return `<div class="pv pc"><section class="pv-pn pv-a pc-m"><header class="pc-h"><div class="pc-ti"><h3>${B?"¿Cuál trae más por el mismo dinero?":"Tu único post corriendo"}</h3>${d.ejemplo?`<span class="pc-ej">Ejemplo, no son datos reales</span>`:""}</div>${fechas(q,d,desde,hasta)}</header>
    ${decision(c,d,q,A,B)}
    <div class="pc-vs${B?"":" uno"}">${ficha("a",q,d,A,B,P,c)}${filas(d,q,A,B,sa,sb,$)}${B?ficha("b",q,d,B,A,P,c):hueco(A)}</div>
    ${B&&q.rango!==14&&c.estado!=="distinto"?`<p class="pc-nt">Para mover dinero siempre se miran los últimos 14 días.</p>`:""}</section>
   ${diario(A,B,desde,hasta,$)}${sigue(c,d,A,B)}
   <p class="pc-pie">Números de Meta${d.at?` leídos el ${E(new Date(d.at).toLocaleDateString("es-GT",{day:"numeric",month:"long"}))}`:""}. Es muy pronto para decidir mientras no haya ${G().R.minDias} días con gasto y ${G().R.minResultados} resultados.</p></div>`}

window.viewPauta=viewPauta=function(c){css();estilo();
  if(!st().on){const o=PREV(c),i=o.indexOf("</section>");return i<0?o:o.slice(0,i+10)+tabs(false)+o.slice(i+10)}
  return `<section class="greet"><div class="hello"><h1>Comparar posts</h1><p class="sub">Dos posts de pauta con las mismas preguntas, para saber a cuál ponerle el dinero.</p></div><div class="row"><button class="btn" data-act="view" data-v="ads">Resultados de pauta</button></div></section>${tabs(true)}${cuerpo()}`};

/* ---------- acciones ---------- */
A.pcTab=b=>{const q=st();q.on=b.dataset.v==="1";q.abre=null;render();try{window.scrollTo({top:0})}catch(e){}};
A.pcRango=b=>{const q=st();q.rango=b.dataset.v==="x"?"x":+b.dataset.v;render()};
A.pcAbre=b=>{const q=st();q.abre=q.abre===b.dataset.v?null:b.dataset.v;render();if(q.abre){const o=document.querySelector(".pc-ls .pc-op.on")||document.querySelector(".pc-ls .pc-op");if(o)o.focus({preventScroll:true})}};
A.pcElige=b=>{const q=st(),d=D();if(!d)return;const $=plata(d),x=par(d,q,G().mas(d.hoy,-14),G().mas(d.hoy,-1),$);q.a=x.a&&x.a.id;q.b=x.b&&x.b.id;q[b.dataset.k]=b.dataset.v;q.abre=null;render()};
document.addEventListener("change",e=>{const k=e.target&&e.target.dataset&&e.target.dataset.pc;if(!k||!/^\d{4}-\d\d-\d\d$/.test(e.target.value))return;const q=st();const o=document.getElementById(k==="desde"?"pc-d2":"pc-d1");q[k]=e.target.value;if(o&&o.value)q[k==="desde"?"hasta":"desde"]=o.value;render()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.view==="pauta"&&S.pc&&S.pc.abre){S.pc.abre=null;render()}});
document.addEventListener("click",e=>{if(S.view==="pauta"&&S.pc&&S.pc.abre&&!e.target.closest(".pc-c")){S.pc.abre=null;render()}});
/* lo que abre el botón «Muéstrame» de un aviso de pauta: aviso.ver.comparar = [de, a] */
window.BL_compararPauta=(a,b)=>{S.pc={cid:S.cid,on:true,rango:14,a:b||a,b:b?a:null};A.view({dataset:{v:"pauta"}})};

function estilo(){if(document.getElementById("pc-css"))return;const s=document.createElement("style");s.id="pc-css";s.textContent=`
.pc-tabs{margin:0 0 18px}.pc-tabs .pv-seg{align-self:flex-start;background:#0d1016}
.pc-tabs .pv-seg button,.pc-f .pv-seg button{min-height:44px;box-sizing:border-box;display:inline-flex;align-items:center}
.pc-car{display:flex;gap:12px;align-items:center;color:#c3c8d1}
.pc-m{overflow:visible}.pc-m::before{border-radius:inherit}
.pc-h{align-items:center!important}
.pc-ti{display:flex;gap:10px 14px;align-items:center;flex-wrap:wrap}.pc-ej{font-size:12.5px;font-weight:700;padding:5px 12px;border-radius:999px;background:rgba(245,197,66,.14);color:#f5c542}
.pc-f{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;justify-content:flex-end}.pc-fr{font-size:13px;color:#a9afba;white-space:nowrap}
.pc-fx{display:flex;gap:10px;flex-wrap:wrap}.pc-fx label{display:flex;align-items:center;gap:8px;font-size:13px;color:#a9afba}.pc-fx input{width:auto!important;min-height:44px;padding:0 10px!important;border-radius:12px;border:1px solid var(--ckl);background:rgba(255,255,255,.05);color:#fff;font:500 14px/1 inherit;color-scheme:dark}
.pc-de{display:flex;gap:18px;align-items:center;padding:20px 22px;border-radius:22px;background:linear-gradient(120deg,color-mix(in srgb,var(--pcol) 20%,transparent),rgba(255,255,255,.03) 70%);border:1px solid color-mix(in srgb,var(--pcol) 34%,transparent)}
.pc-de .ic{flex:none;width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:color-mix(in srgb,var(--pcol) 24%,transparent);color:color-mix(in srgb,var(--pcol) 70%,#fff)}
.pc-de h2{margin:0;font:700 clamp(21px,2.1vw,28px)/1.16 var(--display);letter-spacing:-.02em;color:#fff;text-wrap:balance}.pc-de p{margin:7px 0 0;font-size:15.5px;line-height:1.5;color:#d3d7de;max-width:76ch}
.pc-fa{display:grid;gap:12px;margin-top:14px;padding:16px 18px;border-radius:18px;background:var(--ck2);border:1px solid var(--ckl)}.pc-fa>span{font-size:13px;color:#a9afba}.pc-fa p{display:flex;justify-content:space-between;gap:12px;margin:0 0 7px;font-size:14px}.pc-fa p b{font-weight:600;color:#eef0f4}.pc-fa em{font-style:normal;color:#c3c8d1;white-space:nowrap;font-variant-numeric:tabular-nums}
.pc-pr{height:8px;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}.pc-pr i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ff8a3d,#f5c542)}
.pc-vs{display:grid;grid-template-columns:minmax(0,250px) minmax(0,1fr) minmax(0,250px);gap:26px;align-items:center;margin-top:22px}
.pc-c{position:relative;display:flex;flex-direction:column;gap:10px;min-width:0;align-self:start}
.pc-pk{all:unset;box-sizing:border-box;width:100%;min-height:52px;display:flex;align-items:center;gap:9px;padding:0 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid var(--ckl);cursor:pointer;color:#fff;transition:background .2s}.pc-pk:hover{background:rgba(255,255,255,.09)}.pc-pk:focus-visible,.pc-op:focus-visible,.pc-bt:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pc-pk>i{flex:none;width:11px;height:11px;border-radius:50%;background:var(--pcol)}.pc-pk b{flex:1;min-width:0;font-size:15px;font-weight:650;line-height:1.2;padding:6px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.pc-pk svg{flex:none;color:#a9afba;transform:rotate(90deg)}
.pc-im{position:relative;aspect-ratio:4/5;border-radius:20px;overflow:hidden;background:#12151c;box-shadow:0 0 0 1px var(--ckl)}.pc-im>img{width:100%;height:100%;object-fit:cover;display:block}
.pc-c.w .pc-im{box-shadow:0 0 0 3px var(--pcol),0 18px 44px -12px color-mix(in srgb,var(--pcol) 60%,transparent)}.pc-c.l .pc-im>img{filter:saturate(.45) brightness(.72)}
.pc-w{display:flex;align-items:center;justify-content:center;gap:6px;padding:9px 10px;border-radius:12px;background:var(--pcol);color:#160b03;font-size:13px;font-weight:750;text-align:center;line-height:1.2}.pc-w svg{flex:none;stroke-width:3}
.pc-s{display:flex;gap:6px 12px;flex-wrap:wrap;margin:0;font-size:13px;color:#a9afba}.pc-s .on::before,.pc-s .new::before,.pc-s .off::before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:7px;vertical-align:1px;background:#8d94a1}.pc-s .on::before{background:#3ddc84}.pc-s .new::before{background:#f5c542}
.pc-ni{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;text-align:center;font-size:13.5px;line-height:1.45;color:#a9afba}.pc-ni b{color:#fff;font-size:16px;line-height:1.25}.pc-ni>svg{color:#ffb37a}.pc-ni small{font-size:12.5px;color:#8d94a1}
.pc-v .pc-im{border:2px dashed rgba(255,255,255,.18);box-shadow:none;background:rgba(255,255,255,.02);aspect-ratio:auto;min-height:340px}
.pc-bt{all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 16px;border-radius:999px;background:linear-gradient(180deg,#ff8a3d,#e85d0c);color:#fff;font-size:14px;font-weight:700;text-align:center}
.pc-ls{position:absolute;z-index:30;top:58px;left:0;width:max(100%,300px);max-height:380px;overflow:auto;padding:8px;border-radius:18px;background:#161a22;border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.55);display:grid;gap:2px}.pc-vs>.pc-c:last-child .pc-ls{left:auto;right:0}
.pc-ls em{font-style:normal;font-size:12.5px;color:#a9afba;padding:8px 8px 4px;line-height:1.35}
.pc-op{all:unset;box-sizing:border-box;display:flex;gap:12px;align-items:center;padding:8px;border-radius:12px;cursor:pointer;min-width:0}.pc-op:hover{background:rgba(255,255,255,.07)}.pc-op.on{background:rgba(255,122,26,.16)}.pc-op img,.pc-op .ph{flex:none;width:44px;height:55px;border-radius:9px;object-fit:cover;background:#222733;display:grid;place-items:center;color:#a9afba}.pc-op span{display:grid;gap:3px;min-width:0}.pc-op b{font-size:14.5px;font-weight:650;color:#fff;overflow-wrap:anywhere;line-height:1.2}.pc-op small{font-size:12.5px;color:#a9afba}
.pc-rs{display:grid;gap:0;min-width:0}
.pc-r{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 14px;padding:16px 0;border-top:1px solid var(--ckl)}.pc-r:first-child{border-top:0;padding-top:0}.pc-r:last-child{padding-bottom:0}.pc-r.uno{grid-template-columns:1fr}
.pc-q{grid-column:1/-1;text-align:center;display:grid;gap:2px;margin-bottom:4px}.pc-q b{font-size:14.5px;font-weight:650;color:#eef0f4}.pc-q span{font-size:12.5px;color:#a1a8b4}
.pc-x{grid-row:2;min-width:0;display:flex;align-items:baseline;gap:7px;flex-wrap:wrap}.pc-x.a{grid-column:1;justify-content:flex-end;text-align:right}.pc-x.b{grid-column:2}.pc-x b{font:700 clamp(18px,1.75vw,25px)/1.12 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:#c0c5ce}.pc-x.best b{color:#fff}.pc-x small{font-size:12.5px;color:#a9afba}
.pc-br{grid-row:3;height:10px;border-radius:99px;background:rgba(255,255,255,.06);display:flex;overflow:hidden}.pc-br.a{grid-column:1;justify-content:flex-end}.pc-br.b{grid-column:2}.pc-br i{display:block;height:100%;width:var(--w);border-radius:99px;background:var(--pcol);opacity:.55;animation:pcw .7s cubic-bezier(.23,1,.32,1) both}.pc-br.best i{opacity:1}
.pc-r.uno .pc-x.a{justify-content:center}.pc-r.uno .pc-br{display:none}
@keyframes pcw{from{width:0}}
.pc-g{display:grid;gap:18px}.pc-gr p{display:flex;gap:9px;align-items:center;margin:0 0 9px;font-size:14px;min-width:0}.pc-gr p i{flex:none;width:10px;height:10px;border-radius:50%;background:var(--pcol)}.pc-gr p b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pc-ba{display:flex;gap:4px;height:104px;border-bottom:1px solid rgba(255,255,255,.14)}.pc-ba span{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;border-radius:8px 8px 0 0;background:rgba(255,255,255,.028)}.pc-ba span.no{background:none}.pc-ba span:hover{background:rgba(255,255,255,.08)}.pc-ba i{order:2;display:block;width:100%;max-height:calc(100% - 20px);border-radius:7px 7px 0 0;background:linear-gradient(180deg,var(--pcol),color-mix(in srgb,var(--pcol) 45%,transparent))}.pc-ba em{order:1;font-style:normal;font-size:12px;line-height:1;color:#c3c8d1;font-variant-numeric:tabular-nums;padding-bottom:1px}
.pc-ax{display:flex;justify-content:space-between;font-size:12.5px;color:#a9afba;margin-top:-10px}
.pc-ex{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.pc-ex>div{padding:16px 18px;border-radius:18px;background:var(--ck2);border:1px solid var(--ckl)}.pc-ex>div.on{background:linear-gradient(140deg,rgba(255,122,26,.2),rgba(255,122,26,.05));border-color:rgba(255,122,26,.35)}.pc-ex b{font-size:13px;font-weight:700;color:#ffb37a}.pc-ex p{margin:6px 0 0;font-size:14.5px;line-height:1.5;color:#e4e7ec}
.pc-nt{margin:14px 2px 0;font-size:13.5px;color:#a9afba;line-height:1.5}.pc-pie{margin:-6px 6px 0;font-size:12.5px;line-height:1.5;color:var(--muted)}
@media(max-width:1180px){.pc-vs{grid-template-columns:minmax(0,200px) minmax(0,1fr) minmax(0,200px);gap:18px}}
@media(max-width:900px){.pc-vs,.pc-vs.uno{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 12px}.pc-vs>.pc-c:first-child{order:1}.pc-vs>.pc-c:last-child{order:2}.pc-rs{order:3;grid-column:1/-1}.pc-ex{grid-template-columns:1fr}.pc-f{justify-content:flex-start}}
@media(max-width:560px){.pc-m.pv-pn,.pc .pv-pn{padding:18px 14px;border-radius:24px}.pc-tabs .pv-seg{display:flex}.pc-tabs .pv-seg button{flex:1;justify-content:center;padding:8px 6px}.pc-f,.pc-f .pv-seg{width:100%}.pc-f .pv-seg{display:grid;grid-template-columns:repeat(3,1fr) 1.7fr}.pc-f .pv-seg button{justify-content:center;padding:8px 4px;font-size:13px}.pc-fx{width:100%;display:grid;grid-template-columns:1fr 1fr}.pc-fx label{flex-direction:column;align-items:stretch;gap:5px}.pc-fx input{width:100%!important}
 .pc-de{padding:16px;gap:13px;align-items:flex-start}.pc-de .ic{width:42px;height:42px;border-radius:13px}.pc-de p{font-size:15px}.pc-pk{padding:0 10px;gap:7px}.pc-pk b{font-size:14px}.pc-w{font-size:12.5px;padding:8px 6px}.pc-ls{width:min(300px,78vw)}.pc-x b{font-size:20px}.pc-ba{gap:2px;height:92px}.pc-ba em{font-size:11px}
 .pc-vs.uno{grid-template-columns:1fr}.pc-vs.uno .pc-c:first-child .pc-im{max-height:none}.pc-vs.uno .pc-rs{order:2}.pc-vs.uno>.pc-c:last-child{order:3}.pc-v .pc-im{min-height:250px}}
@media(prefers-reduced-motion:reduce){.pc-br i{animation:none}}
`;document.head.appendChild(s)}
})();
