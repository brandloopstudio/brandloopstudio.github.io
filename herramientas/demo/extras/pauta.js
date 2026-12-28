/* Demo · «Comparativa de pauta». TODO es INVENTADO: marcas de ejemplo (Café Volcán y Clínica Aurora), números hechos a mano.
   Fotos de los anuncios: plantilla libre «Business Casual» de Start Bootstrap (MIT) y, en «Caja de regalo», la taza de scikit-image (CC0), con textos de las marcas de ejemplo.
   Misma forma que clients/<id>/docs/pautaposts, lo que guarda la función bl-ads al leer Meta. Dinero en centavos. */
(function(){
"use strict";
var seed=window.BL_DEMO_SEED;if(!seed)return;
var G=function(n){return new Date(Date.now()-6*36e5-n*864e5).toISOString().slice(0,10)};
/* r: resultados por día, el último es ayer · g: gasto por día en quetzales · ctr: clics por cada mil vistas (al inicio, al final) */
function dias(r,g,cpm,c0,c1){return r.map(function(x,i){var q=(g+((i*37)%9-4)*g*.012)*100|0,imp=Math.round(q/(cpm*100)*1000),k=i/(r.length-1||1);return {f:G(r.length-i),gasto:q,imp:imp,clics:Math.round(imp*(k>.62?c1:c0)/1000),res:x}})}
function post(id,nombre,tipo,img,d,g,frec,x){return Object.assign({id:id,nombre:nombre,camp:nombre,tipo:tipo,activa:true,aprendiendo:false,diario:g,total:null,dias:d,frec:frec,frec7:frec["7"]||null,posts:[{id:id+"-1",nombre:nombre,img:"extras/pauta/"+img+".webp",activo:true,ids:["demo-"+id]}],enlace:""},x||{})}
/* un cambio de pauta, con la misma forma que guarda bl-ads (docs/pautamov) */
function mv(id,tipo,hace,paso,porque,que,aj,x){var d=new Date(Date.now()-hace*864e5);d.setHours(7,0,0,0);if(d>Date.now())d=new Date(Date.now()-6e5);return Object.assign({id:id,tipo:tipo,dia:G(hace),at:+d,estado:"hecho",paso:paso,porque:porque,hace:que,ajustes:aj.map(function(a){return {id:a[0],nombre:a[1],antes:a[2],despues:a[3],pausar:a[3]==null}}),guarda:0,deshacer:true,nota:""},x||{})}
var ANTES=[mv("m0","mover",13,"«Vaso reutilizable» ya no está generando leads: gastó Q 210 en 7 días y no llegó ninguno.","","Se paró «Vaso reutilizable» y «Catas en la tienda» recibió Q 7 más al día. Con esto ya recibió todo.",[["ej-vaso","Vaso reutilizable",7,null],["ej-catas","Catas en la tienda",35,42]],{deshacer:false})];
window.BL_DEMO_SEED=async function(){var D=await seed();
  var base={ejemplo:true,at:Date.now(),hoy:G(0),moneda:"GTQ",factor:100,vivo:true,nivel:"auto",minDiario:8,tope:3000,motivo:""};
  D["clients/cafe-volcan/docs/pautaposts"]=Object.assign({},base,{antes:ANTES,casos:[
    {t:"Una se estancó",a:"ej-taller",b:"ej-catas",u:{"ej-taller":{activa:false,parada:G(0)},"ej-catas":{diario:50.4}},avisos:[mv("m1","mover",0,"«Taller de barismo» ya no está generando leads: gastó Q 268 en 7 días y no llegó ninguno.","Menos gente le da clic: de 1.4 % bajó a 0.7 %.","Se paró «Taller de barismo» y «Catas en la tienda» recibió Q 8.40 más al día. Los otros Q 29.60 no se gastan: se le van sumando de a poco.",[["ej-taller","Taller de barismo",38,null],["ej-catas","Catas en la tienda",42,50.4]],{guarda:29.6})]},
    {t:"Ambas van bien",a:"ej-oficinas",b:"ej-catas"},
    {t:"Una cuesta más",a:"ej-regalo",b:"ej-catas",avisos:[mv("m2","mover",0,"«Caja de regalo» y «Catas en la tienda» están generando leads, pero una cuesta más.","","Pasar Q 8.40 al día de «Caja de regalo» a «Catas en la tienda». El total no sube.",[["ej-regalo","Caja de regalo",40,31.6],["ej-catas","Catas en la tienda",42,50.4]],{estado:"espera",sugerencia:true,deshacer:false,hecho:"Se pasó Q 8.40 al día de «Caja de regalo» a «Catas en la tienda». El total no subió."})]},
    {t:"Ninguna genera",a:"ej-taller",b:"ej-mesa",u:{"ej-taller":{activa:false,parada:G(0)},"ej-mesa":{activa:false,parada:G(0)}},avisos:[mv("m3","parar",0,"Ninguna está generando leads: «Taller de barismo» y «Reserva tu mesa».","","Se pararon «Taller de barismo» y «Reserva tu mesa». Lo que sigue es escoger otra; la nueva se enciende solo con tu sí.",[["ej-taller","Taller de barismo",38,null],["ej-mesa","Reserva tu mesa",30,null]])]},
    {t:"Una sola",a:"ej-taller",u:{"ej-taller":{activa:false,parada:G(0)}},avisos:[mv("m4","parar",0,"«Taller de barismo» ya no está generando leads: gastó Q 268 en 7 días y no llegó ninguno.","","Se paró «Taller de barismo». Lo que sigue es escoger otra; la nueva se enciende solo con tu sí.",[["ej-taller","Taller de barismo",38,null]])]},
    {t:"Todavía es pronto",a:"ej-suscripcion",b:"ej-catas"},
    {t:"Falla el registro",a:"ej-oficinas",b:"ej-regalo",u:{"ej-oficinas":{registro:"sitio",dias:dias([1,2,1,2,2,1,2,2,1,2,3,1,2,2,1,2,2,3,2,1,0,0,0,0,0,0,0,0],38,21,15,15)}},avisos:[mv("m5","revisar",0,"Hay que revisar cómo se registran los leads.","","No se tocó la pauta. Conviene probar el formulario o la página.",[],{estado:"aviso",deshacer:false})]}],posts:[
    post("ej-catas","Catas en la tienda","lead","catas",dias([1,2,2,1,3,2,2,1,2,3,2,2,3,2,2,1,3,2,2,3,2,3,2,2,3,2,3,3],42,19,17,18),42,{"7":1.6,"14":2.1,"30":2.9}),
    post("ej-taller","Taller de barismo","lead","taller",dias([2,2,3,2,2,1,2,3,2,2,1,2,2,2,1,2,2,1,1,0,1,0,0,0,0,0,0,0],38,22,16,7),38,{"7":4.2,"14":5.1,"30":6.8}),
    post("ej-oficinas","Café para oficinas","lead","oficinas",dias([1,2,1,2,2,1,2,2,1,2,3,1,2,2,1,2,2,3,2,1,2,2,3,2,1,3,2,2],38,21,15,15),38,{"7":1.9,"14":2.4,"30":3.2}),
    post("ej-suscripcion","Suscripción mensual","lead","suscripcion",dias([1,0,2],35,24,14,14),35,{"7":1.2,"14":1.2,"30":1.2}),
    post("ej-mesa","Reserva tu mesa","lead","mesa",dias([1,2,1,2,1,2,2,1,2,1,2,1,1,2,1,1,0,1,0,1,0,0,0,0,0,0,0,0],30,20,17,9),30,{"7":3.4,"14":4.2,"30":5.6}),
    post("ej-regalo","Caja de regalo","lead","regalo",dias([1,0,1,1,1,0,1,1,1,1,0,1,1,1,0,1,1,1,1,0,1,1,0,1,1,1,0,1],40,22,13,12),40,{"7":2.2,"14":2.9,"30":3.6}),
    post("ej-desayuno","Desayuno en el jardín","mensaje","desayuno",dias([3,4,3,5,4,4,3,5,4,6,4,5,3,4,5,4,6,5,4,5],30,17,20,21),30,{"7":1.8,"14":2.5,"30":3})]});
  /* los mismos posts, en la parrilla. «Desayuno en el jardín» queda fuera a propósito: así se ve un anuncio hecho directo en Meta */
  var ahora=Date.now(),pone=function(c,id,titulo,img,hace,red){D["clients/"+c+"/posts/pt-"+id]={title:titulo,date:G(hace),time:"10:00",status:"published",format:"Post",channel:red||"Instagram",lang:"es",variants:[{network:red||"Instagram",copy:titulo+". Texto de ejemplo.",hashtags:[]}],
      uploads:[new URL("extras/pauta/"+img+".webp",location.href).href],ad:{pautar:true,platform:"Meta",why:"Post de ejemplo con pauta.",objective:"Leads",by:"demo"},createdAt:ahora-hace*864e5,updatedAt:ahora-hace*864e5};
    D["office/"+c+"/queue/pt-"+id]={title:titulo,post:"pt-"+id,state:"done",applied:true,res:{ig:"demo-ej-"+id},at:ahora-hace*864e5}};
  pone("cafe-volcan","catas","Catas en la tienda","catas",24);pone("cafe-volcan","taller","Taller de barismo","taller",25);pone("cafe-volcan","oficinas","Café para oficinas","oficinas",22);pone("cafe-volcan","suscripcion","Suscripción mensual","suscripcion",3);
  pone("cafe-volcan","mesa","Reserva tu mesa","mesa",26);pone("cafe-volcan","regalo","Caja de regalo","regalo",23);
  pone("clinica-aurora","chequeo","Chequeo familiar","chequeo",23);
  D["clients/clinica-aurora/docs/pautaposts"]=Object.assign({},base,{tope:2000,posts:[
    post("ej-chequeo","Chequeo familiar","lead","chequeo",dias([2,1,2,2,1,2,3,2,1,2,2,2,1,2,1,1,2,1,1,0,1,0,0,0,0,0,0,0],45,26,13,5),45,{"7":4.6,"14":5.9,"30":7.7})]});
  return D};
})();
