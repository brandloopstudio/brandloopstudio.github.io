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
A.mkSel=b=>{S[b.dataset.k]=b.dataset.v;render()};
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];

/* ---------- logos de las IA (dibujados a mano, simplificados) ---------- */
const ENG={
 chatgpt:{n:"ChatGPT",s:'<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#0d0d0d"/><g fill="none" stroke="#fff" stroke-width="1.35">'+[0,60,120,180,240,300].map(a=>`<rect x="10.1" y="4.2" width="4.4" height="8.6" rx="2.2" transform="rotate(${a} 12 12)"/>`).join("")+'</g></svg>'},
 claude:{n:"Claude",s:'<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#D97757"/><g stroke="#fff" stroke-linecap="round">'+Array.from({length:12},(_,i)=>{const a=(i*30+8)*Math.PI/180,r1=2.1,r2=i%2?6.2:8.3;return `<line x1="${(12+Math.cos(a)*r1).toFixed(2)}" y1="${(12+Math.sin(a)*r1).toFixed(2)}" x2="${(12+Math.cos(a)*r2).toFixed(2)}" y2="${(12+Math.sin(a)*r2).toFixed(2)}" stroke-width="${i%2?1.7:2.3}"/>`}).join("")+'</g></svg>'},
 gemini:{n:"Gemini",s:'<svg viewBox="0 0 24 24"><defs><linearGradient id="mkgem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c7dff"/><stop offset=".55" stop-color="#9168c0"/><stop offset="1" stop-color="#e5585e"/></linearGradient></defs><rect width="24" height="24" rx="6" fill="#fff"/><rect x=".5" y=".5" width="23" height="23" rx="5.5" fill="none" stroke="#e3e6ec"/><path d="M12 3.2C12.4 8 16 11.6 20.8 12 16 12.4 12.4 16 12 20.8 11.6 16 8 12.4 3.2 12 8 11.6 11.6 8 12 3.2Z" fill="url(#mkgem)"/></svg>'},
 perplexity:{n:"Perplexity",s:'<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="6" fill="#20808D"/><g fill="none" stroke="#fff" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="M12 3v18"/><path d="M12 9 6.2 3.8V9M12 9l5.8-5.2V9"/><path d="M4.6 9h14.8v6H4.6z"/><path d="M6.2 15v5.2L12 14.6l5.8 5.6V15"/></g></svg>'}};
const EKEYS=["chatgpt","claude","gemini","perplexity"];
try{window.BL_ENG=ENG}catch(e){}
const engLogo=(k,s=30)=>{const e=ENG[k];if(!e)return `<span class="mk-tag">${esc(k)}</span>`;return `<span class="mk-lg" style="width:${s}px;height:${s}px;border-radius:${Math.round(s*.28)}px" role="img" aria-label="${e.n}" ${tip(`<b>${e.n}</b>`)}>${e.s}</span>`};
const engKey=n=>{const x=String(n||"").toLowerCase().replace(/[^a-z]/g,"");return x.includes("chatgpt")||x.includes("openai")?"chatgpt":x.includes("claude")?"claude":x.includes("gemini")?"gemini":x.includes("perplexity")?"perplexity":x};
/* logos de redes: los de la app (DX_NET) */
const NETS=["Instagram","Facebook","LinkedIn","TikTok","X","YouTube","Prensa","Sitios y blogs"];
const netLogo=(n,s=30)=>{const d=(typeof DX_NET!=="undefined"&&(DX_NET[n]||DX_NET.Prensa))||null;return `<span class="mk-lg" style="width:${s}px;height:${s}px" role="img" aria-label="${esc(n)}" ${tip(`<b>${esc(n)}</b>`)}>${d?d.s:esc(n)}</span>`};
const NK={ig:"Instagram",fb:"Facebook",li:"LinkedIn",tt:"TikTok",yt:"YouTube"};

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
function rivals(c){return S.comps.filter(k=>inCtry(c,k)).map((k,i)=>({k,n:short(k.name),col:COL(i),mk:k.mk||null,th:THR[k.threat]||THR.baja}))}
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
  return `<article class="panel mk-det mk-fade" style="--rc:${r.col}"><div class="mk-row" style="gap:12px;flex-wrap:nowrap"><span class="mk-av" style="width:46px;height:46px;font-size:20px;border-radius:14px">${ini(r.n)}</span><div style="flex:1;min-width:0"><h3 class="mk-h3" style="margin:0 0 4px">${esc(r.n)}</h3><span class="mk-tag" style="--tc:${r.th[1]}"><i></i>${r.th[0]}</span></div></div>
   <div class="mk-meters" style="grid-template-columns:1fr 1fr"><div class="mk-m"><span>Precio de entrada</span><b style="font-size:17px;margin-bottom:0">${esc(m.price||r.k.pricing||"Sin dato")}</b></div><div class="mk-m"><span>Compite en</span><b style="font-size:17px;margin-bottom:0">${nc?nc+(nc===1?" país":" países"):"—"}</b></div></div>
   <div class="mk-sw"><div class="g"><h4>En qué es fuerte</h4><ul>${(m.str||r.k.does||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div><div class="r"><h4>Dónde falla</h4><ul>${(m.weak||r.k.doesnt||[]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div></div>
   ${m.beat||r.k.opportunity?`<div class="mk-box do" style="--bc:var(--accent)"><b>Cómo le gana ${esc(c.name)}</b>${esc(m.beat||r.k.opportunity)}</div>`:""}
   <div class="mk-row"><button class="btn sm" data-act="ask" data-q="${esc("Frente a "+r.n+", ¿cómo se diferencia "+c.name+"? Propón 3 mensajes y 2 ideas de contenido.")}">Ideas para diferenciarme</button><button class="btn sm ghost" data-act="compTab" data-v="cards">Ver ficha completa</button></div></article>`}
function netMatrix(c,R,self){const rows=[...(self&&self.nets?[{n:c.name,me:true,col:"var(--bc)",nets:self.nets}]:[]),...R.filter(r=>r.mk&&r.mk.nets).map(r=>({n:r.n,col:r.col,nets:r.mk.nets}))];if(rows.length<2)return "";
  const ks=Object.keys(NK).filter(k=>rows.some(r=>+r.nets[k]>0)),mx={};ks.forEach(k=>mx[k]=Math.max(...rows.map(r=>+r.nets[k]||0)));const all=Math.max(1,...ks.map(k=>mx[k]));
  return `<div class="mk-esc"><table class="mk-mx"><thead><tr><th>Marca</th>${ks.map(k=>`<th>${netLogo(NK[k],30)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>`<tr class="${r.me?"mk-me":""}"><td><span class="nm"><span class="mk-av" style="--rc:${r.col};width:28px;height:28px;font-size:13px;border-radius:9px">${ini(r.n)}</span>${esc(r.n)}${r.me?"<em>Tú</em>":""}</span></td>${ks.map(k=>{const v=+r.nets[k]||0,sz=v?12+Math.sqrt(v/all)*34:0;return `<td>${v?`<span class="mk-cell" style="--cc:color-mix(in srgb,${r.col} 28%,transparent)" ${tip(`<b>${esc(r.n)} en ${NK[k]}</b>${v.toLocaleString("es")} seguidores`)}><i style="width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px"></i><b>${fmtK(v)}</b>${v===mx[k]?`<span class="mk-crown" aria-label="Gana en ${NK[k]}">1</span>`:""}</span>`:`<span class="hint">—</span>`}</td>`}).join("")}</tr>`).join("")}</tbody></table></div>`}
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
  const row=(n,col,list,me)=>`<div class="r ${me?"mk-me":""}" style="--rc:${col}"><span class="n"><span class="mk-av" style="--rc:${col};width:24px;height:24px;font-size:12px;border-radius:8px">${ini(n)}</span><span style="overflow:hidden;text-overflow:ellipsis">${esc(n)}</span></span>${cols.map(k=>me?(mine.includes(k)?`<i class="d" ${tip(`<b>${esc(c.name)}</b>Ya está en ${esc(k)}`)}></i>`:exp.includes(k)?`<i class="d x" ${tip(`<b>${esc(c.name)}</b>Explorando ${esc(k)}`)}></i>`:`<i class="d o"></i>`):(list.includes(k)?`<i class="d" ${tip(`<b>${esc(n)}</b>Compite en ${esc(k)}`)}></i>`:`<i class="d o"></i>`)).join("")}</div>`;
  return `<div class="mk-ctry" style="--n:${cols.length}"><div class="r h"><span></span>${cols.map(k=>`<span title="${esc(k)}">${esc(ab[k]||k)}</span>`).join("")}</div>${row(c.name,"var(--bc)",mine,true)}${R.filter(r=>r.mk&&r.mk.countries).map(r=>row(r.n,r.col,r.mk.countries,false)).join("")}</div>
   <div class="mk-legs"><span><i style="background:var(--muted);border-radius:50%"></i>Tiene presencia</span>${exp.length?`<span><i style="border:2px dashed var(--bc);border-radius:50%;background:none"></i>${esc(c.name)} lo está explorando</span>`:""}</div>`}
function compSumMk(c){const m=S.compSum||{},R=rivals(c),self=m.mkSelf||null,ax=m.mkAxes||{x:"Precio",xl:["Económico","Premium"],y:"Valor que entrega",yl:["Básico","Completo"]};
  if(!R.length)return emptyBox("Aún no hay competidores mapeados","La investigación semanal los agrega aquí, o puedes sumar uno a mano.");
  const on=R.find(r=>r.k.id===S.mkRiv)||R.slice().sort((a,b)=>b.th[2]-a.th[2])[0];
  const hiL=R.filter(r=>r.k.threat==="alta"),cheap=R.filter(r=>r.mk&&r.mk.priceN>0).sort((a,b)=>a.mk.priceN-b.mk.priceN)[0];
  let lose=null;if(self&&self.nets){lose=Object.keys(NK).filter(k=>+self.nets[k]>0).map(k=>{const best=Math.max(0,...R.map(r=>+(r.mk&&r.mk.nets&&r.mk.nets[k])||0));return [k,best/Math.max(1,+self.nets[k]||0)]}).sort((a,b)=>b[1]-a[1])[0]}
  const hl=m.verdict||`${c.name} compite con ${R.length} marcas; ${hiL.length} son una amenaza alta.`;
  const extra=(m.eco||[]).length||(m.points||[]).length;const nm=netMatrix(c,R,self),pl=priceLadder(c,R),cm=ctryMatrix(c,R,self);
  return `<div class="mk">${lead("La conclusión",hl,m.verdictSub||"",[[hiL.length,"Con amenaza alta",hiL.map(r=>r.n).join(", ")],...(cheap?[[esc(cheap.mk.price.replace(/^Desde /,"").split(" ·")[0]),"El más barato",cheap.n]]:[]),...(lose?[[netLogo(NK[lose[0]],32),"Donde más te ganan",NK[lose[0]]+", en seguidores"]]:[])])}
   <div class="mk-riv">${R.map(r=>`<button class="mk-rv ${on&&on.k.id===r.k.id?"on":""}" style="--rc:${r.col};--thc:${r.th[1]}" ${sel("mkRiv",r.k.id)}><span class="hd"><span class="mk-av">${ini(r.n)}</span><b>${esc(r.n)}</b></span><span class="mk-th" aria-label="${r.th[0]}">${[1,2,3].map(i=>`<i class="${i<=r.th[2]?"on":""}"></i>`).join("")}</span><span class="p">${r.th[0]}${r.mk&&r.mk.price?" · "+esc(r.mk.price.split(" ·")[0]):""}</span></button>`).join("")}</div>
   <div class="mk-g2">${panel("Mapa de posicionamiento","Dónde está cada marca en la mente del cliente. Toca un punto para ver a ese competidor.",compMapMk(c,R,on&&on.k.id,self,ax))}${rivDetail(on,c)}</div>
   ${nm?panel("Quién gana en cada red","Seguidores de cada marca por red. La corona marca al que más tiene en cada una.",nm):""}
   ${pl||cm?`<div class="mk-g2 eq">${pl?panel("Precios de entrada","Lo que cuesta empezar con cada uno, por mes.",pl):""}${cm?panel("Dónde compite cada uno","Países donde cada marca tiene presencia.",cm):""}</div>`:""}
   ${(m.win||[]).length||(m.threats||[]).length||(m.actions||[]).length?`<section class="mk-g3">${[["Dónde puedes ganar",m.win,"var(--ok)"],["Cuidado con",m.threats,"var(--bad)"],["Qué hacer ahora",m.actions,"var(--accent)"]].filter(x=>(x[1]||[]).length).map(([h,l,col])=>`<article class="panel" style="border-top:4px solid ${col}"><h2 style="font-size:17px;margin:0">${h}</h2><ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:14.5px;line-height:1.45">${l.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></article>`).join("")}</section>`:""}
   ${extra?`<details class="mk-more"><summary>Más detalle: diagnóstico por frente y marcador de diferenciadores</summary><div class="mk">${typeof ecoPanel==="function"?ecoPanel(m,c):""}${typeof compPointsPanel==="function"?compPointsPanel(m,c):""}</div></details>`:""}</div>`}
viewComp=function(c){
  const t=S.compTab||"sum";const up=S.comps.length?Math.max(...S.comps.map(k=>k.updatedAt||0)):0;
  const tabs=`<div class="mk-tabs" role="tablist" aria-label="Secciones de competencia">${[["sum","Resumen"],["map","Posicionamiento"],["bench","Quién ofrece qué"],["ads","Anuncios"],["cards","Fichas"],["inv","Investigar"]].map(([k,l])=>`<button role="tab" data-act="compTab" data-v="${k}" aria-selected="${t===k}">${l}</button>`).join("")}</div>`;
  const head=`<section class="greet"><div class="hello"><h1>Competencia</h1><p class="sub">Quién compite con ${esc(c.name)} en ${esc(ctryName(c))}, en qué te gana y dónde está tu oportunidad${up?" · actualizado el "+esc(fmtTs(up)):""}.</p></div>
   ${S.comps.length?`<div class="kpi"><span class="lbl">Competidores</span><span class="num">${S.comps.filter(k=>inCtry(c,k)).length}</span></div>`:""}
   ${S.canWrite?`<button class="btn ink lg" data-act="toggleComp">${ic("plus")} Agregar competidor</button>`:""}</section>
   ${S.showNewComp?compForm():""}${nightCompPanel(c)}${tabs}`;
  if(t==="cards"){const h=_oComp(c),ot=compTabs(),i=h.indexOf(ot);return i<0?h:head+h.slice(i+ot.length)}
  const body=t==="sum"?compSumMk(c):t==="ads"?compAppBar()+compAdsView(S.compSum||{},c):t==="map"?compMapView(S.compSum||{},c):t==="bench"?compAppBar()+benchPpx(c)+compBenchView(S.compSum||{},c):t==="inv"?researchView(c):"";
  return head+body};

/* =====================================================================
   SOCIAL LISTENING: tú frente a tu competencia, red por red
   ===================================================================== */
function escRows(x,c){const riv=typeof DX_RIV!=="undefined"?DX_RIV:["#2f4b7c","#1f7a75","#7a4e7e","#b5654a","#5f7a3a"];
  return [{n:c.name,me:true,col:"var(--bc)",l:x.r30.filter(m=>m.origen!=="propio")},...x.riv.map((r,i)=>({n:r.nombre,col:riv[i%riv.length],l:(r.menciones||[]).filter(m=>m&&m.c&&escIn(m.fecha,x.hasta,30))}))]}
const sCol=s=>s==null?"var(--muted)":s>20?"var(--ok)":s<0?"var(--bad)":"var(--warn)";
function escNetMatrix(x,c){const rows=escRows(x,c);if(rows.length<2)return "";const cnt=(r,n)=>r.l.filter(m=>dxNetOf(m.canal)===n).length;
  const ns=NETS.filter(n=>rows.some(r=>cnt(r,n)));const mx={};ns.forEach(n=>mx[n]=Math.max(...rows.map(r=>cnt(r,n))));const all=Math.max(1,...ns.map(n=>mx[n]));
  return `<div class="mk-esc"><table class="mk-mx"><thead><tr><th>Marca</th><th>Total</th>${ns.map(n=>`<th>${netLogo(n,30)}</th>`).join("")}</tr></thead><tbody>${rows.map(r=>{const s=escNsr(r.l);return `<tr class="${r.me?"mk-me":""}"><td><span class="nm"><i class="dx-sw" style="background:${r.col}"></i>${esc(cut(r.n,24))}${r.me?"<em>Tú</em>":""}</span></td><td><b style="font:600 18px/1 var(--display)">${r.l.length}</b><div style="font-size:12px;font-weight:700;color:${sCol(s)}" ${tip("<b>Sentimiento neto</b>Positivas menos negativas, de −100 a +100")}>${s==null?"—":(s>0?"+":"")+s}</div></td>${ns.map(n=>{const l=r.l.filter(m=>dxNetOf(m.canal)===n),v=l.length,ss=escNsr(l),sz=v?14+Math.sqrt(v/all)*28:0;
    return `<td>${v?`<span class="mk-cell" style="--cc:color-mix(in srgb,${sCol(ss)} 32%,transparent)" ${tip(`<b>${esc(r.n)} · ${esc(n)}</b>${v} ${v===1?"mención":"menciones"} · sentimiento ${ss==null?"neutral":(ss>0?"+":"")+ss}`)}><i style="width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px"></i><b>${v}</b>${v===mx[n]&&rows.filter(q=>cnt(q,n)===v).length===1?`<span class="mk-crown" aria-label="Más menciones en ${esc(n)}">1</span>`:""}</span>`:`<span class="hint">—</span>`}</td>`}).join("")}</tr>`}).join("")}</tbody></table></div>
   <div class="mk-legs"><span><i style="background:color-mix(in srgb,var(--ok) 50%,transparent);border-radius:50%"></i>Se habla bien</span><span><i style="background:color-mix(in srgb,var(--warn) 50%,transparent);border-radius:50%"></i>Mixto</span><span><i style="background:color-mix(in srgb,var(--bad) 50%,transparent);border-radius:50%"></i>Se habla mal</span><span>El tamaño del círculo es la cantidad de menciones; la corona marca a quien más se menciona en esa red.</span></div>`}
function escSentBars(x,c){const rows=escRows(x,c);
  return `<div class="mk-sent">${rows.map(r=>{const t=r.l.length||1,p=r.l.filter(m=>m.c.sentimiento==="positivo").length,ng=r.l.filter(m=>m.c.sentimiento==="negativo").length,o=r.l.length-p-ng,s=escNsr(r.l);
    const seg=(v,col,l)=>v?`<i style="width:${v/t*100}%;background:${col}" ${tip(`<b>${esc(r.n)}</b>${v} ${l}`)}>${v/t>.12?Math.round(v/t*100)+"%":""}</i>`:"";
    return `<div class="mk-sr"><span class="nm"><i class="dx-sw" style="background:${r.col}"></i><span>${esc(r.n)}</span></span><div class="bar">${seg(p,"var(--ok)","positivas")}${seg(o,"color-mix(in srgb,var(--muted) 70%,transparent)","neutrales o mixtas")}${seg(ng,"var(--bad)","negativas")}</div><b style="color:${sCol(s)}">${s==null?"—":(s>0?"+":"")+s}</b></div>`}).join("")}</div>
   <div class="mk-legs"><span><i style="background:var(--ok)"></i>Positivas</span><span><i style="background:color-mix(in srgb,var(--muted) 70%,transparent)"></i>Neutrales o mixtas</span><span><i style="background:var(--bad)"></i>Negativas</span><span>A la derecha, el sentimiento neto</span></div>`}
function escVsTitle(x,c){const rows=escRows(x,c),me=rows[0],tot=rows.reduce((a,r)=>a+r.l.length,0),top=rows.slice().sort((a,b)=>b.l.length-a.l.length)[0];
  const best=rows.map(r=>[r,escNsr(r.l)]).filter(z=>z[1]!=null).sort((a,b)=>b[1]-a[1])[0];
  return `${top.me?c.name+" es la marca más mencionada":top.n+" se menciona más que "+c.name} en redes y medios: ${tot?Math.round(me.l.length/tot*100):0} % de las menciones son tuyas${best?`; ${best[0].me?"y de ti se habla mejor que de nadie":"de quien mejor se habla es "+best[0].n}`:""}.`}
const _oEsc=viewEscucha;
viewEscucha=function(c){const h=_oEsc(c).replace(/(\d) %/g,"$1&nbsp;%");if(escGate(c,"Social listening","listen"))return h;const x=escCtx(c);if(!x||!x.riv.length)return h;
  const blk=`<article class="panel mk-fade"><div class="ph"><div class="t"><h2>Tú frente a tu competencia, red por red</h2><span class="s">${esc(escVsTitle(x,c))}</span></div><button class="btn sm ghost" data-act="view" data-v="escComp">Ver comparación</button></div>${escNetMatrix(x,c)}</article>`;
  const i=h.indexOf('<section class="dx-g2">');return i<0?h+blk:h.slice(0,i)+blk+h.slice(i)};
const _oEscComp=viewEscComp;
viewEscComp=function(c){const h=_oEscComp(c).replace(/(\d) %/g,"$1&nbsp;%");if(escGate(c,"Competencia","comp"))return h;const x=escCtx(c);if(!x||!x.riv.length)return h;
  const blk=`<article class="panel mk-fade"><div class="ph"><div class="t"><h2>En qué red se habla de cada marca</h2><span class="s">${esc(escVsTitle(x,c))} Redes, prensa y sitios, últimos 30 días.</span></div></div>${escNetMatrix(x,c)}</article>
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
    d.rows.forEach(r=>Object.entries(r.r||{}).forEach(([k,v])=>{if(v&&!off(k))put(engKey(k),r.q,v.rank,v.pos||(v.m?matches(v.rank,c.name)||-1:0),v.snip)}))}
  else{const last=latestByEngine(geoRuns(c));Object.keys(last).forEach(en=>{const e=engKey(en);(last[en].results||[]).forEach(x=>put(e,x.prompt,x.ranking,x.brandPos||matches(x.ranking,c.name)))});
    if(d&&d.rows)d.rows.forEach(r=>Object.entries(r.r||{}).forEach(([k,v])=>{const e=engKey(k);if(v&&!(M.eng[e]&&M.eng[e][r.q])&&!off(k))put(e,r.q,v.m?[c.name]:[],v.m?-1:0,v.snip)}))}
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
viewGeo=function(c){
  if(!geoCtry(c))return geoPick(c);
  const prompts=geoP(c),gr=S.geoRun,M=iaModel(c),me=M.brands.find(b=>b.me)||{hits:0,tot:0,by:{}};
  const head=`<section class="greet"><div class="hello"><h1>Visibilidad en IA</h1><p class="sub">Cuando alguien en ${esc(geoCtry(c))} le pregunta a una IA por tu categoría, ¿te recomienda a ti o a tu competencia?</p></div>
   ${me.tot?`<div class="kpi"><span class="lbl">Te recomiendan</span><span class="num">${me.hits}<small>de ${me.tot}</small></span></div>`:""}
   <button class="btn ink lg" data-act="geoClaude" ${S.canWrite&&prompts.length&&!gr.running?"":"disabled"}>${ic("spark")} Medir en las IA ahora</button></section>
   ${gr.running?`<div class="thinkrow thinking">${loopSvg()} ${esc(gr.label||"Preguntando a las IA")} · ${prompts.length} búsquedas, tres veces cada una. Tarda unos minutos… <button class="btn sm" data-act="stopGeo">${ic("stop")} Detener</button></div>`:""}${gr.error?errLine(gr.error):""}`;
  const setup=`<details class="mk-more"><summary>Cómo se mide y qué búsquedas se hacen</summary><div class="mk">${nightGeoPanel(c)}
   <article class="panel"><div class="ph"><div class="t"><h2>Búsquedas a medir en ${esc(geoCtry(c))}</h2><span class="s">Las preguntas que haría tu cliente ideal. Una por línea.</span></div>${S.canWrite?`<button class="btn sm" data-act="geoManual">${S.geoManual?"Cerrar":"Registrar otra IA a mano"}</button>`:""}</div>
    ${S.geoManual?geoManualForm(c,prompts):""}
    ${S.canWrite?`<form data-form="geoPrompts" style="display:flex;flex-direction:column;gap:10px"><textarea id="geo-prompts" data-draft="geo-prompts-${esc(c.id)}-${esc(geoCtry(c))}" style="min-height:140px">${esc(prompts.join("\n"))}</textarea><div class="mk-row"><button class="btn ink sm">Guardar búsquedas</button><button type="button" class="btn sm" data-act="ask" data-q="${esc("Con base en mi visibilidad en IA y mi competencia, dame un plan de 5 acciones para que "+c.name+" aparezca más en respuestas de ChatGPT, Gemini, Claude y Perplexity.")}">Plan para subir en IA con Loop</button></div></form>`:`<div class="inner">${prompts.map(esc).join("<br>")}</div>`}</article></div></details>`;
  if(!M.keys.length||!M.prompts.length)return head+emptyBox("Todavía no hay mediciones en "+geoCtry(c),"Pulsa «Medir en las IA ahora» y aquí verás qué IA te recomienda y en qué lugar, frente a tu competencia.")+setup;
  const eng=M.keys.map(e=>({e,...(me.by[e]||{h:0,t:0,best:0})})),rate=x=>x.t?x.h/x.t:0,best=eng.slice().sort((a,b)=>rate(b)-rate(a))[0],worst=eng.slice().sort((a,b)=>rate(a)-rate(b))[0];
  const rival=M.brands.find(b=>!b.me),EN=e=>(ENG[e]||{n:e}).n;
  const hl=`${EN(best.e)} te recomienda en ${best.h} de ${best.t} búsquedas${worst.e!==best.e?`; ${EN(worst.e)} ${worst.h?"solo en "+worst.h:"todavía no te nombra"}`:""}.${rival&&rival.hits>me.hits?` ${short(rival.n)} aparece en ${rival.hits} de ${rival.tot} respuestas.`:""}`;
  const qi=Math.max(0,Math.min(M.prompts.length-1,+S.mkIaQ||0)),q=M.prompts[qi];
  const cards=`<section class="mk-eng">${eng.map(x=>{const p=rate(x),pv=M.prev[x.e],d=pv!=null?x.h-pv:null;return `<div class="mk-ec mk-fade"><div class="hd">${engLogo(x.e,46)}${ring(p,p>=.6?"var(--ok)":p>=.3?"var(--warn)":"var(--bad)")}</div>
    <div class="big">${x.h?`Te nombra en ${x.h} de ${x.t} búsquedas`:"Todavía no te nombra"}<em>${x.best?`Mejor lugar: #${x.best}`:"Ninguna respuesta te menciona"}${d?` · <span class="${d>0?"mk-up":"mk-dn"}">${d>0?"▲ +":"▼ "}${d}</span> desde la medición anterior`:""}</em></div>
    <div class="mk-pdots" aria-label="Tu lugar en cada búsqueda">${M.prompts.map(qq=>{const z=(M.eng[x.e]||{})[qq];const ps=z?z.pos:0;return `<span class="${ps<0?"p3":posCls(ps)}" ${tip(`<b>${esc(qq)}</b>${ps>0?"Lugar #"+ps:ps<0?"Te menciona":"No apareces"}`)}>${ps>0?"#"+ps:ps<0?"✓":"–"}</span>`}).join("")}</div></div>`}).join("")}</section>`;
  const matrix=`<div class="mk-esc"><table class="mk-mx"><thead><tr><th>Marca</th>${M.keys.map(e=>`<th>${engLogo(e,32)}</th>`).join("")}</tr></thead><tbody>${M.brands.map((b,i)=>`<tr class="${b.me?"mk-me":""}"><td><span class="nm"><span class="mk-av" style="--rc:${rivCol(c,b.n)};width:28px;height:28px;font-size:13px;border-radius:9px">${ini(b.n)}</span>${esc(cut(short(b.n),22))}${b.me?"<em>Tú</em>":""}</span></td>${M.keys.map(e=>{const z=b.by[e]||{};return `<td>${z.h?`<span class="mk-pos ${z.avg?posCls(z.avg):"p3"}" ${tip(`<b>${esc(short(b.n))} en ${EN(e)}</b>Aparece en ${z.h} de ${z.t} búsquedas${z.avg?" · lugar promedio "+(Math.round(z.avg*10)/10).toLocaleString("es"):""}${z.best?" · mejor lugar #"+z.best:""}`)}>${z.avg?"#"+Math.round(z.avg):"✓"}<small>${z.h} de ${z.t}</small></span>`:`<span class="mk-pos p0" ${tip(`<b>${esc(short(b.n))} en ${EN(e)}</b>No aparece`)}>—</span>`}</td>`}).join("")}</tr>`).join("")}</tbody></table></div>`;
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
})();
