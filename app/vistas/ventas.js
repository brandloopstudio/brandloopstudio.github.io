/* Vistas rediseñadas (ventas) para la versión de prueba. Reemplazan funciones view* de index.html.
   Pipeline (viewPipe), Indicadores (viewTrack) y Documentos de ventas (viewExport).
   Usa los datos y acciones de la app: S.deals, S.metrics, S.quote, S.drafts, write(), col(), moveDeal(), exportQuote(), exportDeck(). */
(function(){
"use strict";

/* ---------- utilidades ---------- */
const DAY=864e5;
const SV=(p,w)=>`<svg viewBox="0 0 24 24" width="${w||16}" height="${w||16}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const I={
  check:SV('<path d="M20 6 9 17l-5-5"/>'),
  alert:SV('<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
  down:SV('<path d="M12 5v14M19 12l-7 7-7-7"/>'),
  up:SV('<path d="M12 19V5M5 12l7-7 7 7"/>'),
  next:SV('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  clock:SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  mail:SV('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
  chat:SV('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
  doc:SV('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  why:SV('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>'),
  todo:SV('<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'),
  print:SV('<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>'),
  hand:SV('<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 4 16.5L3 12.8a1.5 1.5 0 0 1 2.7-1.3L8 14"/>')
};
const cur=()=>{const c=client();return c&&c.id==="brandloop"?"USD":"GTQ"};
const M$=(n,cu)=>{cu=cu||cur();const v=Math.round(Number(n)||0).toLocaleString("en-US");return cu==="USD"?"$"+v:"Q "+v};
const M$k=(n,cu)=>{cu=cu||cur();n=Number(n)||0;const p=cu==="USD"?"$":"Q ";return n>=1e6?p+(n/1e6).toFixed(1).replace(/\.0$/,"")+" M":n>=1e4?p+Math.round(n/1e3)+" mil":M$(n,cu)};
const sumV=a=>a.reduce((x,d)=>x+(Number(d.value)||0),0);
const sinceOf=d=>Number(d.stageAt)||Number(d.updatedAt)||Number(d.createdAt)||Date.now();
const daysIn=d=>Math.max(0,Math.floor((Date.now()-sinceOf(d))/DAY));
const OPEN=["lead","contact","meeting","proposal"];
const isOpen=d=>OPEN.includes(d.stage);
const stLabel=k=>(STAGES.find(x=>x[0]===k)||[k,k])[1];
const SLOW=10;
const NEXT_DEF={lead:"Hacer el primer contacto por WhatsApp",contact:"Proponer un horario de reunión",meeting:"Enviar la propuesta",proposal:"Llamar para resolver dudas y cerrar",won:"Dar la bienvenida y arrancar",lost:"Volver a escribir en 3 meses"};
const nextOf=d=>d.next||NEXT_DEF[d.stage]||"";
const inits=n=>String(n||"?").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
const firstName=n=>String(n||"").split(/\s+/)[0]||"";
const fmtDay=t=>{if(!t)return "";const d=typeof t==="number"?new Date(t):new Date(String(t)+"T12:00:00");return d.toLocaleDateString("es",{day:"numeric",month:"short"})};
const plural=(n,a,b)=>n===1?a:(b||a+"s");
const listY=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];

/* mover de etapa: además de la etapa guarda desde cuándo está ahí y el historial */
moveDeal=function(id,stage,msg){const d=S.deals.find(x=>x.id===id);if(!d||d.stage===stage)return;const t=Date.now();const h=[...(Array.isArray(d.history)?d.history:[]),{stage,at:t}].slice(-20);write(()=>col("deals").doc(id).update({stage,updatedAt:t,stageAt:t,history:h,next:"",nextDate:""}),msg||"Movido a "+stLabel(stage))};
/* formulario de prospecto nuevo: misma acción (data-form="deal"), moneda de la marca */
dealForm=function(){
  return `<form class="panel" data-form="deal"><div class="ph"><div class="t"><h2>Nuevo prospecto</h2><span class="s">Una persona o empresa interesada. Entra a la etapa que elijas.</span></div><button type="button" class="x" data-act="toggleDeal" aria-label="Cerrar">${ic("x")}</button></div>
   <div class="grid3"><div class="field"><label for="dl-name">Nombre</label><input type="text" id="dl-name" data-draft="dl-name" placeholder="Ej. Ana López" required></div><div class="field"><label for="dl-co">Empresa</label><input type="text" id="dl-co" data-draft="dl-co"></div><div class="field"><label for="dl-val">Valor estimado (${cur()==="USD"?"$":"Q"})</label><input type="number" min="0" id="dl-val" data-draft="dl-val"></div></div>
   <div class="grid3"><div class="field"><label for="dl-src">De dónde llegó</label><select id="dl-src" data-draft="dl-src">${SOURCES.map(s=>`<option value="${s}">${esc(chLabel(s))}</option>`).join("")}</select></div><div class="field"><label for="dl-stage">Etapa</label><select id="dl-stage" data-draft="dl-stage">${STAGES.map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join("")}</select></div><div class="field"><label for="dl-close">Cierre esperado</label><input type="date" id="dl-close" data-draft="dl-close"></div></div>
   <div class="row"><button class="btn ink">Guardar prospecto</button></div></form>`;
};

/* ---------- estilos ---------- */
function css(){if(document.getElementById("vt-css"))return;const st=document.createElement("style");st.id="vt-css";st.textContent=`
.vs-greet{flex-wrap:nowrap;align-items:flex-end}.vs-greet .hello{flex:1 1 300px}.vs-greet>*{flex-shrink:0}.vs-greet>.hello{flex-shrink:1}
.vs-lead{display:flex;gap:16px;align-items:center;background:var(--panel);border-radius:var(--r-lg);padding:18px 22px;box-shadow:var(--shadow);position:relative;overflow:hidden}
.vs-lead::before{content:"";position:absolute;inset:0 auto 0 0;width:5px;background:var(--lc,var(--accent))}
.vs-lead .vs-li{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--lc,var(--accent)) 14%,transparent);color:var(--lc,var(--accent))}
.vs-lead .vs-li svg{width:22px;height:22px}
.vs-lead p{font-size:17px;line-height:1.45;flex:1;min-width:0}.vs-lead p b{font-weight:700}
.vs-lead .vs-la{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}
.vs-mini{display:flex;flex-direction:column;align-items:flex-start;gap:2px}.vs-mini .lbl{font-size:13px;color:var(--muted)}.vs-mini .num{font:600 28px/1.05 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.vs-pill{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;color:var(--pc);background:color-mix(in srgb,var(--pc) 13%,transparent);white-space:nowrap}
.vs-pill svg{width:13px;height:13px;flex:none}
.vs-src{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--muted);white-space:nowrap}.vs-src i{width:8px;height:8px;border-radius:50%;background:var(--c);flex:none}
.vs-h2{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}.vs-h2 .t{margin-right:auto;display:flex;flex-direction:column;gap:2px;max-width:760px}.vs-h2 h2{font-size:21px;font-weight:600}.vs-h2 .s{font-size:13.5px;color:var(--muted);line-height:1.45}
.vs-tip{position:fixed;z-index:80;pointer-events:none;background:var(--ink);color:var(--on-ink);font-size:13px;line-height:1.35;padding:8px 11px;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);max-width:260px;opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s}
.vs-tip.on{opacity:1;transform:none}.vs-tip b{display:block;font-size:13.5px}

/* pipeline */
.vp-how{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,.9fr);gap:0;align-items:stretch}
.vp-step{position:relative;text-align:left;border:0;background:transparent;padding:16px 26px 16px 30px;cursor:pointer;display:flex;flex-direction:column;gap:4px;border-radius:18px;color:var(--fg);transition:background .2s}
.vp-step:hover{background:var(--inner)}.vp-step[aria-pressed="true"]{background:color-mix(in srgb,var(--sc) 12%,var(--panel));box-shadow:inset 0 0 0 2px var(--sc)}
.vp-step .n{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:var(--muted)}
.vp-step .n i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--sc);color:#fff;font-style:normal;font-size:11.5px}
.vp-step b{font:600 30px/1.05 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.vp-step .v{font-size:13.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.vp-step .d{font-size:12.5px;color:var(--muted);line-height:1.35}
.vp-step .arr{position:absolute;right:-17px;top:50%;transform:translateY(-50%);z-index:2}
.vp-step .arr span{width:38px;height:38px;border-radius:50%;background:var(--panel);box-shadow:var(--shadow);display:grid;place-items:center;font-size:11.5px;font-weight:800;color:var(--fg);font-variant-numeric:tabular-nums;border:1px solid var(--line)}
.vp-end{display:flex;flex-direction:column;gap:8px;padding-left:26px;justify-content:center}
.vp-end button{border:0;text-align:left;cursor:pointer;display:flex;align-items:center;gap:8px;padding:10px 12px;flex-wrap:wrap;border-radius:14px;background:color-mix(in srgb,var(--sc) 10%,transparent);color:var(--fg);font-weight:600;font-size:14px}
.vp-end button[aria-pressed="true"]{box-shadow:inset 0 0 0 2px var(--sc)}
.vp-end button i{width:10px;height:10px;border-radius:50%;background:var(--sc);flex:none}
.vp-end button b{font:600 20px/1 var(--display);font-variant-numeric:tabular-nums}.vp-end button span{font-size:12.5px;color:var(--muted);margin-left:auto;font-variant-numeric:tabular-nums;font-weight:500}
.vp-flow{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(280px,1fr);gap:18px}
.vp-flowwrap{background:var(--inner);border-radius:var(--r-md);padding:14px 10px 8px;position:relative}
.vp-sk{width:100%;height:auto;display:block}
.vp-sk text{fill:var(--fg);font-size:13px;font-weight:600}.vp-sk .sn{fill:var(--muted);font-weight:500;font-size:12px}.vp-sk .sh{fill:var(--faint);font-size:10.5px;font-weight:700;letter-spacing:.12em}
.vp-sk path{fill-opacity:.34;transition:fill-opacity .25s,opacity .25s;cursor:pointer}
.vp-sk .nd{cursor:pointer;transition:opacity .25s}
.vp-sk .dim{opacity:.18}
.vp-flowwrap.hl .vp-sk path{fill-opacity:.06;opacity:1}.vp-flowwrap.hl .vp-sk path.on{fill-opacity:.78}
.vp-flowwrap.hl .vp-sk .nd{opacity:.3}.vp-flowwrap.hl .vp-sk .nd.on{opacity:1}
.vp-cap{display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--muted);padding:10px 8px 0;min-height:34px}.vp-cap b{color:var(--fg)}.vp-cap svg{flex:none}
.vp-srcs{display:flex;flex-direction:column;gap:4px}
.vp-srow{border:0;background:transparent;text-align:left;display:grid;grid-template-columns:1fr auto;gap:3px 10px;padding:7px 12px;border-radius:14px;cursor:pointer;color:var(--fg);transition:background .2s}
.vp-srow:hover,.vp-srow.on{background:var(--inner)}.vp-srow[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 12%,var(--panel));box-shadow:inset 0 0 0 2px var(--c)}
.vp-srow .nm{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14.5px}.vp-srow .nm i{width:10px;height:10px;border-radius:3px;background:var(--c)}
.vp-srow .vl{font:600 15px var(--display);font-variant-numeric:tabular-nums;text-align:right}
.vp-srow .br{grid-column:1/-1;height:6px;border-radius:99px;background:color-mix(in srgb,var(--fg) 7%,transparent);overflow:hidden}.vp-srow .br i{display:block;height:100%;border-radius:99px;background:var(--c)}
.vp-srow .mt{grid-column:1/-1;font-size:12.5px;color:var(--muted)}
.vp-best{margin-top:4px;padding:12px 14px;border-radius:14px;background:var(--accent-soft);font-size:13.5px;line-height:1.45}.vp-best b{font-weight:700}
.vp-board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) minmax(0,.95fr);gap:12px;align-items:start}
.vp-board .kcol{background:var(--inner);border:0;border-radius:var(--r-md);padding:12px;display:flex;flex-direction:column;gap:10px;min-height:220px;transition:background .2s,box-shadow .2s,opacity .2s}
.vp-board .kcol.is-sel{box-shadow:inset 0 0 0 2px var(--sc)}
.vp-board.has-sel .kcol:not(.is-sel){opacity:.5}
.vp-board .kcol.over{outline:2px dashed var(--sc);outline-offset:-3px;background:color-mix(in srgb,var(--sc) 8%,var(--inner))}
.vp-kh{display:flex;align-items:center;gap:8px;padding:2px 4px}.vp-kh i{width:10px;height:10px;border-radius:50%;background:var(--sc)}.vp-kh b{font-size:14px}.vp-kh span{margin-left:auto;font-size:12.5px;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums;background:var(--panel);border-radius:99px;padding:1px 8px}
.vp-kh2{font-size:12.5px;color:var(--muted);padding:0 4px;margin-top:-6px;font-variant-numeric:tabular-nums}
.vp-board .deal{background:var(--panel);border:0;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 1px 2px rgba(20,25,40,.05),0 4px 12px rgba(20,25,40,.05);cursor:pointer;transition:transform .18s cubic-bezier(.2,.8,.2,1),box-shadow .18s;position:relative}
.vp-board .deal[draggable=true]{cursor:grab}
.vp-board .deal:hover{transform:translateY(-2px);box-shadow:0 2px 4px rgba(20,25,40,.06),0 12px 24px rgba(20,25,40,.10)}
.vp-board .deal:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.vp-board .deal.dragging{opacity:.4;transform:rotate(-2deg)}
.vp-ct{display:flex;gap:10px;align-items:center;min-width:0}
.vp-av{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font-size:12px;font-weight:800;color:#fff;background:var(--c)}
.vp-ct div{min-width:0;display:flex;flex-direction:column}.vp-ct b{font-size:14px;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vp-ct div span{font-size:12.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vp-cv{display:flex;align-items:center;gap:8px;justify-content:space-between;flex-wrap:wrap}.vp-cv b{font:700 15.5px var(--display);font-variant-numeric:tabular-nums}
.vp-days{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;color:var(--muted)}.vp-days svg{width:13px;height:13px}.vp-days.slow{color:var(--bad)}
.vp-cn{font-size:12.5px;line-height:1.35;color:var(--fg);display:flex;gap:6px;align-items:flex-start;background:var(--inner);padding:7px 9px;border-radius:10px}.vp-cn svg{flex:none;width:13px;height:13px;margin-top:2px;color:var(--accent)}
.vp-empty{font-size:13px;color:var(--faint);text-align:center;padding:18px 6px;border:1.5px dashed var(--line);border-radius:14px}
.vp-closed{display:flex;flex-direction:column;gap:12px}.vp-closed .kcol{min-height:120px}
.vp-board .deal.mini{padding:9px 10px;gap:6px}.vp-board .deal.mini .vp-av{width:28px;height:28px;border-radius:9px;font-size:11px}
.vp-dr-bg{position:fixed;inset:0;background:rgba(10,12,18,.32);z-index:60;animation:vtf .2s ease}
.vp-dr{position:fixed;top:12px;right:12px;bottom:12px;width:min(440px,calc(100vw - 24px));background:var(--panel);z-index:61;border-radius:26px;box-shadow:0 30px 80px rgba(0,0,0,.25);display:flex;flex-direction:column;overflow:hidden;animation:vts .28s cubic-bezier(.2,.8,.2,1)}
@keyframes vtf{from{opacity:0}}@keyframes vts{from{transform:translateX(40px);opacity:0}}
.vp-drh{padding:22px 22px 18px;display:flex;gap:14px;align-items:flex-start;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 16%,var(--panel)),var(--panel) 75%)}
.vp-drh .vp-av{width:52px;height:52px;border-radius:16px;font-size:17px}
.vp-drh h2{font-size:22px;font-weight:700;line-height:1.15}.vp-drh p{color:var(--muted);font-size:14px;margin-top:2px}
.vp-drh .x{margin-left:auto}
.vp-drb{padding:4px 22px 22px;overflow:auto;display:flex;flex-direction:column;gap:18px}
.vp-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.vp-fact{background:var(--inner);border-radius:14px;padding:11px 12px;display:flex;flex-direction:column;gap:2px}.vp-fact span{font-size:12.5px;color:var(--muted)}.vp-fact b{font:600 18px/1.2 var(--display);font-variant-numeric:tabular-nums}.vp-fact b.slow{color:var(--bad)}
.vp-sec{display:flex;flex-direction:column;gap:8px}.vp-sec>h3{font-size:13px;font-weight:700;color:var(--muted);font-family:var(--body);letter-spacing:0}
.vp-nextbox{border-radius:16px;padding:14px;background:var(--accent-soft);display:flex;flex-direction:column;gap:8px}.vp-nextbox b{font-size:15.5px;line-height:1.35}.vp-nextbox span{font-size:13px;color:var(--muted)}
.vp-nextbox form{display:flex;gap:6px}.vp-nextbox input{flex:1;min-width:0;padding:8px 12px;border-radius:999px;border:1px solid var(--line);background:var(--panel);font-size:13.5px}
.vp-move{display:flex;gap:6px;flex-wrap:wrap}.vp-move button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:7px 12px;font-size:13px;font-weight:600;cursor:pointer;display:inline-flex;gap:6px;align-items:center;color:var(--fg)}
.vp-move button i{width:8px;height:8px;border-radius:50%;background:var(--sc)}.vp-move button[aria-current="true"]{background:var(--ink);color:var(--on-ink);border-color:var(--ink)}
.vp-contact{display:flex;gap:8px;flex-wrap:wrap}.vp-contact a{text-decoration:none;color:var(--fg)}
.vp-q{font-size:14.5px;line-height:1.45;padding:12px 14px;border-left:3px solid var(--c);background:var(--inner);border-radius:0 12px 12px 0}
.vp-tl{list-style:none;margin:0;padding:0 0 0 6px;display:flex;flex-direction:column}
.vp-tl li{position:relative;padding:0 0 14px 22px;font-size:13.5px;display:flex;justify-content:space-between;gap:10px}
.vp-tl li::before{content:"";position:absolute;left:0;top:4px;width:11px;height:11px;border-radius:50%;background:var(--sc);box-shadow:0 0 0 3px var(--panel)}
.vp-tl li::after{content:"";position:absolute;left:5px;top:16px;bottom:-2px;width:1.5px;background:var(--line)}.vp-tl li:last-child::after{display:none}
.vp-tl li span{color:var(--muted);font-variant-numeric:tabular-nums}
.vp-dra{display:flex;gap:8px;flex-wrap:wrap;padding:14px 22px;border-top:1px solid var(--line)}

/* indicadores */
.vt-sum{display:flex;gap:10px;align-items:flex-end}
.vt-cnt{border:0;cursor:pointer;color:var(--fg);text-align:left;transition:transform .18s,box-shadow .2s;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 14px;border-radius:16px;background:var(--panel);box-shadow:var(--shadow);min-width:96px}
.vt-cnt:hover{transform:translateY(-2px)}.vt-cnt[aria-pressed="true"]{box-shadow:inset 0 0 0 2px var(--pc),var(--shadow)}
.vt-cnt b{font:600 26px/1 var(--display);color:var(--pc)}.vt-cnt span{font-size:12.5px;color:var(--muted);display:flex;gap:5px;align-items:center;font-weight:600}.vt-cnt span svg{width:13px;height:13px;color:var(--pc)}
.vt-main{display:grid;grid-template-columns:minmax(300px,.8fr) minmax(0,1.4fr);gap:18px;align-items:start}
.vt-list{display:flex;flex-direction:column;gap:8px}
.vt-row{border:0;text-align:left;background:var(--inner);border-radius:18px;padding:12px 14px 12px 18px;display:grid;grid-template-columns:1fr 92px;grid-template-areas:"n sp" "v sp" "b b";gap:2px 12px;cursor:pointer;position:relative;overflow:hidden;color:var(--fg);transition:background .2s,box-shadow .2s,transform .18s}
.vt-row::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:var(--pc)}
.vt-row:hover{transform:translateX(2px)}.vt-row[aria-pressed="true"]{background:var(--panel);box-shadow:inset 0 0 0 2px var(--pc),var(--shadow)}
.vt-row .n{grid-area:n;display:flex;align-items:center;gap:8px;font-weight:700;font-size:14.5px;min-width:0}.vt-row .n span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vt-row .v{grid-area:v;display:flex;align-items:baseline;gap:8px;font-size:13px;color:var(--muted)}.vt-row .v b{font:600 20px var(--display);color:var(--fg);font-variant-numeric:tabular-nums}
.vt-row svg.sp{grid-area:sp;width:92px;height:38px;align-self:center}
.vt-row .b{grid-area:b;margin-top:8px;height:7px;border-radius:99px;background:color-mix(in srgb,var(--fg) 8%,transparent);position:relative}
.vt-row .b i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--pc)}
.vt-det{display:flex;flex-direction:column;gap:16px}
.vt-dtop{display:flex;gap:14px;align-items:flex-start}
.vt-dtop .t{flex:1;min-width:0}.vt-dtop h2{font-size:26px;font-weight:700;letter-spacing:-.02em}.vt-dtop p{color:var(--muted);font-size:14.5px;margin-top:4px;line-height:1.45}
.vt-big{display:flex;align-items:flex-end;gap:22px;flex-wrap:wrap}
.vt-big .val{font:600 54px/1 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.vt-big .meta{display:flex;flex-direction:column;gap:6px;padding-bottom:6px}
.vt-big .meta span{font-size:13.5px;color:var(--muted)}
.vt-gauge{flex:1;min-width:220px;display:flex;flex-direction:column;gap:8px;padding-bottom:8px}
.vt-gauge .tr{height:12px;border-radius:99px;background:color-mix(in srgb,var(--fg) 8%,transparent);position:relative}
.vt-gauge .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--pc)}
.vt-gauge .tr u{position:absolute;top:-5px;bottom:-5px;width:2px;background:var(--fg);left:calc(var(--tg) - 1px)}
.vt-gauge .lg{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--muted)}.vt-gauge .lg b{color:var(--fg)}
.vt-chart{position:relative;background:var(--inner);border-radius:var(--r-md);padding:14px 12px 6px}
.vt-chart svg{width:100%;height:auto;display:block;overflow:visible}
.vt-chart .gl{stroke:var(--line);stroke-width:1}.vt-chart .ax{fill:var(--muted);font-size:12px}
.vt-chart .tg{stroke:var(--fg);stroke-width:1.5;stroke-dasharray:5 5;opacity:.5}.vt-chart .tgl{fill:var(--fg);font-size:12px;font-weight:700;opacity:.7}
.vt-chart .ln{fill:none;stroke:var(--pc);stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}
.vt-chart .ar{fill:var(--pc);opacity:.1}
.vt-chart .pt circle{fill:var(--panel);stroke:var(--pc);stroke-width:2.5;transition:r .15s}
.vt-chart .pt .hit{fill:transparent;cursor:crosshair}.vt-chart .pt .gd{stroke:var(--fg);stroke-width:1;opacity:0;stroke-dasharray:3 3}
.vt-chart .pt:hover circle{r:7}.vt-chart .pt:hover .gd{opacity:.35}
.vt-chart .pt.last circle{fill:var(--pc)}
.vt-chart .vl{fill:var(--fg);font-size:13px;font-weight:700}
.vt-why{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.vt-card{border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:6px;background:var(--inner)}
.vt-card h3{display:flex;gap:8px;align-items:center;font-size:14px;font-weight:700;font-family:var(--body)}.vt-card h3 svg{width:18px;height:18px;color:var(--muted)}
.vt-card p{font-size:14.5px;line-height:1.5}
.vt-card.do{background:color-mix(in srgb,var(--pc) 10%,var(--panel));box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--pc) 35%,transparent)}.vt-card.do h3 svg{color:var(--pc)}
.vt-log{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;padding-top:14px;border-top:1px solid var(--line)}.vt-log .field{flex:0 1 160px}.vt-log .hint{flex:1 1 180px;font-size:13px}
.vt-auto{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.vt-at{border:0;text-align:left;background:var(--inner);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px;cursor:pointer;color:var(--fg);transition:transform .18s,background .2s}
.vt-at:hover{transform:translateY(-2px);background:var(--card);box-shadow:var(--shadow)}
.vt-at .l{display:flex;gap:7px;align-items:center;font-size:13px;color:var(--muted);font-weight:600}.vt-at .l i{width:8px;height:8px;border-radius:50%;background:var(--chc,var(--accent))}
.vt-at b{font:600 22px/1.2 var(--display);font-variant-numeric:tabular-nums}.vt-at span.s{font-size:12.5px;color:var(--muted)}

/* documentos */
.vx-for{display:flex;flex-direction:column;gap:4px;min-width:260px}.vx-for label{font-size:13px;color:var(--muted)}
.vx-for select{padding:10px 14px;border-radius:999px;border:1px solid var(--line);background:var(--card);font-weight:600;font-size:14px;color:var(--fg)}
.vx-gal{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.vx-doc{border:0;text-align:left;background:var(--panel);border-radius:var(--r-lg);padding:12px 12px 16px;display:flex;flex-direction:column;gap:10px;cursor:pointer;box-shadow:var(--shadow);color:var(--fg);transition:transform .22s cubic-bezier(.2,.8,.2,1),box-shadow .22s}
.vx-doc:hover{transform:translateY(-4px);box-shadow:0 2px 4px rgba(20,25,40,.05),0 22px 44px rgba(20,25,40,.12)}
.vx-doc[aria-pressed="true"]{box-shadow:inset 0 0 0 2.5px var(--accent),var(--shadow)}
.vx-thumb{width:100%;align-self:stretch;height:186px;border-radius:18px;background:linear-gradient(160deg,color-mix(in srgb,var(--bc,var(--accent)) 22%,var(--inner)),var(--inner) 80%);position:relative;overflow:hidden;display:flex;justify-content:center;align-items:flex-start;padding-top:18px}
.vx-thumb .vq-sc{box-shadow:0 10px 30px rgba(20,20,30,.18);border-radius:6px;overflow:hidden;flex:none;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.vx-thumb.wide{align-items:center;padding-top:0}
.vx-doc:hover .vx-thumb .vq-sc{transform:translateY(-6px) rotate(-1.5deg)}
.vx-doc .tp{display:flex;gap:8px;align-items:center;padding:0 4px}.vx-doc h3{font-size:17px;font-weight:700}
.vx-fmt{position:absolute;left:10px;top:10px;font-size:11.5px;font-weight:800;padding:3px 9px;border-radius:8px;background:var(--panel);color:var(--fg);box-shadow:0 2px 6px rgba(0,0,0,.08)}
.vx-doc p{font-size:13.5px;color:var(--muted);line-height:1.45;padding:0 4px}
.vx-doc .go{display:inline-flex;gap:6px;align-items:center;font-size:13.5px;font-weight:700;color:var(--accent);margin-top:auto;padding:0 4px}
.vx-ws{display:grid;grid-template-columns:minmax(320px,1fr) minmax(0,1.05fr);gap:22px;align-items:start}
.vx-ed{display:flex;flex-direction:column;gap:14px;min-width:0}
.vx-pvw{background:var(--inner);border-radius:var(--r-md);padding:22px;display:flex;justify-content:center;overflow:hidden}
.vx-pvw .vq-sc{box-shadow:0 18px 50px rgba(20,20,30,.16);border-radius:8px;overflow:hidden}
.vx-items{display:flex;flex-direction:column;gap:6px}
.vx-it{display:grid;grid-template-columns:1fr 64px 104px 30px;gap:6px;align-items:center}
.vx-it input{padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card);font-size:13.5px;min-width:0}
.vx-it.h{font-size:12px;color:var(--muted);font-weight:600}
.vx-tot{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:var(--inner);border-radius:16px;padding:12px 14px}
.vx-tot .big{font:700 24px var(--display);font-variant-numeric:tabular-nums}
.vx-acts{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.vx-mailer{border-radius:20px;overflow:hidden;background:var(--card);box-shadow:inset 0 0 0 1px var(--line),var(--shadow)}
.vx-mbar{display:flex;gap:6px;align-items:center;padding:10px 14px;background:var(--inner)}.vx-mbar i{width:10px;height:10px;border-radius:50%;background:var(--line)}.vx-mbar span{margin-left:8px;font-size:12.5px;color:var(--muted);font-weight:600}
.vx-mrow{display:flex;align-items:center;gap:10px;padding:2px 16px;border-bottom:1px solid var(--line)}.vx-mrow label{font-size:13px;color:var(--muted);width:56px;flex:none}
.vx-mrow input{flex:1;border:0;background:transparent;padding:10px 0;font-size:14px;min-width:0;font-weight:600}
.vx-mailer textarea{width:100%;border:0;background:transparent;padding:16px;min-height:330px;font-size:14.5px;line-height:1.6;resize:vertical;display:block}
.vx-mailer input:focus,.vx-mailer textarea:focus{outline:none}.vx-mailer:focus-within{box-shadow:inset 0 0 0 2px var(--accent),var(--shadow)}
.vx-tpl{display:flex;gap:6px;flex-wrap:wrap}
.vx-slides{display:grid;grid-template-columns:1fr 1fr;gap:12px;justify-items:center}
.vx-note{font-size:13.5px;color:var(--muted);line-height:1.5;background:var(--inner);border-radius:14px;padding:12px 14px}.vx-note b{color:var(--fg)}
@media (max-width:1180px){.vx-gal{grid-template-columns:repeat(2,minmax(0,1fr))}.vp-flow,.vt-main,.vx-ws{grid-template-columns:1fr}.vp-board{grid-template-columns:repeat(5,minmax(200px,1fr));overflow:auto}.vp-how{grid-template-columns:repeat(2,1fr)}.vt-why{grid-template-columns:1fr}}
:root[data-theme="dark"] .vp-board .deal{box-shadow:0 1px 2px rgba(0,0,0,.4)}
:root[data-theme="dark"] .vp-dr-bg{background:rgba(0,0,0,.55)}
@media (prefers-reduced-motion:reduce){.vp-board .deal,.vx-doc,.vt-row,.vx-thumb .vq-sc{transition:none}.vp-dr,.vp-dr-bg{animation:none}}
${PAGE_CSS}`;document.head.appendChild(st)}

/* ---------- tooltip compartido ---------- */
function tip(el,html){let t=document.getElementById("vs-tip");if(!t){t=document.createElement("div");t.id="vs-tip";t.className="vs-tip";t.setAttribute("role","status");document.body.appendChild(t)}
  if(!el){t.classList.remove("on");return}t.innerHTML=html;const r=el.getBoundingClientRect();t.classList.add("on");const w=t.offsetWidth,h=t.offsetHeight;let x=r.left+r.width/2-w/2,y=r.top-h-10;if(y<8)y=r.bottom+10;x=Math.max(8,Math.min(innerWidth-w-8,x));t.style.left=x+"px";t.style.top=y+"px"}

/* =====================================================================
   PIPELINE
   ===================================================================== */
const dealW=(d,by)=>by==="value"?Math.max(0,Number(d.value)||0):1;
function reachIx(d){let mx=OPEN.indexOf(d.stage);if(d.stage==="won")mx=4;
  if(Array.isArray(d.history))d.history.forEach(h=>{const i=h.stage==="won"?4:OPEN.indexOf(h.stage);if(i>mx)mx=i});
  if(d.stage==="lost"&&mx<0)mx=0;return mx}

function sankey(D,by,selS,selK){
  if(!D.length)return "";
  const W=580,top=8,gap=12,nodeW=12,x0=112,x1=W-150;
  const left=SOURCES.filter(s=>D.some(d=>(d.source||"Otro")===s&&dealW(d,by)>0));
  const right=STAGES.filter(([k])=>D.some(d=>d.stage===k&&dealW(d,by)>0));
  const tot=D.reduce((a,d)=>a+dealW(d,by),0);if(!tot||!left.length)return `<p class="hint">Agrega montos a los prospectos para ver el flujo por dinero.</p>`;
  const n=Math.max(left.length,right.length);const H=Math.max(300,n*58);const sc=(H-gap*(n-1))/tot;
  const lw=s=>D.filter(d=>(d.source||"Otro")===s).reduce((a,d)=>a+dealW(d,by),0);
  const rw=k=>D.filter(d=>d.stage===k).reduce((a,d)=>a+dealW(d,by),0);
  const lh=left.reduce((a,s)=>a+lw(s)*sc,0)+gap*(left.length-1),rh=right.reduce((a,[k])=>a+rw(k)*sc,0)+gap*(right.length-1);
  let y=top+(H-lh)/2;const L={};left.forEach(s=>{L[s]={y,h:lw(s)*sc,o:0};y+=lw(s)*sc+gap});
  y=top+(H-rh)/2;const R={};right.forEach(([k])=>{R[k]={y,h:rw(k)*sc,o:0};y+=rw(k)*sc+gap});
  const fmt=w=>by==="value"?M$k(w):String(w);
  const dimF=(s,k)=>(selS&&s!==selS)||(selK&&k!==selK);
  let flows="";const xm=(x0+nodeW+x1)/2;
  for(const s of left)for(const [k] of right){const ds=D.filter(d=>(d.source||"Otro")===s&&d.stage===k);const w=ds.reduce((a,d)=>a+dealW(d,by),0);if(!w)continue;const h=w*sc;const ya=L[s].y+L[s].o,yb=R[k].y+R[k].o;L[s].o+=h;R[k].o+=h;
    flows+=`<path data-vs="${esc(s)}" data-vk="${k}" data-n="${ds.length}" data-v="${sumV(ds)}" class="${dimF(s,k)?"dim":""}" d="M${x0+nodeW} ${ya.toFixed(1)}C${xm} ${ya.toFixed(1)} ${xm} ${yb.toFixed(1)} ${x1} ${yb.toFixed(1)}L${x1} ${(yb+h).toFixed(1)}C${xm} ${(yb+h).toFixed(1)} ${xm} ${(ya+h).toFixed(1)} ${x0+nodeW} ${(ya+h).toFixed(1)}Z" style="fill:${srcColor(s)}"/>`}
  const ln=left.map(s=>`<g class="nd ${selS&&s!==selS?"dim":""}" data-vs="${esc(s)}" data-act="vpSrc" data-v="${esc(s)}"><rect x="${x0}" y="${L[s].y.toFixed(1)}" width="${nodeW}" height="${Math.max(3,L[s].h).toFixed(1)}" rx="4" style="fill:${srcColor(s)}"/><text x="${x0-10}" y="${(L[s].y+L[s].h/2).toFixed(1)}" text-anchor="end" dominant-baseline="middle">${esc(chLabel(s))}<tspan class="sn" dx="6">${esc(fmt(lw(s)))}</tspan></text></g>`).join("");
  const rn=right.map(([k,l])=>`<g class="nd ${selK&&k!==selK?"dim":""}" data-vk="${k}" data-act="vpStage" data-v="${k}"><rect x="${x1}" y="${R[k].y.toFixed(1)}" width="${nodeW}" height="${Math.max(3,R[k].h).toFixed(1)}" rx="4" style="fill:${STAGE_C[k]}"/><text x="${x1+nodeW+10}" y="${(R[k].y+R[k].h/2-8).toFixed(1)}" dominant-baseline="middle">${esc(l)}</text><text class="sn" x="${x1+nodeW+10}" y="${(R[k].y+R[k].h/2+9).toFixed(1)}" dominant-baseline="middle">${esc(fmt(rw(k)))} · ${Math.round(rw(k)/tot*100)}%</text></g>`).join("");
  return `<svg class="vp-sk" viewBox="0 0 ${W} ${H+top*2+16}" role="img" aria-label="Flujo de prospectos: de qué canal vienen y en qué etapa están">${flows}${ln}${rn}<text x="${x0+6}" y="${H+top*2+12}" class="sh" text-anchor="middle">DE DÓNDE VIENEN</text><text x="${x1+6}" y="${H+top*2+12}" class="sh" text-anchor="middle">DÓNDE ESTÁN HOY</text></svg>`;
}

function card(d,mini){
  const c=srcColor(d.source||"Otro"),dy=daysIn(d),slow=isOpen(d)&&dy>SLOW,w=S.canWrite;
  return `<div class="deal vp-card ${mini?"mini":""}" ${w?`draggable="true" data-deal="${esc(d.id)}"`:""} data-act="vpOpen" data-id="${esc(d.id)}" tabindex="0" role="button" aria-label="Ver ficha de ${esc(d.name)}">
   <div class="vp-ct"><span class="vp-av" style="--c:${c}">${esc(inits(d.name))}</span><div><b>${esc(d.name)}</b><span>${esc(d.company||d.role||"")}</span></div></div>
   ${mini?`<div class="vp-cv"><b>${esc(M$(d.value))}</b><span class="vs-src" style="--c:${c}"><i></i>${esc(chLabel(d.source||"Otro"))}</span></div>`:
   `<div class="vp-cv"><b>${d.value?esc(M$(d.value)):'<span class="hint">Sin monto</span>'}</b><span class="vp-days ${slow?"slow":""}" title="Días en esta etapa">${slow?I.alert:I.clock}${dy} ${plural(dy,"día")}</span></div>
   <div class="vp-cn">${I.next}<span>${esc(nextOf(d))}</span></div>
   <span class="vs-src" style="--c:${c}"><i></i>${esc(chLabel(d.source||"Otro"))}</span>`}</div>`;
}

function drawer(d){
  const c=srcColor(d.source||"Otro"),dy=daysIn(d),slow=isOpen(d)&&dy>SLOW,w=S.canWrite;
  const hist=(Array.isArray(d.history)&&d.history.length?d.history:[{stage:d.stage,at:sinceOf(d)}]).slice().reverse();
  const phone=String(d.phone||"").replace(/[^0-9]/g,"");
  const want=d.product||String(d.question||"").replace(/^Me interesa /i,"").replace(/\.$/,"");
  return `<div class="vp-dr-bg" data-act="vpClose"></div><aside class="vp-dr" role="dialog" aria-modal="true" aria-label="Ficha de ${esc(d.name)}" style="--c:${c}">
   <div class="vp-drh"><span class="vp-av" style="--c:${c}">${esc(inits(d.name))}</span><div><h2>${esc(d.name)}</h2><p>${esc([d.role,d.company].filter(Boolean).join(" · "))}</p><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><span class="vs-pill" style="--pc:${STAGE_C[d.stage]||"var(--muted)"}">${esc(stLabel(d.stage))}</span><span class="vs-pill" style="--pc:${c}">Llegó por ${esc(chLabel(d.source||"Otro"))}</span></div></div><button class="x" data-act="vpClose" aria-label="Cerrar ficha">${ic("x")}</button></div>
   <div class="vp-drb">
    <div class="vp-facts"><div class="vp-fact"><span>Valor</span><b>${d.value?esc(M$(d.value)):"Sin monto"}</b></div><div class="vp-fact"><span>Días en ${esc(stLabel(d.stage).toLowerCase())}</span><b class="${slow?"slow":""}">${dy} ${plural(dy,"día")}</b></div><div class="vp-fact"><span>Le interesa</span><b style="font-size:15px">${esc(want?want.charAt(0).toUpperCase()+want.slice(1):"Sin dato")}</b></div><div class="vp-fact"><span>Cierre esperado</span><b style="font-size:15px">${d.close?esc(fmtDay(d.close)):"Sin fecha"}</b></div></div>
    ${slow?`<div class="vs-pill" style="--pc:var(--bad);white-space:normal;padding:9px 12px;font-size:13px;border-radius:12px">${I.alert} Lleva más de ${SLOW} días sin avanzar. Haz el siguiente paso hoy.</div>`:""}
    <div class="vp-sec"><h3>Siguiente paso</h3><div class="vp-nextbox"><b>${esc(nextOf(d))}</b>${d.nextDate?`<span>Para el ${esc(fmtDay(d.nextDate))}</span>`:""}
     ${w?`<form data-vpnext="${esc(d.id)}"><input type="text" id="vp-next-${esc(d.id)}" data-draft="vp-next-${esc(d.id)}" placeholder="Cambiar el siguiente paso" aria-label="Nuevo siguiente paso"><button class="btn ink sm">Guardar</button></form>`:""}</div></div>
    ${w?`<div class="vp-sec"><h3>Mover a otra etapa</h3><div class="vp-move">${STAGES.map(([k,l])=>`<button data-act="vpMove" data-id="${esc(d.id)}" data-v="${k}" style="--sc:${STAGE_C[k]}" ${k===d.stage?'aria-current="true"':""}><i></i>${esc(l)}</button>`).join("")}</div></div>`:""}
    ${d.question?`<div class="vp-sec"><h3>Lo que nos dijo</h3><p class="vp-q">“${esc(d.question)}”</p></div>`:""}
    ${d.email||phone?`<div class="vp-sec"><h3>Contacto</h3><div class="vp-contact">${phone?`<a class="btn sm" href="https://wa.me/${esc(phone)}" target="_blank" rel="noopener" data-autoc="${esc(d.id)}">${I.chat} WhatsApp</a>`:""}${d.email?`<a class="btn sm" href="mailto:${esc(d.email)}" data-autoc="${esc(d.id)}">${I.mail} ${esc(d.email)}</a>`:""}</div>${d.stage==="lead"?`<span class="hint" style="font-size:12.5px">Si le escribes desde aquí, pasa solo a Contactado.</span>`:""}</div>`:""}
    ${d.lossReason&&d.stage==="lost"?`<div class="vp-sec"><h3>Por qué se perdió</h3><p class="vp-q">${esc(d.lossReason)}</p></div>`:""}
    <div class="vp-sec"><h3>Recorrido</h3><ol class="vp-tl">${hist.map(h=>`<li style="--sc:${STAGE_C[h.stage]||"var(--faint)"}"><b>${esc(stLabel(h.stage))}</b><span>${esc(fmtDay(Number(h.at)))}</span></li>`).join("")}</ol></div>
    ${d.campaign?`<p class="hint" style="font-size:13px">Vino de: ${esc(d.campaign)}</p>`:""}
   </div>
   <div class="vp-dra"><button class="btn ink sm" data-act="vpDocs" data-id="${esc(d.id)}">${I.doc} Preparar propuesta y cotización</button>${w?(S.confirm===d.id?`<button class="btn sm" style="color:var(--bad)" data-act="delDeal" data-id="${esc(d.id)}">Sí, eliminar</button><button class="btn ghost sm" data-act="cancelDel">No</button>`:`<button class="btn ghost sm" data-act="askDel" data-id="${esc(d.id)}">Eliminar</button>`):""}</div>
  </aside>`;
}

viewPipe=function(c){
  css();tip(null);
  if(S.vpCid!==S.cid){S.vpCid=S.cid;S.vpOpen=null;S.vpSrc="";S.vpStage=""}
  const by=S.sankeyBy||"count",All=S.deals||[],fs=S.vpSrc||"",fk=S.vpStage||"";
  const D=fs?All.filter(d=>(d.source||"Otro")===fs):All;
  const open=All.filter(isOpen),won=All.filter(d=>d.stage==="won"),lost=All.filter(d=>d.stage==="lost");
  const rate=won.length+lost.length?Math.round(won.length/(won.length+lost.length)*100):null;
  const slow=open.filter(d=>daysIn(d)>SLOW).sort((a,b)=>daysIn(b)-daysIn(a));
  const srcs=SOURCES.map(s=>{const ds=All.filter(d=>(d.source||"Otro")===s);return {s,ds,n:ds.length,v:sumV(ds),won:ds.filter(d=>d.stage==="won")}}).filter(x=>x.n).sort((a,b)=>b.v-a.v||b.n-a.n);
  const mxV=Math.max(1,...srcs.map(x=>x.v));
  const bestWon=srcs.slice().sort((a,b)=>sumV(b.won)-sumV(a.won))[0];
  let lead="";
  if(!All.length)lead=`Todavía no hay prospectos. Agrega el primero con el botón <b>Prospecto</b>.`;
  else lead=`Tienes <b>${open.length} ${plural(open.length,"prospecto")} ${plural(open.length,"abierto")} por ${esc(M$(sumV(open)))}</b>. `+(slow.length?`Ojo: <b>${esc(listY(slow.slice(0,3).map(d=>firstName(d.name))))}</b> ${slow.length===1?"lleva":"llevan"} más de ${SLOW} días sin avanzar.`:`Ninguno lleva más de ${SLOW} días quieto.`)+(srcs[0]?` El canal que más dinero trae es <b>${esc(chLabel(srcs[0].s))}</b>.`:"");
  const reached=k=>All.filter(d=>reachIx(d)>=k).length;
  const desc={lead:"Llegó y espera respuesta",contact:"Ya le escribiste",meeting:"Se reunieron o vio la demo",proposal:"Tiene precio en la mano"};
  const steps=OPEN.map((k,i)=>{const ds=All.filter(d=>d.stage===k);const pass=i<3&&reached(i)?Math.round(reached(i+1)/reached(i)*100):null;
    return `<button class="vp-step" data-act="vpStage" data-v="${k}" aria-pressed="${fk===k}" style="--sc:${STAGE_C[k]}"><span class="n"><i>${i+1}</i>${esc(stLabel(k))}</span><b>${ds.length}</b><span class="v">${esc(M$(sumV(ds)))}</span><span class="d">${desc[k]}</span>${pass!=null?`<span class="arr" title="De cada 100 que llegan a ${esc(stLabel(k))}, ${pass} pasan a ${esc(stLabel(OPEN[i+1]))}"><span>${pass}%</span></span>`:""}</button>`}).join("");
  const ends=[["won",won],["lost",lost]].map(([k,ds])=>`<button data-act="vpStage" data-v="${k}" aria-pressed="${fk===k}" style="--sc:${STAGE_C[k]}"><i></i><b>${ds.length}</b>${esc(stLabel(k))}<span>${esc(M$(sumV(ds)))}</span></button>`).join("");
  const kcol=(k,mini)=>{const ds=D.filter(d=>d.stage===k).sort((a,b)=>daysIn(b)-daysIn(a));return `<div class="kcol ${fk===k?"is-sel":""}" data-stage="${k}" style="--sc:${STAGE_C[k]}"><div class="vp-kh"><i></i><b>${esc(stLabel(k))}</b><span>${ds.length}</span></div><div class="vp-kh2">${esc(M$(sumV(ds)))}</div>${ds.map(d=>card(d,mini)).join("")||`<div class="vp-empty">${S.canWrite?"Suelta aquí una tarjeta":"Sin prospectos"}</div>`}</div>`};
  const sel=S.vpOpen&&All.find(d=>d.id===S.vpOpen);
  return `<section class="greet vs-greet"><div class="hello"><h1>Pipeline</h1><p class="sub">Cada persona interesada en ${esc(c.name)}: de dónde llegó y qué tan cerca está de comprar.</p></div>
   <div class="vs-mini"><span class="lbl">En juego</span><span class="num">${esc(M$(sumV(open)))}</span></div>
   <div class="vs-mini"><span class="lbl">Ganado</span><span class="num" style="color:var(--ok)">${esc(M$(sumV(won)))}</span></div>
   <div class="vs-mini"><span class="lbl">Tasa de cierre</span><span class="num">${rate==null?"—":rate+"%"}</span></div>
   ${S.canWrite?`<button class="btn ink" data-act="toggleDeal">${ic("plus")} Prospecto</button>`:""}</section>
   ${S.showNewDeal?dealForm():""}
   <div class="vs-lead" style="--lc:${slow.length?"var(--warn)":"var(--ok)"}"><span class="vs-li">${slow.length?I.alert:I.check}</span><p>${lead}</p>${slow.length?`<div class="vs-la"><button class="btn sm" data-act="vpOpen" data-id="${esc(slow[0].id)}">Ver a ${esc(firstName(slow[0].name))}</button></div>`:""}</div>
   <article class="panel"><div class="vs-h2"><div class="t"><h2>Cómo funciona</h2><span class="s">Cada interesado avanza de izquierda a derecha hasta que se gana o se pierde. El círculo dice cuántos de cada 100 pasan a la siguiente etapa. Toca una etapa para verla en el tablero.</span></div>${fk||fs?`<button class="btn sm" data-act="vpClear">Quitar filtro</button>`:""}<button class="btn sm" data-act="view" data-v="funnel">Ver el embudo completo ${I.next}</button></div>
    <div class="vp-how">${steps}<div class="vp-end">${ends}</div></div></article>
   <article class="panel"><div class="vs-h2"><div class="t"><h2>De dónde vienen y dónde están</h2><span class="s">Cada franja es un grupo de prospectos: sale del canal por donde llegó y termina en su etapa de hoy.</span></div><div class="filters"><button data-act="sankeyBy" data-v="count" aria-pressed="${by==="count"}">Por número</button><button data-act="sankeyBy" data-v="value" aria-pressed="${by==="value"}">Por dinero</button></div></div>
    ${All.length?`<div class="vp-flow"><div><div class="vp-flowwrap">${sankey(All,by,fs,fk)}</div><div class="vp-cap" id="vp-cap">${I.hand}<span>Pasa el cursor por un canal, una franja o una etapa para seguir su camino. Tócalo para filtrar el tablero.</span></div></div>
     <div class="vp-srcs"><span class="hint" style="font-size:13px;font-weight:600;padding:0 12px 4px">Canales, del que más dinero trae al que menos</span>${srcs.map(x=>`<button class="vp-srow" data-vs="${esc(x.s)}" data-act="vpSrc" data-v="${esc(x.s)}" aria-pressed="${fs===x.s}" style="--c:${srcColor(x.s)}"><span class="nm"><i></i>${esc(chLabel(x.s))}</span><span class="vl">${esc(M$(x.v))}</span><span class="br"><i style="width:${Math.max(4,Math.round(x.v/mxV*100))}%"></i></span><span class="mt">${x.n} ${plural(x.n,"prospecto")}${x.won.length?` · ${x.won.length} ${plural(x.won.length,"ganado")}`:""}</span></button>`).join("")}
     ${bestWon&&bestWon.won.length?`<p class="vp-best"><b>${esc(chLabel(bestWon.s))}</b> es el canal que más ventas cerró: ${esc(M$(sumV(bestWon.won)))}. Cuídalo y pide más de ese tipo.</p>`:""}</div></div>`:`<p class="hint">Agrega tu primer prospecto para ver el flujo.</p>`}
   </article>
   <article class="panel"><div class="vs-h2"><div class="t"><h2>Tablero de prospectos</h2><span class="s">${S.canWrite?"Arrastra una tarjeta a otra columna cuando el prospecto avance. Toca una tarjeta para ver su ficha.":"Toca una tarjeta para ver su ficha."}</span></div>
     <div class="filters" role="group" aria-label="Filtrar por canal"><button data-act="vpSrc" data-v="" aria-pressed="${!fs}">Todos</button>${srcs.map(x=>`<button data-act="vpSrc" data-v="${esc(x.s)}" aria-pressed="${fs===x.s}" style="--chc:${srcColor(x.s)}"><i class="dot"></i>${esc(chLabel(x.s))}</button>`).join("")}</div></div>
    <div class="vp-board ${fk?"has-sel":""}">${OPEN.map(k=>kcol(k)).join("")}<div class="vp-closed">${kcol("won",true)}${kcol("lost",true)}</div></div>
    ${All.length?`<button class="btn sm" style="align-self:flex-start" data-act="ask" data-q="Analiza mi pipeline: ¿qué canal trae mejores prospectos, dónde se atoran y qué hago esta semana para cerrar más?">${ic("spark")} Pedirle a Loop un plan para cerrar más</button>`:""}
   </article>
   ${sel?drawer(sel):""}`;
};

Object.assign(A,{
  vpSrc:b=>{const v=b.dataset.v||"";S.vpSrc=v&&S.vpSrc===v?"":v;render()},
  vpStage:b=>{const v=b.dataset.v||"";S.vpStage=S.vpStage===v?"":v;render();if(S.vpStage)setTimeout(()=>document.querySelector(`.vp-board .kcol[data-stage="${v}"]`)?.scrollIntoView({behavior:"smooth",block:"center"}),30)},
  vpClear:()=>{S.vpSrc="";S.vpStage="";render()},
  vpOpen:(b,e)=>{if(e&&e.target&&e.target.closest&&e.target.closest("a"))return;S.vpOpen=b.dataset.id;S.confirm=null;render();setTimeout(()=>document.querySelector(".vp-dr .x")?.focus(),40)},
  vpClose:()=>{S.vpOpen=null;S.confirm=null;render()},
  vpMove:b=>moveDeal(b.dataset.id,b.dataset.v),
  vpDocs:b=>{S.vxFor=b.dataset.id;S.vxApply=true;S.vxTpl=null;delete S.drafts["m-body"];delete S.drafts["vx-prop-msg"];S.vxTab="prop";S.vpOpen=null;S.view="export";render();window.scrollTo({top:0})}
});
const _del=A.delDeal;A.delDeal=b=>{S.vpOpen=null;_del(b)};

document.addEventListener("submit",e=>{const f=e.target.closest&&e.target.closest("form[data-vpnext]");if(!f)return;e.preventDefault();e.stopPropagation();const id=f.dataset.vpnext;const v=(S.drafts["vp-next-"+id]||"").trim();if(!v){toast("Escribe el siguiente paso.");return}
  write(()=>col("deals").doc(id).update({next:v,nextDate:"",updatedAt:Date.now()}),"Siguiente paso guardado");delete S.drafts["vp-next-"+id]},true);
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&S.vpOpen&&S.view==="pipe"){S.vpOpen=null;render();return}
  if((e.key==="Enter"||e.key===" ")&&e.target.classList&&e.target.classList.contains("vp-card")){e.preventDefault();S.vpOpen=e.target.dataset.id;render()}});
const HINT_CAP=()=>`${I.hand}<span>Pasa el cursor por un canal, una franja o una etapa para seguir su camino. Tócalo para filtrar el tablero.</span>`;
function vpHl(s,k){const w=document.querySelector(".vp-flowwrap");if(!w)return;const cap=document.getElementById("vp-cap");
  document.querySelectorAll(".vp-srow").forEach(r=>r.classList.toggle("on",!!s&&r.dataset.vs===s));
  if(!s&&!k){w.classList.remove("hl");w.querySelectorAll(".on").forEach(x=>x.classList.remove("on"));if(cap)cap.innerHTML=HINT_CAP();return}
  w.classList.add("hl");const fl=[...w.querySelectorAll("path[data-vs]")];const hit=fl.filter(p=>(!s||p.dataset.vs===s)&&(!k||p.dataset.vk===k));
  const ss=new Set(hit.map(p=>p.dataset.vs)),kk=new Set(hit.map(p=>p.dataset.vk));
  fl.forEach(p=>p.classList.toggle("on",hit.includes(p)));
  w.querySelectorAll(".nd").forEach(n=>n.classList.toggle("on",n.dataset.vs?ss.has(n.dataset.vs):kk.has(n.dataset.vk)));
  const n=hit.reduce((a,p)=>a+(+p.dataset.n||0),0),v=hit.reduce((a,p)=>a+(+p.dataset.v||0),0);
  const sl=s?chLabel(s):"",kl=k?stLabel(k):"";
  if(cap)cap.innerHTML=`<span><b>${esc(s&&k?sl+" → "+kl:s?"Llegaron por "+sl:"En "+kl)}:</b> ${n} ${plural(n,"prospecto")} · ${esc(M$(v))}${s&&!k?` · hoy en ${esc(listY([...kk].map(stLabel)))}`:""}${k&&!s?` · vinieron de ${esc(listY([...ss].map(chLabel)))}`:""}</span>`}
const HLSEL=".vp-flowwrap [data-vs],.vp-flowwrap [data-vk],.vp-srow[data-vs]";
document.addEventListener("mouseover",e=>{if(S.view!=="pipe")return;const t=e.target.closest&&e.target.closest(HLSEL);if(t)vpHl(t.dataset.vs||"",t.dataset.vk||"")});
document.addEventListener("mouseout",e=>{if(S.view!=="pipe")return;const t=e.target.closest&&e.target.closest(HLSEL);if(!t)return;const to=e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(HLSEL);if(!to)vpHl("","")});

/* =====================================================================
   INDICADORES
   ===================================================================== */
const ST={ok:["Va bien","var(--ok)",I.check],warn:["Cuidado","var(--warn)",I.alert],bad:["Va mal","var(--bad)",I.down],none:["Sin meta","var(--faint)",I.why]};
function unitFmt(v,u){const n=Number(v)||0;const s=n.toLocaleString("en-US",{maximumFractionDigits:1});if(u==="%")return s+"%";if(u==="$"||u==="USD")return "$"+s;if(u==="Q"||u==="GTQ")return "Q "+s;return s}
function mInfo(m){
  const pts=[...(m.points||[])].sort((a,b)=>String(a.m).localeCompare(String(b.m)));
  const last=pts[pts.length-1],prev=pts[pts.length-2];const lv=last?Number(last.v):null,pv=prev?Number(prev.v):null;
  const inv=!!m.inverse||/costo/i.test(m.name||"");const tg=Number(m.target)||0;
  const pct=lv!=null&&tg?Math.round((inv?tg/(lv||1):lv/tg)*100):null;
  const st=pct==null?"none":pct>=95?"ok":pct>=80?"warn":"bad";
  const dl=lv!=null&&pv?Math.round((lv-pv)/Math.abs(pv)*100):null;const better=dl==null||dl===0?null:inv?dl<0:dl>0;
  const why=m.why||(dl==null?"Todavía no hay dos meses para comparar.":`${dl>0?"Subió":dl<0?"Bajó":"Se mantuvo"} ${Math.abs(dl)}% contra ${mLabel(prev.m)}: de ${unitFmt(pv,m.unit)} a ${unitFmt(lv,m.unit)}.`);
  const todo=m.todo||(st==="ok"?"Sigue igual y revísalo a fin de mes.":st==="warn"?"Estás cerca de la meta: repite lo que mejor funcionó el mes pasado.":st==="bad"?"Está lejos de la meta: pídele a Loop un plan para este número.":"Ponle una meta para saber si va bien o mal.");
  const what=m.what||"Un número que se anota cada mes para ver si la marca avanza.";
  return {pts,last,prev,lv,pv,inv,tg,pct,st,dl,better,why,todo,what};
}
/* viewTrack nuevo: más abajo (ronda 3) */

/* =====================================================================
   DOCUMENTOS DE VENTAS
   ===================================================================== */
var PAGE_CSS=`
.vxp{width:612px;min-height:792px;background:#fff;color:#1d1a17;font:13px/1.5 "Plus Jakarta Sans",Figtree,system-ui,sans-serif;position:relative;display:flex;flex-direction:column;text-align:left}
.vxp *{box-sizing:border-box}.vxp h1,.vxp h2,.vxp h3{margin:0;font-family:var(--pf,inherit);letter-spacing:-.01em;color:inherit}.vxp p{margin:0}
.vxp .vq-hd{padding:34px 40px 26px;display:flex;align-items:center;gap:14px}
.vxp .vq-lg{height:36px;max-width:180px;object-fit:contain}
.vxp .vq-mk{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:13px}
.vxp .vq-hd .vq-r{margin-left:auto;text-align:right}.vxp .vq-hd .vq-r b{display:block;font-size:22px;font-family:var(--pf,inherit)}.vxp .vq-hd .vq-r span{font-size:11px;opacity:.75}
.vxp .vq-band{height:6px}
.vxp .vq-bd{padding:28px 40px;display:flex;flex-direction:column;gap:18px;flex:1}
.vxp .vq-ey{font-size:10px;letter-spacing:.14em;text-transform:uppercase;font-weight:800;opacity:.55}
.vxp .vq-ttl{font-size:30px;line-height:1.1;font-weight:800}
.vxp .vq-grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.vxp .vq-box{border-radius:12px;padding:14px 16px;background:#f6f4f1}
.vxp .vq-box b{display:block;font-size:13.5px;margin-bottom:4px}
.vxp ul{margin:0;padding-left:18px}.vxp li{margin:2px 0}
.vxp table{width:100%;border-collapse:collapse;font-size:12.5px}
.vxp th{text-align:left;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#7a6d64;padding:9px 10px;background:#f6f4f1}
.vxp td{padding:10px;border-bottom:1px solid #ece6df}.vxp .vq-nm{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.vxp .vq-tot{align-self:flex-end;min-width:250px;display:flex;flex-direction:column;gap:4px;font-size:12.5px}
.vxp .vq-tot div{display:flex;justify-content:space-between;gap:20px}.vxp .vq-tot .vq-g{margin-top:6px;padding:10px 14px;border-radius:10px;font-weight:800;font-size:15px}
.vxp .vq-ft{padding:16px 40px 24px;font-size:10.5px;color:#9a8f86;display:flex;justify-content:space-between;border-top:1px solid #efe9e3}
.vxp .vq-price{display:flex;align-items:center;justify-content:space-between;border-radius:14px;padding:16px 18px}
.vxp .vq-price b{font-size:24px;font-family:var(--pf,inherit)}
.vxs{width:640px;height:360px;position:relative;overflow:hidden;font:14px/1.4 "Plus Jakarta Sans",Figtree,system-ui,sans-serif;color:#1d1a17;background:#f6f3f0;text-align:left}
.vxs .vq-bar{position:absolute;left:0;right:0;top:0;height:8px}
.vxs h3{font-size:30px;font-weight:800;margin:0;letter-spacing:-.01em;color:inherit}
.vxs .vq-in{position:absolute;inset:44px 48px 40px}
.vxs .vq-ft{position:absolute;left:48px;right:48px;bottom:16px;font-size:11px;opacity:.6;display:flex;justify-content:space-between}
.vxs table{width:100%;border-collapse:collapse;font-size:12px;margin-top:16px}.vxs th{background:#1d1a17;color:#fff;text-align:left;padding:7px 9px;font-size:11px}.vxs td{padding:7px 9px;border-bottom:1px solid #e3dcd5;background:#fff}
.vxm{width:520px;background:#fff;color:#1d1a17;font:13.5px/1.55 "Plus Jakarta Sans",Figtree,system-ui,sans-serif;text-align:left}
.vxm .vq-tb{display:flex;gap:6px;padding:10px 14px;background:#f1efec}.vxm .vq-tb i{width:10px;height:10px;border-radius:50%;background:#d9d4ce}
.vxm .vq-rw{padding:8px 18px;border-bottom:1px solid #efebe7;font-size:12.5px;color:#7a6d64}.vxm .vq-rw b{color:#1d1a17}
.vxm .vq-bd{padding:16px 18px;white-space:pre-wrap;height:210px;overflow:hidden}
`;
function brandOf(c){const pal=typeof brandPal==="function"?brandPal(c):[{hex:c.color||"#f26a0a"}];const main=(pal[0]&&pal[0].hex)||c.color||"#f26a0a";
  const dark=(pal.find(p=>/fondo|texto|negro|noche|tinta|tostado/i.test((p.role||"")+" "+(p.name||"")))||{}).hex||"#1d1a17";
  const acc=(pal.find(p=>/acento/i.test(p.role||""))||pal[3]||pal[1]||{}).hex||main;
  const lf=typeof logoFor==="function"?logoFor(c,false):null;const ld=typeof logoFor==="function"?logoFor(c,true):null;
  const pf=(c.fonts&&c.fonts.display)?`'${c.fonts.display}',`:"";
  return {main,dark,acc,lf,ld,pf,on:onColor(main)}}
const markH=(c,B,dark)=>{const L=dark?B.ld:B.lf;return L?`<img class="vq-lg" src="${esc(L.url)}" alt="${esc(c.name)}" style="${L.f?"filter:"+L.f:""}">`:`<span class="vq-mk" style="background:${B.main};color:${B.on}">${esc(initials(c))}</span>`};
const qSub=q=>(q&&q.items||[]).reduce((a,it)=>a+(Number(it.q)||0)*(Number(it.p)||0),0);
const qTot=q=>{const s=qSub(q);return q&&q.iva?s*1.12:s};
const qM=(n,q)=>M$(n,(q&&q.currency)||cur());
function forDeal(){return (S.deals||[]).find(d=>d.id===S.vxFor)||null}
function bestDeal(){const ds=(S.deals||[]).filter(isOpen);const by=k=>ds.filter(d=>d.stage===k).sort((a,b)=>daysIn(b)-daysIn(a))[0];return by("proposal")||by("meeting")||by("contact")||ds[0]||null}
function propDefault(c,d){const prod=(d&&d.product)||((c.products||[])[0])||"nuestro servicio";
  return `${d?firstName(d.name)+", gracias":"Gracias"} por su tiempo. Por lo que nos contó, ${d&&d.company?d.company:"su empresa"} necesita resultados claros sin complicarse. Le proponemos ${String(prod).toLowerCase()}, con un equipo que se encarga de todo y le reporta cada mes.`}

function quotePage(c,q){const B=brandOf(c);q=q||{items:[]};const sub=qSub(q);
  const valid=q.date?fmtDay(new Date(q.date+"T12:00:00").getTime()+(Number(q.validity)||0)*DAY):"";
  return `<div class="vxp" style="--pf:${esc(B.pf)}inherit"><div class="vq-hd" style="background:${B.dark};color:#fff">${markH(c,B,true)}<div class="vq-r"><b>Cotización</b><span>${esc(q.number||"")}</span></div></div><div class="vq-band" style="background:${B.main}"></div>
   <div class="vq-bd"><div class="vq-grid2"><div><span class="vq-ey">Para</span><p style="font-size:16px;font-weight:800">${esc(q.to||"Nombre del cliente")}</p>${q.contact?`<p style="color:#7a6d64">Atención: ${esc(q.contact)}</p>`:""}</div><div style="text-align:right"><span class="vq-ey">Fecha</span><p>${esc(q.date?fmtDay(q.date):"")}</p>${valid?`<p style="color:#7a6d64">Válida hasta el ${esc(valid)}</p>`:""}</div></div>
   <table><thead><tr><th>Descripción</th><th class="vq-nm">Cant.</th><th class="vq-nm">Precio</th><th class="vq-nm">Total</th></tr></thead><tbody>${(q.items||[]).filter(i=>i.d||Number(i.p)).map(it=>`<tr><td>${esc(it.d||"")}</td><td class="vq-nm">${esc(String(Number(it.q)||0))}</td><td class="vq-nm">${esc(qM(it.p,q))}</td><td class="vq-nm">${esc(qM((Number(it.q)||0)*(Number(it.p)||0),q))}</td></tr>`).join("")||`<tr><td colspan="4" style="color:#9a8f86">Agrega las líneas de la cotización</td></tr>`}</tbody></table>
   <div class="vq-tot"><div><span>Subtotal</span><b>${esc(qM(sub,q))}</b></div>${q.iva?`<div><span>IVA 12%</span><b>${esc(qM(sub*.12,q))}</b></div>`:""}<div class="vq-g" style="background:${B.main};color:${B.on}"><span>Total</span><span>${esc(qM(qTot(q),q))}</span></div></div>
   ${q.notes?`<div class="vq-box"><b>Condiciones</b>${esc(q.notes)}</div>`:""}</div>
   <div class="vq-ft"><span>${esc(c.name)}${c.website?" · "+esc(String(c.website).replace(/^https?:\/\//,"")):""}</span><span>${esc(q.number||"")}</span></div></div>`}
function propPage(c,d,q){const B=brandOf(c);const msg=S.drafts["vx-prop-msg"]||propDefault(c,d);const start=S.drafts["vx-prop-start"]||"5 días hábiles después de aceptar";
  const items=(q&&q.items||[]).filter(i=>i.d);
  return `<div class="vxp" style="--pf:${esc(B.pf)}inherit"><div class="vq-hd">${markH(c,B,false)}<div class="vq-r" style="color:#7a6d64"><span>Propuesta comercial</span><span style="display:block">${esc(fmtDay(Date.now()))}</span></div></div><div class="vq-band" style="background:linear-gradient(90deg,${B.main},${B.acc})"></div>
   <div class="vq-bd"><span class="vq-ey" style="color:${B.main};opacity:1">Propuesta para ${esc(d&&d.company?d.company:(q&&q.to)||"su empresa")}</span><h1 class="vq-ttl">${esc(c.tagline||("Una propuesta de "+c.name))}</h1><p style="font-size:14px">${esc(msg)}</p>
   <div class="vq-grid2"><div class="vq-box"><b>Lo que necesita</b>${esc(d&&d.question?d.question:"Resultados medibles cada mes.")}</div><div class="vq-box"><b>Cómo lo resolvemos</b>${esc((c.dos||[])[0]||"Un plan claro, con responsables y fechas.")}</div></div>
   <div><span class="vq-ey">Qué incluye</span><ul style="margin-top:6px">${(items.length?items.map(i=>i.d):(c.products||[]).slice(0,3)).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>
   <div class="vq-price" style="background:${B.dark};color:#fff"><div><span class="vq-ey" style="color:#fff">Inversión</span><p style="font-size:12px;opacity:.75">Detalle en la cotización ${esc((q&&q.number)||"")}</p></div><b>${esc(qM(qTot(q),q))}</b></div>
   <div class="vq-grid2"><div><span class="vq-ey">Arranque</span><p>${esc(start)}</p></div><div><span class="vq-ey">Contacto</span><p>${esc(c.name)}${c.website?" · "+esc(String(c.website).replace(/^https?:\/\//,"")):""}</p></div></div></div>
   <div class="vq-ft"><span>${esc(c.name)}</span><span>${esc(c.tagline||"")}</span></div></div>`}
function mailPage(){const subj=S.drafts["m-subject"]||"Asunto del correo",body=S.drafts["m-body"]||"Elige una plantilla y aquí aparece el correo.";const d=forDeal();
  return `<div class="vxm"><div class="vq-tb"><i></i><i></i><i></i></div><div class="vq-rw">Para: <b>${esc(d?d.name:(S.drafts["m-to"]||"Prospecto"))}</b></div><div class="vq-rw">Asunto: <b>${esc(subj)}</b></div><div class="vq-bd">${esc(body.slice(0,420))}</div></div>`}
function slide(c,kind){const B=brandOf(c);const mo=monthLabel(S.month);const o=(S.plan&&S.plan.objectives)||[];
  if(kind==="cover")return `<div class="vxs" style="background:${B.dark};color:#fff"><div class="vq-in"><div style="width:54px;height:54px;border-radius:50%;background:${B.main};display:grid;place-items:center;font-weight:800;color:${B.on}">${esc(initials(c))}</div><h3 style="font-size:44px;margin-top:40px;color:#fff">${esc(c.name)}</h3><p style="font-size:20px;color:${B.acc};margin-top:6px">Plan de marketing · ${esc(mo)}</p></div><div class="vq-bar" style="top:auto;bottom:0;height:40px;background:${B.main}"></div></div>`;
  if(kind==="obj")return `<div class="vxs"><div class="vq-bar" style="background:${B.main}"></div><div class="vq-in"><h3>Enfoque y objetivos</h3><p style="margin-top:8px;color:#7a6d64">${esc((S.plan&&S.plan.focus)||"Enfoque por definir")}</p><table><tr><th>Objetivo</th><th>Meta</th><th>Avance</th></tr>${(o.length?o.slice(0,4):[{text:"Sin objetivos este mes",target:"",progress:0}]).map(x=>`<tr><td>${esc(x.text||"")}</td><td>${esc(x.target||"")}</td><td>${Number(x.progress)||0}%</td></tr>`).join("")}</table></div><div class="vq-ft"><span>${esc(c.name)}</span><span>${esc(mo)}</span></div></div>`;
  const mp=(S.posts||[]).filter(p=>p.date&&p.date.startsWith(S.month)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
  if(kind==="cal")return `<div class="vxs"><div class="vq-bar" style="background:${B.main}"></div><div class="vq-in"><h3>Calendario de contenido</h3><table><tr><th>Fecha</th><th>Canal</th><th>Pieza</th></tr>${(mp.length?mp:[{date:"",channel:"",title:"Sin posts este mes"}]).map(p=>`<tr><td>${p.date?esc(fmtDay(p.date)):""}</td><td>${esc(chLabel(p.channel))}</td><td>${esc(String(p.title||"").slice(0,48))}</td></tr>`).join("")}</table></div><div class="vq-ft"><span>${esc(c.name)}</span><span>${esc(mo)}</span></div></div>`;
  return `<div class="vxs" style="background:${B.dark};color:#fff"><div class="vq-in"><h3 style="font-size:46px;color:#fff;margin-top:70px">Gracias</h3><p style="color:${B.acc};font-size:18px">${esc(c.name)} · ${esc(mo)}</p></div><div class="vq-bar" style="top:auto;bottom:0;height:40px;background:${B.main}"></div></div>`}
const scaled=(html,w,h,s,extra)=>`<div class="vq-sc" style="width:${Math.round(w*s)}px;height:${Math.round(h*s)}px;${extra||""}"><div style="width:${w}px;transform:scale(${s});transform-origin:top left">${html}</div></div>`;

const MAIL_T={
  seg:["Seguimiento","¿Seguimos con {prod}?","Hola, {nombre}:\n\nLe escribo para dar seguimiento a nuestra conversación sobre {prod}. ¿Tuvo oportunidad de revisarlo con su equipo?\n\nSi le parece, hablamos 15 minutos esta semana para resolver cualquier duda. Le propongo el martes o el jueves por la mañana.\n\nQuedo atento,\nEquipo de {marca}"],
  quote:["Envío de cotización","Cotización {num} para {empresa}","Hola, {nombre}:\n\nComo quedamos, le comparto la cotización {num} para {empresa}. El total es de {total} e incluye:\n{items}\n\nLa cotización es válida por {dias} días. Si quiere ajustar algo, con gusto la cambiamos.\n\nSaludos,\nEquipo de {marca}"],
  meet:["Después de la reunión","Resumen de nuestra reunión","Hola, {nombre}:\n\nGracias por su tiempo hoy. Le dejo el resumen de lo que hablamos:\n\n• Lo que necesitan: {pregunta}\n• Nuestra propuesta: {prod}\n• Siguiente paso: le envío la propuesta y la cotización esta semana.\n\nSi quiere agregar algo, me avisa.\n\nSaludos,\nEquipo de {marca}"],
  pres:["Presentar la marca","Le presento {marca}","Hola, {nombre}:\n\nLe escribe el equipo de {marca}. {tagline}.\n\nAyudamos a empresas como {empresa} con {prod}. Nos encantaría mostrarle en 20 minutos cómo funciona y qué resultados puede esperar.\n\n¿Le queda bien una llamada esta semana?\n\nSaludos,\nEquipo de {marca}"]
};
function fillMail(k){const c=client(),d=forDeal(),q=S.quote||{items:[]},t=MAIL_T[k];if(!t)return;
  const V={nombre:d?firstName(d.name):"",empresa:(d&&d.company)||q.to||"su empresa",prod:String((d&&d.product)||(c.products||[])[0]||"nuestro servicio").toLowerCase(),marca:c.name,num:q.number||"",total:qM(qTot(q),q),dias:String(q.validity||15),items:(q.items||[]).filter(i=>i.d).map(i=>"• "+i.d).join("\n"),pregunta:String((d&&d.question)||"resultados medibles").replace(/^Me interesa /i,"").replace(/\.$/,""),tagline:c.tagline||""};
  const rep=s=>s.replace(/\{(\w+)\}/g,(_,v)=>V[v]!=null?V[v]:"");
  S.drafts["m-type"]=({seg:"Seguimiento a prospecto",quote:"Envío de cotización",meet:"Seguimiento a prospecto",pres:"Presentación de la marca"})[k];
  S.drafts["m-subject"]=rep(t[1]);S.drafts["m-body"]=rep(t[2]);S.drafts["m-to"]=d?d.name:"";S.vxTpl=k}

function applyDeal(d){if(!d||!S.quote)return;S.quote.to=d.company||d.name;S.quote.contact=d.name;if(cur()==="USD")S.quote.currency="USD"}

function printDoc(html,title){const c=client();const fr=document.createElement("iframe");fr.setAttribute("aria-hidden","true");fr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0";document.body.appendChild(fr);
  const fd=c&&c.fonts&&c.fonts.display?`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(c.fonts.display)}:wght@400;700;800&family=Plus+Jakarta+Sans:wght@400;600;800&display=swap">`:"";
  const doc=`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title>${fd}<style>@page{size:letter;margin:0}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}${PAGE_CSS}.vxp{width:8.5in;min-height:11in}</style></head><body>${html}</body></html>`;
  fr.onload=()=>{setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){toast("No se pudo abrir la impresión en esta vista.")}setTimeout(()=>fr.remove(),60000)},350)};fr.srcdoc=doc}

viewExport=function(c){
  css();tip(null);
  if(S.vxCid!==S.cid){S.vxCid=S.cid;S.vxFor=null;S.vxTpl=null;S.vxApply=false;delete S.drafts["m-body"];delete S.drafts["m-subject"];delete S.drafts["vx-prop-msg"]}
  const q=S.quote,ai=S.sample&&!S.sampleOff,w=S.canWrite,dl=!!S.dl;
  const opens=(S.deals||[]).filter(isOpen).sort((a,b)=>OPEN.indexOf(b.stage)-OPEN.indexOf(a.stage)||daysIn(b)-daysIn(a));
  if(!S.vxFor||!(S.deals||[]).some(d=>d.id===S.vxFor)){const b=bestDeal();if(b){S.vxFor=b.id;S.vxApply=true}}
  const d=forDeal();if(S.vxApply&&q&&d){applyDeal(d);S.vxApply=false}
  if(!S.vxTpl&&d&&!S.drafts["m-body"])fillMail(d.stage==="proposal"?"quote":d.stage==="meeting"?"meet":"seg");
  const tab=S.vxTab||"prop";const B=brandOf(c);
  const top=bestDeal();
  const lead=top?`<b>${esc(top.name)}</b> (${esc(top.company||"")}) está en ${esc(stLabel(top.stage).toLowerCase())} hace ${daysIn(top)} ${plural(daysIn(top),"día")}. `+(top.stage==="proposal"?`Mándale hoy la propuesta con su cotización y un correo de seguimiento.`:top.stage==="meeting"?`Prepárale la propuesta para no perder el impulso de la reunión.`:`Mándale un correo para presentarle la marca.`):`Elige un prospecto y Brandloop llena los documentos con sus datos y los de ${esc(c.name)}.`;
  const DOCS=[
    ["prop","Propuesta","PDF","Una página para convencer: lo que necesita el prospecto, cómo lo resuelven y cuánto cuesta.",scaled(propPage(c,d,q),612,792,.215),""],
    ["quote","Cotización","PDF","El detalle de precios con la marca, lista para enviar o imprimir.",scaled(quotePage(c,q),612,792,.215),""],
    ["mail","Correo de seguimiento","Correo","Plantillas para escribirle al prospecto en cada etapa. Se llenan solas con sus datos.",scaled(mailPage(),520,330,.42,"border-radius:8px"),"wide"],
    ["deck","Presentación del plan","PowerPoint","El plan de marketing del mes en diapositivas, para la dirección o el equipo.",scaled(slide(c,"cover"),640,360,.36),"wide"]
  ];
  const gal=DOCS.map(([k,t,f,p,pv,cl])=>`<button class="vx-doc" data-act="vxTab" data-v="${k}" aria-pressed="${tab===k}"><div class="vx-thumb ${cl}" style="--bc:${B.main}">${pv}<span class="vx-fmt">${f}</span></div><div class="tp"><h3>${esc(t)}</h3></div><p>${esc(p)}</p><span class="go">${tab===k?"Abierto abajo":"Abrir"} ${I.next}</span></button>`).join("");
  let ws="";
  if(tab==="prop"){ws=`<div class="vx-ws"><div class="vx-ed" id="vx-prop-ed"><div class="vs-h2"><div class="t"><h2>Propuesta para ${esc(d?d.name:"tu prospecto")}</h2><span class="s">Se arma sola con los datos del prospecto, la cotización y la marca. Cambia el mensaje si quieres.</span></div></div>
     <div class="field"><label for="vx-prop-msg">Mensaje principal</label><textarea id="vx-prop-msg" data-draft="vx-prop-msg" style="min-height:130px">${esc(S.drafts["vx-prop-msg"]||propDefault(c,d))}</textarea></div>
     <div class="field"><label for="vx-prop-start">Arranque</label><input type="text" id="vx-prop-start" data-draft="vx-prop-start" value="${esc(S.drafts["vx-prop-start"]||"5 días hábiles después de aceptar")}"></div>
     <div class="vx-note">Lo que incluye y el precio (${esc(qM(qTot(q),q))}) salen de la <b>cotización</b>. Para cambiarlos, edita la cotización.</div>
     <div class="vx-acts"><button class="btn ink" data-act="vxPrint" data-v="prop">${I.print} Imprimir o guardar PDF</button><button class="btn" data-act="vxTab" data-v="quote">Editar la cotización</button></div>
     <div class="vx-acts"><button class="btn sm" data-act="vxMailTpl" data-v="quote">${I.mail} Escribir el correo para mandarla</button></div></div>
     <div class="vx-pvw" id="vx-pv">${scaled(propPage(c,d,q),612,792,.78)}</div></div>`}
  else if(tab==="quote"){ws=!q?`<div class="thinkrow thinking">${loopSvg()} Cargando cotización…</div>`:`<div class="vx-ws"><div class="vx-ed" id="vx-quote-ed"><div class="vs-h2"><div class="t"><h2>Cotización ${esc(q.number||"")}</h2><span class="s">Escribe y la vista previa cambia al instante.</span></div>${w?`<button class="btn sm" data-act="saveQuote">Guardar</button>`:""}</div>
     <div class="grid2"><div class="field"><label for="q-to">Para (empresa)</label><input type="text" id="q-to" data-q="to" value="${esc(q.to||"")}"></div><div class="field"><label for="q-contact">Atención a</label><input type="text" id="q-contact" data-q="contact" value="${esc(q.contact||"")}"></div></div>
     <div class="grid3"><div class="field"><label for="q-number">Número</label><input type="text" id="q-number" data-q="number" value="${esc(q.number||"")}"></div><div class="field"><label for="q-date">Fecha</label><input type="date" id="q-date" data-q="date" value="${esc(q.date||"")}"></div><div class="field"><label for="q-valid">Válida (días)</label><input type="number" min="1" id="q-valid" data-q="validity" value="${esc(q.validity||"")}"></div></div>
     <div class="vx-items"><div class="vx-it h"><span>Descripción</span><span>Cant.</span><span>Precio</span><span></span></div>${q.items.map((it,i)=>`<div class="vx-it"><input type="text" id="qi-d-${i}" data-qi="${i}:d" value="${esc(it.d)}" placeholder="Servicio o producto" aria-label="Descripción"><input type="number" min="0" step="1" id="qi-q-${i}" data-qi="${i}:q" value="${esc(it.q)}" aria-label="Cantidad"><input type="number" min="0" step="0.01" id="qi-p-${i}" data-qi="${i}:p" value="${esc(it.p)}" aria-label="Precio"><button class="x" data-act="qDel" data-i="${i}" aria-label="Quitar línea">${ic("x")}</button></div>`).join("")}
     <button class="btn sm" data-act="qAdd" style="align-self:flex-start">${ic("plus")} Agregar línea</button></div>
     <div class="vx-tot"><label style="display:flex;gap:8px;align-items:center;font-size:14px"><input type="checkbox" id="q-iva" data-q="iva" ${q.iva?"checked":""}> Agregar IVA (12%)</label><span class="hint">Subtotal <b id="q-sub">${esc(money(qSub(q),q.currency))}</b><span id="q-ivaline" ${q.iva?"":"hidden"}> · IVA <b id="q-ivav">${esc(money(qSub(q)*.12,q.currency))}</b></span></span><span class="big" id="q-total">${esc(money(qTot(q),q.currency))}</span></div>
     <div class="grid2"><div class="field"><label for="q-cur">Moneda</label><select id="q-cur" data-q="currency"><option value="GTQ" ${q.currency==="GTQ"?"selected":""}>Quetzales (Q)</option><option value="USD" ${q.currency==="USD"?"selected":""}>Dólares ($)</option></select></div><div class="field"><label for="q-notes">Condiciones</label><input type="text" id="q-notes" data-q="notes" value="${esc(q.notes||"")}" placeholder="Forma de pago, tiempos"></div></div>
     <div class="vx-acts">${dl?`<button class="btn ink" data-act="xQuote" ${S.busyX==="quote"?"disabled":""}>${S.busyX==="quote"?"Preparando…":"Descargar PDF"}</button>`:""}<button class="btn ${dl?"":"ink"}" data-act="vxPrint" data-v="quote">${I.print} Imprimir o guardar PDF</button></div>
     <div class="vx-acts"><button class="btn sm" data-act="vxMailTpl" data-v="quote">${I.mail} Escribir el correo para mandarla</button></div></div>
     <div class="vx-pvw" id="vx-pv">${scaled(quotePage(c,q),612,792,.78)}</div></div>`}
  else if(tab==="mail"){ws=`<form class="vx-ws" id="mail" data-form="mail"><div class="vx-ed"><div class="vs-h2"><div class="t"><h2>Correo para ${esc(d?d.name:"tu prospecto")}</h2><span class="s">Elige una plantilla según la etapa. Se llena con los datos del prospecto y la puedes cambiar.</span></div></div>
     <div class="vx-tpl" role="group" aria-label="Plantillas">${Object.entries(MAIL_T).map(([k,t])=>`<button type="button" class="btn sm ${S.vxTpl===k?"ink":""}" data-act="vxMailTpl" data-v="${k}">${esc(t[0])}</button>`).join("")}</div>
     <input type="hidden" id="m-type" data-draft="m-type"><input type="hidden" id="m-notes" data-draft="m-notes">
     <div class="vx-acts"><button type="button" class="btn ink" data-act="copyMail">${ic("copy")} Copiar correo</button>${d&&d.email?`<button type="button" class="btn" data-act="vxMailto">${I.mail} Abrir en mi correo</button>`:""}</div>
     <div class="vx-acts"><button class="btn accent sm" ${ai&&!S.mail.running?"":"disabled"} title="${ai?"":"Loop redacta cuando la app está conectada"}">${ic("spark")} Mejorar con Loop</button>${S.mail.running?`<span class="thinkrow">${loopSvg()} Redactando…</span>`:""}</div>
     ${S.mail.error?errLine(S.mail.error):""}
     <div class="vx-note">El correo no sale solo: lo copias o lo abres en tu correo, lo revisas y lo mandas tú.</div></div>
     <div class="vx-mailer"><div class="vx-mbar"><i></i><i></i><i></i><span>Nuevo correo</span></div><div class="vx-mrow"><label for="m-to">Para</label><input type="text" id="m-to" data-draft="m-to" placeholder="Nombre del prospecto"></div><div class="vx-mrow"><label for="m-subject">Asunto</label><input type="text" id="m-subject" data-draft="m-subject"></div><textarea id="m-body" data-draft="m-body" aria-label="Cuerpo del correo"></textarea></div></form>`}
  else {ws=`<div class="vx-ws"><div class="vx-ed"><div class="vs-h2"><div class="t"><h2>Presentación del plan de ${esc(monthLabel(S.month).toLowerCase())}</h2><span class="s">PowerPoint con portada, enfoque y objetivos, inversión, calendario, tendencias y competencia.</span></div></div>
     <div class="vx-note"><b>Para qué sirve:</b> presentar el plan de marketing del mes a la dirección o al equipo. No es para prospectos; para ellos usa la <b>Propuesta</b>.</div>
     <div class="vx-acts">${dl?`<button class="btn ink" data-act="xDeck" ${S.busyX==="deck"?"disabled":""}>${S.busyX==="deck"?"Preparando…":"Descargar .pptx"}</button>`:`<button class="btn ink" disabled>Descargar .pptx</button>`}<button class="btn" data-act="view" data-v="plan">Ver el plan</button></div>${dl?"":`<span class="hint" style="font-size:13px">La descarga del PowerPoint se activa al abrir la app en claude.ai.</span>`}</div>
     <div class="vx-slides">${["cover","obj","cal","end"].map(k=>scaled(slide(c,k),640,360,.39,"border-radius:10px;box-shadow:0 10px 26px rgba(20,20,30,.14)")).join("")}</div></div>`}
  return `<section class="greet vs-greet"><div class="hello"><h1>Documentos de ventas</h1><p class="sub">Propuesta, cotización y correos listos para mandarle a un prospecto, con el logo y los colores de ${esc(c.name)}.</p></div>
   ${opens.length?`<div class="vx-for"><label for="vx-for">Para quién son</label><select id="vx-for">${opens.map(o=>`<option value="${esc(o.id)}" ${o.id===S.vxFor?"selected":""}>${esc(o.name)} · ${esc(o.company||"")} (${esc(stLabel(o.stage))})</option>`).join("")}</select></div>`:""}</section>
   <div class="vs-lead"><span class="vs-li">${I.doc}</span><p>${lead}</p>${top&&top.id!==S.vxFor?`<div class="vs-la"><button class="btn sm" data-act="vxPick" data-id="${esc(top.id)}">Preparar para ${esc(firstName(top.name))}</button></div>`:""}</div>
   <div class="vx-gal">${gal}</div>
   <article class="panel" id="vx-ws">${ws}</article>`;
};
const resetFor=()=>{applyDeal(forDeal());delete S.drafts["vx-prop-msg"];S.vxTpl=null;delete S.drafts["m-body"]};
Object.assign(A,{
  vxTab:b=>{S.vxTab=b.dataset.v;render();setTimeout(()=>document.getElementById("vx-ws")?.scrollIntoView({behavior:"smooth",block:"start"}),30)},
  vxPick:b=>{S.vxFor=b.dataset.id;resetFor();render()},
  vxMailTpl:b=>{fillMail(b.dataset.v);const was=S.vxTab;S.vxTab="mail";render();if(was!=="mail")setTimeout(()=>document.getElementById("vx-ws")?.scrollIntoView({behavior:"smooth",block:"start"}),30)},
  vxMailto:()=>{const d=forDeal();if(!d||!d.email)return;location.href=`mailto:${encodeURIComponent(d.email)}?subject=${encodeURIComponent(S.drafts["m-subject"]||"")}&body=${encodeURIComponent(S.drafts["m-body"]||"")}`},
  vxPrint:b=>{const c=client();const k=b.dataset.v;printDoc(k==="quote"?quotePage(c,S.quote):propPage(c,forDeal(),S.quote),(k==="quote"?"Cotización ":"Propuesta ")+c.name)},
  goMail:()=>{S.vxTab="mail";render();setTimeout(()=>document.getElementById("vx-ws")?.scrollIntoView({behavior:"smooth"}),30)}
});
document.addEventListener("change",e=>{if(e.target&&e.target.id==="vx-for"){S.vxFor=e.target.value;resetFor();render()}});
document.addEventListener("input",e=>{const el=e.target;if(!el||S.view!=="export"||!el.closest)return;const pv=document.getElementById("vx-pv");if(!pv)return;
  if(el.closest("#vx-quote-ed")||el.closest("#vx-prop-ed")){const c=client();pv.innerHTML=S.vxTab==="quote"?scaled(quotePage(c,S.quote),612,792,.78):scaled(propPage(c,forDeal(),S.quote),612,792,.78)}});

/* =====================================================================
   RONDA 3 · capa profesional del grupo Ventas (embudo, indicadores, documentos y ajustes del pipeline)
   ===================================================================== */
function css3(){css();if(document.getElementById("vt3-css"))return;const st=document.createElement("style");st.id="vt3-css";st.textContent=`
.v3{display:flex;flex-direction:column;gap:16px;min-width:0;--c1:#1f4e8c;--c2:#5b8fd6;--c3:#2e9c8a}
:root[data-theme="dark"] .v3{--c1:#6f9be6;--c2:#a6c2ee;--c3:#3cbfa8}
.v3 .bx{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:28px 30px;min-width:0;box-shadow:0 1px 2px rgba(20,25,40,.04)}
.v3 .bh{display:flex;align-items:flex-end;justify-content:space-between;gap:14px 24px;flex-wrap:wrap;margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--line)}
.v3 .bh>div:first-child{flex:1 1 480px;min-width:0}.v3 .bh>:not(:first-child){flex:none}
.v3 .bh h2{font:600 24px/1.2 var(--display);letter-spacing:-.02em;margin-top:8px}
.v3 .bh p{color:var(--muted);font-size:14.5px;margin-top:6px;max-width:76ch;line-height:1.55}
.v3 .ey{display:inline-flex;align-items:center;gap:10px;font:600 12px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.v3 .ey b{color:var(--bc);letter-spacing:.04em}
.v3 .btn{border-radius:8px}
.v3 .st{display:inline-flex;align-items:center;gap:7px;font:600 13px/1 var(--body);white-space:nowrap}.v3 .st i{width:8px;height:8px;border-radius:50%;background:var(--pc)}
.v3 .lead3{font:500 clamp(21px,2vw,26px)/1.35 var(--display);letter-spacing:-.02em;text-wrap:balance;max-width:58ch}
.v3 .lead3 b{font-weight:600}
.v3 .sub3{color:var(--muted);font-size:14.5px;line-height:1.55;margin-top:12px;max-width:72ch}.v3 .sub3 b{color:var(--fg)}
.v3 .concl{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(260px,1fr);gap:34px;align-items:center}
@media(max-width:1000px){.v3 .concl{grid-template-columns:1fr}}
.v3 .nums3{display:grid;grid-template-columns:1fr 1fr;border-left:1px solid var(--line)}
.v3 .nums3 div{padding:6px 0 6px 24px;display:flex;flex-direction:column;gap:6px}
.v3 .nums3 span{font-size:12.5px;color:var(--muted);font-weight:600}.v3 .nums3 b{font:600 38px/1 var(--display);letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.v3 .acts3{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}
.v3 .lgd{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;color:var(--muted)}.v3 .lgd span{display:inline-flex;gap:7px;align-items:center}.v3 .lgd i{width:10px;height:10px;border-radius:2px}
.v3 .note3{display:flex;gap:12px;align-items:flex-start;padding:14px 16px;border-radius:8px;background:var(--inner);border-left:2px solid var(--vc,var(--fg));font-size:14px;line-height:1.5}
.v3 table{font-variant-numeric:tabular-nums}
.v3.anim .bx{animation:v3in .4s ease-out both}.v3.anim .bx:nth-child(2){animation-delay:.04s}.v3.anim .bx:nth-child(3){animation-delay:.08s}
@keyframes v3in{from{opacity:0;transform:translateY(6px)}}
@media (prefers-reduced-motion:reduce){.v3.anim .bx{animation:none}}

/* embudo */
.fn3{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(300px,1fr);gap:0;border:1px solid var(--line);border-radius:10px;overflow:hidden}
@media(max-width:1100px){.fn3{grid-template-columns:1fr}}
.fn3-rows{display:flex;flex-direction:column;padding:6px 0}
.fn3-grp{font:600 12px/1 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:16px 22px 8px;display:flex;justify-content:space-between;gap:10px}
.fn3-grp em{font-style:normal;text-transform:none;letter-spacing:0;font-weight:500}
.fn3-row{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:170px minmax(0,1fr);gap:14px;align-items:center;padding:7px 22px;transition:background .15s}
.fn3-row:hover{background:color-mix(in srgb,var(--fg) 2.5%,transparent)}
.fn3-row[aria-pressed="true"]{background:color-mix(in srgb,var(--bc) 6%,transparent)}
.fn3-row:focus-visible{outline:2px solid var(--bc);outline-offset:-2px}
.fn3-row .nm b{display:block;font:600 14.5px/1.25 var(--display)}.fn3-row .nm span{font-size:12.5px;color:var(--muted)}
.fn3-bar{position:relative;height:38px;display:flex;justify-content:center}
.fn3-bar i{display:flex;align-items:center;justify-content:center;height:100%;border-radius:3px;background:var(--bg);color:var(--on);font:600 14px/1 var(--display);font-style:normal;font-variant-numeric:tabular-nums;min-width:54px;transition:width .4s ease}
.fn3-row[aria-pressed="true"] .fn3-bar i{box-shadow:0 0 0 2px var(--panel),0 0 0 3.5px var(--fg)}
.fn3-gap{display:grid;grid-template-columns:170px minmax(0,1fr);gap:14px;padding:0 22px;align-items:center}
.fn3-gap span{grid-column:2;justify-self:center;display:inline-flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted);padding:3px 0}
.fn3-gap span b{font-weight:700;color:var(--fg);font-variant-numeric:tabular-nums}
.fn3-gap span i{width:7px;height:7px;border-radius:50%;background:var(--pc)}
.fn3-gap.worst span{color:var(--fg)}.fn3-gap.worst span b{color:var(--bad)}
.fn3-gap svg{width:12px;height:12px;color:var(--faint)}
.fn3-det{background:var(--inner);border-left:1px solid var(--line);padding:24px;display:flex;flex-direction:column;gap:16px}
@media(max-width:1100px){.fn3-det{border-left:0;border-top:1px solid var(--line)}}
.fn3-det h3{font:600 22px/1.2 var(--display);letter-spacing:-.02em;margin-top:6px}
.fn3-det .kv{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--line)}
.fn3-det .kv div{padding:12px 0;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:4px}
.fn3-det .kv div:nth-child(even){padding-left:16px;border-left:1px solid var(--line)}
.fn3-det .kv span{font-size:12.5px;color:var(--muted)}.fn3-det .kv b{font:600 20px/1.1 var(--display);font-variant-numeric:tabular-nums}
.fn3-det .blk b{display:block;font-size:12.5px;color:var(--muted);margin-bottom:4px;font-weight:600}
.fn3-det .blk p{font-size:14px;line-height:1.5}
.fn3-det .blk.do{padding:14px 16px;background:var(--panel);border-radius:8px;border-left:2px solid var(--bc)}
.fn3-sim{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:34px;align-items:center}
@media(max-width:900px){.fn3-sim{grid-template-columns:1fr}}
.fn3-sim input[type=range]{width:100%;accent-color:var(--fg);margin:14px 0 6px}
.fn3-sim .sc{display:flex;justify-content:space-between;font-size:12.5px;color:var(--muted)}
.fn3-res{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-left:1px solid var(--line)}
.fn3-res div{padding:4px 0 4px 20px;display:flex;flex-direction:column;gap:6px}
.fn3-res span{font-size:12.5px;color:var(--muted);font-weight:600}.fn3-res b{font:600 clamp(22px,2.1vw,30px)/1 var(--display);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.fn3-res .up b{color:var(--ok)}
.fn3-tmb{width:100%;border-collapse:collapse}
.fn3-tmb th{text-align:left;padding:0 18px 12px 0;vertical-align:bottom;width:33%}
.fn3-tmb th span{display:block;font:600 12px/1 var(--body);color:var(--bc);letter-spacing:.06em;margin-bottom:6px}
.fn3-tmb th b{font:600 16px/1.3 var(--display)}
.fn3-tmb td{padding:14px 18px 14px 0;border-top:1px solid var(--line);vertical-align:top;font-size:13.5px;line-height:1.5}
.fn3-tmb td b{display:block;font-weight:600}.fn3-tmb td p{color:var(--muted)}
.fn3-tmb td ul{margin:0;padding-left:16px}

/* indicadores */
.kp3-sum{display:flex;gap:26px;align-items:flex-end}
.kp3-sum button{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:4px;padding:2px 0;border-bottom:2px solid transparent}
.kp3-sum button[aria-pressed="true"]{border-color:var(--fg)}
.kp3-sum b{font:600 28px/1 var(--display);font-variant-numeric:tabular-nums}
.kp3-sum span{display:inline-flex;gap:7px;align-items:center;font-size:13px;color:var(--muted);font-weight:600}.kp3-sum span i{width:8px;height:8px;border-radius:50%;background:var(--pc)}
.kp3-sum button:focus-visible{outline:2px solid var(--bc);outline-offset:3px}
.kp3-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
@media(max-width:1100px){.kp3-grid{grid-template-columns:1fr}}
.kp3{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:26px 28px 22px;display:flex;flex-direction:column;gap:16px;min-width:0;box-shadow:0 1px 2px rgba(20,25,40,.04)}
.kp3.dim{opacity:.45}
.kp3 .hd{display:flex;justify-content:space-between;gap:14px;align-items:flex-start}
.kp3 h3{font:600 19px/1.25 var(--display);letter-spacing:-.01em}
.kp3 .what{font-size:13.5px;color:var(--muted);line-height:1.5;margin-top:4px}
.kp3 .val{display:flex;align-items:flex-end;gap:18px;flex-wrap:wrap}
.kp3 .val>b{font:600 46px/.95 var(--display);letter-spacing:-.035em;font-variant-numeric:tabular-nums}
.kp3 .val .of{display:flex;flex-direction:column;gap:7px;flex:1;min-width:180px;padding-bottom:3px}
.kp3 .val .of span{font-size:13px;color:var(--muted)}.kp3 .val .of span b{color:var(--fg)}
.kp3 .bul{height:6px;border-radius:3px;background:color-mix(in srgb,var(--fg) 8%,transparent);position:relative}
.kp3 .bul i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:var(--pc)}
.kp3 .bul u{position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--fg)}
.kp3 .ch svg{width:100%;height:auto;display:block;overflow:visible}
.kp3 .ch .ax{font:500 11.5px var(--body);fill:var(--muted)}.kp3 .ch .gl{stroke:var(--line)}
.kp3 .ch .tl{font:600 11.5px var(--body);fill:var(--bc)}
.kp3 .ch .vl{font:600 12px var(--body);fill:var(--fg)}
.kp3 .ch g.b rect.h{fill:transparent;cursor:default}.kp3 .ch g.b:hover rect.v{opacity:.8}
.kp3 .tx{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--line)}
.kp3 .tx div{padding:14px 16px 2px 0;font-size:13.5px;line-height:1.5}
.kp3 .tx div+div{padding-left:16px;border-left:1px solid var(--line)}
.kp3 .tx b{display:block;font-size:12.5px;color:var(--muted);margin-bottom:4px;font-weight:600}
.kp3 .ft{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px;color:var(--muted);padding-top:12px;border-top:1px solid var(--line)}
.kp3 .ft a,.kp3 .ft button.lnk{all:unset;cursor:pointer;color:var(--fg);font-weight:600;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--line)}
.kp3 .ft .sp{margin-left:auto}
.kp3 details>summary{cursor:pointer;list-style:none;font-weight:600;color:var(--fg)}.kp3 details>summary::-webkit-details-marker{display:none}
.kp3 .vt-log{border-top:0;padding-top:10px;width:100%}
.ot3{width:100%;border-collapse:collapse}
.ot3 th{text-align:left;font:600 12px/1.2 var(--body);color:var(--muted);padding:0 14px 10px 0}
.ot3 th.r,.ot3 td.r{text-align:right}
.ot3 td{padding:13px 14px 13px 0;border-top:1px solid var(--line);font-size:14px;vertical-align:middle}
.ot3 td.n b{font:600 14.5px/1.3 var(--display)}.ot3 td.n span{display:block;font-size:12.5px;color:var(--muted)}
.ot3 td.v{font:600 17px/1 var(--display);white-space:nowrap}
.ot3 td.c{color:var(--muted);font-size:13px}
.ot3 tr.go{cursor:pointer}.ot3 tr.go:hover td{background:color-mix(in srgb,var(--fg) 2.5%,transparent)}

/* pipeline y documentos: mismo lenguaje sobrio */
.vs-lead{border-radius:14px;box-shadow:none;border:1px solid var(--line)}
.vs-lead::before{width:2px}
.vs-lead .vs-li{border-radius:8px;width:38px;height:38px;background:var(--inner);color:var(--lc,var(--fg))}
.vs-lead p{font-size:16.5px}
.vp-av{border-radius:50%!important;background:var(--inner)!important;color:var(--fg)!important;border:1px solid var(--line);font-weight:700!important}
.vp-board .kcol{border-radius:10px}.vp-board .deal{border-radius:8px;box-shadow:0 1px 2px rgba(20,25,40,.06)}
.vp-step{border-radius:10px}.vp-end button{border-radius:8px}.vp-flowwrap{border-radius:10px}.vp-srow{border-radius:8px}
.vp-cn{border-radius:6px}.vp-cn svg{color:var(--muted)}.vp-best{border-radius:8px;background:var(--inner);border-left:2px solid var(--bc)}
.vp-dr{border-radius:14px}.vp-drh{background:var(--panel);border-bottom:1px solid var(--line)}.vp-fact{border-radius:8px}.vp-nextbox{border-radius:8px;background:var(--inner);border-left:2px solid var(--bc)}
main.v-pipe .panel,main.v-export .panel{border-radius:14px}
main.v-pipe .panel .btn,main.v-export .panel .btn,main.v-export .vs-lead .btn,main.v-pipe .vs-lead .btn{border-radius:8px}
.kp3 .vt-log[hidden]{display:none}
.fn3-res b{white-space:nowrap}
.vx-doc{border-radius:12px;box-shadow:none;border:1px solid var(--line);padding:10px 10px 16px}
.vx-doc:hover{transform:none;box-shadow:0 8px 24px -14px rgba(20,25,40,.35)}
.vx-doc[aria-pressed="true"]{box-shadow:none;border-color:var(--fg);outline:1px solid var(--fg)}
.vx-thumb{border-radius:8px;background:var(--inner);height:196px}
.vx-thumb .vq-sc{box-shadow:0 6px 18px rgba(20,20,30,.14);border-radius:2px}
.vx-doc:hover .vx-thumb .vq-sc{transform:translateY(-3px)}
.vx-fmt{border-radius:4px;font-weight:700;font-size:11px;box-shadow:none;border:1px solid var(--line)}
.vx-doc .go{color:var(--fg)}.vx-doc .go svg{color:var(--bc)}
.vx-pvw{border-radius:10px}.vx-pvw .vq-sc{border-radius:2px;box-shadow:0 12px 36px rgba(20,20,30,.14)}
.vx-note{border-radius:8px}.vx-tot{border-radius:8px}.vx-mailer{border-radius:10px}.vx-it input{border-radius:6px}
.vx-for select{border-radius:8px}
`;document.head.appendChild(st)}
const sh3=(num,ey,h2,p,extra)=>`<div class="bh"><div><span class="ey">${num?`<b>${num}</b>`:""}${ey}</span><h2>${h2}</h2>${p?`<p>${p}</p>`:""}</div>${extra||""}</div>`;
const pf3=x=>{const v=Math.round(x*10)/10;return (v>=10?Math.round(v):v).toLocaleString("es-419")+" %"};
function anim3(k){const key=k+"|"+(S.cid||"");if(window.__v3Last===key)return "";window.__v3Last=key;return " anim"}
const STC={ok:["En meta","var(--ok)"],warn:["Cerca de la meta","var(--warn)"],bad:["Lejos de la meta","var(--bad)"],none:["Sin meta","var(--faint)"]};

/* =====================================================================
   EMBUDO DE VENTAS (ahora en Ventas, al lado del Pipeline)
   Arriba: lo que pasa antes del Pipeline (pauta y web). Abajo: las mismas etapas y números del Pipeline.
   ===================================================================== */
const FN_STAGE={
  lead:{label:stLabel("lead"),desc:"Personas que dejaron sus datos o escribieron.",bench:80,drop:"Tardamos en responder o no les damos un siguiente paso.",action:"Responder en menos de 1 hora y proponer la reunión en el mismo mensaje."},
  contact:{label:stLabel("contact"),desc:"Ya les escribimos o llamamos.",bench:85,drop:"Nadie les propone un horario concreto y se enfrían.",action:"Proponer dos horarios a cada prospecto en Contactado esta semana."},
  meeting:{label:stLabel("meeting"),desc:"Se reunieron con nosotros o vieron la demo.",bench:70,drop:"La propuesta tarda en llegar después de la reunión.",action:"Mandar la propuesta en 48 horas, con su caso."},
  proposal:{label:stLabel("proposal"),desc:"Tienen precio en la mano.",bench:35,drop:"Quedan dudas de precio sin resolver.",action:"Llamar para resolver dudas e incluir un caso de éxito parecido."},
  won:{label:stLabel("won"),desc:"Firmaron o compraron.",bench:0,drop:"",action:"Pedir un caso y un referido a cada cliente nuevo."}
};
function fnModel(d){
  const deals=S.deals||[];const P=(d&&d.pipe)||{};
  const flow=L3(d&&d.flow);const top=flow.filter(x=>x.k==="visitantes"||x.k==="interesados");
  const steps=top.map(x=>({k:x.k,label:x.label,n:+x.n||0,desc:x.desc||"",drop:x.drop||"",action:x.action||"",bench:+x.bench||0,src:x.channel||"Pauta y web",grp:"mkt"}));
  if(deals.length&&!(d&&d.flowOnly)){
    const reached=i=>deals.filter(x=>reachIx(x)>=i).length;
    [...OPEN,"won"].forEach((k,i)=>{const F={...FN_STAGE[k],...(P[k]||{})};const cur=deals.filter(x=>x.stage===k);
      steps.push({k,label:F.label,n:k==="won"?deals.filter(x=>x.stage==="won").length:reached(i),desc:F.desc,drop:F.drop,action:F.action,bench:+F.bench||0,grp:"pipe",now:cur.length,nowV:sumV(cur)})});
  }else flow.filter(x=>!top.includes(x)).forEach(x=>steps.push({k:x.k,label:x.label,n:+x.n||0,desc:x.desc||"",drop:x.drop||"",action:x.action||"",bench:+x.bench||0,src:x.channel||"",grp:"pipe"}));
  /* la tasa del último paso de arriba al primero del Pipeline usa la referencia de la etapa «interesados» */
  const conv=steps.slice(0,-1).map((x,i)=>{const nx=steps[i+1];const r=x.n?nx.n/x.n*100:0;const b=x.bench||0;return {i,r,b,lost:Math.max(0,x.n-nx.n),ratio:b?r/b:null}});
  const cand=conv.filter(c=>c.ratio!=null);const worst=(cand.length?cand:conv).slice().sort((a,b)=>(a.ratio??a.r)-(b.ratio??b.r))[0]||null;
  return {steps,conv,worst,hasPipe:!!deals.length};
}
const L3=x=>Array.isArray(x)?x:[];
viewFunnel=function(c){
  css();css3();tip(null);const an=anim3("funnel");
  const d=S.funnel;const M=fnModel(d);const steps=M.steps;const W=M.worst;const first=steps[0],last=steps[steps.length-1];
  const rate=first&&last&&first.n?last.n/first.n:0;const base=rate>=.01?100:rate>=.001?1000:10000;const perB=rate*base;
  const head=`<section class="greet vs-greet"><div class="hello"><h1>Embudo de ventas</h1><p class="sub">De cuántas personas que ven a ${esc(c.name)} salen los clientes y en qué paso se pierden.${d&&d.flowOnly?" Las personas compran directo en línea; las alianzas van en el Pipeline.":" Las etapas de abajo son las mismas del Pipeline, con los mismos números."}</p></div>
   ${steps.length>1?`<div class="vs-mini"><span class="lbl">${d&&d.flowOnly?"Compraron":"Ganados"}</span><span class="num">${fmtN(last.n)}</span></div><div class="vs-mini"><span class="lbl">De cada ${fmtN(base)} que nos ven</span><span class="num">${perB>=10?fmtN(Math.round(perB)):perB.toFixed(1).replace(".0","")} ${Math.abs(perB-1)<.05?"compra":"compran"}</span></div>`:""}
   <button class="btn" data-act="view" data-v="pipe">Abrir el Pipeline ${I.next}</button></section>`;
  if(steps.length<2)return head+`<div class="v3${an}">${d||S.funnelSeen||(S.deals||[]).length?emptyBox("Aún no hay embudo para esta marca","Cuando haya prospectos en el Pipeline o datos de pauta, el embudo se arma solo."):`<div class="bx"><div class="thinkrow thinking">${loopSvg()} Cargando…</div></div>`}</div>`;
  const wa=steps[W.i],wb=steps[W.i+1];
  const sel=Math.min(S.fnSel==null?W.i:+S.fnSel,steps.length-1);const s=steps[sel];
  const inn=sel?M.conv[sel-1]:null,out=M.conv[sel];
  const stc=cv=>cv.ratio==null?"var(--faint)":cv.ratio>=1?"var(--ok)":cv.ratio>=.85?"var(--warn)":"var(--bad)";
  /* conclusión */
  const tail=M.conv.slice(W.i+1).map(x=>x.r/100);const tailP=tail.reduce((a,b)=>a*b,1);
  const tgt=W.b&&W.b>W.r?W.b:Math.min(100,W.r*1.25);
  const per100=r=>100*(r/100)*tailP;const avgWon=(()=>{const w=(S.deals||[]).filter(x=>x.stage==="won");return w.length?sumV(w)/w.length:0})();
  const pipeHere=wa.grp==="pipe"&&OPEN.includes(wa.k);const stuck=pipeHere?(S.deals||[]).filter(x=>x.stage===wa.k):[];
  const concl=`<section class="bx"><div class="concl"><div><span class="ey">La conclusión</span><p class="lead3" style="margin-top:14px">La mayor fuga está entre <b>${esc(wa.label)}</b> y <b>${esc(wb.label)}</b>: pasa el ${pf3(W.r)}${W.b?`, cuando lo esperado es ${pf3(W.b)}`:""}.</p>
     <p class="sub3"><b>Qué hacer:</b> ${esc(wa.action||"Revisar ese paso con el equipo esta semana.")}${stuck.length?` Hoy ${stuck.length===1?"hay 1 prospecto":"hay "+stuck.length+" prospectos"} en ${esc(stLabel(wa.k))}: ${esc(listY(stuck.slice(0,3).map(x=>firstName(x.name))))}.`:""}</p>
     <div class="acts3">${pipeHere?`<button class="btn ink sm" data-act="fnPipe" data-v="${wa.k}">Ver a quién escribirle en el Pipeline</button>`:""}<button class="btn sm" data-act="fnSel" data-v="${W.i}">Ver el detalle del paso</button></div></div>
   <div class="nums3"><div><span>Hoy pasa</span><b style="color:var(--bad)">${pf3(W.r)}</b></div><div><span>Lo esperado</span><b>${W.b?pf3(W.b):"—"}</b></div></div></div></section>`;
  /* embudo: barras en escala logarítmica (de miles a unos pocos) */
  const nmin=Math.max(1,Math.min(...steps.map(x=>x.n||1))),n0=Math.max(nmin+1,first.n||1);const LW=n=>18+82*(Math.log(Math.max(n,1))-Math.log(nmin))/(Math.log(n0)-Math.log(nmin)||1);
  const tone=i=>{const t=steps.length>1?i/(steps.length-1):0;return `color-mix(in srgb,var(--c1) ${Math.round(28+t*72)}%,var(--inner))`};
  const rows=[];let lastG="";
  steps.forEach((x,i)=>{
    if(x.grp!==lastG){lastG=x.grp;rows.push(`<div class="fn3-grp"><span>${x.grp==="mkt"?(d&&d.flowOnly?"Antes de cotizar":"Antes del Pipeline"):(d&&d.flowOnly?"Hasta la compra":"En el Pipeline")}</span><em>${x.grp==="mkt"?esc((d&&d.period)||"Últimos 30 días")+" · pauta y web":(d&&d.flowOnly?"Cotización y compra en línea":"Los mismos prospectos del tablero")}</em></div>`)}
    const t=i/(steps.length-1||1);
    rows.push(`<button class="fn3-row" data-act="fnSel" data-v="${i}" aria-pressed="${i===sel}" data-tip-v3="${esc(`<b>${esc(x.label)}</b>${fmtN(x.n)} ${x.grp==="pipe"?plural(x.n,"prospecto"):"personas"}${x.desc?" · "+esc(x.desc):""}`)}"><span class="nm"><b>${esc(x.label)}</b><span>${esc(x.grp==="pipe"?(x.k==="won"?"Ganados en el Pipeline":"Llegaron a esta etapa"):(x.src||""))}</span></span><span class="fn3-bar"><i style="width:${LW(x.n).toFixed(1)}%;--bg:${tone(i)};--on:${t>.35?"#fff":"var(--fg)"}">${fmtN(x.n)}</i></span></button>`);
    const cv=M.conv[i];if(cv)rows.push(`<div class="fn3-gap ${W.i===i?"worst":""}" style="--pc:${stc(cv)}"><span>${SV('<path d="M12 5v14M6 13l6 6 6-6"/>')}<i></i><b>${pf3(cv.r)}</b> pasa${cv.b?` · lo esperado es ${pf3(cv.b)}`:""}</span></div>`);
  });
  const det=`<aside class="fn3-det" aria-live="polite"><div><span class="ey"><b>Paso ${sel+1} de ${steps.length}</b>${s.grp==="pipe"?"Pipeline":"Pauta y web"}</span><h3>${esc(s.label)}</h3>${s.desc?`<p class="muted" style="font-size:13.5px;margin-top:4px">${esc(s.desc)}</p>`:""}</div>
    <div class="kv"><div><span>${s.grp==="pipe"?"Llegaron a esta etapa":"Personas"}</span><b>${fmtN(s.n)}</b></div><div><span>Pasan al siguiente paso</span><b style="color:${out?stc(out):"inherit"}">${out?pf3(out.r):"—"}</b></div>
     ${s.grp==="pipe"&&s.k!=="won"?`<div><span>Están hoy en esta etapa</span><b>${fmtN(s.now)}</b></div><div><span>Dinero en esta etapa</span><b>${esc(M$(s.nowV))}</b></div>`:`<div><span>Llegan del paso anterior</span><b>${inn?pf3(inn.r):"—"}</b></div><div><span>Lo esperado para pasar</span><b>${out&&out.b?pf3(out.b):"—"}</b></div>`}</div>
    ${s.drop?`<div class="blk"><b>Por qué se van</b><p>${esc(s.drop)}</p></div>`:""}
    ${s.action?`<div class="blk do"><b>Qué hacer</b><p>${esc(s.action)}</p></div>`:""}
    ${s.grp==="pipe"?`<div><button class="btn sm" data-act="fnPipe" data-v="${s.k}">Ver ${s.k==="won"?"los ganados":"esta etapa"} en el Pipeline ${I.next}</button></div>`:""}</aside>`;
  const main=`<section class="bx">${sh3("01","El embudo","De vernos a comprarnos",`Cada barra es cuánta gente llega a ese paso (la escala se achica para que quepan miles y unos pocos). Entre barras, cuántos pasan al siguiente: verde si va como se espera, amarillo si va un poco abajo y rojo si ahí se pierde gente. Toca un paso para ver qué hacer.`)}
   <div class="fn3"><div class="fn3-rows">${rows.join("")}</div>${det}</div>
   <div class="lgd" style="margin-top:14px"><span><i style="background:var(--ok);border-radius:50%"></i>Va como se espera</span><span><i style="background:var(--warn);border-radius:50%"></i>Un poco abajo</span><span><i style="background:var(--bad);border-radius:50%"></i>Aquí se pierde gente</span></div></section>`;
  /* simulador por cada 100 que llegan al paso débil */
  const lo=W.r,hi=Math.max(W.r*1.6,(W.b||W.r)*1.25,W.r+5);
  const sim=`<section class="bx">${sh3("02","El sistema proyecta","¿Y si mejoramos el paso más débil?",`Mueve la barra: cambia cuántos pasan de «${esc(wa.label)}» a «${esc(wb.label)}» y mira cuántos clientes salen de cada 100 que llegan a ese paso, con todo lo demás igual.`)}
   <div class="fn3-sim"><div><label for="fn3-sim" style="font-weight:600;font-size:14.5px">Pasa el <b id="fn3-simv">${pf3(tgt)}</b> de los que llegan a «${esc(wa.label)}»</label>
     <input class="fn3-sim-r" id="fn3-sim" type="range" min="${lo.toFixed(2)}" max="${Math.min(100,hi).toFixed(2)}" step="0.5" value="${tgt.toFixed(2)}" data-tail="${tailP}" data-r="${W.r}" data-avg="${avgWon}">
     <div class="sc"><span>Hoy ${pf3(W.r)}</span>${W.b?`<span>Esperado ${pf3(W.b)}</span>`:""}<span>${pf3(Math.min(100,hi))}</span></div></div>
    <div class="fn3-res"><div><span>Clientes hoy</span><b>${fnFmt(per100(W.r))}</b></div><div class="up"><span>Con la mejora</span><b id="fn3-simr">${fnFmt(per100(tgt))}</b></div><div class="up"><span>${avgWon?"Ventas de más":"Clientes de más"}</span><b id="fn3-simd">${avgWon?"+"+esc(M$k((per100(tgt)-per100(W.r))*avgWon)):"+"+fnFmt(per100(tgt)-per100(W.r))}</b></div></div></div>
   <p class="muted" style="font-size:13px;margin-top:14px">Por cada 100 personas que llegan a «${esc(wa.label)}».${avgWon?` Las ventas de más usan el valor promedio de lo ganado en el Pipeline (${esc(M$(avgWon))}).`:""}</p></section>`;
  const tmb=d&&d.tmb||{};const TMB=[["tofu","Arriba del embudo","Que nos conozcan"],["mofu","En medio","Mostrar cómo ayudamos"],["bofu","Abajo","Convencer para que compren"]];
  const hasT=TMB.some(([k])=>tmb[k]);
  const msg=hasT?`<section class="bx">${sh3("03","Qué decir en cada paso","El mensaje cambia según qué tan cerca está de comprar","Arriba se da a conocer la marca; en medio se muestra cómo ayudamos; abajo se convence para comprar.")}
   <div style="overflow-x:auto"><table class="fn3-tmb"><thead><tr>${TMB.map(([k,a,b])=>`<th><span>${a}</span><b>${b}</b></th>`).join("")}</tr></thead><tbody>
    <tr>${TMB.map(([k])=>{const T=tmb[k]||{};return `<td>${L3(T.qa).map(x=>`<b>${esc(x.q)}</b><p>${esc(x.a||"")}</p>`).join("")||"—"}</td>`}).join("")}</tr>
    <tr>${TMB.map(([k])=>{const T=tmb[k]||{};return `<td>${L3(T.content).length?`<ul>${T.content.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"—"}</td>`}).join("")}</tr></tbody></table></div></section>`:"";
  return head+`<div class="v3${an}">${concl}${main}${sim}${msg}${d&&d.updatedAt?`<p class="muted" style="font-size:13px;padding:0 4px">Datos de pauta y web actualizados ${esc(fmtTs(d.updatedAt))}. Las etapas del Pipeline se leen en vivo.</p>`:""}</div>`;
};
function fnFmt(n){n=Math.max(0,n);return n>=10?fmtN(Math.round(n)):(Math.round(n*10)/10).toLocaleString("es-419")}
document.addEventListener("input",e=>{const el=e.target;if(!el||!el.classList||!el.classList.contains("fn3-sim-r"))return;
  const r=+el.value,t=+el.dataset.tail,r0=+el.dataset.r,avg=+el.dataset.avg;const v=document.getElementById("fn3-simv"),R=document.getElementById("fn3-simr"),D=document.getElementById("fn3-simd");
  const p=x=>100*(x/100)*t;if(v)v.textContent=pf3(r);if(R)R.textContent=fnFmt(p(r));if(D)D.textContent=avg?"+"+M$k(Math.max(0,(p(r)-p(r0))*avg)):"+"+fnFmt(p(r)-p(r0))});
document.addEventListener("mouseover",e=>{const g=e.target.closest&&e.target.closest("[data-tip-v3]");if(g)tip(g.querySelector("i")||g,g.dataset.tipV3)});
document.addEventListener("mouseout",e=>{const g=e.target.closest&&e.target.closest("[data-tip-v3]");if(g&&!(e.relatedTarget&&g.contains(e.relatedTarget)))tip(null)});
Object.assign(A,{
  fnSel:b=>{S.fnSel=+b.dataset.v;render();if(innerWidth<1100)setTimeout(()=>document.querySelector(".fn3-det")?.scrollIntoView({behavior:"smooth",block:"nearest"}),30)},
  fnPipe:b=>{S.vpCid=S.cid;S.vpOpen=null;S.vpStage=b.dataset.v||"";S.vpSrc="";S.view="pipe";try{history.pushState({bl:"pipe"},"","#pipe")}catch(e){}render();setTimeout(()=>document.querySelector(`.vp-board .kcol[data-stage="${b.dataset.v}"]`)?.scrollIntoView({behavior:"smooth",block:"center"}),60)}
});

/* el Embudo pasa del grupo «Plan y estrategia» a «Ventas», justo después del Pipeline */
try{
  const G=GROUPS_ALL,mk=G.find(g=>g[0]==="mkt"),sl=G.find(g=>g[0]==="sales");
  if(mk&&sl){const it=mk[3].find(x=>x[0]==="funnel")||["funnel","Embudo de ventas"];mk[3]=mk[3].filter(x=>x[0]!=="funnel");
    if(!sl[3].some(x=>x[0]==="funnel")){const i=sl[3].findIndex(x=>x[0]==="pipe");sl[3].splice(i<0?0:i+1,0,it)}}
  if(typeof MODULES!=="undefined"){const ms=MODULES.find(m=>m[0]==="strategy"),mv=MODULES.find(m=>m[0]==="sales");if(ms)ms[4]=ms[4].filter(v=>v!=="funnel");if(mv&&!mv[4].includes("funnel"))mv[4].splice(1,0,"funnel")}
  if(typeof MOD_VIEWS!=="undefined")MOD_VIEWS.funnel="sales";
}catch(e){console.warn("menú embudo",e)}

/* =====================================================================
   INDICADORES · pocos, bien explicados: qué mide, cómo va contra la meta y qué hacer
   ===================================================================== */
const inMonth=(t,m)=>{if(!t)return false;const d=new Date(Number(t)||0);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")===m};
/* indicadores que se calculan solos con el Pipeline (así coinciden con el tablero) */
function liveVal(src){const D=S.deals||[];
  if(src==="pipe:new")return D.filter(d=>inMonth(d.registeredAt||d.createdAt,S.month)).length;
  if(src==="pipe:meet")return D.filter(d=>(Array.isArray(d.history)?d.history:[]).some(h=>h.stage==="meeting"&&inMonth(h.at,S.month))).length;
  if(src==="pipe:close"){const w=D.filter(d=>d.stage==="won").length,l=D.filter(d=>d.stage==="lost").length;return w+l?Math.round(w/(w+l)*100):null}
  return null}
function mInfo3(m){
  let pts=[...(m.points||[])].sort((a,b)=>String(a.m).localeCompare(String(b.m)));
  const live=m.src?liveVal(m.src):null;
  if(live!=null){pts=pts.filter(p=>String(p.m)<S.month);pts.push({m:S.month,v:live,live:true})}
  const x=mInfo({...m,points:pts});x.live=live!=null;
  /* la explicación guardada solo se muestra si va en la misma dirección que los números de hoy */
  const said=String(m.why||"");const dir=/^\s*(sub|crec|mejor)/i.test(said)?1:/^\s*(baj|cay|empeor)/i.test(said)?-1:0;
  x.saidOk=said&&(dir===0||(x.dl!=null&&Math.sign(x.dl)===dir));
  return x}
function howGoes(m,x){
  if(x.lv==null)return "Todavía no hay datos.";
  const v=unitFmt(x.lv,m.unit),t=x.tg?unitFmt(x.tg,m.unit):"";
  let s=x.tg?(x.inv?`Va en ${v}; la meta es no pasar de ${t}.`:m.unit==="%"?`Va en ${v}; la meta es ${t}.`:`Va en ${v} de ${t}: ${x.pct} % de la meta.`):`Va en ${v}.`;
  if(x.pv!=null)s+=` El mes pasado ${x.inv?"fue":"fueron"} ${unitFmt(x.pv,m.unit)}${x.better==null?"":x.better?", así que mejoró":", así que empeoró"}.`;
  if(x.saidOk)s+=" "+String(m.why);
  if(x.live&&m.src!=="pipe:close")s="En lo que va del mes: "+s.charAt(0).toLowerCase()+s.slice(1);
  return s}
function shortGoes(m,x){const v=unitFmt(x.lv,m.unit),t=unitFmt(x.tg,m.unit),pre=x.live&&m.src!=="pipe:close"?"en lo que va del mes ":"";
  return x.inv?`${pre}está en ${v} y la meta es no pasar de ${t}.`:m.unit==="%"?`${pre}va en ${v} y la meta es ${t}.`:`${pre}va en ${v} de ${t} (${x.pct} % de la meta).`}
function kChart(m,x){
  const pts=x.pts;if(!pts.length)return "";
  const W=520,H=150,pl=40,pr=46,pt=18,pb=26;const vs=pts.map(p=>+p.v||0);const mx=Math.max(...vs,x.tg||0)*1.15||1;
  const n=pts.length,cw=(W-pl-pr)/n,bw=Math.min(34,cw*.5);const Y=v=>H-pb-(v/mx)*(H-pb-pt);
  const ticks=[0,.5,1].map(f=>mx/1.15*f);
  const bars=pts.map((p,i)=>{const v=vs[i],X=pl+i*cw+(cw-bw)/2,last=i===n-1,pc=x.tg?Math.round((x.inv?x.tg/(v||1):v/x.tg)*100):null;
    return `<g class="b" data-tip="${esc(`<b>${mLabel(p.m)}: ${unitFmt(v,m.unit)}</b>${pc!=null?pc+" % de la meta":""}${p.live?" · se calcula con el Pipeline":""}`)}"><rect class="h" x="${pl+i*cw}" y="${pt}" width="${cw}" height="${H-pb-pt}"/><rect class="v" x="${X.toFixed(1)}" y="${Y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1,H-pb-Y(v)).toFixed(1)}" rx="2" style="fill:${last?"var(--fg)":"color-mix(in srgb,var(--fg) 16%,transparent)"}"/>${last?`<text class="vl" x="${(X+bw/2).toFixed(1)}" y="${(Y(v)-7).toFixed(1)}" text-anchor="middle">${esc(unitFmt(v,m.unit))}</text>`:""}<text class="ax" x="${(pl+i*cw+cw/2).toFixed(1)}" y="${H-8}" text-anchor="middle">${esc(mLabel(p.m))}</text></g>`}).join("");
  const tg=x.tg?`<line x1="${pl}" x2="${W-pr}" y1="${Y(x.tg).toFixed(1)}" y2="${Y(x.tg).toFixed(1)}" style="stroke:var(--bc)" stroke-width="1.5" stroke-dasharray="5 4"/><text class="tl" x="${W-pr+6}" y="${(Y(x.tg)+4).toFixed(1)}">Meta</text>`:"";
  return `<div class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.name)}: últimos ${n} meses contra la meta">${ticks.map(v=>`<line class="gl" x1="${pl}" x2="${W-pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="ax" x="${pl-8}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end">${esc(unitFmt(Math.round(v),m.unit))}</text>`).join("")}${bars}${tg}</svg></div>`}
viewTrack=function(c){
  css();css3();tip(null);const an=anim3("track");
  const all=(S.metrics||[]).slice().sort((a,b)=>(+a.order||99)-(+b.order||99)).map(m=>({m,x:mInfo3(m)}));
  const main=all.slice(0,4),rest=all.slice(4);
  const cnt={ok:0,warn:0,bad:0,none:0};main.forEach(o=>cnt[o.x.st]++);
  const flt=S.vtFlt||"all";
  const rank={bad:0,warn:1,ok:2,none:3};const worst=main.slice().sort((a,b)=>rank[a.x.st]-rank[b.x.st]||(a.x.pct||0)-(b.x.pct||0))[0];
  const okN=main.filter(o=>o.x.st==="ok").map(o=>o.m.name.toLowerCase());
  let lead;
  if(!all.length)lead=`Todavía no hay indicadores. Crea el primero, por ejemplo <b>prospectos nuevos</b> o <b>reuniones del mes</b>, con su meta.`;
  else lead=`Este mes vas en meta en <b>${cnt.ok} de ${main.length}</b> indicadores${okN.length?` (${esc(listY(okN))})`:""}.`+(worst&&worst.x.st!=="ok"&&worst.x.st!=="none"?` El que más preocupa es <b>${esc(worst.m.name.toLowerCase())}</b>: ${esc(shortGoes(worst.m,worst.x))} Qué hacer: ${esc(String(worst.x.todo).charAt(0).toLowerCase()+String(worst.x.todo).slice(1))}`:` Todo va en meta.`);
  const card=({m,x})=>{const s=STC[x.st];const dim=flt!=="all"&&x.st!==flt;
    const tgPos=x.tg?(x.inv?Math.min(100,Math.max(0,100)):100):0;const fill=x.pct!=null?Math.min(100,x.pct):0;
    return `<article class="kp3 ${dim?"dim":""}" style="--pc:${s[1]}"><div class="hd"><div><h3>${esc(m.name)}</h3><p class="what">${esc(x.what)}</p></div><span class="st" style="--pc:${s[1]}"><i></i>${s[0]}</span></div>
     <div class="val"><b>${x.lv!=null?esc(unitFmt(x.lv,m.unit)):"—"}</b><div class="of">${x.tg?`<span>${x.inv?`Meta: no pasar de <b>${esc(unitFmt(x.tg,m.unit))}</b> · aquí, menos es mejor`:(m.unit==="%"?`Meta: <b>${esc(unitFmt(x.tg,m.unit))}</b>${x.pct>=100?" · ya la pasó":""}`:`de <b>${esc(unitFmt(x.tg,m.unit))}</b> de meta · ${x.pct} %`)}</span><span class="bul"><i style="width:${fill}%"></i><u style="left:calc(${x.pct>100?Math.round(10000/x.pct):tgPos}% - 1px)"></u></span>`:`<span>Sin meta: ponle una para saber si va bien.</span>`}</div></div>
     ${kChart(m,x)}
     <div class="tx"><div><b>Cómo va</b>${esc(howGoes(m,x))}</div><div><b>Qué hacer</b>${esc(x.todo)}</div></div>
     <div class="ft">${x.live?`<span>Se calcula solo con el Pipeline.</span><button class="lnk" data-act="view" data-v="pipe">Ver el Pipeline</button>`:`<span>${x.last?"Último dato: "+esc(monthLabel(String(x.last.m))):"Sin datos"}</span>`}
      ${S.canWrite&&!x.live?`<details class="sp"><summary>Anotar el dato del mes</summary></details>`:""}
      ${S.canWrite?(S.confirm===m.id?`<button class="lnk" style="color:var(--bad)" data-act="delMetric" data-id="${esc(m.id)}">Sí, quitar</button><button class="lnk" data-act="cancelDel">No</button>`:`<button class="lnk ${x.live?"sp":""}" data-act="askDel" data-id="${esc(m.id)}">Quitar</button>`):""}
      ${S.canWrite&&!x.live?`<form class="vt-log" data-form="point" data-id="${esc(m.id)}" hidden><div class="field"><label for="mp-m-${esc(m.id)}">Mes</label><input type="month" id="mp-m-${esc(m.id)}" data-draft="mp-m-${esc(m.id)}" value="${esc(S.month)}"></div><div class="field"><label for="mp-v-${esc(m.id)}">Dato${m.unit?" ("+esc(m.unit)+")":""}</label><input type="number" step="any" id="mp-v-${esc(m.id)}" data-draft="mp-v-${esc(m.id)}"></div><button class="btn ink sm">Anotar dato</button></form>`:""}</div></article>`};
  /* otros números: indicadores extra y los que Brandloop lee solo */
  const O=S.organic||[];const sm=k=>O.find(x=>x.id==="sum_"+k)?.m||{};const ig=sm("ig"),fb=sm("fb"),li=sm("li");
  const adM=(S.ads||[]).filter(a=>a.status==="active"||String(a.start||"").startsWith(S.month));const adSp=adM.reduce((t,a)=>t+(Number(a.spent)||0),0),adLd=adM.reduce((t,a)=>t+(Number(a.leads)||0)+(Number(a.messages)||0),0);
  const em=(S.emailcamps||[])[0];let pb={any:false};try{pb=pubOf(S.month)}catch(e){}
  const dup=n=>(/instagram/i.test(n)&&ig.followers!=null)||(/facebook/i.test(n)&&fb.followers!=null)||(/linkedin/i.test(n)&&li.followers!=null);
  const oRows=[
    ...rest.filter(o=>!dup(o.m.name)).map(({m,x})=>[m.name,x.what,x.lv!=null?unitFmt(x.lv,m.unit):"—",x.tg?`${x.pct} % de la meta (${unitFmt(x.tg,m.unit)})`:"Sin meta",STC[x.st],"Se anota cada mes",""]),
    ig.followers!=null?["Seguidores en Instagram","Se lee de la cuenta conectada",fmtN(ig.followers),ig.newF30!=null?"+"+fmtN(ig.newF30)+" en 30 días":"",null,"Redes","organic"]:null,
    fb.followers!=null?["Seguidores en Facebook","Se lee de la cuenta conectada",fmtN(fb.followers),fb.newF30!=null?"+"+fmtN(fb.newF30)+" en 30 días":"",null,"Redes","organic"]:null,
    li.followers!=null?["Seguidores en LinkedIn","Se lee de la cuenta conectada",fmtN(li.followers),li.newF30!=null?"+"+fmtN(li.newF30)+" en 30 días":"",null,"Redes","organic"]:null,
    adM.length?["Pauta del mes","Lo invertido en anuncios activos",M$(adSp),fmtN(adLd)+" mensajes y formularios",null,"Pauta","ads"]:null,
    em?["Email","Inscritos de la última campaña",fmtN(em.registrations)+" inscritos",fmtN(em.totalSent)+" correos enviados",null,"Email","email"]:null,
    pb&&pb.any?["Publicado este mes","Piezas en redes y otros canales",String(pb.total),"",null,"Calendario","cal"]:null
  ].filter(Boolean);
  const others=oRows.length?`<section class="bx">${sh3("","Otros números","Lo demás que se mide","Sirven de contexto. No tienen la misma prioridad que los cuatro de arriba. Toca uno para ir a su detalle.")}
   <div style="overflow-x:auto"><table class="ot3"><thead><tr><th>Número</th><th class="r">Hoy</th><th>Contexto</th><th>De dónde sale</th></tr></thead><tbody>${oRows.map(r=>`<tr class="${r[6]?"go":""}" ${r[6]?`data-act="view" data-v="${r[6]}"`:""}><td class="n"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></td><td class="v r">${esc(r[2])}</td><td class="c">${r[4]?`<span class="st" style="--pc:${r[4][1]};margin-right:10px"><i></i></span>`:""}${esc(r[3])}</td><td class="c">${esc(r[5])}</td></tr>`).join("")}</tbody></table></div></section>`:"";
  return `<section class="greet vs-greet"><div class="hello"><h1>Indicadores</h1><p class="sub">Los ${main.length||4} números que dicen si las ventas de ${esc(c.name)} van bien. Cada uno explica qué mide, cómo va contra la meta y qué hacer.</p></div>
   ${main.length?`<div class="kp3-sum" role="group" aria-label="Filtrar por estado">${["ok","warn","bad"].map(k=>`<button data-act="vtFlt" data-v="${k}" aria-pressed="${flt===k}" style="--pc:${STC[k][1]}"><b>${cnt[k]}</b><span><i></i>${STC[k][0]}</span></button>`).join("")}</div>`:""}
   ${S.canWrite?`<button class="btn ink" data-act="toggleMetric">${ic("plus")} Indicador</button>`:""}</section>
   ${S.showNewMetric?metricForm():""}
   ${S.canWrite&&S.showNewMetric?(()=>{const have=new Set((S.metrics||[]).map(m=>m.name));const sg=SUGGESTED_METRICS.filter(([n])=>!have.has(n));return sg.length?`<div class="filters"><span class="hint" style="align-self:center;margin-right:4px">Agregar rápido:</span>${sg.map(([n,ch,u])=>`<button data-act="quickMetric" data-n="${esc(n)}" data-c="${esc(ch)}" data-u="${esc(u==="Q"&&cur()==="USD"?"$":u)}" style="${chVar(ch)}"><i class="dot"></i>${esc(n)}</button>`).join("")}</div>`:""})():""}
   <div class="v3${an}"><section class="bx"><span class="ey">La conclusión</span><p class="lead3" style="margin-top:14px;max-width:70ch">${lead}</p></section>
   ${main.length?`<div class="kp3-grid">${main.map(card).join("")}</div>`:""}${others}</div>`;
};
Object.assign(A,{
  vtFlt:b=>{const v=b.dataset.v;S.vtFlt=v!=="all"&&S.vtFlt===v?"all":v;render()}
});
document.addEventListener("toggle",e=>{const d=e.target;if(!d||!d.closest||!d.closest(".kp3 .ft"))return;const f=d.parentElement.querySelector("form.vt-log");if(f)f.hidden=!d.open},true);
document.addEventListener("mouseover",e=>{const g=e.target.closest&&e.target.closest(".kp3 .ch [data-tip]");if(g)tip(g.querySelector("rect.v")||g,g.dataset.tip)});
document.addEventListener("mouseout",e=>{const g=e.target.closest&&e.target.closest(".kp3 .ch [data-tip]");if(g&&!(e.relatedTarget&&g.contains(e.relatedTarget)))tip(null)});

/* =====================================================================
   DOCUMENTOS · páginas con formato de consultora (sobrias, con filetes finos y el color de la marca solo en acentos)
   ===================================================================== */
const PAGE_CSS3=`
.vxp.p3{font:12.5px/1.55 "Plus Jakarta Sans",Figtree,system-ui,sans-serif;color:#1c1b19}
.vxp.p3 .q3-h3d{padding:38px 44px 0;display:flex;align-items:center;gap:14px}
.vxp.p3 .q3-h3d .vq-r{margin-left:auto;text-align:right;font-size:10.5px;color:#7d756d;line-height:1.5}.vxp.p3 .q3-h3d .vq-r b{display:block;color:#1c1b19;font-size:11px;letter-spacing:.12em;text-transform:uppercase}
.vxp.p3 .q3-rule{margin:22px 44px 0;height:1px;background:#e4ded7;position:relative}.vxp.p3 .q3-rule:before{content:"";position:absolute;left:0;top:-1px;width:56px;height:3px;background:var(--bm)}
.vxp.p3 .q3-b3{padding:22px 44px 20px;display:flex;flex-direction:column;gap:16px;flex:1}
.vxp.p3 th{background:none}
.vxp.p3 .q3-ey3{font-size:9.5px;letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:#8a8077}
.vxp.p3 .q3-t3{font-size:27px;line-height:1.12;font-weight:700;letter-spacing:-.02em;margin-top:8px;max-width:440px}
.vxp.p3 .q3-in3{font-size:13px;line-height:1.6;color:#3b3732;max-width:480px}
.vxp.p3 .q3-cols3{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid #e4ded7}
.vxp.p3 .q3-cols3>div{padding:14px 18px 0 0}.vxp.p3 .q3-cols3>div+div{padding-left:18px;border-left:1px solid #e4ded7}
.vxp.p3 .q3-n3{font-size:10px;font-weight:700;color:var(--bm);letter-spacing:.08em}
.vxp.p3 .q3-cols3 b{display:block;font-size:13px;margin:4px 0 4px}
.vxp.p3 .q3-cols3 p{color:#55504a;font-size:12px}
.vxp.p3 .q3-sec3{display:flex;gap:10px;align-items:baseline;border-top:1px solid #e4ded7;padding-top:14px}.vxp.p3 .q3-sec3 b{font-size:13px}
.vxp.p3 table.t3t{width:100%;border-collapse:collapse;font-size:12px;margin-top:-8px}
.vxp.p3 .q3-t3t th{text-align:left;font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:#8a8077;font-weight:700;padding:0 0 7px;border-bottom:1px solid #1c1b19}
.vxp.p3 .q3-t3t td{padding:8px 0;border-bottom:1px solid #ece7e1}
.vxp.p3 .q3-t3t .r{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.vxp.p3 .q3-t3t tfoot td{border-bottom:0;border-top:1px solid #1c1b19;font-weight:700;font-size:13px;padding-top:10px}
.vxp.p3 .q3-t3t tfoot td.q3-tt{color:var(--bm);font-size:17px}
.vxp.p3 .q3-steps3{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin-top:-6px}
.vxp.p3 .q3-steps3 div{padding:0 14px 0 0;font-size:11.5px;color:#55504a}.vxp.p3 .q3-steps3 div+div{padding-left:14px;border-left:1px solid #e4ded7}
.vxp.p3 .q3-steps3 b{display:block;color:#1c1b19;font-size:12px;margin-bottom:2px}
.vxp.p3 .q3-meta3{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid #e4ded7;border-bottom:1px solid #e4ded7}
.vxp.p3 .q3-meta3 div{padding:10px 12px 10px 0}.vxp.p3 .q3-meta3 div+div{padding-left:12px;border-left:1px solid #e4ded7}
.vxp.p3 .q3-meta3 span{display:block;font-size:9.5px;letter-spacing:.12em;text-transform:uppercase;color:#8a8077;font-weight:700;margin-bottom:3px}.vxp.p3 .q3-meta3 b{font-size:11.5px;white-space:nowrap}
.vxp.p3 .q3-tot3{align-self:flex-end;min-width:240px;display:flex;flex-direction:column;font-size:12px}
.vxp.p3 .q3-tot3 div{display:flex;justify-content:space-between;gap:24px;padding:5px 0}
.vxp.p3 .q3-tot3 .g{border-top:1px solid #1c1b19;margin-top:4px;padding-top:9px;font-weight:700;font-size:15px}.vxp.p3 .q3-tot3 .g b{color:var(--bm)}
.vxp.p3 .q3-cond3{font-size:11.5px;color:#55504a;border-left:2px solid var(--bm);padding:2px 0 2px 12px}
.vxp.p3 .q3-cond3 b{display:block;color:#1c1b19;font-size:11px;letter-spacing:.1em;text-transform:uppercase;margin-bottom:2px}
.vxp.p3 .q3-f3{padding:14px 44px 26px;font-size:9.5px;color:#9a9089;display:flex;justify-content:space-between;border-top:1px solid #ece7e1;margin:0 0 0}
`;
quotePage=function(c,q){const B=brandOf(c);q=q||{items:[]};const sub=qSub(q);
  const valid=q.date?fmtDay(new Date(q.date+"T12:00:00").getTime()+(Number(q.validity)||0)*DAY):"";const its=(q.items||[]).filter(i=>i.d||Number(i.p));
  return `<div class="vxp p3" style="--pf:${esc(B.pf)}inherit;--bm:${B.main}"><div class="q3-h3d">${markH(c,B,false)}<div class="vq-r"><b>Cotización</b>${esc(q.number||"")}</div></div><div class="q3-rule"></div>
   <div class="q3-b3"><div><span class="q3-ey3">Cotización para</span><h1 class="q3-t3" style="font-size:24px">${esc(q.to||"Nombre del cliente")}</h1></div>
    <div class="q3-meta3"><div><span>Atención</span><b>${esc(q.contact||"—")}</b></div><div><span>Número</span><b>${esc(q.number||"—")}</b></div><div><span>Fecha</span><b>${esc(q.date?fmtDay(q.date):"—")}</b></div><div><span>Válida hasta</span><b>${esc(valid||"—")}</b></div></div>
    <table class="q3-t3t" style="margin-top:4px"><thead><tr><th>Descripción</th><th class="r">Cant.</th><th class="r">Precio</th><th class="r">Total</th></tr></thead><tbody>${its.map(it=>`<tr><td>${esc(it.d||"")}</td><td class="r">${esc(String(Number(it.q)||0))}</td><td class="r">${esc(qM(it.p,q))}</td><td class="r">${esc(qM((Number(it.q)||0)*(Number(it.p)||0),q))}</td></tr>`).join("")||`<tr><td colspan="4" style="color:#9a8f86">Agrega las líneas de la cotización</td></tr>`}</tbody></table>
    <div class="q3-tot3"><div><span>Subtotal</span><span>${esc(qM(sub,q))}</span></div>${q.iva?`<div><span>IVA 12 %</span><span>${esc(qM(sub*.12,q))}</span></div>`:""}<div class="g"><span>Total</span><b>${esc(qM(qTot(q),q))}</b></div></div>
    ${q.notes?`<div class="q3-cond3"><b>Condiciones</b>${esc(q.notes)}</div>`:""}</div>
   <div class="q3-f3"><span>${esc(c.name)}${c.website?" · "+esc(String(c.website).replace(/^https?:\/\//,"")):""}</span><span>${esc(q.number||"")}</span></div></div>`};
propPage=function(c,d,q){const B=brandOf(c);const msg=S.drafts["vx-prop-msg"]||propDefault(c,d);const start=S.drafts["vx-prop-start"]||"5 días hábiles después de aceptar";
  const items=(q&&q.items||[]).filter(i=>i.d);const co=d&&d.company?d.company:(q&&q.to)||"su empresa";
  const need=d&&d.question?String(d.question).replace(/^Me interesa /i,"Quiere ").replace(/\.$/,"")+".":"Resultados medibles cada mes, sin complicarse.";
  return `<div class="vxp p3" style="--pf:${esc(B.pf)}inherit;--bm:${B.main}"><div class="q3-h3d">${markH(c,B,false)}<div class="vq-r"><b>Propuesta comercial</b>${esc(fmtDay(Date.now()))}</div></div><div class="q3-rule"></div>
   <div class="q3-b3"><div><span class="q3-ey3">Para ${esc(co)}</span><h1 class="q3-t3">${esc(c.tagline||("Una propuesta de "+c.name))}</h1></div><p class="q3-in3">${esc(msg)}</p>
    <div class="q3-cols3"><div><span class="q3-n3">01</span><b>Lo que necesita</b><p>${esc(need)}</p></div><div><span class="q3-n3">02</span><b>Cómo lo resolvemos</b><p>${esc((c.dos||[])[0]||"Un plan claro, con responsables y fechas, y un reporte cada mes.")}</p></div></div>
    <div class="q3-sec3"><span class="q3-n3">03</span><b>Alcance e inversión</b></div>
    <table class="q3-t3t"><thead><tr><th>Qué incluye</th><th class="r">Cant.</th><th class="r">Total</th></tr></thead><tbody>${(items.length?items:(c.products||[]).slice(0,3).map(x=>({d:x,q:"",p:""}))).map(i=>`<tr><td>${esc(i.d)}</td><td class="r">${esc(String(i.q||""))}</td><td class="r">${i.p!==""?esc(qM((Number(i.q)||0)*(Number(i.p)||0),q)):""}</td></tr>`).join("")}</tbody>
     <tfoot><tr><td colspan="2">Inversión total${q&&q.iva?" (IVA incluido)":""}</td><td class="r q3-tt">${esc(qM(qTot(q),q))}</td></tr></tfoot></table>
    <div class="q3-sec3"><span class="q3-n3">04</span><b>Próximos pasos</b></div>
    <div class="q3-steps3"><div><b>1. Aceptar la propuesta</b>Con su visto bueno enviamos el contrato.</div><div><b>2. Arranque</b>${esc(start)}.</div><div><b>3. Primer reporte</b>A los 30 días, con resultados en números.</div></div></div>
   <div class="q3-f3"><span>${esc(c.name)}${c.website?" · "+esc(String(c.website).replace(/^https?:\/\//,"")):""}</span><span>Detalle de precios en la cotización ${esc((q&&q.number)||"")}</span></div></div>`};
PAGE_CSS+=PAGE_CSS3;
/* la capa sobria también entra al abrir el Pipeline o los Documentos */
{const vp=viewPipe,ve=viewExport;viewPipe=function(c){css3();return vp(c)};viewExport=function(c){css3();return ve(c)}}
/* estrategia por producto: selector de línea o producto (ver plan.js) */
if(window.BLP){viewFunnel=BLP.wrap("funnel",viewFunnel);viewTrack=BLP.wrap("track",viewTrack)}
})();
