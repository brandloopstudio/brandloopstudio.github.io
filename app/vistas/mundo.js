/* Mundo de oportunidades (Lu, 27 dic: «que el mundo gire y tú también lo puedas mover, para ver las oportunidades en todo el mundo»).
   Es otra forma de ver los mismos eventos de «Gremios y eventos»: no guarda nada. campanas.js le pasa la lista de la marca
   que está abierta con BLMundo.poner(...) y aquí se dibuja el globo (canvas 2D, sin librerías), los puntos y la lista de al lado.
   Datos: data/mundo/fronteras.json y data/mundo/lugares.json (Natural Earth, dominio público). Sin ellos queda la lista por región de campanas.js. */
(function(){
"use strict";
var BASE=((document.currentScript&&document.currentScript.src)||location.href.replace(/[^/]*$/,"vistas/x")).replace(/vistas\/[^/]*$/,"");
var KD={networking:["Networking","#86a3ff"],stand:["Con stand","#ff8a2b"],premiacion:["Premiación","#f5c04a"],negocio:["Negocio","#35cfc4"],gremial:["Gremial","#4bd392"]};
var RAD=Math.PI/180,reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]})};
var nr=function(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[.,'’]/g,"").replace(/\s+/g," ").trim()};
function ico(n){var p={mas:'<path d="M12 5v14M5 12h14"/>',menos:'<path d="M5 12h14"/>',casa:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',pausa:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M8 5.5v13l10-6.5z"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',avion:'<path d="M10.5 13.5 3 11l1.5-1.5 7 .6L16.6 5a1.9 1.9 0 0 1 2.7 2.7l-5.1 5.1.6 7L13.300 21l-2.8-7.500z"/>',ir:'<path d="M9 6l6 6-6 6"/>',atras:'<path d="M15 6l-6 6 6 6"/>'}[n];
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}

/* ---------- lugares: cada evento en su punto real ---------- */
var D=null,cargando=null,PN=null;
function cargar(){if(cargando)return cargando;var V="?v=1";
  cargando=Promise.all(["fronteras","lugares"].map(function(f){return fetch(BASE+"data/mundo/"+f+".json"+V).then(function(r){if(!r.ok)throw new Error(f);return r.json()})})).then(function(r){D=preparar(r[0],r[1]);return D});
  cargando.catch(function(){setTimeout(function(){cargando=null},15000)});return cargando}
function vec(lo,la){var c=Math.cos(la*RAD);return [c*Math.sin(lo*RAD),Math.sin(la*RAD),c*Math.cos(lo*RAD)]}
function preparar(f,l){var arcs=f.arcos.map(function(a){var x=0,y=0,o=new Float32Array(a.length/2*3);for(var i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];var v=vec(x/f.e,y/f.e);o.set(v,i/2*3)}return o});
  var rings={};Object.keys(f.paises).forEach(function(k){rings[k]=f.paises[k].map(function(ids){var P=[];ids.forEach(function(id,j){var a=arcs[id<0?~id:id],n=a.length/3;for(var i=0;i<n;i++){if(j&&i===0)continue;var q=(id<0?n-1-i:i)*3;P.push(a[q],a[q+1],a[q+2])}});return new Float32Array(P)})});
  var n=0,luces=[];Object.keys(l.ciudades).forEach(function(k){l.ciudades[k].forEach(function(c,i){var v=vec(c[1],c[2]);luces.push(v[0],v[1],v[2],i<4?1:0);n++})});
  PN={};Object.keys(l.paises).forEach(function(k){var p=l.paises[k];PN[nr(p[0])]=k;if(p[6])PN[nr(p[6])]=k});
  Object.assign(PN,{"ee uu":"US","eeuu":"US","usa":"US","estados unidos de america":"US","inglaterra":"GB","escocia":"GB","holanda":"NL","corea":"KR","corea del sur":"KR","emiratos":"AE","emiratos arabes unidos":"AE","dubai":"AE","rep dominicana":"DO","republica dominicana":"DO","chequia":"CZ","brasil":"BR"});
  return {geo:{},arcs:arcs,rings:rings,luces:new Float32Array(luces),nl:n,l:l}}
function iso(t){if(!PN||!t)return "";var c=String(t).split(/[\/(;,]| y /);for(var i=0;i<c.length;i++){var k=PN[nr(c[i])];if(k)return k}return ""}
var ALIAS={"cdmx":"ciudad de mexico","df":"ciudad de mexico","new york":"nueva york","washington dc":"washington dc"};
function buscar(k,city){var L=D.l.ciudades[k];if(!L)return null;var raw=String(city||"");var tr=[raw].concat(raw.split(/[,;\/():]| y /)).map(function(s){return nr(s.replace(/\b20\d\d\b/g,"").replace(/^\s*(la|el)\s+(?=antigua)/i,""))}).filter(Boolean);
  for(var i=0;i<tr.length;i++){var q=ALIAS[tr[i]]||tr[i];for(var j=0;j<L.length;j++){var N=L[j][0].split("|");for(var m=0;m<N.length;m++)if(nr(N[m])===q)return {nombre:N[0],lo:L[j][1],la:L[j][2]}}}return null}
var cache={};
/* devuelve {iso,pais,region,nombre,lo,la,aprox} · {linea:true} si es en línea · null si no se sabe dónde */
function lugar(city,country,raw){if(!D)return undefined;var key=[city,country,raw].join("|");if(key in cache)return cache[key];
  var txt=nr([city,raw].join(" "));var k=iso(country),c=null;
  if(k){c=buscar(k,city)||buscar(k,raw)}
  if(!c&&!k&&city&&!/confirm|indicad|publicad|visible/.test(txt)){var ks=Object.keys(D.l.ciudades);for(var i=0;i<ks.length&&!c;i++){c=buscar(ks[i],city);if(c)k=ks[i]}if(!k)k=iso(city)}
  var o;if(!c&&/en linea|virtual|online/.test(txt+" "+nr(country)))o={linea:true};
  else if(!k)o=null;
  else{var p=D.l.paises[k];o=c?{iso:k,pais:p[0],region:p[4],nombre:c.nombre,lo:c.lo,la:c.la,aprox:false}:{iso:k,pais:p[0],region:p[4],nombre:p[0],lo:p[2],la:p[3],aprox:true}}
  return cache[key]=o}

/* ---------- estado y estructura ---------- */
var O=null,el=null,cv,cx,stage,pinsEl,cardEl,listEl,regEl,W=0,H=0,dpr=1,R0=100;
var V={lo:-90,la:14,z:1},vel=0,fly=null,auto=!reduce,wait=0,drag=null,ptr={},pinch=0,vis=true,raf=0,last=0,over=false;
var sube=0,pts=[],cls=[],clsZ=0,sel=null,hov="",firma="",prevRf="all",prevFocus="",prevMarca="",homeP=null,rutas=[];
function css(){if(document.getElementById("mdo-css"))return;var s=document.createElement("style");s.id="mdo-css";s.textContent=[
".mdo{--t:#f6efe7;--t2:rgba(246,239,231,.72);--t3:rgba(246,239,231,.56);--ln:rgba(246,239,231,.12);container-type:inline-size;position:relative;border-radius:var(--r-lg);overflow:hidden;color:var(--t);background:radial-gradient(90% 110% at 50% 45%,#2a1a10 0%,#17100c 46%,#0d0a08 100%);box-shadow:var(--shadow)}",
".mdo *{box-sizing:border-box}.mdo [hidden]{display:none!important}.mdo-g{display:grid;grid-template-columns:232px minmax(0,1fr) 312px;grid-template-rows:minmax(0,1fr);height:580px}",
".mdo-l{padding:24px 14px 20px 26px;display:flex;flex-direction:column;gap:18px;min-width:0;min-height:0;z-index:2}.mdo-h h2{margin:0;font:600 22px/1.15 var(--display);letter-spacing:-.02em;color:var(--t)}",
".mdo-n{display:flex;align-items:baseline;gap:8px;margin-top:12px}.mdo-n b{font:600 52px/.9 var(--display);letter-spacing:-.04em;color:#ff8a2b;font-variant-numeric:tabular-nums}.mdo-n span{font-size:14px;line-height:1.3;color:var(--t2)}",
".mdo-r{display:flex;flex-direction:column;gap:2px;margin:0 -8px;overflow:auto;scrollbar-width:thin;scrollbar-color:rgba(246,239,231,.25) transparent}",
".mdo-r button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:minmax(0,1fr) 24px;gap:7px 8px;align-items:center;padding:8px;border-radius:10px;font-size:14px;color:var(--t2);transition:background .18s,color .18s}.mdo-r button em{font:600 14px var(--display);font-style:normal;text-align:right;color:var(--t);font-variant-numeric:tabular-nums}.mdo-r button i{grid-column:1/-1;height:3px;border-radius:9px;background:var(--ln);overflow:hidden}.mdo-r button i::after{content:'';display:block;height:100%;width:var(--w);border-radius:9px;background:#f26a0a}",
".mdo-r button:hover{background:rgba(246,239,231,.06);color:var(--t)}.mdo-r button[aria-pressed=true]{background:rgba(242,106,10,.18);color:var(--t)}",
".mdo-lg{margin-top:auto;display:flex;flex-wrap:wrap;gap:8px 14px;font-size:12.5px;color:var(--t2)}.mdo-lg span{display:inline-flex;gap:6px;align-items:center}.mdo-lg i{width:8px;height:8px;border-radius:50%;background:var(--pc)}",
".mdo-s{position:relative;min-width:0;min-height:0;overflow:hidden;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;outline:none}.mdo-s.mdo-z{touch-action:none}.mdo-s:active{cursor:grabbing}.mdo-s canvas{position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)}.mdo-s:focus-visible::after{content:'';position:absolute;inset:6px;border:2px solid #ff8a2b;border-radius:18px;pointer-events:none}",
".mdo-ps{position:absolute;inset:0;pointer-events:none}.mdo-p{all:unset;box-sizing:border-box;position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;display:grid;place-items:center;cursor:pointer;pointer-events:auto;will-change:transform}.mdo-p[hidden]{display:none}",
".mdo-p i{position:relative;display:grid;place-items:center;min-width:14px;height:14px;border-radius:99px;background:var(--pc);box-shadow:0 0 0 3px rgba(13,10,8,.55),0 0 18px 2px var(--pc);font:700 12px/1 var(--display);font-style:normal;color:#140f0c;transition:scale .18s}.mdo-p.n i{min-width:26px;height:26px;padding:0 6px}.mdo-p:hover i,.mdo-p.on i{scale:1.18}.mdo-p:focus-visible i{outline:2px solid #fff;outline-offset:3px}",
".mdo-p i::after{content:'';position:absolute;inset:0;border-radius:inherit;border:1.5px solid var(--pc);animation:mdoP 2.8s cubic-bezier(.2,.6,.3,1) infinite;animation-delay:var(--dl)}@keyframes mdoP{0%{transform:scale(1);opacity:.8}70%,100%{transform:scale(2.300);opacity:0}}",
".mdo-p span{position:absolute;top:50%;left:calc(50% + 18px);transform:translateY(-50%);white-space:nowrap;font:600 12.5px/1 var(--body);color:var(--t);text-shadow:0 0 6px #0d0a08,0 1px 3px #0d0a08,0 0 2px #0d0a08;opacity:0;transition:opacity .2s;pointer-events:none}.mdo-p.iz span{left:auto;right:calc(50% + 18px)}.mdo-p.ab span{right:auto;left:calc(50% + var(--ax));top:calc(50% + 26px);transform:translate(-50%,-50%)}.mdo-p.lb span,.mdo-p:hover span,.mdo-p:focus-visible span,.mdo-p.sol span{opacity:1}.mdo-p:hover,.mdo-p.on{z-index:3}",
".mdo-c{position:absolute;top:16px;right:14px;display:flex;flex-direction:column;gap:6px;z-index:4}.mdo-c button,.mdo-k .cl,.mdo-k .bk{all:unset;box-sizing:border-box;cursor:pointer;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;color:var(--t);background:rgba(28,20,15,.78);border:1px solid var(--ln)}.mdo-c button:hover{background:#3a2516}.mdo-c svg{width:18px;height:18px}.mdo button:focus-visible,.mdo a:focus-visible{outline:2px solid #ff8a2b;outline-offset:2px}",
".mdo-hint{position:absolute;left:0;right:0;bottom:14px;text-align:center;font-size:12.5px;color:var(--t3);pointer-events:none;transition:opacity .25s;padding:0 16px}.mdo-s.mdo-cd .mdo-hint{opacity:0}",
".mdo-kw{position:absolute}.mdo-k{position:absolute;left:50%;bottom:16px;width:min(420px,calc(100% - 28px));translate:-50% 0;z-index:5;cursor:default;border-radius:18px;background:#18110c;border:1px solid rgba(246,239,231,.16);box-shadow:0 24px 50px -18px rgba(0,0,0,.8);padding:16px;animation:mdoK .26s cubic-bezier(.2,.8,.2,1)}.mdo-k[hidden]{display:none}@keyframes mdoK{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}",
".mdo-k .hd{display:flex;gap:10px;align-items:flex-start}.mdo-k .hd>div{flex:1;min-width:0}.mdo-k h3{margin:0;font:600 17px/1.25 var(--display);letter-spacing:-.01em;color:var(--t);overflow-wrap:anywhere}.mdo-k .hd p{margin:4px 0 0;font-size:13.5px;line-height:1.4;color:var(--t2)}.mdo-k .cl,.mdo-k .bk{flex:none;width:34px;height:34px;border-radius:10px;margin:-4px -4px 0 0}.mdo-k .bk{margin:-4px 0 0 -4px}.mdo-k .cl svg,.mdo-k .bk svg{width:16px;height:16px}",
".mdo-k .kd{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;font-weight:600;color:var(--pc);margin-bottom:6px}.mdo-k .kd::before{content:'';width:8px;height:8px;border-radius:50%;background:var(--pc)}",
".mdo-k .ac{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.mdo-b{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:0 15px;border-radius:12px;font:600 14px/1 var(--body);background:rgba(246,239,231,.1);color:var(--t);white-space:nowrap}.mdo-b:hover{background:rgba(246,239,231,.18)}.mdo-b.p{background:#f26a0a;color:#160c05}.mdo-b.p:hover{background:#ff8a2b}.mdo-b svg{width:16px;height:16px;flex:none}",
".mdo-k .ls{margin:12px -8px -6px;max-height:196px;overflow:auto;scrollbar-width:thin;scrollbar-color:rgba(246,239,231,.25) transparent;display:flex;flex-direction:column}",
".mdo-e{all:unset;box-sizing:border-box;flex:none;cursor:pointer;display:grid;grid-template-columns:40px minmax(0,1fr) auto;gap:12px;align-items:center;padding:9px 8px;border-radius:12px;min-height:44px}.mdo-e:hover{background:rgba(246,239,231,.07)}.mdo-e[aria-current=true]{background:rgba(242,106,10,.18)}.mdo-e .fe{display:flex;flex-direction:column;align-items:center;gap:1px;border-left:3px solid var(--pc);padding-left:7px;font-size:11.5px;line-height:1.1;color:var(--t2)}.mdo-e .fe b{font:600 18px/1 var(--display);color:var(--t);font-variant-numeric:tabular-nums}.mdo-e .fe.qq{font-size:18px;font-weight:600}",
".mdo-e .tx{min-width:0}.mdo-e .tx b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;font-weight:600;line-height:1.28;color:var(--t)}.mdo-e .tx em{display:block;font-style:normal;font-size:12.5px;color:var(--t2);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mdo-e svg{width:16px;height:16px;color:#ffa65a}",
".mdo-d{border-left:1px solid var(--ln);background:rgba(13,10,8,.35);display:flex;flex-direction:column;min-height:0;min-width:0;z-index:2}.mdo-d header{padding:24px 20px 10px;display:flex;align-items:baseline;justify-content:space-between;gap:10px}.mdo-d h3{margin:0;font:600 16px var(--display);color:var(--t)}.mdo-d header button{all:unset;cursor:pointer;font-size:13px;font-weight:600;color:#ffa65a;padding:6px;margin:-6px}.mdo-d .li{overflow:auto;padding:0 12px 16px;flex:1;scrollbar-width:thin;scrollbar-color:rgba(246,239,231,.25) transparent;display:flex;flex-direction:column}.mdo-d .no{padding:8px;font-size:14px;color:var(--t2);line-height:1.5}.mdo-mas{display:none}",
"@container (max-width:1040px){.mdo-g{grid-template-columns:minmax(0,1fr) 300px;grid-template-rows:auto minmax(0,1fr);height:640px}.mdo-l{grid-column:1/-1;padding:22px 24px 14px;flex-direction:row;align-items:center;gap:24px;border-bottom:1px solid var(--ln)}.mdo-h{flex:none}.mdo-n{margin-top:6px}.mdo-n b{font-size:36px}.mdo-r{flex-direction:row;flex-wrap:wrap;margin:0;gap:6px;overflow:visible}.mdo-r button{display:flex;gap:7px;padding:8px 12px;border:1px solid var(--ln);border-radius:99px;font-size:13.5px}.mdo-r button i{display:none}.mdo-lg{display:none}.mdo-d header{padding-top:18px}}",
"@container (max-width:720px){.mdo-g{display:block;height:auto}.mdo-l{display:block;padding:20px 18px 14px;border:0}.mdo-r{margin-top:14px;flex-wrap:nowrap;overflow-x:auto;margin-right:-18px;padding-right:18px;scrollbar-width:none}.mdo-r::-webkit-scrollbar{display:none}.mdo-r button{flex:none;min-height:40px}.mdo-s{height:min(440px,118cqw)}.mdo-c{top:auto;bottom:12px;right:12px;flex-direction:row}.mdo-c button{width:44px;height:44px}.mdo-hint{display:none}.mdo-kw{position:static;padding:0 12px}.mdo-k{position:relative;left:0;bottom:0;translate:none;width:100%;margin:4px 0 8px}.mdo-k .ac .mdo-b{flex:1 1 auto}.mdo-k .ac .p{order:-1}.mdo-d{border:0;border-top:1px solid var(--ln);background:none}.mdo-d header{padding:16px 18px 6px}.mdo-d .li{padding:0 10px 14px;overflow:visible}.mdo-d .li:not(.todo) .mdo-e:nth-of-type(n+6){display:none}.mdo-mas{display:flex;margin:8px 8px 4px}}",
"@media (prefers-reduced-motion:reduce){.mdo-p i::after{animation:none;opacity:0}.mdo-k{animation:none}}"].join("\n");document.head.appendChild(s)}

function armar(){css();el=document.createElement("section");el.className="mdo";el.setAttribute("aria-label","Mundo de oportunidades");
  el.innerHTML='<div class="mdo-g"><div class="mdo-l"><div class="mdo-h"><h2>Oportunidades en el mundo</h2><div class="mdo-n"></div></div><div class="mdo-r" role="group" aria-label="Región"></div><div class="mdo-lg"></div></div>'+
   '<div class="mdo-m" style="display:contents"><div class="mdo-s" tabindex="0" role="group" aria-label="Globo. Arrástralo o usa las flechas para girarlo. La misma información está en la lista."><canvas aria-hidden="true"></canvas><div class="mdo-ps"></div><div class="mdo-c"><button type="button" data-m="mas" aria-label="Acercar">'+ico("mas")+'</button><button type="button" data-m="menos" aria-label="Alejar">'+ico("menos")+'</button><button type="button" data-m="casa" aria-label="Volver a tu país">'+ico("casa")+'</button><button type="button" data-m="giro"></button></div><p class="mdo-hint">Arrastra para girar el mundo. Toca un país o un punto para ver qué hay ahí.</p></div><div class="mdo-kw"><div class="mdo-k" hidden role="region" aria-live="polite"></div></div></div>'+
   '<aside class="mdo-d"><header><h3></h3><button type="button" data-act="cxEvReg" data-v="all" hidden>Ver todas</button></header><div class="li"></div></aside></div>';
  stage=el.querySelector(".mdo-s");cv=el.querySelector("canvas");cx=cv.getContext("2d");pinsEl=el.querySelector(".mdo-ps");cardEl=el.querySelector(".mdo-k");listEl=el.querySelector(".li");regEl=el.querySelector(".mdo-r");
  giroBtn();eventos();
  if(window.ResizeObserver)new ResizeObserver(function(){medir()}).observe(stage);else addEventListener("resize",medir);
  if(window.IntersectionObserver)new IntersectionObserver(function(r){vis=r[r.length-1].isIntersecting;if(vis)arrancar()}).observe(stage);
  document.addEventListener("visibilitychange",function(){if(!document.hidden)arrancar()})}
function giroBtn(){var b=el.querySelector('[data-m=giro]');b.innerHTML=ico(auto?"pausa":"play");b.setAttribute("aria-label",auto?"Detener el giro":"Hacer girar el mundo")}
function medir(){if(!stage.isConnected)return;var w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
  /* la tarjeta va dentro del globo en pantallas anchas y debajo en el celular */
  var movil=el.clientWidth<=720,kw=el.querySelector(".mdo-kw");if(movil&&cardEl.parentNode!==kw)kw.appendChild(cardEl);if(!movil&&cardEl.parentNode!==stage)stage.appendChild(cardEl);
  if(w===W&&h===H)return;W=w;H=h;dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);R0=Math.min(w*.45,h*.43);clsZ=0;arrancar(true)}

/* ---------- interacción ---------- */
function toco(){wait=performance.now()+7000;fly=null;vel=0}
function eventos(){
  stage.addEventListener("pointerdown",function(e){if(e.target.closest(".mdo-c,.mdo-k")||e.button>0)return;ptr[e.pointerId]=[e.clientX,e.clientY];drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,mv:false,t:performance.now()};toco();pinch=0;arrancar()});
  stage.addEventListener("pointermove",function(e){if(!ptr[e.pointerId]||!drag)return;ptr[e.pointerId]=[e.clientX,e.clientY];var k=Object.keys(ptr);
    if(k.length>1){var a=ptr[k[0]],b=ptr[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(V.z*d/pinch);pinch=d;drag.mv=true;return}
    if(!drag.mv){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<6)return;drag.mv=true;try{stage.setPointerCapture(e.pointerId)}catch(x){}}
    var R=R0*V.z,dx=e.clientX-drag.x,dy=e.clientY-drag.y,t=performance.now();V.lo-=dx/R/RAD/Math.max(.35,Math.cos(V.la*RAD));V.la=Math.max(-78,Math.min(78,V.la+dy/R/RAD));vel=vel*.6-.4*(dx/R/RAD)/Math.max(8,t-drag.t)*1000;drag.x=e.clientX;drag.y=e.clientY;drag.t=t;wait=t+7000;arrancar()});
  var fin=function(e){delete ptr[e.pointerId];if(!drag)return;if(performance.now()-drag.t>90||reduce)vel=0;var m=drag.mv;if(!Object.keys(ptr).length)drag=null;pinch=0;if(m)evita=performance.now()+60;arrancar()},evita=0;
  stage.addEventListener("pointerup",fin);stage.addEventListener("pointercancel",fin);
  stage.addEventListener("click",function(e){if(performance.now()<evita){e.stopPropagation();e.preventDefault();return}
    var b=e.target.closest("[data-m]");if(b){var m=b.dataset.m;if(m==="mas"||m==="menos"){wait=performance.now()+7000;ir(V.lo,V.la,V.z*(m==="mas"?1.6:1/1.6),320)}else if(m==="casa"){cerrar();ir(homeP?homeP.lo:-90,homeP?homeP.la:14,1,900)}else{auto=!auto;wait=0;giroBtn();arrancar()}return}
    var p=e.target.closest(".mdo-p");if(p){elegir(p.dataset.k);return}
    if(e.target.closest(".mdo-k"))return;var pa=paisEn(e.clientX,e.clientY);if(pa)elegirPais(pa);else cerrar()},true);
  stage.addEventListener("pointermove",function(e){if(drag||e.pointerType==="touch")return;var k=e.target===cv?paisEn(e.clientX,e.clientY):"";if(k!==hov){hov=k;cv.style.cursor=k?"pointer":"";arrancar()}});stage.addEventListener("pointerleave",function(){if(hov){hov="";arrancar()}});
  el.addEventListener("click",function(e){var b=e.target.closest("[data-b]");if(!b)return;var v=b.dataset.b;
    if(v==="cerrar"){cerrar();stage.focus({preventScroll:true})}
    else if(v==="volver"){sel.ev="";tarjeta()}
    else if(v==="mas"){listEl.classList.add("todo");b.remove()}
    else if(v==="ev"){enEvento(b.dataset.id,true)}});
  stage.addEventListener("keydown",function(e){if(e.target!==stage)return;var s=14/V.z,k=e.key;if(k==="ArrowLeft")V.lo-=s;else if(k==="ArrowRight")V.lo+=s;else if(k==="ArrowUp")V.la=Math.min(78,V.la+s);else if(k==="ArrowDown")V.la=Math.max(-78,V.la-s);else if(k==="+"||k==="=")zoom(V.z*1.4);else if(k==="-")zoom(V.z/1.4);else if(k==="Escape"&&sel)cerrar();else return;e.preventDefault();toco();arrancar()});
  pinsEl.addEventListener("pointerover",function(e){over=!!e.target.closest(".mdo-p")});pinsEl.addEventListener("pointerout",function(){over=false})}
function zoom(z){V.z=Math.max(.85,Math.min(6,z));stage.classList.toggle("mdo-z",V.z>1.25);arrancar()}
function ir(lo,la,z,ms){z=Math.max(.85,Math.min(6,z||V.z));la=Math.max(-70,Math.min(70,la));var d=((lo-V.lo+540)%360+360)%360-180;vel=0;stage.classList.toggle("mdo-z",z>1.25);if(reduce){V={lo:V.lo+d,la:la,z:z};fly=null}else fly={a:{lo:V.lo,la:V.la,z:V.z},d:d,la:la,z:z,t:performance.now(),ms:ms||1000};arrancar()}
function cerrar(){if(!sel)return;sel=null;tarjeta();marcarLista();calcRutas();wait=performance.now()+3500;arrancar()}

/* ---------- puntos ---------- */
function dist(a,b){return Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])))}
function agrupar(){var lim=30/(R0*V.z);var L=pts.slice().sort(function(a,b){return b.evs.length-a.evs.length}),o=[];
  L.forEach(function(p){var c=o.find(function(c){return dist(c.v,p.v)<lim});if(c)c.pts.push(p);else o.push({v:p.v,lo:p.lo,la:p.la,pts:[p]})});
  cls=o.map(function(c){var evs=[];c.pts.forEach(function(p){evs=evs.concat(p.evs)});var kc={};evs.forEach(function(e){kc[e.kind]=(kc[e.kind]||0)+1});var kd=Object.keys(kc).sort(function(a,b){return kc[b]-kc[a]})[0];
    var mayor=c.pts.slice().sort(function(a,b){return b.evs.length-a.evs.length})[0],nom=mayor.nombre+(c.pts.length>1?" y más":"");
    return {k:c.pts.map(function(p){return p.k}).sort().join("+"),v:c.v,lo:c.lo,la:c.la,pts:c.pts,evs:evs.sort(porFecha),kind:Object.keys(kc).length>1?"":kd,nombre:nom}});
  clsZ=V.z;
  var viejo={};[].forEach.call(pinsEl.children,function(b){viejo[b.dataset.k]=b});
  cls.forEach(function(c,i){var b=viejo[c.k]||document.createElement("button"),n=c.evs.length;delete viejo[c.k];b.type="button";b.dataset.k=c.k;b.className="mdo-p"+(n>1?" n":"");b.style.setProperty("--pc",c.kind?(KD[c.kind]||KD.networking)[1]:"#f6e3d0");b.style.setProperty("--dl",(-(i*.43)%2.8).toFixed(2)+"s");b.setAttribute("aria-label",c.nombre+": "+n+(n>1?" oportunidades":" oportunidad"));var h='<i>'+(n>1?n:"")+'</i><span>'+esc(c.nombre)+'</span>';if(b._h!==h){b.innerHTML=h;b._h=h;b._n=c.nombre}c.b=b;c.w=c.nombre.length*7+30;if(!b.parentNode)pinsEl.appendChild(b)});
  Object.keys(viejo).forEach(function(k){viejo[k].remove()})}
function uni(a){return a.filter(function(x,i){return a.indexOf(x)===i})}
function porFecha(a,b){return String(a.date||"9999").localeCompare(String(b.date||"9999"))}
function elegir(k){var c=cls.find(function(x){return x.k===k});if(!c)return;wait=1e15;sel={k:k,evs:c.evs.map(function(e){return e.id}),nombre:c.nombre,ev:c.evs.length===1?c.evs[0].id:""};
  var z=V.z;if(c.pts.length>1){var m=0,lo=0,la=0;c.pts.forEach(function(p){m=Math.max(m,dist(c.v,p.v));lo+=p.lo;la+=p.la});lo/=c.pts.length;la/=c.pts.length;z=Math.max(V.z,Math.min(5.5,.42/Math.max(.02,m)));ir(lo,la,z,1000)}else ir(c.lo,c.la,Math.max(V.z,1.35),900);
  tarjeta();marcarLista();calcRutas()}
function enEvento(id,deLista){var p=pts.find(function(p){return p.evs.some(function(e){return e.id===id})});var e=O.evs.concat(O.all).find(function(x){return x.id===id});if(!e)return;
  wait=1e15;if(deLista&&sel&&sel.evs.indexOf(id)>=0&&sel.evs.length>1)sel.ev=id;else sel={k:"",evs:[id],ev:id,nombre:""};
  if(p)ir(p.lo,p.la,Math.max(V.z>3?2.2:V.z,1.7),1100);else wait=performance.now()+7000;
  tarjeta();marcarLista();calcRutas();if(el.clientWidth<=720){var r=stage.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.6)stage.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"})}}
function fila(e){var c=(KD[e.kind]||KD.networking)[1];return '<button type="button" class="mdo-e" data-b="ev" data-id="'+esc(e.id)+'" style="--pc:'+c+'"><span class="fe'+(e.dia?'"><b>'+esc(e.dia)+'</b>'+esc(e.mes):' qq">?')+'</span><span class="tx"><b>'+esc(e.short)+'</b><em>'+esc(e.linea?"En línea":e.lugar)+'</em></span>'+(e.fuera&&!e.cierra?'<span title="Fuera de tu país">'+ico("avion")+'</span>':"<span></span>")+'</button>'}
function tarjeta(){var c=cardEl;stage.classList.toggle("mdo-cd",!!sel);if(!sel){c.hidden=true;c.innerHTML="";return}
  var todos=O.evs.concat(O.all),L=sel.evs.map(function(id){return todos.find(function(e){return e.id===id})}).filter(Boolean);if(!L.length){sel=null;return tarjeta()}
  var x='<button type="button" class="cl" data-b="cerrar" aria-label="Cerrar">'+ico("x")+'</button>',e=sel.ev&&L.find(function(q){return q.id===sel.ev});
  if(e){var K=KD[e.kind]||KD.networking;c.innerHTML='<div class="hd">'+(L.length>1?'<button type="button" class="bk" data-b="volver" aria-label="Volver a la lista de '+esc(sel.nombre)+'">'+ico("atras")+'</button>':"")+'<div><span class="kd" style="--pc:'+K[1]+'">'+K[0]+(e.status==="ir"?" · Vamos":"")+'</span><h3>'+esc(e.name)+'</h3><p>'+esc(e.cuando)+(e.dias!=null&&e.dias>=0?" · "+(e.dias===0?"es hoy":(e.cierra?"cierra en ":"en ")+e.dias+(e.dias===1?" día":" días")):"")+'<br>'+esc(e.donde)+(e.aprox?" · el punto marca el país, falta la ciudad":"")+'</p></div>'+x+'</div>'+
    '<div class="ac"><button type="button" class="mdo-b'+(e.fuera&&!e.cierra?"":" p")+'" data-act="cxEvOpen" data-id="'+esc(e.id)+'">Ver detalle</button>'+(e.fuera&&!e.cierra?'<button type="button" class="mdo-b p" data-act="cxTripOpen" data-id="'+esc(e.id)+'">'+ico("avion")+' Vuelos y requisitos</button>':"")+'</div>'}
  else c.innerHTML='<div class="hd"><div><h3>'+esc(sel.nombre)+'</h3><p>'+L.length+' oportunidades. Toca una para verla.</p></div>'+x+'</div><div class="ls">'+L.map(fila).join("")+'</div>';
  c.hidden=false}
function marcarLista(){[].forEach.call(listEl.querySelectorAll(".mdo-e"),function(b){var on=!!sel&&sel.ev===b.dataset.id;b.setAttribute("aria-current",on);if(on&&el.clientWidth>720){var t=b.offsetTop-listEl.offsetTop;if(t<listEl.scrollTop||t+b.offsetHeight>listEl.scrollTop+listEl.clientHeight)listEl.scrollTop=t-60}})}

/* ---------- rutas desde casa ---------- */
function calcRutas(){rutas=[];if(!homeP)return;var h=vec(homeP.lo,homeP.la);pts.forEach(function(p){if(p.iso===homeP.iso)return;var s=!!sel&&p.evs.some(function(e){return sel.ev?e.id===sel.ev:sel.evs.indexOf(e.id)>=0}),v=p.evs.some(function(e){return e.status==="ir"});if(!s&&!v)return;
    var w=dist(h,p.v),N=48,a=[];if(w<.02)return;for(var i=0;i<=N;i++){var t=i/N,A=Math.sin((1-t)*w)/Math.sin(w),B=Math.sin(t*w)/Math.sin(w),k=1+Math.sin(Math.PI*t)*Math.min(.24,w*.22);a.push((h[0]*A+p.v[0]*B)*k,(h[1]*A+p.v[1]*B)*k,(h[2]*A+p.v[2]*B)*k)}rutas.push({a:a,s:s})})}

/* ---------- dibujo ---------- */
function arrancar(ya){if(ya&&W)dibujar(performance.now());if(!raf)raf=requestAnimationFrame(paso)}
function paso(t){raf=0;if(!el||!el.isConnected||!vis||document.hidden||!W){last=0;return}
  var vivo=!!drag||!!fly||Math.abs(vel)>1;if(!vivo&&last&&t-last<30){raf=requestAnimationFrame(paso);return}
  var dt=last?Math.min(60,t-last)/1000:0;last=t;
  if(fly){var q=Math.min(1,(t-fly.t)/fly.ms),k=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;V.lo=fly.a.lo+fly.d*k;V.la=fly.a.la+(fly.la-fly.a.la)*k;V.z=fly.a.z*Math.pow(fly.z/fly.a.z,k);if(q>=1)fly=null}
  else if(!drag){if(Math.abs(vel)>1){V.lo+=vel*dt;vel*=Math.pow(.04,dt)}
    else if(auto&&!over&&!hov&&!sel&&t>wait&&V.z<1.6){/* gira despacio donde hay oportunidades y más rápido donde no hay */
      var f=0,n=0,c=vec(V.lo,V.la);pts.forEach(function(p){n+=p.evs.length;var d=c[0]*p.v[0]+c[1]*p.v[1]+c[2]*p.v[2];if(d>.15)f+=p.evs.length*Math.min(1,d*1.3)});var peso=n?f/n:0;V.lo-=(4.5+15*(1-Math.min(1,peso*1.4)))*dt;V.la+=(homeP?Math.max(-24,Math.min(24,homeP.la))-V.la:0)*Math.min(1,dt*.5)}}
  var meta=sel&&el.clientWidth>720?Math.min(120,(cardEl.offsetHeight||0)*.5):0;if(Math.abs(meta-sube)>.5){sube=reduce?meta:sube+(meta-sube)*Math.min(1,dt*5);vivo=true}
  dibujar(t);
  if(vivo||fly||(auto&&!reduce)||rutas.length&&!reduce)raf=requestAnimationFrame(paso);else last=0}
function dibujar(t){if(!D||!W)return;if(!clsZ||Math.abs(V.z/clsZ-1)>.18||(!fly&&Math.abs(V.z/clsZ-1)>.02))agrupar();
  var c=cx,R=R0*V.z,X0=W/2,Y0=H/2-sube-(el.clientWidth<=720?24:0),sl=Math.sin(V.lo*RAD),cl=Math.cos(V.lo*RAD),sf=Math.sin(V.la*RAD),cf=Math.cos(V.la*RAD);
  /* matriz: x hacia la derecha, y hacia arriba, z hacia quien mira */
  var a=cl,b=-sl,d=-sf*sl,e=cf,f=-sf*cl,g=cf*sl,h=sf,m=cf*cl;
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  var at=c.createRadialGradient(X0,Y0,R*.96,X0,Y0,R*1.16);at.addColorStop(0,"rgba(255,122,26,.42)");at.addColorStop(.3,"rgba(242,106,10,.16)");at.addColorStop(1,"rgba(242,106,10,0)");c.fillStyle=at;c.beginPath();c.arc(X0,Y0,R*1.16,0,6.2832);c.fill();
  var sp=c.createRadialGradient(X0-R*.35,Y0-R*.42,R*.1,X0,Y0,R);sp.addColorStop(0,"#241911");sp.addColorStop(.6,"#150f0b");sp.addColorStop(1,"#0c0907");c.fillStyle=sp;c.beginPath();c.arc(X0,Y0,R,0,6.2832);c.fill();
  c.save();c.beginPath();c.arc(X0,Y0,R,0,6.2832);c.clip();
  function anillo(P){var n=P.length,ok=false,i,z;for(i=0;i<n;i+=3){if(g*P[i]+h*P[i+1]+m*P[i+2]>0){ok=true;break}}if(!ok)return;var pa=null;
    for(i=0;i<n;i+=3){var px=P[i],py=P[i+1],pz=P[i+2],x=a*px+b*pz,y=d*px+e*py+f*pz;z=g*px+h*py+m*pz;var an=null;if(z<0){var l=Math.hypot(x,y)||1e-6;x/=l;y/=l;an=Math.atan2(y,x);if(pa!=null){var da=an-pa;if(da>Math.PI)da-=6.28319;if(da<-Math.PI)da+=6.28319;var s=Math.floor(Math.abs(da)/.08);for(var j=1;j<=s;j++){var q=pa+da*j/(s+1);c.lineTo(X0+Math.cos(q)*R,Y0-Math.sin(q)*R)}}}pa=an;if(i)c.lineTo(X0+x*R,Y0-y*R);else c.moveTo(X0+x*R,Y0-y*R)}c.closePath()}
  c.beginPath();for(var k in D.rings)if(!O.luz[k])D.rings[k].forEach(anillo);c.fillStyle="#33261c";c.fill();
  var og=c.createLinearGradient(0,Y0-R,0,Y0+R);og.addColorStop(0,"#ff9a45");og.addColorStop(.55,"#f26a0a");og.addColorStop(1,"#c44f03");
  for(k in O.luz)if(D.rings[k]){c.beginPath();D.rings[k].forEach(anillo);c.globalAlpha=O.luz[k];c.fillStyle=og;c.fill();c.globalAlpha=1}
  if(hov&&O.luz[hov]&&D.rings[hov]){c.beginPath();D.rings[hov].forEach(anillo);c.fillStyle="rgba(255,236,214,.22)";c.fill();c.strokeStyle="rgba(255,244,230,.95)";c.lineWidth=1.6;c.stroke()}
  c.beginPath();for(var i=0;i<D.arcs.length;i++){var P=D.arcs[i],up=false;for(var j=0;j<P.length;j+=3){var z=g*P[j]+h*P[j+1]+m*P[j+2];if(z<0){up=false;continue}var x=X0+(a*P[j]+b*P[j+2])*R,y=Y0-(d*P[j]+e*P[j+1]+f*P[j+2])*R;if(up)c.lineTo(x,y);else c.moveTo(x,y);up=true}}c.strokeStyle="rgba(255,226,198,.2)";c.lineWidth=.8;c.stroke();
  /* luces de las ciudades */
  var L=D.luces,big=Math.min(1.7,.9+V.z*.2);c.fillStyle="rgba(255,214,170,.5)";for(i=0;i<L.length;i+=4){if(V.z<1.6&&!L[i+3]&&i%12)continue;var zz=g*L[i]+h*L[i+1]+m*L[i+2];if(zz<.12)continue;c.fillRect(X0+(a*L[i]+b*L[i+2])*R,Y0-(d*L[i]+e*L[i+1]+f*L[i+2])*R,big,big)}
  var lm=c.createRadialGradient(X0-R*.2,Y0-R*.25,R*.35,X0,Y0,R);lm.addColorStop(0,"rgba(12,8,6,0)");lm.addColorStop(.72,"rgba(12,8,6,.16)");lm.addColorStop(1,"rgba(12,8,6,.66)");c.fillStyle=lm;c.fillRect(X0-R,Y0-R,R*2,R*2);c.restore();
  c.strokeStyle="rgba(255,150,70,.7)";c.lineWidth=1.2;c.beginPath();c.arc(X0,Y0,R,0,6.2832);c.stroke();
  /* rutas */
  rutas.forEach(function(r){var A=r.a,n=A.length/3,up=false;c.beginPath();for(var i=0;i<n;i++){var p=A[i*3],q=A[i*3+1],s=A[i*3+2],x=a*p+b*s,y=d*p+e*q+f*s,z=g*p+h*q+m*s;if(z<0&&x*x+y*y<1){up=false;continue}if(up)c.lineTo(X0+x*R,Y0-y*R);else c.moveTo(X0+x*R,Y0-y*R);up=true}c.strokeStyle=r.s?"rgba(255,214,170,.95)":"rgba(255,190,130,.4)";c.lineWidth=r.s?1.8:1.2;c.stroke();
    if(r.s&&!reduce){var w=(t/2400)%1*(n-1),i0=Math.floor(w),fr=w-i0,o=i0*3,u=Math.min(n-1,i0+1)*3,P=[0,1,2].map(function(k){return A[o+k]*(1-fr)+A[u+k]*fr}),x=a*P[0]+b*P[2],y=d*P[0]+e*P[1]+f*P[2],z=g*P[0]+h*P[1]+m*P[2];if(z>0||x*x+y*y>1){c.fillStyle="#fff";c.beginPath();c.arc(X0+x*R,Y0-y*R,2.8,0,6.2832);c.fill()}}});
  if(homeP){var hv=homeP.v,hz=g*hv[0]+h*hv[1]+m*hv[2];if(hz>.05){c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=1.6;c.beginPath();c.arc(X0+(a*hv[0]+b*hv[2])*R,Y0-(d*hv[0]+e*hv[1]+f*hv[2])*R,3.2,0,6.2832);c.stroke()}}
  /* puntos: botones de verdad encima del dibujo, con su nombre si cabe */
  var ct=el.querySelector(".mdo-c"),cj=[ct.offsetLeft-4,ct.offsetTop-4,ct.offsetLeft+ct.offsetWidth+4,ct.offsetTop+ct.offsetHeight+4],ocup=[cj];/* nada pasa por debajo de los botones */
  cls.forEach(function(q){var v=q.v;q.z=g*v[0]+h*v[1]+m*v[2];q.x=X0+(a*v[0]+b*v[2])*R;q.y=Y0-(d*v[0]+e*v[1]+f*v[2])*R;var ver=q.z>.06&&q.x>8&&q.x<W-8&&q.y>8&&q.y<H-8&&!(q.x+16>cj[0]&&q.x-16<cj[2]&&q.y+16>cj[1]&&q.y-16<cj[3]);if(q.b.hidden===ver)q.b.hidden=!ver;if(!ver){q.lb=false;return}ocup.push([q.x-15,q.y-15,q.x+15,q.y+15])});
  /* el punto elegido va primero y dice la ciudad del evento, no la del grupo */
  var enSel=function(q){return !!sel&&q.evs.some(function(e){return sel.ev?e.id===sel.ev:sel.evs.indexOf(e.id)>=0})};
  cls.forEach(function(q){q.on=enSel(q);var nm=q.nombre;if(q.on&&sel.ev){var pp=q.pts.find(function(p){return p.evs.some(function(e){return e.id===sel.ev})});if(pp)nm=pp.nombre}if(q.b._n!==nm){q.b._n=nm;q.b.querySelector("span").textContent=nm;q.b._h=""}q.w=nm.length*7+30});
  cls.slice().sort(function(a,b){return b.on-a.on}).forEach(function(q){if(q.b.hidden)return;var iz=q.x+q.w+14>W-6||(q.x+q.w+14>cj[0]&&q.y+12>cj[1]&&q.y-12<cj[3]),ab=iz&&q.x-q.w-14<0,x1=ab?Math.max(4,Math.min(W-q.w-4,q.x-q.w/2)):iz?q.x-q.w-12:q.x+17,dy=ab?26:0,box=[x1,q.y-9+dy,x1+q.w-4,q.y+9+dy];q.b.classList.toggle("ab",ab);if(ab)q.b.style.setProperty("--ax",(x1+q.w/2-q.x).toFixed(0)+"px");var libre=q.z>.3&&box[0]>2&&box[2]<W-2&&!ocup.some(function(o){return box[0]<o[2]&&box[2]>o[0]&&box[1]<o[3]&&box[3]>o[1]});if(libre)ocup.push(box);
    var on=q.on;q.b.classList.toggle("lb",libre);q.b.classList.toggle("iz",iz);q.b.classList.toggle("on",on);q.b.classList.toggle("sol",on&&!!sel.ev&&!fly);q.b.style.opacity=q.z<.25?(q.z/.25).toFixed(2):"";q.b.style.transform="translate("+q.x.toFixed(1)+"px,"+q.y.toFixed(1)+"px)"})}

/* ---------- países encendidos: se iluminan al pasar y se abren al tocar ---------- */
function paisEn(cxp,cyp){if(!O||!D)return "";var b=stage.getBoundingClientRect(),R=R0*V.z,x=(cxp-b.left-W/2)/R,y=-(cyp-b.top-(H/2-sube-(el.clientWidth<=720?24:0)))/R,q=1-x*x-y*y;if(q<=0)return "";var z=Math.sqrt(q),sf=Math.sin(V.la*RAD),cf=Math.cos(V.la*RAD);
  var Y=y*cf+z*sf,Z=z*cf-y*sf,la=Math.asin(Math.max(-1,Math.min(1,Y)))/RAD,lo=V.lo+Math.atan2(x,Z)/RAD;lo=((lo+540)%360+360)%360-180;
  for(var k in O.luz){var A=D.geo[k]||(D.geo[k]=(D.rings[k]||[]).map(function(P){var o=[],p0=null;for(var i=0;i<P.length;i+=3){var u=Math.atan2(P[i],P[i+2])/RAD,w=Math.asin(P[i+1])/RAD;if(p0!=null){while(u-p0>180)u-=360;while(u-p0<-180)u+=360}p0=u;o.push(u,w)}return o}));
    for(var j=0;j<A.length;j++){var G=A[j];for(var d=-360;d<=360;d+=360){var X=lo+d,dentro=false;for(var i=0,m=G.length-2;i<G.length;m=i,i+=2){if((G[i+1]>la)!==(G[m+1]>la)&&X<(G[m]-G[i])*(la-G[i+1])/(G[m+1]-G[i+1])+G[i])dentro=!dentro}if(dentro)return k}}}return ""}
function elegirPais(k){var P=pts.filter(function(p){return p.iso===k});if(!P.length)return;var E=[];P.forEach(function(p){E=E.concat(p.evs)});E.sort(porFecha);wait=1e15;sel={k:"",evs:E.map(function(e){return e.id}),nombre:P[0].pais,ev:E.length===1?E[0].id:""};
  var s=[0,0,0],m=0;P.forEach(function(p){for(var i=0;i<3;i++)s[i]+=p.v[i]});var l=Math.hypot(s[0],s[1],s[2]);s=s.map(function(x){return x/l});P.forEach(function(p){m=Math.max(m,dist(s,p.v))});ir(Math.atan2(s[0],s[2])/RAD,Math.asin(s[1])/RAD,Math.max(1.5,Math.min(4,.5/Math.max(.08,m))),1000);tarjeta();marcarLista();calcRutas()}

/* ---------- lo que llega de campanas.js ---------- */
function poner(o){O=o;cargar().then(function(){pintar()}).catch(function(e){console.warn("mundo",e)})}
function pintar(){if(!O)return;var slot=document.getElementById(O.slot);if(!slot)return;if(!el)armar();
  if(el.parentNode!==slot){slot.textContent="";slot.appendChild(el)}
  var cambio=prevMarca!==O.marca;if(cambio){sel=null;prevRf="all";prevFocus="";prevMarca=O.marca;cardEl.hidden=true;V.z=1;fly=null;wait=0;listEl.classList.remove("todo")}
  homeP=lugar("",O.casa,"");if(homeP&&homeP.iso){var cap=buscar(homeP.iso,D.l.paises[homeP.iso][5]);homeP={iso:homeP.iso,lo:cap?cap.lo:homeP.lo,la:cap?cap.la:homeP.la};homeP.v=vec(homeP.lo,homeP.la)}else homeP=null;
  if(cambio&&homeP){V.lo=homeP.lo+(reduce?0:18);V.la=homeP.la}
  var G={};O.evs.forEach(function(e){var p=e.p;if(!p||p.linea)return;var k=p.iso+"|"+p.nombre;(G[k]=G[k]||{k:k,iso:p.iso,pais:p.pais,region:p.region,nombre:p.nombre,lo:p.lo,la:p.la,v:vec(p.lo,p.la),evs:[]}).evs.push(e)});pts=Object.keys(G).map(function(k){return G[k]});
  var pc={},mx=0;pts.forEach(function(p){pc[p.iso]=(pc[p.iso]||0)+p.evs.length;mx=Math.max(mx,pc[p.iso])});O.luz={};Object.keys(pc).forEach(function(k){O.luz[k]=.5+.42*Math.sqrt(pc[k]/mx)});
  var np=Object.keys(pc).length,n=O.evs.length;el.querySelector(".mdo-n").innerHTML='<b>'+n+'</b><span>'+(n===1?"oportunidad":"oportunidades")+(np?"<br>en "+np+(np===1?" país":" países"):"")+'</span>';
  var regs={},ord=[];O.base.forEach(function(e){if(!regs[e.region]){regs[e.region]=0;ord.push(e.region)}regs[e.region]++});ord.sort(function(a,b){return regs[b]-regs[a]});var m2=Math.max.apply(null,[1].concat(ord.map(function(r){return regs[r]})));
  regEl.innerHTML=ord.map(function(r){return '<button type="button" data-act="cxEvReg" data-v="'+esc(O.rf===r?"all":r)+'" aria-pressed="'+(O.rf===r)+'" style="--w:'+Math.round(regs[r]/m2*100)+'%">'+esc(r)+'<em>'+regs[r]+'</em><i></i></button>'}).join("");
  el.querySelector(".mdo-lg").innerHTML=Object.keys(KD).filter(function(k){return O.all.some(function(e){return e.kind===k})}).map(function(k){return '<span style="--pc:'+KD[k][1]+'"><i></i>'+KD[k][0]+'</span>'}).join("");
  var L=O.evs.slice().sort(porFecha),st=listEl.scrollTop,h=L.map(fila).join("")+(L.length>5&&!listEl.classList.contains("todo")?'<button type="button" class="mdo-b mdo-mas" data-b="mas">Ver las '+L.length+'</button>':"")||'<p class="no">No hay oportunidades con este filtro. Prueba con otro tipo, región o mes.</p>';if(listEl._h!==h){listEl.innerHTML=h;listEl._h=h}listEl.scrollTop=st;
  el.querySelector(".mdo-d h3").textContent=O.rf==="all"?"Lo más próximo":O.rf;el.querySelector(".mdo-d header button").hidden=O.rf==="all";
  clsZ=0;medir();if(W)agrupar();
  if(prevRf!==O.rf){if(O.rf!=="all"){sel=null;encuadrar()}else if(homeP){sel=null;ir(homeP.lo,homeP.la,1,900);wait=performance.now()+3000}prevRf=O.rf}
  else if(O.focus&&O.focus!==prevFocus&&!(sel&&sel.ev===O.focus)&&O.abierto)enEvento(O.focus);
  prevFocus=O.focus;tarjeta();marcarLista();calcRutas();arrancar(true)}
function encuadrar(){if(!pts.length)return;var s=[0,0,0];pts.forEach(function(p){for(var i=0;i<3;i++)s[i]+=p.v[i]});var l=Math.hypot(s[0],s[1],s[2])||1;s=s.map(function(x){return x/l});var m=0;pts.forEach(function(p){m=Math.max(m,dist(s,p.v))});wait=performance.now()+12000;ir(Math.atan2(s[0],s[2])/RAD,Math.asin(s[1])/RAD,Math.min(4,Math.max(1,.55/Math.max(.05,Math.sin(Math.min(1.5,m))))),1100)}
/* recorte del globo para el pase de abordar: la ruta queda acostada, de la salida (izquierda) al destino (derecha) */
function mini(cv,A,B){if(!D||!cv)return;var W=cv.clientWidth,H=cv.clientHeight,k=Math.min(2,window.devicePixelRatio||1);if(!W||!H)return;cv.width=W*k;cv.height=H*k;var c=cv.getContext("2d");c.setTransform(k,0,0,k,0,0);
  var a=vec(A.lo,A.la),b=vec(B.lo,B.la),nm=function(v){var l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l]},dt=function(u,v){return u[0]*v[0]+u[1]*v[1]+u[2]*v[2]};
  var Z=nm([a[0]+b[0],a[1]+b[1],a[2]+b[2]]),q=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],pj=dt(q,Z),X=nm([q[0]-Z[0]*pj,q[1]-Z[1]*pj,q[2]-Z[2]*pj]),Y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]],w=dist(a,b),med=W*(W<520?.2:.25),R=Math.max(W*.42,Math.min(5200,med/Math.max(.002,Math.sin(w/2)))),x0=W/2,y0=H*.6;
  function ani(P){var ok=false,i;for(i=0;i<P.length;i+=3)if(P[i]*Z[0]+P[i+1]*Z[1]+P[i+2]*Z[2]>0){ok=true;break}if(!ok)return;for(i=0;i<P.length;i+=3){var v=[P[i],P[i+1],P[i+2]],x=dt(v,X),y=dt(v,Y);if(dt(v,Z)<0){var l=Math.hypot(x,y)||1;x/=l;y/=l}if(i)c.lineTo(x0+x*R,y0-y*R);else c.moveTo(x0+x*R,y0-y*R)}c.closePath()}
  if(R<W){var g=c.createRadialGradient(x0,y0,R*.9,x0,y0,R*1.12);g.addColorStop(0,"rgba(255,122,26,.3)");g.addColorStop(1,"rgba(242,106,10,0)");c.fillStyle=g;c.beginPath();c.arc(x0,y0,R*1.12,0,6.2832);c.fill();c.fillStyle="#130d09";c.beginPath();c.arc(x0,y0,R,0,6.2832);c.fill()}
  c.save();c.beginPath();c.arc(x0,y0,Math.min(R,1e5),0,6.2832);c.clip();c.beginPath();for(var i in D.rings)if(i!==A.iso&&i!==B.iso)D.rings[i].forEach(ani);c.fillStyle="#2c2018";c.fill();c.strokeStyle="rgba(255,226,198,.13)";c.lineWidth=.8;c.stroke();
  [A.iso,B.iso].forEach(function(i,n){if(!D.rings[i])return;c.beginPath();D.rings[i].forEach(ani);c.fillStyle=n?"rgba(242,106,10,.72)":"rgba(242,106,10,.4)";c.fill()});
  var L=D.luces;c.fillStyle="rgba(255,214,170,.35)";for(i=0;i<L.length;i+=4){var v=[L[i],L[i+1],L[i+2]];if(dt(v,Z)>.1)c.fillRect(x0+dt(v,X)*R,y0-dt(v,Y)*R,1.3,1.3)}c.restore();
  var xa=x0+dt(a,X)*R,xb=x0+dt(b,X)*R,alto=Math.min(H*.36,(xb-xa)*.42);c.strokeStyle="rgba(255,236,214,.95)";c.lineWidth=2;c.setLineDash([1,7]);c.lineCap="round";c.beginPath();c.moveTo(xa,y0);c.quadraticCurveTo(x0,y0-alto*2,xb,y0);c.stroke();c.setLineDash([]);
  [[xa,0],[xb,1]].forEach(function(p){c.fillStyle=p[1]?"#ff8a2b":"#fff";c.beginPath();c.arc(p[0],y0,5.5,0,6.2832);c.fill();c.strokeStyle=p[1]?"rgba(255,138,43,.45)":"rgba(255,255,255,.35)";c.lineWidth=6;c.beginPath();c.arc(p[0],y0,9,0,6.2832);c.stroke()});
  c.save();c.translate(x0,y0-alto);c.rotate(Math.PI/2);c.fillStyle="#17100c";c.beginPath();c.arc(0,0,19,0,6.2832);c.fill();c.fillStyle="#fff";c.scale(1.15,1.15);c.translate(-12,-12);c.fill(new Path2D("M21 14.5v-1.800l-7.500-4.700V3.500a1.500 1.500 0 0 0-3 0V8L3 12.700v1.800l7.500-2.300v4.600L8.500 18.300v1.400l3.500-1 3.500 1v-1.400l-2-1.500v-4.600z"));c.restore()}
window.BLMundo={mini:mini,poner:poner,lugar:lugar,cargar:cargar,listo:function(){return !!D},iso:iso,pais:function(k){return D&&D.l.paises[k]},vista:function(){return {lo:V.lo,la:V.la,z:V.z,W:W,H:H,cls:cls.length,sel:sel}}};
})();
