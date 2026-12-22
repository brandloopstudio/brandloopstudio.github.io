/* Estrategia de pauta, rediseñada (22 dic 2026).
   Arriba, en un tablero oscuro como Métricas por red: cuánto se planeó para el mes, cuánto se gastó de verdad y qué trajo.
   Después: cómo trabaja el agente de pauta, el plan contra los anuncios reales línea por línea (dinero, resultados y esfuerzo)
   y qué pauta la competencia, con sus logos. El detalle de siempre (qué pautar, qué no, herramientas) queda abajo.
   Todo el CSS usa el prefijo .pz- y se inyecta una sola vez. */
(function(){
if(typeof viewPauta!=="function")return;
const ORIG=viewPauta;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const L=x=>Array.isArray(x)?x:[];
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const num=v=>{if(typeof v==="number")return v;const m=String(v||"").replace(/,/g,"").match(/\d+(\.\d+)?/);return m?Number(m[0]):0};
const curOf=()=>{try{return finOf().currency==="USD"?"USD":"GTQ"}catch(e){return "GTQ"}};
const mny=(n,cur)=>(cur==="USD"?"US$ ":"Q ")+Math.round(n||0).toLocaleString("en-US");
const k0=n=>n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e4?Math.round(n/1e3)+" mil":n>=1e3?(n/1e3).toFixed(1)+" mil":String(Math.round(n||0));

/* Temperatura de un anuncio, por su objetivo o su nombre. Es la misma escala del plan: frío, tibio, caliente. */
const tempOfAd=a=>{const t=((a.objective||"")+" "+(a.name||"")).toLowerCase();
  if(/remarket|retarget|lead|formul|convers|venta|compra|cierre|catálogo|catalogo/.test(t))return "caliente";
  if(/mensaj|message|whats|tráfico|trafico|traffic|interac|engag|video|visita|clic/.test(t))return "tibio";
  if(/alcance|reach|reconoc|aware|marca|curios|expect/.test(t))return "frío";
  return ""};
const resOf=a=>(Number(a.leads)||0)+(Number(a.messages)||0);
const monthKey=()=>new Date(Date.now()-6*3600e3).toISOString().slice(0,7);
const inMonth=(a,mk)=>a.period===mk||(a.start&&String(a.start).slice(0,7)<=mk&&(!a.end||String(a.end).slice(0,7)>=mk))||(!a.start&&!a.period&&a.status==="active");

function planMonth(d){const ms=L(d&&d.months);if(!ms.length)return null;const now=new Date();const name=MES[now.getMonth()];
  return ms.find(m=>String(m.name||"").toLowerCase().includes(name))||ms[0]}

function rows(d,ads){const m=planMonth(d);const parts=L(m&&m.parts);
  const out=parts.map(p=>({temp:p.temp||"",label:p.l||"",plan:num(p.a),share:p.v||"",ads:[],posts:[]}));
  const free={temp:"",label:"Anuncios fuera del plan",plan:0,ads:[],posts:[],extra:true};
  ads.forEach(a=>{const t=tempOfAd(a);const r=out.find(x=>x.temp===t)||null;(r||free).ads.push(a)});
  (S.posts||[]).filter(p=>p.ad&&p.ad.pautar).forEach(p=>{const r=out.find(x=>x.temp===(p.temp||""));if(r)r.posts.push(p)});
  out.forEach(r=>{r.spent=r.ads.reduce((t,a)=>t+(Number(a.spent)||0),0);r.res=r.ads.reduce((t,a)=>t+resOf(a),0)});
  free.spent=free.ads.reduce((t,a)=>t+(Number(a.spent)||0),0);free.res=free.ads.reduce((t,a)=>t+resOf(a),0);
  if(free.ads.length)out.push(free);return {m,rows:out}}

function verdict(r,elapsed){
  if(r.extra)return ["Sin línea en el plan","warn"];
  if(!r.ads.length)return [r.plan?"Sin anuncios todavía":"Sin monto en el plan","mute"];
  if(r.plan&&r.spent>r.plan*1.1)return ["Gasta más de lo planeado","bad"];
  if(r.plan&&elapsed>.6&&r.spent<r.plan*.4)return ["Va atrasado","warn"];
  return ["Va según el plan","ok"]}

const ring=(pct,col)=>{const R=70,C=2*Math.PI*R,v=Math.max(0,Math.min(1,pct));return `<svg viewBox="0 0 180 180" width="180" height="180" aria-hidden="true"><circle cx="90" cy="90" r="${R}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="14"/><circle cx="90" cy="90" r="${R}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C*v).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 90 90)" style="filter:drop-shadow(0 0 10px ${col})"/></svg>`};

function hero(c,d,R,cur,ads){
  const plan=R.m?num(R.m.total)||R.rows.reduce((t,r)=>t+r.plan,0):0;
  const spent=ads.reduce((t,a)=>t+(Number(a.spent)||0),0),res=ads.reduce((t,a)=>t+resOf(a),0);
  const cap=Number((S.adsCfg||{}).cap)||0;const pct=plan?spent/plan:0;const col=pct>1.05?"#ff6b5b":"#ff8a2a";
  const mes=MES[new Date().getMonth()];
  const said=d?(d.headline||""):"";
  const tiles=[["Planeado para "+mes,plan?mny(plan,cur):"Sin plan",cap?"Tu tope: "+mny(cap,cur):"Sin tope definido"],
    ["Gastado en anuncios",mny(spent,cur),ads.length?`${ads.length} anuncio${ads.length===1?"":"s"} este mes`:"Sin anuncios este mes"],
    ["Resultados",res?String(res):"—",res&&spent?mny(spent/res,cur)+" por resultado":"Mensajes y formularios"]];
  return `<section class="pz-hero"><div class="pz-glow"></div>
   <div class="pz-h"><div><span class="pz-kick">Pauta de ${E(c.name)} · ${E(mes)}</span><h2>${said?E(said):"Aún no hay plan de pauta para este mes"}</h2>${d&&d.short?`<p>${E(d.short)}</p>`:`<p>El agente de pauta lo arma al empezar el mes con tu presupuesto y lo que pauta la competencia. Tú lo apruebas antes de gastar.</p>`}</div></div>
   <div class="pz-g"><div class="pz-ring">${ring(pct,col)}<div class="pz-rv"><b>${plan?Math.round(pct*100)+"%":"—"}</b><span>${plan?"del plan gastado":"sin plan"}</span></div></div>
    <div class="pz-tiles">${tiles.map(([l,v,s])=>`<div class="pz-tile"><span>${E(l)}</span><b>${E(v)}</b><small>${E(s)}</small></div>`).join("")}</div></div>
  </section>`}

function how(){const st=[["1","Arma el plan","Cada mes lee tu presupuesto, tus ventas y los anuncios de la competencia, y propone cuánto poner en cada tipo de anuncio."],
  ["2","Tú lo apruebas","Nada se gasta sin tu visto bueno. Fijas un tope mensual para Meta y Brandloop no lo pasa."],
  ["3","Compara cada día","Lee lo que de verdad se gastó en Meta, lo pone junto al plan y te avisa si algo se pasa o rinde peor."]];
  return `<section class="pz-how"><div class="pz-st"><span class="pz-lb">Cómo trabaja el agente de pauta</span></div><div class="pz-steps">${st.map(([n,t,s])=>`<div class="pz-step"><i>${n}</i><b>${E(t)}</b><span>${E(s)}</span></div>`).join("")}</div></section>`}

function compare(c,R,cur,ads){const T=window.PS_TEMP||(typeof PS_TEMP!=="undefined"?PS_TEMP:[]);
  const now=new Date(),days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),elapsed=now.getDate()/days;
  const pill=t=>{const x=T.find(r=>r[0]===t);return x?`<span class="pz-temp" style="--pc:${x[1]}"><i></i>${E(x[2])}</span>`:`<span class="pz-temp" style="--pc:#8a8f98"><i></i>Otro</span>`};
  const why=t=>{const x=T.find(r=>r[0]===t);return x?x[3].split(".")[0]+".":"Anuncios que no encajan en ninguna línea del plan."};
  if(!R.rows.length)return `<section class="panel pz-cmp"><div class="ph"><div class="t"><h2>Plan contra anuncios reales</h2><span class="s">Aquí se ve, línea por línea, cuánto se planeó y cuánto se gastó de verdad.</span></div></div>${emptyBox(ads.length?"Hay anuncios, pero todavía no hay plan con qué compararlos":"Todavía no hay plan ni anuncios este mes","Cuando el agente arme el plan del mes, cada anuncio de Meta se acomoda en su línea y ves si va según lo planeado.")}</section>`;
  const mx=Math.max(1,...R.rows.map(r=>Math.max(r.plan,r.spent)));
  return `<section class="panel pz-cmp"><div class="ph"><div class="t"><h2>Plan contra anuncios reales</h2><span class="s">Cada línea del plan junto a lo que de verdad pasó en ${E(MES[now.getMonth()])}: dinero, resultados y esfuerzo.</span></div></div>
   <div class="pz-rows">${R.rows.map(r=>{const [vt,vc]=verdict(r,elapsed);const cpr=r.res&&r.spent?mny(r.spent/r.res,cur):"";
    return `<article class="pz-row"><div class="pz-rl">${pill(r.temp)}<b>${E(r.label)}</b><span>${E(why(r.temp))}</span></div>
     <div class="pz-bars"><div class="pz-b"><span>Planeado</span><div class="pz-tr"><i class="pl" style="width:${(r.plan/mx*100).toFixed(1)}%"></i></div><b>${r.plan?mny(r.plan,cur):"—"}</b></div>
      <div class="pz-b"><span>Gastado</span><div class="pz-tr"><i class="sp ${vc}" style="width:${(r.spent/mx*100).toFixed(1)}%"></i></div><b>${mny(r.spent,cur)}</b></div></div>
     <div class="pz-eff"><div><b>${r.res||"—"}</b><span>${r.res?"resultados":"sin resultados"}${cpr?" · "+E(cpr)+" c/u":""}</span></div><div><b>${r.ads.length}</b><span>anuncio${r.ads.length===1?"":"s"}${r.posts.length?` · ${r.posts.length} pieza${r.posts.length===1?"":"s"} de la parrilla`:""}</span></div></div>
     <span class="pz-v ${vc}">${E(vt)}</span>
     ${r.ads.length?`<div class="pz-ads">${r.ads.map(a=>`<span>${E(typeof adName==="function"?adName(a):(a.name||""))}<em>${E(mny(Number(a.spent)||0,a.currency||cur))}</em></span>`).join("")}</div>`:""}</article>`}).join("")}</div>
   <p class="pz-note">Resultados son mensajes y formularios que trajeron los anuncios. El esfuerzo cuenta los anuncios y las piezas de la parrilla marcadas para pauta.</p></section>`}

function rivals(c,d){const comps=L(S.comps).filter(k=>k.ads&&k.ads.status);
  const logo=k=>typeof window.BL_compLogo==="function"?window.BL_compLogo(k,40):`<span class="pz-ini">${E(String(k.name||"?").slice(0,2).toUpperCase())}</span>`;
  if(comps.length){const on=comps.filter(k=>/activ|sí|si\b/i.test(k.ads.status));const off=comps.length-on.length;
    const sorted=[...on,...comps.filter(k=>!on.includes(k))].slice(0,12);
    return `<section class="panel pz-riv"><div class="ph"><div class="t"><h2>Qué pauta la competencia</h2><span class="s">${on.length} de ${comps.length} competidores tienen anuncios activos en Meta para ${E(c.country||"Guatemala")}. ${off} no pautan o no se ven.</span></div><button class="btn sm" data-act="view" data-v="comp">Ver competencia</button></div>
     <div class="pz-rg">${sorted.map(k=>{const act=on.includes(k);const lib=L(k.ads.channels).find(x=>x.lib);return `<div class="pz-rc${act?" on":""}">${logo(k)}<div><b>${E(k.short||String(k.name||"").split(/[–(]/)[0].trim())}</b><span class="pz-rs ${act?"on":""}">${act?"Pauta en Meta":"Sin anuncios"}</span><p>${E(String(k.ads.summary||"").slice(0,150))}${String(k.ads.summary||"").length>150?"…":""}</p>${lib&&/^https:\/\/www\.facebook\.com\/ads\/library\//.test(lib.lib)?`<a href="${E(lib.lib)}" target="_blank" rel="noopener">Ver sus anuncios</a>`:""}</div></div>`}).join("")}</div></section>`}
  return ""}

window.viewPauta=viewPauta=function(c){
  const d=S.pautastrat;const cur=curOf();const mk=monthKey();
  const ads=L(S.ads).filter(a=>inMonth(a,mk));
  const R=d?rows(d,ads):{m:null,rows:ads.length?[{temp:"",label:"Anuncios fuera del plan",plan:0,ads,posts:[],extra:true,spent:ads.reduce((t,a)=>t+(Number(a.spent)||0),0),res:ads.reduce((t,a)=>t+resOf(a),0)}]:[]};
  let detail="";
  if(d){const o=ORIG(c);const i=o.indexOf('<section class="panel ps-hero"');const j=i>=0?o.indexOf("</section>",i):-1;detail=j>0?o.slice(j+10):""}
  return `<section class="greet"><div class="hello"><h1>Estrategia de pauta</h1><p class="sub">Cuánto se planeó gastar en anuncios este mes, cuánto se gastó de verdad y qué trajo.</p></div>
   <div class="row"><button class="btn" data-act="view" data-v="ads">Resultados de pauta</button></div></section>
   ${hero(c,d,R,cur,ads)}${how()}${compare(c,R,cur,ads)}${rivals(c,d)}
   ${d?`<section class="pz-det"><h2 class="pz-sec">El detalle del plan</h2><p class="pz-note">Qué pautar y por qué, qué no pautar y con qué herramientas.</p>${detail}</section>`:(S.pautastratSeen?"":`<article class="panel"><div class="thinkrow thinking">${typeof loopSvg==="function"?loopSvg():""} Cargando…</div></article>`)}`};

if(!document.getElementById("pz-css")){const st=document.createElement("style");st.id="pz-css";st.textContent=`
.pz-hero{--hue:#ff8a2a;position:relative;isolation:isolate;overflow:hidden;border-radius:28px;background:#07090d;color:#eef0f4;padding:26px 28px;display:flex;flex-direction:column;gap:22px;box-shadow:0 24px 60px rgba(0,0,0,.22);border:1px solid color-mix(in srgb,var(--hue) 26%,transparent);margin-bottom:18px}
.pz-glow{position:absolute;inset:-40% -10% auto auto;width:60%;height:120%;background:radial-gradient(closest-side,color-mix(in srgb,var(--hue) 34%,transparent),transparent);z-index:-1;pointer-events:none}
.pz-h h2{margin:6px 0 6px;font:700 clamp(22px,2.6vw,30px)/1.18 var(--display,inherit);letter-spacing:-.02em;max-width:30ch}.pz-h p{margin:0;color:#aab1bd;line-height:1.55;max-width:70ch}
.pz-kick{font-size:12.5px;font-weight:600;color:color-mix(in srgb,var(--hue) 70%,#fff)}
.pz-g{display:grid;grid-template-columns:200px minmax(0,1fr);gap:28px;align-items:center}
.pz-ring{position:relative;width:180px;justify-self:center}.pz-rv{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:2px}.pz-rv b{font-size:34px;letter-spacing:-.03em}.pz-rv span{font-size:12px;color:#8d94a1}
.pz-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.pz-tile{display:flex;flex-direction:column;gap:4px;padding:16px;border-radius:18px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06)}.pz-tile span{font-size:12.5px;color:#8d94a1;font-weight:600}.pz-tile b{font-size:26px;letter-spacing:-.02em}.pz-tile small{font-size:12px;color:#aab1bd}
.pz-how{margin:0 0 18px;padding:18px 20px;border-radius:22px;background:var(--panel,#fff);border:1px solid var(--line)}
.pz-lb{font-size:12.5px;font-weight:700;color:var(--muted)}
.pz-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:12px}
.pz-step{display:flex;flex-direction:column;gap:6px;position:relative}.pz-step i{font-style:normal;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:13px;background:color-mix(in srgb,var(--accent,#ff7a1a) 16%,transparent);color:var(--accent,#ff7a1a)}.pz-step b{font-size:15px}.pz-step span{font-size:13.5px;line-height:1.5;color:var(--muted)}
.pz-rows{display:flex;flex-direction:column;gap:10px}
.pz-row{display:grid;grid-template-columns:minmax(180px,240px) minmax(200px,1fr) minmax(180px,250px) 170px;gap:16px;align-items:center;padding:14px 16px;border-radius:18px;border:1px solid var(--line);background:color-mix(in srgb,var(--ink,#111) 2%,transparent)}
.pz-rl{display:flex;flex-direction:column;gap:4px;min-width:0}.pz-rl b{font-size:15px}.pz-rl span:last-child{font-size:12.5px;color:var(--muted);line-height:1.4}
.pz-temp{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--pc);width:max-content}.pz-temp i{width:8px;height:8px;border-radius:50%;background:var(--pc)}
.pz-bars{display:flex;flex-direction:column;gap:8px}.pz-b{display:grid;grid-template-columns:70px minmax(0,1fr) 90px;gap:10px;align-items:center;font-size:12.5px}.pz-b span{color:var(--muted)}.pz-b b{text-align:right;font-variant-numeric:tabular-nums}
.pz-tr{height:10px;border-radius:999px;background:color-mix(in srgb,var(--ink,#111) 7%,transparent);overflow:hidden}.pz-tr i{display:block;height:100%;border-radius:999px;min-width:3px}.pz-tr i.pl{background:#9aa3b2}.pz-tr i.sp{background:linear-gradient(90deg,#ff8a2a,#f6b26b)}.pz-tr i.sp.bad{background:#e5484d}.pz-tr i.sp.ok{background:linear-gradient(90deg,#1e9e5a,#5fd39a)}
.pz-eff{display:flex;flex-direction:column;gap:6px}.pz-eff div{display:flex;gap:8px;align-items:baseline}.pz-eff b{font-size:18px;min-width:26px}.pz-eff span{font-size:12.5px;color:var(--muted)}
.pz-v{justify-self:end;font-size:12px;font-weight:700;padding:5px 10px;border-radius:999px;white-space:nowrap;background:color-mix(in srgb,var(--vc) 14%,transparent);color:var(--vc)}.pz-v.ok{--vc:#1e9e5a}.pz-v.bad{--vc:#e5484d}.pz-v.warn{--vc:#c7790d}.pz-v.mute{--vc:#7b8494}
.pz-ads{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;padding-top:8px;border-top:1px dashed var(--line)}.pz-ads span{display:inline-flex;gap:6px;font-size:12px;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--ink,#111) 5%,transparent)}.pz-ads em{font-style:normal;font-weight:700}
.pz-note{margin:12px 2px 0;font-size:12.5px;color:var(--muted);line-height:1.5}
.pz-rg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:12px}
.pz-rc{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:18px;border:1px solid var(--line);opacity:.82}.pz-rc.on{opacity:1;border-color:color-mix(in srgb,#1e9e5a 40%,var(--line));background:color-mix(in srgb,#1e9e5a 5%,transparent)}
.pz-rc>div{display:flex;flex-direction:column;gap:4px;min-width:0}.pz-rc b{font-size:14.5px}.pz-rc p{margin:0;font-size:12.5px;line-height:1.45;color:var(--muted)}.pz-rc a{font-size:12.5px;font-weight:600}
.pz-rs{font-size:11.5px;font-weight:700;color:#7b8494}.pz-rs.on{color:#1e9e5a}
.pz-ini{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;font-weight:800;background:color-mix(in srgb,var(--ink,#111) 8%,transparent);flex:none}
.pz-det{margin-top:22px;display:flex;flex-direction:column;gap:12px}.pz-sec{margin:0;font:700 22px/1.2 var(--display,inherit)}.pz-det>.pz-note{margin:-6px 0 4px}
@media (max-width:900px){.pz-g{grid-template-columns:1fr}.pz-tiles,.pz-steps{grid-template-columns:1fr}.pz-row{grid-template-columns:1fr}}
`;document.head.appendChild(st)}
})();
