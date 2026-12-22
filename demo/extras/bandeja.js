/* Versión de prueba: comentarios de ejemplo para «Comentarios de las marcas» (bandeja de la directora)
   y para «Contenidos del próximo mes». Textos inventados para marcas de ejemplo. */
(function(){
var s=window.BL_DEMO_SEED;
window.BL_DEMO_SEED=async function(){var D=await s();var now=Date.now(),h=36e5;
 var t=new Date(now-6*h),y=t.getUTCFullYear(),m=t.getUTCMonth()+2;if(m>12){m=1;y++}var mes=y+"-"+(m<10?"0":"")+m;
 var add=function(cid,items,notas){var C="clients/"+cid;if(!D[C])return;
  D[C+"/wishes/"+mes]=Object.assign({month:mes,items:items,updatedAt:now-2*h,by:"cliente"},notas||{});
  var p=D[C+"/posts/p09"];if(p){p.changeLog=[{txt:"Cambiemos la foto por una del local y quitemos el precio, todavía no está confirmado.",at:now-5*h,by:"cliente-"+cid}];p.status="changes"}};
 add("cafe-volcan",[
  {id:"d1",kind:"lanzamiento",text:"Lanzamos el café de la cosecha nueva la segunda semana. Queremos que se note que es de edición limitada.",date:mes+"-10",at:now-3*h,by:"cliente",role:"member",imgs:[]},
  {id:"d2",kind:"ejemplo",text:"Nos gustó cómo esta marca muestra el proceso del grano en video corto.",link:"https://instagram.com/",at:now-26*h,by:"cliente",role:"member",imgs:[]}],
  {avoid:"No hablar del precio del café en tienda; va a cambiar.",goal:"",material:"Fotos de la finca y del tueste",notesAt:now-27*h,notesBy:"cliente",notesRole:"member"});
 add("clinica-aurora",[
  {id:"d3",kind:"fecha",text:"Jornada de chequeo gratis para mayores de 60.",date:mes+"-18",at:now-8*h,by:"cliente",role:"member",imgs:[]},
  {id:"d4",kind:"tema",text:"Consejos para cuidar la presión en la temporada de lluvias.",at:now-30*h,by:"cliente",role:"member",imgs:[]}]);
 return D};
})();
