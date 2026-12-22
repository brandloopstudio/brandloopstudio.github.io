/* Marcas «Demo» y «Fija» (Lu, 22 dic).
   Demo: el reloj del servidor no corre nada para la marca (escucha, revisión de cada noche, oficina, plan, pauta,
   resúmenes); solo corre cuando la directora aprieta un botón. Fija: corre normal.
   Vive en modos/<cid> {demo:true|false}, un documento que solo la dirección lee y escribe, aparte de la pausa
   (la pausa frena también lo que se corre a mano). Sin documento = Fija.
   Este archivo agrega:
   1) en Usuarios y accesos, la lista de marcas con su interruptor Demo / Fija (estilo Métricas, logos sin caja);
   2) un botón «Correr ahora» solo para la dirección en Tendencias y en Gremios y eventos, que antes solo se
      corrían en automático. La marca nunca ve nada de esto. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof A==="undefined"||typeof viewAccess!=="function")return;
const adm=()=>typeof ofAdm==="function"?ofAdm():!!(V.user&&V.user.role==="admin");
const E=s=>esc(s==null?"":String(s));
const modoDe=cid=>{const m=(S.modos||{})[cid];return m&&m.demo===true?"demo":"fija"};

function loadModos(){if(!adm()||S.modosUnsub||!S.rawdb)return;S.modos=S.modos||{};
  try{S.modosUnsub=S.rawdb.collection("modos").onSnapshot(s=>{const o={};s.docs.forEach(d=>{o[d.id]=d.data()});S.modos=o;S.modosOk=true;render()},()=>{S.modosOk=true;render()})}catch(_){S.modosOk=true}}

function css(){if(document.getElementById("md-css"))return;const st=document.createElement("style");st.id="md-css";st.textContent=`
.md-pn{--ck:#07090d;--ckl:rgba(255,255,255,.08);--ckt:#eef0f4;--ckm:#8d94a1;--pa:#ff7a1a;position:relative;border-radius:30px;background:var(--ck);color:var(--ckt);padding:24px;overflow:hidden;isolation:isolate;box-shadow:0 24px 60px rgba(0,0,0,.2);margin-bottom:22px}
.md-pn::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(60% 50% at 100% 0%,color-mix(in srgb,var(--pa) 16%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px) 0 0/26px 100%}
.md-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px}
.md-hd h2{margin:0;font:700 22px/1.2 var(--display);letter-spacing:-.01em;color:#fff}
.md-hd p{margin:6px 0 0;font-size:14px;color:#a9afba;line-height:1.45;max-width:68ch}
.md-k{display:flex;gap:10px}
.md-k div{min-width:104px;padding:12px 16px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid var(--ckl);display:flex;flex-direction:column;gap:2px}
.md-k b{font:700 28px/1 var(--display);color:#fff;font-variant-numeric:tabular-nums}.md-k span{font-size:12.5px;color:var(--ckm)}
.md-k .fx b{color:#3ddc84}.md-k .dm b{color:#ffb37a}
.md-ls{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.md-r{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid var(--ckl);min-width:0}
.md-r.is-demo{border-color:color-mix(in srgb,var(--pa) 45%,var(--ckl))}
.md-lg{width:40px;height:40px;flex:none;display:grid;place-items:center}
.md-lg img{max-width:100%;max-height:30px;object-fit:contain}
.md-lg .ini{font:700 15px/1 var(--display);color:#fff}
.md-who{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.md-who b{font-size:14.5px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.md-who span{font-size:12px;color:var(--ckm)}
.md-sw{display:inline-grid;grid-template-columns:1fr 1fr;padding:3px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--ckl);flex:none}
.md-sw button{border:0;background:none;color:#c3c8d1;font:600 12.5px/1 var(--display,inherit);padding:8px 13px;border-radius:999px;cursor:pointer;transition:background .2s,color .2s}
.md-sw button[aria-pressed="true"].d{background:radial-gradient(circle at 50% 30%,#ff9a4d,#e85d0c 75%);color:#fff;box-shadow:0 6px 18px rgba(255,122,26,.4)}
.md-sw button[aria-pressed="true"].f{background:#3ddc84;color:#06210f}
.md-sw button:disabled{cursor:wait;opacity:.6}
.md-sw button:focus-visible{outline:2px solid #ffb37a;outline-offset:2px}
.md-ft{margin-top:14px;font-size:12.5px;color:var(--ckm)}
.md-run{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 16px;border-radius:18px;background:#07090d;color:#eef0f4;border:1px solid rgba(255,255,255,.08);margin-bottom:16px}
.md-run .t{flex:1;min-width:200px;display:flex;flex-direction:column;gap:2px}
.md-run .t b{font-size:14px;color:#fff}.md-run .t span{font-size:12.5px;color:#a9afba}
.md-run .tag{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#ffb37a}
.md-run button{border:0;border-radius:999px;padding:10px 18px;font:700 13.5px/1 var(--display,inherit);color:#fff;cursor:pointer;background:radial-gradient(circle at 50% 30%,#ff9a4d,#e85d0c 75%);box-shadow:0 8px 22px rgba(255,122,26,.35)}
.md-run button:disabled{opacity:.6;cursor:wait}
@media(max-width:560px){.md-k div{min-width:0;flex:1}.md-r{flex-wrap:wrap}}
`;document.head.appendChild(st)}

function logo(k){const lf=typeof logoFor==="function"?logoFor(k,true):null;
  return `<span class="md-lg" aria-hidden="true">${lf?`<img src="${E(lf.url)}" alt="" style="${lf.f?"filter:"+E(lf.f):""}">`:`<span class="ini">${E(typeof initials==="function"?initials(k):String(k.name||"?").slice(0,2))}</span>`}</span>`}

function panel(){if(!adm())return "";css();loadModos();
  const L=(S.clients||[]).slice().sort((a,b)=>String(a.name||"").localeCompare(String(b.name||""),"es"));
  const nD=L.filter(k=>modoDe(k.id)==="demo").length,nF=L.length-nD;
  return `<section class="md-pn" aria-labelledby="md-h"><div class="md-hd"><div><h2 id="md-h">Marcas demo y fijas</h2><p>En <b>Fija</b> todo corre solo: escucha, revisión de cada noche, plan, oficina y resúmenes. En <b>Demo</b> no corre nada en automático y no se gasta en APIs; solo corre cuando tú aprietas un botón dentro de la marca. La marca no ve este ajuste.</p></div>
   <div class="md-k"><div class="fx"><b>${nF}</b><span>Fijas</span></div><div class="dm"><b>${nD}</b><span>Demo</span></div></div></div>
   <div class="md-ls">${L.map(k=>{const m=modoDe(k.id),busy=S.modoBusy===k.id,x=(S.modos||{})[k.id]||{};
     return `<div class="md-r ${m==="demo"?"is-demo":""}">${logo(k)}<span class="md-who"><b>${E(k.name)}</b><span>${busy?"Guardando…":m==="demo"?"Solo corre cuando tú lo pides":"Corre en automático"}${x.at&&!busy?" · "+E(fmtTs(x.at)):""}</span></span>
      <span class="md-sw" role="group" aria-label="Modo de ${E(k.name)}"><button class="d" data-act="modoSet" data-id="${E(k.id)}" data-v="demo" aria-pressed="${m==="demo"}" ${busy?"disabled":""}>Demo</button><button class="f" data-act="modoSet" data-id="${E(k.id)}" data-v="fija" aria-pressed="${m==="fija"}" ${busy?"disabled":""}>Fija</button></span></div>`}).join("")}</div>
   <p class="md-ft">Una marca en pausa no corre ni a mano; una marca demo sí corre cuando la directora aprieta «Buscar ahora», «Medir», «Analizar ahora» o «Correr ahora».</p></section>`}

A.modoSet=async b=>{if(!adm())return;const cid=b.dataset.id,demo=b.dataset.v==="demo";if(!cid||modoDe(cid)===(demo?"demo":"fija"))return;
  const next={demo,at:Date.now(),by:(V.user&&V.user.uname)||""};S.modoBusy=cid;render();
  try{await S.rawdb.doc("modos/"+cid).set(next);S.modos={...(S.modos||{}),[cid]:next};toast(demo?"Marca en modo demo":"Marca fija: corre en automático")}
  catch(_){toast("No se pudo guardar. Intenta de nuevo.")}finally{S.modoBusy=null;render()}};

const _acc=viewAccess;
viewAccess=function(c){const h=_acc(c);if(!adm())return h;const p=panel();
  const i=h.indexOf("</section>");return i<0?p+h:h.slice(0,i+10)+p+h.slice(i+10)};

/* «Correr ahora»: solo la dirección; corre esta marca aunque sea demo (no si está en pausa) */
const RUN={research:["Tendencias, competencia y eventos","La investigación de la marca, la misma que corre sola cada semana en las marcas fijas."],
  associations:["Gremios y asociaciones","Revisa qué gremios le convienen a la marca y actualiza la lista."]};
function runBar(c,run){if(!adm()||!c||!window.BL_FN)return "";css();
  const busy=S.mdRun===c.id+":"+run;const r=RUN[run];
  return `<div class="md-run" role="region" aria-label="Correr a mano"><span class="t"><span class="tag">Solo dirección${modoDe(c.id)==="demo"?" · Marca demo":""}</span><b>${E(r[0])}</b><span>${busy?"Corriendo… puede tardar un par de minutos.":E(r[1])}</span></span><button data-act="mdRun" data-v="${run}" ${busy||S.mdRun?"disabled":""}>${busy?"Corriendo…":"Correr ahora"}</button></div>`}
A.mdRun=async b=>{const c=typeof client==="function"?client():null;if(!adm()||!c||S.mdRun)return;const run=b.dataset.v==="associations"?"associations":"research";
  if(typeof pausaDe==="function"&&pausaDe(c.id)){toast(typeof pauseMsg==="function"?pauseMsg():"Marca en pausa");return}
  S.mdRun=c.id+":"+run;render();
  try{await window.BL_FN("bl-agent",{cid:c.id,run});toast(run==="associations"?"Gremios actualizados":"Investigación lista")}
  catch(_){toast("No se pudo correr ahora. Intenta de nuevo en unos minutos.")}finally{S.mdRun=null;render()}};

try{if(typeof SPEND_ACTS!=="undefined")SPEND_ACTS.add("mdRun")}catch(_){}
if(typeof viewTrends==="function"){const _t=viewTrends;viewTrends=function(c){return runBar(c,"research")+_t(c)}}
if(typeof viewEvents==="function"){const _e=viewEvents;viewEvents=function(c){return runBar(c,"associations")+_e(c)}}
})();
