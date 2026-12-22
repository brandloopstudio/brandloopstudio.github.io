/* Plan 2027 · Estrategia del trimestre · Plan del mes, con el lenguaje de Métricas por red.
   Lo que Lu pidió el 22 dic: que se entienda de un vistazo, con gráficas y no solo cuadros.
   Cada página es un tablero oscuro que se lee de arriba abajo:
   1) arriba, la meta y en qué va, con su gráfica (camino a la meta, reloj del trimestre o reloj del mes);
   2) los pilares o los objetivos, cada uno con su avance, su número de hoy y su meta, y por qué se hace;
   3) la línea de tiempo (hoja de ruta del año, del trimestre o calendario del mes): cada acción se toca y abre su ficha;
   4) el resto (diagnóstico, audiencia, presupuesto, medición, pauta, historia) a la vista y en gráficas, no plegado.
   Usa las utilidades de index.html (esc, finOf, areaOf…) y las de plan.js (window.PLX). Si algo falla, vuelve a la vista anterior. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof A==="undefined")return;
const X=()=>window.PLX||{};
const L=x=>Array.isArray(x)?x:[];
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MESC=["ene","feb","mar","abr","may","jun","jul","ago","sept","oct","nov","dic"];
const cap=s=>String(s||"").charAt(0).toUpperCase()+String(s||"").slice(1);
const E=s=>esc(s==null?"":String(s));
const fmtN=n=>Math.round(Number(n)||0).toLocaleString("en-US");
const fm=(n,cur)=>(cur==="USD"?"$":"Q ")+fmtN(n);
const fmk=(n,cur)=>{const a=Math.abs(n),p=cur==="USD"?"$":"Q ";return a>=1e6?p+(n/1e6).toFixed(1).replace(/\.0$/,"")+"M":a>=1e4?p+Math.round(n/1e3)+"k":a>=1e3?p+(n/1e3).toFixed(1).replace(/\.0$/,"")+"k":p+fmtN(n)};
const fu=(v,u)=>u==="$"?"$"+fmtN(v):u==="Q"?"Q "+fmtN(v):u==="%"?fmtN(v)+" %":fmtN(v);
const fs=(v,u)=>v==null||v===""?"":(u==="$"||u==="Q")&&Math.abs(v)>=1e4?(u==="$"?"$":"Q ")+(Math.abs(v)>=1e6?(v/1e6).toFixed(1).replace(/\.0$/,"")+"M":Math.round(v/1e3)+"k"):fu(v,u);
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\(ejemplo\)/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const andJoin=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" y "+a[a.length-1];
const clamp=p=>Math.max(0,Math.min(100,Math.round(Number(p)||0)));
const ini=s=>String(s||"").trim().split(/\s+/).filter(w=>w.length>2||/^[A-ZÁÉÍÓÚ]/.test(w)).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"·";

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
 star:'<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5 2.7.9-5.6-4-3.9 5.6-.8z"/>',
 check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
 user:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>',
 chat:'<path d="M5 18.5V6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H9z"/>',
 chart:'<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5c-2.4-2.4-3.5-5.3-3.5-8.5s1.1-6.1 3.5-8.5z"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'
};
const I=(n,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]||P.star}</svg>`;

/* tipos de acción: color y nombre que se leen sin leyenda */
const KIND={
 stand:["Evento con stand","#ff8a3d"],networking:["Evento","#ffb347"],premio:["Premiación","#f5c542"],gremial:["Gremial","#4fd1c5"],
 pauta:["Pauta","#6aa8ff"],contenido:["Contenido","#b78bff"],
 lanzamiento:["Lanzamiento","#ff8a3d"],temporada:["Temporada","#f5c542"],alianza:["Alianza","#4fd1c5"],embudo:["Embudo","#6aa8ff"],
 pieza:["Publicación","#b78bff"],plan:["Del plan","#6aa8ff"],activacion:["Activación","#ff8a3d"],campana:["Campaña","#f5c542"],accion:["Acción","#4fd1c5"]
};
const kindOf=k=>KIND[String(k||"").toLowerCase()]||["Acción","#8d94a1"];
/* color de cada red o canal, para el calendario y la mezcla del mes */
const CHC={linkedin:"#38bdf8",instagram:"#ff4f9a",facebook:"#6b7bff",tiktok:"#25f4ee",web:"#4fd1c5",pauta:"#6aa8ff",whatsapp:"#3ddc84",youtube:"#ff5a5a",correo:"#8d94a1",evento:"#ff8a3d",eventos:"#ff8a3d"};
const PAL=["#ff7a1a","#6aa8ff","#b78bff","#4fd1c5","#f5c542","#ff6b9a","#3ddc84","#8d94a1"];
const chCol=(ch,i)=>CHC[norm(ch).split(" ")[0]]||PAL[(i||0)%PAL.length];
/* color e ícono de cada área de la estrategia, más claros para leerse sobre oscuro */
const AREAI={ventas:"coin",redes:"chat",marca:"star",eventos:"cal",pauta:"bolt",web:"globe",ia:"spark"};
const aCol=c=>`color-mix(in srgb,${c} 62%,#fff)`;

/* ================= estilos ================= */
function css(){
  if(document.getElementById("pv-css"))return;
  const st=document.createElement("style");st.id="pv-css";st.textContent=`
.pv{--ck:#07090d;--ck2:rgba(255,255,255,.045);--ckl:rgba(255,255,255,.08);--ckt:#eef0f4;--ckm:#8d94a1;--pa:#ff7a1a;display:flex;flex-direction:column;gap:22px;min-width:0}
.pv *{box-sizing:border-box}
@keyframes pvup{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes pvdraw{from{stroke-dashoffset:var(--len)}to{stroke-dashoffset:0}}
@keyframes pvgrow{from{transform:scaleY(0)}to{transform:none}}
.pv .pv-a{animation:pvup 480ms cubic-bezier(.23,1,.32,1) both}
@media(prefers-reduced-motion:reduce){.pv .pv-a,.pv-dr,.pv-dr .pn,.pv .pv-line,.pv .pv-bars rect{animation:none!important;transition:none!important}}
.pv-note{display:flex;gap:12px;align-items:flex-start;padding:14px 18px;border-radius:18px;background:var(--ck);color:var(--ckt);border:1px solid color-mix(in srgb,#f5c542 35%,var(--ckl));font-size:14.5px;line-height:1.5}
.pv-note svg{color:#f5c542;flex:none;margin-top:2px}
/* ---------- panel oscuro: la base de todo ---------- */
.pv-pn{position:relative;border-radius:30px;background:var(--ck);color:var(--ckt);padding:24px;overflow:hidden;isolation:isolate;box-shadow:0 24px 60px rgba(0,0,0,.2);min-width:0}
.pv-pn::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(60% 50% at 100% 0%,color-mix(in srgb,var(--pa) 16%,transparent),transparent 70%),linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.025) 1px,transparent 1px) 0 0/26px 100%}
.pv-pn>header{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:18px}
.pv-pn>header h3{margin:0;font:700 21px/1.2 var(--display);letter-spacing:-.01em;color:#fff;display:flex;align-items:center;gap:10px}
.pv-pn>header h3 .ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:rgba(255,122,26,.16);color:#ffb37a}
.pv-pn>header p{margin:6px 0 0;font-size:14px;color:#a9afba;line-height:1.45;max-width:70ch}
.pv-pn>header .lg{display:flex;flex-wrap:wrap;gap:12px;font-size:12.5px;color:#c3c8d1}
.pv-pn>header .lg span{display:inline-flex;align-items:center;gap:6px}
.pv-pn>header .lg i{width:9px;height:9px;border-radius:50%;background:var(--kc)}
.pv-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;align-items:start}
.pv .lg{display:flex;flex-wrap:wrap;gap:12px;font-size:12.5px;color:#c3c8d1}.pv .lg span{display:inline-flex;align-items:center;gap:6px}.pv .lg i{width:9px;height:9px;border-radius:50%;background:var(--kc)}
.pv-rmg .sp{grid-column:1/-1;font-size:11.5px;font-weight:700;color:var(--ckm);text-transform:uppercase;letter-spacing:.06em;padding:12px 2px 2px;border-top:1px solid var(--ckl);margin-top:4px}.pv-rmg .sp:first-of-type{border-top:0;margin-top:0}
@media(max-width:1100px){.pv-two{grid-template-columns:1fr}}
/* ---------- héroe ---------- */
.pv-hero{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.25fr);gap:26px;align-items:stretch}
@media(max-width:1100px){.pv-hero{grid-template-columns:1fr}}
.pv-hl{display:flex;flex-direction:column;gap:16px;min-width:0}
.pv-tag{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.pv-bd{height:34px;padding:0 14px;border-radius:999px;display:inline-grid;place-items:center;font:700 14px/1 var(--display);color:#fff;background:radial-gradient(circle at 50% 30%,#ff9a4d,#e85d0c 75%);box-shadow:0 0 0 1px rgba(255,255,255,.1),0 8px 26px rgba(255,122,26,.45)}
.pv-st{display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--ckl);font-size:13px;color:#d8dce3;white-space:nowrap}
.pv-st i{width:8px;height:8px;border-radius:50%;background:var(--sc,#3ddc84);box-shadow:0 0 10px var(--sc,#3ddc84)}
.pv-hl h2{margin:0;font:700 30px/1.12 var(--display);letter-spacing:-.02em;color:#fff}
.pv-hl .q{margin:0;font-size:16.5px;line-height:1.5;color:#d8dce3;max-width:60ch}
.pv-hl .q b{color:#fff}
.pv-big{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.pv-big .nm{display:grid;gap:4px;min-width:0}
.pv-big .nm span{font-size:13px;font-weight:600;color:var(--ckm)}
.pv-big .nm b{font:700 46px/1 var(--display);letter-spacing:-.03em;color:#fff;font-variant-numeric:tabular-nums;text-shadow:0 0 30px rgba(255,122,26,.4)}
.pv-big .nm em{font-style:normal;font-size:14px;color:#c3c8d1}
.pv-mini{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:auto}
.pv-mini>div{padding:13px 14px;border-radius:18px;background:var(--ck2);border:1px solid var(--ckl);display:grid;gap:4px;min-width:0}
.pv-mini span{font-size:12px;font-weight:600;color:var(--ckm);line-height:1.25}
.pv-mini b{font:700 23px/1.05 var(--display);color:#fff;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.pv-mini em{font-style:normal;font-size:12px;color:#a9afba;line-height:1.3}
.pv-chart{position:relative;padding:16px 16px 10px;border-radius:24px;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.015));border:1px solid var(--ckl);display:flex;flex-direction:column;gap:8px;min-width:0}
.pv-chart .pv-ct{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.pv-chart .pv-ct b{font:600 15px/1.2 var(--display);color:#fff}
.pv-chart .pv-ct span{font-size:12.5px;color:var(--ckm)}
.pv-chart svg{width:100%;height:auto;display:block;overflow:visible}
.pv-chart text{font:600 11px var(--body,system-ui);fill:#8d94a1}
.pv-chart text.v{fill:#fff;font-size:12px}
.pv-chart text.o{fill:#ffb37a}
.pv-line{stroke-dasharray:var(--len);animation:pvdraw 1100ms cubic-bezier(.23,1,.32,1) both}
.pv-bars rect{transform-box:fill-box;transform-origin:bottom;animation:pvgrow 700ms cubic-bezier(.23,1,.32,1) both}
/* ---------- selector de periodo ---------- */
.pv-seg{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.05);border:1px solid var(--ckl)}
.pv-seg button{all:unset;cursor:pointer;padding:8px 14px;border-radius:999px;font-size:13.5px;font-weight:600;color:#a9afba;white-space:nowrap;transition:background 240ms,color 240ms}
.pv-seg button:hover{color:#fff}
.pv-seg button.on{background:linear-gradient(180deg,#ff8a3d,#e85d0c);color:#fff;box-shadow:0 6px 18px rgba(255,122,26,.35)}
.pv-seg button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pv-seg button sup{font-size:10px;color:#ffb37a;margin-left:4px;vertical-align:top}
.pv-seg button.on sup{color:#fff}
/* ---------- anillos ---------- */
.pv-ring{position:relative;flex:none;display:grid;place-items:center}
.pv-ring svg{position:absolute;inset:0;width:100%;height:100%}
.pv-ring .in{position:relative;display:grid;place-items:center;text-align:center;line-height:1.05}
.pv-ring .in b{font:700 26px/1 var(--display);color:#fff;font-variant-numeric:tabular-nums}
.pv-ring .in b small{font-size:13px;margin-left:1px;color:#c3c8d1}
.pv-ring .in span{font-size:11px;font-weight:600;color:var(--ckm);margin-top:4px;max-width:9ch}
.pv-rings{display:flex;gap:22px;flex-wrap:wrap;align-items:center;justify-content:center}
.pv-rings figure{margin:0;display:grid;justify-items:center;gap:8px;text-align:center}
.pv-rings figcaption{font-size:13px;font-weight:600;color:#c3c8d1;max-width:16ch;line-height:1.3}
/* ---------- pilares ---------- */
.pv-pil{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
@media(max-width:1100px){.pv-pil{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.pv-pil{grid-template-columns:1fr}}
.pv-pl{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:24px;background:var(--ck2);border:1px solid var(--ckl);min-width:0;transition:transform 260ms cubic-bezier(.23,1,.32,1),border-color 260ms,background 260ms}
.pv-pl:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.2)}
.pv-pl:focus-visible{outline:2px solid var(--pa);outline-offset:3px}
.pv-pl.on{background:linear-gradient(160deg,rgba(255,122,26,.2),rgba(255,255,255,.03) 60%);border-color:rgba(255,122,26,.55);box-shadow:0 14px 40px rgba(255,122,26,.18)}
.pv-pl .tp{display:flex;align-items:center;justify-content:space-between;gap:8px}
.pv-pl .tp b{font:700 28px/1 var(--display);color:#fff;letter-spacing:-.02em}
.pv-pl .tp span{font-size:12.5px;font-weight:600;color:var(--ckm);text-transform:uppercase;letter-spacing:.05em}
.pv-pl .nw{position:absolute;top:14px;right:14px;padding:4px 9px;border-radius:999px;background:#ff7a1a;color:#fff;font-size:11px;font-weight:700;box-shadow:0 0 16px rgba(255,122,26,.6)}
.pv-pl h4{margin:0;font:700 18px/1.25 var(--display);color:#fff}
.pv-pl p{margin:0;font-size:13.5px;line-height:1.45;color:#a9afba}
.pv-pl .gl{display:grid;gap:6px;margin-top:auto}
.pv-pl .gl div{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;color:#c3c8d1}
.pv-pl .gl div b{color:#fff;font:700 15px/1 var(--display)}
.pv-bar{position:relative;height:8px;border-radius:6px;background:rgba(255,255,255,.08)}
.pv-bar>i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#e85d0c,#ffb347);box-shadow:0 0 12px rgba(255,122,26,.45)}
.pv-bar>u{position:absolute;top:-4px;bottom:-4px;width:2px;background:#fff;border-radius:2px;opacity:.85}
.pv-dots{display:flex;flex-wrap:wrap;gap:6px}
.pv-dots span{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:999px;background:rgba(255,255,255,.05);font-size:11.5px;color:#c3c8d1}
.pv-dots i{width:7px;height:7px;border-radius:50%;background:var(--kc)}
/* ---------- hoja de ruta (línea de tiempo) ---------- */
.pv-rm{overflow-x:auto;margin:0 -6px;padding:0 6px 6px}
.pv-rmg{display:grid;gap:4px;min-width:var(--mw,860px)}
.pv-rmg .h{font-size:12px;font-weight:700;color:var(--ckm);text-transform:uppercase;letter-spacing:.05em;text-align:center;padding:6px 0;border-radius:10px}
.pv-rmg .h.now{color:#fff;background:rgba(255,122,26,.22);box-shadow:inset 0 0 0 1px rgba(255,122,26,.5)}
.pv-rmg .qb{font-size:12.5px;font-weight:600;color:#ffd2b0;padding:7px 10px;border-radius:12px;background:rgba(255,122,26,.08);border:1px solid rgba(255,122,26,.2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-rmg .ln{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:#d8dce3;padding-right:6px;min-width:0}
.pv-rmg .ln i{width:10px;height:10px;border-radius:50%;flex:none;background:var(--kc);box-shadow:0 0 10px var(--kc)}
.pv-rmg .ln span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pv-rmg .ln.ob{align-items:flex-start;flex-direction:column;gap:2px;white-space:normal}
.pv-rmg .ln.ob em{font-style:normal;font-size:11.5px;color:var(--kc);font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.pv-rmg .ln.ob b{font:600 14px/1.25 var(--display);color:#fff}
.pv-rmg .cl{min-height:44px;padding:4px;border-radius:12px;background:rgba(255,255,255,.025);display:flex;flex-direction:column;gap:4px;min-width:0;transition:opacity 240ms}
.pv-rmg .cl.now{background:rgba(255,122,26,.07)}
.pv-rmg .cl.dim{opacity:.32}
.pv-gp{all:unset;box-sizing:border-box;cursor:pointer;display:block;padding:7px 9px;border-radius:10px;background:color-mix(in srgb,var(--kc) 20%,#0d0f14);border:1px solid color-mix(in srgb,var(--kc) 55%,transparent);color:#fff;font-size:12.5px;font-weight:600;line-height:1.3;min-width:0;overflow-wrap:break-word;hyphens:auto;transition:transform 200ms cubic-bezier(.23,1,.32,1),box-shadow 200ms}
.pv-gp:hover{transform:translateY(-2px);box-shadow:0 8px 20px color-mix(in srgb,var(--kc) 35%,transparent)}
.pv-gp:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pv-gp em{font-style:normal;font-size:10.5px;font-weight:800;color:color-mix(in srgb,var(--kc) 70%,#fff);text-transform:uppercase;letter-spacing:.04em;margin-right:6px}
.pv-gp.sm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-gp.bar{border-radius:999px;padding:8px 14px;background:linear-gradient(90deg,color-mix(in srgb,var(--kc) 45%,#0d0f14),color-mix(in srgb,var(--kc) 18%,#0d0f14));align-self:center}
/* ---------- lista de acciones con su porqué ---------- */
.pv-acts{display:grid;gap:8px}
.pv-ac{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:14px;align-items:center;padding:12px 14px;border-radius:18px;background:var(--ck2);border:1px solid var(--ckl);transition:background 220ms,transform 220ms cubic-bezier(.23,1,.32,1)}
.pv-ac:hover{background:rgba(255,255,255,.07);transform:translateX(3px)}
.pv-ac:focus-visible{outline:2px solid var(--pa);outline-offset:2px}
.pv-ac .dt{height:52px;border-radius:14px;display:grid;place-items:center;align-content:center;background:color-mix(in srgb,var(--kc) 18%,transparent);border:1px solid color-mix(in srgb,var(--kc) 45%,transparent);line-height:1;text-align:center}
.pv-ac .dt b{font:700 16px/1 var(--display);color:#fff}
.pv-ac .dt em{font-style:normal;font-size:10.5px;font-weight:700;color:#d8dce3;text-transform:uppercase;letter-spacing:.04em;margin-top:3px;display:block}
.pv-ac .tx{display:grid;gap:4px;min-width:0}
.pv-ac .tx small{font-size:11.5px;font-weight:700;color:var(--kc);text-transform:uppercase;letter-spacing:.04em}
.pv-ac .tx b{font:600 15.5px/1.3 var(--display);color:#fff}
.pv-ac .tx span{font-size:13.5px;line-height:1.4;color:#a9afba}
.pv-ac .tx span i{font-style:normal;color:#ffd2b0;font-weight:600}
.pv-ac .rt{display:grid;justify-items:end;gap:4px;font-size:12.5px;color:#c3c8d1;text-align:right}
.pv-ac .rt b{color:#fff;font:700 15px/1 var(--display)}
.pv-ac .rt svg{color:var(--ckm)}
@media(max-width:620px){.pv-ac{grid-template-columns:48px minmax(0,1fr)}.pv-ac .rt{display:none}}
.pv-empty{padding:18px;border-radius:18px;background:var(--ck2);color:#a9afba;font-size:14.5px;line-height:1.5}
.pv-pn>.pv-empty:only-child{background:var(--ck)}
/* ---------- objetivos ---------- */
.pv-obs{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
.pv-ob{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px 16px;padding:18px;border-radius:24px;background:var(--ck2);border:1px solid var(--ckl);transition:transform 240ms cubic-bezier(.23,1,.32,1),border-color 240ms}
.pv-ob:hover{transform:translateY(-3px);border-color:rgba(255,255,255,.2)}
.pv-ob:focus-visible{outline:2px solid var(--pa);outline-offset:3px}
.pv-ob .hd{display:grid;gap:6px;align-content:center;min-width:0}
.pv-ob .ar{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--kc);text-transform:uppercase;letter-spacing:.04em}
.pv-ob .ar svg{width:14px;height:14px}
.pv-ob h4{margin:0;font:600 17px/1.3 var(--display);color:#fff}
.pv-ob .stt{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:#d8dce3}
.pv-ob .stt i{width:8px;height:8px;border-radius:50%;background:var(--sc)}
.pv-ob .bt{grid-column:1/-1}
.pv-ob .why{grid-column:1/-1;margin:0;font-size:13.5px;line-height:1.45;color:#a9afba;display:flex;gap:8px}
.pv-ob .why svg{flex:none;color:#ffb37a;margin-top:1px}
.pv-bt{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:center}
.pv-bt>span{display:grid;gap:3px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);min-width:0}
.pv-bt>span em{font-style:normal;font-size:11px;font-weight:700;color:var(--ckm);text-transform:uppercase;letter-spacing:.05em}
.pv-bt>span b{font:700 17px/1.15 var(--display);color:#fff;overflow-wrap:anywhere}
.pv-bt>span.t{background:linear-gradient(140deg,rgba(255,122,26,.22),rgba(255,122,26,.06));box-shadow:inset 0 0 0 1px rgba(255,122,26,.35)}
.pv-bt>i{color:#ffb37a;display:grid}
/* ---------- tarjetas pequeñas: KPI, oportunidades, reglas ---------- */
.pv-kp{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.pv-kp>div{display:grid;gap:6px;align-content:start;padding:15px;border-radius:18px;background:var(--ck2);border:1px solid var(--ckl);min-width:0}
.pv-kp .ic{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.06);color:#ffb37a}
.pv-kp b{font:600 15px/1.3 var(--display);color:#fff}
.pv-kp strong{font:700 20px/1.15 var(--display);color:#ffd2b0;overflow-wrap:anywhere}
.pv-kp span{font-size:12.5px;line-height:1.4;color:#a9afba}
.pv-rules{display:grid;gap:8px}
.pv-rules>div{display:grid;grid-template-columns:minmax(0,1fr) 34px minmax(0,1fr);gap:8px;align-items:center}
.pv-rules span{padding:11px 13px;border-radius:14px;font-size:13.5px;line-height:1.4;color:#e3e6ec;background:rgba(255,255,255,.05)}
.pv-rules span:last-child{background:rgba(61,220,132,.1);color:#d4f7e3}
.pv-rules span em{font-style:normal;font-weight:700;color:var(--ckm);margin-right:4px}
.pv-rules i{display:grid;place-items:center;color:#ffb37a}
@media(max-width:620px){.pv-rules>div{grid-template-columns:1fr}.pv-rules i{transform:rotate(90deg)}}
/* donas */
.pv-dn{display:flex;gap:20px;align-items:center;flex-wrap:wrap}
.pv-dn ul{list-style:none;margin:0;padding:0;display:grid;gap:9px;flex:1;min-width:200px}
.pv-dn li{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:13.5px;color:#d8dce3}
.pv-dn li i{width:12px;height:12px;border-radius:4px;background:var(--kc)}
.pv-dn li b{color:#fff;font-variant-numeric:tabular-nums}
.pv-dn li small{grid-column:2/-1;font-size:12px;color:var(--ckm);margin-top:-6px}
/* diagnóstico */
.pv-wl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media(max-width:760px){.pv-wl{grid-template-columns:1fr}}
.pv-wl>div{padding:16px;border-radius:20px;background:var(--ck2);border:1px solid var(--ckl)}
.pv-wl h5{margin:0 0 10px;display:flex;align-items:center;gap:8px;font:600 15px/1.2 var(--display);color:#fff}
.pv-wl h5 i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:color-mix(in srgb,var(--kc) 22%,transparent);color:var(--kc)}
.pv-wl h5 i svg{width:14px;height:14px}
.pv-wl ul{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.pv-wl li{font-size:13.5px;line-height:1.45;color:#d8dce3;padding-left:14px;position:relative}
.pv-wl li::before{content:"";position:absolute;left:0;top:.55em;width:6px;height:6px;border-radius:50%;background:var(--kc)}
.pv-sw{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.pv-sw>div{padding:14px;border-radius:18px;background:color-mix(in srgb,var(--kc) 10%,transparent);border:1px solid color-mix(in srgb,var(--kc) 30%,transparent)}
.pv-sw b{display:flex;align-items:center;gap:8px;font:700 14px/1 var(--display);color:var(--kc);margin-bottom:8px}
.pv-sw b span{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:var(--kc);color:#0b0d12;font-size:12px}
.pv-sw ul{margin:0;padding-left:16px;display:grid;gap:4px;font-size:13px;line-height:1.4;color:#d8dce3}
.pv-tl{display:flex;gap:0;overflow-x:auto;padding:8px 0 2px}
.pv-tl>div{flex:1 0 150px;position:relative;padding:22px 12px 0 0}
.pv-tl>div::before{content:"";position:absolute;top:7px;left:0;right:0;height:2px;background:rgba(255,255,255,.1)}
.pv-tl>div::after{content:"";position:absolute;top:2px;left:0;width:12px;height:12px;border-radius:50%;background:#ff7a1a;box-shadow:0 0 12px rgba(255,122,26,.7)}
.pv-tl b{display:block;font:700 14px/1.2 var(--display);color:#fff}
.pv-tl span{display:block;font-size:12.5px;line-height:1.4;color:#a9afba;margin-top:3px}
/* audiencia */
.pv-per{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center}
.pv-per .av{width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font:700 20px/1 var(--display);color:#fff;background:radial-gradient(circle at 50% 30%,#8f6bff,#4b2fb0 80%);box-shadow:0 0 0 3px rgba(183,139,255,.25),0 10px 30px rgba(110,70,230,.4)}
.pv-per p{margin:0;font:600 17px/1.4 var(--display);color:#fff}
.pv-per small{display:block;font-size:12px;font-weight:700;color:#b78bff;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px}
.pv-prom{margin:0;padding:16px 18px;border-radius:18px;background:linear-gradient(140deg,rgba(255,122,26,.16),rgba(255,255,255,.03));border-left:3px solid #ff7a1a;font:600 17px/1.45 var(--display);color:#fff}
.pv-prom small{display:block;font:700 11.5px/1 var(--body,system-ui);color:#ffb37a;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px}
.pv-chips{display:flex;flex-wrap:wrap;gap:8px}
.pv-chips span{padding:8px 13px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid var(--ckl);font-size:13.5px;color:#e3e6ec}
.pv-chips.no span{background:rgba(255,107,107,.08);border-color:rgba(255,107,107,.3);display:inline-flex;align-items:center;gap:6px}
.pv-chips.no svg{color:#ff6b6b}
.pv-stack{display:grid;gap:16px}
/* historia */
.pv-story{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;counter-reset:st}
.pv-story>div{position:relative;padding:16px 16px 16px;border-radius:18px;background:var(--ck2);border:1px solid var(--ckl);display:grid;gap:6px;align-content:start}
.pv-story>div::before{counter-increment:st;content:counter(st);width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--kc);color:#0b0d12;font:700 13px/1 var(--display)}
.pv-story b{font-size:12px;font-weight:700;color:var(--kc);text-transform:uppercase;letter-spacing:.05em}
.pv-story p{margin:0;font-size:14px;line-height:1.45;color:#e3e6ec}
/* calendario del mes */
.pv-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.pv-cal .wd{font-size:11.5px;font-weight:700;color:var(--ckm);text-transform:uppercase;letter-spacing:.05em;text-align:center;padding:4px 0}
.pv-cal .d{min-height:92px;padding:6px;border-radius:14px;background:rgba(255,255,255,.03);border:1px solid transparent;display:flex;flex-direction:column;gap:4px;min-width:0;transition:opacity 240ms}
.pv-cal .d.o{background:transparent}
.pv-cal .d.dim{opacity:.35}
.pv-cal .d.sel{background:rgba(255,255,255,.055);border-color:rgba(255,255,255,.1)}
.pv-cal .d.td{border-color:rgba(255,122,26,.7);box-shadow:0 0 18px rgba(255,122,26,.25)}
.pv-cal .d>b{font:700 13px/1 var(--display);color:#c3c8d1}
.pv-cal .d.td>b{color:#ff9a4d}
.pv-cal .gp{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:5px;padding:4px 6px;border-radius:8px;background:color-mix(in srgb,var(--kc) 18%,transparent);font-size:11.5px;font-weight:600;color:#fff;min-width:0}
.pv-cal .gp i{width:6px;height:6px;border-radius:50%;flex:none;background:var(--kc)}
.pv-cal .gp{align-items:flex-start}.pv-cal .gp i{margin-top:4px}.pv-cal .gp span{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.3}
.pv-cal .gp:hover{background:color-mix(in srgb,var(--kc) 32%,transparent)}
.pv-cal .gp:focus-visible{outline:2px solid #fff}
.pv-cal .mr{font-size:11px;color:var(--ckm);padding-left:4px}
@media(max-width:760px){.pv-cal .d{min-height:54px}.pv-cal .gp span{display:none}.pv-cal .gp{width:16px;height:16px;padding:0;justify-content:center}}
.pv-wk{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:14px}
.pv-wk>div{padding:14px;border-radius:18px;background:var(--ck2);border:1px solid var(--ckl);display:grid;gap:8px;align-content:start;transition:opacity 240ms}
.pv-wk>div.on{background:linear-gradient(160deg,rgba(255,122,26,.18),rgba(255,255,255,.03));border-color:rgba(255,122,26,.5)}
.pv-wk>div.dim{opacity:.45}
.pv-wk b{font:700 14px/1.2 var(--display);color:#fff;display:flex;justify-content:space-between;gap:6px}
.pv-wk b em{font-style:normal;font-size:11.5px;color:#ffb37a}
.pv-wk ul{margin:0;padding-left:16px;display:grid;gap:4px;font-size:13px;line-height:1.4;color:#d8dce3}
/* números grandes de la meta operativa */
.pv-ops{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.pv-ops>div{padding:16px;border-radius:20px;background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,.02));border:1px solid var(--ckl);display:grid;gap:6px;align-content:start}
.pv-ops strong{font:700 34px/1 var(--display);color:#fff;letter-spacing:-.02em;text-shadow:0 0 24px rgba(255,122,26,.35);overflow-wrap:anywhere}
.pv-ops strong.sm{font-size:20px;line-height:1.15}
.pv-ops b{font:600 14px/1.3 var(--display);color:#e3e6ec}
.pv-ops span{font-size:12px;color:var(--ckm);line-height:1.35}
/* pauta */
.pv-ads{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}
.pv-ad{padding:16px;border-radius:22px;background:var(--ck2);border:1px solid var(--ckl);display:grid;gap:12px;align-content:start}
.pv-ad h5{margin:0;font:600 15.5px/1.3 var(--display);color:#fff;display:flex;gap:10px;align-items:flex-start}
.pv-ad h5 i{flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:rgba(106,168,255,.18);color:#6aa8ff}
.pv-ad blockquote{margin:0;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);font-size:14px;line-height:1.45;color:#fff}
.pv-ad .ab{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center}
.pv-ad .ab span{padding:10px;border-radius:12px;font-size:12.5px;line-height:1.35;color:#e3e6ec;text-align:center}
.pv-ad .ab span:first-child{background:rgba(106,168,255,.14);box-shadow:inset 0 0 0 1px rgba(106,168,255,.35)}
.pv-ad .ab span:last-child{background:rgba(183,139,255,.14);box-shadow:inset 0 0 0 1px rgba(183,139,255,.35)}
.pv-ad .ab em{font-style:normal;font:700 12px/1 var(--display);color:var(--ckm)}
.pv-ad dl{margin:0;display:grid;gap:6px;font-size:13px}
.pv-ad dl div{display:grid;grid-template-columns:90px minmax(0,1fr);gap:8px}
.pv-ad dt{color:var(--ckm);font-weight:600}.pv-ad dd{margin:0;color:#d8dce3}
/* entregas con fecha */
.pv-due{display:grid;gap:8px}
.pv-due>div{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;padding:12px 14px;border-radius:16px;background:var(--ck2);border:1px solid var(--ckl)}
.pv-due em{font-style:normal;padding:6px 10px;border-radius:10px;background:rgba(245,197,66,.14);color:#f5c542;font-size:12.5px;font-weight:700;white-space:nowrap}
.pv-due span{font-size:14px;line-height:1.4;color:#e3e6ec}
.pv-quote{margin:0;padding:18px 20px;border-radius:20px;background:rgba(255,255,255,.05);font:500 17px/1.5 var(--display);color:#fff;position:relative}
.pv-quote::before{content:"“";position:absolute;top:-6px;left:12px;font:700 46px/1 Georgia,serif;color:#ff7a1a;opacity:.7}
.pv-quote{padding-left:40px}
/* plegables que quedan (solo lo opcional) */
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
.pv-upd{margin:0 4px;color:var(--muted);font-size:13px}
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
.pv-dr .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding-top:8px}
.pv-dr .acts a,.pv-dr .acts button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;background:rgba(255,255,255,.07);color:#fff;font-size:14px;font-weight:600}
.pv-dr .acts .pri{background:linear-gradient(180deg,#ff8a3d,#e85d0c)}
.pv-dr .acts a:focus-visible,.pv-dr .acts button:focus-visible{outline:2px solid #fff;outline-offset:2px}
.pv-dr label{display:grid;gap:6px;font-size:13px;color:#a9afba}
`;document.head.appendChild(st);
  if(!window.__pvKey){window.__pvKey=1;document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.pvDr){S.pvDr=null;render()}})}
}

/* ================= piezas comunes ================= */
const head=(title,sub,right)=>`<section class="greet"><div class="hello"><h1>${E(title)}</h1><p class="sub">${sub}</p></div>${right||""}</section>`;
const panel=(o,body)=>`<section class="pv-pn pv-a"${o.id?` id="${o.id}"`:""}${o.d?` style="animation-delay:${o.d}ms"`:""}>${o.t?`<header><div><h3>${o.ic?`<span class="ic">${I(o.ic,18)}</span>`:""}${E(o.t)}</h3>${o.s?`<p>${o.s}</p>`:""}</div>${o.r||""}</header>`:""}${body}</section>`;
const seg=(key,items,cur)=>`<div class="pv-seg" role="tablist">${items.map((x,i)=>`<button role="tab" aria-selected="${i===cur}" class="${i===cur?"on":""}" data-act="pvSel" data-k="${key}" data-v="${i}">${E(x.t)}${x.now?`<sup>${E(x.now)}</sup>`:""}</button>`).join("")}</div>`;
const stPill=s=>s?`<span class="pv-st" style="--sc:${s[1]}"><i></i>${E(s[0])}</span>`:"";
const legend=list=>`<div class="lg">${list.map(k=>`<span style="--kc:${k[1]}"><i></i>${E(k[0])}</span>`).join("")}</div>`;
const mini=list=>`<div class="pv-mini">${list.map(x=>`<div><span>${E(x[0])}</span><b>${x[1]}</b>${x[2]?`<em>${E(x[2])}</em>`:""}</div>`).join("")}</div>`;
/* anillo de avance; mark = dónde deberíamos ir hoy (raya blanca) */
function ring(p,o={}){const s=o.size||120,w=o.w||10,c=s/2,r=c-w/2-3,C=2*Math.PI*r,v=Math.max(0,Math.min(100,Number(p)||0)),col=o.col||"#ff7a1a";
  let mk="";if(o.mark!=null&&o.mark>0&&o.mark<100){const a=o.mark/100*2*Math.PI-Math.PI/2,p1=r-w/2-4,p2=r+w/2+4;mk=`<line x1="${(c+p1*Math.cos(a)).toFixed(1)}" y1="${(c+p1*Math.sin(a)).toFixed(1)}" x2="${(c+p2*Math.cos(a)).toFixed(1)}" y2="${(c+p2*Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`}
  return `<div class="pv-ring" style="width:${s}px;height:${s}px" role="img" aria-label="${E(o.label||v+" %")}"><svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r.toFixed(1)}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="${w}"/>${v>0?`<circle class="pv-line" cx="${c}" cy="${c}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(C*v/100).toFixed(1)} ${C.toFixed(1)}" style="--len:${(C*v/100).toFixed(1)};filter:drop-shadow(0 0 6px ${col})" transform="rotate(-90 ${c} ${c})"/>`:""}${mk}</svg><div class="in">${o.center!=null?o.center:`<b>${v}<small>%</small></b>`}</div></div>`}
/* dona con su leyenda */
function donut(segs,o={}){segs=segs.filter(x=>x.v>0);if(!segs.length)return "";const s=o.size||156,w=o.w||20,c=s/2,r=c-w/2-2,C=2*Math.PI*r,T=segs.reduce((a,x)=>a+x.v,0)||1;let acc=0;
  const arcs=segs.map(x=>{const len=C*x.v/T,g=segs.length>1?3:0;const h=`<circle cx="${c}" cy="${c}" r="${r.toFixed(1)}" fill="none" stroke="${x.c}" stroke-width="${w}" stroke-dasharray="${Math.max(.5,len-g).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-acc).toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>`;acc+=len;return h}).join("");
  return `<div class="pv-dn"><div class="pv-ring" style="width:${s}px;height:${s}px" role="img" aria-label="${E(o.label||"")}"><svg viewBox="0 0 ${s} ${s}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r.toFixed(1)}" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="${w}"/>${arcs}</svg><div class="in">${o.center||""}</div></div>
   <ul>${segs.map(x=>`<li style="--kc:${x.c}"><i></i><span>${E(x.l)}</span><b>${E(x.t!=null?x.t:Math.round(x.v/T*100)+" %")}</b>${x.n?`<small>${E(x.n)}</small>`:""}</li>`).join("")}</ul></div>`}
/* de dónde a dónde: hoy → meta */
const bt=(a,b,la="Hoy",lb="Meta")=>`<div class="pv-bt"><span><em>${E(la)}</em><b>${E(a||"Sin dato")}</b></span><i>${I("arrow",18)}</i><span class="t"><em>${E(lb)}</em><b>${E(b||"—")}</b></span></div>`;
/* acción con su porqué; abre su ficha */
const actRow=(x,i)=>{const K=kindOf(x.kind);return `<button class="pv-ac pv-a" style="--kc:${x.col||K[1]};animation-delay:${Math.min(i,12)*30}ms" data-act="pvOpen" data-v="${E(x.id)}" aria-label="Ver la ficha de ${E(x.title)}">
  <span class="dt"><b>${E(x.d1||"·")}</b>${x.d2?`<em>${E(x.d2)}</em>`:""}</span>
  <span class="tx"><small>${E(x.kl||K[0])}</small><b>${E(x.title)}</b>${x.why?`<span><i>Por qué:</i> ${E(x.why)}</span>`:x.line?`<span>${E(x.line)}</span>`:""}</span>
  <span class="rt">${x.r1?`<b>${x.r1}</b>`:""}${x.r2?`<span>${E(x.r2)}</span>`:""}${I("chev",16)}</span></button>`};
const actList=(list,empty)=>list.length?`<div class="pv-acts">${list.map(actRow).join("")}</div>`:`<div class="pv-empty">${E(empty||"No hay nada planeado en este periodo.")}</div>`;
const kpis=list=>list.length?`<div class="pv-kp">${list.map(k=>`<div><span class="ic">${I(k.ic||"chart",16)}</span><b>${E(k.kpi)}</b>${k.target?`<strong>${E(k.target)}</strong>`:""}${k.how?`<span>${E(k.how)}</span>`:""}</div>`).join("")}</div>`:"";
const rules=list=>list.length?`<div class="pv-rules">${list.map(r=>`<div><span><em>Si</em>${E(String(r.if||"").replace(/^si\s+/i,""))}</span><i>${I("arrow",18)}</i><span>${E(r.then||"")}</span></div>`).join("")}</div>`:"";
const acc=(id,icon,t,s,body)=>body?`<details class="pv-acc" id="${id}"${S.pvAcc&&S.pvAcc[id]?" open":""} data-pvacc="${id}"><summary><span class="ic">${I(icon,19)}</span><span class="tt"><b>${E(t)}</b>${s?`<span>${E(s)}</span>`:""}</span><span class="ar">${I("down")}</span></summary><div class="bd">${body}</div></details>`:"";
/* hoja de ruta: columnas de tiempo y una fila por carril */
function roadmap(o){const n=o.cols.length;const gt=`grid-template-columns:${o.lw||"150px"} repeat(${n},minmax(0,1fr))`;
  let h=`<span></span>${o.cols.map((c,i)=>`<span class="h${i===o.now?" now":""}">${E(c)}${i===o.now?" · hoy":""}</span>`).join("")}`;
  if(o.bands)h+=`<span></span>${o.bands.map(b=>`<span class="qb" style="grid-column:span ${b.span}" title="${E(b.t)}">${E(b.t)}</span>`).join("")}`;
  o.lanes.forEach(ln=>{if(ln.sep){h+=`<span class="sp">${E(ln.sep)}</span>`;return}h+=`<span class="ln${ln.ob?" ob":""}" style="--kc:${ln.c}">${ln.ob?`<em>${E(ln.k||"")}</em><b>${E(ln.l)}</b>`:`<i></i><span>${E(ln.l)}</span>`}</span>`;
    if(ln.bars){let i=0;while(i<n){const b=ln.bars.find(z=>z.from===i);if(b){h+=`<span class="cl" style="grid-column:span ${b.to-b.from+1};justify-content:center">${b.html}</span>`;i=b.to+1}else{h+=`<span class="cl${o.dim&&o.dim(i)?" dim":""}"></span>`;i++}}}
    else for(let i=0;i<n;i++)h+=`<span class="cl${i===o.now?" now":""}${o.dim&&o.dim(i)?" dim":""}">${L(ln.cells[i]).join("")}</span>`});
  return `<div class="pv-rm"><div class="pv-rmg" style="${gt};--mw:${o.mw||860}px">${h}</div></div>`}
const pill=(id,title,col,sm,pre)=>`<button class="pv-gp${sm?" sm":""}" style="--kc:${col}" data-act="pvOpen" data-v="${E(id)}" title="${E(title)}">${pre?`<em>${E(pre)}</em>`:""}${E(title)}</button>`;
/* ficha lateral */
function drawer(d){if(!d)return "";const K=kindOf(d.kind);
  const row=(icon,t,v)=>v?`<div><i>${I(icon,17)}</i><dt>${E(t)}</dt><dd>${v}</dd></div>`:"";
  return `<div class="pv-dr" data-act="pvBg" role="presentation"><aside class="pn" role="dialog" aria-modal="true" aria-label="${E(d.title)}" data-pvpn="1">
   <button class="cl" data-act="pvClose" aria-label="Cerrar la ficha">${I("x")}</button>
   <span class="ty" style="--kc:${d.col||K[1]}"><i></i>${E(d.kl||K[0])}</span><h2>${E(d.title)}</h2>${d.sub?`<p class="sub">${E(d.sub)}</p>`:""}
   ${d.top||""}<dl>${L(d.rows).map(r=>row(r[0],r[1],r[2])).join("")}</dl>${d.extra||""}
   ${d.acts?`<div class="acts">${d.acts}</div>`:""}</aside></div>`}

/* acciones */
A.pvSel=b=>{S[b.dataset.k]=+b.dataset.v;S.pvDr=null;render()};
A.pvOpen=b=>{S.pvDr=b.dataset.v;render();setTimeout(()=>{const c=document.querySelector(".pv-dr .cl");if(c)c.focus()},60)};
A.pvClose=()=>{const v=S.pvDr;S.pvDr=null;render();setTimeout(()=>{const b=v&&document.querySelector(`[data-act="pvOpen"][data-v="${CSS.escape(v)}"]`);if(b)b.focus()},40)};
A.pvBg=(b,e)=>{const t=e&&e.target;if(t&&t.closest&&t.closest("[data-pvpn]"))return;A.pvClose()};
document.addEventListener("toggle",e=>{const d=e.target;if(!d||!d.dataset||!d.dataset.pvacc)return;S.pvAcc=S.pvAcc||{};S.pvAcc[d.dataset.pvacc]=d.open},true);
/* la ficha de un evento usa lo que ya está en Gremios y eventos (fecha, lugar, precio) */
function evMatch(title){const n=norm(title);if(!n)return null;const all=[...L(S.events),...L(S.assocs)];
  return all.find(e=>norm(e.name)===n)||all.find(e=>{const m=norm(e.name);return m&&m.length>4&&n.length>4&&(m.includes(n)||n.includes(m))})||null}
const dRange=(a,b)=>{const p=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||""));return m?{y:+m[1],m:+m[2]-1,d:+m[3]}:null};const x=p(a),y=p(b);if(!x)return "";
  if(!y||(y.d===x.d&&y.m===x.m))return `${x.d} de ${MES[x.m]} de ${x.y}`;return y.m===x.m?`Del ${x.d} al ${y.d} de ${MES[x.m]} de ${x.y}`:`Del ${x.d} de ${MES[x.m]} al ${y.d} de ${MES[y.m]} de ${y.y}`};

/* ---------- gráfica del año: camino a la meta + inversión de cada mes ---------- */
function yearChart(g,mt,cur,frac,fut){
  const hasB=mt.some(v=>v>0);const W=660,H=hasB&&g?250:236,l=50,r=18,t=26,b=hasB&&g?66:30,iw=W-l-r,x=m=>l+iw*m/12;
  let svg=`<g>`;
  /* trimestres */
  for(let q=0;q<4;q++){svg+=`<rect x="${x(q*3).toFixed(1)}" y="${t-18}" width="${(iw/4-2).toFixed(1)}" height="${H-b-t+18}" rx="10" fill="rgba(255,255,255,${q%2?.018:.035})"/><text x="${x(q*3+1.5).toFixed(1)}" y="${t-5}" text-anchor="middle">T${q+1}</text>`}
  [...Array(12).keys()].forEach(m=>{svg+=`<text x="${x(m+.5).toFixed(1)}" y="${H-10}" text-anchor="middle">${MESC[m].slice(0,3)}</text>`});
  let cap="";
  if(g){const pl=L(g.plan),vals=[g.base,...[0,1,2,3].map(q=>pl[q]!=null?+pl[q]:g.base+(g.target-g.base)*(q+1)/4)];const pj=L(g.proj).map(Number).filter(v=>isFinite(v));
    const mx=Math.max(...vals,g.target,...pj,1)*1.12,y=v=>t+(H-b-t)*(1-v/mx);
    const pts=vals.map((v,i)=>[x(i*3),y(v)]);const d=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
    const len=pts.reduce((a,p,i)=>i?a+Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);
    svg+=`<line x1="${l}" x2="${W-r}" y1="${y(g.target).toFixed(1)}" y2="${y(g.target).toFixed(1)}" stroke="rgba(255,179,122,.45)" stroke-dasharray="4 5"/><text x="${l-6}" y="${(y(g.target)+4).toFixed(1)}" text-anchor="end" class="o">Meta</text>`;
    svg+=`<line x1="${l}" x2="${W-r}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}" stroke="rgba(255,255,255,.1)"/><text x="${l-6}" y="${(y(0)+4).toFixed(1)}" text-anchor="end">0</text>`;
    svg+=`<path d="${d} L${x(12).toFixed(1)} ${y(0).toFixed(1)} L${x(0).toFixed(1)} ${y(0).toFixed(1)} Z" fill="url(#pvYa)" opacity=".9"/>`;
    svg+=`<path class="pv-line" d="${d}" fill="none" stroke="#ff8a3d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="--len:${len.toFixed(0)};filter:drop-shadow(0 0 6px rgba(255,122,26,.7))"/>`;
    if(pj.length>=2){const pp=pj.slice(0,12).map((v,i)=>[x(i+1),y(v)]);svg+=`<path d="M${x(0).toFixed(1)} ${y(g.base).toFixed(1)} ${pp.map(p=>"L"+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ")}" fill="none" stroke="#3ddc84" stroke-width="2.5" stroke-dasharray="6 5"/>`;cap=" · verde: al ritmo de hoy"}
    pts.forEach((p,i)=>{if(!i)return;svg+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5.5" fill="#0b0d12" stroke="#ffb37a" stroke-width="2.5"/><text x="${p[0].toFixed(1)}" y="${(p[1]-12).toFixed(1)}" text-anchor="${i===4?"end":"middle"}" class="v">${E(fs(vals[i],g.unit))}</text>`});
    svg+=`<circle cx="${pts[0][0]}" cy="${pts[0][1].toFixed(1)}" r="4.5" fill="#fff"/><text x="${(pts[0][0]+8).toFixed(1)}" y="${(pts[0][1]-10).toFixed(1)}" class="v">hoy ${E(fs(g.base,g.unit))}</text>`;
  }
  if(hasB){const mxb=Math.max(...mt,1),bh=g?30:H-b-t-10,by=g?H-b+12+bh-8:H-b,bw=iw/12*.56;svg+=`<g class="pv-bars">`;
    mt.forEach((v,m)=>{if(!v)return;const hh=Math.max(3,v/mxb*bh);svg+=`<rect x="${(x(m+.5)-bw/2).toFixed(1)}" y="${(by-hh).toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="4" fill="${v===mxb?"#ff7a1a":"rgba(255,154,77,.55)"}" style="animation-delay:${m*40}ms"><title>${E(cap0(MES[m])+": "+fm(v,cur))}</title></rect>`;if(!g&&v===mxb)svg+=`<text x="${x(m+.5).toFixed(1)}" y="${(by-hh-6).toFixed(1)}" text-anchor="middle" class="v">${E(fmk(v,cur))}</text>`});svg+=`</g>`}
  if(frac>0&&frac<1){const hx=x(frac*12);svg+=`<line x1="${hx.toFixed(1)}" x2="${hx.toFixed(1)}" y1="${t-18}" y2="${H-b+(hasB&&g?44:8)}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".7"/><text x="${(hx+5).toFixed(1)}" y="${t-5}" class="v">Hoy</text>`}
  svg+=`</g>`;
  const tt=g?"Camino a la meta":hasB?"Inversión de cada mes":"";if(!tt)return "";
  return `<div class="pv-chart"><div class="pv-ct"><b>${tt}</b><span>${g?(fut?"Empieza el 1 de enero":"Meta acumulada por trimestre")+(hasB?" · barras: inversión de cada mes":"")+cap:"El mes naranja es el de más inversión"}</span></div>
   <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(tt)}"><defs><linearGradient id="pvYa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a1a" stop-opacity=".38"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></linearGradient></defs>${svg}</svg></div>`}
const cap0=cap;

/* ======================================================================
   PLAN DEL AÑO
   ====================================================================== */
function plan27(c){
  const PX=X();if(!PX.p27Load)return null;PX.boot&&PX.boot();css();
  const t=(S.ofTasks||[]).find(x=>x.id==="plan2027")||null;
  let txt=(t&&t.out)||(S.plan27&&S.plan27.out)||"";const adm=typeof ofAdm==="function"?ofAdm():false;
  if(!adm)txt=txt.split(/\n\s*#{1,4}\s*Para tu revisi[oó]n/i)[0].replace(/\n\s*Cambios aplicados:[^\n]*$/i,"");
  const stt=t?t.st:(S.plan27&&S.plan27.out?"aprobado":""),lab={trabajando:"En preparación",cambios:"Con cambios pedidos",revisar:"Listo para que lo revises",aprobado:"Aprobado"}[stt]||"";
  const ld=PX.p27Load(c);const P=ld.data||(ld.loaded?PX.p27Derive(c,txt):null);
  const right=`<div class="row" style="align-items:center;gap:12px">${t?`<span class="pill" style="--pc:${stt==="aprobado"?"var(--ok)":stt==="revisar"?"var(--warn)":"var(--faint)"}">${E(lab)}</span>${stt==="revisar"?`<button class="btn ok" data-act="ofApprove" data-id="plan2027">Aprobar</button><button class="btn" data-act="ofOpen" data-id="plan2027">Pedir cambios</button>`:""}`:""}${txt&&P?`<button class="btn" data-act="p27Toggle">${S.p27Text?"Ver el plan":"Texto del equipo"}</button>`:""}</div>`;
  const yr=+((P&&P.year)||2027);
  const top=head("Plan "+yr,`Lo que ${E(c.name)} quiere lograr en ${yr}, el foco de cada trimestre y qué se hace cada mes.`,right);
  const sheet=typeof ofSheet==="function"?ofSheet(c):"";
  if(S.p27Text&&txt)return top+`<div class="pv"><section class="pv-pn">${typeof ofMd==="function"?ofMd(txt):E(txt)}</section></div>${sheet}`;
  if(!P)return top+`<div class="pv"><div class="pv-empty">Cargando el plan…</div></div>${sheet}`;
  const K=PX.p27Calc(P),cur=K.cur,qs=L(P.quarters),G=K.goals,items=K.items.slice().sort((a,b)=>a.m-b.m);
  const now=new Date(),y0=new Date(yr,0,1),y1=new Date(yr+1,0,1),fut=now<y0,past=now>=y1,cq=fut||past?-1:Math.floor(now.getMonth()/3);
  const frac=fut?0:past?1:(now-y0)/(y1-y0),days=Math.ceil((y0-now)/864e5);
  const isEv=i=>["stand","networking","premio"].includes(i.type);
  const qName=q=>qs[q]?cap(qs[q].theme):"Trimestre "+(q+1);
  if(S.pvY==null||S.pvY>4)S.pvY=cq>=0?cq+1:0;const sel=S.pvY,q=sel-1;
  const inP=i=>sel===0||Math.floor(i.m/3)===q;const list=items.filter(inP);
  const st=fut?[`Empieza en ${days} ${days===1?"día":"días"}`,"#f5c542"]:past?["Terminó","#8d94a1"]:["En curso","#3ddc84"];
  const g0=G[0],ev=items.filter(isEv);
  const types=[...new Set(items.map(i=>String(i.type||"").toLowerCase()))];
  const allY=L(P.allYear).filter(i=>i.type!=="email");

  /* 1) héroe: la meta y el camino */
  const pl0=g0?L(g0.plan):[];
  const hero=panel({},`<div class="pv-hero"><div class="pv-hl">
     <div class="pv-tag"><span class="pv-bd">${yr}</span>${stPill(st)}</div>
     <h2>${g0?E(cap(g0.label)):"Lo que queremos lograr en "+yr}</h2>
     ${P.headline?`<p class="q">${E(P.headline)}</p>`:""}
     <div class="pv-big">${ring(Math.round(frac*100),{size:118,w:11,center:fut?`<b>${days}</b><span>días para empezar</span>`:`<b>${Math.round(frac*100)}<small>%</small></b><span>del año</span>`,label:fut?"Empieza en "+days+" días":Math.round(frac*100)+" % del año"})}
      <div class="nm"><span>${g0?"Meta a diciembre":"Acciones del año"}</span><b>${g0?E(fs(g0.target,g0.unit)):items.length}</b><em>${g0?`hoy ${E(fu(g0.base,g0.unit))}${pl0[0]!=null?` · primera parada: ${E(fs(pl0[0],g0.unit))} en marzo`:""}`:`en ${qs.length||4} trimestres`}</em></div></div>
     ${mini([["Inversión del año",K.total?E(fmk(K.total,cur)):"—",K.total?fmk(K.total/12,cur)+" al mes":"falta la facturación"],["Acciones",String(items.length+allY.length),allY.length?allY.length+" corren todo el año":"en "+(qs.length||4)+" trimestres"],["Eventos y premios",String(ev.length),ev.length?andJoin([...new Set(ev.map(e=>MESC[e.m]))]):"ninguno todavía"]])}
   </div>${yearChart(g0,K.mt,cur,frac,fut)}</div>`);

  /* 2) pilares: el foco de cada trimestre */
  const pils=[0,1,2,3].map(k=>{const its=items.filter(i=>Math.floor(i.m/3)===k);const by={};its.forEach(i=>{const kk=String(i.type||"").toLowerCase();by[kk]=(by[kk]||0)+1});
    const pv=g0&&pl0[k]!=null?+pl0[k]:null,pc=g0&&pv!=null?clamp((pv-g0.base)/((g0.target-g0.base)||1)*100):null;
    return `<button class="pv-pl pv-a${k===q?" on":""}" style="animation-delay:${k*60}ms" data-act="pvSel" data-k="pvY" data-v="${k+1}" aria-pressed="${k===q}">
     ${k===cq?`<span class="nw">Ahora</span>`:""}<span class="tp"><b>T${k+1}</b><span>${MESC[k*3]} – ${MESC[k*3+2]}</span></span>
     <h4>${E(qName(k))}</h4>${qs[k]&&qs[k].focus?`<p>${E(qs[k].focus)}</p>`:""}
     ${its.length?`<div class="pv-dots">${Object.keys(by).map(kk=>`<span style="--kc:${kindOf(kk)[1]}"><i></i>${by[kk]} ${E(kindOf(kk)[0].toLowerCase())}</span>`).join("")}</div>`:`<div class="pv-dots"><span style="--kc:#5b6170"><i></i>sin acciones con mes</span></div>`}
     <div class="gl">${pv!=null?`<div><span>Meta al cierre</span><b>${E(fs(pv,g0.unit))}</b></div><div class="pv-bar"><i style="width:${pc}%"></i></div>`:""}${K.total?`<div><span>Inversión</span><b>${E(fmk(K.qt[k],cur))}</b></div>`:""}</div></button>`}).join("");
  const pilH=panel({t:"Los 4 pilares del año",ic:"layers",d:60,s:"Cada trimestre tiene un foco. Toca uno para ver qué se hace en él y por qué.",r:seg("pvY",[{t:"Todo el año"},...[0,1,2,3].map(k=>({t:"T"+(k+1),now:k===cq?"hoy":""}))],sel)},`<div class="pv-pil">${pils}</div>`);

  /* 3) hoja de ruta del año */
  const lanes=types.map(ty=>({l:kindOf(ty)[0],c:kindOf(ty)[1],cells:[0,1,2,3].map(k=>items.filter(i=>Math.floor(i.m/3)===k&&String(i.type||"").toLowerCase()===ty).map(i=>pill("y"+items.indexOf(i),i.title,kindOf(ty)[1],0,MESC[i.m])))}));
  if(allY.length)lanes.push({l:"Todo el año",c:"#8d94a1",bars:[{from:0,to:3,html:`<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">${allY.map((i,k)=>`<button class="pv-gp bar" style="--kc:${kindOf(i.type)[1]}" data-act="pvOpen" data-v="w${k}">${E(i.title)}</button>`).join("")}</div>`}]});
  const rmH=panel({t:"Hoja de ruta "+yr,ic:"cal",d:100,s:"Cada acción en su trimestre y su mes. Toca una para ver qué es, cuándo y dónde, cuánto cuesta y por qué la hacemos.",r:legend(types.map(ty=>kindOf(ty)))},
    lanes.length?roadmap({cols:[0,1,2,3].map(k=>"T"+(k+1)+" · "+MESC[k*3]+"–"+MESC[k*3+2]),lanes,now:cq,dim:sel?i=>i!==q:null,bands:qs.length?[0,1,2,3].map(k=>({t:qName(k),span:1})):null,lw:"130px",mw:760}):`<div class="pv-empty">Todavía no hay acciones con mes en el plan.</div>`);

  /* 4) lo que se hace en el periodo elegido, con su porqué */
  const rows=list.map(i=>({id:"y"+items.indexOf(i),kind:i.type,title:i.title,why:i.why||"",line:i.mode||"",d1:MESC[i.m],d2:String(yr),r1:+i.cost?E(fm(+i.cost,cur)):"",r2:i.kpi?"Se mide: "+i.kpi:""}));
  const detH=panel({t:sel===0?"Qué se hace en "+yr+" y por qué":"T"+(q+1)+" · "+qName(q)+": qué se hace y por qué",ic:"why",d:140,s:sel===0?`${items.length} acciones con mes. Elige un trimestre arriba para ver solo las suyas.`:(qs[q]&&qs[q].focus?E(qs[q].focus):"")},actList(rows,"No hay acciones con mes en este trimestre."));

  /* 5) mezcla y medición */
  const mixD=donut(types.map(ty=>({l:kindOf(ty)[0],c:kindOf(ty)[1],v:items.filter(i=>String(i.type||"").toLowerCase()===ty).length,t:String(items.filter(i=>String(i.type||"").toLowerCase()===ty).length)})),{center:`<b>${items.length}</b><span>acciones</span>`,label:"Mezcla de acciones"});
  const ms=L(P.measures).length?P.measures:(PX.DEF_MEASURES||[]);
  const mixH=panel({t:"Qué tipo de acciones",ic:"chart",d:180,s:"Cuántas acciones del año son pauta, contenido, eventos o gremiales."},mixD||`<div class="pv-empty">Sin acciones todavía.</div>`);
  const medH=panel({t:"Cómo sabemos si funciona",ic:"target",d:200,s:"Lo que Brandloop revisa con datos reales y la meta de cada indicador."},kpis(ms.map(m=>({kpi:m.kpi,target:m.target||"",how:[m.how,m.freq].filter(Boolean).join(" · "),ic:"chart"})))||`<div class="pv-empty">Sin indicadores todavía.</div>`);
  /* 6) presupuesto */
  const rowsB=K.rows.map(r=>({l:r.l,v:sel?r.m.slice(q*3,q*3+3).reduce((a,b)=>a+b,0):r.t,c:{pauta:"#6aa8ff",eventos:"#ff8a3d",contenido:"#b78bff",gremiales:"#4fd1c5",herramientas:"#8d94a1",reserva:"#5b6170"}[r.k]||"#ff9a4d"})).filter(r=>r.v>0).sort((a,b)=>b.v-a.v);
  const tot=sel?K.qt[q]:K.total;
  const budH=K.total?panel({t:"Presupuesto "+(sel?"de T"+(q+1):"del año"),ic:"coin",d:220,s:`${E(fm(tot,cur))} en total. ${E(cap(MES[K.peak]))} es el mes con más inversión.`},donut(rowsB.map(r=>({...r,t:fmk(r.v,cur)+" · "+Math.round(r.v/(tot||1)*100)+" %"})),{center:`<b style="font-size:20px">${E(fmk(tot,cur))}</b><span>${sel?"del trimestre":"del año"}</span>`,label:"Presupuesto"})):
    panel({t:"Presupuesto",ic:"coin",d:220,s:"Con la facturación en Números e inversión, Brandloop reparte la inversión por canal y por mes."},`<button class="btn sm" data-act="view" data-v="invest">Ir a Números e inversión</button>`);
  /* metas adicionales */
  const moreG=G.length>1?panel({t:"Las metas del año",ic:"flag",d:120,s:"Dónde estamos hoy y a dónde llegamos en diciembre."},`<div class="pv-obs">${G.map((g,k)=>`<button class="pv-ob" data-act="pvOpen" data-v="g${k}" style="--kc:#ffb37a;grid-template-columns:1fr"><div class="hd"><span class="ar">${I("flag")} Meta</span><h4>${E(g.label)}</h4></div><div class="bt">${bt(fu(g.base,g.unit),fs(q>=0?(L(g.plan)[q]??g.target):g.target,g.unit),"Hoy",q>=0?"Meta de T"+(q+1):"Meta a diciembre")}</div></button>`).join("")}</div>`):"";

  /* ficha */
  let dr=null;const dv=S.pvDr;
  if(dv&&/^y\d+$/.test(dv)){const i=items[+dv.slice(1)];if(i){const e=isEv(i)||i.type==="gremial"?evMatch(i.title):null,qi=Math.floor(i.m/3);
      const when=e&&e.date?dRange(e.date,e.end):"";const place=e?[e.venue,e.city,e.country&&e.country!=="Guatemala"?e.country:""].filter(Boolean).join(", "):"";const price=e?(e.price||e.cost||""):"";
      dr={kind:i.type,title:i.title,sub:e&&e.type?e.type+(e.ejemplo?" · evento de ejemplo":""):"",rows:[
        ["why","Por qué lo hacemos",E(i.why||(e&&e.why)||"")],
        ["cal","Cuándo",E(when||cap(MES[i.m])+" de "+yr)+(when&&e&&e.date&&new Date(e.date+"T12:00:00").getMonth()!==i.m?`<br><span style="color:#a9afba;font-size:13.5px">En el plan está en ${E(MES[i.m])}.</span>`:"")],
        ["pin","Dónde",E(place)],["bolt","Qué hacemos",E(i.mode||(e&&e.play)||"")],["target","Cómo se mide",E(i.kpi||"")],
        ["coin","Cuánto cuesta",+i.cost?E(fm(+i.cost,cur))+(price&&!/^q\s?[\d,]+$/i.test(price)?` <span style="color:#a9afba">(${E(price)}${e.priceWhat?" · "+E(e.priceWhat):""})</span>`:""):E(price)],
        ["layers","Pilar del año",E("T"+(qi+1)+" · "+qName(qi))]],
        acts:`${e&&e.url&&/^https:\/\//.test(e.url)?`<a href="${E(e.url)}" target="_blank" rel="noopener">${I("ext",16)} Página del evento</a>`:""}${e?`<button class="pri" data-act="view" data-v="events">Ver en Gremios y actividades</button>`:""}`}}}
  if(dv&&/^w\d+$/.test(dv)){const i=allY[+dv.slice(1)];if(i)dr={kind:i.type,title:i.title,rows:[["why","Por qué lo hacemos",E(i.why||"")],["cal","Cuándo","Todo el año"],["bolt","Qué hacemos",E(i.mode||"")],["coin","Cuánto cuesta",+i.cost?E(fm(+i.cost,cur)):""]]}}
  if(dv&&/^g\d+$/.test(dv)){const g=G[+dv.slice(1)];if(g)dr={kind:"plan",kl:"Meta del año",col:"#ff7a1a",title:g.label,sub:`De ${fu(g.base,g.unit)} hoy a ${fu(g.target,g.unit)} en diciembre.`,top:bt(fu(g.base,g.unit),fu(g.target,g.unit),"Hoy","Diciembre"),rows:[
     ["flag","Meta por trimestre",L(g.plan).map((v,j)=>`T${j+1}: <b>${E(fu(v,g.unit))}</b>`).join(" · ")],
     ["chart","Al ritmo de hoy",!fut&&g.pj!=null?E(fu(g.pj,g.unit))+" en diciembre · "+E(g.st[0]):fut?"Se calcula desde enero, con los datos reales de cada mes.":""],
     ["layers","Qué la mueve",E(andJoin([...new Set(items.filter(i=>norm(i.kpi).split(" ").some(w=>w.length>4&&norm(g.label).includes(w))).map(i=>i.title))].slice(0,4)))]]}}
  const note=stt==="revisar"?`<div class="pv-note">${I("flag")}<span><b>Borrador para tu revisión.</b> Revísalo y apruébalo, o pide cambios y el equipo lo rehace.</span></div>`:"";
  return top+`<div class="pv">${note}${hero}${moreG}${pilH}${rmH}${detH}<div class="pv-two">${mixH}${medH}</div>${budH}</div>${drawer(dr)}${sheet}`;
}

/* ======================================================================
   ESTRATEGIA DEL TRIMESTRE
   ====================================================================== */
function strategy(c){
  const PX=X();if(!PX.qElapsed)return null;PX.boot&&PX.boot();css();
  const st=S.strategy;const g=S.stratRun||{};const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const Q=st?.quarter?{label:st.quarter,months:st.months||quarterOf().months,range:st.range||""}:quarterOf();
  const right=`<button class="btn ${st?"":"ink"} lg" data-act="genStrat" ${ai&&!g.running?"":"disabled"}>${ic("spark")} ${st?"Rehacer con datos de hoy":"Generar estrategia"}</button>`;
  const top=head("Estrategia del trimestre",`${E(Q.label)}${Q.range?" · "+E(Q.range):""}. Qué queremos lograr, cómo lo vamos a lograr mes a mes y cómo sabemos si funciona.`,right);
  const run=`${g.running?`<div class="thinkrow thinking">${loopSvg()} Cruzando ${L(S.trends).length} tendencias, ${L(S.comps).length} competidores, pipeline y campañas… <button class="btn sm" data-act="stopStrat">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  const geo=typeof geoPlayPanel==="function"?acc("pv-s-geo","spark","Jugada extra: que la IA nos recomiende","Que ChatGPT, Gemini y Perplexity citen a la marca cuando un cliente pregunta",geoPlayPanel(c)):"";
  if(!st)return top+run+`<div class="pv"><div class="pv-empty">Aún no hay estrategia para ${E(c.name)}. ${ai?"Genérala con las tendencias, la competencia y los resultados que ya están cargados.":"El equipo la está armando."}</div>${geo}</div>`;
  const T=PX.qElapsed(st),M=L(Q.months);const elp=Math.round(T.el*100);
  const rows=L(st.strategies).map((x,i)=>{const p=clamp(x.progress);const A0=areaOf(x.area);return {...x,_i:i,p,s:PX.stState(p,T.el),A:A0,col:aCol(A0[2])}});
  const avg=rows.length?Math.round(rows.reduce((a,r)=>a+r.p,0)/rows.length):0;
  const late=rows.filter(r=>r.s[2]==="late"),ok=rows.filter(r=>r.s[2]==="ok");
  const D=st.diag||{},U=st.audience||{},AN=L(st.anchors),BU=st.budget||{},BO=st.board||{},SW=D.swot||{};
  const mFull=j=>{const k=MESC.indexOf(String(M[j]||"").toLowerCase());return k>=0?MES[k]:String(M[j]||"")};
  if(S.pvS==null||S.pvS>M.length)S.pvS=0;const sel=S.pvS,j=sel-1;
  const stt=T.future?[`Empieza en ${T.starts} ${T.starts===1?"día":"días"}`,"#f5c542"]:["En curso","#3ddc84"];
  /* si el Plan 2027 está guardado, el dinero del trimestre es lo que el plan tiene planeado para esos 3 meses */
  const fq0=finOf(),kq=finCalc(fq0),mq=/T([1-4])\s*(\d{4})/.exec(String(st&&st.quarter||"")),PQ=mq&&window.PANUAL&&PANUAL.spendQ?PANUAL.spendQ(c,+mq[2],+mq[1]-1):null;
  const fq=PQ?{...fq0,currency:PQ.cur}:fq0,qt=PQ?PQ.v:(kq.budget>=100?kq.budget*3:0);
  const KN={lanzamiento:"Lanzamiento",temporada:"Promo de temporada",alianza:"Alianza",contenido:"Contenido",embudo:"Mejora del embudo"};

  /* 1) héroe */
  const rg=`<div class="pv-rings">
    <figure>${ring(T.future?0:elp,{size:132,w:11,col:"#8d94a1",center:T.future?`<b>${T.starts}</b><span>días para empezar</span>`:`<b>${elp}<small>%</small></b><span>del trimestre</span>`,label:"Tiempo del trimestre"})}<figcaption>${T.future?"Arranca el 1 de "+E(mFull(0)):"Quedan "+T.left+" días"}</figcaption></figure>
    <figure>${ring(avg,{size:132,w:11,mark:T.future?null:elp,center:`<b>${avg}<small>%</small></b><span>avance</span>`,label:"Avance promedio "+avg+" %"})}<figcaption>${T.future?"Avance de los objetivos":"Avance promedio · la raya es donde deberíamos ir"}</figcaption></figure>
    <figure>${ring(!T.future&&rows.length?ok.length/rows.length*100:0,{size:132,w:11,col:"#3ddc84",center:`<b>${T.future?rows.length:ok.length}</b><span>${T.future?"objetivos":"de "+rows.length+" van bien"}</span>`,label:"Objetivos que van bien"})}<figcaption>${T.future?"Cada uno con su meta":late.length?late.length+" necesitan atención":"Ninguno atrasado"}</figcaption></figure></div>`;
  const perM=M.map(m=>rows.reduce((a,r)=>a+L((r.months||{})[m]).filter(x=>x&&x!=="—").length,0)+AN.filter(a=>L(a.months)[M.indexOf(m)]).length),mxm=Math.max(1,...perM);
  const mb=`<svg viewBox="0 0 520 110" role="img" aria-label="Acciones y campañas por mes"><g class="pv-bars">${perM.map((v,i)=>{const bw=70,x0=520/M.length*(i+.5)-bw/2,h=Math.max(v?6:2,v/mxm*70);return `<rect x="${x0.toFixed(1)}" y="${(86-h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="8" fill="${!T.future&&i===T.cm?"#ff7a1a":"url(#pvBg)"}" style="animation-delay:${i*80}ms"/><text x="${(x0+bw/2).toFixed(1)}" y="${(80-h).toFixed(1)}" text-anchor="middle" class="v">${v}</text><text x="${(x0+bw/2).toFixed(1)}" y="104" text-anchor="middle">${E(cap(mFull(i)))}</text>`}).join("")}</g><defs><linearGradient id="pvBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a4d"/><stop offset="1" stop-color="#ff7a1a" stop-opacity=".35"/></linearGradient></defs></svg>`;
  const hero=panel({},`<div class="pv-hero"><div class="pv-hl">
     <div class="pv-tag"><span class="pv-bd">${E(Q.label)}</span>${stPill(stt)}</div>
     <h2>${E(Q.range?cap(Q.range):Q.label)}</h2>
     ${st.positioning?`<p class="q"><b>Cómo queremos que nos vean:</b> ${E(st.positioning)}</p>`:""}
     ${U.value?`<p class="pv-prom"><small>La promesa al cliente</small>${E(U.value)}</p>`:""}
     ${mini([["Objetivos",String(rows.length),"con meta y avance"],["Campañas ancla",String(AN.length),AN.length?"sostienen el trimestre":"por definir"],["Presupuesto",qt?E(fmk(qt,fq.currency)):"—",qt?"para los 3 meses":L(BU.blocks).length?"repartido en "+BU.blocks.length+" bloques":"falta la facturación"]])}
   </div><div class="pv-chart" style="justify-content:center"><div class="pv-ct"><b>En qué va el trimestre</b><span>${T.future?"Se mide desde el primer día":"Hoy"}</span></div>${rg}<div class="pv-ct" style="margin-top:8px"><b>Cuánto se hace cada mes</b><span>acciones y campañas</span></div>${mb}</div></div>`);

  /* 2) objetivos con su avance, su meta y su porqué */
  const obsH=rows.length?panel({t:"Objetivos de "+Q.label,ic:"target",d:60,s:T.future?"Cada objetivo con su número de hoy, su meta y por qué lo perseguimos.":"La raya blanca del anillo marca dónde deberíamos ir hoy. Toca un objetivo para ver su detalle."},
    `<div class="pv-obs">${rows.map((r,k)=>`<button class="pv-ob pv-a" style="--kc:${r.col};animation-delay:${k*50}ms" data-act="pvOpen" data-v="o${r._i}">
      ${ring(r.p,{size:88,w:8,col:r.col,mark:T.future?null:elp,center:`<b style="font-size:20px">${r.p}<small>%</small></b>`,label:r.title+": "+r.p+" %"})}
      <div class="hd"><span class="ar">${I(AREAI[r.area]||"target")} ${E(r.A[1])}</span><h4>${E(r.title)}</h4><span class="stt" style="--sc:${T.future?"#8d94a1":r.s[1]}"><i></i>${T.future?"Empieza con el trimestre":E(r.s[0])}</span></div>
      <div class="bt">${bt(r.baseline,r.target)}</div>${r.why?`<p class="why">${I("why",15)}<span>${E(r.why)}</span></p>`:""}</button>`).join("")}</div>`):"";

  /* 3) hoja de ruta del trimestre */
  const spans=a=>{const v=L(a.months),out=[];let i=0;while(i<M.length){if(v[i]){let k=i;while(k+1<M.length&&v[k+1])k++;out.push([i,k]);i=k+1}else i++}return out};
  const lanes=[...(AN.length?[{sep:"Campañas que sostienen el trimestre"}]:[]),...AN.map((a,k)=>{const col=kindOf(a.kind)[1];return {ob:1,k:"Campaña · "+(KN[String(a.kind).toLowerCase()]||"ancla"),l:a.title,c:col,bars:spans(a).map(([f,t])=>({from:f,to:t,html:`<button class="pv-gp bar" style="--kc:${col};width:100%;text-align:center" data-act="pvOpen" data-v="a${k}">${E(a.what||a.title)}</button>`}))}}),
    ...(rows.length?[{sep:"Lo que se hace cada mes para cada objetivo"}]:[]),...rows.map(r=>({ob:1,k:r.A[1],l:r.title,c:r.col,cells:M.map((m,jj)=>L((r.months||{})[m]).filter(x=>x&&x!=="—").map((a,k)=>pill("m"+r._i+"-"+jj+"-"+k,a,r.col)))}))];
  const rmH=panel({t:"Hoja de ruta del trimestre",ic:"cal",d:100,s:"Arriba las campañas que sostienen el trimestre; abajo, qué se hace cada mes para cada objetivo. Toca cualquier acción para ver por qué se hace.",r:seg("pvS",[{t:"Todo"},...M.map((m,jj)=>({t:cap(mFull(jj)),now:!T.future&&jj===T.cm?"hoy":""}))],sel)},
    lanes.length?roadmap({cols:M.map((m,jj)=>cap(mFull(jj))),lanes,now:T.future?-1:T.cm,dim:sel?i=>i!==j:null,lw:"230px",mw:820}):`<div class="pv-empty">Todavía no hay acciones por mes.</div>`);
  /* qué se hace en el mes elegido */
  const mActs=sel?rows.flatMap(r=>L((r.months||{})[M[j]]).filter(x=>x&&x!=="—").map((a,k)=>({id:"m"+r._i+"-"+j+"-"+k,kind:"accion",kl:r.A[1],col:r.col,title:a,why:r.why||"",line:"Para: "+r.title,d1:cap(M[j]),r2:"Para: "+r.title}))):[];
  const mH=sel?panel({t:"Qué se hace en "+mFull(j)+" y por qué",ic:"why",d:120,s:mActs.length+" acciones repartidas en "+new Set(mActs.map(x=>x.r2)).size+" objetivos."},actList(mActs,"No hay acciones para este mes.")):"";

  /* 4) de dónde venimos */
  const dates=L(D.dates),hasSW=[SW.f,SW.o,SW.d,SW.a].some(x=>L(x).length);
  const ul=a=>`<ul>${L(a).map(x=>`<li>${E(x)}</li>`).join("")}</ul>`;
  const diagH=(D.summary||L(D.worked).length||L(D.short).length||dates.length||hasSW)?panel({t:"De dónde venimos",ic:"chart",d:140,s:D.summary?E(D.summary):"Lo que funcionó, lo que se quedó corto y lo que viene."},`<div class="pv-stack">
     ${L(D.worked).length||L(D.short).length?`<div class="pv-wl">${L(D.worked).length?`<div style="--kc:#3ddc84"><h5><i>${I("check")}</i>Lo que funcionó</h5>${ul(D.worked)}</div>`:""}${L(D.short).length?`<div style="--kc:#ff6b6b"><h5><i>${I("x")}</i>Lo que se quedó corto</h5>${ul(D.short)}</div>`:""}</div>`:""}
     ${dates.length?`<div><div class="pv-tl">${dates.map(d=>`<div><b>${E(d.when)}</b><span>${E(d.what)}</span></div>`).join("")}</div></div>`:""}
     ${hasSW?`<div class="pv-sw">${[["F","Fortalezas",SW.f,"#3ddc84"],["O","Oportunidades",SW.o,"#6aa8ff"],["D","Debilidades",SW.d,"#f5c542"],["A","Amenazas",SW.a,"#ff6b6b"]].map(x=>`<div style="--kc:${x[3]}"><b><span>${x[0]}</span>${x[1]}</b>${L(x[2]).length?ul(x[2]):`<ul><li>—</li></ul>`}</div>`).join("")}</div>`:""}</div>`):"";

  /* 5) audiencia y presupuesto */
  const audH=(U.persona||L(U.angles).length)?panel({t:"A quién le hablamos",ic:"user",d:160},`<div class="pv-stack">${U.persona?`<div class="pv-per"><span class="av">${I("user",28)}</span><div><small>Cliente que priorizamos</small><p>${E(U.persona)}</p></div></div>`:""}
     ${L(U.angles).length?`<div><span style="display:block;font-size:12.5px;font-weight:600;color:var(--ckm);margin-bottom:8px">Los temas con los que le hablamos</span><div class="pv-chips">${U.angles.map(a=>`<span>${E(a)}</span>`).join("")}</div></div>`:""}</div>`):"";
  const BB=L(BU.blocks);
  const budH=BB.length?panel({t:"Presupuesto del trimestre",ic:"coin",d:180,s:qt?E(fm(qt,fq.currency))+(PQ?" para los 3 meses, según el Plan 2027.":" para los 3 meses."):"Cómo se reparte el dinero entre bloques."},`<div class="pv-stack">${donut(BB.map((b,k)=>({l:b.name,v:+b.pct||0,c:PAL[k%PAL.length],t:(qt?fmk(qt*(+b.pct||0)/100,fq.currency)+" · ":"")+(+b.pct||0)+" %",n:b.note||""})),{center:qt?`<b style="font-size:19px">${E(fmk(qt,fq.currency))}</b><span>3 meses</span>`:`<b>${BB.length}</b><span>bloques</span>`,label:"Presupuesto"})}
     ${L(BU.rules).length?`<div><span style="display:block;font-size:12.5px;font-weight:600;color:var(--ckm);margin-bottom:8px">Cuándo se mueve el dinero</span>${rules(BU.rules)}</div>`:""}</div>`):"";
  const two=(audH||budH)?`<div class="pv-two">${audH}${budH}</div>`:"";

  /* 6) tablero y lo que no hacemos */
  const brdH=(L(BO.kpis).length||L(BO.reviews).length)?panel({t:"Cómo sabemos si funciona",ic:"target",d:200,s:"Los números del negocio que se revisan y su meta."},`<div class="pv-stack">${kpis(L(BO.kpis).map(k=>({kpi:k.kpi,target:k.target||"",how:k.how||""})))}${L(BO.reviews).length?`<div class="pv-tl">${BO.reviews.map(r=>`<div><b>${E(r.when)}</b><span>${E(r.what)}</span></div>`).join("")}</div>`:""}</div>`):"";
  const avH=L(st.avoid).length?panel({t:"Lo que no vamos a hacer",ic:"x",d:220,s:"Para no perder el foco."},`<div class="pv-chips no">${st.avoid.map(a=>`<span>${I("x",14)}${E(a)}</span>`).join("")}</div>`):"";

  /* ficha */
  let dr=null;const dv=S.pvDr;
  if(dv&&/^o\d+$/.test(dv)){const r=rows.find(z=>z._i===+dv.slice(1));if(r)dr={kind:"accion",kl:r.A[1],col:r.col,title:r.title,sub:r.objective||"",top:bt(r.baseline,r.target),rows:[
     ["why","Por qué este objetivo",E(r.why||"")],["target","Cómo se mide",E(r.kpi||"")],
     ["chart","Avance",T.future?"Empieza con el trimestre.":`${r.p} % · ${E(r.s[0])} (ya pasó el ${elp} % del trimestre)`],
     ["cal","Qué se hace cada mes",M.some(m=>L((r.months||{})[m]).length)?M.map((m,jj)=>`<b>${E(cap(mFull(jj)))}:</b> ${E(L((r.months||{})[m]).join("; ")||"—")}`).join("<br>"):""],
     ["layers","Basado en",E(r.basedOn||"")]],
     extra:S.canWrite&&!T.future?`<label>Mover el avance<input type="range" min="0" max="100" step="5" value="${r.p}" id="sp2-${r._i}" data-act-change="stratProg" data-i="${r._i}"></label>`:"",
     acts:`<button class="pri" data-act="ask" data-q="${E("Ayúdame a ejecutar esta estrategia para "+c.name+": "+r.title+". Objetivo: "+(r.objective||"")+". Dame el plan de las próximas 2 semanas con piezas y tareas concretas.")}">Ejecutar con Loop</button>`}}
  if(dv&&/^a\d+$/.test(dv)){const a=AN[+dv.slice(1)];if(a)dr={kind:String(a.kind||"").toLowerCase(),kl:"Campaña · "+(KN[String(a.kind).toLowerCase()]||"ancla"),title:a.title,sub:a.what||"",rows:[
     ["cal","Cuándo corre",E(M.filter((_,x)=>L(a.months)[x]).map((m)=>cap(mFull(M.indexOf(m)))).join(", "))],["target","Qué objetivo mueve",E(a.moves||"")],
     ["why","Por qué",E((rows.find(r=>norm(r.title)===norm(a.moves))||{}).why||"")]]}}
  if(dv&&/^m\d+-\d+-\d+$/.test(dv)){const [oi,jj,k]=dv.slice(1).split("-").map(Number);const r=rows.find(z=>z._i===oi);const a=r&&L((r.months||{})[M[jj]])[k];
    if(a)dr={kind:"accion",kl:r.A[1],col:r.col,title:a,rows:[["cal","Cuándo",E(cap(mFull(jj))+" · "+Q.label)],["target","Para qué objetivo",`<b>${E(r.title)}</b>${r.target?" · meta "+E(r.target):""}`],["why","Por qué",E(r.why||"")],["layers","Basado en",E(r.basedOn||"")]],
      acts:`<button class="pri" data-act="pvOpen" data-v="o${r._i}">Ver el objetivo</button>`}}
  const upd=st.updatedAt?`<p class="pv-upd">Actualizado ${E(fmtTs(st.updatedAt))}.</p>`:"";
  return top+run+`<div class="pv">${hero}${obsH}${rmH}${mH}${diagH}${two}${brdH}${avH}${geo}${upd}</div>${drawer(dr)}`;
}

/* ======================================================================
   PLAN DEL MES
   ====================================================================== */
function monthPlan(c){
  css();
  const p=S.plan||null,o=L(p?.objectives);const now=new Date(),cur=monthKey(now);const [yy,mm]=S.month.split("-").map(Number);const dim=new Date(yy,mm,0).getDate();
  const tPct=S.month<cur?100:S.month>cur?0:Math.round(now.getDate()/dim*100);const ml=monthLabel(S.month),mn=ml.split(" ")[0].toLowerCase();
  /* si el Plan 2027 está guardado, la inversión del mes es la que el plan tiene para ese mes */
  const f0=finOf(),PM=window.PANUAL&&PANUAL.spendM?PANUAL.spendM(c,S.month):null,f=PM?{...f0,currency:PM.cur}:f0,k0=finCalc(f0),k={...k0,budget:PM?PM.v:(k0.budget>=100?k0.budget:0)};const canAI=S.sample&&!S.sampleOff&&S.canWrite;
  const right=`<div class="row"><button class="btn accent" data-act="genPlan" ${canAI&&!S.planRun.running?"":"disabled"}>${ic("spark")} ${o.length?"Rehacer plan con IA":"Crear plan con IA"}</button><button class="btn round" data-act="month" data-n="-1" aria-label="Mes anterior">${ic("left")}</button><button class="btn round" data-act="month" data-n="1" aria-label="Mes siguiente">${ic("right")}</button></div>`;
  const top=head("Plan del mes",`${E(c.name)} · ${E(ml)}. Qué queremos lograr este mes, qué sale cada día y cómo sabemos si funciona.`,right)+
    `${S.planRun.running?`<div class="thinkrow thinking">${loopSvg()} Armando el plan con tendencias, competencia, audiencia y números…</div>`:""}${S.planRun.error?errLine(S.planRun.error):""}`;
  const old=p&&o.length&&!L(p.ops).length&&!L(p.calendar).length&&S.canWrite?`<div class="pv-note">${I("flag")}<span>Este plan se armó antes de las 6 partes. Con «Rehacer plan con IA» se le suman la meta operativa, el calendario de activaciones, la pauta, lo que la marca tiene que dar, ventas y el corte de resultados.</span></div>`:"";
  if(!p||(!o.length&&!L(p.calendar).length&&!L(p.weeks).length))return top+`<div class="pv">${old}<div class="pv-empty">Todavía no hay plan para ${E(mn)}.${canAI?" Brandloop lo arma con tendencias, competencia, audiencia y los números de la marca: toca «Crear plan con IA».":" Tu equipo lo está armando."}</div></div>`;
  const W=L(p.weeks),nW=W.length||Math.ceil(dim/7),wi=S.month===cur?Math.min(nW-1,Math.floor((now.getDate()-1)/7)):-1;
  const wRange=w=>[w*7+1,w===nW-1?dim:Math.min(dim,w*7+7)];
  const posts=L(S.posts).filter(x=>x.date&&x.date.startsWith(S.month));
  const camps=L(S.camps).filter(x=>String(x.date||"").startsWith(S.month));
  const CA=L(p.calendar);
  const all=[...CA.map((x,i)=>({id:"c"+i,day:+x.day||0,kind:x.kind==="activacion"?"activacion":"plan",kl:x.kind==="activacion"?"Activación":x.format?cap(x.format):"Publicación",title:x.what||"",ch:x.channel||"",fmt:x.format||"",src:"plan"})),
    ...posts.map(x=>({id:"p"+x.id,day:+String(x.date).slice(8,10),kind:"pieza",kl:"En la parrilla",title:x.title||"Pieza",ch:x.channel||"",fmt:x.format||"",st:x.status,src:"post"})),
    ...camps.map((x,i)=>({id:"k"+i,day:+String(x.date).slice(8,10),kind:"campana",kl:"Campaña",title:x.name||"Campaña",ch:x.channel||"",src:"camp"}))].sort((a,b)=>a.day-b.day);
  const chans=[...new Set(all.map(x=>x.ch).filter(Boolean))];const colOf=x=>x.kind==="activacion"||x.kind==="campana"?"#ff8a3d":chCol(x.ch,chans.indexOf(x.ch));
  if(S.pvM==null||S.pvMk!==S.month){S.pvM=0;S.pvMk=S.month}if(S.pvM>nW)S.pvM=0;const sel=S.pvM,w=sel-1;
  const inW=d=>sel===0||(d>=wRange(w)[0]&&d<=wRange(w)[1]);
  const pct=x=>clamp(objPct(x));const behind=o.filter(x=>pct(x)<tPct-25);const avg=o.length?Math.round(o.reduce((a,x)=>a+pct(x),0)/o.length):0;
  const startsIn=S.month>cur?Math.ceil((new Date(yy,mm-1,1)-now)/864e5):0;
  const stt=S.month>cur?[`Empieza en ${startsIn} ${startsIn===1?"día":"días"}`,"#f5c542"]:S.month<cur?["Terminó","#8d94a1"]:["En curso","#3ddc84"];
  const pb=pubOf(S.month);

  /* 1) héroe: foco, mensaje, reloj del mes y cuánto sale cada semana */
  const perW=Array.from({length:nW},(_,i)=>{const r=wRange(i);return all.filter(x=>x.day>=r[0]&&x.day<=r[1])});const mxw=Math.max(1,...perW.map(x=>x.length));
  const wb=`<svg viewBox="0 0 520 110" role="img" aria-label="Publicaciones y activaciones por semana"><defs><linearGradient id="pvWg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a4d"/><stop offset="1" stop-color="#ff7a1a" stop-opacity=".35"/></linearGradient></defs><g class="pv-bars">${perW.map((L1,i)=>{const bw=Math.min(64,520/nW*.45),x0=520/nW*(i+.5)-bw/2,h=Math.max(L1.length?6:2,L1.length/mxw*70);return `<rect x="${x0.toFixed(1)}" y="${(86-h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="8" fill="${i===wi?"#ff7a1a":"url(#pvWg)"}" opacity="${sel&&i!==w?.35:1}" style="animation-delay:${i*60}ms"/><text x="${(x0+bw/2).toFixed(1)}" y="${(80-h).toFixed(1)}" text-anchor="middle" class="v">${L1.length}</text><text x="${(x0+bw/2).toFixed(1)}" y="104" text-anchor="middle">Semana ${i+1}</text>`}).join("")}</g></svg>`;
  const hero=panel({},`<div class="pv-hero"><div class="pv-hl">
     <div class="pv-tag"><span class="pv-bd">${E(cap(ml))}</span>${stPill(stt)}</div>
     <h2>${E(p.focus?"El foco de "+mn:cap(ml))}</h2>${p.focus?`<p class="q">${E(p.focus)}</p>`:""}
     ${p.message&&p.message.key?`<p class="pv-prom"><small>El mensaje del mes</small>${E(p.message.key)}</p>`:""}
     ${mini([["Objetivos",String(o.length),behind.length?behind.length+" necesitan atención":"del mes"],["En el calendario",String(all.length),pb.max?pb.max+" ya publicadas":"piezas y activaciones"],k.budget?["Inversión",E(fmk(k.budget,f.currency)),PM?"lo que el Plan 2027 tiene para este mes":"para marketing este mes"]:["Pauta",String(L(p.ads?.segments).length),"segmentos con anuncio"]])}
   </div><div class="pv-chart"><div class="pv-ct"><b>En qué va el mes</b><span>${S.month>cur?"Se mide desde el día 1":S.month<cur?"Mes cerrado":"Hoy, "+now.getDate()+" de "+mn}</span></div>
     <div class="pv-rings">${`<figure>${ring(tPct,{size:118,w:10,col:"#8d94a1",center:S.month>cur?`<b>${startsIn}</b><span>días para empezar</span>`:`<b>${tPct}<small>%</small></b><span>del mes</span>`,label:"Tiempo del mes"})}<figcaption>${S.month===cur?"Quedan "+(dim-now.getDate())+" días":dim+" días"}</figcaption></figure>`}
     <figure>${ring(avg,{size:118,w:10,mark:S.month===cur?tPct:null,center:`<b>${avg}<small>%</small></b><span>avance</span>`,label:"Avance de los objetivos"})}<figcaption>Avance de los objetivos</figcaption></figure></div>
     <div class="pv-ct" style="margin-top:6px"><b>Cuánto sale cada semana</b><span>publicaciones y activaciones</span></div>${wb}</div></div>`);

  /* 2) objetivos */
  const obsH=o.length?panel({t:"Objetivos de "+mn,ic:"target",d:60,s:S.month===cur?"La raya blanca marca dónde deberíamos ir hoy. Toca un objetivo para ver su detalle.":"Cada objetivo con su meta del mes."},
    `<div class="pv-obs">${o.map((x,i)=>{const pc=pct(x),bh=S.month===cur&&pc<tPct-25,ms=objMeasure(x),col=x.channel?chCol(x.channel,i):"#ffb37a";
     return `<button class="pv-ob pv-a" style="--kc:${col};animation-delay:${i*50}ms" data-act="pvOpen" data-v="j${i}">${ring(pc,{size:88,w:8,col,mark:S.month===cur?tPct:null,center:`<b style="font-size:20px">${pc}<small>%</small></b>`})}
      <div class="hd">${x.channel?`<span class="ar">${E(x.channel)}</span>`:""}<h4>${E(x.text)}</h4>${x.kpi?`<span style="font-size:12.5px;color:#a9afba">Se mide: ${E(x.kpi)}</span>`:""}<span class="stt" style="--sc:${bh?"#f5c542":S.month>cur?"#8d94a1":"#3ddc84"}"><i></i>${S.month>cur?"Empieza el día 1":bh?"Va detrás del ritmo":"Al ritmo del mes"}</span></div>
      <div class="bt">${bt(ms?ms.v.toLocaleString("es-GT"):"—",x.target,"Llevamos","Meta")}</div></button>`}).join("")}</div>`):"";
  /* meta operativa */
  const OP=L(p.ops);
  const opsH=OP.length?panel({t:"La meta en números",ic:"flag",d:80,s:"Lo que se tiene que producir o conseguir este mes para cumplir los objetivos del trimestre."},`<div class="pv-ops">${OP.map(x=>`<div><strong class="${String(x.qty||"").length>8?"sm":""}">${E(x.qty||"—")}</strong><b>${E(x.what)}</b>${x.from?`<span>Para: ${E(x.from)}</span>`:""}</div>`).join("")}</div>`):"";

  /* 3) calendario */
  const off=(new Date(yy,mm-1,1).getDay()+6)%7,today=S.month===cur?now.getDate():0;
  let cal=["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"].map(d=>`<span class="wd">${d}</span>`).join("")+Array.from({length:off},()=>`<span class="d o"></span>`).join("");
  for(let d=1;d<=dim;d++){const its=all.filter(x=>x.day===d);const cls=[d===today?"td":"",sel&&inW(d)?"sel":"",sel&&!inW(d)?"dim":""].join(" ");
    cal+=`<div class="d ${cls}"><b>${d}</b>${its.slice(0,3).map(x=>`<button class="gp" style="--kc:${colOf(x)}" data-act="pvOpen" data-v="${E(x.id)}" title="${E((x.ch?x.ch+" · ":"")+x.title)}"><i></i><span>${E(x.title)}</span></button>`).join("")}${its.length>3?`<span class="mr">+${its.length-3} más</span>`:""}</div>`}
  const undated=all.filter(x=>!x.day);
  const wk=`<div class="pv-wk">${Array.from({length:nW},(_,i)=>{const r=wRange(i),ac=L(W[i]?.actions);return `<div class="${i===w?"on":sel?"dim":""}"><b>${E(W[i]?.name&&!/^semana\s*\d+$/i.test(W[i].name)?W[i].name:"Semana "+(i+1))}<em>${r[0]}–${r[1]} ${E(MESC[mm-1])}${i===wi?" · hoy":""}</em></b>${ac.length?`<ul>${ac.map(a=>`<li>${E(a)}</li>`).join("")}</ul>`:`<span style="font-size:13px;color:#8d94a1">${perW[i].length} en el calendario</span>`}</div>`}).join("")}</div>`;
  /* el calendario de publicaciones vive en la parrilla (Lu, 22 dic: aquí era repetido); aquí solo qué toca cada semana */
  const calH=panel({t:"Qué se hace cada semana",ic:"cal",d:100,s:`${all.length} piezas y activaciones este mes. El calendario día por día, con cada post, está en la parrilla.`,r:`<button class="btn sm" data-act="view" data-v="cal">Ver en la parrilla</button>`},wk);

  /* 4) mezcla de canales y qué se hace en cada uno */
  const mix=p.mix&&typeof p.mix==="object"?Object.entries(p.mix).filter(([,v])=>+v>0):[];
  const TA=L(p.tactics);
  const mixH=mix.length?panel({t:"Dónde ponemos el esfuerzo",ic:"chart",d:140,s:"Cómo se reparte el trabajo del mes entre canales."},donut(mix.map(([l,v],i)=>({l,v:+v,c:chCol(l,i),t:Math.round(+v)+" %",n:(TA.find(t=>norm(t.channel)===norm(l))||{}).what||""})),{center:`<b>${mix.length}</b><span>canales</span>`,label:"Mezcla de canales"})):"";
  const tacH=TA.length?panel({t:"Qué se hace en cada canal",ic:"layers",d:160,s:"Con qué frecuencia y para qué."},kpis(TA.map(t=>({kpi:t.channel,target:t.frequency||"",how:[t.what,t.goal?"Para: "+t.goal:""].filter(Boolean).join(" · "),ic:"chat"})))):"";

  /* 5) pauta */
  const AD=L(p.ads?.segments);
  const abOf=s=>{const m=String(s||"").split(/\s+(?:contra|vs\.?|versus)\s+/i);return m.length===2?m:null};
  const adsH=AD.length?panel({t:"Pauta del mes",ic:"bolt",d:180,s:AD.length+" segmentos, cada uno con su anuncio y su prueba A/B."},`<div class="pv-ads">${AD.map(a=>{const ab=abOf(a.test);return `<div class="pv-ad"><h5><i>${I("user",16)}</i>${E(a.name)}</h5>${a.copy?`<blockquote>«${E(a.copy)}»</blockquote>`:""}
     ${ab?`<div><span style="display:block;font-size:12px;font-weight:600;color:var(--ckm);margin-bottom:6px">Prueba A/B</span><div class="ab"><span>${E(ab[0])}</span><em>vs</em><span>${E(ab[1])}</span></div></div>`:""}
     <dl>${a.creative?`<div><dt>Arte</dt><dd>${E(a.creative)}</dd></div>`:""}${a.budget?`<div><dt>Presupuesto</dt><dd>${E(a.budget)}</dd></div>`:""}${a.test&&!ab?`<div><dt>Prueba</dt><dd>${E(a.test)}</dd></div>`:""}</dl></div>`}).join("")}</div>`):"";

  /* 6) historia, público y oportunidades */
  const sto=p.story||{},au=p.audience||{};
  const steps=[["El héroe",sto.hero,"#b78bff"],["Su problema",sto.problem,"#ff6b6b"],["Cómo lo ayudamos",sto.guide,"#6aa8ff"],["El final feliz",sto.success,"#3ddc84"]].filter(x=>x[1]);
  const stoH=(steps.length||au.who)?panel({t:steps.length?"La historia del mes":"A quién le hablamos",ic:"heart",d:200,s:steps.length?E((/client/i.test(sto.kind)?"Historia de un cliente":"Historia de un producto")+(sto.subject?": "+sto.subject:"")):""},`<div class="pv-stack">
     ${au.who?`<div class="pv-per"><span class="av">${I("user",28)}</span><div><small>A quién le hablamos</small><p>${E(au.who)}</p></div></div>`:""}
     ${L(au.pains).length?`<div class="pv-chips">${au.pains.map(x=>`<span>${E(x)}</span>`).join("")}</div>`:""}
     ${steps.length?`<div class="pv-story">${steps.map(x=>`<div style="--kc:${x[2]}"><b>${x[0]}</b><p>${E(x[1])}</p></div>`).join("")}</div>`:""}</div>`):"";
  const OPP=L(p.opportunities);
  const oppH=OPP.length?panel({t:"Oportunidades del mes",ic:"spark",d:220,s:"Lo nuevo que se puede aprovechar este mes."},kpis(OPP.map(x=>({kpi:x.title,target:"",how:[x.why,x.action?"Qué hacer: "+x.action:""].filter(Boolean).join(" "),ic:"spark"})))):"";

  /* 7) lo que la marca tiene que dar, ventas y medición */
  const DP=L(p.deps),SA=p.sales||{},CU=L(p.cut?.rules),ME=L(p.measure),rv=p.review||{};
  const depH=DP.length?panel({t:"Lo que "+c.name+" tiene que dar",ic:"flag",d:240,s:"Para que el plan salga a tiempo."},`<div class="pv-due">${DP.map(x=>`<div><em>${E(x.by||"Este mes")}</em><span>${E(x.what)}</span></div>`).join("")}</div>`):"";
  const hasS=!!(L(SA.offers).length||SA.script||SA.response||SA.followup);
  const salH=hasS?panel({t:"Cuando alguien escribe",ic:"chat",d:260,s:"Cómo se responde y se le da seguimiento a cada interesado."},`<div class="pv-stack">${SA.script?`<p class="pv-quote">${E(SA.script)}</p>`:""}${L(SA.offers).length?`<div class="pv-chips">${SA.offers.map(x=>`<span>${E(x)}</span>`).join("")}</div>`:""}
     ${kpis([SA.response?{kpi:"Tiempo de respuesta",target:SA.response,ic:"clock"}:null,SA.followup?{kpi:"Seguimiento",how:SA.followup,ic:"chat"}:null].filter(Boolean))}</div>`):"";
  const cutH=(ME.length||CU.length||rv.summary)?panel({t:"Cómo sabemos si funciona",ic:"chart",d:280,s:"Qué se mide, cada cuánto y qué se decide con los números."},`<div class="pv-stack">
     ${rv.summary?`<div class="pv-wl" style="grid-template-columns:1fr"><div style="--kc:#8d94a1"><h5><i>${I("clock")}</i>Cómo cerró el mes anterior</h5><p style="margin:0 0 8px;font-size:14px;line-height:1.5;color:#d8dce3">${E(rv.summary)}</p>${L(rv.learnings).length?`<ul>${rv.learnings.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:""}</div></div>`:""}
     ${kpis(ME.map(t=>({kpi:t.kpi,target:t.freq||"",how:t.how||"",ic:"chart"})))}${CU.length?`<div><span style="display:block;font-size:12.5px;font-weight:600;color:var(--ckm);margin-bottom:8px">Qué se decide con los números</span>${rules(CU)}</div>`:""}</div>`):"";

  /* ficha */
  let dr=null;const dv=S.pvDr;
  if(dv&&/^j\d+$/.test(dv)){const x=o[+dv.slice(1)];if(x){const pc=pct(x),ms=objMeasure(x);dr={kind:"plan",kl:"Objetivo del mes",col:"#ff7a1a",title:x.text,top:bt(ms?ms.v.toLocaleString("es-GT"):"—",x.target,"Llevamos","Meta"),rows:[["target","Cómo se mide",E(x.kpi||"")],["chart","Avance",`${pc} %${ms?` · ${E(ms.how)}`:""}`],["layers","Canal",E(x.channel||"")]],
     extra:S.canWrite&&objAuto(x)==null?`<label>Mover el avance<input type="range" min="0" max="100" step="5" value="${pc}" id="rg-${E(x.id)}" data-act-change="objProg" data-id="${E(x.id)}"></label>`:"",
     acts:S.canWrite?`<button data-act="delObj" data-id="${E(x.id)}">Quitar objetivo</button>`:""}}}
  const it=all.find(z=>z.id===dv);
  if(it){const wk2=Math.min(nW-1,Math.floor((it.day-1)/7));dr={kind:it.kind,kl:it.kl,col:colOf(it),title:it.title,rows:[["cal","Cuándo",E(it.day?`${it.day} de ${mn}`:cap(ml))+(it.day?` · semana ${wk2+1}`:"")],["layers","Canal",E(it.ch)],["bolt","Formato",E(it.fmt)],["flag","Estado",it.src==="post"?E(it.st==="published"?"Publicada":"Programada en la parrilla"):it.src==="plan"?"Del plan del mes":"Campaña registrada"],["why","Para qué",E(p.message&&p.message.key?"Lleva el mensaje del mes: "+p.message.key:"")]],
    acts:it.src==="post"?`<button class="pri" data-act="view" data-v="cal">Ver en la parrilla</button>`:""}}
  const pair=(a,b)=>a&&b?`<div class="pv-two">${a}${b}</div>`:(a||b);
  return top+`<div class="pv">${old}${hero}${obsH}${opsH}${calH}${pair(mixH,tacH)}${adsH}${pair(stoH,oppH)}${pair(depH,salH)}${cutH}</div>${drawer(dr)}`;
}

/* piezas para plananual.js (Plan del año editable) */
window.PVX={css,I,E,L,panel,seg,ring,donut,drawer,mini,stPill,legend,bt,kpis,kindOf,head,fm,fmk,fu,fs,MES,MESC,cap,norm,andJoin,clamp,evMatch,dRange};

/* ================= conectar con las vistas ================= */
const wrap=(name,fn,orig)=>function(c){let h=null;try{h=fn(c)}catch(e){console.error("planclaro",name,e)}return h==null?orig(c):h};
const BW=X().wrap;
if(typeof viewPlan27==="function"){const o=viewPlan27;viewPlan27=wrap("plan27",BW?(c=>BW("plan",plan27)(c)):plan27,o)}
if(typeof viewStrategy==="function"){const o=viewStrategy;viewStrategy=wrap("strategy",BW?(c=>BW("strategy",strategy)(c)):strategy,o)}
if(typeof viewPlan==="function"){const o=viewPlan;viewPlan=wrap("mes",monthPlan,o)}
})();
