/* Datos de ejemplo extra · grupo campanas (Campañas y eventos, Eventos y gremiales, Email marketing, Masterclass).
   - Brandloop: eventos REALES de 2027 leídos en su página oficial (fecha y precio tal como los publica; "checked" = día en que se leyó).
   - Café Volcán, Clínica Aurora y Nube Seguros: eventos y gremiales de EJEMPLO (ejemplo:true, sin enlaces).
   - Campañas con objetivo, presupuesto y resultado; propuestas de correo por segmento; masterclass por marca. */
(function(){
var s=window.BL_DEMO_SEED;
window.BL_DEMO_SEED=async function(){
  var D=await s();
  var now=new Date();
  var pad=function(n){return String(n).padStart(2,"0")};
  var ymd=function(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
  var addD=function(n){var d=new Date(now);d.setDate(d.getDate()+n);return ymd(d)};
  var dom=function(day,mo){var b=new Date(now.getFullYear(),now.getMonth()+(mo||0),1);var last=new Date(b.getFullYear(),b.getMonth()+1,0).getDate();return ymd(new Date(b.getFullYear(),b.getMonth(),Math.min(day,last)))};
  var ago=function(d){return now.getTime()-d*864e5};
  var MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  var mesN=function(mo){return MES[new Date(now.getFullYear(),now.getMonth()+mo,1).getMonth()]};
  var clear=function(pre){Object.keys(D).forEach(function(k){if(k.indexOf(pre)===0)delete D[k]})};

  /* ---------------- EVENTOS Y GREMIALES ---------------- */
  /* Brandloop: eventos reales 2027 (cada uno leído en su página oficial entre el 14 y el 15 de diciembre de 2026) */
  var BL="clients/brandloop";
  clear(BL+"/events/");clear(BL+"/associations/");
  var REAL=[
   {name:"eMerge Americas 2027",date:"2027-03-02",end:"2027-03-04",type:"Conferencia de tecnología",kind:"stand",city:"Miami Beach",country:"Estados Unidos",region:"EE. UU.",venue:"Miami Beach Convention Center",
    audience:"Fundadores, inversionistas y empresas de tecnología de EE. UU. y Latinoamérica.",why:"Es la puerta tecnológica entre EE. UU. y Latinoamérica: muchas empresas latinas que buscan crecer en Miami pasan por aquí.",play:"Ir con stand pequeño de startup y agendar demos con gerentes de marketing latinos.",
    price:"$399 + impuestos",priceWhat:"pase Standard",priceNote:"Pase VIP $1,299 + impuestos. En el lugar, el Standard sube a $650. El precio del stand no está publicado.",priceUsd:399,
    url:"https://www.emergeamericas.com/",src:"emergeamericas.com (inicio y página de registro)",checked:"2026-12-14",status:"ir"},
   {name:"SXSW 2027",date:"2027-03-15",end:"2027-03-21",type:"Festival de innovación, marketing y tecnología",kind:"networking",city:"Austin",country:"Estados Unidos",region:"EE. UU.",venue:"Centro de Austin, Texas",
    audience:"Marcas, agencias, creativos y equipos de innovación de todo el mundo.",why:"Las charlas de marketing e IA marcan tendencia y hay muchos encuentros de la comunidad latina para hacer contactos.",play:"Ir a networking: asistir a las charlas de marketing con IA y a los encuentros latinos.",
    price:"$1,295",priceWhat:"credencial Innovation",priceNote:"Credencial Platinum $1,795. La página avisa que los precios suben conforme se acerca la fecha.",priceUsd:1295,
    url:"https://sxsw.com/",src:"sxsw.com y su tienda oficial de credenciales",checked:"2026-12-14",status:"evaluar"},
   {name:"Fintech Americas Miami 2027",date:"2027-03-16",end:"2027-03-18",type:"Conferencia de innovación financiera",kind:"networking",city:"Miami Beach",country:"Estados Unidos",region:"EE. UU.",venue:"Miami Beach Convention Center",
    audience:"Bancos, aseguradoras, fintech e insurtech de toda América.",why:"Reúne a bancos y aseguradoras de la región, que son clientes ideales para escucha social y visibilidad en IA.",play:"Networking con gerentes de marketing de bancos y aseguradoras.",
    price:null,priceWhat:"",priceNote:"La página de pases no muestra precios todavía.",priceUsd:null,
    url:"https://www.fintechamericas.co/en/attend",src:"fintechamericas.co",checked:"2026-12-15",status:"evaluar"},
   {name:"Expo Tech Panamá 2027",date:"2027-04-06",end:"2027-04-08",type:"Feria de tecnología",kind:"stand",city:"Ciudad de Panamá",country:"Panamá",region:"Centroamérica",venue:"Panama Convention Center, Amador",
    audience:"Empresas de Panamá y de la región que buscan proveedores de tecnología.",why:"Es una feria con stands en el centro de negocios de Centroamérica, junto a Expocomer, y atrae compradores de varios países.",play:"Stand con demo en vivo de la agencia virtual con IA.",
    price:null,priceWhat:"",priceNote:"El anuncio oficial no publica el precio del stand ni de la entrada.",priceUsd:null,
    url:"https://www.prnewswire.com/mx/comunicados-de-prensa/cciap-presenta-bloque-de-exposiciones-comerciales-2027-para-conectar-oportunidades-e-impulsar-negocios-en-la-region-302828142.html",src:"comunicado oficial de la Cámara de Comercio, Industrias y Agricultura de Panamá (CCIAP)",checked:"2026-12-15",status:"evaluar"},
   {name:"Talent Land México 2027",date:"2027-04-27",end:"2027-04-29",type:"Encuentro de tecnología, innovación y talento",kind:"networking",city:"Ciudad de México",country:"México",region:"México",venue:"Expo Santa Fe",
    audience:"Emprendedores, estudiantes, startups y empresas de tecnología de México.",why:"Es el encuentro de tecnología más grande de México y sirve para darse a conocer en el mercado mexicano.",play:"Networking y dar una charla sobre marketing con IA si abren convocatoria.",
    price:"$690 MXN + IVA",priceWhat:"boleto Standard",priceNote:"Boleto Platino $1,190 MXN. Precio especial hasta el 16 de enero; no incluye IVA ni comisiones.",priceUsd:null,
    url:"https://talent-land.mx/",src:"talent-land.mx",checked:"2026-12-14",status:"evaluar"},
   {name:"Insurtech Insights USA 2027",date:"2027-06-09",end:"2027-06-10",type:"Conferencia insurtech",kind:"networking",city:"Nueva York",country:"Estados Unidos",region:"EE. UU.",venue:"Nueva York",
    audience:"Aseguradoras, insurtech e inversionistas de EE. UU.",why:"Aquí están los directores de aseguradoras que quieren medir su marca y su reputación en redes.",play:"Networking con aseguradoras; llevar casos de escucha social.",
    price:"$699",priceWhat:"pase Start-up",priceNote:"Pase General $1,799; pase para aseguradoras $999. La página no dice hasta cuándo valen estos precios.",priceUsd:699,
    url:"https://insurtechinsights.com/america/register/",src:"insurtechinsights.com",checked:"2026-12-14",status:"ir"},
   {name:"ITC Vegas 2027 (InsureTech Connect)",date:"2027-09-21",end:"2027-09-23",type:"Conferencia insurtech",kind:"stand",city:"Las Vegas",country:"Estados Unidos",region:"EE. UU.",venue:"Mandalay Bay",
    audience:"La reunión más grande de aseguradoras e insurtech del mundo, con pase especial para Latinoamérica.",why:"Tiene pase LATAM y zona de expositores: buen lugar para conseguir aseguradoras de la región como clientes.",play:"Stand compartido o pase LATAM con agenda de reuniones.",
    price:null,priceWhat:"",priceNote:"Los precios de 2027 aún no están publicados; la página de registro todavía muestra los de 2026.",priceUsd:null,
    url:"https://vegas.insuretechconnect.com/",src:"vegas.insuretechconnect.com y su centro de ayuda oficial",checked:"2026-12-15",status:"evaluar"},
   {name:"ANA Multicultural & Inclusive Marketing Conference 2027",date:"2027-11-09",end:"2027-11-11",type:"Conferencia de marketing multicultural",kind:"networking",city:"Las Vegas",country:"Estados Unidos",region:"EE. UU.",venue:"Red Rock Resort and Spa",
    audience:"Directores de marketing de grandes marcas que le hablan al público latino de EE. UU.",why:"Es el punto de encuentro de las marcas que invierten en el público latino de EE. UU.",play:"Networking con directores de marketing multicultural.",
    price:"$1,999",priceWhat:"no socios, presencial",priceNote:"Precio anticipado vigente hasta el 31 de diciembre de 2026. Socios de ANA pagan desde $1,299.",priceUsd:1999,
    url:"https://www.ana.net/conference/show/id/MCC-NOV27",src:"ana.net",checked:"2026-12-14",status:"evaluar"},
   {name:"Effie Awards Guatemala 2027",date:"",end:"",date_confirmed:false,type:"Premios a la efectividad en marketing",kind:"premiacion",city:"Ciudad de Guatemala",country:"Guatemala",region:"Guatemala",venue:"",
    audience:"Marcas, agencias y directores de marketing de Guatemala.",why:"Ganar o quedar finalista en un Effie da credibilidad inmediata: premia campañas con resultados medibles.",play:"Postular un caso de cliente con resultados y asistir a la gala.",
    price:null,priceWhat:"",priceNote:"La página oficial aún no publica la edición 2027. En 2026 la gala fue el 28 de octubre.",priceUsd:null,
    url:"https://effieguatemala.com/",src:"effieguatemala.com",checked:"2026-12-14",status:"ir"},
   {name:"Festival de Antigua 2027 · Premios FDA",date:"",end:"",date_confirmed:false,type:"Festival y premios de publicidad",kind:"premiacion",city:"Antigua Guatemala",country:"Guatemala",region:"Guatemala",venue:"",
    audience:"Agencias, mercadólogos y empresas de comunicación de Guatemala, Centroamérica y el Caribe.",why:"Es el encuentro de la industria creativa de Guatemala: charlas, área de tecnología y premios regionales.",play:"Asistir, postular un caso y hacer networking en el área de tecnología.",
    price:null,priceWhat:"",priceNote:"La página oficial aún no publica la edición 2027. En 2026 fue el 12 y 13 de marzo.",priceUsd:null,
    url:"https://festivaldeantigua.com/",src:"festivaldeantigua.com",checked:"2026-12-15",status:"evaluar"}
  ];
  REAL.forEach(function(e,k){D[BL+"/events/r"+k]=Object.assign({cost:e.price||"",estCost:e.priceUsd||0,source:"Visto en "+e.src+" el "+(e.checked==="2026-12-14"?"14":"15")+" de diciembre de 2026",real:true,order:k,updatedAt:Date.parse(e.checked+"T18:00:00Z")},e)});
  var GREM=[
   {name:"AmCham Guatemala",country:"Guatemala",what:"Cámara de Comercio Guatemalteco-Americana. Tiene cuatro tipos de membresía: empresa grande, mediana o pequeña, individual, corporativa y global.",why:"Conecta con empresas que operan entre Guatemala y EE. UU., justo el mercado que Brandloop quiere abrir.",how:"Membresía de empresa pequeña y participar en sus foros de negocios.",cost:"Cuota no publicada",url:"https://amchamguate.com/en/asocie-su-empresa/",status:"ir",src:"amchamguate.com",checked:"2026-12-15"},
   {name:"AGEXPORT · Sector de servicios (Economía Naranja y TI)",country:"Guatemala",what:"La Asociación Guatemalteca de Exportadores agrupa a las empresas que exportan servicios creativos y de tecnología.",why:"Ayuda a vender servicios fuera de Guatemala: misiones comerciales, ferias y contactos con compradores.",how:"Asociarse al sector de servicios y entrar a las misiones de Centroamérica y México.",cost:"Cuota no publicada",url:"https://sectores.export.com.gt/servicios",status:"evaluar",src:"sectores.export.com.gt",checked:"2026-12-15"},
   {name:"La Comunidad · Empresas de Comunicación de Guatemala",country:"Guatemala",what:"Gremio de agencias y empresas de comunicación. Organiza el Festival de Antigua.",why:"Estar dentro de la industria creativa local da visibilidad y descuentos en el festival.",how:"Pedir membresía y participar en el comité de tecnología.",cost:"Cuota no publicada",url:"https://festivaldeantigua.com/",status:"evaluar",src:"festivaldeantigua.com y nota de La Hora (feb. 2026)",checked:"2026-12-15"}
  ];
  GREM.forEach(function(a,k){D[BL+"/associations/g"+k]=Object.assign({estCost:0,source:"Visto en "+a.src+" el 15 de diciembre de 2026",real:true,order:k,updatedAt:Date.parse(a.checked+"T18:00:00Z")},a)});

  /* Marcas inventadas: eventos de EJEMPLO en 2027, sin enlaces */
  var EX={
   "cafe-volcan":[
    ["Feria Nacional del Café","2027-02-18","2027-02-20","Feria","stand","Ciudad de Guatemala","Guatemala","Q 3,500","stand de 3 × 3 m",3500,"ir","Es donde compran las cafeterías y tiendas gourmet del país.","Stand con barra de catas y venta de la Caja regalo Volcán."],
    ["Semana del Barista","2027-04-22","2027-04-25","Competencia y premios","premiacion","Antigua Guatemala","Guatemala","Q 1,200","inscripción de un barista",1200,"evaluar","Ganar una categoría pone el nombre de la marca frente a todo el gremio.","Inscribir a Diego en la categoría de métodos filtrados."],
    ["Festival Gastronómico de Occidente","2027-06-10","2027-06-12","Festival","networking","Quetzaltenango","Guatemala","Gratis","entrada general",0,"evaluar","Lo visitan restaurantes y hoteles de occidente que hoy no conocen la marca.","Ir a conocer restaurantes y dejar muestras."],
    ["Congreso Cafetalero Regional","2027-08-25","2027-08-27","Congreso","networking","San Salvador","El Salvador","Q 2,000","pase de congresista",2000,"evaluar","Abre contactos con compradores de El Salvador, el segundo mercado de la marca.","Agendar 5 reuniones con distribuidores."],
    ["Expo Regalos Corporativos","2027-10-14","2027-10-16","Feria","stand","Ciudad de Guatemala","Guatemala","Q 5,000","stand mediano",5000,"ir","Las empresas compran aquí los regalos de fin de año.","Stand con cajas personalizadas con logo de la empresa."]],
   "clinica-aurora":[
    ["Feria de Salud Empresarial","2027-03-04","2027-03-05","Feria","stand","Ciudad de Guatemala","Guatemala","Q 2,500","stand",2500,"ir","Van gerentes de RRHH que buscan chequeos para su personal.","Stand con toma de presión y cotización de chequeos para empresas."],
    ["Congreso de Pediatría","2027-05-13","2027-05-15","Congreso","networking","Ciudad de Guatemala","Guatemala","Q 1,800","inscripción médica",1800,"evaluar","Refuerza la reputación del área de pediatría entre médicos referentes.","Que la Dra. Herrera asista y comparta en LinkedIn."],
    ["Carrera por la Prevención","2027-09-26","2027-09-26","Evento deportivo","stand","Ciudad de Guatemala","Guatemala","Q 4,000","patrocinio con carpa",4000,"evaluar","Llega a familias activas de zona 10 y 14, el público ideal del plan familiar.","Carpa de hidratación y chequeo rápido gratis."],
    ["Premios a la Excelencia en Salud","2027-11-18","2027-11-18","Premiación","premiacion","Ciudad de Guatemala","Guatemala","Gratis","postulación",0,"evaluar","Un reconocimiento da confianza a pacientes nuevos.","Postular el programa de chequeos preventivos."]],
   "nube-seguros":[
    ["Foro de Recursos Humanos","2027-02-25","2027-02-25","Foro","networking","Ciudad de Guatemala","Guatemala","Q 1,500","entrada",1500,"ir","Ahí están los gerentes de RRHH que deciden el seguro médico de las pymes.","Networking y charla de 15 minutos sobre beneficios."],
    ["Insurtech Summit Centroamérica","2027-06-17","2027-06-18","Congreso","stand","Ciudad de Panamá","Panamá","Q 9,000","stand pequeño",9000,"evaluar","Posiciona a la marca como la aseguradora digital de la región.","Stand con demo de reclamos desde la app."],
    ["Expo Pyme","2027-08-12","2027-08-14","Feria","stand","San José","Costa Rica","Q 4,500","stand",4500,"evaluar","Miles de dueños de pymes en Costa Rica, el mercado nuevo de la marca.","Stand con cotizador en vivo."],
    ["Premios a la Innovación Financiera","2027-10-07","2027-10-07","Premiación","premiacion","Ciudad de Guatemala","Guatemala","Gratis","postulación",0,"evaluar","Ganar refuerza el mensaje de seguro sin papeleo.","Postular la función de reclamos con foto."]]
  };
  Object.keys(EX).forEach(function(id){var C="clients/"+id;clear(C+"/events/");
    EX[id].forEach(function(e,k){D[C+"/events/x"+k]={name:e[0],date:e[1],end:e[2],date_confirmed:true,type:e[3],kind:e[4],city:e[5],country:e[6],region:e[6]==="Guatemala"?"Guatemala":"Centroamérica",price:e[7],priceWhat:e[8],cost:e[7],estCost:e[9],status:e[10],why:e[11],play:e[12],audience:"",priceNote:"",url:"",ejemplo:true,source:"Evento de ejemplo",order:k,updatedAt:ago(4)}});
    Object.keys(D).forEach(function(k){if(k.indexOf(C+"/associations/")===0){D[k].url="";D[k].ejemplo=true}});
  });

  /* ---------------- CAMPAÑAS (objetivo, presupuesto, resultado) ---------------- */
  var CAMP={
   "brandloop":{cur:"$",
     past:{name:"Lanzamiento de Escucha social",type:"Lanzamiento",obj:"Conseguir 40 demos de gerentes de marketing en Centroamérica.",kpi:"Demos agendadas",target:40,actual:46,budget:2400,spent:2310,note:"La pauta en LinkedIn trajo 6 de cada 10 demos.",tag:"Te escuchamos antes que nadie",hash:"#EscuchaSocial"},
     now:{name:"Webinar: marketing con IA para aseguradoras",type:"Webinar",obj:"Llenar el webinar con 150 inscritos del sector seguros.",kpi:"Inscritos",target:150,actual:97,budget:1200,spent:640,note:"Va al 65 % con 12 días por delante.",tag:"Tu aseguradora, medida en tiempo real",hash:"#MarketingConIA"},
     next:{obj:"Vender 10 planes anuales de la agencia virtual con IA.",kpi:"Planes vendidos",target:10,budget:3000}},
   "cafe-volcan":{cur:"Q",
     past:{name:"Navidad: Caja regalo Volcán",type:"Temporada",obj:"Vender 600 cajas regalo entre noviembre y diciembre.",kpi:"Cajas vendidas",target:600,actual:684,budget:12000,spent:11400,note:"Las empresas compraron el 55 % de las cajas.",tag:"Regala origen",hash:"#RegalaCaféDeGuate"},
     now:{name:"Suscripción mensual: lote de enero",type:"Ventas",obj:"Sumar 80 suscriptores nuevos este mes.",kpi:"Suscriptores nuevos",target:80,actual:51,budget:6000,spent:3500,note:"El reel de tostaduría es el que más suscripciones trae.",tag:"Café fresco cada mes",hash:"#CaféDeEspecialidad"},
     next:{obj:"Vender 300 Cajas regalo Volcán.",kpi:"Cajas vendidas",target:300,budget:9000}},
   "clinica-aurora":{cur:"Q",
     past:{name:"Mes de la prevención",type:"Salud",obj:"Agendar 250 chequeos preventivos.",kpi:"Chequeos agendados",target:250,actual:231,budget:8000,spent:8000,note:"Quedó cerca: faltó reforzar la última semana.",tag:"Te cuidamos en cada etapa",hash:"#SaludPreventiva"},
     now:{name:"Chequeos para empresas",type:"B2B",obj:"Cerrar 6 empresas con chequeo anual para su personal.",kpi:"Empresas cerradas",target:6,actual:4,budget:5000,spent:2600,note:"Las 4 empresas llegaron por LinkedIn y referidos.",tag:"Un equipo sano rinde más",hash:"#BienestarLaboral"},
     next:{obj:"Agendar 120 chequeos ejecutivos.",kpi:"Chequeos",target:120,budget:9000}},
   "nube-seguros":{cur:"Q",
     past:{name:"Cotiza en 3 minutos",type:"Ventas",obj:"Lograr 500 cotizaciones de seguro de auto en línea.",kpi:"Cotizaciones",target:500,actual:612,budget:15000,spent:14200,note:"El video de 15 segundos bajó el costo por cotización a la mitad.",tag:"Tu seguro, sin papeleo",hash:"#SegurosDigitales"},
     now:{name:"Gastos médicos para pymes",type:"B2B",obj:"Cerrar 25 pymes con seguro de gastos médicos.",kpi:"Pymes cerradas",target:25,actual:11,budget:10000,spent:4100,note:"Las pymes de 5 a 15 personas cierran más rápido.",tag:"Beneficios que retienen talento",hash:"#Pymes"},
     next:{obj:"Activar 400 pólizas de auto nuevas.",kpi:"Pólizas",target:400,budget:9000}}
  };
  Object.keys(CAMP).forEach(function(id){var C="clients/"+id,k=CAMP[id];
    var mk=function(x,s0,s1,e0,e1,done){var a=dom(s0,s1),b=dom(e0,e1);var mid=new Date((Date.parse(a)+Date.parse(b))/2);var m=ymd(mid);
      return {name:x.name,type:x.type,organizer:"",date:a,dateEnd:b,start:a,place:"",description:x.obj,objective:x.obj,kpi:{label:x.kpi,target:x.target,actual:x.actual,note:x.note},budget:x.budget,spent:x.spent,currency:k.cur,lang:"es",sent:true,done:!!done,createdAt:Date.parse(a),
        plan:{concept:x.obj,tagline:x.tag,hashtag:x.hash,phases:[
          {name:"Expectativa",start:a,end:addDaysS(a,6),objective:"Despertar interés",pieces:[{network:"Instagram",format:"Historia",date:addDaysS(a,1),headline:"Algo viene",copy:""},{network:"LinkedIn",format:"Post estático",date:addDaysS(a,3),headline:x.tag,copy:""}]},
          {name:"Lanzamiento",start:addDaysS(a,7),end:m,objective:x.obj,pieces:[{network:"Instagram",format:"Carrusel",date:addDaysS(a,7),headline:x.tag,copy:""},{network:"Facebook",format:"Reel / video",date:addDaysS(a,9),headline:x.name,copy:""},{network:"LinkedIn",format:"Carrusel",date:addDaysS(a,11),headline:"Caso real",copy:""}]},
          {name:"Cierre",start:addDaysS(m,1),end:b,objective:"Último empujón",pieces:[{network:"Instagram",format:"Post con movimiento",date:addDaysS(b,-3),headline:"Últimos días",copy:""},{network:"Email",format:"Correo",date:addDaysS(b,-2),headline:"Te quedan pocos días",copy:""}]}]}}};
    D[C+"/campaigns/c0"]=mk(k.past,3,-2,28,-2,true);
    D[C+"/campaigns/c2"]=mk(k.now,1,0,dayNum(now)+12>28?28:dayNum(now)+12,0,false);
    var c1=D[C+"/campaigns/c1"];if(c1){c1.objective=k.next.obj;c1.kpi={label:k.next.kpi,target:k.next.target,actual:null,note:""};c1.budget=k.next.budget;c1.spent=0;c1.currency=k.cur;c1.sent=false;
      if(c1.plan&&c1.plan.ads)c1.plan.ads.phases.forEach(function(p){p.budget=Math.round(k.next.budget*p.budgetPct/100)})}
  });
  function addDaysS(s,n){var p=s.split("-").map(Number);var d=new Date(p[0],p[1]-1,p[2]);d.setDate(d.getDate()+n);return ymd(d)}
  function dayNum(d){return d.getDate()}

  /* ---------------- EMAIL MARKETING: propuestas por segmento ---------------- */
  var M1=(function(){var d=new Date(now.getFullYear(),now.getMonth()+1,1);return d.getFullYear()+"-"+pad(d.getMonth()+1)})();
  var EM={
   "brandloop":[
    {seg:"Demos sin cerrar",segDesc:"Gerentes de marketing que vieron una demo en los últimos 60 días y no compraron.",size:84,stage:"conversion",when:"Martes 10:00",goal:"Retomar la conversación y agendar una segunda llamada.",
     m:{subject:"¿Seguimos donde lo dejamos?",preheader:"Te preparamos un plan de 90 días para tu marca, sin compromiso.",headline:"Tu plan de marketing con IA",headlineAccent:"ya está listo.",body:"Después de la demo armamos un plan de 90 días con lo que nos contaste de tu marca: qué publicar, dónde invertir y cómo medirlo. Es tuyo aunque no trabajemos juntos.",points:[{t:"Plan mes a mes",d:"Contenidos, pauta y eventos para los próximos 3 meses."},{t:"Lo que dicen de tu marca",d:"Un resumen de escucha social de las últimas 4 semanas."},{t:"Tu primera meta medible",d:"Una cifra clara para saber si funciona."}],cta:"Ver mi plan de 90 días",ps:"Si prefieres, responde este correo y lo vemos en 20 minutos."}},
    {seg:"Clientes con una sola marca",segDesc:"Clientes actuales que usan Brandloop para una marca y todavía no usan escucha social.",size:23,stage:"fidelizacion",when:"Jueves 9:00",goal:"Que activen escucha social en su marca.",
     m:{subject:"Esta semana hablaron 37 veces de tu marca",preheader:"Te mostramos qué dijeron y cuáles necesitan respuesta.",headline:"Lo que dicen de tu marca",headlineAccent:"cuando no estás.",body:"Escucha social revisa redes, prensa y blogs todos los días y te avisa cuando algo necesita tu atención. Lo activamos en tu cuenta en un día.",points:[{t:"Menciones en un solo lugar",d:"Redes, prensa, blogs y foros."},{t:"Alertas a tiempo",d:"Te avisamos si sube un tema negativo."},{t:"Respuestas sugeridas",d:"Tú apruebas antes de publicar."}],cta:"Activar escucha social",ps:""}},
    {seg:"Boletín · México y EE. UU.",segDesc:"Suscriptores del boletín con empresa en México o en Estados Unidos.",size:1260,stage:"atraccion",when:"Miércoles 11:00",goal:"Inscribir 150 personas en la masterclass.",
     m:{subject:"Masterclass gratis: marketing con IA que sí se mide",preheader:"En vivo, 45 minutos, con casos reales de Centroamérica.",headline:"Marketing con IA",headlineAccent:"que sí se mide.",body:"En 45 minutos te mostramos cómo armar un plan anual, medir lo que funciona y dejar que la IA haga el trabajo pesado mientras tu equipo decide.",points:[{t:"Plan anual en una tarde",d:"Con metas por trimestre."},{t:"Qué medir y qué no",d:"Las 5 cifras que importan."},{t:"Casos reales",d:"Marcas de Centroamérica que ya lo hacen."}],cta:"Reservar mi lugar",ps:"Si no puedes en vivo, inscríbete igual y te mandamos la grabación."}},
    {seg:"Contactos de eventos",segDesc:"Personas que dejaron su tarjeta en ferias y congresos este año.",size:212,stage:"interaccion",when:"Lunes 16:00",goal:"Convertir contactos de eventos en reuniones.",
     m:{subject:"Fue un gusto conocerte",preheader:"Te dejamos lo que te prometimos en el evento.",headline:"Fue un gusto",headlineAccent:"conocerte.",body:"Como te contamos en el evento, Brandloop junta en un solo lugar tu plan, tus piezas, tu pauta y tus resultados. Aquí tienes una guía corta para empezar.",points:[{t:"Guía de 10 minutos",d:"Cómo ordenar tu marketing del año."},{t:"Un caso parecido al tuyo",d:"Antes y después, con números."},{t:"20 minutos con el equipo",d:"Sin presentación larga."}],cta:"Agendar 20 minutos",ps:""}}],
   "cafe-volcan":[
    {seg:"Suscriptores de más de 3 meses",segDesc:"Personas con la suscripción mensual activa desde hace más de 3 meses.",size:340,stage:"fidelizacion",when:"Sábado 8:00",goal:"Conseguir 40 suscriptores nuevos por referidos.",
     m:{subject:"Regala un mes de café (y gana otro)",preheader:"Por cada amigo que se suscriba, tu próximo lote va por nuestra cuenta.",headline:"Comparte tu café,",headlineAccent:"gana un mes.",body:"Gracias por estar con nosotros desde hace meses. Si un amigo se suscribe con tu código, a los dos les regalamos un mes de café.",points:[{t:"Tu código personal",d:"Lo compartes con un toque desde el botón de abajo."},{t:"Un mes gratis para ti",d:"Por cada amigo que se suscriba."},{t:"Un mes gratis para tu amigo",d:"Su primer lote va por nuestra cuenta."}],cta:"Compartir mi código",ps:""}},
    {seg:"Oficinas que cotizaron",segDesc:"Empresas que pidieron cotización de café para oficinas y no cerraron.",size:58,stage:"conversion",when:"Martes 10:00",goal:"Cerrar 8 oficinas este mes.",
     m:{subject:"Tu equipo merece mejor café",preheader:"Te prestamos el molino y la primera entrega va con descuento.",headline:"Café de finca",headlineAccent:"en tu oficina.",body:"Hace unas semanas nos pediste una cotización. Este mes la primera entrega lleva 20 % de descuento y te prestamos el molino.",points:[{t:"Entrega cada 15 días",d:"Nunca te quedas sin café."},{t:"Molino incluido",d:"Sin costo mientras tengas el plan."},{t:"Factura única",d:"Una sola compra al mes."}],cta:"Confirmar mi primera entrega",ps:""}},
    {seg:"Compradores de Navidad",segDesc:"Quienes compraron la Caja regalo Volcán en diciembre.",size:520,stage:"interaccion",when:"Jueves 18:00",goal:"Que vuelvan a comprar para el Día del Cariño.",
     m:{subject:"El regalo que gustó en Navidad, ahora para el 14",preheader:"Edición especial de la Caja regalo Volcán.",headline:"Regala origen",headlineAccent:"este 14 de febrero.",body:"Te gustó regalar café de finca en Navidad. Para el Día del Cariño preparamos una edición especial con dos lotes y una taza.",points:[{t:"Dos lotes de finca",d:"Uno lavado y uno natural."},{t:"Taza de barro",d:"Hecha a mano en Totonicapán."},{t:"Tarjeta con tu mensaje",d:"La escribimos por ti."}],cta:"Ver la edición especial",ps:""}},
    {seg:"Boletín general",segDesc:"Todos los suscriptores del boletín en Guatemala.",size:2900,stage:"atraccion",when:"Miércoles 12:00",goal:"Llenar el taller de barismo.",
     m:{subject:"Aprende a preparar café como barista",preheader:"Taller de 2 horas en la tienda. Cupo limitado.",headline:"Tu mejor taza",headlineAccent:"empieza aquí.",body:"Diego, nuestro jefe de tostaduría, te enseña en 2 horas a preparar V60, prensa francesa y greca como un barista.",points:[{t:"3 métodos",d:"V60, prensa francesa y greca."},{t:"Cata guiada",d:"Prueba lotes de 3 fincas."},{t:"Te llevas café",d:"Una bolsa de 250 g."}],cta:"Reservar mi lugar",ps:""}}],
   "clinica-aurora":[
    {seg:"Chequeo vencido",segDesc:"Pacientes cuyo último chequeo fue hace más de 11 meses.",size:610,stage:"fidelizacion",when:"Lunes 9:00",goal:"Agendar 90 chequeos.",
     m:{subject:"Ya casi es momento de tu chequeo anual",preheader:"Agenda en 1 minuto y elige el horario que te quede mejor.",headline:"Tu chequeo anual",headlineAccent:"te espera.",body:"Hace casi un año de tu último chequeo. Revisarte a tiempo es la mejor forma de prevenir. Agenda en un minuto.",points:[{t:"Presión y glucosa",d:"Lo básico que conviene revisar cada año."},{t:"Resultados el mismo día",d:"Te los explicamos sin prisa."},{t:"Horarios desde las 7:00",d:"Antes de ir al trabajo."}],cta:"Agendar mi chequeo",ps:"Recuerda: este correo no reemplaza la consulta con tu médico."}},
    {seg:"Gerentes de RRHH",segDesc:"Contactos de recursos humanos de empresas de 50 a 300 colaboradores.",size:146,stage:"conversion",when:"Martes 10:00",goal:"Agendar 10 reuniones de chequeos para empresas.",
     m:{subject:"Chequeos para tu equipo sin salir de la oficina",preheader:"Vamos a tu empresa en dos mañanas.",headline:"Un equipo sano",headlineAccent:"rinde más.",body:"Llevamos el chequeo a tu oficina: en dos mañanas revisamos a todo tu equipo y te entregamos un informe general, sin datos personales.",points:[{t:"En tu oficina",d:"Sin que nadie pierda el día."},{t:"Informe para RRHH",d:"Resultados generales del equipo."},{t:"Precio por persona",d:"Te lo cotizamos hoy."}],cta:"Pedir una cotización",ps:""}},
    {seg:"Familias del plan familiar",segDesc:"Titulares del plan familiar con hijos menores de 12 años.",size:280,stage:"interaccion",when:"Jueves 19:00",goal:"Que revisen el esquema de vacunas de sus hijos.",
     m:{subject:"¿Las vacunas de tus hijos están al día?",preheader:"Revisa su carné con nuestro equipo de pediatría.",headline:"Vacunas al día,",headlineAccent:"tranquilidad para todos.",body:"Antes del regreso a clases conviene revisar el carné de vacunas. Nuestro equipo de pediatría lo revisa contigo sin costo extra para tu plan.",points:[{t:"Revisión del carné",d:"Incluida en tu plan familiar."},{t:"Te decimos qué falta",d:"Con explicación sencilla."},{t:"Citas los sábados",d:"Para que no pierdan clases."}],cta:"Agendar revisión",ps:"Consulta siempre con tu pediatra antes de cualquier vacuna."}},
    {seg:"Pacientes nuevos",segDesc:"Personas que tuvieron su primera consulta en el último mes.",size:95,stage:"fidelizacion",when:"Miércoles 10:00",goal:"Que descarguen su expediente y vuelvan.",
     m:{subject:"Bienvenida a Clínica Aurora",preheader:"Tu expediente ya está listo en línea.",headline:"Bienvenida,",headlineAccent:"aquí te cuidamos.",body:"Gracias por confiar en nosotros. Tu expediente ya está en línea y puedes ver tus resultados cuando quieras.",points:[{t:"Tu expediente en línea",d:"Resultados y recetas en un solo lugar."},{t:"Tu médico de cabecera",d:"Siempre la misma persona."},{t:"Recordatorios",d:"Te avisamos antes de tu próxima cita."}],cta:"Ver mi expediente",ps:""}}],
   "nube-seguros":[
    {seg:"Pymes que cotizaron",segDesc:"Pymes que cotizaron gastos médicos en los últimos 45 días y no contrataron.",size:132,stage:"conversion",when:"Martes 9:00",goal:"Cerrar 12 pymes.",
     m:{subject:"Tu cotización sigue vigente",preheader:"Activa el seguro de tu equipo en una tarde, sin papeleo.",headline:"Seguro médico para tu equipo,",headlineAccent:"activo esta semana.",body:"Tu cotización sigue vigente hasta fin de mes. Firmas en línea, das de alta a tu equipo desde la app y los reclamos se hacen con una foto.",points:[{t:"Desde 5 personas",d:"Ideal para pymes."},{t:"Altas desde la app",d:"En minutos, sin formularios."},{t:"Reembolso en 48 horas",d:"Con foto de la factura."}],cta:"Activar mi cotización",ps:""}},
    {seg:"Renuevan auto en 30 días",segDesc:"Clientes con póliza de auto que vence en los próximos 30 días.",size:410,stage:"fidelizacion",when:"Lunes 8:00",goal:"Renovar el 85 % de las pólizas.",
     m:{subject:"Tu seguro de auto vence pronto",preheader:"Renueva en 2 minutos con el mismo precio.",headline:"Renueva en 2 minutos,",headlineAccent:"mismo precio.",body:"Tu póliza de auto vence en 30 días. Renueva hoy desde la app y mantén tu precio actual.",points:[{t:"Mismo precio",d:"Si renuevas antes del vencimiento."},{t:"Sin papeleo",d:"Todo desde la app."},{t:"Asistencia 24/7",d:"Grúa y ayuda en carretera."}],cta:"Renovar ahora",ps:""}},
    {seg:"RRHH de clientes pyme",segDesc:"Encargados de RRHH de pymes que ya son clientes.",size:76,stage:"interaccion",when:"Jueves 11:00",goal:"Que usen la app para dar altas y bajas.",
     m:{subject:"Da de alta a tu equipo en 1 minuto",preheader:"Nueva función en la app para RRHH.",headline:"Altas y bajas",headlineAccent:"en un minuto.",body:"Ahora puedes dar de alta o de baja a tus colaboradores desde la app, sin correos ni formularios.",points:[{t:"Alta en 1 minuto",d:"Nombre, DPI y listo."},{t:"Historial del equipo",d:"Quién está cubierto y desde cuándo."},{t:"Facturación al día",d:"Se ajusta sola cada mes."}],cta:"Abrir la app",ps:""}},
    {seg:"Boletín · Costa Rica y Panamá",segDesc:"Suscriptores del boletín con empresa en Costa Rica o Panamá.",size:980,stage:"atraccion",when:"Miércoles 10:00",goal:"Inscribir 120 personas en la masterclass.",
     m:{subject:"Beneficios que retienen talento",preheader:"Masterclass gratis para dueños de pymes y RRHH.",headline:"Beneficios que",headlineAccent:"retienen talento.",body:"En 40 minutos te mostramos qué beneficios valoran más los colaboradores en Centroamérica y cuánto cuestan de verdad.",points:[{t:"Qué beneficios valoran",d:"Datos de encuestas a colaboradores."},{t:"Cuánto cuestan",d:"Ejemplos con números."},{t:"Cómo comunicarlos",d:"Para que tu equipo los use."}],cta:"Reservar mi lugar",ps:""}}]
  };
  Object.keys(EM).forEach(function(id){D["clients/"+id+"/docs/emailideas"]={month:M1,source:"ai",items:EM[id].map(function(x,k){return {id:"em"+k,segment:x.seg,segDesc:x.segDesc,size:x.size,stage:x.stage,when:x.when,goal:x.goal,mock:x.m}}),updatedAt:ago(1)}});

  /* ---------------- MASTERCLASS por marca ---------------- */
  var MC={
   "brandloop":{title:"Marketing con IA que sí se mide",speaker:"Directora de Brandloop",role:"Fundadora de Brandloop",mode:"En línea · gratis · en vivo",goal:300,regs:184,points:["Armar el plan anual en una tarde","Las 5 cifras que sí importan","Dejar que la IA haga el trabajo pesado"]},
   "cafe-volcan":{title:"Café de especialidad en casa",speaker:"Diego Castañeda",role:"Jefe de tostaduría",mode:"En línea · gratis · en vivo",goal:250,regs:212,points:["Elegir el café según tu método","La receta exacta de una V60","Guardar el café para que dure"]},
   "clinica-aurora":{title:"Salud preventiva para tu equipo",speaker:"Dra. Lucía Herrera",role:"Directora médica",mode:"En línea · gratis · para RRHH",goal:200,regs:96,points:["Qué chequeos pedir según la edad","Cómo organizar un día de salud","Medir el ausentismo"]},
   "nube-seguros":{title:"Beneficios que retienen talento",speaker:"Paola Rivas",role:"Gerente de producto",mode:"En línea · gratis · para pymes",goal:220,regs:141,points:["Qué beneficios valoran los equipos","Cuánto cuesta un seguro médico pyme","Cómo comunicarlo a tu equipo"]}
  };
  Object.keys(MC).forEach(function(id){var C="clients/"+id,m=MC[id];var ev=addD(20);m.date=ev;m.time="19:00";
    var P=[
     ["cover","Portada de Facebook","Portada A",-12,"published",{headline:m.title,sub:m.speaker}],
     ["cover","Portada de Facebook","Portada B",-12,"approved",{headline:"Gratis y en vivo",sub:m.title}],
     ["feed","Carrusel","Anuncio: "+m.title,-14,"published",{headline:m.title,sub:"Masterclass gratis"}],
     ["feed","Post estático","Conoce a "+m.speaker,-9,"published",{headline:m.speaker,sub:m.role}],
     ["feed","Carrusel","3 cosas que vas a aprender",-4,"approved",{headline:"Lo que vas a aprender",sub:m.points.join(" · ")}],
     ["feed","Post con movimiento","Recordatorio: faltan 3 días",17,"pending",{headline:"Faltan 3 días",sub:m.title}],
     ["feed","Carrusel","Gracias por venir: lo más importante",22,"draft",{headline:"Lo más importante",sub:"Resumen de la masterclass"}],
     ["story","Historia","Historia: inscríbete",-8,"published",{headline:"Inscríbete gratis",sub:m.title}],
     ["story","Historia","Historia: pregunta para "+m.speaker.split(" ")[0],5,"approved",{headline:"¿Qué le preguntarías?",sub:m.speaker}],
     ["story","Historia","Historia: hoy es la masterclass",20,"pending",{headline:"Hoy 19:00",sub:m.title}]
    ];
    P.forEach(function(x,k){D[C+"/posts/mc"+k]={title:x[2],campaign:"masterclass",mcSec:x[0],format:x[1],channel:x[0]==="cover"?"Facebook":k%3===0?"LinkedIn":"Instagram",date:addD(x[3]),time:["09:00","12:30","18:30"][k%3],status:x[4],lang:"es",
      onscreen:{headline:x[5].headline,sub:x[5].sub,cta:"Inscríbete gratis",tag:"Masterclass"},scenes:[x[5].headline].concat(m.points),layout:["headline","split","steps","pills"][k%4],theme:["brand","dark","light"][k%3],
      variants:[{network:"Instagram",copy:m.title+": masterclass gratis y en vivo con "+m.speaker+". "+m.points.join(". ")+". Inscríbete en el enlace de la bio.",hashtags:[]},{network:"LinkedIn",copy:"Te invitamos a la masterclass «"+m.title+"» con "+m.speaker+", "+m.role.toLowerCase()+". Es gratis y en vivo.",hashtags:[]}],
      mc:k===0?m:null,source:"agent",createdBy:"demo-directora",createdAt:ago(20-k),order:100+k}});
  });

  return D;
};
window.BL_DEMO_V=(window.BL_DEMO_V||"0")+"-campanas2";
})();
