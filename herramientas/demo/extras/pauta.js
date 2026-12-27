/* Demo · «Comparar posts» de pauta. TODO es INVENTADO: marcas de ejemplo (Café Volcán y Clínica Aurora), números hechos a mano.
   Fotos de los anuncios: plantilla libre «Business Casual» de Start Bootstrap (MIT), con textos de las marcas de ejemplo.
   Misma forma que clients/<id>/docs/pautaposts, lo que guarda la función bl-ads al leer Meta. Dinero en centavos. */
(function(){
"use strict";
var seed=window.BL_DEMO_SEED;if(!seed)return;
var G=function(n){return new Date(Date.now()-6*36e5-n*864e5).toISOString().slice(0,10)};
/* r: resultados por día, el último es ayer · g: gasto por día en quetzales · ctr: clics por cada mil vistas (al inicio, al final) */
function dias(r,g,cpm,c0,c1){return r.map(function(x,i){var q=(g+((i*37)%9-4)*g*.012)*100|0,imp=Math.round(q/(cpm*100)*1000),k=i/(r.length-1||1);return {f:G(r.length-i),gasto:q,imp:imp,clics:Math.round(imp*(k>.62?c1:c0)/1000),res:x}})}
function post(id,nombre,tipo,img,d,g,frec,x){return Object.assign({id:id,nombre:nombre,camp:nombre,tipo:tipo,activa:true,aprendiendo:false,diario:g,total:null,dias:d,frec:frec,frec7:frec["7"]||null,posts:[{id:id+"-1",nombre:nombre,img:"extras/pauta/"+img+".webp",activo:true}],enlace:""},x||{})}
window.BL_DEMO_SEED=async function(){var D=await seed();
  var base={ejemplo:true,at:Date.now(),hoy:G(0),moneda:"GTQ",factor:100,vivo:false,nivel:"aprobar",tope:3000,motivo:""};
  D["clients/cafe-volcan/docs/pautaposts"]=Object.assign({},base,{posts:[
    post("ej-catas","Catas en la tienda","lead","catas",dias([1,2,2,1,3,2,2,1,2,3,2,2,3,2,2,1,3,2,2,3,2,3,2,2,3,2,3,3],42,19,17,18),42,{"7":1.6,"14":2.1,"30":2.9}),
    post("ej-taller","Taller de barismo","lead","taller",dias([2,2,3,2,2,1,2,3,2,2,1,2,2,2,1,2,2,1,1,0,1,0,0,0,0,0,0,0],38,22,16,7),38,{"7":4.2,"14":5.1,"30":6.8}),
    post("ej-oficinas","Café para oficinas","lead","oficinas",dias([1,2,1,2,2,1,2,2,1,2,3,1,2,2,1,2,2,3,2,1,2,2,3,2,1,3,2,2],38,21,15,15),38,{"7":1.9,"14":2.4,"30":3.2}),
    post("ej-suscripcion","Suscripción mensual","lead","suscripcion",dias([1,0,2],35,24,14,14),35,{"7":1.2,"14":1.2,"30":1.2}),
    post("ej-desayuno","Desayuno en el jardín","mensaje","desayuno",dias([3,4,3,5,4,4,3,5,4,6,4,5,3,4,5,4,6,5,4,5],30,17,20,21),30,{"7":1.8,"14":2.5,"30":3})]});
  D["clients/clinica-aurora/docs/pautaposts"]=Object.assign({},base,{tope:2000,posts:[
    post("ej-chequeo","Chequeo familiar","lead","chequeo",dias([2,1,2,2,1,2,3,2,1,2,2,2,1,2,1,1,2,1,1,0,1,0,0,0,0,0,0,0],45,26,13,5),45,{"7":4.6,"14":5.9,"30":7.7})]});
  return D};
})();
