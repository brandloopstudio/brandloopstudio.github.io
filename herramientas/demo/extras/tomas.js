/* Demo · Videos desde una idea: simula la función bl-tomas en el navegador para recorrer la pantalla sin servidor ni créditos.
   Las imágenes son las del ejemplo del editor de video; en la app real las hace ImagineArt. */
(function(){
  "use strict";
  var B="extras/video/",P={},C={conectada:true,vencio:false,creditos:153,cuenta:"Cuenta de ejemplo",lista:true},AJ={activo:true,tope_marca:40,imagen:"seedream-5.5",clip:"kling-3.0-pro"},N=0;
  var MOD=[{id:"seedream-5.5",nombre:"Seedream 5.5",tipo:"imagen"},{id:"kling-3.0-pro",nombre:"Kling 3.0 Pro",tipo:"clip"},{id:"omni-flash-1.2",nombre:"Omni Flash 1.2",tipo:"clip"}];
  var FIN="\nNo text, letters, logos, watermarks or user interfaces in the image.";
  /* &sinia=1 en demo-directa.html la enseña sin conectar */
  try{if(/[?&]sinia=1/.test(window.parent.location.search))C.conectada=C.lista=false}catch(e){}
  function id(){return "demo-"+(++N)+"-"+Date.now()}
  function est(t,s){return t==="clip"?+((AJ.clip==="kling-3.0-pro"?1:.17)*s).toFixed(2):.2}
  function toma(n,v,e,mas){var s=e.tipo==="clip"?+e.segundos||5:0,base=e.prompt||e.que;return Object.assign({id:id(),n:n,version:v,tipo:e.tipo||"imagen",que:e.que||"",base:base,prompt:base+FIN,nota:"",desde:null,segundos:s,modelo:"",estado:"borrador",est:est(e.tipo,s),real:null,url:"",mime:"",error:"",creado:new Date().toISOString()},mas||{})}
  function lista(t){t.estado="lista";t.real=t.est;t.url=t.tipo==="clip"?B+"editado.mp4":B+"vista-"+((t.n+t.version)%4)+".jpg"}
  function avanza(p){p.tomas.forEach(function(t){if(t.estado==="en_proceso"&&Date.now()-t.q>5000){lista(t);C.creditos=+(C.creditos-t.est).toFixed(2)}})}
  function nueva(cid,b){var p={id:id(),cid:cid,titulo:b.titulo,formato:b.formato,estado:"abierta",post:"",creado:new Date().toISOString(),ficha:{idea:b.idea,adn:b.adn,guion:b.guion},tomas:b.escenas.map(function(e,i){return toma(i+1,1,e)}),finales:[],cambios:[]};P[p.id]=p;return p}
  function siembra(cid){if(siembra[cid])return;siembra[cid]=1;
    var p=nueva(cid,{titulo:"La cosecha nueva, contada desde la finca",formato:"9:16",idea:{texto:"Lanzamos el café de la cosecha nueva la segunda semana. Queremos que se note que es de edición limitada.",tipo:"lanzamiento",fecha:"2027-01-10",enlace:"",imagenes:[],mes:"2027-01",id:"x",por:"cliente"},adn:{voz:"Cercana y sencilla, como quien explica un café en la barra.",colores:["#B5462B","#3B2A20","#F3E7D6"],evita:"Precios y promociones 2x1",texto:"Marca de ejemplo. Aquí aparece todo lo que se leyó del ADN: cómo suena, sus frases, sus temas y lo que no hace."},
      guion:"Este café no estaba aquí el mes pasado.\nLo cortamos a mano, solo cuando el grano está rojo.\nSe seca despacio, al sol de la mañana.\nCuando se acaba, toca esperar un año.\nReserva tu bolsa por mensaje.",
      escenas:[["Unas manos abren un saco de café recién llegado","Close-up of a woman's hands opening a burlap sack of green coffee, warm morning side light, natural photo"],["Una caficultora corta granos rojos","A Guatemalan woman picking ripe red coffee cherries on a misty hillside farm, natural photo, terracotta scarf"],["El café se seca al sol en el patio","Coffee beans drying on a wide patio at sunrise, a woman raking them, long soft shadows, natural photo"],["Queda una sola bolsa en la repisa","One kraft coffee bag left on a wooden shelf, soft window light, natural photo"],["Una mano toma la última bolsa","A hand taking a plain kraft coffee bag from a wooden counter, shallow depth of field, natural photo"]].map(function(e){return {que:e[0],prompt:e[1],tipo:"imagen"}})});
    p.tomas.slice(0,3).forEach(lista);var v=toma(2,2,{que:p.tomas[1].que,prompt:p.tomas[1].base,tipo:"clip",segundos:5},{desde:p.tomas[1].id});p.tomas.push(v);
    p.finales.push({id:id(),n:1,nombre:"cosecha-v1.mp4",url:B+"editado.mp4",creado:p.creado});p.cambios.push({id:id(),final:p.finales[0].id,texto:"La última escena más larga, para que dé tiempo de leer.",segundo:9,por:"directora",creado:p.creado,hecho:false},{id:id(),final:p.finales[0].id,texto:"Empezar con las manos, no con el paisaje.",segundo:0.5,por:"directora",creado:p.creado,hecho:true})}
  function ver(p){return JSON.parse(JSON.stringify({id:p.id,titulo:p.titulo,formato:p.formato,estado:p.estado,post:p.post,creado:p.creado,ficha:p.ficha,tomas:p.tomas,finales:p.finales,cambios:p.cambios}))}
  function fila(p){var ns={},ok={},f=null;p.tomas.forEach(function(t){ns[t.n]=1;if(t.estado==="lista"){ok[t.n]=1;if(!f&&t.tipo==="imagen")f=t}});return {id:p.id,titulo:p.titulo,formato:p.formato,estado:p.estado,creado:p.creado,escenas:Object.keys(ns).length,listas:Object.keys(ok).length,camino:p.tomas.some(function(t){return t.estado==="en_proceso"}),foto:f?f.url:"",clip:false,final:p.finales.length>0,cambios:p.cambios.filter(function(c){return !c.hecho}).length}}
  /* guion de ejemplo: en la app real lo escribe la IA con la idea y el ADN de la marca */
  window.BL_DEMO_GUION=async function(n){await new Promise(function(k){setTimeout(k,1800)});var E=[["¿Sabes quién tostó tu café?","Una tostadora saca una muestra de granos","A woman roaster pulling a sample of beans from a coffee roaster, warm light, natural photo"],["Aquí tiene nombre.","Primer plano de sus manos con los granos","Close-up of a woman's hands holding fresh roasted beans, natural photo"],["Y lo prueba antes que tú.","Ella prueba una taza junto a la ventana","A woman cupping coffee by a window, morning light, natural photo"],["Ven a la cata del sábado.","Una mesa larga con tazas servidas","A long wooden table with coffee cups ready for a tasting, natural photo"]],o=[];for(var i=0;i<n;i++)o.push({voz:E[i%4][0],que:E[i%4][1],prompt:E[i%4][2]});return {titulo:"Guion de ejemplo",escenas:o}};
  window.BL_DEMO_FN=Object.assign(window.BL_DEMO_FN||{},{"bl-tomas":function(b){
    var cid=b.cid,p=P[b.id],t,no=function(c){return {error:{code:c}}};siembra(cid);
    if(b.mode==="estado"){var L=Object.keys(P).map(function(k){return P[k]}).filter(function(x){return x.cid===cid&&x.estado!=="archivada"});L.forEach(avanza);var u=0;L.forEach(function(x){x.tomas.forEach(function(y){if(y.estado==="lista"||y.estado==="en_proceso")u+=y.est})});return {conexion:Object.assign({},C),ajustes:Object.assign({},AJ),usado:+u.toFixed(2),list:L.reverse().map(fila),modelos:MOD}}
    if(b.mode==="conectar"){C.conectada=C.lista=true;return {url:"https://imagine.art/mcp/authorize"}}
    if(b.mode==="desconectar"){C.conectada=C.lista=false;return {ok:true}}
    if(b.mode==="ajustes"){Object.assign(AJ,b.ajustes);return {ajustes:Object.assign({},AJ)}}
    if(b.mode==="crear")return {id:nueva(cid,b).id};
    if(!p||p.cid!==cid)return no("no_existe");t=p.tomas.filter(function(x){return x.id===b.toma})[0];
    if(b.mode==="pieza"||b.mode==="avance"){avanza(p);return ver(p)}
    if(b.mode==="ficha"){if(b.guion!=null)p.ficha.guion=b.guion;return {ok:true}}
    if(b.mode==="archivar"){p.estado="archivada";return {ok:true}}
    if(b.mode==="escena"){if(t){var n=toma(t.n,t.version,b.escena,{id:t.id,desde:t.desde,nota:t.nota});Object.assign(t,n)}else p.tomas.push(toma(Math.max.apply(null,[0].concat(p.tomas.map(function(x){return x.n})))+1,1,b.escena));return {ok:true}}
    if(b.mode==="quitar"){p.tomas=p.tomas.filter(function(x){return x!==t});return {ok:true}}
    if(b.mode==="cambio"||b.mode==="animar"){var V=p.tomas.filter(function(x){return x.n===t.n});if(V.some(function(x){return x.estado!=="lista"}))return no("hay_otra");var a=b.mode==="animar";p.tomas.push(toma(t.n,V.length+1,{que:t.que,prompt:t.base,tipo:a?"clip":t.tipo,segundos:a?5:t.segundos},{desde:t.id,nota:b.nota||"",prompt:b.nota?"Edit the reference image and keep everything else the same. Requested change: "+b.nota+"\nOriginal scene: "+t.base+FIN:t.base+FIN}));return {ok:true}}
    if(b.mode==="aprobar"){if(!C.conectada)return no("sin_conexion");if(!AJ.activo)return no("apagado");b.tomas.forEach(function(q){var x=p.tomas.filter(function(y){return y.id===q.id})[0];if(x){x.estado="en_proceso";x.q=Date.now()}});return {ok:true}}
    if(b.mode==="subir"){var f={id:id(),n:p.finales.length+1,nombre:b.name,url:B+"editado.mp4",creado:new Date().toISOString()};p.finales.push(f);return {final:f.id,url:""}}
    if(b.mode==="pedir"){p.cambios.push({id:id(),final:b.final,texto:b.texto,segundo:b.segundo,por:"directora",creado:new Date().toISOString(),hecho:false});return {ok:true}}
    if(b.mode==="hecho"){p.cambios.forEach(function(x){if(x.id===b.cambio)x.hecho=b.hecho});return {ok:true}}
    if(b.mode==="parrilla"){p.estado="parrilla";return {ok:true}}
    return {ok:true}}});
})();
