/* Audiencia (Plan y estrategia → Audiencia)
   Composición fiel al pin de referencia de Lu (tablero claro tipo "My Activity"):
   - arriba a la izquierda, la tarjeta de la buyer persona activa (avatar, datos en dos columnas y tres indicadores con barra de color);
   - debajo, "Mercado y clientes" en tres fichas pastel (verde lima, verde agua, rosa) que se abren con la flecha;
   - debajo, "Storytelling por cliente": una tarjeta con foto por cada nicho de cliente;
   - a la derecha, la historia del nicho elegido paso a paso como línea de tiempo (gancho, problema, héroe, guía, plan, final feliz y mensaje clave).
   Solo usa lo que la marca ya tiene guardado: el análisis de audiencia (clients/{id}/docs/audience) y las fotos reales
   que se subieron a sus publicaciones. Si no hay foto, la tarjeta lleva el logo de la marca; no se inventa nada.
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

const P=(d)=>`<svg class="au-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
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
/* tonos del pin; en oscuro se apagan un poco pero conservan el texto oscuro */
const TONE={lime:"#d7ef8b",teal:"#8fd4cb",pink:"#f3b3b6"};

/* fotos reales de la marca: las que se subieron a sus publicaciones */
function photos(){const ok=u=>typeof u==="string"&&/^https:\/\//.test(u);const out=[];
  for(const p of L(S.posts)){const u=ok(p.photo)?p.photo:(p.design&&ok(p.design.photo)?p.design.photo:null);if(u&&!out.includes(u))out.push(u);if(out.length>=12)break}
  return out}
function logoHTML(c,dark){let lg=null;try{lg=logoFor(c,!!dark)}catch(e){}
  return lg?`<img class="au-logo" src="${E(lg.url)}" alt="${E(c.name)}" style="${lg.f?"filter:"+E(lg.f):""}">`:`<b class="au-logo-t">${E(inits(c.name))}</b>`}
const isDark=()=>{const t=document.documentElement.getAttribute("data-theme");return t?t==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)};

/* nicho → actual, futuro o segmento del mercado */
function kindOf(d,niche){if(L(d.current).some(x=>same(x.name,niche)))return ["cur","Cliente actual"];
  if(L(d.future).some(x=>same(x.name,niche)))return ["fut","Futuro cliente"];return ["seg","Segmento"]}
const personasOf=(d,niche)=>L(d.personas).map((p,i)=>({p,i})).filter(x=>same(x.p.segment,niche)||same(x.p.company,niche));
const avTone=i=>["var(--accent)","#2f9e8f","#c4566b","#7a8a2a"][i%4];
const avatar=(p,i,cls)=>`<span class="au-av ${cls||""}" style="--av:${avTone(i)}" aria-hidden="true">${E(inits(p.name))}</span>`;
const clamp=(i,n)=>n?((i%n)+n)%n:0;

/* ---------- tarjeta de la persona (como la ficha del agente del pin) ---------- */
function personaCard(c,d,ps){const n=ps.length;if(!n)return "";const pi=clamp(S.auP||0,n);const p=ps[pi];
  const K=[["goals","Quiere lograr","pink"],["pains","Le duele","teal"],["objections","Objeciones","lime"]];
  const k=K.some(x=>x[0]===S.auK)?S.auK:"goals";const list=L(p[k]);
  const rows=[
    p.segment?["tag","Segmento",E(p.segment)]:null,
    p.company?["building","Empresa",E(p.company)]:null,
    L(p.channels).length?["chat","Dónde se informa",L(p.channels).map(ch=>`<span class="au-ch" style="${chVar(ch)}"><i></i>${E(ch)}</span>`).join("")]:null,
    p.trigger?["bolt","Qué lo hace comprar",E(p.trigger)]:null
  ].filter(Boolean);
  return `<article class="au-card au-pc au-in">
   <div class="au-pc-top">
    <div class="au-ph" style="--av:${avTone(pi)}"><span>${E(inits(p.name))}</span><small>Buyer persona ${pi+1} de ${n}</small></div>
    <div class="au-pc-body">
     <div class="au-pc-head"><div><h2>${E(p.name)}</h2><p class="au-sub"><b>${E(p.role||"")}</b>${p.company?" · "+E(p.company):""}</p></div>
      <div class="au-acts">
       <button class="au-rb" data-act="ask" data-q="${E("Escribe 3 posts y un correo para "+p.name+" ("+(p.role||"")+"), usando sus dolores y objeciones.")}" title="Crear contenido para ${E(p.name)}" aria-label="Crear contenido para ${E(p.name)}">${I.pen}</button>
       ${n>1?`<button class="au-rb" data-act="auP" data-v="1" title="Siguiente persona" aria-label="Siguiente persona">${I.next}</button>`:""}
      </div></div>
     <div class="au-rows">${rows.map(r=>`<div class="au-row"><span class="au-ri">${I[r[0]]}</span><div><span class="au-rl">${r[1]}</span><span class="au-rv">${r[2]}</span></div></div>`).join("")}</div>
     ${p.quote?`<p class="au-q">${I.quote}<span>“${E(p.quote)}”</span></p>`:""}
    </div>
   </div>
   <div class="au-stats" role="tablist" aria-label="Detalle de ${E(p.name)}">${K.map(([key,lab,t])=>`<button role="tab" class="au-st${k===key?" on":""}" style="--t:${TONE[t]}" data-act="auK" data-v="${key}" aria-selected="${k===key}"><span class="au-stl">${lab}</span><b>${L(p[key]).length}</b><i></i></button>`).join("")}</div>
   <div class="au-list" role="tabpanel">${list.length?`<ul>${list.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p class="au-muted">Sin datos en este punto.</p>`}</div>
  </article>`}

/* ---------- mercado y clientes (las tres fichas pastel del pin) ---------- */
function summary(d){const m=d.market||{};
  const G=[["seg","Segmentos del mercado",L(m.segments),"lime"],["cur","Clientes actuales",L(d.current),"teal"],["fut","Futuros clientes",L(d.future),"pink"]];
  const open=G.find(g=>g[0]===S.auG);
  return `<article class="au-card au-in">
   <div class="au-ch-head"><h2>Mercado y clientes</h2><span class="au-pill">Actualizado ${E(fmtTs(d.updatedAt))}</span></div>
   ${m.summary?`<p class="au-lead">${E(m.summary)}</p>`:""}
   <div class="au-tiles">${G.map(([k,t,list,tone])=>`<button class="au-tile${S.auG===k?" on":""}" style="--t:${TONE[tone]}" data-act="auG" data-v="${k}" aria-expanded="${S.auG===k}">
     <span class="au-tt">${t}</span><span class="au-rb au-rb-s" aria-hidden="true">${I.expand}</span>
     <span class="au-tu">${list.length?E(list.slice(0,2).map(x=>x.name).join(" · ")):"Sin datos"}</span><span class="au-tn">${list.length}</span></button>`).join("")}</div>
   ${open?`<div class="au-open au-in" style="--t:${TONE[open[3]]}">${open[2].length?open[2].map(x=>`<div class="au-oi"><b>${E(x.name)}</b>${x.description?`<p>${E(x.description)}</p>`:""}${x.approach?`<p class="au-muted"><b>Cómo llegarle:</b> ${E(x.approach)}</p>`:""}</div>`).join(""):`<p class="au-muted">Sin datos.</p>`}</div>`:""}
  </article>`}

/* ---------- tarjetas de storytelling por cliente (como "New Objects" del pin) ---------- */
function storyCards(c,d,st,ph){const n=st.length;if(!n)return "";const si=clamp(S.auS||0,n);
  return `<article class="au-card au-in">
   <div class="au-ch-head"><h2>Storytelling por cliente <span class="au-cnt">(${n})</span></h2><span class="au-pill">Toca una para ver su historia</span></div>
   <div class="au-sc">${st.map((s,i)=>{const [kk,kl]=kindOf(d,s.niche);const u=ph.length?ph[i%ph.length]:null;
     return `<button class="au-scard${i===si?" on":""}" data-act="auS" data-v="${i}" aria-pressed="${i===si}">
      <span class="au-img">${u?`<img src="${E(u)}" alt="" loading="lazy">`:`<span class="au-noimg" style="--c:${E(c.color||"#ff7a1a")}">${logoHTML(c,true)}</span>`}
       <span class="au-badge ${kk}">${kl}</span><span class="au-rb au-rb-s au-rb-w" aria-hidden="true">${I.expand}</span></span>
      <span class="au-sct"><b>${E(s.niche)}</b><span>${E(s.hook)}</span></span></button>`}).join("")}</div>
  </article>`}

/* ---------- la historia del nicho elegido (como el "Live Feed" del pin) ---------- */
function feed(c,d,st,ph){const n=st.length;if(!n)return "";const si=clamp(S.auS||0,n);const s=st[si];
  const [kk,kl]=kindOf(d,s.niche);const who=personasOf(d,s.niche);const hero=who[0];
  const u=ph.length?ph[si%ph.length]:null;const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const step=(icon,lab,body,i)=>`<li class="au-fi" style="--d:${i*70}ms"><div class="au-fl"><span class="au-fic">${I[icon]}</span><span>${lab}</span></div>${body}</li>`;
  const card=(av,title,sub,text,chips,copy)=>`<div class="au-fc"><div class="au-fch">${av}<div class="au-fct"><b>${title}</b>${sub?`<span>${sub}</span>`:""}</div>${copy?`<button class="au-rb au-rb-s" data-act="auCopy" data-t="${E(copy)}" title="Copiar" aria-label="Copiar ${title}">${I.copy}</button>`:""}</div>${text?`<p>${E(text)}</p>`:""}${chips?`<div class="au-chips">${chips}</div>`:""}</div>`;
  const chip=(t,dark)=>`<span class="au-chip${dark?" dk":""}">${E(t)}</span>`;
  const icoAv=(k)=>`<span class="au-av au-av-i">${I[k]}</span>`;
  const items=[];let k=0;
  items.push(step("flag","Gancho",`<div class="au-fc au-fc-img"><span class="au-img">${u?`<img src="${E(u)}" alt="" loading="lazy">`:`<span class="au-noimg" style="--c:${E(c.color||"#ff7a1a")}">${logoHTML(c,true)}</span>`}<span class="au-badge ${kk}">${kl}</span></span>
    <div class="au-fct"><b>${E(s.niche)}</b></div><p class="au-hook">${E(s.hook)}</p>
    <div class="au-chips">${chip("Gancho")}${who.length?`<span class="au-stack">${who.slice(0,3).map(x=>avatar(x.p,x.i,"sm")).join("")}${who.length>3?`<span class="au-av sm au-more">+${who.length-3}</span>`:""}</span>`:""}</div></div>`,k++));
  if(s.villain)items.push(step("storm","Problema",card(icoAv("storm"),"El problema","Lo que le quita el sueño",s.villain,chip("Villano")+chip(kl,1),s.villain),k++));
  if(s.hero)items.push(step("user","Héroe",card(hero?avatar(hero.p,hero.i):icoAv("user"),hero?E(hero.p.name):"Tu cliente",hero?E(hero.p.role||"Buyer persona"):"El héroe de la historia",s.hero,chip("Héroe")+(hero?chip("Buyer persona",1):""),s.hero),k++));
  if(s.guide)items.push(step("compass","Guía",card(`<span class="au-av au-av-l">${logoHTML(c,isDark())}</span>`,E(c.name),"La marca guía al héroe",s.guide,chip("Guía"),s.guide),k++));
  if(s.plan)items.push(step("steps","Plan",card(icoAv("steps"),"El plan","Pasos para lograrlo",s.plan,chip("Plan"),s.plan),k++));
  if(s.success)items.push(step("trophy","Final",card(icoAv("trophy"),"El final feliz","Cómo se ve el éxito",s.success,chip("Éxito"),s.success),k++));
  return `<aside class="au-card au-feed au-in" aria-label="Historia de ${E(s.niche)}">
   <div class="au-ch-head"><h2>Historia</h2><div class="au-acts">${n>1?`<button class="au-rb" data-act="auS" data-v="${clamp(si-1,n)}" title="Historia anterior" aria-label="Historia anterior">${I.prev}</button><button class="au-rb" data-act="auS" data-v="${clamp(si+1,n)}" title="Siguiente historia" aria-label="Siguiente historia">${I.next}</button>`:""}</div></div>
   <p class="au-muted au-fsub">${si+1} de ${n} · ${E(s.niche)}</p>
   <div class="au-fscroll"><ol class="au-fl-list" data-k="${si}">${items.join("")}</ol></div>
   ${s.message?`<div class="au-msg"><span class="au-ri">${I.quote}</span><div><span class="au-rl">Mensaje clave</span><span class="au-rv">${E(s.message)}</span></div><button class="au-rb au-rb-s" data-act="auCopy" data-t="${E(s.message)}" title="Copiar mensaje" aria-label="Copiar mensaje clave">${I.copy}</button></div>`:""}
   <button class="au-cta" data-act="storyPost" data-q="${E(s.hook+". "+(s.message||""))}" ${ai?"":"disabled"}>${I.spark} Convertir en carrusel</button>
  </aside>`}

viewAudience=function(c){
  const d=S.audience;const g=S.audRun||{};const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const ps=d?L(d.personas):[];const st=d?L(d.stories).filter(s=>s&&(s.niche||s.hook)):[];const ph=photos();
  const n=ps.length;const pi=clamp(S.auP||0,n);
  /* la entrada animada solo al abrir la página o al cambiar de historia, no en cada clic */
  const first=S.auSeen!==c.id;S.auSeen=c.id;const sk=c.id+":"+clamp(S.auS||0,st.length);const anim=first||S.auSk!==sk;S.auSk=sk;
  const cls="au"+(first?" au-first":"")+(anim?" au-anim":"");
  const head=`<section class="au-head au-in">
    <div class="au-hl"><h1>Audiencia</h1><p class="au-sub">Mercado, buyer personas y la historia que le contamos a cada cliente de ${E(c.name)}.</p></div>
    <div class="au-hr">
     ${n?`<div class="au-online"><span>Buyer personas <span class="au-cnt">(${n})</span></span><span class="au-stack">${ps.map((p,i)=>`<button class="au-av${i===pi?" on":""}" style="--av:${avTone(i)}" data-act="auP" data-to="${i}" aria-pressed="${i===pi}" title="${E(p.name)}" aria-label="Ver a ${E(p.name)}">${E(inits(p.name))}</button>`).join("")}</span></div>`:""}
     <button class="au-ai" data-act="genAud" ${ai&&!g.running?"":"disabled"}>${I.spark} ${d?"Actualizar con IA":"Generar con IA"}</button>
    </div></section>
   ${S.canWrite?`<form class="au-ctx au-in" data-form="audCtx"><label for="au-ctx">Lo que sabes de tus clientes</label><input type="text" id="au-ctx" data-draft="au-ctx-${E(c.id)}" value="${E(c.audCtx||"")}" placeholder="Ej. hoy nos compran desarrolladoras medianas; queremos llegar a inmobiliarias del interior"><button class="au-save">Guardar</button></form>`:""}
   ${g.running?`<div class="thinkrow thinking">${loopSvg()} Analizando el mercado y armando las personas… <button class="btn sm" data-act="stopAud">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  if(!d)return `<div class="${cls}">${head}${emptyBox("Aún no hay análisis de audiencia","Genéralo con IA a partir del perfil de marca, las tendencias y la competencia.")}</div>`;
  return `<div class="${cls}">${head}
   <div class="au-grid">
    <div class="au-main">${personaCard(c,d,ps)}${summary(d)}${storyCards(c,d,st,ph)}</div>
    ${st.length?feed(c,d,st,ph):`<aside class="au-card au-feed">${emptyBox("Sin historias todavía","Al actualizar con IA se arma la historia de cada cliente.")}</aside>`}
   </div>
   <p class="au-note">Actualizado el ${E(fmtTs(d.updatedAt))}. Es una propuesta de trabajo: valídala con datos reales de ventas.${ph.length?"":" Las fotos salen de las publicaciones de la marca; cuando suban fotos, aparecen aquí."}</p></div>`;
};

A.auP=b=>{const n=L(S.audience&&S.audience.personas).length;if(!n)return;S.auP=b.dataset.to!=null?+b.dataset.to:clamp((S.auP||0)+(+b.dataset.v||1),n);render()};
A.auK=b=>{S.auK=b.dataset.v;render()};
A.auG=b=>{S.auG=S.auG===b.dataset.v?null:b.dataset.v;render()};
A.auS=b=>{S.auS=+b.dataset.v||0;render();if(window.innerWidth<980){const f=document.querySelector(".au-feed");if(f)f.scrollIntoView({behavior:"smooth",block:"start"})}};
A.auCopy=b=>{try{blCopy(b.dataset.t).then(()=>toast("Copiado")).catch(()=>toast("No se pudo copiar."))}catch(e){}};

document.head.insertAdjacentHTML("beforeend",`<style id="au-css">
.au{display:flex;flex-direction:column;gap:18px;--au-r:22px;--au-ink:#14171f}
.au-i{width:18px;height:18px;flex:none}
.au-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:4px 4px 0}
.au-hl h1{font-size:clamp(30px,3.4vw,40px);font-weight:600;letter-spacing:-.02em;line-height:1.05}
.au-sub{color:var(--muted);font-size:14.5px;margin-top:6px}
.au-sub b{color:var(--fg);font-weight:600}
.au-hr{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.au-online{display:flex;align-items:center;gap:10px;font-weight:600;font-size:14.5px}
.au-cnt{color:var(--muted);font-weight:500}
.au-stack{display:inline-flex;align-items:center}
.au-stack .au-av{margin-left:-10px;border:2.5px solid var(--panel)}
.au-stack .au-av:first-child{margin-left:0}
.au-av{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;flex:none;font:600 13px/1 var(--display);color:#fff;background:linear-gradient(145deg,color-mix(in srgb,var(--av,var(--accent)) 70%,#fff),var(--av,var(--accent)));padding:0}
button.au-av{cursor:pointer;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
button.au-av:hover{transform:translateY(-2px)}
button.au-av.on{box-shadow:0 0 0 2px var(--panel),0 0 0 4px var(--fg)}
.au-av.sm{width:30px;height:30px;font-size:11px}
.au-av.au-more{background:var(--ink);color:var(--on-ink)}
.au-av-i{background:var(--inner);color:var(--fg)}
.au-av-l{background:var(--inner);overflow:hidden}
.au-av-l .au-logo{max-width:28px;max-height:24px;object-fit:contain}
.au-av-l .au-logo-t{color:var(--fg);font-size:12px}
.au-ai{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px;cursor:pointer;box-shadow:var(--shadow);transition:transform .2s,border-color .2s}
.au-ai:hover:not(:disabled){border-color:var(--fg);transform:translateY(-1px)}
.au-ai:disabled{opacity:.5;cursor:not-allowed}
.au-ctx{display:flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:6px 6px 6px 20px;max-width:760px}
.au-ctx label{font-size:13px;font-weight:600;white-space:nowrap;color:var(--muted)}
.au-ctx input{flex:1;min-width:0;border:0;background:transparent;outline:0;font-size:14px;padding:8px 4px}
.au-save{min-height:38px;padding:0 16px;border-radius:999px;border:0;background:var(--ink);color:var(--on-ink);font-weight:600;cursor:pointer}
.au-grid{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(300px,1fr);gap:18px;align-items:stretch}
.au-main{display:flex;flex-direction:column;gap:18px;min-width:0}
.au-card{background:var(--panel);border:1px solid var(--line);border-radius:var(--au-r);padding:22px;box-shadow:var(--shadow);min-width:0}
.au-ch-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.au-ch-head h2{font-size:19px;font-weight:600}
.au-pill{display:inline-flex;align-items:center;min-height:32px;padding:0 14px;border-radius:999px;border:1px solid var(--line);font-size:12.5px;font-weight:500;color:var(--muted);background:var(--inner);white-space:nowrap}
.au-lead{font-size:14.5px;color:var(--muted);margin:-4px 0 16px;max-width:70ch}
.au-muted{color:var(--muted);font-size:13.5px}
.au-acts{display:flex;gap:8px}
.au-rb{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;border:1px solid var(--line);background:var(--panel);color:var(--fg);cursor:pointer;flex:none;transition:background .2s,transform .2s}
button.au-rb:hover{background:var(--inner);transform:translateY(-1px)}
.au-rb-s{width:34px;height:34px}.au-rb-s .au-i{width:15px;height:15px}
.au-rb-w{background:rgba(255,255,255,.92);border-color:transparent;color:#14171f}
/* persona */
.au-pc-top{display:grid;grid-template-columns:170px minmax(0,1fr);gap:22px}
.au-ph{border-radius:18px;min-height:168px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:var(--av);background:linear-gradient(160deg,color-mix(in srgb,var(--av) 16%,var(--panel)),color-mix(in srgb,var(--av) 7%,var(--panel)));border:1px solid color-mix(in srgb,var(--av) 18%,var(--line))}
.au-ph span{font:600 54px/1 var(--display);letter-spacing:-.02em}
.au-ph small{font-size:11.5px;font-weight:600;color:var(--fg);background:var(--panel);padding:4px 10px;border-radius:999px;box-shadow:0 2px 8px rgba(20,25,40,.08)}
.au-pc-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
.au-pc-head h2{font-size:22px;font-weight:600}
.au-pc-head .au-sub{margin-top:4px}
.au-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 22px;margin-top:16px}
.au-row{display:flex;gap:10px;align-items:flex-start;min-width:0}
.au-ri{color:var(--muted);margin-top:1px;display:inline-flex}
.au-rl{display:block;font-size:11.5px;color:var(--muted);font-weight:500}
.au-rv{display:flex;flex-wrap:wrap;gap:6px;font-size:14px;line-height:1.4;margin-top:2px}
.au-ch{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;padding:3px 10px;border-radius:999px;border:1px solid var(--line)}
.au-ch i{width:7px;height:7px;border-radius:50%;background:var(--chc,var(--accent))}
.au-q{display:flex;gap:10px;margin-top:16px;font-size:14px;color:var(--fg);font-style:italic;padding:12px 14px;border-radius:14px;background:var(--inner)}
.au-q .au-i{color:var(--accent)}
.au-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}
.au-st{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:4px 2px 0;position:relative;border-radius:8px}
.au-st:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
.au-stl{font-size:12.5px;color:var(--muted)}
.au-st b{font:600 22px/1 var(--display)}
.au-st i{display:block;height:4px;border-radius:4px;background:var(--t);opacity:.55;transition:opacity .25s,height .25s}
.au-st.on i,.au-st:hover i{opacity:1;height:5px}
.au-st.on .au-stl{color:var(--fg);font-weight:600}
.au-list{margin-top:14px}
.au-list ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.au-list li{padding:12px 14px;border-radius:14px;background:var(--inner);font-size:14px;line-height:1.45}
/* fichas pastel */
.au-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.au-tile{all:unset;box-sizing:border-box;cursor:pointer;position:relative;min-height:150px;padding:18px;border-radius:20px;background:var(--t);color:var(--au-ink);display:flex;flex-direction:column;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.au-tile:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(20,25,40,.12)}
.au-tile:focus-visible{outline:2px solid var(--au-ink);outline-offset:3px}
.au-tile.on{box-shadow:0 0 0 2px var(--panel),0 0 0 4px var(--au-ink)}
.au-tt{font-weight:600;font-size:15px;line-height:1.25;max-width:70%}
.au-tile .au-rb{position:absolute;top:14px;right:14px;background:rgba(255,255,255,.55);border-color:transparent;color:var(--au-ink)}
.au-tu{margin-top:auto;font-size:12px;opacity:.7;max-width:72%;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.au-tn{position:absolute;right:14px;bottom:14px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.08);font:600 15px/1 var(--display)}
.au-open{margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.au-oi{padding:14px 16px;border-radius:16px;border:1px solid var(--line);border-left:5px solid var(--t);display:flex;flex-direction:column;gap:6px;font-size:14px}
/* tarjetas de historias */
.au-sc{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.au-scard{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;border:1px solid var(--line);background:var(--panel);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.au-scard:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(20,25,40,.12)}
.au-scard:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.au-scard.on{box-shadow:0 0 0 2px var(--accent)}
.au-img{position:relative;display:block;aspect-ratio:16/10;overflow:hidden;border-radius:16px;margin:8px 8px 0;background:var(--inner)}
.au-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.au-scard:hover .au-img img{transform:scale(1.04)}
.au-noimg{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(120% 120% at 20% 10%,color-mix(in srgb,var(--c) 75%,#fff),var(--c) 55%,color-mix(in srgb,var(--c) 70%,#000))}
.au-noimg .au-logo{max-width:46%;max-height:38%;object-fit:contain}
.au-noimg .au-logo-t{color:#fff;font:600 28px/1 var(--display)}
.au-img .au-rb{position:absolute;top:10px;right:10px}
.au-badge{position:absolute;top:10px;left:10px;font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:999px;color:#fff;background:#14171f}
.au-badge.cur{background:#3bab6a}.au-badge.fut{background:#e06a6a}
.au-sct{display:flex;flex-direction:column;gap:4px;padding:12px 16px 16px}
.au-sct b{font-size:15px;font-weight:600}
.au-sct span{font-size:13px;color:var(--muted);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
/* historia (feed) */
.au-feed{background:color-mix(in srgb,var(--panel) 92%,var(--inner));contain:size;min-height:680px;display:flex;flex-direction:column}
.au-fscroll{flex:1;min-height:0;overflow-y:auto;margin:0 -8px;padding:0 8px 6px;scrollbar-width:thin;-webkit-mask-image:linear-gradient(#000 calc(100% - 28px),transparent);mask-image:linear-gradient(#000 calc(100% - 28px),transparent)}
.au-fsub{margin:-8px 0 14px}
.au-fl-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.au-fi{display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px}
.au-anim .au-fi{animation:auUp .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d)}
.au-fl{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:6px;font-size:11px;font-weight:600;color:var(--muted);text-align:center}
.au-fic{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--inner);color:var(--fg)}
.au-fic .au-i{width:16px;height:16px}
.au-fc{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:8px}
.au-fc>p{font-size:13.5px;line-height:1.45}
.au-fc .au-img{margin:0;border-radius:12px}
.au-hook{font-weight:500}
.au-fch{display:flex;align-items:center;gap:10px}
.au-fct{display:flex;flex-direction:column;min-width:0;flex:1}
.au-fct b{font-size:14.5px;font-weight:600}
.au-fct span{font-size:12px;color:var(--muted)}
.au-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.au-chips .au-stack{margin-left:auto}
.au-chip{font-size:11.5px;font-weight:500;padding:3px 10px;border-radius:999px;border:1px solid var(--line)}
.au-chip.dk{background:var(--inner);border-color:transparent;margin-left:auto}
.au-msg{display:flex;align-items:center;gap:10px;margin-top:14px;padding:10px 10px 10px 14px;border-radius:999px;background:var(--inner)}
.au-msg>div{flex:1;min-width:0}
.au-msg .au-rv{font-size:13.5px}
.au-cta{margin-top:12px;width:100%;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;border:0;background:var(--ink);color:var(--on-ink);font-weight:600;cursor:pointer;transition:transform .2s}
.au-cta:hover:not(:disabled){transform:translateY(-1px)}
.au-cta:disabled{opacity:.45;cursor:not-allowed}
.au-note{font-size:12.5px;color:var(--muted);padding:0 4px}
.au-logo{display:block}
/* entradas: fade in + slide up con ease */
.au-first .au-in{animation:auUp .55s cubic-bezier(.2,.8,.2,1) both}
.au-first .au-main>.au-in:nth-child(2){animation-delay:.06s}.au-first .au-main>.au-in:nth-child(3){animation-delay:.12s}
.au-open.au-in{animation:auUp .4s cubic-bezier(.2,.8,.2,1) both}
@keyframes auUp{from{opacity:0;transform:translateY(14px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.au-in,.au-fi,.au-open{animation:none!important}.au-tile,.au-scard,.au-img img{transition:none}}
/* oscuro: las fichas pastel bajan un poco su brillo */
:root[data-theme="dark"] .au-tile{background:color-mix(in srgb,var(--t) 82%,#000)}
:root[data-theme="dark"] .au-scard:hover,:root[data-theme="dark"] .au-tile:hover{box-shadow:0 14px 28px rgba(0,0,0,.45)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .au-tile{background:color-mix(in srgb,var(--t) 82%,#000)}}
/* tablet y celular */
@media (max-width:1100px){.au-grid{grid-template-columns:minmax(0,1fr)}.au-feed{contain:none;min-height:0}.au-fscroll{overflow:visible;-webkit-mask-image:none;mask-image:none}}
@media (max-width:700px){
 .au-card{padding:16px;border-radius:18px}
 .au-pc-top{grid-template-columns:1fr;gap:14px}
 .au-ph{min-height:120px;flex-direction:row;justify-content:flex-start;padding:0 18px}
 .au-ph span{font-size:40px}
 .au-rows{grid-template-columns:1fr}
 .au-tiles{grid-template-columns:1fr}
 .au-tile{min-height:112px}
 .au-stats{gap:10px}.au-st b{font-size:19px}
 .au-ctx{border-radius:18px;flex-wrap:wrap;padding:10px 12px}.au-ctx label{width:100%}
 .au-head{align-items:flex-start}
 .au-fi{grid-template-columns:44px minmax(0,1fr)}
 .au-sc{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 -16px;padding:2px 16px 8px;scrollbar-width:none}
 .au-sc::-webkit-scrollbar{display:none}
 .au-scard{flex:0 0 78%;scroll-snap-align:start}
 .au-ch-head .au-pill{display:none}
 .au-ph{min-height:96px}
}
</style>`);
})();
