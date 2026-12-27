/* Demo · Editor de video: simula la función bl-video en el navegador para recorrer la pantalla sin servidor.
   El video de muestra es un dibujo hecho para la demo; en la app real los pasos y los tiempos vienen de la máquina que edita. */
(function(){
  "use strict";
  var B="extras/video/",J={},AJ={porCuenta:2,periodo:"mes",cambios:1,estilo:"collage"},FJ={};
  var T="Aquí subes tu video tal como lo grabaste y vuelve editado con tus palabras más importantes, los colores de tu marca y cada palabra clave en su lugar".split(" ");
  var K={};
  T.forEach(function(w,i){if(/^(subes|editado|colores|clave)$/i.test(w))K[i]=1});
  var P=T.map(function(w,i){var o={w:w,s:+(i*10.2/T.length).toFixed(2)};if(K[i])o.k=1;return o});
  var ESC=[{t:"gancho",i:0,f:2.6,g:["Subes"]},{t:"carrusel",i:2.6,f:5.2,g:["Editado"]},{t:"papel",i:5.2,f:7.8,g:["Colores"]},{t:"marco",i:7.8,f:10.4,g:["Clave"]},{t:"cierre",i:10.4,f:12,g:[]}];
  var PASOS=[["preparar",2],["escribir",3],["guion",2.5],["cortar",2],["recortar",6],["revisar",2],["dibujar",9],["sonido",3],["entregar",1.5]];
  function mes(){var d=new Date();return Date.UTC(d.getFullYear(),d.getMonth()+1,1)+216e5}
  function cupo(cid){var u=lista(cid).filter(function(j){return j.st!=="subiendo"}).length;return {usados:u,tope:AJ.porCuenta,quedan:Math.max(0,AJ.porCuenta-u),periodo:AJ.periodo,renueva:AJ.periodo==="mes"?mes():0}}
  function lista(cid){return Object.keys(J).map(function(k){return J[k]}).filter(function(j){return j.cid===cid}).sort(function(a,b){return b.at-a.at})}
  function ahora(j){if(j.st==="subiendo")return {status:"subiendo",k:-1,pct:0};var s=(Date.now()-j.q)/1000;if(s<1.5)return {status:"en_cola",k:-1,pct:0};s-=1.5;for(var k=0;k<PASOS.length;k++){if(s<PASOS[k][1])return {status:"editando",k:k,pct:s/PASOS[k][1]};s-=PASOS[k][1]}return {status:"listo",k:PASOS.length,pct:1}}
  function avance(e){var a={paso:e.k>=0&&e.k<PASOS.length?PASOS[e.k][0]:"",pct:e.pct};if(e.k>0)a.original=13.6;if(e.k>1)a.palabras=e.k>5?P:P.map(function(w){return {w:w.w,s:w.s}});if(e.k>3)a.cortes=[[0,4.1],[4.9,9.6],[10.4,13.6]];if(e.k>5){a.escenas=ESC;a.final=12;a.revision={arreglos:1,pendientes:0}}if(e.k>=6)a.vistas=[0,1,2,3].map(function(i){return B+"vista-"+i+".jpg"});return a}
  function fila(j){var e=ahora(j);return {id:j.id,name:j.name,status:e.status,estilo:j.estilo,paso:"",pct:e.pct,createdAt:j.at,poster:e.status==="listo"?B+"vista-1.jpg":"",final:e.status==="listo"?B+"editado.mp4":""}}
  window.BL_DEMO_FN=Object.assign(window.BL_DEMO_FN||{},{"bl-video":function(b){
    var j=J[b.id],cid=b.cid;
    if(b.mode==="ajustes"){if(b.ajustes)AJ=Object.assign({},b.ajustes);return {ajustes:AJ,editor:true}}
    if(b.mode==="estilo"){FJ[cid]=b.estilo||"";return {ok:true}}
    if(b.mode==="estado")return {fijo:FJ[cid]||"",list:lista(cid).filter(function(x){return x.st!=="subiendo"}).map(fila),cupo:cupo(cid),estilo:AJ.estilo,abierto:true,editor:true,ajustes:AJ};
    if(b.mode==="subir"){if(!cupo(cid).quedan)return {error:{code:"sin_cupo"}};var id="demo-"+Date.now();J[id]={id:id,cid:cid,name:String(b.name||"Video").replace(/\.[a-z0-9]+$/i,""),st:"subiendo",at:Date.now(),cam:0};return {id:id,url:"",fotos:[]}}
    if(!j||j.cid!==cid)return {error:{code:"no_existe"}};
    if(b.mode==="encolar"){j.st="ok";j.estilo=b.estilo;j.q=Date.now();return {ok:true}}
    if(b.mode==="cambios"){if(j.cam>=AJ.cambios)return {error:{code:"sin_cambios"}};j.cam++;j.estilo=b.estilo||j.estilo;j.q=Date.now();return {ok:true}}
    if(b.mode==="detalle"){var e=ahora(j),ok=e.status==="listo";return {id:j.id,name:ok?"Tu marca, bien editada":j.name,status:e.status,estilo:j.estilo,avance:avance(e),original:B+"original.mp4",final:ok?B+"editado.mp4":"",poster:ok?B+"vista-1.jpg":"",caption:ok?"Graba con tu celular y nosotros lo dejamos listo para publicar. ¿Qué tema te gustaría contar esta semana?":"",hashtags:["VideoMarketing","Marca"],postId:"",cambios:Math.max(0,AJ.cambios-j.cam),createdAt:j.at}}
    return {ok:true}}});
})();
