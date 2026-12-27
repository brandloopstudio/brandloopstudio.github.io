/* Vistas rediseñadas (mercado) para la versión de prueba. Reemplazan funciones view* de index.html.
   Tendencias, Competencia, Social listening (resumen y competencia), Visibilidad en IA e Innovación y oportunidades.
   Todo el CSS usa el prefijo .mk- y se inyecta una sola vez. */
(function(){
"use strict";
if(typeof viewTrends!=="function")return;

/* ---------- estilos ---------- */
const CSS=`
:root{--mk-c1:#3b5b92;--mk-c2:#1f8a83;--mk-c3:#8a5aa0;--mk-c4:#b97a1f;--mk-c5:#5d7f3a;--mk-c6:#b4505f;--mk-grid:color-mix(in srgb,var(--fg) 8%,transparent)}
:root[data-theme="dark"]{--mk-c1:#86a6dd;--mk-c2:#4fc3b8;--mk-c3:#c49ad9;--mk-c4:#e3b062;--mk-c5:#9fc874;--mk-c6:#ea8f9c;--mk-grid:color-mix(in srgb,var(--fg) 11%,transparent)}
.mk{display:flex;flex-direction:column;gap:18px;min-width:0;--mk-brand:var(--bc)}
.mk-card .ft span,.mk-card .ft>div:first-child{white-space:nowrap}
.mk-lead{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:22px;align-items:center;padding:24px 26px;border-radius:var(--r-lg,28px);background:linear-gradient(120deg,color-mix(in srgb,var(--bc) 13%,var(--panel)) 0%,var(--panel) 62%);border:1px solid color-mix(in srgb,var(--bc) 24%,var(--line));box-shadow:var(--shadow)}
.mk-lead:after{content:"";position:absolute;right:-60px;top:-80px;width:260px;height:260px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--bc) 22%,transparent),transparent);pointer-events:none}
.mk-lead .k{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:var(--bc);margin-bottom:8px}
.mk-lead .k i{width:8px;height:8px;border-radius:50%;background:var(--bc);box-shadow:0 0 0 4px color-mix(in srgb,var(--bc) 22%,transparent)}
.mk-lead h2{font:600 clamp(20px,2vw,25px)/1.28 var(--display);letter-spacing:-.015em;margin:0;text-wrap:balance}
.mk-lead p{margin:10px 0 0;color:var(--muted);font-size:14.5px;line-height:1.5;max-width:64ch}
.mk-stats{display:grid;gap:10px;position:relative;z-index:1}
.mk-st{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:16px;background:color-mix(in srgb,var(--panel) 80%,transparent);border:1px solid var(--line);backdrop-filter:blur(6px)}
.mk-st>b{font:600 22px/1 var(--display);font-variant-numeric:tabular-nums;min-width:58px;display:flex;align-items:center}
.mk-st span{font-size:13.5px;line-height:1.3;color:var(--fg);font-weight:600}.mk-st span em{display:block;font-style:normal;color:var(--muted);font-size:12.5px;font-weight:500}
.mk-g2{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px;align-items:start}
.mk-g2.eq{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.mk-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
.mk .panel{gap:14px}
.mk .ph h2{font-size:19px;letter-spacing:-.01em}.mk .ph .s{display:block;color:var(--muted);font-size:13.5px;margin-top:3px;line-height:1.45}
.mk-svg{width:100%;height:auto;display:block;overflow:visible}
.mk-svg text{font-family:var(--body);fill:var(--muted);font-size:12px}
.mk-svg .ax{stroke:var(--line);stroke-width:1.2}.mk-svg .gl{stroke:var(--mk-grid);stroke-width:1}
.mk-svg .ql{font-size:12px;font-weight:700;fill:var(--muted);letter-spacing:.06em}
.mk-svg .qhot{fill:color-mix(in srgb,var(--bc) 8%,transparent)}
.mk-svg .tl{font-size:12.5px;font-weight:600;fill:var(--fg)}
.mk-bub{cursor:pointer;transition:opacity .2s}
.mk-bub circle.b{transition:stroke-width .2s}
.mk-bub:hover circle.b,.mk-bub.on circle.b{stroke:var(--fg);stroke-width:2.5}
.mk-bub text.n{fill:#fff;font-weight:700;font-size:13px;pointer-events:none}
.mk-dim .mk-bub:not(.on){opacity:.45}
.mk-chips{display:flex;flex-wrap:wrap;gap:8px}
.mk-chip{display:inline-flex;align-items:center;gap:8px;padding:7px 12px 7px 7px;border-radius:999px;border:1px solid var(--line);background:var(--inner);font:inherit;font-size:13px;font-weight:600;color:var(--fg);cursor:pointer;text-align:left;line-height:1.25}
.mk-chip .nb{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:12px;font-weight:700;flex:none}
.mk-chip[aria-pressed="true"]{border-color:var(--fg);box-shadow:0 0 0 3px color-mix(in srgb,var(--bc) 22%,transparent)}
.mk-chip:hover{border-color:color-mix(in srgb,var(--bc) 50%,var(--line))}
.mk-det{position:sticky;top:12px}
.mk-tag{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;padding:4px 10px;border-radius:999px;color:var(--tc,var(--fg));background:color-mix(in srgb,var(--tc,var(--fg)) 13%,transparent);white-space:nowrap}
.mk-tag i{width:7px;height:7px;border-radius:50%;background:currentColor}
.mk-h3{font:600 21px/1.25 var(--display);letter-spacing:-.012em;margin:4px 0 0}
.mk-meters{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.mk-m{padding:12px;border-radius:14px;background:var(--inner);min-width:0}
.mk-m span{display:block;font-size:12.5px;color:var(--muted);font-weight:600}
.mk-m b{display:block;font:600 22px/1.15 var(--display);margin:4px 0 8px;font-variant-numeric:tabular-nums}
.mk-bar{height:6px;border-radius:6px;background:var(--mk-grid);overflow:hidden}.mk-bar i{display:block;height:100%;border-radius:6px;background:var(--bc)}
.mk-box{padding:14px 16px;border-radius:16px;background:var(--inner);font-size:14.5px;line-height:1.5}
.mk-box b{display:block;font-size:12.5px;color:var(--muted);margin-bottom:4px;font-weight:700}
.mk-box.do{background:color-mix(in srgb,var(--bc) 10%,var(--inner));border-left:3px solid var(--bc)}
.mk-src{font-size:12.5px;color:var(--muted)}.mk-src a{color:inherit}
.mk-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.mk-lanes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.mk-lane{padding:16px;border-radius:18px;background:var(--inner);display:flex;flex-direction:column;gap:10px;min-height:120px;border-top:4px solid var(--lc)}
.mk-lane h3{font-size:15px;display:flex;align-items:center;gap:8px;margin:0}.mk-lane h3 small{font-weight:500;color:var(--muted);font-size:12.5px}
.mk-lane .mk-chip{background:var(--panel);width:100%}
.mk-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.mk-card{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:20px;background:var(--panel);border:1px solid var(--line);box-shadow:var(--shadow);text-align:left;cursor:pointer;color:var(--fg);font:inherit;transition:transform .2s ease,border-color .2s}
.mk-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--bc) 40%,var(--line))}
.mk-card.on{border-color:var(--bc);box-shadow:0 0 0 3px color-mix(in srgb,var(--bc) 18%,transparent),var(--shadow)}
.mk-card h4{font:600 16px/1.3 var(--display);margin:0}
.mk-card .top{display:flex;justify-content:space-between;align-items:center;gap:8px}
.mk-card .ft{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:auto}
.mk-card .ft b{font:600 20px/1 var(--display)}.mk-card .ft span{font-size:12.5px;color:var(--muted)}
.mk-up{color:var(--ok);font-weight:700}.mk-dn{color:var(--bad);font-weight:700}
.mk-tabs{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--panel);border:1px solid var(--line);align-self:flex-start;flex-wrap:wrap}
.mk-tabs button{border:0;background:none;padding:8px 15px;border-radius:999px;font:inherit;font-weight:600;font-size:13.5px;color:var(--muted);cursor:pointer}
.mk-tabs button[aria-selected="true"]{background:var(--fg);color:var(--panel)}
.mk-riv{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}
.mk-rv{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:18px;border:1px solid var(--line);background:var(--panel);cursor:pointer;text-align:left;font:inherit;color:var(--fg);box-shadow:var(--shadow);transition:transform .2s,border-color .2s}
.mk-rv:hover{transform:translateY(-2px)}.mk-rv.on{border-color:var(--rc);box-shadow:0 0 0 3px color-mix(in srgb,var(--rc) 22%,transparent),var(--shadow)}
.mk-rv .hd{display:flex;align-items:center;gap:10px}
.mk-av{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;color:#fff;font:700 15px/1 var(--display);background:var(--rc);flex:none}
.mk-rv b{font-size:14px;line-height:1.2}
.mk-th{display:flex;gap:3px}.mk-th i{flex:1;height:5px;border-radius:4px;background:var(--mk-grid)}.mk-th i.on{background:var(--thc)}
.mk-rv .p{font-size:13px;color:var(--muted)}
.mk-sw{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mk-sw>div{padding:12px 14px;border-radius:16px;background:var(--inner)}
.mk-sw ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.mk-sw li{display:flex;gap:8px;align-items:flex-start;font-size:14px;line-height:1.4}
.mk-sw li:before{content:"";flex:none;width:8px;height:8px;border-radius:50%;margin-top:6px;background:var(--lc)}
.mk-sw .g{--lc:var(--ok)}.mk-sw .r{--lc:var(--bad)}
.mk-sw h4{font-size:13px;margin:0 0 8px;color:var(--lc)}
.mk-mx{width:100%;border-collapse:separate;border-spacing:0 6px}
.mk-mx th{font-weight:600;font-size:13px;color:var(--muted);text-align:center;padding:0 4px 4px}
.mk-mx th:first-child{text-align:left}
.mk-mx td{background:var(--inner);padding:10px 6px;text-align:center;vertical-align:middle}
.mk-mx td:first-child{border-radius:14px 0 0 14px;text-align:left;padding-left:14px}
.mk-mx td:last-child{border-radius:0 14px 14px 0;padding-right:12px}
.mk-mx tr.mk-me td{background:color-mix(in srgb,var(--bc) 12%,var(--inner))}
.mk-mx .nm{display:flex;align-items:center;gap:10px;font-weight:600;font-size:14px;white-space:nowrap}
.mk-mx .nm em{font-style:normal;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:var(--bc);color:#fff}
.mk-lg{display:inline-flex;width:30px;height:30px;border-radius:9px;overflow:hidden;vertical-align:middle;flex:none}
.mk-lg svg{width:100%;height:100%;display:block}
.mk-cell{position:relative;display:inline-grid;place-items:center;min-width:46px;min-height:46px}
.mk-cell i{position:absolute;border-radius:50%;background:var(--cc)}
.mk-cell b{position:relative;font-size:12.5px;font-weight:700;color:var(--fg)}
.mk-crown{position:absolute;top:-6px;right:-8px;width:18px;height:18px;border-radius:50%;background:#f4b400;color:#3b2a00;display:grid;place-items:center;font-size:10px;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,.2)}
.mk-ladder{position:relative;padding:46px 10px 64px}
.mk-ladder .ln{position:relative;height:8px;border-radius:8px;background:linear-gradient(90deg,color-mix(in srgb,var(--ok) 45%,var(--inner)),color-mix(in srgb,var(--warn) 45%,var(--inner)),color-mix(in srgb,var(--bad) 45%,var(--inner)))}
.mk-ladder .pt{position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--rc);border:3px solid var(--panel);box-shadow:0 2px 8px rgba(0,0,0,.18)}
.mk-ladder .lb{position:absolute;transform:translateX(-50%);font-size:12.5px;font-weight:600;white-space:nowrap;color:var(--fg);text-align:center;line-height:1.25}
.mk-ladder .lb small{display:block;color:var(--muted);font-weight:500}
.mk-ladder .lb.up{bottom:22px}.mk-ladder .lb.dn{top:22px}
.mk-ctry{display:grid;gap:6px}
.mk-ctry .r{display:grid;grid-template-columns:minmax(140px,1.3fr) repeat(var(--n),minmax(0,1fr));align-items:center;gap:4px;padding:7px 10px;border-radius:12px;background:var(--inner)}
.mk-ctry .r.mk-me{background:color-mix(in srgb,var(--bc) 12%,var(--inner))}
.mk-ctry .r.h{background:none;font-size:11.5px;font-weight:600;color:var(--muted);text-align:center;line-height:1.15;align-items:end}.mk-ctry .r.h span:not(:first-child){writing-mode:vertical-rl;transform:rotate(180deg);justify-self:center;text-align:left;white-space:nowrap;padding-top:4px}
.mk-ctry .d{justify-self:center;width:14px;height:14px;border-radius:50%;background:var(--rc)}
.mk-ctry .d.x{background:none;border:2.5px dashed var(--bc)}
.mk-ctry .d.o{width:6px;height:6px;background:var(--mk-grid)}
.mk-ctry .n{font-size:13.5px;font-weight:600;display:flex;align-items:center;gap:8px;min-width:0;white-space:nowrap;overflow:hidden}
.mk-eng{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.mk-ec{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:22px;background:var(--panel);border:1px solid var(--line);box-shadow:var(--shadow)}
.mk-ec .hd{display:flex;align-items:center;justify-content:space-between}
.mk-ring{position:relative;width:74px;height:74px}.mk-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.mk-ring b{position:absolute;inset:0;display:grid;place-items:center;font:600 18px/1 var(--display)}
.mk-ec .big{font:600 15px/1.35 var(--body)}.mk-ec .big em{font-style:normal;color:var(--muted);font-weight:500;display:block;font-size:13px;margin-top:2px}
.mk-pdots{display:flex;gap:6px}.mk-pdots span{flex:1;height:28px;border-radius:8px;display:grid;place-items:center;font-size:12px;font-weight:700;background:var(--mk-grid);color:var(--muted)}
.mk-pdots span.p1{background:var(--ok);color:#fff}.mk-pdots span.p3{background:color-mix(in srgb,var(--ok) 30%,var(--panel));color:var(--fg)}.mk-pdots span.pn{background:color-mix(in srgb,var(--warn) 30%,var(--panel));color:var(--fg)}
.mk-pos{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:30px;padding:0 8px;border-radius:10px;font-weight:700;font-size:13.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.mk-pos.p1{background:var(--ok);color:#fff}.mk-pos.p3{background:color-mix(in srgb,var(--ok) 26%,var(--panel));color:var(--fg)}.mk-pos.pn{background:color-mix(in srgb,var(--warn) 24%,var(--panel));color:var(--fg)}.mk-pos.p0{color:var(--faint);background:none}
.mk-pos small{font-weight:500;opacity:.75;margin-left:5px;font-size:11.5px}
.mk-qs{display:flex;flex-direction:column;gap:6px}
.mk-q{display:flex;gap:10px;align-items:center;width:100%;padding:10px 12px;border-radius:14px;border:1px solid transparent;background:var(--inner);text-align:left;cursor:pointer;font:inherit;color:var(--fg);font-size:13.5px;line-height:1.35}
.mk-q[aria-pressed="true"]{border-color:var(--bc);background:color-mix(in srgb,var(--bc) 10%,var(--inner))}
.mk-q .mk-dts{margin-left:auto;display:flex;gap:4px;flex:none}.mk-q .mk-dts i{width:10px;height:10px;border-radius:50%;background:var(--mk-grid)}.mk-q .mk-dts i.y{background:var(--ok)}
.mk-pod{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.mk-pc{display:flex;flex-direction:column;gap:8px;padding:14px;border-radius:18px;background:var(--inner)}
.mk-pc .hd{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted);font-weight:600;line-height:1.25}
.mk-pc ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}
.mk-pc li{display:flex;align-items:center;gap:8px;padding:7px 9px;border-radius:10px;background:var(--panel);font-size:13px;font-weight:600;line-height:1.2}
.mk-pc li span{width:20px;height:20px;border-radius:6px;display:grid;place-items:center;font-size:11.5px;background:var(--mk-grid);flex:none}
.mk-pc li.mk-me{background:var(--bc);color:#fff}.mk-pc li.mk-me span{background:rgba(255,255,255,.25)}
.mk-pc .no{padding:9px;border-radius:10px;border:1.5px dashed var(--line);font-size:12.5px;color:var(--muted);text-align:center}
.mk-donut{display:flex;align-items:center;gap:18px;flex-wrap:wrap}.mk-donut svg{width:160px;height:160px;flex:none}
.mk-leg{display:flex;flex-direction:column;gap:7px;font-size:13.5px;min-width:150px;flex:1}.mk-leg span{display:flex;align-items:center;gap:8px}.mk-leg i{width:10px;height:10px;border-radius:3px;flex:none}.mk-leg b{margin-left:auto;padding-left:10px;font-variant-numeric:tabular-nums}
.mk-more{border-radius:var(--r-lg,28px);background:var(--panel);border:1px solid var(--line)}
.mk-more>summary{cursor:pointer;padding:16px 20px;font-weight:600;list-style:none;display:flex;align-items:center;gap:12px}
.mk-more>summary::-webkit-details-marker{display:none}
.mk-more>summary:before{content:"";width:7px;height:7px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(-45deg);transition:transform .2s}
.mk-more[open]>summary:before{transform:rotate(45deg)}
.mk-more>.mk{padding:0 16px 16px}
.mk-effort{display:flex;gap:4px}.mk-effort i{width:16px;height:8px;border-radius:4px;background:var(--mk-grid)}.mk-effort i.on{background:var(--warn)}
.mk-qw{display:flex;flex-wrap:wrap;gap:10px}
.mk-qw span{display:inline-flex;align-items:center;gap:10px;padding:10px 14px;border-radius:14px;background:var(--inner);font-size:14px;font-weight:600}
.mk-qw span:before{content:"";width:14px;height:14px;border-radius:5px;border:2px solid var(--bc);flex:none}
.mk-esc{overflow-x:auto}
.mk-nocit{margin-top:14px;padding:14px 16px;border-radius:16px;background:var(--inner)}
.mk-nocit .t{font-size:12.5px;font-weight:600;color:var(--muted);margin-bottom:10px}
.mk-nocit .lg{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.mk-nocit .lg>span{display:inline-flex;opacity:.85}
.mk-sent{display:flex;flex-direction:column;gap:10px}
.mk-sr{display:grid;grid-template-columns:190px minmax(0,1fr) 54px;gap:12px;align-items:center;font-size:13.5px}
.mk-sr .nm{display:flex;gap:8px;align-items:center;font-weight:600;min-width:0}.mk-sr .nm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mk-sr .bar{display:flex;height:24px;border-radius:8px;overflow:hidden;gap:2px;background:var(--mk-grid)}
.mk-sr .bar i{display:grid;place-items:center;font-size:11.5px;font-weight:700;color:#fff;font-style:normal}
.mk-sr>b{text-align:right;font-variant-numeric:tabular-nums}
.mk-legs{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted)}.mk-legs span{display:inline-flex;align-items:center;gap:6px}.mk-legs i{width:10px;height:10px;border-radius:3px;display:inline-block}
.mk-fade{animation:mkIn .45s cubic-bezier(.2,.7,.2,1) both}
:root[data-theme="dark"] .mk-av,:root[data-theme="dark"] .mk-chip .nb{color:#15110e}:root[data-theme="dark"] .mk-bub text.n{fill:#15110e}:root[data-theme="dark"] .mk-mx .nm em,:root[data-theme="dark"] .mk-pc li.mk-me{color:#15110e}
@keyframes mkIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.mk-fade{animation:none}.mk-card,.mk-rv{transition:none}}
@media(max-width:1100px){.mk-g2,.mk-g2.eq,.mk-g3,.mk-lead{grid-template-columns:minmax(0,1fr)}.mk-eng,.mk-pod{grid-template-columns:repeat(2,minmax(0,1fr))}.mk-det{position:static}}
@media(max-width:700px){.mk-lanes{grid-template-columns:1fr}.mk-meters{grid-template-columns:1fr 1fr}.mk-sw{grid-template-columns:1fr}.mk-sr{grid-template-columns:110px minmax(0,1fr) 44px}}
`;
if(!document.getElementById("mk-css")){const st=document.createElement("style");st.id="mk-css";st.textContent=CSS;document.head.appendChild(st)}

/* ---------- utilidades ---------- */
const COL=i=>`var(--mk-c${(i%6)+1})`;
const ini=n=>esc(String(n||"?").replace(/^(Agencias de |App de |Supermercado |Comparador |Corredora |Laboratorio |Clínicas |Centro |Café |Seguros |Aseguradora )/i,"").trim().charAt(0).toUpperCase());
const tip=h=>typeof dxTip==="function"?dxTip(h):`title="${esc(String(h).replace(/<[^>]+>/g," "))}"`;
const fmtK=n=>{n=+n||0;if(n>=1e6)return (Math.round(n/1e5)/10).toLocaleString("es")+" M";if(n>=1e3)return Math.round(n/1e3)+" mil";return String(n)};
const short=n=>String(n||"").replace(/\s*\(.*\)$/,"");
const cut=(s,n)=>{s=String(s||"");return s.length>n?s.slice(0,n-1)+"…":s};
const lead=(k,h,p,stats)=>`<section class="mk-lead mk-fade"><div style="position:relative;z-index:1"><span class="k"><i></i>${esc(k)}</span><h2>${esc(h)}</h2>${p?`<p>${esc(p)}</p>`:""}</div>${stats&&stats.length?`<div class="mk-stats">${stats.map(s=>`<div class="mk-st"><b>${s[0]}</b><span>${esc(s[1])}${s[2]?`<em>${esc(s[2])}</em>`:""}</span></div>`).join("")}</div>`:""}</section>`;
const panel=(h,s,body,extra="",cls="")=>`<article class="panel ${cls}"><div class="ph"><div class="t"><h2>${esc(h)}</h2>${s?`<span class="s">${esc(s)}</span>`:""}</div>${extra}</div>${body}</article>`;
let SPK=0;
function sparkArea(v,o={}){if(!v||v.length<2)return "";const W=o.w||300,H=o.h||70,mx=Math.max(...v),mn=Math.min(...v)*.9,id="mks"+(++SPK);
  const p=v.map((y,i)=>[i*W/(v.length-1),H-4-(y-mn)/((mx-mn)||1)*(H-12)]);const d=typeof dxSmooth==="function"?dxSmooth(p):"M"+p.map(q=>q.join(",")).join("L");const col=o.col||"var(--bc)";const L=p[p.length-1];
  return `<svg class="mk-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:${H}px" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".32"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><path d="${d}L${W},${H}L0,${H}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>${o.dot?`<circle cx="${L[0]}" cy="${L[1]}" r="4.5" fill="${col}" stroke="var(--panel)" stroke-width="2"/>`:""}</svg>`}
const sel=(k,v)=>`data-act="mkSel" data-k="${k}" data-v="${esc(v)}"`;
A.mkSel=b=>{S[b.dataset.k]=b.dataset.v;render();
  /* Lu, 22 dic 7:27 PM: «solo se visualiza uno»: al tocar una herramienta se baja a su detalle */
  if(b.dataset.k==="mkTool"&&b.classList.contains("ct-card"))setTimeout(()=>{const d=document.querySelector(".ct-det");if(d){const y=d.getBoundingClientRect().top+scrollY-90;scrollTo({top:y,behavior:"smooth"})}},60)};
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];

/* ---------- logos de las IA: los oficiales de cada marca (@lobehub/icons, MIT) ---------- */
const ENG={"chatgpt": {"n": "ChatGPT", "s": "<svg viewBox=\"0 0 24 24\"><rect width=\"24\" height=\"24\" rx=\"6\" fill=\"#0d0d0d\"/><g transform=\"translate(4.2 4.2) scale(.65)\"><path fill=\"#fff\" d=\"M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z\"></path></g></svg>"}, "claude": {"n": "Claude", "s": "<svg viewBox=\"0 0 24 24\"><rect width=\"24\" height=\"24\" rx=\"6\" fill=\"#fff\"/><rect x=\".5\" y=\".5\" width=\"23\" height=\"23\" rx=\"5.5\" fill=\"none\" stroke=\"#e3e6ec\"/><g transform=\"translate(4.2 4.2) scale(.65)\"><path d=\"M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z\" fill=\"#D97757\" fill-rule=\"nonzero\"></path></g></svg>"}, "gemini": {"n": "Gemini", "s": "<svg viewBox=\"0 0 24 24\"><rect width=\"24\" height=\"24\" rx=\"6\" fill=\"#fff\"/><rect x=\".5\" y=\".5\" width=\"23\" height=\"23\" rx=\"5.5\" fill=\"none\" stroke=\"#e3e6ec\"/><g transform=\"translate(4.2 4.2) scale(.65)\"><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"#3186FF\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-0-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-1-_R_0_)\"></path><path d=\"M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z\" fill=\"url(#lobe-icons-gemini-2-_R_0_)\"></path><defs><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-0-_R_0_\" x1=\"7\" x2=\"11\" y1=\"15.5\" y2=\"12\"><stop stop-color=\"#08B962\"></stop><stop offset=\"1\" stop-color=\"#08B962\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-1-_R_0_\" x1=\"8\" x2=\"11.5\" y1=\"5.5\" y2=\"11\"><stop stop-color=\"#F94543\"></stop><stop offset=\"1\" stop-color=\"#F94543\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-gemini-2-_R_0_\" x1=\"3.5\" x2=\"17.5\" y1=\"13.5\" y2=\"12\"><stop stop-color=\"#FABC12\"></stop><stop offset=\".46\" stop-color=\"#FABC12\" stop-opacity=\"0\"></stop></linearGradient></defs></g></svg>"}, "perplexity": {"n": "Perplexity", "s": "<svg viewBox=\"0 0 24 24\"><rect width=\"24\" height=\"24\" rx=\"6\" fill=\"#fff\"/><rect x=\".5\" y=\".5\" width=\"23\" height=\"23\" rx=\"5.5\" fill=\"none\" stroke=\"#e3e6ec\"/><g transform=\"translate(4.2 4.2) scale(.65)\"><path d=\"M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z\" fill=\"#22B8CD\" fill-rule=\"nonzero\"></path></g></svg>"}, "copilot": {"n": "Copilot", "s": "<svg viewBox=\"0 0 24 24\"><rect width=\"24\" height=\"24\" rx=\"6\" fill=\"#fff\"/><rect x=\".5\" y=\".5\" width=\"23\" height=\"23\" rx=\"5.5\" fill=\"none\" stroke=\"#e3e6ec\"/><g transform=\"translate(4.2 4.2) scale(.65)\"><path d=\"M16.295 5.29l-0.242 0.986h-2.32c-1.721 0-3.22 1.197-3.638 2.902l-2.101 8.593H3.798c-2.44 0-4.229-2.342-3.637-4.761l2.106-8.612c0.557-2.274 2.556-3.87 4.85-3.87h5.54c2.44 0 4.23 2.343 3.638 4.761\" fill=\"url(#lobe-icons-copilot-0-_R_0_)\"></path><path d=\"M16.295 5.29l-0.242 0.986h-2.32c-1.721 0-3.22 1.197-3.638 2.902l-2.101 8.593H3.798c-2.44 0-4.229-2.342-3.637-4.761l2.106-8.612c0.557-2.274 2.556-3.87 4.85-3.87h5.54c2.44 0 4.23 2.343 3.638 4.761\" fill=\"url(#lobe-icons-copilot-1-_R_0_)\"></path><path d=\"M7.752 18.758l0.242-0.986h2.321c1.72 0 3.22-1.197 3.637-2.903l2.102-8.593h4.196c2.439 0 4.228 2.343 3.637 4.762l-2.107 8.611c-0.556 2.274-2.555 3.87-4.85 3.87h-5.54c-2.44 0-4.229-2.342-3.638-4.761\" fill=\"url(#lobe-icons-copilot-2-_R_0_)\"></path><path d=\"M7.752 18.758l0.242-0.986h2.321c1.72 0 3.22-1.197 3.637-2.903l2.102-8.593h4.196c2.439 0 4.228 2.343 3.637 4.762l-2.107 8.611c-0.556 2.274-2.555 3.87-4.85 3.87h-5.54c-2.44 0-4.229-2.342-3.638-4.761\" fill=\"url(#lobe-icons-copilot-3-_R_0_)\"></path><defs><radialGradient cx=\"0\" cy=\"0\" gradientTransform=\"matrix(-9.77133 19.8405 38.9403 15.7727 12.674 0.587)\" gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-copilot-0-_R_0_\" r=\"1\"><stop offset=\".25\" stop-color=\"#109df2\"></stop><stop offset=\".72\" stop-color=\"#aad445\"></stop><stop offset=\".97\" stop-color=\"#ffd400\"></stop></radialGradient><radialGradient cx=\"0\" cy=\"0\" gradientTransform=\"matrix(-9.94414 20.7959 24.6537 12.5336 21.948 4.756)\" gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-copilot-2-_R_0_\" r=\"1\"><stop offset=\".07\" stop-color=\"#8c48ff\"></stop><stop offset=\".5\" stop-color=\"#f2598a\"></stop><stop offset=\".9\" stop-color=\"#ffb152\"></stop></radialGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-copilot-1-_R_0_\" x1=\"8.275\" x2=\"8.177\" y1=\"0.534\" y2=\"17.776\"><stop stop-color=\"#3dcbff\"></stop><stop offset=\".25\" stop-color=\"#0588f7\" stop-opacity=\"0\"></stop></linearGradient><linearGradient gradientUnits=\"userSpaceOnUse\" id=\"lobe-icons-copilot-3-_R_0_\" x1=\"15.839\" x2=\"15.829\" y1=\"5.211\" y2=\"9.907\"><stop offset=\".06\" stop-color=\"#f8adfa\"></stop><stop offset=\".71\" stop-color=\"#a86edd\" stop-opacity=\"0\"></stop></linearGradient></defs></g></svg>"}, "meta": {"n": "Meta AI", "s": "<svg viewBox=\"0 0 24 24\"><rect width=\"24\" height=\"24\" rx=\"6\" fill=\"#fff\"/><rect x=\".5\" y=\".5\" width=\"23\" height=\"23\" rx=\"5.5\" fill=\"none\" stroke=\"#e3e6ec\"/><g transform=\"translate(4.2 4.2) scale(.65)\"><path d=\"M6.897 4h-.024l-.031 2.615h.022c1.715 0 3.046 1.357 5.94 6.246l.175.297.012.02 1.62-2.438-.012-.019a48.763 48.763 0 00-1.098-1.716 28.01 28.01 0 00-1.175-1.629C10.413 4.932 8.812 4 6.896 4z\" fill=\"url(#lobe-icons-meta-0-_R_0_)\"></path><path d=\"M6.873 4C4.95 4.01 3.247 5.258 2.02 7.17a4.352 4.352 0 00-.01.017l2.254 1.231.011-.017c.718-1.083 1.61-1.774 2.568-1.785h.021L6.896 4h-.023z\" fill=\"url(#lobe-icons-meta-1-_R_0_)\"></path><path d=\"M2.019 7.17l-.011.017C1.2 8.447.598 9.995.274 11.664l-.005.022 2.534.6.004-.022c.27-1.467.786-2.828 1.456-3.845l.011-.017L2.02 7.17z\" fill=\"url(#lobe-icons-meta-2-_R_0_)\"></path><path d=\"M2.807 12.264l-2.533-.6-.005.022c-.177.918-.267 1.851-.269 2.786v.023l2.598.233v-.023a12.591 12.591 0 01.21-2.44z\" fill=\"url(#lobe-icons-meta-3-_R_0_)\"></path><path d=\"M2.677 15.537a5.462 5.462 0 01-.079-.813v-.022L0 14.468v.024a8.89 8.89 0 00.146 1.652l2.535-.585a4.106 4.106 0 01-.004-.022z\" fill=\"url(#lobe-icons-meta-4-_R_0_)\"></path><path d=\"M3.27 16.89c-.284-.31-.484-.756-.589-1.328l-.004-.021-2.535.585.004.021c.192 1.01.568 1.85 1.106 2.487l.014.017 2.018-1.745a2.106 2.106 0 01-.015-.016z\" fill=\"url(#lobe-icons-meta-5-_R_0_)\"></path><path d=\"M10.78 9.654c-1.528 2.35-2.454 3.825-2.454 3.825-2.035 3.2-2.739 3.917-3.871 3.917a1.545 1.545 0 01-1.186-.508l-2.017 1.744.014.017C2.01 19.518 3.058 20 4.356 20c1.963 0 3.374-.928 5.884-5.33l1.766-3.13a41.283 41.283 0 00-1.227-1.886z\" fill=\"#0082FB\"></path><path d=\"M13.502 5.946l-.016.016c-.4.43-.786.908-1.16 1.416.378.483.768 1.024 1.175 1.63.48-.743.928-1.345 1.367-1.807l.016-.016-1.382-1.24z\" fill=\"url(#lobe-icons-meta-6-_R_0_)\"></path><path d=\"M20.918 5.713C19.853 4.633 18.583 4 17.225 4c-1.432 0-2.637.787-3.723 1.944l-.016.016 1.382 1.24.016-.017c.715-.747 1.408-1.12 2.176-1.12.826 0 1.6.39 2.27 1.075l.015.016 1.589-1.425-.016-.016z\" fill=\"#0082FB\"></path><path d=\"M23.998 14.125c-.06-3.467-1.27-6.566-3.064-8.396l-.016-.016-1.588 1.424.015.016c1.35 1.392 2.277 3.98 2.361 6.971v.023h2.292v-.022z\" fill=\"url(#lobe-icons-meta-7-_R_0_)\"></path><path d=\"M23.998 14.15v-.023h-2.292v.022c.004.14.006.282.006.424 0 .815-.121 1.474-.368 1.95l-.011.022 1.708 1.782.013-.02c.62-.96.946-2.293.946-3.91 0-.083 0-.165-.002-.247z\" fill=\"url(#lobe-icons-meta-8-_R_0_)\"></path><path d=\"M21.344 16.52l-.011.02c-.214.402-.519.67-.917.787l.778 2.462a3.493 3.493 0 00.438-.182 3.558 3.558 0 001.366-1.218l.044-.065.012-.02-1.71-1.784z\" fill=\"url(#lobe-icons-meta-9-_R_0_)\"></path><path d=\"M19.92 17.393c-.262 0-.492-.039-.718-.14l-.798 2.522c.449.153.927.222 1.46.222.492 0 .943-.073 1.352-.215l-.78-2.462c-.167.05-.341.075-.517.073z\" fill=\"url(#lobe-icons-meta-10-_R_0_)\"></path><path d=\"M18.323 16.534l-.014-.017-1.836 1.914.016.017c.637.682 1.246 1.105 1.937 1.337l.797-2.52c-.291-.125-.573-.353-.9-.731z\" fill=\"url(#lobe-icons-meta-11-_R_0_)\"></path><path d=\"M18.309 16.515c-.55-.642-1.232-1.712-2.303-3.44l-1.396-2.336-.011-.02-1.62 2.438.012.02.989 1.668c.959 1.61 1.74 2.774 2.493 3.585l.016.016 1.834-1.914a2.353 2.353 0 01-.014-.017z\" fill=\"url(#lobe-icons-meta-12-_R_0_)\"></path><defs><linearGradient id=\"lobe-icons-meta-0-_R_0_\" x1=\"75.897%\" x2=\"26.312%\" y1=\"89.199%\" y2=\"12.194%\"><stop offset=\".06%\" stop-color=\"#0867DF\"></stop><stop offset=\"45.39%\" stop-color=\"#0668E1\"></stop><stop offset=\"85.91%\" stop-color=\"#0064E0\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-1-_R_0_\" x1=\"21.67%\" x2=\"97.068%\" y1=\"75.874%\" y2=\"23.985%\"><stop offset=\"13.23%\" stop-color=\"#0064DF\"></stop><stop offset=\"99.88%\" stop-color=\"#0064E0\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-2-_R_0_\" x1=\"38.263%\" x2=\"60.895%\" y1=\"89.127%\" y2=\"16.131%\"><stop offset=\"1.47%\" stop-color=\"#0072EC\"></stop><stop offset=\"68.81%\" stop-color=\"#0064DF\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-3-_R_0_\" x1=\"47.032%\" x2=\"52.15%\" y1=\"90.19%\" y2=\"15.745%\"><stop offset=\"7.31%\" stop-color=\"#007CF6\"></stop><stop offset=\"99.43%\" stop-color=\"#0072EC\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-4-_R_0_\" x1=\"52.155%\" x2=\"47.591%\" y1=\"58.301%\" y2=\"37.004%\"><stop offset=\"7.31%\" stop-color=\"#007FF9\"></stop><stop offset=\"100%\" stop-color=\"#007CF6\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-5-_R_0_\" x1=\"37.689%\" x2=\"61.961%\" y1=\"12.502%\" y2=\"63.624%\"><stop offset=\"7.31%\" stop-color=\"#007FF9\"></stop><stop offset=\"100%\" stop-color=\"#0082FB\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-6-_R_0_\" x1=\"34.808%\" x2=\"62.313%\" y1=\"68.859%\" y2=\"23.174%\"><stop offset=\"27.99%\" stop-color=\"#007FF8\"></stop><stop offset=\"91.41%\" stop-color=\"#0082FB\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-7-_R_0_\" x1=\"43.762%\" x2=\"57.602%\" y1=\"6.235%\" y2=\"98.514%\"><stop offset=\"0%\" stop-color=\"#0082FB\"></stop><stop offset=\"99.95%\" stop-color=\"#0081FA\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-8-_R_0_\" x1=\"60.055%\" x2=\"39.88%\" y1=\"4.661%\" y2=\"69.077%\"><stop offset=\"6.19%\" stop-color=\"#0081FA\"></stop><stop offset=\"100%\" stop-color=\"#0080F9\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-9-_R_0_\" x1=\"30.282%\" x2=\"61.081%\" y1=\"59.32%\" y2=\"33.244%\"><stop offset=\"0%\" stop-color=\"#027AF3\"></stop><stop offset=\"100%\" stop-color=\"#0080F9\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-10-_R_0_\" x1=\"20.433%\" x2=\"82.112%\" y1=\"50.001%\" y2=\"50.001%\"><stop offset=\"0%\" stop-color=\"#0377EF\"></stop><stop offset=\"99.94%\" stop-color=\"#0279F1\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-11-_R_0_\" x1=\"40.303%\" x2=\"72.394%\" y1=\"35.298%\" y2=\"57.811%\"><stop offset=\".19%\" stop-color=\"#0471E9\"></stop><stop offset=\"100%\" stop-color=\"#0377EF\"></stop></linearGradient><linearGradient id=\"lobe-icons-meta-12-_R_0_\" x1=\"32.254%\" x2=\"68.003%\" y1=\"19.719%\" y2=\"84.908%\"><stop offset=\"27.65%\" stop-color=\"#0867DF\"></stop><stop offset=\"100%\" stop-color=\"#0471E9\"></stop></linearGradient></defs></g></svg>"}};
const EKEYS=["chatgpt","claude","gemini","perplexity"];
try{window.BL_ENG=ENG}catch(e){}
const engLogo=(k,s=30)=>{const e=ENG[k];if(!e)return `<span class="mk-tag">${esc(k)}</span>`;return `<span class="mk-lg" style="width:${s}px;height:${s}px;border-radius:${Math.round(s*.28)}px" role="img" aria-label="${e.n}" ${tip(`<b>${e.n}</b>`)}>${e.s}</span>`};
const engKey=n=>{const x=String(n||"").toLowerCase().replace(/[^a-z]/g,"");return x.includes("chatgpt")||x.includes("openai")?"chatgpt":x.includes("claude")?"claude":x.includes("gemini")?"gemini":x.includes("perplexity")?"perplexity":x};
/* logos de redes: los de la app (DX_NET) */
const NETS=["Instagram","Facebook","LinkedIn","TikTok","X","YouTube","Prensa","Sitios y blogs"];
const netLogo=(n,s=30)=>{const d=(typeof DX_NET!=="undefined"&&(DX_NET[n]||DX_NET.Prensa))||null;return `<span class="mk-lg" style="width:${s}px;height:${s}px" role="img" aria-label="${esc(n)}" ${tip(`<b>${esc(n)}</b>`)}>${d?d.s:esc(n)}</span>`};
const NK={ig:"Instagram",fb:"Facebook",li:"LinkedIn",tt:"TikTok",yt:"YouTube"};

/* ---------- logos y sitios de la competencia ----------
   Logo: k.logo (lo guarda la investigación o se sube a mano) → BL_COMP_LOGOS[id o dominio] → ícono del sitio → iniciales.
   Enlace: si la dirección es del propio competidor dice «Visitar sitio»; si es una nota o un directorio, «Ver fuente». */
const domOf=u=>{try{return new URL(String(u||"")).hostname.replace(/^www\./,"").toLowerCase()}catch(e){return ""}};
const STOPW=new Set(["software","grupo","inmobiliario","inmobiliaria","para","partners","guatemala","business","consulting","real","estate","system","sistema"]);
const nTok=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>=4&&!STOPW.has(w));
function compSite(k){const u=String(k.site||k.url||"").trim(),d=domOf(u);if(!d)return {url:"",own:false,d:""};
  const parts=d.split("."),base=(parts.length>2&&parts[0].length<4?parts.slice(1,-1):parts.slice(0,-1)).join("").replace(/[^a-z0-9]/g,"");
  const toks=[...nTok(k.name),...nTok(k.short)];const own=!!k.site||toks.some(t=>base.includes(t)||(base.length>=4&&t.includes(base)));return {url:u,own,d}}
/* un logo puede venir como texto (la dirección de la imagen) o como {src, tone:"white"} cuando solo existe la versión blanca */
const compLogoOf=k=>{const L=window.BL_COMP_LOGOS||{};const v=k.logo||L[k.id]||L[domOf(compSite(k).url)]||"";return typeof v==="string"?{src:v,tone:k.logoTone||""}:{src:v.src||"",tone:v.tone||""}};
const compLogoSrc=k=>compLogoOf(k).src;
function compLogo(k,s,n){s=s||32;const nm=n||k.short||short(k.name||""),r=Math.round(s*.24),fs=Math.round(s*.4),lg=compLogoOf(k),src=lg.src;
  const box=(cls,inner,extra)=>`<span class="cl-lg ${cls}" style="width:${s}px;height:${s}px;border-radius:${r}px;font-size:${fs}px" ${extra||""}>${inner}</span>`;
  /* logo completo (palabra + símbolo): recuadro fijo, misma altura y mismo ancho para todos, nunca se sale */
  if(src)return `<span class="cl-lg wide ${lg.tone==="white"?"wh":""}" style="height:${s}px;width:${Math.round(s*1.9)}px;max-width:${Math.round(s*1.9)}px;border-radius:${r}px" title="${esc(nm)}"><img src="${esc(src)}" alt="${esc(nm)}" loading="lazy"></span>`;
  const st=compSite(k);
  if(st.own&&!window.BL_NO_REMOTE_LOGO)return box("img",`<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(st.d)}&amp;sz=128" alt="" loading="lazy" onerror="var p=this.parentNode;p.className='cl-lg ini';p.textContent=p.getAttribute('data-i')">`,`data-i="${ini(nm)}"`);
  return box("ini",ini(nm))}
function compLink(k,lbl){const st=compSite(k);if(!st.url)return "";
  return `<a class="cl-link" href="${esc(st.url)}" target="_blank" rel="noopener" title="${esc(st.d)}">${st.own?esc(lbl||"Visitar sitio"):"Ver fuente"}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`}
try{Object.assign(window,{compLogo,compLink,compSite,compLogoSrc})}catch(e){}

/* =====================================================================
   TENDENCIAS DEL MERCADO
   ===================================================================== */
const _oTrends=viewTrends;
const TCAT={Clientes:1,Tecnología:3,Canales:2,Mercado:4,Regulación:6};
const catCol=c=>COL((TCAT[c]||5)-1);
const HZ=[["ahora","Actuar ya","este mes","var(--bad)"],["3m","Prepararse","próximos 3 meses","var(--warn)"],["12m","Vigilar","en 6 a 12 meses","var(--info)"]];
function trendsOf(){const L=(S.trends||[]).filter(t=>(t.kind||"sector")==="sector");
  return L.map((t,i)=>({...t,force:+t.force||Math.max(30,88-i*9),velocity:t.velocity!=null?+t.velocity:null,impact:+t.impact||Math.max(4,9-i),cat:t.cat||"Mercado",stage:t.stage||"",horizon:t.horizon||(i<2?"ahora":i<4?"3m":"12m"),series:Array.isArray(t.series)?t.series:null,meaning:t.meaning||t.why||"",idea:t.idea||""})).sort((a,b)=>b.force-a.force).map((t,i)=>({...t,n:i+1}))}
function trendRadar(L,on){const W=620,H=380,pl=46,pr=18,pt=18,pb=46,iw=W-pl-pr,ih=H-pt-pb;
  const vs=L.map(t=>t.velocity==null?20:t.velocity),vmax=Math.max(60,Math.ceil(Math.max(...vs)*1.08/10)*10),X=v=>pl+Math.min(v,vmax)/vmax*iw,Y=v=>pt+(1-(v-1)/9.6)*ih;
  const sv=vs.slice().sort((a,b)=>a-b),mx=Math.max(10,Math.round(sv[Math.floor(sv.length/2)]/10)*10),my=6.5;const grid=[0,.25,.5,.75,1].map(f=>`<line class="gl" x1="${pl+f*iw}" x2="${pl+f*iw}" y1="${pt}" y2="${pt+ih}"/><line class="gl" x1="${pl}" x2="${pl+iw}" y1="${pt+f*ih}" y2="${pt+f*ih}"/>`).join("");
  const ticks=[[0,"start"],[mx,"middle"],[vmax,"end"]].map(([v,a])=>`<text x="${X(v)}" y="${H-24}" text-anchor="${a}">+${v} % al año</text>`).join("");
  const bubs=L.slice().sort((a,b)=>b.force-a.force).map(t=>{const r=12+t.force/100*20,cx=X(t.velocity==null?20:t.velocity),cy=Y(t.impact);
    return `<g class="mk-bub ${t.id===on?"on":""}" ${sel("mkTr",t.id)} ${tip(`<b>${esc(t.title)}</b>Fuerza ${t.force}/100${t.velocity!=null?` · crece +${t.velocity} % al año`:""} · impacto ${t.impact}/10`)} role="button" aria-label="${esc(t.title)}"><circle class="b" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${catCol(t.cat)}" fill-opacity=".92" stroke="var(--panel)" stroke-width="2"/><text class="n" x="${cx.toFixed(1)}" y="${(cy+4.5).toFixed(1)}" text-anchor="middle">${t.n}</text></g>`}).join("");
  return `<svg class="mk-svg ${on?"mk-dim":""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa de tendencias: velocidad contra impacto">
   <rect class="qhot" x="${X(mx)}" y="${pt}" width="${pl+iw-X(mx)}" height="${Y(my)-pt}" rx="10"/>${grid}
   <line class="ax" x1="${X(mx)}" x2="${X(mx)}" y1="${pt}" y2="${pt+ih}" stroke-dasharray="4 4"/><line class="ax" x1="${pl}" x2="${pl+iw}" y1="${Y(my)}" y2="${Y(my)}" stroke-dasharray="4 4"/>
   <text class="ql" x="${pl+iw-10}" y="${pt+20}" text-anchor="end" style="fill:var(--bc)">ACTÚA YA</text><text class="ql" x="${pl+10}" y="${pt+20}">PREPÁRATE</text><text class="ql" x="${pl+iw-10}" y="${pt+ih-10}" text-anchor="end">VIGILA</text><text class="ql" x="${pl+10}" y="${pt+ih-10}">PUEDE ESPERAR</text>
   ${ticks}<text x="${pl+iw/2}" y="${H-4}" text-anchor="middle" class="tl">Qué tan rápido crece →</text>
   <text transform="translate(14 ${pt+ih/2}) rotate(-90)" text-anchor="middle" class="tl">Impacto en tu marca →</text>${bubs}</svg>`}
function trendDetail(t,c){if(!t)return "";const now=new Date(),mlab=i=>MES[(now.getMonth()-11+i+24)%12],hz=HZ.find(h=>h[0]===t.horizon)||HZ[1];
  const s=t.series,gr=t.velocity!=null?t.velocity:(s&&s[0]?Math.round((s[s.length-1]-s[0])/s[0]*100):null);
  return `<article class="panel mk-det mk-fade" style="--bc:${catCol(t.cat)}"><div class="mk-row"><span class="mk-tag" style="--tc:${catCol(t.cat)}"><i></i>${esc(t.cat)}</span>${t.stage?`<span class="mk-tag" style="--tc:var(--muted)">${esc(t.stage)}</span>`:""}<span class="mk-tag" style="--tc:${hz[3]}">${hz[1]}</span></div>
   <h3 class="mk-h3">${esc(t.title)}</h3><p style="margin:0;font-size:14.5px;line-height:1.5;color:var(--muted)">${esc(t.summary||"")}</p>
   ${s?`<div><div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4px"><b style="font-size:13px">Interés en los últimos 12 meses</b>${gr!=null?`<span class="${gr>=0?"mk-up":"mk-dn"}">${gr>=0?"▲ +":"▼ "}${gr} % al año</span>`:""}</div>${sparkArea(s,{h:80,dot:true,col:catCol(t.cat)})}<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-top:4px"><span>${mlab(0)}</span><span>${mlab(6)}</span><span>${mlab(11)}</span></div></div>`:""}
   <div class="mk-meters"><div class="mk-m"><span>Fuerza</span><b>${t.force}</b><div class="mk-bar"><i style="width:${t.force}%"></i></div></div><div class="mk-m"><span>Velocidad</span><b>${t.velocity!=null?"+"+t.velocity+" %":"—"}</b><div class="mk-bar"><i style="width:${Math.min(100,(t.velocity||0)/1.3)}%"></i></div></div><div class="mk-m"><span>Impacto</span><b>${t.impact}/10</b><div class="mk-bar"><i style="width:${t.impact*10}%"></i></div></div></div>
   ${t.meaning?`<div class="mk-box"><b>Qué significa para ${esc(c.name)}</b>${esc(t.meaning)}</div>`:""}
   ${t.idea?`<div class="mk-box do"><b>Qué hacer</b>${esc(t.idea)}</div>`:""}
   <div class="mk-row"><button class="btn ink sm" data-act="trendPost" data-id="${esc(t.id)}" ${S.sample&&!S.sampleOff&&S.canWrite?"":"disabled"}>${ic("spark")} Crear post con esto</button><button class="btn sm" data-act="ask" data-q="${esc("¿Cómo puede aprovechar "+c.name+" esta tendencia: "+t.title+"? Dame 3 acciones concretas.")}">Preguntar a Loop</button></div>
   ${t.source?`<span class="mk-src">Fuente: ${t.url?`<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.source)}</a>`:esc(t.source)}</span>`:""}</article>`}
viewTrends=function(c){if(S.trendTab==="social")return _oTrends(c);
  const L=trendsOf();const up=L.length?Math.max(...L.map(t=>t.updatedAt||0)):0;
  const head=`<section class="greet"><div class="hello"><h1>Tendencias del mercado</h1><p class="sub">Lo que se mueve en ${esc((c.industry||"tu sector").toLowerCase())} y qué significa para ${esc(c.name)}${up?" · actualizado el "+esc(fmtTs(up)):""} · se renueva cada semana</p></div>
   ${L.length?`<div class="kpi"><span class="lbl">Para actuar ya</span><span class="num">${L.filter(t=>t.horizon==="ahora").length}<small>de ${L.length}</small></span></div>`:""}</section>`;
  if(!L.length)return head+emptyBox("Aún no hay tendencias para "+c.name,"La investigación semanal las agrega aquí automáticamente.");
  const cats=[...new Set(L.map(t=>t.cat))],fc=S.mkTrCat&&cats.includes(S.mkTrCat)?S.mkTrCat:"";const V=fc?L.filter(t=>t.cat===fc):L;
  const on=V.find(t=>t.id===S.mkTr)||V[0];const fast=L.filter(t=>t.velocity!=null).sort((a,b)=>b.velocity-a.velocity)[0],top=L[0];
  const hl=(S.compSum&&S.compSum.trendsHead)||`La tendencia que más pesa para ${c.name} es «${top.title}». ${top.horizon==="ahora"?"Conviene moverse este mes.":"Hay tiempo para prepararse."}`;
  const chip=t=>`<button class="mk-chip" ${sel("mkTr",t.id)} aria-pressed="${on&&on.id===t.id}"><span class="nb" style="background:${catCol(t.cat)}">${t.n}</span>${esc(t.title)}</button>`;
  return head+`<div class="mk">${lead("Lo que importa esta semana",hl,"",[[top.force,"La más fuerte",top.title],...(fast?[["+"+fast.velocity+"%","La que crece más rápido",fast.title]]:[]),[L.filter(t=>t.impact>=8).length,"Con impacto alto en tu marca",L.filter(t=>t.impact>=8).map(t=>"#"+t.n).join(", ")]])}
   <div class="mk-g2"><article class="panel"><div class="ph"><div class="t"><h2>Mapa de tendencias</h2><span class="s">Arriba a la derecha está lo urgente. El tamaño del círculo es la fuerza de la tendencia. Toca uno para ver el detalle.</span></div></div>
     <div class="mk-row" role="group" aria-label="Filtrar por tipo"><button class="mk-chip" style="padding-left:12px" ${sel("mkTrCat","")} aria-pressed="${!fc}">Todas · ${L.length}</button>${cats.map(k=>`<button class="mk-chip" style="padding-left:10px" ${sel("mkTrCat",k)} aria-pressed="${fc===k}"><i class="nb" style="background:${catCol(k)};width:12px;height:12px"></i>${esc(k)} · ${L.filter(t=>t.cat===k).length}</button>`).join("")}</div>
     ${trendRadar(V,on&&on.id)}
     <div class="mk-chips" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${V.map(chip).join("")}</div></article>
    ${trendDetail(on,c)}</div>
   ${panel("Cuándo actuar","Cada tendencia en el momento en que conviene moverse.",`<div class="mk-lanes">${HZ.map(([k,l,s,col])=>`<div class="mk-lane" style="--lc:${col}"><h3>${l} <small>${s}</small></h3>${L.filter(t=>t.horizon===k).map(chip).join("")||`<span class="hint">Nada por ahora.</span>`}</div>`).join("")}</div>`)}
   <div class="mk-cards">${L.map(t=>`<button class="mk-card ${on&&on.id===t.id?"on":""}" style="--bc:${catCol(t.cat)}" ${sel("mkTr",t.id)}><div class="top"><span class="mk-tag" style="--tc:${catCol(t.cat)}"><i></i>${esc(t.cat)}</span>${t.velocity!=null?`<span class="mk-up">▲ +${t.velocity} %</span>`:""}</div><h4>${esc(t.title)}</h4>${t.series?sparkArea(t.series,{h:44,col:catCol(t.cat)}):""}<div class="ft"><div><b>${t.force}</b> <span>de fuerza</span></div><div style="text-align:right"><b style="font-size:16px">${t.impact}/10</b> <span>de impacto</span></div></div></button>`).join("")}</div></div>`};

/* =====================================================================
   COMPETENCIA
   ===================================================================== */
const _oComp=viewComp;
const THR={alta:["Amenaza alta","var(--bad)",3],media:["Amenaza media","var(--warn)",2],baja:["Amenaza baja","var(--muted)",1],vigilar:["Vigilar","var(--info)",1]};
function mapKey(){const mp=((S.compSum||{}).maps||[])[0];return mp&&mp.key}
function rivals(c){const kk=mapKey();return S.comps.filter(k=>inCtry(c,k)).map((k,i)=>{let mk=k.mk||null;const p=kk&&k[kk];
  if(p&&(!mk||!mk.pos))mk={...(mk||{}),pos:[+p.x,+p.y]};
  if(mk&&mk.price==null&&(k.priceLabel||k.pricing))mk={...mk,price:k.priceLabel||k.pricing};
  if(!mk&&(k.priceLabel||k.pricing))mk={price:k.priceLabel||k.pricing};
  if(mk&&!mk.str&&k.strengths)mk={...mk,str:k.strengths,weak:k.weaknesses,beat:k.opportunity};
  return {k,n:k.short||short(k.name),col:COL(i),mk,th:THR[k.threat]||THR.baja}})}
function compMapMk(c,R,on,self,ax){const W=600,H=430,pl=50,pr=20,pt=20,pb=50,iw=W-pl-pr,ih=H-pt-pb,X=v=>pl+v/10*iw,Y=v=>pt+(1-v/10)*ih;
  const grid=[0,2.5,5,7.5,10].map(v=>`<line class="gl" x1="${X(v)}" x2="${X(v)}" y1="${pt}" y2="${pt+ih}"/><line class="gl" x1="${pl}" x2="${pl+iw}" y1="${Y(v)}" y2="${Y(v)}"/>`).join("");
  const pts=R.filter(r=>r.mk&&r.mk.pos).map(r=>({id:r.k.id,n:r.n,x:r.mk.pos[0],y:r.mk.pos[1],col:r.col,me:false,t:r.th[0]}));if(self&&self.pos)pts.push({id:"__me",n:c.name,x:self.pos[0],y:self.pos[1],col:"var(--bc)",me:true});
  const boxes=pts.map(p=>({x0:X(p.x)-13,x1:X(p.x)+13,y0:Y(p.y)-13,y1:Y(p.y)+13})),hit=b=>boxes.some(o=>b.x0<o.x1&&b.x1>o.x0&&b.y0<o.y1&&b.y1>o.y0);
  pts.sort((a,b)=>(b.me-a.me));pts.forEach(p=>{const cx=X(p.x),cy=Y(p.y),r=p.me?15:11,lab=cut(p.n,22),w=lab.length*(p.me?7.8:7)+6;p.lab=lab;const opts=[];
   for(const dy of[0,-17,17,-32,32])for(const side of(cx+r+w>W-6?[-1,1]:[1,-1]))opts.push([side,dy]);let pick=opts[0];
   for(const o of opts){const x0=o[0]>0?cx+r+6:cx-r-6-w,b={x0,x1:x0+w,y0:cy+o[1]-9,y1:cy+o[1]+7};if(b.x0>=2&&b.x1<=W-2&&!hit(b)){pick=o;break}}
   p.side=pick[0];p.dy=pick[1];const x0=pick[0]>0?cx+r+6:cx-r-6-w;boxes.push({x0,x1:x0+w,y0:cy+pick[1]-9,y1:cy+pick[1]+7})});
  const g=pts.map(p=>{const cx=X(p.x),cy=Y(p.y),r=p.me?15:11;
    return `<g class="mk-bub ${p.id===on||p.me?"on":""}" ${p.me?"":sel("mkRiv",p.id)} ${tip(`<b>${esc(p.n)}</b>${p.me?"Tu marca":esc(p.t)}`)}>${p.me?`<circle cx="${cx}" cy="${cy}" r="27" fill="var(--bc)" opacity=".16"/>`:""}<circle class="b" cx="${cx}" cy="${cy}" r="${r}" fill="${p.col}" stroke="var(--panel)" stroke-width="2.5"/>${p.dy?`<line x1="${cx+p.side*r}" y1="${cy}" x2="${cx+p.side*(r+5)}" y2="${cy+p.dy}" stroke="var(--line)"/>`:""}<text x="${p.side>0?cx+r+6:cx-r-6}" y="${cy+4.5+p.dy}" text-anchor="${p.side>0?"start":"end"}" style="fill:var(--fg);font-weight:${p.me?700:600};font-size:${p.me?14:12.5}px;paint-order:stroke;stroke:var(--panel);stroke-width:4px">${esc(p.lab)}</text></g>`}).join("");
  return `<svg class="mk-svg ${on?"mk-dim":""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa de posicionamiento"><rect class="qhot" x="${X(5)}" y="${pt}" width="${iw/2}" height="${ih/2}" rx="12"/>${grid}
   <line class="ax" x1="${X(5)}" x2="${X(5)}" y1="${pt}" y2="${pt+ih}"/><line class="ax" x1="${pl}" x2="${pl+iw}" y1="${Y(5)}" y2="${Y(5)}"/>
   <text class="ql" x="${X(10)-10}" y="${pt+20}" text-anchor="end" style="fill:var(--bc)">ZONA MÁS VALIOSA</text>
   <text x="${pl}" y="${H-28}">${esc(ax.xl[0])}</text><text x="${pl+iw}" y="${H-28}" text-anchor="end">${esc(ax.xl[1])}</text><text x="${pl+iw/2}" y="${H-6}" text-anchor="middle" class="tl">${esc(ax.x)} →</text>
   <text transform="translate(16 ${pt+ih}) rotate(-90)">${esc(ax.yl[0])}</text><text transform="translate(16 ${pt}) rotate(-90)" text-anchor="end">${esc(ax.yl[1])}</text><text transform="translate(34 ${pt+ih/2}) rotate(-90)" text-anchor="middle" class="tl">${esc(ax.y)} →</text>${g}</svg>`}
function rivDetail(r,c){if(!r)return "";const m=r.mk||{},nc=(m.countries||[]).length;
  return `<article class="panel mk-det mk-fade" style="--rc:${r.col}"><div class="mk-row" style="gap:12px;flex-wrap:nowrap">${compLogo(r.k,48,r.n)}<div style="flex:1;min-width:0"><h3 class="mk-h3" style="margin:0 0 4px">${esc(r.n)}</h3><div class="mk-row" style="gap:10px"><span class="mk-tag" style="--tc:${r.th[1]}"><i></i>${r.th[0]}</span>${compLink(r.k)}</div></div></div>
   <div class="mk-meters" style="grid-template-columns:1fr 1fr"><div class="mk-m"><span>Precio de entrada</span><b style="font-size:17px;margin-bottom:0">${esc(m.price||r.k.pricing||"Sin dato")}</b></div><div class="mk-m"><span>Compite en</span><b style="font-size:17px;margin-bottom:0">${nc?nc+(nc===1?" país":" países"):"—"}</b></div></div>
   <div class="mk-sw"><div class="g"><h4>En qué es fuerte</h4><ul>${(m.str||r.k.does||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div><div class="r"><h4>Dónde falla</h4><ul>${(m.weak||r.k.doesnt||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div>
   ${m.beat||r.k.opportunity?`<div class="mk-box do" style="--bc:var(--accent)"><b>Cómo le gana ${esc(c.name)}</b>${esc(m.beat||r.k.opportunity)}</div>`:""}
   <div class="mk-row"><button class="btn sm" data-act="ask" data-q="${esc("Frente a "+r.n+", ¿cómo se diferencia "+c.name+"? Propón 3 mensajes y 2 ideas de contenido.")}">Ideas para diferenciarme</button><button class="btn sm ghost" data-act="compTab" data-v="cards">Ver ficha completa</button></div></article>`}
function netMatrix(c,R,self){const rows=[...(self&&self.nets?[{n:c.name,me:true,col:"var(--bc)",nets:self.nets}]:[]),...R.filter(r=>r.mk&&r.mk.nets).map(r=>({k:r.k,n:r.n,col:r.col,nets:r.mk.nets}))];if(rows.length<2)return "";
  const ks=Object.keys(NK).filter(k=>rows.some(r=>+r.nets[k]>0)),mx={};ks.forEach(k=>mx[k]=Math.max(...rows.map(r=>+r.nets[k]||0)));const all=Math.max(1,...ks.map(k=>mx[k]));
  return `<div class="mk-esc"><table class="mk-mx"><thead><tr><th>Marca</th>${ks.map(k=>`<th>${netLogo(NK[k],30)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr class="${r.me?"mk-me":""}"><td><span class="nm">${r.k?compLogo(r.k,28,r.n):`<span class="mk-av" style="--rc:${r.col};width:28px;height:28px;font-size:13px;border-radius:9px">${ini(r.n)}</span>`}${esc(r.n)}${r.me?"<em>Tú</em>":""}</span></td>${ks.map(k=>{const v=+r.nets[k]||0,sz=v?12+Math.sqrt(v/all)*34:0;return `<td>${v?`<span class="mk-cell" style="--cc:color-mix(in srgb,${r.col} 28%,transparent)" ${tip(`<b>${esc(r.n)} en ${NK[k]}</b>${v.toLocaleString("es")} seguidores`)}><i style="width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px"></i><b>${fmtK(v)}</b>${v===mx[k]?`<span class="mk-crown" aria-label="Gana en ${NK[k]}">1</span>`:""}</span>`:`<span class="hint">—</span>`}</td>`}).join("")}</tr>`).join("")}</tbody></table></div>`}
function priceLadder(c,R){const sp=(S.compSum&&S.compSum.self)||{},lbl=String(sp.priceLabel||""),selfN=/defin/i.test(lbl)?null:(lbl.match(/[\d.,]+/)||[])[0];
  const P=R.filter(r=>r.mk&&r.mk.priceN!=null).map(r=>({n:r.n,v:+r.mk.priceN,l:r.mk.price,col:r.col}));if(P.length<2)return "";
  if(selfN)P.push({n:c.name,v:+selfN.replace(/,/g,""),l:lbl,col:"var(--bc)",me:true});
  const pos=P.filter(p=>p.v>0),lo=Math.max(1,Math.min(...pos.map(p=>p.v))*.55),hi=Math.max(...pos.map(p=>p.v))*1.6,X=v=>v<=0?1:Math.max(1,Math.min(99,(Math.log(v)-Math.log(lo))/(Math.log(hi)-Math.log(lo))*98+1));
  const sorted=P.slice().sort((a,b)=>X(a.v)-X(b.v));let k=0;
  const pts=sorted.map(p=>{const x=X(p.v),up=(k++)%2===0;const al=x<8?"translateX(-12%)":x>92?"translateX(-88%)":"translateX(-50%)";return `<span class="pt" style="left:${x}%;--rc:${p.col}${p.me?";width:24px;height:24px;margin:-12px 0 0 -12px":""}" ${tip(`<b>${esc(p.n)}</b>${esc(p.v<=0?"Gratis":p.l||"")}`)}></span><span class="lb ${up?"up":"dn"}" style="left:${x}%;transform:${al}">${p.me?"<b>":""}${esc(cut(p.n,18))}${p.me?"</b>":""}<small>${esc(p.v<=0?"Gratis":cut(String(p.l||"").replace(/^Desde /,"").split(" ·")[0],20))}</small></span>`}).join("");
  return `<div class="mk-ladder"><div class="ln">${pts}</div></div><div class="mk-legs" style="justify-content:space-between"><span>← Más económico</span><span>Más caro →</span></div>${selfN?"":`<p class="hint" style="margin:0">El precio de ${esc(c.name)} todavía no está definido; cuando lo esté, aparece en la línea.</p>`}`}
function ctryMatrix(c,R,self){const mine=(self&&self.countries)||ctryList(c),exp=(self&&self.explore)||c.explore||[];const others=[...new Set(R.flatMap(r=>(r.mk&&r.mk.countries)||[]))];
  const cols=[...new Set([...mine,...exp,...others])].slice(0,8);if(cols.length<2||!R.some(r=>r.mk&&r.mk.countries))return "";
  const ab={"Estados Unidos":"EE. UU."};
  const row=(n,col,list,me,k)=>`<div class="r ${me?"mk-me":""}" style="--rc:${col}"><span class="n">${k?compLogo(k,24,n):`<span class="mk-av" style="--rc:${col};width:24px;height:24px;font-size:12px;border-radius:8px">${ini(n)}</span>`}<span style="overflow:hidden;text-overflow:ellipsis">${esc(n)}</span></span>${cols.map(k=>me?(mine.includes(k)?`<i class="d" ${tip(`<b>${esc(c.name)}</b>Ya está en ${esc(k)}`)}></i>`:exp.includes(k)?`<i class="d x" ${tip(`<b>${esc(c.name)}</b>Explorando ${esc(k)}`)}></i>`:`<i class="d o"></i>`):(list.includes(k)?`<i class="d" ${tip(`<b>${esc(n)}</b>Compite en ${esc(k)}`)}></i>`:`<i class="d o"></i>`)).join("")}</div>`;
  return `<div class="mk-ctry" style="--n:${cols.length}"><div class="r h"><span></span>${cols.map(k=>`<span title="${esc(k)}">${esc(ab[k]||k)}</span>`).join("")}</div>${row(c.name,"var(--bc)",mine,true)}${R.filter(r=>r.mk&&r.mk.countries).map(r=>row(r.n,r.col,r.mk.countries,false,r.k)).join("")}</div>
   <div class="mk-legs"><span><i style="background:var(--muted);border-radius:50%"></i>Tiene presencia</span>${exp.length?`<span><i style="border:2px dashed var(--bc);border-radius:50%;background:none"></i>${esc(c.name)} lo está explorando</span>`:""}</div>`}
function compSumMk(c,tools){const m=S.compSum||{},R=rivals(c),mp0=(m.maps||[])[0],sp0=mp0&&m.self&&m.self[mp0.key],self=m.mkSelf||(sp0?{pos:[+sp0.x,+sp0.y]}:null),ax=m.mkAxes||(mp0?{x:mp0.x,xl:mp0.xl,y:mp0.y,yl:mp0.yl}:{x:"Precio",xl:["Económico","Premium"],y:"Valor que entrega",yl:["Básico","Completo"]});
  if(!R.length)return emptyBox("Aún no hay competidores mapeados","La investigación semanal los agrega aquí, o puedes sumar uno a mano.");
  const on=R.find(r=>r.k.id===S.mkRiv)||R.slice().sort((a,b)=>b.th[2]-a.th[2])[0];
  const hiL=R.filter(r=>r.k.threat==="alta"),cheap=R.filter(r=>r.mk&&r.mk.priceN>0).sort((a,b)=>a.mk.priceN-b.mk.priceN)[0];
  let lose=null;if(self&&self.nets){lose=Object.keys(NK).filter(k=>+self.nets[k]>0).map(k=>{const best=Math.max(0,...R.map(r=>+(r.mk&&r.mk.nets&&r.mk.nets[k])||0));return [k,best/Math.max(1,+self.nets[k]||0)]}).sort((a,b)=>b[1]-a[1])[0]}
  const hl=m.verdict||`${c.name} compite con ${R.length} marcas; ${hiL.length} son una amenaza alta.`;
  const extra=(m.eco||[]).length||(m.points||[]).length;const nm=netMatrix(c,R,self),pl=priceLadder(c,R),cm=ctryMatrix(c,R,self);
  /* Lu, 22 dic: «el resumen se ve desordenado, demasiada información». Ahora: tablero arriba con la conclusión y qué hacer,
     luego el mapa con la ficha del competidor elegido, y los números (redes, precios, países) en un solo bloque con pestañas. */
  const thrP=R.length?hiL.length/R.length:0;
  const acts=(m.actions||[]).slice(0,3),win=(m.win||[]).slice(0,3),thr=(m.threats||[]).slice(0,3);
  const hero=tbHero({hue:"#ff7a1a",kicker:`Competencia · ${esc(ctryName(c))}`,title:esc(cut(hl,150)),
    left:tbRing(thrP,`${hiL.length}`,`de ${R.length} ${R.length===1?"competidor es":"competidores son"}<br>amenaza alta`,"#ff6b6b")+tbPts([
      hiL.length?`Amenaza alta: <b>${esc(hiL.map(r=>r.n).join(", "))}</b>`:"Ningún competidor es amenaza alta",
      cheap?`El más barato: <b>${esc(cheap.n)}</b>, ${esc(cheap.mk.price.replace(/^Desde /,"").split(" ·")[0])}`:"",
      lose?`Donde más te ganan: <b>${esc(NK[lose[0]])}</b>, en seguidores`:""]),
    right:acts.length?`<span class="dsh-cap">Qué hacer ahora</span><ol class="dsh-top">${acts.map((x,i)=>`<li><span class="dsh-tag" style="--ic:#ff7a1a">${i+1}</span><span>${esc(cut(x,170))}</span></li>`).join("")}</ol>`:
      `<span class="dsh-cap">Tus competidores</span><ol class="dsh-top">${R.slice(0,5).map(r=>`<li><span class="dsh-tag" style="--ic:${r.th[1]}">${esc(r.th[0])}</span><span>${esc(r.n)}</span></li>`).join("")}</ol>`});
  const nt=[["nets","Quién gana en cada red","Seguidores de cada marca por red. La corona marca al que más tiene.",nm],["price","Precios de entrada","Lo que cuesta empezar con cada uno, por mes.",pl],["ctry","Dónde compite cada uno","Países donde cada marca tiene presencia.",cm]].filter(x=>x[3]);
  const ntOn=nt.find(x=>x[0]===S.mkNum)||nt[0];
  const nums=nt.length?`<article class="panel mk-num"><div class="ph"><div class="t"><h2>${esc(ntOn[1])}</h2><span class="s">${esc(ntOn[2])}</span></div>${nt.length>1?`<div class="mk-tabs sm" role="tablist" aria-label="Números de la competencia">${nt.map(x=>`<button role="tab" ${sel("mkNum",x[0])} aria-selected="${x[0]===ntOn[0]}">${x[0]==="nets"?"Redes":x[0]==="price"?"Precios":"Países"}</button>`).join("")}</div>`:""}</div>${ntOn[3]}</article>`:"";
  const wt=[["Dónde puedes ganar",win,"var(--ok)"],["Cuidado con",thr,"var(--bad)"]].filter(x=>x[1].length);
  return `<div class="mk mk-sum">${hero}${tools||""}
   <section class="mk-blk"><div class="mk-bh"><h2>Dónde está cada uno</h2><p>Toca una marca o un punto del mapa para ver su ficha.</p></div>
   <div class="mk-riv">${R.map(r=>`<button class="mk-rv ${on&&on.k.id===r.k.id?"on":""}" style="--rc:${r.col};--thc:${r.th[1]}" ${sel("mkRiv",r.k.id)}><span class="hd">${compLogo(r.k,30,r.n)}<b>${esc(r.n)}</b></span><span class="mk-th" aria-label="${r.th[0]}">${[1,2,3].map(i=>`<i class="${i<=r.th[2]?"on":""}"></i>`).join("")}</span><span class="p">${r.th[0]}</span></button>`).join("")}</div>
   <div class="mk-g2">${panel("Mapa de posicionamiento","",compMapMk(c,R,on&&on.k.id,self,ax))}${rivDetail(on,c)}</div></section>
   ${nums?`<section class="mk-blk"><div class="mk-bh"><h2>Los números</h2><p>Redes, precios y países, uno a la vez.</p></div>${nums}</section>`:""}
   ${wt.length?`<section class="mk-blk"><div class="mk-bh"><h2>Oportunidades y riesgos</h2></div><div class="mk-g2 eq">${wt.map(([h,l,col])=>`<article class="panel mk-wt" style="--wc:${col}"><h3>${h}</h3><ul>${l.map(x=>`<li>${esc(cut(x,180))}</li>`).join("")}</ul></article>`).join("")}</div></section>`:""}
   ${extra?`<details class="mk-more"><summary>Más detalle: diagnóstico por frente y marcador de diferenciadores</summary><div class="mk">${typeof ecoPanel==="function"?ecoPanel(m,c):""}${typeof compPointsPanel==="function"?compPointsPanel(m,c):""}</div></details>`:""}</div>`}
/* ---------- Mapa de posicionamiento interactivo (Lu, 22 dic 10:49 AM: «mejora visualmente el mapa de posicionamiento,
   que se vea más lindo y sea interactivo») ----------
   Cuatro cuadrantes con tinte suave y la «zona más valiosa» resaltada; ejes con nombre y sus extremos; cada marca es su
   logo sin fondo dentro de una burbuja; la marca propia va más grande, con su color y un halo. Al pasar el cursor o
   tocar una marca, la ficha de al lado cambia: amenaza, precio de entrada, en qué es fuerte, por qué está ahí y la fuente.
   Filtro por nivel de amenaza; el país sale del selector de país de arriba. Entrada suave desde el centro. */
const _pmOld=compMapView;
const PMT={alta:["Amenaza alta","#e5484d"],media:["Amenaza media","#f2994a"],vigilar:["Vigilar","#d6a21a"],baja:["Amenaza baja","#8a8f98"]};
const pmArr=v=>Array.isArray(v)?v:(v?String(v).split(/\s*[;•\n]\s*/).filter(Boolean):[]);
compMapView=function(m,c){const pais=geoCtry(c);
  if(pais&&normC(pais)!==normC(geoMain(c)))return _pmOld(m,c);
  const maps=m.maps||[];if(!maps.length)return _pmOld(m,c);
  const mp=maps.find(x=>x.id===S.compMap)||maps[0],kk=mp.key;
  const K=S.comps.filter(k=>k[kk]&&inCtry(c,k));
  const self=m.self&&m.self[kk]?{x:+m.self[kk].x,y:+m.self[kk].y}:null;
  const bc=brandPal(c)[0].hex;let L=null;try{L=logoFor(c,false)}catch(e){}
  const fl=S.pmF||"all";
  /* puntos en porcentaje; los que caen casi encima se separan un poco */
  const P=K.map((k,i)=>({k,id:k.id,n:cName(k),x:+k[kk].x,y:+k[kk].y,t:PMT[k.threat]||PMT.baja,tk:PMT[k.threat]?k.threat:"baja"}));
  if(self)P.unshift({id:"__me",me:true,n:c.name,x:self.x,y:self.y});
  /* las que comparten casi el mismo lugar se acomodan en un pequeño círculo alrededor de ese punto */
  const G={};P.forEach(p=>{const g=Math.round(p.x*2)/2+"_"+Math.round(p.y*2)/2;(G[g]=G[g]||[]).push(p)});
  Object.values(G).forEach(g=>{const n=g.length;g.forEach((p,j)=>{const a=n>1?(2*Math.PI*j/n)-Math.PI/2:0,r=n>1?Math.min(8,3.4+n*.75):0;
    const mx=p.me?88:93,my=p.me?84:90;p.l=Math.max(7,Math.min(mx,5+p.x*9+Math.cos(a)*r*.8));p.b=Math.max(9,Math.min(my,5+p.y*9+Math.sin(a)*r*1.1))})});
  const hi=p=>p.me||p.tk==="alta";
  const nT={};P.forEach(p=>{if(!p.me)nT[p.tk]=(nT[p.tk]||0)+1});
  const card=p=>{if(!p||p.me){return `<div class="pmx-c" data-pmx-card="__me"><span class="pmx-ey">${esc(c.name)}</span><h3>Cómo leer el mapa</h3><p>${esc(mp.read||`Cada marca está según ${String(mp.x).toLowerCase()} y ${String(mp.y).toLowerCase()}. Arriba a la derecha está la zona más valiosa.`)}</p>${self?`<div class="pmx-me"><span class="pmx-dot" style="--pc:${bc}"></span>${esc(c.name)} está en ${esc(mp.x)} ${self.x.toFixed(1)} de 10 y ${esc(mp.y)} ${self.y.toFixed(1)} de 10.</div>`:""}<p class="pmx-h">Pasa el cursor o toca una marca para ver su ficha.</p></div>`}
    const k=p.k,mk=k.mk||{},price=mk.price||k.priceLabel||k.pricing||"",str=pmArr(mk.str||k.strengths||k.does).slice(0,3);
    return `<div class="pmx-c" data-pmx-card="${esc(p.id)}"><div class="pmx-ch">${compLogo(k,40,p.n)}<div><h3>${esc(p.n)}</h3><span class="pmx-tag" style="--tc:${p.t[1]}"><i></i>${p.t[0]}</span></div></div>
      <div class="pmx-kv"><div><span>${esc(mp.x)}</span><b>${p.x.toFixed(1)}<small>/10</small></b></div><div><span>${esc(mp.y)}</span><b>${p.y.toFixed(1)}<small>/10</small></b></div><div><span>Precio de entrada</span><b class="sm">${esc(price?cut(String(price).replace(/^Desde /,""),34):"Sin dato")}</b></div></div>
      ${k.mapWhy?`<p class="pmx-why">${esc(cut(k.mapWhy,220))}</p>`:""}
      ${str.length?`<h4>En qué es fuerte</h4><ul>${str.map(x=>`<li>${esc(cut(x,120))}</li>`).join("")}</ul>`:""}
      <div class="pmx-src">${compLink(k)||""}</div></div>`};
  const pt=(p,i)=>{const hid=!p.me&&fl!=="all"&&p.tk!==fl;
    const face=p.me?(L&&L.url?`<img src="${esc(L.url)}" alt="" style="${L.f?`filter:${esc(L.f)}`:""}">`:`<b>${esc(ini(p.n))}</b>`):compLogo(p.k,30,p.n);
    return `<button type="button" class="pmx-p ${p.me?"me":""} ${hi(p)?"hi":""} ${hid?"off":""}" style="left:${p.l}%;bottom:${p.b}%;--d:${i*70}ms;--pc:${p.me?bc:p.t[1]}" data-pmx="${esc(p.id)}" aria-label="${esc(p.n)}"><span class="pmx-b">${face}</span><span class="pmx-n">${esc(cut(p.n,20))}</span></button>`};
  const chips=[["all","Todas",P.filter(p=>!p.me).length],...["alta","media","vigilar","baja"].filter(t=>nT[t]).map(t=>[t,PMT[t][0],nT[t]])];
  const seen=(S.pmSeen||(S.pmSeen={}))[c.id+kk];S.pmSeen[c.id+kk]=1;
  setTimeout(pmRun,0);
  return `<section class="pmx ${seen?"seen":""}" data-pmx-root>
    <div class="pmx-hd"><div><span class="pmx-ey">Mapa de posicionamiento · ${esc(ctryName(c))}</span><h2>Dónde está cada marca en la mente del cliente</h2></div>
     ${maps.length>1?`<div class="pmx-maps" role="group" aria-label="Elige el mapa">${maps.map(x=>`<button type="button" data-act="compMap" data-v="${esc(x.id)}" aria-pressed="${x.id===mp.id}">${esc(x.x)} × ${esc(x.y)}</button>`).join("")}</div>`:""}</div>
    <div class="pmx-f" role="group" aria-label="Filtrar por amenaza">${chips.map(([k,l,n])=>`<button type="button" data-act="pmF" data-v="${k}" aria-pressed="${fl===k}">${k!=="all"?`<i style="background:${PMT[k][1]}"></i>`:""}${esc(l)}<em>${n}</em></button>`).join("")}</div>
    <div class="pmx-g">
     <div class="pmx-plot"><div class="pmx-area">
       <span class="pmx-q q1"><b>Zona más valiosa</b></span><span class="pmx-q q2"></span><span class="pmx-q q3"></span><span class="pmx-q q4"></span>
       <i class="pmx-ax v"></i><i class="pmx-ax h"></i>
       ${P.map(pt).join("")}
      </div>
      <div class="pmx-xl"><span>${esc(mp.xl[0])}</span><b>${esc(mp.x)} →</b><span>${esc(mp.xl[1])}</span></div>
      <div class="pmx-yl"><span>${esc(mp.yl[0])}</span><b>${esc(mp.y)} →</b><span>${esc(mp.yl[1])}</span></div></div>
     <aside class="pmx-side" aria-live="polite">${card(P.find(p=>p.id===S.pmOn)||null)}<template data-pmx-tpl>${P.map(card).join("")}</template></aside>
    </div></section>`};
A.pmF=b=>{S.pmF=b.dataset.v||"all";render()};
function pmRun(){const el=document.querySelector("[data-pmx-root]");if(!el||el._on)return;el._on=1;
  const side=el.querySelector(".pmx-side"),tpl=el.querySelector("[data-pmx-tpl]");
  const cardOf=id=>{const d=tpl&&tpl.content.querySelector(`[data-pmx-card="${String(id).replace(/["\\]/g,"\\$&")}"]`);return d?d.outerHTML:""};
  const showC=id=>{const cur=side.querySelector(".pmx-c");if(cur&&cur.dataset.pmxCard===id)return;const h=cardOf(id);if(!h)return;cur&&cur.remove();side.insertAdjacentHTML("afterbegin",h);
    el.querySelectorAll(".pmx-p").forEach(b=>b.classList.toggle("on",b.dataset.pmx===id&&id!=="__me"));el.classList.toggle("pmx-dim",id!=="__me")};
  let pin=S.pmOn||"__me";
  el.querySelectorAll(".pmx-p").forEach(b=>{const id=b.dataset.pmx;
    b.addEventListener("mouseenter",()=>showC(id));b.addEventListener("focus",()=>showC(id));
    b.addEventListener("mouseleave",()=>showC(pin));b.addEventListener("blur",()=>showC(pin));
    b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();pin=(pin===id&&id!=="__me")?"__me":id;S.pmOn=pin;showC(pin)})});
  if(pin!=="__me")showC(pin);
  requestAnimationFrame(()=>el.classList.add("in"))}
document.head.insertAdjacentHTML("beforeend",`<style id="pmx-css">
.pmx{position:relative;border-radius:26px;padding:22px 24px 24px;background:var(--panel);border:1px solid var(--line);box-shadow:0 18px 50px rgba(0,0,0,.06)}
.pmx-hd{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:12px}
.pmx-ey{display:block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.pmx-hd h2{margin:4px 0 0;font-size:clamp(20px,2.2vw,26px)}
.pmx-maps,.pmx-f{display:flex;flex-wrap:wrap;gap:6px}
.pmx-maps button,.pmx-f button{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--line);background:transparent;color:var(--fg);border-radius:999px;padding:7px 12px;font:600 12.5px/1 inherit;font-family:inherit;cursor:pointer;transition:background .2s,border-color .2s}
.pmx-maps button[aria-pressed=true],.pmx-f button[aria-pressed=true]{background:var(--fg);color:var(--panel);border-color:var(--fg)}
.pmx-f{margin-bottom:16px}.pmx-f i{width:8px;height:8px;border-radius:50%}.pmx-f em{font-style:normal;opacity:.6;font-weight:500}
.pmx-g{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:22px;align-items:start}
.pmx-plot{position:relative;padding:0 0 34px 34px}
.pmx-area{position:relative;aspect-ratio:1.35;border-radius:20px;overflow:hidden;background:color-mix(in srgb,var(--fg) 3%,transparent)}
.pmx-q{position:absolute;width:50%;height:50%}
.pmx-q.q1{right:0;top:0;background:radial-gradient(120% 120% at 100% 0%,color-mix(in srgb,#2ecc8a 22%,transparent),color-mix(in srgb,#2ecc8a 6%,transparent) 70%)}
.pmx-q.q1 b{position:absolute;left:14px;top:12px;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#1f9e6a}
.pmx-q.q2{left:0;top:0;background:color-mix(in srgb,#3d7dff 5%,transparent)}.pmx-q.q3{left:0;bottom:0}.pmx-q.q4{right:0;bottom:0;background:color-mix(in srgb,#f2994a 5%,transparent)}
.pmx-ax{position:absolute;background:color-mix(in srgb,var(--fg) 22%,transparent)}.pmx-ax.v{left:50%;top:0;bottom:0;width:1px}.pmx-ax.h{top:50%;left:0;right:0;height:1px}
.pmx-area::after{content:"";position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(color-mix(in srgb,var(--fg) 6%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--fg) 6%,transparent) 1px,transparent 1px);background-size:25% 25%;border-radius:inherit}
.pmx-p{position:absolute;z-index:2;transform:translate(-50%,50%);display:flex;flex-direction:column;align-items:center;gap:4px;padding:0;border:0;background:none;cursor:pointer;color:var(--fg);font:inherit;
 transition:left .9s cubic-bezier(.22,1,.36,1) var(--d),bottom .9s cubic-bezier(.22,1,.36,1) var(--d),opacity .5s var(--d),filter .25s}
.pmx:not(.seen):not(.in) .pmx-p{left:50%!important;bottom:50%!important;opacity:0}
.pmx-b{display:grid;place-items:center;min-width:40px;height:40px;padding:0 7px;border-radius:999px;background:var(--panel);box-shadow:0 0 0 2px var(--pc),0 8px 18px rgba(0,0,0,.12);transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s}
.pmx-b .cl-lg{background:transparent!important;box-shadow:none!important;border:0!important}.pmx-b .cl-lg.wide{height:22px!important;max-width:74px!important}.pmx-b .cl-lg.wide img{height:100%;width:auto;object-fit:contain}
.pmx-n{font-size:11.5px;font-weight:600;white-space:nowrap;padding:2px 7px;border-radius:999px;background:color-mix(in srgb,var(--panel) 85%,transparent)}
.pmx-p:not(.hi):not(.on):not(:hover):not(:focus-visible) .pmx-n{opacity:0;transform:translateY(-4px)}.pmx-n{transition:opacity .2s,transform .2s}
.pmx-p:hover .pmx-b,.pmx-p:focus-visible .pmx-b,.pmx-p.on .pmx-b{transform:scale(1.14);box-shadow:0 0 0 3px var(--pc),0 12px 26px rgba(0,0,0,.18)}
.pmx-p:focus-visible{outline:none}.pmx-p:hover,.pmx-p.on{z-index:5}
.pmx.pmx-dim .pmx-p:not(.on):not(.me):not(:hover){filter:saturate(.4) opacity(.55)}
.pmx-p.off{opacity:.12!important;pointer-events:none}
.pmx-p.me{z-index:4}.pmx-p.me .pmx-b{min-width:64px;height:64px;padding:0 12px;box-shadow:0 0 0 3px var(--pc),0 10px 26px color-mix(in srgb,var(--pc) 40%,transparent)}
.pmx-p.me .pmx-b img{max-width:84px;max-height:26px;object-fit:contain}.pmx-p.me .pmx-b b{font-size:18px;color:var(--pc)}
.pmx-p.me .pmx-b::before{content:"";position:absolute;width:64px;height:64px;border-radius:50%;background:var(--pc);opacity:.18;animation:pmxHalo 2.6s ease-out infinite;z-index:-1}
.pmx-p.me .pmx-n{font-weight:800;color:var(--pc)}
@keyframes pmxHalo{0%{transform:scale(1);opacity:.28}100%{transform:scale(1.9);opacity:0}}
.pmx-xl{position:absolute;left:34px;right:0;bottom:0;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted)}
.pmx-yl{position:absolute;left:0;top:0;bottom:34px;width:30px;display:flex;flex-direction:column-reverse;justify-content:space-between;align-items:center;font-size:12px;color:var(--muted)}
.pmx-yl span,.pmx-yl b{writing-mode:vertical-rl;transform:rotate(180deg)}
.pmx-xl b,.pmx-yl b{color:var(--fg);font-weight:700;font-size:12.5px}
.pmx-side{position:sticky;top:90px}
.pmx-c{border-radius:20px;padding:18px;background:color-mix(in srgb,var(--fg) 3%,transparent);border:1px solid var(--line);animation:pmxIn .35s cubic-bezier(.22,1,.36,1)}
@keyframes pmxIn{from{opacity:0;transform:translateY(6px)}}
.pmx-c h3{margin:2px 0 8px;font-size:19px}.pmx-c p{margin:0 0 10px;font-size:13.5px;line-height:1.45;color:var(--fg)}.pmx-c .pmx-h{color:var(--muted);font-size:12.5px;margin:10px 0 0}
.pmx-ch{display:flex;gap:12px;align-items:center;margin-bottom:12px}.pmx-ch h3{margin:0 0 4px}
.pmx-tag{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--tc)}.pmx-tag i{width:8px;height:8px;border-radius:50%;background:var(--tc)}
.pmx-kv{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}.pmx-kv div{padding:10px;border-radius:12px;background:var(--panel);border:1px solid var(--line)}
.pmx-kv div:last-child{grid-column:1/-1}.pmx-kv span{display:block;font-size:11.5px;color:var(--muted);margin-bottom:3px}.pmx-kv b{font-size:20px}.pmx-kv b small{font-size:12px;color:var(--muted);font-weight:500}.pmx-kv b.sm{font-size:14px}
.pmx-why{color:var(--muted)!important}
.pmx-c h4{margin:10px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}.pmx-c ul{margin:0;padding-left:18px;font-size:13.5px;line-height:1.45}
.pmx-src{margin-top:12px}
.pmx-me{display:flex;gap:8px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--panel);border:1px solid var(--line);font-size:13px}.pmx-dot{width:10px;height:10px;border-radius:50%;background:var(--pc);flex:none}
@media(max-width:980px){.pmx-g{grid-template-columns:1fr}.pmx-side{position:static}}
@media(max-width:560px){.pmx{padding:16px}.pmx-area{aspect-ratio:.95}.pmx-b{min-width:38px;height:38px}.pmx-n{display:none}.pmx-p.me .pmx-n{display:block}.pmx-p.me .pmx-b{min-width:52px;height:52px}}
@media(prefers-reduced-motion:reduce){.pmx-p{transition:none}.pmx-p.me .pmx-b::before{animation:none}.pmx-c{animation:none}}
</style>`);
/* Lu, 22 dic 7:12 AM: «tengo que bajar para llegar a eso… que el primero sea resumen y luego los demás ya sean separados,
   como pauta, benchmarking». Las pestañas van arriba, justo debajo del título; Resumen trae la competencia general
   y por herramienta; Pauta, Benchmarking, Posicionamiento y Fichas van aparte. */
const adOn=k=>!!(k&&k.ads)&&typeof adChans==="function"&&adChans(k.ads).some(x=>x.status==="activo");
const thN=k=>(THR[k.threat]||[])[2]||0;
const isDir=k=>/^direct/i.test(k.type||"");
function compTools(c){const R=S.comps.filter(k=>inCtry(c,k));const ord=(c.tools||[]).map(t=>t.name);const m={};
  R.forEach(k=>(k.apps||[]).forEach(a=>{(m[a]=m[a]||[]).push(k)}));
  return Object.keys(m).map(a=>({a,L:m[a]})).sort((x,y)=>((((ord.indexOf(x.a)+1)||99)-((ord.indexOf(y.a)+1)||99)))||(y.L.length-x.L.length))}
function toolSum(c){const T=compTools(c);if(!T.length)return "";
  const on=T.find(t=>t.a===S.mkTool)||T[0];
  const cards=T.map(t=>{const d=t.L.filter(isDir).length,ind=t.L.length-d,pa=t.L.filter(adOn).length,top=t.L.slice().sort((a,b)=>thN(b)-thN(a));
    return `<button class="ct-card ${t===on?"on":""}" ${sel("mkTool",t.a)} aria-pressed="${t===on}"><span class="ct-n">${esc(t.a)}</span><span class="ct-logos">${top.slice(0,4).map(k=>`<span class="ct-lg">${compLogo(k,22)}</span>`).join("")}${t.L.length>4?`<em>+${t.L.length-4}</em>`:""}</span><span class="ct-st"><span><b>${d}</b> directos</span><span><b>${ind}</b> indirectos</span><span class="${pa?"pa":""}"><i></i><b>${pa}</b> pautando</span></span></button>`}).join("");
  const L=on.L.slice().sort((a,b)=>(thN(b)-thN(a))||(adOn(b)-adOn(a)));
  const row=k=>{const a=k.ads||{},msg=(a.messages||[])[0]||a.summary||"",th=THR[k.threat];
    const doing=adOn(k)&&msg?msg:((k.does||k.strengths||[])[0]||k.tagline||"");
    return `<div class="ct-row"><span class="ct-who">${compLogo(k,36)}<span><b>${esc(k.short||short(k.name||""))}</b><small>${isDir(k)?"Directa":"Indirecta"}${k.country?" · "+esc(String(k.country).split(/[(,;]/)[0].trim()):""}</small></span></span><span class="ct-doing">${adOn(k)&&msg?`<em>En su pauta:</em> `:""}${esc(cut(doing,160))}</span><span class="ct-tags">${adOn(k)?`<span class="ct-pill pa"><i></i>Pautando</span>`:`<span class="ct-pill">Sin pauta activa</span>`}${th?`<span class="ct-pill" style="--tc:${th[1]}">${th[0]}</span>`:""}</span></div>`};
  return `<section class="mk-blk"><div class="mk-bh"><h2>Competencia por herramienta</h2><p>Toca una herramienta de ${esc(c.name)} para ver quién compite ahí y qué está haciendo.</p></div>
   <div class="ct-grid">${cards}</div>
   <article class="panel ct-det"><div class="ct-chips" role="tablist" aria-label="Herramientas">${T.map(t=>`<button class="ct-chip ${t===on?"on":""}" ${sel("mkTool",t.a)} role="tab" aria-selected="${t===on}">${esc(t.a)}<em>${t.L.length}</em></button>`).join("")}</div><div class="ct-dh"><div><h3>${esc(on.a)}</h3><span class="s">${on.L.length} ${on.L.length===1?"competidor":"competidores"} · ${on.L.filter(adOn).length} con pauta activa</span></div><div class="ct-go"><button class="btn sm" data-act="ctGo" data-v="ads" data-a="${esc(on.a)}">Ver su pauta</button><button class="btn sm ghost" data-act="ctGo" data-v="bench" data-a="${esc(on.a)}">Ver benchmarking</button></div></div><div class="ct-list">${L.map(row).join("")}</div></article></section>`}
function toolBar(c){const T=compTools(c);if(!T.length)return "";const all=S.comps.filter(k=>inCtry(c,k)).length;
  return `<div class="ct-bar" role="group" aria-label="Herramienta"><span class="ct-bl">Herramienta</span><button data-act="compApp" data-v="" aria-pressed="${!S.compApp}">Todas · ${all}</button>${T.map(t=>`<button data-act="compApp" data-v="${esc(t.a)}" aria-pressed="${S.compApp===t.a}">${esc(t.a)} · ${t.L.length}</button>`).join("")}</div>`}
A.ctGo=b=>{S.compApp=b.dataset.a||"";S.compTab=b.dataset.v;render();setTimeout(()=>document.querySelector("main .greet")?.scrollIntoView({behavior:"smooth",block:"start"}),40)};
viewComp=function(c){
  const t=(S.compTab&&S.compTab!=="inv")?S.compTab:"sum";const up=S.comps.length?Math.max(...S.comps.map(k=>k.updatedAt||0)):0;
  const tabs=`<nav class="mk-tabs ct-tabs" role="tablist" aria-label="Secciones de competencia">${[["sum","Resumen"],["ads","Pauta"],["bench","Benchmarking"],["map","Posicionamiento"],["cards","Fichas"]].map(([k,l])=>`<button role="tab" data-act="compTab" data-v="${k}" aria-selected="${t===k}">${l}</button>`).join("")}</nav>`;
  const head=`<section class="greet"><div class="hello"><h1>Competencia</h1><p class="sub">Quién compite con ${esc(c.name)} en ${esc(ctryName(c))}, en qué te gana y dónde está tu oportunidad${up?" · actualizado el "+esc(fmtTs(up)):""}.</p></div>
   ${S.comps.length?`<div class="kpi"><span class="lbl">Competidores</span><span class="num">${S.comps.filter(k=>inCtry(c,k)).length}</span></div>`:""}
   <div class="row">${S.canWrite?`<button class="btn lg" data-act="compRes" aria-expanded="${!!S.compRes}">${ic("spark")} ${S.compRes?"Cerrar investigación":"Actualizar investigación"}</button><button class="btn ink lg" data-act="toggleComp">${ic("plus")} Agregar competidor</button>`:""}</div></section>
   ${tabs}${S.showNewComp?compForm():""}${S.compRes?`<div class="cl-res mk-fade">${researchView(c)}</div>`:""}`;
  const tb=toolBar(c);
  const body=t==="sum"?compSumMk(c,toolSum(c))+nightCompPanel(c):t==="ads"?tb+compAdsView(S.compSum||{},c):t==="map"?compMapView(S.compSum||{},c):t==="bench"?tb+benchPpx(c)+compBenchView(S.compSum||{},c):t==="cards"?compCardsMk(c):"";
  return head+body};
A.compRes=()=>{S.compRes=!S.compRes;render();if(S.compRes)setTimeout(()=>document.querySelector(".cl-res")?.scrollIntoView({behavior:"smooth",block:"start"}),40)};

/* ---------- Fichas: una tarjeta por competidor, con lo que sirve para decidir ---------- */
const THO={alta:0,media:1,vigilar:2,baja:3};
function compCardsMk(c){
  const typ=k=>/indirect/i.test(k.type||"")?"indirecta":/direct/i.test(k.type||"")?"directa":"";const ft=S.compType||"all";
  const all=S.comps.filter(k=>inCtry(c,k));const cnt=x=>all.filter(k=>typ(k)===x).length;
  const L=all.filter(k=>(ft==="all"||typ(k)===ft)&&(!S.compApp||(k.apps||[]).includes(S.compApp))).sort((a,b)=>((THO[a.threat]??4)-(THO[b.threat]??4))||((typ(a)==="directa"?0:1)-(typ(b)==="directa"?0:1))||((a.order||0)-(b.order||0)));
  if(!all.length)return emptyBox("Aún no hay competidores mapeados","Toca «Actualizar investigación» o agrega uno a mano.");
  const li=a=>(a||[]).slice(0,3).map(x=>`<li>${esc(x)}</li>`).join("");
  const card=k=>{const th=k.threat&&THR[k.threat],n=k.short||short(k.name),str=k.strengths||k.does||[],wk=k.weaknesses||k.doesnt||[];
    const facts=[["A quién le vende",k.target],["Precio",k.priceLabel||k.pricing],["En "+ctryName(c),k.guatemala&&String(k.guatemala).split(/[:;]/)[0]]].filter(x=>x[1]);
    return `<article class="panel cl-card" style="--thc:${th?th[1]:"var(--line)"}">
     <header class="cl-ch">${compLogo(k,52,n)}<div class="cl-cn"><h3>${esc(n)}</h3>${k.tagline?`<p>${esc(cut(k.tagline,90))}</p>`:""}<div class="cl-cm">${typ(k)?`<span class="cl-ty">${typ(k)==="directa"?"Directa":"Indirecta"}</span>`:""}${compLink(k)}</div></div>
      ${th?`<div class="cl-th3" title="${esc(k.threatWhy||"")}"><span class="mk-th">${[1,2,3].map(i=>`<i class="${i<=th[2]?"on":""}"></i>`).join("")}</span><small>${th[0]}</small></div>`:""}
</header>
     ${facts.length?`<dl class="cl-facts">${facts.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(cut(b,80))}</dd></div>`).join("")}</dl>`:""}
     <div class="cl-sw"><div class="g"><h4>En qué es fuerte</h4><ul>${li(str)}</ul></div><div class="r"><h4>Dónde falla</h4><ul>${li(wk)}</ul></div></div>
     ${(k.apps||[]).length?`<div class="cl-apps">${k.apps.map(a=>`<button class="chip" data-act="compApp" data-v="${esc(a)}" aria-pressed="${S.compApp===a}">${esc(a)}</button>`).join("")}</div>`:""}
     ${k.opportunity?`<div class="cl-win"><b>Cómo le gana ${esc(c.name)}</b><span>${esc(k.opportunity)}</span></div>`:""}
     <footer class="cl-ft">${k.threatWhy?`<details class="cl-more"><summary>Por qué es ${esc(th?th[0].toLowerCase():"competencia")}</summary><p>${esc(k.threatWhy)}</p></details>`:"<span></span>"}
      ${S.canWrite?(S.confirm===k.id?`<span class="cl-del"><button class="btn sm" style="color:var(--bad)" data-act="delComp" data-id="${esc(k.id)}">Eliminar</button><button class="btn ghost sm" data-act="cancelDel">No</button></span>`:`<button class="cl-rm" data-act="askDel" data-id="${esc(k.id)}">Quitar</button>`):""}</footer>
    </article>`};
  return `<div class="cl-bar"><div class="filters" role="group" aria-label="Tipo de competencia">${[["all","Todas",all.length],["directa","Directa",cnt("directa")],["indirecta","Indirecta",cnt("indirecta")]].map(([v,l,n])=>`<button data-act="compType" data-v="${v}" aria-pressed="${ft===v}">${l} · ${n}</button>`).join("")}</div>
   <p class="hint"><b>Directa:</b> ofrece lo mismo al mismo cliente. <b>Indirecta:</b> otra forma de resolver la misma necesidad. Ordenadas de mayor a menor amenaza.</p></div>
   ${compAppBar()}<div class="cl-grid">${L.map(card).join("")}</div>`}


document.head.insertAdjacentHTML("beforeend",`<style id="ct-css">
.ct-tabs{position:relative;z-index:5;margin:4px 0 18px;box-shadow:var(--shadow)}
.ct-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}
.ct-chip{display:inline-flex;align-items:center;gap:8px;padding:8px 12px 8px 14px;border-radius:999px;border:1px solid var(--line);background:var(--inner);color:var(--fg);font:600 13px/1 inherit;font-family:inherit;cursor:pointer;transition:background .2s,border-color .2s}
.ct-chip em{font-style:normal;font-size:11.5px;font-weight:700;min-width:22px;text-align:center;padding:3px 6px;border-radius:99px;background:var(--panel);color:var(--muted)}
.ct-chip:hover{border-color:color-mix(in srgb,var(--bc) 45%,var(--line))}
.ct-chip.on{background:var(--fg);color:var(--panel);border-color:var(--fg)}.ct-chip.on em{background:var(--bc);color:#fff}
.ct-tabs button{font-size:14px;padding:9px 18px}
.ct-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.ct-card{display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:18px;border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit;text-align:left;cursor:pointer;box-shadow:var(--shadow);transition:transform .25s cubic-bezier(.4,0,.2,1),border-color .25s,box-shadow .25s}
.ct-card:hover{transform:translateY(-2px)}
.ct-card.on{border-color:var(--bc);box-shadow:0 0 0 3px color-mix(in srgb,var(--bc) 22%,transparent),var(--shadow)}
.ct-n{font-weight:700;font-size:15px}
.ct-logos{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;height:26px;min-width:0;overflow:hidden;position:relative;contain:paint}
.ct-lg{flex:0 1 auto;min-width:0;height:22px;display:inline-flex;align-items:center;overflow:hidden;position:relative}
.ct-lg .cl-lg{height:22px!important;max-height:22px;position:static!important;transform:none!important}
.ct-lg .cl-lg.wide{background:transparent!important;padding:0!important;box-shadow:none!important}
.ct-lg .cl-lg img{max-height:22px;max-width:100%;width:auto;height:100%;object-fit:contain;position:static!important}
.ct-logos em{flex:none}
.ct-logos em{font-style:normal;font-size:12px;font-weight:600;color:var(--muted)}
.ct-st{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12.5px;color:var(--muted)}
.ct-st b{color:var(--fg);font-size:14px;margin-right:3px}
.ct-st span{display:inline-flex;align-items:center;gap:4px}
.ct-st i{width:7px;height:7px;border-radius:50%;background:var(--line);display:inline-block}
.ct-st .pa i{background:var(--ok);box-shadow:0 0 0 3px color-mix(in srgb,var(--ok) 22%,transparent)}
.ct-det{margin-top:14px;padding:18px 20px}
.ct-dh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.ct-dh h3{margin:0 0 2px;font-size:18px}.ct-dh .s{color:var(--muted);font-size:13px}
.ct-go{display:flex;gap:8px;flex-wrap:wrap}
.ct-list{display:flex;flex-direction:column}
.ct-row{display:grid;grid-template-columns:minmax(170px,220px) 1fr auto;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)}
.ct-who{display:flex;align-items:center;gap:10px;min-width:0}.ct-who>span{display:flex;flex-direction:column;min-width:0}
.ct-who b{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ct-who small{color:var(--muted);font-size:12px}
.ct-doing{font-size:13.5px;line-height:1.45}.ct-doing em{font-style:normal;font-weight:600;color:var(--muted)}
.ct-tags{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.ct-pill{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:600;border:1px solid var(--line);color:var(--tc,var(--muted));white-space:nowrap}
.ct-pill i{width:7px;height:7px;border-radius:50%;background:var(--ok)}.ct-pill.pa{color:var(--ok)}
.ct-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0 0 16px}
.ct-bl{font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-right:4px}
.ct-bar button{border:1px solid var(--line);background:var(--panel);color:var(--fg);font:inherit;font-size:13px;font-weight:600;padding:7px 13px;border-radius:999px;cursor:pointer}
.ct-bar button[aria-pressed="true"]{background:var(--fg);color:var(--panel);border-color:var(--fg)}
@media(max-width:720px){.ct-row{grid-template-columns:1fr}.ct-tags{justify-content:flex-start}.ct-tabs{overflow-x:auto;flex-wrap:nowrap}}
</style>`);
document.head.insertAdjacentHTML("beforeend",`<style id="mk-sum-css">
.mk-sum{gap:30px}
.mk-blk{display:flex;flex-direction:column;gap:14px}
.mk-bh h2{margin:0;font:700 21px/1.2 var(--display);letter-spacing:-.01em}.mk-bh p{margin:4px 0 0;color:var(--muted);font-size:14px}
.mk-tabs.sm{margin:0}.mk-tabs.sm button{font-size:13px;padding:6px 12px}
.mk-wt{border-top:4px solid var(--wc);display:flex;flex-direction:column;gap:12px}.mk-wt h3{margin:0;font:700 17px var(--display)}
.mk-wt ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:9px;font-size:14.5px;line-height:1.5}
.mk-num .ph{align-items:flex-start;flex-wrap:wrap;gap:12px}
</style>`);
document.head.insertAdjacentHTML("beforeend",`<style id="cl-css">
.cl-lg{display:inline-grid;place-items:center;flex:none;overflow:hidden;vertical-align:middle}
.cl-lg.img img{width:100%;height:100%;object-fit:contain;display:block}
.cl-lg.wide{padding:0;flex:none}.cl-lg.wide img{height:100%;width:auto;max-width:100%;max-height:100%;object-fit:contain;object-position:center;display:block}
.mk-rv .hd{min-width:0}.mk-rv .hd b{min-width:0;overflow-wrap:anywhere}
.cl-lg.wide.wh{background:none;padding:2px 0}.cl-lg.wide.wh img{filter:brightness(0)}:root[data-theme="dark"] .cl-lg.wide.wh img{filter:none}
:root[data-theme=dark] .cl-lg.wide:not(.wh){background:none;padding:2px 0}
.cl-lg.ini{background:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg);font-family:var(--display);font-weight:700}
:root[data-theme=dark] .cl-lg.img:not(.wide){background:none;padding:4%}
.cl-link{display:inline-flex;align-items:center;gap:4px;font-size:12.5px;font-weight:600;color:var(--accent);text-decoration:none;white-space:nowrap}
.cl-link:hover{text-decoration:underline}.cl-link svg{width:13px;height:13px}
.cl-hd{display:flex;align-items:center;gap:12px;min-width:0}.cl-hd>div{min-width:0;display:flex;flex-direction:column;gap:2px}
.cl-th{display:inline-flex;align-items:center;gap:8px}
.pm-lgb{fill:#fff}
.cl-res{margin-bottom:6px}
.cl-bar{display:flex;flex-direction:column;gap:8px}.cl-bar .hint{margin:0}
.cl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:16px;align-items:start}
.cl-card{display:flex;flex-direction:column;gap:14px;padding:20px}
.cl-ch{display:flex;align-items:flex-start;gap:14px}
.cl-cn{flex:1;min-width:0}.cl-cn h3{margin:0;font:700 18px/1.2 var(--display)}.cl-cn p{margin:4px 0 0;font-size:13px;color:var(--muted);line-height:1.4}
.cl-cm{display:flex;align-items:center;gap:10px;margin-top:6px;flex-wrap:wrap}
.cl-ty{font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--fg) 7%,transparent)}
.cl-th3{display:flex;flex-direction:column;align-items:flex-end;gap:4px;flex:none}.cl-th3 small{font-size:11.5px;color:var(--muted);white-space:nowrap}
.cl-th3 .mk-th{width:56px}
.cl-ft{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.cl-del{display:flex;gap:6px}.cl-rm{border:0;background:none;color:var(--muted);font:inherit;font-size:12.5px;cursor:pointer;padding:2px 0}.cl-rm:hover{color:var(--bad)}
.cl-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;margin:0}
.cl-facts div{padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--fg) 4%,transparent)}
.cl-facts dt{font-size:11.5px;color:var(--muted);margin-bottom:3px}.cl-facts dd{margin:0;font-size:13.5px;font-weight:600;line-height:1.35}
.cl-sw{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.cl-sw h4{margin:0 0 6px;font-size:12.5px}.cl-sw .g h4{color:var(--ok)}.cl-sw .r h4{color:var(--bad)}
.cl-sw ul{margin:0;padding-left:16px;font-size:13px;line-height:1.45;display:flex;flex-direction:column;gap:4px}
.cl-apps{display:flex;flex-wrap:wrap;gap:6px}.cl-apps .chip{font-size:11.5px}
.cl-win{display:flex;flex-direction:column;gap:3px;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--accent) 10%,transparent);font-size:13.5px;line-height:1.45}
.cl-win b{font-size:12px;color:var(--accent)}
.cl-more summary{cursor:pointer;font-size:12.5px;color:var(--muted)}.cl-more p{margin:6px 0 0;font-size:13px;line-height:1.45}
@media(max-width:560px){.cl-sw{grid-template-columns:1fr}}
</style>`);

/* =====================================================================
   SOCIAL LISTENING: tú frente a tu competencia, red por red
   ===================================================================== */
function escRows(x,c){const riv=typeof DX_RIV!=="undefined"?DX_RIV:["#2f4b7c","#1f7a75","#7a4e7e","#b5654a","#5f7a3a"];
  return [{n:c.name,me:true,col:"var(--bc)",l:x.r30.filter(m=>m.origen!=="propio")},...x.riv.map((r,i)=>({id:r.id,n:r.nombre,col:riv[i%riv.length],l:(r.menciones||[]).map(escRivM).filter(m=>m&&m.c&&escIn(m.fecha,x.hasta,30))}))]}
const sCol=s=>s==null?"var(--muted)":s>20?"var(--ok)":s<0?"var(--bad)":"var(--warn)";
function escNetMatrix(x,c){const rows=escRows(x,c);if(rows.length<2)return "";if(!rows.some(r=>r.l.length))return escUltimas(x,c);const cnt=(r,n)=>r.l.filter(m=>dxNetOf(m.canal)===n).length;
  const ns=NETS.filter(n=>rows.some(r=>cnt(r,n)));const mx={};ns.forEach(n=>mx[n]=Math.max(...rows.map(r=>cnt(r,n))));const all=Math.max(1,...ns.map(n=>mx[n]));
  return `<div class="mk-esc"><table class="mk-mx"><thead><tr><th>Marca</th><th>Total</th>${ns.map(n=>`<th>${netLogo(n,30)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>{const s=escNsr(r.l);return `<tr class="${r.me?"mk-me":""}"><td><span class="nm">${escLg(r,c,26)}${esc(cut(r.n,24))}${r.me?"<em>Tú</em>":""}</span></td><td><b style="font:600 18px/1 var(--display)">${r.l.length}</b><div style="font-size:12px;font-weight:700;color:${sCol(s)}" ${tip("<b>Sentimiento neto</b>Positivas menos negativas, de −100 a +100")}>${s==null?"—":(s>0?"+":"")+s}</div></td>${ns.map(n=>{const l=r.l.filter(m=>dxNetOf(m.canal)===n),v=l.length,ss=escNsr(l),sz=v?14+Math.sqrt(v/all)*28:0;
    return `<td>${v?`<span class="mk-cell" style="--cc:color-mix(in srgb,${sCol(ss)} 32%,transparent)" ${tip(`<b>${esc(r.n)} · ${esc(n)}</b>${v} ${v===1?"mención":"menciones"} · sentimiento ${ss==null?"neutral":(ss>0?"+":"")+ss}`)}><i style="width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px"></i><b>${v}</b>${v===mx[n]&&rows.filter(q=>cnt(q,n)===v).length===1?`<span class="mk-crown" aria-label="Más menciones en ${esc(n)}">1</span>`:""}</span>`:`<span class="hint">—</span>`}</td>`}).join("")}</tr>`}).join("")}</tbody></table></div>
   <div class="mk-legs"><span><i style="background:color-mix(in srgb,var(--ok) 50%,transparent);border-radius:50%"></i>Se habla bien</span><span><i style="background:color-mix(in srgb,var(--warn) 50%,transparent);border-radius:50%"></i>Mixto</span><span><i style="background:color-mix(in srgb,var(--bad) 50%,transparent);border-radius:50%"></i>Se habla mal</span><span>El tamaño del círculo es la cantidad de menciones; la corona marca a quien más se menciona en esa red.</span></div>`}
function escSentBars(x,c){const rows=escRows(x,c);
  return `<div class="mk-sent">${rows.map(r=>{const t=r.l.length||1,p=r.l.filter(m=>m.c.sentimiento==="positivo").length,ng=r.l.filter(m=>m.c.sentimiento==="negativo").length,o=r.l.length-p-ng,s=escNsr(r.l);
    const seg=(v,col,l)=>v?`<i style="width:${v/t*100}%;background:${col}" ${tip(`<b>${esc(r.n)}</b>${v} ${l}`)}>${v/t>.12?Math.round(v/t*100)+"%":""}</i>`:"";
    return `<div class="mk-sr"><span class="nm">${escLg(r,c,22)}<span>${esc(r.n)}</span></span><div class="bar">${seg(p,"var(--ok)","positivas")}${seg(o,"color-mix(in srgb,var(--muted) 70%,transparent)","neutrales o mixtas")}${seg(ng,"var(--bad)","negativas")}</div><b style="color:${sCol(s)}">${s==null?"—":(s>0?"+":"")+s}</b></div>`}).join("")}</div>
   <div class="mk-legs"><span><i style="background:var(--ok)"></i>Positivas</span><span><i style="background:color-mix(in srgb,var(--muted) 70%,transparent)"></i>Neutrales o mixtas</span><span><i style="background:var(--bad)"></i>Negativas</span><span>A la derecha, el sentimiento neto</span></div>`}
function escVsTitle(x,c){const rows=escRows(x,c),me=rows[0],tot=rows.reduce((a,r)=>a+r.l.length,0),top=rows.slice().sort((a,b)=>b.l.length-a.l.length)[0];
  if(!tot)return `En los últimos 30 días no salió nada nuevo de ${c.name} ni de su competencia en redes, prensa y sitios. Abajo, lo último que se encontró de cada una.`;
  const best=rows.map(r=>[r,escNsr(r.l)]).filter(z=>z[1]!=null).sort((a,b)=>b[1]-a[1])[0];
  return `${top.me?c.name+" es la marca más mencionada":top.n+" se menciona más que "+c.name} en redes y medios: ${tot?Math.round(me.l.length/tot*100):0} % de las menciones son tuyas${best?`; ${best[0].me?"y de ti se habla mejor que de nadie":"de quien mejor se habla es "+best[0].n}`:""}.`}
const _oEsc=viewEscucha;
viewEscucha=function(c){const h=_oEsc(c).replace(/(\d) %/g,"$1&nbsp;%");if(escGate(c,"Social listening","listen"))return h;const x=escCtx(c);if(!x||!x.riv.length)return h;
  const blk=`<article class="panel mk-fade"><div class="ph"><div class="t"><h2>Tú frente a tu competencia, red por red</h2><span class="s">${esc(escVsTitle(x,c))}</span></div><button class="btn sm ghost" data-act="view" data-v="escComp">Ver comparación</button></div>${escNetMatrix(x,c)}</article>`;
  const i=h.indexOf('<section class="dx-g2">');return i<0?h+blk:h.slice(0,i)+blk+h.slice(i)};
/* logo real de cada marca (sin fondo); si no hay, sus iniciales */
function escLg(r,c,s){s=s||24;if(r.me){const u=c.logoUrl||c.logoOnDark;return u?`<span class="cl-lg wide" style="height:${s}px;max-width:${s*3}px"><img src="${esc(u)}" alt="${esc(c.name)}"${c.logoUrl?"":` style="filter:brightness(0)"`}></span>`:`<span class="cl-lg ini" style="width:${s}px;height:${s}px;border-radius:${Math.round(s*.24)}px;font-size:${Math.round(s*.4)}px">${esc(ini(c.name))}</span>`}
  const L=(S.comps||[]),k=L.find(q=>q.id===r.id)||L.find(q=>{const a=normC(q.name||""),b=normC(r.n||"");return a&&b&&(a===b||a.startsWith(b+" ")||b.startsWith(a+" ")||normC(q.short||"")===b)});
  return compLogo(k||{name:r.n,short:r.n},s)}
try{window.escLg=escLg}catch(e){}
/* sin menciones en 30 días: lo último que se encontró de cada marca, con su fecha */
function escUltimas(x,c){const hoy=Date.parse((x.hasta||escDay(0))+"T12:00:00Z");
  const rows=[{me:true,n:c.name,l:x.all.filter(m=>m.origen!=="propio")},...x.riv.map(r=>({id:r.id,n:r.nombre,l:(r.menciones||[]).map(escRivM).filter(Boolean),u:r.ultima}))];
  return `<ul class="esc-ult">${rows.map(r=>{const m=r.l.slice().sort((a,z)=>String(z.fecha).localeCompare(String(a.fecha)))[0]||r.u;const d=m?Math.max(0,Math.round((hoy-Date.parse(m.fecha+"T12:00:00Z"))/864e5)):null;
    return `<li class="${r.me?"me":""}"><span class="lg">${escLg(r,c,28)}</span><div><b>${esc(r.n)}${r.me?" <em>Tú</em>":""}</b>${m?`<span class="t">${m.url?`<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(cut(m.titulo||m.medio||"Ver mención",90))}</a>`:esc(cut(m.titulo||"",90))}</span><span class="mt">${esc(m.medio||"")}${m.medio?" · ":""}${esc(dxDay(m.fecha,{day:"numeric",month:"short",year:"numeric"}))}</span>`:`<span class="mt">Todavía no encontramos menciones públicas.</span>`}</div><span class="ag">${m?(d===0?"hoy":`hace ${d} ${d===1?"día":"días"}`):"—"}</span></li>`}).join("")}</ul>`}
document.head.insertAdjacentHTML("beforeend",`<style id="esc-ult-css">
.esc-ult{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.esc-ult li{display:grid;grid-template-columns:96px 1fr auto;gap:16px;align-items:center;padding:14px 16px;border-radius:14px;background:color-mix(in srgb,var(--fg) 3%,transparent)}
.esc-ult li.me{background:color-mix(in srgb,var(--bc,var(--accent)) 10%,transparent)}
.esc-ult .lg{display:flex;align-items:center}
.esc-ult b{display:block;font-size:15px}.esc-ult em{font-style:normal;font-size:11px;font-weight:700;padding:2px 7px;border-radius:99px;background:color-mix(in srgb,var(--bc,var(--accent)) 25%,transparent);margin-left:6px}
.esc-ult .t{display:block;font-size:14px;margin-top:3px}.esc-ult .t a{color:var(--fg)}
.esc-ult .mt{display:block;font-size:12px;color:var(--muted);margin-top:2px}
.esc-ult .ag{font-size:12.5px;color:var(--muted);white-space:nowrap}
.mk-mx .nm .cl-lg,.mk-sr .nm .cl-lg{margin-right:8px}
@media(max-width:600px){.esc-ult li{grid-template-columns:1fr;gap:6px}}
</style>`);
window.BL_COMP_LOGOS=Object.assign({},window.BL_COMP_LOGOS||{},{
  "servirsa.com":"https://servirsa.com/wp-content/uploads/2026/07/Logotipo-Servir.png",
  "owwny.com":"https://owwny-b2b-base-files.nyc3.digitaloceanspaces.com/websites/owwnyB2b/OwwnyPinkV2026.png",
  "sinco.co":"https://www.sinco.co/hubfs/sinco-site/logo-sinco-erp-light.webp",
  "sperant.com":{src:"https://sperant.com/brand/sperant.png",tone:"white"},
  "planok.com":"https://www.planok.com/hubfs/logo-corporativo-planok.png"});
const _oEscComp=viewEscComp;
viewEscComp=function(c){if(escGate(c,"Competencia","comp"))return _oEscComp(c);const x=escCtx(c);if(!x||!x.riv.length)return _oEscComp(c);
  if(!escRows(x,c).some(r=>r.l.length))return dxHero("Competencia","comp",`Sin conversación nueva sobre ${c.name} ni su competencia en 30 días`,"Revisamos prensa, sitios y redes de todas con las mismas fuentes. Que no suene significa que no hubo publicaciones nuevas; abajo está lo último que se encontró de cada una.",escActs(c))+escMsg(c)
    +`<article class="panel esc-rep mk-fade" style="display:block"><div class="ph"><div class="t"><h2>Lo último de cada marca</h2><span class="s">La mención más reciente que se encontró y hace cuánto salió.</span></div></div>${escUltimas(x,c)}${escManoBox(c,x.riv)}</article>`;
  const h=_oEscComp(c).replace(/(\d) %/g,"$1&nbsp;%");
  const blk=`<article class="panel mk-fade"><div class="ph"><div class="t"><h2>En qué red se habla de cada marca</h2><span class="s">${esc(escVsTitle(x,c))} Redes, prensa y sitios, últimos 30 días.</span></div></div>${escNetMatrix(x,c)}<div class="esc-rep" style="display:block">${escManoBox(c,x.riv)}</div></article>
   <article class="panel"><div class="ph"><div class="t"><h2>El tono con que hablan de cada uno</h2><span class="s">El tono de las menciones de cada marca, últimos 30 días.</span></div></div>${escSentBars(x,c)}</article>`;
  const k=h.indexOf('<article class="panel"><div class="ph"><div class="t"><h2>Cómo se reparte');return k<0?h+blk:h.slice(0,k)+blk+h.slice(k)};

/* =====================================================================
   VISIBILIDAD EN IA
   ===================================================================== */
const rivCol=(c,n)=>{const L=S.comps.filter(k=>inCtry(c,k)).map(k=>k.name);const i=L.indexOf(n);return n===c.name?"var(--bc)":COL(i<0?5:i)};
function iaModel(c){const pais=geoCtry(c),main=pais&&normC(pais)===normC(geoMain(c));const d=main?S.iaS:null;const M={prompts:[],eng:{}};
  const brands=[c.name,...S.comps.filter(k=>inCtry(c,k)).map(k=>k.name)];
  const put=(e,q,rank,pos,snip)=>{(M.eng[e]=M.eng[e]||{})[q]={rank:(rank||[]).slice(0,6),pos:pos||0,snip:snip||""};if(!M.prompts.includes(q))M.prompts.push(q)};
  const off=k=>d&&d.engines&&(d.engines[k]||{}).off;
  if(d&&Array.isArray(d.rows)&&d.rows.some(r=>Object.values(r.r||{}).some(v=>v&&Array.isArray(v.rank)))){
    d.rows.forEach(r=>Object.entries(r.r||{}).forEach(([k,v])=>{if(v&&!v.err&&!off(k))put(engKey(k),r.q,v.rank,v.pos||(v.m?matches(v.rank,c.name)||-1:0),v.snip)}))}
  else{const last=latestByEngine(geoRuns(c));const geoE=new Set();Object.keys(last).forEach(en=>{const e=engKey(en);(last[en].results||[]).filter(x=>!x.error).forEach(x=>{geoE.add(e);put(e,x.prompt,x.ranking,x.brandPos||matches(x.ranking,c.name))})});
    geoE.forEach(e=>{M.eng[e+"__geo"]=1});
    /* La medición rápida de la oficina (iasearch) solo se usa para una IA que no tenga medición completa; nunca sus errores */
    if(d&&d.rows)d.rows.forEach(r=>Object.entries(r.r||{}).forEach(([k,v])=>{const e=engKey(k);if(v&&!v.err&&!M.eng[e+"__geo"]&&!(M.eng[e]&&M.eng[e][r.q])&&!off(k))put(e,r.q,v.m?[c.name]:(v.comp||[]),v.m?-1:0,v.snip)}))}
  Object.keys(M.eng).filter(k=>/__geo$/.test(k)).forEach(k=>delete M.eng[k]);
  M.keys=EKEYS.filter(e=>M.eng[e]).concat(Object.keys(M.eng).filter(e=>!EKEYS.includes(e)));
  M.brands=brands.map(n=>{const by={};let hits=0,tot=0;M.keys.forEach(e=>{let h=0,t=0,best=0;const ps=[];M.prompts.forEach(q=>{const x=M.eng[e][q];if(!x)return;t++;const p=n===c.name?x.pos:matches(x.rank,n);if(p){h++;if(p>0){ps.push(p);if(!best||p<best)best=p}}});
    by[e]={h,t,best,avg:ps.length?ps.reduce((a,b)=>a+b,0)/ps.length:0};hits+=h;tot+=t});return {n,me:n===c.name,by,hits,tot}}).sort((a,b)=>b.hits-a.hits||(a.me?-1:b.me?1:0));
  M.prev=d&&d.engines?Object.fromEntries(Object.entries(d.engines).map(([k,v])=>[engKey(k),v.prev])):{};M.at=d&&d.at;return M}
const posCls=p=>!p?"p0":p<1.5?"p1":p<=3?"p3":"pn";
function ring(p,col){const r=30,C=2*Math.PI*r;return `<div class="mk-ring"><svg viewBox="0 0 74 74"><circle cx="37" cy="37" r="${r}" fill="none" stroke="var(--mk-grid)" stroke-width="8"/>${p?`<circle cx="37" cy="37" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}"/>`:""}</svg><b>${Math.round(p*100)}%</b></div>`}
function iaDonut(M,c){const L=M.brands.filter(b=>b.hits),t=L.reduce((a,b)=>a+b.hits,0);if(!t)return `<p class="hint">Todavía nadie aparece en las respuestas.</p>`;let a0=0;const R=72,r=46,cx=80,cy=80;const colOf=L.map(b=>rivCol(c,b.n));
  const arc=(a,b)=>{const p=(x,rr)=>[(cx+rr*Math.sin(x)).toFixed(2),(cy-rr*Math.cos(x)).toFixed(2)],l=b-a>Math.PI?1:0,[x1,y1]=p(a,R),[x2,y2]=p(b,R),[x3,y3]=p(b,r),[x4,y4]=p(a,r);return `M${x1},${y1}A${R},${R} 0 ${l} 1 ${x2},${y2}L${x3},${y3}A${r},${r} 0 ${l} 0 ${x4},${y4}Z`};
  const segs=L.map((b,i)=>{const a=a0,e=a0+b.hits/t*2*Math.PI-.035;a0+=b.hits/t*2*Math.PI;return `<path d="${arc(a,Math.max(a+.01,e))}" fill="${colOf[i]}" ${tip(`<b>${esc(short(b.n))}</b>${Math.round(b.hits/t*100)} % de las menciones en IA`)}/>`}).join("");const me=L.find(b=>b.me);
  return `<div class="mk-donut"><svg viewBox="0 0 160 160" role="img" aria-label="Quién se lleva las recomendaciones de las IA">${segs}<text x="80" y="80" text-anchor="middle" style="font:600 26px var(--display);fill:var(--fg)">${me?Math.round(me.hits/t*100):0}%</text><text x="80" y="99" text-anchor="middle" style="font-size:12.5px;fill:var(--muted)">son tuyas</text></svg><div class="mk-leg">${L.map((b,i)=>`<span><i style="background:${colOf[i]}"></i>${esc(cut(short(b.n),20))}<b>${Math.round(b.hits/t*100)}%</b></span>`).join("")}</div></div>`}
/* Carga de «Medir en las IA ahora»: la lupa recorre cada IA mientras se le pregunta (la misma de Social listening) */
function iaLupa(c,prompts,gr){const on=String(gr.label||"").match(/a (.+?) ·/),eng=on?on[1].split(/,\s*/).map(engKey):EKEYS.slice(0,3);
  const src=[...new Set([...eng,...EKEYS])].filter(k=>ENG[k]).map(k=>({t:ENG[k].n,h:ENG[k].s}));
  const dec=["Recomendaciones","Comparativas","Rankings","Reseñas","Alternativas","Opiniones","Precios","Mejores marcas","Respuestas","Citas"];
  const cap=`${gr.label||"Preguntando a las IA"} · ${prompts.length} búsquedas, tres veces cada una. Tarda unos minutos.`;
  return `<div class="mk-ialupa">${lupaLoader(c,cap,{src,dec,verb:"Preguntando a"})}<div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn sm" data-act="stopGeo">${ic("stop")} Detener</button></div></div>`}
viewGeo=function(c){
  if(!geoCtry(c))return geoPick(c);
  const prompts=geoP(c),gr=S.geoRun,M=iaModel(c),me=M.brands.find(b=>b.me)||{hits:0,tot:0,by:{}};
  const head=`<section class="greet"><div class="hello"><h1>Visibilidad en IA</h1><p class="sub">Cuando alguien en ${esc(geoCtry(c))} le pregunta a una IA por tu categoría, ¿te recomienda a ti o a tu competencia?</p></div>
   ${me.tot?`<div class="kpi"><span class="lbl">Te recomiendan</span><span class="num">${me.hits}<small>de ${me.tot}</small></span></div>`:""}
   <button class="btn ink lg" data-act="geoClaude" ${S.canWrite&&prompts.length&&!gr.running?"":"disabled"}>${ic("spark")} Medir en las IA ahora</button></section>
   ${gr.running?iaLupa(c,prompts,gr):""}${gr.error?errLine(gr.error):""}`;
  const setup=`<details class="mk-more"${xpAct(c)&&!prompts.length?" open":""}><summary>Cómo se mide y qué búsquedas se hacen</summary><div class="mk">${nightGeoPanel(c)}
   <article class="panel geo-q"><div class="ph"><div class="t"><h2>Búsquedas a medir en ${esc(geoCtry(c))}</h2><span class="s">Las preguntas que haría tu cliente ideal. Una por línea.</span></div>${S.canWrite?`<button class="btn sm" data-act="geoManual">${S.geoManual?"Cerrar":"Registrar otra IA a mano"}</button>`:""}</div>
    ${S.geoManual?geoManualForm(c,prompts):""}
    ${S.canWrite?`<form data-form="geoPrompts" style="display:flex;flex-direction:column;gap:10px"><textarea id="geo-prompts" data-draft="geo-prompts-${esc(c.id)}-${esc(geoCtry(c))}" style="min-height:140px">${esc(prompts.join("\n"))}</textarea><div class="mk-row"><button class="btn ink sm">Guardar búsquedas</button><button type="button" class="btn sm" data-act="ask" data-q="${esc("Con base en mi visibilidad en IA y mi competencia, dame un plan de 5 acciones para que "+c.name+" aparezca más en respuestas de ChatGPT, Gemini, Claude y Perplexity.")}">Plan para subir en IA con Loop</button></div></form>`:`<div class="inner">${prompts.map(esc).join("<br>")}</div>`}</article></div></details>`;
  if(!M.keys.length||!M.prompts.length)return head+(gr.running?"":iaPending(c,prompts))+setup;
  const eng=M.keys.map(e=>({e,...(me.by[e]||{h:0,t:0,best:0})})),rate=x=>x.t?x.h/x.t:0,best=eng.slice().sort((a,b)=>rate(b)-rate(a))[0],worst=eng.slice().sort((a,b)=>rate(a)-rate(b))[0];
  const wait=EKEYS.filter(e=>!M.keys.includes(e));
  const rival=M.brands.find(b=>!b.me),EN=e=>(ENG[e]||{n:e}).n;
  const hl=`${EN(best.e)} te recomienda en ${best.h} de ${best.t} búsquedas${worst.e!==best.e?`; ${EN(worst.e)} ${worst.h?"solo en "+worst.h:"todavía no te nombra"}`:""}.${rival&&rival.hits>me.hits?` ${short(rival.n)} aparece en ${rival.hits} de ${rival.tot} respuestas.`:""}`;
  const qi=Math.max(0,Math.min(M.prompts.length-1,+S.mkIaQ||0)),q=M.prompts[qi];
  const cards=`<section class="mk-eng">${eng.map(x=>{const p=rate(x),pv=M.prev[x.e],d=pv!=null?x.h-pv:null;return `<div class="mk-ec mk-fade"><div class="hd">${engLogo(x.e,46)}${ring(p,p>=.6?"var(--ok)":p>=.3?"var(--warn)":"var(--bad)")}</div>
    <div class="big">${x.h?`Te nombra en ${x.h} de ${x.t} búsquedas`:"Todavía no te nombra"}<em>${x.best?`Mejor lugar: #${x.best}`:"Ninguna respuesta te menciona"}${d?` · <span class="${d>0?"mk-up":"mk-dn"}">${d>0?"▲ +":"▼ "}${d}</span> desde la medición anterior`:""}</em></div>
    <div class="mk-pdots" aria-label="Tu lugar en cada búsqueda">${M.prompts.map(qq=>{const z=(M.eng[x.e]||{})[qq];const ps=z?z.pos:0;return `<span class="${ps<0?"p3":posCls(ps)}" ${tip(`<b>${esc(qq)}</b>${ps>0?"Lugar #"+ps:ps<0?"Te menciona":"No apareces"}`)}>${ps>0?"#"+ps:ps<0?"✓":"–"}</span>`}).join("")}</div></div>`}).join("")}${wait.map(e=>`<div class="mk-ec mk-fade ia-wait"><div class="hd">${engLogo(e,46)}<span class="ia-mini" aria-hidden="true"><i></i></span></div><div class="big">${esc((ENG[e]||{n:e}).n)} se está midiendo<em>Sus respuestas aparecen aquí en cuanto termine</em></div></div>`).join("")}</section>`;
  const mxIn=M.brands.filter(b=>b.me||M.keys.some(e=>((b.by[e]||{}).h||0)>0)),mxOut=M.brands.filter(b=>!mxIn.includes(b));
  const matrix=`<div class="mk-esc"><table class="mk-mx"><thead><tr><th>Marca</th>${M.keys.map(e=>`<th>${engLogo(e,32)}</th>`).join("")}</tr></thead><tbody>${mxIn.map((b,i)=>`<tr class="${b.me?"mk-me":""}"><td><span class="nm">${brandAv(c,b.n,28,b.me)}${esc(cut(short(b.n),22))}${b.me?"<em>Tú</em>":""}</span></td>${M.keys.map(e=>{const z=b.by[e]||{};return `<td>${z.h?`<span class="mk-pos ${z.avg?posCls(z.avg):"p3"}" ${tip(`<b>${esc(short(b.n))} en ${EN(e)}</b>Aparece en ${z.h} de ${z.t} búsquedas${z.avg?" · lugar promedio "+(Math.round(z.avg*10)/10).toLocaleString("es"):""}${z.best?" · mejor lugar #"+z.best:""}`)}>${z.avg?"#"+Math.round(z.avg):"✓"}<small>${z.h} de ${z.t}</small></span>`:`<span class="mk-pos p0" ${tip(`<b>${esc(short(b.n))} en ${EN(e)}</b>No aparece`)}>—</span>`}</td>`}).join("")}</tr>`).join("")}</tbody></table></div>${mxOut.length?`<div class="mk-nocit"><div class="t">No aparecen en ninguna IA</div><div class="lg">${mxOut.map(b=>`<span ${tip(`<b>${esc(short(b.n))}</b>Ninguna IA la nombra`)}>${brandAv(c,b.n,34,false)}</span>`).join("")}</div></div>`:""}`;
  const pod=`<div class="mk-g2" style="grid-template-columns:minmax(240px,.75fr) minmax(0,2fr)"><div class="mk-qs" role="group" aria-label="Búsquedas">${M.prompts.map((qq,i)=>`<button class="mk-q" ${sel("mkIaQ",i)} aria-pressed="${i===qi}"><span>${esc(qq)}</span><span class="mk-dts" aria-label="IA que te nombran">${M.keys.map(e=>`<i class="${(M.eng[e]||{})[qq]&&M.eng[e][qq].pos?"y":""}"></i>`).join("")}</span></button>`).join("")}</div>
   <div class="mk-pod mk-fade">${M.keys.map(e=>{const z=(M.eng[e]||{})[q];return `<div class="mk-pc"><div class="hd">${engLogo(e,32)}<span>${z&&z.pos>0?`Estás en el lugar #${z.pos}`:z&&z.pos<0?"Te menciona":"No apareces"}</span></div>${z&&z.rank.length?`<ol>${z.rank.slice(0,5).map((n,i)=>`<li class="${norm(n)===norm(c.name)?"mk-me":""}" ${z.snip?tip(`<b>${EN(e)} respondió</b>${esc(z.snip)}`):""}><span>${i+1}</span>${esc(cut(short(n),22))}</li>`).join("")}</ol>${z.pos?"":`<div class="no">${esc(c.name)} no aparece</div>`}`:`<div class="no">Sin respuesta medida</div>`}</div>`}).join("")}</div></div>`;
  return head+`<div class="mk">${lead("La conclusión",hl,"",[[me.tot?Math.round(me.hits/me.tot*100)+"%":"—","De las respuestas te nombran",M.keys.length+" IA × "+M.prompts.length+" búsquedas"],[engLogo(best.e,32),"Donde mejor te va",best.h+" de "+best.t+" búsquedas"],[engLogo(worst.e,32),"Donde más falta",worst.h?worst.h+" de "+worst.t+" búsquedas":"todavía no te nombra"]])}
   ${cards}
   <div class="mk-g2">${panel("Ranking por IA","Tu lugar promedio en cada IA frente a tu competencia; #1 es la primera marca que nombra. Pasa el cursor para ver el detalle.",matrix)}${panel("Quién se lleva las recomendaciones","Parte de todas las menciones en las respuestas de las IA.",iaDonut(M,c))}</div>
   ${panel("Búsqueda por búsqueda","Elige una pregunta y mira qué marcas recomienda cada IA, en orden.",pod)}
   ${setup}${M.at?`<p class="hint" style="margin:0">Última medición: ${esc(fmtTs(M.at))}. Se mide sola cada 15 días.</p>`:""}</div>`};
iaBlock=function(){return ""};

/* =====================================================================
   INNOVACIÓN Y OPORTUNIDADES
   ===================================================================== */
const HZE={Corto:2,Mediano:3,Largo:4},HZL={Corto:"0 a 6 meses",Mediano:"6 a 18 meses",Largo:"más de 18 meses"};
function oppsOf(d){return (d.opportunities||[]).map((o,i)=>({...o,id:"o"+i,effort:+o.effort||HZE[o.horizon]||3,impact:+o.impact||+o.score||5,size:+o.size||0})).map(o=>({...o,q:o.impact>=6.5?(o.effort<=2.5?0:1):(o.effort<=2.5?2:3)})).sort((a,b)=>a.q-b.q||b.impact-a.impact||b.size-a.size).map((o,i)=>({...o,n:i+1}))}
const QD=[["Hazlo ya","var(--ok)"],["Apuesta grande","var(--mk-brand)"],["Si sobra tiempo","var(--info)"],["Mejor no","var(--muted)"]];
function innMatrix(L,on){const W=600,H=400,pl=46,pr=18,pt=18,pb=46,iw=W-pl-pr,ih=H-pt-pb,X=v=>pl+(v-.5)/5*iw,Y=v=>pt+(1-(v-2.5)/8)*ih,mxs=Math.max(1,...L.map(o=>o.size));
  const q=(x,y,w,h,i,ax,ay,anc)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="color-mix(in srgb,${QD[i][1]} ${i===0?14:7}%,transparent)"/><text class="ql" x="${ax}" y="${ay}" text-anchor="${anc}" style="fill:${QD[i][1]}">${QD[i][0].toUpperCase()}</text>`;
  const mx=X(2.75),my=Y(6.5);
  const b=L.map(o=>{const r=o.size?14+Math.sqrt(o.size/mxs)*22:18,cx=X(o.effort),cy=Y(o.impact);return `<g class="mk-bub ${o.id===on?"on":""}" ${sel("mkInn",o.id)} ${tip(`<b>${esc(o.market)}</b>${esc(o.sizeLabel||"Tamaño por estimar")} · esfuerzo ${o.effort}/5 · impacto ${o.impact}/10`)} role="button" aria-label="${esc(o.market)}"><circle class="b" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${QD[o.q][1]}" fill-opacity=".9" stroke="var(--panel)" stroke-width="2"/><text class="n" x="${cx.toFixed(1)}" y="${(cy+4.5).toFixed(1)}" text-anchor="middle">${o.n}</text></g>`}).join("");
  return `<svg class="mk-svg ${on?"mk-dim":""}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Matriz de impacto contra esfuerzo">
   ${q(pl,pt,mx-pl-3,my-pt-3,0,pl+12,pt+22,"start")}${q(mx+3,pt,pl+iw-mx-3,my-pt-3,1,pl+iw-12,pt+22,"end")}${q(pl,my+3,mx-pl-3,pt+ih-my-3,2,pl+12,pt+ih-12,"start")}${q(mx+3,my+3,pl+iw-mx-3,pt+ih-my-3,3,pl+iw-12,pt+ih-12,"end")}
   <text x="${pl}" y="${H-26}">Poco esfuerzo</text><text x="${pl+iw}" y="${H-26}" text-anchor="end">Mucho esfuerzo</text><text x="${pl+iw/2}" y="${H-4}" text-anchor="middle" class="tl">Esfuerzo →</text>
   <text transform="translate(16 ${pt+ih/2}) rotate(-90)" text-anchor="middle" class="tl">Impacto →</text>${b}</svg>`}
function innDetail(o,c){if(!o)return "";const qd=QD[o.q];
  return `<article class="panel mk-det mk-fade" style="--bc:${qd[1]}"><div class="mk-row"><span class="mk-tag" style="--tc:${qd[1]}"><i></i>${qd[0]}</span>${o.type?`<span class="mk-tag" style="--tc:var(--muted)">${esc(o.type)}</span>`:""}</div>
   <h3 class="mk-h3">${esc(o.market)}</h3>
   <div class="mk-meters"><div class="mk-m"><span>Tamaño al año</span><b style="font-size:18px">${esc((o.sizeLabel||"Por estimar").replace(/ al año$/,""))}</b></div><div class="mk-m"><span>Esfuerzo</span><b style="font-size:18px">${["","Muy bajo","Bajo","Medio","Alto","Muy alto"][Math.round(o.effort)]||"—"}</b><div class="mk-effort">${[1,2,3,4,5].map(i=>`<i class="${i<=o.effort?"on":""}"></i>`).join("")}</div></div><div class="mk-m"><span>Tiempo</span><b style="font-size:18px">${esc(HZL[o.horizon]||o.horizon||"—")}</b></div></div>
   <div class="mk-box"><b>Por qué ahora</b>${esc(o.whyNow||o.why||"")}</div>
   ${o.entry?`<div class="mk-box"><b>Cómo entrar</b>${esc(o.entry)}</div>`:""}
   ${o.risk?`<div class="mk-box" style="border-left:3px solid var(--warn)"><b>El riesgo</b>${esc(o.risk)}</div>`:""}
   ${o.firstStep?`<div class="mk-box do" style="--bc:var(--accent)"><b>Primer paso esta semana</b>${esc(o.firstStep)}</div>`:""}
   <div class="mk-row">${S.canWrite?`<button class="btn ink sm" data-act="innTask" data-q="${esc(o.firstStep||o.entry)}">${ic("plus")} Agregar a pendientes</button>`:""}<button class="btn sm" data-act="ask" data-q="${esc("Profundiza en esta oportunidad para "+c.name+": "+o.market+". Dame un plan de validación de 30 días.")}">Plan con Loop</button></div></article>`}
viewInnovation=function(c){const d=S.innovation,g=S.innRun,ai=S.sample&&!S.sampleOff&&S.canWrite;
  const L=d?oppsOf(d):[],good=L.filter(o=>o.q<3),shown=S.innAll?L:(good.length?good:L);
  const head=`<section class="greet"><div class="hello"><h1>Innovación y oportunidades</h1><p class="sub">Solo las oportunidades que valen la pena para ${esc(c.name)}: qué tan grandes son, cuánto esfuerzo piden, por qué ahora y el primer paso.</p></div>
   ${L.length?`<div class="kpi"><span class="lbl">Para hacer ya</span><span class="num">${L.filter(o=>o.q===0).length}<small>de ${L.length}</small></span></div>`:""}
   <button class="btn ink lg" data-act="genInn" ${ai&&!g.running?"":"disabled"}>${ic("spark")} ${d?"Buscar nuevas oportunidades":"Encontrar oportunidades"}</button></section>
   ${g.running?`<div class="thinkrow thinking">${loopSvg()} Explorando mercados y oportunidades… <button class="btn sm" data-act="stopInn">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  if(!d||!L.length)return head+emptyBox("Aún no hay oportunidades exploradas","La IA las busca a partir del perfil, las tendencias del sector y lo que no hace la competencia.");
  const on=shown.find(o=>o.id===S.mkInn)||shown[0],big=L.slice().sort((a,b)=>b.size-a.size)[0];
  return head+`<div class="mk">${lead("Tesis de crecimiento",d.thesis||"Estas son las oportunidades con mejor relación entre impacto y esfuerzo.","",[[L.filter(o=>o.q===0).length,"Para hacer ya","mucho impacto con poco esfuerzo"],...(big&&big.size?[[esc((big.sizeLabel||"").split(" al")[0]),"La más grande",big.market]]:[]),[L.filter(o=>o.horizon==="Corto").length,"Se pueden probar","en menos de 6 meses"]])}
   <div class="mk-g2">${panel("Impacto contra esfuerzo","Arriba a la izquierda está lo que conviene hacer primero. El tamaño del círculo es el tamaño de la oportunidad. Toca uno para ver el detalle.",innMatrix(shown,on&&on.id)+`<div class="mk-chips">${shown.map(o=>`<button class="mk-chip" ${sel("mkInn",o.id)} aria-pressed="${on&&on.id===o.id}"><span class="nb" style="background:${QD[o.q][1]}">${o.n}</span>${esc(o.market)}</button>`).join("")}</div>`)}${innDetail(on,c)}</div>
   <div class="mk-cards">${shown.map(o=>`<button class="mk-card ${on&&on.id===o.id?"on":""}" style="--bc:${QD[o.q][1]}" ${sel("mkInn",o.id)}><div class="top"><span class="mk-tag" style="--tc:${QD[o.q][1]}"><i></i>${QD[o.q][0]}</span><span class="hint">${esc(o.type||"")}</span></div><h4>${esc(o.market)}</h4><p style="margin:0;font-size:13.5px;line-height:1.45;color:var(--muted)">${esc(cut(o.whyNow||o.why||"",115))}</p><div class="ft"><div><b>${esc((o.sizeLabel||"—").split(" al")[0])}</b> <span>${o.sizeLabel?"al año":""}</span></div><div class="mk-effort" aria-label="Esfuerzo ${o.effort} de 5" ${tip(`<b>Esfuerzo</b>${o.effort} de 5`)}>${[1,2,3,4,5].map(i=>`<i class="${i<=o.effort?"on":""}"></i>`).join("")}</div></div></button>`).join("")}</div>
   ${L.length>good.length?`<p class="hint" style="margin:0">${S.innAll?"Mostrando todas, incluidas las que no recomendamos.":`Ocultamos ${L.length-good.length} ${L.length-good.length===1?"idea que no vale la pena":"ideas que no valen la pena"} por ahora.`} <button class="btn txt sm" data-act="innAll">${S.innAll?"Ver solo las buenas":"Ver todas"}</button></p>`:""}
   ${(d.quickWins||[]).length?panel("Victorias rápidas","Cosas que se pueden probar esta semana, sin presupuesto.",`<div class="mk-qw">${d.quickWins.map(x=>`<span>${esc(x)}</span>`).join("")}</div>`):""}
   <p class="hint" style="margin:0">Actualizado el ${esc(fmtTs(d.updatedAt))}. Los tamaños son estimaciones para decidir, no datos de mercado.</p></div>`};

/* =====================================================================
   TABLEROS OSCUROS (el mismo lenguaje de Métricas por red)
   Social listening, Visibilidad en IA y Oportunidades abren con un tablero:
   lo más importante arriba, con los logos de cada marca, red e IA.
   ===================================================================== */
const compByName=n=>{const a=norm(n||""),b=norm(short(n||""));return S.comps.find(k=>norm(k.name)===a||norm(k.short||"")===b||norm(short(k.name))===b||(b.length>3&&norm(k.name).startsWith(b)))||null};
function meAv(c,s){const u=c.logoDark||c.logoOnDark||c.logoUrl||"",f=(c.logoDark||c.logoOnDark)?"":"brightness(0) invert(1)";
  return u?`<span class="cl-lg wide wh dsh-me" style="height:${s}px;max-width:${s*3.2}px"><img src="${esc(u)}" alt="${esc(c.name)}" style="${f?"filter:"+f:""}"></span>`:`<span class="cl-lg ini" style="width:${s}px;height:${s}px;border-radius:${Math.round(s*.24)}px;font-size:${Math.round(s*.4)}px">${ini(c.name)}</span>`}
function brandAv(c,n,s,me){if(me)return meAv(c,s);const k=compByName(n);return k?compLogo(k,s,k.short||short(n)):`<span class="cl-lg ini" style="width:${s}px;height:${s}px;border-radius:${Math.round(s*.24)}px;font-size:${Math.round(s*.4)}px">${ini(n)}</span>`}
function tbRing(p,big,sub,col){const r=56,C=2*Math.PI*r,v=Math.max(0,Math.min(1,p||0));
  return `<div class="dsh-ring" style="--rc:${col||"var(--hue)"}"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="${r}" class="bg"/>${[0,.25,.5,.75].map(t=>`<line class="tk" x1="70" y1="8" x2="70" y2="14" transform="rotate(${t*360} 70 70)"/>`).join("")}${v>0?`<circle cx="70" cy="70" r="${r}" class="val" stroke-dasharray="${(C*v).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 70 70)"/>`:""}</svg><div class="dsh-rv"><b>${big}</b><span>${sub}</span></div></div>`}
function tbRows(rows){const mx=Math.max(1,...rows.map(r=>r.v||0));
  return `<div class="dsh-rows">${rows.map((r,i)=>`<div class="dsh-row ${r.me?"me":""} ${r.off?"off":""}" ${r.tip?tip(r.tip):""}>${r.av}<span class="nm">${esc(r.n)}${r.me?"<em>Tú</em>":""}</span><span class="bar"><i style="width:${r.off?0:Math.max(r.v?3:0,(r.v||0)/(r.max||mx)*100).toFixed(1)}%;--bc:${r.col||"var(--hue)"};animation-delay:${i*60}ms"></i></span><b>${r.lbl}</b></div>`).join("")}</div>`}
const tbPts=L=>`<ul class="dsh-pts">${L.filter(Boolean).map(x=>`<li><span>${x}</span></li>`).join("")}</ul>`;
const tbHero=o=>`<section class="dsh mk-fade" style="--hue:${o.hue||"#ff7a1a"}"><div class="dsh-h"><div><span class="dsh-kick">${o.kicker}</span><h2>${o.title}</h2>${o.sub?`<p>${o.sub}</p>`:""}</div>${o.side||""}</div><div class="dsh-g"><div class="dsh-l">${o.left}</div><div class="dsh-r">${o.right}</div></div>${o.foot?`<div class="dsh-f">${o.foot}</div>`:""}</section>`;
window.MK_UI={tbHero,tbRing};/* los usa vistas/paises.js */
const pct=(a,b)=>b?Math.round(a/b*100):0;

/* ---------- Social listening ---------- */
function escHero(c){const x=escCtx(c);if(!x)return "";const rows=escRows(x,c),tot=rows.reduce((a,r)=>a+r.l.length,0),me=rows[0];
  if(!tot)return "";
  const byNet={};x.r30.forEach(m=>{const n=dxNetOf(m.canal);byNet[n]=(byNet[n]||0)+1});const nets=Object.entries(byNet).sort((a,b)=>b[1]-a[1]);
  const nsr=escNsr(me.l),risk=x.r30.filter(m=>m.c&&m.c.riesgo==="alto").length,prev=x.antes.filter(m=>m.origen!=="propio").length,dl=me.l.length-prev;
  const top=rows.slice().sort((a,b)=>b.l.length-a.l.length)[0];
  const right=tbRows(rows.map(r=>({av:brandAv(c,r.n,26,r.me),n:r.me?c.name:short(r.n),v:r.l.length,max:tot,me:r.me,col:r.me?"var(--hue)":"#8fa3c7",lbl:`${pct(r.l.length,tot)}%`,tip:`<b>${esc(short(r.n))}</b>${r.l.length} menciones en 30 días · tono neto ${escNsr(r.l)==null?"sin dato":(escNsr(r.l)>0?"+":"")+escNsr(r.l)}`})));
  return tbHero({hue:"#7c6cff",kicker:"Social listening · últimos 30 días",title:top.me?`${esc(c.name)} es la marca de la que más se habla`:`De ${esc(short(top.n))} se habla más que de ${esc(c.name)}`,
    left:tbRing(pct(me.l.length,tot)/100,`${pct(me.l.length,tot)}%`,`de las menciones entre<br>tú y ${rows.length-1} competidores`)+tbPts([
      `<b>${me.l.length}</b> menciones de ${esc(c.name)}${prev?` <span class="${dl>=0?"up":"dn"}">${dl>=0?"▲ +":"▼ "}${dl}</span> contra el mes anterior`:""}`,
      nsr!=null?`Tono neto <b class="${nsr>20?"up":nsr<0?"dn":""}">${nsr>0?"+":""}${nsr}</b>: ${nsr>20?"hablan bien de ti":nsr<0?"hay más críticas que elogios":"opiniones mezcladas"}`:"",
      risk?`<b class="dn">${risk}</b> ${risk===1?"mención puede volverse crisis":"menciones pueden volverse crisis"}`:"Ninguna mención con riesgo alto"]),
    right:`<span class="dsh-cap">Cuánto se habla de cada marca</span>${right}`,
    foot:nets.length?`<span class="dsh-cap">Dónde se habla</span><div class="dsh-nets">${nets.map(([n,v])=>`<span>${netLogo(n,24)}<b>${v}</b><em>${esc(n)}</em></span>`).join("")}</div>`:""})}
const _oEsc2=viewEscucha;
viewEscucha=function(c){const h=_oEsc2(c);if(escGate(c,"Social listening","listen"))return h;const hero=escHero(c);if(!hero)return h;
  const i=h.indexOf("</section>");return i<0?hero+h:h.slice(0,i+10)+hero+h.slice(i+10)};

/* ---------- Visibilidad en IA ---------- */
/* Lu (22 dic): siempre salen las 4 IA; si a una le falta medición se ve «Midiendo», y el motivo solo lo ve la directora */
function iaHero(c,M){const me=M.brands.find(b=>b.me)||{hits:0,tot:0,by:{}};const EN=e=>(ENG[e]||{n:e}).n,adm=typeof ofAdm==="function"&&ofAdm();
  const keys=[...new Set([...EKEYS,...M.keys])].filter(e=>ENG[e]);
  const rows=keys.map(e=>{const z=me.by[e]||{h:0,t:0},off=!M.keys.includes(e);
    return {av:engLogo(e,26),n:EN(e),v:z.h,max:z.t||1,off,col:"var(--hue)",lbl:off?"Midiendo…":`${z.h} de ${z.t}`,tip:off?`<b>${EN(e)}</b>${adm?"Solo lo ves tú: a esta IA le falta la medición de este país; Brandloop la mide en la próxima vuelta.":"Brandloop la está midiendo"}`:`<b>${EN(e)}</b>Te nombra en ${z.h} de ${z.t} búsquedas${z.best?" · mejor lugar #"+z.best:""}`}});
  const offs=adm?rows.filter(r=>r.off).map(r=>r.n):[],riv=M.brands.filter(b=>!b.me&&b.hits).slice(0,6),lead=riv[0];
  const p=me.tot?me.hits/me.tot:0;
  return tbHero({hue:"#2fb8ff",kicker:`Visibilidad en IA · ${esc(geoCtry(c)||"")}`,title:me.hits?`Las IA nombran a ${esc(c.name)} en ${me.hits} de ${me.tot} respuestas`:`Las IA todavía no nombran a ${esc(c.name)}`,
    left:tbRing(p,`${Math.round(p*100)}%`,"de las respuestas<br>te nombran")+tbPts([
      lead?`${brandAv(c,lead.n,22)} <span>Más nombrada: <b>${esc(short(lead.n))}</b>, en ${lead.hits} de ${lead.tot}</span>`:"",
      offs.length?`Solo lo ves tú: <b class="dn">${esc(offs.join(" y "))}</b> ${offs.length>1?"están":"está"} por medirse en este país`:"",
      M.at?`Medido el ${esc(fmtTs(M.at))}`:""]),
    right:`<span class="dsh-cap">Cuántas veces te nombra cada IA</span>${tbRows(rows)}`,
    foot:riv.length?`<span class="dsh-cap">Marcas que las IA recomiendan en tu lugar</span><div class="dsh-brands">${riv.map(b=>`<span ${tip(`<b>${esc(short(b.n))}</b>Aparece en ${b.hits} de ${b.tot} respuestas`)}>${brandAv(c,b.n,26)}<em>${esc(short(b.n))}</em><b>${b.hits}</b></span>`).join("")}</div>`:""})}
const _oGeo2=viewGeo;
viewGeo=function(c){let h=_oGeo2(c);if(!geoCtry(c))return h;const M=iaModel(c);if(!M.keys.length||!M.prompts.length)return h;
  const a=h.indexOf('<section class="mk-lead'),b=a<0?-1:h.indexOf("</section>",a);
  if(a>=0&&b>0)h=h.slice(0,a)+iaHero(c,M)+h.slice(b+10);
  return h.replace('<div class="mk">','<div class="mk dshk">')};

/* ---------- Oportunidades: ideas a partir de tendencias + oportunidades de negocio ---------- */
const TK={sector:["Mercado","#ffb347"],social:["Redes","#7c6cff"]};
function trendIdeas(c){const L=(S.trends||[]).filter(t=>t&&t.idea);if(!L.length)return "";
  return `<section class="dsh-ideas mk-fade"><div class="dsh-ih"><h2>Ideas para ${esc(c.name)} a partir de lo que pasa en el mercado</h2><p>Cada tendencia trae qué hacer con ella. Toca «Armarla» y Loopi la convierte en pieza para la parrilla.</p></div>
   <div class="dsh-ig">${L.map(t=>{const k=TK[t.kind]||TK.sector,u=String(t.url||"");return `<article class="dsh-idea" style="--ic:${k[1]}"><div class="dsh-it"><span class="dsh-tag">${k[0]}</span>${t.platform&&NETS.includes(t.platform)?netLogo(t.platform,22):""}${u?`<a class="cl-link" href="${esc(u)}" target="_blank" rel="noopener">Ver fuente<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`:""}</div>
     <h3>${esc(t.title)}</h3>${t.why?`<p class="why">${esc(cut(t.why,170))}</p>`:""}<div class="dsh-do"><b>Qué hacer</b><span>${esc(t.idea)}</span></div>
     <button class="btn sm" data-act="ask" data-q="${esc("Arma esta idea para "+c.name+" como pieza de la parrilla, con texto y diseño: "+t.idea)}">${ic("spark")} Armarla</button></article>`}).join("")}</div></section>`}
const _oInn2=viewInnovation;
viewInnovation=function(c){const d=S.innovation,L=d?oppsOf(d):[],T=(S.trends||[]).filter(t=>t&&t.idea);
  let h=_oInn2(c);const now=L.filter(o=>o.q===0);
  const hero=(L.length||T.length)?tbHero({hue:"#3ddc84",kicker:"Oportunidades e ideas",title:d&&d.thesis?esc(cut(d.thesis,140)):`${T.length} ideas para ${esc(c.name)} salidas de lo que pasa en el mercado`,
    left:tbRing(L.length?now.length/L.length:(T.length?1:0),`${now.length+T.length}`,"ideas listas<br>para usar")+tbPts([T.length?`<b>${T.length}</b> ideas a partir de tendencias del mercado y de redes`:"",L.length?`<b>${now.length}</b> de ${L.length} oportunidades de negocio son para hacer ya`:"Todavía no hay oportunidades de negocio exploradas"]),
    right:`<span class="dsh-cap">Las primeras que haría</span><ol class="dsh-top">${[...T.slice(0,3).map(t=>[TK[t.kind]||TK.sector,t.idea]),...now.slice(0,2).map(o=>[["Negocio","#3ddc84"],o.market+(o.firstStep?": "+o.firstStep.charAt(0).toLowerCase()+o.firstStep.slice(1):"")])].slice(0,4).map(([k,x])=>`<li style="--ic:${k[1]}"><span class="dsh-tag">${k[0]}</span><span>${esc(cut(x,150))}</span></li>`).join("")}</ol>`}):"";
  const head=h.indexOf("</section>");const lead0=h.indexOf('<section class="mk-lead');
  if(lead0>=0){const e=h.indexOf("</section>",lead0);h=h.slice(0,lead0)+h.slice(e+10)}
  const ideas=trendIdeas(c);
  if(head<0)return hero+ideas+h;
  const top=h.slice(0,head+10),rest=h.slice(head+10).replace('<div class="mk">','<div class="mk dshk">');
  return top+hero+ideas+(L.length?`<h2 class="dsh-sec">Oportunidades de negocio</h2>`:"")+rest};

document.head.insertAdjacentHTML("beforeend",`<style id="dsh-css">
.dsh{--ck:#07090d;position:relative;isolation:isolate;overflow:hidden;border-radius:28px;background:var(--ck);color:#eef0f4;padding:26px 28px;display:flex;flex-direction:column;gap:22px;box-shadow:0 24px 60px rgba(0,0,0,.22);border:1px solid color-mix(in srgb,var(--hue) 26%,transparent)}
.dsh::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(60% 80% at 100% 0%,color-mix(in srgb,var(--hue) 30%,transparent),transparent 70%),radial-gradient(40% 60% at 0% 100%,color-mix(in srgb,var(--hue) 14%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/26px 100%}
.dsh-h{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}
.dsh-kick{font-size:12.5px;font-weight:600;color:color-mix(in srgb,var(--hue) 70%,#fff)}
.dsh h2{margin:6px 0 0;font:700 clamp(22px,2.4vw,30px)/1.15 var(--display);letter-spacing:-.01em;color:#fff;max-width:30ch}
.dsh-h p{margin:8px 0 0;color:#aab1bd;font-size:14.5px;max-width:60ch}
.dsh-g{display:grid;grid-template-columns:minmax(240px,320px) minmax(0,1fr);gap:28px;align-items:start}
.dsh-l{display:flex;flex-direction:column;gap:18px;align-items:flex-start}
.dsh-r{display:flex;flex-direction:column;gap:10px;min-width:0}
.dsh-cap{font-size:12.5px;color:#8d94a1;font-weight:600}
.dsh-ring{position:relative;width:180px;align-self:center}
.dsh-ring svg{width:100%;height:auto;display:block;overflow:visible}
.dsh-ring .bg{fill:none;stroke:rgba(255,255,255,.08);stroke-width:12}
.dsh-ring .tk{stroke:rgba(255,255,255,.25);stroke-width:1.5}
.dsh-ring .val{fill:none;stroke:var(--rc);stroke-width:12;stroke-linecap:round;filter:drop-shadow(0 0 8px var(--rc));animation:tbring 1200ms 150ms cubic-bezier(.23,1,.32,1) both}
@keyframes tbring{from{stroke-dasharray:0 400}}
.dsh-rv{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:2px}
.dsh-rv b{font:700 40px/1 var(--display);color:#fff;letter-spacing:-.02em;text-shadow:0 0 24px color-mix(in srgb,var(--hue) 55%,transparent);font-variant-numeric:tabular-nums}
.dsh-rv span{font-size:12px;color:#8d94a1;line-height:1.3}
.dsh-pts{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;width:100%}
.dsh-pts li{display:flex;align-items:center;gap:10px;font-size:14px;line-height:1.4;color:#c9ced6;padding-left:14px;position:relative}
.dsh-pts li::before{content:"";position:absolute;left:0;top:.55em;width:6px;height:6px;border-radius:50%;background:var(--hue);box-shadow:0 0 8px var(--hue)}
.dsh-pts b{color:#fff}.dsh .up{color:#3ddc84}.dsh .dn{color:#ff6b6b}
.dsh-rows{display:flex;flex-direction:column;gap:8px}
.dsh-row{display:grid;grid-template-columns:auto minmax(80px,180px) minmax(0,1fr) auto;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.05);transition:background 200ms}
.dsh-row:hover{background:rgba(255,255,255,.07)}
.dsh-row.me{background:color-mix(in srgb,var(--hue) 14%,transparent);border-color:color-mix(in srgb,var(--hue) 40%,transparent)}
.dsh-row .nm{font-size:14px;font-weight:600;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dsh-row .nm em{font-style:normal;font-size:11px;margin-left:6px;padding:1px 6px;border-radius:999px;background:var(--hue);color:#07090d}
.dsh-row .bar{height:8px;border-radius:999px;background:rgba(255,255,255,.06);overflow:hidden}
.dsh-row .bar i{display:block;height:100%;border-radius:999px;background:var(--bc);box-shadow:0 0 12px var(--bc);transform-origin:left;animation:tbbar 900ms cubic-bezier(.23,1,.32,1) both}
@keyframes tbbar{from{transform:scaleX(0)}}
.dsh-row b{font-variant-numeric:tabular-nums;color:#fff;font-size:14px;min-width:44px;text-align:right}
.dsh-row.off b{color:#ff6b6b;font-weight:600;font-size:12.5px}.dsh-row.off .nm{color:#8d94a1}
/* Lu, 22 dic: «todos los logos deben de ser sin fondo». En el tablero oscuro, sin caja: el logo va en blanco para que se lea */
.dsh .cl-lg.wide,.dsh .cl-lg.wide.wh,.dsh .cl-lg.img{background:transparent!important;padding:0!important;box-shadow:none!important}.dsh .cl-lg.wide img{filter:brightness(0) invert(1)!important;opacity:.93}
.dsh .cl-lg.ini{background:rgba(255,255,255,.1);color:#fff}
.dsh .cl-lg.dsh-me{background:transparent;padding:0}
.dsh .mk-lg{flex:none;display:inline-grid;place-items:center;overflow:hidden;border-radius:8px}.dsh .mk-lg svg{width:100%;height:100%;display:block}
.dsh-pts li>span{display:inline}.dsh-pts li>span .cl-lg{vertical-align:middle;margin-right:6px}
.dsh-f{display:flex;flex-direction:column;gap:10px;padding-top:18px;border-top:1px solid rgba(255,255,255,.08)}
.dsh-nets,.dsh-brands{display:flex;flex-wrap:wrap;gap:10px}
.dsh-nets>span,.dsh-brands>span{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07)}
.dsh-nets>span>b,.dsh-brands>span>b{color:#fff;font-variant-numeric:tabular-nums}.dsh-nets>span>em,.dsh-brands>span>em{font-style:normal;color:#8d94a1;font-size:12.5px}
.dsh-top{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;counter-reset:t}
.dsh-top li{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:start;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06);font-size:14px;line-height:1.45;color:#dfe3ea}
.dsh-tag{display:inline-block;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;color:var(--ic,#fff);background:color-mix(in srgb,var(--ic,#fff) 16%,transparent);white-space:nowrap}
.dsh-sec{margin:8px 0 0;font:700 22px/1.2 var(--display)}
.dsh-ideas{display:flex;flex-direction:column;gap:14px}
.dsh-ih h2{margin:0;font:700 22px/1.2 var(--display)}.dsh-ih p{margin:6px 0 0;color:var(--muted);font-size:14px}
.dsh-ig{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:14px}
.dsh-idea{--ck:#0b0e14;position:relative;isolation:isolate;overflow:hidden;display:flex;flex-direction:column;gap:10px;padding:18px;border-radius:22px;background:var(--ck);color:#e8ebf0;border:1px solid rgba(255,255,255,.07)}
.dsh-idea::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(70% 60% at 100% 0%,color-mix(in srgb,var(--ic) 22%,transparent),transparent 70%)}
.dsh-it{display:flex;align-items:center;gap:8px}.dsh-it .cl-link{margin-left:auto;color:color-mix(in srgb,var(--ic) 70%,#fff)}
.dsh-idea h3{margin:0;font:700 16.5px/1.3 var(--display);color:#fff}
.dsh-idea .why{margin:0;font-size:13px;color:#9aa1ad;line-height:1.45}
.dsh-do{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);font-size:14px;line-height:1.45}.dsh-do b{font-size:12px;color:color-mix(in srgb,var(--ic) 70%,#fff)}
.dsh-idea .btn{align-self:flex-start;background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.12)}
.dshk>*:not(.mk-more):not(.hint){--panel:#0b0e14;--fg:#eef0f4;--muted:#8d94a1;--line:rgba(255,255,255,.09);--mk-grid:rgba(255,255,255,.08)}
.dshk>*:not(.mk-more):not(.hint) .panel,.dshk>.panel,.dshk .mk-ec,.dshk .mk-card{background:radial-gradient(70% 60% at 100% 0%,rgba(47,184,255,.10),transparent 70%),linear-gradient(rgba(255,255,255,.022) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.022) 1px,transparent 1px) 0 0/26px 100%,#0b0e14;color:#eef0f4;border-color:rgba(255,255,255,.07)}
.dshk h2,.dshk h3,.dshk h4{color:#fff}
@media(max-width:860px){.dsh-g{grid-template-columns:1fr}.dsh-row{grid-template-columns:auto minmax(0,1fr) auto}.dsh-row .bar{grid-column:1/-1;order:3}}
@media(prefers-reduced-motion:reduce){.dsh-ring .val,.dsh-row .bar i{animation:none}}
</style>`);
/* =====================================================================
   REVISIÓN DEL 22 DE DICIEMBRE (Lu): Tendencias por país y sin datos inventados,
   Visibilidad en IA separada por IA con su pantalla de carga, Oportunidades en bloques.
   ===================================================================== */
const mkFirst=c=>ctryList(c)[0]||"Guatemala";
const mkOfCtry=(c,t)=>{const a=ctryAct(c);return a==="all"||normC(t.country||t.market||mkFirst(c))===normC(a)};
const mkTrAll=c=>(S.trends||[]).filter(t=>t&&!t.retired&&mkOfCtry(c,t));
const mkFav=u=>{const d=domOf(u);return d?`<img class="tr-fav" src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&amp;sz=64" alt="" loading="lazy">`:""};
const mkSrcName=t=>{const d=domOf(t.url);return t.source||d||"Fuente"};
const mkArrow=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/* ---------- Tendencias ---------- */
viewTrends=function(c){const tab=S.trendTab==="social"?"social":"sector",ca=ctryAct(c),pais=ca==="all"?ctryList(c).join(", ")||mkFirst(c):ca;
  const all=mkTrAll(c),L=all.filter(t=>(t.kind||"sector")===tab).sort((a,b)=>((+b.force||0)-(+a.force||0))||((a.order||0)-(b.order||0)));
  /* con métricas reales (fuerza, impacto) se puede usar el mapa de siempre, solo con las de este país */
  const met=tab==="sector"&&L.length>1&&L.every(t=>t.force!=null&&t.impact!=null);
  const up=L.length?Math.max(...L.map(t=>t.updatedAt||0)):0,hue=tab==="social"?"#7c6cff":"#ffb347";
  const tabs=`<div class="mk-tabs" role="tablist" aria-label="Tipo de tendencia">${[["sector","Del mercado"],["social","En redes"]].map(([k,l])=>`<button role="tab" data-act="view" data-v="trends:${k}" aria-selected="${tab===k}">${l} · ${all.filter(t=>(t.kind||"sector")===k).length}</button>`).join("")}</div>`;
  const head=`<section class="greet"><div class="hello"><h1>${tab==="social"?"Tendencias en redes":"Tendencias del mercado"}</h1><p class="sub">Lo que se mueve en ${esc(pais)} y qué hacer con cada cosa${up?" · actualizado el "+esc(fmtTs(up)):""} · se renueva cada semana</p></div></section>`;
  if(!L.length){const otros=(S.trends||[]).filter(t=>t&&!t.retired&&(t.kind||"sector")===tab).length;
    return head+`<div class="mk">${tabs}${emptyBox(ca==="all"?"Aún no hay tendencias para "+c.name:"Aún no hay tendencias de "+ca,otros?"La investigación de cada semana ya revisa cada país por separado; las de "+ca+" llegan en la próxima.":"La investigación semanal las agrega aquí automáticamente.")}</div>`}
  const nSrc=new Set(L.map(t=>domOf(t.url)||t.source).filter(Boolean)).size,ideas=L.filter(t=>t.idea);
  const plats={};if(tab==="social")L.forEach(t=>{if(t.platform)plats[t.platform]=(plats[t.platform]||0)+1});
  const hero=tbHero({hue,kicker:`${tab==="social"?"Tendencias en redes":"Tendencias del mercado"} · ${esc(pais)}`,title:`${L.length} ${L.length===1?"cosa se mueve":"cosas se mueven"} ${tab==="social"?"en las redes de tu nicho":"en tu sector"} esta semana`,
    left:tbRing(ideas.length/L.length,`${L.length}`,`tendencias con<br>fuente real`,hue)+tbPts([`<b>${nSrc}</b> ${nSrc===1?"fuente revisada":"fuentes revisadas"}`,ideas.length?`<b>${ideas.length}</b> ${ideas.length===1?"trae":"traen"} una idea lista para ${esc(c.name)}`:"",Object.keys(plats).length?`Redes: ${Object.entries(plats).map(([k,v])=>`<b>${esc(k)}</b> ${v}`).join(" · ")}`:""]),
    right:ideas.length?`<span class="dsh-cap">Lo primero que haría</span><ol class="dsh-top">${ideas.slice(0,3).map((t,i)=>`<li style="--ic:${hue}"><span class="dsh-tag">${i+1}</span><span>${esc(cut(t.idea,150))}</span></li>`).join("")}</ol>`:`<span class="dsh-cap">Lo que encontramos</span><ol class="dsh-top">${L.slice(0,3).map((t,i)=>`<li style="--ic:${hue}"><span class="dsh-tag">${i+1}</span><span>${esc(cut(t.title,150))}</span></li>`).join("")}</ol>`});
  const card=t=>`<article class="tr-card mk-fade"><header class="tr-h">${mkFav(t.url)}<span class="tr-src">${esc(cut(mkSrcName(t),40))}</span>${t.platform&&NETS.includes(t.platform)?netLogo(t.platform,22):""}${ca==="all"&&t.country?`<span class="tr-ct">${esc(t.country)}</span>`:""}</header>
    <h3>${esc(t.title)}</h3>${t.force!=null&&t.impact!=null?`<div class="tr-met"><span><b>${+t.force}</b> fuerza</span><span><b>${+t.impact}/10</b> impacto</span>${t.velocity!=null?`<span class="${+t.velocity>=0?"mk-up":"mk-dn"}"><b>${+t.velocity>=0?"+":""}${+t.velocity} %</b> al año</span>`:""}</div>`:""}${t.summary?`<p class="tr-sum">${esc(cut(t.summary,190))}</p>`:""}
    ${t.why?`<div class="tr-b"><b>Por qué importa</b><span>${esc(cut(t.why,220))}</span></div>`:""}${t.idea?`<div class="tr-b do"><b>Qué hacer</b><span>${esc(cut(t.idea,220))}</span></div>`:""}
    <footer class="tr-f">${/^https:\/\//.test(String(t.url||""))?`<a class="cl-link" href="${esc(t.url)}" target="_blank" rel="noopener">Ver fuente${mkArrow}</a>`:"<span></span>"}<div class="mk-row"><button class="btn ink sm" data-act="trendPost" data-id="${esc(t.id)}" ${S.sample&&!S.sampleOff&&S.canWrite?"":"disabled"}>${ic("spark")} Crear post</button><button class="btn sm" data-act="ask" data-q="${esc("¿Cómo puede aprovechar "+c.name+" esta tendencia: "+t.title+"? Dame 3 acciones concretas.")}">Preguntar a Loop</button></div></footer></article>`;
  const tags=c.trendTags||{},tl=[...(tags.es||[]),...(tags.en||[])];
  return head+`<div class="mk tr-wrap">${tabs}${hero}<section class="mk-blk"><div class="mk-bh"><h2>${tab==="social"?"Lo que se publica en tu nicho":"Lo que pasa en tu sector"}</h2><p>Cada una con su fuente, por qué te importa y qué hacer.</p></div><div class="tr-grid">${L.map(card).join("")}</div></section>
   ${met?`<details class="mk-more"><summary>Ver todas en el mapa de tendencias</summary><div class="mk">${panel("Mapa de tendencias","Arriba a la derecha está lo urgente. El tamaño del círculo es la fuerza de la tendencia.",trendRadar(trendsOf().filter(x=>L.some(y=>y.id===x.id)),""))}</div></details>`:""}
   ${tab==="social"&&tl.length?`<section class="mk-blk"><div class="mk-bh"><h2>Hashtags del nicho</h2><p>Los agentes los usan al escribir la parrilla.</p></div><div class="tr-tags">${tl.map(x=>`<span>${esc(x)}</span>`).join("")}</div></section>`:""}</div>`};

/* ---------- Visibilidad en IA ---------- */
function iaIntro(c){const T=S.iaIntro||(S.iaIntro={}),now=Date.now();if(T[c.id]&&now-T[c.id]<60000)return;T[c.id]=now;
  if(typeof blLupaOv!=="function")return;
  const src=EKEYS.filter(k=>ENG[k]).map(k=>({t:ENG[k].n,h:ENG[k].s}));
  setTimeout(()=>blLupaOv(c,`Preguntando a las IA por ${c.name}`,1800,{src,dec:["Recomendaciones","Comparativas","Rankings","Reseñas","Alternativas","Opiniones","Mejores marcas","Respuestas","Citas","Precios"],verb:"Preguntando a",sub:"ChatGPT, Claude, Gemini y Perplexity: a quién recomiendan cuando alguien busca lo que vendes"}),0)}
const iaEngSt=k=>{const E=(S.iaS&&S.iaS.engines)||{};const raw=Object.entries(E).find(([x])=>engKey(x)===k);return raw?raw[1]:null};
const _mkGeo3=viewGeo;
/* Lu (22 dic): «esa no es la interfaz que habíamos creado». Vuelve el tablero con la lupa: al entrar, la lupa recorre
   ChatGPT, Claude, Gemini y Perplexity; abajo, el resumen, las 4 IA, el ranking y búsqueda por búsqueda. Sin pestañas. */
viewGeo=function(c){if(geoCtry(c)&&!xpAct(c))iaIntro(c);return _mkGeo3(c)};
function iaPending(c,prompts){if(xpAct(c)&&window.xpIa)return xpIa(c,prompts);const src=EKEYS.filter(k=>ENG[k]).map(k=>({t:ENG[k].n,h:ENG[k].s})),pais=geoCtry(c);
  const cap=`Preguntando a ChatGPT, Claude, Gemini y Perplexity por ${c.name} en ${pais}`;
  return `<section class="ia-pend mk-fade"><div class="ia-pend-l">${lupaLoader(c,cap,{src,dec:["Recomendaciones","Comparativas","Rankings","Reseñas","Alternativas","Opiniones","Mejores marcas","Respuestas","Citas","Precios"],verb:"Preguntando a"})}</div>
   <div class="ia-pend-r"><span class="dsh-cap">Visibilidad en IA · ${esc(pais)}</span><h2>Brandloop está midiendo a ${esc(c.name)} en ${esc(pais)}</h2><p>Les hace a las cuatro IA las preguntas que haría tu cliente y anota a quién recomiendan. Los resultados aparecen aquí solos en cuanto terminen.</p>
   <div class="ia-pend-e">${EKEYS.filter(k=>ENG[k]).map(k=>`<span>${engLogo(k,30)}<b>${esc(ENG[k].n)}</b></span>`).join("")}</div>
   ${prompts.length?`<span class="dsh-cap">Lo que se les pregunta</span><ol class="ia-pend-q">${prompts.slice(0,6).map(q=>`<li>${esc(q)}</li>`).join("")}</ol>`:""}</div></section>`}

/* ---------- Visibilidad en IA con el pin de Lu «Create Orbit carousel animation» (22 dic, 8:46 AM, rehecho) ----------
   Copia del pin, escena por escena:
   1) Fondo gris claro; barra de pregunta blanca al centro con «+» gris y botón redondo de flecha (gris vacío, negro al escribir).
   2) Se escribe la pregunta y salen etiquetas azules pequeñas encima de la barra, a la izquierda.
   3) Al enviar, la barra se inclina, la flecha se pone azul y salen FOTOS (no tarjetas con texto) de detrás de la barra
      que quedan girando en órbita alrededor, unas delante y otras detrás de la barra.
   4) Luego, una cuadrícula de líneas finas: en la celda del centro una foto a sangre con el nombre de la IA en blanco;
      la foto se va y queda el nombre en negro; abajo «Try ChatGPT now».
   Aquí: la pregunta es la que de verdad se les hace a las IA, las etiquetas son las 4 IA, las fotos son las publicaciones
   reales de la marca, y la celda del centro dice qué responde la IA elegida. Nada de tarjetas con iniciales. */
const iaoPick=M=>{const k=[...new Set([...EKEYS,...M.keys])].filter(e=>ENG[e]);const p=S.iaPick;return k.includes(p)?p:(M.keys[0]||k[0])};
const IAIMG={};
function iaoImgs(c){const id=c&&c.id;if(!id)return [];
  if(!(id in IAIMG)){IAIMG[id]=null;try{fetch("data/redes/"+encodeURIComponent(id)+".json",{cache:"no-cache"}).then(r=>r.ok?r.json():null).then(j=>{
      IAIMG[id]=j&&Array.isArray(j.posts)?j.posts.filter(p=>p&&p.img).map(p=>"data/redes/"+id+"/"+p.img):[];
      if(IAIMG[id].length&&S.cid===id&&S.view==="geo")render()}).catch(()=>{IAIMG[id]=[]})}catch(e){IAIMG[id]=[]}}
  let sp=[];try{sp=typeof window.blSpin==="function"?window.blSpin().map(x=>x.img).filter(u=>typeof u==="string"&&/^(https?:|data:image|blob:|[\w./-]+\.(png|jpe?g|webp|gif|svg))/i.test(u)):[]}catch(e){sp=[]}
  return [...new Set([...(IAIMG[id]||[]),...sp])].slice(0,14)}
/* ---------- Visibilidad en IA con el pin de Lu «BUILD MODE» (22 dic, 10:19 AM) ----------
   Copia del pin: cielo azul con nubes, pasto con flores abajo; arriba un texto chico, un título grande amarillo
   con letra de serifa y otro texto chico a la derecha; al centro un poste gris con cuatro letreros plateados
   alternados (izquierda, derecha, izquierda, derecha), cada uno con una pantalla negra de puntos LED que muestra
   un ícono encendido. Aquí cada pantalla se enciende, una por una, con el logo de cada IA que medimos
   (ChatGPT, Claude, Perplexity y Gemini) dibujado en puntos LED. Sin fotos girando.
   Abajo, la cuadrícula va rotando entre las cuatro IA con sus datos reales; la que no tiene medición lo dice. */
const IPL_K=["chatgpt","claude","perplexity","gemini"];
const IPL_C={chatgpt:"#f2fff9",claude:"#ff8a5c",perplexity:"#2fd6ea",gemini:"#4f9bff"};
const IPL_G={chatgpt:"#19c37d",claude:"#ff6a2b",perplexity:"#1fc3d8",gemini:"#3d7dff"};
function iplGlyph(e,cls){const s=(ENG[e]||{}).s||"";const m=s.match(/<g transform[\s\S]*<\/g>/);let g=m?m[0]:"";
  if(e==="chatgpt")g=g.replace('fill="#fff"',`fill="${IPL_C.chatgpt}"`);
  if(e==="claude")g=g.replace('fill="#D97757"',`fill="${IPL_C.claude}"`);
  if(e==="perplexity")g=g.replace('fill="#22B8CD"',`fill="${IPL_C.perplexity}"`);
  return `<svg class="${cls}" viewBox="3.7 3.7 16.6 16.6" aria-hidden="true">${g}</svg>`}
function iplLed(e){return `<span class="ipl-scr" style="--gl:${IPL_G[e]||"#fff"}"><span class="ipl-off"></span>${iplGlyph(e,"ipl-glow")}${iplGlyph(e,"ipl-dot")}<span class="ipl-scan"></span></span>`}
function iaoStage(c,M,pk){const seen=(S.iaoSeen||(S.iaoSeen={}))[c.id];S.iaoSeen[c.id]=1;
  const keys=[...new Set([...EKEYS,...M.keys])].filter(e=>ENG[e]);
  const qs=M.prompts.length?M.prompts:geoP(c);
  return `<section class="ipn ${seen?"seen":""}" data-iao='${esc(JSON.stringify(qs.slice(0,12)))}'>
   <span class="ipn-k">Cómo apareces en la IA · ${esc(geoCtry(c))}</span>
   <div class="ipn-st">
    <div class="ipn-pw"><div class="ipn-ch" role="group" aria-label="Elige una IA">${keys.map((e,i)=>`<button class="ipn-tag ${e===pk?"on":""}" style="--d:${i*180}ms" ${sel("iaPick",e)} aria-pressed="${e===pk}">${esc(ENG[e].n)}<svg viewBox="0 0 12 12" aria-hidden="true">${M.keys.includes(e)?`<path d="M3 6.3 5.1 8.4 9 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`:`<circle cx="6" cy="6" r="3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="11 8"><animateTransform attributeName="transform" type="rotate" from="0 6 6" to="360 6 6" dur="1.2s" repeatCount="indefinite"/></circle>`}</svg></button>`).join("")}</div>
     <div class="ipn-bar"><span class="pls" aria-hidden="true"></span><span class="tx" data-iao-q>${seen?esc(qs[0]||""):""}</span><span class="go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div></div></div></section>`}
/* resultados: el poste del pin «BUILD MODE» en tamaño de componente; cada letrero se enciende con su IA y al lado
   salen el ranking y los datos reales de la IA encendida; rota entre las cuatro y un toque la deja fija */
function iaoGrid(c,M,pk){const me=M.brands.find(b=>b.me)||{hits:0,tot:0,by:{}},adm=typeof ofAdm==="function"&&ofAdm(),pais=geoCtry(c);
  const one=(e,qi)=>{const z=me.by[e]||{h:0,t:0,best:0},on=M.keys.includes(e);
    const top=on?M.brands.map(b=>({b,h:(b.by[e]||{}).h||0,avg:(b.by[e]||{}).avg||0})).filter(x=>x.h).sort((a,b)=>b.h-a.h||(a.avg||9)-(b.avg||9)):[];
    const top5=top.slice(0,5);if(top.length>5&&!top5.some(x=>x.b.me)){const mi=top.findIndex(x=>x.b.me);if(mi>=0)top5.push({...top[mi],n:mi+1})}
    const res=on?(z.h?`Te nombra en <b>${z.h}</b> de ${z.t} búsquedas${z.best?` · mejor lugar <b>#${z.best}</b>`:""}`:`Todavía no te nombra en ninguna de las ${z.t||M.prompts.length} búsquedas`):`Aún no hay medición de ${esc(ENG[e].n)} en ${esc(pais)}. Cuando la haya, aquí verás a quién recomienda.`;
    const why=!on&&adm?tip(`<b>${esc(ENG[e].n)}</b>Solo lo ves tú: a esta IA le falta la medición de este país.`):"";
    const mx=Math.max(1,...top5.map(x=>x.h));
    return `<div class="ipr-r ${e===pk?"cur":""}" data-ipr-k="${e}" style="--ec:${IPL_G[e]}" ${why}>
      <div class="ipr-h"><span class="ipr-lg">${engLogo(e,34)}</span><div><b>${esc(ENG[e].n)}</b><span>${res}</span></div></div>
      ${top5.length?`<ol class="ipr-top">${top5.map((x,i)=>`<li class="${x.b.me?"me":""}"><span class="n">${x.n||i+1}</span><span class="nm">${esc(cut(short(x.b.n),26))}</span><span class="bar"><i style="width:${Math.round(x.h/mx*100)}%"></i></span><em>${x.h} de ${x.b.by[e].t}</em></li>`).join("")}</ol>`:`<p class="ipr-empty">${on?"Ninguna marca de tu competencia aparece todavía en sus respuestas.":"Sin ranking hasta que se mida."}</p>`}
      ${M.prompts.length?`<p class="ipr-q">Pregúntale a <b>${esc(ENG[e].n)}</b>: «${esc(M.prompts[qi%M.prompts.length])}»</p>`:""}</div>`};
  const q0=Math.max(0,+S.mkIaQ||0);
  return `<section class="ipr" data-ipg="${esc(pk)}"><div class="ipr-hd"><span class="ipn-k">Qué responde cada IA · ${esc(pais)}</span></div>
    <div class="ipr-g"><div class="ipr-po" role="group" aria-label="Elige una IA"><i class="ipl-cap"></i><i class="ipl-pole"></i>
      ${IPL_K.map((e,i)=>`<button type="button" class="ipl-s ${i%2?"r":"l"} ${e===pk?"cur":""}" style="--i:${i}" data-ipl-k="${e}" aria-pressed="${e===pk}" aria-label="${esc(ENG[e].n)}"><span class="ipl-box"><i class="sc a"></i><i class="sc b"></i>${iplLed(e)}</span></button>`).join("")}</div>
     <div class="ipr-res" aria-live="polite">${IPL_K.map((e,i)=>one(e,q0+i)).join("")}</div></div></section>`}
function iaoRun(){const el=document.querySelector("[data-iao]");
  if(el&&!el._run){el._run=1;
  const bar=el.querySelector(".ipn-bar"),q=el.querySelector("[data-iao-q]");let qs=[];try{qs=JSON.parse(el.getAttribute("data-iao"))}catch(e){}
  const red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,seen=el.classList.contains("seen");
  const send=()=>{bar&&bar.classList.add("sent");setTimeout(()=>bar&&bar.classList.add("flat"),1100)};
  const typeOne=(s,done)=>{if(!q)return done&&done();let j=0;q.textContent="";bar&&bar.classList.remove("full");const tk=setInterval(()=>{if(!el.isConnected)return clearInterval(tk);j++;q.textContent=s.slice(0,j);if(j>=s.length){clearInterval(tk);bar&&bar.classList.add("full");done&&done()}},38)};
  if(!seen&&!red){el.classList.add("intro");setTimeout(()=>typeOne(qs[0]||"",()=>{el.classList.add("tags");setTimeout(send,900)}),500)}
  else{bar&&bar.classList.add("full","sent","flat");el.classList.add("tags")}
  if(q&&qs.length>1&&!red){let k=0;const next=()=>{if(!el.isConnected)return;k=(k+1)%qs.length;typeOne(qs[k],()=>setTimeout(next,4200))};setTimeout(next,seen?4200:7000)}}
  const g=document.querySelector("[data-ipg]");if(!g||g._run)return;g._run=1;
  const red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const signs=[...g.querySelectorAll(".ipl-s")];
  if(red)signs.forEach(s=>s.classList.add("on"));else signs.forEach((s,i)=>setTimeout(()=>s.classList.add("on"),300+i*450));
  let cur=g.getAttribute("data-ipg")||IPL_K[0],hold=0;
  const show=(e,user)=>{cur=e;S.iaPick=e;signs.forEach(s=>{const on=s.dataset.iplK===e;s.classList.toggle("cur",on);s.setAttribute("aria-pressed",on);if(on&&!red){s.classList.remove("blink");void s.offsetWidth;s.classList.add("blink")}});
    g.setAttribute("data-ipg",e);g.querySelectorAll(".ipr-r").forEach(r=>r.classList.toggle("cur",r.dataset.iprK===e));
    document.querySelectorAll(".ipn-tag").forEach(t=>{const k=(t.getAttribute("data-v")||"");if(k){t.classList.toggle("on",k===e);t.setAttribute("aria-pressed",k===e)}});
    if(user)hold=Date.now()+20000};
  const tick=()=>{if(!g.isConnected)return;if(Date.now()>hold&&!g.matches(":hover")){const i=IPL_K.indexOf(cur);show(IPL_K[(i+1)%IPL_K.length])}setTimeout(tick,6500)};
  signs.forEach(b=>b.addEventListener("click",ev=>{ev.preventDefault();show(b.dataset.iplK,true)}));
  setTimeout(()=>{show(cur);setTimeout(tick,6500)},red?0:300+IPL_K.length*450)}
/* Lu, 22 dic 1:39 PM: «mientras carga cuando te metes, debería prenderse cada luz de cada IA».
   Al entrar a Visibilidad en IA, la carga es el poste: los cuatro letreros se encienden uno por uno y luego sale la página. */
function iplLoader(c){if(document.hidden||document.querySelector(".ipll"))return;
  const red=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches,O=["chatgpt","claude","gemini","perplexity"];
  const el=document.createElement("div");el.className="ipll";el.setAttribute("role","status");el.setAttribute("aria-live","polite");
  el.innerHTML=`<div class="ipll-sky"></div><div class="ipll-po"><i class="ipl-cap"></i><i class="ipl-pole"></i>${O.map((e,i)=>`<span class="ipl-s ${i%2?"r":"l"}" style="--i:${i}" data-k="${e}"><span class="ipl-box"><i class="sc a"></i><i class="sc b"></i>${iplLed(e)}</span></span>`).join("")}</div>
   <p class="ipll-tx"><span data-ipll-t>Preguntando a las IA</span><b>Visibilidad en IA${c&&c.name?" · "+esc(c.name):""}</b></p>`;
  document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add("in"));
  const sg=[...el.querySelectorAll(".ipl-s")],t=el.querySelector("[data-ipll-t]");let gone=false;
  const end=()=>{if(gone)return;gone=true;el.classList.add("out");setTimeout(()=>el.remove(),420)};
  el.addEventListener("click",end);
  if(red){sg.forEach(x=>x.classList.add("on"));setTimeout(end,700);return}
  sg.forEach((x,i)=>setTimeout(()=>{if(gone)return;sg.forEach(y=>y.classList.remove("cur"));x.classList.add("on","cur");if(t)t.textContent="Preguntando a "+(ENG[O[i]]||{}).n+"…"},420+i*560));
  setTimeout(()=>{if(!gone&&t)t.textContent="Listo: estas son sus respuestas"},420+O.length*560+80);
  setTimeout(end,420+O.length*560+900)}
(function(){let lastK="";if(typeof render!=="function")return;const r0=render;render=function(){const out=r0.apply(this,arguments);try{
  if(S.gate||S.tour||S.uiTour||!S.cid||(typeof V!=="undefined"&&V.enabled&&!V.user)){lastK="";return out}
  const k=S.cid+"|"+String(S.view||"").split(":")[0];if(k!==lastK){const prevCid=lastK.split("|")[0];lastK=k;
   if(String(S.view)==="geo"&&(!prevCid||prevCid===S.cid))iplLoader(typeof client==="function"?client():null)}}catch(e){}return out}})();
const _mkGeo4=viewGeo;
viewGeo=function(c){if(!geoCtry(c))return _mkGeo4(c);const M=iaModel(c);
  if(!M.keys.length||!M.prompts.length)return _mkGeo4(c);
  (S.iaIntro||(S.iaIntro={}))[c.id]=Date.now();/* con datos ya no sale la lupa al entrar: queda solo mientras mide */
  let h=_mkGeo4(c);const pk=iaoPick(M);
  const a=h.indexOf('<section class="dsh mk-fade"'),b0=h.indexOf('<section class="mk-eng">'),b=b0<0?-1:h.indexOf("</section>",b0);
  const neu=iaoStage(c,M,pk)+iaoGrid(c,M,pk);
  if(a>=0&&b>a)h=h.slice(0,a)+neu+h.slice(b+10);else if(a>=0){const e=h.indexOf("</section>",a);h=h.slice(0,a)+neu+h.slice(e+10)}else h=h.replace('<div class="mk','<div class="mk iao-wrap')+"";
  setTimeout(iaoRun,0);return h.replace('<div class="mk dshk">','<div class="mk">')};
document.head.insertAdjacentHTML("beforeend",`<style id="iao-css">
.ipn{position:relative;overflow:hidden;border-radius:28px;background:radial-gradient(120% 80% at 50% 38%,#f7f7f7 0%,#f1f1f1 55%,#d9d9d9 100%);color:#111;padding:18px 22px 0;box-shadow:0 18px 50px rgba(0,0,0,.10)}
.ipn-k{position:relative;z-index:40;display:block;font-size:12.5px;font-weight:600;color:#7a7d83}
.ipn-st{position:relative;height:440px;perspective:900px}
.ipn-pw{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:20;width:min(520px,86%)}
.ipn-ch{position:absolute;left:18px;bottom:calc(100% + 8px);display:flex;flex-wrap:wrap;gap:6px;z-index:2}
.ipn-tag{display:inline-flex;align-items:center;gap:5px;border:0;cursor:pointer;padding:4px 7px 4px 10px;border-radius:999px;background:#2b7ff2;color:#fff;font:600 11.5px/1 var(--body,inherit);letter-spacing:.01em;box-shadow:0 3px 10px rgba(43,127,242,.3);transition:transform 260ms cubic-bezier(.4,0,.2,1),background 220ms}
.ipn-tag svg{width:11px;height:11px}.ipn-tag:hover{transform:translateY(-1px)}
.ipn-tag.on{background:#1458c8;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #1458c8}
.ipn-tag:focus-visible{outline:2px solid #111;outline-offset:3px}
.ipn.intro .ipn-tag{opacity:0;transform:translateY(8px) scale(.8)}
.ipn.intro.tags .ipn-tag{animation:ipntag 480ms var(--d) cubic-bezier(.4,0,.2,1) both}
@keyframes ipntag{from{opacity:0;transform:translateY(8px) scale(.8);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
.ipn-bar{display:flex;align-items:center;gap:14px;padding:8px 8px 8px 18px;border-radius:999px;background:#fff;border:1px solid #ececec;box-shadow:0 10px 30px rgba(0,0,0,.08);transform-origin:50% 50%;transition:transform 700ms cubic-bezier(.4,0,.2,1)}
.ipn.intro .ipn-bar{animation:ipnbar 700ms cubic-bezier(.4,0,.2,1) both}
@keyframes ipnbar{from{opacity:0;transform:translateY(14px);filter:blur(4px)}}
.ipn-bar.sent{transform:rotateX(14deg) rotateZ(4deg)}.ipn-bar.sent.flat{transform:none}
.ipn-bar .pls{width:22px;height:22px;flex:none;position:relative}.ipn-bar .pls::before,.ipn-bar .pls::after{content:"";position:absolute;left:50%;top:50%;width:22px;height:1.4px;background:#b9bbbf;transform:translate(-50%,-50%)}.ipn-bar .pls::after{transform:translate(-50%,-50%) rotate(90deg)}
.ipn-bar .tx{flex:1;min-width:0;font-size:15.5px;color:#222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ipn-bar .tx:empty::before{content:"Pregunta…";color:#b9bbbf}
.ipn-bar .go{width:44px;height:44px;flex:none;border-radius:50%;background:#8a8a8a;color:#fff;display:grid;place-items:center;transition:background 300ms}.ipn-bar .go svg{width:21px;height:21px}
.ipn-bar.full .go{background:#0d0d0d}.ipn-bar.sent .go{background:#1d6fe0}.ipn-bar.sent.flat .go{background:#8a8a8a}.ipn-bar.sent.flat.full .go{background:#0d0d0d}
.ipn-st{height:250px}
.ipl-s{position:absolute;z-index:calc(var(--i) + 1);top:calc(34px + var(--i)*106px);width:140px;height:92px;padding:0;border:0;background:none;cursor:pointer;font:inherit;color:inherit;
 opacity:0;transform:translateY(16px);transition:opacity 600ms calc(var(--i)*160ms) cubic-bezier(.4,0,.2,1),transform 600ms calc(var(--i)*160ms) cubic-bezier(.4,0,.2,1)}
.ipr .ipl-s{opacity:1;transform:none}
.ipl-s.l{right:calc(50% - 18px)}.ipl-s.r{left:calc(50% - 18px)}
.ipl-box{position:absolute;inset:0;border-radius:18px;background:linear-gradient(180deg,#f7f8f9 0%,#dfe2e6 45%,#c3c7cc 100%);
 box-shadow:inset 0 2px 0 #fff,inset 0 -3px 6px rgba(0,0,0,.12),-7px 7px 0 -2px #a9aeb4,-7px 9px 0 -2px #8f949a,0 16px 22px rgba(20,40,60,.25)}
.ipl-s.r .ipl-box{box-shadow:inset 0 2px 0 #fff,inset 0 -3px 6px rgba(0,0,0,.12),7px 7px 0 -2px #a9aeb4,7px 9px 0 -2px #8f949a,0 16px 22px rgba(20,40,60,.25)}
.ipl-box .sc{position:absolute;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#9aa0a6 70%);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.ipl-s.l .sc{right:11px}.ipl-s.r .sc{left:11px}.sc.a{top:12px}.sc.b{bottom:12px}
.ipl-scr{position:absolute;top:9px;width:84px;height:74px;border-radius:14px;overflow:hidden;
 background:#0a0a0b radial-gradient(circle,#1d1e21 1px,transparent 1.5px) 0 0/4px 4px;box-shadow:inset 0 0 0 2px #050505,inset 0 0 18px rgba(0,0,0,.9)}
.ipl-s.l .ipl-scr{left:12px}.ipl-s.r .ipl-scr{right:12px}
.ipl-scr svg{position:absolute;left:50%;top:50%;width:50px;height:50px;transform:translate(-50%,-50%);opacity:0;transition:opacity 260ms}
.ipl-dot{-webkit-mask:radial-gradient(circle,#000 1.05px,transparent 1.5px) 0 0/4px 4px;mask:radial-gradient(circle,#000 1.05px,transparent 1.5px) 0 0/4px 4px;filter:brightness(1.25) saturate(1.2)}
.ipl-glow{filter:blur(7px) saturate(1.4);transform:translate(-50%,-50%) scale(1.06)!important}
.ipl-scan{position:absolute;inset:0;background:linear-gradient(180deg,transparent 0%,rgba(255,255,255,.07) 48%,transparent 52%);transform:translateY(-100%);pointer-events:none}
.ipl-s.on .ipl-dot{opacity:1;animation:iplon 700ms steps(1,end)}
.ipl-s.on .ipl-glow{opacity:.45}
.ipl-s.cur .ipl-glow{opacity:.85}
.ipl-s.cur .ipl-scr{box-shadow:inset 0 0 0 2px #050505,inset 0 0 18px rgba(0,0,0,.9),0 0 22px color-mix(in srgb,var(--gl) 55%,transparent)}
.ipl-s.cur .ipl-scan{animation:iplscan 2.4s linear infinite}
.ipl-s:not(.cur).on .ipl-dot{filter:brightness(.8) saturate(1.05)}
.ipl-s.cur .ipl-box{transform:scale(1.035);transition:transform 500ms cubic-bezier(.4,0,.2,1)}.ipl-box{transition:transform 500ms cubic-bezier(.4,0,.2,1)}
.ipl-s.blink .ipl-dot{animation:iplon 600ms steps(1,end)}
@keyframes iplon{0%{opacity:0}18%{opacity:1}30%{opacity:.15}44%{opacity:1}58%{opacity:.4}70%,100%{opacity:1}}
@keyframes iplscan{to{transform:translateY(100%)}}
.ipl-s:focus-visible{outline:none}.ipl-s:focus-visible .ipl-box{outline:3px solid #fff;outline-offset:3px}
.ipl-s:hover .ipl-box{filter:brightness(1.03)}
.ia-pend .mk-lg svg{width:100%;height:100%;display:block}
.ipg{position:relative;border-radius:28px;background:#f2f2f2;color:#111;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.08)}
.ipg-g{position:relative;height:460px}
.ipg-v,.ipg-h{position:absolute;display:block;background:#2a2a2a;z-index:2}
.ipg-v{top:0;bottom:0;width:1px}.ipg-v.a{left:24%}.ipg-v.b{left:76%}
.ipg-h{left:0;right:0;height:1px}.ipg-h.a{top:16%}.ipg-h.b{top:84%}
.ipg-m{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity 500ms cubic-bezier(.4,0,.2,1),visibility 0s 500ms}
.ipg-m.cur{opacity:1;visibility:visible;transition:opacity 500ms cubic-bezier(.4,0,.2,1)}
.ipg-im,.ipg-tx{position:absolute;left:calc(24% + 1px);right:calc(24% + 1px);top:calc(16% + 1px);bottom:calc(16% + 1px)}
.ipg-im{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#0a0a0b;transition:opacity 700ms cubic-bezier(.4,0,.2,1),transform 900ms cubic-bezier(.4,0,.2,1),filter 700ms}
.ipg-led .ipl-scr{position:relative;display:block;top:auto;left:auto;right:auto;width:150px;height:130px;background-color:transparent}
.ipg-led .ipl-dot{opacity:1}.ipg-led .ipl-glow{opacity:.75}
.ipg-im b{font:700 clamp(20px,2.4vw,28px)/1 var(--display);color:#fff;text-shadow:0 0 18px color-mix(in srgb,var(--ec) 80%,transparent)}
.ipg-m.rev .ipg-im{opacity:0;transform:scale(1.06);filter:blur(6px);pointer-events:none}
.ipg-tx{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:10px 16px;opacity:0;transform:translateY(10px);transition:opacity 600ms 250ms cubic-bezier(.4,0,.2,1),transform 600ms 250ms cubic-bezier(.4,0,.2,1)}
.ipg-m.rev .ipg-tx{opacity:1;transform:none}
.ipg-tx .nm{font:700 clamp(24px,2.8vw,34px)/1 var(--display);letter-spacing:-.01em;color:#111}
.ipg-tx .rs{font-size:14px;color:#4a4d52;max-width:420px}.ipg-tx .rs b{color:#111}
.ipg-top{list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:2px;min-width:min(100%,280px)}
.ipg-top li{display:grid;grid-template-columns:20px 1fr auto;gap:8px;align-items:center;padding:6px 4px;border-top:1px solid #d6d6d6;font-size:13.5px;text-align:left;color:#222}
.ipg-top li span{font-weight:700;color:#8a8d92}.ipg-top li em{font-style:normal;font-size:12px;color:#6b6f76;font-variant-numeric:tabular-nums}
.ipg-top li.me{font-weight:700;color:#111}.ipg-top li.me span{color:#1d6fe0}
.ipg-cta{position:absolute;left:calc(24% + 1px);right:calc(24% + 1px);top:calc(84% + 1px);bottom:0;margin:0;display:grid;place-items:center;text-align:center;font-size:14px;line-height:1.35;color:#3a3d42;padding:4px 14px}.ipg-cta b{color:#111}
.ipg-dots{position:absolute;z-index:3;left:calc(24% + 1px);right:calc(24% + 1px);top:0;height:16%;display:flex;align-items:center;justify-content:center;gap:10px}
.ipg-dots button{width:9px;height:9px;padding:0;border:0;border-radius:50%;background:#c4c6ca;cursor:pointer;transition:background 300ms,transform 300ms}
.ipg-dots button.cur{background:#111;transform:scale(1.25)}
.ipg-dots button:focus-visible{outline:2px solid #111;outline-offset:3px}
.ipll{position:fixed;inset:0;z-index:410;display:grid;place-items:center;opacity:0;transition:opacity .3s ease;cursor:pointer;overflow:hidden}
.ipll.in{opacity:1}.ipll.out{opacity:0;transition-duration:.4s}
.ipll-sky{position:absolute;inset:0;background:linear-gradient(180deg,#3a8ad8 0%,#6eb0e8 42%,#bfe0f5 74%,#9fd17a 75%,#5aa842 100%)}
.ipll-sky::before{content:"";position:absolute;inset:0;background:radial-gradient(30% 9% at 20% 58%,rgba(255,255,255,.8),transparent 70%),radial-gradient(26% 7% at 82% 38%,rgba(255,255,255,.55),transparent 70%),radial-gradient(22% 6% at 58% 14%,rgba(255,255,255,.4),transparent 70%);animation:ipllSky 14s ease-in-out infinite alternate}
@keyframes ipllSky{to{transform:translateX(3%)}}
.ipll-po{position:relative;width:340px;height:470px;transform:scale(clamp(.8,calc(100vh / 620px),1.25))}
.ipll .ipl-pole{position:absolute;left:calc(50% - 13px);top:24px;bottom:-40vh;width:26px;background:linear-gradient(90deg,#8e939a,#e9ecef 30%,#fff 42%,#b9bdc3 70%,#7d8289)}
.ipll .ipl-cap{position:absolute;left:calc(50% - 16px);top:6px;width:32px;height:22px;border-radius:5px 5px 2px 2px;background:linear-gradient(90deg,#8e939a,#eef0f2 35%,#fff 45%,#b5b9bf 75%,#7d8289)}
.ipll .ipl-s{cursor:inherit;opacity:1;transform:none}
.ipll-tx{position:absolute;left:50%;bottom:6vh;transform:translateX(-50%);width:max-content;max-width:90vw;margin:0;padding:12px 24px;border-radius:18px;background:rgba(12,32,52,.38);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);text-align:center;color:#fff;font:500 15px/1.3 "Plus Jakarta Sans","Figtree",system-ui,sans-serif;text-shadow:0 1px 8px rgba(0,0,0,.25)}
.ipll-tx b{display:block;margin-top:6px;font-size:22px;font-weight:600}
@media(prefers-reduced-motion:reduce){.ipll-sky::before{animation:none}}
.ipr{border-radius:28px;background:var(--panel);border:1px solid var(--line);box-shadow:0 18px 50px rgba(0,0,0,.06);padding:18px 22px 22px}
.ipr-hd{margin-bottom:12px}.ipr .ipn-k{color:var(--muted)}
.ipr-g{display:grid;grid-template-columns:340px minmax(0,1fr);gap:24px;align-items:stretch}
.ipr-po{position:relative;height:470px;border-radius:22px;overflow:hidden;background:linear-gradient(180deg,#3a8ad8 0%,#6eb0e8 45%,#bfe0f5 78%,#9fd17a 79%,#5aa842 100%)}
.ipr-po::before{content:"";position:absolute;inset:0;background:radial-gradient(40% 14% at 22% 60%,rgba(255,255,255,.8),transparent 70%),radial-gradient(34% 10% at 80% 40%,rgba(255,255,255,.55),transparent 70%),radial-gradient(30% 8% at 60% 16%,rgba(255,255,255,.4),transparent 70%)}
.ipr .ipl-pole{position:absolute;left:calc(50% - 13px);top:24px;bottom:0;width:26px;background:linear-gradient(90deg,#8e939a,#e9ecef 30%,#fff 42%,#b9bdc3 70%,#7d8289)}
.ipr .ipl-cap{position:absolute;left:calc(50% - 16px);top:6px;width:32px;height:22px;border-radius:5px 5px 2px 2px;background:linear-gradient(90deg,#8e939a,#eef0f2 35%,#fff 45%,#b5b9bf 75%,#7d8289)}
.ipr-res{position:relative;min-height:470px}
.ipr-r{display:none;flex-direction:column;gap:14px;height:100%;padding:20px 22px;border-radius:22px;background:color-mix(in srgb,var(--fg) 3%,transparent);border:1px solid var(--line)}
.ipr-r.cur{display:flex;animation:iprIn .45s cubic-bezier(.22,1,.36,1)}
@keyframes iprIn{from{opacity:0;transform:translateY(8px)}}
.ipr-h{display:flex;gap:14px;align-items:center}.ipr-lg svg{width:44px;height:44px;display:block}
.ipr-h b{display:block;font:700 26px/1.1 var(--display);color:var(--fg)}.ipr-h span{display:block;margin-top:4px;font-size:14px;color:var(--muted)}.ipr-h span b{display:inline;font:inherit;font-weight:700;color:var(--fg)}
.ipr-top{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}
.ipr-top li{display:grid;grid-template-columns:24px minmax(0,1.2fr) minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--panel);border:1px solid var(--line);font-size:14px;color:var(--fg)}
.ipr-top li .n{font-weight:700;color:var(--muted)}.ipr-top li .nm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ipr-top li .bar{height:8px;border-radius:99px;background:color-mix(in srgb,var(--fg) 8%,transparent);overflow:hidden}.ipr-top li .bar i{display:block;height:100%;border-radius:inherit;background:var(--ec)}
.ipr-top li em{font-style:normal;font-size:12.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.ipr-top li.me{font-weight:700;box-shadow:0 0 0 2px var(--ec)}.ipr-top li.me .n{color:var(--ec)}
.ipr-empty{margin:6px 0 0;color:var(--muted);font-size:14px}
.ipr-q{margin:auto 0 0;padding-top:12px;border-top:1px solid var(--line);font-size:13.5px;line-height:1.4;color:var(--muted)}.ipr-q b{color:var(--fg)}
@media(max-width:900px){.ipr-g{grid-template-columns:1fr}.ipr-po{height:450px}.ipr-res{min-height:0}}
@media(max-width:760px){.ipn{padding:14px 14px 0}.ipn-pw{width:92%}.ipn-bar .tx{font-size:14px}.ipn-bar .go{width:38px;height:38px}.ipr{padding:14px}}
@media(prefers-reduced-motion:reduce){.ipn-tag,.ipn-bar{animation:none!important;transition:none}.ipl-s.cur .ipl-scan,.ipr-r.cur{animation:none!important}.ipl-s{transition:none}.ipl-s.on .ipl-dot,.ipl-s.blink .ipl-dot{animation:none}}
</style>`);


/* ---------- Oportunidades de negocio ---------- */
const _mkInn3=viewInnovation;
viewInnovation=function(c){const d=S.innovation,L=d?oppsOf(d):[],T=mkTrAll(c).filter(t=>t.idea);
  const h=_mkInn3(c),hi=h.indexOf("</section>");const head=hi>=0?h.slice(0,hi+10):"";
  const g=S.innRun||{};const run=(g.running?`<div class="thinkrow thinking">${loopSvg()} Explorando mercados y oportunidades… <button class="btn sm" data-act="stopInn">${ic("stop")} Detener</button></div>`:"")+(g.error?errLine(g.error):"");
  if(!L.length&&!T.length)return h;
  const now=L.filter(o=>o.q===0);
  const hero=tbHero({hue:"#3ddc84",kicker:"Oportunidades de negocio",title:d&&d.thesis?esc(cut(d.thesis,140)):`${T.length} ideas para ${esc(c.name)} salidas de lo que pasa en el mercado`,
    left:tbRing(L.length?now.length/L.length:0,`${now.length}`,`${now.length===1?"oportunidad":"oportunidades"}<br>para hacer ya`,"#3ddc84")+tbPts([L.length?`<b>${L.length}</b> oportunidades de negocio exploradas`:"Todavía no hay oportunidades de negocio exploradas",T.length?`<b>${T.length}</b> ideas salidas de tendencias`:""]),
    right:`<span class="dsh-cap">Lo primero que haría</span><ol class="dsh-top">${[...now.slice(0,2).map(o=>o.market+(o.firstStep?": "+o.firstStep.charAt(0).toLowerCase()+o.firstStep.slice(1):"")),...T.slice(0,2).map(t=>t.idea)].slice(0,3).map((x,i)=>`<li style="--ic:#3ddc84"><span class="dsh-tag">${i+1}</span><span>${esc(cut(x,140))}</span></li>`).join("")}</ol>`});
  const on=L.find(o=>o.id===S.mkInn);
  const oc=o=>`<button class="op-card ${on&&on.id===o.id?"on":""}" style="--bc:${QD[o.q][1]}" ${sel("mkInn",on&&on.id===o.id?"":o.id)} aria-expanded="${!!(on&&on.id===o.id)}"><h4>${esc(o.market)}</h4><p>${esc(cut(o.whyNow||o.why||"",110))}</p><div class="op-ft"><span><b>${esc((o.sizeLabel||"Por estimar").split(" al")[0])}</b>${o.sizeLabel?" al año":""}</span><span class="mk-effort" aria-label="Esfuerzo ${o.effort} de 5">${[1,2,3,4,5].map(i=>`<i class="${i<=o.effort?"on":""}"></i>`).join("")}</span></div></button>`;
  const blocks=[0,1,2].map(q=>{const B=L.filter(o=>o.q===q);if(!B.length)return "";const sub=["Mucho impacto con poco esfuerzo","Mucho impacto, piden más trabajo","Poco esfuerzo, impacto menor"][q];
    return `<section class="mk-blk"><div class="mk-bh op-bh"><span class="op-dot" style="background:${QD[q][1]}"></span><div><h2>${QD[q][0]}</h2><p>${sub} · ${B.length}</p></div></div><div class="op-grid">${B.map(oc).join("")}</div>${on&&on.q===q?innDetail(on,c):""}</section>`}).join("");
  const nope=L.filter(o=>o.q===3);
  const TI=S.mkTiAll?T:T.slice(0,3);
  const ideas=T.length?`<section class="mk-blk"><div class="mk-bh"><h2>Ideas a partir de las tendencias</h2><p>Para convertir en piezas de la parrilla.</p></div><div class="op-ideas">${TI.map(t=>`<article class="op-idea"><span class="dsh-tag" style="--ic:${(TK[t.kind]||TK.sector)[1]}">${(TK[t.kind]||TK.sector)[0]}</span><p>${esc(cut(t.idea,170))}</p><div class="mk-row">${/^https:\/\//.test(String(t.url||""))?`<a class="cl-link" href="${esc(t.url)}" target="_blank" rel="noopener">Ver fuente${mkArrow}</a>`:""}<button class="btn sm" data-act="ask" data-q="${esc("Arma esta idea para "+c.name+" como pieza de la parrilla, con texto y diseño: "+t.idea)}">${ic("spark")} Armarla</button></div></article>`).join("")}</div>${T.length>3?`<button class="btn sm" style="align-self:center" data-act="mkTiAll">${S.mkTiAll?"Ver menos":"Ver las "+T.length+" ideas"}</button>`:""}</section>`:"";
  return head+run+`<div class="mk op-wrap"><div class="mk dshk">${hero}</div>${blocks}
   ${nope.length?`<p class="hint" style="margin:0">${nope.length} ${nope.length===1?"idea no vale":"ideas no valen"} la pena por ahora y no se muestran.</p>`:""}
   ${(d&&(d.quickWins||[]).length)?`<section class="mk-blk"><div class="mk-bh"><h2>Victorias rápidas</h2><p>Se pueden probar esta semana, sin presupuesto.</p></div><div class="mk-qw">${d.quickWins.map(x=>`<span>${esc(x)}</span>`).join("")}</div></section>`:""}
   ${ideas}
   ${L.length?`<details class="mk-more"><summary>Ver todas en la matriz de impacto contra esfuerzo</summary><div class="mk">${panel("Impacto contra esfuerzo","Arriba a la izquierda está lo que conviene hacer primero.",innMatrix(L.filter(o=>o.q<3),on&&on.id))}</div></details>`:""}
   ${d&&d.updatedAt?`<p class="hint" style="margin:0">Actualizado el ${esc(fmtTs(d.updatedAt))}. Los tamaños son estimaciones para decidir, no datos de mercado.</p>`:""}</div>`};
A.mkTiAll=()=>{S.mkTiAll=!S.mkTiAll;render()};

document.head.insertAdjacentHTML("beforeend",`<style id="mk-rev22-css">
.mk-blk{display:flex;flex-direction:column;gap:14px}
.mk-bh h2{margin:0;font:700 21px/1.2 var(--display);letter-spacing:-.01em}.mk-bh p{margin:4px 0 0;color:var(--muted);font-size:14px}
.tr-wrap,.ia-wrap,.op-wrap{gap:28px}
.tr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:16px;align-items:start}
.tr-card{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:20px 22px;display:flex;flex-direction:column;gap:12px}
.tr-h{display:flex;align-items:center;gap:8px;min-width:0}.tr-fav{width:20px;height:20px;border-radius:5px;flex:none}.tr-src{font-size:12.5px;color:var(--muted);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0}
.tr-ct{font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--fg) 7%,transparent)}
.tr-card h3{margin:0;font:700 17px/1.3 var(--display);letter-spacing:-.005em}.tr-sum{margin:0;font-size:14px;line-height:1.5;color:var(--muted)}
.tr-met{display:flex;gap:8px;flex-wrap:wrap}.tr-met span{font-size:12.5px;color:var(--muted);padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--fg) 5%,transparent)}.tr-met b{color:var(--fg)}.tr-met .mk-up b{color:var(--ok)}
.tr-b{display:flex;flex-direction:column;gap:3px;padding:11px 13px;border-radius:12px;background:color-mix(in srgb,var(--fg) 4%,transparent);font-size:13.5px;line-height:1.45}.tr-b b{font-size:12px;color:var(--muted)}
.tr-b.do{background:color-mix(in srgb,var(--accent) 10%,transparent)}.tr-b.do b{color:var(--accent)}
.tr-f{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:2px}
.tr-tags{display:flex;flex-wrap:wrap;gap:8px}.tr-tags span{font-size:13px;font-weight:600;padding:6px 12px;border-radius:999px;background:var(--panel);border:1px solid var(--line)}
.ia-tabs{display:flex;gap:8px;flex-wrap:wrap}
.ia-tabs button{display:inline-flex;align-items:center;gap:9px;padding:9px 14px 9px 10px;border-radius:16px;border:1px solid var(--line);background:var(--panel);font:inherit;font-weight:600;font-size:14px;color:var(--fg);cursor:pointer}
.ia-tabs button[aria-selected="true"]{background:var(--fg);color:var(--panel);border-color:var(--fg)}.ia-tabs button[aria-selected="true"] em{background:color-mix(in srgb,var(--panel) 12%,transparent)}
.ia-tabs em{font-style:normal;font-size:12px;font-weight:600;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--fg) 7%,transparent);color:var(--muted)}.ia-tabs em.y{color:var(--ok);background:color-mix(in srgb,var(--ok) 12%,transparent)}.ia-tabs em.off{color:var(--warn);background:color-mix(in srgb,var(--warn) 12%,transparent)}
.ia-ti{width:24px;height:24px;display:grid;place-items:center}
.ia-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}
.ia-card{all:unset;box-sizing:border-box;cursor:pointer;background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:18px;display:flex;flex-direction:column;align-items:flex-start;gap:10px;transition:border-color .2s,transform .2s}
.ia-card:hover,.ia-card:focus-visible{border-color:var(--fg);transform:translateY(-2px)}
.ia-card .hd{display:flex;align-items:center;gap:10px}.ia-card .hd b{font:700 16px var(--display)}
.ia-cs{font-weight:600;font-size:14.5px}.ia-cb{font-size:12.5px;color:var(--muted)}.ia-go{font-size:12.5px;font-weight:600;color:var(--accent);margin-top:auto}
.ia-off{font-size:13.5px;color:var(--warn);font-weight:600;padding:10px 0}
.ia-eng{background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:24px 26px;display:flex;flex-direction:column;gap:18px}
.ia-eh{display:flex;gap:16px;align-items:center}.ia-eh h2{margin:0;font:700 20px/1.25 var(--display)}.ia-eh p{margin:4px 0 0;color:var(--muted);font-size:14px;max-width:70ch}
.ia-adm{margin:0;font-size:13px;color:var(--muted);padding:10px 12px;border-radius:12px;border:1px dashed var(--line)}
.ia-qs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.ia-q{border:1px solid var(--line);border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;background:color-mix(in srgb,var(--fg) 5%,transparent)}
.ia-q p{margin:0;font-size:14px;line-height:1.4;font-weight:600;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ia-q ol{margin:0;padding-left:18px;font-size:13px;color:var(--muted);display:flex;flex-direction:column;gap:2px}.ia-q li.mk-me{color:var(--accent);font-weight:700}
.ia-st{font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:999px}.ia-st.y{color:var(--ok);background:color-mix(in srgb,var(--ok) 13%,transparent)}.ia-st.m{color:var(--warn);background:color-mix(in srgb,var(--warn) 13%,transparent)}.ia-st.n{color:var(--muted);background:color-mix(in srgb,var(--fg) 7%,transparent)}
.op-bh{display:flex;gap:12px;align-items:center}.op-dot{width:14px;height:14px;border-radius:50%;flex:none}
.op-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:12px}
.op-card{all:unset;box-sizing:border-box;cursor:pointer;background:var(--panel);border:1px solid var(--line);border-left:4px solid var(--bc);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:8px}
.op-card:hover,.op-card:focus-visible,.op-card.on{border-color:var(--bc);box-shadow:0 0 0 1px var(--bc)}
.op-card h4{margin:0;font:700 16px/1.3 var(--display)}.op-card p{margin:0;font-size:13.5px;line-height:1.45;color:var(--muted)}
.op-ft{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;color:var(--muted)}.op-ft b{color:var(--fg)}
.op-ideas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.op-idea{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:10px;align-items:flex-start}.op-idea p{margin:0;font-size:14px;line-height:1.5}
@media(max-width:700px){.ia-tabs button span{display:none}.ia-tabs button em{display:none}}
/* Visibilidad en IA: medición en camino con la lupa, y la IA que falta medir */
.ia-pend{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,1fr);gap:26px;align-items:center;padding:22px;border-radius:28px;background:#07090d;color:#eef0f4;border:1px solid color-mix(in srgb,#2fb8ff 26%,transparent);box-shadow:0 24px 60px rgba(0,0,0,.22)}
.ia-pend .bl-lupa{min-height:300px}.ia-pend .bl-lupa-cap{color:#aab1bd}
.ia-pend-r{display:flex;flex-direction:column;gap:12px;min-width:0}.ia-pend-r h2{margin:0;font:700 clamp(21px,2.2vw,27px)/1.2 var(--display);color:#fff}.ia-pend-r p{margin:0;color:#aab1bd;font-size:14.5px;line-height:1.5}
.ia-pend .dsh-cap{color:#8d94a1}
.ia-pend-e{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ia-pend-e span{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}.ia-pend-e b{font-size:14px;font-weight:600}
.ia-pend-q{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;color:#dfe3ea;font-size:13.5px;line-height:1.4}
.mk-ec.ia-wait{border-style:dashed}
.ia-mini{position:relative;width:46px;height:46px}.ia-mini i{position:absolute;left:6px;top:6px;width:24px;height:24px;border-radius:50%;border:3px solid var(--muted);animation:iaMini 2.4s cubic-bezier(.45,0,.55,1) infinite}.ia-mini i::after{content:"";position:absolute;right:-9px;bottom:-9px;width:12px;height:3px;border-radius:2px;background:var(--muted);transform:rotate(45deg)}
@keyframes iaMini{0%,100%{transform:translate(0,0)}33%{transform:translate(10px,4px)}66%{transform:translate(3px,10px)}}
@media(prefers-reduced-motion:reduce){.ia-mini i{animation:none}}
@media(max-width:860px){.ia-pend{grid-template-columns:1fr}}
</style>`);
try{window.BL_compLogo=compLogo}catch(e){}
})();

/* ---------- Social listening: reporte de cada revisión, aunque no haya menciones (Lu, 22 dic: «no sonar = todo bien») ---------- */
document.head.insertAdjacentHTML("beforeend",`<style id="esc-rep-css">
article.panel.esc-rep{display:grid;grid-template-columns:auto 1fr;gap:6px 18px;align-items:center}
.esc-rep .st{position:static;width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--ok) 16%,transparent);color:var(--ok)}
.esc-rep .st.news{background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--accent)}
.esc-rep .st svg{width:28px;height:28px}
.esc-rep h2{font:600 19px/1.3 var(--display);margin:2px 0 4px;letter-spacing:-.01em;color:var(--fg)}
.esc-rep p{margin:0;color:var(--muted);font-size:14px}
.esc-src{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;grid-column:1/-1}
.esc-src span{color:var(--fg);display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:99px;border:1px solid var(--line);font-size:13px;background:var(--inner)}
.esc-src span i{width:8px;height:8px;border-radius:50%;background:var(--ok);flex:none}
.esc-src span.off i{background:var(--faint)}.esc-src span.err i{background:var(--bad)}
.esc-rep .ft{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:6px}
@media (max-width:640px){article.panel.esc-rep{grid-template-columns:1fr}}
</style>`);
function escReporte(c){const x=escCtx(c),R=x&&x.d&&x.d.reporte;if(!R){const mb=typeof escManoBox==="function"?escManoBox(c):"";return mb?`<article class="panel esc-rep" aria-label="Menciones registradas a mano">${mb}</article>`:""}const adm=ofAdm(),n=Number(R.nuevas)||0;
  const falta=(R.fuentes||[]).filter(s=>(s.id==="medios"||s.id==="premios")&&!s.ok);
  const okI=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`;
  const newI=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>`;
  const head=n?`Encontramos ${n} ${n===1?"mención nueva":"menciones nuevas"} de ${esc(c.name)}`:falta.length?(adm?`Revisión incompleta: no respondió ${esc(falta.map(s=>s.nombre.toLowerCase()).join(" ni "))}`:`Seguimos revisando prensa y premios de ${esc(c.name)}`):`Todo tranquilo: no hay menciones nuevas de ${esc(c.name)}`;
  const sub=n?([R.positivas?`${R.positivas} ${R.positivas===1?"positiva":"positivas"}`:"",R.negativas?`${R.negativas} ${R.negativas===1?"negativa o con riesgo":"negativas o con riesgo"}`:"Ninguna negativa"].filter(Boolean).join(" · "))
    :falta.length?(adm?`Lo que sí se revisó no trae menciones nuevas. La próxima revisión lo intenta otra vez.`:`Hasta ahora no hay menciones nuevas. Te avisamos en cuanto terminemos.`)
    :`Revisamos ${Number(R.leidas)||0} publicaciones y ninguna nueva habla de ${esc(c.name)}. Que no suene significa que no hay ruido sobre la marca.`;
  const src=(R.fuentes||[]).filter(s=>s.ok||s.sin_conectar||adm).map(s=>`<span class="${s.ok?"":s.sin_conectar?"off":"err"}"><i></i>${esc(s.nombre)}${s.ok?"":s.sin_conectar?" · sin conectar":" · no respondió"}</span>`).join("");
  const des=adm&&R.descartes&&Object.keys(R.descartes).length?`<span class="hint">Descartadas: ${Object.entries(R.descartes).map(([k,v])=>`${esc(k)} (${v})`).join(", ")}</span>`:"";
  return `<article class="panel esc-rep" aria-label="Reporte de la última revisión"><span class="st ${n?"news":""}">${n?newI:okI}</span><div><span class="hint">Revisión ${R.tipo==="diaria"?"diaria":"completa"} del ${esc(fmtTs(R.at))} · del ${esc(dxDay(R.desde))} al ${esc(dxDay(R.hasta))}</span><h2>${head}</h2><p>${sub}</p></div>
    <div class="esc-src">${src}</div><div class="ft">${des}${n||(S.escMano||[]).length?`<button class="btn sm" data-act="view" data-v="escMen">Ver menciones</button>`:""}</div>${typeof escManoBox==="function"?escManoBox(c):""}</article>`}
const _oEsc3=viewEscucha;
viewEscucha=function(c){const h=_oEsc3(c);if(escGate(c,"Social listening","listen"))return h;const r=escReporte(c);if(!r)return h;
  const a=h.indexOf("</section>"),b=a<0?-1:h.indexOf("</section>",a+10),i=b>0?b:a;return i<0?r+h:h.slice(0,i+10)+r+h.slice(i+10)};

/* ===== Menciones registradas a mano (22 dic 2026) =====
   Lo que ninguna búsqueda web puede ver (una nota en la revista impresa, una premiación en un evento) lo registra la marca o la dirección.
   Se guarda cifrado en clients/<cid>/escmano y se suma a las menciones, al reporte y a la lista. */
document.head.insertAdjacentHTML("beforeend",`<style id="esc-mano-css">
.esc-mano{grid-column:1/-1;display:flex;flex-direction:column;gap:10px;border-top:1px solid var(--line);padding-top:14px;margin-top:4px}
.esc-mano .hd{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.esc-mano .hd b{font-size:14px}
.esc-mano ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.esc-mano li{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:12px}
.esc-mano .tp{font-size:11px;font-weight:600;padding:3px 9px;border-radius:99px;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);white-space:nowrap}
.esc-mano .tt{font-size:14px;color:var(--fg)}.esc-mano .tt a{color:inherit}
.esc-mano .mt{font-size:12px;color:var(--muted)}
.esc-mano form{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;padding:12px;border:1px solid var(--line);border-radius:12px}
.esc-mano form .full{grid-column:1/-1}.esc-mano form .ac{grid-column:1/-1;display:flex;gap:8px;justify-content:flex-end}
</style>`);
const ESC_MANO_TIPO={prensa:"Prensa o revista",premio:"Premio o reconocimiento",evento:"Evento o gremial",redes:"Redes sociales"};
function escManoSub(c){if(!c||!S.db||S.escManoCid===c.id)return;S.escManoCid=c.id;S.escMano=[];
  try{const id=c.id,u=S.db.collection(`clients/${id}/escmano`).onSnapshot(s=>{if(S.escManoCid!==id)return;S.escMano=s.docs.map(d=>({id:d.id,...d.data()})).filter(m=>m&&m.fecha&&m.titulo);if(ESC_VIEWS.includes(S.view))render()},()=>{});
    unsubs.push(()=>{try{u()}catch(e){}if(S.escManoCid===id)S.escManoCid=null})}catch(e){S.escManoCid=null}}
function escManoMen(c){const isos=[...new Set(ctryList(c).map(p=>GEO_ISO[normC(p)]).filter(Boolean))];
  return (S.escMano||[]).filter(m=>!m.de).map(m=>({id:"h"+m.id,mano:m.id,fecha:String(m.fecha).slice(0,10),titulo:m.titulo,texto:m.nota||"",url:m.url||"",medio:m.medio||"",paises:isos,origen:"organico",
    canal:m.tipo==="redes"?"linkedin":"prensa",formato:m.tipo==="redes"?"publicacion":"articulo",traza:"Registrada a mano",
    c:{sentimiento:m.tono||"positivo",riesgo:m.tono==="negativo"?"medio":"bajo",asunto:ESC_MANO_TIPO[m.tipo]||"Prensa o revista",emocion:"",resumen:m.nota||""}}))}
const _oCtxMano=escCtx;
/* las menciones de la competencia llegan del servidor con «sentimiento» suelto: se les da la misma forma que las de la marca */
const escRivM=m=>m&&(m.c?m:{...m,canal:m.canal||"prensa",origen:"organico",c:{sentimiento:m.sentimiento||"neutral",riesgo:"bajo",asunto:"",resumen:""}});
function escManoRiv(c,riv){const isos=[...new Set(ctryList(c).map(p=>GEO_ISO[normC(p)]).filter(Boolean))],man=(S.escMano||[]).filter(m=>m.de);
  return riv.map(r=>{const mine=man.filter(m=>m.de===r.id).map(m=>({id:"h"+m.id,mano:m.id,fecha:String(m.fecha).slice(0,10),titulo:m.titulo,url:m.url||"",medio:m.medio||"",paises:isos,canal:m.tipo==="redes"?"linkedin":"prensa",origen:"organico",traza:"Registrada a mano",c:{sentimiento:m.tono||"neutral",riesgo:"bajo",asunto:ESC_MANO_TIPO[m.tipo]||"",resumen:m.nota||""}}));
    return {...r,menciones:[...mine,...(r.menciones||[]).map(escRivM).filter(Boolean)].sort((a,z)=>String(z.fecha).localeCompare(String(a.fecha)))}})}
escCtx=function(c){escManoSub(c);const man=escManoMen(c);
  const keep=S.escucha,d0=keep&&Array.isArray(keep.menciones)?keep:keep?{...keep,menciones:[]}:null;if(!d0)return _oCtxMano(c);
  S.escucha={...d0,menciones:man.length?[...man,...d0.menciones].sort((a,z)=>String(z.fecha).localeCompare(String(a.fecha))):d0.menciones,competencia:escManoRiv(c,Array.isArray(d0.competencia)?d0.competencia:[])};
  try{return _oCtxMano(c)}finally{S.escucha=keep}};
function escManoBox(c,riv){riv=riv||[];const man=(S.escMano||[]).filter(m=>riv.length||!m.de).slice().sort((a,z)=>String(z.fecha).localeCompare(String(a.fecha)));const w=S.canWrite,open=S.escManoOpen===c.id;
  if(!man.length&&!w)return "";const k=n=>`em-${n}-${c.id}`;
  const li=man.slice(0,6).map(m=>`<li><span class="tp">${m.de?esc(m.deNombre||"Competencia")+" · ":""}${esc(ESC_MANO_TIPO[m.tipo]||"Prensa o revista")}</span><div><div class="tt">${m.url?`<a href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.titulo)}</a>`:esc(m.titulo)}</div><div class="mt">${esc(m.medio||"")}${m.medio?" · ":""}${esc(dxDay(String(m.fecha).slice(0,10),{day:"numeric",month:"short",year:"numeric"}))}${m.nota?` · ${esc(String(m.nota).slice(0,120))}`:""}</div></div>${w?`<button class="btn sm ghost" data-act="escManoDel" data-v="${esc(m.id)}" aria-label="Quitar ${esc(m.titulo)}">Quitar</button>`:"<span></span>"}</li>`).join("");
  const form=open?`<form data-form="escMano">${riv.length?`<div class="field"><label for="${k("de")}">De quién</label><select id="${k("de")}" data-draft="${k("de")}"><option value="">${esc(c.name)}</option>${riv.map(r=>`<option value="${esc(r.id)}">${esc(r.nombre)}</option>`).join("")}</select></div>`:""}<div class="field"><label for="${k("tipo")}">Qué fue</label><select id="${k("tipo")}" data-draft="${k("tipo")}">${Object.entries(ESC_MANO_TIPO).map(([v,t])=>`<option value="${v}">${t}</option>`).join("")}</select></div>
    <div class="field"><label for="${k("medio")}">Medio, premio o evento</label><input id="${k("medio")}" data-draft="${k("medio")}" placeholder="Forbes Centroamérica" required></div>
    <div class="field"><label for="${k("fecha")}">Fecha</label><input type="date" id="${k("fecha")}" data-draft="${k("fecha")}" required></div>
    <div class="field"><label for="${k("tono")}">Tono</label><select id="${k("tono")}" data-draft="${k("tono")}"><option value="positivo">Positivo</option><option value="neutral">Neutral</option><option value="negativo">Negativo</option></select></div>
    <div class="field full"><label for="${k("titulo")}">Título o de qué se trató</label><input id="${k("titulo")}" data-draft="${k("titulo")}" placeholder="Nota en la sección Pioneros, págs. 24 y 25" required></div>
    <div class="field full"><label for="${k("url")}">Enlace (si hay)</label><input type="url" id="${k("url")}" data-draft="${k("url")}" placeholder="https://"></div>
    <div class="field full"><label for="${k("nota")}">Nota corta (opcional)</label><input id="${k("nota")}" data-draft="${k("nota")}"></div>
    <div class="ac"><button type="button" class="btn sm ghost" data-act="escManoOpen">Cancelar</button><button class="btn sm ink" type="submit">Guardar mención</button></div></form>`:"";
  return `<div class="esc-mano"><div class="hd"><div><b>Registradas a mano</b><div class="mt">Notas impresas, premios y eventos que no salen en buscadores.</div></div>${w&&!open?`<button class="btn sm" data-act="escManoOpen">Agregar mención</button>`:""}</div>${li?`<ul>${li}</ul>`:""}${form}</div>`}
A.escManoOpen=()=>{const c=client();if(!c)return;S.escManoOpen=S.escManoOpen===c.id?null:c.id;render()};
A.escManoDel=async b=>{const c=client();if(!c||!b.dataset.v)return;if(!confirm("¿Quitar esta mención registrada a mano?"))return;await write(()=>S.db.doc(`clients/${c.id}/escmano/${b.dataset.v}`).delete(),"Mención quitada")};
F.escMano=async()=>{const c=client();if(!c)return;const k=n=>`em-${n}-${c.id}`,g=n=>String(S.drafts[k(n)]??"").trim();
  const de=g("de"),rv=de?((S.escucha&&S.escucha.competencia)||[]).find(r=>r.id===de):null;
  const v={...(rv?{de:rv.id,deNombre:rv.nombre}:{}),tipo:g("tipo")||"prensa",medio:g("medio"),fecha:g("fecha"),tono:g("tono")||"positivo",titulo:g("titulo"),url:g("url"),nota:g("nota")};
  if(!v.medio||!v.titulo||!/^\d{4}-\d{2}-\d{2}$/.test(v.fecha)){toast("Falta el medio, el título o la fecha.");return}
  if(v.url&&!/^https?:\/\/\S+$/.test(v.url)){toast("El enlace debe empezar con https://");return}
  const ok=await write(()=>S.db.collection(`clients/${c.id}/escmano`).add({...v,createdAt:Date.now(),createdBy:myId()}),"Mención guardada");
  if(ok){["de","tipo","medio","fecha","tono","titulo","url","nota"].forEach(n=>delete S.drafts[k(n)]);S.escManoOpen=null;render()}};
