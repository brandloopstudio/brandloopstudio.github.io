/* Brandloop · VERSIÓN DE PRUEBA · datos de ejemplo extra del grupo «social»
   - Eye tracking: mediciones variadas para las piezas de feed del mes (dos quedan sin medir a propósito).
   - Resultados en redes: publicaciones orgánicas de 90 días en Instagram, Facebook, LinkedIn y TikTok,
     con formato, tema, tipo de texto, día y hora, para que la vista pueda analizar qué funciona.
   - Perfiles de LinkedIn: estado de conexión de cada persona (conectado, invitación enviada, falta conectar).
   Todo es INVENTADO; no hay datos de clientes reales. */
(function(){
var s=window.BL_DEMO_SEED;
var DAY=864e5,now=Date.now();
var ago=function(d){return now-d*DAY};
var pad=function(n){return String(n).padStart(2,"0")};
var ymd=function(t){var d=new Date(t);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
function hash(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){var a=hash(seed);return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var BRANDS=["cafe-volcan","clinica-aurora","zero-risk","brandloop"];

/* ---------- eye tracking ---------- */
var META={logo:5,titular:25,cta:10};
/* igual que el servidor (functions/bl-mirada/lectura.ts): cuenta cuánto se mira y si la mirada llega en los primeros 3 segundos */
function visto(rol,n){return n>=META[rol]*.75}
function est(rol,n){return n>=META[rol]||visto(rol,n)?"bien":n>=META[rol]/2?"regular":"mal"}
var FR={logo:{bien:"Se reconoce la marca sin buscarla.",regular:"Se ve tarde: queda pequeño o en una esquina.",mal:"Casi nadie lo ve: falta tamaño o contraste."},
  titular:{bien:"Es lo primero que se lee.",regular:"Se lee, pero compite con la imagen.",mal:"La imagen se roba la mirada antes del mensaje."},
  cta:{bien:"El botón se encuentra rápido.",regular:"Se ve poco: le falta contraste.",mal:"Casi no se ve: se pierde junto a la foto."}};
var CONS={logo:"Subir el logo al cuadro central y darle un poco más de tamaño.",titular:"Hacer el titular más grande y con más contraste que la imagen.",cta:"Usar el color de acento en el botón y separarlo de la foto."};
var PROB={logo:"El logo queda fuera del cuadro central o con poco contraste.",titular:"La mirada llega primero a la imagen y después al mensaje.",cta:"El botón compite con la foto y casi no se distingue."};
function mirada(r,ageD,good){
  var L=Math.round(good?5+r()*5:2+r()*4),T=Math.round(good?26+r()*14:10+r()*15),C=Math.round(good?10+r()*6:3+r()*7);
  var need=!(L>=5&&T>=25&&C>=10);
  var Lb=need?Math.min(14,L+3+Math.round(r()*3)):null,Tb=need?Math.min(44,T+5+Math.round(r()*8)):null,Cb=need?Math.min(18,C+4+Math.round(r()*5)):null;
  var I=Math.round(18+r()*16),rest=Math.max(8,100-L-T-C-I);
  var sem=[["logo","El logo",L,Lb],["titular","El titular",T,Tb],["cta","El botón",C,Cb]].map(function(x){var e=x[0]==="titular"&&T>=I?"bien":est(x[0],x[2]);return {rol:x[0],nombre:x[1],frase:FR[x[0]][e],estado:e,antes:x[2],despues:x[3]}});
  var top=T>=I?"titular":"imagen";
  var seq=top==="titular"?["titular","imagen","cta","logo"]:["imagen","titular","cta","logo"];if(L>C)seq=[seq[0],seq[1],"logo","cta"];
  var NM={titular:"Titular",imagen:"Imagen",cta:"Botón",logo:"Logo"},WH=["en el primer segundo","al segundo 1","al segundo 2","al segundo 3"];
  var VAL={titular:T,imagen:I,cta:C,logo:L};var vis=seq.filter(function(rol){return rol==="imagen"||rol==="titular"&&seq[0]==="titular"||visto(rol,VAL[rol])});
  var ty=Math.round(120+r()*90),ly=r()<.5?1170:1120,cx=r()<.5?700:640;
  var box={titular:[90,ty,900,280],imagen:[90,ty+320,900,560],cta:[cx,1150,320,96],logo:[90,ly,210,80]};
  var fx=[];vis.forEach(function(rol,i){var b=box[rol];var k=i===0?4:i===1?3:2;for(var j=0;j<k;j++)fx.push([Math.round(b[0]+b[2]*(.2+.6*r())),Math.round(b[1]+b[3]*(.25+.5*r()))])});
  var weak=sem.filter(function(x){return x.estado!=="bien"});
  var lect={titular:weak.length?weak.map(function(x,i){return i?x.nombre.toLowerCase():x.nombre}).join(" y ")+(weak.length===1?" se ve poco":" se ven poco")+(need?"; con el ajuste la pieza mejora":""):"Lo importante se ve en los primeros segundos",
    semaforo:sem,orden:vis.map(function(rol,i){return {rol:rol,n:i+1,nombre:NM[rol],cuando:WH[i]}}),
    reparto:[{rol:"titular",nombre:"Titular",antes:T,despues:Tb},{rol:"imagen",nombre:"Imagen",antes:I,despues:need?Math.max(10,I-4):null},{rol:"cta",nombre:"Botón",antes:C,despues:Cb},{rol:"logo",nombre:"Logo",antes:L,despues:Lb},{rol:"_resto",nombre:"El resto",antes:rest,despues:need?Math.max(6,rest-8):null}],
    problemas:weak.map(function(x){return {texto:PROB[x.rol],gravedad:x.estado==="mal"?"alta":"media"}}),consejos:weak.map(function(x){return CONS[x.rol]}),
    cambios:need?weak.map(function(x){return x.rol==="logo"?"Logo más grande y dentro de la zona segura":x.rol==="cta"?"Botón con color de acento y más aire":"Titular más grande y con más contraste"}):[],formato:"1080×1350",segundos:3};
  var el=Object.keys(box).filter(function(k){return k!=="imagen"}).map(function(k){return {rol:k,nombre:NM[k],caja:box[k]}});
  var pa=Math.round(sem.reduce(function(a,x){return a+Math.min(1,x.antes/META[x.rol])},0)/3*100);
  var pb=need?Math.round(sem.reduce(function(a,x){return a+Math.min(1,(x.despues==null?x.antes:x.despues)/META[x.rol])},0)/3*100):null;
  return {at:ago(ageD),rid:"demo-soc-"+Math.round(r()*1e9),pz:"pz-"+Math.round(r()*1e6),lectura:lect,
    a:{w:1080,h:1350,fx:fx,el:el,box:box},b:need?{w:1080,h:1350,fx:fx.map(function(p){return [p[0],Math.max(120,p[1]-40)]}),el:el,box:box}:null,
    hist:[{at:ago(ageD+9),rid:"demo-h",pa:Math.max(20,pa-8),pb:pb!=null?Math.max(20,pb-6):null},{at:ago(ageD),rid:"x",pa:pa,pb:pb}]};
}

/* ---------- resultados orgánicos ---------- */
var TEMA={educativo:"Educativo",inspiracional:"Personas y equipo",entretenido:"Entretenimiento",convincente:"Producto y venta",motivacional:"Fechas y motivación"};
var EXTRA={
 "cafe-volcan":[["Cómo moler el café según tu método","educativo"],["La finca en temporada de cosecha","inspiracional"],["Adivina el origen por el aroma","entretenido"],["Caja regalo para tu equipo","convincente"],["Tres recetas de café frío","educativo"],["Conoce a quien tuesta tu café","inspiracional"],["Tu café, tu ritual de lunes","motivacional"],["Suscripción: cada mes en tu puerta","convincente"],["Mitos del café descafeinado","educativo"],["Prueba a ciegas en la oficina","entretenido"],["Del grano a la taza en 60 segundos","educativo"],["Promoción de fin de año","convincente"],["El equipo de cata responde","inspiracional"],["Qué significa «tueste medio»","educativo"],["Café para tu oficina, sin contrato","convincente"],["Feliz día del caficultor","motivacional"]],
 "clinica-aurora":[["Cuándo hacer tu primer chequeo","educativo"],["Un día con el equipo de enfermería","inspiracional"],["Verdad o mito: el ayuno antes del laboratorio","entretenido"],["Plan familiar: lo que incluye","convincente"],["Señales para ir al pediatra","educativo"],["La doctora Herrera responde","inspiracional"],["Diciembre: cuida tu salud en las fiestas","motivacional"],["Chequeo ejecutivo en una mañana","convincente"],["Cómo leer tus resultados de laboratorio","educativo"],["Preguntas que siempre nos hacen","entretenido"],["Vacunas al día: calendario simple","educativo"],["Agenda en línea en dos minutos","convincente"],["Detrás de la recepción","inspiracional"],["Presión arterial: qué número es normal","educativo"],["Chequeos para empresas","convincente"],["Gracias a nuestros pacientes","motivacional"]],
 "zero-risk":[["Qué hacer después de un choque","educativo","auto"],["El equipo que acompaña tus reclamos","inspiracional",""],["¿Moto Estándar o Moto Completo? Adiviná cuál cubre robo","entretenido","auto"],["Cotizá tu seguro de auto conversando","convincente","auto"],["Funerario Plus, explicado con calma","educativo","vida"],["Por qué hicimos una corredora 100 % digital","inspiracional",""],["Empezá el año protegido","motivacional",""],["Salud 360: consultas, exámenes y hospitalización","convincente","salud"],["Cinco preguntas antes de comprar un seguro de vida","educativo","vida"],["Encuesta: ¿qué palabra de tu seguro no entendés?","entretenido",""],["Cirugías: antes de tu procedimiento","educativo","salud"],["Moto de Lujo a valor pactado","convincente","auto"],["Integración: un día con un intermediario conectado","inspiracional","b2b"],["Vida Todo Riesgo en palabras simples","educativo","vida"],["Bancaseguros para cooperativas","convincente","banca"],["Gracias por confiar en lo digital","motivacional",""],["Sueldo Asegurado para independientes","convincente","vida"],["Qué cubre el seguro de Cáncer","educativo","salud"]],
 "brandloop":[["Cómo arma Brandloop un plan anual","educativo","agencia"],["La directora explica la oficina de agentes","inspiracional","agencia"],["¿Humano o IA? Adivina quién escribió el copy","entretenido","agencia"],["Demo gratis de 20 minutos","convincente","agencia"],["Cinco métricas que sí importan","educativo",""],["Lo que aprendimos lanzando en Centroamérica","inspiracional",""],["2027: mide antes de gastar","motivacional",""],["Escucha social para tu marca","convincente","escucha"],["Cómo leer un mapa de calor","educativo","eye"],["Encuesta: ¿cuánto tardas en aprobar un post?","entretenido","agencia"],["Checklist de un buen brief","educativo","agencia"],["Plan para agencias: precio por marca","convincente","agencia"],["Así trabaja el equipo de producto","inspiracional",""],["Qué es la visibilidad en IA","educativo","geo"],["Visibilidad en IA: diagnóstico","convincente","geo"],["Gracias por un gran 2026","motivacional",""],["Antes y después: dónde mira la gente","educativo","eye"],["Qué se dijo de tu sector esta semana","educativo","escucha"],["¿Te recomienda ChatGPT? Hicimos la prueba","entretenido","geo"],["Prueba gratis con 3 piezas","convincente","eye"]]
};
var NET={
 ig:{n:30,er:.042,reach:.62,fmt:{"Carrusel":[1.45,.9],"Reel":[1.05,1.9],"Imagen":[.75,.8]},slots:[["07:30",.85],["12:30",.95],["18:30",1.3],["20:30",1.05]]},
 fb:{n:22,er:.016,reach:.38,fmt:{"Video":[1.2,1.6],"Imagen":[1,1],"Enlace":[.55,.7],"Carrusel":[1.1,1]},slots:[["08:00",1],["12:30",1.15],["19:00",1.1],["21:00",.85]]},
 li:{n:20,er:.031,reach:.9,fmt:{"Documento (PDF)":[1.6,1.25],"Texto con imagen":[1,1],"Video":[.8,.85],"Enlace":[.6,.65]},slots:[["07:30",1.25],["09:00",1.15],["12:30",.95],["17:30",.75]]},
 tt:{n:24,er:.058,reach:1.6,fmt:{"Video corto (menos de 30 s)":[1.25,1.5],"Video largo (más de 60 s)":[.8,.7],"Carrusel de fotos":[.9,.85]},slots:[["12:00",.9],["18:00",1.1],["20:00",1.3],["22:00",1]]}
};
var TEMA_M={ig:{Educativo:1.4,"Personas y equipo":1.1,Entretenimiento:1.15,"Producto y venta":.62,"Fechas y motivación":.85},
 fb:{Educativo:1.05,"Personas y equipo":1.3,Entretenimiento:1.2,"Producto y venta":.8,"Fechas y motivación":1},
 li:{Educativo:1.3,"Personas y equipo":1.45,Entretenimiento:.7,"Producto y venta":.6,"Fechas y motivación":.9},
 tt:{Educativo:1.15,"Personas y equipo":1.35,Entretenimiento:1.5,"Producto y venta":.55,"Fechas y motivación":.8}};
var COPY=[["Pregunta al final",1.25],["Lista o pasos",1.15],["Historia en primera persona",1.1],["Directo a la venta",.68]];
var WD=[.8,1.1,1.15,1.05,1.12,.9,.75]; /* domingo..sábado */
var FOLL={"cafe-volcan":{ig:8400,fb:15200,li:1150,tt:3900},"clinica-aurora":{ig:6100,fb:21400,li:2650,tt:1800},"zero-risk":{ig:1860,fb:2450,li:390},"brandloop":{ig:5240,fb:3800,li:2310,tt:4100}};

function organic(D,id){
  var C="clients/"+id,r=rng("org-"+id);
  Object.keys(D).forEach(function(k){if(k.indexOf(C+"/organic/")===0)delete D[k]});
  var posts=[];for(var i=1;i<=14;i++){var p=D[C+"/posts/p"+pad(i)];if(p)posts.push({id:"p"+pad(i),t:p.title,c:p.ctype,f:p.format,u:p.unit||""})}
  var pool=posts.map(function(p){return {t:p.t,c:p.c,pid:p.id,u:p.u}}).concat((EXTRA[id]||[]).map(function(x){return {t:x[0],c:x[1],u:x[2]||""}}));
  var trend={ig:.05+r()*.3,fb:-.22+r()*.2,li:.1+r()*.35,tt:-.05+r()*.4};
  Object.keys(NET).filter(function(n){return FOLL[id]&&FOLL[id][n]!=null}).forEach(function(net){var N=NET[net],F=FOLL[id][net],fm=Object.keys(N.fmt),rr=rng("org-"+id+net);
    var order=pool.slice().sort(function(){return rr()-.5}).slice(0,N.n);
    order.forEach(function(it,j){
      var age=Math.round(2+j*(86/N.n)+rr()*2),t=ago(age),d=new Date(t);
      var tema=TEMA[it.c]||"Educativo";
      var f=net==="ig"?(it.c==="educativo"?(rr()<.7?"Carrusel":"Reel"):it.c==="entretenido"?(rr()<.6?"Reel":"Carrusel"):fm[Math.floor(rr()*fm.length)]):
            net==="li"?(it.c==="educativo"?(rr()<.6?"Documento (PDF)":"Texto con imagen"):it.c==="convincente"?(rr()<.5?"Enlace":"Texto con imagen"):fm[Math.floor(rr()*fm.length)]):fm[Math.floor(rr()*fm.length)];
      var cp=it.c==="convincente"&&rr()<.7?COPY[3]:it.c==="educativo"&&rr()<.6?COPY[1]:it.c==="inspiracional"&&rr()<.6?COPY[2]:COPY[Math.floor(rr()*3)];
      var sl=N.slots[Math.floor(rr()*N.slots.length)];var hh=+sl[0].split(":")[0],mm=+sl[0].split(":")[1];d.setHours(hh,mm,0,0);
      var wd=d.getDay(),tf=1+trend[net]*(1-age/90);
      var noise=.82+rr()*.36;
      var reach=Math.round(F*N.reach*N.fmt[f][1]*(.85+rr()*.3)*sl[1]*WD[wd]*tf);
      var er=N.er*N.fmt[f][0]*TEMA_M[net][tema]*cp[1]*sl[1]*WD[wd]*noise*tf;
      var inter=Math.max(3,Math.round(reach*er));
      var wq=cp[0]==="Pregunta al final"?.16:.06,ws=(f==="Carrusel"||f==="Documento (PDF)"||tema==="Educativo")?.24:.07,wsh=tema==="Entretenimiento"?.14:.06;
      var likes=Math.round(inter*(1-wq-ws-wsh)),com=Math.round(inter*wq),sav=Math.round(inter*ws),sh=Math.max(0,inter-likes-com-sav);
      var m={reach:reach,views:Math.round(reach*(1.3+rr()*.5)),impressions:Math.round(reach*(1.25+rr()*.4)),likes:likes,comments:com,saves:sav,shares:sh,clicks:Math.round(reach*(f==="Enlace"?.018:.006)),follows:Math.round(inter*.03)};
      D[C+"/organic/"+net+"_s"+pad(j)]={net:net,kind:"post",date:ymd(d.getTime()),hour:sl[0],wd:wd,type:f,tema:tema,copy:cp[0],text:it.t,postId:it.pid||null,unit:it.u||"",syncedAt:ago(.2),m:m};
    });
    var nf=Math.round(F*(.03+Math.max(0,trend[net])*.06)),lost=Math.round(nf*(.15+rr()*.2));
    D[C+"/organic/sum_"+net]={net:net,kind:"summary",syncedAt:ago(.2),text:net==="ig"?id.replace("-",""):"",m:{followers:F,newF30:nf,lostF30:lost,media:N.n}};
  });
}

/* ---------- LinkedIn personal ---------- */
var LI={"cafe-volcan":[{st:"connected",d:22},{st:"invited",d:2}],"clinica-aurora":[{st:"none"}],"zero-risk":[{st:"invited",d:3},{st:"none"}],"brandloop":[{st:"connected",d:48},{st:"none"}]};
function people(D,id){var C="clients/"+id,r=rng("li-"+id);(LI[id]||[]).forEach(function(x,k){var P=D[C+"/people/per"+(k+1)];if(!P)return;
  if(x.st==="connected"){P.li={status:"connected",at:ago(x.d),exp:ago(x.d)+60*DAY,by:"La persona, con su propia cuenta",posts30:Math.round(3+r()*4),
    stats:{impr:Math.round(4200+r()*9000),reach:Math.round(2600+r()*5000),react:Math.round(120+r()*260),com:Math.round(14+r()*40),reshare:Math.round(6+r()*18),fol:Math.round(18+r()*60),pv:Math.round(90+r()*240)}}}
  else if(x.st==="invited")P.li={status:"invited",sent:ago(x.d)};
  else P.li={status:"none"}})}

window.BL_DEMO_SEED=async function(){var D=await s();
  BRANDS.forEach(function(id){var C="clients/"+id;if(!D[C])return;
    var r=rng("mir-"+id),skip=0;
    for(var i=1;i<=14;i++){var k=C+"/posts/p"+pad(i),p=D[k];if(!p)continue;
      var f=String(p.format||"");if(!/carrusel|estático/i.test(f)){delete p.atencion;continue}
      if(skip<1&&(p.status==="draft"||p.status==="changes"||i>=12)){delete p.atencion;skip++;continue}
      p.atencion=mirada(r,1+Math.round(r()*9),r()<.38)}
    organic(D,id);people(D,id)});
  return D};
window.BL_DEMO_V=(window.BL_DEMO_V||"0")+"-social4";
})();
