/* Vistas rediseñadas (presentaciones) para la versión de prueba. Reemplazan funciones view* de index.html.
   "Documentos con la marca" (case "docs"): presentaciones hechas con plantilla.
   - Una plantilla (diseño) + los textos de cada marca. Cambiar de marca cambia colores, letras y logo; cambiar textos no toca el diseño.
   - Cada lámina se describe una sola vez como una lista de piezas (texto, rectángulo, círculo, línea, imagen, dona) en un lienzo de 1280×720.
     Con esa misma lista se dibuja el visor, el HTML, el PDF y el PowerPoint, para que los tres archivos se vean igual.
   - PowerPoint: pptxgenjs (MIT) copiado en vistas/vendor/pptxgen.bundle.js; se carga solo al pedir el archivo. */
(function(){
"use strict";
const W=1280,H=720;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const P_=(v,t)=>+(v/t*100).toFixed(3)+"%";
const CQ=v=>+(v/W*100).toFixed(3)+"cqw";
const PPTX_SRC="vistas/vendor/pptxgen.bundle.js";

/* ---------- color ---------- */
const hx=h=>{h=String(h||"").trim();if(/^#[0-9a-f]{3}$/i.test(h))h="#"+h.slice(1).split("").map(x=>x+x).join("");return /^#[0-9a-f]{6}$/i.test(h)?h.toUpperCase():null};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lu=h=>{const [r,g,b]=rgb(h);return .2126*r+.7152*g+.0722*b};
const mix=(a,b,t)=>{const A=rgb(a),B=rgb(b);return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("").toUpperCase()};
const rgba=(h,a)=>{const [r,g,b]=rgb(h);return `rgba(${r},${g},${b},${a})`};
const on=h=>lu(h)>165?"#16110D":"#FFFFFF";
function theme(c){
  const pal=[...new Set((c.palette||[]).map(p=>hx(p&&p.hex)).filter(Boolean))];
  const P=pal[0]||hx(c.color)||"#F26A0A";
  const byL=pal.slice().sort((a,b)=>lu(a)-lu(b));
  const D=byL[0]&&lu(byL[0])<75?byL[0]:mix(P,"#000000",.86);
  const L=byL.length&&lu(byL[byL.length-1])>212?byL[byL.length-1]:mix(P,"#FFFFFF",.94);
  const A=pal.find(h=>h!==P&&h!==D&&h!==L)||mix(P,"#FFFFFF",.42);
  const f=s=>s&&/^[A-Za-z0-9 ]{2,40}$/.test(s)?s:null;
  return {P,D,L,A,W:"#FFFFFF",mu:mix(D,L,.42),muD:mix(L,D,.3),ln:mix(D,L,.87),lnD:mix(L,D,.83),cardD:mix(D,L,.07),onP:on(P),
    fd:f(c.fonts&&c.fonts.display)||"Sora",fb:f(c.fonts&&c.fonts.body)||"Inter",ser:[P,A,mix(D,L,.28),mix(P,L,.5),mix(A,D,.3),mix(D,L,.62)]};
}
const fontsURL=T=>{const fam=[...new Set([T.fd,T.fb])].map(n=>"family="+n.trim().replace(/ /g,"+")+":wght@400;500;600;700;800").join("&");return "https://fonts.googleapis.com/css2?"+fam+"&display=swap"};

/* ---------- textos de la plantilla "Plan de marketing" ---------- */
const MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MC=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const cap=s=>String(s||"").charAt(0).toUpperCase()+String(s||"").slice(1);
const nf=n=>Math.round(Number(n)||0).toLocaleString("en-US");
const curOf=(c,C)=>C&&C.cur?C.cur:(c.id==="brandloop"?"USD":((S.finance&&S.finance.currency)||"GTQ"));
const mon=(n,cur)=>(cur==="USD"?"$":"Q ")+nf(n);
const short=(n,cur)=>{const s=cur==="USD"?"$":"Q ";n=Number(n)||0;return n>=1e6?s+(Math.round(n/1e5)/10)+"M":n>=1e4?s+Math.round(n/1e3)+"K":s+nf(n)};
const SLIDE_N=["Portada","Dónde estamos","Mercado","Metas","Estrategia","Recorrido del cliente","Calendario","Presupuesto","Cómo medimos","Próximos 90 días","Cierre"];

function gen(c,src){
  const now=new Date(),y=now.getMonth()>=8?now.getFullYear()+1:now.getFullYear();
  const fin=src.finance||S.finance||{},cs=src.compsum||{},fu=src.funnel||{},ct=src.contact||{};
  const cur=c.id==="brandloop"?"USD":(fin.currency||"GTQ");
  const prods=((c.products&&c.products.length?c.products:(c.tools||[]).map(t=>t&&t.name))||[]).filter(Boolean);
  const topics=(c.topics||[]).filter(Boolean);
  const cust=Number(fin.customers)||0,rev=Number(fin.revenue||fin.gross)||0,goal=Number(fin.goal)||0,tk=Number(fin.ticket)||0,mk=Number(fin.mktPct)||8;
  const growth=rev&&goal>rev?Math.round((goal/rev-1)*100):30;
  const annual=Math.round((rev?rev*mk/100*12:(cur==="USD"?60000:180000))/100)*100;
  const al=fin.alloc||{ads:40,content:25,events:15,assoc:5,tools:10,other:5};
  const lab={ads:"Pauta digital",content:"Contenido y producción",events:"Eventos y ferias",assoc:"Asociaciones y gremios",tools:"Herramientas",other:"Reserva para pruebas"};
  const tot=Object.values(al).reduce((a,v)=>a+(Number(v)||0),0)||1;
  const parts=Object.entries(al).filter(([,v])=>Number(v)>0).map(([k,v])=>({l:lab[k]||cap(k),v:Math.round(annual*Number(v)/tot)})).sort((a,b)=>b.v-a.v).slice(0,6);
  const top=parts[0]||{l:"Pauta digital",v:annual*.4};const share=Math.round(top.v/annual*10);
  const ctry=c.country||"su país",others=(c.countries||[]).filter(x=>x!==c.country),ex=(c.explore||[]).filter(x=>!others.includes(x));
  const rings=[{n:ctry,d:"Donde ya vendemos. Defender y crecer con los clientes de hoy."},
    {n:others[0]||"Toda "+ctry,d:others.length?"Seguir creciendo en "+others.join(", ")+".":"Llegar a más ciudades con pedidos en línea."},
    {n:ex[0]||"Empresas",d:ex.length?"Explorar "+ex.slice(0,3).join(", ")+" con contenido y alianzas.":"Ofrecer "+(prods[2]||prods[0]||"el servicio")+" a empresas por volumen."},
    {n:"En línea",d:"Que nos encuentren en Google y en los asistentes de IA."}];
  const jr=(fu.journey||[]).slice(0,5);const vals=["1,000","220","80","30","12"];
  const steps=(jr.length>=4?jr:[{label:"Nos ven",desc:"Reels, anuncios y recomendaciones"},{label:"Preguntan",desc:"Escriben por WhatsApp o redes"},{label:"Compran",desc:"En línea o en tienda"},{label:"Vuelven",desc:"Compran otra vez y recomiendan"}]).map((s,i)=>({v:vals[i],t:s.label,d:s.desc}));
  const ev=(S.events||[])[0];
  return {v:1,tpl:"plan",title:"Plan de marketing",year:String(y),cur,
    cover:{h:"Plan de marketing *"+y+"*",sub:"Cómo "+c.name+" va a crecer en "+y+": a quién le hablamos, qué vamos a hacer y cuánto vamos a invertir.",date:cap(MES[now.getMonth()])+" "+now.getFullYear(),
      chartT:"Clientes por mes",chart:[30,32,31,35,37,36,40,44,47,51,56,62],kpi:[{v:cust?nf(cust):"—",l:"clientes"},{v:tk?short(tk,cur):"—",l:"ticket promedio"},{v:"+"+growth+"%",l:"meta de ventas"}],chip:{v:"+"+growth+"%",l:"más ventas en "+y}},
    diag:{h:c.name+" ya tiene *una base sólida*; ahora toca crecer con método.",
      stats:[{v:cust?nf(cust):"—",l:"clientes activos hoy"},{v:rev?short(rev,cur):"—",l:"de ventas al mes"},{v:String((S.comps||[]).length||"—"),l:"competidores que seguimos de cerca"}],
      proT:"Lo que tenemos a favor",pro:(cs.win||c.dos||[]).slice(0,3),conT:"Lo que nos frena",con:(cs.threats||[]).slice(0,3).concat(["Pocas personas nos buscan por nombre"]).slice(0,3)},
    market:{h:"Crecemos en *círculos*: primero cerca, después lejos.",rings},
    goals:{h:"Cuatro metas para "+y+", *todas medibles*.",items:[
      {v:"+"+growth+"%",l:"más ventas",d:"De "+short(rev,cur)+" a "+short(goal||rev*1.3,cur)+" al mes.",from:"Hoy "+short(rev,cur),to:"Meta "+short(goal||rev*1.3,cur),p:rev&&goal?rev/goal:.7},
      {v:cust?nf(Math.round(cust*1.35)):"+35%",l:"clientes activos",d:"Un tercio más que hoy, sin bajar precios.",from:"Hoy "+(cust?nf(cust):"—"),to:"Meta "+(cust?nf(Math.round(cust*1.35)):"+35%"),p:.74},
      {v:"2×",l:"mensajes por WhatsApp",d:"Más conversaciones que terminan en venta.",from:"Hoy 1×",to:"Meta 2×",p:.5},
      {v:"30%",l:"clientes que repiten",d:"Que vuelvan a comprar en menos de 90 días.",from:"Hoy 18%",to:"Meta 30%",p:.6}]},
    strat:{h:"Una idea en el centro y *cuatro frentes* de trabajo.",core:c.tagline||c.name,pillars:[
      {t:"Atraer",d:"Contenido sobre "+(topics[0]||"lo que hacemos")+" y "+(topics[1]||"nuestra historia")+"."},
      {t:"Convencer",d:"Casos reales y respuestas rápidas por WhatsApp."},
      {t:"Cerrar",d:"Ofertas claras de "+(prods[0]||"nuestro producto principal")+"."},
      {t:"Fidelizar",d:"Que cada cliente vuelva y nos recomiende."}]},
    funnel:{h:"Así llega un cliente a "+c.name+", *paso a paso*.",steps},
    cal:{h:"El año en *seis campañas*, una detrás de otra.",rows:[
      {t:"Arranque "+y,d:"Ofertas de enero",s:1,e:2,p:0},
      {t:prods[0]||"Producto estrella",d:"Casos reales",s:3,e:5,p:1},
      {t:ev&&ev.name?String(ev.name).slice(0,28):"Feria del sector",d:"Stand en vivo",s:5,e:6,p:2},
      {t:prods[1]||"Segunda línea",d:"Pauta y alianzas",s:7,e:9,p:3},
      {t:"Temporada alta",d:"Regalos y cierre",s:10,e:12,p:4},
      {t:"Contenido siempre activo",d:"Redes y blog cada semana",s:1,e:12,p:5}]},
    budget:{h:"Invertimos *"+mon(annual,cur)+"* en "+y+"; "+share+" de cada 10 van a "+top.l.toLowerCase()+".",per:"al año",parts},
    kpis:{h:"Así sabremos si vamos bien: *cuatro números* cada mes.",items:[
      {v:"2×",l:"mensajes por WhatsApp",how:"Se cuentan en el WhatsApp de la marca.",q:[.3,.5,.75,1]},
      {v:fin.cac?mon(Math.round(fin.cac*.85),cur):"−15%",l:"costo por cliente",how:"Pauta del mes dividida entre clientes nuevos.",q:[1,.9,.8,.7]},
      {v:cust?nf(Math.round(cust*.35)):"+35%",l:"clientes nuevos",how:"Suma del año, en el sistema de ventas.",q:[.25,.5,.75,1]},
      {v:"30%",l:"clientes que repiten",how:"Compras repetidas en 90 días.",q:[.4,.6,.8,1]}]},
    next:{h:"Lo que hacemos en los *próximos 90 días*.",steps:[
      {w:"Mes 1",t:"Aprobar presupuesto",d:"Montos por canal y por mes, firmados por gerencia."},
      {w:"Mes 2",t:"Lanzar la primera campaña",d:(prods[0]||"Producto estrella")+" con fotos reales y pauta de mensajes."},
      {w:"Mes 3",t:"Revisar números",d:"Ajustar lo que no funcione con los datos del primer trimestre."}]},
    close:{h:(c.tagline?c.tagline.replace(/(\S+)$/,"*$1*"):"Gracias por *su confianza*."),sub:"Gracias. Revisemos juntos el plan y ajustemos lo que haga falta.",contact:[ct.email,ct.whatsapp?"WhatsApp "+ct.whatsapp:""].filter(Boolean).join("  ·  ")||c.website||c.name}};
}

/* ---------- láminas como lista de piezas (lienzo 1280×720) ---------- */
const Rr=(x,y,w,h,o)=>Object.assign({t:"rect",x,y,w,h},o);
const Ov=(x,y,w,h,o)=>Object.assign({t:"ell",x,y,w,h},o);
const Ln=(x1,y1,x2,y2,o)=>Object.assign({t:"line",x1,y1,x2,y2},o);
const Tx=(k,txt,x,y,w,h,s,o)=>Object.assign({t:"text",k,txt:String(txt==null?"":txt),x,y,w,h,s},o);
const Im=(src,x,y,w,h,o)=>Object.assign({t:"img",src,x,y,w,h},o);
const A_=a=>Array.isArray(a)?a:[];

function scenes(c,C,T){
  /* ronda 3: lenguaje de consultora. Fondos lisos, reglas finas, esquinas casi rectas, una sola cifra de acento por bloque. */
  const cur=curOf(c,C);const out=[];const W_=T.W,rule=mix(T.D,W_,.86),mu=T.mu,deck=`${C.title||"Presentación"} ${C.year||""}`.trim();
  const tag=(n,dk)=>Tx(null,"*"+String(n+1).padStart(2,"0")+"*   "+SLIDE_N[n],72,46,700,24,15,{c:dk?T.muD:mu,acc:dk?T.A:T.P,b:1,ls:.6});
  const hd=(k,txt,dk,w)=>Tx(k,txt,72,86,w||1000,120,40,{c:dk?T.L:T.D,acc:dk?T.A:T.P,b:1,f:"d",lh:1.14,ls:-.9});
  const foot=(n,dk)=>[Ln(72,662,1208,662,{c:dk?T.lnD:rule,lw:1}),Tx(null,String(n+1).padStart(2,"0")+"     "+deck,72,676,640,22,14,{c:dk?T.muD:mu}),Im(dk?"logoDark":"logo",1068,672,140,26,{al:"r"})];
  // 1 · portada
  {const k=C.cover||{},els=[Im("logoDark",72,62,200,44,{al:"l"}),Rr(72,186,56,4,{fill:T.A}),
    Tx("cover.h",k.h,72,212,660,250,78,{c:T.L,acc:T.A,b:1,f:"d",lh:1.02,ls:-2.4}),
    Tx("cover.sub",k.sub,72,476,600,96,21,{c:T.muD,lh:1.45}),
    Ln(72,606,720,606,{c:T.lnD,lw:1}),Tx("cover.date",k.date,72,620,420,26,16,{c:T.muD,b:1,ls:.3}),
    Ln(800,186,800,636,{c:T.lnD,lw:1}),Tx("cover.chartT",k.chartT,848,184,360,24,15,{c:T.muD,b:1})];
   const ch=A_(k.chart).slice(0,12),mx=Math.max(1,...ch.map(Number));ch.forEach((v,i)=>{const h=Math.max(6,Math.round((Number(v)||0)/mx*120));els.push(Rr(848+i*30,350-h,22,h,{fill:i>=9?T.P:mix(T.P,T.D,.62),g:"y"}))});
   els.push(Ln(848,351,1208,351,{c:T.lnD,lw:1}));
   const ch2=k.chip||{};els.push(Tx("cover.chip.v",ch2.v,848,364,130,40,30,{c:T.A,b:1,f:"d",ls:-.8,va:"m"}),Tx("cover.chip.l",ch2.l,986,364,222,40,15,{c:T.muD,va:"m",lh:1.25}));
   A_(k.kpi).slice(0,3).forEach((q,i)=>{const y=436+i*68;els.push(Ln(848,y,1208,y,{c:T.lnD,lw:1}),Tx("cover.kpi."+i+".v",q.v,848,y+12,150,44,32,{c:T.L,b:1,f:"d",ls:-.8,va:"m"}),Tx("cover.kpi."+i+".l",q.l,1004,y+12,204,44,15,{c:T.muD,va:"m",lh:1.3}))});
   out.push({id:"cover",dark:1,els})}
  // 2 · dónde estamos
  {const k=C.diag||{},els=[tag(1),hd("diag.h",k.h),...foot(1)];
   A_(k.stats).slice(0,3).forEach((q,i)=>{const x=72+i*384;els.push(Rr(x,236,352,2,{fill:T.D}),Tx("diag.stats."+i+".v",q.v,x,254,352,70,58,{c:T.P,b:1,f:"d",ls:-1.6}),Tx("diag.stats."+i+".l",q.l,x,330,330,52,17,{c:mu,lh:1.35}))});
   [["pro","proT",T.P],["con","conT",T.D]].forEach(([a,t,dot],j)=>{const x=72+j*584,y=416;els.push(Tx("diag."+t,k[t],x,y,552,30,20,{c:T.D,b:1,f:"d"}),Rr(x,y+40,552,1,{fill:T.D}));
     A_(k[a]).slice(0,3).forEach((s,i)=>{const yy=y+41+i*60;els.push(Rr(x,yy+29,12,2,{fill:dot}),Tx("diag."+a+"."+i,s,x+28,yy+6,524,48,17,{c:T.D,lh:1.3,va:"m"}),Rr(x,yy+59,552,1,{fill:rule}))})});
   out.push({id:"diag",els})}
  // 3 · mercado (el centro es donde ya estamos; cada anillo es un paso más lejos)
  {const k=C.market||{},els=[tag(2),hd("market.h",k.h,0,620),...foot(2)];const R=A_(k.rings).slice(0,4),n=R.length;const cx=940,cy=418,rad=[62,120,180,236];
   const fills=[T.P,mix(T.P,W_,.7),mix(T.P,W_,.84),mix(T.P,W_,.93)];
   for(let i=n-1;i>=0;i--)els.push(Ov(cx-rad[i],cy-rad[i],rad[i]*2,rad[i]*2,{fill:fills[i],line:W_,lw:2,g:"p"}));
   R.forEach((q,i)=>{if(i)els.push(Tx(null,q.n,cx-130,cy-rad[i]+12,260,26,16,{c:T.D,b:1,f:"d",al:"c"}));else els.push(Tx(null,q.n,cx-58,cy-18,116,36,15,{c:T.onP,b:1,f:"d",al:"c",va:"m"}))});
   R.forEach((q,i)=>{const y=236+i*102;els.push(Rr(72,y,560,1,{fill:i?rule:T.D}),Tx(null,"0"+(i+1),72,y+16,40,26,15,{c:T.P,b:1}),Tx("market.rings."+i+".n",q.n,120,y+12,512,30,21,{c:T.D,b:1,f:"d"}),Tx("market.rings."+i+".d",q.d,120,y+46,512,48,16,{c:mu,lh:1.35}))});
   out.push({id:"market",els})}
  // 4 · metas
  {const k=C.goals||{},els=[tag(3),hd("goals.h",k.h),...foot(3)];
   A_(k.items).slice(0,4).forEach((q,i)=>{const x=72+i*289,y=236,w=265;const p=Math.max(.04,Math.min(1,Number(q.p)||0));
     els.push(Rr(x,y,w,2,{fill:T.D}),Tx("goals.items."+i+".v",q.v,x,y+20,w,70,60,{c:T.P,b:1,f:"d",ls:-2}),
       Tx("goals.items."+i+".l",q.l,x,y+98,w,60,21,{c:T.D,b:1,f:"d",lh:1.22}),Tx("goals.items."+i+".d",q.d,x,y+162,w-12,110,16,{c:mu,lh:1.45}),
       Rr(x,y+312,w,4,{fill:rule}),Rr(x,y+312,Math.round(w*p),4,{fill:T.P,g:"x"}),
       Tx("goals.items."+i+".from",q.from,x,y+328,w/2,24,15,{c:mu}),Tx("goals.items."+i+".to",q.to,x+w/2,y+328,w/2,24,15,{c:T.D,b:1,al:"r"}))});
   out.push({id:"goals",els})}
  // 5 · estrategia
  {const k=C.strat||{},els=[tag(4),hd("strat.h",k.h),...foot(4)];
   els.push(Rr(72,226,1136,128,{fill:T.D,r:4}),Rr(72,226,6,128,{fill:T.P}),Tx(null,"La idea central",108,248,400,22,15,{c:T.muD,b:1}),Tx("strat.core",k.core,108,276,1060,52,36,{c:T.L,b:1,f:"d",ls:-.8,va:"m"}));
   A_(k.pillars).slice(0,4).forEach((q,i)=>{const x=72+i*289,y=400,w=265;els.push(Rr(x,y,w,2,{fill:T.D}),Tx(null,"0"+(i+1),x,y+20,60,24,16,{c:T.P,b:1}),
     Tx("strat.pillars."+i+".t",q.t,x,y+56,w,62,25,{c:T.D,b:1,f:"d",lh:1.18}),Tx("strat.pillars."+i+".d",q.d,x,y+128,w-8,110,17,{c:mu,lh:1.45}))});
   out.push({id:"strat",els})}
  // 6 · recorrido del cliente
  {const k=C.funnel||{},els=[tag(5),hd("funnel.h",k.h),...foot(5)];const st=A_(k.steps).slice(0,5),n=st.length||1,gap=16,w=(1136-gap*(n-1))/n;const hs=[220,176,136,100,70];
   st.forEach((q,i)=>{const x=72+i*(w+gap),h=hs[Math.round(i*4/Math.max(1,n-1))]||70,base=478;
     els.push(Rr(x,base-h,w,h,{fill:i===0?T.D:mix(T.P,W_,Math.min(.8,(i-1)*.2)),g:"y"}),Tx("funnel.steps."+i+".v",q.v,x,base-h-52,w,46,36,{c:T.D,b:1,f:"d",ls:-1}),
       Tx("funnel.steps."+i+".t",q.t,x,498,w,30,21,{c:T.D,b:1,f:"d"}),Tx("funnel.steps."+i+".d",q.d,x,532,w-8,90,16,{c:mu,lh:1.4}))});
   els.push(Rr(72,478,1136,1,{fill:T.D}));
   out.push({id:"funnel",els})}
  // 7 · calendario
  {const k=C.cal||{},els=[tag(6),hd("cal.h",k.h),...foot(6)];const x0=344,gw=864,mw=gw/12,top=212;
   for(let q=0;q<4;q++)if(q%2===0)els.push(Rr(x0+q*3*mw,top,3*mw,428,{fill:mix(T.D,W_,.965)}));
   MC.forEach((m,i)=>els.push(Tx(null,m,x0+i*mw,top+8,mw,22,14,{c:mu,b:1,al:"c"})));
   els.push(Rr(72,top+38,1136,1,{fill:T.D}));
   A_(k.rows).slice(0,6).forEach((q,i)=>{const y=top+48+i*62,s=Math.max(1,Math.min(12,Number(q.s)||1)),e=Math.max(s,Math.min(12,Number(q.e)||s)),col=T.ser[(Number(q.p)||i)%6];const bx=x0+(s-1)*mw+4,bw=(e-s+1)*mw-8;
     els.push(Tx("cal.rows."+i+".t",q.t,72,y+4,256,46,17,{c:T.D,b:1,f:"d",lh:1.18,va:"m"}),Rr(bx,y+10,bw,34,{fill:col,r:3,g:"x"}),Tx("cal.rows."+i+".d",q.d,bx+12,y+10,Math.max(40,bw-20),34,bw<200?12.5:14,{c:on(col),b:1,va:"m",lh:1.08}),Rr(72,y+56,1136,1,{fill:rule}))});
   out.push({id:"cal",els})}
  // 8 · presupuesto
  {const k=C.budget||{},els=[tag(7),hd("budget.h",k.h),...foot(7)];const ps=A_(k.parts).slice(0,6);const tot=ps.reduce((a,p)=>a+(Number(p.v)||0),0)||1,mx=Math.max(1,...ps.map(p=>Number(p.v)||0));
   els.push({t:"donut",x:92,y:222,w:392,h:392,hole:.7,data:ps.map((p,i)=>({l:p.l,v:Number(p.v)||0,c:T.ser[i]}))},
     Tx(null,mon(tot,cur),128,372,320,54,42,{c:T.D,b:1,f:"d",al:"c",ls:-1.2}),Tx("budget.per",k.per,128,428,320,26,17,{c:mu,al:"c"}));
   els.push(Tx(null,"Destino",580,224,330,22,14,{c:mu,b:1}),Tx(null,"Monto",940,224,170,22,14,{c:mu,b:1,al:"r"}),Tx(null,"Parte",1120,224,88,22,14,{c:mu,b:1,al:"r"}),Rr(580,254,628,1,{fill:T.D}));
   ps.forEach((p,i)=>{const y=262+i*62;els.push(Rr(580,y+14,12,12,{fill:T.ser[i]}),Tx("budget.parts."+i+".l",p.l,604,y+4,330,32,18,{c:T.D,b:1}),
     Tx(null,mon(p.v,cur),940,y+4,170,32,18,{c:T.D,b:1,al:"r"}),Tx(null,Math.round((Number(p.v)||0)/tot*100)+"%",1120,y+4,88,32,17,{c:mu,al:"r"}),
     Rr(604,y+42,604,3,{fill:mix(T.D,W_,.93)}),Rr(604,y+42,Math.round(604*(Number(p.v)||0)/mx),3,{fill:T.ser[i],g:"x"}),Rr(580,y+61,628,1,{fill:rule}))});
   out.push({id:"budget",els})}
  // 9 · cómo medimos
  {const k=C.kpis||{},els=[tag(8),hd("kpis.h",k.h),...foot(8)];
   A_(k.items).slice(0,4).forEach((q,i)=>{const x=72+i*289,y=236,w=265;const qs=A_(q.q).slice(0,4),bw=(w-36)/4;
     els.push(Rr(x,y,w,2,{fill:T.D}),Tx("kpis.items."+i+".v",q.v,x,y+20,w,64,54,{c:T.P,b:1,f:"d",ls:-1.6}),
       Tx("kpis.items."+i+".l",q.l,x,y+92,w,56,21,{c:T.D,b:1,f:"d",lh:1.22}));
     qs.forEach((v,j)=>{const h=Math.max(8,Math.round(96*Math.max(0,Math.min(1,Number(v)||0))));els.push(Rr(x+j*(bw+12),y+262-h,bw,h,{fill:j===qs.length-1?T.P:mix(T.P,W_,.66),g:"y"}))});
     els.push(Rr(x,y+263,w,1,{fill:T.D}),...[0,1,2,3].map(j=>Tx(null,"T"+(j+1),x+j*(bw+12),y+270,bw,20,13,{c:mu,al:"c"})),Tx("kpis.items."+i+".how",q.how,x,y+300,w-6,80,15,{c:mu,lh:1.42}))});
   out.push({id:"kpis",els})}
  // 10 · próximos 90 días
  {const k=C.next||{},els=[tag(9),hd("next.h",k.h),...foot(9)];const L0=372;
   els.push(Rr(72,L0,1136,2,{fill:rule}));
   A_(k.steps).slice(0,3).forEach((q,i)=>{const x=72+i*384;
     els.push(Rr(x,L0,360,2,{fill:i===0?T.P:T.D,g:"x"}),Rr(x,L0-7,16,16,{fill:i===0?T.P:T.D}),Tx("next.steps."+i+".w",q.w,x,L0-56,320,30,20,{c:i===0?T.P:T.D,b:1}),
       Tx("next.steps."+i+".t",q.t,x,L0+38,340,70,28,{c:T.D,b:1,f:"d",lh:1.18}),Tx("next.steps."+i+".d",q.d,x,L0+112,330,120,18,{c:mu,lh:1.5}))});
   out.push({id:"next",els})}
  // 11 · cierre
  {const k=C.close||{},els=[Im("logoDark",72,62,200,44,{al:"l"}),Rr(72,186,56,4,{fill:T.A}),
    Tx("close.h",k.h,72,212,940,250,68,{c:T.L,acc:T.A,b:1,f:"d",lh:1.06,ls:-2}),
    Tx("close.sub",k.sub,72,470,720,70,22,{c:T.muD,lh:1.45}),
    Ln(72,590,1208,590,{c:T.lnD,lw:1}),Tx("close.contact",k.contact,72,608,860,32,21,{c:T.L,b:1})];
   out.push({id:"close",dark:1,els})}
  return out;
}

/* ---------- línea gráfica «Tecnológica» (Lu, 22 dic) ----------
   Formato básico para cualquier marca: fondo oscuro con la cuadrícula fina de una pantalla, un brillo del color de la marca,
   textos que suben y se enfocan al entrar. Usa las mismas láminas y los mismos textos; solo cambia cómo se ven.
   Lo que era claro pasa a oscuro con los colores de la marca, así el HTML, el PDF y el PowerPoint siguen iguales entre sí. */
const SKINS=[["corp","Corporativa"],["cm","Innovadora"],["tech","Tecnológica"],["clasica","Clásica"]];
function skinOf(c){let v=null;try{v=localStorage.getItem("bl-prx-skin-"+(c&&c.id||""))}catch(e){}return v==="clasica"||v==="tech"||v==="cm"?v:"corp"}
function techScenes(scs,T,noGrid){const mu=T.mu,rule=mix(T.D,T.W,.86);
  const map=(h,txt)=>{if(!h)return h;const H=String(h).toUpperCase();
    if(H===String(T.D).toUpperCase())return T.L;if(H===String(mu).toUpperCase())return T.muD;if(H===String(rule).toUpperCase())return T.lnD;
    if(H===String(T.W).toUpperCase())return T.cardD;
    const x=hx(h);if(!x)return h;if(x===T.P||x===T.A)return h;const l=lu(x);
    if(txt)return l<60&&x!=="#16110D"?mix(T.L,T.D,.08):h; /* tinta oscura → texto claro; el texto sobre barras de color no se toca */
    if(l>200)return mix(T.D,T.L,.07+(255-l)/255*.5);   /* fondos y barras claras → tarjetas oscuras */
    return h};
  const grid=[];if(!noGrid)for(let x=160;x<W;x+=160)grid.push(Ln(x,0,x,H,{c:mix(T.D,T.L,.07),lw:1}));for(let y=120;y<H;y+=120)grid.push(Ln(0,y,W,y,{c:mix(T.D,T.L,.07),lw:1}));
  return scs.map(sc=>{const els=sc.els.map(el=>{const o=Object.assign({},el);
      if(!sc.dark){if(o.t==="text"){o.c=map(o.c,1)}else if(o.t==="line")o.c=map(o.c);else if(o.t==="rect"||o.t==="ell"){if(o.fill)o.fill=(hx(o.fill)===hx(T.D)&&o.h>6&&o.w>6)?mix(T.D,T.L,.12):map(o.fill);if(o.line)o.line=map(o.line)}else if(o.t==="img"&&o.src==="logo")o.src="logoDark"}
      return o});
    return Object.assign({},sc,{dark:1,tech:1,els:[...grid,...els]})})}

/* ---------- línea gráfica «Innovadora» (Lu, 22 dic: la base para todas las marcas) ----------
   Escenario oscuro de cine con dos brillos suaves de la marca (uno arriba a la derecha, otro abajo a la izquierda, que se alternan
   de lámina a lámina), una etiqueta corta con su línea antes de cada título, títulos grandes y apretados, cifras con línea de acento
   arriba, la idea central en un recuadro de acento y un cierre centrado. Los textos entran subiendo uno tras otro.
   Son las mismas láminas y los mismos textos: el HTML, el PDF y el PowerPoint salen iguales entre sí. */
function accOn(T){const ok=h=>h&&lu(h)>=88;return ok(T.P)?T.P:ok(T.A)?T.A:mix(T.P,"#FFFFFF",.55)}
function cmScenes(scs,T,c,C){const K=accOn(T),P=hx(T.P),rule2=hx(T.L),N=scs.length;
  const kick=(txt,x,y,w,acc)=>[Ln(x,y+12,x+26,y+12,{c:K,lw:1.5}),Tx(null,txt,x+38,y,w,24,13,{c:K,acc:acc||T.L,b:1,ls:2.6,va:"m"})];
  return techScenes(scs,T,1).map((sc,j)=>{const out=[];
    sc.els.forEach(el=>{const o=Object.assign({},el);
      if(o.t==="text"){if(hx(o.c)===P&&lu(P)<88)o.c=K;if(!o.acc||hx(o.acc)===P||hx(o.acc)===hx(T.A))o.acc=K;
        if(!o.k&&o.x===72&&o.y===46&&o.s===15){const m=String(o.txt).replace(/\*/g,"").split(/\s{2,}/);out.push(...kick("*"+(m[0]||"")+"*   "+String(m[1]||"").toUpperCase(),72,46,760,T.L));return}
        if(!o.k&&o.x===72&&o.y===676){o.txt=String(o.txt).replace(/\s{2,}/,"  ·  ").toUpperCase();o.s=12;o.ls=1.8;o.b=1;o.y=677}
        if(o.k&&/\.h$/.test(o.k)&&o.x===72&&o.y===86&&o.s===40){o.s=44;o.ls=-1.6;o.lh=1.08}
        if(o.f==="d"&&o.s>=50&&o.k!=="cover.h"&&o.k!=="close.h")o.ls=Math.min(o.ls||0,-2.4);
        if(o.k==="cover.h"){o.s=84;o.ls=-3.6;o.lh=.98}
        if(o.k==="cover.date"){o.x=116;o.txt=String(o.txt).toUpperCase();o.s=13;o.ls=2.2}
        if(sc.id==="close"){if(o.k==="close.h"){Object.assign(o,{x:140,y:236,w:1000,h:220,s:76,ls:-3,lh:1.02,al:"c",va:"m"})}
          else if(o.k==="close.sub"){Object.assign(o,{x:240,y:470,w:800,h:70,al:"c"})}
          else if(o.k==="close.contact"){Object.assign(o,{x:140,y:612,w:1000,al:"c",s:17,ls:.4,c:K})}}
        out.push(o);return}
      if(o.t==="rect"){
        if(o.x===72&&o.y===186&&o.w===56&&o.h===4){ if(sc.id==="cover")out.push(...kick(String(c&&c.name||"").toUpperCase()+(C&&C.year?"   *"+C.year+"*":""),72,180,700));
          else if(sc.id==="close")out.push(Ln(612,206,668,206,{c:K,lw:2}));return}
        if(sc.id==="strat"&&o.x===72&&o.y===226&&o.w===6)return;
        if(sc.id==="strat"&&o.x===72&&o.y===226&&o.w===1136){Object.assign(o,{fill:mix(T.D,K,.13),line:mix(T.D,K,.42),lw:1,r:18});out.push(o);return}
        if(sc.id!=="next"&&o.h===2&&o.w>=200&&o.fill&&hx(o.fill)===rule2){o.fill=K;o.op=.85}
        if(o.fill&&hx(o.fill)===P&&lu(P)<88)o.fill=K;
        out.push(o);return}
      if(o.t==="line"&&sc.id==="cover"&&o.y1===606){out.push(o,Rr(72,631,30,2,{fill:K}));return}
      if(o.t==="line"&&sc.id==="close"&&o.y1===590){Object.assign(o,{x1:440,x2:840});out.push(o);return}
      if(o.t==="img"&&sc.id==="close"){Object.assign(o,{x:490,y:96,w:300,h:52,al:"c"})}
      out.push(o)});
    return Object.assign({},sc,{tech:0,cm:1,alt:j%2,els:out})})}
/* ---------- línea gráfica «Corporativa» (Lu, 22 dic: su favorito de las presentaciones horizontales) ----------
   Láminas blancas con una barra arriba (logo a la izquierda; el nombre del documento y el número de lámina en píldoras a la derecha),
   títulos grandes, bloques con esquinas redondas, el color de acento de la marca en tono suave y la portada y el cierre
   en un bloque oscuro redondeado con un círculo de acento. Mismas láminas y mismos textos que las otras líneas. */
function corpScenes(scs,T,c,C){const K=accOn(T),soft=mix(K,"#FFFFFF",.6),ink=T.D,pill=mix(T.D,"#FFFFFF",.82);
  const name=`${C&&C.title||"Presentación"} ${C&&C.year||""}`.trim().toUpperCase();
  return scs.map((sc,j)=>{const N=String(j+1).padStart(2,"0");const big=sc.dark;const out=[];
    const head=[Im("logo",56,26,180,30,{al:"l"}),Rr(872,25,236,32,{line:pill,lw:1,r:16}),Tx(null,name,872,25,236,32,11,{c:ink,b:1,ls:1.2,al:"c",va:"m"}),Rr(1118,25,106,32,{fill:ink,r:16}),Tx(null,N,1118,25,106,32,12,{c:"#FFFFFF",b:1,al:"c",va:"m",ls:1})];
    if(big)out.push(Rr(40,76,1200,604,{fill:T.D,r:32}));
    sc.els.forEach(el=>{const o=Object.assign({},el);
      if(o.t==="text"&&!o.k&&o.x===72&&o.y===46&&o.s===15)return;
      if(o.t==="text"&&!o.k&&o.x===72&&o.y===676)return;
      if(o.t==="line"&&o.y1===662&&o.y2===662)return;
      if(o.t==="img"&&(o.y>=640||(big&&o.y<80)))return;
      if(big&&o.t==="text"&&o.y<120)o.y+=40;
      if(o.t==="rect"){if(o.h===2&&o.w>=150&&!big){o.fill=soft;o.h=4;o.r=2;o.op=null}
        else if(o.h>=20&&o.w>=20)o.r=Math.max(o.r||0,Math.min(16,o.h/2));
        if(big&&o.x===72&&o.y===186&&o.w===56)o.fill=K}
      out.push(o)});
    if(big)out.push(Ov(1146,604,76,76,{fill:soft}),Tx(null,"→",1146,604,76,76,30,{c:ink,b:1,al:"c",va:"m"}));
    return Object.assign({},sc,{dark:0,tech:0,cm:0,corp:1,els:[...head,...out]})})}
function sceneList(c,C,T){const scs=scenes(c,C,T),sk=skinOf(c);return sk==="corp"?corpScenes(scs,T,c,C):sk==="cm"?cmScenes(scs,T,c,C):sk==="tech"?techScenes(scs,T):scs}

/* ---------- HTML de una lámina ---------- */
const runs=(t,acc)=>{const parts=String(t).split(/\*([^*]+)\*/);return parts.map((p,i)=>i%2?`<span style="color:${acc}">${E(p)}</span>`:E(p)).join("")};
function slideBg(T,dark){return dark?`background:${T.D}`:`background:${T.W}`}
function elHTML(el,T,ctx,i,dark){
  const pos=`left:${P_(el.x,W)};top:${P_(el.y,H)};width:${P_(el.w,W)};height:${P_(el.h,H)}`;
  const an=ctx.anim?` prx-a${el.g?" prx-g"+el.g:""}`:"";const d=ctx.anim?`;--d:${Math.min(i,18)*30}ms`:"";
  if(el.t==="rect"||el.t==="ell"){
    const st=`${pos};${el.fill?`background:${el.fill};`:""}${el.line?`border:${CQ(el.lw||1)} solid ${el.line};`:""}border-radius:${el.t==="ell"?"50%":CQ(el.r||0)};${el.op!=null?`opacity:${el.op};`:""}${el.sh?`box-shadow:0 ${CQ(18)} ${CQ(40)} ${rgba("#000000",dark?.35:.13)},0 ${CQ(2)} ${CQ(6)} ${rgba("#000000",.08)};`:""}`;
    return `<i class="prx-s${an}" style="${st}${d}"></i>`}
  if(el.t==="img"){const src=ctx[el.src];
    if(!src)return `<div class="prx-t${an}" style="${pos};font-size:${CQ(26)};font-family:'${T.fd}',sans-serif;font-weight:800;color:${el.src==="logoDark"?T.L:T.D};justify-content:center;text-align:${el.al==="r"?"right":"left"}${d}"><div>${E(ctx.name)}</div></div>`;
    return `<img class="prx-i${an}${el.src==="logoDark"&&ctx.logoDarkW?" prx-wh":""}" alt="${E(ctx.name)}" src="${E(src)}" style="${pos};object-position:${el.al==="r"?"right":el.al==="c"?"center":"left"} center${d}">`}
  if(el.t==="donut"){let a=0;const tot=el.data.reduce((s,x)=>s+x.v,0)||1,R=41,C=2*Math.PI*R,sw=50*(1-el.hole)+1;
    const segs=el.data.map((x,j)=>{const len=x.v/tot*C,gap=Math.min(1.4,len*.3);const s=`<circle class="prx-seg" cx="50" cy="50" r="${R}" fill="none" stroke="${x.c}" stroke-width="${sw.toFixed(2)}" stroke-dasharray="${(len-gap).toFixed(3)} ${(C-len+gap).toFixed(3)}" stroke-dashoffset="${(-a).toFixed(3)}" style="--j:${j}"><title>${E(x.l)}: ${Math.round(x.v/tot*100)}%</title></circle>`;a+=len;return s}).join("");
    return `<svg class="prx-dn${ctx.anim?" prx-a":""}" viewBox="0 0 100 100" style="${pos}${d}"><g transform="rotate(-90 50 50)">${segs}</g></svg>`}
  if(el.t==="text"){
    const va=el.va==="m"?"center":el.va==="b"?"flex-end":"flex-start";
    const st=`${pos};font-size:${CQ(el.s)};color:${el.c||T.D};font-family:'${el.f==="d"?T.fd:T.fb}',system-ui,sans-serif;font-weight:${el.b?(el.f==="d"?700:600):400};line-height:${el.lh||1.2};letter-spacing:${CQ(el.ls||0)};justify-content:${va};text-align:${el.al==="c"?"center":el.al==="r"?"right":"left"}`;
    if(ctx.edit&&el.k)return `<div class="prx-t prx-ed" style="${st}"><div contenteditable="true" spellcheck="true" data-prk="${E(el.k)}" role="textbox" aria-label="Texto de la lámina">${E(el.txt)}</div></div>`;
    return `<div class="prx-t${an}" style="${st}${d}"><div>${runs(el.txt,el.acc||el.c||T.P)}</div></div>`}
  return "";
}
function slideHTML(sc,T,ctx){
  const lines=sc.els.filter(e=>e.t==="line");
  const svg=lines.length?`<svg class="prx-ln${ctx.anim?" prx-a":""}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${lines.map(l=>`<line x1="${l.x1.toFixed(1)}" y1="${l.y1.toFixed(1)}" x2="${l.x2.toFixed(1)}" y2="${l.y2.toFixed(1)}" stroke="${l.c}" stroke-width="${l.lw||1}"${l.dash?' stroke-dasharray="6 7"':""} stroke-linecap="round"/>`).join("")}</svg>`:"";
  let i=0;const body=sc.els.filter(e=>e.t!=="line").map(e=>elHTML(e,T,ctx,i++,sc.dark)).join("");
  const K=sc.cm?accOn(T):null,b2=sc.cm?mix(T.D,T.L,.035):null,g2=sc.cm?mix(T.A,T.D,.2):null;
  const bg=sc.cm?(sc.alt?`background:radial-gradient(ellipse 62% 70% at 0% 0%,${rgba(g2,.2)} 0%,transparent 70%),radial-gradient(ellipse 70% 60% at 100% 100%,${rgba(K,.1)} 0%,transparent 70%),${T.D}`
    :`background:radial-gradient(ellipse 70% 60% at 88% 0%,${rgba(K,.13)} 0%,transparent 70%),radial-gradient(ellipse 60% 70% at 0% 100%,${rgba(g2,.22)} 0%,transparent 70%),${b2}`)
    :sc.tech?`background:radial-gradient(60% 80% at 100% 0%,${mix(T.D,T.P,.22)} 0%,transparent 70%),radial-gradient(50% 70% at 0% 100%,${mix(T.D,T.A,.1)} 0%,transparent 70%),${T.D}`:slideBg(T,sc.dark);
  return `<section class="prx-slide${sc.dark?" dk":""}${sc.tech?" tech":""}${sc.cm?" cm":""}" data-id="${sc.id}" style="${bg}">${svg}${body}</section>`;
}
/* CSS de las láminas: el mismo en el visor, el HTML y el PDF */
const DECK_CSS=`.prx-slide{position:relative;display:block;width:100%;aspect-ratio:16/9;container-type:inline-size;overflow:hidden;isolation:isolate;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.prx-slide *{box-sizing:border-box}
.prx-s,.prx-t,.prx-i,.prx-dn,.prx-ln{position:absolute;display:block;margin:0}
.prx-t{display:flex;flex-direction:column;white-space:pre-line;overflow:visible;text-wrap:pretty}
.prx-t>div{min-width:0}
.prx-i{object-fit:contain}.prx-wh{filter:brightness(0) invert(1)}
.prx-ln{inset:0;width:100%;height:100%;pointer-events:none}
.prx-grain{position:absolute;inset:0;opacity:.16;mix-blend-mode:overlay;pointer-events:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.prx-seg{transition:opacity .2s ease;cursor:default}.prx-dn:hover .prx-seg{opacity:.45}.prx-dn .prx-seg:hover{opacity:1}
.prx-slide.play .prx-a{animation:prxIn .55s cubic-bezier(.4,0,.2,1) both;animation-delay:var(--d,0ms)}
.prx-slide.play .prx-gy{animation:prxGy .7s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(var(--d,0ms) + 120ms);transform-origin:50% 100%}
.prx-slide.play .prx-gx{animation:prxGx .8s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(var(--d,0ms) + 120ms);transform-origin:0 50%}
.prx-slide.play .prx-gp{animation:prxGp .7s cubic-bezier(.4,0,.2,1) both;animation-delay:var(--d,0ms)}
.prx-slide.play .prx-dn .prx-seg{animation:prxSeg .9s cubic-bezier(.4,0,.2,1) both;animation-delay:calc(150ms + var(--j)*80ms)}
.prx-slide.play .prx-ln line{animation:prxLn 1.2s ease-out both .35s}
@keyframes prxIn{from{opacity:0;transform:translateY(.8cqw)}to{opacity:1;transform:none}}
@keyframes prxGy{from{opacity:0;transform:scaleY(0)}to{opacity:1;transform:none}}
@keyframes prxGx{from{opacity:0;transform:scaleX(0)}to{opacity:1;transform:none}}
@keyframes prxGp{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
@keyframes prxSeg{from{stroke-dasharray:0 300}}
@keyframes prxLn{from{opacity:0}to{opacity:1}}
.prx-slide.tech.play .prx-t.prx-a{animation:prxTech .9s cubic-bezier(.16,.84,.24,1) both;animation-delay:var(--d,0ms)}
.prx-slide.tech.play .prx-ln line{animation:prxLn 1.6s ease-out both .1s}
.prx-slide.cm.play{animation:prxFade .45s ease both}
.prx-slide.cm.play .prx-a{animation:prxRise .8s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--d,0ms)*2.2)}
.prx-slide.cm.play .prx-gy{animation:prxGy .8s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--d,0ms)*2.2 + 160ms)}
.prx-slide.cm.play .prx-gx{animation:prxGx .9s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--d,0ms)*2.2 + 160ms)}
.prx-slide.cm.play .prx-ln line{animation:prxLn 1.4s ease-out both .2s}
@keyframes prxRise{from{opacity:0;transform:translateY(1.6cqw)}to{opacity:1;transform:none}}
@keyframes prxFade{from{opacity:.4}to{opacity:1}}
@keyframes prxTech{from{opacity:0;transform:translateY(1.6cqw);filter:blur(.5cqw)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.prx-slide.play *{animation:none!important}}`;

/* ---------- estilos del visor dentro de la app ---------- */
const APP_CSS=`
/* ---------- tablero de Presentaciones (pin de Lu, 22 dic 2026) ---------- */
.prv{--pv-bg:linear-gradient(160deg,#eef3f9 0%,#e3ebf4 55%,#dfe8f1 100%);--pv-p:rgba(255,255,255,.74);--pv-pb:rgba(255,255,255,.9);--pv-ink:#16263a;--pv-mu:#5d6f84;--pv-line:rgba(22,38,58,.09);--pv-blue:#2f6fd1;--pv-inner:rgba(236,242,249,.9);
  background:var(--pv-bg);color:var(--pv-ink);border-radius:26px;padding:22px;display:flex;flex-direction:column;gap:18px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.6)}
.prv .btn{color:var(--pv-ink);background:var(--pv-inner);border-color:var(--pv-line)}.prv .btn.ink{background:var(--pv-ink);color:var(--pv-bg-solid,#fff);border-color:var(--pv-ink)}
.prv .btn.prv-blue{background:var(--pv-blue);color:#fff;border-color:var(--pv-blue)}
.prv-top{display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:4px 4px 2px}
.prv-tt{display:flex;flex-direction:column;gap:2px;min-width:0}.prv-k{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--pv-mu)}
.prv-tt h1{font-size:30px;line-height:1.1;letter-spacing:-.02em;color:var(--pv-ink);margin:0}
.prv-tabs{display:flex;gap:2px;flex:1 1 0;min-width:0;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--pv-line);align-self:flex-end}.prv-tabs::-webkit-scrollbar{display:none}
.prv-tabs button{all:unset;cursor:pointer;white-space:nowrap;padding:10px 11px;font-size:13.5px;font-weight:600;color:var(--pv-mu);border-bottom:2px solid transparent;margin-bottom:-1px;transition:color .2s,border-color .2s}
.prv-tabs button[aria-selected=true]{color:var(--pv-blue);border-bottom-color:var(--pv-blue)}.prv-tabs button:hover{color:var(--pv-ink)}.prv-tabs button:focus-visible{outline:2px solid var(--pv-blue);outline-offset:2px;border-radius:6px}
.prv-cta{cursor:pointer;display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:12px;background:var(--pv-blue);color:#fff;font-weight:600;font-size:14px;box-shadow:0 10px 24px -12px rgba(47,111,209,.8);transition:transform .2s cubic-bezier(.2,.7,.2,1),box-shadow .2s}
.prv-cta:hover{transform:translateY(-1px);box-shadow:0 14px 28px -12px rgba(47,111,209,.9)}.prv-cta .i{width:16px;height:16px}
.prv-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.prv-kpi{position:relative;overflow:hidden;border-radius:18px;padding:18px 18px 16px;color:#fff;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;min-height:132px;box-shadow:0 18px 34px -22px rgba(20,40,80,.55);animation:prvIn .5s cubic-bezier(.2,.7,.2,1) both}
.prv-kpi.k1{background:linear-gradient(135deg,#2558b8,#3f86e0)}.prv-kpi.k2{background:linear-gradient(135deg,#2f6fae,#5aa4d6);animation-delay:.06s}.prv-kpi.k3{background:linear-gradient(135deg,#1e8a7e,#53c0a0);animation-delay:.12s}
.prv-kpi:after{content:"";position:absolute;inset:0;background:radial-gradient(120% 80% at 100% 0%,rgba(255,255,255,.18),transparent 60%);pointer-events:none}
.prv-kpi>div:first-child{display:flex;flex-direction:column;gap:4px;min-width:0;position:relative;z-index:1}
.prv-kl{font-size:14px;font-weight:600;opacity:.95}.prv-kpi b{font-size:32px;line-height:1.05;letter-spacing:-.02em}.prv-kpi small{font-size:12.5px;opacity:.85;line-height:1.35}
.prv-spark{width:46%;max-width:170px;height:58px;flex:none;position:relative;z-index:1}
.prv-sl{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;width:44%;max-width:150px;position:relative;z-index:1}.prv-sl i{aspect-ratio:16/9;border-radius:3px;background:rgba(255,255,255,.35);box-shadow:inset 0 0 0 1px rgba(255,255,255,.4)}.prv-sl i.on{background:#fff}
.prv-g{display:grid;grid-template-columns:minmax(0,2fr) minmax(280px,1fr);gap:16px;align-items:start}.prv-g.st{align-items:stretch}
.prv-col{display:flex;flex-direction:column;gap:16px;min-width:0}
.prv-p{background:var(--pv-p);border:1px solid var(--pv-pb);border-radius:18px;padding:18px;box-shadow:0 14px 34px -26px rgba(20,40,80,.45);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);min-width:0;animation:prvIn .5s cubic-bezier(.2,.7,.2,1) both}
.prv-ph{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:14px}.prv-ph.sm{margin-bottom:10px}
.prv-ph h2{font-size:17px;letter-spacing:-.01em;color:var(--pv-ink);margin:0}.prv-ph p{margin:4px 0 0;font-size:13px;color:var(--pv-mu);max-width:60ch}
.prv-seg{display:flex;gap:2px;padding:3px;border-radius:11px;background:var(--pv-inner);border:1px solid var(--pv-line)}
.prv-seg button{all:unset;cursor:pointer;font-size:13px;font-weight:600;padding:6px 12px;border-radius:8px;color:var(--pv-mu)}.prv-seg button[aria-pressed=true]{background:var(--pv-blue);color:#fff}.prv-seg button:focus-visible{outline:2px solid var(--pv-blue)}
.prv-tools{display:flex;gap:8px;flex-wrap:wrap;margin:-4px 0 14px}
.prv .prx-stagebox{border-radius:14px}
.prv .prx-strip{padding:14px 0 2px}
.prv .prx-th span{color:var(--pv-mu)}
.prv-dl{display:flex;flex-direction:column;gap:4px}
.prv-dlr{all:unset;cursor:pointer;display:grid;grid-template-columns:auto 1fr;column-gap:12px;align-items:center;padding:10px;border-radius:12px;transition:background .2s}
.prv-dlr:hover,.prv-dlr:focus-visible{background:var(--pv-inner)}.prv-dlr:disabled{opacity:.55;cursor:default}
.prv-fx{width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:11.5px;font-weight:800;letter-spacing:.04em;color:#fff}
.prv-fx.f0{background:linear-gradient(135deg,#2558b8,#3f86e0)}.prv-fx.f1{background:linear-gradient(135deg,#2f6fae,#5aa4d6)}.prv-fx.f2{background:linear-gradient(135deg,#1e8a7e,#53c0a0)}
.prv-dlt{display:flex;flex-direction:column;gap:1px}.prv-dlt b{font-size:14px;color:var(--pv-ink)}.prv-dlt small{font-size:12px;color:var(--pv-mu)}
.prv-brand{display:flex;align-items:center;gap:16px}
.prv-ring{flex:none;width:96px;height:96px;border-radius:50%;display:grid;place-items:center;box-shadow:0 8px 20px -12px rgba(0,0,0,.4)}
.prv-ring span{width:66px;height:66px;border-radius:50%;background:var(--pv-p);display:grid;place-items:center;backdrop-filter:blur(6px)}.prv-ring b{font-size:min(24px,6vw);line-height:1;max-width:58px;overflow:hidden;color:var(--pv-ink)}
.prv-brand ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px;min-width:0;flex:1}
.prv-brand li{display:grid;grid-template-columns:14px 1fr auto;gap:8px;align-items:center;font-size:13px}.prv-brand li i{width:14px;height:14px;border-radius:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.prv-brand li code{font-size:11.5px;color:var(--pv-mu);font-family:ui-monospace,monospace}
.prv-fonts{margin:12px 0 10px;font-size:12.5px;color:var(--pv-mu)}
.prv-logos{display:grid;grid-template-columns:1fr 1fr;gap:8px}.prv-logos div{border-radius:10px}
.prv-tw{overflow-x:auto;margin:0 -6px}
.prv-t{width:100%;border-collapse:collapse;font-size:13.5px}
.prv-t th{text-align:left;font-size:12px;font-weight:600;color:var(--pv-mu);padding:8px 10px;border-bottom:1px solid var(--pv-line);white-space:nowrap}
.prv-t td{padding:12px 10px;border-bottom:1px solid var(--pv-line);vertical-align:middle;color:var(--pv-ink)}
.prv-t tr:last-child td{border-bottom:0}.prv-t tbody tr{transition:background .2s}.prv-t tbody tr:hover{background:var(--pv-inner)}
.prv-t td b{display:block;font-weight:600}.prv-t td small{display:block;font-size:12px;color:var(--pv-mu);margin-top:2px}
.prv-t .n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.prv-t td.a{text-align:right}.prv-t td.a .prv-acts{display:inline-flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;max-width:250px}.prv-t td.a .btn{padding:5px 10px}.prv-t td:first-child{min-width:190px}
.prv-tag{display:inline-block;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;white-space:nowrap}.prv-tag.t1{background:rgba(47,111,209,.12);color:#2f6fd1}.prv-tag.t2{background:rgba(30,138,126,.13);color:#1e8a7e}
.prv-mob{display:none}.prv-empty{display:flex;flex-direction:column;gap:4px;align-items:center;text-align:center;padding:30px 16px;border-radius:14px;background:var(--pv-inner);color:var(--pv-mu)}.prv-empty b{color:var(--pv-ink)}
.prv-steps{list-style:none;margin:0 0 14px;padding:0;display:flex;flex-direction:column;gap:6px}
.prv-steps li{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--pv-ink)}.prv-steps b{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:12px;background:var(--pv-blue);color:#fff}
.prv-form .filters button[aria-pressed=true]{background:var(--pv-blue);color:#fff;border-color:var(--pv-blue)}
.prv-form .docdrop{background:var(--pv-inner);border-color:var(--pv-line);color:var(--pv-ink)}
.prv-form textarea,.prv-form input[type=text]{background:var(--pv-inner);color:var(--pv-ink);border-color:var(--pv-line)}
.prv-form label{color:var(--pv-mu)}.prv-form textarea{min-height:0;height:84px}.prv-more{margin:12px 0 4px}.prv-more>summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--pv-blue);list-style:none}.prv-more>summary::-webkit-details-marker{display:none}.prv-more>summary:before{content:"+ "}.prv-more[open]>summary:before{content:"– "}.prv-form .docdrop{padding:18px}.prv-form .row{margin-top:12px}
.prv-open .panel{border-radius:18px}
/* segunda vuelta: fiel al pin (claro siempre, también con el tema oscuro) */
.prv{color-scheme:light;background:radial-gradient(90% 60% at 85% 0%,rgba(156,198,238,.45),transparent 60%),radial-gradient(70% 50% at 0% 100%,rgba(122,190,220,.3),transparent 60%),linear-gradient(160deg,#eef4fa 0%,#e4ecf5 55%,#dde7f1 100%)}
.prv-tt h1{font-size:26px;font-weight:700}
.pvk-row{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.pvk{position:relative;overflow:hidden;border-radius:16px;padding:16px 18px 14px;color:#fff;min-height:138px;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto 1fr;column-gap:10px;box-shadow:0 16px 30px -20px rgba(20,50,100,.6),inset 0 1px 0 rgba(255,255,255,.25);animation:prvIn .5s cubic-bezier(.2,.7,.2,1) both}
.pvk.k1{background:linear-gradient(135deg,#2a5fc4 0%,#3d84dc 100%)}.pvk.k2{background:linear-gradient(135deg,#3f86d4 0%,#78b6e8 100%);animation-delay:.06s}.pvk.k3{background:linear-gradient(135deg,#239982 0%,#69c9a6 100%);animation-delay:.12s}
.pvk:before{content:"";position:absolute;inset:0;background:radial-gradient(110% 90% at 100% 0%,rgba(255,255,255,.22),transparent 55%);pointer-events:none}
.pvk header{grid-column:1/-1;font-size:15px;font-weight:700;letter-spacing:-.005em;position:relative}
.pvk small{grid-column:1;font-size:12px;opacity:.85;margin-top:6px;position:relative}
.pvk b{grid-column:1;align-self:end;font-size:34px;line-height:1;letter-spacing:-.02em;font-weight:700;position:relative;font-variant-numeric:tabular-nums}
.pvk-ch{grid-column:2;grid-row:2/4;align-self:end;width:170px;height:76px;position:relative}
.pv-p{background:rgba(255,255,255,.66);border:1px solid rgba(255,255,255,.9);border-radius:16px;padding:14px 16px 16px;box-shadow:0 12px 30px -24px rgba(20,50,100,.5),inset 0 1px 0 rgba(255,255,255,.8);backdrop-filter:blur(14px) saturate(1.2);-webkit-backdrop-filter:blur(14px) saturate(1.2);min-width:0;animation:prvIn .5s cubic-bezier(.2,.7,.2,1) both}
.pv-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid rgba(22,38,58,.07)}
.pv-h h2{margin:0;font-size:15px;font-weight:700;color:#16263a;letter-spacing:-.005em}
.pv-note{font-size:12px;color:#5d6f84}
.pv-lg{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;color:#5d6f84}.pv-lg i{width:9px;height:9px;border-radius:3px;margin-left:8px}
.pv-r2{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr) minmax(0,.62fr);gap:16px}
.pv-r3{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.pv-rings{display:flex;justify-content:space-around;gap:10px;padding:4px 0 2px}
.pv-ring{margin:0;position:relative;display:flex;flex-direction:column;align-items:center;gap:8px}
.pv-ring svg{width:var(--sz);height:var(--sz)}
.pv-ring>b{position:absolute;top:calc(var(--sz) / 2);left:50%;transform:translate(-50%,-50%);font-size:20px;font-weight:700;color:#16263a;font-variant-numeric:tabular-nums}
.pv-ring figcaption{font-size:12.5px;color:#5d6f84;font-weight:600}
.pv-hb{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:9px}
.pv-hb li{display:grid;grid-template-columns:minmax(0,11.5em) minmax(0,1fr) 2ch;align-items:center;gap:10px;font-size:12.5px;color:#16263a}
.pv-hb li span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pv-hb li i{height:10px;border-radius:999px;background:rgba(47,111,209,.09);overflow:hidden}.pv-hb li em{display:block;height:100%;border-radius:999px}
.pv-hb li b{text-align:right;font-variant-numeric:tabular-nums}
.pv-one{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}.pv-one p{margin:0;font-size:12.5px;color:#5d6f84;line-height:1.4}
.pv-line,.pv-bar{width:100%;height:auto;display:block}
.pv-line text,.pv-bar text{font-size:11px;fill:#6b7d92;font-family:inherit}.pv-bar text.v{fill:#16263a;font-weight:700}
@media (max-width:1100px){.pvk-row,.pv-r2{grid-template-columns:1fr}.pv-r3{grid-template-columns:1fr}}
@media (max-width:520px){.pvk-ch{width:130px}.pv-rings{flex-wrap:wrap}.pv-ring svg{width:88px;height:88px}.pv-ring>b{top:44px}}
@keyframes prvIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (max-width:1100px){.prv-g{grid-template-columns:1fr}.prv-kpis{grid-template-columns:1fr}}
@media (max-width:700px){.prv-tabs{flex-basis:100%;order:3}.prv-t thead{display:none}.prv-t,.prv-t tbody,.prv-t tr{display:block;width:100%}.prv-t tr{padding:12px 4px;border-bottom:1px solid var(--pv-line)}.prv-t tr:last-child{border-bottom:0}.prv-t td{display:block;border:0;padding:3px 6px}.prv-t td:first-child{min-width:0}.prv-t td.n{display:inline-block;color:var(--pv-mu);font-size:12.5px}.prv-mob{display:inline}.prv-t td.a{text-align:left;padding-top:8px}.prv-t td.a .prv-acts{justify-content:flex-start;max-width:none}.prv-tw{margin:0}.prv{padding:14px;border-radius:20px}.prv-top{gap:10px}.prv-cta{width:100%;justify-content:center}.prv-t td.a{white-space:normal}.prv-t td.a .btn{margin:2px}}
@media (prefers-reduced-motion:reduce){.prv-kpi,.prv-p{animation:none}.prv-cta{transition:none}}

.prx-wrap{padding:0;overflow:hidden}
.prx-head{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:20px 24px 16px;flex-wrap:wrap}.prx-head>div:first-child{flex:1 1 420px;min-width:0}
.prx-head h2{margin:0;font-family:var(--display);font-size:22px;letter-spacing:-.01em}
.prx-head p{margin:5px 0 0;color:var(--muted);font-size:14.5px;line-height:1.45}
.prx-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.prx-body{display:grid;grid-template-columns:minmax(0,1fr) 288px;gap:22px;padding:0 24px 20px}
.prx-stagebox{position:relative;border-radius:var(--r-lg);overflow:hidden;background:#0c0a09;box-shadow:0 24px 60px -28px rgba(0,0,0,.45),0 0 0 1px var(--line)}
.prx-stagebox .prx-slide{border-radius:inherit}
.prx-nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;display:grid;place-items:center;cursor:pointer;background:rgba(255,255,255,.9);color:#16110D;box-shadow:0 6px 18px rgba(0,0,0,.18);opacity:0;transition:opacity .2s ease,transform .2s ease;z-index:3}
.prx-nav svg{width:18px;height:18px}
.prx-nav.l{left:14px}.prx-nav.r{right:14px}
.prx-stagebox:hover .prx-nav,.prx-nav:focus-visible{opacity:1}
.prx-nav:hover{transform:translateY(-50%) scale(1.06)}
.prx-nav[disabled]{opacity:0!important;pointer-events:none}
.prx-prog{position:absolute;left:0;bottom:0;height:4px;background:var(--bc,var(--accent));transition:width .4s cubic-bezier(.2,.75,.25,1);z-index:3}
.prx-stagebox:fullscreen{display:grid;place-items:center;background:#000;border-radius:0}
.prx-stagebox:fullscreen .prx-slide{width:min(100vw,177.78vh);border-radius:0}
.prx-side{display:flex;flex-direction:column;gap:14px;min-width:0}
.prx-card{background:var(--inner);border:1px solid var(--line);border-radius:var(--r-md);padding:16px}
.prx-card h3{margin:0 0 10px;font-size:15px;font-family:var(--display)}
.prx-sw{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.prx-sw span{display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:var(--muted)}
.prx-sw i{display:block;height:42px;border-radius:10px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.prx-fonts{display:flex;align-items:center;margin-top:12px;gap:12px}
.prx-fonts b{font-size:26px;line-height:1}
.prx-fonts span{color:var(--muted);font-size:13px;line-height:1.35}
.prx-logo{margin-top:12px;display:flex;gap:8px}
.prx-logo div{flex:1;height:54px;border-radius:10px;display:grid;place-items:center;padding:8px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
.prx-logo img{max-width:100%;max-height:30px;object-fit:contain}
.prx-dl{display:flex;flex-direction:column;gap:8px}
.prx-dlb{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--fg);cursor:pointer;font:inherit;transition:transform .15s ease,border-color .15s ease,box-shadow .15s ease}
.prx-dlb:hover{transform:translateY(-1px);border-color:var(--bc,var(--accent));box-shadow:0 8px 20px -12px rgba(0,0,0,.3)}
.prx-dlb[disabled]{opacity:.55;cursor:progress;transform:none}
.prx-dlb .fx{width:42px;height:42px;border-radius:10px;display:grid;place-items:center;font-weight:800;font-size:12px;letter-spacing:.02em;color:#fff;flex:none}
.prx-dlb b{display:block;font-size:14.5px}.prx-dlb small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px;line-height:1.3}
.prx-strip{display:flex;gap:12px;overflow-x:auto;padding:4px 24px 22px;scroll-snap-type:x proximity}
.prx-th{flex:0 0 172px;border:0;background:none;padding:0;cursor:pointer;text-align:left;color:var(--fg);scroll-snap-align:start;font:inherit}
.prx-th .prx-slide{border-radius:10px;box-shadow:0 0 0 1px var(--line);transition:box-shadow .2s ease,transform .2s ease}
.prx-th:hover .prx-slide{transform:translateY(-2px)}
.prx-th[aria-current="true"] .prx-slide{box-shadow:0 0 0 2px var(--bc,var(--accent)),0 10px 24px -14px rgba(0,0,0,.4)}
.prx-th>span{display:block;font-size:13px;margin-top:7px;color:var(--muted)}
.prx-th[aria-current="true"]>span{color:var(--fg);font-weight:600}
.prx-ed>div{outline:2px dashed rgba(127,127,127,.6);outline-offset:.35cqw;border-radius:.4cqw;cursor:text;white-space:pre-wrap}
.prx-ed>div:focus{outline:2px solid #3B82F6;background:rgba(59,130,246,.1)}
.prx-edhint{margin:0 24px 14px;padding:10px 14px;border-radius:12px;background:var(--accent-soft);font-size:14px}
.prx-up{border-radius:24px;padding:28px;background:radial-gradient(110% 120% at 100% 0%,color-mix(in srgb,var(--bc) 30%,transparent),transparent 60%),var(--bd);color:#fff;margin-bottom:26px}
.prx-uph{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,.9fr);gap:28px;align-items:end;margin-bottom:22px}
.prx-k{font:600 12px/1 var(--body);letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
.prx-uph h2{margin:10px 0 8px;font-family:var(--display);font-size:clamp(24px,2.4vw,32px);line-height:1.12;letter-spacing:-.02em;color:#fff}
.prx-uph p{margin:0;color:rgba(255,255,255,.72);max-width:56ch;line-height:1.5}
.prx-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.prx-steps li{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);font-size:14px}
.prx-steps b{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--bc);color:#fff;font-size:13px}
.prx-upb{color:var(--ink)}.prx-upb>.panel{margin:0 0 14px}.prx-upb>.panel:last-child,.prx-upb>.empty:last-child{margin-bottom:0}
.prx-upb>.empty{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12);color:#fff}.prx-upb>.empty span{color:rgba(255,255,255,.7)}
.prx-sec{font-family:var(--display);font-size:20px;margin:0 0 4px;letter-spacing:-.01em}
.prx-secp{margin:0 0 14px;color:var(--muted);font-size:14px}
@media (max-width:900px){.prx-uph{grid-template-columns:1fr}}
.prx-more{margin-top:18px}
.prx-more>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px}
.prx-more>summary::-webkit-details-marker{display:none}
.prx-more>summary h2{margin:0;font-family:var(--display);font-size:19px}
.prx-more>summary p{margin:4px 0 0;color:var(--muted);font-size:14px}
.prx-more[open]>summary{margin-bottom:14px}
.prx-more[open]>summary .prx-chev{transform:rotate(180deg)}
.prx-chev{transition:transform .2s ease;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;border:1px solid var(--line);flex:none}
/* ronda 3: visor sobrio */
.prx-wrap{border-radius:14px}
.prx-head h2{font-weight:600}
.prx-stagebox{border-radius:8px;background:#0c0a09;box-shadow:0 1px 2px rgba(0,0,0,.06),0 0 0 1px var(--line),0 20px 44px -30px rgba(0,0,0,.45)}
.prx-nav{border-radius:8px;width:40px;height:40px;box-shadow:0 2px 8px rgba(0,0,0,.18)}
.prx-nav:hover{transform:translateY(-50%)}
.prx-prog{height:3px}
.prx-card{border-radius:10px;background:var(--panel);padding:18px}
.prx-card h3{font-size:13px;font-family:var(--body);font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
.prx-dl{gap:0}
.prx-dlb{border-radius:0;border:0;border-top:1px solid var(--line);background:none;padding:12px 2px}
.prx-dlb:first-child{border-top:0;padding-top:2px}
.prx-dlb:hover{transform:none;box-shadow:none;border-color:var(--line)}.prx-dlb:hover b{text-decoration:underline;text-underline-offset:3px}
.prx-dlb .fx{width:44px;height:30px;border-radius:5px;border:1px solid var(--line);background:var(--inner);color:var(--fg);font-size:11.5px;letter-spacing:.04em}
.prx-sw i{border-radius:6px;height:36px}
.prx-logo div{border-radius:6px}
.prx-th .prx-slide{border-radius:4px}
.prx-th:hover .prx-slide{transform:none;box-shadow:0 0 0 1px var(--fg)}
.prx-th[aria-current="true"] .prx-slide{box-shadow:0 0 0 2px var(--fg)}
.prx-edhint{border-radius:8px;background:var(--inner);border:1px solid var(--line)}
.prx-chev{border-radius:8px}
@media (max-width:1100px){.prx-body{grid-template-columns:1fr}}
`;
function injectCSS(){if(document.getElementById("prx-css"))return;const s=document.createElement("style");s.id="prx-css";s.textContent=DECK_CSS+APP_CSS;document.head.appendChild(s)}

/* ---------- estado y datos ---------- */
function st(){return S.prx||(S.prx={i:0,cid:null,loading:false,saved:null,src:{},edit:false,busy:"",err:"",played:""})}
async function load(c){const P=st();if(P.cid===c.id||P.loading)return;P.loading=true;P.cid=c.id;P.i=0;P.edit=false;P.saved=null;P.src={};P.err="";P.played="";P.content=null;
  const base=`clients/${c.id}/docs/`;const rd=async n=>{try{const d=await S.db.doc(base+n).get();return d&&d.exists?d.data():null}catch(e){return null}};
  try{const [dk,finance,compsum,funnel,contact]=await Promise.all(["decks","finance","compsum","funnel","contact"].map(rd));
    if(P.cid!==c.id)return;P.saved=dk&&dk.plan&&dk.plan.cover?dk.plan:null;P.savedAt=P.saved?(+dk.updatedAt||0):0;P.src={finance,compsum,funnel,contact};P.content=null}
  finally{P.loading=false;P.played="";if(S.view==="docs")render()}}
function deckOf(c){const P=st();if(!P.content||P.contentCid!==c.id){P.content=JSON.parse(JSON.stringify(P.saved||gen(c,P.src||{})));P.contentCid=c.id}return P.content}
function ctxOf(c,extra){return Object.assign({name:c.name,logo:c.logoUrl||"",logoDark:c.logoOnDark||c.logoUrl||"",logoDarkW:!c.logoOnDark&&!!c.logoUrl},extra||{})}
const gp=(o,k)=>k.split(".").reduce((a,p)=>a==null?a:a[p],o);
function sp(o,k,v){const ps=k.split(".");let a=o;for(let i=0;i<ps.length-1;i++){if(a[ps[i]]==null)a[ps[i]]={};a=a[ps[i]]}a[ps[ps.length-1]]=v}
let saveT=null;
function queueSave(c){clearTimeout(saveT);const cid=c.id;saveT=setTimeout(async()=>{const P=st();if(P.cid!==cid||!S.canWrite)return;
  const data=JSON.parse(JSON.stringify(P.content));try{await S.db.doc(`clients/${cid}/docs/decks`).set({plan:data,updatedAt:Date.now()},{merge:true});P.saved=data}catch(e){toast("No se pudieron guardar los textos.")}},700)}

/* ---------- vista ---------- */
/* ---------- tablero fiel al pin «ERP Accounting» (Lu, 22 dic 2026, segunda vuelta) ----------
   Todo sale de lo que la marca tiene de verdad: el plan de marketing, los borradores subidos,
   los documentos con marca (cotizaciones, minutas, libros, presentaciones) y el brand book subido. */
const PV={b1:"#2f6fd1",b2:"#5c9fe0",t1:"#2aa58f",or:"#ef8a5a",sk:"#9cc6ee",nv:"#1f3f73"};
const MS=["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
const FMT={plan:"Plan de marketing",deck:"Presentaciones subidas",pres:"Presentaciones con marca",cot:"Cotizaciones",doc:"Minutas y documentos",libro:"Libros",draft:"Documentos subidos",bb:"Brand book",file:"Archivos propios"};
const TYPE={plan:"pres",deck:"pres",pres:"pres",cot:"cot",doc:"doc",libro:"doc",draft:"doc",bb:"doc",file:"doc"};
function dashItems(c,P,scs){const out=[];
  out.push({fmt:"plan",t:"Plan de marketing",pages:scs.length,at:P.savedAt||0});
  (S.documents||[]).forEach(d=>out.push({fmt:d.kind==="deck"?"deck":"draft",t:d.title||"Sin título",pages:+d.pages||0,at:+d.at||0}));
  const B=window.BLDOCS;const L=B&&B.list?B.list(c.id):null;
  (L||[]).forEach(d=>{const f=d.kind==="file"?"file":(d.fmt||"doc");out.push({fmt:f,t:d.title||d.name||FMT[f]||"Documento",pages:d.kind==="file"?(+d.pages||0):(B.count?B.count(c,d):0),at:+(d.at||d.updatedAt)||0})});
  const bk=c.bookPdf&&c.bookPdf.url?c.bookPdf:c.bookHtml&&c.bookHtml.url?c.bookHtml:null;
  if(bk)out.push({fmt:"bb",t:"Brand book",pages:(c.bookPdf&&BP_N(c.bookPdf.url))||0,at:+bk.at||0});
  return out}
const BP_N=u=>{try{return (typeof BP!=="undefined"&&BP.n&&BP.n[u])||0}catch(e){return 0}};
/* eje de tiempo: por semanas si todo es de los últimos 3 meses, por meses si es más viejo */
function axis(items){const now=Date.now(),W7=7*864e5;const ats=items.map(x=>x.at).filter(Boolean);const first=ats.length?Math.min(...ats):now;
  if(now-first<90*864e5){const n=Math.max(6,Math.ceil((now-first)/W7)+1);const st0=now-(n-1)*W7;
    const labels=Array.from({length:n},(_,k)=>{const d=new Date(st0+k*W7);return d.getDate()+" "+MS[d.getMonth()]});
    return {labels,idx:at=>at?Math.max(0,Math.min(n-1,Math.round((at-st0)/W7))):-1,unit:"semana"}}
  const d=new Date(),ms=[];const f=new Date(first);const span=Math.min(24,Math.max(6,(d.getFullYear()-f.getFullYear())*12+d.getMonth()-f.getMonth()+1));
  for(let k=span-1;k>=0;k--){const m=new Date(d.getFullYear(),d.getMonth()-k,1);ms.push([m.getFullYear(),m.getMonth()])}
  return {labels:ms.map(([y,m])=>MS[m]),idx:at=>{if(!at)return -1;const t=new Date(at);return ms.findIndex(([y,m])=>t.getFullYear()===y&&t.getMonth()===m)},unit:"mes"}}
function cum(list,ax,f){const n=ax.labels.length,v=Array(n).fill(0);let base=0;list.forEach(x=>{const i=ax.idx(x.at);const w=f?f(x):1;if(i<0)base+=w;else v[i]+=w});let a=base;return v.map(x=>a+=x)}
function brandReady(c){const pal=[...new Set((c.palette||[]).map(p=>p&&p.hex).filter(Boolean))];
  return [["Logo",!!c.logoUrl],["Logo para fondo oscuro",!!c.logoOnDark],["Colores de la marca",pal.length>=3],["Letra de títulos",!!(c.fonts&&c.fonts.display)],["Letra de textos",!!(c.fonts&&c.fonts.body)],["Brand book subido",!!((c.bookPdf&&c.bookPdf.url)||(c.bookHtml&&c.bookHtml.url))]]}
/* gráficas */
function kArea(vals,id){const w=168,h=74,mx=Math.max(1,...vals),n=vals.length,bw=w/n;
  const pts=vals.map((v,k)=>[k*(w/(n-1)),h-8-(v/mx)*(h-22)]);const d=pts.map((q,k)=>(k?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" ");
  return `<svg class="pvk-ch" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
   ${vals.map((v,k)=>{const bh=Math.max(4,(v/mx)*(h*.62));return `<rect x="${(k*bw+bw*.28).toFixed(1)}" y="${(h-bh).toFixed(1)}" width="${(bw*.44).toFixed(1)}" height="${bh.toFixed(1)}" rx="1.5" fill="#fff" opacity=".28"/>`}).join("")}
   <path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
function ring(p,col,sz,lab,sub){const r=(sz-12)/2,C=2*Math.PI*r,v=Math.max(0,Math.min(1,p));
  return `<figure class="pv-ring" style="--sz:${sz}px"><svg viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="rgba(47,111,209,.12)" stroke-width="9"/>${v>0?`<circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C*v).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${sz/2} ${sz/2})"/>`:""}</svg><b>${lab}</b>${sub?`<figcaption>${sub}</figcaption>`:""}</figure>`}
function lineCh(series,labels){const w=560,h=210,l=30,b=26,t=12,r=8;const mx=Math.max(1,...series.flatMap(s=>s.v));const top=Math.ceil(mx*1.15)||1;const n=labels.length;
  const X_=k=>l+k*((w-l-r)/(n-1)),Y_=v=>t+(h-t-b)*(1-v/top);const ticks=[0,.5,1].map(f=>Math.round(top*f));
  return `<svg class="pv-line" viewBox="0 0 ${w} ${h}" role="img" aria-label="${E(series.map(s=>s.n+": "+s.v.reduce((a,x)=>a+x,0)).join(", "))} en total">
   ${[...new Set(ticks)].map(v=>`<line x1="${l}" x2="${w-r}" y1="${Y_(v).toFixed(1)}" y2="${Y_(v).toFixed(1)}" stroke="rgba(22,38,58,.08)"/><text x="${l-8}" y="${(Y_(v)+4).toFixed(1)}" text-anchor="end">${v}</text>`).join("")}
   ${labels.map((m,k)=>k%2===0||k===n-1?`<text x="${X_(k).toFixed(1)}" y="${h-6}" text-anchor="middle">${m}</text>`:"").join("")}
   ${series.map((s,si)=>{const d=s.v.map((v,k)=>(k?"L":"M")+X_(k).toFixed(1)+" "+Y_(v).toFixed(1)).join(" ");return `${si===0?`<path d="${d} L${X_(n-1).toFixed(1)} ${h-b} L${l} ${h-b}Z" fill="${s.c}" opacity=".12"/>`:""}<path d="${d}" fill="none" stroke="${s.c}" stroke-width="2.2" stroke-linejoin="round"/>${s.v.map((v,k)=>`<circle cx="${X_(k).toFixed(1)}" cy="${Y_(v).toFixed(1)}" r="3.2" fill="#fff" stroke="${s.c}" stroke-width="1.8"/>`).join("")}`}).join("")}</svg>`}
function barCh(items){const w=560,h=210,l=30,b=40,t=12,r=8;const mx=Math.max(1,...items.map(x=>x.v));const top=Math.ceil(mx*1.12);const n=items.length;const bw=(w-l-r)/n;const Y_=v=>t+(h-t-b)*(1-v/top);const cols=[PV.or,PV.b1,PV.b2,PV.t1,PV.sk,PV.nv];
  return `<svg class="pv-bar" viewBox="0 0 ${w} ${h}" role="img" aria-label="Hojas por documento: ${E(items.map(x=>x.t+" "+x.v).join(", "))}">
   ${[0,Math.round(top/2),top].map(v=>`<line x1="${l}" x2="${w-r}" y1="${Y_(v).toFixed(1)}" y2="${Y_(v).toFixed(1)}" stroke="rgba(22,38,58,.08)"/><text x="${l-8}" y="${(Y_(v)+4).toFixed(1)}" text-anchor="end">${v}</text>`).join("")}
   ${items.map((x,k)=>{const bh=Math.max(2,(h-t-b)-(Y_(x.v)-t));const cx=l+k*bw+bw/2;const nm=String(x.t);return `<rect x="${(cx-bw*.28).toFixed(1)}" y="${Y_(x.v).toFixed(1)}" width="${(bw*.56).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${cols[k%cols.length]}"><title>${E(nm)}: ${x.v}</title></rect><text x="${cx.toFixed(1)}" y="${(Y_(x.v)-6).toFixed(1)}" text-anchor="middle" class="v">${x.v}</text><text x="${cx.toFixed(1)}" y="${h-22}" text-anchor="middle">${E(nm.length>11?nm.slice(0,10)+"…":nm)}</text>`}).join("")}</svg>`}
function dash(c,C,T,scs){const P=st();const items=dashItems(c,P,scs);const ax=axis(items);const lab=ax.labels;
  const pres=items.filter(x=>TYPE[x.fmt]==="pres"),docsI=items.filter(x=>TYPE[x.fmt]==="doc"),cots=items.filter(x=>TYPE[x.fmt]==="cot");
  const pages=items.reduce((a,x)=>a+(x.pages||0),0);const first=items.filter(x=>x.at).sort((a,b)=>a.at-b.at)[0];
  const since=first?`Desde ${MES[new Date(first.at).getMonth()]} ${new Date(first.at).getFullYear()}`:`Con los datos de ${esc(c.name)}`;
  const kc=(cls,lb,val,sub,vals,id)=>`<article class="pvk ${cls}"><header><span>${lb}</span></header><small>${sub}</small><b>${val}</b>${kArea(vals,id)}</article>`;
  const kpis=`<section class="pvk-row" aria-label="Resumen">
    ${kc("k1","Presentaciones",pres.length,since,cum(pres,ax),"pvg1")}
    ${kc("k2","Documentos",docsI.length+cots.length,cots.length?`${cots.length} ${cots.length===1?"cotización":"cotizaciones"} entre ellos`:since,cum(docsI.concat(cots),ax),"pvg2")}
    ${kc("k3","Hojas con la marca",nf(pages),"Sumando todas las láminas y páginas",cum(items,ax,x=>x.pages||0),"pvg3")}
   </section>`;
  const tot=Math.max(1,items.length);const pc=n=>Math.round(n/tot*100);
  const fm={};items.forEach(x=>{fm[x.fmt]=(fm[x.fmt]||0)+1});const fl=Object.entries(fm).sort((a,b)=>b[1]-a[1]);const fmx=Math.max(1,...fl.map(x=>x[1]));
  const br=brandReady(c);const ok=br.filter(x=>x[1]).length;const miss=br.filter(x=>!x[1]).map(x=>x[0]);
  const ph=(h,extra)=>`<header class="pv-h"><h2>${h}</h2>${extra||""}</header>`;
  const row2=`<section class="pv-r2">
    <article class="pv-p">${ph("Por tipo",`<span class="pv-note">${items.length} en total</span>`)}<div class="pv-rings">${ring(pres.length/tot,PV.b1,104,pc(pres.length)+"%","Presentaciones")}${ring((docsI.length)/tot,PV.b2,104,pc(docsI.length)+"%","Documentos")}${ring(cots.length/tot,PV.t1,104,pc(cots.length)+"%","Cotizaciones")}</div></article>
    <article class="pv-p">${ph("Por formato")}<ul class="pv-hb">${fl.map(([f,n],k)=>`<li><span>${E(FMT[f]||f)}</span><i><em style="width:${(n/fmx*100).toFixed(1)}%;background:${[PV.b1,PV.t1,PV.b2,PV.or,PV.sk,PV.nv][k%6]}"></em></i><b>${n}</b></li>`).join("")}</ul></article>
    <article class="pv-p">${ph("Marca lista")}<div class="pv-one">${ring(ok/br.length,PV.b1,118,Math.round(ok/br.length*100)+"%","")}<p>${miss.length?`Falta: ${E(miss.join(", ").toLowerCase())}.`:"Logo, colores, letras y brand book listos."}</p></div></article>
   </section>`;
  const recent=items.filter(x=>x.pages).sort((a,b)=>(b.at||0)-(a.at||0)).slice(0,8);
  const row3=`<section class="pv-r3">
    <article class="pv-p">${ph("Cómo ha crecido",`<span class="pv-lg"><i style="background:${PV.b1}"></i>Presentaciones<i style="background:${PV.or}"></i>Documentos</span>`)}${lineCh([{n:"Presentaciones",c:PV.b1,v:cum(pres,ax)},{n:"Documentos",c:PV.or,v:cum(docsI.concat(cots),ax)}],lab)}</article>
    <article class="pv-p">${ph("Hojas por documento",`<span class="pv-note">Los más recientes</span>`)}${barCh(recent.map(x=>({t:x.t,v:x.pages})))}</article>
   </section>`;
  return {kpis,row2,row3}}
const _origDocs=typeof viewDocs==="function"?viewDocs:null;
const svgI={l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',r:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  chev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>'};
function stageInner(c,C,T,scs){const P=st();const i=Math.max(0,Math.min(scs.length-1,P.i));const key=i+":"+c.id;const play=!P.edit&&P.played!==key;P.played=key;
  return slideHTML(scs[i],T,ctxOf(c,{anim:!P.edit,edit:P.edit})).replace('class="prx-slide','class="prx-slide'+(play?" play":""))+
   `<button class="prx-nav l" data-act="prxGo" data-n="-1" aria-label="Lámina anterior" ${i===0?"disabled":""}>${svgI.l}</button><button class="prx-nav r" data-act="prxGo" data-n="1" aria-label="Lámina siguiente" ${i===scs.length-1?"disabled":""}>${svgI.r}</button><i class="prx-prog" style="width:${((i+1)/scs.length*100).toFixed(2)}%"></i>`}
viewDocs=function(c){
  injectCSS();const P=st();if(P.cid!==c.id&&!P.loading)load(c);try{if(window.BLDOCS&&BLDOCS.load&&!BLDOCS.list(c.id))BLDOCS.load(c.id)}catch(e){}
  const T=theme(c);try{if(typeof ensureFontLink==="function")ensureFontLink(fontsURL(T))}catch(e){}
  const C=deckOf(c),scs=sceneList(c,C,T);const i=Math.max(0,Math.min(scs.length-1,P.i));P.i=i;
  const ai=S.sample&&!S.sampleOff&&S.canWrite;const busy=P.busy;
  const thumbs=scs.map((sc,j)=>`<button class="prx-th" data-act="prxTo" data-i="${j}" aria-current="${j===i}" aria-label="Ver lámina ${j+1}: ${E(SLIDE_N[j]||"")}">${slideHTML(sc,T,ctxOf(c))}<span>${E(SLIDE_N[j]||"")}</span></button>`).join("");
  const sw=[[T.P,"Principal"],[T.D,"Fondo"],[T.L,"Claro"],[T.A,"Acento"]];
  const dlb=(v,fx,col,t,s)=>`<button class="prx-dlb" data-act="prxDl" data-v="${v}" ${busy?"disabled":""}><span class="fx">${fx}</span><span><b>${busy===v?"Preparando…":t}</b><small>${s}</small></span></button>`;
  if(!S.docKind)S.docKind="deck";
  const orig=_origDocs?_origDocs(c).replace(/^\s*<section class="greet">[\s\S]*?<\/section>/,""):"";
  /* Lu, 22 dic 2026 (pin de Pinterest «ERP Accounting»): Presentaciones como tablero claro de paneles de vidrio.
     Arriba título, pestañas y «Subir borrador»; tres tarjetas de color con datos reales (presentaciones, documentos, plan);
     el plan de marketing con su visor a la izquierda y descargas y marca a la derecha; abajo la tabla de documentos y la subida. */
  const tab=S.prvTab||"todo";const docs=(S.documents||[]).slice().sort((a,b)=>(b.at||0)-(a.at||0));
  const decks=docs.filter(d=>d.kind==="deck"),papers=docs.filter(d=>d.kind!=="deck");
  const open=S.docOpen&&docs.find(x=>x.id===S.docOpen.id);
  const form=(orig.match(/^\s*<article class="panel">[\s\S]*?<\/article>/)||[""])[0].replace('<article class="panel">','<div class="prv-form">').replace(/<\/article>$/,"</div>").replace(/<div class="ph"><div class="t"><h2>Nuevo documento<\/h2>[\s\S]*?<\/div><\/div>/,"");
  const formC=form.replace(/<p class="hint" style="margin:8px 0 14px">[\s\S]*?<\/p>/,"").replace(/(<div class="field" style="margin-top:14px">[\s\S]*?)(<div class="row">)/,(m,x,y)=>`<details class="prv-more"${S.drafts&&(S.drafts["doc-text"]||S.drafts["doc-title"])?" open":""}><summary>Pegar el texto o ponerle título</summary>${x}</details>${y}`).replace(/(<div class="field"><label for="doc-title">[\s\S]*?<\/div>)(<div class="row">)/,(m,x,y)=>`<details class="prv-more"${S.drafts&&S.drafts["doc-title"]?" open":""}><summary>Ponerle título a la portada</summary>${x}</details>${y}`);
  const D_=dash(c,C,T,scs);
  const ring=`<div class="prv-ring" style="background:conic-gradient(${T.P} 0 40%,${T.D} 0 65%,${T.A} 0 85%,${T.L} 0 100%)"><span><b style="font-family:'${T.fd}',var(--display)">Aa</b></span></div>`;
  const plan=`<article class="prv-p prv-plan" style="--bc:${T.P}">
     <header class="prv-ph"><div><h2>${esc(C.title||"Presentación")} ${esc(C.year||"")}</h2><p>${P.saved?"Textos ya trabajados para "+esc(c.name)+".":"Armada sola con los datos de "+esc(c.name)+": números, competencia, recorrido del cliente y contacto."}</p></div>
      <div class="prv-seg" role="group" aria-label="Línea gráfica">${SKINS.map(([v,l])=>`<button data-act="prxSkin" data-v="${v}" aria-pressed="${skinOf(c)===v}">${l}</button>`).join("")}</div></header>
     <div class="prv-tools">${S.canWrite?`<button class="btn sm${P.edit?" ink":""}" data-act="prxEdit" aria-pressed="${P.edit}">${P.edit?"Listo, ver diseño":"Editar textos"}</button>`:""}${ai?`<button class="btn sm" data-act="prxAI" ${busy?"disabled":""}>${ic("spark")} ${busy==="ai"?"Reescribiendo…":"Reescribir con IA"}</button>`:""}${P.saved&&S.canWrite&&c.id!=="brandloop"?`<button class="btn sm" data-act="prxReset">Volver a los datos de la marca</button>`:""}<button class="btn sm prv-blue" data-act="prxShow">Presentar</button></div>
     ${P.edit?`<p class="prx-edhint">Escriba directo sobre la lámina. Para pintar una palabra con el color de la marca, póngala entre asteriscos: *así*. Se guarda solo.</p>`:""}
     ${P.err?`<div style="margin:0 0 12px">${errLine(P.err)}</div>`:""}
     <div class="prx-stagebox" id="prx-stage">${stageInner(c,C,T,scs)}</div>
     <div class="prx-strip" aria-label="Láminas">${thumbs}</div>
    </article>`;
  const side=`<div class="prv-col">
     <article class="prv-p"><header class="prv-ph sm"><h2>Descargar</h2></header><div class="prv-dl">${[["pdf","PDF","Una lámina por hoja, para enviar"],["html","HTML","Se abre en cualquier navegador"],["pptx","PowerPoint","Editable, con los mismos textos"]].map(([v,t,s2],k)=>`<button class="prv-dlr" data-act="prxDl" data-v="${v}" ${busy?"disabled":""}><span class="prv-fx f${k}">${v==="pptx"?"PPT":v.toUpperCase()}</span><span class="prv-dlt"><b>${busy===v?"Preparando…":t}</b><small>${s2}</small></span></button>`).join("")}</div></article>
     <article class="prv-p"><header class="prv-ph sm"><h2>Lo que pone la marca</h2></header>
      <div class="prv-brand">${ring}<ul>${sw.map(([h,l])=>`<li><i style="background:${h}"></i><span>${l}</span><code>${esc(h)}</code></li>`).join("")}</ul></div>
      <p class="prv-fonts">${esc(T.fd)} en títulos · ${esc(T.fb)} en textos</p>
      ${c.logoUrl?`<div class="prx-logo prv-logos"><div style="background:${T.L}"><img src="${esc(c.logoUrl)}" alt="Logo de ${esc(c.name)}"></div><div style="background:${T.D}"><img src="${esc(c.logoOnDark||c.logoUrl)}" alt="" ${!c.logoOnDark?'style="filter:brightness(0) invert(1)"':""}></div></div>`:""}</article>
    </div>`;
  const rows=docs.map(d=>{const deck=d.kind==="deck";return `<tr><td><b>${esc(d.title||"Sin título")}</b>${d.fileName?`<small>de ${esc(d.fileName)}</small>`:""}</td><td><span class="prv-tag ${deck?"t1":"t2"}">${deck?"Presentación":"Documento"}</span></td><td class="n">${d.pages||"—"}<span class="prv-mob"> ${deck?"láminas":"páginas"} ·</span></td><td class="n">${esc(fmtTs(d.at))}</td>
     <td class="a"><span class="prv-acts"><button class="btn sm ink" data-act="docView" data-id="${esc(d.id)}">Ver</button><button class="btn sm" data-act="docGet" data-id="${esc(d.id)}" data-v="pdf">PDF</button><button class="btn sm" data-act="docGet" data-id="${esc(d.id)}" data-v="html">HTML</button>${deck?`<button class="btn sm" data-act="docGet" data-id="${esc(d.id)}" data-v="pptx">PowerPoint</button>`:""}${S.canWrite?`<button class="btn sm ghost" data-act="docDel" data-id="${esc(d.id)}" aria-label="Borrar ${esc(d.title||"")}">Borrar</button>`:""}</span></td></tr>`}).join("");
  const table=`<article class="prv-p prv-docs"><header class="prv-ph"><div><h2>Documentos de ${esc(c.name)}</h2><p>${docs.length?`${docs.length} ${docs.length===1?"documento":"documentos"} con la marca, listos para bajar.`:"Aún no hay documentos. El primero que subas aparece aquí."}</p></div></header>
     ${docs.length?`<div class="prv-tw"><table class="prv-t"><thead><tr><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col" class="n">Hojas</th><th scope="col" class="n">Fecha</th><th scope="col"><span class="sr">Acciones</span></th></tr></thead><tbody>${rows}</tbody></table></div>`:`<div class="prv-empty"><b>Sin documentos todavía</b><span>Sube un borrador a la derecha y vuelve con el logo, los colores y las letras de ${esc(c.name)}.</span></div>`}</article>`;
  const upload=`<article class="prv-p prv-up"><header class="prv-ph sm"><div><h2>Subir borrador</h2><p>No tiene que estar ordenado. El texto no se cambia.</p></div></header>
     <ol class="prv-steps"><li><b>1</b>Subes el PowerPoint, PDF o Word</li><li><b>2</b>Brandloop lo diseña con la línea de ${esc(c.name)}</li><li><b>3</b>Lo revisas y lo bajas</li></ol>${formC}</article>`;
  const tabs=[["todo","Resumen"],["plan","Plan de marketing"],["docs","Borradores y documentos"]];
  return `<div class="prv">
   <header class="prv-top"><div class="prv-tt"><span class="prv-k">${esc(c.name)}</span><h1>Presentaciones</h1></div>
    <nav class="prv-tabs" role="tablist" aria-label="Ver">${tabs.map(([v,l])=>`<button role="tab" aria-selected="${tab===v}" data-act="prvTab" data-v="${v}">${l}</button>`).join("")}<button role="tab" aria-selected="false" data-act="view" data-v="bdocs">Documentos con marca</button></nav>
    <label class="prv-cta" for="doc-in">${ic("plus")} Subir borrador</label></header>
   ${tab==="todo"?D_.kpis+D_.row2+D_.row3:""}
   ${tab!=="docs"?`<section class="prv-g">${plan}${side}</section>`:""}
   ${open&&tab!=="plan"?`<section class="prv-open">${docPreview(open)}</section>`:""}
   ${tab!=="plan"?`<section class="prv-g">${table}${upload}</section>`:""}
  </div>`;
};
A.prvTab=b=>{S.prvTab=b.dataset.v;render()};

function refreshStage(){const c=client();if(!c)return;const box=document.getElementById("prx-stage");if(!box){render();return}
  const T=theme(c),C=deckOf(c),scs=sceneList(c,C,T);box.innerHTML=stageInner(c,C,T,scs);
  document.querySelectorAll(".prx-th").forEach((b,j)=>b.setAttribute("aria-current",String(j===st().i)));
  const th=document.querySelector('.prx-th[aria-current="true"]'),strip=th&&th.parentElement;if(th&&strip){const l=th.offsetLeft-strip.offsetLeft,r=l+th.offsetWidth;if(l<strip.scrollLeft||r>strip.scrollLeft+strip.clientWidth)strip.scrollTo({left:l-24,behavior:"smooth"})}}
function go(n,abs){const P=st();const N=SLIDE_N.length;const i=abs?n:P.i+n;if(i<0||i>=N)return;P.i=i;refreshStage()}

A.prxGo=b=>go(Number(b.dataset.n)||0);
A.prxTo=b=>go(Number(b.dataset.i)||0,true);
A.prxEdit=()=>{const P=st();P.edit=!P.edit;P.played="";render()};
A.prxShow=()=>{if(st().edit){st().edit=false;render()}const el=document.getElementById("prx-stage");if(!el)return;
  const f=el.requestFullscreen||el.webkitRequestFullscreen;const no=()=>toast("Esta vista no deja abrir pantalla completa. Baje el HTML para presentar.");
  if(!f)return no();try{const r=f.call(el);if(r&&r.catch)r.catch(no)}catch(e){no()}};
A.prxReset=async()=>{const c=client();const P=st();if(!c||!confirm("¿Volver a armar la presentación con los datos de la marca? Se pierden los textos cambiados a mano."))return;
  await write(()=>S.db.doc(`clients/${c.id}/docs/decks`).set({plan:null,updatedAt:Date.now()},{merge:true}),"Listo: se volvió a armar con los datos de la marca");P.saved=null;P.content=null;P.played="";render()};
A.prxDl=b=>download(b.dataset.v);
A.prxSkin=b=>{const c=client();if(!c)return;try{localStorage.setItem("bl-prx-skin-"+c.id,b.dataset.v)}catch(e){}st().played="";render()};
A.prxAI=async()=>{const c=client();const P=st();if(!c||!S.sample)return;P.busy="ai";P.err="";render();
  try{const C=deckOf(c);const prompt=`Reescribe en español sencillo (es-419) los textos de esta presentación "${C.title} ${C.year}" para la marca ${c.name}. Devuelve el MISMO JSON con las mismas llaves y la misma cantidad de elementos; cambia solo los textos (no cambies números de diseño como s, e, p, q, chart ni los montos v del presupuesto). Frases cortas, sin tecnicismos. Usa *asteriscos* para marcar una o dos palabras clave de cada título h. No inventes cifras que no estén en los datos.\n\n${typeof brandCtx==="function"?brandCtx(c):""}\n\nJSON:\n${JSON.stringify(C)}`;
    const r=await S.sample.json(prompt,{cache:false,modelTier:"default"});
    if(!r||!r.cover||!r.diag)throw {message:"La IA no devolvió la presentación completa."};
    const keep=(a,b)=>{if(Array.isArray(a))return a.map((x,i)=>keep(x,b&&b[i]));if(a&&typeof a==="object"){const o={};for(const k in a)o[k]=keep(a[k],b&&b[k]);return o}return typeof a==="string"&&typeof b==="string"&&b.trim()?b:a};
    P.content=keep(C,r);queueSave(c);toast("Textos nuevos listos")}
  catch(e){P.err=e&&e.code?(typeof sampleMsg==="function"?sampleMsg(e.code):"No se pudo reescribir."):(e&&e.message)||"No se pudo reescribir."}
  finally{P.busy="";P.played="";render()}};

document.addEventListener("focusout",e=>{const el=e.target;if(!el||!el.dataset||!el.dataset.prk)return;const c=client();const P=st();if(!c||!P.content)return;
  const v=el.innerText.replace(/\n{3,}/g,"\n\n").trim();if(gp(P.content,el.dataset.prk)===v)return;sp(P.content,el.dataset.prk,v);queueSave(c)});
document.addEventListener("keydown",e=>{if(typeof S==="undefined"||S.view!=="docs"||!S.prx)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  if(!document.getElementById("prx-stage"))return;
  if(e.key==="ArrowRight"||e.key==="PageDown"){e.preventDefault();go(1)}else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();go(-1)}});

/* ---------- archivos ---------- */
async function rasterLogo(src,white){if(!src)return null;const im=await new Promise(res=>{const m=new Image();if(!/^data:/.test(src))m.crossOrigin="anonymous";m.onload=()=>res(m);m.onerror=()=>res(null);m.src=src});if(!im)return null;
  try{const Hh=240,nw=im.naturalWidth||600,nh=im.naturalHeight||200,Ww=Math.min(1600,Math.max(1,Math.round(Hh*nw/nh)));const cv=document.createElement("canvas");cv.width=Ww;cv.height=Hh;const x=cv.getContext("2d");x.drawImage(im,0,0,Ww,Hh);
    if(white){const d=x.getImageData(0,0,Ww,Hh);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=255}x.putImageData(d,0,0)}
    return {data:cv.toDataURL("image/png"),ratio:Ww/Hh}}catch(e){return null}}
async function assets(c){const darkSrc=c.logoOnDark||c.logoUrl;const [lo,ld]=await Promise.all([rasterLogo(c.logoUrl),rasterLogo(darkSrc,!c.logoOnDark)]);return {lo,ld}}
const fname=(c,C,ext)=>`${c.name} - ${C.title||"Presentación"} ${C.year||""}`.replace(/[\\/:*?"<>|]+/g,"").replace(/\s+/g," ").trim()+"."+ext;

function htmlDoc(c,C,T,scs,lg,mode){
  const b=ctxOf(c);const ctx=Object.assign(b,{anim:mode!=="print",logo:lg.lo?lg.lo.data:b.logo,logoDark:lg.ld?lg.ld.data:b.logoDark,logoDarkW:lg.ld?false:b.logoDarkW});
  const slides=scs.map((sc,j)=>slideHTML(sc,T,ctx).replace('class="prx-slide','class="prx-slide'+(mode!=="print"&&j===0?" cur play":""))).join("\n");
  const title=E(`${C.title||"Presentación"} ${C.year||""} · ${c.name}`);
  const head=`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="${fontsURL(T)}"><style>${DECK_CSS}`;
  if(mode==="print")return head+`@page{size:13.333in 7.5in;margin:0}html,body{margin:0;padding:0;background:#fff}.prx-slide{width:13.333in;height:7.5in;aspect-ratio:auto;break-after:page;page-break-after:always}.prx-slide:last-child{break-after:auto;page-break-after:auto}.prx-grain{display:none}</style></head><body>${slides}</body></html>`;
  return head+`html,body{margin:0;height:100%;background:#0b0a09;overflow:hidden;font-family:'${T.fb}',system-ui,sans-serif}
.deck{position:fixed;inset:0;display:grid;place-items:center}
.deck .prx-slide{position:absolute;width:min(100vw,177.78vh);display:none;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.deck .prx-slide.cur{display:block}
.ui{position:fixed;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;gap:10px;padding:14px;opacity:0;transition:opacity .25s ease;z-index:5}
body:hover .ui,.ui:focus-within{opacity:1}
.ui button{width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#16110D;font-size:20px;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)}
.ui button.wide{width:auto;padding:0 18px;border-radius:23px;font-size:15px;font-weight:600}
.bar{position:fixed;left:0;bottom:0;height:4px;background:${T.P};transition:width .4s cubic-bezier(.2,.75,.25,1);z-index:6}
@media print{@page{size:13.333in 7.5in;margin:0}html,body{height:auto;overflow:visible;background:#fff}.deck{position:static;display:block}.deck .prx-slide{display:block!important;position:relative;width:13.333in;height:7.5in;aspect-ratio:auto;box-shadow:none;break-after:page;page-break-after:always}.deck .prx-slide:last-child{break-after:auto}.ui,.bar{display:none}.prx-slide *{animation:none!important}.prx-grain{display:none}}
</style></head><body><main class="deck" aria-live="polite">${slides}</main>
<div class="ui"><button id="pv" aria-label="Lámina anterior">‹</button><button id="fs" class="wide">Pantalla completa</button><button id="nx" aria-label="Lámina siguiente">›</button></div><i class="bar" id="bar"></i>
<script>(function(){var s=[].slice.call(document.querySelectorAll(".deck .prx-slide")),i=0,b=document.getElementById("bar");
function show(n){if(n<0||n>=s.length)return;s[i].classList.remove("cur","play");i=n;void s[i].offsetWidth;s[i].classList.add("cur","play");b.style.width=((i+1)/s.length*100)+"%";try{history.replaceState(null,"","#"+(i+1))}catch(e){}}
document.getElementById("nx").onclick=function(){show(i+1)};document.getElementById("pv").onclick=function(){show(i-1)};
document.getElementById("fs").onclick=function(){var d=document.documentElement;document.fullscreenElement?document.exitFullscreen():(d.requestFullscreen&&d.requestFullscreen())};
document.addEventListener("keydown",function(e){if(e.key==="ArrowRight"||e.key==="PageDown"||e.key===" "){e.preventDefault();show(i+1)}else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();show(i-1)}else if(e.key==="Home")show(0);else if(e.key==="End")show(s.length-1);else if(e.key==="f")document.getElementById("fs").click()});
document.querySelector(".deck").addEventListener("click",function(e){if(e.target.closest&&e.target.closest(".prx-seg"))return;show(e.clientX>innerWidth/3?i+1:i-1)});
var h=parseInt(location.hash.slice(1),10);show(h>0&&h<=s.length?h-1:0)})();<\/script></body></html>`;
}

async function buildPptx(c,C,T,scs,lg){
  if(!window.PptxGenJS)await loadScript(PPTX_SRC);
  const p=new window.PptxGenJS();p.layout="LAYOUT_WIDE";p.title=`${C.title||"Presentación"} ${C.year||""} · ${c.name}`;p.company=c.name;p.author="Brandloop";p.subject=p.title;
  const I=v=>+(v/96).toFixed(4),pt=v=>+(v*.75).toFixed(2),col=h=>String(h||"#000000").replace("#","").toUpperCase();
    scs.forEach(sc=>{const s=p.addSlide();s.background={color:col(sc.dark?T.D:T.W)};
    sc.els.forEach(el=>{
      if(el.t==="rect"||el.t==="ell"){const o={x:I(el.x),y:I(el.y),w:I(Math.max(el.w,.5)),h:I(Math.max(el.h,.5))};
        if(el.fill)o.fill={color:col(el.fill),transparency:el.op!=null?Math.round((1-el.op)*100):0};
        o.line=el.line?{color:col(el.line),width:pt(el.lw||1),transparency:el.op!=null?Math.round((1-el.op)*100):0}:{type:"none"};
        if(el.sh)o.shadow={type:"outer",blur:14,offset:5,angle:90,color:"000000",opacity:sc.dark?.35:.14};
        if(el.t==="rect"&&el.r){o.rectRadius=I(Math.min(el.r,el.w/2,el.h/2))}
        s.addShape(el.t==="ell"?"ellipse":(el.r?"roundRect":"rect"),o)}
      else if(el.t==="line"){const x=Math.min(el.x1,el.x2),y=Math.min(el.y1,el.y2),w=Math.abs(el.x2-el.x1),h=Math.abs(el.y2-el.y1);
        s.addShape("line",{x:I(x),y:I(y),w:I(Math.max(w,.01)),h:I(Math.max(h,.01)),flipV:(el.x2-el.x1)*(el.y2-el.y1)<0,line:{color:col(el.c),width:pt(el.lw||1),dashType:el.dash?"dash":"solid"}})}
      else if(el.t==="img"){const a=el.src==="logoDark"?lg.ld:lg.lo;
        if(!a){s.addText(c.name,{x:I(el.x),y:I(el.y),w:I(el.w),h:I(el.h),fontFace:T.fd,fontSize:pt(26),bold:true,color:col(el.src==="logoDark"?T.L:T.D),align:el.al==="r"?"right":"left",valign:"middle",margin:0});return}
        let w=el.w,h=el.h;if(w/h>a.ratio)w=h*a.ratio;else h=w/a.ratio;const x=el.al==="r"?el.x+el.w-w:el.al==="c"?el.x+(el.w-w)/2:el.x;
        s.addImage({data:a.data,x:I(x),y:I(el.y+(el.h-h)/2),w:I(w),h:I(h),altText:"Logo de "+c.name})}
      else if(el.t==="donut"){s.addChart("doughnut",[{name:"Presupuesto",labels:el.data.map(d=>d.l),values:el.data.map(d=>d.v)}],
        {x:I(el.x),y:I(el.y),w:I(el.w),h:I(el.h),holeSize:Math.round(el.hole*100),chartColors:el.data.map(d=>col(d.c)),showLegend:false,showValue:false,showPercent:false,showLabel:false,showTitle:false,dataBorder:{pt:2,color:col(T.L)},firstSliceAng:0})}
      else if(el.t==="text"){const acc=col(el.acc||el.c||T.P),base=col(el.c||T.D);const rr=[];
        String(el.txt).split("\n").forEach((line,li,arr)=>{const parts=line.split(/\*([^*]+)\*/);const seg=parts.map((t,k)=>({text:t,options:k%2?{color:acc}:{}})).filter(x=>x.text);if(!seg.length)seg.push({text:" ",options:{}});if(li<arr.length-1)seg[seg.length-1].options.breakLine=true;rr.push(...seg)});
        s.addText(rr,{x:I(el.x),y:I(el.y),w:I(el.w),h:I(el.h),fontFace:el.f==="d"?T.fd:T.fb,fontSize:pt(el.s),color:base,bold:!!el.b,align:el.al==="c"?"center":el.al==="r"?"right":"left",valign:el.va==="m"?"middle":el.va==="b"?"bottom":"top",margin:0,lineSpacingMultiple:+((el.lh||1.2)/1.2).toFixed(2),charSpacing:el.ls?pt(el.ls):0,paraSpaceBefore:0,paraSpaceAfter:0,fit:"none"})}
    })});
  return p.write({outputType:"blob"});
}
async function saveBlob(name,blob){
  if(S.dl&&S.dl.save){try{await S.dl.save({filename:name,data:blob,mimeType:blob.type});toast("Listo: "+name);return}catch(e){if(e&&e.code==="declined")return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast("Listo: "+name)}
function printHTML(html){return new Promise((res,rej)=>{const f=document.createElement("iframe");f.setAttribute("aria-hidden","true");f.style.cssText="position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0";
  f.onload=async()=>{try{const w=f.contentWindow;try{await w.document.fonts.ready}catch(e){}await new Promise(r=>setTimeout(r,400));w.focus();w.print();res()}catch(e){rej(e)}finally{setTimeout(()=>f.remove(),60000)}};
  f.srcdoc=html;document.body.appendChild(f)})}
async function files(kind){const c=client();if(!c)throw new Error("sin marca");const T=theme(c),C=deckOf(c),scs=sceneList(c,C,T),lg=await assets(c);
  if(kind==="html")return {name:fname(c,C,"html"),blob:new Blob([htmlDoc(c,C,T,scs,lg,"show")],{type:"text/html;charset=utf-8"})};
  if(kind==="print")return {name:fname(c,C,"pdf"),html:htmlDoc(c,C,T,scs,lg,"print")};
  if(kind==="pptx")return {name:fname(c,C,"pptx"),blob:await buildPptx(c,C,T,scs,lg)};}
async function download(kind){const P=st();if(P.busy)return;P.busy=kind;render();
  try{if(kind==="pdf"){const f=await files("print");toast("Se abre la ventana de imprimir: elija «Guardar como PDF».");await printHTML(f.html)}
    else{const f=await files(kind);await saveBlob(f.name,f.blob)}}
  catch(e){console.error(e);toast(kind==="pptx"?"No se pudo armar el PowerPoint. Intente otra vez.":kind==="pdf"?"Esta vista no deja imprimir. Baje el HTML y use Imprimir > Guardar como PDF.":"No se pudo descargar en esta vista.")}
  finally{P.busy="";render()}}
/* para pruebas: los mismos archivos sin pasar por los botones */
window.BLPres={files,theme,gen};

/* ---------- láminas subidas: también en PowerPoint ----------
   bl-documento arma el mismo deck en PowerPoint (documento.pptx) junto al PDF y al HTML.
   Los decks subidos antes de esto no lo tienen: se avisa que hay que subirlo otra vez. */
try{
 if(typeof docCard==="function"){const _dc=docCard;docCard=function(d){let h=_dc(d);if(d&&d.kind==="deck")h=h.replace(/(data-act="docGet" data-id="[^"]*" data-v="html">[\s\S]*?<\/button>)/,`$1<button class="btn sm" data-act="docGet" data-id="${esc(d.id)}" data-v="pptx">${ic("export")} PowerPoint</button>`);return h}}
 if(typeof docPreview==="function"){const _dp=docPreview;docPreview=function(d){let h=_dp(d);if(d&&d.kind==="deck")h=h.replace(/(data-v="pdf">[\s\S]*?Descargar PDF<\/button>)/,`$1<button class="btn sm" data-act="docGet" data-id="${esc(d.id)}" data-v="pptx">${ic("export")} PowerPoint</button><button class="btn sm" data-act="docGet" data-id="${esc(d.id)}" data-v="html">${ic("export")} HTML</button>`);return h}}
 if(typeof docGet==="function"){const _dg=docGet;docGet=async function(id,kind){if(kind!=="pptx")return _dg(id,kind);const c=client();const d=(S.documents||[]).find(x=>x.id===id);if(!c||!d)return;
   try{const r=await window.BL_FN("bl-documento",{cid:c.id,mode:"enlaces",id,title:d.title||"Presentación"});const u=r&&r.pptx_bajar;
     if(!u){toast("Esta presentación se subió antes de que Brandloop la armara en PowerPoint. Súbela otra vez y sale en los tres formatos.");return}
     const a=document.createElement("a");a.href=u;a.rel="noopener";document.body.appendChild(a);a.click();a.remove()}catch(e){toast("No se pudo descargar. Intenta otra vez.")}}}
}catch(e){console.warn("docs pptx",e)}
})();
