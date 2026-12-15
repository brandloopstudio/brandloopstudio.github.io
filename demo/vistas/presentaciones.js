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
  const cur=curOf(c,C);const out=[];
  const hd=(k,txt,dk,w)=>Tx(k,txt,72,56,w||1040,132,46,{c:dk?T.L:T.D,acc:dk?T.A:T.P,b:1,f:"d",lh:1.12,ls:-1.2});
  const logoL=()=>Im("logo",1068,656,140,34,{al:"r"});
  const logoD=()=>Im("logoDark",1068,652,140,38,{al:"r"});
  // 1 · portada
  {const k=C.cover||{},els=[Im("logoDark",72,58,200,46,{al:"l"}),
    Tx("cover.h",k.h,72,176,600,270,82,{c:T.L,acc:T.A,b:1,f:"d",lh:1.02,ls:-2.6,va:"b"}),
    Tx("cover.sub",k.sub,72,470,560,100,22,{c:T.muD,lh:1.42}),
    Tx("cover.date",k.date,72,612,420,30,18,{c:T.A,b:1,ls:.4})];
   const wx=706,wy=128,ww=520,wh=392;
   els.push(Rr(wx,wy,ww,wh,{fill:T.W,r:20,sh:1}),Ov(wx+20,wy+19,11,11,{fill:"#FF5F57"}),Ov(wx+37,wy+19,11,11,{fill:"#FEBC2E"}),Ov(wx+54,wy+19,11,11,{fill:"#28C840"}),
     Tx(null,c.name,wx+80,wy+13,300,24,14,{c:T.mu,b:1}),Rr(wx,wy+48,ww,1.5,{fill:T.ln}));
   A_(k.kpi).slice(0,3).forEach((q,i)=>{const x=wx+20+i*164;els.push(Rr(x,wy+66,152,86,{fill:mix(T.L,T.W,.35),r:12}),Tx("cover.kpi."+i+".v",q.v,x+14,wy+76,126,38,30,{c:T.D,b:1,f:"d",ls:-.6}),Tx("cover.kpi."+i+".l",q.l,x+14,wy+116,126,24,14,{c:T.mu}))});
   els.push(Tx("cover.chartT",k.chartT,wx+20,wy+170,320,24,15,{c:T.D,b:1}));
   const ch=A_(k.chart).slice(0,12),mx=Math.max(1,...ch.map(Number));ch.forEach((v,i)=>{const h=Math.max(8,Math.round((Number(v)||0)/mx*150));els.push(Rr(wx+22+i*40,wy+wh-24-h,26,h,{fill:i>=9?T.P:mix(T.P,T.W,.58),r:6,g:"y"}))});
   const ch2=k.chip||{};els.push(Rr(632,452,262,100,{fill:T.W,r:18,sh:1}),Rr(652,474,6,56,{fill:T.P,r:3}),Tx("cover.chip.v",ch2.v,672,466,204,48,42,{c:T.P,b:1,f:"d",ls:-1.4}),Tx("cover.chip.l",ch2.l,672,514,214,26,15,{c:T.mu}));
   out.push({id:"cover",dark:1,els})}
  // 2 · dónde estamos
  {const k=C.diag||{},els=[hd("diag.h",k.h),logoL()];
   A_(k.stats).slice(0,3).forEach((q,i)=>{const x=72+i*384;els.push(Rr(x,212,368,152,{fill:T.W,r:18,line:T.ln,lw:1}),Tx("diag.stats."+i+".v",q.v,x+28,230,312,66,58,{c:T.P,b:1,f:"d",ls:-1.8}),Tx("diag.stats."+i+".l",q.l,x+28,300,312,50,17,{c:T.mu,lh:1.32}))});
   [["pro","proT",T.W,T.P],["con","conT",mix(T.L,T.D,.04),T.D]].forEach(([a,t,bg,dot],j)=>{const x=72+j*576,y=386;els.push(Rr(x,y,560,248,{fill:bg,r:18,line:T.ln,lw:1}),Ov(x+28,y+33,13,13,{fill:dot}),Tx("diag."+t,k[t],x+52,y+24,480,32,21,{c:T.D,b:1,f:"d"}));
     A_(k[a]).slice(0,3).forEach((s,i)=>{els.push(Rr(x+28,y+84+i*54,18,2,{fill:dot}),Tx("diag."+a+"."+i,s,x+58,y+70+i*54,474,50,18,{c:T.D,lh:1.3,va:"m"}))})});
   out.push({id:"diag",els})}
  // 3 · mercado (el centro es donde ya estamos; cada anillo es un paso más lejos)
  {const k=C.market||{},els=[hd("market.h",k.h,0,600),logoL()];const R=A_(k.rings).slice(0,4),n=R.length;const cx=930,cy=402,rad=[68,132,198,268];
   const fills=[T.P,mix(T.P,T.L,.55),mix(T.P,T.L,.78),mix(T.P,T.L,.9)];
   for(let i=n-1;i>=0;i--)els.push(Ov(cx-rad[i],cy-rad[i],rad[i]*2,rad[i]*2,{fill:fills[i],line:i?T.W:null,lw:3,g:"p"}));
   R.forEach((q,i)=>{if(i)els.push(Tx("market.rings."+i+".n",q.n,cx-130,cy-rad[i]+14,260,28,18,{c:i===1?on(fills[1]):T.D,b:1,f:"d",al:"c"}));else els.push(Tx("market.rings.0.n",q.n,cx-64,cy-18,128,36,16,{c:T.onP,b:1,f:"d",al:"c",va:"m"}))});
   R.forEach((q,i)=>{const y=250+i*96;els.push(Ov(72,y+7,18,18,{fill:fills[i],line:i?T.P:null,lw:1.5}),Tx("market.rings."+i+".n",q.n,104,y,440,32,22,{c:T.D,b:1,f:"d"}),Tx("market.rings."+i+".d",q.d,104,y+34,440,50,17,{c:T.mu,lh:1.32}))});
   out.push({id:"market",els})}
  // 4 · metas
  {const k=C.goals||{},els=[hd("goals.h",k.h),logoL()];
   A_(k.items).slice(0,4).forEach((q,i)=>{const x=72+i*289,y=214,w=269;const p=Math.max(.04,Math.min(1,Number(q.p)||0));
     els.push(Rr(x,y,w,414,{fill:T.W,r:18,line:T.ln,lw:1}),Tx("goals.items."+i+".v",q.v,x+26,y+26,w-52,72,62,{c:T.P,b:1,f:"d",ls:-2.2}),
       Tx("goals.items."+i+".l",q.l,x+26,y+110,w-52,64,22,{c:T.D,b:1,f:"d",lh:1.22}),Tx("goals.items."+i+".d",q.d,x+26,y+184,w-52,110,16,{c:T.mu,lh:1.45}),
       Rr(x+26,y+334,w-52,10,{fill:T.ln,r:5}),Rr(x+26,y+334,Math.round((w-52)*p),10,{fill:T.P,r:5,g:"x"}),
       Tx("goals.items."+i+".from",q.from,x+26,y+356,(w-52)/2,26,15,{c:T.mu}),Tx("goals.items."+i+".to",q.to,x+26+(w-52)/2,y+356,(w-52)/2,26,15,{c:T.D,b:1,al:"r"}))});
   out.push({id:"goals",els})}
  // 5 · estrategia
  {const k=C.strat||{},els=[hd("strat.h",k.h,1),logoD()];const cx=640,cy=436,r=116;
   const box=[[72,236],[848,236],[72,476],[848,476]],bw=360,bh=156;
   box.forEach(([x,y],i)=>{const ex=i%2?x:x+bw,ey=y+bh/2,ang=Math.atan2(ey-cy,ex-cx);els.push(Ln(cx+Math.cos(ang)*(r+22),cy+Math.sin(ang)*(r+22),ex,ey,{c:T.P,lw:2,dash:1}))});
   els.push(Ov(cx-r-22,cy-r-22,(r+22)*2,(r+22)*2,{line:mix(T.P,T.D,.45),lw:2,g:"p"}),Ov(cx-r,cy-r,r*2,r*2,{fill:T.P,g:"p"}),Tx("strat.core",k.core,cx-r+18,cy-r+18,(r-18)*2,(r-18)*2,24,{c:T.onP,b:1,f:"d",al:"c",va:"m",lh:1.18}));
   A_(k.pillars).slice(0,4).forEach((q,i)=>{const [x,y]=box[i];els.push(Rr(x,y,bw,bh,{fill:T.cardD,line:T.lnD,lw:1,r:18}),Tx(null,"0"+(i+1),x+26,y+22,60,28,20,{c:T.A,b:1,f:"d"}),
     Tx("strat.pillars."+i+".t",q.t,x+26,y+52,bw-52,34,23,{c:T.L,b:1,f:"d"}),Tx("strat.pillars."+i+".d",q.d,x+26,y+90,bw-52,54,16,{c:T.muD,lh:1.38}))});
   out.push({id:"strat",dark:1,els})}
  // 6 · recorrido del cliente
  {const k=C.funnel||{},els=[hd("funnel.h",k.h),logoL()];const st=A_(k.steps).slice(0,5),n=st.length||1,gap=20,w=(1136-gap*(n-1))/n;const hs=[236,190,146,108,76];
   st.forEach((q,i)=>{const x=72+i*(w+gap),h=hs[Math.round(i*4/Math.max(1,n-1))]||76,base=478;
     els.push(Rr(x,base-h,w,h,{fill:mix(T.P,T.L,i*.15),r:16,g:"y"}),Tx("funnel.steps."+i+".v",q.v,x,base-h-54,w,48,38,{c:T.D,b:1,f:"d",ls:-1.2}),
       Tx("funnel.steps."+i+".t",q.t,x,500,w,32,22,{c:T.D,b:1,f:"d"}),Tx("funnel.steps."+i+".d",q.d,x,536,w,76,16,{c:T.mu,lh:1.4}));
});
   out.push({id:"funnel",els})}
  // 7 · calendario
  {const k=C.cal||{},els=[hd("cal.h",k.h),logoL()];const x0=344,gw=864,mw=gw/12,top=204;
   for(let q=0;q<4;q++)els.push(Rr(x0+q*3*mw,top-6,3*mw-6,444,{fill:q%2?T.W:mix(T.L,T.W,.45),r:14,op:q%2?.72:1}));
   MC.forEach((m,i)=>els.push(Tx(null,m,x0+i*mw,top+6,mw,24,15,{c:T.mu,b:1,al:"c"})));
   A_(k.rows).slice(0,6).forEach((q,i)=>{const y=top+44+i*64,s=Math.max(1,Math.min(12,Number(q.s)||1)),e=Math.max(s,Math.min(12,Number(q.e)||s)),col=T.ser[(Number(q.p)||i)%6];const bx=x0+(s-1)*mw+4,bw=(e-s+1)*mw-14;
     els.push(Tx("cal.rows."+i+".t",q.t,72,y+4,256,48,18,{c:T.D,b:1,f:"d",lh:1.18,va:"m"}),Rr(bx,y+6,bw,44,{fill:col,r:22,g:"x"}),Tx("cal.rows."+i+".d",q.d,bx+16,y+6,Math.max(40,bw-26),44,bw<200?13:15,{c:on(col),b:1,va:"m",lh:1.08}))});
   out.push({id:"cal",els})}
  // 8 · presupuesto
  {const k=C.budget||{},els=[hd("budget.h",k.h),logoL()];const ps=A_(k.parts).slice(0,6);const tot=ps.reduce((a,p)=>a+(Number(p.v)||0),0)||1,mx=Math.max(1,...ps.map(p=>Number(p.v)||0));
   els.push({t:"donut",x:92,y:206,w:404,h:404,hole:.64,data:ps.map((p,i)=>({l:p.l,v:Number(p.v)||0,c:T.ser[i]}))},
     Tx(null,mon(tot,cur),134,358,320,58,46,{c:T.D,b:1,f:"d",al:"c",ls:-1.4}),Tx("budget.per",k.per,134,418,320,28,18,{c:T.mu,al:"c"}));
   ps.forEach((p,i)=>{const y=222+i*66;els.push(Ov(580,y+12,15,15,{fill:T.ser[i]}),Tx("budget.parts."+i+".l",p.l,608,y+2,330,34,19,{c:T.D,b:1}),
     Tx(null,mon(p.v,cur),940,y+2,170,34,19,{c:T.D,b:1,al:"r"}),Tx(null,Math.round((Number(p.v)||0)/tot*100)+"%",1120,y+2,88,34,18,{c:T.mu,al:"r"}),
     Rr(608,y+44,600,6,{fill:T.ln,r:3}),Rr(608,y+44,Math.round(600*(Number(p.v)||0)/mx),6,{fill:T.ser[i],r:3,g:"x"}))});
   out.push({id:"budget",els})}
  // 9 · cómo medimos
  {const k=C.kpis||{},els=[hd("kpis.h",k.h,1),logoD()];
   A_(k.items).slice(0,4).forEach((q,i)=>{const x=72+i*289,y=218,w=269;const qs=A_(q.q).slice(0,4),bw=(w-52-36)/4;
     els.push(Rr(x,y,w,410,{fill:T.cardD,line:T.lnD,lw:1,r:18}),Tx("kpis.items."+i+".v",q.v,x+26,y+26,w-52,66,56,{c:T.A,b:1,f:"d",ls:-1.8}),
       Tx("kpis.items."+i+".l",q.l,x+26,y+102,w-52,58,21,{c:T.L,b:1,f:"d",lh:1.22}));
     qs.forEach((v,j)=>{const h=Math.max(10,Math.round(110*Math.max(0,Math.min(1,Number(v)||0))));els.push(Rr(x+26+j*(bw+12),y+292-h,bw,h,{fill:j===qs.length-1?T.P:mix(T.P,T.D,.55),r:6,g:"y"}))});
     els.push(Rr(x+26,y+296,w-52,1.5,{fill:T.lnD}),Tx("kpis.items."+i+".how",q.how,x+26,y+312,w-52,80,15,{c:T.muD,lh:1.4}))});
   out.push({id:"kpis",dark:1,els})}
  // 10 · próximos 90 días
  {const k=C.next||{},els=[hd("next.h",k.h),logoL()];
   A_(k.steps).slice(0,3).forEach((q,i)=>{const x=72+i*384,y=226;
     els.push(Tx(null,String(i+1),x,y,120,112,104,{c:T.P,b:1,f:"d",ls:-4,lh:1}));
     if(i<2)els.push(Ln(x+116,y+58,x+372,y+58,{c:mix(T.P,T.L,.5),lw:2,dash:1}));
     els.push(Rr(x,y+136,160,38,{fill:mix(T.P,T.L,.84),r:19}),Tx("next.steps."+i+".w",q.w,x,y+136,160,38,15,{c:mix(T.P,T.D,.35),b:1,al:"c",va:"m"}),
       Tx("next.steps."+i+".t",q.t,x,y+196,340,64,25,{c:T.D,b:1,f:"d",lh:1.18}),Tx("next.steps."+i+".d",q.d,x,y+266,340,110,17,{c:T.mu,lh:1.48}))});
   out.push({id:"next",els})}
  // 11 · cierre
  {const k=C.close||{},els=[Ov(900,250,560,560,{line:mix(T.P,T.D,.5),lw:2,g:"p"}),Ov(990,170,360,360,{line:T.P,lw:2.5,op:.8,g:"p"}),Ov(1150,470,120,120,{fill:T.A,op:.9,g:"p"}),
    Im("logoDark",72,62,200,46,{al:"l"}),
    Tx("close.h",k.h,72,182,920,260,70,{c:T.L,acc:T.A,b:1,f:"d",lh:1.06,ls:-2.2,va:"b"}),
    Tx("close.sub",k.sub,72,470,720,70,22,{c:T.muD,lh:1.42}),
    Tx("close.contact",k.contact,72,606,860,34,21,{c:T.A,b:1})];
   out.push({id:"close",dark:1,els})}
  return out;
}

/* ---------- HTML de una lámina ---------- */
const runs=(t,acc)=>{const parts=String(t).split(/\*([^*]+)\*/);return parts.map((p,i)=>i%2?`<span style="color:${acc}">${E(p)}</span>`:E(p)).join("")};
function slideBg(T,dark){return dark?`background:radial-gradient(58% 85% at 86% 16%,${rgba(T.P,.5)},transparent 62%),radial-gradient(45% 60% at 4% 104%,${rgba(T.A,.2)},transparent 70%),${T.D}`:`background:${T.L}`}
function elHTML(el,T,ctx,i,dark){
  const pos=`left:${P_(el.x,W)};top:${P_(el.y,H)};width:${P_(el.w,W)};height:${P_(el.h,H)}`;
  const an=ctx.anim?` prx-a${el.g?" prx-g"+el.g:""}`:"";const d=ctx.anim?`;--d:${Math.min(i,20)*55}ms`:"";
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
  return `<section class="prx-slide${sc.dark?" dk":""}" data-id="${sc.id}" style="${slideBg(T,sc.dark)}">${sc.dark?'<i class="prx-grain"></i>':""}${svg}${body}</section>`;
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
.prx-seg{transition:stroke-width .25s ease;cursor:default}.prx-seg:hover{stroke-width:21}
.prx-slide.play .prx-a{animation:prxIn .8s cubic-bezier(.2,.75,.25,1) both;animation-delay:var(--d,0ms)}
.prx-slide.play .prx-gy{animation:prxGy .9s cubic-bezier(.2,.75,.25,1) both;animation-delay:calc(var(--d,0ms) + 120ms);transform-origin:50% 100%}
.prx-slide.play .prx-gx{animation:prxGx 1s cubic-bezier(.2,.75,.25,1) both;animation-delay:calc(var(--d,0ms) + 120ms);transform-origin:0 50%}
.prx-slide.play .prx-gp{animation:prxGp 1s cubic-bezier(.2,.75,.25,1) both;animation-delay:var(--d,0ms)}
.prx-slide.play .prx-dn .prx-seg{animation:prxSeg 1.1s cubic-bezier(.3,.7,.2,1) both;animation-delay:calc(200ms + var(--j)*110ms)}
.prx-slide.play .prx-ln line{animation:prxLn 1.2s ease-out both .35s}
@keyframes prxIn{from{opacity:0;transform:translateY(2.2cqw);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
@keyframes prxGy{from{opacity:0;transform:scaleY(0)}to{opacity:1;transform:none}}
@keyframes prxGx{from{opacity:0;transform:scaleX(0)}to{opacity:1;transform:none}}
@keyframes prxGp{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
@keyframes prxSeg{from{stroke-dasharray:0 300}}
@keyframes prxLn{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.prx-slide.play *{animation:none!important}}`;

/* ---------- estilos del visor dentro de la app ---------- */
const APP_CSS=`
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
.prx-more{margin-top:18px}
.prx-more>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:16px}
.prx-more>summary::-webkit-details-marker{display:none}
.prx-more>summary h2{margin:0;font-family:var(--display);font-size:19px}
.prx-more>summary p{margin:4px 0 0;color:var(--muted);font-size:14px}
.prx-more[open]>summary{margin-bottom:14px}
.prx-more[open]>summary .prx-chev{transform:rotate(180deg)}
.prx-chev{transition:transform .2s ease;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;border:1px solid var(--line);flex:none}
@media (max-width:1100px){.prx-body{grid-template-columns:1fr}}
`;
function injectCSS(){if(document.getElementById("prx-css"))return;const s=document.createElement("style");s.id="prx-css";s.textContent=DECK_CSS+APP_CSS;document.head.appendChild(s)}

/* ---------- estado y datos ---------- */
function st(){return S.prx||(S.prx={i:0,cid:null,loading:false,saved:null,src:{},edit:false,busy:"",err:"",played:""})}
async function load(c){const P=st();if(P.cid===c.id||P.loading)return;P.loading=true;P.cid=c.id;P.i=0;P.edit=false;P.saved=null;P.src={};P.err="";P.played="";P.content=null;
  const base=`clients/${c.id}/docs/`;const rd=async n=>{try{const d=await S.db.doc(base+n).get();return d&&d.exists?d.data():null}catch(e){return null}};
  try{const [dk,finance,compsum,funnel,contact]=await Promise.all(["decks","finance","compsum","funnel","contact"].map(rd));
    if(P.cid!==c.id)return;P.saved=dk&&dk.plan&&dk.plan.cover?dk.plan:null;P.src={finance,compsum,funnel,contact};P.content=null}
  finally{P.loading=false;P.played="";if(S.view==="docs")render()}}
function deckOf(c){const P=st();if(!P.content||P.contentCid!==c.id){P.content=JSON.parse(JSON.stringify(P.saved||gen(c,P.src||{})));P.contentCid=c.id}return P.content}
function ctxOf(c,extra){return Object.assign({name:c.name,logo:c.logoUrl||"",logoDark:c.logoOnDark||c.logoUrl||"",logoDarkW:!c.logoOnDark&&!!c.logoUrl},extra||{})}
const gp=(o,k)=>k.split(".").reduce((a,p)=>a==null?a:a[p],o);
function sp(o,k,v){const ps=k.split(".");let a=o;for(let i=0;i<ps.length-1;i++){if(a[ps[i]]==null)a[ps[i]]={};a=a[ps[i]]}a[ps[ps.length-1]]=v}
let saveT=null;
function queueSave(c){clearTimeout(saveT);const cid=c.id;saveT=setTimeout(async()=>{const P=st();if(P.cid!==cid||!S.canWrite)return;
  const data=JSON.parse(JSON.stringify(P.content));try{await S.db.doc(`clients/${cid}/docs/decks`).set({plan:data,updatedAt:Date.now()},{merge:true});P.saved=data}catch(e){toast("No se pudieron guardar los textos.")}},700)}

/* ---------- vista ---------- */
const _origDocs=typeof viewDocs==="function"?viewDocs:null;
const svgI={l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',r:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  chev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>'};
function stageInner(c,C,T,scs){const P=st();const i=Math.max(0,Math.min(scs.length-1,P.i));const key=i+":"+c.id;const play=!P.edit&&P.played!==key;P.played=key;
  return slideHTML(scs[i],T,ctxOf(c,{anim:!P.edit,edit:P.edit})).replace('class="prx-slide','class="prx-slide'+(play?" play":""))+
   `<button class="prx-nav l" data-act="prxGo" data-n="-1" aria-label="Lámina anterior" ${i===0?"disabled":""}>${svgI.l}</button><button class="prx-nav r" data-act="prxGo" data-n="1" aria-label="Lámina siguiente" ${i===scs.length-1?"disabled":""}>${svgI.r}</button><i class="prx-prog" style="width:${((i+1)/scs.length*100).toFixed(2)}%"></i>`}
viewDocs=function(c){
  injectCSS();const P=st();if(P.cid!==c.id&&!P.loading)load(c);
  const T=theme(c);try{if(typeof ensureFontLink==="function")ensureFontLink(fontsURL(T))}catch(e){}
  const C=deckOf(c),scs=scenes(c,C,T);const i=Math.max(0,Math.min(scs.length-1,P.i));P.i=i;
  const ai=S.sample&&!S.sampleOff&&S.canWrite;const busy=P.busy;
  const thumbs=scs.map((sc,j)=>`<button class="prx-th" data-act="prxTo" data-i="${j}" aria-current="${j===i}" aria-label="Ver lámina ${j+1}: ${E(SLIDE_N[j]||"")}">${slideHTML(sc,T,ctxOf(c))}<span>${E(SLIDE_N[j]||"")}</span></button>`).join("");
  const sw=[[T.P,"Principal"],[T.D,"Fondo"],[T.L,"Claro"],[T.A,"Acento"]];
  const dlb=(v,fx,col,t,s)=>`<button class="prx-dlb" data-act="prxDl" data-v="${v}" ${busy?"disabled":""}><span class="fx" style="background:${col}">${fx}</span><span><b>${busy===v?"Preparando…":t}</b><small>${s}</small></span></button>`;
  const orig=_origDocs?_origDocs(c).replace(/^\s*<section class="greet">[\s\S]*?<\/section>/,""):"";
  return `<section class="greet"><div class="hello"><h1>Documentos con la marca</h1><p class="sub">Presentaciones con el logo, los colores y las letras de ${esc(c.name)}. Se cambian los textos y el diseño se queda; se bajan en PDF, HTML y PowerPoint.</p></div>
</section>
   <article class="panel prx-wrap" style="--bc:${T.P}">
    <div class="prx-head"><div><h2>${esc(C.title||"Presentación")} ${esc(C.year||"")}</h2><p>${P.saved?"Textos ya trabajados para "+esc(c.name)+".":"Armada sola con los datos de "+esc(c.name)+": números, competencia, recorrido del cliente y contacto."}</p></div>
     <div class="prx-tools">${S.canWrite?`<button class="btn sm${P.edit?" ink":""}" data-act="prxEdit" aria-pressed="${P.edit}">${P.edit?"Listo, ver diseño":"Editar textos"}</button>`:""}${ai?`<button class="btn sm" data-act="prxAI" ${busy?"disabled":""}>${ic("spark")} ${busy==="ai"?"Reescribiendo…":"Reescribir con IA"}</button>`:""}${P.saved&&S.canWrite&&c.id!=="brandloop"?`<button class="btn sm" data-act="prxReset">Volver a los datos de la marca</button>`:""}<button class="btn sm accent" data-act="prxShow">Presentar</button></div></div>
    ${P.edit?`<p class="prx-edhint">Escriba directo sobre la lámina. Para pintar una palabra con el color de la marca, póngala entre asteriscos: *así*. Se guarda solo.</p>`:""}
    ${P.err?`<div style="margin:0 24px 14px">${errLine(P.err)}</div>`:""}
    <div class="prx-body"><div><div class="prx-stagebox" id="prx-stage">${stageInner(c,C,T,scs)}</div></div>
     <aside class="prx-side">
      <div class="prx-card"><h3>Descargar</h3><div class="prx-dl">${dlb("pdf","PDF","#D93A2B","PDF","Una lámina por hoja, para enviar")}${dlb("html","HTML","#1F6FEB","HTML","Se abre en cualquier navegador")}${dlb("pptx","PPT","#C4462B","PowerPoint","Editable, con los mismos textos")}</div></div>
      <div class="prx-card"><h3>Lo que pone la marca</h3><div class="prx-sw">${sw.map(([h,l])=>`<span><i style="background:${h}"></i>${l}</span>`).join("")}</div>
       <div class="prx-fonts"><b style="font-family:'${T.fd}',var(--display)">Aa</b><span>${esc(T.fd)} en títulos<br>${esc(T.fb)} en textos</span></div>
       ${c.logoUrl?`<div class="prx-logo"><div style="background:${T.L}"><img src="${esc(c.logoUrl)}" alt="Logo de ${esc(c.name)}"></div><div style="background:${T.D}"><img src="${esc(c.logoOnDark||c.logoUrl)}" alt="" ${!c.logoOnDark?'style="filter:brightness(0) invert(1)"':""}></div></div>`:""}</div>
     </aside></div>
    <div class="prx-strip" aria-label="Láminas">${thumbs}</div>
   </article>
   <details class="panel prx-more"${S.docOpen||S.docFile||(S.docRun&&S.docRun.running)?" open":""}><summary><div><h2>Dar formato a un documento propio</h2><p>Suba un Word, PowerPoint, PDF o texto y vuelve con el diseño de ${esc(c.name)}.</p></div><span class="prx-chev" aria-hidden="true">${svgI.chev}</span></summary>${orig}</details>`;
};

function refreshStage(){const c=client();if(!c)return;const box=document.getElementById("prx-stage");if(!box){render();return}
  const T=theme(c),C=deckOf(c),scs=scenes(c,C,T);box.innerHTML=stageInner(c,C,T,scs);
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
function glowJpg(T){const cv=document.createElement("canvas");cv.width=1600;cv.height=900;const x=cv.getContext("2d");x.fillStyle=T.D;x.fillRect(0,0,1600,900);
  const g1=x.createRadialGradient(1376,144,0,1376,144,900);g1.addColorStop(0,rgba(T.P,.5));g1.addColorStop(.62,rgba(T.P,0));x.fillStyle=g1;x.fillRect(0,0,1600,900);
  const g2=x.createRadialGradient(64,936,0,64,936,620);g2.addColorStop(0,rgba(T.A,.2));g2.addColorStop(.7,rgba(T.A,0));x.fillStyle=g2;x.fillRect(0,0,1600,900);
  const d=x.getImageData(0,0,1600,900);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*6;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}x.putImageData(d,0,0);return cv.toDataURL("image/jpeg",.82)}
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
  const glow=glowJpg(T);
  scs.forEach(sc=>{const s=p.addSlide();s.background=sc.dark?{data:glow}:{color:col(T.L)};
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
async function files(kind){const c=client();if(!c)throw new Error("sin marca");const T=theme(c),C=deckOf(c),scs=scenes(c,C,T),lg=await assets(c);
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
})();
