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
   <article class="panel"><div class="vs-h2"><div class="t"><h2>Cómo funciona</h2><span class="s">Cada interesado avanza de izquierda a derecha hasta que se gana o se pierde. El círculo dice cuántos de cada 100 pasan a la siguiente etapa. Toca una etapa para verla en el tablero.</span></div>${fk||fs?`<button class="btn sm" data-act="vpClear">Quitar filtro</button>`:""}</div>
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
function spark(pts,pc){if(pts.length<2)return `<svg class="sp" viewBox="0 0 92 38"></svg>`;const vs=pts.map(p=>+p.v||0),mn=Math.min(...vs),mx=Math.max(...vs),rg=mx-mn||1;
  const X=i=>3+i*86/(pts.length-1),Y=v=>34-(v-mn)/rg*28;const d=vs.map((v,i)=>`${i?"L":"M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
  return `<svg class="sp" viewBox="0 0 92 38" aria-hidden="true"><path d="${d}" fill="none" stroke="${pc}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${X(vs.length-1).toFixed(1)}" cy="${Y(vs[vs.length-1]).toFixed(1)}" r="3.2" fill="${pc}"/></svg>`}
function bigChart(m,x){
  const pts=x.pts;if(!pts.length)return `<div class="vt-chart"><p class="hint" style="padding:30px;text-align:center">Todavía no hay datos. Anota el primero abajo.</p></div>`;
  const W=640,H=230,pl=48,pr=50,pt=24,pb=30;const vs=pts.map(p=>+p.v||0);const all=x.tg?[...vs,x.tg]:vs;let mn=Math.min(...all),mx=Math.max(...all);const pad=(mx-mn)*.18||Math.abs(mx)*.2||1;mn=Math.max(0,mn-pad);mx=mx+pad;
  const X=i=>pts.length===1?(pl+W-pr)/2:pl+i*(W-pl-pr)/(pts.length-1),Y=v=>pt+(1-(v-mn)/(mx-mn))*(H-pt-pb);
  const grid=[0,1,2,3].map(i=>{const v=mn+(mx-mn)*i/3;return `<line class="gl" x1="${pl}" x2="${W-pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text class="ax" x="${pl-8}" y="${Y(v).toFixed(1)}" text-anchor="end" dominant-baseline="middle">${esc(unitFmt(Math.round(v),m.unit))}</text>`}).join("");
  const line=vs.map((v,i)=>`${i?"L":"M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");const area=line+`L${X(vs.length-1).toFixed(1)} ${H-pb}L${X(0).toFixed(1)} ${H-pb}Z`;
  const tgl=x.tg?`<line class="tg" x1="${pl}" x2="${W-pr}" y1="${Y(x.tg).toFixed(1)}" y2="${Y(x.tg).toFixed(1)}"/><text class="tgl" x="${W-pr+6}" y="${Y(x.tg).toFixed(1)}" dominant-baseline="middle">Meta</text>`:"";
  const pts2=pts.map((p,i)=>{const v=vs[i],pc=x.tg?Math.round((x.inv?x.tg/(v||1):v/x.tg)*100):null;const tipT=`<b>${esc(mLabel(p.m))}: ${esc(unitFmt(v,m.unit))}</b>${pc!=null?esc(pc+"% de la meta"):""}${i?` · ${esc((v-vs[i-1]>=0?"+":"−")+unitFmt(Math.abs(Math.round((v-vs[i-1])*10)/10),m.unit))} vs mes anterior`:""}`;
    return `<g class="pt ${i===pts.length-1?"last":""}" data-tip="${esc(tipT)}"><rect class="hit" x="${(X(i)-24).toFixed(1)}" y="${pt}" width="48" height="${H-pt-pb}"/><line class="gd" x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${pt}" y2="${H-pb}"/><circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="5"/><text class="ax" x="${X(i).toFixed(1)}" y="${H-8}" text-anchor="middle">${esc(mLabel(p.m))}</text></g>`}).join("");
  const li=vs.length-1;
  return `<div class="vt-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(m.name)}: evolución de los últimos meses contra la meta">${grid}<path class="ar" d="${area}"/>${tgl}<path class="ln" d="${line}"/>${pts2}<text class="vl" x="${X(li).toFixed(1)}" y="${(Y(vs[li])-14).toFixed(1)}" text-anchor="middle">${esc(unitFmt(vs[li],m.unit))}</text></svg></div>`;
}
viewTrack=function(c){
  css();tip(null);
  const Ms=(S.metrics||[]).map(m=>({m,x:mInfo(m)}));
  const rank={bad:0,warn:1,ok:2,none:3};
  const cnt={ok:0,warn:0,bad:0,none:0};Ms.forEach(o=>cnt[o.x.st]++);
  const flt=S.vtFlt||"all";const shown=Ms.filter(o=>flt==="all"||o.x.st===flt);
  const worst=Ms.slice().sort((a,b)=>rank[a.x.st]-rank[b.x.st]||(a.x.pct||0)-(b.x.pct||0))[0];
  const selO=Ms.find(o=>o.m.id===S.vtSel)||worst;
  const okN=Ms.filter(o=>o.x.st==="ok").map(o=>o.m.name.toLowerCase());
  let lead;
  if(!Ms.length)lead=`Todavía no hay indicadores. Crea el primero, por ejemplo <b>prospectos nuevos</b> o <b>reuniones del mes</b>, con su meta.`;
  else lead=(okN.length?`Vas bien en <b>${esc(listY(okN))}</b>. `:"")+(worst&&worst.x.st!=="ok"&&worst.x.st!=="none"?`Lo que más preocupa es <b>${esc(worst.m.name.toLowerCase())}</b>: va en ${worst.x.pct}% de la meta${worst.x.better===false?" y bajó este mes":""}. ${esc(worst.x.todo)}`:`Todo está en meta este mes.`);
  const O=S.organic||[];const sm=k=>O.find(x=>x.id==="sum_"+k)?.m||{};const ig=sm("ig"),fb=sm("fb"),li=sm("li");
  const inM=t=>{const d=new Date(Number(t)||0);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")===S.month};
  const leadsM=(S.deals||[]).filter(d=>inM(d.registeredAt||d.createdAt)).length;
  const adM=(S.ads||[]).filter(a=>a.status==="active"||String(a.start||"").startsWith(S.month));const adSp=adM.reduce((t,a)=>t+(Number(a.spent)||0),0),adLd=adM.reduce((t,a)=>t+(Number(a.leads)||0)+(Number(a.messages)||0),0);
  const em=(S.emailcamps||[])[0];let pb={any:false};try{pb=pubOf(S.month)}catch(e){}
  const openV=sumV((S.deals||[]).filter(isOpen));
  const at=(l,v,s,ch,act)=>`<button class="vt-at" data-act="view" data-v="${act}" style="${ch?chVar(ch):""}"><span class="l"><i></i>${esc(l)}</span><b>${v}</b><span class="s">${esc(s||"")}</span></button>`;
  const autos=[at("Prospectos nuevos este mes",fmtN(leadsM),"Del Pipeline","Web","pipe"),at("Dinero en juego",esc(M$(openV)),"Prospectos abiertos en el Pipeline","Web","pipe"),
    ig.followers!=null?at("Seguidores en Instagram",fmtN(ig.followers),ig.newF30!=null?"+"+fmtN(ig.newF30)+" en 30 días":"","Instagram","organic"):"",
    fb.followers!=null?at("Seguidores en Facebook",fmtN(fb.followers),fb.newF30!=null?"+"+fmtN(fb.newF30)+" en 30 días":"","Facebook","organic"):"",
    li.followers!=null?at("Seguidores en LinkedIn",fmtN(li.followers),li.newF30!=null?"+"+fmtN(li.newF30)+" en 30 días":"","LinkedIn","organic"):"",
    adM.length?at("Pauta del mes",esc(M$(adSp)),adLd+" mensajes y formularios","Facebook","ads"):"",
    em?at("Email",fmtN(em.registrations)+" inscritos",fmtN(em.totalSent)+" correos enviados","Email","email"):"",
    pb&&pb.any?at("Publicado este mes",String(pb.total),"Piezas en redes y otros canales","Instagram","cal"):""].join("");
  let det="";
  if(selO){const m=selO.m,x=selO.x,s=ST[x.st];
    det=`<article class="panel vt-det" style="--pc:${s[1]}">
     <div class="vt-dtop"><div class="t"><h2>${esc(m.name)}</h2><p>${esc(x.what)}</p></div><span class="vs-pill" style="--pc:${s[1]};font-size:14px;padding:7px 14px">${s[2]} ${s[0]}</span>${S.canWrite?(S.confirm===m.id?`<button class="btn sm" style="color:var(--bad)" data-act="delMetric" data-id="${esc(m.id)}">Sí, quitar</button><button class="btn ghost sm" data-act="cancelDel">No</button>`:`<button class="x" data-act="askDel" data-id="${esc(m.id)}" aria-label="Quitar indicador">${ic("x")}</button>`):""}</div>
     <div class="vt-big"><span class="val">${x.lv!=null?esc(unitFmt(x.lv,m.unit)):"—"}</span><div class="meta">${x.dl!=null?`<span class="vs-pill" style="--pc:${x.better==null?"var(--muted)":x.better?"var(--ok)":"var(--bad)"}">${x.dl>=0?I.up:I.down} ${x.dl>0?"+":""}${x.dl}% vs mes anterior</span>`:""}<span>${x.last?esc(monthLabel(String(x.last.m))):""}${m.unit&&!/^[%$Q]$/.test(m.unit)?" · "+esc(m.unit):""}</span></div>
      ${x.tg?`<div class="vt-gauge"><div class="lg"><span><b>${x.pct}%</b> de la meta${x.inv?" · aquí, menos es mejor":""}</span><span>Meta: <b>${esc(unitFmt(x.tg,m.unit))}</b></span></div><div class="tr" style="--tg:${x.pct>100?Math.round(10000/x.pct):100}%"><i style="width:${Math.min(100,x.pct)}%"></i><u></u></div></div>`:`<div class="vt-gauge"><span class="hint">Sin meta. Ponle una para saber si va bien.</span></div>`}</div>
     ${bigChart(m,x)}
     <div class="vt-why"><div class="vt-card"><h3>${I.why} Por qué cambió</h3><p>${esc(x.why)}</p></div><div class="vt-card do"><h3>${I.todo} Qué hacer</h3><p>${esc(x.todo)}</p></div></div>
     ${S.canWrite?`<form class="vt-log" data-form="point" data-id="${esc(m.id)}"><div class="field"><label for="mp-m-${esc(m.id)}">Mes</label><input type="month" id="mp-m-${esc(m.id)}" data-draft="mp-m-${esc(m.id)}" value="${esc(S.month)}"></div><div class="field"><label for="mp-v-${esc(m.id)}">Dato${m.unit?" ("+esc(m.unit)+")":""}</label><input type="number" step="any" id="mp-v-${esc(m.id)}" data-draft="mp-v-${esc(m.id)}"></div><button class="btn ink sm">Anotar dato</button><span class="hint">Brandloop no puede leer este número solo: anótalo a fin de mes y la gráfica se actualiza.</span></form>`:""}
    </article>`}
  return `<section class="greet vs-greet"><div class="hello"><h1>Indicadores</h1><p class="sub">Los números que dicen si ${esc(c.name)} va bien: cada uno con su meta, por qué cambió y qué hacer.</p></div>
   ${Ms.length?`<div class="vt-sum">${["ok","warn","bad"].map(k=>`<button class="vt-cnt" data-act="vtFlt" data-v="${k}" aria-pressed="${flt===k}" title="Ver solo los que ${ST[k][0].toLowerCase()}" style="--pc:${ST[k][1]}"><b>${cnt[k]}</b><span>${ST[k][2]}${ST[k][0]}</span></button>`).join("")}</div>`:""}
   ${S.canWrite?`<button class="btn ink" data-act="toggleMetric">${ic("plus")} Indicador</button>`:""}</section>
   ${S.showNewMetric?metricForm():""}
   ${S.canWrite&&S.showNewMetric?(()=>{const have=new Set((S.metrics||[]).map(m=>m.name));const sg=SUGGESTED_METRICS.filter(([n])=>!have.has(n));return sg.length?`<div class="filters"><span class="hint" style="align-self:center;margin-right:4px">Agregar rápido:</span>${sg.map(([n,ch,u])=>`<button data-act="quickMetric" data-n="${esc(n)}" data-c="${esc(ch)}" data-u="${esc(u==="Q"&&cur()==="USD"?"$":u)}" style="${chVar(ch)}"><i class="dot"></i>${esc(n)}</button>`).join("")}</div>`:""})():""}
   <div class="vs-lead" style="--lc:${worst?ST[worst.x.st][1]:"var(--accent)"}"><span class="vs-li">${worst?ST[worst.x.st][2]:I.why}</span><p>${lead}</p>${worst&&worst.x.st!=="ok"&&worst.m.id!==(selO&&selO.m.id)?`<div class="vs-la"><button class="btn sm" data-act="vtSel" data-id="${esc(worst.m.id)}">Ver detalle</button></div>`:""}</div>
   ${Ms.length?`<div class="vt-main"><article class="panel"><div class="vs-h2"><div class="t"><h2>Tus indicadores</h2><span class="s">La barra muestra cuánto llevas de la meta. Toca uno para ver el detalle. Los cuadros de arriba filtran por estado.</span></div></div>
     ${flt!=="all"?`<div class="filters"><button data-act="vtFlt" data-v="all" aria-pressed="false">Ver todos (${Ms.length})</button><button aria-pressed="true" style="--chc:${ST[flt][1]}" data-act="vtFlt" data-v="all"><i class="dot"></i>${ST[flt][0]}</button></div>`:""}
     <div class="vt-list">${shown.map(({m,x})=>`<button class="vt-row" data-act="vtSel" data-id="${esc(m.id)}" aria-pressed="${!!(selO&&selO.m.id===m.id)}" style="--pc:${ST[x.st][1]}"><span class="n"><span>${esc(m.name)}</span></span><span class="v"><b>${x.lv!=null?esc(unitFmt(x.lv,m.unit)):"—"}</b>${x.tg?`meta ${esc(unitFmt(x.tg,m.unit))}`:"sin meta"}</span>${spark(x.pts,ST[x.st][1])}<span class="b">${x.pct!=null?`<i style="width:${Math.min(100,x.pct)}%"></i>`:""}</span></button>`).join("")||`<p class="hint">Ninguno en este grupo.</p>`}</div></article>
     ${det}</div>`:""}
   <article class="panel"><div class="vs-h2"><div class="t"><h2>Se leen solos</h2><span class="s">Brandloop los trae del Pipeline, las redes, la pauta y el email. No hay que anotar nada. Toca uno para ir a su detalle.</span></div></div><div class="vt-auto">${autos}</div></article>`;
};
Object.assign(A,{
  vtSel:b=>{S.vtSel=b.dataset.id;S.confirm=null;render();if(innerWidth<1180)setTimeout(()=>document.querySelector(".vt-det")?.scrollIntoView({behavior:"smooth"}),30)},
  vtFlt:b=>{const v=b.dataset.v;S.vtFlt=v!=="all"&&S.vtFlt===v?"all":v;const f=(S.metrics||[]).map(m=>({m,x:mInfo(m)})).filter(o=>S.vtFlt==="all"||o.x.st===S.vtFlt);if(f.length&&!f.some(o=>o.m.id===S.vtSel))S.vtSel=f[0].m.id;render()}
});
document.addEventListener("mouseover",e=>{const g=e.target.closest&&e.target.closest(".vt-chart [data-tip]");if(g)tip(g.querySelector("circle")||g,g.dataset.tip)});
document.addEventListener("mouseout",e=>{const g=e.target.closest&&e.target.closest(".vt-chart [data-tip]");if(g&&!(e.relatedTarget&&g.contains(e.relatedTarget)))tip(null)});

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
})();
