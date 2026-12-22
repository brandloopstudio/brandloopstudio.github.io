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
   <div class="pz-h"><div><span class="pz-kick">Pauta de ${E(c.name)} · ${E(mes)}</span><h2>${said?E(said):"Pauta en tres niveles: que te conozcan, que confíen y que compren"}</h2>${d&&d.short?`<p>${E(d.short)}</p>`:`<p>Abajo está la base de ${E(c.name)}. Nada se gasta sin tu visto bueno.</p>`}</div></div>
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
     <div class="pz-bars"><div class="pz-b"><span>Planeado</span><div class="pzx-r"><i class="pl" style="width:${(r.plan/mx*100).toFixed(1)}%"></i></div><b>${r.plan?mny(r.plan,cur):"—"}</b></div>
      <div class="pz-b"><span>Gastado</span><div class="pzx-r"><i class="sp ${vc}" style="width:${(r.spent/mx*100).toFixed(1)}%"></i></div><b>${mny(r.spent,cur)}</b></div></div>
     <div class="pz-eff"><div><b>${r.res||"—"}</b><span>${r.res?"resultados":"sin resultados"}${cpr?" · "+E(cpr)+" c/u":""}</span></div><div><b>${r.ads.length}</b><span>anuncio${r.ads.length===1?"":"s"}${r.posts.length?` · ${r.posts.length} pieza${r.posts.length===1?"":"s"} de la parrilla`:""}</span></div></div>
     <span class="pz-v ${vc}">${E(vt)}</span>
     ${r.ads.length?`<div class="pz-ads">${r.ads.map(a=>`<span>${E(typeof adName==="function"?adName(a):(a.name||""))}<em>${E(mny(Number(a.spent)||0,a.currency||cur))}</em></span>`).join("")}</div>`:""}</article>`}).join("")}</div>
   <p class="pzx-note">Resultados son mensajes y formularios que trajeron los anuncios. El esfuerzo cuenta los anuncios y las piezas de la parrilla marcadas para pauta.</p></section>`}

function rivals(c,d){const comps=L(S.comps).filter(k=>k.ads&&k.ads.status);
  const logo=k=>typeof window.BL_compLogo==="function"?window.BL_compLogo(k,40):`<span class="pz-ini">${E(String(k.name||"?").slice(0,2).toUpperCase())}</span>`;
  if(comps.length){const on=comps.filter(k=>/activ|sí|si\b/i.test(k.ads.status));const off=comps.length-on.length;
    const sorted=[...on,...comps.filter(k=>!on.includes(k))].slice(0,12);
    return `<section class="panel pz-riv"><div class="ph"><div class="t"><h2>Qué pauta la competencia</h2><span class="s">${on.length} de ${comps.length} competidores tienen anuncios activos en Meta para ${E(c.country||"Guatemala")}. ${off} no pautan o no se ven.</span></div><button class="btn sm" data-act="view" data-v="comp">Ver competencia</button></div>
     <div class="pz-rg">${sorted.map(k=>{const act=on.includes(k);const lib=L(k.ads.channels).find(x=>x.lib);return `<div class="pz-rc${act?" on":""}">${logo(k)}<div><b>${E(k.short||String(k.name||"").split(/[–(]/)[0].trim())}</b><span class="pz-rs ${act?"on":""}">${act?"Pauta en Meta":"Sin anuncios"}</span><p>${E(String(k.ads.summary||"").slice(0,150))}${String(k.ads.summary||"").length>150?"…":""}</p>${lib&&/^https:\/\/www\.facebook\.com\/ads\/library\//.test(lib.lib)?`<a href="${E(lib.lib)}" target="_blank" rel="noopener">Ver sus anuncios</a>`:""}</div></div>`}).join("")}</div></section>`}
  return ""}

/* ---------- presupuesto de pauta del mes: plan de pauta → «Números e inversión» → tope de Meta ---------- */
function adBudget(R){const m=R&&R.m;const p=m?num(m.total)||L(m.parts).reduce((t,x)=>t+num(x.a),0):0;if(p)return {v:p,src:"el plan de pauta del mes"};
  try{const f=finOf();const tot=Object.values(f.alloc||{}).reduce((a,b)=>a+(Number(b)||0),0)||1;const b=f.revenue&&f.mktPct!=null?f.revenue*f.mktPct/100*(Number((f.alloc||{}).ads)||0)/tot:0;if(b>0)return {v:b,src:"«Números e inversión»"}}catch(e){}
  const cap=Number((S.adsCfg||{}).cap)||0;if(cap)return {v:cap,src:"tu tope mensual de Meta"};return null}

/* ---------- estrategia base: la misma para todas las marcas, con los datos de cada una (Lu, 22 dic) ----------
   Nada de la marca se inventa: los pilares salen de su brújula, sus productos y su audiencia. Lo demás es la guía general de pauta. */
const B2B=/software|tecnolog|b2b|empresa|corporat|consult|legal|abogad|seguro|financ|banc|proptech|saas|industrial|logíst|logist|inmobiliari|desarroll|plataforma/i;
function pillarsOf(c){const out=[];const cp=typeof mbCpModel==="function"?mbCpModel(c,S.compass):null;
  const D=cp&&cp.diff;L(D&&D.items).slice(0,3).forEach(x=>x&&x.t&&out.push({t:x.t,d:x.d||""}));
  if(out.length<3&&cp)L(cp.values).slice(0,3-out.length).forEach(v=>v&&v.name&&out.push({t:v.name,d:v.desc||v.proof||""}));
  const prods=(S.prodstories&&L(S.prodstories.products).length?S.prodstories.products.map(p=>p.name):L(c.tools).map(t=>t&&t.name)).filter(Boolean);
  return {list:out.slice(0,3),prods:prods.slice(0,6),cp}}
function baseLevels(c,P){const b2b=B2B.test((c.industry||"")+" "+(c.name||""));const aud=(P.cp&&P.cp.audience[0]&&(P.cp.audience[0].role||P.cp.audience[0].name))||c.audience||"";
  const promise=(P.cp&&(P.cp.promise||P.cp.purpose))||c.tagline||"";
  return [
   {k:"frío",n:"Frío",tag:"Que te conozcan",share:40,obj:"Que la gente correcta descubra a "+c.name+" y entienda qué problema resuelve.",
    who:aud?"Personas parecidas a tu cliente ideal: "+aud:"Personas parecidas a tu cliente ideal, que todavía no conocen la marca.",
    msg:promise?"La promesa de la marca: «"+promise+"»":"El problema que vive el cliente y que la marca resuelve.",
    fmt:["Reel o video corto","Carrusel que enseña algo útil"],nets:b2b?["LinkedIn","Facebook e Instagram"]:["Facebook e Instagram","TikTok"],kpi:"Alcance, costo por cada mil personas y vistas de video"},
   {k:"tibio",n:"Tibio",tag:"Que confíen",share:35,obj:"Que quien ya vio la marca la considere: mostrar pruebas y cómo funciona.",
    who:"Quien vio un video, visitó la web, sigue la cuenta o interactuó en los últimos 90 días.",
    msg:P.list.length?"Pruebas de "+P.list.map(x=>x.t).slice(0,2).join(" y ")+": casos, testimonios y demostraciones.":"Casos, testimonios y demostraciones de cómo funciona.",
    fmt:["Video de demostración","Carrusel de un caso real","Testimonio"],nets:b2b?["LinkedIn","Facebook e Instagram"]:["Facebook e Instagram"],kpi:"Clics, mensajes y costo por interacción"},
   {k:"caliente",n:"Caliente",tag:"Que compren",share:25,obj:"Convertir el interés en un lead o una venta.",
    who:"Quien dejó sus datos, pidió precio, escribió o visitó la página de contacto en los últimos 30 días.",
    msg:"Invitación directa a dar el siguiente paso (cotizar, agendar o comprar) con una razón para hacerlo ahora.",
    fmt:["Formulario instantáneo","Mensaje directo a WhatsApp","Remarketing con oferta"],nets:b2b?["LinkedIn","Facebook e Instagram","Google Search"]:["Facebook e Instagram","Google Search"],kpi:"Leads, costo por lead y ventas"}]}
function base(c,R,cur){const P=pillarsOf(c);const lv=baseLevels(c,P);const bud=adBudget(R);const T=window.PS_TEMP||(typeof PS_TEMP!=="undefined"?PS_TEMP:[]);
  const col=k=>((T.find(r=>r[0]===k)||[])[1])||"#8a8f98";
  const planParts=R&&R.m?L(R.m.parts):[];const shareOf=k=>{const p=planParts.filter(x=>x.temp===k);const t=planParts.reduce((a,x)=>a+num(x.a),0);return t&&p.length?Math.round(p.reduce((a,x)=>a+num(x.a),0)/t*100):null};
  return `<section class="pz-base"><div class="pz-bh"><div><span class="pz-chip">Base para ajustar</span><h2>Estrategia de pauta de ${E(c.name)}</h2><p>La misma base para todas las marcas, armada con los datos de ${E(c.name)}. El fin es vender: cada nivel lleva a la gente un paso más cerca de comprar. El agente de pauta la ajusta cada mes con lo que de verdad funcione.</p></div>
   ${bud?`<div class="pz-bud"><span>Presupuesto de pauta del mes</span><b>${E(mny(bud.v,cur))}</b><small>Según ${E(bud.src)}</small></div>`:`<div class="pz-bud"><span>Presupuesto de pauta del mes</span><b>Sin definir</b><small>Se toma de «Números e inversión» cuando esté lleno</small></div>`}</div>
   ${P.list.length?`<div class="pz-pil"><span class="pz-lb">Pilares de comunicación</span><div class="pz-pils">${P.list.map((x,i)=>`<div class="pz-pl"><i>${i+1}</i><div><b>${E(x.t)}</b>${x.d?`<span>${E(String(x.d).slice(0,110))}${String(x.d).length>110?"…":""}</span>`:""}</div></div>`).join("")}</div></div>`:""}
   <div class="pz-lv">${lv.map(x=>{const sh=shareOf(x.k)??x.share;return `<article class="pz-l" style="--lc:${col(x.k)}"><header><span class="pz-temp" style="--pc:${col(x.k)}"><i></i>${E(x.n)}</span><b>${E(x.tag)}</b><span class="pz-pc">${sh}%${bud?`<small>${E(mny(bud.v*sh/100,cur))}</small>`:""}</span></header>
     <div class="pz-bar"><i style="width:${sh}%"></i></div>
     <dl><div><dt>Objetivo</dt><dd>${E(x.obj)}</dd></div><div><dt>A quién</dt><dd>${E(x.who)}</dd></div><div><dt>Mensaje</dt><dd>${E(x.msg)}</dd></div></dl>
     <div class="pz-tags">${x.fmt.map(f=>`<span>${E(f)}</span>`).join("")}</div>
     <div class="pz-lf"><span><em>Redes</em>${E(x.nets.join(" · "))}</span><span><em>Cómo se mide</em>${E(x.kpi)}</span></div></article>`}).join("")}</div>
   ${P.prods.length?`<p class="pzx-note">Productos que se pueden pautar en cada nivel: ${E(P.prods.join(", "))}.</p>`:""}</section>`}

/* ---------- control por campaña: para quien maneja la pauta ---------- */
const metaUrl=a=>{const acc=String((S.adsCfg&&S.adsCfg.account)||"").replace(/\D/g,"");const id=String(a.metaId||"").replace(/\D/g,"");return id?`https://adsmanager.facebook.com/adsmanager/manage/campaigns?${acc?"act="+acc+"&":""}selected_campaign_ids=${id}`:""};
function trendOf(a){const h=L(a.hist).filter(x=>x&&x.d);if(h.length<2)return null;const last=h[h.length-1],t0=new Date(last.d).getTime();const old=h.slice().reverse().find(x=>t0-new Date(x.d).getTime()>=6*864e5)||h[0];if(old===last)return null;return {d:(Number(last.res)||0)-(Number(old.res)||0),since:old.d}}
function control(c,cur){const A=L(S.ads).filter(a=>a&&(Number(a.spent)>0||a.status==="active"));
  const head=`<div class="pz-sh"><div><h2>Control por campaña</h2><p>Cuánto se invierte en cada campaña, cuántos leads trae y cuánto cuesta cada uno.</p></div></div>`;
  if(!A.length)return `<section class="pz-ctl">${head}${emptyBox("Todavía no hay campañas con inversión","Cuando la cuenta de Meta tenga campañas activas, cada una aparece aquí con sus leads y su costo por lead.")}</section>`;
  const tot=A.reduce((t,a)=>t+(Number(a.spent)||0),0),totR=A.reduce((t,a)=>t+resOf(a),0),avg=totR?tot/totR:0;
  const rows=A.map(a=>{const sp=Number(a.spent)||0,r=resOf(a),cpl=r?sp/r:null,sS=tot?sp/tot:0,sR=totR?r/totR:0,tr=trendOf(a);let w=null;
    if(a.status!=="active")w=["En pausa","mute"];
    else if(sp>0&&!r&&(avg?sp>avg:sp>0))w=["Gasta y no trae leads","bad"];
    else if(tr&&tr.d<0)w=["Bajaron los leads","bad"];
    else if(cpl&&avg&&cpl>avg*1.5)w=["Lead más caro que el promedio","warn"];
    else if(sS-sR>.25)w=["Se lleva más dinero del que rinde","warn"];
    else if(r)w=["Va bien","ok"];else w=["Sin datos todavía","mute"];
    return {a,sp,r,cpl,sS,sR,tr,w}}).sort((x,y)=>(y.a.status==="active")-(x.a.status==="active")||y.sp-x.sp);
  const best=rows.filter(x=>x.cpl&&x.a.status==="active").sort((x,y)=>x.cpl-y.cpl)[0];if(best&&best.w[1]==="ok")best.w=["La que mejor rinde","ok"];
  const synced=Math.max(0,...A.map(a=>Number(a.syncedAt)||0));
  return `<section class="pz-ctl">${head}
   <div class="pzx-kp"><div><span>Invertido</span><b>${E(mny(tot,cur))}</b></div><div><span>Leads y mensajes</span><b>${totR||"—"}</b></div><div><span>Costo promedio por lead</span><b>${avg?E(mny(avg,cur)):"—"}</b></div><div><span>Con aviso</span><b>${rows.filter(x=>x.w[1]==="bad"||x.w[1]==="warn").length}</b></div></div>
   <div class="pzx-tb" role="table" aria-label="Campañas"><div class="pzx-r pzx-h" role="row"><span>Campaña</span><span>Invertido</span><span>Leads</span><span>Costo por lead</span><span>Dinero contra leads</span><span>Tendencia</span><span>Aviso</span></div>
   ${rows.map(x=>{const u=metaUrl(x.a),t=tempOfAd(x.a);return `<div class="pzx-r" role="row"><span class="pzx-cn"><b>${u?`<a href="${E(u)}" target="_blank" rel="noopener">${E(typeof adName==="function"?adName(x.a):x.a.name)}</a>`:E(x.a.name||"")}</b><small>${E([x.a.objective,t?"nivel "+t:""].filter(Boolean).join(" · "))}</small></span>
     <span>${E(mny(x.sp,x.a.currency||cur))}</span><span>${x.r||"0"}</span><span>${x.cpl?E(mny(x.cpl,x.a.currency||cur)):"—"}</span>
     <span class="pzx-dv" title="${Math.round(x.sS*100)}% del dinero · ${Math.round(x.sR*100)}% de los leads"><i class="m" style="width:${(x.sS*100).toFixed(0)}%"></i><i class="r" style="width:${(x.sR*100).toFixed(0)}%"></i></span>
     <span>${x.tr?`<b class="${x.tr.d>0?"up":x.tr.d<0?"dn":""}">${x.tr.d>0?"▲ +":x.tr.d<0?"▼ ":"= "}${x.tr.d}</b><small>desde el ${E(String(x.tr.since).slice(8,10)+"/"+String(x.tr.since).slice(5,7))}</small>`:`<small>Aún sin historial</small>`}</span>
     <span><em class="pz-v ${x.w[1]}">${E(x.w[0])}</em></span></div>`}).join("")}</div>
   <p class="pzx-note"><span class="pzx-lg"><i class="m"></i>Parte del dinero</span><span class="pzx-lg"><i class="r"></i>Parte de los leads</span> Leads cuenta formularios y mensajes de los últimos 30 días.${synced?" Datos de Meta del "+E(new Date(synced).toLocaleDateString("es-GT",{day:"numeric",month:"long"}))+".":""} El nombre de cada campaña abre su detalle en Meta.</p></section>`}

window.viewPauta=viewPauta=function(c){
  const d=S.pautastrat;const cur=curOf();const mk=monthKey();
  const ads=L(S.ads).filter(a=>inMonth(a,mk));
  const R=d?rows(d,ads):{m:null,rows:ads.length?[{temp:"",label:"Anuncios fuera del plan",plan:0,ads,posts:[],extra:true,spent:ads.reduce((t,a)=>t+(Number(a.spent)||0),0),res:ads.reduce((t,a)=>t+resOf(a),0)}]:[]};
  let detail="";
  if(d){const o=ORIG(c);const i=o.indexOf('<section class="panel ps-hero"');const j=i>=0?o.indexOf("</section>",i):-1;detail=j>0?o.slice(j+10):""}
  return `<section class="greet"><div class="hello"><h1>Estrategia de pauta</h1><p class="sub">Qué pautar en cada nivel para vender más, cuánto se invierte y qué trae cada campaña.</p></div>
   <div class="row"><button class="btn" data-act="view" data-v="ads">Resultados de pauta</button></div></section>
   ${hero(c,d,R,cur,ads)}${base(c,R,cur)}${control(c,cur)}${d&&R.m?compare(c,R,cur,ads):""}${rivals(c,d)}
   ${d&&detail.trim()?`<details class="pz-det"><summary><span><b>El detalle del plan del mes</b><small>Qué pautar y por qué, qué pauta la competencia y con qué herramientas</small></span></summary>${detail}</details>`:""}`};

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
.pzx-note{margin:12px 2px 0;font-size:12.5px;color:var(--muted);line-height:1.5}
.pz-rg{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:12px}
.pz-rc{display:flex;gap:12px;align-items:flex-start;padding:14px;border-radius:18px;border:1px solid var(--line);opacity:.82}.pz-rc.on{opacity:1;border-color:color-mix(in srgb,#1e9e5a 40%,var(--line));background:color-mix(in srgb,#1e9e5a 5%,transparent)}
.pz-rc>div{display:flex;flex-direction:column;gap:4px;min-width:0}.pz-rc b{font-size:14.5px}.pz-rc p{margin:0;font-size:12.5px;line-height:1.45;color:var(--muted)}.pz-rc a{font-size:12.5px;font-weight:600}
.pz-rs{font-size:11.5px;font-weight:700;color:#7b8494}.pz-rs.on{color:#1e9e5a}
.pz-ini{width:40px;height:40px;border-radius:10px;display:grid;place-items:center;font-weight:800;background:color-mix(in srgb,var(--ink,#111) 8%,transparent);flex:none}
.pz-det{margin-top:22px;display:flex;flex-direction:column;gap:12px}.pz-sec{margin:0;font:700 22px/1.2 var(--display,inherit)}.pz-det>.pzx-note{margin:-6px 0 4px}
.pz-base,.pz-ctl{display:flex;flex-direction:column;gap:18px;margin:0 0 26px;padding:26px 28px;border-radius:24px;background:var(--panel,#fff);border:1px solid var(--line)}
.pz-bh{display:flex;justify-content:space-between;gap:24px;align-items:flex-start;flex-wrap:wrap}.pz-bh h2,.pz-sh h2{margin:8px 0 6px;font:700 22px/1.2 var(--display,inherit);letter-spacing:-.01em}.pz-bh p,.pz-sh p{margin:0;color:var(--muted);font-size:14px;line-height:1.55;max-width:70ch}.pz-sh h2{margin-top:0}
.pz-chip{display:inline-block;font-size:11.5px;font-weight:700;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--accent,#ff7a1a) 14%,transparent);color:var(--accent,#ff7a1a)}
.pz-bud{display:flex;flex-direction:column;gap:2px;padding:14px 18px;border-radius:16px;background:color-mix(in srgb,var(--ink,#111) 4%,transparent);min-width:220px}.pz-bud span{font-size:12.5px;color:var(--muted)}.pz-bud b{font:700 24px/1.2 var(--display,inherit)}.pz-bud small{font-size:12px;color:var(--muted)}
.pz-pils{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:8px}.pz-pl{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;border:1px solid var(--line)}.pz-pl i{font-style:normal;flex:none;width:24px;height:24px;border-radius:8px;display:grid;place-items:center;font-size:12px;font-weight:800;background:var(--ink,#111);color:var(--canvas,#fff)}.pz-pl b{display:block;font-size:14.5px}.pz-pl span{display:block;font-size:12.5px;color:var(--muted);line-height:1.45;margin-top:2px}
.pz-lv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.pz-l{display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:18px;border:1px solid var(--line);border-top:4px solid var(--lc)}
.pz-l header{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center}.pz-l header b{font-size:15.5px}.pz-pc{font:700 20px/1 var(--display,inherit);text-align:right}.pz-pc small{display:block;font:600 12px var(--body,inherit);color:var(--muted);margin-top:3px}
.pz-bar{height:6px;border-radius:99px;background:color-mix(in srgb,var(--ink,#111) 7%,transparent);overflow:hidden}.pz-bar i{display:block;height:100%;background:var(--lc);border-radius:99px}
.pz-l dl{margin:0;display:flex;flex-direction:column;gap:10px}.pz-l dt{font-size:11.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}.pz-l dd{margin:2px 0 0;font-size:13.5px;line-height:1.5}
.pz-tags{display:flex;flex-wrap:wrap;gap:6px}.pz-tags span{font-size:12px;padding:4px 10px;border-radius:999px;background:color-mix(in srgb,var(--lc) 12%,transparent)}
.pz-lf{display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:1px dashed var(--line);font-size:13px}.pz-lf em{display:block;font-style:normal;font-size:11.5px;color:var(--muted)}
.pzx-kp{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.pzx-kp div{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--ink,#111) 4%,transparent)}.pzx-kp span{display:block;font-size:12px;color:var(--muted)}.pzx-kp b{font:700 22px/1.2 var(--display,inherit)}
.pzx-tb{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px;overflow:hidden}
.pzx-r{display:grid;grid-template-columns:minmax(200px,2fr) 1fr .6fr 1fr 1.2fr 1fr 1.3fr;gap:12px;align-items:center;padding:12px 16px;border-top:1px solid var(--line);font-size:13.5px;font-variant-numeric:tabular-nums}.pzx-r:first-child{border-top:0}
.pzx-h{background:color-mix(in srgb,var(--ink,#111) 4%,transparent);font-size:12px;font-weight:700;color:var(--muted)}
.pzx-cn{display:flex;flex-direction:column;min-width:0}.pzx-cn b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pzx-cn a{color:inherit;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 30%,transparent);text-underline-offset:3px}.pzx-cn small,.pzx-r small{display:block;font-size:11.5px;color:var(--muted)}
.pzx-dv{position:relative;display:flex;flex-direction:column;gap:3px}.pzx-dv i,.pzx-lg i{display:block;height:6px;border-radius:99px;min-width:2px}.pzx-dv i.m,.pzx-lg i.m{background:#9aa3b2}.pzx-dv i.r,.pzx-lg i.r{background:#1e9e5a}
.pzx-lg{display:inline-flex;align-items:center;gap:6px;margin-right:12px}.pzx-lg i{width:18px}
.pzx-r .up{color:#1e9e5a}.pzx-r .dn{color:#e5484d}.pzx-r em.pz-v{font-style:normal;justify-self:start}
details.pz-det{margin-top:8px;border:1px solid var(--line);border-radius:20px;padding:4px 20px;background:var(--panel,#fff)}details.pz-det>summary{cursor:pointer;list-style:none;padding:14px 0;display:flex}details.pz-det>summary span{display:flex;flex-direction:column;gap:2px}details.pz-det>summary small{font-size:12.5px;color:var(--muted)}details.pz-det[open]{padding-bottom:18px}
@media (max-width:1000px){.pz-lv{grid-template-columns:1fr}.pzx-kp{grid-template-columns:1fr 1fr}.pzx-h{display:none}.pzx-r{grid-template-columns:1fr 1fr}.pzx-cn{grid-column:1/-1}}
@media (max-width:900px){.pz-g{grid-template-columns:1fr}.pz-tiles,.pz-steps{grid-template-columns:1fr}.pz-row{grid-template-columns:1fr}}
`;document.head.appendChild(st)}
})();
