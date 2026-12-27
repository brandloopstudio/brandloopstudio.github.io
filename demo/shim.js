/* Brandloop · VERSIÓN DE PRUEBA (demo)
   Reemplaza la capa de datos sobre Supabase (window.claude) por un almacén en el navegador.
   - No llama a Supabase ni a ningún servidor. Los datos son de ejemplo (window.BL_DEMO_DATA).
   - Lo que se cambia se guarda solo en este navegador (localStorage "bl-demo-v1").
   - "Reiniciar datos" en la franja de arriba vuelve a los datos de ejemplo.
   Misma interfaz que el shim real de app/index.html: db, user, sample, social, mcp, downloads, assets,
   BL_AUTH, BL_SIGNOUT, BL_SET_VERIFIER, BL_FN, BL_TOOL. */
(function(){
  "use strict";
  var KEY="bl-demo-v1";
  var VER=window.BL_DEMO_V||"0";
  /* Las imágenes de ejemplo viven en ./sb/storage/v1/object/public/assets/demo/ para que pasen los mismos filtros que en la app real */
  try{window.BL_SB_URL=new URL("sb",location.href).href}catch(e){window.BL_SB_URL="https://demo.invalid/sb"}
  window.BL_SB_KEY="demo";
  window.BL_DEMO=true;

  var D={};
  var saveT=null;
  function save(){clearTimeout(saveT);saveT=setTimeout(function(){try{localStorage.setItem(KEY,JSON.stringify({v:VER,docs:D}))}catch(e){}},300)}
  /* datos: los guardados en este navegador o, la primera vez, los de ejemplo (window.BL_DEMO_SEED, en datos.js) */
  try{if(localStorage.getItem("bl-theme")==null)localStorage.setItem("bl-theme","dark")}catch(e){}
  var ready=(async function(){try{var s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&s.v===VER&&s.docs){D=s.docs;return}}catch(e){}D=window.BL_DEMO_SEED?await window.BL_DEMO_SEED():{};save()})();
  window.BL_DEMO_RESET=function(){try{localStorage.removeItem(KEY);sessionStorage.removeItem("bl-sess")}catch(e){}location.reload()};

  var session=null;
  try{session=JSON.parse(sessionStorage.getItem("bl-demo-session")||"null")}catch(e){}
  var parentOf=function(p){return p.split("/").slice(0,-1).join("/")};
  var lastSeg=function(p){return p.split("/").pop()};
  var clone=function(o){return o==null?o:JSON.parse(JSON.stringify(o))};
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms||0)})};

  async function readDoc(path){await ready;await wait(5);return Object.prototype.hasOwnProperty.call(D,path)?clone(D[path]):null}
  async function readCol(path){await ready;await wait(5);var out=[];for(var p in D){if(parentOf(p)===path)out.push({path:p,data:clone(D[p])})}return out}
  async function writeDoc(path,data){await ready;D[path]=clone(data);save();notify(path)}
  function setDeep(obj,key,val){var ks=key.split(".");var o=obj;for(var i=0;i<ks.length-1;i++){if(typeof o[ks[i]]!=="object"||o[ks[i]]===null)o[ks[i]]={};o=o[ks[i]]}o[ks[ks.length-1]]=val}

  var L=new Set();
  function notify(path){var par=parentOf(path);L.forEach(function(l){if((l.kind==="doc"&&l.path===path)||(l.kind==="col"&&l.path===par))l.kick()})}
  function rerunAll(){L.forEach(function(l){l.kick()})}
  function listen(kind,path,run,onErr){
    var t=null,busy=false,again=false,dead=false;
    var go=async function(){if(dead)return;if(busy){again=true;return}busy=true;try{await run()}catch(e){onErr&&onErr(e)}busy=false;if(again){again=false;go()}};
    var l={kind:kind,path:path,kick:function(){clearTimeout(t);t=setTimeout(go,40)}};
    L.add(l);go();return function(){dead=true;L.delete(l)};
  }
  var docSnap=function(path,data){return {id:lastSeg(path),exists:data!=null,data:function(){return clone(data)},metadata:{hasPendingWrites:false,fromCache:false}}};
  function colSnap(rows,q){
    var docs=rows.map(function(r){return {id:lastSeg(r.path),exists:true,_d:r.data,data:function(){return clone(this._d)}}});
    q.where.forEach(function(w){var f=w[0],op=w[1],v=w[2];docs=docs.filter(function(d){var x=d._d&&d._d[f];return op==="=="?x===v:op==="!="?x!==v:op===">"?x>v:op===">="?x>=v:op==="<"?x<v:op==="<="?x<=v:op==="in"?(v||[]).indexOf(x)>=0:op==="array-contains"?(x||[]).indexOf(v)>=0:true})});
    if(q.order.length)docs.sort(function(a,b){for(var i=0;i<q.order.length;i++){var f=q.order[i][0],dir=q.order[i][1];var x=a._d&&a._d[f],y=b._d&&b._d[f];if(x===y)continue;if(x==null)return 1;if(y==null)return -1;var c=x<y?-1:1;return dir==="desc"?-c:c}return 0});
    if(q.lim!=null)docs=docs.slice(0,q.lim);
    return {docs:docs,size:docs.length,empty:!docs.length,metadata:{hasPendingWrites:false,fromCache:false},docChanges:function(){return []},forEach:function(f){docs.forEach(f)}};
  }
  function docRef(path){return {id:lastSeg(path),path:path,
    get:async function(){return docSnap(path,await readDoc(path))},
    onSnapshot:function(cb,onErr){var last;return listen("doc",path,async function(){var d=await readDoc(path);var j=JSON.stringify(d);if(j===last)return;last=j;cb(docSnap(path,d))},onErr)},
    set:async function(d,o){var data=clone(d)||{};if(o&&o.merge){var cur=await readDoc(path);data=Object.assign({},cur||{},data)}await writeDoc(path,data)},
    update:async function(patch){var cur=await readDoc(path);if(cur==null){var e=new Error("No document to update");e.code="not-found";throw e}var next=clone(cur);Object.keys(patch||{}).forEach(function(k){setDeep(next,k,clone(patch[k]))});await writeDoc(path,next)},
    delete:async function(){delete D[path];save();notify(path)}}}
  function query(path,q){return {
    orderBy:function(f,dir){return query(path,Object.assign({},q,{order:q.order.concat([[f,dir||"asc"]])}))},
    where:function(f,op,v){return query(path,Object.assign({},q,{where:q.where.concat([[f,op,v]])}))},
    limit:function(n){return query(path,Object.assign({},q,{lim:n}))},
    get:async function(){return colSnap(await readCol(path),q)},
    onSnapshot:function(cb,onErr){var last;return listen("col",path,async function(){var r=await readCol(path);var j=JSON.stringify(r);if(j===last)return;last=j;cb(colSnap(r,q))},onErr)}}}
  var rid=function(){return Math.random().toString(36).slice(2)+Date.now().toString(36)};
  var db={
    doc:function(path){return docRef(path)},
    collection:function(path){return Object.assign(query(path,{order:[],where:[],lim:null}),{doc:function(id){return docRef(path+"/"+(id||rid()))},add:async function(d){var id=rid();await writeDoc(path+"/"+id,clone(d));return {id:id}}})}
  };

  var user={me:async function(){return session?{id:session.id,name:session.name,avatarUrl:null}:{id:"web",name:"",avatarUrl:null}},can:async function(){return true},canEdit:async function(){return true}};
  var downloads={save:async function(o){var data=o.data;var blob=data instanceof Blob?data:new Blob([data],{type:o.mimeType||"application/octet-stream"});var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=o.filename||"archivo";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);return true}};
  /* Subir archivos: se quedan en este navegador como data: URL (no se suben a ningún servidor) */
  var assets={upload:async function(file){return await new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res({id:"demo-"+rid(),url:String(r.result)})};r.onerror=rej;r.readAsDataURL(file)})}};

  function note(msg){try{if(typeof window.toast==="function")window.toast(msg)}catch(e){}}
  var DEMO_MSG="En la versión de prueba esto no se ejecuta: en la app real lo hace el servidor.";

  /* IA: respuestas de ejemplo, sin llamar a ningún modelo */
  var sample=async function(input,opts){opts=opts||{};await wait(700);
    var last=Array.isArray(input)?String((input[input.length-1]||{}).content||""):String(input||"");
    var text=opts.json?"{}":"Esta es la versión de prueba de Brandloop, así que no hay IA conectada.\n\nEn la app real, aquí responde Claude con los datos de la marca (plan, parrilla, competencia, métricas) y con las herramientas que tenga permitidas."+(last?"\n\nTu pregunta fue: «"+last.slice(0,160)+"»":"");
    if(opts.onText)opts.onText({text:text});return {text:text}};
  sample.json=async function(){await wait(500);throw {code:"demo",message:DEMO_MSG}};
  sample.limits=async function(){return {tools:true}};
  var social={call:async function(mode){await wait(300);if(mode==="status")return {ok:true,demo:true,meta:{connected:false}};throw {code:"social",message:DEMO_MSG}}};
  var mcp={callTool:async function(){throw {code:"server_not_found",message:DEMO_MSG}}};

  /* Funciones del servidor (BL_FN / BL_TOOL / fetch a /functions/v1/*): respuestas simuladas */
  var FN={
    "bl-escucha":function(b){return b&&b.mode==="estado"?{ok:true,corriendo:false,at:Date.now()-36e5}:{ok:true,demo:true,mensaje:DEMO_MSG}},
    "bl-geo":function(b){return b&&b.mode==="estado"?{ok:true,corriendo:false}:{ok:true,demo:true}},
    "bl-intake":function(b){return {ok:true,estado:"listo",pendientes:[],urls:[]}},
    "bl-alta":function(b){return b&&b.mode==="estado"?{ok:true,altas:[]}:{ok:true,demo:true}},
    "bl-documento":function(b){if(b&&b.mode==="html")return {html:"<!doctype html><meta charset=utf-8><body style='font:16px system-ui;padding:40px'><h1>Documento de ejemplo</h1><p>En la app real, aquí se abre el documento generado con la marca.</p></body>"};return {ok:true,demo:true}},
    "bl-ads":function(b){return b&&b.que==="deshacer"?{ok:true}:{error:{code:"demo"}}},
    "bl-office":async function(b){
      /* &platica=1: respuestas escritas a mano con los datos de ejemplo, para ver la pantalla sin llamar a la IA */
      if(b&&b.mode==="chat"){var R={sofia:{t:"Hay más cosas buenas que malas. De 26 menciones en 30 días, 14 son positivas y 3 negativas.\n\nLas 3 quejas son por lo mismo: la espera en WhatsApp. Yo empezaría por ahí.",abre:{vista:"escucha"}},bruno:{t:"En parte. «Formulario Suscripción mensual» ya trajo 38 leads.\n\n«Formulario Taller de barismo» lleva Q460 y no ha traído ninguno. Ese es el que hay que cambiar.",abre:{vista:"ads"}}}[b.agent]||{t:"Esta es una respuesta de ejemplo."};await new Promise(function(k){setTimeout(k,/[?&]lento=1/.test(location.search)?9e4:2600)});var y=Date.now();return {m:[{r:"u",t:String(b.text||""),at:y-1},{r:"a",t:R.t+"\n\n(Respuesta de ejemplo)",at:y,abre:R.abre}]}}
      if(b&&b.mode==="avisos"&&/[?&]platica=1/.test(location.search))return {avisos:[]};
      if(!b||b.mode!=="avisos")return {ok:true,demo:true,text:"Respuesta de ejemplo de un agente."};
      /* los mismos avisos que arma el servidor, con los anuncios de ejemplo de la marca */
      var l=[];for(var i=0;i<6;i++){var a=await readDoc("clients/"+b.cid+"/ads/a"+i);if(a&&a.name)l.push(a)}
      var malo=l.find(function(a){return a.status==="active"&&!a.leads&&!a.messages}),bueno=l.filter(function(a){return a.status==="active"&&a.leads>0})[0];
      var bien={id:"bien-demo",de:"sofia",tipo:"buena",tono:"buena",t:"9 menciones en 7 días",que:"Se está hablando más de la marca.",porque:"9 menciones en 7 días, y ninguna es negativa. Hablan de la cata de los sábados.",propone:"Aprovecharlo con un post esta semana. Nada sale sin tu sí.",abre:{vista:"escucha"},nivel:0};
      /* así se ve el registro del agente de pauta cuando ya hizo un cambio */
      var bruno=malo&&bueno?{id:"pauta-demo",de:"bruno",tipo:"hecho",tono:"informa",t:"«"+malo.name+"» dejó de traer leads",que:"Pasé dinero al anuncio que sí funciona.",paso:"«"+malo.name+"» dejó de traer leads el 19.",porque:"Desde ese día gastó Q"+malo.spent+" y "+malo.clicks+" personas entraron, pero ninguna dejó sus datos.",hizo:"Pasé Q30 al día a «"+bueno.name+"», que sí está trayendo. El total no subió.",deshacer:"demo",abre:{vista:"ads"},nivel:1}:null;
      return {avisos:bruno?[bruno,bien]:[bien]};
    },
    "bl-research":function(){return {ok:true,demo:true}}
  };
  if(window.BL_DEMO_FN)Object.assign(FN,window.BL_DEMO_FN);
  window.BL_FN=async function(name,body){await wait(400);var f=FN[name];if(!f){note(DEMO_MSG);throw {code:"demo"}}var r=await f(body||{});if(r&&r.error)throw {code:r.error.code||"failed"};if(r&&r.demo)note(DEMO_MSG);return r};
  window.BL_TOOL=async function(){await wait(300);note(DEMO_MSG);throw {code:"demo",message:DEMO_MSG}};
  var realFetch=window.fetch.bind(window);
  window.fetch=function(u,o){var s=String(u&&u.url||u);if(s.indexOf(window.BL_SB_URL+"/functions/")===0||/supabase\.co/.test(s)){var name=(s.split("/functions/v1/")[1]||"").split(/[?/]/)[0];var body={};try{body=JSON.parse(o&&o.body||"{}")}catch(e){}var r=FN[name]?FN[name](body):{error:{code:"demo",message:DEMO_MSG}};if(!FN[name])note(DEMO_MSG);return wait(400).then(function(){return new Response(JSON.stringify(r),{status:FN[name]?200:503,headers:{"content-type":"application/json"}})})}return realFetch(u,o)};

  var API={use:async function(name){return {sample:sample,social:social,mcp:mcp,db:db,user:user,downloads:downloads,assets:assets}[name]||null}};
  /* window.BL_CLAUDE es el que usa el arranque de la demo; window.claude se intenta también (en la vista previa de claude.ai el visor puede ocuparlo) */
  window.BL_CLAUDE=API;try{window.claude=API}catch(e){}

  /* Inicio de sesión de prueba: mismo cifrado que la app real, con usuarios de ejemplo */
  window.BL_EMAIL=function(u){return u+"@demo.brandloop"};
  window.BL_VERIFIER=async function(){return "demo"};
  window.BL_AUTH=async function(u,pass,unwrap){var rec=await readDoc("vault_users/"+u);if(!rec||rec.disabled)throw {code:"bad"};await unwrap(rec,pass);session={id:"demo-"+u,name:rec.name||u};try{sessionStorage.setItem("bl-demo-session",JSON.stringify(session))}catch(e){}rerunAll()};
  window.BL_SIGNOUT=async function(){session=null;try{sessionStorage.removeItem("bl-demo-session")}catch(e){}};
  window.BL_SET_VERIFIER=async function(){};

  /* Franja de aviso arriba: deja claro que es la versión de prueba */
  function banner(){if(document.getElementById("bl-demo-bar"))return;var b=document.createElement("div");b.id="bl-demo-bar";
    b.innerHTML='<span><b>Versión de prueba</b> · datos de ejemplo</span><span class="bl-demo-users">Directora: <code>directora</code> / <code>brandloop-demo</code> · Cliente: <code>cliente</code> / <code>brandloop-demo</code></span><button type="button" id="bl-demo-reset">Reiniciar datos</button>';
    var st=document.createElement("style");st.textContent="@media(max-width:760px){body:has(#bl-paseo) #bl-demo-bar{bottom:auto!important;top:3px}}#bl-demo-bar{position:fixed;left:14px;bottom:10px;z-index:99999;display:flex;gap:10px;align-items:center;flex-wrap:wrap;max-width:min(560px,calc(100vw - 24px));padding:5px 6px 5px 12px;border-radius:999px;background:rgba(29,22,17,.92);color:#f6efe6;font:500 12px/1.3 system-ui,-apple-system,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25)}#bl-demo-bar .bl-demo-users{display:none}#bl-demo-bar:hover .bl-demo-users,#bl-demo-bar:focus-within .bl-demo-users{display:inline}#bl-demo-bar code{background:rgba(255,255,255,.12);padding:1px 6px;border-radius:6px;font:12px ui-monospace,monospace}#bl-demo-bar button{border:0;border-radius:999px;padding:4px 10px;background:#ff6a00;color:#fff;font:600 12px system-ui,sans-serif;cursor:pointer}@media(max-width:720px){#bl-demo-bar .bl-demo-users{display:none}}";
    document.head.appendChild(st);document.body.appendChild(b);var rb=document.getElementById("bl-demo-reset"),armed=0;rb.onclick=function(){if(Date.now()-armed<5000){window.BL_DEMO_RESET();return}armed=Date.now();rb.textContent="Toca otra vez para borrar tus cambios";setTimeout(function(){rb.textContent="Reiniciar datos"},5000)}}
  if(document.body)banner();else document.addEventListener("DOMContentLoaded",banner);
})();
