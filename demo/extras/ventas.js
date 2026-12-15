/* Brandloop · VERSIÓN DE PRUEBA · datos de ejemplo extra del grupo «ventas»
   Pipeline (prospectos con siguiente paso y días en la etapa), indicadores con meta y explicación, y cotización.
   Todas las personas, empresas y cifras son INVENTADAS. Brandloop usa dólares; las demás marcas, quetzales. */
(function(){
var s=window.BL_DEMO_SEED;
var now=Date.now(),DAY=864e5;
var pad=function(n){return String(n).padStart(2,"0")};
var ymdT=function(t){var d=new Date(t);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
var monthKey=function(off){var d=new Date();d=new Date(d.getFullYear(),d.getMonth()+off,1);return d.getFullYear()+"-"+pad(d.getMonth()+1)};

var BR={
 "brandloop":{cur:"USD",base:3000,costT:40,costS:[33,35,34,38,44,48],
  products:["Agencia virtual con IA","Escucha social","Eye tracking predictivo","Visibilidad en IA"],
  cos:["Ferretería El Roble","Inmobiliaria Torre Sur","Cervecería Lago Azul","Laboratorios Ixcanul","Moda Quetzalí","Seguros Cumbre Alta","Colegio Bosque Claro","Tienda Nómada","Clínica Monteverde","Hotel Brisa Marina","Grupo Andino Sur","Distribuidora Ceibal","Agencia Rumbo Norte","Café Mirador"],
  quote:{to:"Inmobiliaria Torre Sur",contact:"Carlos Pérez",currency:"USD",iva:true,items:[{d:"Agencia virtual con IA · plan mensual",q:3,p:1200},{d:"Escucha social · 3 meses",q:3,p:350},{d:"Configuración y capacitación del equipo",q:1,p:600}],notes:"Pago mensual por adelantado. Arranque en 5 días hábiles después de firmar. Precios en dólares."}},
 "cafe-volcan":{cur:"GTQ",base:6000,costT:300,costS:[240,255,250,280,320,350],
  products:["Caja regalo Volcán","Suscripción mensual","Café para oficinas","Taller de barismo"],
  cos:["Hotel Las Brisas","Oficinas Torre Norte","Coworking Central","Restaurante El Patio","Colegio Montealto","Agencia Rumbo","Distribuidora Maya","Grupo Andino","Panadería La Espiga","Bufete Ríos & Asociados","Clínica Dental Sonrisa","Gimnasio Pulso","Tienda Rincón Chapín","Eventos Aurora"]},
 "clinica-aurora":{cur:"GTQ",base:8000,costT:300,costS:[230,250,245,275,315,345],
  products:["Chequeo ejecutivo","Plan familiar","Pediatría","Chequeos para empresas"],
  cos:["Constructora Pilar","Banco Ejemplo Rural","Call center Conecta","Colegio Montealto","Hotel Las Brisas","Fábrica Textil Sur","Grupo Andino","Agencia Rumbo","Oficinas Torre Norte","Distribuidora Maya","Coworking Central","Logística Express GT","Familia Morales","Restaurante El Patio"]},
 "nube-seguros":{cur:"GTQ",base:10000,costT:300,costS:[220,240,238,270,310,340],
  products:["Gastos médicos pyme","Seguro de auto en línea","Vida colectivo","Reclamos en la app"],
  cos:["Pyme Diseño Ágil","Transportes Rápidos","Software Quetzal","Colegio Montealto","Agencia Rumbo","Coworking Central","Grupo Andino","Distribuidora Maya","Clínica Dental Sonrisa","Restaurante El Patio","Constructora Pilar","Hotel Las Brisas","Logística Express GT","Tienda Rincón Chapín"]}
};

/* etapa, origen, días en la etapa, factor de valor, siguiente paso, persona, cargo */
var T=[
 ["lead","Instagram",2,.5,"Escribirle por WhatsApp hoy","Ana López","Dueña"],
 ["lead","Web",5,1.2,"Llamar para entender qué necesita","Carlos Pérez","Gerente general"],
 ["lead","LinkedIn",1,.8,"Mandar mensaje de bienvenida","Sofía Méndez","Gerente de marketing"],
 ["lead","Facebook",9,.4,"Segundo intento de contacto","Jorge Ramírez","Administrador"],
 ["contact","Referido",4,1.5,"Agendar reunión esta semana","Lucía Ortiz","Directora comercial"],
 ["contact","Web",13,.9,"Proponerle dos horarios de reunión","Pablo Díaz","Gerente"],
 ["contact","Instagram",6,.6,"Enviarle un caso de éxito","Elena Cruz","Coordinadora"],
 ["meeting","LinkedIn",3,2,"Preparar la propuesta a la medida","Mario Gómez","Director de operaciones"],
 ["meeting","Evento",8,1.1,"Mandar el resumen de la reunión","Daniela Soto","Jefa de compras"],
 ["proposal","Referido",5,2.4,"Llamar para resolver dudas del precio","Andrea Fuentes","Gerente financiera"],
 ["proposal","Web",16,1.3,"Enviar la cotización actualizada","Ricardo Lima","Dueño"],
 ["won","Referido",10,2.2,"Dar la bienvenida y agendar el arranque","Valeria Paz","Directora general"],
 ["won","LinkedIn",21,1.6,"Pedirle un testimonio","Tomás Herrera","Gerente de marca"],
 ["lost","Facebook",12,.7,"Preguntar qué faltó y volver en 3 meses","Gabriela Rey","Compras"]
];
var LOSS="Eligió una opción más barata por ahora.";
var ROUTE=["lead","contact","meeting","proposal"];

function deals(D,id,b){
  var C="clients/"+id;
  T.forEach(function(t,k){
    var st=t[0],days=t[2],stAt=now-days*DAY-k*36e5;
    var end=st==="won"||st==="lost"?3:ROUTE.indexOf(st);
    var hist=[],at=stAt;
    for(var j=end;j>=0;j--){hist.unshift({stage:ROUTE[j],at:at});at-= (4+((k+j)%5))*DAY}
    if(st==="won"||st==="lost")hist.push({stage:st,at:stAt});else hist[hist.length-1].at=stAt;
    var created=hist[0].at;
    var v=Math.round(b.base*t[3]/100)*100;
    var prod=b.products[k%4];
    D[C+"/deals/d"+k]={name:t[5],company:b.cos[k],role:t[6],email:"contacto"+k+"@ejemplo.com",phone:"5555 00"+(10+k),
      question:"Me interesa "+prod.charAt(0).toLowerCase()+prod.slice(1)+".",product:prod,campaign:k%3===1?"Pauta del mes":"",
      value:v,currency:b.cur,source:t[1],stage:st,close:ymdT(now+(8+k*3)*DAY),next:t[4],nextDate:st==="won"||st==="lost"?"":ymdT(now+((k%3)+1)*DAY),
      stageAt:stAt,history:hist,lossReason:st==="lost"?LOSS:"",registeredAt:created,createdAt:created,updatedAt:stAt};
  });
}

function pts(arr){var off=arr.length-1;return arr.map(function(v,j){return {m:monthKey(j-off),v:v}})}
function metrics(D,id,b){
  var C="clients/"+id,cu=b.cur==="USD"?"$":"Q",p0=b.products[0];
  var M={
   m1:{name:"Prospectos nuevos",channel:"Web",unit:"prospectos",target:"10",order:1,src:"pipe:new",points:pts([5,6,8,7,9,9]),
     what:"Personas o empresas que mostraron interés este mes: mensajes, formularios y referidos.",
     why:"Subió porque la pauta de mensajes en Instagram trae más interesados.",
     todo:"Responde cada mensaje en menos de una hora y sube la pauta de mensajes en Instagram, que es la que más prospectos trae."},
   m2:{name:"Reuniones o demos",channel:"LinkedIn",unit:"reuniones",target:"6",order:2,src:"pipe:meet",points:pts([4,5,6,5,4,3]),
     what:"Reuniones o demostraciones que se hicieron con prospectos este mes.",
     why:"Bajó porque varios prospectos se quedaron en Contactado: nadie les propuso un horario concreto.",
     todo:"Esta semana, propón dos horarios a cada prospecto que está en Contactado."},
   m3:{name:"Tasa de cierre",channel:"Web",unit:"%",target:"50",order:3,src:"pipe:close",points:pts([38,42,45,50,55,60]),
     what:"De cada 100 prospectos que ya decidieron, cuántos compraron. Es la misma tasa que muestra el Pipeline.",
     why:"Subió porque las propuestas que incluyen un caso de éxito se cierran más.",
     todo:"Incluye un caso de éxito parecido al prospecto en cada propuesta."},
   m4:{name:"Costo por prospecto",channel:"Facebook",unit:cu,target:String(b.costT),order:4,inverse:true,points:pts(b.costS),
     what:"Lo que cuesta en pauta conseguir a cada persona interesada. Aquí, entre más bajo, mejor.",
     why:"Subió porque la pauta en Facebook trae menos mensajes por cada "+(cu==="$"?"dólar":"quetzal")+" invertido.",
     todo:"Pasa una parte del presupuesto de Facebook a Instagram, que trae prospectos más baratos."},
   m5:{name:"Seguidores Instagram",channel:"Instagram",unit:"seguidores",target:"6000",order:5,points:pts([3100,3520,3940,4360,4780,5320]),
     what:"Personas que siguen la cuenta de Instagram de la marca.",
     why:"Crece a buen ritmo, unos 450 seguidores por mes, gracias a los reels de "+p0.toLowerCase()+".",
     todo:"A este ritmo llegas a la meta en dos meses. Sigue con dos reels por semana."},
   m6:{name:"Visitas a la web",channel:"Web",unit:"visitas",target:"5000",order:6,points:pts([1800,2300,2700,3100,3700,4300]),
     what:"Veces que alguien entró a la página web este mes.",
     why:"Suben cada mes, pero casi todos llegan desde Instagram y se van sin escribir.",
     todo:"Pon un botón de WhatsApp visible en la página de inicio para no perder a esos visitantes."}
  };
  for(var k in M)D[C+"/metrics/"+k]=M[k];
}

window.BL_DEMO_SEED=async function(){
  var D=await s();
  for(var id in BR){
    var b=BR[id];deals(D,id,b);metrics(D,id,b);
    if(b.quote){var q=D["clients/"+id+"/docs/quote"]||{};for(var f in b.quote)q[f]=b.quote[f];D["clients/"+id+"/docs/quote"]=q}
  }
  return D;
};
window.BL_DEMO_V=(window.BL_DEMO_V||"0")+"-ventas4";
})();
