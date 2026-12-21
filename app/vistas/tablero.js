/* Tablero: el estilo de «Métricas por red» para la Estrategia del trimestre y el Plan del mes.
   Tarjetas oscuras con cuadrícula fina y brillo naranja, un medidor grande arriba y cifras que se leen de un vistazo.
   Se aplica con la clase .tb en el contenedor de la vista; las tarjetas (.box y .panel) toman los colores del tablero
   en modo claro y oscuro, igual que Métricas por red. Expone window.TB con el medidor, las cifras y el encabezado. */
(function(){
"use strict";
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clamp=v=>Math.max(0,Math.min(100,Math.round(Number(v)||0)));

/* medidor doble: el anillo de afuera es el tiempo que ya pasó, el de adentro el avance */
function gauge(p,t,label){p=clamp(p);t=clamp(t);const R1=88,R2=70,C1=2*Math.PI*R1,C2=2*Math.PI*R2;
 const tk=Array.from({length:40},(_,i)=>{const a=i/40*Math.PI*2-Math.PI/2,r0=R1+10,r1=R1+(i%5?14:18);return `<line x1="${(110+Math.cos(a)*r0).toFixed(1)}" y1="${(110+Math.sin(a)*r0).toFixed(1)}" x2="${(110+Math.cos(a)*r1).toFixed(1)}" y2="${(110+Math.sin(a)*r1).toFixed(1)}"/>`}).join("");
 const ta=t/100*Math.PI*2-Math.PI/2;
 return `<div class="tb-g" role="img" aria-label="${E(label)}: ${p} %. Tiempo que ya pasó: ${t} %">
  <svg viewBox="0 0 220 220"><defs><linearGradient id="tbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb057"/><stop offset="1" stop-color="#ff6a00"/></linearGradient></defs>
   <g class="tk">${tk}</g>
   <circle class="r1b" cx="110" cy="110" r="${R1}"/><circle class="r1" cx="110" cy="110" r="${R1}" stroke-dasharray="${(t/100*C1).toFixed(1)} ${C1.toFixed(1)}" transform="rotate(-90 110 110)"/>
   <circle class="r2b" cx="110" cy="110" r="${R2}"/><circle class="r2" cx="110" cy="110" r="${R2}" stroke-dasharray="${(p/100*C2).toFixed(1)} ${C2.toFixed(1)}" transform="rotate(-90 110 110)"/>
   <circle class="now" cx="${(110+Math.cos(ta)*R1).toFixed(1)}" cy="${(110+Math.sin(ta)*R1).toFixed(1)}" r="4.5"/></svg>
  <div class="v"><b>${p}<small>%</small></b><span>${E(label)}</span></div></div>`}

/* cifras grandes: [etiqueta, valor, nota, tono] tono = ok | mid | late | "" */
const tiles=a=>`<div class="tb-tiles">${a.filter(Boolean).map(([l,v,n,t])=>`<div class="tb-tile${t?" "+t:""}"><span class="l">${E(l)}</span><b>${v}</b>${n?`<span class="n">${E(n)}</span>`:""}</div>`).join("")}</div>`;

/* encabezado del tablero: medidor a la izquierda, lectura en el centro, cifras a la derecha */
const hero=o=>`<section class="tb-hero rise"><div class="tb-hl">${gauge(o.p,o.t,o.label)}<div class="tb-lg"><span><i class="a"></i>Avance</span><span><i class="b"></i>Tiempo que ya pasó</span></div></div>
 <div class="tb-hm"><span class="tb-ey">${E(o.ey||"")}</span><p class="tb-lead">${E(o.lead||"")}</p>${(o.notes||[]).filter(x=>x&&x[1]).map(([k,v])=>`<p class="tb-note"><b>${E(k)}</b> ${E(v)}</p>`).join("")}</div>
 <div class="tb-hr">${tiles(o.tiles||[])}</div>${o.extra||""}</section>`;

/* anillo chico para cada objetivo */
const ring=(p,col)=>{p=clamp(p);const r=26,C=2*Math.PI*r;return `<div class="tb-ring" style="--rc:${col||"#ff7a1a"}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="b"/><circle cx="32" cy="32" r="${r}" class="v" stroke-dasharray="${(p/100*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/></svg><b>${p}%</b></div>`};

window.TB={gauge,tiles,hero,ring,E};

if(!document.getElementById("tb-css"))document.head.insertAdjacentHTML("beforeend",`<style id="tb-css">
.tb{--ck:#07090d;--ckt:#eef0f4;--ckm:#8d94a1;--ckl:rgba(255,255,255,.08);--ck2:rgba(255,255,255,.045)}
/* tarjetas del tablero: oscuras con cuadrícula fina y brillo naranja, en modo claro y oscuro */
.tb.tb .box,.tb.tb .panel,.tb-hero{position:relative;isolation:isolate;overflow:hidden;background:var(--ck);color:var(--ckt);border:1px solid rgba(255,255,255,.06);border-radius:26px;box-shadow:0 20px 50px -24px rgba(0,0,0,.55);
 --fg:#eef0f4;--muted:#8d94a1;--faint:#5d6470;--line:rgba(255,255,255,.08);--inner:rgba(255,255,255,.045);--panel:rgba(255,255,255,.035);--card:rgba(255,255,255,.04);--ink:#eef0f4;--on-ink:#0b0c10;--accent-soft:rgba(255,122,26,.14);--hair:rgba(255,255,255,.08);color-scheme:dark}
.tb.tb .box::before,.tb.tb .panel::before,.tb-hero::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(55% 80% at 100% 0%,rgba(255,122,26,.16),transparent 70%),linear-gradient(rgba(255,255,255,.026) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.026) 1px,transparent 1px) 0 0/26px 100%}
.tb.tb .box{padding:26px 28px}
.tb.tb .panel{padding:22px 24px}
.tb.tb .box .box,.tb.tb .panel .panel{box-shadow:none;border-radius:18px}
.tb.tb .bh{border-bottom-color:rgba(255,255,255,.08)}
.tb.tb .bh h2,.tb.tb .panel h2{color:#fff}
.tb.tb .ey{color:#ffa65a}
.tb.tb input[type=range]{accent-color:#ff7a1a}
.tb.tb .bar{background:rgba(255,255,255,.08)}
.tb.tb .bar i{background:linear-gradient(90deg,#ff7a1a,#ffb057);box-shadow:0 0 10px rgba(255,122,26,.5)}
.tb.tb textarea,.tb.tb input[type=text],.tb.tb input[type=number],.tb.tb select{background:rgba(255,255,255,.05);color:#eef0f4;border-color:rgba(255,255,255,.12)}
.tb.tb .btn:not(.accent):not(.ink):not(.ok){background:rgba(255,255,255,.06);color:#eef0f4;border-color:rgba(255,255,255,.14)}
/* encabezado con medidor */
.tb-hero{display:grid;grid-template-columns:240px minmax(0,1.3fr) minmax(260px,1fr);gap:26px;align-items:center;padding:26px 28px}
.tb-hero>.tb-full{grid-column:1/-1}
@media (max-width:1100px){.tb-hero{grid-template-columns:220px minmax(0,1fr)}.tb-hr{grid-column:1/-1}}
@media (max-width:640px){.tb-hero{grid-template-columns:1fr}.tb-hl{justify-self:center}}
.tb-hl{display:grid;gap:10px;justify-items:center}
.tb-g{position:relative;width:220px;max-width:100%}
.tb-g svg{display:block;width:100%;height:auto;overflow:visible}
.tb-g .tk line{stroke:rgba(255,255,255,.14);stroke-width:1.4}
.tb-g .r1b{fill:none;stroke:rgba(255,255,255,.06);stroke-width:5}
.tb-g .r1{fill:none;stroke:rgba(255,255,255,.38);stroke-width:5;stroke-linecap:round;animation:tbArc 1.1s cubic-bezier(.22,1,.36,1) both}
.tb-g .r2b{fill:none;stroke:rgba(255,122,26,.12);stroke-width:14}
.tb-g .r2{fill:none;stroke:url(#tbg);stroke-width:14;stroke-linecap:round;filter:drop-shadow(0 0 8px rgba(255,122,26,.75));animation:tbArc 1.3s .12s cubic-bezier(.22,1,.36,1) both}
.tb-g .now{fill:#fff;filter:drop-shadow(0 0 6px #fff)}
@keyframes tbArc{from{stroke-dasharray:0 600}}
.tb-g .v{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;gap:2px}
.tb-g .v b{font:700 46px/1 var(--display);letter-spacing:-.03em;color:#fff;text-shadow:0 0 26px rgba(255,122,26,.55);font-variant-numeric:tabular-nums}
.tb-g .v b small{font-size:20px;margin-left:2px;color:#ffb057}
.tb-g .v span{font-size:12.5px;color:#8d94a1;max-width:120px;line-height:1.3}
.tb-lg{display:flex;gap:14px;font-size:12px;color:#8d94a1}.tb-lg span{display:inline-flex;align-items:center;gap:6px}
.tb-lg i{width:10px;height:10px;border-radius:50%}.tb-lg i.a{background:#ff7a1a;box-shadow:0 0 8px #ff7a1a}.tb-lg i.b{background:rgba(255,255,255,.45)}
.tb-hm{min-width:0;display:flex;flex-direction:column;gap:10px}
.tb-ey{font:600 12.5px/1 var(--body);letter-spacing:.06em;text-transform:uppercase;color:#ffa65a}
.tb-lead{margin:0;font:500 clamp(19px,1.9vw,24px)/1.38 var(--display);letter-spacing:-.015em;color:#fff;text-wrap:pretty}
.tb-note{margin:0;font-size:14.5px;line-height:1.5;color:rgba(238,240,244,.78)}.tb-note b{color:#ffa65a;font-weight:600;margin-right:4px}
.tb-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tb-tile{padding:14px 16px;border-radius:16px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:4px;min-width:0}
.tb-tile .l{font-size:12.5px;color:#8d94a1}
.tb-tile b{font:700 26px/1.05 var(--display);letter-spacing:-.02em;color:#fff;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.tb-tile b small{font-size:14px;color:#8d94a1;margin-left:3px;font-weight:500}
.tb-tile .n{font-size:12px;color:#8d94a1}
.tb-tile.ok b{color:#43cf8c}.tb-tile.mid b{color:#f2b841}.tb-tile.late b{color:#ff6b6b}
.tb-hero.rise,.tb.tb .rise{animation:tbUp .55s cubic-bezier(.22,1,.36,1) both}
.tb.tb .rise:nth-child(2){animation-delay:.05s}.tb.tb .rise:nth-child(3){animation-delay:.1s}.tb.tb .rise:nth-child(4){animation-delay:.15s}
@keyframes tbUp{from{opacity:0;transform:translateY(12px);filter:blur(4px)}to{opacity:1;transform:none;filter:blur(0)}}
/* anillo por objetivo */
.tb-ring{position:relative;width:64px;height:64px;flex:none}.tb-ring svg{width:100%;height:100%;display:block}
.tb-ring .b{fill:none;stroke:rgba(255,255,255,.08);stroke-width:6}
.tb-ring .v{fill:none;stroke:var(--rc);stroke-width:6;stroke-linecap:round;filter:drop-shadow(0 0 5px var(--rc));animation:tbArc 1s .2s cubic-bezier(.22,1,.36,1) both}
.tb-ring b{position:absolute;inset:0;display:grid;place-items:center;font:700 14px var(--display);color:#fff;font-variant-numeric:tabular-nums}
/* objetivos del mes en tarjetas */
.tb-objs{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}
.tb-obj{display:flex;flex-direction:column;gap:12px;padding:16px 18px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);min-width:0}
.tb-obj .top{display:flex;gap:14px;align-items:center;min-width:0}
.tb-obj h3{font:600 15.5px/1.35 var(--body);margin:0;color:#fff}
.tb-obj .ft{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#8d94a1;border-top:1px solid rgba(255,255,255,.07);padding-top:10px}
.tb-obj .ft b{display:block;color:#eef0f4;font-size:14px;font-weight:600}
.tb-obj .x{margin-left:auto;align-self:flex-start;background:none;border:0;color:#8d94a1;cursor:pointer;min-width:32px;min-height:32px;border-radius:8px}
.tb-obj .x:hover{background:rgba(255,255,255,.08);color:#fff}
.tb-obj label{font-size:12px;color:#8d94a1;display:flex;flex-direction:column;gap:4px}
/* semanas en línea de tiempo */
.tb-weeks{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.tb-week{position:relative;padding:16px 18px 16px;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}
.tb-week.now{border-color:rgba(255,122,26,.55);box-shadow:0 0 0 1px rgba(255,122,26,.25) inset,0 0 26px -6px rgba(255,122,26,.45)}
.tb-week .h{display:flex;justify-content:space-between;align-items:center;font:600 13px var(--body);color:#ffa65a;margin-bottom:8px}
.tb-week .h em{font-style:normal;font-size:11.5px;color:#1b0d04;background:#ff7a1a;border-radius:999px;padding:3px 8px}
.tb-week ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.45}
details.tb-edit{border-top:1px solid rgba(255,255,255,.08);padding-top:12px}
details.tb-edit summary{cursor:pointer;font:600 13.5px var(--body);color:#ffa65a;min-height:32px;display:flex;align-items:center}
@media (prefers-reduced-motion:reduce){.tb *,.tb-hero{animation:none!important}}
</style>`);
})();
