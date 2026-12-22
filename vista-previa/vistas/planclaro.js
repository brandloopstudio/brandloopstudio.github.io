/* Plan 2027 · Estrategia del trimestre · Plan del mes, con el estilo de Métricas por red.
   Una sola forma de leer las tres páginas:
   1) a la izquierda se elige el periodo (el año y sus trimestres, el trimestre y sus meses, el mes y sus semanas);
   2) a la derecha, el resumen de ese periodo: 4 números grandes y «Lo más importante» en frases cortas;
   3) abajo, lo que se hace en ese periodo en tarjetas: cada tarjeta abre su ficha (qué es, cuándo, dónde, cuánto cuesta, por qué);
   4) el resto del plan queda en secciones plegables, cerradas al abrir la página.
   Usa las utilidades de index.html (esc, money, finOf…) y las de plan.js (window.PLX). */
(function(){
"use strict";
if(typeof S==="undefined"||typeof A==="undefined")return;
const X=()=>window.PLX||{};
const L=x=>Array.isArray(x)?x:[];
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MESC=["ene","feb","mar","abr","may","jun","jul","ago","sept","oct","nov","dic"];
const cap=s=>String(s||"").charAt(0).toUpperCase()+String(s||"").slice(1);
const fmtN=n=>Math.round(Number(n)||0).toLocaleString("en-US");
const fm=(n,cur)=>(cur==="USD"?"$":"Q ")+fmtN(n);
const fmk=(n,cur)=>{const a=Math.abs(n),p=cur==="USD"?"$":"Q ";return a>=1e6?p+(n/1e6).toFixed(1).replace(/\.0$/,"")+"M":a>=1e4?p+Math.round(n/1e3)+"k":a>=1e3?p+(n/1e3).toFixed(1).replace(/\.0$/,"")+"k":p+fmtN(n)};
const fs=(v,u)=>v==null||v===""?"":(u==="$"||u==="Q")&&Math.abs(v)>=1e4?(u==="$"?"$":"Q ")+(Math.abs(v)>=1e6?(v/1e6).toFixed(1).replace(/\.0$/,"")+"M":Math.round(v/1e3)+"k"):fu(v,u);
const fu=(v,u)=>u==="$"?"$"+fmtN(v):u==="Q"?"Q "+fmtN(v):u==="%"?fmtN(v)+" %":fmtN(v);
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\(ejemplo\)/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const andJoin=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];
const clamp=p=>Math.max(0,Math.min(100,Math.round(Number(p)||0)));

/* íconos de línea, del mismo trazo que el resto de la app */
const P={
 cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
 pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 coin:'<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.7 0-2.8.9-2.8 2s1 1.7 2.8 2 2.8.9 2.8 2.1-1.2 1.9-2.8 1.9c-1.3 0-2.4-.5-2.9-1.3M12 6.5V8M12 16v1.5"/>',
 why:'<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 16.6v.2"/>',
 target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
 bolt:'<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 chev:'<path d="m9 6 6 6-6 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 dn:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 star:'<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5 2.7.9-5.6-4-3.9 5.6-.8z"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 user:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>',
 chat:'<path d="M5 18.5V6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9z"/>',
 chart:'<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>'
};
const I=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||P.star}</svg>`;

/* tipos de acción del plan del año: color y nombre que se leen sin leyenda */
const KIND={
 stand:["Evento con stand","#ff8a3d"],networking:["Evento","#ffb347"],premio:["Premiación","#f5c542"],gremial:["Gremial","#4fd1c5"],
 pauta:["Pauta","#6aa8ff"],contenido:["Contenido","#b78bff"],
 lanzamiento:["Lanzamiento","#ff8a3d"],temporada:["Temporada","#f5c542"],alianza:["Alianza","#4fd1c5"],embudo:["Embudo","#6aa8ff"],
 pieza:["Publicación","#b78bff"],plan:["Del plan","#6aa8ff"],activacion:["Activación","#ff8a3d"],campana:["Campaña","#f5c542"],accion:["Acción","#4fd1c5"]
};
const kindOf=k=>KIND[String(k||"").toLowerCase()]||["Acción","#8d94a1"];

/* ================= estilos ================= */
function css(){
  if(document.getElementById("pv-css"))return;
  const st=document.createElement("style");st.id="pv-css";st.textContent=`
.pv{--ck:#07090d;--ck2:rgba(255,255,255,.045);--ckl:rgba(255,255,255,.08);--ckt:#eef0f4;--ckm:#8d94a1;--pa:#ff7a1a;display:flex;flex-direction:column;gap:22px;min-width:0}
.pv *{box-sizing:border-box}
@keyframes pvup{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.pv .pv-a{animation:pvup 480ms cubic-bezier(.23,1,.32,1) both}
@media(prefers-reduced-motion:reduce){.pv .pv-a,.pv-dr,.pv-dr .pn{animation:none!important;transition:none!important}}
.pv-note{display:flex;gap:12px;align-items:flex-start;padding:14px 18px;border-radius:18px;background:var(--ck);color:var(--ckt);border:1px solid color-mix(in srgb,#f5c542 35%,var(--ckl));font-size:14.5px;line-height:1.5}
.pv-note svg{color:#f5c542;flex:none;margin-top:2px}
/* ---------- selector + resumen ---------- */
.pv-lay{display:grid;grid-template-columns:minmax(250px,300px) minmax(0,1fr);gap:20px;align-items:start}
@media(max-width:980px){.pv-lay{grid-template-columns:1fr}}
.pv-rail{position:sticky;top:16px;display:flex;flex-direction:column;gap:6px;padding:16px 12px;border-radius:30px;background:var(--ck);color:var(--ckt);overflow:hidden;isolation:isolate;box-shadow:0 24px 60px rgba(0,0,0,.25)}
.pv-rail::before,.pv-sum::before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(70% 55% at 100% 0%,color-mix(in srgb,var(--pa) 22%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.028) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.028) 1px,transparent 1px) 0 0/26px 100%}
@media(max-width:980px){.pv-rail{position:static;flex-direction:row;overflow-x:auto;border-radius:22px;padding:10px}.pv-rail .rl{display:none}}
.pv-rail .rl{font-size:13px;font-weight:600;color:var(--ckm);padding:0 8px 6px}
.pv-ri{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:12px;min-height:58px;padding:8px 10px 8px 8px;border-radius:18px;color:#8d94a1;cursor:pointer;flex:none;transition:background 320ms cubic-bezier(.23,1,.32,1),color 320ms,transform 320ms cubic-bezier(.23,1,.32,1)}
.pv-ri:hover{background:rgba(255,255,255,.05);color:#d8dce3}
.pv-ri:focus-visible{outline:2px solid var(--pa);outline-offset:2px}
.pv-ri .ch{width:42px;height:42px;flex:none;border-radius:50%;display:grid;place-items:center;font:700 13px/1 var(--display);background:#15171c;color:#c3c8d1;box-shadow:0 0 0 1px rgba(255,255,255,.08);transition:box-shadow 320ms,transform 320ms cubic-bezier(.23,1,.32,1),background 320ms}
.pv-ri .tx{display:grid;gap:2px;line-height:1.2;min-width:0}
.pv-ri .tx b{font-size:15px;color:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-ri .tx em{font-style:normal;font-size:12px;opacity:.85;white-space:nowrap}
.pv-ri .nw{margin-left:auto;font-size:11px;font-weight:700;color:var(--pa);white-space:nowrap}
.pv-ri.on{color:#fff;background:rgba(255,255,255,.07);transform:translateX(4px)}
.pv-ri.on .ch{background:radial-gradient(circle at 50% 30%,#ff9a4d,#e85d0c 75%);color:#fff;transform:scale(1.06);box-shadow:0 0 0 1px rgba(255,255,255,.14),0 0 22px rgba(255,122,26,.55)}
.pv-ri.on .tx b{font-size:16.5px}
@media(max-width:980px){.pv-ri.on{transform:none}}
.pv-sum{position:relative;min-width:0;display:flex;flex-direction:column;gap:16px;padding:22px;border-radius:30px;background:var(--ck);color:var(--ckt);overflow:hidden;isolation:isolate;box-shadow:0 24px 60px rgba(0,0,0,.22)}
.pv-sh{display:flex;align-items:flex-start;gap:14px;flex-wrap:wrap}
.pv-sh .bd{width:56px;height:56px;flex:none;border-radius:50%;display:grid;place-items:center;font:700 16px/1 var(--display);color:#fff;background:radial-gradient(circle at 50% 30%,#ff9a4d,#e85d0c 75%);box-shadow:0 0 0 1px rgba(255,255,255,.1),0 10px 34px rgba(255,122,26,.45)}
.pv-sh .hd{flex:1 1 260px;min-width:0}
.pv-sh h2{margin:0;font:700 26px/1.15 var(--display);letter-spacing:-.02em;color:#fff}
.pv-sh p{margin:6px 0 0;font-size:15px;line-height:1.5;color:#c3c8d1;max-width:72ch}
.pv-st{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--ckl);font-size:13px;color:#d8dce3;white-space:nowrap}
.pv-st i{width:8px;height:8px;border-radius:50%;background:var(--sc,#3ddc84);box-shadow:0 0 10px var(--sc,#3ddc84)}
.pv-kg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
@media(max-width:1200px){.pv-kg{grid-template-columns:repeat(2,minmax(0,1fr))}}
.pv-k{position:relative;display:flex;flex-direction:column;gap:6px;padding:16px;border-radius:20px;background:var(--ck2);min-width:0;isolation:isolate}
.pv-k::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;padding:1px;background:linear-gradient(140deg,rgba(255,255,255,.14),rgba(255,255,255,.02) 40%,rgba(255,122,26,.3));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.pv-k .l{font-size:13px;font-weight:600;color:var(--ckm);line-height:1.3}
.pv-k .v{font:700 32px/1.05 var(--display);letter-spacing:-.02em;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 0 24px rgba(255,122,26,.35);overflow-wrap:anywhere}
.pv-k .v small{font-size:15px;font-weight:600;margin-left:4px;color:#c3c8d1;text-shadow:none}
.pv-k .s{font-size:13px;line-height:1.35;color:#c3c8d1}
.pv-k .s.ok{color:#3ddc84}.pv-k .s.bad{color:#ff6b6b}.pv-k .s.mid{color:#f5c542}
.pv-imp{padding:16px 18px;border-radius:20px;background:linear-gradient(140deg,rgba(255,122,26,.12),rgba(255,255,255,.03));border:1px solid rgba(255,122,26,.28)}
.pv-imp h3{margin:0 0 12px;font-size:16px;color:#fff}
.pv-imp ul{list-style:none;margin:0;padding:0;display:grid;gap:11px}
.pv-imp li{display:flex;gap:11px;align-items:flex-start;font-size:15px;line-height:1.45;color:#e3e6ec}
.pv-imp li>i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.08);color:#c3c8d1}
.pv-imp li>i svg{width:14px;height:14px}
.pv-imp li.up>i{background:rgba(61,220,132,.16);color:#3ddc84}
.pv-imp li.dn>i{background:rgba(255,107,107,.16);color:#ff6b6b}
.pv-imp li.star>i{background:rgba(255,122,26,.25);color:#fff}
.pv-imp li b{color:#fff;font-weight:600}
/* ---------- secciones ---------- */
.pv-g{display:grid;gap:12px}
.pv-g>h3{margin:4px 2px 0;font:600 17px/1.2 var(--display);color:var(--fg);display:flex;align-items:center;gap:12px}
.pv-g>h3::after{content:"";flex:1;height:1px;background:var(--line)}
.pv-g>p.lead{margin:-4px 2px 0;font-size:14px;color:var(--muted);line-height:1.5}
.pv-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
.pv-c{all:unset;box-sizing:border-box;position:relative;display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:22px;background:var(--ck);color:var(--ckt);cursor:pointer;isolation:isolate;min-height:150px;box-shadow:0 10px 30px rgba(0,0,0,.12);transition:transform 260ms cubic-bezier(.23,1,.32,1),box-shadow 260ms}
.pv-c::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;padding:1px;background:linear-gradient(140deg,rgba(255,255,255,.14),rgba(255,255,255,.02) 45%,color-mix(in srgb,var(--kc) 45%,transparent));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.pv-c:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(0,0,0,.22)}
.pv-c:focus-visible{outline:2px solid var(--pa);outline-offset:3px}
.pv-c .tp{display:flex;align-items:center;gap:10px}
.pv-c .dt{display:grid;place-items:center;min-width:46px;height:46px;padding:0 6px;border-radius:14px;background:rgba(255,255,255,.06);text-align:center;line-height:1}
.pv-c .dt b{font:700 17px/1 var(--display);color:#fff}
.pv-c .dt em{font-style:normal;font-size:11px;font-weight:600;color:var(--ckm);text-transform:uppercase;letter-spacing:.04em;margin-top:3px;display:block}
.pv-c .ty{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:#c3c8d1}
.pv-c .ty i{width:8px;height:8px;border-radius:50%;background:var(--kc);box-shadow:0 0 10px var(--kc)}
.pv-c h4{margin:0;font:600 17px/1.3 var(--display);color:#fff}
.pv-c p{margin:0;font-size:13.5px;line-height:1.45;color:#a9afba}
.pv-c .ft{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:#c3c8d1}
.pv-c .ft b{color:#fff;font-weight:600}
.pv-c .go{display:inline-flex;align-items:center;gap:4px;color:var(--pa);font-weight:600}
.pv-c .go svg{width:15px;height:15px}
.pv-empty{padding:22px;border-radius:22px;background:var(--ck);color:#a9afba;font-size:14.5px;line-height:1.5}
/* metas y objetivos */
.pv-goals{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
.pv-gl{all:unset;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:22px;background:var(--ck);color:var(--ckt);cursor:pointer;transition:transform 260ms cubic-bezier(.23,1,.32,1)}
.pv-gl:hover{transform:translateY(-3px)}
.pv-gl:focus-visible{outline:2px solid var(--pa);outline-offset:3px}
.pv-gl .l{font-size:13.5px;font-weight:600;color:#c3c8d1;line-height:1.35}
.pv-gl .nb{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.pv-gl .nb b{font:700 28px/1 var(--display);color:#fff;font-variant-numeric:tabular-nums}
.pv-gl .nb b.sm{font-size:19px;line-height:1.2}
.pv-gl .nb span{font-size:13px;color:var(--ckm)}
.pv-bar{position:relative;height:8px;border-radius:6px;background:rgba(255,255,255,.08);overflow:visible}
.pv-bar>i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#e85d0c,#ffb347)}
.pv-bar>u{position:absolute;top:-4px;bottom:-4px;width:2px;background:#fff;border-radius:2px;opacity:.8}
.pv-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
.pv-steps span{display:grid;gap:3px;padding:7px 6px;border-radius:10px;background:rgba(255,255,255,.04);text-align:center;font-size:11.5px;color:var(--ckm)}
.pv-steps span b{font:600 13.5px/1 var(--display);color:#d8dce3}
.pv-steps span.on{background:rgba(255,122,26,.18);color:#ffd2b0}.pv-steps span.on b{color:#fff}
.pv-gl .stt{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:#d8dce3}
.pv-gl .stt i{width:8px;height:8px;border-radius:50%;background:var(--sc)}
/* secciones plegables */
.pv-more{display:grid;gap:10px}
.pv-acc{border-radius:22px;background:var(--ck);color:var(--ckt);overflow:hidden}
.pv-acc>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:14px;padding:16px 18px}
.pv-acc>summary::-webkit-details-marker{display:none}
.pv-acc>summary:focus-visible{outline:2px solid var(--pa);outline-offset:-2px;border-radius:22px}
.pv-acc>summary .ic{width:40px;height:40px;flex:none;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.06);color:#ffb37a}
.pv-acc>summary .tt{display:grid;gap:3px;flex:1;min-width:0}
.pv-acc>summary .tt b{font:600 16px/1.25 var(--display);color:#fff}
.pv-acc>summary .tt span{font-size:13px;color:var(--ckm);line-height:1.35}
.pv-acc>summary .ar{color:var(--ckm);transition:transform 260ms cubic-bezier(.23,1,.32,1)}
.pv-acc[open]>summary .ar{transform:rotate(180deg)}
.pv-acc .bd{padding:4px 18px 20px;display:grid;gap:16px;font-size:14.5px;line-height:1.5;color:#d8dce3}
.pv-acc .bd p{margin:0}
.pv-acc .bd .lb{display:block;font-size:12.5px;font-weight:600;color:var(--ckm);margin-bottom:6px}
.pv-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.pv-box{padding:14px 16px;border-radius:16px;background:var(--ck2);border:1px solid var(--ckl)}
.pv-box h5{margin:0 0 8px;font:600 14px/1.3 var(--body);color:#fff;display:flex;align-items:center;gap:8px}
.pv-box h5 i{width:8px;height:8px;border-radius:50%;background:var(--bc,#8d94a1)}
.pv-box ul{margin:0;padding-left:18px;display:grid;gap:5px;font-size:14px;color:#c3c8d1}
.pv-rows{display:grid;gap:0}
.pv-rows>div{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:6px 14px;align-items:baseline;padding:11px 0;border-top:1px solid var(--ckl);font-size:14px}
.pv-rows>div:first-child{border-top:0}
.pv-rows.two>div{grid-template-columns:minmax(120px,220px) minmax(0,1fr)}.pv-rows.two em{display:none}
.pv-rows b{color:#fff;font-weight:600}
.pv-rows span{color:#a9afba}
.pv-rows em{font-style:normal;color:#ffd2b0;font-weight:600;text-align:right;white-space:nowrap}
.pv-hb{display:grid;gap:10px}
.pv-hb>div{display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr) auto;gap:12px;align-items:center;font-size:14px}
.pv-hb .tr{height:10px;border-radius:6px;background:rgba(255,255,255,.06);overflow:hidden}
.pv-hb .tr i{display:block;height:100%;border-radius:6px;background:var(--bc,#ff7a1a)}
.pv-hb b{font-variant-numeric:tabular-nums;color:#fff}
.pv-chips{display:flex;flex-wrap:wrap;gap:8px}
.pv-chips span{padding:7px 12px;border-radius:999px;background:rgba(255,255,255,.06);font-size:13.5px;color:#d8dce3}
/* ---------- ficha lateral ---------- */
.pv-dr{position:fixed;inset:0;z-index:10050;display:flex;justify-content:flex-end;background:rgba(5,6,9,.55);backdrop-filter:blur(3px);animation:pvfade 200ms ease both}
@keyframes pvfade{from{opacity:0}to{opacity:1}}
@keyframes pvin{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
.pv-dr .pn{position:relative;width:min(480px,100%);height:100%;overflow-y:auto;padding:26px 24px 30px;background:#0b0d12;color:#eef0f4;border-left:1px solid rgba(255,255,255,.08);box-shadow:-30px 0 80px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:18px;animation:pvin 320ms cubic-bezier(.23,1,.32,1) both}
.pv-dr .cl{all:unset;position:absolute;top:18px;right:18px;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.06);color:#c3c8d1;cursor:pointer}
.pv-dr .cl:hover{background:rgba(255,255,255,.12);color:#fff}
.pv-dr .cl:focus-visible{outline:2px solid var(--pa,#ff7a1a)}
.pv-dr .ty{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#c3c8d1}
.pv-dr .ty i{width:9px;height:9px;border-radius:50%;background:var(--kc);box-shadow:0 0 10px var(--kc)}
.pv-dr h2{margin:0;padding-right:44px;font:700 25px/1.2 var(--display);letter-spacing:-.01em;color:#fff}
.pv-dr .sub{margin:-8px 0 0;font-size:14.5px;color:#a9afba;line-height:1.5}
.pv-dr dl{margin:0;display:grid;gap:0}
.pv-dr dl>div{display:grid;grid-template-columns:34px minmax(0,1fr);gap:4px 12px;padding:14px 0;border-top:1px solid rgba(255,255,255,.08)}
.pv-dr dl>div>i{grid-row:span 2;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:rgba(255,255,255,.06);color:#ffb37a}
.pv-dr dt{font-size:12.5px;font-weight:600;color:#8d94a1}
.pv-dr dd{margin:0;font-size:15px;line-height:1.5;color:#eef0f4}
.pv-dr ul{margin:0;padding-left:18px;display:grid;gap:4px}
.pv-dr .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding-top:8px}
.pv-dr .acts a,.pv-dr .acts button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;background:rgba(255,255,255,.07);color:#fff;font-size:14px;font-weight:600}
.pv-dr .acts .pri{background:linear-gradient(180deg,#ff8a3d,#e85d0c)}
.pv-dr .acts a:focus-visible,.pv-dr .acts button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pv-dr label{display:grid;gap:6px;font-size:13px;color:#a9afba}
`;document.head.appendChild(st);
  if(!window.__pvKey){window.__pvKey=1;document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.pvDr){S.pvDr=null;render()}})}
}

/* ================= piezas comunes ================= */
const head=(title,sub,right)=>`<section class="greet"><div class="hello"><h1>${esc(title)}</h1><p class="sub">${sub}</p></div>${right||""}</section>`;
const rail=(label,key,items,cur)=>`<nav class="pv-rail pv-a" aria-label="${esc(label)}"><span class="rl">${esc(label)}</span>${items.map((x,i)=>`<button class="pv-ri${i===cur?" on":""}" data-act="pvSel" data-k="${key}" data-v="${i}" aria-pressed="${i===cur}"><span class="ch">${esc(x.ch)}</span><span class="tx"><b>${esc(x.t)}</b>${x.s?`<em>${esc(x.s)}</em>`:""}</span>${x.now?`<span class="nw">${esc(x.now)}</span>`:""}</button>`).join("")}</nav>`;
const tile=(t,i)=>`<article class="pv-k pv-a" style="animation-delay:${80+i*40}ms"><span class="l">${esc(t[0])}</span><b class="v">${t[1]}</b>${t[2]?`<span class="s ${t[3]||""}">${esc(t[2])}</span>`:""}</article>`;
const imp=(rows,title="Lo más importante")=>rows.length?`<div class="pv-imp pv-a" style="animation-delay:240ms"><h3>${esc(title)}</h3><ul>${rows.map(r=>`<li class="${r[0]}"><i>${I(r[0]==="up"?"up":r[0]==="dn"?"dn":r[0]==="star"?"star":"chev")}</i><span>${r[1]}</span></li>`).join("")}</ul></div>`:"";
const summary=o=>`<section class="pv-sum pv-a" aria-live="polite"><div class="pv-sh"><span class="bd">${esc(o.badge)}</span><div class="hd"><h2>${esc(o.title)}</h2>${o.line?`<p>${esc(o.line)}</p>`:""}</div>${o.st?`<span class="pv-st" style="--sc:${o.st[1]}"><i></i>${esc(o.st[0])}</span>`:""}</div>
  <div class="pv-kg">${o.tiles.map(tile).join("")}</div>${imp(o.imp||[])}</section>`;
/* tarjeta de acción: abre su ficha */
const card=(x,i)=>{const K=kindOf(x.kind);return `<button class="pv-c pv-a" style="--kc:${x.col||K[1]};animation-delay:${Math.min(i,10)*40}ms" data-act="pvOpen" data-v="${esc(x.id)}" aria-label="Ver la ficha de ${esc(x.title)}">
  <span class="tp">${x.d1?`<span class="dt"><b>${esc(x.d1)}</b>${x.d2?`<em>${esc(x.d2)}</em>`:""}</span>`:""}<span class="ty"><i></i>${esc(x.kl||K[0])}</span></span>
  <h4>${esc(x.title)}</h4>${x.line?`<p>${esc(x.line)}</p>`:""}
  <span class="ft">${x.foot?`<span>${x.foot}</span>`:"<span></span>"}<span class="go">Ver ficha ${I("chev")}</span></span></button>`};
const cards=(title,lead,list,empty)=>`<section class="pv-g"><h3>${esc(title)}</h3>${lead?`<p class="lead">${esc(lead)}</p>`:""}${list.length?`<div class="pv-cards">${list.map(card).join("")}</div>`:`<div class="pv-empty">${esc(empty||"No hay nada planeado en este periodo.")}</div>`}</section>`;
const acc=(id,icon,t,s,body)=>body?`<details class="pv-acc" id="${id}"${S.pvAcc&&S.pvAcc[id]?" open":""} data-pvacc="${id}"><summary><span class="ic">${I(icon,19)}</span><span class="tt"><b>${esc(t)}</b>${s?`<span>${esc(s)}</span>`:""}</span><span class="ar">${I("down")}</span></summary><div class="bd">${body}</div></details>`:"";
const more=(title,list)=>{const h=list.filter(Boolean).join("");return h?`<section class="pv-g"><h3>${esc(title)}</h3><div class="pv-more">${h}</div></section>`:""};
const box=(t,items,col)=>L(items).length?`<div class="pv-box" style="--bc:${col||"#8d94a1"}"><h5><i></i>${esc(t)}</h5><ul>${items.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`:"";
const rows3=list=>list.length?`<div class="pv-rows${list.every(r=>!r[2])?" two":""}">${list.map(r=>`<div><b>${esc(r[0])}</b><span>${esc(r[1]||"")}</span><em>${esc(r[2]||"")}</em></div>`).join("")}</div>`:"";
const hbars=(list,cur)=>{const mx=Math.max(1,...list.map(r=>r.v));return `<div class="pv-hb">${list.map(r=>`<div style="--bc:${r.c||"#ff7a1a"}"><span>${esc(r.l)}</span><span class="tr"><i style="width:${(r.v/mx*100).toFixed(1)}%"></i></span><b>${esc(r.t||fm(r.v,cur))}</b></div>`).join("")}</div>`};
/* ficha lateral */
function drawer(d){if(!d)return "";const K=kindOf(d.kind);
  const row=(icon,t,v)=>v?`<div><i>${I(icon,17)}</i><dt>${esc(t)}</dt><dd>${v}</dd></div>`:"";
  return `<div class="pv-dr" data-act="pvBg" role="presentation"><aside class="pn" role="dialog" aria-modal="true" aria-label="${esc(d.title)}" data-pvpn="1">
   <button class="cl" data-act="pvClose" aria-label="Cerrar la ficha">${I("x")}</button>
   <span class="ty" style="--kc:${d.col||K[1]}"><i></i>${esc(d.kl||K[0])}</span><h2>${esc(d.title)}</h2>${d.sub?`<p class="sub">${esc(d.sub)}</p>`:""}
   <dl>${L(d.rows).map(r=>row(r[0],r[1],r[2])).join("")}</dl>${d.extra||""}
   ${d.acts?`<div class="acts">${d.acts}</div>`:""}</aside></div>`}
const li=a=>L(a).length?`<ul>${a.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";

/* acciones */
A.pvSel=b=>{S[b.dataset.k]=+b.dataset.v;S.pvDr=null;render()};
A.pvOpen=b=>{S.pvDr=b.dataset.v;render();setTimeout(()=>{const c=document.querySelector(".pv-dr .cl");if(c)c.focus()},60)};
A.pvClose=()=>{const v=S.pvDr;S.pvDr=null;render();setTimeout(()=>{const b=v&&document.querySelector(`[data-act="pvOpen"][data-v="${CSS.escape(v)}"]`);if(b)b.focus()},40)};
A.pvBg=(b,e)=>{const t=e&&e.target;if(t&&t.closest&&t.closest("[data-pvpn]"))return;A.pvClose()};
document.addEventListener("toggle",e=>{const d=e.target;if(!d||!d.dataset||!d.dataset.pvacc)return;S.pvAcc=S.pvAcc||{};S.pvAcc[d.dataset.pvacc]=d.open},true);
/* la ficha de un evento usa lo que ya está en Gremios y eventos (fecha, lugar, precio) */
function evMatch(title){const n=norm(title);if(!n)return null;const all=[...L(S.events),...L(S.assocs)];
  return all.find(e=>norm(e.name)===n)||all.find(e=>{const m=norm(e.name);return m&&(m.includes(n)||n.includes(m))})||null}
const dRange=(a,b)=>{const p=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||""));return m?{y:+m[1],m:+m[2]-1,d:+m[3]}:null};const x=p(a),y=p(b);if(!x)return "";
  if(!y||(y.d===x.d&&y.m===x.m))return `${x.d} de ${MES[x.m]} de ${x.y}`;return y.m===x.m?`Del ${x.d} al ${y.d} de ${MES[x.m]} de ${x.y}`:`Del ${x.d} de ${MES[x.m]} al ${y.d} de ${MES[y.m]} de ${y.y}`};

/* ======================================================================
   PLAN 2027
   ====================================================================== */
function plan27(c){
  const PX=X();if(!PX.p27Load)return null;PX.boot&&PX.boot();css();
  const t=(S.ofTasks||[]).find(x=>x.id==="plan2027")||null;
  let txt=(t&&t.out)||(S.plan27&&S.plan27.out)||"";const adm=typeof ofAdm==="function"?ofAdm():false;
  if(!adm)txt=txt.split(/\n\s*#{1,4}\s*Para tu revisi[oó]n/i)[0].replace(/\n\s*Cambios aplicados:[^\n]*$/i,"");
  const stt=t?t.st:(S.plan27&&S.plan27.out?"aprobado":""),lab={trabajando:"En preparación",cambios:"Con cambios pedidos",revisar:"Listo para que lo revises",aprobado:"Aprobado"}[stt]||"";
  const ld=PX.p27Load(c);const P=ld.data||(ld.loaded?PX.p27Derive(c,txt):null);
  const right=`<div class="row" style="align-items:center;gap:12px">${t?`<span class="pill" style="--pc:${stt==="aprobado"?"var(--ok)":stt==="revisar"?"var(--warn)":"var(--faint)"}">${esc(lab)}</span>${stt==="revisar"?`<button class="btn ok" data-act="ofApprove" data-id="plan2027">Aprobar</button><button class="btn" data-act="ofOpen" data-id="plan2027">Pedir cambios</button>`:""}`:""}${txt&&P?`<button class="btn" data-act="p27Toggle">${S.p27Text?"Ver el plan":"Texto del equipo"}</button>`:""}</div>`;
  const yr=+((P&&P.year)||2027);
  const top=head("Plan "+yr,`Lo que ${esc(c.name)} quiere lograr en ${yr}, qué se hace cada trimestre y con cuánto dinero. Elige el año completo o un trimestre.`,right);
  const sheet=typeof ofSheet==="function"?ofSheet(c):"";
  if(S.p27Text&&txt)return top+`<div class="pv"><section class="pv-sum" style="color:var(--ckt)">${typeof ofMd==="function"?ofMd(txt):esc(txt)}</section></div>${sheet}`;
  if(!P)return top+`<div class="pv"><div class="pv-empty">Cargando el plan…</div></div>${sheet}`;
  const K=PX.p27Calc(P),cur=K.cur,qs=L(P.quarters),G=K.goals,items=K.items.slice().sort((a,b)=>a.m-b.m);
  const now=new Date(),y0=new Date(yr,0,1),y1=new Date(yr+1,0,1),fut=now<y0,past=now>=y1,cq=fut||past?-1:Math.floor(now.getMonth()/3);
  const days=Math.ceil((y0-now)/864e5);
  const isEv=i=>["stand","networking","premio"].includes(i.type);
  const qName=q=>qs[q]?cap(qs[q].theme):"Trimestre "+(q+1);
  const periods=[{ch:String(yr),t:"Todo el año",s:items.length+" acciones · "+(K.total?fmk(K.total,cur):"sin presupuesto")},...[0,1,2,3].map(q=>({ch:"T"+(q+1),t:qName(q),s:MESC[q*3]+" – "+MESC[q*3+2]+(K.qt[q]?" · "+fmk(K.qt[q],cur):""),now:q===cq?"Ahora":""}))];
  if(S.pvY==null||S.pvY>4)S.pvY=cq>=0?cq+1:0;const sel=S.pvY,q=sel-1;
  const inP=i=>sel===0||Math.floor(i.m/3)===q;
  const list=items.filter(inP);
  const st=fut?[`Empieza en ${days} ${days===1?"día":"días"}`,"#f5c542"]:past?["Terminó","#8d94a1"]:sel===0||q===cq?["En curso","#3ddc84"]:q<cq?["Ya pasó","#8d94a1"]:["Todavía no empieza","#f5c542"];
  const g0=G[0];let sum;
  if(sel===0){
    const ev=items.filter(isEv).length;
    const peak=K.total?K.peak:-1;const risk=G.filter(g=>g.st&&(g.st[2]==="bad"||g.st[2]==="mid"));
    const I1=[];
    if(g0)I1.push(["star",`La meta principal es pasar de <b>${esc(fu(g0.base,g0.unit))}</b> a <b>${esc(fu(g0.target,g0.unit))}</b> en ${esc(String(g0.label).toLowerCase())}.`]);
    if(qs.length)I1.push(["",`El año va en ${qs.length} etapas: ${esc(andJoin(qs.map((x,i)=>"T"+(i+1)+" "+String(x.theme).toLowerCase())))}. Toca un trimestre para ver qué se hace en él.`]);
    if(peak>=0)I1.push(["",`${esc(cap(MES[peak]))} es el mes con más inversión: <b>${esc(fm(K.mt[peak],cur))}</b>.`]);
    if(fut)I1.push(["up",`El plan arranca el 1 de enero. Desde ese día Brandloop compara cada mes con la meta y avisa si algo se separa.`]);
    else if(risk.length)I1.push(["dn",`${risk.length===1?"Una meta necesita":risk.length+" metas necesitan"} atención: ${esc(andJoin(risk.map(g=>String(g.label).toLowerCase())))}.`]);
    else if(G.some(g=>g.pj!=null))I1.push(["up","Al ritmo de hoy, todas las metas se cumplen."]);
    sum={badge:String(yr),title:"El año completo",line:P.headline||"",st,
      tiles:[g0?[g0.label,esc(fs(g0.target,g0.unit)),"meta a diciembre · hoy "+fu(g0.base,g0.unit)]:["Metas","—","todavía sin metas"],["Inversión del año",K.total?esc(fmk(K.total,cur)):"—",K.total?fmk(K.total/12,cur)+" al mes en promedio":"falta la facturación"],["Acciones del año",String(items.length),"en "+(qs.length||12)+(qs.length?" trimestres":" meses")],["Eventos y premios",String(ev),ev?"con su ficha":"ninguno todavía"]],imp:I1};
  }else{
    const ev=list.filter(isEv),biggest=list.slice().sort((a,b)=>(+b.cost||0)-(+a.cost||0))[0];
    const I1=G.slice(0,3).map(g=>["",`${esc(cap(g.label))}: llegar a <b>${esc(fu(L(g.plan)[q]??g.target,g.unit))}</b> al cierre de ${esc(MES[q*3+2])}${q===0?` (hoy ${esc(fu(g.base,g.unit))})`:""}.`]);
    if(biggest)I1.unshift(["star",`Lo más grande del trimestre: <b>${esc(biggest.title)}</b> en ${esc(MES[biggest.m])}${+biggest.cost?`, ${esc(fm(+biggest.cost,cur))}`:""}.`]);
    sum={badge:"T"+(q+1),title:"T"+(q+1)+" · "+qName(q),line:qs[q]?.focus||"",st,
      tiles:[g0?[g0.label,esc(fs(L(g0.plan)[q]??g0.target,g0.unit)),"meta al cierre de "+MES[q*3+2]]:["Meses",MESC[q*3]+"–"+MESC[q*3+2],""],["Inversión del trimestre",K.qt[q]?esc(fmk(K.qt[q],cur)):"—",K.qt[q]?Math.round(K.qt[q]/(K.total||1)*100)+" % del año":""],["Acciones",String(list.length),"en "+MES[q*3]+", "+MES[q*3+1]+" y "+MES[q*3+2]],["Eventos y premios",String(ev.length),ev.length?ev.map(e=>MESC[e.m]).join(", "):"ninguno este trimestre"]],imp:I1};
  }
  /* tarjetas */
  const C=list.map((i,k)=>{const ev=isEv(i)||i.type==="gremial"?evMatch(i.title):null;
    return {id:"y"+items.indexOf(i),kind:i.type,title:i.title,line:i.mode||"",d1:MESC[i.m],d2:"",foot:+i.cost?`<b>${esc(fm(+i.cost,cur))}</b>`:"",ev,i}});
  const qLabel=sel===0?"en "+yr:"en T"+(q+1);
  const cardsH=cards("Qué se hace "+qLabel,"Cada tarjeta es una acción del plan. Tócala para ver qué es, cuándo y dónde es, cuánto cuesta y por qué la hacemos.",C,"No hay acciones planeadas en este trimestre.");
  /* metas */
  const goalsH=G.length?`<section class="pv-g"><h3>Las metas del año</h3><p class="lead">Dónde estamos hoy, la meta de cada trimestre y la de diciembre.</p><div class="pv-goals">${G.map((g,k)=>{const span=(g.target-g.base)||1,pt=q>=0?L(g.plan)[q]:g.target,pr=clamp(((pt??g.target)-g.base)/span*100);
     return `<button class="pv-gl pv-a" style="animation-delay:${k*50}ms" data-act="pvOpen" data-v="g${k}"><span class="l">${esc(g.label)}</span><span class="nb"><b>${esc(fu(q>=0?(pt??g.target):g.target,g.unit))}</b><span>${q>=0?"meta de T"+(q+1):"meta a diciembre"} · hoy ${esc(fu(g.base,g.unit))}</span></span>
      <div class="pv-steps">${[0,1,2,3].map(j=>`<span class="${j===q?"on":""}">T${j+1}<b>${esc(fs(L(g.plan)[j],g.unit))}</b></span>`).join("")}</div>
      ${!fut&&g.st&&g.pj!=null?`<span class="stt" style="--sc:${g.st[1]}"><i></i>${esc(g.st[0])}</span>`:""}</button>`}).join("")}</div></section>`:"";
  /* lo demás, plegado */
  const rowsB=K.rows.map(r=>({l:r.l,v:q>=0?r.m.slice(q*3,q*3+3).reduce((a,b)=>a+b,0):r.t,c:{pauta:"#6aa8ff",eventos:"#ff8a3d",contenido:"#b78bff",gremiales:"#4fd1c5",herramientas:"#8d94a1",reserva:"#5b6170"}[r.k]})).filter(r=>r.v>0).sort((a,b)=>b.v-a.v);
  const months=(q>=0?[q*3,q*3+1,q*3+2]:[...Array(12).keys()]).map(m=>({l:cap(MES[m]),v:K.mt[m]||0,c:m===K.peak?"#ff7a1a":"#ff9a4d"}));
  const budH=K.total?acc("pv-y-bud","coin","Presupuesto",`${sel===0?fm(K.total,cur)+" en el año":fm(K.qt[q],cur)+" en T"+(q+1)}: cuánto va a cada canal y a cada mes`,
    `<div><span class="lb">Por canal</span>${hbars(rowsB,cur)}</div><div><span class="lb">Por mes</span>${hbars(months,cur)}</div>`)
    :acc("pv-y-bud","coin","Presupuesto","Falta la facturación para calcularlo",`<p>Con la facturación en Números e inversión, Brandloop reparte la inversión del año por canal y por mes.</p><p><button class="btn sm" data-act="view" data-v="invest">Ir a Números e inversión</button></p>`);
  const ms=L(P.measures).length?P.measures:(PX.DEF_MEASURES||[]);
  const medH=acc("pv-y-med","chart","Cómo sabemos si funciona",ms.length+" indicadores que Brandloop revisa con datos reales",rows3(ms.map(m=>[m.kpi,(m.how||"")+(m.freq?" · "+m.freq:""),m.target||""])));
  const allY=L(P.allYear).filter(i=>i.type!=="email");
  const allH=allY.length?acc("pv-y-all","layers","Lo que corre todo el año",allY.length+" acciones sin mes fijo",rows3(allY.map(i=>[i.title,i.mode||i.why||"",+i.cost?fm(+i.cost,cur):""]))):"";
  /* ficha */
  let dr=null;const dv=S.pvDr;
  if(dv&&/^y\d+$/.test(dv)){const x=C.find(z=>z.id===dv)||(()=>{const i=items[+dv.slice(1)];return i?{i,ev:evMatch(i.title),kind:i.type,title:i.title}:null})();
    if(x){const i=x.i,e=x.ev,qi=Math.floor(i.m/3);const when=e&&e.date?dRange(e.date,e.end):"";const place=e?[e.venue,e.city,e.country&&e.country!=="Guatemala"?e.country:""].filter(Boolean).join(", "):"";
      const price=e?(e.price||e.cost||""):"";
      dr={kind:i.type,title:i.title,sub:e&&e.type?e.type+(e.ejemplo?" · evento de ejemplo":""):"",rows:[
        ["cal","Cuándo",esc(when||cap(MES[i.m])+" de "+yr)+(when&&e&&e.date&&new Date(e.date+"T12:00:00").getMonth()!==i.m?`<br><span style="color:#a9afba;font-size:13.5px">En el plan está en ${esc(MES[i.m])}.</span>`:"")],
        ["pin","Dónde",esc(place)],
        ["bolt","Qué hacemos",esc(i.mode||(e&&e.play)||"")],
        ["why","Por qué",esc(i.why||(e&&e.why)||"")],
        ["target","Cómo se mide",esc(i.kpi||"")],
        ["coin","Cuánto cuesta",+i.cost?esc(fm(+i.cost,cur))+(price&&!/^q\s?[\d,]+$/i.test(price)?` <span style="color:#a9afba">(${esc(price)}${e.priceWhat?" · "+esc(e.priceWhat):""})</span>`:""):esc(price)],
        ["layers","Parte del plan",esc("T"+(qi+1)+" · "+qName(qi))]],
        acts:`${e&&e.url&&/^https:\/\//.test(e.url)?`<a href="${esc(e.url)}" target="_blank" rel="noopener">${I("ext",16)} Página del evento</a>`:""}${e?`<button class="pri" data-act="view" data-v="events">Ver en Gremios y actividades</button>`:""}`}}}
  if(dv&&/^g\d+$/.test(dv)){const g=G[+dv.slice(1)];if(g)dr={kind:"plan",kl:"Meta del año",col:"#ff7a1a",title:g.label,sub:`De ${fu(g.base,g.unit)} hoy a ${fu(g.target,g.unit)} en diciembre.`,rows:[
     ["flag","Meta por trimestre",L(g.plan).map((v,j)=>`T${j+1}: <b>${esc(fu(v,g.unit))}</b>`).join(" · ")],
     ["chart","Al ritmo de hoy",!fut&&g.pj!=null?esc(fu(g.pj,g.unit))+" en diciembre · "+esc(g.st[0]):fut?"Se calcula desde enero, con los datos reales de cada mes.":""],
     ["layers","Qué la mueve",esc(andJoin([...new Set(items.filter(i=>norm(i.kpi).split(" ").some(w=>w.length>4&&norm(g.label).includes(w))).map(i=>i.title))].slice(0,4)))]]}}
  const note=stt==="revisar"?`<div class="pv-note">${I("flag")}<span><b>Borrador para tu revisión.</b> Revísalo y apruébalo, o pide cambios y el equipo lo rehace.</span></div>`:"";
  return top+`<div class="pv">${note}<div class="pv-lay">${rail("Ver el plan de",'pvY',periods,sel)}${summary(sum)}</div>${cardsH}${goalsH}${more("Más del plan",[budH,medH,allH])}</div>${drawer(dr)}${sheet}`;
}

/* ======================================================================
   ESTRATEGIA DEL TRIMESTRE
   ====================================================================== */
function strategy(c){
  const PX=X();if(!PX.qElapsed)return null;PX.boot&&PX.boot();css();
  const st=S.strategy;const g=S.stratRun||{};const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const Q=st?.quarter?{label:st.quarter,months:st.months||quarterOf().months,range:st.range||""}:quarterOf();
  const right=`<button class="btn ${st?"":"ink"} lg" data-act="genStrat" ${ai&&!g.running?"":"disabled"}>${ic("spark")} ${st?"Rehacer con datos de hoy":"Generar estrategia"}</button>`;
  const top=head("Estrategia del trimestre",`${esc(Q.label)}${Q.range?" · "+esc(Q.range):""}. Qué queremos lograr, qué se hace cada mes y cómo lo medimos. Elige el trimestre completo o un mes.`,right);
  const run=`${g.running?`<div class="thinkrow thinking">${loopSvg()} Cruzando ${L(S.trends).length} tendencias, ${L(S.comps).length} competidores, pipeline y campañas… <button class="btn sm" data-act="stopStrat">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  const geo=typeof geoPlayPanel==="function"?acc("pv-s-geo","why","Jugada extra: que la IA nos recomiende","Que ChatGPT, Gemini y Perplexity citen a la marca cuando un cliente pregunta",geoPlayPanel(c)):"";
  if(!st)return top+run+`<div class="pv"><div class="pv-empty">Aún no hay estrategia para ${esc(c.name)}. ${ai?"Genérala con las tendencias, la competencia y los resultados que ya están cargados.":"El equipo la está armando."}</div>${more("Más",[geo])}</div>`;
  const T=PX.qElapsed(st),M=L(Q.months);const elp=Math.round(T.el*100);
  const rows=L(st.strategies).map((x,i)=>{const p=clamp(x.progress);return {...x,_i:i,p,s:PX.stState(p,T.el),A:areaOf(x.area)}});
  const avg=rows.length?Math.round(rows.reduce((a,r)=>a+r.p,0)/rows.length):0;
  const late=rows.filter(r=>r.s[2]==="late"),ok=rows.filter(r=>r.s[2]==="ok");
  const D=st.diag||{},U=st.audience||{},AN=L(st.anchors),BU=st.budget||{},BO=st.board||{},SW=D.swot||{};
  const mKey=j=>M[j];const mFull=j=>{const k=MESC.indexOf(String(M[j]||"").toLowerCase());return k>=0?MES[k]:String(M[j]||"")};
  const periods=[{ch:(/T\d/.exec(Q.label)||["T"])[0],t:"Todo el trimestre",s:rows.length+" objetivos"+(AN.length?" · "+AN.length+" campañas":"")},...M.map((m,j)=>({ch:cap(m),t:cap(mFull(j)),s:rows.reduce((a,r)=>a+L((r.months||{})[m]).length,0)+" acciones",now:!T.future&&j===T.cm?"Ahora":""}))];
  if(S.pvS==null||S.pvS>M.length)S.pvS=!T.future&&T.cm>=0?T.cm+1:0;const sel=S.pvS,j=sel-1;
  const stt=T.future?[`Empieza en ${T.starts} ${T.starts===1?"día":"días"}`,"#f5c542"]:j<0||j===T.cm?["En curso","#3ddc84"]:j<T.cm?["Ya pasó","#8d94a1"]:["Todavía no empieza","#f5c542"];
  const fq=finOf(),kq=finCalc(fq),qt=kq.budget>=100?kq.budget*3:0;
  let sum;
  if(sel===0){
    const I1=[];if(st.positioning)I1.push(["star",`<b>Posicionamiento:</b> ${esc(st.positioning)}`]);
    I1.push(T.future?["",`Son ${rows.length} objetivos. Desde el primer día Brandloop mide cada uno contra su meta.`]:[ok.length===rows.length?"up":"",`Ya pasó el ${elp} % del trimestre y el avance promedio es ${avg} %. ${ok.length} de ${rows.length} objetivos van bien.`]);
    if(late.length&&!T.future)I1.push(["dn",`Necesita${late.length>1?"n":""} atención: ${esc(andJoin(late.map(r=>"«"+r.title+"»")))}.`]);
    if(AN.length)I1.push(["",`Las campañas que sostienen el trimestre: ${esc(andJoin(AN.slice(0,3).map(a=>a.title)))}.`]);
    if(L(st.avoid)[0])I1.push(["dn",`Lo que no vamos a hacer: ${esc(String(st.avoid[0]).replace(/\.$/,""))}.`]);
    sum={badge:periods[0].ch,title:Q.label+(Q.range?" · "+Q.range:""),line:U.value||"",st:stt,
      tiles:T.future?[["Objetivos",String(rows.length),"del trimestre"],["Campañas ancla",String(AN.length),AN.length?"planeadas":"por definir"],["Presupuesto",qt?esc(fmk(qt,fq.currency)):"—",qt?"para los 3 meses":"falta la facturación"],["Empieza en",T.starts+"<small>días</small>","el 1 de "+mFull(0)]]
        :[["Avance promedio",avg+"<small>%</small>",`ya pasó el ${elp} % del trimestre`,avg>=elp-8?"ok":"mid"],["Van bien",String(ok.length),"de "+rows.length+" objetivos","ok"],["Necesitan atención",String(late.length),late.length?"objetivos atrasados":"ninguno",late.length?"bad":""],["Quedan",T.left+"<small>días</small>","del trimestre"]],imp:I1};
  }else{
    const m=mKey(j),acts=rows.flatMap(r=>L((r.months||{})[m]).map(a=>({a,r})));
    const dts=L(D.dates).filter(d=>norm(d.when).includes(norm(mFull(j)))||norm(d.when).split(" ").includes(norm(m)));
    const anM=AN.filter(a=>L(a.months)[j]);
    const I1=acts.slice(0,4).map(x=>["",`<b>${esc(x.a)}</b> <span style="color:#a9afba">· ${esc(x.r.title)}</span>`]);
    if(anM.length)I1.unshift(["star",`Campaña${anM.length>1?"s":""} del mes: ${esc(andJoin(anM.map(a=>a.title)))}.`]);
    if(dts.length)I1.push(["",`Fechas clave: ${esc(andJoin(dts.map(d=>d.when+", "+String(d.what).toLowerCase())))}.`]);
    sum={badge:cap(m),title:cap(mFull(j)),line:anM[0]?.what||"",st:stt,
      tiles:[["Acciones del mes",String(acts.length),"repartidas en "+new Set(acts.map(x=>x.r._i)).size+" objetivos"],["Campañas activas",String(anM.length),anM.length?"de "+AN.length+" del trimestre":"ninguna este mes"],["Fechas clave",String(dts.length),dts.length?"en "+mFull(j):"ninguna marcada"],qt?["Presupuesto del mes",esc(fmk(qt/3,fq.currency)),"un tercio del trimestre"]:["Objetivos",String(rows.length),"del trimestre"]],imp:I1};
  }
  /* tarjetas: campañas ancla (trimestre) o acciones del mes */
  const KN={lanzamiento:"Lanzamiento",temporada:"Promo de temporada",alianza:"Alianza",contenido:"Contenido y SEO",embudo:"Mejora del embudo"};
  let C;
  if(sel===0){C=AN.map((a,k)=>({id:"a"+k,kind:String(a.kind||"").toLowerCase(),kl:KN[String(a.kind).toLowerCase()]||"Campaña",title:a.title,line:a.what||"",foot:"Corre en "+esc(andJoin(M.filter((_,x)=>L(a.months)[x]).map(m=>mFull(M.indexOf(m)))))}));
    if(!C.length)C=rows.map(r=>({id:"o"+r._i,kind:"accion",kl:r.A[1],col:r.A[2],title:r.title,line:r.objective||"",foot:`Meta: <b>${esc(r.target||"—")}</b>`}))}
  else{const m=mKey(j);C=rows.flatMap(r=>L((r.months||{})[m]).map((a,k)=>({id:"m"+r._i+"-"+k,kind:"accion",kl:r.A[1],col:r.A[2],title:a,line:"Para: "+r.title})))}
  const cardsH=cards(sel===0?(AN.length?"Las campañas del trimestre":"Los objetivos del trimestre"):"Qué se hace en "+mFull(j),sel===0?"Lo grande que sostiene el trimestre. Toca una para ver qué es, en qué meses corre y qué objetivo mueve.":"Cada tarjeta es una acción del mes y el objetivo al que ayuda. Tócala para ver el detalle.",C,"No hay acciones para este mes.");
  /* objetivos */
  const objH=rows.length?`<section class="pv-g"><h3>Objetivos de ${esc(Q.label)}</h3><p class="lead">${T.future?"Cada objetivo con su número de hoy y su meta al cierre del trimestre.":"La raya blanca marca dónde deberíamos ir hoy. Si la barra no la alcanza, ese objetivo necesita atención."}</p><div class="pv-goals">${rows.map((r,k)=>`<button class="pv-gl pv-a" style="animation-delay:${k*40}ms" data-act="pvOpen" data-v="o${r._i}"><span class="l" style="color:${r.A[2]}">${esc(r.A[1])}</span><span style="font:600 16px/1.3 var(--display);color:#fff">${esc(r.title)}</span>
     <span class="nb"><b class="${String(r.target||"").length>12?"sm":""}">${esc(r.target||"—")}</b><span>meta · hoy ${esc(r.baseline||"sin dato")}</span></span>
     <div class="pv-bar"><i style="width:${r.p}%"></i>${T.future?"":`<u style="left:${elp}%"></u>`}</div>
     <span class="stt" style="--sc:${T.future?"#8d94a1":r.s[1]}"><i></i>${T.future?"Empieza con el trimestre":esc(r.s[0])+" · "+r.p+" %"}</span></button>`).join("")}</div></section>`:"";
  /* lo demás */
  const hasD=!!(D.summary||L(D.worked).length||L(D.short).length||L(D.dates).length);
  const diagH=hasD?acc("pv-s-diag","chart","De dónde venimos","Qué funcionó, qué se quedó corto, fechas clave y FODA",
    `${D.summary?`<p>${esc(D.summary)}</p>`:""}<div class="pv-2">${box("Qué funcionó",D.worked,"#3ddc84")}${box("Qué se quedó corto",D.short,"#ff6b6b")}</div>
     ${L(D.dates).length?`<div><span class="lb">Fechas clave</span>${rows3(D.dates.map(d=>[d.when,d.what,""]))}</div>`:""}
     ${[SW.f,SW.o,SW.d,SW.a].some(x=>L(x).length)?`<div><span class="lb">FODA</span><div class="pv-2">${box("Fortalezas",SW.f,"#3ddc84")}${box("Oportunidades",SW.o,"#6aa8ff")}${box("Debilidades",SW.d,"#f5c542")}${box("Amenazas",SW.a,"#ff6b6b")}</div></div>`:""}`):"";
  const audH=(U.persona||U.value||L(U.angles).length)?acc("pv-s-aud","user","A quién le hablamos","Buyer persona, promesa y ángulos creativos",
    `${U.persona?`<div><span class="lb">Buyer persona que priorizamos</span><p style="font-size:16px;color:#fff">${esc(U.persona)}</p></div>`:""}${U.value?`<div><span class="lb">Lo que le prometemos</span><p>${esc(U.value)}</p></div>`:""}${L(U.angles).length?`<div><span class="lb">Ángulos creativos</span><div class="pv-chips">${U.angles.map(a=>`<span>${esc(a)}</span>`).join("")}</div></div>`:""}`):"";
  const budH=L(BU.blocks).length?acc("pv-s-bud","coin","Presupuesto del trimestre",qt?fm(qt,fq.currency)+" para los 3 meses":"Reparto por bloque y canal",
    `${hbars(BU.blocks.map(b=>({l:b.name,v:+b.pct||0,t:(qt?fm(qt*(+b.pct||0)/100,fq.currency)+" · ":"")+(+b.pct||0)+" %"})),fq.currency)}${L(BU.rules).length?`<div><span class="lb">Cuándo se mueve dinero</span>${rows3(BU.rules.map(r=>["Si "+String(r.if||"").replace(/^si\s+/i,""),"→ "+(r.then||""),""]))}</div>`:""}`):"";
  const brdH=(L(BO.kpis).length||L(BO.reviews).length)?acc("pv-s-brd","target","Tablero de control","KPIs del negocio y cuándo se revisa",
    `${L(BO.kpis).length?rows3(BO.kpis.map(k=>[k.kpi,k.how||"",k.target||""])):""}${L(BO.reviews).length?`<div><span class="lb">Revisiones</span>${rows3(BO.reviews.map(r=>[r.when,r.what,""]))}</div>`:""}`):"";
  const avH=L(st.avoid).length?acc("pv-s-avoid","x","Lo que no vamos a hacer","Para no perder el foco",li(st.avoid)):"";
  /* ficha */
  let dr=null;const dv=S.pvDr;
  if(dv&&/^o\d+$/.test(dv)){const r=rows.find(z=>z._i===+dv.slice(1));if(r)dr={kind:"accion",kl:r.A[1],col:r.A[2],title:r.title,sub:r.objective||"",rows:[
     ["target","Meta al cierre",`<b>${esc(r.target||"—")}</b>${r.kpi?" · "+esc(r.kpi):""}`],["flag","Hoy",esc(r.baseline||"Sin dato todavía")],
     ["chart","Avance",T.future?"Empieza con el trimestre.":`${r.p} % · ${esc(r.s[0])} (ya pasó el ${elp} % del trimestre)`],
     ["cal","Qué se hace cada mes",M.some(m=>L((r.months||{})[m]).length)?M.map(m=>`<b>${esc(cap(m))}:</b> ${esc(L((r.months||{})[m]).join("; ")||"—")}`).join("<br>"):""],
     ["why","Por qué este objetivo",esc(r.why||"")],["layers","Basado en",esc(r.basedOn||"")]],
     extra:S.canWrite&&!T.future?`<label>Mover el avance<input type="range" min="0" max="100" step="5" value="${r.p}" id="sp2-${r._i}" data-act-change="stratProg" data-i="${r._i}"></label>`:"",
     acts:`<button class="pri" data-act="ask" data-q="${esc("Ayúdame a ejecutar esta estrategia para "+c.name+": "+r.title+". Objetivo: "+(r.objective||"")+". Dame el plan de las próximas 2 semanas con piezas y tareas concretas.")}">Ejecutar con Loop</button>`}}
  if(dv&&/^a\d+$/.test(dv)){const a=AN[+dv.slice(1)];if(a)dr={kind:String(a.kind||"").toLowerCase(),kl:KN[String(a.kind).toLowerCase()]||"Campaña",title:a.title,sub:a.what||"",rows:[
     ["cal","Cuándo corre",esc(M.filter((_,x)=>L(a.months)[x]).map(x=>cap(mFull(M.indexOf(x)))).join(", "))],["target","Qué objetivo mueve",esc(a.moves||"")]]}}
  if(dv&&/^m\d+-\d+$/.test(dv)){const [oi,k]=dv.slice(1).split("-").map(Number);const r=rows.find(z=>z._i===oi);const m=mKey(j);const a=r&&L((r.months||{})[m])[k];
    if(a)dr={kind:"accion",kl:r.A[1],col:r.A[2],title:a,rows:[["cal","Cuándo",esc(cap(mFull(j)))],["target","Para qué objetivo",`<b>${esc(r.title)}</b>${r.target?" · meta "+esc(r.target):""}`],["why","Por qué",esc(r.why||"")]],
      acts:`<button class="pri" data-act="pvOpen" data-v="o${r._i}">Ver el objetivo</button>`}}
  const upd=st.updatedAt?`<p class="lead" style="margin:0 2px;color:var(--muted);font-size:13px">Actualizado ${esc(fmtTs(st.updatedAt))}.</p>`:"";
  return top+run+`<div class="pv"><div class="pv-lay">${rail("Ver la estrategia de","pvS",periods,sel)}${summary(sum)}</div>${cardsH}${objH}${more("Más de la estrategia",[diagH,audH,budH,brdH,avH,geo])}${upd}</div>${drawer(dr)}`;
}

/* ======================================================================
   PLAN DEL MES
   ====================================================================== */
function monthPlan(c){
  css();
  const p=S.plan||null,o=L(p?.objectives);const now=new Date(),cur=monthKey(now);const [yy,mm]=S.month.split("-").map(Number);const dim=new Date(yy,mm,0).getDate();
  const tPct=S.month<cur?100:S.month>cur?0:Math.round(now.getDate()/dim*100);const ml=monthLabel(S.month),mn=ml.split(" ")[0].toLowerCase();
  const f=finOf(),k0=finCalc(f),k={...k0,budget:k0.budget>=100?k0.budget:0};const canAI=S.sample&&!S.sampleOff&&S.canWrite;
  const right=`<div class="row"><button class="btn accent" data-act="genPlan" ${canAI&&!S.planRun.running?"":"disabled"}>${ic("spark")} ${o.length?"Rehacer plan con IA":"Crear plan con IA"}</button><button class="btn round" data-act="month" data-n="-1" aria-label="Mes anterior">${ic("left")}</button><button class="btn round" data-act="month" data-n="1" aria-label="Mes siguiente">${ic("right")}</button></div>`;
  const top=head("Plan del mes",`${esc(c.name)} · ${esc(ml)}. Qué se hace este mes, semana por semana, y para qué. Elige el mes completo o una semana.`,right)+
    `${S.planRun.running?`<div class="thinkrow thinking">${loopSvg()} Armando el plan con tendencias, competencia, audiencia y números…</div>`:""}${S.planRun.error?errLine(S.planRun.error):""}`;
  const old=p&&o.length&&!L(p.ops).length&&!L(p.calendar).length&&S.canWrite?`<div class="pv-note">${I("flag")}<span>Este plan se armó antes de las 6 partes. Con «Rehacer plan con IA» se le suman la meta operativa, el calendario de activaciones, la pauta, lo que la marca tiene que dar, ventas y el corte de resultados.</span></div>`:"";
  if(!p||(!o.length&&!L(p.calendar).length&&!L(p.weeks).length))return top+`<div class="pv">${old}<div class="pv-empty">Todavía no hay plan para ${esc(mn)}.${canAI?" Brandloop lo arma con tendencias, competencia, audiencia y los números de la marca: toca «Crear plan con IA».":" Tu equipo lo está armando."}</div></div>`;
  const W=L(p.weeks),nW=W.length||Math.ceil(dim/7),wi=S.month===cur?Math.min(nW-1,Math.floor((now.getDate()-1)/7)):-1;
  const wRange=w=>[w*7+1,Math.min(dim,w*7+7)];
  const posts=L(S.posts).filter(x=>x.date&&x.date.startsWith(S.month));
  const camps=L(S.camps).filter(x=>String(x.date||"").startsWith(S.month));
  const CA=L(p.calendar);
  const all=[...CA.map((x,i)=>({id:"c"+i,day:+x.day||0,kind:x.kind==="activacion"?"activacion":"plan",kl:x.kind==="activacion"?"Activación":x.format?cap(x.format):"Publicación",title:x.what||"",ch:x.channel||"",fmt:x.format||"",src:"plan"})),
    ...posts.map(x=>({id:"p"+x.id,day:+String(x.date).slice(8,10),kind:"pieza",kl:"En la parrilla",title:x.title||"Pieza",ch:x.channel||"",fmt:x.format||"",st:x.status,src:"post"})),
    ...camps.map((x,i)=>({id:"k"+i,day:+String(x.date).slice(8,10),kind:"campana",kl:"Campaña",title:x.name||"Campaña",ch:x.channel||"",src:"camp"}))].sort((a,b)=>a.day-b.day);
  const periods=[{ch:cap(MESC[mm-1]),t:"Todo el mes",s:all.length+" en el calendario"},...Array.from({length:nW},(_,w)=>{const r=wRange(w);return {ch:"S"+(w+1),t:(W[w]?.name&&!/^semana\s*\d+$/i.test(W[w].name)?W[w].name:"Semana "+(w+1)),s:`Del ${r[0]} al ${r[1]} de ${mn}`,now:w===wi?"Ahora":""}})];
  if(S.pvM==null||S.pvMk!==S.month){S.pvM=wi>=0?wi+1:0;S.pvMk=S.month}if(S.pvM>nW)S.pvM=0;const sel=S.pvM,w=sel-1;
  const list=sel===0?all:all.filter(x=>x.day>=wRange(w)[0]&&x.day<=wRange(w)[1]);
  const pct=x=>clamp(objPct(x));const behind=o.filter(x=>pct(x)<tPct-25);const avg=o.length?Math.round(o.reduce((a,x)=>a+pct(x),0)/o.length):0;
  const stt=S.month>cur?["Todavía no empieza","#f5c542"]:S.month<cur?["Terminó","#8d94a1"]:w<0||w===wi?["En curso","#3ddc84"]:w<wi?["Ya pasó","#8d94a1"]:["Todavía no empieza","#f5c542"];
  const pb=pubOf(S.month);let sum;
  if(sel===0){
    const I1=[];if(p.message?.key)I1.push(["star",`<b>Mensaje del mes:</b> ${esc(p.message.key)}`]);
    if(S.month===cur)I1.push([behind.length?"":"up",`Ya pasó el ${tPct} % del mes y el avance promedio de los objetivos es ${avg} %.${behind.length?"":" Todos van al ritmo del mes."}`]);
    if(behind.length)I1.push(["dn",`Necesita${behind.length>1?"n":""} atención: ${esc(andJoin(behind.map(x=>"«"+x.text+"»")))}.`]);
    const DP=L(p.deps);if(DP.length)I1.push(["",`${esc(c.name)} tiene que dar ${DP.length===1?"una cosa":DP.length+" cosas"} para que el plan salga a tiempo. ${DP.length===1?"Es":"La primera"}: ${esc(String(DP[0].what).replace(/\.$/,""))}${DP[0].by?` <b>(${esc(DP[0].by)})</b>`:""}. Están en «Lo que la marca tiene que dar».`]);
    sum={badge:cap(MESC[mm-1]),title:cap(ml),line:p.focus||"",st:stt,
      tiles:[["Objetivos",String(o.length),behind.length?behind.length+" necesitan atención":"del mes",behind.length?"mid":""],["En el calendario",String(all.length),pb.max?pb.max+" ya publicadas":"publicaciones y activaciones"],k.budget?["Inversión",esc(fmk(k.budget,f.currency)),"para marketing este mes"]:["Pauta",String(L(p.ads?.segments).length),"segmentos"],S.month===cur?["Quedan",(dim-now.getDate())+"<small>días</small>","del mes"]:["Días",String(dim),"tiene "+mn]],imp:I1};
  }else{
    const r=wRange(w),acts=L(W[w]?.actions);const I1=acts.slice(0,5).map(a=>["",esc(a)]);
    if(w===wi)I1.unshift(["star","Esta es la semana en curso."]);
    sum={badge:"S"+(w+1),title:periods[sel].t,line:`Del ${r[0]} al ${r[1]} de ${mn}`,st:stt,
      tiles:[["Acciones de la semana",String(acts.length),acts.length?"del plan":"sin acciones"],["En el calendario",String(list.length),"publicaciones y activaciones"],["Activaciones",String(list.filter(x=>x.kind==="activacion"||x.kind==="campana").length),"eventos, lanzamientos o campañas"],["Objetivos",String(o.length),"del mes"]],imp:I1};
  }
  const C=list.map(x=>({id:x.id,kind:x.kind,kl:x.kl,title:x.title,line:[x.ch,x.fmt&&x.kl!==cap(x.fmt)?x.fmt:""].filter(Boolean).join(" · "),d1:String(x.day||"—"),d2:MESC[mm-1],foot:x.src==="post"?esc(x.st==="published"?"Publicada":"Programada"):""}));
  const cardsH=cards(sel===0?"El calendario de "+mn:"Qué sale en la "+String(periods[sel].t).toLowerCase(),"Cada tarjeta es una publicación, activación o campaña con su fecha. Tócala para ver el detalle.",C,"No hay nada en el calendario para esta semana.");
  const objH=o.length?`<section class="pv-g"><h3>Objetivos de ${esc(mn)}</h3><p class="lead">${S.month===cur?"La raya blanca marca dónde deberíamos ir hoy.":"Cada objetivo con su meta del mes."}</p><div class="pv-goals">${o.map((x,i)=>{const pc=pct(x),bh=pc<tPct-25,ms=objMeasure(x);return `<button class="pv-gl pv-a" style="animation-delay:${i*40}ms" data-act="pvOpen" data-v="j${i}"><span style="font:600 16px/1.3 var(--display);color:#fff">${esc(x.text)}</span>
     <span class="nb"><b class="${String(x.target||"").length>12?"sm":""}">${esc(x.target||"—")}</b><span>${esc(x.kpi||"meta")}</span></span><div class="pv-bar"><i style="width:${pc}%"></i>${S.month===cur?`<u style="left:${tPct}%"></u>`:""}</div>
     <span class="stt" style="--sc:${bh?"#f5c542":"#3ddc84"}"><i></i>${pc} %${ms?" · llevamos "+esc(ms.v.toLocaleString("es-GT")):""}${bh?" · va detrás del ritmo":""}</span></button>`}).join("")}</div></section>`:"";
  /* lo demás */
  const OP=L(p.ops),AD=L(p.ads?.segments),DP=L(p.deps),SA=p.sales||{},CU=L(p.cut?.rules),ME=L(p.measure),rv=p.review||{};
  const opsH=OP.length?acc("pv-m-ops","target","Meta operativa","El objetivo del trimestre en números del mes",rows3(OP.map(x=>[x.what,x.from?"Alimenta: "+x.from:"",x.qty||"—"]))):"";
  const adsH=AD.length?acc("pv-m-ads","bolt","Pauta del mes",AD.length+" segmentos, con su presupuesto, anuncio y prueba",`<div class="pv-2">${AD.map(a=>`<div class="pv-box"><h5 style="--bc:#6aa8ff"><i style="background:#6aa8ff"></i>${esc(a.name)}</h5><div style="display:grid;gap:8px;font-size:14px;color:#c3c8d1">${a.budget?`<span><b style="color:#fff">Presupuesto:</b> ${esc(a.budget)}</span>`:""}${a.copy?`<span><b style="color:#fff">Anuncio:</b> «${esc(a.copy)}»</span>`:""}${a.creative?`<span><b style="color:#fff">Arte:</b> ${esc(a.creative)}</span>`:""}${a.test?`<span><b style="color:#fff">Prueba A/B:</b> ${esc(a.test)}</span>`:""}</div></div>`).join("")}</div>`):"";
  const depH=DP.length?acc("pv-m-dep","flag","Lo que la marca tiene que dar","Para que el plan salga a tiempo",rows3(DP.map(x=>[x.what,"",x.by||""]))):"";
  const hasS=!!(L(SA.offers).length||SA.script||SA.response||SA.followup);
  const salH=hasS?acc("pv-m-sal","chat","Ventas y atención","Ofertas, cómo responder y el seguimiento",`${L(SA.offers).length?`<div><span class="lb">Ofertas vigentes</span><div class="pv-chips">${SA.offers.map(x=>`<span>${esc(x)}</span>`).join("")}</div></div>`:""}${SA.script?`<div><span class="lb">Cómo responder a un interesado</span><p style="color:#fff">«${esc(SA.script)}»</p></div>`:""}<div class="pv-2">${SA.response?`<div class="pv-box"><h5><i style="background:#3ddc84"></i>Tiempo de respuesta</h5><p>${esc(SA.response)}</p></div>`:""}${SA.followup?`<div class="pv-box"><h5><i></i>Seguimiento</h5><p>${esc(SA.followup)}</p></div>`:""}</div>`):"";
  const cutH=(ME.length||CU.length||rv.summary)?acc("pv-m-cut","chart","Cómo se mide y qué se decide","Corte semanal y mensual",`${rv.summary?`<div><span class="lb">Cómo cerró el mes anterior</span><p>${esc(rv.summary)}</p>${li(rv.learnings)}</div>`:""}${ME.length?`<div><span class="lb">Qué se mide</span>${rows3(ME.map(t=>[t.kpi,t.how||"",t.freq||""]))}</div>`:""}${CU.length?`<div><span class="lb">Qué se decide con los números</span>${rows3(CU.map(r=>["Si "+String(r.if||"").replace(/^si\s+/i,""),"→ "+(r.then||""),""]))}</div>`:""}`):"";
  const midH=typeof pmMid==="function"&&(p.audience||p.story||L(p.opportunities).length)?acc("pv-m-mid","user","Mensaje, historia y oportunidades","A quién le hablamos, la historia del mes y lo nuevo que se puede aprovechar",`<div class="tb">${pmMid(p)}</div>`):"";
  /* ficha */
  let dr=null;const dv=S.pvDr;
  if(dv&&/^j\d+$/.test(dv)){const x=o[+dv.slice(1)];if(x){const pc=pct(x),ms=objMeasure(x);dr={kind:"plan",kl:"Objetivo del mes",col:"#ff7a1a",title:x.text,rows:[["target","Meta",`<b>${esc(x.target||"—")}</b>${x.kpi?" · "+esc(x.kpi):""}`],["chart","Avance",`${pc} %${ms?` · llevamos ${esc(ms.v.toLocaleString("es-GT"))} (${esc(ms.how)})`:""}`],["layers","Canal",esc(x.channel||"")]],
     extra:S.canWrite&&objAuto(x)==null?`<label>Mover el avance<input type="range" min="0" max="100" step="5" value="${pc}" id="rg-${esc(x.id)}" data-act-change="objProg" data-id="${esc(x.id)}"></label>`:"",
     acts:S.canWrite?`<button data-act="delObj" data-id="${esc(x.id)}">Quitar objetivo</button>`:""}}}
  const it=all.find(z=>z.id===dv);
  if(it){const wk=Math.min(nW-1,Math.floor((it.day-1)/7));dr={kind:it.kind,kl:it.kl,title:it.title,rows:[["cal","Cuándo",esc(it.day?`${it.day} de ${mn}`:cap(ml))+` · ${esc(periods[wk+1]?.t||"")}`],["layers","Canal",esc(it.ch)],["bolt","Formato",esc(it.fmt)],["flag","Estado",it.src==="post"?esc(it.st==="published"?"Publicada":"Programada en la parrilla"):it.src==="plan"?"Del plan del mes":"Campaña registrada"]],
    acts:it.src==="post"?`<button class="pri" data-act="view" data-v="cal">Ver en la parrilla</button>`:""}}
  return top+`<div class="pv">${old}<div class="pv-lay">${rail("Ver el plan de","pvM",periods,sel)}${summary(sum)}</div>${cardsH}${objH}${more("Más del plan del mes",[opsH,adsH,depH,salH,cutH,midH])}</div>${drawer(dr)}`;
}

/* ================= conectar con las vistas ================= */
const wrap=(name,fn,orig)=>function(c){let h=null;try{h=fn(c)}catch(e){console.error("planclaro",name,e)}return h==null?orig(c):h};
const BW=X().wrap;
if(typeof viewPlan27==="function"){const o=viewPlan27;viewPlan27=wrap("plan27",BW?(c=>BW("plan",plan27)(c)):plan27,o)}
if(typeof viewStrategy==="function"){const o=viewStrategy;viewStrategy=wrap("strategy",BW?(c=>BW("strategy",strategy)(c)):strategy,o)}
if(typeof viewPlan==="function"){const o=viewPlan;viewPlan=wrap("mes",monthPlan,o)}
})();
