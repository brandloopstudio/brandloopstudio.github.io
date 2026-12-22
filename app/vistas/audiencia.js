/* Audiencia (Plan y estrategia → Audiencia)
   Ordenada con el lenguaje de «Métricas por red»: tarjetas oscuras con cuadrícula fina y brillo naranja.
   - Arriba, un tablero con el resumen del mercado y tres cifras (segmentos, clientes actuales, futuros clientes) que se abren.
   - Debajo, una fila con las buyer personas: se elige una y todo lo de abajo es de esa persona.
   - A la izquierda su ficha (iniciales en un círculo con el color de la marca, datos separados, qué quiere, qué le duele y objeciones);
     a la derecha SU historia, la del segmento de esa misma persona, paso a paso. Nunca se mezcla con otra persona.
   Solo usa lo que la marca ya tiene guardado en el análisis de audiencia (clients/{id}/docs/audience); no se inventa nada.
   Sin fotos de personas: se veían pixeladas, así que cada persona lleva sus iniciales (pedido de Lu, 22 dic 2026).
   Usa globales de app/index.html: S, A, esc, render, ic, loopSvg, emptyBox, errLine, fmtTs, chVar, logoFor, blCopy, toast. */
(function(){
"use strict";
const E=s=>esc(s==null?"":String(s));
const L=x=>Array.isArray(x)?x:[];
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const inits=n=>String(n||"?").replace(/^(dra?\.|ing\.|lic\.)\s*/i,"").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
/* dos textos hablan del mismo nicho si comparten una palabra con peso (más de 3 letras) */
const STOP=new Set(["para","de","del","las","los","con","que","una","uno","por","sus","the","and","empresas","clientes","cliente"]);
const words=s=>norm(s).split(" ").filter(w=>w.length>3&&!STOP.has(w));
function same(a,b){const A=norm(a),B=norm(b);if(!A||!B)return false;if(A.includes(B)||B.includes(A))return true;const wb=new Set(words(b));return words(a).some(w=>wb.has(w))}
const P=(d)=>`<svg class="aud-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
  expand:P('<path d="M14 4h6v6"/><path d="M20 4l-7 7"/><path d="M10 20H4v-6"/><path d="M4 20l7-7"/>'),
  next:P('<path d="M9 6l6 6-6 6"/>'),
  prev:P('<path d="M15 6l-6 6 6 6"/>'),
  refresh:P('<path d="M20 11a8 8 0 0 0-14.5-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.6L20 16"/><path d="M20 20v-4h-4"/>'),
  pen:P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  copy:P('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),
  tag:P('<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>'),
  building:P('<rect x="4" y="3" width="11" height="18" rx="1.5"/><path d="M15 9h4a1 1 0 0 1 1 1v11"/><path d="M8 7h3M8 11h3M8 15h3"/>'),
  chat:P('<path d="M4 5h16v11H9l-5 4z"/>'),
  bolt:P('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'),
  quote:P('<path d="M7 7h4v4c0 3-1.5 5-4 6"/><path d="M14 7h4v4c0 3-1.5 5-4 6"/>'),
  flag:P('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
  storm:P('<path d="M7 17a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 9.5 4 4 0 0 1 18 17z"/><path d="M12 13l-2 4h3l-2 4"/>'),
  user:P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  compass:P('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  steps:P('<path d="M4 18h5v-5h5V8h6"/><circle cx="20" cy="8" r="1.4"/>'),
  trophy:P('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 21h8M9 17h6"/>'),
  spark:P('<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>')
};

I.chev=P('<path d="M6 9l6 6 6-6"/>');
function logoHTML(c,dark){let lg=null;try{lg=logoFor(c,!!dark)}catch(e){}
  return lg?`<img class="aud-logo" src="${E(lg.url)}" alt="${E(c.name)}" style="${lg.f?"filter:"+E(lg.f):""}">`:`<b class="aud-logo-t">${E(inits(c.name))}</b>`}
const hex=c=>/^#[0-9a-f]{6}$/i.test(String(c||""))?c:"#ff7a1a";
/* color de cada persona: el color de la marca, y para las demás el mismo color mezclado con tonos que combinan */
const MIX=["","#7c6cff","#2fb8ff","#43cf8c","#f2b841","#ff5f8a"];
const tone=(c,i)=>{const b=hex(c.color);const m=MIX[i%MIX.length];return m?`color-mix(in srgb,${b} 45%,${m})`:b};
const avt=(c,p,i,cls)=>`<span class="aud-avt ${cls||""}" style="--av:${tone(c,i)}" aria-hidden="true">${E(inits(p.name))}</span>`;
const clamp=(i,n)=>n?((i%n)+n)%n:0;

/* nicho → actual, futuro o segmento del mercado */
function kindOf(d,niche){if(L(d.current).some(x=>same(x.name,niche)))return ["cur","Cliente actual"];
  if(L(d.future).some(x=>same(x.name,niche)))return ["fut","Futuro cliente"];return ["seg","Segmento"]}
/* nivel socioeconómico: solo el que marcó la IA */
const STRATA={ab:"Alto (AB)",cm:"Medio alto (C+)",c:"Medio (C)",de:"Popular (D/E)"};
const lvOf=x=>{const v=String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\s_.]/g,"");
  if(/^(ab|a\/b|a|alto|alta|nivelalto)$/.test(v))return "ab";if(/^(cm|c\+|medioalto|mediaalta)$/.test(v))return "cm";
  if(/^(c|c-|medio|media|mediotipico|mediobajo|mediabaja)$/.test(v))return "c";if(/^(de|d\/e|d|d\+|e|popular|bajo|baja)$/.test(v))return "de";return ""};

/* cada persona va con su propia historia (la de su segmento); las historias sin persona quedan al final como su propio elemento */
function pairs(d){const ps=L(d.personas),st=L(d.stories).filter(s=>s&&(s.niche||s.hook)),used=new Set();
  const out=ps.map((p,i)=>{let k=st.findIndex((s,j)=>!used.has(j)&&same(p.segment,s.niche));
    if(k<0)k=st.findIndex((s,j)=>!used.has(j)&&(same(p.company,s.niche)||(s.hero&&norm(s.hero).includes(norm(p.name)))));
    if(k<0)k=st.findIndex(s=>same(p.segment,s.niche));
    if(k>=0)used.add(k);return {p,i,s:k>=0?st[k]:null}});
  st.forEach((s,j)=>{if(!used.has(j))out.push({p:null,i:out.length,s})});
  return out}

/* ---------- tablero de arriba: el mercado y tres cifras que se abren ---------- */
function hero(c,d,n){const m=d.market||{};
  const G=[["seg","Segmentos del mercado",L(m.segments),"#ffb057"],["cur","Clientes actuales",L(d.current),"#43cf8c"],["fut","Futuros clientes",L(d.future),"#2fb8ff"]];
  const open=G.find(g=>g[0]===S.auG);
  return `<section class="aud-card aud-hero aud-in">
   <div class="aud-hh"><div class="aud-hm"><span class="aud-ey">Mercado de ${E(c.name)} · actualizado ${E(fmtTs(d.updatedAt))}</span>
     ${m.summary?`<p class="aud-lead">${E(m.summary)}</p>`:`<p class="aud-lead">Así se reparte el mercado de ${E(c.name)}.</p>`}</div>
    <div class="aud-big"><b>${n}</b><span>buyer ${n===1?"persona":"personas"}</span></div></div>
   <div class="aud-tiles">${G.map(([k,t,list,col])=>`<button class="aud-tile${S.auG===k?" on":""}" style="--t:${col}" data-act="auG" data-v="${k}" aria-expanded="${S.auG===k}">
     <span class="aud-tl"><i></i>${t}</span><b>${list.length}</b><span class="aud-tu">${list.length?E(list.slice(0,2).map(x=>x.name).join(" · ")):"Sin datos"}</span><span class="aud-tc">${I.chev}</span></button>`).join("")}</div>
   ${open?`<div class="aud-open aud-in" style="--t:${open[3]}">${open[2].length?open[2].map(x=>`<div class="aud-oi"><b>${E(x.name)}</b>${x.description?`<p>${E(x.description)}</p>`:""}${x.approach?`<p class="aud-how"><span>Cómo llegarle</span>${E(x.approach)}</p>`:""}</div>`).join(""):`<p class="aud-muted">Sin datos.</p>`}</div>`:""}
  </section>`}

/* ---------- fila para elegir persona ---------- */
function picker(c,items,k){if(items.length<2)return "";
  return `<nav class="aud-pick aud-in" aria-label="Buyer personas">${items.map((x,j)=>`<button class="aud-pk${j===k?" on":""}" data-act="auP" data-to="${j}" aria-pressed="${j===k}">
    ${x.p?avt(c,x.p,x.i,"sm"):`<span class="aud-avt sm aud-avi" aria-hidden="true">${I.flag}</span>`}
    <span class="aud-pkt"><b>${E(x.p?x.p.name:(x.s.niche||"Historia"))}</b><span>${E(x.p?(x.p.role||x.p.segment||""):"Historia sin persona")}</span></span></button>`).join("")}</nav>`}

/* ---------- ficha de la persona ---------- */
function personaCard(c,x,k,n){const p=x.p;
  const K=[["goals","Quiere lograr","#ff7a1a"],["pains","Le duele","#ff5f8a"],["objections","Objeciones","#2fb8ff"]];
  const t=K.find(y=>y[0]===S.auK)||K[0];const list=L(p[t[0]]);const lv=lvOf(p.stratum);
  const facts=[p.segment?["tag","Segmento",E(p.segment)]:null,lv?["user","Nivel socioeconómico",STRATA[lv]]:null].filter(Boolean);
  return `<article class="aud-card aud-pc aud-in">
   <div class="aud-id">${avt(c,p,x.i,"big")}<div class="aud-idt"><span class="aud-ey">Buyer persona ${k+1} de ${n}</span><h2>${E(p.name)}</h2><p>${E(p.role||"")}${p.company?`<span> · ${E(p.company)}</span>`:""}</p></div>
    <div class="aud-acts"><button class="aud-rb" data-act="ask" data-q="${E("Escribe 3 posts para "+p.name+" ("+(p.role||"")+"), usando sus dolores y objeciones.")}" title="Crear contenido para ${E(p.name)}" aria-label="Crear contenido para ${E(p.name)}">${I.pen}</button>
     ${n>1?`<button class="aud-rb" data-act="auP" data-v="-1" aria-label="Persona anterior">${I.prev}</button><button class="aud-rb" data-act="auP" data-v="1" aria-label="Siguiente persona">${I.next}</button>`:""}</div></div>
   ${p.quote?`<blockquote class="aud-q">${I.quote}<span>${E(p.quote)}</span></blockquote>`:""}
   ${facts.length?`<div class="aud-facts">${facts.map(f=>`<div class="aud-fact"><span class="aud-fl">${I[f[0]]}${f[1]}</span><b>${f[2]}</b></div>`).join("")}</div>`:""}
   ${p.trigger?`<div class="aud-fact aud-trig"><span class="aud-fl">${I.bolt}Qué lo hace comprar</span><b>${E(p.trigger)}</b></div>`:""}
   ${L(p.channels).length?`<div class="aud-chs"><span class="aud-fl">${I.chat}Dónde se informa</span><div>${L(p.channels).map(ch=>`<span class="aud-ch" style="${chVar(ch)}"><i></i>${E(ch)}</span>`).join("")}</div></div>`:""}
   <div class="aud-stats" role="tablist" aria-label="Qué piensa ${E(p.name)}">${K.map(([key,lab,col])=>`<button role="tab" class="aud-st${t[0]===key?" on":""}" style="--t:${col}" data-act="auK" data-v="${key}" aria-selected="${t[0]===key}"><span>${lab}</span><b>${L(p[key]).length}</b></button>`).join("")}</div>
   <div class="aud-list" role="tabpanel" style="--t:${t[2]}">${list.length?`<ol>${list.map((y,i)=>`<li><span class="aud-n">${i+1}</span><span>${E(y)}</span></li>`).join("")}</ol>`:`<p class="aud-muted">Sin datos en este punto.</p>`}</div>
  </article>`}

/* ---------- la historia de esa misma persona ---------- */
function story(c,d,x){const s=x.s,p=x.p;const ai=S.sample&&!S.sampleOff&&S.canWrite;
  if(!s)return `<aside class="aud-card aud-story aud-in"><span class="aud-ey">Su historia</span><h2>${E(p.segment||p.name)}</h2><p class="aud-muted aud-none">Todavía no hay historia para este segmento. Al actualizar con IA se arma.</p></aside>`;
  const [kk,kl]=kindOf(d,s.niche);
  const step=(ic,lab,txt,av)=>txt?`<li class="aud-sp">${av||`<span class="aud-spi">${I[ic]}</span>`}<div class="aud-spb"><span class="aud-spl">${lab}</span><p>${E(txt)}</p></div><button class="aud-rb aud-rb-s" data-act="auCopy" data-t="${E(txt)}" title="Copiar" aria-label="Copiar ${lab}">${I.copy}</button></li>`:"";
  const heroAv=p?avt(c,p,x.i,"sp"):"";
  return `<aside class="aud-card aud-story aud-in" aria-label="Historia de ${E(s.niche)}">
   <div class="aud-sh"><div><span class="aud-ey">${p?"Historia de "+E(p.name.split(" ")[0]):"Historia"}</span><h2>${E(s.niche)}</h2></div><span class="aud-kind ${kk}"><i></i>${kl}</span></div>
   ${s.hook?`<div class="aud-hook"><span class="aud-spl">${I.flag}Gancho</span><p>${E(s.hook)}</p></div>`:""}
   <ol class="aud-steps">
    ${step("storm","El problema",s.villain)}
    ${step("user",p?"El héroe: "+E(p.name):"El héroe",s.hero,heroAv)}
    ${step("compass","La guía: "+E(c.name),s.guide,`<span class="aud-spi aud-spl-logo">${logoHTML(c,true)}</span>`)}
    ${step("steps","El plan",s.plan)}
    ${step("trophy","El final feliz",s.success)}
   </ol>
   ${s.message?`<div class="aud-msg"><div><span class="aud-spl">${I.quote}Mensaje clave</span><p>${E(s.message)}</p></div><button class="aud-rb aud-rb-s" data-act="auCopy" data-t="${E(s.message)}" title="Copiar mensaje" aria-label="Copiar mensaje clave">${I.copy}</button></div>`:""}
   <button class="aud-cta" data-act="storyPost" data-q="${E((s.hook||"")+". "+(s.message||""))}" ${ai?"":"disabled"}>${I.spark} Convertir en carrusel</button>
  </aside>`}

viewAudience=function(c){
  const d=S.audience;const g=S.audRun||{};const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const items=d?pairs(d):[];const n=items.length;const k=clamp(S.auP||0,n);const np=d?L(d.personas).length:0;
  const first=S.auSeen!==c.id;S.auSeen=c.id;const sk=c.id+":"+k;const anim=first||S.auSk!==sk;S.auSk=sk;
  const cls="aud"+(anim?" aud-anim":"");
  const head=`<section class="greet aud-head">
    <div class="hello aud-hl"><h1>Audiencia</h1><p class="aud-sub">Quiénes le compran a ${E(c.name)} y la historia que le contamos a cada uno.</p></div>
    <button class="aud-ai" data-act="genAud" ${ai&&!g.running?"":"disabled"}>${I.spark} ${d?"Actualizar con IA":"Generar con IA"}</button></section>`;
  const top=`${S.canWrite?`<form class="aud-ctx" data-form="audCtx"><label for="au-ctx">Lo que sabes de tus clientes</label><input type="text" id="au-ctx" data-draft="au-ctx-${E(c.id)}" value="${E(c.audCtx||"")}" placeholder="Ej. hoy nos compran desarrolladoras medianas; queremos llegar a inmobiliarias del interior"><button class="aud-save">Guardar</button></form>`:""}
   ${g.running?`<div class="thinkrow thinking">${loopSvg()} Analizando el mercado y armando las personas… <button class="btn sm" data-act="stopAud">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  if(!d)return `${head}<div class="${cls}">${top}${emptyBox("Aún no hay análisis de audiencia","Genéralo con IA a partir del perfil de marca, las tendencias y la competencia.")}</div>`;
  const x=items[k];
  const body=!x?`<div class="aud-card">${emptyBox("Sin buyer personas todavía","Al actualizar con IA se arman las personas y su historia.")}</div>`
   :`<div class="aud-grid" data-k="${k}">${x.p?personaCard(c,x,k,n):""}${story(c,d,x)}</div>`;
  return `${head}<div class="${cls}">${top}${hero(c,d,np)}
   ${n?`<div class="aud-sec"><h2>Buyer personas</h2><span>Elige una: su ficha y su historia van juntas.</span></div>`:""}
   ${picker(c,items,k)}${body}
   <p class="aud-note">Actualizado el ${E(fmtTs(d.updatedAt))}. Es una propuesta de trabajo: valídala con datos reales de ventas.</p></div>`;
};

/* respeta el selector de estrategia por producto o línea (vistas/plan.js) */
if(window.BLP&&typeof window.BLP.wrap==="function")viewAudience=window.BLP.wrap("audience",viewAudience);

const count=()=>S.audience?pairs(S.audience).length:0;
A.auP=b=>{const n=count();if(!n)return;S.auP=b.dataset.to!=null?+b.dataset.to:clamp((S.auP||0)+(+b.dataset.v||1),n);S.auK="goals";render()};
A.auK=b=>{S.auK=b.dataset.v;render()};
A.auG=b=>{S.auG=S.auG===b.dataset.v?null:b.dataset.v;render()};
A.auS=b=>{S.auP=+b.dataset.v||0;render()};
A.auCopy=b=>{try{blCopy(b.dataset.t).then(()=>toast("Copiado")).catch(()=>toast("No se pudo copiar."))}catch(e){}};

document.getElementById("aud-css")?.remove();
document.head.insertAdjacentHTML("beforeend",`<style id="aud-css">
.aud{display:flex;flex-direction:column;gap:18px}
.aud-i{width:18px;height:18px;flex:none}
.aud-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:4px 4px 0}
.aud-hl h1{font-size:clamp(30px,3.4vw,40px);font-weight:600;letter-spacing:-.02em;line-height:1.05}
.aud-sub{color:var(--muted);font-size:14.5px;margin-top:6px}
.aud-ai{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font-weight:600;font-size:14px;cursor:pointer;box-shadow:var(--shadow);transition:transform .2s,border-color .2s}
.aud-ai:hover:not(:disabled){border-color:var(--fg);transform:translateY(-1px)}
.aud-ai:disabled{opacity:.5;cursor:not-allowed}
.aud-ctx{display:flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:6px 6px 6px 20px;max-width:760px}
.aud-ctx label{font-size:13px;font-weight:600;white-space:nowrap;color:var(--muted)}
.aud-ctx input{flex:1;min-width:0;border:0;background:transparent;outline:0;font-size:14px;padding:8px 4px;color:var(--fg)}
.aud-save{min-height:38px;padding:0 16px;border-radius:999px;border:0;background:var(--ink);color:var(--on-ink);font-weight:600;cursor:pointer}
/* tarjetas oscuras como «Métricas por red», en claro y en oscuro */
.aud-card{position:relative;isolation:isolate;overflow:hidden;min-width:0;background:#07090d;color:#eef0f4;border:1px solid rgba(255,255,255,.06);border-radius:26px;padding:24px 26px;box-shadow:0 20px 50px -24px rgba(0,0,0,.55);
 --fg:#eef0f4;--muted:#8d94a1;--line:rgba(255,255,255,.08);--inner:rgba(255,255,255,.045);--panel:rgba(255,255,255,.04);color-scheme:dark}
.aud-card::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(55% 80% at 100% 0%,rgba(255,122,26,.15),transparent 70%),linear-gradient(rgba(255,255,255,.026) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.026) 1px,transparent 1px) 0 0/26px 100%}
.aud-card h2{font:600 22px/1.2 var(--display);letter-spacing:-.02em;color:#fff;margin:4px 0 0}
.aud-ey{display:block;font:600 12px/1.2 var(--body);letter-spacing:.06em;text-transform:uppercase;color:#ffa65a}
.aud-muted{color:#8d94a1;font-size:14px;margin:0}
.aud-rb{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#eef0f4;cursor:pointer;flex:none;transition:background .2s,transform .2s}
button.aud-rb:hover{background:rgba(255,255,255,.12);transform:translateY(-1px)}
.aud-rb-s{width:34px;height:34px}.aud-rb-s .aud-i{width:15px;height:15px}
.aud-acts{display:flex;gap:8px;flex:none}
/* tablero de arriba */
.aud-hh{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.aud-hm{min-width:0;display:flex;flex-direction:column;gap:10px}
.aud-lead{margin:0;font:500 clamp(17px,1.6vw,21px)/1.4 var(--display);letter-spacing:-.01em;color:#fff;max-width:68ch;text-wrap:pretty}
.aud-big{flex:none;text-align:right;display:flex;flex-direction:column;align-items:flex-end}
.aud-big b{font:700 54px/1 var(--display);letter-spacing:-.03em;color:#fff;text-shadow:0 0 26px rgba(255,122,26,.55)}
.aud-big span{font-size:13px;color:#8d94a1;margin-top:4px}
.aud-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:20px}
.aud-tile{position:relative;text-align:left;display:flex;flex-direction:column;gap:6px;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);color:#eef0f4;cursor:pointer;font:inherit;min-height:44px;transition:border-color .2s,background .2s}
.aud-tile:hover{background:rgba(255,255,255,.07)}
.aud-tile.on{border-color:color-mix(in srgb,var(--t) 60%,transparent);box-shadow:0 0 24px -8px var(--t)}
.aud-tl{display:flex;align-items:center;gap:8px;font-size:13px;color:#8d94a1}
.aud-tl i{width:9px;height:9px;border-radius:50%;background:var(--t);box-shadow:0 0 8px var(--t)}
.aud-tile b{font:700 32px/1 var(--display);color:#fff;letter-spacing:-.02em}
.aud-tu{font-size:13px;color:#8d94a1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:24px}
.aud-tc{position:absolute;right:14px;bottom:14px;color:#8d94a1;transition:transform .25s}
.aud-tile.on .aud-tc{transform:rotate(180deg);color:#fff}
.aud-open{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px;margin-top:12px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)}
.aud-oi{padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.035);border-left:3px solid var(--t)}
.aud-oi b{display:block;color:#fff;font-size:15px;margin-bottom:6px}
.aud-oi p{margin:0;font-size:13.5px;line-height:1.5;color:rgba(238,240,244,.8)}
.aud-how{margin-top:8px!important}.aud-how span{display:block;font-size:11.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--t);margin-bottom:2px}
/* elegir persona */
.aud-sec{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;padding:6px 4px 0}
.aud-sec h2{font:600 20px/1.2 var(--display);letter-spacing:-.015em}
.aud-sec span{color:var(--muted);font-size:14px}
.aud-pick{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none}
.aud-pick::-webkit-scrollbar{display:none}
.aud-pk{display:flex;align-items:center;gap:10px;flex:none;min-height:56px;padding:8px 16px 8px 8px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--fg);cursor:pointer;font:inherit;text-align:left;transition:border-color .2s,box-shadow .2s,transform .2s}
.aud-pk:hover{transform:translateY(-1px)}
.aud-pk.on{border-color:#ff7a1a;box-shadow:0 0 0 1px #ff7a1a inset,0 8px 24px -12px rgba(255,122,26,.6)}
.aud-pkt{display:flex;flex-direction:column;min-width:0;max-width:200px}
.aud-pkt b{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aud-pkt span{font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* iniciales en un círculo con el color de la marca */
.aud-avt{display:inline-grid;place-items:center;flex:none;border-radius:50%;color:#fff;font:600 15px/1 var(--display);letter-spacing:.02em;background:radial-gradient(120% 120% at 25% 15%,color-mix(in srgb,var(--av) 55%,#fff),var(--av) 55%,color-mix(in srgb,var(--av) 70%,#000));box-shadow:0 6px 18px -8px var(--av),inset 0 1px 0 rgba(255,255,255,.35);width:44px;height:44px}
.aud-avt.sm{width:40px;height:40px;font-size:14px}
.aud-avt.sp{width:40px;height:40px;font-size:13px}
.aud-avt.big{width:84px;height:84px;font-size:30px;box-shadow:0 0 0 4px rgba(255,255,255,.06),0 0 34px -6px var(--av),inset 0 1px 0 rgba(255,255,255,.35)}
.aud-avi{background:var(--inner);color:var(--muted);box-shadow:none}
/* ficha y su historia, una al lado de la otra */
.aud-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;align-items:start}
.aud-grid>.aud-story:only-child{grid-column:1/-1}
.aud-pc,.aud-story{display:flex;flex-direction:column;gap:16px}
.aud-id{display:flex;align-items:center;gap:18px}
.aud-idt{flex:1;min-width:0}
.aud-idt p{margin:6px 0 0;font-size:14.5px;color:#fff;font-weight:500}.aud-idt p span{color:#8d94a1;font-weight:400}
.aud-q{position:relative;margin:0;padding:16px 18px 16px 48px;border-radius:18px;background:rgba(255,122,26,.08);border:1px solid rgba(255,122,26,.18);font:italic 400 15.5px/1.5 var(--body);color:#fff}
.aud-q .aud-i{position:absolute;left:16px;top:16px;color:#ff9a4d}
.aud-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.aud-fact{display:flex;flex-direction:column;gap:6px;padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);min-width:0}
.aud-fact b{font-size:14.5px;font-weight:500;line-height:1.45;color:#fff}
.aud-fl{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#8d94a1}
.aud-fl .aud-i{width:15px;height:15px;color:#ffa65a}
.aud-chs{display:flex;flex-direction:column;gap:10px}
.aud-chs>div{display:flex;flex-wrap:wrap;gap:8px}
.aud-ch{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);font-size:13px;color:#eef0f4;line-height:1.3}
.aud-ch i{width:7px;height:7px;border-radius:50%;flex:none;background:var(--chc,#ff7a1a)}
.aud-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:6px;border-radius:18px;background:rgba(255,255,255,.035)}
.aud-st{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px 14px;border-radius:13px;border:0;background:none;color:#8d94a1;cursor:pointer;font:inherit;min-height:44px;transition:background .2s,color .2s}
.aud-st span{font-size:13px;font-weight:600}
.aud-st b{font:700 26px/1 var(--display);color:#fff}
.aud-st.on{background:rgba(255,255,255,.07);color:#fff;box-shadow:inset 0 -3px 0 var(--t)}
.aud-list ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.aud-list li{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.035);font-size:14.5px;line-height:1.5;color:#eef0f4}
.aud-n{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 12px var(--display);color:#0b0c10;background:var(--t);box-shadow:0 0 10px -2px var(--t)}
/* historia */
.aud-sh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.aud-kind{flex:none;display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;font-size:12.5px;font-weight:600;background:rgba(255,255,255,.06);color:#eef0f4}
.aud-kind i{width:8px;height:8px;border-radius:50%;background:#ffb057}.aud-kind.cur i{background:#43cf8c}.aud-kind.fut i{background:#2fb8ff}
.aud-hook{padding:18px;border-radius:18px;background:linear-gradient(135deg,rgba(255,122,26,.2),rgba(255,122,26,.05));border:1px solid rgba(255,122,26,.25)}
.aud-hook p{margin:8px 0 0;font:600 18px/1.4 var(--display);letter-spacing:-.01em;color:#fff;text-wrap:pretty}
.aud-spl{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#ffa65a}
.aud-spl .aud-i{width:15px;height:15px}
.aud-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:0;position:relative}
.aud-sp{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:14px;align-items:flex-start;padding:12px 0}
.aud-sp:not(:last-child)::after{content:"";position:absolute;left:19.5px;top:56px;bottom:-8px;width:1px;background:linear-gradient(rgba(255,122,26,.5),rgba(255,255,255,.06))}
.aud-spi{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);color:#ffa65a;overflow:hidden}
.aud-spl-logo .aud-logo{max-width:26px;max-height:22px;object-fit:contain}.aud-spl-logo .aud-logo-t{font-size:12px;color:#fff}
.aud-spb{min-width:0}
.aud-spb .aud-spl{color:#8d94a1}
.aud-spb p{margin:4px 0 0;font-size:14.5px;line-height:1.5;color:#eef0f4}
.aud-msg{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
.aud-msg p{margin:6px 0 0;font:600 16px/1.4 var(--display);color:#fff}
.aud-cta{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 20px;border-radius:999px;border:0;background:linear-gradient(135deg,#ffb057,#ff6a00);color:#1b0d04;font-weight:700;font-size:14px;cursor:pointer;box-shadow:0 10px 26px -12px rgba(255,122,26,.8)}
.aud-cta:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}
.aud-none{padding:8px 0}
.aud-note{color:var(--muted);font-size:12.5px;margin:0;padding:0 4px}
/* entrada suave solo al abrir o al cambiar de persona */
.aud-anim .aud-in{animation:audUp .5s cubic-bezier(.22,1,.36,1) both}
.aud-anim .aud-grid>.aud-in:nth-child(2){animation-delay:.06s}
@keyframes audUp{from{opacity:0;transform:translateY(10px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.aud-anim .aud-in{animation:none}}
@media (max-width:1100px){.aud-grid{grid-template-columns:minmax(0,1fr)}}
@media (max-width:700px){
 .aud-card{padding:18px;border-radius:20px}
 .aud-hh{flex-direction:column;gap:12px}.aud-big{align-items:flex-start;text-align:left;flex-direction:row;align-items:baseline;gap:8px}.aud-big b{font-size:40px}
 .aud-tiles{grid-template-columns:1fr}
 .aud-ctx{border-radius:18px;flex-wrap:wrap;padding:10px 12px}.aud-ctx label{width:100%}
 .aud-id{flex-wrap:wrap}.aud-avt.big{width:64px;height:64px;font-size:23px}
 .aud-acts{width:100%}
 .aud-stats{gap:4px}.aud-st{padding:10px}.aud-st b{font-size:22px}.aud-st span{font-size:12px}
 .aud-sp{grid-template-columns:36px minmax(0,1fr)}.aud-sp .aud-rb{display:none}
 .aud-spi,.aud-avt.sp{width:36px;height:36px}.aud-sp:not(:last-child)::after{left:17.5px;top:52px}
}
</style>`);
})();
