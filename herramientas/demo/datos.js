/* Brandloop · VERSIÓN DE PRUEBA · datos de ejemplo
   Todas las marcas, personas, cifras y empresas de aquí son INVENTADAS.
   Las fechas se calculan con la fecha del día en que se abre la demo, para que el mes actual siempre tenga contenido.
   window.BL_DEMO_SEED() devuelve {path: data} con la misma forma que la tabla "docs" de la app real. */
(function(){
"use strict";
var DEMO_V="2026-12-15b";
var PASS="brandloop-demo";
var ITERS=120000;

var now=new Date();
var pad=function(n){return String(n).padStart(2,"0")};
var ymd=function(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
var ym=function(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)};
var addD=function(n){var d=new Date(now);d.setDate(d.getDate()+n);return d};
var addM=function(n){var d=new Date(now.getFullYear(),now.getMonth()+n,1);return d};
var dayOfMonth=function(day,mo){var b=addM(mo||0);var last=new Date(b.getFullYear(),b.getMonth()+1,0).getDate();return ymd(new Date(b.getFullYear(),b.getMonth(),Math.min(day,last)))};
var ago=function(days,h){return now.getTime()-days*864e5-(h||0)*36e5};
var MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
var mesN=function(mo){return MES[addM(mo).getMonth()]};
var M0=ym(addM(0)),M1=ym(addM(1)),Mm1=ym(addM(-1)),Mm2=ym(addM(-2)),Mm3=ym(addM(-3)),Mm4=ym(addM(-4)),Mm5=ym(addM(-5));
var YEAR1=addM(12).getFullYear();

/* ---------- logos de ejemplo (SVG generados, no son marcas reales) ---------- */
function svgLogo(word,color,ink,mark){
  var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 120"><g fill="'+ink+'">'+
    (mark==="drop"?'<path d="M60 14c22 30 34 48 34 64a34 34 0 0 1-68 0c0-16 12-34 34-64z" fill="'+color+'"/>':
     mark==="loop"?'<path d="M60 62c-14-18-40-18-40 0s26 18 40 0 40-18 40 0-26 18-40 0z" fill="none" stroke="'+color+'" stroke-width="12" stroke-linecap="round"/>':
     mark==="sun"?'<circle cx="60" cy="62" r="30" fill="'+color+'"/><path d="M60 14v14M60 96v14M12 62h14M94 62h14M26 28l10 10M84 86l10 10M26 96l10-10M84 38l10-10" stroke="'+color+'" stroke-width="7" stroke-linecap="round"/>':
     '<path d="M28 80a26 26 0 0 1 14-48 32 32 0 0 1 60 8 22 22 0 0 1-4 40z" fill="'+color+'"/>')+
    '<text x="122" y="78" font-family="Georgia, serif" font-size="46" font-weight="700" letter-spacing="-1">'+word+'</text></g></svg>';
  return "data:image/svg+xml;base64,"+btoa(unescape(encodeURIComponent(s)));
}

/* ---------- perfiles de las tres marcas de ejemplo ---------- */
var BRANDS=[
 {id:"cafe-volcan",name:"Café Volcán",short:"CV",industry:"Café de especialidad",country:"Guatemala",countries:["Guatemala","El Salvador"],
  website:"https://cafevolcan.example",tagline:"Del volcán a tu taza",color:"#B5462B",mark:"drop",
  palette:[{name:"Terracota",hex:"#B5462B",role:"Color principal"},{name:"Café tostado",hex:"#2B1A12",role:"Fondos y textos"},{name:"Crema",hex:"#F4E9DC",role:"Fondos claros"},{name:"Cosecha",hex:"#E2A33B",role:"Acento"}],
  fonts:{display:"Fraunces",body:"Inter"},tone:"Cercano",
  voice:"Cálido y orgulloso del origen. Hablamos de tú, sin tecnicismos y con datos de la finca.",
  audience:"Personas de 25 a 45 años en Ciudad de Guatemala y San Salvador que toman café en casa y regalan productos locales; oficinas que compran por mayor.",
  dos:["Fotos reales de finca y de baristas","Contar de qué finca viene cada lote","Recetas cortas y fáciles"],donts:["Fotos de banco de imágenes","Prometer beneficios de salud","Comparar con marcas por nombre"],
  topics:["métodos de preparación","origen y fincas","cajas de regalo","café para oficinas","catas en tienda"],
  products:["Caja regalo Volcán","Suscripción mensual","Café para oficinas","Taller de barismo"],
  comps:[["Café Altura","directa"],["Tostaduría Lago","directa"],["Cafetería Ceiba","indirecta"],["Supermercado La Plaza (marca propia)","indirecta"],["Bean Box Centroamérica","directa"]],
  hashtags:["#CaféDeGuatemala","#CaféDeEspecialidad","#HechoEnGuate"],
  people:[["María José Ruiz","Gerente general"],["Diego Castañeda","Jefe de tostaduría"]],
  events:[["Feria Nacional del Café","Feria","Ciudad de Guatemala"],["Semana del Barista","Competencia","Antigua Guatemala"],["Expo Regalos Corporativos","Feria","Ciudad de Guatemala"],["Festival Gastronómico de Occidente","Festival","Quetzaltenango"],["Congreso Cafetalero Regional","Congreso","San Salvador"]],
  assocs:[["Asociación de Cafés Especiales (ejemplo)","Gremial del sector cafetalero"],["Cámara de Comercio Local (ejemplo)","Red de empresas y eventos de negocios"],["Red de Emprendedoras del Café (ejemplo)","Comunidad de mujeres productoras"]]},
 {id:"clinica-aurora",name:"Clínica Aurora",short:"CA",industry:"Clínica de salud familiar",country:"Guatemala",countries:["Guatemala"],
  website:"https://clinicaaurora.example",tagline:"Te cuidamos en cada etapa",color:"#1F7A8C",mark:"sun",
  palette:[{name:"Azul aurora",hex:"#1F7A8C",role:"Color principal"},{name:"Noche",hex:"#0F2A33",role:"Fondos y textos"},{name:"Bruma",hex:"#E8F3F5",role:"Fondos claros"},{name:"Amanecer",hex:"#F2A65A",role:"Acento"}],
  fonts:{display:"Outfit",body:"Inter"},tone:"Empático",
  voice:"Empático y claro. Explicamos sin asustar, siempre invitamos a consultar con un médico.",
  audience:"Madres y padres de 28 a 50 años en zona 10, 14 y Carretera a El Salvador; empresas que buscan chequeos para su personal.",
  dos:["Explicar en lenguaje sencillo","Mostrar al equipo médico real","Recordar que la consulta es lo primero"],donts:["Diagnósticos en redes","Fotos de agujas o sangre","Promesas de curación"],
  topics:["chequeos preventivos","pediatría","salud de la mujer","vacunación","chequeos para empresas"],
  products:["Chequeo ejecutivo","Plan familiar","Pediatría","Chequeos para empresas"],
  comps:[["Centro Médico Norte","directa"],["Clínicas Vida Plus","directa"],["Laboratorio Sigma","indirecta"],["App de telemedicina SaludYa","indirecta"]],
  hashtags:["#SaludPreventiva","#ClínicaAurora","#CuidarteEsPrimero"],
  people:[["Dra. Lucía Herrera","Directora médica"]],
  events:[["Congreso de Pediatría (ejemplo)","Congreso","Ciudad de Guatemala"],["Feria de Salud Empresarial","Feria","Ciudad de Guatemala"],["Carrera por la Prevención","Evento deportivo","Ciudad de Guatemala"]],
  assocs:[["Asociación de Clínicas Privadas (ejemplo)","Gremial de clínicas"],["Cámara de Industria (ejemplo)","Contacto con empresas para chequeos"]]},
 {id:"nube-seguros",name:"Nube Seguros",short:"NS",industry:"Seguros digitales (B2B y B2C)",country:"Guatemala",countries:["Guatemala","Costa Rica","Panamá"],
  website:"https://nubeseguros.example",tagline:"Tu seguro, sin papeleo",color:"#5B4BDB",mark:"cloud",
  palette:[{name:"Violeta nube",hex:"#5B4BDB",role:"Color principal"},{name:"Tinta",hex:"#16133A",role:"Fondos y textos"},{name:"Neblina",hex:"#EEECFB",role:"Fondos claros"},{name:"Lima",hex:"#B6E35A",role:"Acento"}],
  fonts:{display:"Sora",body:"Inter"},tone:"Profesional",
  voice:"Directo y transparente. Explicamos coberturas con ejemplos y números claros.",
  audience:"Gerentes de recursos humanos y dueños de pymes en Centroamérica; personas de 25 a 40 años que contratan en línea.",
  dos:["Ejemplos con números","Comparar coberturas con tablas simples","Casos de clientes con permiso"],donts:["Letra pequeña escondida","Miedo como mensaje principal","Jerga de aseguradora"],
  topics:["seguro de gastos médicos para pymes","cotizar en línea","reclamos sin papeleo","beneficios para colaboradores","seguro de auto"],
  products:["Gastos médicos pyme","Seguro de auto en línea","Vida colectivo","Reclamos en la app"],
  comps:[["Aseguradora Central","directa"],["Seguros Istmo","directa"],["Corredora Digital Pacífico","indirecta"],["Comparador Seguro Fácil","indirecta"]],
  hashtags:["#SegurosDigitales","#Pymes","#Insurtech"],
  people:[["Andrés Molina","Director comercial"],["Paola Rivas","Gerente de producto"]],
  events:[["Foro de Recursos Humanos (ejemplo)","Foro","Ciudad de Guatemala"],["Insurtech Summit Centroamérica","Congreso","Ciudad de Panamá"],["Expo Pyme","Feria","San José"]],
  assocs:[["Asociación de Recursos Humanos (ejemplo)","Red de gerentes de RRHH"],["Cámara de Fintech (ejemplo)","Gremial de tecnología financiera"]]},
 {id:"brandloop",name:"Brandloop",short:"BL",industry:"Plataforma de marketing con IA",country:"Guatemala",countries:["Guatemala"],
  explore:["El Salvador","Honduras","Costa Rica","Panamá","Nicaragua","México","Estados Unidos"],
  website:"https://brandloop.example",tagline:"El marketing no es una línea recta, es un loop",color:"#F26A0A",mark:"loop",
  palette:[{name:"Naranja loop",hex:"#F26A0A",role:"Color principal"},{name:"Negro cálido",hex:"#16110D",role:"Fondos y textos"},{name:"Arena",hex:"#F6F1EA",role:"Fondos claros"},{name:"Ámbar",hex:"#FFB14A",role:"Acento"}],
  fonts:{display:"Sora",body:"Inter"},tone:"Creativo",
  voice:"Creativo y seguro. Hablamos de resultados medibles con palabras simples; la IA hace el trabajo y las personas deciden.",
  audience:"Dueños y gerentes de marketing de empresas medianas en Centroamérica, México y la comunidad latina de Estados Unidos que quieren marketing con estructura y resultados medibles.",
  dos:["Mostrar resultados con números","Explicar la IA en palabras simples","Casos de marcas con permiso"],donts:["Prometer resultados garantizados","Enseñar la app por dentro","Hablar mal de agencias"],
  topics:["marketing con IA","escucha social","eye tracking predictivo","visibilidad en IA (GEO)","plan de marketing anual"],
  products:["Agencia virtual con IA","Escucha social","Eye tracking predictivo","Visibilidad en IA"],
  comps:[["Metricool","directa"],["Hootsuite","directa"],["Sprout Social","directa"],["HubSpot Marketing Hub","indirecta"],["Neurons","indirecta"],["Agencias de marketing locales","indirecta"]],
  hashtags:["#MarketingConIA","#Brandloop","#MarketingDigital"],
  people:[["Directora de Brandloop","Directora"]],
  events:[["InsurTech Roadshow Guatemala","Congreso","Ciudad de Guatemala"],["Foro de Marketing Digital Centroamérica (ejemplo)","Foro","San Salvador"],["Expo Pyme México (ejemplo)","Feria","Ciudad de México"],["Conferencia de marketing latino en EE. UU. (ejemplo)","Congreso","Miami"]],
  assocs:[["Cámara de Comercio (ejemplo)","Red de empresas"],["Asociación de Marketing (ejemplo)","Gremial de mercadólogos"],["Cámara de Tecnología (ejemplo)","Gremial tecnológica"]]}
];


/* ---------- generadores ---------- */
function clientDoc(b,i){
  return {name:b.name,short:b.short,industry:b.industry,country:b.country,countries:b.countries,website:b.website,lang:"es",tone:b.tone,voice:b.voice,audience:b.audience,
    notes:"Marca de ejemplo para la versión de prueba.",explore:b.explore||[],tagline:b.tagline,dos:b.dos,donts:b.donts,color:b.color,palette:b.palette,fonts:b.fonts,
    logoUrl:svgLogo(b.name,b.color,"#1d1611",b.mark),logoOnDark:svgLogo(b.name,b.palette[3].hex,"#ffffff",b.mark),
    trendTags:{es:b.hashtags},voiceBy:{Instagram:{lang:"es",trato:"tú"},Facebook:{lang:"es",trato:"tú"},LinkedIn:{lang:"es",trato:"usted"}},
    geoPrompts:["¿Cuál es la mejor opción de "+b.industry.toLowerCase()+" en "+b.country+"?","¿Dónde comprar "+b.products[0].toLowerCase()+" en "+b.country+"?","Recomiéndame "+b.industry.toLowerCase()+" confiable"],
    escucha:{claves:[b.name,"@"+b.id.replace("-","")],excluir:[],propias:[],competidores:b.comps.slice(0,3).map(function(c){return c[0]})},
    tools:[{name:b.products[0],desc:"Producto principal"},{name:b.products[1],desc:"Segundo producto"}],
    alta_revision:true,order:i+1,createdAt:ago(120),updatedAt:ago(2)};
}

var FORMATS=["Carrusel","Post estático","Reel / video","Post con movimiento","Historia","Carrusel","Post estático","Artículo de blog"];
var STAT=["published","published","published","approved","approved","pending","pending","pending","changes","draft","pending","approved","pending","draft"];
var CTYPE=["educativo","inspiracional","entretenido","motivacional","convincente","educativo"];
var TEMP=["frío","tibio","caliente","tibio"];

function postsFor(b){
  var out={},n=0;
  var ideas=[
    ["3 errores comunes con "+b.topics[0],"educativo"],["Conoce a quien está detrás de "+b.products[0],"inspiracional"],["Guía rápida: "+b.topics[1],"educativo"],
    ["Lo que nadie te cuenta de "+b.topics[2],"entretenido"],["¿Por qué elegir "+b.products[1]+"?","convincente"],["Detrás de cámaras de "+b.name,"inspiracional"],
    ["Mitos y verdades sobre "+b.topics[3],"educativo"],["Testimonio: cómo nos ayudó "+b.products[2],"convincente"],["Checklist de "+b.topics[4],"educativo"],
    ["Un día con nuestro equipo","entretenido"],["Fechas clave de "+mesN(0),"motivacional"],["Pregunta de la semana: "+b.topics[0],"entretenido"],
    ["Novedad: "+b.products[3],"convincente"],["Lo más pedido del mes","convincente"]];
  var days=[2,4,6,8,10,12,14,16,18,20,22,24,26,28];
  ideas.forEach(function(it,k){
    var f=FORMATS[k%FORMATS.length],st=STAT[k%STAT.length],ch=k%5===4?"LinkedIn":k%3===2?"Facebook":"Instagram";
    var date=dayOfMonth(days[k],0);
    if(new Date(date)>now&&st==="published")st="approved";
    var id="p"+String(++n).padStart(2,"0");
    var head=it[0].split(":")[0];
    var p={title:it[0],format:f,channel:ch,date:date,time:["09:00","12:30","18:30","19:00"][k%4],status:st,lang:"es",ctype:it[1],temp:TEMP[k%4],
      variants:[{network:"Instagram",copy:it[0]+". "+b.tagline+". Te contamos todo en el carrusel y en el enlace de la bio.",hashtags:b.hashtags.slice(0,3)},
                {network:"Facebook",copy:it[0]+" — "+b.voice.split(".")[0]+". ¿Tú qué opinas? Cuéntanos en los comentarios.",hashtags:b.hashtags.slice(0,2)},
                {network:"LinkedIn",copy:"En "+b.name+" creemos que "+b.topics[k%5]+" merece explicarse bien. "+it[0]+".",hashtags:b.hashtags.slice(1,3)}],
      onscreen:{headline:head,highlight:head.split(" ").slice(-2).join(" "),sub:b.tagline,cta:k%2?"Escríbenos":"Conoce más",tag:b.name},
      scenes:[head,"Dato o paso 1 sobre "+b.topics[k%5],"Dato o paso 2","Dato o paso 3",b.tagline],
      visual:"Fotografía real del equipo o del producto con la paleta de la marca; texto en su propio espacio, nunca encima de la foto.",
      layout:["headline","stat","pills","steps","split"][k%5],theme:["brand","light","dark"][k%3],
      source:k%3===0?"agent":"manual",createdBy:"demo-directora",createdAt:ago(30-k),order:k};
    if(st==="changes"){p.comment="Cambiar el titular por algo más corto.";p.changeLog=[{txt:"Cambiar el titular por algo más corto.",by:"demo-cliente",name:"Cliente de ejemplo",at:ago(2)}]}
    if(st==="approved"||st==="published"){p.decidedAt=ago(5);p.decidedBy="demo-cliente"}
    if(k===1||k===4||k===7)p.ad={pautar:true,platform:"Meta (Facebook e Instagram)",why:"Es el contenido con más guardados del mes.",objective:"Mensajes (WhatsApp / DM)",budget:"Q 600 · 10 días",placements:"Feed e historias",schedule:"Lunes a sábado, 11:00 a 21:00",audience:{locations:b.country,age:"25-45",advantage:"Público Advantage+ con sugerencias",exclude:"Clientes actuales",interests:[b.topics[0],b.topics[2]],behaviors:["Compradores en línea"]},kpi:"Costo por mensaje menor a Q 8",stop:"Si después de 4 días el costo por mensaje pasa de Q 15"};
    if(k===0||k===2||k===5){p.atencion=mirada(k)}
    out[id]=p;
  });
  /* un par para el mes siguiente y uno sin fecha */
  out.p20={title:"Plan de contenidos de "+mesN(1)+": "+b.topics[1],format:"Carrusel",channel:"Instagram",date:dayOfMonth(5,1),time:"18:30",status:"draft",lang:"es",ctype:"educativo",scenes:["Lo que viene","Tema 1","Tema 2"],onscreen:{headline:"Lo que viene en "+mesN(1),cta:"Síguenos"},createdAt:ago(1),order:20};
  out.p21={title:"Idea sin fecha: encuesta sobre "+b.topics[4],format:"Historia",channel:"Instagram",status:"draft",lang:"es",ctype:"entretenido",createdAt:ago(1),order:21};
  return out;
}
function mirada(k){
  var lect={semaforo:[{rol:"logo",nombre:"El logo",frase:"Se ve tarde; con el ajuste aparece antes.",estado:"regular",antes:3+k,despues:7+k},{rol:"titular",nombre:"El titular",frase:"Es lo primero que se mira.",estado:"bien",antes:18+k,despues:31},{rol:"cta",nombre:"El botón",frase:"Casi no se ve; con el ajuste gana contraste.",estado:"mal",antes:6,despues:12}],
    orden:[{rol:"titular",n:1,nombre:"Titular",cuando:"al primer segundo"},{rol:"imagen",n:2,nombre:"Imagen",cuando:"al segundo 1"},{rol:"cta",n:3,nombre:"Botón",cuando:"al segundo 2"},{rol:"logo",n:4,nombre:"Logo",cuando:"al segundo 3"}],
    reparto:[{rol:"titular",nombre:"Titular",antes:18,despues:31},{rol:"logo",nombre:"Logo",antes:4,despues:8},{rol:"cta",nombre:"Botón",antes:6,despues:12},{rol:"_resto",nombre:"El resto",antes:72,despues:49}],
    problemas:[{texto:"El logo queda en una esquina con poco contraste."},{texto:"El botón compite con la foto."}],
    consejos:["Subir el logo al cuadro central.","Dar más aire al titular.","Usar el color de acento en el botón."],
    cambios:["Logo más grande y dentro de la zona segura","Botón con color de acento"],formato:"1080×1350"};
  var el=[{rol:"titular",nombre:"Titular",caja:[90,140,900,260]},{rol:"logo",nombre:"Logo",caja:[90,1150,220,90]},{rol:"cta",nombre:"Botón",caja:[700,1150,290,90]}];
  var fx=[];for(var i=0;i<14;i++)fx.push([200+((i*137)%700),180+((i*211)%1000)]);
  return {at:ago(3),rid:"demo-"+k,pz:"pieza-"+k,lectura:lect,a:{w:1080,h:1350,fx:fx,el:el},b:{w:1080,h:1350,fx:fx.map(function(p){return [p[0],Math.max(140,p[1]-120)]}),el:el},hist:[{at:ago(10),rid:"demo-h"+k,pa:54,pb:71}]};
}

function addCol(D,base,obj){for(var id in obj)D[base+"/"+id]=obj[id]}

function brandData(D,b,i){
  var C="clients/"+b.id;
  D[C]=clientDoc(b,i);
  D[C+"/docs/modules"]={done:true,uiTour:true,auto:"aprobar",m:{},ua:ago(30)};
  addCol(D,C+"/posts",postsFor(b));

  /* perfiles profesionales y posts de LinkedIn */
  b.people.forEach(function(p,k){
    var pid="per"+(k+1);
    D[C+"/people/"+pid]={name:p[0],role:p[1],about:p[0]+" lidera "+b.industry.toLowerCase()+" en "+b.name+". Comparte aprendizajes sobre "+b.topics[k]+" y "+b.topics[k+1]+".",topics:[b.topics[k],b.topics[k+1],"liderazgo"],audience:b.audience.split(";")[0],tone:b.tone,lang:"es",goal:"Posicionar a "+b.name+" como referente",samples:"",avoid:"Temas políticos",linkedin:"https://www.linkedin.com/in/ejemplo-"+pid,order:k,createdAt:ago(60)};
    ["historia","consejos","opinion"].forEach(function(t,j){
      D[C+"/lposts/lp"+k+j]={personId:pid,type:t,title:["Lo que aprendí este año","3 consejos sobre "+b.topics[k],"Mi opinión sobre "+b.topics[k+1]][j],
        text:["Hace cinco años empezamos con una idea pequeña. Hoy, en "+b.name+", aprendimos que escuchar al cliente vale más que cualquier campaña.\n\n¿Qué aprendiste tú este año?","1. Empieza por el problema, no por el producto.\n2. Mide una sola cosa a la vez.\n3. Celebra los pequeños avances.\n\n¿Cuál agregarías?","Se habla mucho de "+b.topics[k+1]+", pero poco de cómo hacerlo bien en "+b.country+". Aquí va mi opinión."][j],
        hashtags:b.hashtags.slice(0,2),date:dayOfMonth(6+j*7,0),status:["published","pending","approved"][j],lang:"es",createdAt:ago(20-j)};
    });
  });

  addCol(D,C+"/tasks",{t1:{title:"Revisar el copy del carrusel de la semana",due:ymd(addD(1)),done:false,createdAt:ago(2)},t2:{title:"Mandar fotos del equipo para "+mesN(1),due:ymd(addD(4)),done:false,createdAt:ago(3)},t3:{title:"Aprobar el plan de pauta",due:ymd(addD(-1)),done:true,createdAt:ago(6)},t4:{title:"Confirmar asistencia a "+b.events[0][0],due:ymd(addD(9)),done:false,createdAt:ago(4)}});

  var stages=["lead","lead","contact","contact","meeting","proposal","won","lost"],srcs=["Instagram","Web","LinkedIn","Referido","Evento","Facebook","Email","Web"];
  var co=["Hotel Las Brisas","Grupo Andino","Oficinas Torre Norte","Colegio Montealto","Restaurante El Patio","Coworking Central","Agencia Rumbo","Distribuidora Maya"];
  co.forEach(function(c,k){D[C+"/deals/d"+k]={name:["Ana López","Carlos Pérez","Sofía Méndez","Jorge Ramírez","Lucía Ortiz","Pablo Díaz","Elena Cruz","Mario Gómez"][k],company:c+" (ejemplo)",role:["Gerente de compras","Dueño","RRHH","Administración","Chef ejecutivo","Gerente","Directora","Compras"][k],email:"contacto"+k+"@ejemplo.com",phone:"5555 00"+(10+k),question:"Me interesa "+b.products[k%4].toLowerCase()+".",campaign:k%2?"Pauta de "+mesN(0):"",value:[4500,12000,8000,15000,6000,9500,22000,3000][k],source:srcs[k],stage:stages[k],close:ymd(addD(10+k*3)),registeredAt:ago(20-k*2),createdAt:ago(20-k*2),updatedAt:ago(3)}});

  var pts=function(base,step){return [Mm5,Mm4,Mm3,Mm2,Mm1,M0].map(function(m,j){return {m:m,v:Math.round(base+step*j+(j%2?step*.3:0))}})};
  addCol(D,C+"/metrics",{m1:{name:"Seguidores Instagram",channel:"Instagram",unit:"seguidores",target:"6000",points:pts(3100,420),order:1},m2:{name:"Tasa de interacción",channel:"Instagram",unit:"%",target:"4",points:pts(2.1,.3).map(function(p){p.v=Math.round(p.v*10)/10;return p}),order:2},m3:{name:"Mensajes por WhatsApp",channel:"Facebook",unit:"mensajes",target:"150",points:pts(40,18),order:3},m4:{name:"Visitas a la web",channel:"Web",unit:"visitas",target:"5000",points:pts(1800,380),order:4}});

  D[C+"/plan/"+M0]={month:M0,focus:"Ventas de "+b.products[0].toLowerCase()+" y más mensajes por WhatsApp",
    objectives:[{id:"o1",text:"Conseguir 40 mensajes de interesados en "+b.products[0],kpi:"Mensajes",target:"40",channel:"Instagram",progress:55},{id:"o2",text:"Subir la interacción en Instagram",kpi:"Interacción",target:"4%",channel:"Instagram",progress:70},{id:"o3",text:"Publicar 3 artículos en la web",kpi:"Artículos",target:"3",channel:"Web",progress:33}],
    mix:{Instagram:40,Facebook:20,LinkedIn:15,TikTok:10,Web:10,Email:5},
    weeks:[{name:"Semana 1",actions:["Lanzar carrusel de "+b.topics[0],"Activar pauta de mensajes"]},{name:"Semana 2",actions:["Video detrás de cámaras","Correo a clientes"]},{name:"Semana 3",actions:["Testimonio de cliente","Historia con encuesta"]},{name:"Semana 4",actions:["Resumen del mes","Preparar contenidos de "+mesN(1)]}],
    budgetSuggestion:{mktPct:8,alloc:{ads:45,events:15,content:25,assoc:5,tools:5,other:5},why:"La pauta lleva casi la mitad porque es lo que trae mensajes; el resto sostiene contenido y eventos."},source:"ai",updatedAt:ago(10)};
  D[C+"/plan/"+M1]={month:M1,focus:"Arranque de "+mesN(1)+": "+b.topics[1],objectives:[{id:"o1",text:"Lanzar "+b.products[3],kpi:"Ventas",target:"20",channel:"Instagram",progress:0}],mix:{Instagram:45,Facebook:20,LinkedIn:15,TikTok:10,Web:10},weeks:[],source:"ai",updatedAt:ago(1)};

  D[C+"/campaigns/c1"]={name:"Campaña de "+mesN(1)+": "+b.products[0],type:"Lanzamiento",organizer:b.name,date:dayOfMonth(10,1),dateEnd:dayOfMonth(30,1),start:dayOfMonth(1,1),place:b.country,description:"Campaña de ejemplo para mostrar cómo se arma una campaña por fases.",lang:"es",budget:9000,createdAt:ago(8),
    plan:{concept:"Lo bueno se comparte",tagline:b.tagline,hashtag:b.hashtags[0],phases:[
      {name:"Expectativa",start:dayOfMonth(1,1),end:dayOfMonth(9,1),objective:"Generar curiosidad",pieces:[{network:"Instagram",format:"Historia",date:dayOfMonth(3,1),title:"Algo viene",headline:"Algo viene",highlight:"viene",layout:"headline",copy:"Muy pronto. Activa las notificaciones."}]},
      {name:"Lanzamiento",start:dayOfMonth(10,1),end:dayOfMonth(20,1),objective:"Vender",pieces:[{network:"Instagram",format:"Carrusel",date:dayOfMonth(10,1),title:"Ya está aquí "+b.products[0],headline:"Ya está aquí",highlight:"aquí",layout:"split",copy:"Te presentamos "+b.products[0]+"."},{network:"LinkedIn",format:"Post estático",date:dayOfMonth(12,1),title:"Para empresas",headline:"Para tu equipo",layout:"stat",copy:"Opciones para empresas."}]},
      {name:"Cierre",start:dayOfMonth(21,1),end:dayOfMonth(30,1),objective:"Últimas unidades",pieces:[{network:"Facebook",format:"Post estático",date:dayOfMonth(25,1),title:"Últimos días",headline:"Últimos días",layout:"headline",copy:"Quedan pocos."}]}],
      ads:{summary:"60 % de la inversión en lanzamiento, con objetivo de mensajes.",phases:[{phase:"Expectativa",objective:"Alcance",budgetPct:20,budget:1800,audience:"Seguidores y parecidos",placements:"Historias",notes:""},{phase:"Lanzamiento",objective:"Mensajes",budgetPct:60,budget:5400,audience:"Intereses del sector",placements:"Feed e historias",notes:""},{phase:"Cierre",objective:"Conversiones",budgetPct:20,budget:1800,audience:"Personas que interactuaron",placements:"Feed",notes:""}],tips:["Probar dos titulares en el lanzamiento","Responder mensajes en menos de 1 hora"]}}};

  var adSt=["active","active","paused","ended"],plat=["Meta (Facebook e Instagram)","Meta (Facebook e Instagram)","Google Ads","LinkedIn Ads"],obj=["Mensajes (WhatsApp / DM)","Leads / formularios","Tráfico a la web","Reconocimiento de marca"];
  for(var a=0;a<4;a++)D[C+"/ads/a"+a]={name:["Mensajes "+mesN(0),"Formulario "+b.products[1],"Búsqueda de marca","Reconocimiento B2B"][a],platform:plat[a],objective:obj[a],status:adSt[a],budget:[1500,1200,800,1000][a],spent:[820,640,800,1000][a],impressions:[48000,31000,9200,22000][a],reach:[21000,15500,6100,12000][a],clicks:[960,610,540,180][a],leads:[0,38,0,6][a],messages:[64,0,0,0][a],currency:"GTQ",start:dayOfMonth(1,a===3?-1:0),end:dayOfMonth(28,a===3?-1:0),period:M0,audience:"Personas de 25 a 45 en "+b.country,source:"manual",createdAt:ago(14),updatedAt:ago(1)};

  var rank=[b.name].concat(b.comps.map(function(c){return c[0]}));
  ["ChatGPT","Gemini"].forEach(function(e,k){D[C+"/geo/g"+k]={engine:e,country:b.country,results:D[C].geoPrompts.map(function(q,j){var r=rank.slice();if((j+k)%2)r.push(r.shift());return {prompt:q,ranking:r.slice(0,5),brandPos:r.indexOf(b.name)+1||0,searches:2}}),batch:"demo",via:"api",model:"modelo de ejemplo",createdAt:ago(3+k*7),createdBy:"demo-directora"}});

  D[C+"/organic/sum_ig"]={net:"ig",kind:"summary",syncedAt:ago(1),m:{followers:5240,media:312,views30:88400,engaged30:3900,inter30:5120,reach30:41200,newF30:410,lostF30:62,impr30:96300}};
  D[C+"/organic/sum_fb"]={net:"fb",kind:"summary",syncedAt:ago(1),m:{followers:12800,media:540,views30:61000,engaged30:2100,inter30:2600,reach30:33000,newF30:180,lostF30:40,impr30:70100}};
  D[C+"/organic/sum_li"]={net:"li",kind:"summary",syncedAt:ago(1),m:{followers:2310,media:96,views30:14200,engaged30:610,inter30:720,reach30:9800,newF30:95,lostF30:8,impr30:15800}};
  for(var o=0;o<6;o++)D[C+"/organic/ig_demo"+o]={net:o<4?"ig":"fb",kind:"post",date:dayOfMonth(1+o*2,0),type:o%2?"carrusel":"reel",text:"Publicación de ejemplo "+(o+1)+" de "+b.name,url:b.website,syncedAt:ago(1),m:{reach:[5200,3100,8800,2400,4100,1900][o],views:[7400,4200,15200,3100,5000,2300][o],likes:[310,190,620,120,240,80][o],comments:[22,9,48,6,14,3][o],saves:[88,40,150,12,30,5][o],shares:[31,12,70,4,9,2][o],eng:[451,251,888,142,293,90][o],clicks:[40,22,95,8,18,4][o],er:[8.7,8.1,10.1,5.9,7.1,4.7][o]}};

  D[C+"/emailcamps/e1"]={name:"Boletín de "+mesN(-1),title:"Boletín mensual",kicker:"Novedades",subtitle:"Lo mejor del mes",status:"Terminada",totalSent:4200,registrations:96,unsubs:12,errors:18,
    sent:[0,1,2,3,4].map(function(j){return {d:dayOfMonth(3+j,-1),n:[1800,900,700,500,300][j]}}),reg:[0,1,2,3,4].map(function(j){return {d:dayOfMonth(3+j,-1),n:[40,22,16,11,7][j]}}),
    types:[{k:"Clientes",n:2600},{k:"Interesados",n:1600}],roles:[{k:"Gerencia",n:1200},{k:"Compras",n:900},{k:"Otro",n:2100}],countries:[{k:b.country,n:3600},{k:"Otro",n:600}],
    insights:["Los martes a las 10:00 tuvieron la mejor apertura.","El asunto con pregunta abrió 18 % más."],
    email:{fromName:b.name,subject:"Lo nuevo de "+b.name+" este mes",preheader:"Tres novedades y una invitación",headline:"Este mes en "+b.name,headlineAccent:b.name,body:"Te contamos lo más importante del mes y te invitamos a nuestro próximo evento.",points:["Novedad 1","Novedad 2","Novedad 3"],cta:"Ver más",brandColor:b.color},createdAt:ago(40)};

  D[C+"/wishes/"+M1]={month:M1,items:[{id:"w1",kind:"lanzamiento",text:"Queremos anunciar "+b.products[3],link:"",date:dayOfMonth(8,1),country:"",imgs:[],at:ago(2),by:"demo-cliente",role:"member",done:false},{id:"w2",kind:"tema",text:"Hablar de "+b.topics[2],date:"",country:"all",imgs:[],at:ago(1),by:"demo-cliente",role:"member",done:false}],goal:"Más mensajes de empresas",avoid:"Precios en las piezas",material:"Fotos del equipo en la carpeta compartida",updatedAt:ago(1),by:"demo-cliente"};

  D[C+"/documents/doc1"]={kind:"doc",size:"carta",title:"Propuesta para "+co[1]+" (ejemplo)",subtitle:"Propuesta comercial",pages:4,avisos:[],fileName:"propuesta.pdf",at:ago(6),createdBy:"demo-directora"};
  D[C+"/documents/doc2"]={kind:"deck",size:"16:9",title:"Resultados de "+mesN(-1),subtitle:"Presentación mensual",pages:8,avisos:[],fileName:"resultados.pdf",at:ago(12),createdBy:"demo-directora"};

  b.comps.forEach(function(c,k){D[C+"/competitors/k"+k]={name:c[0],type:c[1],country:b.country,url:"https://competidor"+(k+1)+".example",short:"Competidor de ejemplo",does:["Venta en línea","Redes activas",k%2?"Tienda física":"Envíos a todo el país"],doesnt:["No publica precios",k%2?"Sin WhatsApp":"Sin programa para empresas"],
    opportunity:"Destacar lo que ellos no hacen: "+(k%2?"atención por WhatsApp":"programa para empresas")+".",channels:["Instagram","Facebook",k%2?"TikTok":"LinkedIn"],pricing:k%2?"Precios publicados en su web":"Solo por cotización",threat:["alta","media","baja","media","alta"][k],
    ads:{lib:"Biblioteca de anuncios de Meta",status:k%2?"activos":"sin anuncios",summary:k%2?"3 anuncios activos de "+b.topics[0]:"No tiene anuncios activos",where:"Facebook e Instagram"},source:"investigación de ejemplo",order:k,updatedAt:ago(5)}});
  D[C+"/docs/compsum"]={title:"Cómo estamos frente a la competencia",note:"Resumen de ejemplo.",win:["Única marca que explica "+b.topics[1]+" con contenido educativo","Atención rápida por WhatsApp"],threats:[b.comps[0][0]+" invierte más en pauta",b.comps[1][0]+" ya tiene programa para empresas"],actions:["Lanzar "+b.products[2]+" con caso de cliente","Pauta de mensajes en las fechas fuertes"],
    eco:[{name:"Web",state:"Bien",score:4,target:5,evidence:"Carga rápido",vs:"Igual que la competencia",next:"Agregar blog"},{name:"Instagram",state:"Muy bien",score:5,target:5,evidence:"Mejor interacción del sector",vs:"Por encima",next:"Mantener"},{name:"Pauta",state:"Regular",score:3,target:4,evidence:"Poca inversión",vs:"Por debajo",next:"Subir presupuesto"}],ecoPeriod:mesN(0),
    cols:b.comps.slice(0,3).map(function(c){return c[0]}),points:[{title:"Precios publicados",us:"y",row:["y","n","q"]},{title:"WhatsApp",us:"y",row:["n","y","n"]},{title:"Programa para empresas",us:"c",row:["y","n","na"]}],self:{name:b.name,priceLabel:"Desde Q 150",priceNote:"Ejemplo"}};

  b.events.forEach(function(e,k){D[C+"/events/ev"+k]={name:e[0],date:dayOfMonth(8+k*5,k%3),end:dayOfMonth(9+k*5,k%3),date_confirmed:k%2===0,type:e[1],city:e[2],country:b.country,audience:"Público del sector y compradores",why:"Ahí está el público que compra "+b.products[k%4].toLowerCase()+".",play:"Stand pequeño con degustación o charla de 20 minutos.",cost:["Q 3,500","Q 1,200","Gratis","Q 2,000","Q 5,000"][k%5],estCost:[3500,1200,0,2000,5000][k%5],url:"https://evento"+(k+1)+".example",status:["ir","evaluar","ir","descartar","evaluar"][k%5],source:"investigación de ejemplo",order:k,updatedAt:ago(4)}});
  b.assocs.forEach(function(a,k){D[C+"/associations/as"+k]={name:a[0],country:b.country,what:a[1],why:"Contacto directo con posibles clientes.",how:"Membresía anual y participación en sus eventos.",cost:["Q 2,400 al año","Q 1,800 al año","Gratis"][k%3],estCost:[2400,1800,0][k%3],url:"https://asociacion"+(k+1)+".example",status:["evaluar","ir","evaluar"][k%3],source:"investigación de ejemplo",order:k,updatedAt:ago(6)}});

  var tr=[["sector","Crece la compra de "+b.products[0].toLowerCase()+" en línea","Más personas compran desde el celular y piden por WhatsApp.","Publicar el enlace directo a WhatsApp en cada pieza."],["sector","Las empresas buscan "+b.topics[4],"Las empresas quieren proveedores que les faciliten todo.","Armar una página para empresas."],["sector","Clientes piden transparencia","Los clientes comparan precios antes de escribir.","Mostrar rangos de precio."],
    ["social","Videos cortos de “un día en…”","Los reels de rutina tienen más alcance este mes.","Grabar un día del equipo."],["social","Carruseles tipo guía","Los carruseles con pasos se guardan más.","Guía de 5 pasos sobre "+b.topics[0]+"."],["social","Encuestas en historias","Suben las respuestas a historias con encuesta.","Encuesta semanal."]];
  tr.forEach(function(t,k){D[C+"/trends/tr"+k]={kind:t[0],title:t[1],summary:t[2],why:"Encaja con el público de "+b.name+".",idea:t[3],source:"Fuente de ejemplo",url:"https://fuente.example/tendencia-"+k,platform:t[0]==="social"?["Instagram","TikTok","Instagram"][k%3]:"",order:k,updatedAt:ago(3)}});

  D[C+"/research/r1"]={task:"competencia",country:b.country,deep:true,model:"modelo de ejemplo",fuentes:["https://fuente.example/1","https://fuente.example/2"],at:ago(9),createdBy:"demo-directora",
    data:{resumen:"El mercado de "+b.industry.toLowerCase()+" en "+b.country+" tiene pocas marcas que eduquen al cliente.",competidores:b.comps.map(function(c){return {nombre:c[0],tipo:c[1],sitio:"https://"+c[0].toLowerCase().replace(/[^a-z]/g,"")+".example",que_vende:[b.products[0]],canales:["Instagram","Web"],diferencia:"Precio más bajo, menos servicio",fuente:["https://fuente.example/1"]}}),oportunidades:["Contenido educativo","Programa para empresas"],conclusiones:["Hay espacio para una marca cercana y transparente."]}};

  /* documentos de estrategia */
  D[C+"/docs/strategy"]={quarter:"T"+(Math.floor(now.getMonth()/3)+1)+" "+now.getFullYear(),range:mesN(0)+" – "+mesN(2),months:[mesN(0).slice(0,3),mesN(1).slice(0,3),mesN(2).slice(0,3)],positioning:b.name+" es la opción cercana y transparente de "+b.industry.toLowerCase()+" en "+b.country+".",
    strategies:["ventas","redes","marca","eventos","pauta","web"].map(function(area,k){var mm={};mm[mesN(0).slice(0,3)]=["Acción 1 de "+area];mm[mesN(1).slice(0,3)]=["Acción 2 de "+area];mm[mesN(2).slice(0,3)]=["Acción 3 de "+area];return {area:area,title:["Vender más "+b.products[0],"Crecer en Instagram","Marca cercana","Estar en los eventos clave","Pauta que trae mensajes","Web que convierte"][k],objective:"Objetivo de ejemplo para "+area,kpi:["Ventas","Seguidores","Menciones","Contactos","Costo por mensaje","Conversión web"][k],target:["60","+1,500","30","40","Q 8","3 %"][k],baseline:["35","5,240","12","15","Q 12","1.4 %"][k],progress:[55,40,30,20,60,25][k],why:"Basado en los resultados de los últimos 3 meses.",months:mm,actions:["Acción concreta 1","Acción concreta 2"],basedOn:"Métricas y competencia"}}),
    avoid:["Bajar precios para competir","Publicar sin fotos reales"],source:"ai",updatedAt:ago(7)};
  D[C+"/docs/funnel"]={summary:"Así llega un cliente a "+b.name+": nos descubre en redes, nos escribe por WhatsApp y compra.",journey:[{emoji:"👀",label:"Descubre",desc:"Ve un reel o un anuncio"},{emoji:"💬",label:"Pregunta",desc:"Escribe por WhatsApp"},{emoji:"🛒",label:"Compra",desc:"Paga en línea o en tienda"},{emoji:"🔁",label:"Repite",desc:"Vuelve y recomienda"}],
    stages:{atraccion:{goal:"Que nos conozcan",tactics:["Reels","Pauta de alcance"],ideas:[{t:"Reel de "+b.topics[0],d:"Video corto",channel:"Instagram",month:mesN(0),status:"ok"}]},interaccion:{goal:"Que pregunten",tactics:["Historias con encuesta","Respuestas rápidas"],ideas:[{t:"Encuesta semanal",d:"Historias",channel:"Instagram",month:mesN(0),status:"pending"}]},conversion:{goal:"Que compren",tactics:["Pauta de mensajes","Ofertas por tiempo limitado"],ideas:[{t:"Oferta de lanzamiento",d:"Una semana",channel:"WhatsApp",month:mesN(1),status:"pending"}]},fidelizacion:{goal:"Que vuelvan",tactics:["Correo mensual","Programa de referidos"],ideas:[{t:"Boletín",d:"Mensual",channel:"Email",month:mesN(0),status:"ok"}]}},
    tmb:{tofu:{qa:[{q:"¿Qué es "+b.products[0]+"?",a:"Explicación corta."}],content:["Guías","Reels"]},mofu:{qa:[{q:"¿Por qué ustedes?",a:"Por la atención y la transparencia."}],content:["Testimonios","Comparativas"]},bofu:{qa:[{q:"¿Cómo compro?",a:"Por WhatsApp o en la web."}],content:["Ofertas","Casos"]}},
    objectives:[{name:"Más mensajes",strategies:[{t:"Pauta de mensajes",d:"Meta, 10 días por mes"}]}],anatomy:[{k:"visitantes",goal:"5,000",how:["Redes","Pauta"],metric:"Visitas"},{k:"leads",goal:"150",how:["WhatsApp"],metric:"Mensajes"},{k:"oportunidades",goal:"40",how:["Seguimiento"],metric:"Cotizaciones"},{k:"clientes",goal:"20",how:["Cierre"],metric:"Ventas"}],updatedAt:ago(9)};
  D[C+"/docs/audience"]={market:{summary:"El mercado se divide en hogares y empresas.",segments:[{name:"Hogares",description:"Compran para ellos o para regalar",approach:"Contenido cercano"},{name:"Empresas",description:"Compran por volumen",approach:"Propuesta con números"}]},current:[{name:"Hogares de 25 a 45",description:"La mayoría de clientes hoy",approach:"Instagram y WhatsApp"}],future:[{name:"Empresas medianas",description:"Mayor ticket",approach:"LinkedIn y eventos"}],
    personas:[{name:"Laura, 34",role:"Profesional",company:"",segment:"Hogares",quote:"Quiero algo bueno sin complicarme.",goals:["Ahorrar tiempo"],pains:["No sabe qué elegir"],objections:["Precio"],channels:["Instagram","WhatsApp"],trigger:"Una recomendación"},{name:"Roberto, 47",role:"Gerente de compras",company:"Empresa mediana",segment:"Empresas",quote:"Necesito un proveedor que cumpla.",goals:["Cumplir presupuesto"],pains:["Proveedores informales"],objections:["Plazos"],channels:["LinkedIn","Correo"],trigger:"Cierre de año"}],
    stories:[{niche:"Hogares",hook:"¿Te ha pasado que…?",villain:"La complicación",hero:"Laura",guide:b.name,plan:"3 pasos",success:"Lo resolvió en minutos",message:b.tagline}],updatedAt:ago(9)};
  D[C+"/docs/compass"]={summary:"La brújula de "+b.name+" en una página.",value:{line:b.tagline,niche:b.audience.split(";")[0],result:"Clientes que vuelven",method:"Atención cercana y transparente"},steps:[{title:"Quiénes somos",qa:[{q:"¿Qué hacemos?",a:b.industry}]},{title:"Para quién",qa:[{q:"¿A quién servimos?",a:b.audience.split(";")[0]}]}],essentials:[{area:"Redes",why:"Ahí nos conocen",who:"Equipo de contenido",how:"3 a 5 piezas por semana"},{area:"Ventas",why:"Ahí cerramos",who:"Equipo comercial",how:"Responder en menos de 1 hora"}],updatedAt:ago(9)};
  D[C+"/docs/prodstories"]={brand:{who:b.name,forWhom:b.audience.split(";")[0],whereTo:"Ser la marca más recomendada",rule:"Siempre con fotos reales"},products:b.products.map(function(pr,k){return {name:pr,area:["Hogares","Suscripción","Empresas","Servicios"][k],tier:["now","now","content","no"][k],pauta:k<2?"Sí, en Meta":"Todavía no",message:pr+" hecho para ti.",for:{company:"Pymes",buyer:"Quien decide",user:"Quien lo usa"},hero:"El cliente",want:"Resolver rápido",villain:"La complicación",problem:{external:"No encuentra opciones claras",internal:"Le da desconfianza",philosophical:"Debería ser sencillo"},guide:{empathy:"Entendemos lo que buscas",authority:"Años de experiencia"},plan:["Escríbenos","Te asesoramos","Recibes"],cta:"Escríbenos por WhatsApp",failure:"Seguir con dudas",success:"Resolverlo hoy"}})};
  D[C+"/docs/finance"]={currency:"GTQ",revenue:85000,gross:52,billing:"mensual",saleType:"directa",ticket:350,margin:40,customers:240,goal:110000,cac:45,months:12,period:M0,mktPct:8,alloc:{ads:45,events:15,content:25,assoc:5,tools:5,other:5},notes:"Cifras de ejemplo.",updatedAt:ago(15)};
  D[C+"/docs/investplan"]={summary:"Con Q 6,800 al mes, la mayor parte a pauta de mensajes.",moves:[{area:"Pauta",amount:3060,why:"Es lo que trae mensajes"},{area:"Contenido",amount:1700,why:"Fotos y video reales"},{area:"Eventos",amount:1020,why:"Una feria por trimestre"}],warnings:["No bajar la pauta en temporada alta"],updatedAt:ago(15)};
  D[C+"/docs/innovation"]={thesis:"Hay espacio para "+b.products[2].toLowerCase()+" en "+b.country+".",opportunities:[{type:"Producto nuevo",market:"Empresas",why:"Piden opciones por volumen",entry:"Piloto con 5 empresas",fit:"Alto",risk:"Bajo",horizon:"Corto",score:8,firstStep:"Hacer una lista de 20 empresas"},{type:"Canal nuevo",market:"Otro país",why:"Ya llegan pedidos",entry:"Distribuidor local",fit:"Medio",risk:"Medio",horizon:"Mediano",score:6,firstStep:"Hablar con 3 distribuidores"}],quickWins:["Página para empresas","Botón de WhatsApp en la web"],updatedAt:ago(12)};
  D[C+"/docs/pautastrat"]={period:mesN(0)+" – "+mesN(2),headline:"Invertir en mensajes, no en alcance",short:"Con Q 3,000 al mes, 70 % a mensajes por WhatsApp.",months:[0,1,2].map(function(j){return {name:mesN(j),total:3000,parts:[{temp:"frío",l:"Alcance",a:600,v:"20 %"},{temp:"tibio",l:"Mensajes",a:2100,v:"70 %"},{temp:"caliente",l:"Remarketing",a:300,v:"10 %"}]}}),
    do:[{title:"Campaña de mensajes",idea:"Anuncio con el producto más pedido",temp:"tibio",channel:"Meta",tools:"Advantage+",amount:2100,why:["Es lo que más vende"],how:["Dos versiones del anuncio"],evidence:["Mejor costo por mensaje del trimestre"],kpi:"Costo por mensaje < Q 8",stop:"Si pasa de Q 15"}],
    angles:[{msg:"Atención en minutos",vs:"La competencia tarda días",why:"Es lo que más valoran los clientes"}],compHead:"Qué hace la competencia",checked:ymd(addD(-3)),competitors:b.comps.slice(0,3).map(function(c,k){return {name:c[0],vs:"Invierte más",status:["meta","none","global"][k],short:"Ejemplo",read:"Anuncios de producto",says:["Precio bajo"],links:[]}}),
    dont:[{title:"No pautar alcance puro",idea:"Alcance sin llamada a la acción",why:["No trae mensajes"],evidence:["Datos del mes anterior"],instead:"Mensajes"}],tools:[{name:"Meta Advantage+",tier:"now",pitch:"Ya funciona",comp:"La usan todos",use:"Mensajes"}],pending:[],sources:[{name:"Fuente de ejemplo",url:"https://fuente.example"}]};
  D[C+"/docs/adcalc"]={budget:3000,months:3,value:350,valueMax:900,margin:40,qual:30,close:25,goal:40,mix:{google:20,linkedin:10,meta:60,retarget:10},evOn:false,geoOn:false};
  D[C+"/docs/site"]={brief:{goal:"Que las personas escriban por WhatsApp",sections:["hero","benefits","services","how","faq","contact"],cta:"Escríbenos",contact:"WhatsApp",lang:"es"},content:{title:b.name,description:b.tagline,hero:{eyebrow:b.industry,headline:b.tagline,highlight:b.tagline.split(" ").slice(-1)[0],sub:b.voice.split(".")[0]+".",cta:"Escríbenos"},benefits:[{title:"Cercanos",text:"Te atendemos en minutos."},{title:"Transparentes",text:"Precios claros."},{title:"Locales",text:"Hecho en "+b.country+"."}],services:b.products.map(function(p){return {title:p,text:"Descripción de ejemplo."}}),how:[{title:"Escríbenos",text:"Por WhatsApp"},{title:"Te asesoramos",text:"En minutos"},{title:"Listo",text:"Recibes"}],faq:[{title:"¿Hacen envíos?",text:"Sí, a todo el país."}],contact:{headline:"¿Hablamos?",text:"Escríbenos y te respondemos hoy.",cta:"WhatsApp"}},updatedAt:ago(20)};
  D[C+"/docs/webaudit"]={status:"listo",url:b.website,score:68,scores:{seo:62,geo:55,conversion:70,message:78,trust:74},summary:"La web explica bien la marca, pero le falta un botón claro de contacto.",strengths:["Mensaje claro","Carga rápido"],issues:[{area:"Conversión",problem:"No hay botón de WhatsApp visible",fix:"Agregar botón fijo",priority:"Alta"},{area:"SEO",problem:"Títulos repetidos",fix:"Un título por página",priority:"Media"}],quickWins:["Botón de WhatsApp","Testimonios en la portada"],copy:{headline:b.tagline,sub:"Escríbenos y te respondemos hoy."},updatedAt:ago(20)};
  D[C+"/docs/quote"]={to:co[1]+" (ejemplo)",contact:"Carlos Pérez",number:"COT-"+M0.replace("-","")+"-001",date:ymd(now),validity:15,currency:"GTQ",iva:true,items:[{d:b.products[2],q:10,p:350},{d:"Envío",q:1,p:150}],notes:"Cotización de ejemplo."};
  D[C+"/docs/emailideas"]={month:M1,items:[{week:"Semana 1",stage:"Atracción",segment:"Todos",goal:"Abrir",mock:{subject:"Lo que viene en "+mesN(1),preheader:"Te contamos primero",headline:"Lo que viene",headlineAccent:"viene",body:"Un adelanto para nuestra comunidad.",points:["Novedad","Evento"],cta:"Ver"}}],updatedAt:ago(2)};
  D[C+"/docs/howwork"]={noDecir:"Precios en redes",legal:"no",aprueba:"Gerencia",apruebaDays:"2",horario:"Lunes a viernes, 8:00 a 17:00",fmtYes:"Carruseles y reels",fmtNo:"Memes",comunidad:"Responder en menos de 1 hora",redes:"Instagram, Facebook y LinkedIn",confirmed:true,updatedAt:ago(20)};

  /* escucha social */
  var canales=["prensa","instagram","facebook","blog","tiktok","linkedin","x","youtube"],sent=["positivo","positivo","neutral","negativo","positivo","mixto","neutral","positivo"];
  var men=[];for(var m=0;m<26;m++){var cn=canales[m%8],se=sent[m%8];men.push({id:"m"+m,fecha:ymd(addD(-(m%14))),canal:cn,origen:m%5===0?"propio":"tercero",medio:cn==="prensa"?"Diario de ejemplo":"@usuario_ejemplo"+m,titulo:(se==="negativo"?"Queja sobre la atención en ":"Comentario sobre ")+b.name,texto:se==="negativo"?"Esperé mucho para que me respondieran por WhatsApp.":se==="positivo"?"Me encantó el servicio de "+b.name+", lo recomiendo.":"Alguien sabe si "+b.name+" hace envíos?",url:"https://mencion.example/"+m,paises:["GT"],c:{sentimiento:se,asunto:se==="negativo"?"Atención":"Producto",resumen:"Mención de ejemplo.",riesgo:se==="negativo"?"medio":"bajo",responder:m%5===0||se==="negativo",duda:se==="neutral",rc:m%5===0?"¡Gracias por escribirnos! Te respondemos por mensaje directo.":"",rm:""}})}
  D[C+"/docs/escucha"]={hasta:ymd(now),desde:ymd(addD(-30)),at:ago(0,3),semana_at:ago(2),pulso_at:ago(0,3),claves:[b.name],menciones:men,
    competencia:b.comps.slice(0,3).map(function(c,k){var a=[];for(var j=0;j<[14,9,5][k];j++)a.push({fecha:ymd(addD(-(j%14))),canal:canales[j%8],c:{sentimiento:sent[(j+k)%8]}});return {nombre:c[0],menciones:a}}),
    alertas:[{nivel:"atencion",pais:"GT",menciones_ventana:6,ventana:"48 h",por_dia_ventana:3,por_dia_base:1.2,pct_negativas:50,temas:["tiempo de respuesta"]}],
    cobertura:{prensa:{estado:"revisado"},instagram:{estado:"revisado",propia:true},facebook:{estado:"revisado",propia:true},tiktok:{estado:"parcial",nota:"Solo búsqueda pública"},x:{estado:"parcial"},linkedin:{estado:"no_conectado"},youtube:{estado:"revisado"},blog:{estado:"revisado"}},
    hallazgos:[{titulo:"Suben las quejas por tiempo de respuesta",detalle:"3 de las últimas 6 menciones negativas hablan de la espera en WhatsApp.",evidencia:["m3","m11","m19"]},{titulo:"Las recomendaciones crecen en Instagram",detalle:"Más personas etiquetan a la marca al recomendarla.",evidencia:["m0","m1"]}],
    recomendaciones:[{texto:"Activar respuestas rápidas en WhatsApp Business.",estrategia:"Atención",evidencia:["m3"]},{texto:"Compartir en historias las recomendaciones de clientes.",estrategia:"Comunidad",evidencia:["m1"]}]};
  D[C+"/docs/escresp"]={ok:{},dias:14,auto:false,updatedAt:ago(1)};

  D[C+"/docs/plan2027"]={out:"## Eventos\n- **"+b.events[0][0]+" ("+MES[2]+")**: estar con stand y charla. Fuente: https://evento1.example\n- **"+(b.events[1]||b.events[0])[0]+" ("+MES[5]+")**: patrocinio pequeño. Fuente: https://evento2.example\n\n## Premiaciones\n- **Premio a la innovación local ("+MES[8]+")**: postular el caso de "+b.products[2]+". Fuente: https://premio.example\n\n## Gremiales\n- **"+b.assocs[0][0]+" (todo el año)**: membresía y comité de marketing. Fuente: https://asociacion1.example\n\n## Pauta\n- **Temporada alta ("+MES[10]+")**: duplicar la pauta de mensajes.\n\n## Email marketing\n- **Boletín mensual (todo el año)**: novedades y casos de clientes.",ua:ago(5),ver:2,at:ago(5)};
  D[C+"/docs/activity"]={items:[{at:ago(0,2),by:"Cliente de ejemplo",role:"member",type:"post",text:"aprobó «"+D[C+"/posts/p04"].title+"»"},{at:ago(0,5),by:"Cliente de ejemplo",role:"member",type:"post",text:"pidió cambios en «"+D[C+"/posts/p09"].title+"»"},{at:ago(1),by:"Cliente de ejemplo",role:"member",type:"ficha",text:"llenó contenidos de "+mesN(1)},{at:ago(2),by:"Directora de ejemplo",role:"admin",type:"pauta",text:"activó la pauta de mensajes"}]};
  D[C+"/docs/iasearch"]={day:ymd(now),engines:{claude:{name:"Claude",asked:3,hits:1,off:false},chatgpt:{name:"ChatGPT",asked:3,hits:2,off:false},gemini:{name:"Gemini",asked:3,hits:1,off:false},perplexity:{name:"Perplexity",asked:3,hits:0,off:false}},rows:D[C].geoPrompts.map(function(q,j){return {q:q,r:{claude:{m:j===0,snip:"Respuesta de ejemplo…"},chatgpt:{m:j<2,snip:"Respuesta de ejemplo…"},gemini:{m:j===1,snip:"Respuesta de ejemplo…"},perplexity:{m:false,snip:"Respuesta de ejemplo…"}}}}),at:ago(1)};
  D[C+"/docs/nightly"]={every:15,usd:0,cap:5,ads:"off",countries:{}};D[C+"/docs/nightly"].countries[b.country]={day:ymd(addD(-1)),next:ymd(addD(14)),pending:0,geo:{ChatGPT:{asked:3,shown:2,best:1,later:0,cap:3},Gemini:{asked:3,shown:1,best:2,later:0,cap:3}},rivales:{nuevos:[]}};
  D[C+"/docs/contact"]={email:"ventas@"+b.website.replace("https://",""),whatsapp:"502 5555 0000"};
  D[C+"/docs/adscfg"]={cap:3000,capBy:"demo-directora",capAt:ago(10)};
  D[C+"/docs/social"]={meta:{on:false,page:"",pages:[]}};
  D[C+"/docs/office"]={live:{maya:"trabajando",dani:"revisar",lia:"aprobado"},off:[],at:ago(0,1)};

  /* oficina de agentes */
  var OT="office/"+b.id+"/tasks/";
  D[OT+"plan2027"]={agent:"loop",st:"aprobado",brief:"Plan 2027 de "+b.name,out:D[C+"/docs/plan2027"].out,ver:2,ua:ago(5),brand:b.id,ca:ago(8),tries:1,files:[],src:"demo"};
  [["maya","trabajando","Parrilla de la próxima semana","### Parrilla\n- Lunes: carrusel de "+b.topics[0]+"\n- Miércoles: reel\n- Viernes: testimonio"],
   ["dani","revisar","Copys de la campaña de "+mesN(1),"### Copys propuestos\n1. **Ya está aquí:** "+b.products[0]+".\n2. **Para tu equipo:** opciones para empresas.\n\n¿Los apruebas?"],
   ["lia","aprobado","Informe semanal de métricas","### Semana\n- Alcance: +12 %\n- Mensajes: 18\n- Mejor pieza: el carrusel de "+b.topics[1]],
   ["sofia","aprobado","Informe de escucha social","### Resumen de la semana\n- 26 menciones, 62 % positivas.\n- Atención: suben las quejas por tiempo de respuesta.\n\n### Borradores de respuesta\n- Comentario de @usuario_ejemplo0: «¡Gracias por escribirnos!»"],
   ["nico","cambios","Ideas de pauta para "+mesN(1),"### Ideas\n- Mensajes con el producto más pedido\n- Remarketing a quien vio el video"]
  ].forEach(function(t,k){D[OT+"demo"+k]={agent:t[0],st:t[1],brief:t[2],out:t[3],ver:1,ua:ago(k),brand:b.id,ca:ago(k+1),tries:1,files:[],src:"demo",fb:t[1]==="cambios"?"Más corto, por favor.":null}});
  D["office/"+b.id+"/cfg/main"]={about:b.name+" · "+b.industry+". Marca de ejemplo.",off:[],ua:ago(10)};
  D[C+"/office_kb/kb1"]={brand:b.id,n:"Lista de precios (ejemplo).pdf",t:"Precios de ejemplo de "+b.products.join(", ")+".",cat:"precios",ca:ago(30)};
}

/* ---------- cifrado: mismo esquema que la app real, con usuarios de ejemplo ---------- */
var te=new TextEncoder();
function b64(buf){var u=new Uint8Array(buf),s="";for(var i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
var rnd=function(n){return crypto.getRandomValues(new Uint8Array(n))};
var importK=function(raw){return crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["encrypt","decrypt"])};
async function aesEnc(key,bytes,aad){var iv=rnd(12);var ct=await crypto.subtle.encrypt({name:"AES-GCM",iv:iv,additionalData:te.encode(aad||"")},key,bytes);var out=new Uint8Array(12+ct.byteLength);out.set(iv);out.set(new Uint8Array(ct),12);return b64(out)}
async function kdf(pass,salt,iters){var base=await crypto.subtle.importKey("raw",te.encode(pass),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:iters,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
async function vault(D,cids){
  var Mraw=rnd(32),M=await importK(Mraw),keys={},braw={};
  for(var i=0;i<cids.length;i++){braw[cids[i]]=rnd(32);keys[cids[i]]=await aesEnc(M,braw[cids[i]],"brandkey:"+cids[i])}
  D["vault/keys"]=keys;
  D["vault/meta"]={v:1,iters:ITERS,createdAt:ago(120),state:"ready",demo:true};
  var s1=rnd(16),k1=await kdf(PASS,s1,ITERS);
  D["vault_users/directora"]={uname:"directora",name:"Directora de ejemplo",role:"admin",brands:[],salt:b64(s1),iters:ITERS,wm:await aesEnc(k1,Mraw,"master:directora"),createdAt:ago(120)};
  var s2=rnd(16),k2=await kdf(PASS,s2,ITERS),wk={};wk[cids[0]]=await aesEnc(k2,braw[cids[0]],"userkey:cliente:"+cids[0]);
  D["vault_users/cliente"]={uname:"cliente",name:"Cliente de ejemplo",role:"member",brands:[cids[0]],salt:b64(s2),iters:ITERS,wk:wk,createdAt:ago(60)};
}

window.BL_DEMO_SEED=async function(){
  var D={};
  BRANDS.forEach(function(b,i){brandData(D,b,i)});
  D["config/office"]={on:BRANDS.map(function(b){return b.id}),ua:ago(30)};
  D["config/besttimes"]={Instagram:{days:["Martes","Miércoles","Jueves"],slots:["11-13","19-21"],b2b:"Martes 10:00",avoid:"Domingo temprano",source:"Datos de ejemplo"},Facebook:{days:["Miércoles","Viernes"],slots:["12-14","18-20"],source:"Datos de ejemplo"},LinkedIn:{days:["Martes","Miércoles"],slots:["8-10","12-13"],source:"Datos de ejemplo"},TikTok:{days:["Jueves","Sábado"],slots:["19-22"],source:"Datos de ejemplo"},general:"Horarios de ejemplo para Centroamérica."};
  await vault(D,BRANDS.map(function(b){return b.id}));
  return D;
};
window.BL_DEMO_V=DEMO_V;
})();
