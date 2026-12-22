/* Plan del año (Plan 2027) editable: lo que tiene que llevar un plan anual de marketing.
   Lu, 22 dic: «está bonito pero no tiene sentido»; quiere poder editar los números (ella y la marca),
   eventos con dónde son y con tiempo para prepararse, presupuesto real, y una campaña de eventos y
   gremiales con tipos de stand, material POP y sus maquetas en HTML.
   Partes, de arriba abajo:
   1) Objetivo del año (negocio y marketing), posicionamiento, mensaje y a quién le hablamos.
   2) Metas del año: hoy → meta y la meta de cada trimestre. Sin metas no se dibujan ceros.
   3) Estrategia: los pilares, qué se hace y por qué.
   4) Campañas del año en una línea de 12 meses (incluye «Eventos y gremiales» y la pauta por olas).
   5) Eventos y gremiales: Guatemala o afuera, fecha, papel (asistir, stand, patrocinio), costo y desde cuándo prepararse.
   6) Stand y material POP, con las maquetas que se suben (HTML, imagen o PDF).
   7) Presupuesto: base mensual y líneas por mes; gráfica del año.
   8) Medición.
   Todo se edita desde la ficha lateral y se guarda en clients/<id>/docs/plan27data (ver 2). Al guardar
   también se escriben items, allYear, goals y budget, que leen Inicio, el Plan del mes y el plan de cada línea.
   Si la marca no tiene plan guardado, se arma un borrador con el texto del equipo, sus eventos y los sugeridos
   (clients/<id>/docs/eventos2027). Si algo falla, vuelve a la vista anterior (planclaro.js). */
(function(){
"use strict";
if(typeof S==="undefined"||typeof A==="undefined")return;
const V=()=>window.PVX,X=()=>window.PLX||{};
if(!V())return;
const {css,I,E,L,panel,seg,ring,donut,drawer,mini,stPill,legend,bt,kindOf,head,fmk,MES,MESC,cap,norm,andJoin,clamp,evMatch,dRange}=V();
const N=v=>{const n=parseFloat(String(v==null?"":v).replace(/[^0-9.\-]/g,""));return isFinite(n)?n:0};
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const money=(n,cur)=>(cur==="USD"?"$":"Q ")+Math.round(Number(n)||0).toLocaleString("en-US");
const mk=(n,cur)=>fmk(Number(n)||0,cur==="USD"?"USD":"GTQ");
const fU=(v,u)=>v==null||v===""?"—":u==="$"?"$"+Math.round(v).toLocaleString("en-US"):u==="Q"?"Q "+Math.round(v).toLocaleString("en-US"):u==="%"?Math.round(v)+" %":Math.round(v).toLocaleString("en-US");
const canW=()=>!!S.canWrite;
const PLUS=(z=15)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
const PEN=(z=15)=>`<svg width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>`;
const ROLE={asistir:["Asistir","#ffb347"],stand:["Stand","#ff8a3d"],patrocinio:["Patrocinio","#f5c542"],membresia:["Membresía","#4fd1c5"],ponencia:["Ponencia","#b78bff"]};
const STAT={confirmado:["Confirmado","#3ddc84"],"por decidir":["Por decidir","#f5c542"],descartado:["Descartado","#8d94a1"]};
const CK={siempre:["Siempre activa","#b78bff"],pauta:["Pauta","#6aa8ff"],eventos:["Eventos y gremiales","#ff8a3d"],lanzamiento:["Lanzamiento","#ff6b9a"],marca:["Marca y alianzas","#4fd1c5"]};
const BK={pauta:["Pauta digital","#6aa8ff"],eventos:["Eventos y stands","#ff8a3d"],gremiales:["Gremiales y membresías","#4fd1c5"],contenido:["Contenido y producción","#b78bff"],herramientas:["Herramientas","#8d94a1"],reserva:["Reserva","#5b6170"]};
const UNITS=[["","Número"],["$","Dólares"],["Q","Quetzales"],["%","Porcentaje"]];
const ymd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||""));return m?new Date(+m[1],+m[2]-1,+m[3],12):null};
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const evMonth=e=>{const d=ymd(e.date);return d?d.getMonth():(e.month!=null&&e.month!==""?+e.month:-1)};
const isGt=e=>e.place?e.place==="gt":!e.country||norm(e.country)==="guatemala";
const prepW=e=>e.prepWeeks!=null&&e.prepWeeks!==""?+e.prepWeeks:(e.role==="stand"||e.role==="patrocinio"?10:isGt(e)?3:8);
const prepDate=e=>{if(e.role==="membresia")return null;const d=ymd(e.date)||(evMonth(e)>=0?new Date(+(e.year||2027),evMonth(e),15,12):null);if(!d)return null;return new Date(d.getTime()-prepW(e)*7*864e5)};
const fd=d=>d?d.getDate()+" "+MESC[d.getMonth()]:"";
const fdy=d=>d?d.getDate()+" de "+MES[d.getMonth()]+" de "+d.getFullYear():"";

/* ---------------- estilos propios ---------------- */
function css2(){if(document.getElementById("pa-css"))return;const st=document.createElement("style");st.id="pa-css";st.textContent=`
.pa-ed{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.07);color:#eef0f4;font-size:13px;font-weight:600}
.pa-ed:hover{background:rgba(255,255,255,.13)}.pa-ed:focus-visible{outline:2px solid #ff7a1a;outline-offset:2px}
.pa-ed.pri{background:linear-gradient(180deg,#ff8a3d,#e85d0c);color:#fff}
.pa-hd{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.pa-obj{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:22px;align-items:stretch}
.pa-obj .big{display:flex;flex-direction:column;gap:14px}
.pa-obj .big h2{margin:0;font:700 clamp(24px,2.6vw,32px)/1.15 var(--display);letter-spacing:-.015em;color:#fff}
.pa-obj .big p{margin:0;font-size:15px;line-height:1.55;color:#c3c8d1}
.pa-obj .big .lb{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#ffb37a}
.pa-pos{display:grid;gap:10px;align-content:start}
.pa-pos>div{padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.pa-pos span{display:block;font-size:12px;font-weight:600;color:#8d94a1;margin-bottom:4px}
.pa-pos b{font-size:15px;font-weight:600;color:#eef0f4;line-height:1.45}
.pa-ring{display:flex;align-items:center;gap:18px;flex-wrap:wrap}
.pa-goals{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
.pa-g{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:22px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);min-width:0}
.pa-g:hover{border-color:rgba(255,179,122,.45)}.pa-g:focus-visible{outline:2px solid #ff7a1a}
.pa-g h4{margin:0;font:700 17px/1.3 var(--display);color:#fff}
.pa-q{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;align-items:end;height:86px}
.pa-q div{display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;justify-content:flex-end}
.pa-q i{display:block;width:100%;max-width:38px;border-radius:8px 8px 4px 4px;background:linear-gradient(180deg,#ff9a4d,rgba(255,122,26,.35));transform-origin:bottom;animation:pvgrow 600ms cubic-bezier(.23,1,.32,1) both}
.pa-q b{font-size:12px;color:#eef0f4;font-weight:600}.pa-q span{font-size:11.5px;color:#8d94a1}
.pa-add{all:unset;cursor:pointer;display:grid;place-items:center;gap:6px;padding:18px;border-radius:22px;border:1.5px dashed rgba(255,255,255,.16);color:#c3c8d1;font-size:14px;font-weight:600;text-align:center;min-height:90px}
.pa-add:hover{border-color:#ff8a3d;color:#fff}.pa-add:focus-visible{outline:2px solid #ff7a1a}
.pa-pil{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.pa-pi{all:unset;cursor:pointer;position:relative;display:flex;flex-direction:column;gap:8px;padding:18px 18px 18px 20px;border-radius:22px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);overflow:hidden}
.pa-pi::before{content:"";position:absolute;left:0;top:16px;bottom:16px;width:4px;border-radius:0 4px 4px 0;background:var(--kc)}
.pa-pi em{font-style:normal;font-size:12px;font-weight:700;color:var(--kc);letter-spacing:.05em;text-transform:uppercase}
.pa-pi b{font:700 17px/1.3 var(--display);color:#fff}.pa-pi span{font-size:14px;color:#c3c8d1;line-height:1.5}
.pa-pi span i{font-style:normal;color:#ffb37a;font-weight:600}
.pa-gt{overflow-x:auto;padding-bottom:4px}
.pa-gg{display:grid;grid-template-columns:200px repeat(12,minmax(44px,1fr));min-width:820px;row-gap:8px;align-items:center}
.pa-gg .m{font-size:12px;color:#8d94a1;text-align:center;font-weight:600;padding-bottom:4px}
.pa-gg .m.now{color:#fff}
.pa-gg .nm{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:2px;padding-right:12px;min-width:0}
.pa-gg .nm b{font-size:14px;color:#eef0f4;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pa-gg .nm small{font-size:12px;color:var(--kc)}
.pa-gg .bar{all:unset;cursor:pointer;height:30px;border-radius:10px;background:color-mix(in srgb,var(--kc) 30%,transparent);border:1px solid color-mix(in srgb,var(--kc) 70%,transparent);display:flex;align-items:center;padding:0 10px;font-size:12.5px;color:#fff;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 0 18px color-mix(in srgb,var(--kc) 22%,transparent)}
.pa-gg .bar:focus-visible,.pa-gg .nm:focus-visible{outline:2px solid #fff}
.pa-gg .tk{height:30px;border-left:1px solid rgba(255,255,255,.05)}
.pa-gg .ev{display:flex;justify-content:center;gap:3px;flex-wrap:wrap}
.pa-gg .ev button{all:unset;cursor:pointer;width:13px;height:13px;border-radius:50%;background:var(--kc);box-shadow:0 0 8px var(--kc)}
.pa-gg .ev button:focus-visible{outline:2px solid #fff}
.pa-flt{display:flex;gap:8px;flex-wrap:wrap}
.pa-evs{display:grid;gap:10px}
.pa-mh{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#8d94a1;margin:10px 2px 0}
.pa-ev{all:unset;cursor:pointer;display:grid;grid-template-columns:74px minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 16px;border-radius:20px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.pa-ev:hover{border-color:rgba(255,179,122,.45)}.pa-ev:focus-visible{outline:2px solid #ff7a1a}
.pa-ev.off{opacity:.5}
.pa-ev .dt{display:flex;flex-direction:column;align-items:center;justify-content:center;height:64px;border-radius:16px;background:rgba(255,255,255,.06)}
.pa-ev .dt b{font:700 22px/1 var(--display);color:#fff}.pa-ev .dt em{font-style:normal;font-size:12px;color:#ffb37a;font-weight:600;margin-top:4px;text-transform:uppercase}
.pa-ev .tx{display:flex;flex-direction:column;gap:6px;min-width:0}
.pa-ev .tx b{font-size:15.5px;color:#fff;font-weight:600;line-height:1.3}
.pa-ev .tags{display:flex;gap:6px;flex-wrap:wrap}
.pa-tg{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;background:color-mix(in srgb,var(--kc) 16%,transparent);color:color-mix(in srgb,var(--kc) 70%,#fff)}
.pa-tg i{width:7px;height:7px;border-radius:50%;background:var(--kc)}
.pa-ev .rt{display:flex;flex-direction:column;align-items:flex-end;gap:4px;text-align:right}
.pa-ev .rt b{font-size:15px;color:#fff}.pa-ev .rt span{font-size:12.5px;color:#a9afba}
.pa-ev .rt .soon{color:#f5c542}.pa-ev .rt .late{color:#ff8a8a}
.pa-sug{display:grid;gap:8px;margin-top:6px}
.pa-sg{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;border:1px dashed rgba(255,255,255,.12)}
.pa-sg b{font-size:14.5px;color:#eef0f4;font-weight:600}.pa-sg span{display:block;font-size:12.5px;color:#a9afba;margin-top:3px}
.pa-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.pa-st{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:8px;padding:18px;border-radius:22px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.pa-st:hover{border-color:rgba(255,179,122,.45)}.pa-st:focus-visible{outline:2px solid #ff7a1a}
.pa-st h4{margin:0;font:700 17px/1.3 var(--display);color:#fff}
.pa-st .sz{font-size:13px;color:#ffb37a;font-weight:600}.pa-st p{margin:0;font-size:14px;color:#c3c8d1;line-height:1.5}
.pa-st strong{font-size:18px;color:#fff;margin-top:auto}
.pa-tb{width:100%;border-collapse:collapse;font-size:14px}
.pa-tb th{text-align:left;font-size:12px;color:#8d94a1;font-weight:600;padding:0 10px 8px}
.pa-tb td{padding:11px 10px;border-top:1px solid rgba(255,255,255,.07);color:#eef0f4}
.pa-tb td.n{text-align:right;white-space:nowrap}.pa-tb th.n{text-align:right}
.pa-tb tr.rw{cursor:pointer}.pa-tb tr.rw:hover td{background:rgba(255,255,255,.03)}
.pa-files{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.pa-fl{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07)}
.pa-fl:focus-visible{outline:2px solid #ff7a1a}
.pa-fl .th{height:120px;border-radius:12px;background:rgba(255,255,255,.04);display:grid;place-items:center;overflow:hidden;color:#8d94a1}
.pa-fl .th img{width:100%;height:100%;object-fit:cover}
.pa-fl b{font-size:13.5px;color:#eef0f4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pa-bud{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;align-items:center}
.pa-bc svg{width:100%;height:auto;display:block}.pa-bc text{font:600 11px var(--body,system-ui);fill:#8d94a1}.pa-bc text.v{fill:#eef0f4}
.pa-pv{width:100%;height:58vh;border:0;border-radius:14px;background:#fff}
.pa-form{display:grid;gap:14px}
.pa-form label{display:grid;gap:6px;font-size:13px;color:#a9afba;font-weight:600}
.pa-form input,.pa-form select,.pa-form textarea{font:inherit;font-size:15px;color:#eef0f4;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px 12px;width:100%;box-sizing:border-box}
.pa-form textarea{min-height:84px;resize:vertical;line-height:1.45}
.pa-form input:focus,.pa-form select:focus,.pa-form textarea:focus{outline:2px solid #ff7a1a;border-color:transparent}
.pa-form .two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pa-form .four{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.pa-ms{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}
.pa-ms label{display:flex;align-items:center;justify-content:center;gap:4px;padding:8px 0;border-radius:10px;background:rgba(255,255,255,.05);cursor:pointer;font-size:12.5px;color:#c3c8d1}
.pa-ms input{width:auto;margin:0;accent-color:#ff7a1a}
.pa-form .hint{font-size:12.5px;color:#8d94a1;font-weight:400}
.pa-err{color:#ff8a8a;font-size:13px}
@media(max-width:1100px){.pa-obj,.pa-bud{grid-template-columns:1fr}}
@media(max-width:640px){.pa-ev{grid-template-columns:60px minmax(0,1fr)}.pa-ev .rt{grid-column:2;align-items:flex-start;text-align:left}.pa-form .two{grid-template-columns:1fr}}
`;document.head.appendChild(st)}

/* ---------------- datos: borrador y conversión ---------------- */
const KMAP=t=>{t=String(t||"").toLowerCase();return t==="pauta"?"pauta":["stand","networking","gremial","premio"].includes(t)?"eventos":"siempre"};
function draftFrom(c,old,sug){
  const yr=+((old&&old.year)||2027),items=L(old&&old.items).filter(i=>i.type!=="email"),allY=L(old&&old.allYear).filter(i=>i.type!=="email");
  const events=[];
  items.filter(i=>["stand","networking","gremial","premio"].includes(String(i.type))).forEach(i=>{const e=evMatch(i.title)||{};
    events.push({id:uid(),name:i.title,org:e.org||"",date:e.date&&/^2027/.test(e.date)?e.date:"",end:e.end&&/^2027/.test(e.end)?e.end:"",month:i.m,city:e.city||"",country:e.country||"Guatemala",role:i.type==="stand"?"stand":i.type==="gremial"?"membresia":"asistir",status:"por decidir",cost:+i.cost||0,costTxt:e.price||"",why:i.why||e.why||"",url:/^https:\/\//.test(e.url||"")?e.url:""})});
  L(sug).forEach(s=>{if(events.some(e=>norm(e.name)===norm(s.name)))return;events.push({...s,id:s.id||uid(),status:s.status||"por decidir",cost:+s.cost||0})});
  const camps=[];const by={};items.forEach(i=>{const k=KMAP(i.type);(by[k]=by[k]||[]).push(i)});
  if(by.eventos||events.length)camps.push({id:uid(),title:"Eventos y gremiales",kind:"eventos",from:Math.min(...events.map(evMonth).filter(m=>m>=0),11),to:Math.max(...events.map(evMonth).filter(m=>m>=0),0),channels:"Stand, networking, LinkedIn",goal:"Conversaciones con clientes en cada evento",budget:0,why:"Ahí están los que deciden; cada evento abre conversaciones que siguen después."});
  if(by.pauta){const ms=[...new Set(by.pauta.map(i=>i.m))].sort((a,b)=>a-b);camps.push({id:uid(),title:"Pauta por olas",kind:"pauta",from:ms[0],to:ms[ms.length-1],channels:"Meta, LinkedIn, Google",goal:"Prospectos calificados",budget:0,why:by.pauta[0].why||"La pauta sube en los meses con evento o lanzamiento."})}
  if(by.siempre||allY.length)camps.push({id:uid(),title:"Contenido siempre activo",kind:"siempre",from:0,to:11,channels:"Instagram, Facebook, LinkedIn",goal:"Que la marca se vea cada semana",budget:0,why:(allY[0]&&allY[0].why)||"Mantiene la marca visible entre una campaña y otra."});
  camps.forEach(x=>{if(!(x.from>=0)||x.from>11)x.from=0;if(!(x.to>=x.from))x.to=Math.min(11,x.from+1)});
  const f=typeof finOf==="function"?finOf():null;const cur=(old&&old.currency)||(f&&f.currency)||"GTQ";
  let lines=[];if(old&&old.budget&&!old.money){const KB={pauta:"pauta",eventos:"eventos",contenido:"contenido",gremiales:"gremiales",herramientas:"herramientas",reserva:"reserva"};
    Object.keys(KB).forEach(k=>{const arr=L(old.budget[k]).map(Number);const tot=arr.reduce((a,b)=>a+(b||0),0);if(!tot)return;const ms=arr.map((v,i)=>v>0?i:-1).filter(i=>i>=0);lines.push({id:uid(),name:BK[k][0],kind:k,amount:Math.round(tot/ms.length),months:ms,note:""})})}
  const monthly=lines.reduce((a,l)=>a+l.amount*l.months.length,0)/12;
  return {ver:2,year:yr,currency:cur,draft:true,
    objective:{business:"",marketing:(old&&old.headline)||"",positioning:"",message:"",audience:""},
    goals:L(old&&old.goals).filter(g=>+g.target>0&&+g.target!==+g.base).map(g=>({label:g.label,unit:g.unit||"",base:+g.base||0,target:+g.target,plan:L(g.plan).map(Number),how:""})),
    pillars:L(old&&old.quarters).filter(q=>q&&q.theme).map(q=>({title:cap(q.theme),what:q.focus||"",why:""})),
    campaigns:camps,events,stand:{types:[],pop:[],files:[]},
    money:{monthly:Math.round(monthly)||0,lines},measures:L(old&&old.measures)};
}
/* lo que leen las otras pantallas (Inicio, Plan del mes, líneas de producto) */
function compat(P){
  const items=[],allYear=[];
  L(P.events).filter(e=>e.status!=="descartado").forEach(e=>{const m=evMonth(e);const t=e.role==="stand"?"stand":e.role==="membresia"?"gremial":/premi/i.test(e.name)?"premio":"networking";
    const it={m,type:t,title:e.name,mode:[ROLE[e.role]?ROLE[e.role][0]:"",[e.city,e.country&&!isGt(e)?e.country:""].filter(Boolean).join(", ")].filter(Boolean).join(" · "),cost:+e.cost||0,why:e.why||"",kpi:"Conversaciones con clientes"};if(m>=0)items.push(it);else allYear.push(it)});
  L(P.campaigns).filter(x=>x.kind!=="eventos").forEach(x=>{const t=x.kind==="pauta"?"pauta":"contenido";const it={m:+x.from,type:t,title:x.title,mode:x.channels||"",cost:+x.budget||0,why:x.why||"",kpi:x.goal||""};if(+x.to-+x.from>=9)allYear.push(it);else items.push(it)});
  const budget={};Object.keys(BK).forEach(k=>budget[k]=Array(12).fill(0));
  lineAll(P).forEach(l=>{const k=budget[l.kind]?l.kind:"reserva";L(l.months).forEach(m=>{if(m>=0&&m<12)budget[k][m]+=+l.amount||0})});
  const goals=L(P.goals).map(g=>({label:g.label,unit:g.unit||"",base:+g.base||0,target:+g.target||0,plan:planOf(g),proj:null}));
  const quarters=L(P.pillars).slice(0,4).map(p=>({theme:p.title,focus:p.what||""}));
  return {items,allYear,budget,goals,quarters,headline:(P.objective&&(P.objective.marketing||P.objective.business))||"",measures:L(P.measures)};
}
/* el dinero del plan sale de un solo lugar: cada evento (lo que invertimos), cada campaña (su presupuesto
   repartido en sus meses), el material POP y los gastos sueltos. Si cambias el costo de un evento, cambia el presupuesto. */
const CB={pauta:"pauta",siempre:"contenido",lanzamiento:"pauta",marca:"contenido"};
function lineAll(P){const out=[];
  L(P.events).forEach((e,i)=>{if(e.status==="descartado"||!(+e.cost))return;const m=evMonth(e);out.push({src:"e"+i,name:e.name,kind:e.role==="membresia"?"gremiales":"eventos",amount:+e.cost,months:[m>=0?m:0],note:"Del evento"+(e.status==="por decidir"?" · por decidir":"")})});
  L(P.campaigns).forEach((x,i)=>{if(x.kind==="eventos"||!(+x.budget))return;const f=Math.max(0,Math.min(11,+x.from||0)),t=Math.max(f,Math.min(11,+x.to||f)),ms=[];for(let m=f;m<=t;m++)ms.push(m);out.push({src:"c"+i,name:x.title,kind:CB[x.kind]||"contenido",amount:Math.round(+x.budget/ms.length),months:ms,note:"De la campaña"})});
  const pop=L(P.stand&&P.stand.pop).reduce((a,p)=>a+(+p.qty||0)*(+p.cost||0),0);
  if(pop){const st=L(P.events).filter(e=>e.status!=="descartado"&&e.role==="stand").map(evMonth).filter(m=>m>=0).sort((a,b)=>a-b);const m=st.length?Math.max(0,st[0]-1):0;out.push({src:"pop",name:"Material POP",kind:"eventos",amount:Math.round(pop),months:[m],note:"Suma de la tabla de material POP; se compra un mes antes del primer stand"})}
  L(P.money&&P.money.lines).forEach((l,i)=>out.push({...l,src:"l"+i,months:L(l.months).map(Number)}));
  return out}
const evSum=(P,x)=>L(P.events).filter(e=>e.status!=="descartado"&&evMonth(e)>=+x.from&&evMonth(e)<=+x.to).reduce((a,e)=>a+(+e.cost||0),0);
const planOf=g=>{const b=+g.base||0,t=+g.target||0,p=L(g.plan);return [0,1,2,3].map(q=>q===3?t:p[q]!=null&&p[q]!==""&&isFinite(+p[q])&&+p[q]!==0?+p[q]:Math.round((b+(t-b)*(q+1)/4)*10)/10)};

/* ---------------- carga ---------------- */
function sugLoad(c){S._paSug=S._paSug||{};const o=S._paSug[c.id];if(o)return o;const n={loaded:false,list:[]};S._paSug[c.id]=n;
  try{S.db.doc(`clients/${c.id}/docs/eventos2027`).get().then(d=>{n.list=d.exists?L((d.data()||{}).events):[]}).catch(()=>{}).finally(()=>{n.loaded=true;if(S.view==="plan27"||S.view==="plan")render()})}catch(e){n.loaded=true}return n}
function getP(c,txt){
  const PX=X();const ld=PX.p27Load(c);const sg=sugLoad(c);if(!ld.loaded||!sg.loaded)return null;
  S._paW=S._paW||{};const w=S._paW[c.id];
  if(w&&w.src===ld.data)return w.P;
  let P;if(ld.data&&ld.data.ver===2)P=JSON.parse(JSON.stringify(ld.data));
  else P=draftFrom(c,ld.data||PX.p27Derive(c,txt),sg.list.map(s=>({...s})));
  S._paW[c.id]={src:ld.data,P};return P}
async function save(c,P,msg){
  const PX=X();const data=Object.assign({},P,compat(P),{ver:2,draft:false,updatedAt:Date.now()});
  try{await S.db.doc(`clients/${c.id}/docs/plan27data`).set(data);
    const ld=PX.p27Load(c);ld.data=data;S._paW[c.id]={src:data,P:JSON.parse(JSON.stringify(data))};S.paEd=null;S.pvDr=null;render();if(typeof toast==="function")toast(msg||"Guardado en el plan.")}
  catch(e){console.error("plananual save",e);S.paErr="No se pudo guardar. Revisa la conexión e inténtalo de nuevo.";render()}}

/* ---------------- formularios ---------------- */
const SEL=(o)=>Object.keys(o).map(k=>[k,o[k][0]]);
const MONTHS=MES.map((m,i)=>[String(i),cap(m)]);
const SPEC={
 objective:{title:"Objetivo del año",one:"objective",f:[["business","Objetivo de negocio","textarea","Ej.: vender $1,000,000 en 2027."],["marketing","Objetivo de marketing","textarea","Qué tiene que lograr marketing para llegar ahí."],["positioning","Posicionamiento","text","Cómo queremos que nos vean."],["message","Mensaje principal","text"],["audience","A quién le hablamos","textarea"]]},
 goal:{title:"Meta del año",arr:"goals",f:[["label","Qué medimos","text"],["unit","En qué se mide","select",UNITS],["base","Hoy","number"],["target","Meta a diciembre","number"],["plan","Meta acumulada por trimestre","quarters","Si cambias la meta y no tocas los trimestres, se reparten parejo. El T4 siempre es la meta de diciembre."],["how","Cómo la logramos","textarea"]]},
 pillar:{title:"Pilar de la estrategia",arr:"pillars",f:[["title","Pilar","text"],["what","Qué hacemos","textarea"],["why","Por qué","textarea"]]},
 campaign:{title:"Campaña",arr:"campaigns",f:[["title","Nombre","text"],["kind","Tipo","select",SEL(CK)],["from","Empieza","select",MONTHS],["to","Termina","select",MONTHS],["channels","Canales","text"],["goal","Qué buscamos","text"],["budget","Presupuesto de toda la campaña","number","Se reparte parejo en sus meses y entra solo al presupuesto del año. En «Eventos y gremiales» se suma solo con el costo de cada evento."],["why","Por qué","textarea"]]},
 event:{title:"Evento",arr:"events",f:[["name","Evento","text"],["org","Quién lo organiza","text"],["date","Fecha de inicio","date","Si aún no hay fecha, elige solo el mes."],["end","Fecha de fin","date"],["month","Mes (si no hay fecha)","select",[["","—"],...MONTHS]],["city","Ciudad","text"],["country","País","text"],["role","Cómo participamos","select",SEL(ROLE)],["status","Estado","select",SEL(STAT)],["cost","Lo que invertimos","number"],["costTxt","Precios del evento","text","Ej.: Oro Q25,000 · Plata Q18,000"],["prepWeeks","Semanas para prepararse","number","Si lo dejas vacío: 10 con stand o patrocinio, 8 afuera, 3 para asistir."],["url","Página del evento","text"],["why","Por qué vamos","textarea"]]},
 stype:{title:"Tipo de stand",arr:"stand.types",f:[["name","Nombre","text"],["size","Medidas","text","Ej.: 3 × 2 m"],["cost","Costo","number"],["includes","Qué lleva","textarea"]]},
 pop:{title:"Material POP",arr:"stand.pop",f:[["item","Pieza","text"],["qty","Cantidad","number"],["cost","Costo de cada una","number"],["note","Para qué","text"]]},
 line:{title:"Gasto",arr:"money.lines",f:[["name","Concepto","text"],["kind","Tipo","select",SEL(BK)],["amount","Monto en cada mes marcado","number"],["months","Meses","months"],["note","Nota","text"]]},
 money:{title:"Presupuesto base",one:"money",f:[["monthly","Presupuesto de marketing al mes","number"],["currency","Moneda","select",[["USD","Dólares"],["GTQ","Quetzales"]],"",true]]},
 ads:{title:"Supuestos de la pauta",one:"ads",f:[["ticket","Cuánto vale una venta (ticket promedio)","number","Lo que paga un cliente nuevo en el año. Con esto se calcula cuántos clientes hacen falta."],["close","De cada 100 prospectos, cuántos compran (%)","number","Si no lo sabes, en venta de empresa a empresa suele estar entre 5 y 15."],["share","Qué parte de los prospectos trae la pauta (%)","number","El resto llega por eventos, gremiales, referidos y redes."],["mixLinkedin","LinkedIn: parte del dinero (%)","number"],["mixMeta","Facebook e Instagram: parte del dinero (%)","number"],["mixGoogle","Google: parte del dinero (%)","number"],["cplLinkedin","Costo por prospecto en LinkedIn","number","Referencia mientras no haya anuncios reales; cuando los haya se usa lo real."],["cplMeta","Costo por prospecto en Facebook e Instagram","number"],["cplGoogle","Costo por prospecto en Google","number"],["frio","Frío, que te conozcan (% del dinero)","number"],["tibio","Tibio, que confíen (% del dinero)","number"],["caliente","Caliente, que compren (% del dinero)","number"]]},
 measure:{title:"Indicador",arr:"measures",f:[["kpi","Indicador","text"],["how","Cómo se mide","text"],["freq","Cada cuánto","text"],["target","Meta","text"]]}
};
const getArr=(P,path)=>{const ks=path.split(".");let o=P;for(let i=0;i<ks.length-1;i++){o[ks[i]]=o[ks[i]]||{};o=o[ks[i]]}o[ks[ks.length-1]]=L(o[ks[ks.length-1]]);return o[ks[ks.length-1]]};
function formHtml(P,key,idx){const sp=SPEC[key];if(!sp)return "";const cur=P.currency;
  const obj=sp.one?(sp.one==="money"?Object.assign({currency:P.currency},P.money||{}):Object.assign({},(S.paEd&&S.paEd.def)||{},P[sp.one]||{})):(idx!=null&&idx>=0?getArr(P,sp.arr)[idx]:null)||(S.paEd&&S.paEd.def)||{};
  const fld=([k,l,t,o,top])=>{const v=obj[k];const id="paf-"+k;
    if(t==="textarea")return `<label for="${id}">${E(l)}<textarea id="${id}" name="${k}">${E(v||"")}</textarea>${o&&typeof o==="string"?`<span class="hint">${E(o)}</span>`:""}</label>`;
    if(t==="select")return `<label for="${id}">${E(l)}<select id="${id}" name="${k}">${o.map(([a,b])=>`<option value="${E(a)}"${String(v==null?"":v)===a?" selected":""}>${E(b)}</option>`).join("")}</select></label>`;
    if(t==="quarters"){const p=L(v);return `<div><label style="margin-bottom:6px">${E(l)}</label><div class="four">${[0,1,2,3].map(q=>`<label for="${id}${q}" style="gap:4px">T${q+1}<input id="${id}${q}" name="${k}.${q}" type="number" step="any" value="${p[q]!=null&&p[q]!==""?E(p[q]):""}"></label>`).join("")}</div><span class="hint">${E(o||"")}</span></div>`}
    if(t==="months"){const ms=L(v).map(Number);return `<div><label style="margin-bottom:6px">${E(l)}</label><div class="pa-ms">${MESC.map((m,i)=>`<label><input type="checkbox" name="${k}" value="${i}"${ms.includes(i)?" checked":""}>${E(m)}</label>`).join("")}</div></div>`}
    const ty=t==="number"?`type="number" step="any" inputmode="decimal"`:t==="date"?`type="date"`:`type="text"`;
    return `<label for="${id}">${E(l)}${k==="cost"||k==="budget"||k==="amount"||k==="monthly"?` <span class="hint">(${cur==="USD"?"dólares":"quetzales"})</span>`:""}<input id="${id}" name="${k}" ${ty} value="${E(v==null?"":v)}">${o&&typeof o==="string"?`<span class="hint">${E(o)}</span>`:""}</label>`};
  const isNew=!sp.one&&!(idx>=0);
  return {title:(isNew?"Agregar ":"Editar ")+sp.title.toLowerCase(),html:`<form class="pa-form" id="pa-form" data-k="${key}" data-i="${isNew?-1:idx}" onsubmit="return false">${sp.f.map(fld).join("")}${S.paErr?`<p class="pa-err" role="alert">${E(S.paErr)}</p>`:""}</form>`,isNew}}
function readForm(){const f=document.getElementById("pa-form");if(!f)return null;const key=f.dataset.k,sp=SPEC[key],o={};
  sp.f.forEach(([k,,t])=>{if(t==="quarters"){o[k]=[0,1,2,3].map(q=>{const v=f.elements[k+"."+q].value;return v===""?null:+v})}
    else if(t==="months"){o[k]=[...f.querySelectorAll(`input[name="${k}"]:checked`)].map(x=>+x.value)}
    else{const el=f.elements[k];let v=el?el.value.trim():"";if(t==="number")v=v===""?"":+v;if(k==="from"||k==="to")v=+v;if(k==="month")v=v===""?"":+v;o[k]=v}});
  return {key,idx:+f.dataset.i,o}}

/* ---------------- acciones ---------------- */
const cl=()=>typeof client==="function"?client():null;
const curP=()=>{const c=cl();return c&&S._paW&&S._paW[c.id]?S._paW[c.id].P:null};
A.paEdit=b=>{if(!canW())return;S.paErr=null;S.paEd={k:b.dataset.k,i:b.dataset.i===""||b.dataset.i==null?null:+b.dataset.i,def:b.dataset.def?JSON.parse(b.dataset.def):null};S.pvDr=null;render();setTimeout(()=>{const x=document.querySelector("#pa-form input,#pa-form textarea,#pa-form select");if(x)x.focus()},80)};
A.paCancel=()=>{S.paEd=null;S.paErr=null;render()};
A.paSave=()=>{const c=cl(),P=curP(),r=readForm();if(!c||!P||!r||!canW())return;const sp=SPEC[r.key];
  if(sp.one==="money"){P.money=Object.assign({lines:[]},P.money||{},{monthly:+r.o.monthly||0});if(r.o.currency)P.currency=r.o.currency}
  else if(sp.one){P[sp.one]=Object.assign({},P[sp.one]||{},r.o)}
  else{const first=sp.f[0][0];if(!String(r.o[first]||"").trim()){S.paErr="Escribe "+sp.f[0][1].toLowerCase()+" para guardar.";render();return}
    if(r.key==="campaign"&&r.o.to<r.o.from)r.o.to=r.o.from;
    if(r.key==="goal"){const old=r.idx>=0?getArr(P,sp.arr)[r.idx]:null,pl=L(r.o.plan);const same=old&&planOf(old).every((v,q)=>pl[q]==null||+pl[q]===v);
      if(old&&same&&(+old.target!==+r.o.target||+old.base!==+r.o.base))r.o.plan=[];else{r.o.plan=pl.slice(0,4)}if(r.o.plan.length===4)r.o.plan[3]=+r.o.target}
    if(r.key==="event"){r.o.place=!r.o.country||norm(r.o.country)==="guatemala"?"gt":"out";if(r.o.date&&!r.o.end)r.o.end=""}
    const arr=getArr(P,sp.arr);if(r.idx>=0)arr[r.idx]=Object.assign({},arr[r.idx],r.o);else arr.push(Object.assign({id:uid()},r.o))}
  save(c,P)};
A.paDel=async b=>{const c=cl(),P=curP();if(!c||!P||!canW())return;const sp=SPEC[b.dataset.k];if(!sp||!sp.arr)return;const arr=getArr(P,sp.arr),i=+b.dataset.i;if(!(i>=0&&i<arr.length))return;
  {const _q="¿Quitar «"+(arr[i].name||arr[i].title||arr[i].label||arr[i].item||arr[i].kpi||"esto")+"» del plan?";if(!(window.blConfirm?await blConfirm(_q,{ok:"Quitar",danger:true}):confirm(_q)))return}arr.splice(i,1);save(c,P,"Quitado del plan.")};
A.paAddSug=b=>{const c=cl(),P=curP();if(!c||!P||!canW())return;const s=(S._paSugView||[])[+b.dataset.i];if(!s)return;P.events=L(P.events);P.events.push(Object.assign({id:uid(),status:"por decidir"},s));save(c,P,"Evento agregado al plan.")};
A.paStatus=b=>{const c=cl(),P=curP();if(!c||!P||!canW())return;const e=L(P.events)[+b.dataset.i];if(!e)return;e.status=b.dataset.v;save(c,P,"Listo: "+STAT[b.dataset.v][0].toLowerCase()+".")};
A.paSaveDraft=()=>{const c=cl(),P=curP();if(!c||!P||!canW())return;save(c,P,"El plan quedó guardado. Ya puedes cambiar cada parte.")};
A.paFlt=b=>{S.paFlt=b.dataset.v;render()};
A.paFile=b=>{const f=S._paFiles&&S._paFiles[+b.dataset.i];if(!f)return;S.pvDr="file:"+b.dataset.i;S.paPrev=null;render();
  if(f.kind==="html"){fetch(f.url).then(r=>r.text()).then(t=>{S.paPrev={i:+b.dataset.i,html:t};render()}).catch(()=>{S.paPrev={i:+b.dataset.i,err:1};render()})}};
A.paDelFile=async b=>{const c=cl(),P=curP();if(!c||!P||!canW())return;const arr=getArr(P,"stand.files"),i=+b.dataset.i;if(!arr[i])return;{const _q="¿Quitar «"+arr[i].name+"» de las maquetas?";if(!(window.blConfirm?await blConfirm(_q,{ok:"Quitar",danger:true}):confirm(_q)))return}arr.splice(i,1);save(c,P,"Maqueta quitada.")};
document.addEventListener("change",async e=>{const el=e.target;if(!el||el.id!=="pa-file"||!el.files||!el.files[0])return;const f=el.files[0];el.value="";const c=cl(),P=curP();if(!c||!P||!canW()||!S.assets)return;
  if(f.size>15*1024*1024){if(typeof toast==="function")toast("El archivo pesa más de 15 MB.");return}
  const kind=/\.html?$/i.test(f.name)||f.type==="text/html"?"html":/^image\//.test(f.type)?"img":/pdf/.test(f.type)||/\.pdf$/i.test(f.name)?"pdf":"file";
  S.paBusy=1;render();try{const r=await S.assets.upload(f);getArr(P,"stand.files").push({id:uid(),name:f.name,url:r.url,kind,at:Date.now()});S.paBusy=0;save(c,P,"Maqueta subida.")}
  catch(err){S.paBusy=0;console.error(err);if(typeof toast==="function")toast("No se pudo subir el archivo.");render()}},true);

function edDrawer(P,yr){if(!S.paEd||!canW())return "";const fh=formHtml(P,S.paEd.k,S.paEd.i);if(!fh)return "";
  return drawer({kind:"plan",kl:"Plan "+yr,col:"#ff7a1a",title:fh.title,top:fh.html,rows:[],acts:`<button class="pri" data-act="paSave">Guardar</button><button data-act="paCancel">Cancelar</button>${!fh.isNew&&SPEC[S.paEd.k].arr?`<button data-act="paDel" data-k="${S.paEd.k}" data-i="${S.paEd.i}" style="color:#ff9a9a">Quitar</button>`:""}`})}
/* ---------------- vista ---------------- */
function plan(c){
  const PX=X();if(!PX.p27Load)return null;PX.boot&&PX.boot();css();css2();
  const t=(S.ofTasks||[]).find(x=>x.id==="plan2027")||null;
  let txt=(t&&t.out)||(S.plan27&&S.plan27.out)||"";const adm=typeof ofAdm==="function"?ofAdm():false;
  if(!adm)txt=txt.split(/\n\s*#{1,4}\s*Para tu revisi[oó]n/i)[0].replace(/\n\s*Cambios aplicados:[^\n]*$/i,"");
  const P=getP(c,txt);const yr=+((P&&P.year)||2027);const W=canW();
  const right=`<div class="row" style="align-items:center;gap:12px">${txt?`<button class="btn" data-act="p27Toggle">${S.p27Text?"Ver el plan":"Texto del equipo"}</button>`:""}</div>`;
  const top=head("Plan "+yr,`El plan de marketing de ${E(c.name)} para ${yr}: objetivo, metas, estrategia, campañas, eventos, presupuesto y medición.${W?" Todo se puede cambiar.":""}`,right);
  const sheet=typeof ofSheet==="function"?ofSheet(c):"";
  if(S.p27Text&&txt)return top+`<div class="pv"><section class="pv-pn">${typeof ofMd==="function"?ofMd(txt):E(txt)}</section></div>${sheet}`;
  if(!P)return top+`<div class="pv"><div class="pv-empty">Cargando el plan…</div></div>${sheet}`;
  const cur=P.currency||"GTQ",ob=P.objective||{};
  const ed=(k,i,lab)=>W?`<button class="pa-ed" data-act="paEdit" data-k="${k}"${i!=null?` data-i="${i}"`:""}>${i==null&&!SPEC[k].one?PLUS():PEN()} ${E(lab||(i==null&&!SPEC[k].one?"Agregar":"Editar"))}</button>`:"";
  const addCard=(k,lab)=>W?`<button class="pa-add" data-act="paEdit" data-k="${k}">${PLUS(22)}<span>${E(lab)}</span></button>`:"";
  const now=new Date(),y0=new Date(yr,0,1),y1=new Date(yr+1,0,1),fut=now<y0,past=now>=y1,frac=fut?0:past?1:(now-y0)/(y1-y0),days=Math.ceil((y0-now)/864e5);
  const EV=L(P.events).map((e,i)=>({...e,_i:i})),act=EV.filter(e=>e.status!=="descartado");
  const lines=lineAll(P);const mt=[...Array(12).keys()].map(m=>lines.reduce((a,l)=>a+(L(l.months).map(Number).includes(m)?+l.amount||0:0),0));const tot=mt.reduce((a,b)=>a+b,0);
  const FB=finBase(P);const base=FB?FB.v:(+(P.money&&P.money.monthly)||0),baseY=base*12;

  const draftNote=P.draft?`<div class="pv-note">${I("flag")}<span><b>Borrador de Brandloop.</b> Lo armé con el texto del plan, los eventos de la marca y eventos sugeridos. ${W?"Cambia lo que quieras; con «Guardar el plan» queda como el plan de la marca.":"Todavía no está guardado."}</span>${W?`<button class="pa-ed pri" data-act="paSaveDraft" style="margin-left:auto;flex:none">Guardar el plan</button>`:""}</div>`:"";

  /* 1) objetivo */
  const st=fut?[`Empieza en ${days} ${days===1?"día":"días"}`,"#f5c542"]:past?["Terminó","#8d94a1"]:["En curso","#3ddc84"];
  const gt=act.filter(isGt).length,out=act.length-gt;
  const objH=panel({},`<div class="pa-obj"><div class="big">
      <div class="pv-tag"><span class="pv-bd">${yr}</span>${stPill(st)}</div>
      <span class="lb">Objetivo de negocio</span><h2>${ob.business?E(ob.business):W?"¿Qué quiere lograr la marca este año?":"Sin objetivo todavía"}</h2>
      ${ob.marketing?`<span class="lb">Objetivo de marketing</span><p>${E(ob.marketing)}</p>`:""}
      <div class="pa-ring">${ring(Math.round(frac*100),{size:104,w:10,center:fut?`<b>${days}</b><span>días</span>`:`<b>${Math.round(frac*100)}<small>%</small></b><span>del año</span>`,label:fut?"Empieza en "+days+" días":Math.round(frac*100)+" % del año"})}
       ${mini([["Inversión del plan",tot?E(mk(tot,cur)):"—",baseY?"de "+mk(baseY,cur)+" del año":"sin presupuesto"],["Eventos",String(act.length),act.length?gt+" en Guatemala · "+out+" afuera":"ninguno todavía"],["Campañas",String(L(P.campaigns).length),"en el año"]])}</div>
      <div class="pa-hd">${ed("objective",null,"Editar objetivo")}</div></div>
     <div class="pa-pos">${[["Posicionamiento",ob.positioning],["Mensaje principal",ob.message],["A quién le hablamos",ob.audience]].map(([l,v])=>`<div><span>${E(l)}</span><b>${v?E(v):`<span style="color:#8d94a1;font-weight:500;display:inline">${W?"Falta escribirlo":"Sin definir"}</span>`}</b></div>`).join("")}</div></div>`);

  /* 2) metas */
  const G=L(P.goals);
  const goalsH=panel({t:"Metas del año",ic:"flag",d:60,s:"Dónde estamos hoy, a dónde llegamos en diciembre y la meta de cada trimestre.",r:G.length?ed("goal",null,"Agregar meta"):""},
    `<div class="pa-goals">${G.map((g,i)=>{const pl=planOf(g),mx=Math.max(...pl,+g.target||0,1);return `<button class="pa-g pv-a" style="animation-delay:${i*50}ms" data-act="paEdit" data-k="goal" data-i="${i}" ${W?"":"disabled"} aria-label="${W?"Editar":"Meta"}: ${E(g.label)}">
      <h4>${E(g.label)}</h4>${bt(fU(+g.base||0,g.unit),fU(+g.target||0,g.unit),"Hoy","Diciembre")}
      <div class="pa-q">${pl.map((v,q)=>`<div><b>${E(fU(v,g.unit))}</b><i style="height:${Math.max(6,v/mx*56)}px;animation-delay:${q*70}ms"></i><span>T${q+1}</span></div>`).join("")}</div>
      ${g.how?`<span style="font-size:13.5px;color:#a9afba;line-height:1.45">${E(g.how)}</span>`:""}</button>`}).join("")}${addCard("goal",G.length?"Agregar otra meta":"Agrega la primera meta: qué número tiene que mover el marketing este año")}</div>`);

  /* 3) estrategia */
  const PC=["#ff8a3d","#6aa8ff","#b78bff","#4fd1c5","#f5c542","#ff6b9a"];
  const PL=L(P.pillars);
  const pilH=panel({t:"Estrategia: los pilares",ic:"layers",d:90,s:"Las pocas cosas en las que se apuesta el año, qué se hace en cada una y por qué.",r:PL.length?ed("pillar",null,"Agregar pilar"):""},
    `<div class="pa-pil">${PL.map((p,i)=>`<button class="pa-pi pv-a" style="--kc:${PC[i%PC.length]};animation-delay:${i*50}ms" data-act="paEdit" data-k="pillar" data-i="${i}" ${W?"":"disabled"}><em>Pilar ${i+1}</em><b>${E(p.title)}</b>${p.what?`<span>${E(p.what)}</span>`:""}${p.why?`<span><i>Por qué:</i> ${E(p.why)}</span>`:""}</button>`).join("")}${addCard("pillar",PL.length?"Agregar otro pilar":"Agrega el primer pilar de la estrategia")}</div>`);

  /* 4) campañas en 12 meses */
  const CA=L(P.campaigns);const cm=fut||past?-1:now.getMonth();
  let gg=`<span></span>${MESC.map((m,i)=>`<span class="m${i===cm?" now":""}">${E(cap(m))}</span>`).join("")}`;
  const kinds=Object.keys(CK).filter(k=>CA.some(x=>(CK[x.kind]?x.kind:"siempre")===k));
  kinds.forEach(k=>{const K=CK[k],its=CA.map((x,i)=>({x,i})).filter(o=>(CK[o.x.kind]?o.x.kind:"siempre")===k).map(o=>({...o,f:Math.max(0,Math.min(11,+o.x.from||0))})).map(o=>({...o,t:Math.max(o.f,Math.min(11,+o.x.to>=0?+o.x.to:o.f))})).sort((p,q)=>p.f-q.f);
    const bud=its.reduce((a,o)=>a+(k==="eventos"?evSum(P,o.x):(+o.x.budget||0)),0)+(k==="eventos"?Math.round(L(P.stand&&P.stand.pop).reduce((a,p)=>a+(+p.qty||0)*(+p.cost||0),0)):0);
    gg+=`<button class="nm" style="--kc:${K[1]}" data-act="pvOpen" data-v="c${its[0].i}"><b>${E(its.length>1?K[0]:its[0].x.title)}</b><small>${E(its.length>1?its.length+" "+(k==="pauta"?"olas":"campañas"):K[0])}${bud?" · "+E(mk(bud,cur)):""}</small></button>`;
    /* barras sin encimarse: si dos se cruzan, la segunda espera su turno en la misma fila */
    let m=0;its.forEach(o=>{if(o.f<m)o.f=m;if(o.t<o.f)return;for(;m<o.f;m++)gg+=`<span class="tk"></span>`;const sp=o.t-o.f+1;
      const lab=sp>=3?(o.x.goal||o.x.title):(k!=="eventos"&&+o.x.budget?mk(o.x.budget,cur):"");gg+=`<button class="bar" style="--kc:${K[1]};grid-column:span ${sp};justify-content:${sp>=3?"flex-start":"center"}" data-act="pvOpen" data-v="c${o.i}" title="${E(o.x.title)}" aria-label="${E(o.x.title)}">${E(lab)}</button>`;m=o.t+1});
    for(;m<12;m++)gg+=`<span class="tk"></span>`;
    if(k==="eventos"&&act.length){gg+=`<span class="nm" style="--kc:${K[1]};cursor:default"><small>Cada punto es un evento</small></span>`;for(let mm=0;mm<12;mm++){const em=act.filter(e=>evMonth(e)===mm);gg+=`<span class="ev">${em.map(e=>`<button style="--kc:${(ROLE[e.role]||ROLE.asistir)[1]}" data-act="pvOpen" data-v="e${e._i}" title="${E(e.name)}" aria-label="${E(e.name)}"></button>`).join("")}</span>`}}});
  const campH=panel({t:"Campañas del año",ic:"cal",d:120,s:"Qué campaña corre cada mes. Toca una para ver su objetivo, canales, presupuesto y por qué.",r:`<div class="pa-hd">${legend(Object.values(CK).filter(k=>CA.some(x=>(CK[x.kind]||CK.siempre)===k)))}${ed("campaign",null,"Agregar campaña")}</div>`},
    CA.length?`<div class="pa-gt"><div class="pa-gg">${gg}</div></div>`:`<div class="pa-goals">${addCard("campaign","Agrega la primera campaña del año")}</div>`);

  /* 5) eventos y gremiales */
  const flt=S.paFlt||"all";const evs=EV.filter(e=>flt==="all"||(flt==="gt"?isGt(e):!isGt(e))).sort((a,b)=>{const ma=evMonth(a),mb=evMonth(b);return (ma<0?99:ma)-(mb<0?99:mb)||String(a.date||"").localeCompare(String(b.date||""))});
  const evRow=e=>{const d=ymd(e.date),m=evMonth(e),R=ROLE[e.role]||ROLE.asistir,ST=STAT[e.status]||STAT["por decidir"],pd=prepDate(e);const dl=pd?Math.ceil((pd-now)/864e5):null;
    const prep=pd&&e.status!=="descartado"?(dl<=0?`<span class="soon">Ya toca prepararse${dl<0?" (desde el "+E(fd(pd))+")":""}</span>`:`<span class="${dl<=30?"soon":""}">Prepararse desde el ${E(fd(pd))}${dl<=60?` · en ${dl} ${dl===1?"día":"días"}`:""}</span>`):"";
    return `<button class="pa-ev pv-a${e.status==="descartado"?" off":""}" data-act="pvOpen" data-v="e${e._i}">
     <span class="dt"><b>${d?d.getDate():m>=0?"—":"?"}</b><em>${m>=0?E(MESC[m]):"sin mes"}</em></span>
     <span class="tx"><b>${E(e.name)}</b><span class="tags"><span class="pa-tg" style="--kc:${isGt(e)?"#3ddc84":"#6aa8ff"}">${I(isGt(e)?"pin":"globe",13)} ${E(isGt(e)?(e.city||"Guatemala"):[e.city,e.country].filter(Boolean).join(", ")||"Afuera")}</span><span class="pa-tg" style="--kc:${R[1]}"><i></i>${E(R[0])}</span><span class="pa-tg" style="--kc:${ST[1]}"><i></i>${E(ST[0])}</span>${!d&&m>=0?`<span class="pa-tg" style="--kc:#8d94a1">Fecha por confirmar</span>`:""}</span></span>
     <span class="rt">${+e.cost?`<b>${E(mk(e.cost,cur))}</b>`:e.costTxt?`<span>${E(e.costTxt.length>36?e.costTxt.slice(0,35)+"…":e.costTxt)}</span>`:""}${prep}</span></button>`};
  let evHtml="";let lastM=-2;evs.forEach(e=>{const m=evMonth(e);if(m!==lastM){evHtml+=`<p class="pa-mh">${m>=0?E(cap(MES[m])):"Sin mes"}</p>`;lastM=m}evHtml+=evRow(e)});
  /* sugeridos: de Gremios y actividades y de la búsqueda de eventos, que todavía no están en el plan */
  const inPlan=n=>EV.some(e=>norm(e.name)===norm(n)||(norm(e.name).length>6&&norm(n).includes(norm(e.name))));
  const sugs=[...L(window.BL_events?window.BL_events():S.events).filter(e=>/^2027/.test(String(e.date||""))).map(e=>({name:e.name,org:e.org||"",date:e.date,end:e.end||"",city:e.city||"",country:e.country||"Guatemala",role:/stand/i.test(e.play||"")?"stand":"asistir",cost:0,costTxt:e.price||"",why:e.why||"",url:/^https:\/\//.test(e.url||"")?e.url:""})),...L((S._paSug[c.id]||{}).list)].filter(s=>s&&s.name&&!inPlan(s.name));
  const seen=new Set();S._paSugView=sugs.filter(s=>{const k=norm(s.name);if(seen.has(k))return false;seen.add(k);return true}).slice(0,12);
  const sugH=S._paSugView.length?`<p class="pa-mh" style="margin-top:20px">Más eventos que podrían servir</p><div class="pa-sug">${S._paSugView.map((s,i)=>{const m=evMonth(s);return `<div class="pa-sg"><div><b>${E(s.name)}</b><span>${E([m>=0?cap(MES[m]):"",isGt(s)?(s.city||"Guatemala"):[s.city,s.country].filter(Boolean).join(", ")].filter(Boolean).join(" · "))}${s.why?" · "+E(s.why):""}</span></div>${W?`<button class="pa-ed" data-act="paAddSug" data-i="${i}">${PLUS(14)} Agregar</button>`:""}</div>`}).join("")}</div>`:"";
  const evH=panel({id:"pa-eventos",t:"Eventos y gremiales",ic:"pin",d:150,s:`Dónde es cada uno, cómo participamos y desde cuándo hay que prepararse. ${act.length} en el plan: ${gt} en Guatemala y ${out} afuera.`,r:`<div class="pa-hd">${seg("paFltSeg",[{t:"Todos"},{t:"En Guatemala"},{t:"Afuera"}],flt==="gt"?1:flt==="out"?2:0).replace(/data-act="pvSel" data-k="paFltSeg" data-v="0"/,'data-act="paFlt" data-v="all"').replace(/data-act="pvSel" data-k="paFltSeg" data-v="1"/,'data-act="paFlt" data-v="gt"').replace(/data-act="pvSel" data-k="paFltSeg" data-v="2"/,'data-act="paFlt" data-v="out"')}${ed("event",null,"Agregar evento")}</div>`},
    (evHtml?`<div class="pa-evs">${evHtml}</div>`:`<div class="pv-empty">No hay eventos ${flt==="gt"?"en Guatemala":flt==="out"?"afuera":""} en el plan todavía.</div>`)+sugH);

  /* 6) stand y material POP */
  const SD=P.stand||{},TY=L(SD.types),POP=L(SD.pop),FL=L(SD.files);S._paFiles=FL;
  const popT=POP.reduce((a,p)=>a+(+p.qty||0)*(+p.cost||0),0);
  const stH=panel({t:"Stand y material POP",ic:"star",d:180,s:"Los tipos de stand que se pueden armar, el material para llevar y las maquetas de cada uno.",r:`<div class="pa-hd">${ed("stype",null,"Agregar stand")}${ed("pop",null,"Agregar material")}</div>`},
    `${TY.length?`<div class="pa-cards">${TY.map((s,i)=>`<button class="pa-st pv-a" data-act="paEdit" data-k="stype" data-i="${i}" ${W?"":"disabled"}><span class="sz">${E(s.size||"Medidas por definir")}</span><h4>${E(s.name)}</h4>${s.includes?`<p>${E(s.includes)}</p>`:""}${+s.cost?`<strong>${E(money(s.cost,cur))}</strong>`:""}</button>`).join("")}</div>`:W?`<div class="pa-goals">${addCard("stype","Agrega un tipo de stand (por ejemplo: kiosco 2 × 2 m o stand 3 × 3 m)")}</div>`:""}
     ${POP.length?`<table class="pa-tb" style="margin-top:18px"><thead><tr><th>Material POP</th><th class="n">Cantidad</th><th class="n">Cada una</th><th class="n">Total</th></tr></thead><tbody>${POP.map((p,i)=>`<tr class="rw" ${W?`data-act="paEdit" data-k="pop" data-i="${i}" tabindex="0"`:""}><td>${E(p.item)}${p.note?`<br><span style="font-size:12.5px;color:#8d94a1">${E(p.note)}</span>`:""}</td><td class="n">${+p.qty||"—"}</td><td class="n">${+p.cost?E(money(p.cost,cur)):"—"}</td><td class="n">${+p.qty&&+p.cost?E(money(p.qty*p.cost,cur)):"—"}</td></tr>`).join("")}<tr><td><b>Total</b></td><td></td><td></td><td class="n"><b>${E(money(popT,cur))}</b></td></tr></tbody></table>`:""}
     <p class="pa-mh" style="margin-top:20px">Maquetas del stand y del material</p>
     ${FL.length?`<div class="pa-files">${FL.map((f,i)=>`<button class="pa-fl" data-act="paFile" data-i="${i}"><span class="th">${f.kind==="img"?`<img src="${E(f.url)}" alt="" loading="lazy">`:I(f.kind==="html"?"globe":"layers",34)}</span><b>${E(f.name)}</b></button>`).join("")}</div>`:`<div class="pv-empty" style="margin-bottom:10px">Todavía no hay maquetas.</div>`}
     ${W?(S.assets?`<label class="pa-ed" for="pa-file" style="margin-top:12px">${PLUS()} ${S.paBusy?"Subiendo…":"Subir maqueta (HTML, imagen o PDF)"}</label><input type="file" id="pa-file" accept=".html,.htm,text/html,image/*,application/pdf" hidden>`:`<p class="hint" style="color:#8d94a1;font-size:13px">Para subir maquetas abre Brandloop con tu sesión.</p>`):""}`);

  /* 7) presupuesto */
  const mx=Math.max(...mt,base,1),Wd=640,H=220,l=46,r=10,tp=24,bb=30,iw=Wd-l-r,x=m=>l+iw*m/12,y=v=>tp+(H-bb-tp)*(1-v/mx),bw=iw/12*.6;
  let svg="";
  [...Array(12).keys()].forEach(m=>{let acc=0;const parts=Object.keys(BK).map(k=>({k,v:lines.filter(ln=>(BK[ln.kind]?ln.kind:"reserva")===k&&L(ln.months).map(Number).includes(m)).reduce((a,ln)=>a+(+ln.amount||0),0)})).filter(p=>p.v>0);
    parts.forEach(p=>{const y1=y(acc),y2=y(acc+p.v);svg+=`<rect x="${(x(m+.5)-bw/2).toFixed(1)}" y="${y2.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1,y1-y2).toFixed(1)}" rx="3" fill="${BK[p.k][1]}" opacity=".9"><title>${E(cap(MES[m])+" · "+BK[p.k][0]+": "+money(p.v,cur))}</title></rect>`;acc+=p.v});
    if(mt[m])svg+=`<text x="${x(m+.5).toFixed(1)}" y="${(y(mt[m])-6).toFixed(1)}" text-anchor="middle" class="v">${E(mk(mt[m],cur))}</text>`;
    svg+=`<text x="${x(m+.5).toFixed(1)}" y="${H-10}" text-anchor="middle">${E(MESC[m].slice(0,3))}</text>`});
  if(base)svg+=`<line x1="${l}" x2="${Wd-r}" y1="${y(base).toFixed(1)}" y2="${y(base).toFixed(1)}" stroke="#fff" stroke-dasharray="4 5" opacity=".55"/><text x="${l-6}" y="${(y(base)+4).toFixed(1)}" text-anchor="end" class="v">${E(mk(base,cur))}</text>`;
  const byK=Object.keys(BK).map(k=>({l:BK[k][0],c:BK[k][1],v:lines.filter(ln=>(BK[ln.kind]?ln.kind:"reserva")===k).reduce((a,ln)=>a+(+ln.amount||0)*L(ln.months).length,0)})).filter(z=>z.v>0);
  const free=baseY-tot;
  const budH=panel({id:"pa-pres",t:"Presupuesto del año",ic:"coin",d:210,s:(base?`Base de ${E(money(base,cur))} al mes, ${E(money(baseY,cur))} al año. ${tot?`El plan usa ${E(money(tot,cur))}`+(free>0?` y quedan ${E(money(free,cur))} sin asignar.`:free<0?`, ${E(money(-free,cur))} más que la base.`:", justo la base."):"Todavía no hay líneas de gasto."} La raya blanca es la base de cada mes.${FB?` La base sale de «Números e inversión»${FB.conv?" (convertida a 7.75 quetzales por dólar)":""}.`:""}`:"Escribe cuánto hay al mes para marketing.")+" Se suma solo con lo que cuesta cada evento y cada campaña; aquí agregas lo demás.",r:`<div class="pa-hd">${FB?`<button class="pa-ed" data-act="view" data-v="invest">${PEN()} Cambiar en Números e inversión</button>`:ed("money",null,base?"Cambiar base":"Poner base mensual")}${ed("line",null,"Agregar gasto")}</div>`},
    `${lines.length?`<div class="pa-bud"><div class="pa-bc"><svg viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Inversión de cada mes">${svg}</svg></div>${donut(byK.map(z=>({...z,t:mk(z.v,cur)+" · "+Math.round(z.v/(tot||1)*100)+" %"})),{center:`<b style="font-size:20px">${E(mk(tot,cur))}</b><span>en el plan</span>`,label:"Presupuesto por tipo"})}</div>
     <table class="pa-tb" style="margin-top:18px"><thead><tr><th>Gasto</th><th>Meses</th><th class="n">Cada mes</th><th class="n">En el año</th></tr></thead><tbody>${lines.map(ln=>`<tr class="rw" ${/^l\d+$/.test(ln.src)?(W?`data-act="paEdit" data-k="line" data-i="${ln.src.slice(1)}" tabindex="0"`:""):ln.src==="pop"?"":`data-act="pvOpen" data-v="${ln.src}" tabindex="0"`}><td><span class="pa-tg" style="--kc:${(BK[ln.kind]||BK.reserva)[1]}"><i></i>${E((BK[ln.kind]||BK.reserva)[0])}</span><br>${E(ln.name)}${ln.note?`<br><span style="font-size:12.5px;color:#8d94a1">${E(ln.note)}</span>`:""}</td><td>${E(L(ln.months).length===12?"Todo el año":andJoin(L(ln.months).map(m=>MESC[m])))}</td><td class="n">${E(money(ln.amount,cur))}</td><td class="n">${E(money((+ln.amount||0)*L(ln.months).length,cur))}</td></tr>`).join("")}</tbody></table>`:W?`<div class="pa-goals">${addCard("line","Agrega el primer gasto: pauta, un evento, una membresía o producción")}</div>`:`<div class="pv-empty">Sin presupuesto todavía.</div>`}`);

  /* 8) medición */
  const MS=L(P.measures);
  const medH=panel({t:"Cómo sabemos si funciona",ic:"target",d:240,s:"Cada indicador, cómo se mide, cada cuánto y su meta.",r:MS.length?ed("measure",null,"Agregar indicador"):""},
    MS.length?`<table class="pa-tb"><thead><tr><th>Indicador</th><th>Cómo se mide</th><th>Cada cuánto</th><th>Meta</th></tr></thead><tbody>${MS.map((m,i)=>`<tr class="rw" ${W?`data-act="paEdit" data-k="measure" data-i="${i}" tabindex="0"`:""}><td><b>${E(m.kpi)}</b></td><td>${E(m.how||"")}</td><td>${E(m.freq||"")}</td><td>${E(m.target||"")}</td></tr>`).join("")}</tbody></table>`:`<div class="pa-goals">${addCard("measure","Agrega el primer indicador")}</div>`);

  /* ficha lateral: detalle o formulario */
  let dr=null;const dv=S.pvDr;
  if(S.paEd&&W){const fh=formHtml(P,S.paEd.k,S.paEd.i);if(fh)dr={kind:"plan",kl:"Plan "+yr,col:"#ff7a1a",title:fh.title,top:fh.html,rows:[],acts:`<button class="pri" data-act="paSave">Guardar</button><button data-act="paCancel">Cancelar</button>${!fh.isNew&&SPEC[S.paEd.k].arr?`<button data-act="paDel" data-k="${S.paEd.k}" data-i="${S.paEd.i}" style="color:#ff9a9a">Quitar</button>`:""}`}}
  else if(dv&&/^e\d+$/.test(dv)){const e=L(P.events)[+dv.slice(1)];if(e){const R=ROLE[e.role]||ROLE.asistir,pd=prepDate(e),m=evMonth(e),i=+dv.slice(1);
    dr={kind:"plan",kl:"Evento · "+R[0],col:R[1],title:e.name,sub:[e.org,isGt(e)?"En Guatemala":"Afuera"].filter(Boolean).join(" · "),
      top:W?`<div class="pa-flt">${Object.keys(STAT).map(k=>`<button class="pa-ed${e.status===k?" pri":""}" data-act="paStatus" data-i="${i}" data-v="${k}" aria-pressed="${e.status===k}">${E(STAT[k][0])}</button>`).join("")}</div>`:"",
      rows:[["why","Por qué vamos",E(e.why||"")],["cal","Cuándo",e.date?E(dRange(e.date,e.end)):m>=0?E(cap(MES[m])+" de "+yr)+" · fecha por confirmar":"Fecha por confirmar"],
        ["pin","Dónde",E([e.city,e.country].filter(Boolean).join(", "))],["clock","Desde cuándo prepararse",pd?E(fdy(pd))+` (${prepW(e)} semanas antes)`:""],
        ["coin","Lo que invertimos",+e.cost?E(money(e.cost,cur)):""],["layers","Precios del evento",E(e.costTxt||"")],["bolt","Cómo participamos",E(R[0])]],
      acts:`${/^https:\/\//.test(e.url||"")?`<a href="${E(e.url)}" target="_blank" rel="noopener">${I("ext",16)} Página del evento</a>`:""}${W?`<button class="pri" data-act="paEdit" data-k="event" data-i="${i}">Editar</button>`:""}`}}}
  else if(dv&&/^c\d+$/.test(dv)){const x=CA[+dv.slice(1)],i=+dv.slice(1);if(x){const K=CK[x.kind]||CK.siempre;const ev=x.kind==="eventos"?act.filter(e=>evMonth(e)>=+x.from&&evMonth(e)<=+x.to):[];
    dr={kind:"plan",kl:K[0],col:K[1],title:x.title,rows:[["target","Qué buscamos",E(x.goal||"")],["why","Por qué",E(x.why||"")],["cal","Cuándo",+x.from===+x.to?E(cap(MES[+x.from])):E("De "+MES[+x.from]+" a "+MES[+x.to])],["chat","Canales",E(x.channels||"")],["coin","Presupuesto",x.kind==="eventos"?(evSum(P,x)?E(money(evSum(P,x),cur))+" · la suma de lo que se invierte en cada evento":""):+x.budget?E(money(x.budget,cur))+(+x.to>+x.from?" · "+E(money(Math.round(x.budget/(+x.to-+x.from+1)),cur))+" al mes":""):""],["pin","Eventos",ev.length?E(andJoin(ev.map(e=>e.name))):""]],
      acts:W?`<button class="pri" data-act="paEdit" data-k="campaign" data-i="${i}">Editar</button>`:""}}}
  else if(dv&&/^file:\d+$/.test(dv)){const i=+dv.slice(5),f=FL[i];if(f){const pv=S.paPrev&&S.paPrev.i===i?S.paPrev:null;
    const view=f.kind==="img"?`<img src="${E(f.url)}" alt="${E(f.name)}" style="width:100%;border-radius:14px">`:f.kind==="html"?(pv&&pv.html!=null?`<iframe class="pa-pv" sandbox="allow-scripts" srcdoc="${E(pv.html)}" title="${E(f.name)}"></iframe>`:pv&&pv.err?`<p>No se pudo abrir la vista previa.</p>`:`<p>Cargando la maqueta…</p>`):`<p>Ábrela en una pestaña nueva para verla.</p>`;
    dr={kind:"plan",kl:"Maqueta",col:"#ff8a3d",title:f.name,top:view,rows:[],acts:`<a href="${E(f.url)}" target="_blank" rel="noopener">${I("ext",16)} Abrir en pestaña nueva</a>${W?`<button data-act="paDelFile" data-i="${i}" style="color:#ff9a9a">Quitar</button>`:""}`}}}
  let html=drawer(dr);if(html&&/^file:/.test(dv||"")&&!S.paEd)html=html.replace('<aside class="pn"','<aside class="pn" style="width:min(760px,100%)"');
  return top+`<div class="pv">${draftNote}${objH}${goalsH}${pilH}${campH}${evH}${stH}${budH}${medH}</div>${html}${sheet}`;
}
/* la ficha de formulario no se cierra al tocar afuera sin querer: Cancelar o la X la cierran */
const _close=A.pvClose;A.pvClose=function(){if(S.paEd){S.paEd=null;S.paErr=null;render();return}return _close.apply(this,arguments)};
const _bg=A.pvBg;A.pvBg=function(b,e){if(S.paEd)return;return _bg.apply(this,arguments)};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.paEd){S.paEd=null;render()}},true);
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target&&e.target.matches&&e.target.matches("tr.rw[data-act]")){e.preventDefault();e.target.click()}});

/* Números e inversión: arriba, lo que el Plan 2027 ya tiene planeado con esa base, para que las dos páginas cuenten lo mismo */
if(typeof viewInvest==="function"){const _vi=viewInvest;viewInvest=function(c){const h=_vi(c);let P=null;try{P=savedP(c)}catch(e){}if(!P)return h;
  try{css();css2();const ls=lineAll(P),tot=ls.reduce((a,l)=>a+(+l.amount||0)*L(l.months).length,0),pau=ls.filter(l=>l.kind==="pauta").reduce((a,l)=>a+(+l.amount||0)*L(l.months).length,0),ev=ls.filter(l=>l.kind==="eventos"||l.kind==="gremiales").reduce((a,l)=>a+(+l.amount||0)*L(l.months).length,0);
    const cur=P.currency||"GTQ",FB=finBase(P),base=FB?FB.v:(+(P.money&&P.money.monthly)||0);const yr=+(P.year||2027);
    const card=`<div class="pv" style="margin-bottom:18px">${panel({t:"Lo que ya está en el Plan "+yr,ic:"coin",s:(base?`Con ${E(money(base,cur))} al mes hay ${E(money(base*12,cur))} para el año. `:"")+(tot?`El plan tiene ${E(money(tot,cur))}: `+(base?(tot>base*12?`${E(money(tot-base*12,cur))} más de lo que da la base.`:`quedan ${E(money(base*12-tot,cur))} sin asignar.`):""):"El plan todavía no tiene gastos."),r:`<button class="pa-ed" data-act="view" data-v="plan">${I("layers",15)} Ver el Plan ${yr}</button>`},
      mini([["Plan del año",tot?E(mk(tot,cur)):"—","eventos, campañas y material"],["Pauta",pau?E(mk(pau,cur)):"—","en olas, ver Estrategia de pauta"],["Eventos y gremiales",ev?E(mk(ev,cur)):"—",L(P.events).filter(e=>e.status!=="descartado").length+" eventos"]]))}</div>`;
    const k=h.indexOf("</section>");return k>=0?h.slice(0,k+10)+card+h.slice(k+10):card+h}catch(e){console.error("plananual invest",e);return h}}}

/* ---------------- conectar ---------------- */
const BW=X().wrap;
if(typeof viewPlan27==="function"){const o=viewPlan27;const fn=BW?(c=>BW("plan",plan)(c)):plan;
  viewPlan27=function(c){let h=null;try{h=fn(c)}catch(e){console.error("plananual",e)}return h==null?o(c):h}}
/* ---------------- una sola fuente para las otras páginas ----------------
   El plan guardado (no el borrador) manda: el Plan del mes y la Estrategia del trimestre muestran lo que el
   Plan 2027 tiene planeado gastar en ese mes o trimestre; Números e inversión muestra lo mismo. */
function savedP(c){const PX=X();if(!PX.p27Load)return null;const d=PX.p27Load(c).data;return d&&d.ver===2&&!d.draft?d:null}
function spendM(c,ym){const P=savedP(c);const m=/^(\d{4})-(\d{2})/.exec(String(ym||""));if(!P||!m||+m[1]!==+(P.year||2027))return null;const mi=+m[2]-1;
  return {v:lineAll(P).reduce((a,l)=>a+(L(l.months).map(Number).includes(mi)?+l.amount||0:0),0),cur:P.currency||"GTQ",pauta:lineAll(P).filter(l=>l.kind==="pauta").reduce((a,l)=>a+(L(l.months).map(Number).includes(mi)?+l.amount||0:0),0)}}
function spendQ(c,yr,q){let v=0,p=0,cur=null;for(let k=0;k<3;k++){const s=spendM(c,yr+"-"+String(q*3+k+1).padStart(2,"0"));if(!s)return null;v+=s.v;p+=s.pauta;cur=s.cur}return {v,cur,pauta:p}}
/* la base mensual del plan es la misma de Números e inversión cuando ahí ya hay facturación */
function finBase(P){try{if(typeof finOf!=="function"||typeof finCalc!=="function")return null;const f=finOf(),k=finCalc(f);if(!(k.budget>0))return null;
  const cur=P.currency||"GTQ",fx=f.currency===cur?1:f.currency==="GTQ"&&cur==="USD"?1/7.75:f.currency==="USD"&&cur==="GTQ"?7.75:1;return {v:Math.round(k.budget*fx),fcur:f.currency,conv:fx!==1}}catch(e){return null}}
window.PANUAL={spendM,spendQ,savedP,finBase,draftFrom,compat,planOf,getP,save,edDrawer,lineAll,evMonth,css2,canW,money,mk,ROLE,PLUS,PEN};
})();
