/* Brandloop · Brand book (revisión de Lu, 21 dic 2026: «marca debería ser tipo un brand book»).
   Una sola página que se lee como el manual de la marca, capítulo por capítulo, con lo que Brandloop ya sabe de ella:
   esencia y tono (Brújula), logo, colores, letras, audiencia, aplicaciones, productos y página web.
   No inventa nada: cada capítulo sale de los datos de la marca y se esconde si la marca no los tiene
   (por ejemplo, sin página web no aparece ese capítulo). Las pantallas de detalle (Brújula, Perfil, Identidad,
   Historias por producto, Página web) siguen igual; cada capítulo lleva a la suya.
   Usa las piezas de vistas/marca.js (mbK, mbLogo, mbSwatches, mbVariants…). Carga antes de vistas/menu.js. */
(function(){
"use strict";
if(typeof mbK!=="function"||typeof GROUPS_ALL==="undefined")return;

/* la opción «Brand book» va primero en Marca: al tocar Marca se abre el libro */
try{const g=GROUPS_ALL.find(x=>x[3].some(it=>it[0]==="compass"||it[0]==="brand"));if(g&&!g[3].some(it=>it[0]==="book"))g[3].unshift(["book","Brand book"])}catch(e){}

const L=x=>Array.isArray(x)?x:[];
const yr=()=>new Date().getFullYear();
const hostOf=u=>String(u||"").replace(/^https?:\/\//,"").replace(/\/.*$/,"");

function chapters(c){
  const m=mbCpModel(c,S.compass);const P=L(S.prodstories&&S.prodstories.products);const a=S.webaudit;
  const hasBook=typeof BOOKS!=="undefined"&&!!(BOOKS[c.id]||c.book);
  return [
    ["esencia","Esencia","Para qué existe y qué promete",!!(m.purpose||m.vision||m.values.length),"compass","Brújula de marca"],
    ["voz","Personalidad y tono","Cómo es y cómo habla",!!(m.archetype||m.words.length||m.tone.words.length||m.tone.examples.length||L(c.dos).length||L(c.donts).length),"compass","Brújula de marca"],
    ["logo","Logo","Versiones y cómo usarlo",true,"identity","Identidad visual"],
    ["color","Color","La paleta y cuánto se usa cada color",true,"identity","Identidad visual"],
    ["letras","Tipografía","Las letras de títulos y textos",true,"identity","Identidad visual"],
    ["audiencia","Audiencia","A quién le habla",m.audience.length>0,"audience","Audiencia"],
    ["aplicaciones","Aplicaciones","La marca puesta en piezas",true,"identity","Identidad visual"],
    ["productos","Productos","La historia de cada producto",P.length>0,"prodstory","Historias por producto"],
    ["web","Página web","Lo que dice su página hoy",!!(c.website||(a&&a.summary)),"web","Página web"],
    ["oficial","Brand book oficial","El manual que entregó la marca",hasBook,null,""]
  ].filter(x=>x[3]);
}

function head(n,ch){return `<header class="bbk-chh"><span class="bbk-n">${String(n).padStart(2,"0")}</span><div><h2>${esc(ch[1])}</h2><p>${esc(ch[2])}</p></div>${ch[4]?`<button class="bbk-go" data-act="view" data-v="${ch[4]}">Abrir ${esc(ch[5])} ${mbI("arrow",14)}</button>`:""}</header>`}

function chEsencia(c,k,m){
  return `<div class="bbk-ess"><div class="bbk-quote"><span class="bbk-lb">Para qué existimos</span><blockquote style="font-family:${k.DF}">${esc(m.purpose||c.tagline||"")}</blockquote></div>
   <dl class="bbk-dl">${m.promise&&m.promise!==m.purpose?`<div><dt>Promesa</dt><dd>${esc(m.promise)}</dd></div>`:""}${m.vision?`<div><dt>Visión</dt><dd>${esc(m.vision)}</dd></div>`:""}${m.diff&&m.diff.line?`<div><dt>Diferencia</dt><dd>${esc(m.diff.line)}</dd></div>`:""}</dl>
   ${m.values.length?`<div class="bbk-vals" style="grid-template-columns:repeat(${Math.min(m.values.length,6)===4?2:Math.min(m.values.length,3)},minmax(0,1fr))">${m.values.slice(0,6).map((v,i)=>`<div class="bbk-val"><span>${String(i+1).padStart(2,"0")}</span><b style="font-family:${k.DF}">${esc(v.name||"")}</b>${v.desc?`<p>${esc(v.desc)}</p>`:""}</div>`).join("")}</div>`:""}</div>`}

function chVoz(c,k,m){
  const ex=m.tone.examples.filter(x=>x&&(x.yes||x.no)).slice(0,4);
  const words=[...new Set([...m.words,...m.tone.words].filter(Boolean))].slice(0,8);
  return `<div class="bbk-voz">${m.archetype?`<div class="bbk-arch"><span class="bbk-lb">Arquetipo</span><b style="font-family:${k.DF}">${esc(m.archetype.name||"")}</b>${m.archetype.desc||m.archetype.line?`<p>${esc(m.archetype.desc||m.archetype.line)}</p>`:""}</div>`:""}
   ${words.length?`<div class="bbk-words"><span class="bbk-lb">Así suena</span><div>${words.map(w=>`<span>${esc(w)}</span>`).join("")}</div></div>`:""}
   ${ex.length?`<div class="bbk-ex"><div class="bbk-exh"><span>Decimos</span><span>No decimos</span></div>${ex.map(x=>`<div class="bbk-exr"><p class="y">${esc(x.yes||"")}</p><p class="n">${esc(x.no||"")}</p></div>`).join("")}</div>`:""}
   ${mbDoDont(c)}</div>`}

function chAudiencia(c,k,m){
  return `<div class="bbk-aud">${m.audience.slice(0,3).map(p=>`<article class="bbk-per"><div class="bbk-perh">${typeof mbAvatar==="function"?mbAvatar(0,k,p.name,p.name,48):""}<div><b>${esc(p.name||"")}</b><span>${esc(p.role||"")}</span></div></div>
    ${p.quote?`<p class="bbk-pq" style="font-family:${k.DF}">“${esc(p.quote)}”</p>`:""}
    ${L(p.wants).length?`<div class="bbk-pl"><span>Busca</span><p>${esc(L(p.wants).slice(0,3).join(" · "))}</p></div>`:""}
    ${L(p.pains).length?`<div class="bbk-pl"><span>Le preocupa</span><p>${esc(L(p.pains).slice(0,3).join(" · "))}</p></div>`:""}</article>`).join("")}</div>`}

function chApps(c,k,m){
  const head0=m.promise||c.tagline||c.name;
  return `<div class="bbk-apps"><div class="bbk-app"><div class="bbk-appst" style="background:${k.L}">${mbCard(c,k)}</div><span>Tarjeta de presentación · pasa el cursor para ver el reverso</span></div>
   <div class="bbk-app"><div class="bbk-appst" style="background:${k.L}"><div class="bbk-post">${mbPost(c,k,head0,c.industry||"",c.website?hostOf(c.website):"Conoce más","color")}</div></div><span>Post para redes con los colores de la marca</span></div></div>`}

function chProductos(c,k){
  const P=L(S.prodstories&&S.prodstories.products);const TI={now:["Se pauta","ok"],content:["Va en contenido","info"],no:["No se pauta","mu"]};
  return `<div class="bbk-prods"${Math.min(P.length,6)===4?' style="grid-template-columns:repeat(2,minmax(0,1fr))"':""}>${P.slice(0,6).map(p=>{const t=TI[p.tier]||null;const a=typeof mbArc==="function"?mbArc(p):{};const msg=p.message||(a.solution&&a.solution.t)||"";
    return `<button class="bbk-prod" data-act="bkProd" data-v="${esc(p.name||"")}"><span class="bbk-prodn" style="font-family:${k.DF}">${esc(p.name||"")}</span>${msg?`<p>${esc(msg)}</p>`:""}${t?`<span class="bbk-tag ${t[1]}">${t[0]}</span>`:""}</button>`}).join("")}</div>
   ${P.length>6?`<p class="hint" style="margin-top:10px">Y ${P.length-6} productos más en Historias por producto.</p>`:""}`}

function chWeb(c,k){
  const a=S.webaudit;const sc=a&&a.score!=null?Number(a.score):null;
  return `<div class="bbk-web"><div class="bbk-webl"><span class="bbk-lb">Página</span>${c.website?`<a href="${esc(c.website)}" target="_blank" rel="noopener" style="font-family:${k.DF}">${esc(hostOf(c.website))}</a>`:`<b>Sin página registrada</b>`}
    ${a&&a.summary?`<p>${esc(a.summary)}</p>`:`<p>Aún no se ha analizado. Brandloop la revisa desde «Página web».</p>`}${a&&a.updatedAt?`<p class="hint">Revisada ${esc(fmtTs(a.updatedAt))}</p>`:""}</div>
   ${sc!=null?`<div class="bbk-webs">${mbRing(sc,120,10,mbScoreC(sc),"")}<span><b>${sc}</b>/100</span><small>Puntaje de la página</small></div>`:""}</div>`}

function chapterHTML(c,k,m,ch,n){
  const id=ch[0];let body="";
  if(id==="esencia")body=chEsencia(c,k,m);
  else if(id==="voz")body=chVoz(c,k,m);
  else if(id==="logo")body=mbVariants(c,k,true)+`<h3 class="bbk-h3">Cómo usarlo</h3>`+mbRulesVis(c,k);
  else if(id==="color")body=mbSwatches(c,k,150);
  else if(id==="letras")body=mbTypeSpec(c,k,true);
  else if(id==="audiencia")body=chAudiencia(c,k,m);
  else if(id==="aplicaciones")body=chApps(c,k,m);
  else if(id==="productos")body=chProductos(c,k);
  else if(id==="web")body=chWeb(c,k);
  else if(id==="oficial")body=bookPanel(c);
  return `<section class="bbk-ch" id="bbk-${id}" aria-labelledby="bbk-${id}-t">${head(n,ch).replace("<h2>",`<h2 id="bbk-${id}-t">`)}<div class="bbk-body">${body}</div></section>`}

function viewBook(c){
  const k=mbK(c);const m=mbCpModel(c,S.compass);const chs=chapters(c);
  const loading=!S.compass&&!S.compassSeen;
  const pal=brandPal(c).slice(0,6);
  const f=c.fonts||{};
  return `<div class="bk mb" style="${mbVars(k)};--bkD:${k.D};--bkP:${k.P};--bkL:${k.L};--bkA:${k.A}">
   <section class="bbk-cover">
    <div class="bbk-cl"><span class="bbk-kick">Brand book · ${yr()}</span>
     <div class="bbk-logo">${mbLogo(c,"h","dark",c.id==="brandloop"?40:52)}</div>
     <h1 style="font-family:${k.DF}">${esc(c.tagline||m.promise||m.purpose||c.name)}</h1>
     ${m.summary||c.industry?`<p>${esc(m.summary||c.industry)}</p>`:""}
     <div class="bbk-cmeta"><div class="bbk-dots">${pal.map(p=>`<i style="background:${esc(p.hex)}" title="${esc(p.name||p.hex)}"></i>`).join("")}</div>${f.display||f.body?`<span>${esc([f.display,f.body].filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i).join(" y "))}</span>`:""}</div>
     <div class="bbk-cact"><button class="btn sm bbk-pr" data-act="bkPrint">${ic("export")} Descargar en PDF</button>${loading?`<span class="bbk-load">${loopSvg()} Leyendo la marca…</span>`:""}</div></div>
    <nav class="bbk-idx" aria-label="Capítulos del brand book">${chs.map((ch,i)=>`<button data-act="bkGo" data-v="${ch[0]}"><span>${String(i+1).padStart(2,"0")}</span><b>${esc(ch[1])}</b><em>${esc(ch[2])}</em></button>`).join("")}</nav>
   </section>
   <nav class="bbk-tabs" aria-label="Ir a un capítulo">${chs.map((ch,i)=>`<button data-act="bkGo" data-v="${ch[0]}">${String(i+1).padStart(2,"0")} ${esc(ch[1])}</button>`).join("")}</nav>
   ${chs.map((ch,i)=>chapterHTML(c,k,m,ch,i+1)).join("")}
   <p class="hint bbk-foot">Este brand book se arma solo con lo que Brandloop sabe de ${esc(c.name)}. Cuando cambia la brújula, la paleta, los productos o la página web, el libro cambia con ellos.</p>
  </div>`}
window.viewBook=viewBook;

/* ruta: «book» no existe en el index; se atiende antes de caer en el Inicio */
if(typeof viewHome==="function"){const _home=viewHome;viewHome=function(c){if(S.view==="book")return viewBook(c);return _home.apply(this,arguments)}}

Object.assign(A,{
  bkGo:b=>{const el=document.getElementById("bbk-"+b.dataset.v);if(el)el.scrollIntoView({behavior:"smooth",block:"start"})},
  bkProd:b=>{S.spSel=b.dataset.v;S.view="prodstory";render()},
  bkPrint:()=>{try{document.body.classList.add("bbk-printing");setTimeout(()=>{try{window.print()}catch(e){}setTimeout(()=>document.body.classList.remove("bbk-printing"),800)},60);toast("En la ventana de imprimir, elige «Guardar como PDF».")}catch(e){toast("Esta vista no deja imprimir.")}}
});

(function(){if(document.getElementById("bbk-css"))return;const st=document.createElement("style");st.id="bbk-css";st.textContent=`
.bk{gap:22px}
.bbk-cover{position:relative;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(260px,.75fr);gap:36px;padding:44px 44px 40px;border-radius:28px;background:radial-gradient(120% 140% at 100% 0%,color-mix(in srgb,var(--bkP) 38%,transparent) 0%,transparent 55%),var(--bkD);color:#fff;overflow:hidden;isolation:isolate}
.bbk-cover:after{content:"";position:absolute;inset:auto -10% -40% 40%;height:70%;background:radial-gradient(closest-side,color-mix(in srgb,var(--bkA) 30%,transparent),transparent);z-index:-1;filter:blur(10px)}
.bbk-cl{display:flex;flex-direction:column;gap:18px;min-width:0}
.bbk-kick{font:600 12.5px/1 var(--body);letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.62)}
.bbk-logo .mb-lg{--h:52px}
.bbk-cover h1{font-size:clamp(30px,3.4vw,48px);line-height:1.06;letter-spacing:-.02em;font-weight:700;margin:0;max-width:20ch;color:#fff}
.bbk-cover p{margin:0;max-width:58ch;color:rgba(255,255,255,.74);font-size:15.5px;line-height:1.55}
.bbk-cmeta{display:flex;align-items:center;gap:16px;flex-wrap:wrap;color:rgba(255,255,255,.7);font-size:13px}
.bbk-dots{display:flex}.bbk-dots i{width:26px;height:26px;border-radius:50%;border:2px solid var(--bkD);margin-left:-6px;box-shadow:0 0 0 1px rgba(255,255,255,.18)}.bbk-dots i:first-child{margin-left:0}
.bbk-cact{display:flex;align-items:center;gap:14px;margin-top:4px}
.bbk-pr{background:#fff;color:#111;border-color:#fff}
.bbk-load{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:rgba(255,255,255,.7)}.bbk-load svg{width:20px;height:20px}
.bbk-idx{display:flex;flex-direction:column;border-top:1px solid rgba(255,255,255,.14);align-self:end}
.bbk-idx button{all:unset;cursor:pointer;display:grid;grid-template-columns:34px 1fr;column-gap:10px;padding:11px 4px;border-bottom:1px solid rgba(255,255,255,.1);transition:padding .25s ease,background .25s ease}
.bbk-idx button:hover,.bbk-idx button:focus-visible{padding-left:12px;background:rgba(255,255,255,.04)}
.bbk-idx span{grid-row:span 2;font:600 13px/1.6 var(--body);color:var(--bkA)}
.bbk-idx b{font-weight:600;font-size:14.5px;color:#fff}.bbk-idx em{font-style:normal;font-size:12.5px;color:rgba(255,255,255,.55)}
.bbk-tabs{position:sticky;top:8px;z-index:5;display:flex;gap:6px;overflow-x:auto;padding:6px;border-radius:999px;background:color-mix(in srgb,var(--card) 88%,transparent);backdrop-filter:blur(12px);border:1px solid var(--line);scrollbar-width:none}
.bbk-tabs::-webkit-scrollbar{display:none}
.bbk-tabs button{all:unset;cursor:pointer;white-space:nowrap;font-size:13px;font-weight:600;padding:8px 14px;border-radius:999px;color:var(--muted)}
.bbk-tabs button:hover,.bbk-tabs button:focus-visible{background:var(--inner);color:var(--ink)}
.bbk-ch{display:grid;grid-template-columns:240px minmax(0,1fr);gap:28px;padding:30px;border-radius:24px;background:var(--card);border:1px solid var(--line);scroll-margin-top:72px}
.bbk-chh{display:flex;flex-direction:column;gap:10px;align-self:start;position:sticky;top:76px}
.bbk-n{font:700 44px/1 var(--display);letter-spacing:-.03em;color:var(--bkP)}
.bbk-chh h2{margin:0;font-size:22px;letter-spacing:-.01em}.bbk-chh p{margin:2px 0 0;color:var(--muted);font-size:14px;line-height:1.45}
.bbk-go{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--ink);margin-top:6px;border-bottom:1px solid var(--line);padding-bottom:2px;width:max-content}
.bbk-go:hover{border-color:var(--bkP);color:var(--bkP)}
.bbk-body{min-width:0;display:flex;flex-direction:column;gap:16px}
.bbk-h3{margin:10px 0 0;font-size:15px}
.bbk-lb{display:block;font:600 12px/1.2 var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:8px}
.bbk-quote blockquote{margin:0;font-size:clamp(22px,2.2vw,30px);line-height:1.2;letter-spacing:-.01em;font-weight:600;max-width:32ch}
.bbk-dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin:0}
.bbk-dl div{padding-top:12px;border-top:1px solid var(--line)}.bbk-dl dt{font-size:12.5px;color:var(--muted);margin-bottom:4px}.bbk-dl dd{margin:0;font-size:14.5px;line-height:1.5}
.bbk-vals{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.bbk-val{padding:16px;border-radius:16px;background:var(--inner)}.bbk-val span{font-size:12px;font-weight:700;color:var(--bkP)}.bbk-val b{display:block;font-size:17px;margin:6px 0 4px}.bbk-val p{margin:0;font-size:13.5px;color:var(--muted);line-height:1.45}
.bbk-voz{display:flex;flex-direction:column;gap:18px}
.bbk-arch b{font-size:24px;letter-spacing:-.01em}.bbk-arch p{margin:6px 0 0;color:var(--muted);max-width:60ch}
.bbk-words div{display:flex;flex-wrap:wrap;gap:8px}.bbk-words div span{padding:8px 14px;border-radius:999px;background:color-mix(in srgb,var(--bkP) 12%,transparent);color:var(--ink);font-weight:600;font-size:14px}
.bbk-ex{border:1px solid var(--line);border-radius:16px;overflow:hidden}
.bbk-exh,.bbk-exr{display:grid;grid-template-columns:1fr 1fr}
.bbk-exh span{padding:10px 16px;font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:var(--inner);color:var(--muted)}
.bbk-exr p{margin:0;padding:12px 16px;border-top:1px solid var(--line);font-size:14px;line-height:1.45}.bbk-exr .n{color:var(--muted);text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--bad) 60%,transparent)}
.bbk-aud{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px}
.bbk-per{padding:18px;border-radius:18px;background:var(--inner);display:flex;flex-direction:column;gap:12px}
.bbk-perh{display:flex;align-items:center;gap:12px}.bbk-perh b{display:block}.bbk-perh span{font-size:13px;color:var(--muted)}
.bbk-pq{margin:0;font-size:17px;line-height:1.35}
.bbk-pl span{font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}.bbk-pl p{margin:3px 0 0;font-size:13.5px;line-height:1.45}
.bbk-apps{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
.bbk-app{display:flex;flex-direction:column;gap:8px}.bbk-app>span{font-size:13px;color:var(--muted)}
.bbk-appst{border-radius:18px;padding:28px;display:grid;place-items:center;min-height:300px}
.bbk-post{width:min(100%,260px)}
.bbk-prods{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.bbk-prod{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:8px;padding:18px;border-radius:16px;background:var(--inner);border:1px solid transparent;transition:border-color .2s ease,transform .2s ease}
.bbk-prod:hover,.bbk-prod:focus-visible{border-color:var(--bkP);transform:translateY(-2px)}
.bbk-prodn{font-size:17px;font-weight:700}.bbk-prod p{margin:0;font-size:13.5px;color:var(--muted);line-height:1.45}
.bbk-tag{align-self:flex-start;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--card)}.bbk-tag.ok{color:var(--ok)}.bbk-tag.info{color:var(--bkP)}.bbk-tag.mu{color:var(--muted)}
.bbk-web{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.bbk-webl{flex:1 1 320px;min-width:0}.bbk-webl a{font-size:24px;font-weight:700;color:var(--ink);text-decoration:none;border-bottom:2px solid var(--bkP)}.bbk-webl p{margin:12px 0 0;max-width:62ch;line-height:1.5}
.bbk-webs{position:relative;display:grid;place-items:center;text-align:center}.bbk-webs>span{position:absolute;top:38px;font-size:13px;color:var(--muted)}.bbk-webs>span b{font-size:28px;color:var(--ink)}.bbk-webs small{margin-top:6px;color:var(--muted)}
.bbk .mb-rule .mbx-st .mb-lg{max-width:84%}.bbk .mb-rule.mbx-no .mbx-st>span{max-width:58%}.bbk .mb-rule.mbx-no .mbx-st .mb-lg{max-width:100%}.bbk .mb-rule .mbx-st .mb-lg svg{max-width:100%;height:auto;max-height:var(--h)}
.bbk-foot{text-align:center;margin:4px auto 0;max-width:70ch}
@media (max-width:980px){.bbk-cover{grid-template-columns:1fr;padding:30px}.bbk-ch{grid-template-columns:1fr;padding:22px}.bbk-chh{position:static}}
@media print{body.bbk-printing *{visibility:hidden}body.bbk-printing .bk,body.bbk-printing .bk *{visibility:visible}body.bbk-printing .bk{position:absolute;left:0;top:0;width:100%}
 body.bbk-printing .bbk-tabs,body.bbk-printing .bbk-cact,body.bbk-printing .bbk-go{display:none}
 body.bbk-printing .bbk-ch{break-inside:avoid-page;page-break-inside:avoid;border:0}body.bbk-printing .bbk-chh{position:static}
 body.bbk-printing *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
`;document.head.appendChild(st)})();
})();
