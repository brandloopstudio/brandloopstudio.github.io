/* Loopi · el robot guía de Brandloop.
   Responde dudas sobre la plataforma: qué hace cada sección, dónde está cada cosa y cómo se hace cada paso.
   Primero busca en la guía de abajo (al instante y sin gastar preguntas); si no encuentra, le pregunta a la IA solo con esta guía.
   Nunca lee ni manda datos de ninguna marca: la guía es la misma para todos y Loopi no ve el contenido de la marca abierta. */
(function(){
"use strict";
const IMG={work:"m/loopi-work.webp",joy:"m/loopi-joy.webp",think:"m/loopi-think.webp",eureka:"m/loopi-eureka.webp",sad:"m/loopi-sad.webp",jump:"m/loopi-jump.webp",face:"m/loopi-cara.webp"};
const HELP_LIMIT=20;
/* Loopi «vivo»: cuerpo, brazos y una cara dibujada encima que parpadea, mira y cambia de gesto */
const RIG={body:"m/loopi-cuerpo.webp",l:"m/loopi-brazo-i.webp",r:"m/loopi-brazo-d.webp"};
const EYE=x=>`<g transform="translate(${x} 57)"><g class="e-in"><rect class="e-open" x="-5.5" y="-8" width="11" height="16" rx="5.5"/><path class="e-happy" d="M-8 3.5Q0-8 8 3.5"/><circle class="e-wow" r="7.5"/><path class="e-sad" d="M-8-2.5Q0 5 8-2.5"/></g></g>`;
const rigHTML=()=>`<span class="lp-rig" data-face="open"><img class="lp-arm l" src="${RIG.l}" alt=""><img class="lp-arm r" src="${RIG.r}" alt=""><img class="lp-body" src="${RIG.body}" alt=""><svg class="lp-face" viewBox="0 0 224 234" aria-hidden="true"><g class="lp-eyes" filter="url(#lpe)">${EYE(80)}${EYE(128)}</g><g class="lp-mouth" filter="url(#lpe)" transform="translate(104 77)"><path class="m-smile" d="M-9-2Q0 8 9-2"/><path class="m-grin" d="M-11-3Q0 13 11-3Z"/><ellipse class="m-o" rx="4.5" ry="5.5"/><path class="m-flat" d="M-6 1.5Q0-0.5 6 1.5"/></g></svg></span>`;
function face(el,f,ms){if(!el)return;el.dataset.face=f;clearTimeout(el._ft);if(ms)el._ft=setTimeout(()=>{el.dataset.face="open"},ms)}
function wave(el,kind){if(!el||calm())return;el.classList.remove("wave","cheer");void el.offsetWidth;el.classList.add(kind||"wave");clearTimeout(el._wt);el._wt=setTimeout(()=>el.classList.remove("wave","cheer"),1500)}
const rigs=()=>[...document.querySelectorAll("#loopi .lp-rig")];

/* ---------- la guía ----------
   v: sección a la que lleva «Llévame ahí» · sel: lo que se ilumina en pantalla · adm: solo la directora · k: palabras con que la buscan */
const T=[
 // secciones
 {id:"home",v:"home",t:"Inicio",k:"inicio resumen dashboard tablero principal empezar primera pantalla kpi semana",a:"Es la primera pantalla de cada día. Arriba está lo que espera tu visto bueno (piezas, cambios de pauta, entregas de los agentes) y abajo los números de la semana: alcance, clics y contactos nuevos. Si solo tienes dos minutos, con esto basta."},
 {id:"plan",v:"plan",t:"Plan 2027",k:"plan anual 2027 año eventos premiaciones gremiales trimestre plan de marketing",a:"Dice dónde debe estar la marca durante el año y qué mover cada mes: eventos, premiaciones, gremiales, pauta y correos. El equipo lo arma con datos de la marca y del mercado, y tú lo apruebas o pides cambios."},
 {id:"strategy",v:"strategy",t:"Estrategia del trimestre",k:"estrategia objetivos metas trimestre avance trimestral",a:"Los objetivos del trimestre para ventas, redes, marca, eventos, pauta y web, con su avance. El avance se calcula solo con los datos reales de cada módulo y te avisa cuando una meta va atrasada."},
 {id:"funnel",v:"funnel",t:"Embudo de ventas",k:"embudo funnel viaje del cliente etapas customer journey",a:"El viaje del cliente: las etapas del embudo, desde que alguien conoce la marca hasta que compra, y qué hacer en cada una."},
 {id:"audience",v:"audience",t:"Audiencia",k:"audiencia buyer persona publico objetivo clientes nicho mercado meta target",a:"Tu mercado, los clientes actuales y futuros, los buyer personas (retratos del cliente ideal) y la historia que le contamos a cada nicho."},
 {id:"compass",v:"compass",t:"Brújula de marca",k:"brujula marca pasos preguntas definir estrategia proposito",a:"Los pasos para definir la estrategia de la marca y las preguntas que toda marca debe poder responder."},
 {id:"trends",v:"trends:sector",t:"Tendencias del mercado",k:"tendencias mercado sector industria novedades que pasa afuera",a:"Lo que se movió esta semana en tu sector. Se investiga cada semana y solo se muestra lo que tiene impacto en tu estrategia. Desde cada tendencia puedes crear un post."},
 {id:"paises",v:"comp",t:"Investigar otro país",k:"pais paises explorar mercado otro pais puerto rico extranjero expandir internacional",a:"En Mercado, arriba, toca «Otro país», busca el que quieras y pide la investigación. Ves quién compite ahí, tendencias, oportunidades y qué busca la gente. Mientras lo exploras, nada corre solo."},
 {id:"comp",v:"comp",t:"Competencia",k:"competencia competidores rivales mapa que hace diferenciarme oportunidad benchmark",a:"El mapa de competidores de tu país: qué hace cada uno, qué no hace y dónde está tu oportunidad. Puedes agregar competidores y pedir ideas para diferenciarte."},
 {id:"innovation",v:"innovation",t:"Oportunidades de negocio",k:"oportunidades negocio innovacion mercados nuevos ideas producto",a:"Mercados nuevos donde la marca puede entrar e ideas de producto, cruzando las tendencias con los huecos de la competencia. Cada idea se puede pasar a pendientes."},
 {id:"geo",v:"geo",t:"Visibilidad en IA: ¿las IA te recomiendan?",k:"ia search visibilidad chatgpt gemini claude perplexity recomiendan aparezco buscadores ia geo",a:"Mide si ChatGPT, Gemini y Claude recomiendan tu marca cuando alguien pregunta por tu categoría, y en qué lugar sale tu competencia. Se mide sola cada 15 días y también puedes tocar «Medir en las IA ahora»."},
 {id:"cal",v:"cal",sel:'.top .tb[data-v="cal"]',t:"Calendario del mes",k:"calendario mes que sale cada dia programado publicaciones fechas agenda",a:"Muestra qué se publica cada día del mes. Pasa el cursor sobre una pieza para verla sin entrar. Desde cualquier pantalla tienes el botón «Calendario» arriba a la derecha."},
 {id:"wish",v:"wish",t:"Contenidos del próximo mes",k:"contenidos proximo mes deseos ideas pedir temas fechas productos ejemplos que quiero publicar",a:"Aquí cuentas qué quieres que se publique el próximo mes: temas, fechas importantes, productos que quieres empujar o ejemplos que te gustan. El equipo lo usa para armar la parrilla."},
 {id:"feed",v:"feed",t:"Vista del feed",k:"feed grid cuadricula perfil como se ve instagram facebook linkedin vista previa",a:"Muestra cómo se verán tus piezas en el perfil de Instagram, Facebook y LinkedIn, una junto a otra, antes de publicarlas."},
 {id:"posts",v:"posts",t:"Parrilla diaria",k:"parrilla posts piezas publicaciones contenido diario carrusel textos artes copy",a:"Es el detalle pieza por pieza: textos, artes y fecha de cada publicación. Aquí apruebas, pides cambios o creas piezas nuevas con IA."},
 {id:"pauta",v:"pauta",t:"Estrategia de pauta",k:"estrategia pauta que pautar anuncios pagados decidir competencia pauta",a:"Qué conviene pautar, qué pauta la competencia y qué no pautar, con la razón de cada decisión."},
 {id:"ads",v:"ads",t:"Pauta",k:"pauta anuncios meta facebook ads campañas pagadas inversion gasto presupuesto pausar",a:"Las campañas pagadas en Meta: cuánto se invierte y qué rinde. Se leen el gasto y los resultados reales, y puedes pausar o activar campañas desde aquí."},
 {id:"organic",v:"organic",t:"Resultados en redes",k:"metricas organicas resultados redes alcance seguidores interacciones sin pagar estadisticas",a:"Lo que logran tus redes sin pagar: alcance, interacciones y seguidores de las cuentas conectadas."},
 {id:"trendsSocial",v:"trends:social",t:"Tendencias en redes",k:"tendencias redes sociales formatos virales tiktok reels",a:"Lo que está funcionando en redes para tu sector: formatos, temas y estilos, con ideas para usarlos."},
 {id:"mc",v:"mc",t:"Masterclass",k:"masterclass clase webinar campaña masterclass",a:"Las piezas de la campaña de masterclass, en su propia sección. Solo aparece en el menú cuando la marca tiene una masterclass cargada."},
 {id:"campaigns",v:"campaigns",t:"Actividades",k:"actividades campañas lanzamiento evento concepto fases campaña especial",a:"Le cuentas a la IA qué evento o campaña viene y arma el concepto, las fases, las piezas para la parrilla y, si quieres, la pauta en Meta."},
 {id:"email",v:"email",t:"Email marketing",k:"email correo mailing newsletter envios base de datos campañas de correo",a:"Las campañas de correo a tu base: cuántos se enviaron, cuántos respondieron y quiénes son."},
 {id:"events",v:"events",t:"Gremios y eventos",k:"gremios gremiales asociaciones camaras eventos ferias congresos premios donde estar",a:"Dónde conviene que esté la marca: los gremios a los que vale la pena unirse y los eventos del año para hacer contactos, poner stand o postular a premios. Los eventos se buscan solos cada día y los gremios se revisan solos cada mes; lo que marques como «Vamos» queda guardado y pasa a Actividades."},
 {id:"escucha",v:"escucha",t:"Social listening",k:"escucha social menciones que dicen de mi marca reputacion prensa sentimiento",a:"Qué se dice de tu marca en prensa, sitios, redes y en tus propias cuentas, y cómo te comparas con la competencia. Se revisa cada semana y, si hay una posible crisis, te avisamos ese mismo día."},
 {id:"escMen",v:"escMen",t:"Menciones",k:"menciones notas articulos donde me mencionan enlaces tono",a:"Todo lo que se dijo de la marca en los últimos días, con su enlace. Puedes filtrar por tono (positivo, negativo) o por dónde se dijo."},
 {id:"escComp",v:"escComp",t:"Competencia en escucha",k:"share of voice competencia escucha ranking cuanto hablan comparacion",a:"Un ranking de cuánto se habla de tu marca frente a tu competencia (share of voice) y cómo cambia cada semana."},
 {id:"escAlert",v:"escAlert",t:"Alertas",k:"alertas crisis pico menciones negativas aviso",a:"Cada día se compara la última semana con las cuatro anteriores. Si las menciones se disparan o crecen las negativas, aquí sale la alerta y se avisa en la oficina."},
 {id:"escCom",v:"escCom",t:"Comentarios en tus cuentas",k:"comentarios responder respuestas instagram facebook mensajes directos dm",a:"Los comentarios de tus cuentas que esperan respuesta. Cada uno trae dos respuestas listas: una corta para el comentario y otra para mandar por mensaje directo. Los respondidos pasan a su propia pestaña."},
 {id:"escInf",v:"escInf",adm:1,t:"Informes de escucha",k:"informes reporte semanal escucha resumen domingo",a:"Un informe cada domingo con todo lo que pasó: menciones, sentimiento, alertas, competencia, comentarios por responder y qué hacer."},
 {id:"mirada",v:"mirada",t:"Eye tracking predictivo",k:"donde mira la gente eye tracking atencion mapa de calor primeros segundos se ve primero",a:"Muestra qué se ve primero en cada pieza antes de publicarla: un puntaje de 0 a 100, mapas de calor y el orden en que la gente mira el logo, el titular y el botón."},
 {id:"mirPz",v:"mirPz",t:"Piezas medidas",k:"piezas medidas puntaje bajo medir piezas lista",a:"Todas las piezas medidas con su puntaje. Puedes cambiar la vista (diseño, calor, orden o foco) para compararlas con el mismo lente."},
 {id:"mirAB",v:"mirAB",t:"Pruebas A/B",k:"prueba ab a/b comparar versiones version ajustada mejora",a:"Cuando Brandloop encuentra un ajuste que mejora una pieza, guarda la versión ajustada y aquí se comparan las dos. Arrastra la línea para ver la diferencia."},
 {id:"mirHist",v:"mirHist",t:"Historial de mediciones",k:"historial mediciones evolucion puntaje promedio",a:"Cada medición queda guardada, así ves cómo sube el puntaje promedio con el tiempo. Toca una columna para ordenar."},
 {id:"mirRec",v:"mirRec",t:"Recomendaciones de diseño",k:"recomendaciones consejos diseño que se repite mejorar piezas",a:"Lo que más se repite en tus piezas y qué cambiar para que el mensaje se vea primero."},
 {id:"cerebro",v:"cerebro",t:"ADN",k:"adn cerebro esencia personalidad como habla hablar voz tono frases estilo escribir igual que yo aprender voz persona",a:"Cómo habla la marca y cómo habla cada persona que publica en su LinkedIn: su voz, sus frases, sus temas y lo que nunca se dice. Se edita ahí mismo y lo usa todo lo que escribe Brandloop."},
 {id:"brand",v:"brand",t:"Perfil de marca",k:"perfil marca voz tono tagline datos de la marca informacion",a:"La información que usan Loop y los agentes para escribir: a qué se dedica la marca, su voz, su tono y sus datos fijos. Mientras más precisa, mejores resultados."},
 {id:"identity",v:"identity",t:"Identidad visual",k:"identidad visual logo colores tipografia fuentes paleta firma de correo brandbook",a:"El sistema visual de la marca en una vista: logo, colores y tipografía. Desde aquí descargas el logo y la firma de correo, y todas las piezas lo usan."},
 {id:"mockups",v:"mockups",t:"Aplicaciones de marca",k:"aplicaciones mockups papeleria roll up gafete tarjetas",a:"Cómo se aplica la marca en papelería, roll-up, gafete y redes, según su brandbook."},
 {id:"docs",v:"docs",t:"Documentos con la marca",k:"documentos presentacion pdf limpio con la marca subir archivo formato",a:"Subes un documento o una presentación en borrador y te lo devolvemos con el logo, los colores y las letras de la marca, en HTML y PDF. El texto no se cambia."},
 {id:"prodstory",v:"prodstory",t:"Historias por producto",k:"historias producto storytelling heroe problema guia exito",a:"La historia de cada producto: el héroe, su problema, la guía y el éxito. Sirve de base para videos y anuncios."},
 {id:"web",v:"web",t:"Página web",k:"pagina web sitio seo analizar conversion landing crear pagina",a:"Pones la página de la marca y se analiza: SEO, visibilidad en IA, conversión y mensaje. Si no tiene página, la describes y se crea una."},
 {id:"people",v:"people",t:"Perfiles profesionales",k:"perfiles profesionales linkedin personas voceros ceo",a:"Las personas de la marca que hablan en LinkedIn. La IA escribe con la voz de cada una y el contexto de la marca."},
 {id:"pipe",v:"pipe",t:"Pipeline de ventas",k:"pipeline prospectos oportunidades ventas etapas leads clientes potenciales crm",a:"De dónde vienen las oportunidades de venta y en qué etapa está cada una. Puedes arrastrar cada tarjeta a su nueva etapa."},
 {id:"track",v:"track",t:"Indicadores",k:"trackers indicadores metricas mes a mes kpi seguimiento",a:"Las métricas que importan para la marca, mes a mes. Puedes crear un tracker nuevo para lo que quieras seguir."},
 {id:"export",v:"export",t:"Documentos para enviar",k:"exportar documentos cotizacion presentacion correo descargar powerpoint",a:"Documentos listos para enviar con la información de la marca: presentaciones, cotizaciones y correos."},
 {id:"office",v:"office",t:"Oficina de agentes",k:"oficina agentes equipo de ia quien hace que entregas madrugada",a:"Un equipo de agentes de IA trabaja de madrugada por tu marca: investiga, redacta, diseña y mide. En la oficina ves qué entregó cada uno, lo apruebas o le pides cambios."},
 {id:"agents",v:"office",t:"Agentes",k:"agentes ai solutions lista de agentes que hace cada agente",a:"Cada agente de IA está en la Oficina de agentes: ahí ves qué hace cada uno, qué entregó y qué espera tu visto bueno."},
 {id:"loop",v:"loop",t:"Pregúntale a tu robot",k:"preguntale robot asistente chat ideas explicar numero preguntas al dia",a:"El asistente que conoce tu marca, tu plan y tus números. Pregúntale qué significa una métrica, pídele ideas o que te deje una pieza lista en la parrilla. Los clientes tienen 10 preguntas al día."},
 {id:"access",v:"access",adm:1,t:"Usuarios y accesos",k:"usuarios accesos contraseña crear usuario permisos dar acceso cliente",a:"Cada persona entra con su usuario y contraseña y solo ve las marcas que le asignes. Aquí creas usuarios, cambias contraseñas y quitas accesos. Está al final del menú."},
 {id:"intake",v:"intake",adm:1,t:"Clientes nuevos",k:"clientes nuevos formulario intake alta plan 24 horas",a:"Aquí cae el formulario que cada marca llena la primera vez que entra. El plan se entrega en 24 horas desde que llega."},
 // cómo se hace
 {id:"aprobar",v:"posts",sel:'.top .icbtn[data-act="pendingPosts"]',t:"¿Cómo apruebo un post?",k:"aprobar apruebo aprobacion visto bueno autorizar post pieza publicar",a:"Entra a Parrilla diaria: cada pieza tiene los botones «Aprobar» y «Pedir cambios». La campanita de arriba te lleva directo a las piezas que esperan tu visto bueno."},
 {id:"cambios",v:"posts",t:"¿Cómo pido cambios a una pieza?",k:"pedir cambios corregir modificar ajustar editar pieza post comentario",a:"En Parrilla diaria, toca «Pedir cambios» en la pieza y escribe qué quieres distinto. La pieza queda marcada con cambios y el equipo la corrige."},
 {id:"nuevopost",v:null,sel:'.top .btn.accent',t:"¿Cómo creo un post nuevo?",k:"nuevo post crear pieza idea publicar algo nuevo escribir",a:"Toca «Nuevo post» arriba a la derecha y escribe la idea en dos líneas. El equipo la convierte en una pieza completa y te la deja para aprobar. En Parrilla diaria también está «Crear con IA»."},
 {id:"medir",v:"mirPz",t:"¿Cómo mido dónde mira la gente en una pieza?",k:"medir pieza atencion eye tracking puntaje mapa de calor como mido",a:"En Parrilla diaria, cada pieza con diseño tiene el botón «Eye tracking predictivo». El resultado tarda unos segundos y queda guardado en Piezas medidas."},
 {id:"responder",v:"escCom",t:"¿Cómo respondo los comentarios?",k:"responder comentarios contestar respuesta automatica instagram",a:"En Mercado › Social listening › Comentarios cada comentario trae dos respuestas listas. Cópiala y respóndela en la red, y márcalo como respondido. Para Instagram hay un interruptor de respuesta automática; las quejas y los temas delicados esperan tu revisión."},
 {id:"modulos",v:"home",t:"¿Cómo enciendo o apago módulos?",k:"modulos apagar encender ocultar menu configurar secciones elegir que ver",a:"En Inicio, baja hasta la tarjeta «Módulos de la marca» y toca «Activo» o «Apagado» en cada uno. Lo apagado no se borra, solo se oculta del menú. Para verlo de nuevo sin encenderlo, usa «Ver módulos apagados» al final del menú."},
 {id:"nivel",v:"home",t:"¿Cómo cambio cuánto hace Brandloop solo?",k:"nivel aprobacion autopiloto avisar antes apruebo todo automatico configurar",a:"En Inicio, en la tarjeta de módulos, toca «Volver a configurar». En el paso 3 eliges entre Autopiloto, Me avisas antes o Yo apruebo todo. En cualquier nivel, los gastos nuevos siempre se consultan."},
 {id:"recorrido",v:null,sel:'aside.side [data-act="uiTourOpen"]',t:"¿Cómo repito el recorrido?",k:"recorrido tutorial como se usa ayuda guia tour explicacion",a:"Al final del menú está «¿Cómo se usa?». Te lleva por cada parte de la pantalla con flechitas."},
 {id:"tema",v:null,sel:"aside.side .themes",t:"¿Cómo cambio a modo oscuro?",k:"modo oscuro claro tema colores pantalla noche",a:"Al final del menú hay dos botones: sol para tema claro y luna para oscuro."},
 {id:"buscar",v:null,sel:".top .search",t:"¿Cómo encuentro una sección rápido?",k:"buscar seccion encontrar busqueda donde esta",a:"Arriba está el buscador «Buscar sección…»: escribe el nombre y te lleva. Y si no sabes cómo se llama, pregúntame a mí."},
 {id:"marca",v:null,sel:"aside.side .ws",t:"¿Cómo cambio de marca?",k:"cambiar marca cliente otra marca switch seleccionar modo reunion",a:"Arriba del menú está el nombre de la marca abierta. Tócalo para elegir otra. Todo lo que ves es solo de esa marca; nunca se mezcla con otra."},
 {id:"salir",v:null,sel:'.top [data-act="logout"]',t:"¿Cómo cierro sesión?",k:"cerrar sesion salir logout",a:"Arriba a la derecha está el botón para cerrar sesión."},
 {id:"seguridad",v:null,t:"¿Mis datos están seguros?",k:"seguridad datos privacidad cifrado otras marcas ven mezclan",a:"Sí. Cada marca está cifrada con su propia llave y cada persona solo ve las marcas que tiene asignadas. Lo de una marca nunca se mezcla con otra, y yo no leo los datos de ninguna."},
 {id:"preguntas",v:"loop",t:"¿Cuántas preguntas puedo hacer?",k:"limite preguntas al dia cuantas preguntas se acabaron",a:"En Pregúntale, cada cliente tiene 10 preguntas al día y se renuevan a medianoche. Las dudas sobre cómo usar Brandloop me las puedes hacer a mí aparte."},
 {id:"fueradatos",v:"loop",t:"Preguntas sobre los resultados de tu marca",k:"como vamos resultados ideas dame ideas escribe un post mis numeros ventas de mi marca",a:"Eso lo responde el asistente de tu marca en Pregúntale, porque conoce tu plan, tus posts y tus números. Yo te ayudo a usar la plataforma."},
 // palabras
 {id:"sov",v:"escComp",t:"¿Qué es share of voice?",k:"que es share of voice sov participacion de voz",a:"Es qué parte de la conversación es sobre tu marca frente a tu competencia. Si de 100 menciones del sector 30 son tuyas, tu share of voice es 30 %."},
 {id:"alcance",v:"organic",t:"¿Qué es el alcance?",k:"que es alcance reach impresiones personas vieron",a:"Es cuántas personas distintas vieron tu contenido. Las impresiones, en cambio, cuentan cada vez que se vio, aunque sea la misma persona."},
 {id:"cac",v:"plan",t:"¿Qué es CAC y LTV?",k:"que es cac ltv costo de adquisicion valor de vida cliente",a:"CAC es lo que cuesta conseguir un cliente nuevo. LTV es lo que ese cliente deja en total mientras compra. Lo sano es que el LTV sea al menos tres veces el CAC."},
 {id:"lead",v:"pipe",t:"¿Qué es un lead?",k:"que es lead prospecto contacto nuevo",a:"Es una persona que dejó sus datos o mostró interés y puede volverse cliente. En Pipeline ves en qué etapa va cada uno."},
 {id:"sentimiento",v:"escucha",t:"¿Qué es el sentimiento?",k:"que es sentimiento tono positivo negativo neutral",a:"Es el tono con que hablan de tu marca: positivo, negativo, neutral o mixto. Lo marca la IA en cada mención."},
 {id:"puntaje",v:"mirada",t:"¿Qué significa el puntaje de atención?",k:"puntaje atencion 100 que significa calificacion score",a:"Va de 0 a 100 y dice qué tan bien se ven el logo, el titular y el botón en los primeros segundos. Arriba de 70 la pieza comunica bien."},
 {id:"pr",v:null,adm:1,t:"¿Qué es un PR?",k:"que es pr pull request unir cambios version",a:"Es un paquete de cambios a Brandloop que preparamos antes de publicarlo. Cuando la directora dice «unir», los cambios pasan a la app para todas las marcas. Lo nuevo que ya está publicado lo ves en «¿Qué hay de nuevo?»."},
 {id:"novedades",v:null,t:"¿Qué hay de nuevo?",k:"novedades nuevo cambios ultimas actualizaciones que cambio que hay de nuevo",news:1,a:"Esto es lo más reciente que se publicó en Brandloop:"}
];
const NEWS=[
 ["27 dic 2026","ADN: cómo habla la marca y cómo habla cada persona, en Marca → ADN."],
 ["14 dic 2026","Llegué yo, Loopi: el botón de ayuda que está en todas las pantallas."],
 ["14 dic 2026","El diseñador aprendió de tus posts favoritos: huecos vacíos de máximo 18 % de la pieza, la imagen principal puede salirse por un borde y los carruseles van sin numeración."],
 ["14 dic 2026","Reglas de diseño para los posts: márgenes de 60 a 100 px, titulares, rostros y logo dentro del cuadro central, y nada de texto encima de la imagen."],
 ["14 dic 2026","Comentarios de Instagram que se responden solos, con interruptor por marca. Las quejas esperan revisión."],
 ["14 dic 2026","Competencia en Social listening ahora es un ranking animado."],
 ["14 dic 2026","Dashboards propios para Social listening y Eye tracking predictivo"]
];
const REL={home:["aprobar","modulos","nivel"],posts:["aprobar","cambios","medir"],cal:["aprobar","nuevopost","wish"],escucha:["sov","sentimiento","responder"],escCom:["responder","escAlert"],escComp:["sov"],mirada:["puntaje","medir","mirAB"],mirPz:["medir","puntaje"],mirAB:["puntaje"],geo:["comp"],loop:["preguntas","fueradatos"],office:["agents","nivel"],pipe:["lead","track"],plan:["strategy","cac"],ads:["pauta","alcance"],organic:["alcance"],brand:["identity","people"]};
const DEF_CHIPS=["aprobar","nuevopost","medir","novedades"];

/* ---------- búsqueda en la guía ---------- */
const nrm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9/ ]/g," ").replace(/\s+/g," ").trim();
const STOP=new Set("a al algo como con cual cuales de del donde el en es esta este esto hay la las lo los me mi mis para pero por puedo que se si su sus te tengo tu un una uno y o hago hacer quiero saber ver veo esta estan son ser hola loopi favor porfa porfavor puedes dime ayuda necesito no encuentro encontrar busco ubico".split(" "));
const SYN={post:["pieza","publicacion","contenido"],pieza:["post"],publicacion:["post"],apruebo:["aprobar"],aprobacion:["aprobar"],aprueba:["aprobar"],anuncio:["pauta","ads"],anuncios:["pauta"],ads:["pauta"],correo:["email"],correos:["email"],mail:["email"],competidor:["competencia"],competidores:["competencia"],comentario:["comentarios"],responde:["responder"],contesto:["responder"],contestar:["responder"],logo:["identidad"],colores:["identidad"],eye:["mirada","atencion"],tracking:["atencion"],calor:["atencion"],usuario:["usuarios"],clave:["contraseña"],password:["contraseña"],ia:["ia"],chatgpt:["ia"],oscuro:["tema"],modo:["tema"],nuevo:["nuevo"],cambio:["cambios"],corregir:["cambios"],prospecto:["lead"],prospectos:["pipeline"],ventas:["pipeline"],novedad:["novedades"]};
const toks=s=>nrm(s).split(" ").filter(w=>w&&!STOP.has(w));
const avail=t=>!(t.adm&&!(typeof ofAdm==="function"&&ofAdm()));
function idx(t){if(!t._i){t._i={t:toks(t.t),k:toks(t.k),a:toks(t.a)}}return t._i}
function hit(list,w){let best=0;for(const x of list){if(x===w)return 1;if(w.length>=4&&x.length>=4&&(x.startsWith(w)||w.startsWith(x)))best=Math.max(best,.7)}return best}
function score(t,q){const I=idx(t);let s=0,n=0;for(const w0 of q){const ws=[w0,...(SYN[w0]||[])];let b=0;for(const w of ws)b=Math.max(b,3*hit(I.t,w),2*hit(I.k,w),.8*hit(I.a,w));if(b)n++;s+=b}
  if(q.length>1&&n===q.length)s+=1.5;if(/^(que es|que significa)/.test(q.join(" "))&&/^¿Qué/.test(t.t))s+=1;return s}
function find(text){const q=toks(text),qn=nrm(text);if(!q.length)return [];return T.filter(avail).map(t=>({t,s:score(t,q)+(qn.length>5&&nrm(t.t).includes(qn)?4:0)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s)}

/* ---------- dónde está cada cosa (según el menú que ve esta persona) ---------- */
function where(v){if(!v||typeof navG!=="function")return null;const G=navG();for(const g of G)for(const [k,l] of g[3]){if(k===v)return {g:g[1],l,ok:true}}
  if(typeof GROUPS_ALL!=="undefined")for(const g of GROUPS_ALL)for(const [k,l] of g[3]){if(k===v)return {g:g[1],l,ok:false}}
  /* pestañas dentro de una página (Social listening, Eye tracking): la ruta es la página del menú › la pestaña */
  if(typeof FAM!=="undefined"&&typeof FAMS!=="undefined"&&FAM[v]&&FAM[v]!==v){const p=where(FAM[v]),tab=(FAMS[FAM[v]].find(([k])=>k===v)||[])[1];
    if(p){const off=(typeof viewOn==="function"&&!viewOn(v))||(typeof OFF!=="undefined"&&OFF.has&&OFF.has(v));return {g:p.g,l:p.l+(tab?" › "+tab:""),ok:p.ok&&!off}}}
  /* tendencias en redes: misma página de Tendencias, pestaña de redes */
  if(/^trends:/.test(v)&&v!=="trends:sector"){const p=where("trends:sector");if(p)return {g:p.g,l:p.l+" › "+(v==="trends:social"?"En redes":v.split(":")[1]),ok:p.ok}}
  if(v==="access")return {g:"Menú",l:"Usuarios y accesos",ok:true};if(v==="intake")return {g:"Menú",l:"Clientes nuevos",ok:true};return null}
const crumb=w=>w.g===w.l||w.g==="Menú"?`Menú › ${w.l}`:`Menú › ${w.g} › ${w.l}`;
function screenTopic(){if(typeof xpPag==="function"&&typeof client==="function"&&xpPag(client()))return T.find(t=>t.id==="paises")||null;const v=S.view==="trends"?"trends:"+(S.trendTab||"sector"):S.view;return T.find(t=>t.v===v&&avail(t)&&!/^¿/.test(t.t))||null}

/* ---------- estado ---------- */
const L={seen:new Set(),view:null,att:false,drag:null,dragged:false,menuT:0,msgs:[],mood:"joy",busy:false,cid:null,ctl:null,live:"",moodT:0,built:false,shown:false};
const E=s=>(typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
const lg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ls=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const isAdm=()=>typeof ofAdm==="function"&&ofAdm();
function helpLeft(){if(isAdm())return Infinity;const n=+(lg("bl-loopi-q-"+today())||0);return Math.max(0,HELP_LIMIT-n)}
function helpCount(){if(isAdm())return;const k="bl-loopi-q-"+today();ls(k,String(+(lg(k)||0)+1))}
const robot=()=>(typeof botName==="function"?botName():"Loop");

const nueva=()=>{try{return !!window.BL_ofNueva()}catch(e){return false}};
const SAY0={joy:"Tu guía en Brandloop",search:"Buscando en Brandloop",think:"Pensando",ai:"Preguntándole a la IA",eureka:"¡Lo encontré!",sad:"No lo encontré",jump:"¡Te llevo!"},SAY1={...SAY0,search:"Déjame pensarlo",think:"Estoy buscando la mejor solución",eureka:"¡Ya lo tengo!",sad:"Eso no lo sé"};
/* las frases nuevas salen con la oficina nueva */
const SAY=new Proxy(SAY0,{get:(o,k)=>(nueva()?SAY1:SAY0)[k]});
const POSE={search:"work",ai:"think",joy:"rig",jump:"rig"};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const calm=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function setMood(m,back){L.mood=m;clearTimeout(L.moodT);paintMood();if(back)L.moodT=setTimeout(()=>{L.mood="joy";paintMood()},back)}
function paintMood(){const r=document.getElementById("loopi");if(!r)return;const m=L.mood,pose=POSE[m]||m;r.dataset.mood=m;const was=r.dataset.pose;r.dataset.pose=pose;const sr=r.querySelector(".lp-stage .lp-rig");
  if(pose==="rig"){if(was!=="rig"&&sr){sr.classList.remove("lp-pop");void sr.offsetWidth;sr.classList.add("lp-pop")}if(m==="jump"){face(sr,"happy",1600);wave(sr,"cheer")}else if(L.talk){face(sr,"talk",1500);L.talk=false}}
  const im=r.querySelector(".lp-stage .lp-bot");if(pose!=="rig"&&im&&!im.src.endsWith(IMG[pose])){im.classList.remove("lp-pop");void im.offsetWidth;im.src=IMG[pose];im.classList.add("lp-pop")}
  const st=r.querySelector(".lp-st");if(st&&st.dataset.m!==m){st.dataset.m=m;st.classList.remove("lp-swap");void st.offsetWidth;st.classList.add("lp-swap");st.innerHTML=E(SAY[m]||SAY.joy)+(/^(search|think|ai)$/.test(m)?'<span class="lp-ell"><i></i><i></i><i></i></span>':"")}
  const bu=r.querySelector(".lp-burst");if(bu&&m==="eureka"){bu.classList.remove("go");void bu.offsetWidth;bu.classList.add("go")}}

/* ---------- pantalla ---------- */
const CSS=`
#loopi.lp-docked .lp-fab,#loopi.lp-docked .lp-say2,#loopi.lp-docked .lp-hello,#loopi.lp-docked .lp-menu{display:none!important}
#loopi.lp-docked .lp-panel{max-width:none!important;max-height:none!important;display:grid!important;grid-template-columns:minmax(260px,36%) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;transform:none!important;opacity:1!important;border-radius:26px;overflow:hidden}
#loopi.lp-docked .lp-panel .lp-stage{grid-row:1/3;grid-column:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;height:auto!important;padding:30px!important}
#loopi.lp-docked .lp-panel .lp-botwrap{position:relative!important;left:auto!important;bottom:auto!important;scale:1.9;margin:40px 0 40px}
#loopi.lp-docked .lp-panel .lp-ttl{text-align:center}#loopi.lp-docked .lp-panel .lp-ttl h2{font-size:30px}#loopi.lp-docked .lp-panel .lp-st{font-size:15px}
#loopi.lp-docked .lp-panel .lp-x{display:none}
#loopi.lp-docked .lp-panel .lp-log{grid-column:2;grid-row:1;max-height:none!important;height:auto!important;padding:22px 26px;font-size:15px}
#loopi.lp-docked .lp-panel .lp-form{grid-column:2;grid-row:2;padding:14px 22px 20px}
#loopi.lp-docked .lp-panel #lp-in{font-size:16px;padding:14px 16px}
@media(max-width:760px){#loopi.lp-docked .lp-panel{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr) auto}#loopi.lp-docked .lp-panel .lp-stage{grid-row:1;padding:16px;flex-direction:row}#loopi.lp-docked .lp-panel .lp-botwrap{scale:1;margin:0}#loopi.lp-docked .lp-panel .lp-log,#loopi.lp-docked .lp-panel .lp-form{grid-column:1}#loopi.lp-docked .lp-panel .lp-log{grid-row:2}#loopi.lp-docked .lp-panel .lp-form{grid-row:3}}

#loopi{--lp-o:#F2620A;--lp-o2:#FF9A3D;--lp-g:#FFB800;--lp-ob:#1F121C;--lp-cream:linear-gradient(160deg,#FFF6EE 0%,#FFE3C9 58%,#FFCB9A 100%);--lp-ease:cubic-bezier(.22,1,.36,1);position:fixed;right:max(22px,env(safe-area-inset-right,0px));bottom:max(22px,env(safe-area-inset-bottom,0px));z-index:95;font-family:var(--body,system-ui)}
:root[data-theme="dark"] #loopi{--lp-cream:linear-gradient(160deg,#2B1B13 0%,#3B2215 55%,#5B2D10 100%)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) #loopi{--lp-cream:linear-gradient(160deg,#2B1B13 0%,#3B2215 55%,#5B2D10 100%)}}
#loopi[hidden]{display:none}
#loopi .lp-peek{transition:opacity .3s ease,transform .35s cubic-bezier(.22,1,.36,1)}#loopi.lp-tuck:not(.is-open) .lp-peek{opacity:0;transform:translateY(24px);pointer-events:none}
body:has(#apbar) #loopi{right:330px}
#loopi .lp-fab{position:relative;width:84px;border:0;padding:0;background:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;-webkit-tap-highlight-color:transparent}
#loopi .lp-fab:focus-visible{outline:2px solid var(--lp-o);outline-offset:4px;border-radius:20px}
#loopi .lp-fabin{display:flex;flex-direction:column;align-items:center;animation:lpFloat 4.2s ease-in-out infinite;transform-origin:50% 100%;transition:transform .4s var(--lp-ease)}

#loopi.is-open .lp-fabin{animation:none;transform:scale(.9)}
#loopi .lp-fab{width:104px;height:118px;justify-content:flex-end}
#loopi .lp-fabin{position:relative}
#loopi .lp-fabbot{width:auto;height:80px;max-width:104px;object-fit:contain;display:block;filter:drop-shadow(0 0 1px rgba(255,180,110,.55)) drop-shadow(0 10px 12px rgba(20,8,0,.35)) drop-shadow(0 0 16px rgba(255,122,26,.28))}
#loopi .lp-fab .lp-halo{width:42px;margin-bottom:-3px;animation:lpHalo 4.2s ease-in-out infinite}
#loopi .lp-floor{width:50px;height:9px;margin-top:-3px;border-radius:50%;background:radial-gradient(closest-side,rgba(242,98,10,.45),rgba(242,98,10,0));animation:lpFloor 4.2s ease-in-out infinite}
#loopi .lp-fabbot.lp-pop{animation:lpPop .5s var(--lp-ease)}
#loopi[data-idle="work"] .lp-fabbot{height:74px}#loopi[data-idle="think"] .lp-fabbot{height:86px}#loopi[data-idle="eureka"] .lp-fabbot{height:94px}
#loopi[data-idle="eureka"] .lp-fab .lp-halo{opacity:0;width:0;margin:0}#loopi .lp-fab .lp-halo{transition:opacity .25s}
#loopi[data-idle="work"] .lp-fabin{animation:lpFloat 4.2s ease-in-out infinite,lpTypeS .2s ease-in-out infinite alternate}
#loopi[data-idle="think"] .lp-fabin{animation:lpRock 1.8s ease-in-out infinite}
#loopi[data-idle="jump"] .lp-fabin{animation:lpJump .75s cubic-bezier(.3,1.4,.5,1) 2}
#loopi[data-idle="eureka"] .lp-fabin{animation:lpHop .6s cubic-bezier(.3,1.5,.5,1)}

#loopi .lp-look{display:flex;flex-direction:column;align-items:center;transform:translate(var(--lx,0),var(--ly,0)) rotate(var(--lr,0deg));transform-origin:50% 100%;transition:transform .35s var(--lp-ease)}
#loopi .lp-fab{touch-action:none;cursor:grab}
#loopi.lp-dragging .lp-fab{cursor:grabbing}#loopi.lp-dragging .lp-look{transition:transform .08s linear}
#loopi.lp-dragging .lp-fabin{animation:none!important;transform:translateY(-10px) scale(1.08)}
#loopi.lp-dragging .lp-floor{transform:scale(.55);opacity:.4;animation:none}
#loopi.lp-land .lp-fabin{animation:lpLand .55s cubic-bezier(.3,1.5,.5,1)!important}
#loopi.lp-att .lp-fabin{animation:lpJump .75s cubic-bezier(.3,1.4,.5,1) 1}
@keyframes lpLand{0%{transform:translateY(-10px) scale(1.06)}45%{transform:translateY(0) scale(1.08,.9)}100%{transform:none}}
#loopi .lp-menu{position:absolute;right:96px;bottom:18px;width:236px;background:var(--panel,#fff);color:var(--fg,#14171f);border:1px solid var(--line,#e9ebf0);border-radius:20px 20px 6px 20px;box-shadow:0 22px 50px -16px rgba(20,12,8,.42);padding:12px;display:flex;flex-direction:column;gap:6px;opacity:0;transform:translateX(10px) scale(.95);filter:blur(4px);transform-origin:100% 100%;transition:opacity .3s var(--lp-ease),transform .35s var(--lp-ease),filter .3s var(--lp-ease)}
#loopi .lp-menu.in{opacity:1;transform:none;filter:none}#loopi .lp-menu[hidden]{display:none}
#loopi .lp-menu b{font-family:var(--display,inherit);font-size:14px;font-weight:600;padding:2px 4px 4px}
#loopi .lp-menu button{text-align:left;border:1px solid var(--line);background:var(--inner,#f4f5f8);color:var(--fg);font-size:13px;font-weight:500;padding:8px 11px;border-radius:12px;cursor:pointer;transition:background .2s,border-color .2s,transform .25s var(--lp-ease)}
#loopi .lp-menu button:hover{background:var(--accent-soft,#fff0e4);border-color:rgba(242,98,10,.45);transform:translateX(-2px)}
#loopi .lp-menu .lp-mq{background:var(--lp-o);border-color:var(--lp-o);color:#fff;font-weight:600}#loopi .lp-menu .lp-mq:hover{background:#e0560a}
#loopi .lp-mh{font-size:11.5px;color:var(--muted);text-align:center;padding-top:2px}
#loopi.lp-left .lp-menu{right:auto;left:96px;border-radius:20px 20px 20px 6px;transform-origin:0 100%}
#loopi.lp-left .lp-say2{right:auto;left:calc(100% - 4px);border-radius:999px 999px 999px 4px}
#loopi.lp-left .lp-panel,#loopi.lp-left .lp-hello{right:auto;left:0}
#loopi.lp-down .lp-panel,#loopi.lp-down .lp-hello{bottom:auto;top:122px}#loopi.lp-down .lp-menu{bottom:auto;top:10px}
#loopi .lp-fabcloud{position:absolute;right:-8px;top:2px;display:flex;gap:3px;padding:5px 7px;border-radius:999px;background:var(--panel,#fff);box-shadow:0 4px 12px -4px rgba(60,20,0,.35);opacity:0;transform:translateY(5px) scale(.7);transition:opacity .3s var(--lp-ease),transform .3s var(--lp-ease)}
#loopi .lp-fabcloud i{width:5px;height:5px;border-radius:50%;background:var(--lp-o);animation:lpDot 1.1s ease-in-out infinite}#loopi .lp-fabcloud i:nth-child(2){animation-delay:.15s}#loopi .lp-fabcloud i:nth-child(3){animation-delay:.3s}
#loopi[data-idle="think"] .lp-fabcloud{opacity:1;transform:none}
#loopi .lp-fabburst{position:absolute;left:50%;top:30%;width:0;height:0}
#loopi .lp-fabburst i{position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:2px;background:var(--lp-g);opacity:0}
#loopi .lp-fabburst i:nth-child(even){background:var(--lp-o2);border-radius:50%}
#loopi[data-idle="eureka"] .lp-fabburst i{animation:lpBurstS .9s var(--lp-ease) .15s forwards}
#loopi .lp-fabburst i:nth-child(1){--a:-150deg}#loopi .lp-fabburst i:nth-child(2){--a:-90deg}#loopi .lp-fabburst i:nth-child(3){--a:-30deg}#loopi .lp-fabburst i:nth-child(4){--a:30deg}#loopi .lp-fabburst i:nth-child(5){--a:90deg}#loopi .lp-fabburst i:nth-child(6){--a:150deg}
#loopi .lp-say2{position:absolute;right:96px;bottom:62px;cursor:pointer;font-family:inherit;white-space:nowrap;background:var(--panel,#fff);color:var(--fg,#14171f);border:1px solid var(--line,#e9ebf0);font-size:13px;font-weight:600;padding:8px 13px;border-radius:999px 999px 4px 999px;box-shadow:0 10px 26px -10px rgba(20,12,8,.4);opacity:0;transform:translateX(8px) scale(.92);filter:blur(3px);transition:opacity .35s var(--lp-ease),transform .35s var(--lp-ease),filter .35s var(--lp-ease);pointer-events:none}
#loopi .lp-say2.on{opacity:1;transform:none;filter:none;pointer-events:auto}
#loopi .lp-say2:hover{border-color:rgba(242,98,10,.5)}
#loopi.is-open .lp-say2{opacity:0;pointer-events:none}
@keyframes lpTypeS{from{translate:0 0}to{translate:0 1.5px}}
@keyframes lpBurstS{0%{opacity:1;transform:rotate(var(--a)) translateY(0) scale(.4)}70%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(-44px) scale(1)}}
@keyframes lpWave{0%{transform:none}25%{transform:rotate(-8deg) translateY(-4px)}55%{transform:rotate(6deg) translateY(-2px)}100%{transform:none}}
@keyframes lpFloor{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(.8);opacity:.6}}
#loopi .lp-halo{overflow:visible;filter:drop-shadow(0 0 5px rgba(255,140,30,.65))}
#loopi .lp-hello{position:absolute;right:6px;bottom:124px;width:262px;background:var(--panel,#fff);color:var(--fg,#14171f);border:1px solid var(--line,#e9ebf0);border-radius:20px 20px 6px 20px;box-shadow:0 18px 44px -14px rgba(20,12,8,.35);padding:14px 34px 14px 16px;display:flex;flex-direction:column;gap:4px;font-size:13.5px;line-height:1.45;cursor:pointer;animation:lpIn .5s var(--lp-ease) both}
#loopi .lp-hello[hidden]{display:none}
#loopi .lp-hello b{font-family:var(--display,inherit);font-size:15px;font-weight:600}
#loopi .lp-hello span{color:var(--muted,#7b8190)}
#loopi .lp-hx,#loopi .lp-x{position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:50%;border:0;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;opacity:.6}
#loopi .lp-hx:hover,#loopi .lp-x:hover{opacity:1;background:rgba(0,0,0,.06)}
#loopi .lp-panel{position:absolute;right:0;bottom:122px;width:396px;max-width:calc(100vw - 32px);height:min(660px,calc(100vh - 48px));background:var(--panel,#fff);color:var(--fg,#14171f);border:1px solid var(--line,#e9ebf0);border-radius:26px;box-shadow:0 30px 70px -20px rgba(20,12,8,.45),0 8px 24px rgba(20,12,8,.12);display:flex;flex-direction:column;overflow:hidden;transform-origin:calc(100% - 42px) calc(100% + 70px);opacity:0;transform:translateY(14px) scale(.94);filter:blur(4px);transition:opacity .28s var(--lp-ease),transform .38s var(--lp-ease),filter .3s var(--lp-ease)}
#loopi .lp-panel.in{opacity:1;transform:none;filter:none}
#loopi .lp-panel[hidden]{display:none}
#loopi .lp-stage{position:relative;flex:none;height:134px;background:var(--lp-cream);display:flex;align-items:flex-end;gap:12px;padding:0 18px 18px 150px;overflow:hidden}
#loopi .lp-glow{position:absolute;left:-30px;bottom:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(255,140,40,.55),rgba(255,140,40,0) 65%);animation:lpGlow 4.2s ease-in-out infinite}
#loopi .lp-botwrap{position:absolute;left:10px;bottom:-6px;width:134px;display:flex;flex-direction:column;align-items:center;animation:lpFloat 4.2s ease-in-out infinite}
#loopi .lp-motion{display:flex;flex-direction:column;align-items:center;transform-origin:50% 90%}
#loopi .lp-botwrap .lp-halo{width:52px;margin-bottom:-2px;animation:lpHalo 4.2s ease-in-out infinite}
#loopi[data-mood="eureka"] .lp-botwrap .lp-halo,#loopi[data-mood="sad"] .lp-botwrap .lp-halo,#loopi[data-mood="search"] .lp-botwrap .lp-halo{opacity:0}
#loopi .lp-botwrap .lp-halo{transition:opacity .25s}
#loopi .lp-bot{width:auto;max-width:134px;height:112px;object-fit:contain;object-position:bottom center;display:block;filter:drop-shadow(0 10px 14px rgba(60,20,0,.28))}
#loopi[data-mood="eureka"] .lp-bot,#loopi[data-mood="sad"] .lp-bot{height:128px}
#loopi .lp-bot.lp-pop{animation:lpPop .55s var(--lp-ease)}
#loopi .lp-ttl{position:relative;min-width:0}
#loopi .lp-ttl h2{font-family:var(--display,inherit);font-size:28px;font-weight:600;letter-spacing:-.02em;line-height:1;margin:0;color:var(--fg)}
#loopi .lp-ttl p{margin:4px 0 0;font-size:13.5px;color:var(--muted);display:flex;align-items:baseline;gap:2px;min-height:20px}
#loopi .lp-st.lp-swap{animation:lpIn .38s var(--lp-ease)}
#loopi[data-mood="search"] .lp-st,#loopi[data-mood="think"] .lp-st,#loopi[data-mood="ai"] .lp-st,#loopi[data-mood="eureka"] .lp-st,#loopi[data-mood="jump"] .lp-st{color:var(--lp-o);font-weight:600}
#loopi .lp-ell{display:inline-flex;gap:2px;margin-left:2px}#loopi .lp-ell i{width:3px;height:3px;border-radius:50%;background:currentColor;animation:lpDot 1s ease-in-out infinite}#loopi .lp-ell i:nth-child(2){animation-delay:.15s}#loopi .lp-ell i:nth-child(3){animation-delay:.3s}
#loopi[data-mood="search"] .lp-motion{animation:lpType .22s ease-in-out infinite alternate}
#loopi[data-mood="think"] .lp-motion,#loopi[data-mood="ai"] .lp-motion{animation:lpRock 1.8s ease-in-out infinite}
#loopi[data-mood="jump"] .lp-motion{animation:lpJump .7s cubic-bezier(.3,1.4,.5,1) 2}
#loopi[data-mood="sad"] .lp-motion{animation:lpSink .9s var(--lp-ease) both}
#loopi[data-mood="eureka"] .lp-motion{animation:lpHop .6s cubic-bezier(.3,1.5,.5,1)}
#loopi .lp-cloud{position:absolute;left:96px;top:-8px;display:flex;gap:4px;padding:7px 9px;border-radius:999px;background:var(--panel,#fff);box-shadow:0 6px 16px -6px rgba(60,20,0,.35);opacity:0;transform:translateY(6px) scale(.8);transition:opacity .3s var(--lp-ease),transform .3s var(--lp-ease)}
#loopi .lp-cloud::after{content:"";position:absolute;left:4px;bottom:-6px;width:8px;height:8px;border-radius:50%;background:inherit}
#loopi .lp-cloud i{width:6px;height:6px;border-radius:50%;background:var(--lp-o);animation:lpDot 1.1s ease-in-out infinite}#loopi .lp-cloud i:nth-child(2){animation-delay:.15s}#loopi .lp-cloud i:nth-child(3){animation-delay:.3s}
#loopi[data-mood="think"] .lp-cloud,#loopi[data-mood="ai"] .lp-cloud{opacity:1;transform:none}
#loopi .lp-burst{position:absolute;left:50%;top:38%;width:0;height:0;pointer-events:none}
#loopi .lp-burst i{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:2px;background:var(--lp-g);opacity:0;transform:rotate(45deg)}
#loopi .lp-burst i:nth-child(even){background:var(--lp-o2);width:6px;height:6px;border-radius:50%}
#loopi .lp-burst.go i{animation:lpBurst .9s var(--lp-ease) forwards}
#loopi .lp-burst i:nth-child(1){--a:0deg}#loopi .lp-burst i:nth-child(2){--a:45deg}#loopi .lp-burst i:nth-child(3){--a:90deg}#loopi .lp-burst i:nth-child(4){--a:135deg}#loopi .lp-burst i:nth-child(5){--a:180deg}#loopi .lp-burst i:nth-child(6){--a:225deg}#loopi .lp-burst i:nth-child(7){--a:270deg}#loopi .lp-burst i:nth-child(8){--a:315deg}
#loopi .lp-steps{display:flex;flex-direction:column;gap:7px;background:var(--inner);border-radius:18px 18px 18px 6px;padding:12px 14px;font-size:13.5px}
#loopi .lp-step{display:flex;align-items:center;gap:9px;color:var(--faint,#aab0bc);transition:color .3s}
#loopi .lp-step.run{color:var(--fg)}#loopi .lp-step.ok{color:var(--muted)}
#loopi .lp-dot{width:16px;height:16px;flex:none;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;color:transparent;transition:background .3s,border-color .3s,color .3s}
#loopi .lp-step.run .lp-dot{border-color:var(--lp-o);border-right-color:transparent;animation:lpSpin .7s linear infinite}
#loopi .lp-step.ok .lp-dot{background:var(--lp-o);border-color:var(--lp-o);color:#fff;animation:lpCheck .35s cubic-bezier(.3,1.6,.5,1)}
#loopi .lp-stop{align-self:flex-start;margin-top:2px;border:1px solid var(--line);background:var(--panel);color:var(--muted);font-size:12.5px;padding:5px 12px;border-radius:999px;cursor:pointer}
.lp-fly{position:fixed;left:0;top:0;width:60px;height:auto;z-index:300;pointer-events:none;filter:drop-shadow(0 10px 14px rgba(60,20,0,.3));will-change:transform}
.lp-flytip{position:fixed;z-index:301;pointer-events:none;background:#F2620A;color:#fff;font:600 13px/1 var(--body,system-ui);padding:8px 12px;border-radius:999px 999px 999px 4px;box-shadow:0 8px 20px -6px rgba(242,98,10,.7);animation:lpIn .35s cubic-bezier(.22,1,.36,1)}
@keyframes lpType{from{transform:translateY(0)}to{transform:translateY(1.5px)}}
@keyframes lpRock{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes lpJump{0%,100%{transform:translateY(0) scale(1)}30%{transform:translateY(-16px) scale(.97,1.04)}60%{transform:translateY(0) scale(1.05,.95)}}
@keyframes lpHop{0%{transform:scale(.92)}50%{transform:translateY(-8px) scale(1.04)}100%{transform:none}}
@keyframes lpSink{0%{transform:none}100%{transform:translateY(5px) rotate(-2deg)}}
@keyframes lpBurst{0%{opacity:1;transform:rotate(var(--a)) translateY(0) rotate(45deg) scale(.4)}70%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateY(-62px) rotate(45deg) scale(1)}}
@keyframes lpSpin{to{transform:rotate(360deg)}}
@keyframes lpCheck{0%{transform:scale(.4)}100%{transform:scale(1)}}
#loopi .lp-x{top:12px;right:12px;color:var(--fg)}
#loopi .lp-log{flex:1;overflow-y:auto;padding:16px 14px 6px;display:flex;flex-direction:column;gap:12px;scroll-behavior:smooth;overscroll-behavior:contain}
#loopi .lp-m{display:flex;gap:8px;align-items:flex-end;animation:lpIn .42s var(--lp-ease) both}
#loopi .lp-m.u{justify-content:flex-end}
#loopi .lp-m.u p{margin:0;max-width:80%;background:var(--ink,#15171d);color:var(--on-ink,#fff);padding:10px 14px;border-radius:18px 18px 6px 18px;font-size:14px;line-height:1.45}
#loopi .lp-av{width:30px;height:30px;flex:none;border-radius:50%;object-fit:cover;object-position:center 30%;background:var(--lp-cream);box-shadow:0 0 0 1.5px rgba(242,98,10,.45);padding:3px 2px 0}
#loopi .lp-b{min-width:0;flex:1;display:flex;flex-direction:column;gap:8px}
#loopi .lp-say{margin:0;font-size:14px;line-height:1.5;background:var(--inner,#f4f5f8);padding:10px 14px;border-radius:18px 18px 18px 6px}
#loopi .lp-card{background:var(--inner,#f4f5f8);border-radius:18px 18px 18px 6px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;font-size:14px;line-height:1.5}
#loopi .lp-card p{margin:0}
#loopi .lp-ct{font-family:var(--display,inherit);font-size:15.5px;font-weight:600;letter-spacing:-.01em}
#loopi .lp-here .lp-card{background:var(--panel,#fff);border:1px solid var(--line);border-radius:18px}
#loopi .lp-eye{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--lp-o);margin:2px 0 6px 4px}
#loopi .lp-where{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--muted);background:var(--panel,#fff);border:1px solid var(--line);border-radius:999px;padding:4px 10px}
#loopi .lp-here .lp-where{background:var(--inner)}
#loopi .lp-off{color:var(--warn,#c48407)}
#loopi .lp-note{font-size:12.5px;color:var(--muted)}
#loopi .lp-acts{display:flex;gap:8px;flex-wrap:wrap}
#loopi .lp-go{display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer;background:var(--lp-o);color:#fff;font-weight:600;font-size:13.5px;padding:8px 14px;border-radius:999px;box-shadow:0 6px 16px -6px rgba(242,98,10,.7);transition:transform .25s var(--lp-ease),box-shadow .25s var(--lp-ease)}
#loopi .lp-go:hover{transform:translateY(-1px);box-shadow:0 10px 22px -6px rgba(242,98,10,.8)}
#loopi .lp-go:hover svg{transform:translateX(2px)}#loopi .lp-go svg{transition:transform .25s var(--lp-ease)}
#loopi .lp-go.ghost{background:var(--panel,#fff);color:var(--fg);box-shadow:none;border:1px solid var(--line)}
#loopi .lp-news{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
#loopi .lp-news li{display:flex;flex-direction:column;gap:1px;padding-left:12px;border-left:2px solid var(--lp-o2)}
#loopi .lp-news span{font-size:11.5px;font-weight:700;color:var(--muted)}
#loopi .lp-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#loopi .lp-chips>span{width:100%;font-size:12px;color:var(--muted);margin:2px 0 0 2px}
#loopi .lp-chips button{border:1px solid var(--line);background:var(--panel,#fff);color:var(--fg);font-size:13px;font-weight:500;padding:7px 12px;border-radius:999px;cursor:pointer;text-align:left;transition:background .2s,border-color .2s,transform .25s var(--lp-ease)}
#loopi .lp-chips button:hover{background:var(--accent-soft,#fff0e4);border-color:rgba(242,98,10,.45);transform:translateY(-1px)}
#loopi .lp-typing{display:inline-flex;gap:5px;background:var(--inner);padding:12px 14px;border-radius:18px 18px 18px 6px;align-self:flex-start}
#loopi .lp-typing i{width:7px;height:7px;border-radius:50%;background:var(--lp-o);animation:lpDot 1.1s ease-in-out infinite}
#loopi .lp-typing i:nth-child(2){animation-delay:.15s}#loopi .lp-typing i:nth-child(3){animation-delay:.3s}
#loopi .lp-form{flex:none;display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid var(--line)}
#loopi .lp-form input{flex:1;min-width:0;background:var(--inner);border:1px solid var(--line);border-radius:999px;padding:11px 16px;font-size:14px;color:var(--fg)}
#loopi .lp-form input:focus{outline:2px solid var(--lp-o);outline-offset:1px}
#loopi .lp-send{width:42px;height:42px;flex:none;border-radius:50%;border:0;background:var(--lp-o);color:#fff;display:grid;place-items:center;cursor:pointer;transition:transform .25s var(--lp-ease)}
#loopi .lp-send:hover{transform:scale(1.06)}#loopi .lp-send:disabled,#loopi .lp-form input:disabled{opacity:.5;cursor:default}
.lp-spot{animation:lpSpot 1.05s ease-in-out 3;outline:2px solid rgba(242,98,10,.95);outline-offset:-2px;border-radius:14px}
@keyframes lpSpot{0%,100%{box-shadow:inset 0 0 0 0 rgba(242,98,10,0);background-color:transparent}45%{box-shadow:inset 0 0 0 4px rgba(242,98,10,.35);background-color:rgba(242,98,10,.14)}}
@keyframes lpFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
@keyframes lpHalo{0%,100%{transform:translateY(0) scale(1);opacity:.95}50%{transform:translateY(-3px) scale(1.04);opacity:1}}
@keyframes lpGlow{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.08)}}
@keyframes lpPop{0%{transform:translateY(10px) scale(.9);filter:blur(3px);opacity:.4}100%{transform:none;filter:none;opacity:1}}
@keyframes lpIn{0%{opacity:0;transform:translateY(10px);filter:blur(3px)}100%{opacity:1;transform:none;filter:none}}
@keyframes lpDot{0%,80%,100%{transform:translateY(0);opacity:.45}40%{transform:translateY(-5px);opacity:1}}
#loopi .lp-fab{width:196px;height:150px;display:block;position:relative}
#loopi .lp-peek{position:absolute;left:50%;bottom:22px;width:150px;height:134px;margin-left:-75px;overflow:hidden;display:flex;justify-content:center;align-items:flex-end;z-index:1;pointer-events:none}
#loopi .lp-fabin{translate:0 6px;transition:translate .45s var(--lp-ease)}
#loopi .lp-fab:hover .lp-fabin,#loopi.lp-att .lp-fabin{translate:0 -8px}
#loopi[data-idle="eureka"] .lp-fabin{translate:0 -4px}
#loopi.is-open .lp-fabin{translate:0 18px}
#loopi .lp-dock{position:absolute;left:0;right:0;bottom:0;height:46px;z-index:2;border-radius:999px;background:var(--lp-cream);border:1.5px solid rgba(242,98,10,.55);box-shadow:0 14px 30px -12px rgba(242,98,10,.55),0 4px 10px rgba(20,12,8,.14);display:flex;align-items:center;justify-content:center;gap:8px;padding:0 16px;transition:transform .35s var(--lp-ease),box-shadow .35s var(--lp-ease)}
#loopi .lp-dock b{font-family:var(--display,inherit);font-size:14px;font-weight:600;color:var(--fg,#14171f);letter-spacing:-.01em;white-space:nowrap}
#loopi .lp-live{flex:none;width:8px;height:8px;border-radius:50%;background:var(--lp-o);box-shadow:0 0 0 0 rgba(242,98,10,.6);animation:lpLive 2s ease-out infinite}
#loopi .lp-fab:hover .lp-dock{transform:translateY(-2px);box-shadow:0 18px 36px -12px rgba(242,98,10,.7),0 4px 10px rgba(20,12,8,.16)}
#loopi .lp-fab{transition:opacity .25s var(--lp-ease),transform .35s var(--lp-ease),filter .25s}
#loopi.is-open .lp-fab{opacity:0;transform:translateY(16px) scale(.9);filter:blur(3px);pointer-events:none}
#loopi.is-open .lp-panel{bottom:0;top:auto;transform-origin:calc(100% - 98px) 100%}
#loopi.is-open.lp-down .lp-panel{top:0;bottom:auto;transform-origin:calc(100% - 98px) 0}
#loopi .lp-floor{display:none}
#loopi .lp-fabbot{height:88px;max-width:150px}#loopi[data-idle="work"] .lp-fabbot{height:82px}#loopi[data-idle="think"] .lp-fabbot{height:94px}#loopi[data-idle="eureka"] .lp-fabbot{height:100px}
#loopi .lp-fabcloud{right:8px;top:6px}
#loopi .lp-menu{right:0;bottom:56px}#loopi.lp-left .lp-menu{left:0;right:auto}
#loopi .lp-say2{right:12px;bottom:148px}#loopi.lp-left .lp-say2{left:12px;right:auto}
#loopi .lp-panel{bottom:160px}#loopi .lp-hello{bottom:158px}
#loopi.lp-down .lp-panel,#loopi.lp-down .lp-hello{top:160px}
#loopi .lp-menu{right:calc(100% + 12px);left:auto;bottom:4px;width:250px;padding:8px;gap:2px;border-radius:18px 18px 6px 18px;transform-origin:100% 100%}
#loopi.lp-left .lp-menu{left:calc(100% + 12px);right:auto;border-radius:18px 18px 18px 6px;transform-origin:0 100%}
#loopi.lp-down .lp-menu{bottom:auto;top:auto;bottom:4px}
#loopi .lp-mt{font-size:11.5px;font-weight:700;letter-spacing:.04em;color:var(--muted);padding:6px 10px 4px}
#loopi .lp-menu button{display:flex;align-items:center;justify-content:space-between;gap:10px;border:0;background:transparent;font-size:13.5px;line-height:1.3;padding:9px 10px;border-radius:12px}
#loopi .lp-menu button svg{flex:none;opacity:.45;transition:transform .25s var(--lp-ease),opacity .2s}
#loopi .lp-menu button:hover{background:var(--inner,#f4f5f8);transform:none}#loopi .lp-menu button:hover svg{opacity:1;transform:translateX(2px);color:var(--lp-o)}
#loopi .lp-menu .lp-mq{background:transparent;color:var(--lp-o);font-weight:600;margin-top:4px;border-top:1px solid var(--line);border-radius:0 0 12px 12px;padding-top:11px}
#loopi .lp-menu .lp-mq:hover{background:var(--accent-soft,#fff0e4)}#loopi .lp-menu .lp-mq svg{opacity:1}
#loopi .lp-say2{right:calc(100% + 10px);left:auto;bottom:56px}#loopi.lp-left .lp-say2{left:calc(100% + 10px);right:auto}
#loopi .lp-rig{position:relative;display:block;height:88px;aspect-ratio:224/234}
#loopi .lp-rig img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
#loopi .lp-rig .lp-arm.l{transform-origin:22.3% 51.3%;animation:lpArmL 3.2s ease-in-out infinite}
#loopi .lp-rig .lp-arm.r{transform-origin:79% 52%;animation:lpArmR 3.2s ease-in-out infinite .4s}
#loopi .lp-rig .lp-body{transform-origin:50% 100%;animation:lpBreath 3.2s ease-in-out infinite}
#loopi .lp-rig.wave .lp-arm.r{animation:lpWaveR 1.4s cubic-bezier(.45,0,.2,1)}
#loopi .lp-rig.cheer .lp-arm.r{animation:lpWaveR 1.4s cubic-bezier(.45,0,.2,1)}#loopi .lp-rig.cheer .lp-arm.l{animation:lpWaveL 1.4s cubic-bezier(.45,0,.2,1)}
#loopi .lp-face{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#loopi .lp-eyes{transform:translate(var(--ex,0px),var(--ey,0px));transition:transform .28s cubic-bezier(.22,1,.36,1)}
#loopi .lp-mouth{}
#loopi .lp-face rect,#loopi .lp-face circle,#loopi .lp-face .m-grin,#loopi .lp-face ellipse{fill:#FFA53A}
#loopi .lp-face .e-happy,#loopi .lp-face .e-sad,#loopi .lp-face .m-smile,#loopi .lp-face .m-flat{fill:none;stroke:#FFA53A;stroke-width:4.5;stroke-linecap:round}
#loopi .lp-face .e-in>*,#loopi .lp-face .lp-mouth>*{opacity:0;transition:opacity .14s}
#loopi .lp-face .e-in{transform-box:fill-box;transform-origin:center;transition:transform .07s ease-in}
#loopi .lp-rig.blink .e-in{transform:scaleY(.12)}
#loopi .lp-rig[data-face="open"] .e-open,#loopi .lp-rig[data-face="open"] .m-smile,#loopi .lp-rig[data-face="think"] .e-open,#loopi .lp-rig[data-face="think"] .m-flat,#loopi .lp-rig[data-face="happy"] .e-happy,#loopi .lp-rig[data-face="happy"] .m-grin,#loopi .lp-rig[data-face="wow"] .e-wow,#loopi .lp-rig[data-face="wow"] .m-o,#loopi .lp-rig[data-face="sad"] .e-sad,#loopi .lp-rig[data-face="sad"] .m-flat,#loopi .lp-rig[data-face="talk"] .e-happy{opacity:1}
#loopi .lp-rig[data-face="talk"] .m-grin{animation:lpTalkA .32s steps(1) infinite}#loopi .lp-rig[data-face="talk"] .m-o{animation:lpTalkB .32s steps(1) infinite}
#loopi .lp-rig[data-face="think"] .lp-eyes{transform:translate(calc(var(--ex,0px) + 3px),calc(var(--ey,0px) - 3px))}
#loopi .lp-rig.lp-pop{animation:lpPop .5s var(--lp-ease)}
#loopi .lp-fab .lp-rig{display:none}#loopi[data-idle="rig"] .lp-fab .lp-rig{display:block}#loopi[data-idle="rig"] .lp-fabbot{display:none}
#loopi .lp-stage .lp-rig{display:none;height:112px}#loopi[data-pose="rig"] .lp-stage .lp-rig{display:block}#loopi[data-pose="rig"] .lp-stage .lp-bot{display:none}
#loopi[data-pose="rig"] .lp-stage .lp-rig{filter:drop-shadow(0 10px 14px rgba(60,20,0,.28))}
#loopi .lp-fab .lp-rig{filter:drop-shadow(0 0 1px rgba(255,180,110,.55)) drop-shadow(0 10px 12px rgba(20,8,0,.35)) drop-shadow(0 0 16px rgba(255,122,26,.28))}
@keyframes lpArmL{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}
@keyframes lpArmR{0%,100%{transform:rotate(0)}50%{transform:rotate(5deg)}}
@keyframes lpBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.012,.992)}}
@keyframes lpWaveR{0%{transform:rotate(0)}15%{transform:rotate(16deg)}32%{transform:rotate(-8deg)}50%{transform:rotate(16deg)}68%{transform:rotate(-8deg)}84%{transform:rotate(10deg)}100%{transform:rotate(0)}}
@keyframes lpWaveL{0%{transform:rotate(0)}15%{transform:rotate(-16deg)}32%{transform:rotate(8deg)}50%{transform:rotate(-16deg)}68%{transform:rotate(8deg)}84%{transform:rotate(-10deg)}100%{transform:rotate(0)}}
@keyframes lpTalkA{0%{opacity:1}50%{opacity:0}}@keyframes lpTalkB{0%{opacity:0}50%{opacity:1}}
@keyframes lpLive{0%{box-shadow:0 0 0 0 rgba(242,98,10,.6)}70%{box-shadow:0 0 0 8px rgba(242,98,10,0)}100%{box-shadow:0 0 0 0 rgba(242,98,10,0)}}
@media (max-width:720px){#loopi .lp-fab{width:170px;height:122px}#loopi .lp-peek{height:108px}#loopi .lp-dock{height:42px}#loopi .lp-dock b{font-size:13px}}
@media (max-width:720px){#loopi{right:14px;bottom:14px}body:has(#apbar) #loopi{right:14px;bottom:200px}#loopi .lp-fabbot{height:66px}#loopi .lp-fab .lp-rig{height:68px}#loopi[data-idle="work"] .lp-fabbot{height:60px}#loopi[data-idle="think"] .lp-fabbot{height:72px}#loopi[data-idle="eureka"] .lp-fabbot{height:78px}#loopi .lp-fab .lp-halo{width:34px}#loopi .lp-say2{display:none}
 #loopi .lp-panel{position:fixed;left:8px;right:8px;bottom:8px;width:auto;max-width:none;height:min(86vh,680px)}}
@media (prefers-reduced-motion:reduce){#loopi *,#loopi,.lp-spot,.lp-fly,.lp-flytip{animation:none!important;transition:none!important}}
`;
const HALO=`<svg class="lp-halo" viewBox="0 0 120 50" aria-hidden="true"><defs><linearGradient id="lpg" x1="0" x2="1"><stop offset="0" stop-color="#FF7A1A"/><stop offset=".55" stop-color="#FFB24A"/><stop offset="1" stop-color="#FF8A1F"/></linearGradient><filter id="lpf" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><path filter="url(#lpf)" d="M60 25C50 12 30 8 20 16 10 24 16 38 30 37 42 36 52 30 60 25 68 20 78 14 90 13 104 12 110 26 100 34 90 42 70 38 60 25Z" fill="none" stroke="url(#lpg)" stroke-width="5.5" stroke-linecap="round"/></svg>`;
function build(){
  if(L.built)return;L.built=true;
  const st=document.createElement("style");st.id="loopi-css";st.textContent=CSS;document.head.appendChild(st);
  const r=document.createElement("div");r.id="loopi";r.className="lp-root";r.dataset.mood="joy";r.dataset.idle="rig";r.dataset.pose="rig";r.hidden=true;
  r.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="lpe" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg><button class="lp-fab" type="button" aria-expanded="false" aria-controls="lp-panel" aria-label="Abrir la ayuda de Loopi" title="Clic para preguntar · arrastra para moverlo"><span class="lp-peek"><span class="lp-fabin"><span class="lp-look">${HALO}${rigHTML()}<img class="lp-fabbot" src="${IMG.jump}" alt=""><span class="lp-fabcloud" aria-hidden="true"><i></i><i></i><i></i></span><span class="lp-fabburst" aria-hidden="true">${"<i></i>".repeat(6)}</span></span></span></span><span class="lp-dock"><i class="lp-live" aria-hidden="true"></i><b>¿Dudas? Pregúntame</b></span></button>
   <button type="button" class="lp-say2" tabindex="-1"></button><div class="lp-menu" role="menu" hidden></div>
   <div class="lp-hello" hidden><button type="button" class="lp-hx" aria-label="Cerrar">×</button><b>Hola, soy Loopi.</b><span>Si no encuentras algo o no sabes para qué sirve una sección, pregúntame.</span></div>
   <section class="lp-panel" id="lp-panel" role="dialog" aria-label="Loopi, tu guía en Brandloop" hidden>
    <header class="lp-stage"><div class="lp-glow" aria-hidden="true"></div><div class="lp-botwrap"><div class="lp-motion">${HALO}${rigHTML()}<img class="lp-bot" src="${IMG.jump}" alt="Loopi"></div><div class="lp-burst" aria-hidden="true">${"<i></i>".repeat(8)}</div><div class="lp-cloud" aria-hidden="true"><i></i><i></i><i></i></div></div>
     <div class="lp-ttl"><h2>Loopi</h2><p class="lp-st" aria-live="polite" data-m="joy">Tu guía en Brandloop</p></div><button class="lp-x" type="button" aria-label="Cerrar la ayuda">×</button></header>
    <div class="lp-log" id="lp-log" aria-live="polite"></div>
    <form class="lp-form" autocomplete="off"><input type="text" id="lp-in" maxlength="300" placeholder="Pregúntame dónde está algo o cómo se hace" aria-label="Tu pregunta para Loopi"><button class="lp-send" type="submit" aria-label="Enviar"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form>
   </section>`;
  document.body.appendChild(r);
  Object.values(IMG).forEach(u=>{const i=new Image();i.src=u});
  r.querySelector(".lp-fab").onclick=()=>{if(L.dragged){L.dragged=false;return}hideMenu(true);toggle()};
  interact(r);
  r.querySelector(".lp-x").onclick=()=>toggle(false);
  r.querySelector(".lp-hx").onclick=e=>{e.stopPropagation();hideHello()};
  r.querySelector(".lp-hello").onclick=()=>{hideHello();toggle(true)};
  r.querySelector(".lp-form").onsubmit=e=>{e.preventDefault();const i=document.getElementById("lp-in");const q=i.value.trim();if(!q||L.busy)return;i.value="";ask(q)};
  r.querySelector("#lp-in").addEventListener("input",e=>{if(L.busy||L.mood!=="joy")return;const sr=r.querySelector(".lp-stage .lp-rig");if(!sr)return;sr.style.setProperty("--ex","-2px");sr.style.setProperty("--ey","3.5px");face(sr,e.target.value.trim().length>2?"think":"open",1600);clearTimeout(L.typT);L.typT=setTimeout(()=>{sr.style.setProperty("--ex","0px");sr.style.setProperty("--ey","0px")},1600)});
  document.addEventListener("click",e=>{const b=e.target.closest("[data-lp]");if(!b||!b.closest("#loopi,.lp-panel"))return;const k=b.dataset.lp,v=b.dataset.v;
    if(k==="go")go(v,b.dataset.sel);else if(k==="topic")showTopic(v,true);else if(k==="stop"){L.ctl&&L.ctl.abort()}});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&L.open){toggle(false);setTimeout(()=>r.querySelector(".lp-fab").focus(),260)}});
}
function hideHello(){const h=document.querySelector("#loopi .lp-hello");if(h)h.hidden=true;ls("bl-loopi-hello","1")}
function toggle(on){const r=document.getElementById("loopi");if(!r)return;L.open=on==null?!L.open:on;const p=r.querySelector(".lp-panel"),f=r.querySelector(".lp-fab");
  f.setAttribute("aria-expanded",String(L.open));r.classList.toggle("is-open",L.open);
  if(L.open){hideHello();hideMenu(true);r.querySelector(".lp-say2").classList.remove("on");p.hidden=false;requestAnimationFrame(()=>p.classList.add("in"));if(!L.msgs.length)greet();paint();setTimeout(()=>{const i=document.getElementById("lp-in");if(i&&matchMedia("(pointer:fine)").matches)i.focus()},180)}
  else{p.classList.remove("in");setTimeout(()=>{if(!L.open)p.hidden=true},220)}}
function greet(){const st=screenTopic();L.msgs.push({who:"l",kind:"hi",topic:st?st.id:null});setMood("jump",1600);setTimeout(()=>wave(document.querySelector("#loopi .lp-stage .lp-rig")),200)}

function topicCard(t,opts){opts=opts||{};const w=t.v?where(t.v):null;
  let h=`<div class="lp-card">${opts.head===false?"":`<b class="lp-ct">${E(t.t)}</b>`}<p>${E(t.a)}</p>`;
  if(t.news)h+=`<ul class="lp-news">${NEWS.map(([d,x])=>`<li><span>${E(d)}</span>${E(x)}</li>`).join("")}</ul>`;
  if(w)h+=`<div class="lp-where">${w.ok?"":'<span class="lp-off">Módulo apagado</span>'}${E(crumb(w))}</div>`;
  const btns=[];if(w&&(w.ok||(typeof S!=="undefined"&&S.showAll)))btns.push(`<button type="button" class="lp-go" data-lp="go" data-v="${E(t.v)}"${t.sel?` data-sel="${E(t.sel)}"`:""}>Llévame ahí<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>`);
  else if(t.sel)btns.push(`<button type="button" class="lp-go ghost" data-lp="go" data-v="" data-sel="${E(t.sel)}">Muéstrame dónde</button>`);
  if(w&&!w.ok)h+=`<p class="lp-note">Esta sección está oculta para esta marca. ${isAdm()?"Enciéndela en Inicio › Módulos, o usa «Ver módulos apagados» al final del menú.":"Pídele a tu equipo de Brandloop que la encienda."}</p>`;
  if(btns.length)h+=`<div class="lp-acts">${btns.join("")}</div>`;
  return h+"</div>"}
function chips(ids,label){const L2=ids.map(id=>T.find(t=>t.id===id)).filter(t=>t&&avail(t));if(!L2.length)return "";
  return `<div class="lp-chips">${label?`<span>${E(label)}</span>`:""}${L2.map(t=>`<button type="button" data-lp="topic" data-v="${E(t.id)}">${E(t.t)}</button>`).join("")}</div>`}
function aiHTML(text){const keys=[];let s=E(String(text||"")).replace(/\[\[ir:([a-zA-Z:]+)\]\]/g,(m,k)=>{if(!keys.includes(k))keys.push(k);return ""}).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").trim();
  const go=keys.map(k=>({k,w:where(k)})).filter(x=>x.w&&x.w.ok).slice(0,2);
  return `<div class="lp-card"><p>${s.replace(/\n{2,}/g,"</p><p>").replace(/\n/g,"<br>")}</p>${go.length?`<div class="lp-acts">${go.map(x=>`<button type="button" class="lp-go${go.length>1?" ghost":""}" data-lp="go" data-v="${E(x.k)}">${E(x.w.l)}<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button>`).join("")}</div>`:""}</div>`}
function msgHTML(m){
  if(m.who==="u")return `<div class="lp-m u"><p>${E(m.text)}</p></div>`;
  let body="";
  if(m.kind==="prog")return `<div class="lp-m l lp-prog"><img class="lp-av" src="${IMG.face}" alt=""><div class="lp-b">${stepsHTML(m)}</div></div>`;
  if(m.kind==="hi"){const t=m.topic&&T.find(x=>x.id===m.topic);
    body=`<p class="lp-say">${nueva()?"Hola, ¿en qué te puedo ayudar hoy?":"Hola, soy Loopi. Te digo dónde está cada cosa y cómo se hace. Pregúntame con tus palabras."}</p>${t?`<div class="lp-here"><span class="lp-eye">Estás en</span>${topicCard(t)}</div>`:""}${chips([...(REL[t&&t.v]||[]),...DEF_CHIPS].filter((x,i,a)=>a.indexOf(x)===i).slice(0,4),"Lo que más me preguntan")}`}
  else if(m.kind==="topic"){const t=T.find(x=>x.id===m.topic);body=(m.say?`<p class="lp-say">${E(m.say)}</p>`:"")+topicCard(t)+(m.rel&&m.rel.length?chips(m.rel,"También te puede servir"):"")}
  else if(m.kind==="ai")body=aiHTML(m.text)+(m.rel&&m.rel.length?chips(m.rel,"Quizá buscabas"):"");
  else if(m.kind==="live")return `<div class="lp-m l" id="lp-live"><img class="lp-av" src="${IMG.face}" alt=""><div class="lp-b">${m.text?`<div class="lp-card"><p>${E(m.text.replace(/\[\[ir:[^\]]*\]?\]?/g,""))}</p></div>`:`<div class="lp-typing" aria-label="Loopi está pensando"><i></i><i></i><i></i></div>`}</div></div>`;
  else if(m.kind==="miss")body=`<p class="lp-say">${E(m.text)}</p>${m.rel&&m.rel.length?chips(m.rel,"¿Era alguna de estas?"):chips(DEF_CHIPS,"Prueba con una de estas")}`;
  return `<div class="lp-m l"><img class="lp-av" src="${IMG.face}" alt="">${'<div class="lp-b">'+body+"</div>"}</div>`}
let SEQ=0;
const STEPS=["Buscando en el menú","Revisando cómo se hace","Armando tu respuesta"];
function stepsHTML(m){return `<div class="lp-steps">${STEPS.map((x,i)=>`<div class="lp-step ${i<m.step?"ok":i===m.step?"run":""}"><span class="lp-dot"><svg viewBox="0 0 16 16" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg></span>${E(i===2&&m.ai?"Preguntándole a la IA":x)}</div>`).join("")}${m.ai?'<button type="button" class="lp-stop" data-lp="stop">Detener</button>':""}</div>`}
function paintProg(m){const n=document.querySelector(`#lp-log [data-k="${m.k}"] .lp-steps`);if(n)n.outerHTML=stepsHTML(m)}
function paint(){const log=document.getElementById("lp-log");if(!log)return;const all=L.msgs.slice(-24),keep=new Set();let prev=null;
  for(const m of all){if(!m.k)m.k=++SEQ;const k=String(m.k);keep.add(k);let n=log.querySelector(`:scope>[data-k="${k}"]`);
    if(!n){const t=document.createElement("div");t.innerHTML=msgHTML(m);n=t.firstElementChild;n.dataset.k=k;if(prev)prev.after(n);else log.prepend(n)}
    else if(prev&&n.previousElementSibling!==prev)prev.after(n);
    prev=n}
  [...log.children].forEach(c=>{if(!keep.has(c.dataset.k))c.remove()});
  requestAnimationFrame(()=>{log.scrollTop=log.scrollHeight});
  const inp=document.getElementById("lp-in");if(inp){inp.disabled=L.busy;const sb=document.querySelector(".lp-panel .lp-send");if(sb)sb.disabled=L.busy}}

/* ---------- responder ---------- */
function swap(old,msg){const i=L.msgs.indexOf(old);if(i>=0)L.msgs.splice(i,1,msg);else L.msgs.push(msg)}
function finish(old,msg,mood){swap(old,msg);L.busy=false;L.talk=mood==="eureka";setMood(mood,2400);paint()}
async function steps(fast){const prog={who:"l",kind:"prog",step:0};L.busy=true;L.msgs.push(prog);setMood("search");paint();
  await wait(calm()?150:fast?520:700);prog.step=1;paintProg(prog);setMood("think");await wait(calm()?150:fast?440:620);return prog}
async function showTopic(id,fromChip){const t=T.find(x=>x.id===id);if(!t||L.busy)return;if(fromChip)L.msgs.push({who:"u",text:t.t});
  const prog=await steps(true);prog.step=2;paintProg(prog);await wait(calm()?0:300);
  finish(prog,{who:"l",kind:"topic",topic:id,rel:(REL[t.v]||[]).filter(x=>x!==id).slice(0,2)},"eureka")}
async function ask(q){if(L.busy)return;
  L.msgs.push({who:"u",text:q});
  if(/^(gracias|muchas gracias|listo|ok|perfecto|genial|super|vale)\b/.test(nrm(q))&&q.length<40){L.msgs.push({who:"l",kind:"miss",text:"¡Con gusto! Aquí sigo si te surge otra duda.",rel:[]});setMood("jump",1800);paint();return}
  const r=find(q),top=r[0];const prog=await steps(false);
  if(top&&top.s>=3&&(!r[1]||top.s>=r[1].s*1.15||top.s>=5||/^(donde|en donde|como llego|llevame|en que parte|ensename|muestrame)\b/.test(nrm(q)))){prog.step=2;paintProg(prog);await wait(calm()?0:300);
    finish(prog,{who:"l",kind:"topic",topic:top.t.id,rel:r.slice(1,3).filter(x=>x.s>=2).map(x=>x.t.id)},"eureka");return}
  const rel=r.slice(0,3).filter(x=>x.s>=1.5).map(x=>x.t.id);
  if(typeof S==="undefined"||!S.sample||S.sampleOff||helpLeft()<=0){
    finish(prog,{who:"l",kind:"miss",text:helpLeft()<=0?"Por hoy ya no puedo buscar más allá de mi guía. Prueba con otras palabras o con una de estas:":"No encontré eso en mi guía. Prueba con otras palabras o con una de estas:",rel},"sad");return}
  prog.step=2;prog.ai=true;paintProg(prog);setMood("ai");
  await askAI(q,rel,prog);
}
function guideText(){const lines=[];
  for(const t of T){if(!avail(t))continue;const w=t.v?where(t.v):null;lines.push(`- ${t.t}${t.v?` [clave ${t.v}]`:""}${w?` (${crumb(w)}${w.ok?"":", módulo apagado"})`:""}: ${t.a}${t.news?" "+NEWS.map(n=>n[1]).join(" "):""}`)}
  return lines.join("\n")}
async function askAI(q,rel,prog){
  helpCount();L.busy=true;L.ctl=new AbortController();const live={who:"l",kind:"live",text:""};let cur=prog;
  const st=screenTopic();
  const rules=`Eres Loopi, el robot guía de Brandloop, la plataforma de marketing de Brand Loop Studio. Solo ayudas a usar la plataforma: qué hace cada sección, dónde está cada cosa y cómo se hace cada paso.
Escribe en español, de tú, cálido y breve: máximo 80 palabras, en frases completas, sin tecnicismos y sin listas largas.
Responde SOLO con lo que dice la guía de abajo. Si la guía no lo dice, dilo con honestidad y sugiere la sección más cercana. No inventes botones, secciones ni funciones.
Si te preguntan por los datos, resultados o ideas de la marca (no por cómo usar la plataforma), di que eso lo responde ${robot()} en «Pregúntale» y agrega [[ir:loop]].
Cuando nombres una sección a la que la persona puede ir, agrega al final [[ir:CLAVE]] con la clave exacta de la guía (máximo dos).
La persona es ${isAdm()?"la directora de la agencia (ve todo)":"parte del equipo de una marca"}. Está en la pantalla «${st?st.t:(S.view||"Inicio")}».

GUÍA DE BRANDLOOP
${guideText()}`;
  const turns=L.msgs.filter(m=>m.who==="u"||m.kind==="ai"||m.kind==="topic").slice(-7,-1).map(m=>m.who==="u"?{role:"user",content:m.text}:{role:"assistant",content:m.kind==="ai"?m.text:(T.find(x=>x.id===m.topic)||{}).a||""});
  const input=[{role:"user",content:rules},...turns,{role:"user",content:q}];
  try{const {text}=await S.sample(input,{signal:L.ctl.signal,cache:false,modelTier:"quick",onText:({text})=>{live.text=text;if(cur!==live){swap(cur,live);cur=live;setMood("think");paint()}const el=document.querySelector("#lp-live .lp-b");if(el)el.innerHTML=`<div class="lp-card"><p>${E(String(text).replace(/\[\[ir:[^\]]*\]?\]?/g,""))}</p></div>`;else paint();const lg2=document.getElementById("lp-log");if(lg2)lg2.scrollTop=lg2.scrollHeight}});
    swap(cur,{who:"l",kind:"ai",text:String(text||"").trim()||"No encontré una respuesta clara. Prueba preguntarlo de otra forma.",rel});setMood("eureka",2600)}
  catch(e){
    if(e&&e.code==="cancelled"){swap(cur,{who:"l",kind:"miss",text:"Listo, me detuve.",rel:[]});setMood("joy")}
    else{swap(cur,{who:"l",kind:"miss",text:"No pude buscar más allá de mi guía en este momento. Prueba con otras palabras o con una de estas:",rel});setMood("sad",2600)}}
  finally{L.busy=false;L.ctl=null;paint()}
}

/* ---------- llevar a la sección e iluminarla ---------- */
function spot(sel){const all=[...document.querySelectorAll(sel)].filter(el=>el.offsetParent!==null);const el=all[all.length-1];if(!el)return false;
  el.scrollIntoView({block:"nearest",behavior:"smooth"});el.classList.remove("lp-spot");void el.offsetWidth;el.classList.add("lp-spot");setTimeout(()=>el.classList.remove("lp-spot"),3200);return true}
function pick(sel){if(!sel)return null;const all=[...document.querySelectorAll(sel)].filter(el=>el.offsetParent!==null||el.getClientRects().length);return all[all.length-1]||null}
function fromBox(){const r=document.getElementById("loopi");const b=L.open&&r.querySelector(".lp-stage .lp-bot");return (b||r.querySelector(".lp-fab")).getBoundingClientRect()}
function fly(a,el){return new Promise(res=>{const b=el.getBoundingClientRect(),W=60,H=63;
  const im=document.createElement("img");im.src=IMG.jump;im.alt="";im.className="lp-fly";document.body.appendChild(im);
  const x0=a.left+a.width/2-W/2,y0=a.top+a.height/2-H/2;let x1=b.right+8,y1=b.top+b.height/2-H*.62;if(x1+W>innerWidth-8)x1=b.left-W-8;x1=Math.max(8,x1);y1=Math.max(8,Math.min(innerHeight-H-8,y1));
  const mx=(x0+x1)/2,my=Math.max(8,Math.min(y0,y1)-110),T0=`translate(${x0}px,${y0}px)`,T1=`translate(${x1}px,${y1}px)`;
  const an=im.animate([{transform:T0+" scale(.55) rotate(0deg)",opacity:0,filter:"blur(0px)"},{offset:.14,opacity:1,filter:"blur(1px)"},{offset:.5,transform:`translate(${mx}px,${my}px) scale(1.05) rotate(-14deg)`,filter:"blur(2.5px)"},{offset:.86,filter:"blur(.6px)"},{transform:T1+" scale(1) rotate(0deg)",opacity:1,filter:"blur(0px)"}],{duration:980,easing:"cubic-bezier(.45,0,.2,1)",fill:"forwards"});
  an.onfinish=()=>{im.animate([{transform:T1},{transform:T1+" translateY(-9px) scale(1.03,.97)"},{transform:T1}],{duration:420,easing:"cubic-bezier(.22,1,.36,1)"});
    const tip=document.createElement("div");tip.className="lp-flytip";tip.textContent="¡Aquí está!";tip.style.left=Math.min(innerWidth-130,x1+W-6)+"px";tip.style.top=Math.max(6,y1-16)+"px";document.body.appendChild(tip);
    setTimeout(()=>{const o=[im.animate([{opacity:1,transform:T1},{opacity:0,transform:T1+" translateY(-14px) scale(.8)",filter:"blur(2px)"}],{duration:420,easing:"ease-in",fill:"forwards"}),tip.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"})];o[0].onfinish=()=>{im.remove();tip.remove()}},1900);
    res()}})}
async function go(v,sel){
  setMood("jump");const a=fromBox();await wait(calm()?0:420);
  if(innerWidth<720)toggle(false);
  if(v&&typeof A!=="undefined"&&A.view){const w=where(v);if(w&&!w.ok&&isAdm()&&!S.showAll)S.showAll=true;A.view({dataset:{v}})}
  await wait(160);
  const el=pick(v?`aside.side [data-v="${v}"]`:null)||pick(sel);
  if(el){el.scrollIntoView({block:"nearest"});await wait(40);if(!calm()&&typeof el.animate==="function"&&typeof Element.prototype.animate==="function")await fly(a,el);spot(v?`aside.side [data-v="${v}"]`:sel)}
  if(sel&&v)spot(sel);
  setMood("joy")}

/* ---------- Loopi nunca se queda quieto: hace cosas mientras espera ---------- */
const IDLE=[["rig",7000],["work",3600],["rig",6500],["think",3400],["rig",6000],["eureka",2600]];
const LINES=["¿Buscas algo? Pregúntame","Te llevo a cualquier sección","Sé cómo se aprueba un post","Pregúntame qué hay de nuevo"];
function setFab(p){const r=document.getElementById("loopi");if(!r)return;if(p==="jump")p="rig";const was=r.dataset.idle;r.dataset.idle=p;const fr=r.querySelector(".lp-fab .lp-rig");if(p==="rig"){if(was!=="rig"&&fr){fr.classList.remove("lp-pop");void fr.offsetWidth;fr.classList.add("lp-pop")}return}const im=r.querySelector(".lp-fabbot");if(im&&!im.src.endsWith(IMG[p])){im.classList.remove("lp-pop");void im.offsetWidth;im.src=IMG[p];im.classList.add("lp-pop")}}
function say2(t,topic,ms){const b=document.querySelector("#loopi .lp-say2");if(!b||L.menuOn)return;b.textContent=t;b.dataset.topic=topic||"";b.classList.add("on");clearTimeout(L.sayT);L.sayT=setTimeout(()=>b.classList.remove("on"),ms||3800)}
function idleStart(){if(L.idleT)return;let i=0,n=0;
  const step=()=>{const r=document.getElementById("loopi");if(!r||r.hidden||L.open||document.hidden||calm()||L.att||L.drag||L.menuOn){if(r&&!L.open&&!L.att&&!L.drag&&!L.menuOn)setFab("jump");L.idleT=setTimeout(step,1500);return}
    const [p,ms]=IDLE[i%IDLE.length];setFab(p);if(p==="eureka"&&n<3&&i>0&&r.querySelector(".lp-hello").hidden){say2(LINES[n%LINES.length]);n++}i++;L.idleT=setTimeout(step,ms)};
  L.idleT=setTimeout(step,1600);
  // gestos pequeños mientras está «vivo»: mira a los lados, saluda, se sorprende, sonríe
  const fx=()=>{const r=document.getElementById("loopi"),fr=r&&r.querySelector(".lp-fab .lp-rig");
    if(fr&&!r.hidden&&!L.open&&!L.drag&&!calm()&&r.dataset.idle==="rig"&&!document.hidden){const quiet=Date.now()-(L.lastMove||0)>2500;const k=Math.random();
      if(quiet&&k<.35){const x=(Math.random()<.5?-1:1)*(3+Math.random()*2.5);fr.style.setProperty("--ex",x.toFixed(1)+"px");fr.style.setProperty("--ey",(Math.random()*2-1).toFixed(1)+"px");setTimeout(()=>{if(Date.now()-(L.lastMove||0)>2500){fr.style.setProperty("--ex","0px");fr.style.setProperty("--ey","0px")}},1400)}
      else if(k<.55){face(fr,"happy",1400);wave(fr)}else if(k<.65){face(fr,"wow",700)}else if(k<.8){face(fr,"happy",1200)}}
    L.fxT=setTimeout(fx,1800+Math.random()*1600)};
  L.fxT=setTimeout(fx,2400);
  // parpadeo
  const blink=()=>{if(!calm()&&!document.hidden){const R=rigs();R.forEach(x=>x.classList.add("blink"));setTimeout(()=>{R.forEach(x=>x.classList.remove("blink"));if(Math.random()<.22)setTimeout(()=>{R.forEach(x=>x.classList.add("blink"));setTimeout(()=>R.forEach(x=>x.classList.remove("blink")),110)},170)},120)}
    setTimeout(blink,2200+Math.random()*3600)};
  setTimeout(blink,1800)}

/* ---------- en la esquina: te sigue con la mirada, se deja mover, te ofrece atajos y reacciona cuando cambias de sección ---------- */
const POS_KEY="bl-loopi-pos";
function place(r,pos){if(!pos)return;const W=innerWidth,H=innerHeight,fw=196,fh=150;const x=Math.max(8,Math.min(W-fw-8,pos.x)),y=Math.max(8,Math.min(H-fh-8,pos.y));
  r.style.right=x+"px";r.style.bottom=y+"px";r.classList.toggle("lp-left",W-x-fw/2<W/2);r.classList.toggle("lp-down",H-y-fh<360)}
function interact(r){
  /* Lu, 23 dic: Loopi no puede tapar el contenido. Mientras la página se mueve, y al llegar al final, el robot se esconde y queda solo la pastilla */
  const tuck=()=>{const end=innerHeight+scrollY>=document.documentElement.scrollHeight-160;r.classList.add("lp-tuck");clearTimeout(L.tkT);if(!end)L.tkT=setTimeout(()=>r.classList.remove("lp-tuck"),1400)};
  addEventListener("scroll",()=>{if(!L.open)tuck()},{passive:true});
  let sy=scrollY;addEventListener("scroll",()=>{const fr=r.querySelector(".lp-fab .lp-rig");if(!fr||L.open||calm())return;const d=scrollY-sy;sy=scrollY;if(Math.abs(d)<4)return;fr.style.setProperty("--ey",(d>0?3.5:-3.5)+"px");clearTimeout(L.scT);L.scT=setTimeout(()=>fr.style.setProperty("--ey","0px"),500)},{passive:true});
  const fab=r.querySelector(".lp-fab"),look=r.querySelector(".lp-look");
  try{const p=JSON.parse(lg(POS_KEY)||"null");if(p&&innerWidth>720)place(r,p)}catch(e){}
  addEventListener("resize",()=>{try{const p=JSON.parse(lg(POS_KEY)||"null");if(p&&innerWidth>720)place(r,p)}catch(e){}});
  // te sigue con la mirada
  let raf=0,mx=0,my=0;
  document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;mx=e.clientX;my=e.clientY;L.lastMove=Date.now();if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(L.drag||calm())return;
    for(const g of rigs()){if(!g.offsetParent)continue;const q=g.getBoundingClientRect();if(!q.width)continue;const ex=mx-(q.left+q.width*.47),ey=my-(q.top+q.height*.25);g.style.setProperty("--ex",(Math.max(-1,Math.min(1,ex/140))*5.5).toFixed(2)+"px");g.style.setProperty("--ey",(Math.max(-1,Math.min(1,ey/140))*3.8).toFixed(2)+"px")}
    if(L.open)return;
    const b=fab.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height*.35,dx=mx-cx,dy=my-cy,d=Math.hypot(dx,dy);
    const k=Math.min(1,260/Math.max(d,1));look.style.setProperty("--lx",(Math.max(-1,Math.min(1,dx/300))*5*k).toFixed(2)+"px");look.style.setProperty("--ly",(Math.max(-1,Math.min(1,dy/300))*3*k).toFixed(2)+"px");look.style.setProperty("--lr",(Math.max(-1,Math.min(1,dx/260))*9*k).toFixed(2)+"deg");
    const near=d<170;if(near&&!L.att){L.att=true;setFab("rig");r.classList.add("lp-att");const fr=r.querySelector(".lp-fab .lp-rig");face(fr,"wow",450);setTimeout(()=>{face(fr,"happy",1800);wave(fr)},450)}else if(!near&&d>240&&L.att){L.att=false;r.classList.remove("lp-att")}})},{passive:true});
  // se deja mover a otro lugar
  fab.addEventListener("pointerdown",e=>{if(e.button!==0)return;const b=r.getBoundingClientRect();L.drag={x0:e.clientX,y0:e.clientY,r0:innerWidth-b.right,b0:innerHeight-b.bottom,moved:false,lx:e.clientX};});
  addEventListener("pointermove",e=>{const g=L.drag;if(!g)return;const dx=e.clientX-g.x0,dy=e.clientY-g.y0;if(!g.moved&&Math.hypot(dx,dy)<7)return;
    if(!g.moved){g.moved=true;hideMenu(true);if(L.open)toggle(false);r.classList.add("lp-dragging");setFab("jump")}
    const tilt=Math.max(-18,Math.min(18,(e.clientX-g.lx)*1.6));g.lx=e.clientX;look.style.setProperty("--lr",tilt+"deg");
    place(r,{x:g.r0-dx,y:g.b0-dy})});
  addEventListener("pointerup",()=>{const g=L.drag;if(!g)return;L.drag=null;if(!g.moved)return;L.dragged=true;setTimeout(()=>{L.dragged=false},350);
    r.classList.remove("lp-dragging");look.style.setProperty("--lr","0deg");ls(POS_KEY,JSON.stringify({x:parseFloat(r.style.right)||22,y:parseFloat(r.style.bottom)||22}));
    setFab("eureka");land(r);if(L.seen.size<1||!lg("bl-loopi-moved")){ls("bl-loopi-moved","1");setTimeout(()=>say2("¡Aquí me quedo! Muéveme cuando quieras"),350)}});
  // menú de atajos al pasar el cursor
  const menu=r.querySelector(".lp-menu");
  fab.addEventListener("mouseenter",()=>{clearTimeout(L.menuT);L.menuT=setTimeout(showMenu,260)});
  fab.addEventListener("mouseleave",()=>{clearTimeout(L.menuT);L.menuT=setTimeout(()=>hideMenu(),450)});
  menu.addEventListener("mouseenter",()=>clearTimeout(L.menuT));
  menu.addEventListener("mouseleave",()=>{L.menuT=setTimeout(()=>hideMenu(),350)});
  menu.addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;const k=b.dataset.m,v=b.dataset.v;hideMenu(true);toggle(true);
    if(k==="topic")setTimeout(()=>showTopic(v,true),240);else if(k==="ask")setTimeout(()=>{const i=document.getElementById("lp-in");if(i)i.focus()},260)});
  r.querySelector(".lp-say2").addEventListener("click",e=>{const t=e.currentTarget.dataset.topic;e.currentTarget.classList.remove("on");toggle(true);if(t)setTimeout(()=>showTopic(t,true),240)});
}
function land(r){r.classList.remove("lp-land");void r.offsetWidth;r.classList.add("lp-land");clearTimeout(L.landT);L.landT=setTimeout(()=>r.classList.remove("lp-land"),650)}
function showMenu(){const r=document.getElementById("loopi");if(!r||L.open||L.drag)return;const m=r.querySelector(".lp-menu"),st=screenTopic();
  const rel=((st&&REL[st.v])||DEF_CHIPS).map(id=>T.find(t=>t.id===id)).filter(t=>t&&avail(t)).slice(0,2);
  const ar='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  m.innerHTML=`<span class="lp-mt">${st?"Estás en "+E(st.t):"¿En qué te ayudo?"}</span>${st?`<button type="button" role="menuitem" data-m="topic" data-v="${E(st.id)}"><span>¿Para qué sirve esta pantalla?</span>${ar}</button>`:""}${rel.map(t=>`<button type="button" role="menuitem" data-m="topic" data-v="${E(t.id)}"><span>${E(t.t)}</span>${ar}</button>`).join("")}<button type="button" role="menuitem" class="lp-mq" data-m="ask"><span>Pregúntame otra cosa</span>${ar}</button>`;
  L.menuOn=true;r.querySelector(".lp-say2").classList.remove("on");m.hidden=false;requestAnimationFrame(()=>m.classList.add("in"));setFab("rig");const fr=r.querySelector(".lp-fab .lp-rig");face(fr,"happy");wave(fr,"cheer")}
function hideMenu(now){const r=document.getElementById("loopi");if(!r)return;const fr=r.querySelector(".lp-fab .lp-rig");if(L.menuOn&&fr)face(fr,"open");const m=r.querySelector(".lp-menu");L.menuOn=false;m.classList.remove("in");if(now)m.hidden=true;else setTimeout(()=>{if(!L.menuOn)m.hidden=true},250)}
function onView(){const v=S.view==="trends"?"trends:"+(S.trendTab||"sector"):S.view;if(L.view===v)return;const first=L.view==null;L.view=v;if(first||L.open||L.seen.has(v)||L.seen.size>=2)return;
  L.seen.add(v);const t=screenTopic();if(!t)return;const r=document.getElementById("loopi");setFab("eureka");land(r);setTimeout(()=>say2(`Estás en «${t.t}». ¿Te cuento?`,t.id,4600),280)}

/* ---------- se llama al final de cada render() ---------- */
function sync(){
  if(typeof S==="undefined")return;build();const r=document.getElementById("loopi");
  const c=typeof client==="function"?client():null;
  const show=!!c&&!S.gate&&!S.tour&&!S.uiTour;
  r.hidden=!show;if(!show){if(L.open)toggle(false);return}
  if(L.cid!==S.cid){L.cid=S.cid;L.msgs=[];if(L.ctl)L.ctl.abort()}
  dockSync();onView();
  if(!L.shown){L.shown=true;idleStart();if(!lg("bl-loopi-hello"))setTimeout(()=>{const h=r.querySelector(".lp-hello");if(h&&!L.open){h.hidden=false;setTimeout(hideHello,7000)}},1800)}
}

/* ---------- Pregúntale a Loop: el panel de Loopi en grande, encima de su lugar en la página ---------- */
const DK={raf:0};
function dockPlace(){const slot=document.getElementById("loopi-slot"),r=document.getElementById("loopi"),p=r&&r.querySelector(".lp-panel");if(!slot||!p||!r.classList.contains("lp-docked")){DK.raf=0;return}
  const b=slot.getBoundingClientRect();Object.assign(p.style,{position:"fixed",left:b.left+"px",top:b.top+"px",width:b.width+"px",height:b.height+"px",right:"auto",bottom:"auto"});DK.raf=requestAnimationFrame(dockPlace)}
function dockSync(){const slot=document.getElementById("loopi-slot"),r=document.getElementById("loopi");if(!r)return;const p=r.querySelector(".lp-panel");if(!p)return;
  if(slot){if(!r.classList.contains("lp-docked")){r.classList.add("lp-docked");p.classList.add("docked")}
    if(!L.open){L.open=true;r.classList.add("is-open");p.hidden=false;p.classList.add("in");if(!L.msgs.length)greet();paint()}
    if(!DK.raf)dockPlace()}
  else if(r.classList.contains("lp-docked")){r.classList.remove("lp-docked");p.classList.remove("docked");["position","left","top","width","height","right","bottom"].forEach(k=>p.style[k]="");L.open=false;r.classList.remove("is-open");p.classList.remove("in");p.hidden=true}}
window.loopiUndock=()=>{};
window.loopiAsk=q=>{build();if(!document.querySelector("#loopi.lp-docked"))toggle(true);ask(String(q))};
window.loopiSync=sync;
window.loopiGuide=()=>T.filter(t=>t.v&&avail(t)&&!/^¿/.test(t.t)).map(t=>{const w=where(t.v);return w&&w.ok?`- ${t.t} (${crumb(w)})`:null}).filter(Boolean).join("\n");
window.loopiOpen=q=>{build();toggle(true);if(q)ask(String(q))};
window.__loopi={find,where,T,NEWS,guideText,aiHTML,score:(t,q)=>score(t,toks(q)),L};
if(typeof S!=="undefined"&&document.getElementById("app"))setTimeout(sync,0);
})();
