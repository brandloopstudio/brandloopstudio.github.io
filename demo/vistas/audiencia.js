/* Audiencia (Plan y estrategia → Audiencia)
   El look claro del pin de Lu (tarjetas blancas, fichas pastel, la historia como línea de tiempo a la derecha), ordenado:
   - una fila con las buyer personas; se elige una y todo lo de abajo es de esa persona;
   - a la izquierda su ficha (iniciales en un cuadro con el color de la marca, datos en dos columnas, qué quiere, qué le duele
     y objeciones) y debajo «Mercado y clientes» en tres fichas pastel;
   - a la derecha SU historia (la del segmento de esa misma persona) paso a paso. Nunca se mezcla con otra persona.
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
    let shared=false;if(k<0){k=st.findIndex(s=>same(p.segment,s.niche)||same(p.company,s.niche));shared=k>=0}
    if(k>=0)used.add(k);return {p,i,s:k>=0?st[k]:null,shared}});
  /* si a una persona no le encontramos historia por su segmento, toma una que quedó libre: así nunca sale vacía */
  const free=st.filter((s,j)=>!used.has(j));out.forEach(x=>{if(!x.s&&free.length)x.s=free.shift()});
  out.forEach(x=>{if(!x.s&&st.length){x.s=st[x.i%st.length];x.shared=true}});
  free.forEach(s=>out.push({p:null,i:out.length,s}));
  return out}

/* tonos del pin; en oscuro se apagan un poco pero conservan el texto oscuro */
const TONE={lime:"#d7ef8b",teal:"#8fd4cb",pink:"#f3b3b6"};

/* ---------- fila para elegir persona ---------- */
function picker(c,items,k){if(items.length<2)return "";
  return `<nav class="aud-pick aud-in" aria-label="Buyer personas">${items.map((x,j)=>`<button class="aud-pk${j===k?" on":""}" data-act="auP" data-to="${j}" aria-pressed="${j===k}">
    ${x.p?avt(c,x.p,x.i,"sm"):`<span class="aud-avt sm aud-avi" aria-hidden="true">${I.flag}</span>`}
    <span class="aud-pkt"><b>${E(x.p?x.p.name:(x.s.niche||"Historia"))}</b><span>${E(x.p?(x.p.role||x.p.segment||""):"Historia sin persona")}</span></span></button>`).join("")}</nav>`}

/* ---------- ficha de la persona (como la ficha del agente del pin) ---------- */
function personaCard(c,x,k,n){const p=x.p;
  const K=[["goals","Quiere lograr","pink"],["pains","Le duele","teal"],["objections","Objeciones","lime"]];
  const t=K.find(y=>y[0]===S.auK)||K[0];const list=L(p[t[0]]);const lv=lvOf(p.stratum);
  const rows=[
    p.segment?["tag","Segmento",E(p.segment)]:null,
    lv?["user","Nivel socioeconómico",STRATA[lv]]:null,
    L(p.channels).length?["chat","Dónde se informa",L(p.channels).map(ch=>`<span class="aud-ch" style="${chVar(ch)}"><i></i>${E(ch)}</span>`).join("")]:null,
    p.trigger?["bolt","Qué lo hace comprar",E(p.trigger)]:null
  ].filter(Boolean);
  return `<article class="aud-card aud-pc aud-in">
   <div class="aud-pc-top">
    <div class="aud-ph" style="--av:${tone(c,x.i)}"><span>${E(inits(p.name))}</span><small><em>Buyer persona </em>${k+1} de ${n}</small></div>
    <div class="aud-pc-body">
     <div class="aud-pc-head"><div><h2>${E(p.name)}</h2><p class="aud-sub"><b>${E(p.role||"")}</b>${p.company?" · "+E(p.company):""}</p></div>
      <div class="aud-acts">
       <button class="aud-rb" data-act="ask" data-q="${E("Escribe 3 posts para "+p.name+" ("+(p.role||"")+"), usando sus dolores y objeciones.")}" title="Crear contenido para ${E(p.name)}" aria-label="Crear contenido para ${E(p.name)}">${I.pen}</button>
       ${n>1?`<button class="aud-rb" data-act="auP" data-v="1" title="Siguiente persona" aria-label="Siguiente persona">${I.next}</button>`:""}
      </div></div>
     ${p.quote?`<p class="aud-q">${I.quote}<span>“${E(p.quote)}”</span></p>`:""}
    </div>
   </div>
   <div class="aud-rows">${rows.map(r=>`<div class="aud-row${r[0]==="chat"||r[0]==="bolt"?" wide":""}"><span class="aud-ri">${I[r[0]]}</span><div><span class="aud-rl">${r[1]}</span><span class="aud-rv">${r[2]}</span></div></div>`).join("")}</div>
   <div class="aud-stats" role="tablist" aria-label="Qué piensa ${E(p.name)}">${K.map(([key,lab,tn])=>`<button role="tab" class="aud-st${t[0]===key?" on":""}" style="--t:${TONE[tn]}" data-act="auK" data-v="${key}" aria-selected="${t[0]===key}"><span class="aud-stl">${lab}</span><b>${L(p[key]).length}</b><i></i></button>`).join("")}</div>
   <div class="aud-list" role="tabpanel" style="--t:${TONE[t[2]]}">${list.length?`<ul>${list.map(y=>`<li>${E(y)}</li>`).join("")}</ul>`:`<p class="aud-muted">Sin datos en este punto.</p>`}</div>
  </article>`}

/* ---------- mercado y clientes (las tres fichas pastel del pin) ---------- */
function summary(d){const m=d.market||{};
  const G=[["seg","Segmentos del mercado",L(m.segments),"lime"],["cur","Clientes actuales",L(d.current),"teal"],["fut","Futuros clientes",L(d.future),"pink"]];
  const open=G.find(g=>g[0]===S.auG);
  return `<article class="aud-card aud-mk aud-in">
   <div class="aud-ch-head"><h2>Mercado y clientes</h2><span class="aud-pill">Actualizado ${E(fmtTs(d.updatedAt))}</span></div>
   ${m.summary?`<p class="aud-lead">${E(m.summary)}</p>`:""}
   <div class="aud-tiles">${G.map(([k,t,list,tn])=>`<button class="aud-tile${S.auG===k?" on":""}" style="--t:${TONE[tn]}" data-act="auG" data-v="${k}" aria-expanded="${S.auG===k}">
     <span class="aud-tt">${t}</span><span class="aud-rb aud-rb-s" aria-hidden="true">${I.expand}</span>
     <span class="aud-tu">${list.length?E(list.slice(0,2).map(y=>y.name).join(" · ")):"Sin datos"}</span><span class="aud-tn">${list.length}</span></button>`).join("")}</div>
   ${open?`<div class="aud-open aud-in" style="--t:${TONE[open[3]]}">${open[2].length?open[2].map(y=>`<div class="aud-oi"><b>${E(y.name)}</b>${y.description?`<p>${E(y.description)}</p>`:""}${y.approach?`<p class="aud-muted"><b>Cómo llegarle:</b> ${E(y.approach)}</p>`:""}</div>`).join(""):`<p class="aud-muted">Sin datos.</p>`}</div>`:""}
  </article>`}

/* ---------- la historia de esa misma persona (como el "Live Feed" del pin) ---------- */
function feed(c,d,x){const s=x.s,p=x.p;const ai=S.sample&&!S.sampleOff&&S.canWrite;
  if(!s)return `<aside class="aud-card aud-feed aud-in"><div class="aud-ch-head"><h2>Su historia</h2></div><p class="aud-muted">Todavía no hay historia para esta persona. Toca «Actualizar» arriba y se arma.</p></aside>`;
  const [kk,kl]=kindOf(d,s.niche);
  const step=(icon,lab,body,i)=>`<li class="aud-fi" style="--d:${i*70}ms"><div class="aud-fl"><span class="aud-fic">${I[icon]}</span><span>${lab}</span></div>${body}</li>`;
  const card=(av,title,sub,text,chips,copy)=>`<div class="aud-fc"><div class="aud-fch">${av}<div class="aud-fct"><b>${title}</b>${sub?`<span>${sub}</span>`:""}</div>${copy?`<button class="aud-rb aud-rb-s" data-act="auCopy" data-t="${E(copy)}" title="Copiar" aria-label="Copiar ${title}">${I.copy}</button>`:""}</div>${text?`<p>${E(text)}</p>`:""}${chips?`<div class="aud-chips">${chips}</div>`:""}</div>`;
  const chip=(t,dark)=>`<span class="aud-chip${dark?" dk":""}">${E(t)}</span>`;
  const icoAv=k=>`<span class="aud-av aud-av-i">${I[k]}</span>`;
  const items=[];let k=0;
  if(s.hook)items.push(step("flag","Gancho",`<div class="aud-fc aud-fc-hook" style="--c:${hex(c.color)}"><span class="aud-badge ${kk}">${kl}</span><div class="aud-fct"><b>${E(s.niche)}</b></div><p class="aud-hook">${E(s.hook)}</p><div class="aud-chips">${chip("Gancho")}${p?avt(c,p,x.i,"xs"):""}</div></div>`,k++));
  if(s.villain)items.push(step("storm","Problema",card(icoAv("storm"),"El problema","Lo que le quita el sueño",s.villain,chip("Villano")+chip(kl,1),s.villain),k++));
  /* si la historia es compartida con otra persona del mismo segmento, el héroe se describe con lo de esta persona, no con la otra */
  const heroTxt=p&&x.shared?(p.quote?`“${p.quote}”`:(p.trigger||p.role||s.hero)):s.hero;
  if(s.hero||heroTxt)items.push(step("user","Héroe",card(p?avt(c,p,x.i,"sp"):icoAv("user"),p?E(p.name):"Tu cliente",p?E(p.role||"Buyer persona"):"El héroe de la historia",heroTxt,chip("Héroe")+(p?chip("Buyer persona",1):""),heroTxt),k++));
  if(s.guide)items.push(step("compass","Guía",card(`<span class="aud-av aud-av-l">${logoHTML(c,isDark())}</span>`,E(c.name),"La marca guía al héroe",s.guide,chip("Guía"),s.guide),k++));
  if(s.plan)items.push(step("steps","Plan",card(icoAv("steps"),"El plan","Pasos para lograrlo",s.plan,chip("Plan"),s.plan),k++));
  if(s.success)items.push(step("trophy","Final",card(icoAv("trophy"),"El final feliz","Cómo se ve el éxito",s.success,chip("Éxito"),s.success),k++));
  return `<aside class="aud-card aud-feed aud-in" aria-label="Historia de ${E(s.niche)}">
   <div class="aud-ch-head"><h2>${p?"Historia de "+E(p.name.split(" ")[0]):"Historia"}</h2><span class="aud-pill">${E(s.niche)}</span></div>
   <ol class="aud-fl-list">${items.join("")}</ol>
   ${s.message?`<div class="aud-msg"><span class="aud-ri">${I.quote}</span><div><span class="aud-rl">Mensaje clave</span><span class="aud-rv">${E(s.message)}</span></div><button class="aud-rb aud-rb-s" data-act="auCopy" data-t="${E(s.message)}" title="Copiar mensaje" aria-label="Copiar mensaje clave">${I.copy}</button></div>`:""}
   <button class="aud-cta" data-act="storyPost" data-q="${E((s.hook||"")+". "+(s.message||""))}" ${ai?"":"disabled"}>${I.spark} Convertir en carrusel</button>
  </aside>`}

const isDark=()=>{const t=document.documentElement.getAttribute("data-theme");return t?t==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)};

viewAudience=function(c){
  const d=S.audience;const g=S.audRun||{};const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const items=d?pairs(d):[];const n=items.length;const k=clamp(S.auP||0,n);const np=d?L(d.personas).length:0;
  const first=S.auSeen!==c.id;S.auSeen=c.id;const sk=c.id+":"+k;const anim=first||S.auSk!==sk;S.auSk=sk;
  const cls="aud"+(anim?" aud-anim":"");
  const head=`<section class="greet aud-head">
    <div class="hello aud-hl"><h1>Audiencia</h1><p class="aud-sub">Quiénes le compran a ${E(c.name)} y la historia que le contamos a cada uno.</p></div>
    <button class="aud-ai" data-act="genAud" ${ai&&!g.running?"":"disabled"} title="Vuelve a armar el mercado, las personas y sus historias con los datos de hoy">${I.refresh} ${d?"Actualizar":"Armar audiencia"}</button></section>`;
  /* lo que sabe la marca de sus clientes: se usa al actualizar; va plegado y explicado para que no estorbe */
  const ctx=S.canWrite?`<details class="aud-ctxd"${c.audCtx?"":""}><summary>${I.pen} ${c.audCtx?"Lo que nos contaste de tus clientes":"¿Sabes algo de tus clientes que la audiencia deba tomar en cuenta?"}</summary>
    <form class="aud-ctx" data-form="audCtx"><p>Escríbelo aquí y Brandloop lo usa la próxima vez que toques «Actualizar».</p><div><input type="text" id="au-ctx" aria-label="Lo que sabes de tus clientes" data-draft="au-ctx-${E(c.id)}" value="${E(c.audCtx||"")}" placeholder="Ej. hoy nos compran desarrolladoras medianas; queremos llegar a inmobiliarias del interior"><button class="aud-save">Guardar</button></div></form></details>`:"";
  const run=`${g.running?`<div class="thinkrow thinking">${loopSvg()} Armando el mercado, las personas y sus historias… <button class="btn sm" data-act="stopAud">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  if(!d)return `${head}<div class="${cls}">${ctx}${run}${emptyBox("Aún no hay audiencia","Toca «Armar audiencia» y Brandloop la arma con el perfil de marca, las tendencias y la competencia.")}</div>`;
  const x=items[k];
  const left=x&&x.p?personaCard(c,x,k,n):"";
  return `${head}<div class="${cls}">${ctx}${run}
   ${n?`<div class="aud-sec"><h2>Buyer personas <span class="aud-cnt">(${np})</span></h2><span>Elige una: su ficha y su historia van juntas.</span></div>`:""}
   ${picker(c,items,k)}
   <div class="aud-grid" data-k="${k}">
    ${left}
    ${x?feed(c,d,x):`<aside class="aud-card aud-feed">${emptyBox("Sin historias todavía","Al tocar «Actualizar» se arma la historia de cada persona.")}</aside>`}
    ${summary(d)}
   </div>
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
.aud{display:flex;flex-direction:column;gap:18px;--au-r:22px;--au-ink:#14171f}
.aud-i{width:18px;height:18px;flex:none}
.aud-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:4px 4px 0}
.aud-hl h1{font-size:clamp(30px,3.4vw,40px);font-weight:600;letter-spacing:-.02em;line-height:1.05}
.aud-sub{color:var(--muted);font-size:14.5px;margin-top:6px}
.aud-sub b{color:var(--fg);font-weight:600}
.aud-cnt{color:var(--muted);font-weight:500}
.aud-ai{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font-weight:600;font-size:14px;cursor:pointer;box-shadow:var(--shadow);transition:transform .2s,border-color .2s}
.aud-ai:hover:not(:disabled){border-color:var(--fg);transform:translateY(-1px)}
.aud-ai:disabled{opacity:.5;cursor:not-allowed}
/* lo que sabes de tus clientes: plegado */
.aud-ctxd{align-self:flex-start;max-width:760px;width:100%}
.aud-ctxd summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 14px;border-radius:999px;border:1px dashed var(--line);color:var(--muted);font-size:13.5px;font-weight:500}
.aud-ctxd summary::-webkit-details-marker{display:none}
.aud-ctxd summary .aud-i{width:15px;height:15px}
.aud-ctxd[open] summary{color:var(--fg);border-style:solid}
.aud-ctx{margin-top:10px;padding:14px 16px;border-radius:18px;background:var(--panel);border:1px solid var(--line);display:flex;flex-direction:column;gap:10px}
.aud-ctx p{margin:0;font-size:13px;color:var(--muted)}
.aud-ctx div{display:flex;gap:8px}
.aud-ctx input{flex:1;min-width:0;border:1px solid var(--line);border-radius:999px;background:var(--inner);outline:0;font-size:14px;padding:10px 16px;color:var(--fg)}
.aud-save{min-height:42px;padding:0 18px;border-radius:999px;border:0;background:var(--ink);color:var(--on-ink);font-weight:600;cursor:pointer}
/* elegir persona */
.aud-sec{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;padding:2px 4px 0}
.aud-sec h2{font:600 20px/1.2 var(--display);letter-spacing:-.015em}
.aud-sec>span{color:var(--muted);font-size:14px}
.aud-pick{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:none}
.aud-pick::-webkit-scrollbar{display:none}
.aud-pk{display:flex;align-items:center;gap:10px;flex:none;min-height:56px;padding:8px 18px 8px 8px;border-radius:999px;border:1px solid var(--line);background:var(--panel);color:var(--fg);cursor:pointer;font:inherit;text-align:left;box-shadow:var(--shadow);transition:border-color .2s,box-shadow .2s,transform .2s}
.aud-pk:hover{transform:translateY(-1px)}
.aud-pk.on{border-color:var(--fg);box-shadow:0 0 0 1px var(--fg) inset}
.aud-pkt{display:flex;flex-direction:column;min-width:0;max-width:200px}
.aud-pkt b{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aud-pkt span{font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* iniciales en círculo con el color de la marca */
.aud-avt{display:inline-grid;place-items:center;flex:none;border-radius:50%;color:#fff;font:600 14px/1 var(--display);background:linear-gradient(145deg,color-mix(in srgb,var(--av) 65%,#fff),var(--av));width:40px;height:40px}
.aud-avt.sp{width:40px;height:40px;font-size:13px}
.aud-avt.xs{width:28px;height:28px;font-size:10.5px;margin-left:auto}
.aud-avi{background:var(--inner);color:var(--muted)}
/* ficha arriba a la izquierda, mercado debajo y la historia a la derecha; en celular: ficha, su historia y luego el mercado */
.aud-grid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(320px,1fr);grid-template-areas:"p f" "m f";grid-template-rows:auto 1fr;gap:18px;align-items:start}
.aud-grid>.aud-pc{grid-area:p}.aud-grid>.aud-feed{grid-area:f}.aud-grid>.aud-mk{grid-area:m}
.aud-grid>.aud-feed:nth-child(1){grid-area:auto}
.aud-main{display:flex;flex-direction:column;gap:18px;min-width:0}
.aud-card{background:var(--panel);border:1px solid var(--line);border-radius:var(--au-r);padding:22px;box-shadow:var(--shadow);min-width:0}
.aud-ch-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.aud-ch-head h2{font-size:19px;font-weight:600}
.aud-pill{display:inline-flex;align-items:center;min-height:32px;padding:0 14px;border-radius:999px;border:1px solid var(--line);font-size:12.5px;font-weight:500;color:var(--muted);background:var(--inner);max-width:60%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aud-lead{font-size:14.5px;color:var(--muted);margin:-4px 0 16px;max-width:70ch;line-height:1.5}
.aud-muted{color:var(--muted);font-size:13.5px}
.aud-acts{display:flex;gap:8px;flex:none}
.aud-rb{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;border:1px solid var(--line);background:var(--panel);color:var(--fg);cursor:pointer;flex:none;transition:background .2s,transform .2s}
button.aud-rb:hover{background:var(--inner);transform:translateY(-1px)}
.aud-rb-s{width:34px;height:34px}.aud-rb-s .aud-i{width:15px;height:15px}
/* persona */
.aud-pc-top{display:grid;grid-template-columns:150px minmax(0,1fr);gap:22px;align-items:start}
.aud-ph{border-radius:20px;height:180px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;background:radial-gradient(120% 120% at 20% 10%,color-mix(in srgb,var(--av) 60%,#fff),var(--av) 55%,color-mix(in srgb,var(--av) 75%,#000));box-shadow:0 14px 30px -18px var(--av)}
.aud-ph span{font:600 52px/1 var(--display);letter-spacing:-.01em;text-shadow:0 2px 12px rgba(0,0,0,.18)}
.aud-ph small{font-size:11.5px;font-weight:600;color:#14171f;background:rgba(255,255,255,.92);padding:4px 10px;border-radius:999px;white-space:nowrap}.aud-ph small em{font-style:normal}
.aud-pc-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
.aud-pc-head h2{font-size:23px;font-weight:600;letter-spacing:-.01em}
.aud-pc-head .aud-sub{margin-top:4px;line-height:1.4}
.aud-q{display:flex;gap:10px;margin:16px 0 0;font-size:14.5px;line-height:1.5;color:var(--fg);font-style:italic;padding:14px 16px;border-radius:16px;background:var(--inner)}
.aud-q .aud-i{color:var(--accent);margin-top:2px}
.aud-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 24px;margin-top:20px;padding-top:18px;border-top:1px solid var(--line)}
.aud-row{display:flex;gap:10px;align-items:flex-start;min-width:0}
.aud-row.wide{grid-column:1/-1}
.aud-ri{color:var(--muted);margin-top:1px;display:inline-flex}
.aud-rl{display:block;font-size:11.5px;color:var(--muted);font-weight:500}
.aud-rv{display:flex;flex-wrap:wrap;gap:6px;font-size:14px;line-height:1.45;margin-top:3px}
.aud-ch{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;padding:4px 11px;border-radius:999px;border:1px solid var(--line);line-height:1.3}
.aud-ch i{width:7px;height:7px;border-radius:50%;flex:none;background:var(--chc,var(--accent))}
.aud-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}
.aud-st{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:4px 2px 0;position:relative;border-radius:8px}
.aud-st:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
.aud-stl{font-size:12.5px;color:var(--muted)}
.aud-st b{font:600 22px/1 var(--display)}
.aud-st i{display:block;height:4px;border-radius:4px;background:var(--t);opacity:.55;transition:opacity .25s,height .25s}
.aud-st.on i,.aud-st:hover i{opacity:1;height:5px}
.aud-st.on .aud-stl{color:var(--fg);font-weight:600}
.aud-list{margin-top:14px}
.aud-list ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.aud-list li{position:relative;padding:12px 14px 12px 18px;border-radius:14px;background:var(--inner);font-size:14px;line-height:1.45}
.aud-list li::before{content:"";position:absolute;left:0;top:12px;bottom:12px;width:4px;border-radius:0 4px 4px 0;background:var(--t)}
/* fichas pastel */
.aud-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.aud-tile{all:unset;box-sizing:border-box;cursor:pointer;position:relative;min-height:150px;padding:18px;border-radius:20px;background:var(--t);color:var(--au-ink);display:flex;flex-direction:column;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.aud-tile:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(20,25,40,.12)}
.aud-tile:focus-visible{outline:2px solid var(--au-ink);outline-offset:3px}
.aud-tile.on{box-shadow:0 0 0 2px var(--panel),0 0 0 4px var(--au-ink)}
.aud-tt{font-weight:600;font-size:15px;line-height:1.25;max-width:70%}
.aud-tile .aud-rb{position:absolute;top:14px;right:14px;background:rgba(255,255,255,.55);border-color:transparent;color:var(--au-ink)}
.aud-tu{margin-top:auto;font-size:12px;opacity:.7;max-width:72%;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.aud-tn{position:absolute;right:14px;bottom:14px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.08);font:600 15px/1 var(--display)}
.aud-open{margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.aud-oi{padding:14px 16px;border-radius:16px;border:1px solid var(--line);border-left:5px solid var(--t);display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.45}
.aud-oi p{margin:0}
/* historia */
.aud-feed{background:color-mix(in srgb,var(--panel) 92%,var(--inner));display:flex;flex-direction:column;position:sticky;top:16px}
.aud-fl-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.aud-fi{display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px}
.aud-anim .aud-fi{animation:auUp .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d)}
.aud-fl{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:6px;font-size:11px;font-weight:600;color:var(--muted);text-align:center}
.aud-fic{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--inner);color:var(--fg)}
.aud-fic .aud-i{width:16px;height:16px}
.aud-fc{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}
.aud-fc>p{font-size:13.5px;line-height:1.45;margin:0}
.aud-fc-hook{padding-top:42px;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 14%,var(--panel)),var(--panel) 70%)}
.aud-hook{font-weight:500;font-size:14.5px!important}
.aud-badge{position:absolute;top:12px;left:12px;font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:999px;color:#fff;background:#14171f}
.aud-badge.cur{background:#3bab6a}.aud-badge.fut{background:#e06a6a}
.aud-fch{display:flex;align-items:center;gap:10px}
.aud-fct{display:flex;flex-direction:column;min-width:0;flex:1}
.aud-fct b{font-size:14.5px;font-weight:600}
.aud-fct span{font-size:12px;color:var(--muted)}
.aud-av{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;flex:none;overflow:hidden}
.aud-av-i{background:var(--inner);color:var(--fg)}
.aud-av-l{background:var(--inner)}
.aud-av-l .aud-logo{max-width:28px;max-height:24px;object-fit:contain;display:block}
.aud-av-l .aud-logo-t{color:var(--fg);font-size:12px}
.aud-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.aud-chip{font-size:11.5px;font-weight:500;padding:3px 10px;border-radius:999px;border:1px solid var(--line)}
.aud-chip.dk{background:var(--inner);border-color:transparent;margin-left:auto}
.aud-msg{display:flex;align-items:center;gap:10px;margin-top:14px;padding:10px 10px 10px 14px;border-radius:18px;background:var(--inner)}
.aud-msg>div{flex:1;min-width:0}
.aud-msg .aud-rv{font-size:14px;font-weight:600}
.aud-cta{margin-top:12px;width:100%;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;border:0;background:var(--ink);color:var(--on-ink);font-weight:600;cursor:pointer;transition:transform .2s}
.aud-cta:hover:not(:disabled){transform:translateY(-1px)}
.aud-cta:disabled{opacity:.45;cursor:not-allowed}
.aud-note{font-size:12.5px;color:var(--muted);padding:0 4px;margin:0}
.aud-logo{display:block}
/* entradas: fade in + slide up con ease, solo al abrir o cambiar de persona */
.aud-anim .aud-in{animation:auUp .55s cubic-bezier(.2,.8,.2,1) both}
.aud-anim .aud-grid>.aud-in:nth-child(2){animation-delay:.06s}.aud-anim .aud-grid>.aud-in:nth-child(3){animation-delay:.12s}
.aud-open.aud-in{animation:auUp .4s cubic-bezier(.2,.8,.2,1) both}
@keyframes auUp{from{opacity:0;transform:translateY(14px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.aud-in,.aud-fi,.aud-open{animation:none!important}.aud-tile{transition:none}}
/* oscuro: las fichas pastel bajan un poco su brillo */
:root[data-theme="dark"] .aud-tile{background:color-mix(in srgb,var(--t) 82%,#000)}
:root[data-theme="dark"] .aud-tile:hover{box-shadow:0 14px 28px rgba(0,0,0,.45)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .aud-tile{background:color-mix(in srgb,var(--t) 82%,#000)}}
/* tablet y celular */
@media (max-width:1100px){.aud-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"p" "f" "m";grid-template-rows:auto}.aud-feed{position:static}}
@media (max-width:700px){
 .aud-card{padding:16px;border-radius:18px}
 .aud-pc-top{grid-template-columns:96px minmax(0,1fr);gap:14px}
 .aud-ph{height:120px;gap:8px}.aud-ph span{font-size:34px}.aud-ph small{font-size:10.5px;padding:3px 8px}.aud-ph small em{display:none}
 .aud-pc-head{flex-direction:column}
 .aud-q{grid-column:1/-1}
 .aud-rows{grid-template-columns:1fr}
 .aud-tiles{grid-template-columns:1fr}
 .aud-tile{min-height:112px}
 .aud-stats{gap:10px}.aud-st b{font-size:19px}
 .aud-fi{grid-template-columns:44px minmax(0,1fr)}
 .aud-ctx div{flex-wrap:wrap}.aud-save{width:100%}
}
</style>`);
})();
