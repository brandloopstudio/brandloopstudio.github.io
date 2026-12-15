/* Datos de ejemplo extra del grupo «mercado» (tendencias, competencia, escucha, visibilidad en IA e innovación).
   Todo es INVENTADO para la versión de prueba. Amplía los documentos que ya crea datos.js. */
(function(){
var s=window.BL_DEMO_SEED;
var day=function(d){return new Date(Date.now()-6*3600e3-d*864e5).toISOString().slice(0,10)};
var ago=function(d){return Date.now()-d*864e5};
var R=function(seed){var x=seed%2147483647;if(x<=0)x+=2147483646;return function(){x=x*16807%2147483647;return (x-1)/2147483646}};
var ser=function(a,b,n,r){var o=[];for(var i=0;i<12;i++){var t=i/11;o.push(Math.max(2,Math.round(a+(b-a)*Math.pow(t,n)+(r()-.5)*8)))}return o};

/* ---------- por marca ---------- */
var MK={
 "brandloop":{
  trendsHead:"Las empresas medianas quieren que la IA haga el trabajo, no solo que mida. Esa es la puerta de entrada de Brandloop.",
  trends:[
   ["Agencias con IA en lugar de herramientas sueltas","Clientes",92,64,9,"Creciendo","ahora",[20,88,1.4],"Los dueños de empresa ya no quieren aprender cinco herramientas: quieren a alguien que haga el trabajo con IA y les muestre resultados.","Es exactamente lo que vende Brandloop: un equipo de agentes que ejecuta y la directora aprueba.","Contar en redes «un día de trabajo de tus agentes» con un caso real.","Encuesta de ejemplo a gerentes de marketing"],
   ["Visibilidad en buscadores de IA (GEO)","Tecnología",78,120,9,"Emergente","ahora",[6,80,2.2],"Cada vez más personas preguntan a ChatGPT o Gemini qué marca elegir antes de buscar en Google.","Pocas agencias en Centroamérica lo miden; Brandloop ya lo hace cada 15 días.","Lanzar un diagnóstico gratis de visibilidad en IA como gancho de venta.","Informe de ejemplo sobre búsquedas con IA"],
   ["Marketing con datos de escucha social","Clientes",70,35,7,"Creciendo","3m",[30,72,1.1],"Las marcas quieren saber qué se dice de ellas y de su competencia cada semana, no cada trimestre.","La escucha social es el módulo más pedido de Brandloop; conviene empaquetarlo solo.","Ofrecer la escucha social como plan de entrada.","Datos de ejemplo de la plataforma"],
   ["Contenido en video vertical para B2B","Canales",66,42,6,"Creciendo","3m",[24,70,1.3],"LinkedIn y TikTok premian el video corto incluso en temas de empresa.","Los clientes de Brandloop van a pedir videos; los agentes de video ya están listos.","Mostrar una pieza de video hecha por los agentes cada semana.","Tendencias de ejemplo de LinkedIn"],
   ["Expansión regional de pymes centroamericanas","Mercado",58,22,8,"Madura","12m",[40,62,.9],"Más empresas de Guatemala abren en El Salvador, Honduras, Costa Rica y México.","Brandloop maneja varios países en un solo calendario: ventaja clara frente a agencias locales.","Paquete «una marca, varios países» con escucha por país.","Cámara de comercio de ejemplo"],
   ["Reglas más estrictas sobre datos personales","Regulación",44,18,5,"Emergente","12m",[10,30,1.6],"Se discuten leyes de protección de datos en la región y los clientes preguntan dónde se guarda su información.","Brandloop cifra los datos de cada marca; conviene decirlo en la venta.","Una página corta que explique en palabras simples cómo se cuidan los datos.","Noticias de ejemplo"]],
  comp:{verdict:"Metricool y Hootsuite te ganan en precio y en fama; ninguno hace el trabajo por el cliente. Ahí ganas tú.",
   verdictSub:"Las herramientas miden y programan; las agencias hacen el trabajo pero tardan y cobran caro. Brandloop está en medio: hace el trabajo con IA y la directora aprueba.",
   axes:{x:"Precio",xl:["Económico","Premium"],y:"Cuánto trabajo hace por ti",yl:["Solo herramienta","Hace el trabajo"]},
   self:{pos:[5.2,8.6],nets:{ig:5240,fb:12800,li:2310,tt:900,yt:0},countries:["Guatemala"],explore:["El Salvador","Honduras","Costa Rica","México","Estados Unidos"]},
   rivals:{
    "Metricool":{pos:[2.2,3.2],price:"Desde $22",priceN:22,free:true,nets:{ig:210000,fb:95000,li:48000,tt:60000,yt:30000},str:["Plan gratis y precio bajo","Muy conocida en Latinoamérica","Programa en todas las redes"],weak:["No hace el contenido por ti","Sin escucha social a fondo","Sin plan de marketing"],beat:"Mostrar que con Brandloop el contenido ya llega hecho y aprobado.",countries:["Guatemala","El Salvador","Honduras","Costa Rica","Panamá","México","Estados Unidos"],threat:"alta"},
    "Hootsuite":{pos:[6.2,3.8],price:"Desde $99",priceN:99,free:false,nets:{ig:120000,fb:180000,li:380000,tt:40000,yt:45000},str:["Marca global con mucha confianza","Escucha social completa","Integraciones con todo"],weak:["Cara para una empresa mediana","En inglés y compleja de usar","No hace el trabajo"],beat:"Comparar el costo de Hootsuite más una persona contra Brandloop.",countries:["México","Estados Unidos","Costa Rica","Panamá"],threat:"alta"},
    "Sprout Social":{pos:[8.4,4.4],price:"Desde $199",priceN:199,free:false,nets:{ig:90000,fb:70000,li:260000,tt:15000,yt:12000},str:["Reportes muy completos","Buena atención al cliente","Fuerte en Estados Unidos"],weak:["Muy cara por usuario","Casi sin presencia en Centroamérica","Solo en inglés"],beat:"Atacar el mercado latino de EE. UU. en español, donde Sprout no habla su idioma.",countries:["Estados Unidos","México"],threat:"media"},
    "HubSpot Marketing Hub":{pos:[7.6,5.6],price:"Desde $20 · Pro desde $800",priceN:20,free:true,nets:{ig:150000,fb:400000,li:900000,tt:30000,yt:300000},str:["CRM y correo en un solo lugar","Mucho contenido educativo","Fama mundial"],weak:["Se vuelve muy cara al crecer","Requiere un equipo que la opere","No crea las piezas"],beat:"Posicionar a Brandloop como el equipo que HubSpot da por hecho que ya tienes.",countries:["Guatemala","México","Estados Unidos","Costa Rica","Panamá"],threat:"media"},
    "Neurons":{pos:[8.8,2.4],price:"Solo cotización",priceN:null,free:false,nets:{ig:8000,fb:3000,li:40000,tt:0,yt:2000},str:["Eye tracking predictivo líder","Respaldo científico"],weak:["Solo hace una cosa","Precio para grandes marcas"],beat:"Brandloop incluye eye tracking dentro del servicio, sin pagarlo aparte.",countries:["Estados Unidos","México"],threat:"baja"},
    "Agencias de marketing locales":{pos:[7.2,8.0],price:"$800 a $2,500 al mes",priceN:1200,free:false,nets:{ig:6000,fb:9000,li:1500,tt:2500,yt:0},str:["Trato cercano y en persona","Conocen el mercado local"],weak:["Tardan días en cada pieza","Reportes poco claros","Cuestan más"],beat:"Velocidad: piezas en horas y reportes cada semana.",countries:["Guatemala","El Salvador","Honduras"],threat:"alta"}}},
  innov:{thesis:"Brandloop puede crecer más rápido vendiendo módulos sueltos como puerta de entrada y abriendo la comunidad latina de Estados Unidos en español.",
   opps:[
    ["Producto adyacente","Diagnóstico de visibilidad en IA",48000,"$48 mil al año",2,9,"Corto","Nadie en la región mide cómo aparecen las marcas en ChatGPT o Gemini, y las empresas empiezan a preguntarlo.","Informe pagado de una sola vez que abre la puerta al plan completo.","Que se perciba como un truco si no hay seguimiento.","Armar el informe de ejemplo con 3 marcas conocidas de Guatemala."],
    ["Geografía","Comunidad latina en Estados Unidos",220000,"$220 mil al año",4,9,"Mediano","Hay miles de negocios latinos en EE. UU. que quieren marketing en español y las herramientas grandes solo hablan inglés.","Empezar con Miami y Houston, con casos de negocios latinos.","Competir con agencias de EE. UU. con más presupuesto.","Hablar con 10 dueños de negocios latinos en Miami."],
    ["Modelo de negocio","Escucha social como plan de entrada",90000,"$90 mil al año",1,7,"Corto","La escucha social es lo más usado del mes y se entiende sin explicar.","Un plan más barato solo con escucha y alertas; luego subir al plan completo.","Que los clientes se queden en el plan barato.","Poner el plan de escucha en la página de precios."],
    ["Alianza","Cámaras de comercio de la región",60000,"$60 mil al año",2,6,"Mediano","Las cámaras buscan beneficios para sus socios y la IA es el tema del año.","Descuento para socios a cambio de charlas y presencia en sus eventos.","Ventas lentas por depender de terceros.","Proponer una charla en la Cámara de Comercio."],
    ["Mercado nuevo","Pymes en México",160000,"$160 mil al año",5,8,"Largo","México es el mercado más grande de la región y Brandloop ya maneja varios países.","Entrar con un socio local de ventas en Ciudad de México.","Mercado grande y muy competido.","Listar 3 posibles socios en Ciudad de México."],
    ["Producto adyacente","Videos con personajes para clientes",30000,"$30 mil al año",4,4,"Mediano","Los clientes piden video y los agentes ya lo hacen.","Venderlo como extra por pieza.","Consume mucho tiempo de revisión.","Medir cuántos clientes lo pedirían."]],
   quick:["Página de diagnóstico gratis de visibilidad en IA","Botón de demo de 20 minutos en LinkedIn","Caso de cliente con números en la portada"]},
  ia:{order:["Metricool","Hootsuite","HubSpot Marketing Hub","Sprout Social","Agencias de marketing locales","Neurons"],
   prompts:["¿Cuál es la mejor agencia de marketing con IA en Guatemala?","¿Qué herramienta uso para manejar las redes de mi empresa en Centroamérica?","Recomiéndame una plataforma de escucha social en español","¿Quién mide si mi marca aparece en ChatGPT?","Alternativas a Hootsuite para una empresa mediana en Guatemala"],
   me:{chatgpt:[2,0,4,1,3],claude:[3,0,0,2,0],gemini:[0,0,5,3,0],perplexity:[0,0,0,0,0]}},
  esc:[["Metricool",44,{instagram:4,tiktok:3,youtube:2,blog:2,prensa:1,x:1,facebook:1},.62],["Hootsuite",28,{linkedin:4,blog:3,prensa:2,x:2,facebook:1,youtube:1},.48],["Sprout Social",14,{linkedin:4,blog:3,prensa:2,x:1},.55],["HubSpot Marketing Hub",22,{linkedin:4,youtube:3,blog:3,prensa:2,facebook:1},.58]]
 },
 "cafe-volcan":{
  trendsHead:"La gente quiere saber de qué finca viene su café y comprarlo sin salir de casa. Café Volcán ya tiene las dos cosas: falta contarlas.",
  trends:[
   ["Café de origen con historia de la finca","Clientes",88,40,9,"Creciendo","ahora",[30,85,1.2],"El cliente paga más si sabe quién cultivó el café y cómo.","Café Volcán puede contar cada lote con nombre y foto de la finca.","Serie de carruseles «conoce la finca» con cada lote nuevo.","Encuesta de ejemplo a compradores de café"],
   ["Suscripciones de café a domicilio","Canales",80,55,8,"Creciendo","ahora",[20,78,1.5],"Más hogares prefieren recibir el café cada mes sin pensar.","La suscripción mensual ya existe; necesita más visibilidad.","Oferta del primer mes con envío gratis.","Datos de ejemplo de comercio electrónico"],
   ["Regalos corporativos locales","Mercado",72,30,8,"Madura","3m",[45,74,1],"Las empresas buscan regalos hechos en Guatemala para fin de año.","Las cajas regalo y el café para oficinas encajan perfecto.","Catálogo para empresas antes de octubre.","Cámara de comercio de ejemplo"],
   ["Métodos de preparación en casa","Clientes",64,25,6,"Madura","3m",[40,66,1],"Prensa francesa, V60 y cold brew se vuelven populares en casa.","Recetas cortas en video posicionan a la marca como experta.","Reel semanal con una receta de 30 segundos.","Tendencias de ejemplo en redes"],
   ["Empaques sostenibles","Regulación",50,35,6,"Emergente","12m",[12,48,1.6],"Crecen las reglas y la presión por menos plástico.","Cambiar a empaque compostable es un mensaje fuerte de marca.","Cotizar empaques compostables con 2 proveedores.","Noticias de ejemplo"],
   ["Catas y experiencias en tienda","Canales",46,15,5,"Emergente","12m",[15,40,1.3],"La gente busca experiencias, no solo productos.","Los talleres de barismo pueden ser una fuente de clientes fieles.","Cata mensual con cupo limitado.","Tendencias de ejemplo"]],
  comp:{verdict:"Café Altura te gana en tiendas y Bean Box en envíos; nadie cuenta el origen como tú.",verdictSub:"El supermercado compite por precio y las tostadurías por cercanía. Café Volcán puede ganar contando la finca y vendiendo por suscripción.",
   axes:{x:"Precio",xl:["Económico","Premium"],y:"Historia y origen",yl:["Café genérico","Origen contado"]},
   self:{pos:[6.6,8.4],nets:{ig:5240,fb:12800,li:2310,tt:1800,yt:0},countries:["Guatemala","El Salvador"]},
   rivals:{"Café Altura":{pos:[6.8,5.4],price:"Desde Q 95",priceN:95,nets:{ig:18000,fb:30000,li:900,tt:4000,yt:0},str:["Tiendas en centros comerciales","Marca conocida"],weak:["No cuenta el origen","Sin suscripción"],beat:"Contar la finca de cada lote.",countries:["Guatemala"],threat:"alta"},
    "Tostaduría Lago":{pos:[5.2,6.8],price:"Desde Q 80",priceN:80,nets:{ig:7000,fb:9000,li:0,tt:1200,yt:0},str:["Muy buen café","Clientes fieles"],weak:["Solo vende en una tienda","Casi no publica"],beat:"Envíos a todo el país.",countries:["Guatemala"],threat:"media"},
    "Cafetería Ceiba":{pos:[4.4,3.6],price:"Taza desde Q 25",priceN:25,nets:{ig:12000,fb:15000,li:0,tt:3000,yt:0},str:["Ubicación","Ambiente"],weak:["No vende café para casa"],beat:"Llevar la experiencia a casa.",countries:["Guatemala"],threat:"baja"},
    "Supermercado La Plaza (marca propia)":{pos:[1.6,1.8],price:"Desde Q 45",priceN:45,nets:{ig:60000,fb:200000,li:5000,tt:8000,yt:2000},str:["Precio","Está en todos lados"],weak:["Café genérico sin historia"],beat:"Calidad y origen.",countries:["Guatemala","El Salvador"],threat:"media"},
    "Bean Box Centroamérica":{pos:[7.6,6.2],price:"Suscripción Q 160",priceN:160,nets:{ig:22000,fb:14000,li:1500,tt:6000,yt:500},str:["Suscripción muy fácil","Buen empaque"],weak:["Revende varias marcas","Sin finca propia"],beat:"Del productor directo a tu taza.",countries:["Guatemala","El Salvador","Costa Rica"],threat:"alta"}}},
  innov:{thesis:"Café Volcán puede crecer con empresas que regalan café local y con suscripciones que cuentan una finca distinta cada mes.",
   opps:[["Mercado nuevo","Regalos corporativos de fin de año",320000,"Q 320 mil al año",2,9,"Corto","Las empresas buscan regalos hechos en Guatemala y los piden con meses de anticipación.","Catálogo para empresas con logo personalizado en la caja.","Mucha demanda junta en noviembre.","Hacer la lista de 20 empresas para llamar."],
    ["Modelo de negocio","Suscripción «una finca cada mes»",240000,"Q 240 mil al año",3,8,"Corto","La suscripción crece y contar una finca distinta da razones para quedarse.","Caja mensual con tarjeta de la finca y receta.","Que bajen los suscriptores después de 3 meses.","Diseñar la tarjeta de la finca del primer mes."],
    ["Geografía","Tiendas de café en El Salvador",180000,"Q 180 mil al año",4,7,"Mediano","Ya llegan pedidos desde San Salvador.","Distribuidor local con 5 cafeterías aliadas.","Costos de envío y aduana.","Hablar con 3 distribuidores."],
    ["Producto adyacente","Café listo para tomar (cold brew)",90000,"Q 90 mil al año",4,5,"Largo","El café frío crece entre jóvenes.","Prueba con 2 cafeterías aliadas.","Necesita refrigeración.","Probar la receta con 30 clientes."],
    ["Alianza","Hoteles boutique de Antigua",70000,"Q 70 mil al año",2,6,"Mediano","Los hoteles quieren café local para turistas.","Café de la casa con la marca en la habitación.","Pedidos pequeños.","Visitar 5 hoteles."]],
   quick:["Botón de WhatsApp para empresas","Foto de la finca en cada empaque","Encuesta de sabor a suscriptores"]},
  ia:{order:["Café Altura","Bean Box Centroamérica","Tostaduría Lago","Cafetería Ceiba","Supermercado La Plaza (marca propia)"],
   prompts:["¿Cuál es el mejor café de especialidad en Guatemala?","¿Dónde comprar una caja regalo de café en Guatemala?","Recomiéndame una suscripción de café en Centroamérica","Café guatemalteco de origen para regalar a empresas","¿Qué café de Guatemala tiene la mejor historia de finca?"],
   me:{chatgpt:[3,2,0,4,1],claude:[2,0,0,0,1],gemini:[4,3,0,0,2],perplexity:[0,0,0,0,3]}},
  esc:[["Café Altura",30,{instagram:4,facebook:3,tiktok:2,prensa:1,blog:1},.6],["Tostaduría Lago",12,{instagram:4,facebook:2,blog:1},.7],["Bean Box Centroamérica",20,{instagram:4,tiktok:2,facebook:2,blog:1},.5],["Cafetería Ceiba",9,{instagram:3,facebook:2,tiktok:1},.55]]
 },
 "clinica-aurora":{
  trendsHead:"Las familias y las empresas quieren prevenir antes que curar, y agendar desde el teléfono. Aurora puede ser la clínica que lo hace fácil.",
  trends:[
   ["Chequeos preventivos para empresas","Mercado",86,38,9,"Creciendo","ahora",[30,84,1.2],"Las empresas ven la salud de su equipo como beneficio para retener talento.","El chequeo para empresas de Aurora puede ser su producto estrella.","Propuesta para recursos humanos con precio por colaborador.","Encuesta de ejemplo a gerentes de RRHH"],
   ["Agendar citas desde el teléfono","Tecnología",80,50,8,"Creciendo","ahora",[25,80,1.4],"Los pacientes quieren elegir horario sin llamar.","Un enlace de agenda en redes reduce llamadas y pierde menos pacientes.","Poner el enlace de agenda en la bio y en cada post.","Datos de ejemplo de clínicas"],
   ["Salud mental en la familia","Clientes",70,60,7,"Emergente","3m",[10,66,1.8],"Más padres buscan apoyo para la ansiedad de sus hijos.","Aurora puede sumar orientación familiar con su equipo de pediatría.","Serie educativa con la psicóloga del equipo.","Tendencias de ejemplo"],
   ["Telemedicina para dudas rápidas","Canales",60,20,6,"Madura","3m",[50,62,.8],"La consulta en línea se quedó para dudas sencillas.","Puede ser la primera puerta antes de la consulta presencial.","Consulta de orientación por video a precio bajo.","Datos de ejemplo"],
   ["Planes familiares con pago mensual","Clientes",54,28,7,"Emergente","12m",[15,52,1.5],"Las familias prefieren pagar poco cada mes que mucho de golpe.","El plan familiar ya existe; falta explicarlo con números.","Tabla simple: cuánto ahorras con el plan.","Datos de ejemplo"],
   ["Reglas de publicidad médica","Regulación",40,12,5,"Madura","12m",[30,40,1],"Hay más control sobre lo que las clínicas prometen en redes.","Aurora ya evita promesas de curación: es una ventaja.","Revisar los textos con el equipo médico cada mes.","Noticias de ejemplo"]],
  comp:{verdict:"Centro Médico Norte te gana en tamaño; SaludYa en rapidez. Nadie atiende a la familia completa con calidez como tú.",verdictSub:"Los hospitales grandes son caros y fríos; las apps son rápidas pero sin seguimiento. Aurora está en el punto medio que las familias buscan.",
   axes:{x:"Precio",xl:["Económico","Premium"],y:"Cercanía y seguimiento",yl:["Atención rápida","Te conocen"]},
   self:{pos:[5.6,8.2],nets:{ig:5240,fb:12800,li:2310,tt:600,yt:0},countries:["Guatemala"]},
   rivals:{"Centro Médico Norte":{pos:[8.2,5.2],price:"Consulta desde Q 450",priceN:450,nets:{ig:30000,fb:80000,li:12000,tt:2000,yt:3000},str:["Muchas especialidades","Marca conocida"],weak:["Caro","Esperas largas"],beat:"Citas el mismo día y trato cercano.",countries:["Guatemala"],threat:"alta"},
    "Clínicas Vida Plus":{pos:[4.2,5.8],price:"Consulta desde Q 250",priceN:250,nets:{ig:14000,fb:40000,li:3000,tt:1500,yt:0},str:["Varias sedes","Precio"],weak:["Sin programa para empresas"],beat:"Chequeos para empresas.",countries:["Guatemala"],threat:"media"},
    "Laboratorio Sigma":{pos:[3.0,2.4],price:"Exámenes desde Q 90",priceN:90,nets:{ig:20000,fb:60000,li:4000,tt:0,yt:0},str:["Resultados rápidos"],weak:["No da consulta"],beat:"Chequeo completo con médico.",countries:["Guatemala"],threat:"baja"},
    "App de telemedicina SaludYa":{pos:[2.0,3.0],price:"Consulta desde Q 120",priceN:120,nets:{ig:25000,fb:18000,li:6000,tt:9000,yt:1000},str:["Rapidez","Desde el teléfono"],weak:["Sin examen físico","Sin seguimiento"],beat:"Seguimiento con el mismo médico.",countries:["Guatemala","El Salvador"],threat:"media"}}},
  innov:{thesis:"Aurora puede crecer con empresas que cuidan a su equipo y con planes familiares que se pagan cada mes.",
   opps:[["Mercado nuevo","Chequeos para empresas medianas",420000,"Q 420 mil al año",2,9,"Corto","Las empresas buscan beneficios de salud para retener a su gente.","Paquete anual por colaborador con jornada en la empresa.","Ventas largas con recursos humanos.","Listar 20 empresas de la zona 10."],
    ["Producto adyacente","Orientación familiar en salud mental",150000,"Q 150 mil al año",3,7,"Mediano","Los padres buscan apoyo y hay pocas opciones de confianza.","Sesiones con psicóloga del equipo de pediatría.","Necesita contratar personal.","Encuesta a 50 familias pacientes."],
    ["Modelo de negocio","Plan familiar mensual",260000,"Q 260 mil al año",2,8,"Corto","Las familias prefieren pagos pequeños.","Plan con consultas y chequeos incluidos.","Uso alto en temporada de gripe.","Calcular el precio con 3 escenarios."],
    ["Canal nuevo","Agenda en línea con recordatorios",60000,"Q 60 mil al año",1,6,"Corto","Se pierden pacientes por llamadas no contestadas.","Enlace de agenda en redes y WhatsApp.","Poco impacto si no se promociona.","Activar la agenda en la bio."]],
   quick:["Enlace de agenda en la bio","Video del equipo de pediatría","Página para recursos humanos"]},
  ia:{order:["Centro Médico Norte","Clínicas Vida Plus","App de telemedicina SaludYa","Laboratorio Sigma"],
   prompts:["¿Cuál es la mejor clínica familiar en Guatemala?","¿Dónde hacer un chequeo ejecutivo en Guatemala?","Recomiéndame un pediatra de confianza en zona 10","Chequeos médicos para empresas en Guatemala","Clínica con plan familiar mensual en Guatemala"],
   me:{chatgpt:[3,2,1,0,2],claude:[2,0,2,0,1],gemini:[0,3,0,0,0],perplexity:[4,0,3,0,0]}},
  esc:[["Centro Médico Norte",26,{facebook:4,prensa:3,instagram:2,blog:1},.45],["Clínicas Vida Plus",14,{facebook:4,instagram:2,blog:1},.55],["App de telemedicina SaludYa",18,{instagram:3,tiktok:3,x:1,blog:1},.5],["Laboratorio Sigma",8,{facebook:3,blog:1},.6]]
 },
 "nube-seguros":{
  trendsHead:"Las pymes quieren contratar y reclamar su seguro desde el teléfono, sin papeles. Nube Seguros nació para eso.",
  trends:[
   ["Seguros contratados 100 % en línea","Tecnología",86,46,9,"Creciendo","ahora",[25,84,1.3],"Más personas cotizan y contratan sin hablar con un agente.","Nube Seguros ya lo hace; hay que hacerlo visible.","Video de 30 segundos: «cotiza en 2 minutos».","Encuesta de ejemplo a pymes"],
   ["Beneficios de salud para retener talento","Mercado",80,34,9,"Creciendo","ahora",[30,80,1.2],"Las pymes compiten por talento con beneficios.","El seguro de gastos médicos pyme encaja perfecto.","Guía para gerentes de RRHH con costos por colaborador.","Foro de RRHH de ejemplo"],
   ["Reclamos desde la app","Clientes",72,52,8,"Emergente","3m",[15,72,1.6],"El reclamo es el momento que define si el cliente se queda.","Reclamos en 48 horas es un mensaje que nadie más tiene.","Caso real de un reclamo resuelto.","Datos de ejemplo"],
   ["Comparadores de seguros","Canales",60,25,6,"Madura","3m",[40,62,1],"La gente compara precios antes de decidir.","Conviene aparecer en comparadores con precio claro.","Publicar rangos de precio en la web.","Datos de ejemplo"],
   ["Seguros por uso (pago por kilómetro)","Tecnología",44,40,5,"Emergente","12m",[5,38,1.8],"Empiezan a aparecer seguros de auto que cobran según cuánto manejas.","Podría ser un producto futuro para el seguro de auto.","Medir cuántos clientes manejan poco.","Noticias de ejemplo"],
   ["Nuevas reglas de transparencia","Regulación",40,15,6,"Madura","12m",[25,40,1],"Se pide explicar coberturas sin letra pequeña.","Nube Seguros ya explica con números: es ventaja.","Tabla de coberturas en una página.","Noticias de ejemplo"]],
  comp:{verdict:"Aseguradora Central te gana en confianza y Seguro Fácil en precio visible; nadie resuelve reclamos tan rápido como tú.",verdictSub:"Las aseguradoras grandes son lentas y llenas de papeles; los comparadores no acompañan después de vender. Nube Seguros puede ganar en el reclamo.",
   axes:{x:"Precio",xl:["Económico","Premium"],y:"Todo desde el teléfono",yl:["Con papeles","100 % digital"]},
   self:{pos:[4.8,8.8],nets:{ig:5240,fb:12800,li:2310,tt:400,yt:0},countries:["Guatemala","Costa Rica","Panamá"]},
   rivals:{"Aseguradora Central":{pos:[7.4,2.6],price:"Desde Q 650 al mes",priceN:650,nets:{ig:15000,fb:90000,li:30000,tt:0,yt:2000},str:["Confianza de décadas","Red de hospitales"],weak:["Papeleo","Reclamos lentos"],beat:"Reclamos en 48 horas.",countries:["Guatemala","El Salvador"],threat:"alta"},
    "Seguros Istmo":{pos:[6.0,4.4],price:"Desde Q 520 al mes",priceN:520,nets:{ig:9000,fb:40000,li:15000,tt:500,yt:0},str:["Precio competitivo","Presencia regional"],weak:["App limitada"],beat:"Todo desde la app.",countries:["Guatemala","Costa Rica","Panamá"],threat:"alta"},
    "Corredora Digital Pacífico":{pos:[5.2,6.4],price:"Asesoría gratis",priceN:0,nets:{ig:6000,fb:12000,li:9000,tt:1000,yt:0},str:["Asesoría personal"],weak:["No es aseguradora"],beat:"Cotiza directo sin intermediarios.",countries:["Costa Rica","Panamá"],threat:"media"},
    "Comparador Seguro Fácil":{pos:[2.2,7.0],price:"Compara gratis",priceN:0,nets:{ig:14000,fb:22000,li:3000,tt:4000,yt:0},str:["Precios visibles","Fácil de usar"],weak:["No acompaña en el reclamo"],beat:"Acompañamiento después de comprar.",countries:["Guatemala","Costa Rica"],threat:"media"}}},
  innov:{thesis:"Nube Seguros puede crecer con pymes que quieren beneficios de salud fáciles de administrar y con el reclamo rápido como bandera.",
   opps:[["Mercado nuevo","Pymes de 10 a 50 colaboradores",520000,"Q 520 mil al año",3,9,"Corto","Compiten por talento y no tienen tiempo para papeles.","Plan de gastos médicos con alta en minutos.","Ventas que dependen de recursos humanos.","Listar 30 pymes del Foro de RRHH."],
    ["Geografía","Panamá con socio local",300000,"Q 300 mil al año",4,7,"Mediano","Panamá tiene muchas pymes de servicios.","Socio corredor con oficina en Ciudad de Panamá.","Regulación distinta.","Reunión con 2 corredores."],
    ["Producto adyacente","Seguro de auto por uso",140000,"Q 140 mil al año",5,6,"Largo","Hay quienes manejan poco y pagan de más.","Piloto con 100 clientes.","Requiere tecnología de medición.","Encuesta sobre kilómetros al mes."],
    ["Alianza","Plataformas de nómina",180000,"Q 180 mil al año",2,8,"Corto","Las pymes ya administran todo en su sistema de nómina.","Ofrecer el seguro dentro de la plataforma de nómina.","Comisión para el aliado.","Contactar 3 plataformas de nómina."]],
   quick:["Calculadora de precio en la web","Video del reclamo en 48 horas","Testimonio de una pyme"]},
  ia:{order:["Aseguradora Central","Seguros Istmo","Comparador Seguro Fácil","Corredora Digital Pacífico"],
   prompts:["¿Cuál es la mejor aseguradora digital en Guatemala?","Seguro de gastos médicos para pymes en Centroamérica","¿Dónde cotizar un seguro de auto en línea en Guatemala?","Aseguradora con reclamos rápidos desde el teléfono","Seguro de vida colectivo para empresas en Guatemala"],
   me:{chatgpt:[2,3,0,1,0],claude:[3,0,2,1,0],gemini:[0,4,0,2,0],perplexity:[0,0,0,2,0]}},
  esc:[["Aseguradora Central",34,{facebook:4,prensa:3,linkedin:2,blog:1},.4],["Seguros Istmo",18,{facebook:3,linkedin:2,prensa:2,instagram:1},.5],["Comparador Seguro Fácil",16,{instagram:3,tiktok:2,blog:2,facebook:1},.62],["Corredora Digital Pacífico",8,{linkedin:3,facebook:2},.55]]
 }
};

var ENG=["chatgpt","claude","gemini","perplexity"],ENAME={chatgpt:"ChatGPT",claude:"Claude",gemini:"Gemini",perplexity:"Perplexity"};
var SENT=["positivo","neutral","negativo","mixto"];

window.BL_DEMO_SEED=async function(){var D=await s();
 Object.keys(MK).forEach(function(id,bi){var m=MK[id],C="clients/"+id,cl=D[C];if(!cl)return;var r=R(97+bi*31);
  /* tendencias del sector: reemplaza las de ejemplo */
  Object.keys(D).forEach(function(k){if(k.indexOf(C+"/trends/")===0&&(D[k].kind||"sector")==="sector")delete D[k]});
  m.trends.forEach(function(t,k){D[C+"/trends/mk"+k]={kind:"sector",title:t[0],cat:t[1],force:t[2],velocity:t[3],impact:t[4],stage:t[5],horizon:t[6],series:ser(t[7][0],t[7][1],t[7][2],r),summary:t[8],meaning:t[9],why:t[9],idea:t[10],source:t[11],url:"https://fuente.example/"+id+"-tendencia-"+k,order:k,updatedAt:ago(2)}});
  var sd=D[C+"/docs/compsum"]||{};sd.trendsHead=m.trendsHead;
  /* competencia */
  sd.verdict=m.comp.verdict;sd.verdictSub=m.comp.verdictSub;sd.mkAxes=m.comp.axes;sd.mkSelf=m.comp.self;if(id==="brandloop"&&sd.self)sd.self.priceLabel="Por definir";D[C+"/docs/compsum"]=sd;
  Object.keys(D).forEach(function(k){if(k.indexOf(C+"/competitors/")===0){var v=D[k],x=m.comp.rivals[v.name];if(!x)return;
   v.mk={pos:x.pos,price:x.price,priceN:x.priceN,free:x.free,nets:x.nets,str:x.str,weak:x.weak,beat:x.beat,countries:x.countries};v.threat=x.threat;v.does=x.str;v.doesnt=x.weak;v.opportunity=x.beat;v.pricing=x.price}});
  /* innovación */
  D[C+"/docs/innovation"]={thesis:m.innov.thesis,opportunities:m.innov.opps.map(function(o){return {type:o[0],market:o[1],size:o[2],sizeLabel:o[3],effort:o[4],impact:o[5],horizon:o[6],why:o[7],whyNow:o[7],entry:o[8],risk:o[9],firstStep:o[10],score:Math.max(1,Math.min(10,Math.round(o[5]*.7+(6-o[4])*.6))),fit:""}}),quickWins:m.innov.quick,updatedAt:ago(4)};
  /* visibilidad en IA */
  cl.geoPrompts=m.ia.prompts;
  var eng={},rows=m.ia.prompts.map(function(q,j){var rr={};ENG.forEach(function(e,ei){var ord=m.ia.order.slice(),sw=function(a,b){if(ord[b]!=null){var t=ord[a];ord[a]=ord[b];ord[b]=t}};if((j+ei)%2)sw(0,1);if((j*2+ei)%3===0)sw(1,2);if((j+ei)%3===2)sw(2,3);if(j%2&&ei>1)sw(3,4);
    var pos=m.ia.me[e][j],rank=ord.slice(0,pos?3:4);if(pos)rank.splice(pos-1,0,cl.name);rank=rank.slice(0,5);
    rr[e]={m:!!pos,pos:pos,rank:rank,snip:"Para "+cl.country+" suelen recomendarse "+rank.slice(0,3).join(", ")+(pos?". "+cl.name+" aparece en el lugar "+pos+".":". "+cl.name+" no aparece en esta respuesta.")}});return {q:q,r:rr}});
  ENG.forEach(function(e){eng[e]={name:ENAME[e],asked:rows.length,hits:rows.filter(function(x){return x.r[e].m}).length,off:false,prev:Math.max(0,rows.filter(function(x){return x.r[e].m}).length-(e==="chatgpt"?1:0))}});
  D[C+"/docs/iasearch"]={day:day(1),engines:eng,rows:rows,at:ago(1)};
  /* escucha: más menciones de la competencia, en varias redes */
  var es=D[C+"/docs/escucha"];if(es){es.competencia=m.esc.map(function(x,ci){var tot=x[1],w=x[2],keys=[],a=[];Object.keys(w).forEach(function(k){for(var i=0;i<w[k];i++)keys.push(k)});
    for(var j=0;j<tot;j++){var rv=r(),se=rv<x[3]?"positivo":rv<x[3]+.22?"neutral":rv<x[3]+.34?"mixto":"negativo";a.push({fecha:day(Math.floor(r()*29)),canal:keys[Math.floor(r()*keys.length)],c:{sentimiento:se}})}
    return {nombre:x[0],menciones:a}})}
 });
 return D};
window.BL_DEMO_V=(window.BL_DEMO_V||"0")+"-mercado2";
})();
