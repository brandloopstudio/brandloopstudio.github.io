/* Estrategia de pauta amarrada al Plan 2027 (Lu, 22 dic: «no hay meta», «pones cualquier cosa por poner»;
   si se edita algo en un lado, lo que depende de eso en otras páginas tiene que cambiar).
   Una sola fuente: el plan del año (clients/<id>/docs/plan27data). De ahí salen:
   - la meta de ventas de marketing y la de prospectos (Metas del año),
   - las olas de pauta y su dinero (campañas de tipo Pauta del Plan 2027),
   - los supuestos de la pauta (plan27data.ads): ticket, cierre, parte de la pauta, mezcla de canales,
     costo por prospecto de referencia y reparto frío / tibio / caliente.
   La cuenta que se ve: ventas de marketing ÷ ticket = clientes; ÷ cierre = prospectos; × parte de la pauta =
   prospectos que tiene que traer la pauta; dinero de pauta ÷ esos prospectos = costo máximo por prospecto.
   Con la mezcla de canales se calcula el costo esperado y cuántos prospectos alcanzan con ese dinero.
   Al editar una ola o un supuesto aquí, se guarda en el plan del año: el Plan 2027, el presupuesto y esta página
   leen lo mismo. Debajo quedan el control por campaña, el plan contra anuncios reales y la competencia (pauta.js). */
(function(){
"use strict";
if(typeof S==="undefined"||typeof viewPauta!=="function")return;
const V=()=>window.PVX,PA=()=>window.PANUAL;if(!V()||!PA())return;
const {css,I,E,L,panel,ring,donut,mini,legend,MES,MESC,cap}=V();
const PREV=viewPauta;
const FX=7.75;/* quetzales por dólar, solo para las referencias de costo */
const REF={cplLinkedin:85,cplMeta:22,cplGoogle:45,cpmLinkedin:30,cpmMeta:5,cpcLinkedin:5,cpcMeta:.6};
const CH=[["Linkedin","LinkedIn","#38bdf8"],["Meta","Facebook e Instagram","#6b7bff"],["Google","Google","#3ddc84"]];
const LV=[["frio","Frío","Que te conozcan","#6aa8ff"],["tibio","Tibio","Que confíen","#f5c542"],["caliente","Caliente","Que compren","#ff8a3d"]];
const B2B=/software|tecnolog|b2b|empresa|corporat|consult|legal|seguro|financ|banc|proptech|saas|industrial|inmobiliari|desarroll|plataforma/i;
const n=v=>{const x=parseFloat(v);return isFinite(x)?x:null};
const fmt=(v,cur)=>PA().money(v,cur);

function defaults(c,P){const b2b=B2B.test((c.industry||"")+" "+(c.name||"")),k=P.currency==="USD"?1:FX;
  const won=L(S.deals).filter(d=>/gan|won|cerr/i.test(String(d.stage||d.status||""))&&+d.value>0);
  return {ticket:won.length?Math.round(won.reduce((a,d)=>a+(+d.value),0)/won.length):"",close:b2b?10:15,share:50,
    mixLinkedin:b2b?60:0,mixMeta:b2b?40:80,mixGoogle:b2b?0:20,
    cplLinkedin:Math.round(REF.cplLinkedin*k),cplMeta:Math.round(REF.cplMeta*k),cplGoogle:Math.round(REF.cplGoogle*k),frio:40,tibio:35,caliente:25}}

function calc(c,P){const D=defaults(c,P),A=Object.assign({},D,P.ads||{}),cur=P.currency;
  const g$=L(P.goals).find(g=>(g.unit==="$"||g.unit==="Q")&&+g.target>0);
  const gN=L(P.goals).find(g=>!g.unit&&+g.target>0&&/demo|lead|prospect|contact|cotiz|cita|reuni/i.test(g.label));
  const waves=L(P.campaigns).map((x,i)=>({x,i})).filter(o=>o.x.kind==="pauta"||o.x.kind==="lanzamiento");
  const budget=waves.reduce((a,o)=>a+(+o.x.budget||0),0);
  /* costo por prospecto: el real de los anuncios cuando hay, si no la referencia de cada canal */
  const ads=L(S.ads).filter(a=>+a.spent>0),aSp=ads.reduce((t,a)=>t+(+a.spent||0),0),aRes=ads.reduce((t,a)=>t+(+a.leads||0)+(+a.messages||0),0);
  const real=aRes>=5?aSp/aRes:null;
  const mix=CH.map(([k,l,col])=>({k,l,col,p:Math.max(0,n(A["mix"+k])||0),cpl:k==="Meta"&&real?real:(n(A["cpl"+k])||D["cpl"+k]),real:k==="Meta"&&!!real}));
  const mt=mix.reduce((a,m)=>a+m.p,0)||1;mix.forEach(m=>m.w=m.p/mt);
  const cplExp=mix.reduce((a,m)=>a+m.w*m.cpl,0)||null;
  const ticket=n(A.ticket),close=(n(A.close)||0)/100,share=(n(A.share)||0)/100;
  let chain=null;
  if(g$&&ticket&&close){const clients=Math.ceil(+g$.target/ticket),leads=Math.ceil(clients/close),pl=Math.ceil(leads*share);chain={from:"ventas",sales:+g$.target,unit:g$.unit,label:g$.label,clients,leads,pl}}
  else if(gN){const pl=Math.ceil(+gN.target*share);chain={from:"meta",label:gN.label,leads:+gN.target,pl,missingTicket:!!g$}}
  const cplMax=chain&&chain.pl&&budget?budget/chain.pl:null;
  const leadsExp=cplExp&&budget?Math.floor(budget/cplExp):null;
  const lv=LV.map(([k,nm,tag,col])=>({k,nm,tag,col,p:Math.max(0,n(A[k])||0)}));const lt=lv.reduce((a,x)=>a+x.p,0)||1;lv.forEach(x=>{x.w=x.p/lt;x.money=budget*x.w});
  return {A,D,cur,g$,gN,waves,budget,mix,cplExp,real,chain,cplMax,leadsExp,lv,ticket,close,share}}

let _w=0;
function strategy(c){
  const P=PA().getP(c,"");if(!P){if(!_w){_w=1;setTimeout(()=>{_w=0;if(S.view==="pauta")render()},500)}return null}
  css();PA().css2();css3();const K=calc(c,P),cur=K.cur,W=PA().canW(),yr=+(P.year||2027);
  const ed=(k,lab,i,def)=>W?`<button class="pa-ed" data-act="paEdit" data-k="${k}"${i!=null?` data-i="${i}"`:""}${def?` data-def='${E(JSON.stringify(def))}'`:""}>${i==null&&k!=="ads"?PA().PLUS():PA().PEN()} ${E(lab)}</button>`:"";
  const adsDef=Object.assign({},K.D,P.ads||{});
  const now=new Date(),y0=new Date(yr,0,1),fut=now<y0,days=Math.ceil((y0-now)/864e5);
  const next=K.waves.map(o=>o.x).filter(x=>fut||+x.to>=now.getMonth()).sort((a,b)=>+a.from-+b.from)[0];
  const evs=L(P.events).filter(e=>e.status!=="descartado");

  /* 1) la meta de pauta */
  const C=K.chain;const big=C?C.pl:null;
  const hero=panel({},`<div class="pa-obj"><div class="big">
     <span class="lb">Meta de la pauta ${yr}</span>
     <h2>${big?`${big.toLocaleString("en-US")} prospectos que vienen de anuncios`:"Falta la meta del año"}</h2>
     <p>${big?`${K.cplMax?`Para lograrlo con ${E(fmt(K.budget,cur))} de pauta, cada prospecto puede costar como máximo <b style="color:#fff">${E(fmt(K.cplMax,cur))}</b>.`:"Falta poner el dinero de cada ola de pauta en el Plan 2027."} ${K.leadsExp!=null?`Con la mezcla de canales de abajo, el costo esperado es ${E(fmt(K.cplExp,cur))} y alcanza para unos <b style="color:#fff">${K.leadsExp.toLocaleString("en-US")}</b>.`:""}`:`En «Metas del año» del Plan 2027 pon la meta de ventas que le toca a marketing, o una meta de prospectos o demos. De ahí sale cuánto tiene que traer la pauta.`}</p>
     <div class="pa-hd">${ed("ads","Cambiar supuestos")}${W?`<button class="pa-ed" data-act="view" data-v="plan">${I("layers",15)} Ver el Plan ${yr}</button>`:""}</div></div>
    <div class="pa-pos">${mini([["Pauta del año",K.budget?E(fmt(K.budget,cur)):"—",K.waves.length?K.waves.length+(K.waves.length===1?" ola":" olas")+" en el Plan "+yr:"sin olas todavía"],
      ["Próxima ola",next?E(cap(MES[+next.from])):"—",next?E(next.title)+" · "+E(fmt(next.budget||0,cur)):fut?"empieza en "+days+" días":"no quedan olas este año"],
      ["Costo por prospecto",K.cplMax?"hasta "+E(fmt(K.cplMax,cur)):"—",K.real?"hoy en Meta: "+fmt(K.real,cur):"esperado "+(K.cplExp?fmt(K.cplExp,cur):"—")]])}
     ${big&&K.leadsExp!=null?verdict(K):""}</div></div>`);

  /* 2) de la meta de ventas a la meta de pauta */
  const step=(v,l,s)=>`<div class="px-st"><b>${v}</b><span>${E(l)}</span>${s?`<small>${s}</small>`:""}</div>`,arr=`<i class="px-ar">${I("arrow",18)}</i>`;
  let chainH="";
  if(C&&C.from==="ventas")chainH=[step(E(fmt(C.sales,cur)),C.label,""),step(C.clients.toLocaleString("en-US"),"clientes nuevos",`÷ ${E(fmt(K.ticket,cur))} por venta`),step(C.leads.toLocaleString("en-US"),"prospectos en el año",`÷ ${Math.round(K.close*100)} % que compran`),step(C.pl.toLocaleString("en-US"),"vienen de la pauta",`× ${Math.round(K.share*100)} % del total`),step(K.cplMax?E(fmt(K.cplMax,cur)):"—","máximo por prospecto",`${E(fmt(K.budget,cur))} ÷ ${C.pl}`)].join(arr);
  else if(C)chainH=[step(C.leads.toLocaleString("en-US"),C.label,"meta del Plan "+yr),step(C.pl.toLocaleString("en-US"),"vienen de la pauta",`× ${Math.round(K.share*100)} % del total`),step(K.cplMax?E(fmt(K.cplMax,cur)):"—","máximo por cada uno",`${E(fmt(K.budget,cur))} ÷ ${C.pl}`)].join(arr);
  const chainP=panel({t:"De la meta de ventas a la meta de pauta",ic:"target",d:60,s:C&&C.missingTicket?"Hay meta de ventas, pero falta cuánto vale una venta. Mientras tanto la cuenta sale de la meta de "+E(C.label.toLowerCase())+".":"Cada número sale del anterior. Si cambias una meta en el Plan "+yr+" o un supuesto aquí, todo se vuelve a calcular.",r:ed("ads","Cambiar supuestos")},
    chainH?`<div class="px-ch">${chainH}</div>`:`<div class="pv-empty">Pon una meta en el Plan ${yr} para ver la cuenta.</div>`);

  /* 3) olas de pauta */
  let gg=`<span></span>${MESC.map(m=>`<span class="m">${E(cap(m))}</span>`).join("")}`;
  K.waves.forEach(o=>{const f=Math.max(0,Math.min(11,+o.x.from||0)),t=Math.max(f,Math.min(11,+o.x.to||f)),sp=t-f+1;
    gg+=`<button class="nm" style="--kc:#6aa8ff" data-act="paEdit" data-k="campaign" data-i="${o.i}" ${W?"":"disabled"}><b>${E(o.x.title)}</b><small>${E(fmt(o.x.budget||0,cur))}</small></button>`;
    for(let m=0;m<f;m++)gg+=`<span class="tk"></span>`;gg+=`<span class="bar" style="--kc:#6aa8ff;grid-column:span ${sp};justify-content:center">${E(fmt(Math.round((+o.x.budget||0)/sp),cur))}${sp>1?" al mes":""}</span>`;for(let m=t+1;m<12;m++)gg+=`<span class="tk"></span>`});
  gg+=`<span class="nm" style="--kc:#ff8a3d;cursor:default"><small>Eventos del plan</small></span>`;for(let m=0;m<12;m++){const em=evs.filter(e=>PA().evMonth(e)===m);gg+=`<span class="ev">${em.map(e=>`<button style="--kc:${(PA().ROLE[e.role]||PA().ROLE.asistir)[1]};cursor:default" title="${E(e.name)}" aria-label="${E(e.name)}"></button>`).join("")}</span>`}
  const waveRows=K.waves.map(o=>{const x=o.x,ev=evs.filter(e=>{const m=PA().evMonth(e);return m>=+x.from&&m<=+x.to}),goal=K.cplMax?Math.round((+x.budget||0)/K.cplMax):null,exp=K.cplExp?Math.floor((+x.budget||0)/K.cplExp):null;
    return `<tr class="rw" ${W?`data-act="paEdit" data-k="campaign" data-i="${o.i}" tabindex="0"`:""}><td><b>${E(x.title)}</b><br><span class="px-s">${E(+x.from===+x.to?cap(MES[+x.from]):cap(MESC[+x.from])+" – "+MESC[+x.to])}${x.channels?" · "+E(x.channels):""}</span>${ev.length?`<br><span class="px-s">Acompaña: ${E(ev.map(e=>e.name).join(", "))}</span>`:""}</td><td>${E(x.goal||"")}</td><td class="n">${E(fmt(x.budget||0,cur))}</td><td class="n">${goal!=null?goal:"—"}</td><td class="n">${exp!=null?exp:"—"}</td></tr>`}).join("");
  const wavesP=panel({t:"Olas de pauta",ic:"cal",d:90,s:`La pauta no corre pareja: sube en olas, junto a los eventos y lanzamientos. Son las mismas olas del Plan ${yr}; si cambias una aquí, cambia allá y en el presupuesto.`,r:ed("campaign","Agregar ola",null,{kind:"pauta",from:2,to:2,title:"Ola de pauta",channels:CH.filter((_,i)=>K.mix[i].p>0).map(x=>x[1]).join(" y ")})},
    K.waves.length?`<div class="pa-gt"><div class="pa-gg">${gg}</div></div><table class="pa-tb" style="margin-top:18px"><thead><tr><th>Ola</th><th>Qué buscamos</th><th class="n">Dinero</th><th class="n">Meta de prospectos</th><th class="n">Esperados</th></tr></thead><tbody>${waveRows}<tr><td><b>Total</b></td><td></td><td class="n"><b>${E(fmt(K.budget,cur))}</b></td><td class="n"><b>${C?C.pl:"—"}</b></td><td class="n"><b>${K.leadsExp!=null?K.leadsExp:"—"}</b></td></tr></tbody></table>
     <p class="px-note">Meta de prospectos = dinero de la ola ÷ costo máximo por prospecto. Esperados = dinero ÷ costo esperado con la mezcla de canales.</p>`:`<div class="pa-goals">${W?`<button class="pa-add" data-act="paEdit" data-k="campaign" data-def='${E(JSON.stringify({kind:"pauta",from:2,to:2,title:"Ola de pauta"}))}'>${PA().PLUS(22)}<span>Agrega la primera ola de pauta: cuándo, cuánto y para qué</span></button>`:`<div class="pv-empty">Todavía no hay olas de pauta en el Plan ${yr}.</div>`}</div>`);

  /* 4) embudo */
  const aud=(c.audience||"")||((P.objective||{}).audience||"");const msg=(P.objective||{}).message||"";
  const LVT={frio:{obj:"Que la gente correcta descubra a "+c.name+" y entienda qué problema resuelve.",who:aud?"Personas parecidas a: "+aud:"Personas parecidas al cliente ideal que todavía no conocen la marca.",fmt:"Video corto o carrusel que enseña algo útil",kpi:x=>{const cpm=K.cur==="USD"?REF.cpmLinkedin*K.mix[0].w+REF.cpmMeta*K.mix[1].w+REF.cpmMeta*K.mix[2].w:(REF.cpmLinkedin*K.mix[0].w+REF.cpmMeta*(K.mix[1].w+K.mix[2].w))*FX;return cpm?["Personas alcanzadas",Math.round(x.money/cpm*1000)]:null}},
    tibio:{obj:"Que quien ya vio la marca confíe: pruebas, casos y cómo funciona.",who:"Quien vio un video, visitó la web o interactuó en los últimos 90 días.",fmt:"Demo en video, caso real, testimonio",kpi:x=>{const cpc=(REF.cpcLinkedin*K.mix[0].w+REF.cpcMeta*(K.mix[1].w+K.mix[2].w))*(K.cur==="USD"?1:FX);return cpc?["Visitas a la web",Math.round(x.money/cpc)]:null}},
    caliente:{obj:"Convertir el interés en un prospecto: pedir demo, cotizar o escribir.",who:"Quien dejó datos, pidió precio o visitó la página de contacto en los últimos 30 días.",fmt:"Formulario instantáneo, mensaje a WhatsApp, remarketing"+(msg?" con «"+msg+"»":""),kpi:()=>C?["Prospectos",C.pl]:null}};
  const lvH=panel({t:"Embudo: frío, tibio y caliente",ic:"layers",d:120,s:"Cómo se reparte el dinero de la pauta para llevar a la gente de no conocer la marca a pedir una demo.",r:ed("ads","Cambiar reparto")},
    `<div class="pa-pil">${K.lv.map(x=>{const T=LVT[x.k],kp=T.kpi(x);return `<div class="pa-pi" style="--kc:${x.col};cursor:default"><em>${E(x.nm)} · ${Math.round(x.w*100)} %</em><b>${E(x.tag)}</b><span style="font-size:20px;color:#fff;font-weight:700">${E(fmt(x.money,cur))}</span><span>${E(T.obj)}</span><span><i>A quién:</i> ${E(T.who)}</span><span><i>Formato:</i> ${E(T.fmt)}</span>${kp?`<span><i>Meta:</i> ${kp[1].toLocaleString("en-US")} ${E(kp[0].toLowerCase())}</span>`:""}</div>`}).join("")}</div>`);

  /* 5) canales */
  const chH=panel({t:"Canales",ic:"chart",d:150,s:K.real?`El costo en Facebook e Instagram es el real de tus anuncios (${E(fmt(K.real,cur))} por prospecto). Los otros son referencia.`:"Costo por prospecto de referencia en cada red, mientras no haya anuncios reales. Cámbialo con tus datos.",r:ed("ads","Cambiar canales")},
    donut(K.mix.filter(m=>m.p>0).map(m=>({l:m.l,c:m.col,v:m.p,t:Math.round(m.w*100)+" % · "+fmt(K.budget*m.w,cur),n:"Costo por prospecto: "+fmt(m.cpl,cur)+(m.real?" (real)":"")})),{center:`<b style="font-size:18px">${K.cplExp?E(fmt(K.cplExp,cur)):"—"}</b><span>por prospecto</span>`,label:"Mezcla de canales"})||`<div class="pv-empty">Elige en qué redes va la pauta.</div>`);

  /* 6) reglas y medición */
  const rulesL=[["El costo por prospecto pasa del máximo"+(K.cplMax?" ("+fmt(K.cplMax,cur)+")":"")+" dos semanas seguidas","Se cambia el anuncio o la audiencia antes de poner más dinero."],
    ["Un anuncio lleva 4 días con dinero y sin prospectos","Se apaga y el dinero pasa al que mejor rinde."],
    ["La misma persona ve el anuncio más de 3 veces por semana","Se cambia la pieza: la gente ya se cansó de verla."],
    ["Una ola rinde mejor de lo esperado","Se sube el dinero de a poco (20 a 30 % cada vez), nunca de golpe."],
    ["Alguien ya es cliente","Se saca de las audiencias para no pagar por él."]];
  const rulesH=panel({t:"Cómo se cuida el dinero",ic:"why",d:180,s:"Lo que hace el agente de pauta cada semana con los datos reales."},`<div class="pv-rules">${rulesL.map(r=>`<div><span><em>Si</em>${E(r[0])}</span><i>${I("arrow",18)}</i><span>${E(r[1])}</span></div>`).join("")}</div>`);
  const kp=[["Prospectos de pauta",C?C.pl+" en el año":"—","Formularios y mensajes de los anuncios"],["Costo por prospecto",K.cplMax?"hasta "+fmt(K.cplMax,cur):"—","Gasto de pauta ÷ prospectos"],
    ["Costo por cliente",C&&C.from==="ventas"&&K.budget?fmt(K.budget/Math.max(1,Math.round(C.clients*K.share)),cur):"—","Gasto de pauta ÷ clientes que vinieron de anuncios"],["Retorno de la pauta",C&&C.from==="ventas"&&K.budget?(C.sales*K.share/K.budget).toFixed(1)+" veces":"—","Ventas de la pauta ÷ gasto de pauta"]];
  const medH=panel({t:"Metas de la pauta",ic:"flag",d:210,s:"Lo que se revisa cada semana contra lo real de Meta, LinkedIn y Google."},`<table class="pa-tb"><thead><tr><th>Indicador</th><th>Meta</th><th>Cómo se mide</th></tr></thead><tbody>${kp.map(r=>`<tr><td><b>${E(r[0])}</b></td><td>${E(r[1])}</td><td>${E(r[2])}</td></tr>`).join("")}</tbody></table>`);

  return {html:`<div class="pv">${hero}${chainP}${wavesP}<div class="pv-two">${lvH.replace("pv-pn pv-a","pv-pn pv-a")}${chH}</div>${medH}${rulesH}</div>`,drawer:PA().edDrawer(P,yr),adsDef}}

function verdict(K){const ok=K.leadsExp>=K.chain.pl;const diff=K.chain.pl-K.leadsExp;
  return `<div class="pv-note" style="border-color:color-mix(in srgb,${ok?"#3ddc84":"#f5c542"} 45%,transparent)">${I(ok?"check":"flag")}<span>${ok?`<b>El dinero alcanza.</b> Con el costo esperado salen unos ${K.leadsExp} prospectos, ${K.leadsExp-K.chain.pl} más de la meta.`:`<b>El dinero no alcanza.</b> Faltan unos ${diff} prospectos: hace falta bajar el costo por prospecto a ${E(fmt(K.cplMax,K.cur))} o sumar ${E(fmt(diff*K.cplExp,K.cur))} de pauta.`}</span></div>`}

function css3(){if(document.getElementById("px-css"))return;const st=document.createElement("style");st.id="px-css";st.textContent=`
.px-ch{display:flex;align-items:stretch;gap:10px;flex-wrap:wrap}
.px-st{flex:1 1 150px;display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.px-st b{font:700 26px/1.1 var(--display);color:#fff;letter-spacing:-.01em}.px-st span{font-size:13.5px;color:#c3c8d1}.px-st small{font-size:12.5px;color:#ffb37a;margin-top:auto}
.px-ar{display:grid;place-items:center;color:#8d94a1}
.px-s{font-size:12.5px;color:#a9afba}.px-note{margin:10px 2px 0;font-size:12.5px;color:#8d94a1}
.pv .pa-gg .bar{cursor:default}
@media(max-width:800px){.px-ar{display:none}}
`;document.head.appendChild(st)}

window.viewPauta=viewPauta=function(c){
  const o=PREV(c);let st=null;try{st=strategy(c)}catch(e){console.error("pauta2",e)}if(!st)return o;
  /* se quitan el héroe del mes y la «base para ajustar»: ahora la estrategia sale del plan del año */
  let h=o;const cut=(s,a)=>{const i=s.indexOf(a);if(i<0)return s;const j=s.indexOf("</section>",i);return j<0?s:s.slice(0,i)+s.slice(j+10)};
  h=cut(h,'<section class="pz-hero">');h=cut(h,'<section class="pz-base">');
  const k=h.indexOf("</section>");/* después del saludo */
  return (k>=0?h.slice(0,k+10)+st.html+h.slice(k+10):st.html+h)+st.drawer};
/* el formulario de supuestos se abre con lo que ya se está usando */
const _ed=A.paEdit;A.paEdit=function(b){if(b&&b.dataset&&b.dataset.k==="ads"&&!b.dataset.def){const c=typeof client==="function"?client():null;const P=c&&PA().getP(c,"");if(P)b={dataset:Object.assign({},b.dataset,{def:JSON.stringify(Object.assign({},defaults(c,P),P.ads||{}))})}}return _ed(b)};
})();
