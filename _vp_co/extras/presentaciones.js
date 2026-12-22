/* Datos extra de la VERSIÓN DE PRUEBA para "Documentos con la marca" (presentaciones).
   Todo es inventado. Brandloop trae los textos de su "Plan de marketing 2027" ya trabajados;
   las otras marcas arman su presentación sola con los datos que ya tienen. */
(function(){
var s=window.BL_DEMO_SEED;
window.BL_DEMO_SEED=async function(){var D=await s();
 var y=new Date().getMonth()>=8?new Date().getFullYear()+1:new Date().getFullYear();
 var MES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
 var hoy=MES[new Date().getMonth()]+" "+new Date().getFullYear();
 D["clients/brandloop/docs/decks"]={plan:{v:1,tpl:"plan",title:"Plan de marketing",year:String(y),cur:"USD",
  cover:{h:"Plan de marketing *"+y+"*",sub:"Cómo Brandloop pasa de Guatemala a Centroamérica, México y Estados Unidos con marketing medible y hecho con IA.",date:hoy,
   chartT:"Marcas activas por mes",chart:[22,25,24,28,31,30,34,38,41,46,52,60],
   kpi:[{v:"48",l:"marcas activas"},{v:"3.4×",l:"retorno de pauta"},{v:"92%",l:"renuevan"}],chip:{v:"+120",l:"marcas activas en "+y}},
  diag:{h:"Ya probamos que funciona en Guatemala; *el reto es que nos conozcan* fuera.",
   stats:[{v:"48",l:"marcas usan Brandloop hoy, 41 de ellas en Guatemala"},{v:"92%",l:"de los clientes renueva su plan cada año"},{v:"7 de 10",l:"clientes nuevos llegan por recomendación"}],
   proT:"Lo que tenemos a favor",pro:["Agencia virtual con IA que nadie ofrece en la región","Eye tracking y escucha social en una sola plataforma","Casos medibles en seguros, salud y tecnología"],
   conT:"Lo que nos frena",con:["Fuera de Guatemala casi nadie nos busca por nombre","Crecer solo por recomendación es lento","Metricool y Hootsuite invierten más en pauta"]},
  market:{h:"Crecemos en *círculos*: primero cerca, después lejos.",
   rings:[{n:"Guatemala",d:"Nuestra base: 41 marcas. Defenderla y subir el ticket."},{n:"Centroamérica",d:"El Salvador, Costa Rica y Panamá durante "+y+"."},{n:"México",d:"Piloto con 5 agencias aliadas en el segundo semestre."},{n:"Estados Unidos",d:"Marcas latinas: explorar con contenido en español."}]},
  goals:{h:"Cuatro metas para "+y+", *todas medibles*.",
   items:[{v:"120",l:"marcas activas",d:"Más del doble que hoy, 40 de ellas fuera de Guatemala.",from:"Hoy 48",to:"Meta 120",p:.4},
    {v:"$1.2M",l:"en ventas al año",d:"Con un promedio de $830 al mes por marca.",from:"Hoy $480K",to:"Meta $1.2M",p:.4},
    {v:"35%",l:"de clientes por búsqueda",d:"Que nos encuentren en Google y en los asistentes de IA.",from:"Hoy 8%",to:"Meta 35%",p:.23},
    {v:"95%",l:"de renovación",d:"Clientes que siguen con nosotros después de un año.",from:"Hoy 92%",to:"Meta 95%",p:.97}]},
  strat:{h:"Una idea en el centro y *cuatro frentes* de trabajo.",core:"El marketing es un loop",
   pillars:[{t:"Mostrar resultados",d:"Casos con números reales en cada pieza y en cada demo."},{t:"Explicar la IA fácil",d:"Contenido que enseña la IA sin tecnicismos."},{t:"Estar donde se decide",d:"Congresos, gremiales y el LinkedIn de los gerentes."},{t:"Aparecer en la IA",d:"Que ChatGPT y Gemini nos recomienden por nombre."}]},
  funnel:{h:"De cada 1,000 personas que nos ven, *12 se vuelven clientes*.",
   steps:[{v:"1,000",t:"Nos ven",d:"Reels, LinkedIn y congresos"},{v:"180",t:"Nos visitan",d:"Llegan a la web o al perfil"},{v:"60",t:"Piden demo",d:"Agendan por WhatsApp o en la web"},{v:"24",t:"Prueban",d:"14 días con su propia marca"},{v:"12",t:"Se quedan",d:"Contratan el plan anual"}]},
  cal:{h:"El año en *seis campañas*, una detrás de otra.",
   rows:[{t:"Arranque "+y,d:"Planes anuales",s:1,e:2,p:0},{t:"Escucha social",d:"Lanzamiento y webinars",s:3,e:4,p:1},{t:"Centroamérica",d:"Gira por El Salvador, Costa Rica y Panamá",s:4,e:7,p:2},{t:"Eye tracking",d:"Casos y demos en vivo",s:6,e:8,p:3},{t:"Piloto México",d:"5 agencias aliadas",s:8,e:11,p:4},{t:"Contenido siempre activo",d:"Reels, LinkedIn y blog cada semana",s:1,e:12,p:5}]},
  budget:{h:"Invertimos *$96,000* en "+y+"; 4 de cada 10 dólares van a pauta.",per:"al año",
   parts:[{l:"Pauta digital",v:38400},{l:"Contenido y video",v:21120},{l:"Eventos y congresos",v:14400},{l:"Herramientas e IA",v:9600},{l:"Alianzas y gremiales",v:7680},{l:"Reserva para pruebas",v:4800}]},
  kpis:{h:"Así sabremos si vamos bien: *cuatro números* cada mes.",
   items:[{v:"60",l:"demos al mes",how:"Meta para diciembre. Se cuenta en el CRM.",q:[.25,.45,.7,1]},{v:"$85",l:"costo por demo",how:"Pauta del mes dividida entre las demos agendadas.",q:[1,.85,.7,.6]},{v:"4.5%",l:"interacción en LinkedIn",how:"Promedio de todas las publicaciones del mes.",q:[.5,.65,.8,1]},{v:"35%",l:"clientes por búsqueda",how:"En cada demo se pregunta cómo nos conocieron.",q:[.25,.45,.7,1]}]},
  next:{h:"Lo que hacemos en los *próximos 90 días*.",
   steps:[{w:"Enero",t:"Cerrar el plan de pauta",d:"Presupuesto por país y por canal, aprobado por dirección."},{w:"Febrero",t:"Tres casos con números",d:"Seguros, salud y tecnología, con permiso de cada marca."},{w:"Marzo",t:"Primera gira regional",d:"Demos en San Salvador y San José con socios locales."}]},
  close:{h:"El marketing no es una línea recta, *es un loop*.",sub:"Gracias. Revisemos juntos el plan y ajustemos lo que haga falta.",contact:"hola@brandloop.example"}
 },updatedAt:Date.now()-2*864e5};
 return D};
window.BL_DEMO_V=(window.BL_DEMO_V||"0")+"-presentaciones1";
})();
