/* Ajustes generales de la versión de prueba: alineación igual en todas las vistas, orden del menú
   (Perfiles de LinkedIn pasan a Social Media; se quita Aplicaciones de marca) y Conexiones simuladas. */
(function(){
  /* encabezados: el título siempre a la izquierda y lo secundario junto, a la derecha */
  document.head.insertAdjacentHTML("beforeend",`<style id="bl-base-css">
  .greet{align-items:flex-end}
  .greet .hello{flex:1 1 420px;margin-right:auto}
  .greet>:not(.hello){flex:0 0 auto!important;margin-left:0}
  .greet .kpi{flex:0 0 auto!important;min-width:110px;text-align:left}
  .lp-panel:not(.docked) .lp-stage{height:164px!important;overflow:visible}
  .lp-panel:not(.docked) .lp-botwrap{bottom:10px!important}
  .lp-panel:not(.docked) .lp-stage .lp-rig{height:104px}
  </style>`);

  /* menú */
  try{
    const G=GROUPS_ALL, find=id=>G.find(g=>g[0]===id);
    const marca=find("brandg"), social=find("social");
    if(marca){marca[3]=marca[3].filter(x=>x[0]!=="mockups"&&x[0]!=="people")}
    if(social&&!social[3].some(x=>x[0]==="people")){const i=social[3].findIndex(x=>x[0]==="organic");social[3].splice(i<0?social[3].length:i+1,0,["people","Perfiles de LinkedIn"])}
  }catch(e){console.warn("menú",e)}

  /* Conexiones en la versión de prueba: todo pasa por la simulación (también Meta) */
  if(window.CX_MOCK&&typeof A==="object"&&A.cxConnect){
    A.cxConnect=async b=>{const key=b.dataset.k,cid=S.cid;if(!cid)return;S.cx=S.cx||{byCid:{},busy:{}};S.cx.busy=S.cx.busy||{};S.cx.busy[key]=1;render();
      try{toast("Se abrió la ventana para dar permiso (simulada en la versión de prueba)");await window.CX_MOCK("auth",{cid,key});await window.CX_MOCK("open",{cid,key})}
      catch(e){toast(e.message||"No se pudo conectar")}
      delete S.cx.busy[key];render()};
  }
})();

/* Animaciones de carga cuando el sistema analiza algo:
   · eye tracking: un ojo recorre una pieza y van apareciendo los puntos donde mira la gente
   · social listening: los logos de las redes y la búsqueda web mandan menciones al centro
   blScan(tipo, ms) devuelve una promesa; se envuelve alrededor de las acciones que tardan. */
(function(){
  const LOGO={
    ig:'<svg viewBox="0 0 40 40"><defs><linearGradient id="bsIg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect width="40" height="40" rx="11" fill="url(#bsIg)"/><rect x="10" y="10" width="20" height="20" rx="6" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="20" cy="20" r="4.8" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="26.3" cy="13.7" r="1.6" fill="#fff"/></svg>',
    fb:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0866FF"/><path fill="#fff" d="M22.2 32V21.6h3.5l.5-4h-4v-2.6c0-1.2.3-2 2-2h2.1V9.4c-.4 0-1.6-.2-3.1-.2-3.1 0-5.2 1.9-5.2 5.4v3h-3.5v4H18V32z"/></svg>',
    li:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0A66C2"/><path fill="#fff" d="M11 16h4v13h-4zM13 9.6a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zM18 16h3.8v1.8h.1c.5-1 1.8-2.1 3.8-2.1 4 0 4.8 2.6 4.8 6V29h-4v-6.3c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V29h-4z"/></svg>',
    tt:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#111"/><path fill="#25F4EE" d="M23.5 9h-3.8v15.2a3.4 3.4 0 1 1-2.4-3.3v-3.9a7.2 7.2 0 1 0 6.2 7.2v-7.4a8.9 8.9 0 0 0 5.2 1.7v-3.8a5.2 5.2 0 0 1-5.2-5.7z" transform="translate(-.8 -.6)"/><path fill="#FE2C55" d="M23.5 9h-3.8v15.2a3.4 3.4 0 1 1-2.4-3.3v-3.9a7.2 7.2 0 1 0 6.2 7.2v-7.4a8.9 8.9 0 0 0 5.2 1.7v-3.8a5.2 5.2 0 0 1-5.2-5.7z" transform="translate(.8 .6)"/><path fill="#fff" d="M23.5 9h-3.8v15.2a3.4 3.4 0 1 1-2.4-3.3v-3.9a7.2 7.2 0 1 0 6.2 7.2v-7.4a8.9 8.9 0 0 0 5.2 1.7v-3.8a5.2 5.2 0 0 1-5.2-5.7z"/></svg>',
    yt:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#FF0033"/><path fill="#fff" d="M17 14.5v11l9-5.5z"/></svg>',
    x:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#000"/><path fill="#fff" d="M11 11h5l4.4 6 5.3-6h2.6l-6.7 7.6L29 29h-5l-4.8-6.4L13.4 29h-2.6l7.2-8.2z"/></svg>',
    web:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#fff" stroke="#e3e0ee"/><circle cx="20" cy="20" r="9" fill="none" stroke="#4f46e5" stroke-width="2"/><path d="M11 20h18M20 11c3 3 3 15 0 18M20 11c-3 3-3 15 0 18" fill="none" stroke="#4f46e5" stroke-width="2"/></svg>',
    news:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#fff" stroke="#e3e0ee"/><rect x="11" y="12" width="18" height="16" rx="2" fill="none" stroke="#f2620a" stroke-width="2"/><path d="M14 17h12M14 21h12M14 25h7" stroke="#f2620a" stroke-width="2"/></svg>'
  };
  const CSS=`
  .bs-ov{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:color-mix(in srgb,var(--canvas) 72%,transparent);backdrop-filter:blur(10px);animation:bsIn .35s ease}
  .bs-ov.out{animation:bsOut .35s ease both}
  @keyframes bsIn{from{opacity:0}to{opacity:1}}@keyframes bsOut{to{opacity:0}}
  .bs-card{width:min(560px,92vw);padding:30px 30px 26px;border-radius:28px;background:var(--panel);box-shadow:0 30px 80px rgba(20,16,40,.25);text-align:center;animation:bsUp .5s cubic-bezier(.2,.9,.3,1.2)}
  @keyframes bsUp{from{transform:translateY(24px) scale(.97);opacity:0;filter:blur(6px)}to{transform:none;opacity:1;filter:none}}
  .bs-stage{position:relative;height:300px;margin:-6px auto 10px;width:100%}
  .bs-t{font:600 20px/1.3 var(--display);color:var(--fg);margin:4px 0 6px}
  .bs-s{color:var(--muted);font-size:14px;min-height:20px;transition:opacity .3s}
  .bs-bar{height:6px;border-radius:9px;background:var(--inner);margin:18px auto 0;width:70%;overflow:hidden}.bs-bar i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,var(--accent),#b18cff);transition:width .3s linear}
  /* eye tracking */
  .bs-post{position:absolute;left:50%;top:18px;width:196px;height:245px;transform:translateX(-50%);border-radius:16px;overflow:hidden;background:linear-gradient(160deg,var(--accent-soft),var(--inner));box-shadow:0 14px 34px rgba(30,20,60,.18)}
  .bs-post .h1{position:absolute;left:16px;top:20px;width:120px;height:16px;border-radius:5px;background:var(--fg);opacity:.85}.bs-post .h2{position:absolute;left:16px;top:42px;width:86px;height:16px;border-radius:5px;background:var(--accent)}
  .bs-post .img{position:absolute;left:16px;right:16px;top:74px;height:104px;border-radius:12px;background:linear-gradient(135deg,#ffcf9c,#ff8a3d 55%,#b45cf6)}
  .bs-post .cta{position:absolute;left:16px;bottom:18px;width:76px;height:22px;border-radius:11px;background:var(--fg);opacity:.85}.bs-post .lg{position:absolute;right:14px;top:16px;width:22px;height:22px;border-radius:50%;background:var(--accent)}
  .bs-heat{position:absolute;border-radius:50%;filter:blur(10px);background:radial-gradient(circle,rgba(255,40,0,.85),rgba(255,184,0,.55) 45%,transparent 70%);transform:scale(0);animation:bsHeat .9s cubic-bezier(.2,.9,.3,1.2) forwards}
  @keyframes bsHeat{to{transform:scale(1)}}
  .bs-scan{position:absolute;left:0;right:0;height:46px;top:-46px;background:linear-gradient(180deg,transparent,rgba(177,140,255,.45),transparent);animation:bsScan 1.6s ease-in-out infinite}
  @keyframes bsScan{to{top:100%}}
  .bs-eye{position:absolute;width:64px;height:40px;left:50%;top:0;margin-left:-32px;border-radius:50%/50%;background:var(--panel);box-shadow:0 8px 22px rgba(30,20,60,.25);display:grid;place-items:center;transition:left .7s cubic-bezier(.5,0,.2,1),top .7s cubic-bezier(.5,0,.2,1);z-index:3}
  .bs-eye::before{content:"";width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff 0 3px,#1c1830 4px 7px,#7b5cf6 8px)}
  .bs-path{position:absolute;inset:0;pointer-events:none;z-index:2}
  /* social listening */
  .bs-hub{position:absolute;left:50%;top:50%;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;background:var(--loop);display:grid;place-items:center;box-shadow:0 14px 40px var(--glow);z-index:3}
  .bs-hub svg{width:56px}
  .bs-wave{position:absolute;left:50%;top:50%;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;border:2px solid color-mix(in srgb,var(--accent) 55%,transparent);animation:bsWave 2.4s ease-out infinite}
  .bs-wave:nth-child(2){animation-delay:.8s}.bs-wave:nth-child(3){animation-delay:1.6s}
  @keyframes bsWave{to{transform:scale(3.1);opacity:0}}
  .bs-orb{position:absolute;inset:0}
  @keyframes bsSpin{to{transform:rotate(360deg)}}
  .bs-net{position:absolute;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:13px;box-shadow:0 8px 20px rgba(30,20,60,.18);transition:box-shadow .2s}
  .bs-net svg{width:100%;height:100%;display:block;border-radius:13px}
  .bs-net.ping{box-shadow:0 0 0 6px color-mix(in srgb,var(--accent) 35%,transparent),0 8px 20px rgba(30,20,60,.18)}
  .bs-dot{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px var(--accent);z-index:2}
  .bs-count{position:absolute;left:50%;bottom:-2px;transform:translateX(-50%);font:700 13px var(--body);color:var(--accent);background:var(--accent-soft);padding:6px 12px;border-radius:99px;white-space:nowrap}
  @media (prefers-reduced-motion:reduce){.bs-ov *{animation-duration:.01ms!important;animation-iteration-count:1!important}}
  `;
  let css=false;
  const steps={eye:["Leyendo la pieza…","Buscando titular, imagen, logo y botón…","Calculando dónde mira la gente primero…","Armando el mapa de calor…"],
               listen:["Buscando en Instagram y Facebook…","Revisando LinkedIn, TikTok y YouTube…","Leyendo noticias y la web…","Separando lo que dicen de ti y de tu competencia…"],
               ai:["Preguntando a ChatGPT…","Preguntando a Claude…","Preguntando a Gemini y Perplexity…","Comparando con tu competencia…"]};
  window.blScan=function(kind,ms){
    if(!css){document.head.insertAdjacentHTML("beforeend",`<style id="bs-css">${CSS}</style>`);css=true}
    ms=ms||4200; const ov=document.createElement("div"); ov.className="bs-ov"; ov.setAttribute("role","status");
    const title=kind==="eye"?"Midiendo dónde mira la gente":kind==="ai"?"Midiendo tu visibilidad en IA":"Escuchando lo que dicen de tu marca";
    let stage="";
    if(kind==="eye") stage=`<div class="bs-post"><i class="h1"></i><i class="h2"></i><i class="img"></i><i class="cta"></i><i class="lg"></i><div class="bs-scan"></div></div><div class="bs-eye"></div>`;
    else { const E=window.BL_ENG||{}; const keys=kind==="ai"?["chatgpt","claude","gemini","perplexity","web"].filter(k=>k==="web"||E[k]):["ig","fb","li","tt","yt","x","web","news"];
      const nets=keys.map((k,i)=>{return `<span class="bs-net" data-k="${k}" data-i="${i}" style="left:50%;top:50%">${LOGO[k]||(E[k]&&E[k].s)||""}</span>`}).join("");
      stage=`<div class="bs-wave"></div><div class="bs-wave"></div><div class="bs-wave"></div><div class="bs-orb">${nets}</div><div class="bs-hub"><svg viewBox="0 0 64 32"><path d="M32 16c-6-9-12-11-17-11a11 11 0 0 0 0 22c5 0 11-2 17-11s12-11 17-11a11 11 0 0 1 0 22c-5 0-11-2-17-11z" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg></div><span class="bs-count">${kind==="ai"?"0 respuestas leídas":"0 menciones"}</span>`; }
    ov.innerHTML=`<div class="bs-card"><div class="bs-stage">${stage}</div><p class="bs-t">${title}</p><p class="bs-s">${steps[kind==="eye"?"eye":kind==="ai"?"ai":"listen"][0]}</p><div class="bs-bar"><i></i></div></div>`;
    document.body.appendChild(ov);
    const st=ov.querySelector(".bs-stage"), sub=ov.querySelector(".bs-s"), bar=ov.querySelector(".bs-bar i"), list=steps[kind==="eye"?"eye":kind==="ai"?"ai":"listen"];
    const t0=performance.now(); let raf, k=0;
    if(kind==="eye"){ const eye=ov.querySelector(".bs-eye"), post=ov.querySelector(".bs-post");
      const spots=[[38,10,64],[50,46,96],[86,7,40],[26,88,46]]; // x%,y% dentro de la pieza, tamaño
      spots.forEach((s,i)=>setTimeout(()=>{ const pr=post.getBoundingClientRect(), sr=st.getBoundingClientRect(); eye.style.left=(pr.left-sr.left+pr.width*s[0]/100-32)+"px"; eye.style.marginLeft="0"; eye.style.top=(pr.top-sr.top+pr.height*s[1]/100-52)+"px";
        setTimeout(()=>{ const h=document.createElement("i"); h.className="bs-heat"; h.style.cssText=`left:${s[0]}%;top:${s[1]}%;width:${s[2]}px;height:${s[2]}px;margin:-${s[2]/2}px 0 0 -${s[2]/2}px`; post.appendChild(h) },500) }, 350+i*(ms-900)/spots.length));
    } else {
      const nets=[...ov.querySelectorAll(".bs-net")], cnt=ov.querySelector(".bs-count"); let n=0;
      const orbit=now=>{ if(!ov.isConnected)return; const W=st.clientWidth,H=st.clientHeight,rx=Math.min(200,W/2-34),ry=H/2-34,t=(now-t0)/1000*.35; nets.forEach((el,i)=>{const a=t+i/nets.length*Math.PI*2-Math.PI/2; el.style.left=(W/2+Math.cos(a)*rx)+"px"; el.style.top=(H/2+Math.sin(a)*ry)+"px"}); requestAnimationFrame(orbit) }; requestAnimationFrame(orbit);
      const shoot=()=>{ if(!ov.isConnected||!nets.length)return; const el=nets[Math.floor(Math.random()*nets.length)]; const er=el.getBoundingClientRect(), sr=st.getBoundingClientRect();
        el.classList.add("ping"); setTimeout(()=>el.classList.remove("ping"),300);
        const d=document.createElement("i"); d.className="bs-dot"; const x0=er.left-sr.left+er.width/2, y0=er.top-sr.top+er.height/2, x1=sr.width/2, y1=sr.height/2; d.style.left=x0+"px"; d.style.top=y0+"px"; st.appendChild(d);
        d.animate([{left:x0+"px",top:y0+"px",opacity:1},{left:x1+"px",top:y1+"px",opacity:.2}],{duration:700,easing:"cubic-bezier(.5,0,.6,1)"}).onfinish=()=>{d.remove();n+=1+Math.floor(Math.random()*4);cnt.textContent=n+(kind==="ai"?" respuestas leídas":" menciones")};
        setTimeout(shoot,140+Math.random()*160) };
      shoot();
    }
    const tick=now=>{ const p=Math.min(1,(now-t0)/ms); bar.style.width=(p*100)+"%"; const i=Math.min(list.length-1,Math.floor(p*list.length)); if(i!==k){k=i;sub.style.opacity=0;setTimeout(()=>{sub.textContent=list[i];sub.style.opacity=1},200)} if(p<1)raf=requestAnimationFrame(tick) };
    raf=requestAnimationFrame(tick);
    return new Promise(res=>setTimeout(()=>{ ov.classList.add("out"); setTimeout(()=>{cancelAnimationFrame(raf);ov.remove();res()},350) },ms));
  };
  /* envolver las acciones que analizan: la animación corre mientras trabaja (mínimo unos segundos) */
  const wrap=(name,kind)=>{ if(typeof A!=="object"||typeof A[name]!=="function"||A[name].__bs)return; const orig=A[name];
    const f=async(b,e)=>{ const anim=blScan(kind); let r; try{ r=orig(b,e) }catch(err){} await Promise.allSettled([anim,Promise.resolve(r)]) };
    f.__bs=true; A[name]=f; };
  const all=()=>{wrap("miradaRun","eye"); wrap("escRun","listen"); wrap("geoClaude","ai")}; all(); setTimeout(all,0); addEventListener("load",all);
  window.BLHomeScan=kind=>blScan(kind,2400);
})();
