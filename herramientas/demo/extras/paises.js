/* Demo · investigar cualquier país: respuesta de ejemplo de la función bl-research. TODO es INVENTADO.
   Las marcas reales de la demo no reciben datos de ejemplo: ahí la pantalla dice que no se pudo investigar. */
(function(){
  var F=["https://example.com/fuente-de-ejemplo"],REAL={bex:1,zerorisk:1,brandloop:1};
  var X={"cafe-volcan":{
    comp:[["Tostadores del Puerto (ejemplo)","directa",["Café en grano","Suscripción mensual","Cajas para empresas"],"Tiene tiendas propias; no cuenta de qué finca viene cada lote."],
      ["Casa Cordillera (ejemplo)","directa",["Café molido","Cafetería"],"Precio más bajo y presencia en supermercados."],
      ["Grano Azul (ejemplo)","directa",["Café de especialidad","Cursos de barismo"],"Fuerte en cursos y comunidad; no vende por suscripción."],
      ["Cápsulas Express (ejemplo)","indirecta",["Cápsulas compatibles"],"Vende comodidad, no origen."],
      ["La Despensa Isleña (ejemplo)","indirecta",["Café de marca propia"],"Está en todos lados, sin historia de origen."]],
    op:[["Suscripción con historia de finca","Ninguno de los competidores revisados cuenta el origen de cada lote."],["Cajas para hoteles y rentas cortas","El turismo compra café como recuerdo y no hay una oferta clara para llevar."],["Cata en línea para oficinas","Los cursos existentes son solo presenciales."]],
    tend:[["Sube la compra de café de especialidad para la casa","Las tiendas revisadas abrieron venta en línea en los últimos meses."],["El origen pesa más que la marca","Las reseñas nombran la finca y el tipo de tueste."],["Regalos corporativos con café","Varias tiendas lanzaron cajas para empresas."]],
    busca:["¿Dónde comprar café en grano recién tostado?","¿Qué café de especialidad es suave?","¿Cómo guardar el café para que no pierda aroma?"],
    datos:[["El consumo de café es diario en la mayoría de los hogares","2026"]],reg:["La etiqueta debe llevar país de origen y fecha de empaque."]}};
  function gen(b){return {comp:[["Competidor A (ejemplo)","directa",["Servicio principal"],"Lleva más años en el mercado."],["Competidor B (ejemplo)","directa",["Servicio principal","Plan mensual"],"Precio más bajo."],["Alternativa C (ejemplo)","indirecta",["Opción parecida"],"Resuelve lo mismo de otra forma."]],op:[["Entrar con un socio local","Ninguno atiende en línea."]],tend:[["Más compras en línea","Dos de los tres ya venden por internet."]],busca:["¿Cuál es la mejor opción en "+b.country+"?"],datos:[],reg:[]}}
  window.BL_DEMO_FN=Object.assign(window.BL_DEMO_FN||{},{"bl-research":async function(b){
    if(REAL[b.cid])return {ok:true,demo:true};
    await new Promise(function(r){setTimeout(r,2600)});var x=X[b.cid]||gen(b);
    var d=b.task==="competencia"?{competidores:x.comp.map(function(k){return {nombre:k[0],tipo:k[1],sitio:"",que_vende:k[2],diferencia:k[3],canales:[],fuente:F}}),oportunidades:x.op.map(function(o){return {idea:o[0],por_que:o[1],fuente:F}}),no_encontrado:["Tamaño de cada competidor en "+b.country]}
     :b.task==="mercado"?{resumen:"Resumen de ejemplo de "+b.country+" para "+b.brand+".",datos:x.datos.map(function(k){return {dato:k[0],fecha:k[1],fuente:F}}),tendencias:x.tend.map(function(k){return {tendencia:k[0],evidencia:k[1],fuente:F}}),que_busca_la_gente:x.busca.map(function(q){return {pregunta:q,fuente:F}}),regulacion:x.reg.map(function(q){return {punto:q,fuente:F}}),no_encontrado:[]}:null;
    return d?{task:b.task,country:b.country,at:Date.now(),data:d,fuentes:[{titulo:"Fuente de ejemplo",url:F[0],fecha:""},{titulo:"Fuente de ejemplo 2",url:"https://example.com/"+b.task,fecha:""}],model:"ejemplo"}:{ok:true,demo:true}}});
})();
