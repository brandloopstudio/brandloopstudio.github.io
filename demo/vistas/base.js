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

/* Animaciones de carga, hechas con el estilo de los dos pins que mandó Lu:
   · eye tracking (pin «Mango 3»): ojo plano con contorno en tramos amarillo, celeste y azul marino;
     el iris azul con aro dorado mira a distintos lados mientras por dentro corren los datos de la pieza; al final parpadea.
   · social listening y visibilidad en IA (pin «Don't confuse, communicate»): fondo índigo con luz arriba,
     aparece el público como figuras de vidrio, una pasa al frente y toma cara, y los logos llegan volando,
     se vuelven línea y entran a su pecho con brillo lila.
   blScan(tipo, ms) devuelve una promesa; se envuelve alrededor de las acciones que tardan. */
(function(){
  const S='fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  /* logos de color (fase sólida) */
  const LOGO={
    ig:'<svg viewBox="0 0 40 40"><defs><linearGradient id="bsIg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect width="40" height="40" rx="11" fill="url(#bsIg)"/><rect x="10" y="10" width="20" height="20" rx="6" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="20" cy="20" r="4.8" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="26.3" cy="13.7" r="1.6" fill="#fff"/></svg>',
    fb:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0866FF"/><path fill="#fff" d="M22.2 32V21.6h3.5l.5-4h-4v-2.6c0-1.2.3-2 2-2h2.1V9.4c-.4 0-1.6-.2-3.1-.2-3.1 0-5.2 1.9-5.2 5.4v3h-3.5v4H18V32z"/></svg>',
    li:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#0A66C2"/><path fill="#fff" d="M11 16h4v13h-4zM13 9.6a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zM18 16h3.8v1.8h.1c.5-1 1.8-2.1 3.8-2.1 4 0 4.8 2.6 4.8 6V29h-4v-6.3c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V29h-4z"/></svg>',
    tt:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#111"/><path fill="#25F4EE" d="M23.5 9h-3.8v15.2a3.4 3.4 0 1 1-2.4-3.3v-3.9a7.2 7.2 0 1 0 6.2 7.2v-7.4a8.9 8.9 0 0 0 5.2 1.7v-3.8a5.2 5.2 0 0 1-5.2-5.7z" transform="translate(-.8 -.6)"/><path fill="#FE2C55" d="M23.5 9h-3.8v15.2a3.4 3.4 0 1 1-2.4-3.3v-3.9a7.2 7.2 0 1 0 6.2 7.2v-7.4a8.9 8.9 0 0 0 5.2 1.7v-3.8a5.2 5.2 0 0 1-5.2-5.7z" transform="translate(.8 .6)"/><path fill="#fff" d="M23.5 9h-3.8v15.2a3.4 3.4 0 1 1-2.4-3.3v-3.9a7.2 7.2 0 1 0 6.2 7.2v-7.4a8.9 8.9 0 0 0 5.2 1.7v-3.8a5.2 5.2 0 0 1-5.2-5.7z"/></svg>',
    yt:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#FF0033"/><path fill="#fff" d="M17 14.5v11l9-5.5z"/></svg>',
    web:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#fff"/><circle cx="18" cy="18" r="8.5" fill="none" stroke="#4f46e5" stroke-width="2.2"/><path d="M9.5 18h17M18 9.5c2.8 2.8 2.8 14.2 0 17M18 9.5c-2.8 2.8-2.8 14.2 0 17M24.5 24.5l6 6" fill="none" stroke="#4f46e5" stroke-width="2.2" stroke-linecap="round"/></svg>',
    news:'<svg viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#fff"/><rect x="11" y="12" width="18" height="16" rx="2" fill="none" stroke="#f2620a" stroke-width="2"/><path d="M14 17h12M14 21h12M14 25h7" stroke="#f2620a" stroke-width="2"/></svg>'
  };
  /* los mismos logos en línea blanca (fase «se vuelve dibujo», como el libro del pin) */
  const LINE={
    ig:`<svg viewBox="0 0 40 40" ${S}><rect x="8" y="8" width="24" height="24" rx="7"/><circle cx="20" cy="20" r="5.6"/><circle cx="26.6" cy="13.4" r=".9"/></svg>`,
    fb:`<svg viewBox="0 0 40 40" ${S}><path d="M22.6 33V21.6h3.6l.6-4.2h-4.2v-2.8c0-1.2.4-2 2.1-2h2.2V8.8c-.4 0-1.7-.2-3.2-.2-3.2 0-5.3 1.9-5.3 5.5v3.3h-3.6v4.2h3.6V33z"/></svg>`,
    li:`<svg viewBox="0 0 40 40" ${S}><rect x="7" y="7" width="26" height="26" rx="6"/><path d="M14 18v9M14 13.6v.2M19 27v-9M19 21.5c0-2.3 1.6-3.7 3.6-3.7S26 19 26 21.5V27"/></svg>`,
    tt:`<svg viewBox="0 0 40 40" ${S}><path d="M22.5 8.5v15.7a4.6 4.6 0 1 1-4.6-4.6M22.5 8.5c.5 3.3 2.7 5.5 6 5.8"/></svg>`,
    yt:`<svg viewBox="0 0 40 40" ${S}><rect x="6" y="11" width="28" height="18" rx="6"/><path d="M17.5 15.5v9l7.5-4.5z"/></svg>`,
    web:`<svg viewBox="0 0 40 40" ${S}><circle cx="18" cy="18" r="9.5"/><path d="M8.5 18h19M18 8.5c3 3 3 16 0 19M18 8.5c-3 3-3 16 0 19M25 25l7 7"/></svg>`,
    news:`<svg viewBox="0 0 40 40" ${S}><rect x="8" y="10" width="24" height="20" rx="3"/><path d="M12 16h16M12 20.5h16M12 25h9"/></svg>`,
    chatgpt:`<svg viewBox="0 0 40 40" ${S}><ellipse cx="20" cy="20" rx="12" ry="5.5"/><ellipse cx="20" cy="20" rx="12" ry="5.5" transform="rotate(60 20 20)"/><ellipse cx="20" cy="20" rx="12" ry="5.5" transform="rotate(120 20 20)"/></svg>`,
    claude:`<svg viewBox="0 0 40 40" ${S}><path d="M20 7v26M7 20h26M10.8 10.8l18.4 18.4M29.2 10.8 10.8 29.2"/></svg>`,
    gemini:`<svg viewBox="0 0 40 40" ${S}><path d="M20 6c1.2 7.4 6.6 12.8 14 14-7.4 1.2-12.8 6.6-14 14-1.2-7.4-6.6-12.8-14-14 7.4-1.2 12.8-6.6 14-14z"/></svg>`,
    perplexity:`<svg viewBox="0 0 40 40" ${S}><path d="M20 6v28M9 12l11 8 11-8M9 12v15l11 7 11-7V12M9 20h22"/></svg>`
  };
  const CSS=`
  .bs-ov{position:fixed;inset:0;z-index:100001;display:grid;place-items:center;background:color-mix(in srgb,var(--canvas) 86%,transparent);animation:bsIn .35s ease}
  .bs-ov.out{animation:bsOut .35s ease both}
  @keyframes bsIn{from{opacity:0}to{opacity:1}}@keyframes bsOut{to{opacity:0}}
  .bs-card{width:min(560px,92vw);padding:10px 10px 22px;border-radius:18px;border:1px solid var(--line);background:var(--panel);box-shadow:0 24px 60px rgba(20,16,40,.18);text-align:center;animation:bsUp .5s cubic-bezier(.2,.9,.3,1.2)}
  @keyframes bsUp{from{transform:translateY(24px) scale(.97);opacity:0;filter:blur(6px)}to{transform:none;opacity:1;filter:none}}
  .bs-stage{position:relative;height:310px;width:100%;margin:0 auto 18px;border-radius:12px;overflow:hidden}
  .bs-t{font:600 17px/1.3 var(--display);letter-spacing:-.01em;color:var(--fg);margin:2px 0 4px}
  .bs-s{color:var(--muted);font-size:13px;min-height:20px;transition:opacity .3s}
  .bs-bar{height:2px;border-radius:2px;background:var(--line);margin:16px auto 0;width:56%;overflow:hidden}.bs-bar i{display:block;height:100%;width:0;border-radius:9px;background:var(--fg);transition:width .3s linear}
  /* ojo (pin 1) */
  .bs-stage.eye{background:#f6f7fa}
  .bs-stage.eye svg.bs-eyesvg{position:absolute;left:50%;top:50%;width:min(470px,96%);transform:translate(-50%,-52%)}
  .bs-eyesvg text{font:600 11px var(--body,system-ui);fill:#fff}
  /* figuras de vidrio (pin 2) */
  .bs-stage.glass{background:radial-gradient(120% 75% at 50% -12%,#7a72d6 0,#4b4790 30%,#2a2848 62%,#17161d 100%)}
  .bs-fig{position:absolute;left:0;top:0;width:0;height:0;will-change:transform,opacity}
  .bs-fig .hd,.bs-fig .bd{position:absolute;border-radius:50%}
  .bs-fig .hd{width:var(--h);height:var(--h);left:calc(var(--h)/-2);top:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.04) 55%,rgba(255,255,255,.28) 100%);box-shadow:0 0 0 1.5px rgba(255,255,255,.55),0 0 18px rgba(200,195,255,.35),inset 0 0 14px rgba(255,255,255,.25)}
  .bs-fig .bd{width:var(--b);height:var(--b);left:calc(var(--b)/-2);top:calc(var(--h) + var(--h)*.08);background:radial-gradient(circle at 50% 0%,rgba(255,255,255,.34) 0,rgba(255,255,255,.1) 22%,rgba(20,19,28,.55) 52%,rgba(16,15,22,.9) 80%);box-shadow:inset 0 2px 14px rgba(255,255,255,.22)}
  .bs-face{position:absolute;inset:0;opacity:0}
  .bs-face i{position:absolute;display:block}
  .bs-face .ey{width:12%;height:12%;border-radius:50%;background:#fff;top:38%;box-shadow:0 0 8px #fff}
  .bs-face .ey.l{left:24%}.bs-face .ey.r{right:24%}
  .bs-face .bw{width:18%;height:10%;top:26%;border-top:2px solid rgba(255,255,255,.9);border-radius:50%}
  .bs-face .bw.l{left:20%}.bs-face .bw.r{right:20%}
  .bs-face .mo{left:38%;width:24%;height:13%;top:58%;border-bottom:2.5px solid #fff;border-radius:50%}
  .bs-glow{position:absolute;left:50%;width:120px;height:120px;margin-left:-60px;border-radius:50%;background:radial-gradient(circle,rgba(184,166,255,.75),rgba(140,120,255,.25) 45%,transparent 70%);opacity:0;pointer-events:none}
  .bs-ic{position:absolute;left:0;top:0;width:58px;height:58px;margin:-29px 0 0 -29px;will-change:transform,opacity}
  .bs-ic .so,.bs-ic .ln{position:absolute;inset:0}
  .bs-ic .so svg{width:100%;height:100%;border-radius:15px;box-shadow:0 0 22px rgba(255,255,255,.35)}
  .bs-ic .ln{color:#fff;opacity:0;filter:drop-shadow(0 0 6px rgba(255,255,255,.55))}
  .bs-ic .ln svg{width:100%;height:100%}.bs-ic .ln svg *{stroke-dasharray:130;stroke-dashoffset:calc(130px*(1 - var(--d,1)))}
  .bs-stage.glass::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.10;mix-blend-mode:overlay;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
  .bs-ic.in .ln{color:#c4b5ff;filter:drop-shadow(0 0 8px rgba(170,150,255,.9))}
  .bs-cnt{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);font:700 13px var(--body,system-ui);color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(6px);padding:6px 13px;border-radius:99px;white-space:nowrap;opacity:0;transition:opacity .4s}
  @media (prefers-reduced-motion:reduce){.bs-ov *{animation-duration:.01ms!important;animation-iteration-count:1!important}}
  `;
  let css=false, uid=0;
  const steps={eye:["Leyendo la pieza…","Buscando titular, imagen, logo y botón…","Calculando dónde mira la gente primero…","Armando el mapa de calor…"],
               listen:["Buscando en Instagram y Facebook…","Revisando LinkedIn, TikTok y YouTube…","Leyendo noticias y la web…","Separando lo que dicen de ti y de tu competencia…"],
               ai:["Preguntando a ChatGPT…","Preguntando a Claude…","Preguntando a Gemini y Perplexity…","Comparando con tu competencia…"]};
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,t)=>a+(b-a)*t, cl=v=>Math.max(0,Math.min(1,v));

  /* ---------- ojo ---------- */
  function eyeStage(){
    const u="bs"+(++uid), A="M24 120 Q200 -14 376 120 Q200 254 24 120 Z";
    const rows=[["34%","titular"],["28%","rostro"],["12%","logo"],["9%","botón"],["41%","imagen"],["0,4 s","1.ª mirada"],["6%","texto"],["18%","espacio"],["2.º","producto"],["1,2 s","atención"],["73","puntaje"],["3.º","logo"],["88%","contraste"],["5%","bordes"]];
    let r=""; for(let k=0;k<2;k++) rows.forEach((x,i)=>{const y=(k*rows.length+i)*19; r+=`<line x1="-70" x2="70" y1="${y+6}" y2="${y+6}" stroke="#5f8fd6" stroke-opacity=".45" stroke-width=".8"/><text x="-14" y="${y}" text-anchor="end">${x[0]}</text><text x="52" y="${y}" text-anchor="end">${x[1]}</text>`});
    return `<svg class="bs-eyesvg" viewBox="0 0 400 270" aria-hidden="true"><defs>
      <clipPath id="${u}a"><path d="${A}"/></clipPath><clipPath id="${u}i"><circle r="60"/></clipPath>
      <radialGradient id="${u}g" cx="35%" cy="30%" r="85%"><stop offset="0" stop-color="#132a44"/><stop offset=".55" stop-color="#1c3a58"/><stop offset="1" stop-color="#4d6b86"/></radialGradient>
      <radialGradient id="${u}e"><stop offset=".72" stop-color="#0b1a2b" stop-opacity="0"/><stop offset="1" stop-color="#0b1a2b" stop-opacity=".75"/></radialGradient><filter id="${u}b" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <ellipse class="sh" cx="200" cy="236" rx="150" ry="11" fill="#b9c0cc" opacity=".55" filter="url(#${u}b)"/>
      <g class="lid" style="transform-origin:200px 120px">
        <path d="${A}" fill="#f3f3f4"/>
        <g clip-path="url(#${u}a)"><g class="iris" transform="translate(200 120)">
          <circle r="60" fill="url(#${u}g)"/><circle r="60" fill="url(#${u}e)"/>
          <g clip-path="url(#${u}i)"><g class="rows">${r}</g><line x1="-6" x2="-6" y1="-70" y2="70" stroke="#5f8fd6" stroke-opacity=".5"/><line x1="58" x2="58" y1="-70" y2="70" stroke="#5f8fd6" stroke-opacity=".5"/></g>
          <circle class="pu" r="24" fill="#000"/>
          <circle class="hl" cx="-17" cy="-15" r="5.5" fill="#fff"/>
          <path d="M6 -16 Q36 -26 60 -22 L60 -8 Q34 -12 10 -6 Z" fill="#fff" opacity=".26"/><path d="M14 0 Q38 -4 60 -1 L60 6 Q36 5 15 6 Z" fill="#fff" opacity=".2"/>
          <circle r="60" fill="none" stroke="#f3bd4a" stroke-width="4"/>
        </g></g>
        <path class="o0" d="${A}" pathLength="100" fill="none" stroke="#f3bd4a" stroke-width="3.6" stroke-linejoin="round"/>
        <path class="o1" d="${A}" pathLength="100" fill="none" stroke="#1d2c3c" stroke-width="3.6" stroke-dasharray="0 6 9 17 7 27 8 26"/>
        <path class="o2" d="${A}" pathLength="100" fill="none" stroke="#4aa5ef" stroke-width="3.6" stroke-dasharray="0 15 3 21 8 9 4 18 6 16"/>
      </g></svg>`;
  }
  function eyeRun(ov,ms,t0){
    const iris=ov.querySelector(".iris"), rowsG=ov.querySelector(".rows"), pu=ov.querySelector(".pu"), hl=ov.querySelector(".hl"), lid=ov.querySelector(".lid"), o1=ov.querySelector(".o1"), o2=ov.querySelector(".o2"), sh=ov.querySelector(".sh");
    const T=[[0,0],[-78,6],[-34,-40],[74,10],[18,-30],[-60,24],[0,0]]; const seg=(ms-500)/T.length;
    const loop=now=>{ if(!ov.isConnected)return; const e=now-t0;
      const i=Math.min(T.length-1,Math.floor(e/seg)), p=e/seg-i, a=T[Math.max(0,i)], b=T[Math.min(T.length-1,i+1)], m=1-Math.pow(1-cl(p*seg/240),3);
      const jx=Math.sin(e/97)*.6+Math.sin(e/211)*.5, jy=Math.cos(e/131)*.5, x=lerp(a[0],b[0],m)+jx, y=lerp(a[1],b[1],m)+jy, z=1+.06*Math.sin(e/900);
      iris.setAttribute("transform",`translate(${200+x} ${120+y}) scale(${z})`);
      pu.setAttribute("cx",x*.08); pu.setAttribute("cy",y*.08); pu.setAttribute("r",24+3*Math.sin(e/500)); hl.setAttribute("cx",-17+x*.06);
      rowsG.setAttribute("transform",`translate(0 ${-130-(e*.045)%(14*19)})`);
      o1.style.strokeDashoffset=-(e*.006); o2.style.strokeDashoffset=(e*.004);
      sh.setAttribute("rx",150-Math.abs(x)*.25);
      /* parpadeo a la mitad y al final */
      const bl=t=>{const d=Math.abs(e-t);return d<140?1-d/140:0}; const end=e>ms-420?cl((e-(ms-420))/180):0;
      lid.style.transform=`scaleY(${Math.max(.04,1-Math.max(bl(ms*.48),end)*.96)})`;
      requestAnimationFrame(loop) }; requestAnimationFrame(loop);
  }

  /* ---------- figuras de vidrio ---------- */
  function fig(h,b,face){ return `<div class="bs-fig" style="--h:${h}px;--b:${b}px"><div class="bd"></div><div class="hd">${face?'<div class="bs-face"><i class="bw l"></i><i class="bw r"></i><i class="ey l"></i><i class="ey r"></i><i class="mo"></i></div>':""}</div></div>`; }
  function glassStage(kind){
    const keys=kind==="ai"?["chatgpt","claude","gemini","perplexity","web"]:["ig","fb","web","tt","li","yt","news"];
    const E=window.BL_ENG||{};
    const ics=keys.map(k=>`<div class="bs-ic" data-k="${k}"><div class="so">${LOGO[k]||(E[k]&&E[k].s)||LOGO.web}</div><div class="ln">${LINE[k]||LINE.web}</div></div>`).join("");
    let crowd=""; for(let i=0;i<6;i++) crowd+=fig(46,104,false).replace('class="bs-fig"','class="bs-fig cr"');
    return crowd+`<div class="bs-glow"></div>`+fig(96,232,true).replace('class="bs-fig"','class="bs-fig hero"')+ics+`<span class="bs-cnt">${kind==="ai"?"0 respuestas leídas":"0 menciones"}</span>`;
  }
  function glassRun(ov,st,ms,t0,kind){
    const W=()=>st.clientWidth, H=()=>st.clientHeight;
    const cr=[...ov.querySelectorAll(".bs-fig.cr")], hero=ov.querySelector(".bs-fig.hero"), face=hero.querySelector(".bs-face"), eyes=[...face.querySelectorAll(".ey")];
    const ics=[...ov.querySelectorAll(".bs-ic")], glow=ov.querySelector(".bs-glow"), cnt=ov.querySelector(".bs-cnt");
    const P1=Math.min(1100,ms*.22), P2=P1+Math.min(650,ms*.13), per=(ms-P2-250)/ics.length; let n=0, last=-1;
    const loop=now=>{ if(!ov.isConnected)return; const e=now-t0, w=W(), h=H();
      /* 1. el público aparece */
      cr.forEach((el,i)=>{ const c=i%3, r=Math.floor(i/3), x=w/2+(c-1)*Math.min(150,w*.29), y=h*.2+r*86;
        const a=cl((e-i*90)/420), out=cl((e-P1)/420); const s=.82+.18*ease(a);
        el.style.opacity=(ease(a)*(1-out)).toFixed(3); el.style.transform=`translate(${x}px,${y+(1-a)*14}px) scale(${s*(1-out*.25)})`; el.style.filter=out?`blur(${out*4}px)`:""; });
      /* 2. una figura pasa al frente y toma cara */
      const hp=ease(cl((e-P1)/(P2-P1))), sway=Math.sin(e/1300)*12;
      hero.style.opacity=hp.toFixed(3); hero.style.transform=`translate(${w/2+sway}px,${lerp(h*.32,h*.1,hp)}px) scale(${lerp(.5,1,hp)})`;
      face.style.opacity=cl((e-P2+150)/350).toFixed(3);
      const blink=(e%2600)>2480?.12:1;
      /* 3. los logos llegan y entran al pecho */
      const k=Math.floor((e-P2)/per), q=(e-P2)/per-k; let look=0;
      ics.forEach((el,i)=>{
        if(i!==k||e<P2){ el.style.opacity=0; return }
        const side=i%2?-1:1, sx=w/2+side*(w/2+40), sy=h*.34, mx=w/2+side*Math.min(150,w*.3), my=h*.34, ex=w/2+sway, ey=h*.1+96+64;
        const a=ease(cl(q/.4)), b=ease(cl((q-.36)/.26)), c=ease(cl((q-.62)/.3));
        const x=c?lerp(mx,ex,c):lerp(sx,mx,a), y=c?lerp(my,ey,c):lerp(sy,my,a), sc=c?lerp(1,.55,c):1;
        el.style.opacity=(q>.92?1-(q-.92)/.08:1).toFixed(3); el.style.transform=`translate(${x}px,${y}px) scale(${sc}) rotate(${(1-a)*side*-14}deg)`;
        el.querySelector(".so").style.opacity=(1-b).toFixed(3); el.querySelector(".ln").style.opacity=b.toFixed(3); el.style.setProperty("--d",b.toFixed(3)); el.classList.toggle("in",c>.15);
        look=(x-ex)/w;
        if(c>.9&&last!==i){ last=i; n+=kind==="ai"?3+Math.floor(Math.random()*4):18+Math.floor(Math.random()*40); cnt.textContent=n+(kind==="ai"?" respuestas leídas":" menciones") }
        glow.style.top=(ey-60)+"px"; glow.style.left=ex+"px"; glow.style.opacity=(c>.4?Math.sin(cl((q-.75)/.25)*Math.PI)*.95:0).toFixed(3);
      });
      eyes.forEach(ey=>{ey.style.transform=`translateX(${look*22}px) scaleY(${blink})`});
      cnt.style.opacity=e>P2?1:0;
      requestAnimationFrame(loop) }; requestAnimationFrame(loop);
  }

  window.blScan=function(kind,ms){
    if(!css){document.head.insertAdjacentHTML("beforeend",`<style id="bs-css">${CSS}</style>`);css=true}
    kind=kind==="eye"||kind==="ai"?kind:"listen";
    ms=ms||(kind==="eye"?4200:5200); const ov=document.createElement("div"); ov.className="bs-ov"; ov.setAttribute("role","status");
    const title=kind==="eye"?"Midiendo dónde mira la gente":kind==="ai"?"Midiendo tu visibilidad en IA":"Escuchando lo que dicen de tu marca";
    const list=steps[kind];
    ov.innerHTML=`<div class="bs-card"><div class="bs-stage ${kind==="eye"?"eye":"glass"}">${kind==="eye"?eyeStage():glassStage(kind)}</div><p class="bs-t">${title}</p><p class="bs-s">${list[0]}</p><div class="bs-bar"><i></i></div></div>`;
    document.body.appendChild(ov);
    const st=ov.querySelector(".bs-stage"), sub=ov.querySelector(".bs-s"), bar=ov.querySelector(".bs-bar i");
    const t0=performance.now(); let raf, k=0;
    if(kind==="eye") eyeRun(ov,ms,t0); else glassRun(ov,st,ms,t0,kind);
    const tick=now=>{ const p=Math.min(1,(now-t0)/ms); bar.style.width=(p*100)+"%"; const i=Math.min(list.length-1,Math.floor(p*list.length)); if(i!==k){k=i;sub.style.opacity=0;setTimeout(()=>{sub.textContent=list[i];sub.style.opacity=1},200)} if(p<1)raf=requestAnimationFrame(tick) };
    raf=requestAnimationFrame(tick);
    return new Promise(res=>setTimeout(()=>{ ov.classList.add("out"); setTimeout(()=>{cancelAnimationFrame(raf);ov.remove();res()},350) },ms));
  };
  /* envolver las acciones que analizan: la animación corre mientras trabaja (mínimo unos segundos) */
  const wrap=(name,kind)=>{ if(typeof A!=="object"||typeof A[name]!=="function"||A[name].__bs)return; const orig=A[name];
    const f=async(b,e)=>{ const anim=blScan(kind); let r; try{ r=orig(b,e) }catch(err){} await Promise.allSettled([anim,Promise.resolve(r)]) };
    f.__bs=true; A[name]=f; };
  const all=()=>{wrap("miradaRun","eye"); wrap("escRun","listen"); wrap("geoClaude","ai")}; all(); setTimeout(all,0); addEventListener("load",all);
  window.BLHomeScan=kind=>blScan(kind,kind==="eye"?3600:4600);
})();

/* Oficina: la de Lu (oficina.html, su plano isométrico y sus muñecos), no una hecha por nosotros.
   El menú «Oficina de agentes» abre esa oficina a pantalla completa; al cerrarla vuelve a donde estabas. */
(function(){
  let lastV="home";
  if(typeof render==="function"){ const r0=render; render=function(){ try{ if(S.view&&S.view!=="office"&&S.view!=="agents")lastV=S.view }catch(e){} return r0.apply(this,arguments) } }
  window.blOfficeOpen=function(){ try{ if(typeof A==="object"&&A.officeOpen)A.officeOpen() }catch(e){} };
  if(typeof viewOffice==="function"){ const v0=viewOffice; viewOffice=function(c){
    if(typeof officeOn==="function"&&officeOn(c)) setTimeout(()=>{ if((S.view==="office"||S.view==="agents")&&!document.documentElement.classList.contains("of-open")){ S.view=lastV||"home"; try{history.replaceState({bl:S.view},"","#"+S.view)}catch(e){} openOffice() } },0);
    return v0(c) } }
})();
