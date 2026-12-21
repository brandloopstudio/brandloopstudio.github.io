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


/* línea de tiempo interactiva: cada objetivo es un carril que avanza sobre el periodo; «Hoy» brilla de arriba a abajo.
   o={id,ey,title,sub,periods:[texto],cur:índice del periodo en curso,now:%,lanes:[{t,p,c,s:[estado,color],d:html}]} */
function timeline(o){const id=E(o.id||"tbl"),L=o.lanes||[],P=o.periods||[];const now=clamp(o.now);
 const sel=Math.max(0,L.findIndex(x=>x.s&&x.s[2]==="late"));
 return `<section class="tb-tl rise" data-tbl="${id}"><div class="tb-tlh"><div><span class="tb-ey">${E(o.ey||"")}</span><h2>${E(o.title||"")}</h2>${o.sub?`<p>${E(o.sub)}</p>`:""}</div></div>
  <div class="tb-tlb"><div class="tb-tlm">
   <div class="tb-tlp" style="--n:${P.length}">${P.map((x,i)=>`<span class="${i===o.cur?"on":""}">${E(x)}</span>`).join("")}</div>
   <div class="tb-tlr" style="--nowf:${(now/100).toFixed(3)}"><span class="tb-now" aria-hidden="true"><b>Hoy</b></span>
    ${L.map((x,i)=>{const p=clamp(x.p);return `<button class="tb-ln${i===sel?" sel":""}" type="button" data-tbi="${i}" style="--lc:${x.c||"#ff7a1a"};--p:${p}%" aria-pressed="${i===sel}" aria-label="${E(x.t)}: ${p} %">
     <span class="nm"><i></i>${E(x.t)}</span><span class="tr"><span class="fl"></span><span class="pt">${p}%</span></span></button>`}).join("")}
    <div class="tb-tlg" style="--n:${P.length}" aria-hidden="true">${P.map(()=>"<i></i>").join("")}</div></div>
   <p class="tb-tln">La línea brillante es hoy (${now} % del periodo). Si un carril no la alcanza, ese objetivo va detrás.</p></div>
  <aside class="tb-tld" aria-live="polite">${L.map((x,i)=>`<div class="tb-dd${i===sel?" on":""}" data-tbd="${i}"><span class="st" style="--sc:${x.s?x.s[1]:"#ff7a1a"}"><i></i>${E(x.s?x.s[0]:"")}</span><h3>${E(x.t)}</h3>${x.d||""}</div>`).join("")}</aside></div></section>`}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".tb-ln");if(!b)return;const w=b.closest("[data-tbl]");if(!w)return;const i=b.dataset.tbi;
 w.querySelectorAll(".tb-ln").forEach(x=>{const on=x===b;x.classList.toggle("sel",on);x.setAttribute("aria-pressed",on)});
 w.querySelectorAll(".tb-dd").forEach(x=>x.classList.toggle("on",x.dataset.tbd===i))});

window.TB={gauge,tiles,hero,ring,timeline,E};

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

/* línea de tiempo */
.tb-tl{position:relative;isolation:isolate;overflow:hidden;background:var(--ck);color:var(--ckt);border:1px solid rgba(255,255,255,.06);border-radius:26px;box-shadow:0 20px 50px -24px rgba(0,0,0,.55);padding:26px 28px;
 --fg:#eef0f4;--muted:#8d94a1;--line:rgba(255,255,255,.08);color-scheme:dark}
.tb-tl::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:radial-gradient(45% 70% at 0% 100%,rgba(255,122,26,.14),transparent 70%),linear-gradient(rgba(255,255,255,.026) 1px,transparent 1px) 0 0/100% 26px,linear-gradient(90deg,rgba(255,255,255,.026) 1px,transparent 1px) 0 0/26px 100%}
.tb-tlh h2{font:600 24px/1.2 var(--display);letter-spacing:-.02em;color:#fff;margin:8px 0 0}.tb-tlh p{margin:6px 0 0;color:#8d94a1;font-size:14.5px;max-width:70ch}
.tb-tlb{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:22px;margin-top:22px;align-items:stretch}
@media (max-width:1000px){.tb-tlb{grid-template-columns:1fr}}
.tb-tlm{min-width:0;display:flex;flex-direction:column;gap:8px}
.tb-tlp{display:grid;grid-template-columns:200px repeat(var(--n),minmax(0,1fr));gap:0;font:600 12.5px var(--body);color:#8d94a1;text-transform:capitalize}
.tb-tlp::before{content:""}
.tb-tlp span{padding:0 10px 8px;border-left:1px solid rgba(255,255,255,.08);display:flex;gap:8px;align-items:center}
.tb-tlp span.on{color:#fff;box-shadow:inset 0 -2px #ff7a1a}.tb-tlp span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tb-tlr{position:relative;display:flex;flex-direction:column;gap:8px}
.tb-tlg{position:absolute;left:200px;right:0;top:0;bottom:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));pointer-events:none;z-index:0}
.tb-tlg i{border-left:1px solid rgba(255,255,255,.07)}
.tb-now{position:absolute;top:-30px;bottom:-6px;left:calc(200px + (100% - 200px) * var(--nowf));width:2px;margin-left:-1px;background:linear-gradient(#ffb057,#ff6a00);box-shadow:0 0 14px 2px rgba(255,122,26,.7);z-index:2;pointer-events:none}
.tb-now b{position:absolute;top:-2px;left:8px;font:700 11px var(--body);color:#ffb057;white-space:nowrap}
.tb-now::after{content:"";position:absolute;bottom:-5px;left:-4px;width:10px;height:10px;border-radius:50%;background:#ffb057;box-shadow:0 0 12px #ff7a1a;animation:tbPulse 2s ease-in-out infinite}
@keyframes tbPulse{50%{box-shadow:0 0 22px 4px #ff7a1a}}
.tb-ln{position:relative;z-index:1;display:grid;grid-template-columns:200px minmax(0,1fr);align-items:center;min-height:52px;padding:0;border:1px solid transparent;border-radius:14px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .2s,border-color .2s}
.tb-ln:hover{background:rgba(255,255,255,.035)}
.tb-ln.sel{background:rgba(255,255,255,.05);border-color:color-mix(in srgb,var(--lc) 45%,transparent)}
.tb-ln:focus-visible{outline:2px solid #ff7a1a;outline-offset:2px}
.tb-ln .nm{display:flex;align-items:center;gap:10px;padding:0 12px;font:600 14px/1.3 var(--body);color:#eef0f4;min-width:0}
.tb-ln .nm i{width:9px;height:9px;border-radius:50%;flex:none;background:var(--lc);box-shadow:0 0 8px var(--lc)}
.tb-ln .tr{position:relative;height:12px;margin-right:52px;border-radius:999px;background:rgba(255,255,255,.06)}
.tb-ln .fl{position:absolute;left:0;top:0;bottom:0;width:var(--p);border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--lc) 35%,transparent),var(--lc));box-shadow:0 0 14px -2px var(--lc);transform-origin:left;animation:tbFill 1.2s .15s cubic-bezier(.22,1,.36,1) both}
.tb-ln .fl::after{content:"";position:absolute;right:-5px;top:50%;width:14px;height:14px;margin-top:-7px;border-radius:50%;background:#fff;box-shadow:0 0 10px var(--lc),0 0 0 3px color-mix(in srgb,var(--lc) 45%,transparent)}
@keyframes tbFill{from{transform:scaleX(0)}}
.tb-ln .pt{position:absolute;left:calc(var(--p) + 12px);top:50%;transform:translateY(-50%);font:700 13px var(--display);color:#fff;font-variant-numeric:tabular-nums}
.tb-tln{margin:4px 0 0;font-size:12.5px;color:#8d94a1}
@media (max-width:640px){.tb-ln{grid-template-columns:110px minmax(0,1fr)}.tb-tlp{grid-template-columns:110px repeat(var(--n),minmax(0,1fr));font-size:11px}.tb-tlp span{padding:0 4px 8px}.tb-tlg{left:110px}.tb-now{left:calc(110px + (100% - 110px) * var(--nowf))}.tb-ln .nm{font-size:12.5px}}
.tb-tld{position:relative;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);padding:20px;min-height:220px}
.tb-dd{display:none;flex-direction:column;gap:10px}.tb-dd.on{display:flex;animation:tbUp .4s cubic-bezier(.22,1,.36,1) both}
.tb-dd h3{margin:0;font:600 18px/1.3 var(--display);color:#fff}
.tb-dd .st{display:inline-flex;align-items:center;gap:7px;font:600 12.5px var(--body);color:var(--sc)}.tb-dd .st i{width:8px;height:8px;border-radius:50%;background:var(--sc);box-shadow:0 0 8px var(--sc)}
.tb-dd p{margin:0;font-size:14px;line-height:1.5;color:rgba(238,240,244,.82)}
.tb-dd .kv{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tb-dd .kv div{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.045)}
.tb-dd .kv span{display:block;font-size:12px;color:#8d94a1}.tb-dd .kv b{font:700 18px var(--display);color:#fff}
.tb-dd ul{margin:0;padding-left:18px;font-size:14px;line-height:1.5;display:flex;flex-direction:column;gap:4px}
.tb-dd .lb{font:600 12px var(--body);color:#ffa65a;letter-spacing:.04em;text-transform:uppercase;margin-top:4px}
@media (prefers-reduced-motion:reduce){.tb *,.tb-hero,.tb-tl *{animation:none!important}}
</style>`);
})();
