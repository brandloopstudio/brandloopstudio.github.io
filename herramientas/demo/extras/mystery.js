/* Versión de prueba: un resultado de ejemplo del agente Mystery Shopper para Café Volcán (marca inventada).
   En la app real lo escribe el agente (bl-agent, modo mystery) al cierre de cada mes. */
(function(){
var s=window.BL_DEMO_SEED;
var day=function(d){return new Date(Date.now()-6*3600e3-d*864e5).toISOString().slice(0,10)};
window.BL_DEMO_SEED=async function(){var D=await s();var t=day(2);
 D["clients/cafe-volcan/docs/mystery"]={date:t,month:t.slice(0,7),at:Date.now()-2*864e5,overall:68,source:"agente",
  verdict:"Se entiende rápido qué vende y se antoja, pero para comprar hay que buscar demasiado.",
  speed:{score:54,lcp:"4.1 s",fcp:"2.2 s",source:"PageSpeed Insights (Google), celular",url:"https://pagespeed.web.dev/"},
  channels:[
   {key:"web",name:"Sitio web",url:"https://cafevolcan.example",score:62,seen:"La portada muestra el café y su origen, pero el botón de comprar está al final de la página.",good:["Fotos reales de la finca","Explica el tueste de cada lote"],bad:["No hay precios en la portada","El WhatsApp no aparece en celular"],lastPost:"",replies:"",speed:{score:54,lcp:"4.1 s",url:"https://pagespeed.web.dev/"}},
   {key:"instagram",name:"Instagram",url:"https://instagram.com/cafevolcan.example",score:78,seen:"Publica seguido y las historias muestran el tueste de la semana.",good:["Publica 4 veces por semana","Responde casi todos los comentarios"],bad:["El enlace de la bio lleva a una página vacía"],lastPost:day(3),replies:"responde"},
   {key:"facebook",name:"Facebook",url:"https://facebook.com/cafevolcan.example",score:55,seen:"La página repite lo de Instagram y varias preguntas quedaron sin respuesta.",good:["Horario y dirección completos"],bad:["Tres preguntas de precio sin respuesta","Última publicación hace dos semanas"],lastPost:day(15),replies:"a veces"},
   {key:"google",name:"Google y reseñas",url:"https://maps.google.com/?q=cafe+volcan",score:77,seen:"Tiene buena calificación y la gente habla del sabor y la atención.",good:["4.7 de calificación","Reseñas recientes"],bad:["No responde las reseñas"],lastPost:"",replies:"no responde"}],
  promise:[{claim:"Café tostado esa misma semana",found:"Las historias muestran la fecha de tueste de cada lote.",ok:"si",url:"https://instagram.com/cafevolcan.example"},
   {claim:"Te lo llevamos a tu oficina",found:"No hay forma de pedir entrega desde el sitio; solo se menciona en una publicación.",ok:"parcial",url:"https://cafevolcan.example"},
   {claim:"Atención inmediata por WhatsApp",found:"El botón de WhatsApp no aparece en celular.",ok:"no",url:"https://cafevolcan.example"}],
  findings:[{channel:"instagram",kind:"bien",title:"Responde rápido los comentarios",detail:"Las preguntas de las últimas publicaciones tienen respuesta el mismo día.",url:"https://instagram.com/cafevolcan.example"},
   {channel:"google",kind:"bien",title:"Reseñas que hablan del sabor",detail:"Las reseñas recientes destacan el sabor y la atención en tienda.",url:"https://maps.google.com/?q=cafe+volcan"},
   {channel:"web",kind:"mal",title:"Precios escondidos",detail:"Para ver cuánto cuesta una bolsa hay que entrar a cada producto.",url:"https://cafevolcan.example"},
   {channel:"facebook",kind:"mal",title:"Preguntas de precio sin respuesta",detail:"Tres personas preguntaron precios en comentarios y nadie respondió.",url:"https://facebook.com/cafevolcan.example"}],
  fixes:[{title:"Poner el botón de WhatsApp visible en celular",why:"Es la forma en que la gente pregunta y hoy no lo encuentra.",channel:"web",impact:"alto"},
   {title:"Mostrar precios en la portada",why:"Quien llega quiere saber cuánto cuesta antes de seguir.",channel:"web",impact:"alto"},
   {title:"Responder las preguntas de Facebook",why:"Son clientes listos para comprar que se quedaron sin respuesta.",channel:"facebook",impact:"medio"},
   {title:"Arreglar el enlace de la bio de Instagram",why:"Lleva a una página vacía.",channel:"instagram",impact:"bajo"}],
  hist:[{month:day(70).slice(0,7),overall:58},{month:day(40).slice(0,7),overall:63},{month:t.slice(0,7),overall:68}]};
 return D};
})();
