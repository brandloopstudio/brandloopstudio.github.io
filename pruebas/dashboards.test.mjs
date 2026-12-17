// Prueba de los dashboards propios de «Escucha social» y «¿Dónde mira la gente?»: arma cada vista con datos inventados de una
// marca de prueba (como admin y como cliente) y revisa que no salga texto roto ni HTML sin escapar.
// Correr:  node --test pruebas/dashboards.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const a=readFileSync(new URL("../app/index.html",import.meta.url),"utf8");
const s=[a.indexOf("/* ---------- Social listening (función bl-escucha"),a.indexOf("/* ---------- Escucha social (función bl-escucha")].find(i=>i>=0)??-1,e=a.indexOf("/* lo que lee Sofía cuando se le encarga algo");
const block=a.slice(s,e);
const soc=a.slice(a.indexOf("const SOC_ICO="),a.indexOf("\n",a.indexOf("const SOC_ICO=")));
const pre=`const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ic=n=>"<svg data-i='"+n+"'></svg>";const loopSvg=()=>"<svg/>";const emptyBox=(t,s)=>"<div class=empty><b>"+esc(t)+"</b>"+esc(s)+"</div>";
const fmtTs=t=>t?new Date(t).toLocaleDateString("es",{day:"numeric",month:"short"}):"";const ctryAct=()=>"all";const geoIso=x=>x;
let ADM=true;const ofAdm=()=>ADM;const miradaOk=()=>ADM;const ofSheet=()=>"";let RENDERS=0;const render=()=>{RENDERS++};
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\\s+/g," ").trim();
const mSafe=x=>String(x||"").replace(/[^A-Za-z0-9_.-]/g,"-");const dzOf=(p)=>p.design||{w:1080,h:1350,slides:["x"]};
const mirPost=async()=>({a:{foto:"data:a",mapa:{}},b:{foto:"data:b",mapa:{}}});const mirVistas=async(f)=>({original:f,calor:f+"c",foco:f+"f"});
const S={drafts:{},escuchaL:true,posts:[],ofTasks:[],cid:"prueba",view:"escucha"};
globalThis.document={addEventListener(){},querySelectorAll:()=>[],getElementById:()=>null};globalThis.innerWidth=1200;
`;
const code=pre+soc+"\n"+block+`
return {S,setAdm:v=>ADM=v,views:{viewEscucha,viewEscMen,viewEscComp,viewEscAlert,viewEscCom,viewEscInf,viewMirada,viewMirPz,viewMirAB,viewMirHist,viewMirRec},mirPts,renders:()=>RENDERS};`;
const M=new Function(code)();
const c={id:"prueba",name:"Marca Prueba",escucha:{}};
const day=n=>new Date(Date.parse("2026-12-13T00:00:00Z")-n*864e5).toISOString().slice(0,10);
const canales=["prensa","blog","facebook","instagram","linkedin","tiktok","youtube"],sent=["positivo","negativo","neutral","mixto"];
const men=[];for(let i=0;i<160;i++){const cn=canales[i%7];men.push({id:"m"+i,fecha:day(i%70),titulo:i%3?"Nota <b>"+i+"</b>":"",texto:"texto "+i,url:"https://x/"+i,medio:"Medio "+(i%5),paises:["GT"],canal:cn,origen:(cn==="facebook"||cn==="instagram")&&i%2?"propio":undefined,c:{sentimiento:sent[i%4],riesgo:i%17?"bajo":"alto",asunto:"Tema "+(i%6),emocion:"",resumen:"Resumen "+i,responder:i%5===0}})}
const riv=[{id:"r1",nombre:"Inmuebla",menciones:men.slice(0,40).map((m,i)=>({id:"x"+i,fecha:day(i%60),titulo:"t",url:"u",medio:"M"+(i%3),paises:[],sentimiento:sent[i%4]}))},{id:"r2",nombre:"Rentix",menciones:men.slice(0,15).map((m,i)=>({id:"y"+i,fecha:day(i*3),titulo:"t",url:"u",medio:"M",paises:[],sentimiento:"positivo"}))}];
M.S.escucha={menciones:men,competencia:riv,hasta:"2026-12-13",desde:"2026-06-13",alertas:[{id:"al-todo",nivel:"pico",pais:"",ventana:"2026-12-07 a 2026-12-13",menciones_ventana:22,por_dia_ventana:3.1,por_dia_base:1,pct_negativas:20,temas:["Tema 1"]}],cobertura:{prensa:{estado:"revisado"},facebook:{estado:"revisado",propia:true},x:{estado:"no_incluido",nota:"pago"}},hallazgos:[{titulo:"H",detalle:"d",evidencia:["m1"]}],recomendaciones:[{texto:"R",evidencia:["m2"]}],claves:["BEX"],semana_at:Date.now()};
M.S.ofTasks=[{id:"t1",agent:"sofia",out:"## La semana en una mirada\n\nEsta semana hubo muchas menciones de la marca en prensa y redes sociales del sector.",ua:Date.now(),st:"revisar"}];
const L=(a,b)=>({titular:"x",formato:"Feed 4:5",semaforo:[{rol:"logo",nombre:"Logo",estado:"mal",antes:2,despues:b?7:null},{rol:"titular",nombre:"Titular",estado:"regular",antes:14,despues:b?26:null},{rol:"cta",nombre:"Botón",estado:"bien",antes:11,despues:b?12:null}],orden:[{n:1,rol:a?"titular":"imagen",nombre:"Imagen"}],reparto:[{rol:"_resto",antes:50,despues:40}],problemas:[{texto:"Logo: 2 de cada 100",gravedad:"alta"},{texto:"La mirada llega primero a «Imagen» y después al titular.",gravedad:"media"}],consejos:["Pon el logo más grande.","Haz el titular más grande."],cambios:b?["Agrandamos el logo un 40%."]:[]});
M.S.posts=[{id:"p1",title:"Pieza <uno>",atencion:{at:Date.now()-9*864e5,rid:"r1",pz:"p1",lectura:L(true,true),a:{w:1080,h:1350,fx:[[100,200],[300,400]]},b:{w:1080,h:1350,fx:[[1,2]]}}},{id:"p2",title:"Pieza dos",design:{by:"atencion",rid:"r2",w:1080,h:1350,slides:["x"]},atencion:{at:Date.now(),rid:"r2",pz:"p2",lectura:L(false,false),a:{w:1080,h:1350,fx:[[5,5]]},b:null,hist:[{at:Date.now()-20*864e5,rid:"r0",pa:30,pb:null},{at:Date.now(),rid:"r2",pa:40,pb:null}]}},{id:"p3",title:"Sin medir"}];
const bad=[];
const chk=(n,h)=>{for(const w of ["undefined","NaN","[object","Infinity"])if(h.includes(w)){const i=h.indexOf(w);bad.push(n+": "+w+" … "+h.slice(Math.max(0,i-100),i+40))}if(h.includes("Nota <b>")||h.includes("Pieza <uno>"))bad.push(n+": html sin escapar")};
for(const adm of [true,false]){M.setAdm(adm);for(const [n,f] of Object.entries(M.views)){for(const v of ["diseno","calor","orden","foco"]){M.S.mirVista=v;M.S.mirAbV=v==="diseno"?"original":v;try{chk((adm?"adm ":"cli ")+n+" "+v,f(c))}catch(e){bad.push(n+" "+v+": "+e.stack.split("\n").slice(0,3).join(" | "))}}}}
await new Promise(r=>setTimeout(r,50));
M.setAdm(true);for(const [n,f] of Object.entries(M.views)){try{chk("after "+n,f(c))}catch(e){bad.push(n+": "+e.message)}}
M.S.escucha={menciones:[],competencia:[]};for(const n of ["viewEscucha","viewEscComp"]){try{chk("vacio "+n,M.views[n](c))}catch(e){bad.push("vacio "+n+": "+e.message)}}
M.S.escucha=null;try{chk("null",M.views.viewEscucha(c))}catch(e){bad.push("null: "+e.message)}
M.S.posts=[];for(const n of ["viewMirada","viewMirPz","viewMirAB","viewMirHist","viewMirRec"]){try{chk("sinpiezas "+n,M.views[n](c))}catch(e){bad.push("sinpiezas "+n+": "+e.message)}}
test("todas las vistas se arman sin texto roto, como admin y como cliente",()=>{assert.deepEqual(bad,[])});
test("puntaje de atención: promedio de lo que logra logo, titular y botón",()=>{assert.equal(M.mirPts(L(true,true),"a"),65);assert.equal(M.mirPts(L(true,true),"b"),100)});
M.S.posts=[{id:"p1",title:"Pieza <uno>",atencion:{at:Date.now(),rid:"rz",pz:"p1",lectura:L(true,true),a:{w:1080,h:1350,fx:[[1,2]]},b:{w:1080,h:1350,fx:[[1,2]]}}}];M.S.view="mirAB";M.S.mirAbV="calor";
M.views.viewMirAB(c);await new Promise(r=>setTimeout(r,50));const hh=M.views.viewMirAB(c);
test("la prueba A/B carga las imágenes del servidor y muestra el comparador",()=>{assert.ok(hh.includes('id="dx-cmp"'));assert.ok(hh.includes("data:ac"))});
M.S.escucha={menciones:[{id:"q",fecha:"2026-12-10",titulo:'<img src=x onerror=alert(1)>',url:"https://x",medio:"<i>m</i>",paises:[],canal:"prensa",c:{sentimiento:"positivo",asunto:'<script>x</script>',resumen:"r"}}],competencia:[],hasta:"2026-12-13"};
const h2=M.views.viewEscucha(c)+M.views.viewEscMen(c);test("el texto de las menciones sale escapado",()=>{assert.doesNotMatch(h2,/<img src=x|<script>x|<i>m<\/i>/)});

// Comentarios: dos borradores (comentario y mensaje directo), respondidos aparte y la lista se limpia a los N días.
const cm=(id,fecha,extra={})=>({id,fecha,titulo:"",texto:"pregunta "+id,url:"https://x/"+id,medio:"Tu cuenta",paises:["GT"],canal:"instagram",origen:"propio",c:{sentimiento:"neutral",riesgo:"bajo",asunto:"Precio",responder:true,...extra}});
M.S.escucha={menciones:[cm("a","2026-12-12",{duda:true,rc:"Te escribimos por mensaje.",rm:"¡Hola! ¿Cuántas casas tiene tu condominio?"}),cm("b","2026-12-10"),cm("viejo","2026-11-20",{rc:"x",rm:"y"})],competencia:[],hasta:"2026-12-13"};
M.S.escResp=null;M.S.escCmTab="pend";const hc1=M.views.viewEscCom(c);
test("cada comentario trae la respuesta para el comentario y la del mensaje directo",()=>{
  assert.match(hc1,/En el comentario/);assert.match(hc1,/Por mensaje directo/);assert.match(hc1,/Mejor para dudas/);
  assert.match(hc1,/¿Cuántas casas tiene tu condominio\?/);assert.match(hc1,/salen en la próxima búsqueda/);
  assert.match(hc1,/2 comentarios esperan respuesta/);assert.doesNotMatch(hc1,/pregunta viejo/);assert.match(hc1,/1 comentario ya salió de la lista por tener más de 14 días/)});
M.S.escResp={ok:{a:Date.now()},dias:30};const hc2=M.views.viewEscCom(c);M.S.escCmTab="done";const hc3=M.views.viewEscCom(c);M.S.escCmTab="pend";
test("los respondidos pasan a su propia lista y el plazo de la lista se puede cambiar",()=>{
  assert.match(hc2,/2 comentarios esperan respuesta/);assert.match(hc2,/pregunta viejo/);assert.doesNotMatch(hc2,/pregunta a»/);
  assert.match(hc3,/pregunta a»/);assert.match(hc3,/Respondido/);assert.doesNotMatch(hc3,/pregunta b»/)});
M.S.escucha={menciones:[cm("s","2026-12-12",{rc:"Hola",rm:"Hola",auto:{at:1,ok:true}}),cm("e","2026-12-12",{rc:"Hola",auto:{at:1,ok:false,error:"sin permiso"}})],competencia:[],hasta:"2026-12-13"};
M.S.escResp={ok:{},dias:14,auto:true};M.S.escCmTab="done";const ha=M.views.viewEscCom(c);M.S.escCmTab="pend";const hb=M.views.viewEscCom(c);
test("los que se respondieron solos pasan a Respondidos y los que fallaron lo dicen",()=>{
  assert.match(ha,/Se respondió solo en el comentario/);assert.match(ha,/pregunta s»/);assert.doesNotMatch(ha,/pregunta e»/);
  assert.match(hb,/No se pudo responder solo/);assert.match(hb,/data-escauto checked/);assert.match(hb,/1 comentario espera respuesta/)});
