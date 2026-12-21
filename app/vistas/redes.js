/* Métricas por red (Social Media → Métricas por red)
   Se elige la red con la rueda (logo dentro del círculo y degradado con los colores reales de cada red)
   y, mientras se leen los datos, se ve esa misma rueda en grande como animación de carga.
   Solo muestra números que Brandloop ya guardó de cada red (clients/{id}/organic, se llenan solos dos veces al día).
   Si una red no tiene datos, lo dice; no hay números inventados.
   Usa globales de app/index.html: S, A, esc, render, client, DIALS, dialHTML, dialLayout, GROUPS_ALL. */
(function(){
"use strict";
const E=s=>esc(s==null?"":String(s));
const DAY=864e5;
const LOGO={
  ig:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17" cy="7" r=".9" fill="#fff" stroke="none"/></svg>',
  fb:'<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M13.3 21v-7.4h2.5l.4-2.9h-2.9V8.9c0-.8.2-1.4 1.4-1.4h1.6V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.6v2.9h2.5V21z"/></svg>',
  li:'<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M5 9h3v10H5zM6.5 4.5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10 9h2.9v1.4h.1c.4-.8 1.4-1.6 2.9-1.6 3.1 0 3.6 2 3.6 4.6V19h-3v-4.9c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5v5H10z"/></svg>',
  tt:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 5.8a4.4 4.4 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" fill="#25f4ee" transform="translate(-.6 -.4)"/><path d="M16.6 5.8a4.4 4.4 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" fill="#fe2c55" transform="translate(.6 .4)"/><path d="M16.6 5.8a4.4 4.4 0 0 1-1-2.8h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.3-1.6z" fill="#fff"/></svg>'
};
/* colores reales de cada red */
const NET={
  ig:{name:"Instagram",col:"#d62976",gr:"linear-gradient(120deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5,#d62976,#fa7e1e)"},
  fb:{name:"Facebook",col:"#1877f2",gr:"linear-gradient(120deg,#0a4fd6,#1877f2,#42a5ff,#1877f2,#0a4fd6)"},
  li:{name:"LinkedIn",col:"#0a66c2",gr:"linear-gradient(120deg,#004182,#0a66c2,#3d97e8,#0a66c2,#004182)"},
  tt:{name:"TikTok",col:"#fe2c55",gr:"linear-gradient(120deg,#25f4ee,#0b0b0f 30%,#0b0b0f 70%,#fe2c55,#0b0b0f,#25f4ee)"}
};
const ORDER=["ig","fb","li","tt"];
const MES=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const nf=n=>n==null||isNaN(n)?"—":Math.round(Number(n)).toLocaleString("en-US");
const pct=(a,b)=>b>0?(a/b*100).toFixed(1)+" %":"—";
const pd=s=>{const m=String(s||"").match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const fd=s=>{const d=pd(s);return d?`${d.getDate()} ${MES[d.getMonth()]}`:"sin fecha"};
const fts=t=>{const d=new Date(t);return `${d.getDate()} ${MES[d.getMonth()]}, ${d.toLocaleTimeString("es-GT",{hour:"numeric",minute:"2-digit"}).replace(/\.$/,"")}`};
const has=v=>v!=null&&v!==""&&!isNaN(v);
const RM=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- datos ---------- */
const O=()=>(S.organicCid==null||S.organicCid===S.cid)?(S.organic||[]):[];
const sumOf=n=>(O().find(x=>x.id==="sum_"+n)||{}).m||null;
const postsOf=n=>O().filter(x=>x.net===n&&x.kind==="post"&&x.m);
const hasData=n=>!!sumOf(n)||postsOf(n).length>0;
const lastSync=n=>Math.max(0,...O().filter(x=>x.net===n).map(x=>Number(x.syncedAt)||0));
const interOf=(n,x)=>(+x.m.likes||0)+(+x.m.comments||0)+(+x.m.shares||0)+(n==="ig"?(+x.m.saves||0):(+x.m.clicks||0));
const seenOf=(n,x)=>n==="ig"?(+x.m.reach||0):(+x.m.impressions||+x.m.reach||0);
function recent(n,days){const t=Date.now()-days*DAY;return postsOf(n).filter(x=>{const d=pd(x.date);return d&&d.getTime()>=t})}

/* ---------- la rueda de red social ---------- */
DIALS.red={label:"Métricas de",
  opts:()=>ORDER.map(k=>{const s=sumOf(k),ok=hasData(k);
    return {k,l:NET[k].name,d:ok?(s&&has(s.followers)?nf(s.followers)+" seguidores":"Con datos de publicaciones"):"Sin datos de esta red",hue:NET[k].col,col:NET[k].col,gr:NET[k].gr,ic:LOGO[k]}}),
  set:o=>{S.rdNet=o.k;startLoad(900)}};

/* ---------- carga ---------- */
function ready(){return S.organicCid===S.cid||Date.now()-(S.rdT0||0)>6000}
function startLoad(ms){S.rdT0=Date.now();S.rdUntil=Date.now()+(RM()?150:ms);clearTimeout(S.rdTm);paintOut();tick()}
function tick(){clearTimeout(S.rdTm);S.rdTm=setTimeout(()=>{if(S.view!=="redes")return;if(Date.now()<S.rdUntil||!ready())return tick();paintOut()},120)}
function loading(){return Date.now()<(S.rdUntil||0)||!ready()}
function paintOut(){const el=document.getElementById("rd-out");if(!el)return;const c=client();if(!c)return;const ld=loading();el.dataset.st=ld?"load":"ok";el.innerHTML=ld?loaderHTML(curNet()):outHTML(c,curNet());if(!ld)S.rdShown=S.cid+":"+curNet()}
function curNet(){return ORDER.includes(S.rdNet)?S.rdNet:(ORDER.find(hasData)||"ig")}

function loaderHTML(n){const N=NET[n];let dots="";for(let i=0;i<24;i++)dots+=`<i style="transform:rotate(${i*15}deg) translateY(-118px)"></i>`;
  const steps=n==="ig"?["Seguidores","Alcance","Interacciones"]:n==="tt"?["Cuenta","Videos","Vistas"]:["Seguidores","Impresiones","Interacciones"];
  return `<div class="rd-load" role="status" aria-live="polite">
    <div class="rd-ld-orb" style="--nc:${N.col}" aria-hidden="true"><div class="rd-ld-ring">${dots}</div><div class="rd-ld-disc"><i class="gl" style="background-image:${N.gr}"></i><span class="rd-ld-ic">${LOGO[n]}</span></div></div>
    <p class="rd-ld-t">Leyendo las métricas de <b>${E(N.name)}</b></p>
    <ul class="rd-ld-s" aria-hidden="true">${steps.map((t,i)=>`<li style="animation-delay:${200+i*260}ms">${E(t)}</li>`).join("")}</ul></div>`}

/* ---------- contenido ---------- */
function card(l,v,what,extra,i){return `<article class="rd-m" style="animation-delay:${80+i*60}ms"><span class="rd-ml">${E(l)}</span><b class="rd-mv">${v}</b>${extra?`<span class="rd-mx">${extra}</span>`:""}<p class="rd-mw">${E(what)}</p></article>`}
function metricsOf(n,s,R){const M=[];const L=R.length;
  const per=(tot,lbl)=>L?`${nf(tot/L)} ${lbl} en promedio por publicación`:"";
  if(n==="ig"){
    if(has(s.reach30))M.push(["Alcance · 30 días",nf(s.reach30),"Cuántas personas distintas vieron algo de la cuenta.",per(R.reduce((a,x)=>a+(+x.m.reach||0),0),"personas")]);
    if(has(s.views30))M.push(["Vistas · 30 días",nf(s.views30),"Cuántas veces se vio el contenido, contando las repeticiones.",""]);
    if(has(s.inter30))M.push(["Interacciones · 30 días",nf(s.inter30),"Me gusta, comentarios, guardados y compartidos sumados.",""]);
    if(has(s.engaged30))M.push(["Personas que interactuaron",nf(s.engaged30),"Cuántas personas distintas hicieron algo con el contenido.",""]);
    if(has(s.inter30)&&s.reach30>0)M.push(["Tasa de interacción",pct(s.inter30,s.reach30),"De cada 100 personas que vieron la cuenta, cuántas interacciones hubo.",""]);
  }else{
    if(has(s.newF30))M.push(["Seguidores nuevos · 30 días",nf(s.newF30),"Personas que empezaron a seguir la página.",has(s.lostF30)?`${nf(s.lostF30)} dejaron de seguir · neto ${nf(s.newF30-s.lostF30)}`:""]);
    if(has(s.impr30))M.push(["Impresiones · 30 días",nf(s.impr30),"Veces que el contenido apareció en la pantalla de alguien.",per(R.reduce((a,x)=>a+(+x.m.impressions||0),0),"impresiones")]);
    if(has(s.inter30))M.push(["Interacciones · 30 días",nf(s.inter30),n==="li"?"Reacciones, comentarios, compartidos y clics sumados.":"Reacciones, comentarios, compartidos y clics en las publicaciones.",""]);
    if(has(s.inter30)&&s.impr30>0)M.push(["Tasa de interacción",pct(s.inter30,s.impr30),"De cada 100 veces que apareció el contenido, cuántas interacciones hubo.",""]);
    if(has(s.views30))M.push(["Visitas a la página · 30 días",nf(s.views30),"Veces que alguien abrió el perfil de la marca.",""]);
  }
  M.push(["Publicaciones · 30 días",nf(L),"Cuántas publicaciones salieron en esta red en el último mes.",""]);
  return M}
function trendSVG(n){const P=postsOf(n);const W=12,v=Array(W).fill(0),now=Date.now();
  P.forEach(x=>{const d=pd(x.date);if(!d)return;const a=Math.floor((now-d.getTime())/DAY/7);if(a>=0&&a<W)v[W-1-a]+=seenOf(n,x)});
  if(!v.some(Boolean))return "";const mx=Math.max(...v),w=640,h=170,px=i=>(i*w/(W-1)).toFixed(1),py=y=>(h-14-y/mx*(h-34)).toFixed(1);
  const line=v.map((y,i)=>(i?"L":"M")+px(i)+","+py(y)).join("");
  const wk=i=>{const d=new Date(now-(W-1-i)*7*DAY);return `${d.getDate()} ${MES[d.getMonth()]}`};
  return `<svg class="rd-tr" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" role="img" aria-label="${E((n==="ig"?"Personas alcanzadas":"Impresiones")+" por semana, últimas 12 semanas. Máximo "+nf(mx))}">
    <defs><linearGradient id="rdg-${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NET[n].col}" stop-opacity=".32"/><stop offset="1" stop-color="${NET[n].col}" stop-opacity="0"/></linearGradient><filter id="rdf-${n}" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>
    ${[0.25,0.5,0.75].map(f=>`<line x1="0" x2="${w}" y1="${(14+f*(h-34)).toFixed(1)}" y2="${(14+f*(h-34)).toFixed(1)}" class="gd"/>`).join("")}
    <path d="${line}L${w},${h}L0,${h}Z" fill="url(#rdg-${n})"/><path d="${line}" class="gw" stroke="${NET[n].col}" filter="url(#rdf-${n})"/><path d="${line}" class="ln" stroke="${NET[n].col}"/>
</svg>
    <div class="rd-trx"><span>${E(wk(0))}</span><span>${E(wk(W-1))}</span></div>`}
function emptyHTML(c,n){const N=NET[n];
  return `<div class="rd-empty"><span class="rd-chip" style="--nc:${N.col}"><i class="gl" style="background-image:${N.gr}"></i>${LOGO[n]}</span>
    <div><h2>${E(N.name)} no tiene datos para ${E(c.name)}</h2><p>${n==="tt"?"TikTok todavía no está conectado a Brandloop. Cuando se conecte, aquí aparecerán sus seguidores, vistas e interacciones.":`Brandloop aún no ha guardado métricas de ${E(N.name)} para esta marca. Aparecen aquí en cuanto la cuenta esté conectada y corra la primera lectura automática.`}</p>
    ${S.canWrite?`<button class="btn sm" data-act="view" data-v="conexiones">Ver conexiones</button>`:""}</div></div>`}
function outHTML(c,n){const N=NET[n];if(!hasData(n))return emptyHTML(c,n);
  const s=sumOf(n)||{},R=recent(n,30),last=lastSync(n),old=last&&Date.now()-last>2*DAY;
  const handle=n==="ig"&&s&&O().find(x=>x.id==="sum_ig")?.text;
  const best=R.length?R.reduce((a,b)=>interOf(n,b)>interOf(n,a)?b:a):null;
  const M=metricsOf(n,s,R);const tr=trendSVG(n);
  const grow=has(s.newF30)?`<span class="rd-up">+${nf(s.newF30)} en 30 días</span>`:"";
  return `<section class="rd-hero" style="--nc:${N.col}">
     <span class="rd-chip" style="--nc:${N.col}"><i class="gl" style="background-image:${N.gr}"></i>${LOGO[n]}</span>
     <div class="rd-hid"><h2>${E(N.name)}</h2><span>${handle?"@"+E(handle):E(c.name)}</span></div>
     <div class="rd-hf"><span class="rd-ml">Seguidores</span><b>${has(s.followers)?nf(s.followers):"—"}</b>${grow}</div>
     <p class="rd-hs">${last?`Última lectura: ${E(fts(last))}.`:""}${old?` <b class="rd-warn">Las lecturas automáticas no se han actualizado desde esa fecha.</b>`:" Se actualiza sola dos veces al día."}</p></section>
   <div class="rd-grid">${M.map((m,i)=>card(m[0],m[1],m[2],m[3],i)).join("")}</div>
   ${tr||best?`<div class="rd-two">
     ${tr?`<article class="rd-card rd-dk" style="--nc:${N.col}"><h3>${n==="ig"?"Personas alcanzadas":"Impresiones"} por semana</h3><p class="rd-cap">Suma de las publicaciones de cada semana, últimas 12 semanas.</p>${tr}</article>`:""}
     ${best?`<article class="rd-card"><h3>La publicación con más interacción</h3><p class="rd-cap">De las ${nf(R.length)} publicaciones de los últimos 30 días.</p>
       <p class="rd-bt">${best.url?`<a href="${E(best.url)}" target="_blank" rel="noopener">${E(String(best.text||"Sin texto").slice(0,220))}</a>`:E(String(best.text||"Sin texto").slice(0,220))}</p>
       <div class="rd-bm"><div><b>${nf(seenOf(n,best))}</b><span>${n==="ig"?"personas alcanzadas":"impresiones"}</span></div><div><b>${nf(interOf(n,best))}</b><span>interacciones</span></div><div><b>${E(fd(best.date))}</b><span>publicada</span></div></div></article>`:""}</div>`:""}
   <p class="rd-foot">Cifras de la cuenta de ${E(N.name)} de ${E(c.name)}, sin pauta. Para ver qué formatos y temas funcionan mejor, abre <button class="lnk" data-act="view" data-v="organic">Resultados en redes</button>.</p>`}

/* ---------- vista ---------- */
window.viewRedes=function(c){
  const fresh=!document.querySelector(".rd-wrap");if(fresh||S.rdCid!==S.cid){S.rdCid=S.cid;S.rdT0=Date.now();S.rdUntil=Date.now()+(RM()?150:1500);tick()}
  const n=curNet(),cur=ORDER.indexOf(n);if(!loading())setTimeout(()=>{S.rdShown=S.cid+":"+n},0);
  return `<div class="rd-wrap"><section class="greet"><div class="hello"><h1>Métricas por red</h1><p class="sub">Qué dice cada número de ${E(c.name)}, red por red. Gira la rueda o usa las flechas para cambiar de red.</p></div></section>
   <div class="rd-lay"><div class="rd-pick">${dialHTML("red",cur)}</div><div id="rd-out" class="rd-out" data-st="${loading()?"load":S.rdShown===S.cid+":"+n?"done":"ok"}">${loading()?loaderHTML(n):outHTML(c,n)}</div></div></div>`};

/* ---------- menú: Social Media → Métricas por red, antes de Resultados en redes ---------- */
try{[...(typeof GROUPS_ALL!=="undefined"?GROUPS_ALL:[]),...(typeof CLIENT_GROUPS!=="undefined"?CLIENT_GROUPS:[])].forEach(g=>{if(g[0]!=="social"||g[3].some(x=>x[0]==="redes"))return;const i=g[3].findIndex(x=>x[0]==="organic");g[3].splice(i<0?g[3].length:i,0,["redes","Métricas por red"])})}catch(e){console.warn("menú redes",e)}

document.head.insertAdjacentHTML("beforeend",`<style id="rd-css">
.rd-wrap{display:flex;flex-direction:column;gap:20px}
.rd-lay{display:grid;grid-template-columns:minmax(280px,380px) minmax(0,1fr);gap:20px;align-items:start}
.rd-pick{position:sticky;top:16px;display:grid;gap:10px}
.rd-pick .bl-dial{height:380px}
.rd-out{min-height:380px;display:flex;flex-direction:column;gap:16px;min-width:0}
/* carga: la rueda en grande */
.rd-load{min-height:380px;display:grid;place-items:center;align-content:center;gap:14px;background:var(--panel);border-radius:28px;box-shadow:var(--shadow);padding:28px;animation:blfade 260ms ease-out both}
.rd-ld-orb{position:relative;width:260px;height:260px;display:grid;place-items:center}
.rd-ld-ring{position:absolute;inset:0;animation:rdspin 9s linear infinite}
.rd-ld-ring i{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:var(--faint);opacity:.55}
.rd-ld-ring i:nth-child(6n+1){background:var(--nc);opacity:1;box-shadow:0 0 10px var(--nc)}
.rd-ld-disc{position:relative;width:196px;height:196px;border-radius:50%;overflow:hidden;isolation:isolate;display:grid;place-items:center;background:#111;
  box-shadow:0 26px 80px color-mix(in srgb,var(--nc) 45%,transparent);animation:rdbreath 2.4s cubic-bezier(.45,0,.55,1) infinite}
.rd-ld-disc .gl,.rd-chip .gl{position:absolute;inset:0;border-radius:50%;background-size:280% 280%;z-index:-1;animation:blgflow 3.2s ease-in-out infinite alternate}
.rd-ld-disc::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 28% 30%,rgba(255,255,255,.28),transparent 46%);pointer-events:none}
.rd-ld-ic{width:76px;height:76px;display:grid;place-items:center;animation:blic 620ms cubic-bezier(.23,1,.32,1) both}
.rd-ld-ic svg{width:100%;height:100%}
.rd-ld-t{margin:6px 0 0;font-size:16px;color:var(--muted)}.rd-ld-t b{color:var(--fg)}
.rd-ld-s{list-style:none;margin:0;padding:0;display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.rd-ld-s li{font-size:13px;padding:6px 12px;border-radius:999px;background:var(--inner);color:var(--muted);opacity:0;animation:blup 480ms cubic-bezier(.23,1,.32,1) both}
@keyframes rdspin{to{transform:rotate(360deg)}}
@keyframes rdbreath{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
/* contenido */
.rd-out[data-st="ok"]>*{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-out[data-st="ok"]>*:nth-child(2){animation-delay:70ms}.rd-out[data-st="ok"]>*:nth-child(3){animation-delay:140ms}.rd-out[data-st="ok"]>*:nth-child(4){animation-delay:210ms}
.rd-chip{position:relative;width:64px;height:64px;flex:none;border-radius:50%;overflow:hidden;isolation:isolate;display:grid;place-items:center;background:#111;box-shadow:0 10px 30px color-mix(in srgb,var(--nc) 40%,transparent)}
.rd-chip svg{width:30px;height:30px}
.rd-hero{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px 18px;padding:22px 24px;border-radius:28px;background:var(--panel);box-shadow:var(--shadow)}
.rd-hid h2{margin:0;font-size:22px;letter-spacing:-.01em}.rd-hid span{font-size:14px;color:var(--muted)}
.rd-hf{display:grid;justify-items:end;gap:2px}.rd-hf b{font:700 40px/1.05 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.rd-up{font-size:13px;font-weight:600;color:var(--ok)}
.rd-hs{grid-column:1/-1;margin:4px 0 0;font-size:13px;color:var(--muted)}.rd-warn{color:var(--warn);font-weight:600}
.rd-ml{font-size:12.5px;font-weight:600;color:var(--muted);text-transform:none}
.rd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.rd-m{display:flex;flex-direction:column;gap:6px;padding:18px 18px 16px;border-radius:22px;background:var(--panel);box-shadow:var(--shadow)}
.rd-out[data-st="ok"] .rd-m{animation:blup 520ms cubic-bezier(.23,1,.32,1) both}
.rd-mv{font:700 30px/1.1 var(--display);letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.rd-mx{font-size:12.5px;font-weight:600;color:var(--fg)}
.rd-mw{margin:auto 0 0;padding-top:8px;border-top:1px solid var(--line);font-size:13px;line-height:1.45;color:var(--muted)}
.rd-two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:12px}
.rd-card{padding:20px 22px;border-radius:24px;background:var(--panel);box-shadow:var(--shadow);display:flex;flex-direction:column;gap:8px;min-width:0}
.rd-card h3{margin:0;font-size:16px}.rd-cap{margin:0;font-size:13px;color:var(--muted)}
.rd-dk{background:#0c0d10;color:#f3f4f6;box-shadow:0 18px 50px rgba(0,0,0,.22)}
.rd-dk .rd-cap{color:#9aa0aa}
.rd-tr{width:100%;height:170px;margin-top:6px;overflow:visible}
.rd-tr .gd{stroke:rgba(255,255,255,.07);stroke-width:1}
.rd-tr .ln{fill:none;stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.rd-tr .gw{fill:none;stroke-width:7;opacity:.55;vector-effect:non-scaling-stroke}
.rd-trx{display:flex;justify-content:space-between;font-size:12px;color:#8b919c}
.rd-bt{margin:4px 0 0;font-size:14px;line-height:1.5}.rd-bt a{color:inherit;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:3px}
.rd-bm{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:auto;padding-top:10px;border-top:1px solid var(--line)}
.rd-bm div{display:grid}.rd-bm b{font:700 20px/1.2 var(--display);font-variant-numeric:tabular-nums}.rd-bm span{font-size:12px;color:var(--muted)}
.rd-empty{display:flex;gap:20px;align-items:flex-start;padding:28px;border-radius:28px;background:var(--panel);box-shadow:var(--shadow)}
.rd-empty h2{margin:4px 0 6px;font-size:20px}.rd-empty p{margin:0 0 12px;color:var(--muted);line-height:1.5;max-width:56ch}
.rd-foot{margin:0;font-size:13px;color:var(--muted)}
.rd-foot .lnk{border:0;background:none;padding:0;font:inherit;color:var(--accent);font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
@media (max-width:980px){.rd-lay{grid-template-columns:minmax(0,1fr)}.rd-pick{position:static}.rd-pick .bl-dial{height:300px}.rd-two{grid-template-columns:minmax(0,1fr)}}
@media (max-width:560px){.rd-hero{grid-template-columns:auto minmax(0,1fr)}.rd-hf{grid-column:1/-1;justify-items:start}.rd-ld-orb{transform:scale(.85)}}
@media (prefers-reduced-motion:reduce){.rd-ld-ring,.rd-ld-disc,.rd-ld-disc .gl,.rd-chip .gl{animation:none}.rd-out>*,.rd-m,.rd-ld-s li{animation:none!important;opacity:1}}
</style>`);
})();
