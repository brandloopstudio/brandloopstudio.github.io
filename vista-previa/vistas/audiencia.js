/* Audiencia (Plan y estrategia → Audiencia)
   Composición fiel al pin de referencia de Lu (tablero claro tipo "My Activity"):
   - arriba a la izquierda, la tarjeta de la buyer persona activa (avatar, datos en dos columnas y tres indicadores con barra de color);
   - debajo, "Mercado y clientes" en tres fichas pastel (verde lima, verde agua, rosa) que se abren con la flecha;
   - debajo, "Storytelling por cliente": una tarjeta con foto por cada nicho de cliente;
   - a la derecha, la historia del nicho elegido paso a paso como línea de tiempo (gancho, problema, héroe, guía, plan, final feliz y mensaje clave).
   Solo usa lo que la marca ya tiene guardado: el análisis de audiencia (clients/{id}/docs/audience) y las fotos reales
   que se subieron a sus publicaciones. Si no hay foto, la tarjeta lleva el logo de la marca; no se inventa nada.
   Usa globales de app/index.html: S, A, esc, render, ic, loopSvg, emptyBox, errLine, fmtTs, chVar, logoFor, blCopy, toast. */
(function(){
"use strict";
const E=s=>esc(s==null?"":String(s));
const L=x=>Array.isArray(x)?x:[];
const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const inits=n=>String(n||"?").replace(/^(dra?\.|ing\.|lic\.)\s*/i,"").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase();
/* dos textos hablan del mismo nicho si comparten una palabra con peso (más de 3 letras) */
const STOP=new Set(["para","de","del","las","los","con","que","una","uno","por","sus","the","and","empresas","clientes","cliente"]);
const words=s=>norm(s).split(" ").filter(w=>w.length>3&&!STOP.has(w));
function same(a,b){const A=norm(a),B=norm(b);if(!A||!B)return false;if(A.includes(B)||B.includes(A))return true;const wb=new Set(words(b));return words(a).some(w=>wb.has(w))}

const P=(d)=>`<svg class="aud-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I={
  expand:P('<path d="M14 4h6v6"/><path d="M20 4l-7 7"/><path d="M10 20H4v-6"/><path d="M4 20l7-7"/>'),
  next:P('<path d="M9 6l6 6-6 6"/>'),
  prev:P('<path d="M15 6l-6 6 6 6"/>'),
  refresh:P('<path d="M20 11a8 8 0 0 0-14.5-4.6L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.5 4.6L20 16"/><path d="M20 20v-4h-4"/>'),
  pen:P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  copy:P('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'),
  tag:P('<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>'),
  building:P('<rect x="4" y="3" width="11" height="18" rx="1.5"/><path d="M15 9h4a1 1 0 0 1 1 1v11"/><path d="M8 7h3M8 11h3M8 15h3"/>'),
  chat:P('<path d="M4 5h16v11H9l-5 4z"/>'),
  bolt:P('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'),
  quote:P('<path d="M7 7h4v4c0 3-1.5 5-4 6"/><path d="M14 7h4v4c0 3-1.5 5-4 6"/>'),
  flag:P('<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>'),
  storm:P('<path d="M7 17a5 5 0 1 1 .9-9.9A6 6 0 0 1 19 9.5 4 4 0 0 1 18 17z"/><path d="M12 13l-2 4h3l-2 4"/>'),
  user:P('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
  compass:P('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>'),
  steps:P('<path d="M4 18h5v-5h5V8h6"/><circle cx="20" cy="8" r="1.4"/>'),
  trophy:P('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 21h8M9 17h6"/>'),
  spark:P('<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>')
};
/* tonos del pin; en oscuro se apagan un poco pero conservan el texto oscuro */
const TONE={lime:"#d7ef8b",teal:"#8fd4cb",pink:"#f3b3b6"};

/* fotos reales de la marca: las que se subieron a sus publicaciones */
function photos(){const ok=u=>typeof u==="string"&&/^https:\/\//.test(u);const out=[];
  for(const p of L(S.posts)){const u=ok(p.photo)?p.photo:(p.design&&ok(p.design.photo)?p.design.photo:null);if(u&&!out.includes(u))out.push(u);if(out.length>=12)break}
  return out}
function logoHTML(c,dark){let lg=null;try{lg=logoFor(c,!!dark)}catch(e){}
  return lg?`<img class="aud-logo" src="${E(lg.url)}" alt="${E(c.name)}" style="${lg.f?"filter:"+E(lg.f):""}">`:`<b class="aud-logo-t">${E(inits(c.name))}</b>`}
const isDark=()=>{const t=document.documentElement.getAttribute("data-theme");return t?t==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)};

/* nicho → actual, futuro o segmento del mercado */
function kindOf(d,niche){if(L(d.current).some(x=>same(x.name,niche)))return ["cur","Cliente actual"];
  if(L(d.future).some(x=>same(x.name,niche)))return ["fut","Futuro cliente"];return ["seg","Segmento"]}
const personasOf=(d,niche)=>L(d.personas).map((p,i)=>({p,i})).filter(x=>same(x.p.segment,niche)||same(x.p.company,niche));
/* Fotos de referencia para las buyer personas: fotos de stock de Freepik con licencia gratuita (piden crédito, va al pie
   de la página). Las personas son personajes de trabajo, no gente real: la foto solo les da cara.
   Cada una con género (f/m), etapa (jr, mid, sr) para que cuadre con el cargo, proporción de la foto, dónde está la cara
   (centro x, y y alto, en fracción de la foto) para centrarla en cualquier recorte, y su bandeja por nivel socioeconómico:
   ab alto, cm medio alto (C+), c medio (C y C-), de popular (D y E). Al crearse las personas, la IA marca su nivel
   (stratum) y la foto sale sola de esa bandeja. */
const FP="https://img.magnific.com/free-photo/";
const FACES=[
 /* alto (AB) y medio alto (C+): ropa de oficina */
 ["f","mid",FP+"middle-aged-hispanic-business-woman_23-2151020315.jpg",0.667,0.42,0.25,0.14,"ab"],
 ["f","sr",FP+"happy-ethnic-businesswoman-table-office_1098-21290.jpg",0.667,0.55,0.35,0.15,"cm"],
 ["f","jr",FP+"portrait-smiling-young-businesswoman-sitting-office-desk_23-2147943712.jpg",0.667,0.68,0.35,0.16,"cm"],
 ["f","mid",FP+"confident-adult-businesswoman-smiling-camera_1098-21298.jpg",0.667,0.56,0.27,0.15,"ab"],
 ["f","jr",FP+"confident-cheerful-young-businesswoman_1262-20881.jpg",0.667,0.43,0.3,0.15,"cm"],
 ["f","jr",FP+"young-female-glasses-workplace_1301-980.jpg",0.667,0.52,0.18,0.16,"cm"],
 ["f","sr",FP+"front-view-business-woman-office_23-2148411848.jpg",0.667,0.41,0.34,0.14,"ab"],
 ["f","sr",FP+"middle-aged-hispanic-business-person_23-2151099232.jpg",0.667,0.38,0.4,0.12,"ab"],
 ["m","mid",FP+"portrait-good-looking-hispanic-businessman-standing-arms-crossed-outside-office_662251-2067.jpg",1.5,0.55,0.22,0.16,"ab"],
 ["m","jr",FP+"portrait-smiling-corporate-manager-sitting-with-hands-clasped-outside-office_662251-2057.jpg",1.5,0.52,0.16,0.17,"ab"],
 ["m","mid",FP+"positive-confident-businessman-posing-outside_74855-1183.jpg",1.5,0.63,0.31,0.25,"cm"],
 ["m","sr",FP+"smiling-middle-aged-man-posing-camera-standing-park_1262-20437.jpg",1.5,0.63,0.16,0.16,"cm"],
 ["m","jr",FP+"young-attractive-smiling-man-sitting-co-working-open-office-holding-laptop_285396-9047.jpg",0.667,0.52,0.32,0.1,"cm"],
 ["m","sr",FP+"portrait-businessman-working-his-office-businessperson-professional-environment_482257-32745.jpg",0.667,0.37,0.38,0.13,"ab"],
 ["m","sr",FP+"face-happy-male-executive-looking-camera-smiling_1262-14920.jpg",1.5,0.33,0.28,0.25,"ab"],
 ["m","jr",FP+"modern-young-stylish-smiling-man-co-working-office-startup-freelancer-holding-using-tablet_285396-1777.jpg",0.667,0.42,0.28,0.1,"cm"],
 /* medio (C y C-) */
 ["f","mid",FP+"joyful-latin-black-haired-woman-standing-with-arms-folded-near-rack-with-dresses-clothes-shop-looking-camera-smiling-boutique-customer-shop-assistant-concept_74855-11848.jpg",1.5,0.47,0.27,0.25,"c"],
 ["f","sr",FP+"middle-aged-woman-nurse-wearing-uniform-with-stethoscope-looking-camera-positive-happy-smiling-friendly-standing-green-background_141793-21615.jpg",1.5,0.495,0.32,0.22,"c"],
 ["f","jr",FP+"portrait-pretty-medical-nurse-smiling-camera-hospital-office-wearing-blue-uniform-healthcare-practitioner-sitting-desk-using-computer-modern-clinic-looking-monitor-medicine_482257-15886.jpg",0.666,0.52,0.33,0.2,"c"],
 ["f","jr",FP+"portrait-young-female-entrepreneur-cafe-owner-standing-door-entrance-smiling-looking_1258-199348.jpg",1.5,0.54,0.21,0.18,"c"],
 ["m","sr",FP+"he-is-confident-small-business-owner_637285-9324.jpg",1.5,0.74,0.22,0.24,"c"],
 ["m","jr",FP+"young-hispanic-man-smiling-confident-standing-street_839833-15497.jpg",1.5,0.4,0.25,0.25,"c"],
 ["m","mid",FP+"young-latin-man-architect-smiling-confident-standing-with-arms-crossed-gesture-street_839833-2747.jpg",1.25,0.49,0.31,0.14,"c"],
 ["m","mid",FP+"cheerful-attractive-dark-haired-latin-man-posing-kitchen_74855-7991.jpg",1.5,0.49,0.25,0.27,"c"],
 ["m","sr",FP+"portrait-happy-car-service-owner-with-arms-crossed-his-workshop_637285-9434.jpg",1.5,0.69,0.22,0.25,"c"],
 /* popular (D y E) */
 ["f","mid",FP+"business-owner-woman-crossing-arms_53876-128833.jpg",1.5,0.54,0.2,0.2,"de"],
 ["f","mid",FP+"portrait-woman-farmer-selling-healthy-food-local-marketplace-showing-seasonal-fresh-fruits-veggies-farmers-market-young-vendor-preparing-sell-eco-organic-products_482257-62279.jpg",0.666,0.68,0.29,0.12,"de"],
 ["f","jr",FP+"female-staff-standing-with-arms-crossed-super-market_107420-63707.jpg",1.5,0.34,0.25,0.24,"de"],
 ["f","sr",FP+"middle-aged-gardener-woman-apron-hat-holding-mattock-smiling-confident_141793-47096.jpg",1.315,0.6,0.3,0.21,"de"],
 ["f","jr",FP+"female-staff-standing-meat-counter_107420-63669.jpg",1.5,0.36,0.31,0.27,"de"],
 ["f","mid",FP+"smiling-mechanic-standing-with-arms-crossed_1170-2381.jpg",0.666,0.4,0.36,0.18,"de"],
 ["m","jr",FP+"smiling-auto-mechanic-with-wrench-standing-hands-folded-white-background_662251-2939.jpg",1.5,0.44,0.26,0.27,"de"],
 ["m","mid",FP+"happy-young-hispanic-man-holding-couple-jumper-cable-terminals-white-background_662251-3010.jpg",1.5,0.41,0.24,0.27,"de"],
 ["m","jr",FP+"front-view-male-builder-yellow-helmet-smiling-posing-cream-background_140725-27034.jpg",1.5,0.51,0.38,0.2,"de"],
 ["m","sr",FP+"smiling-middle-aged-delivery-man-uniform-cap-points-with-hands-isolated-pink-wall-with-copy-space_141793-83105.jpg",1.272,0.49,0.29,0.26,"de"],
 ["m","mid",FP+"portrait-smiling-car-mechanic-standing-auto-repair-shop-looking-camera_637285-6683.jpg",1.5,0.37,0.34,0.21,"de"]
];
const RF=/\b(directora|gerenta|administradora|coordinadora|jefa|due[ñn]a|doctora|dra|abogada|contadora|ingeniera|licenciada|propietaria|fundadora|emprendedora|compradora|encargada|asesora|supervisora|socia|presidenta|vendedora|medica|enfermera|odontologa|maestra|profesora|arquitecta|disenadora|mam[aá]|madre|se[ñn]ora)\b/;
const RM=/\b(director|administrador|coordinador|due[ñn]o|doctor|dr|abogado|contador|ingeniero|licenciado|propietario|fundador|emprendedor|comprador|encargado|asesor|supervisor|socio|presidente|vendedor|medico|enfermero|odontologo|maestro|profesor|arquitecto|disenador|pap[aá]|padre|se[ñn]or)\b/;
function genderOf(p){const g=String(p.gender||"").toLowerCase();if(/^(f|mujer|femenino)/.test(g))return "f";if(/^(m|h|hombre|masculino)/.test(g))return "m";
  const nm=String(p.name||"").trim();if(/^dra\.?\s/i.test(nm))return "f";if(/^dr\.?\s/i.test(nm))return "m";
  const r=norm(p.role);if(RF.test(r))return "f";if(RM.test(r))return "m";
  const f=norm(String(p.name||"").replace(/^(dra?\.|ing\.|lic\.)\s*/i,"")).split(" ")[0]||"";
  if(/^(andrea|luca|joshua|nicola)$/.test(f))return f==="andrea"?"f":"m";
  if(/a$/.test(f))return "f";if(/(o|os|el|el|an|on|in|or|uis|ge|ue|go|io|lo|to|ro|rto|nd|nz|sto|is)$/.test(f))return "m";return null}
function stageOf(p){const r=norm(p.role+" "+(p.company||""));
  if(/(director|gerente general|ceo|due|fundador|propietari|president|soci|jefe de familia)/.test(r))return "sr";
  if(/(analista|asistente|coordinador|estudiante|junior|freelance|emprendedor|joven)/.test(r))return "jr";return "mid"}
/* nivel socioeconómico: el que marcó la IA; si no viene (personas de antes), se deduce del cargo y la empresa */
const STRATA={ab:"Alto (AB)",cm:"Medio alto (C+)",c:"Medio (C)",de:"Popular (D/E)"};
const lvOf=x=>{const v=String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\s_.]/g,"");
  if(/^(ab|a\/b|a|alto|alta|nivelalto)$/.test(v))return "ab";if(/^(cm|c\+|medioalto|mediaalta)$/.test(v))return "cm";
  if(/^(c|c-|medio|media|mediotipico|mediobajo|mediabaja)$/.test(v))return "c";if(/^(de|d\/e|d|d\+|e|popular|bajo|baja)$/.test(v))return "de";return ""};
function stratOf(p){const v=lvOf(p.stratum||p.nivel);if(v)return v;
  const r=norm(p.role+" "+(p.company||"")+" "+(p.segment||""));
  if(/(ceo|director general|presidente|fundador de|socio de|dueno de empresa|inversionista|gerente general|country manager|vp |vicepresident)/.test(r))return "ab";
  if(/(comerciante|tender|vendedor ambulante|mercado|abarroter|tienda de barrio|operari|obrer|albanil|mecanic|chofer|conductor|repartidor|mensajer|agricultor|campesin|jornaler|mesero|cociner|conserje|guardia|domestic|limpieza|costurer|carpinter|plomer|electricista|taxista|mototaxi)/.test(r))return "de";
  if(/(pyme|pequen|negocio propio|emprendedor|maestr|profesor|enfermer|tecnico|secretari|recepcionista|cajer|asistente|auxiliar|administrador de tienda|taller|estudiante)/.test(r))return "c";
  return "cm"}
/* una foto distinta por persona dentro de la marca, siempre la misma para la misma persona: primero de su bandeja
   (nivel), después la etapa (jr, mid, sr); si su bandeja ya se usó, toma la del nivel vecino */
const NEAR={ab:["ab","cm","c","de"],cm:["cm","ab","c","de"],c:["c","cm","de","ab"],de:["de","c","cm","ab"]};
function facesFor(ps){const used=new Set();return ps.map(p=>{const g=genderOf(p);if(!g)return null;const st=stageOf(p);
  let h=2166136261;const k=String(p.name||"");for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619)}
  for(const lv of NEAR[stratOf(p)]){const free=FACES.map((f,i)=>({f,i})).filter(x=>x.f[0]===g&&x.f[7]===lv&&!used.has(x.i));if(!free.length)continue;
   const same=free.filter(x=>x.f[1]===st);const list=same.length?same:free;const pick=list[(h>>>0)%list.length];used.add(pick.i);return pick.f}
  return null})}
/* la cara al centro: zoom según el tamaño de la cara y posición con unidades del contenedor */
const faceImg=(f,kind,alt)=>{const ty=kind==="tile"?.36:.5;const mx=(2*Math.min(f[4],1-f[4])).toFixed(3);const hy=Math.max(ty/f[5],(1-ty)/(1-f[5])).toFixed(3);
  return `<img class="aud-face" src="${E(f[2])}" alt="${E(alt||"")}" loading="lazy" style="--a:${f[3]};--fx:${f[4]};--fy:${f[5]};--z:${((kind==="tile"?.3:.62)/f[6]).toFixed(3)};--ty:${ty};--mx:${mx};--hy:${hy}">`};
let FACE=[];
const avTone=i=>["var(--accent)","#2f9e8f","#c4566b","#7a8a2a"][i%4];
const avatar=(p,i,cls)=>`<span class="aud-av ${cls||""}" style="--av:${avTone(i)}" aria-hidden="true">${FACE[i]?faceImg(FACE[i],"av"):E(inits(p.name))}</span>`;
const clamp=(i,n)=>n?((i%n)+n)%n:0;

/* ---------- tarjeta de la persona (como la ficha del agente del pin) ---------- */
function personaCard(c,d,ps){const n=ps.length;if(!n)return "";const pi=clamp(S.auP||0,n);const p=ps[pi];
  const K=[["goals","Quiere lograr","pink"],["pains","Le duele","teal"],["objections","Objeciones","lime"]];
  const k=K.some(x=>x[0]===S.auK)?S.auK:"goals";const list=L(p[k]);
  const rows=[
    p.segment?["tag","Segmento",E(p.segment)]:null,
    lvOf(p.stratum)?["user","Nivel socioeconómico",STRATA[lvOf(p.stratum)]]:null,
    p.company?["building","Empresa",E(p.company)]:null,
    L(p.channels).length?["chat","Dónde se informa",L(p.channels).map(ch=>`<span class="aud-ch" style="${chVar(ch)}"><i></i>${E(ch)}</span>`).join("")]:null,
    p.trigger?["bolt","Qué lo hace comprar",E(p.trigger)]:null
  ].filter(Boolean);
  return `<article class="aud-card aud-pc aud-in">
   <div class="aud-pc-top">
    <div class="aud-ph${FACE[pi]?" has":""}" style="--av:${avTone(pi)}">${FACE[pi]?faceImg(FACE[pi],"tile","Foto de referencia de "+p.name):`<span>${E(inits(p.name))}</span>`}<small>Buyer persona ${pi+1} de ${n}</small></div>
    <div class="aud-pc-body">
     <div class="aud-pc-head"><div><h2>${E(p.name)}</h2><p class="aud-sub"><b>${E(p.role||"")}</b>${p.company?" · "+E(p.company):""}</p></div>
      <div class="aud-acts">
       <button class="aud-rb" data-act="ask" data-q="${E("Escribe 3 posts y un correo para "+p.name+" ("+(p.role||"")+"), usando sus dolores y objeciones.")}" title="Crear contenido para ${E(p.name)}" aria-label="Crear contenido para ${E(p.name)}">${I.pen}</button>
       ${n>1?`<button class="aud-rb" data-act="auP" data-v="1" title="Siguiente persona" aria-label="Siguiente persona">${I.next}</button>`:""}
      </div></div>
     <div class="aud-rows">${rows.map(r=>`<div class="aud-row"><span class="aud-ri">${I[r[0]]}</span><div><span class="aud-rl">${r[1]}</span><span class="aud-rv">${r[2]}</span></div></div>`).join("")}</div>
     ${p.quote?`<p class="aud-q">${I.quote}<span>“${E(p.quote)}”</span></p>`:""}
    </div>
   </div>
   <div class="aud-stats" role="tablist" aria-label="Detalle de ${E(p.name)}">${K.map(([key,lab,t])=>`<button role="tab" class="aud-st${k===key?" on":""}" style="--t:${TONE[t]}" data-act="auK" data-v="${key}" aria-selected="${k===key}"><span class="aud-stl">${lab}</span><b>${L(p[key]).length}</b><i></i></button>`).join("")}</div>
   <div class="aud-list" role="tabpanel">${list.length?`<ul>${list.map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p class="aud-muted">Sin datos en este punto.</p>`}</div>
  </article>`}

/* ---------- mercado y clientes (las tres fichas pastel del pin) ---------- */
function summary(d){const m=d.market||{};
  const G=[["seg","Segmentos del mercado",L(m.segments),"lime"],["cur","Clientes actuales",L(d.current),"teal"],["fut","Futuros clientes",L(d.future),"pink"]];
  const open=G.find(g=>g[0]===S.auG);
  return `<article class="aud-card aud-in">
   <div class="aud-ch-head"><h2>Mercado y clientes</h2><span class="aud-pill">Actualizado ${E(fmtTs(d.updatedAt))}</span></div>
   ${m.summary?`<p class="aud-lead">${E(m.summary)}</p>`:""}
   <div class="aud-tiles">${G.map(([k,t,list,tone])=>`<button class="aud-tile${S.auG===k?" on":""}" style="--t:${TONE[tone]}" data-act="auG" data-v="${k}" aria-expanded="${S.auG===k}">
     <span class="aud-tt">${t}</span><span class="aud-rb aud-rb-s" aria-hidden="true">${I.expand}</span>
     <span class="aud-tu">${list.length?E(list.slice(0,2).map(x=>x.name).join(" · ")):"Sin datos"}</span><span class="aud-tn">${list.length}</span></button>`).join("")}</div>
   ${open?`<div class="aud-open aud-in" style="--t:${TONE[open[3]]}">${open[2].length?open[2].map(x=>`<div class="aud-oi"><b>${E(x.name)}</b>${x.description?`<p>${E(x.description)}</p>`:""}${x.approach?`<p class="aud-muted"><b>Cómo llegarle:</b> ${E(x.approach)}</p>`:""}</div>`).join(""):`<p class="aud-muted">Sin datos.</p>`}</div>`:""}
  </article>`}

/* ---------- tarjetas de storytelling por cliente (como "New Objects" del pin) ---------- */
function storyCards(c,d,st,ph){const n=st.length;if(!n)return "";const si=clamp(S.auS||0,n);
  return `<article class="aud-card aud-in">
   <div class="aud-ch-head"><h2>Storytelling por cliente <span class="aud-cnt">(${n})</span></h2><span class="aud-pill">Toca una para ver su historia</span></div>
   <div class="aud-sc">${st.map((s,i)=>{const [kk,kl]=kindOf(d,s.niche);const u=ph.length?ph[i%ph.length]:null;
     return `<button class="aud-scard${i===si?" on":""}" data-act="auS" data-v="${i}" aria-pressed="${i===si}">
      <span class="aud-img">${u?`<img src="${E(u)}" alt="" loading="lazy">`:`<span class="aud-noimg" style="--c:${E(c.color||"#ff7a1a")}">${logoHTML(c,true)}</span>`}
       <span class="aud-badge ${kk}">${kl}</span><span class="aud-rb aud-rb-s aud-rb-w" aria-hidden="true">${I.expand}</span></span>
      <span class="aud-sct"><b>${E(s.niche)}</b><span>${E(s.hook)}</span></span></button>`}).join("")}</div>
  </article>`}

/* ---------- la historia del nicho elegido (como el "Live Feed" del pin) ---------- */
function feed(c,d,st,ph){const n=st.length;if(!n)return "";const si=clamp(S.auS||0,n);const s=st[si];
  const [kk,kl]=kindOf(d,s.niche);const who=personasOf(d,s.niche);const hero=who[0];
  const u=ph.length?ph[si%ph.length]:null;const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const step=(icon,lab,body,i)=>`<li class="aud-fi" style="--d:${i*70}ms"><div class="aud-fl"><span class="aud-fic">${I[icon]}</span><span>${lab}</span></div>${body}</li>`;
  const card=(av,title,sub,text,chips,copy)=>`<div class="aud-fc"><div class="aud-fch">${av}<div class="aud-fct"><b>${title}</b>${sub?`<span>${sub}</span>`:""}</div>${copy?`<button class="aud-rb aud-rb-s" data-act="auCopy" data-t="${E(copy)}" title="Copiar" aria-label="Copiar ${title}">${I.copy}</button>`:""}</div>${text?`<p>${E(text)}</p>`:""}${chips?`<div class="aud-chips">${chips}</div>`:""}</div>`;
  const chip=(t,dark)=>`<span class="aud-chip${dark?" dk":""}">${E(t)}</span>`;
  const icoAv=(k)=>`<span class="aud-av aud-av-i">${I[k]}</span>`;
  const items=[];let k=0;
  items.push(step("flag","Gancho",`<div class="aud-fc aud-fc-img"><span class="aud-img">${u?`<img src="${E(u)}" alt="" loading="lazy">`:`<span class="aud-noimg" style="--c:${E(c.color||"#ff7a1a")}">${logoHTML(c,true)}</span>`}<span class="aud-badge ${kk}">${kl}</span></span>
    <div class="aud-fct"><b>${E(s.niche)}</b></div><p class="aud-hook">${E(s.hook)}</p>
    <div class="aud-chips">${chip("Gancho")}${who.length?`<span class="aud-stack">${who.slice(0,3).map(x=>avatar(x.p,x.i,"sm")).join("")}${who.length>3?`<span class="aud-av sm aud-more">+${who.length-3}</span>`:""}</span>`:""}</div></div>`,k++));
  if(s.villain)items.push(step("storm","Problema",card(icoAv("storm"),"El problema","Lo que le quita el sueño",s.villain,chip("Villano")+chip(kl,1),s.villain),k++));
  if(s.hero)items.push(step("user","Héroe",card(hero?avatar(hero.p,hero.i):icoAv("user"),hero?E(hero.p.name):"Tu cliente",hero?E(hero.p.role||"Buyer persona"):"El héroe de la historia",s.hero,chip("Héroe")+(hero?chip("Buyer persona",1):""),s.hero),k++));
  if(s.guide)items.push(step("compass","Guía",card(`<span class="aud-av aud-av-l">${logoHTML(c,isDark())}</span>`,E(c.name),"La marca guía al héroe",s.guide,chip("Guía"),s.guide),k++));
  if(s.plan)items.push(step("steps","Plan",card(icoAv("steps"),"El plan","Pasos para lograrlo",s.plan,chip("Plan"),s.plan),k++));
  if(s.success)items.push(step("trophy","Final",card(icoAv("trophy"),"El final feliz","Cómo se ve el éxito",s.success,chip("Éxito"),s.success),k++));
  return `<aside class="aud-card aud-feed aud-in" aria-label="Historia de ${E(s.niche)}">
   <div class="aud-ch-head"><h2>Historia</h2><div class="aud-acts">${n>1?`<button class="aud-rb" data-act="auS" data-v="${clamp(si-1,n)}" title="Historia anterior" aria-label="Historia anterior">${I.prev}</button><button class="aud-rb" data-act="auS" data-v="${clamp(si+1,n)}" title="Siguiente historia" aria-label="Siguiente historia">${I.next}</button>`:""}</div></div>
   <p class="aud-muted aud-fsub">${si+1} de ${n} · ${E(s.niche)}</p>
   <div class="aud-fscroll"><ol class="aud-fl-list" data-k="${si}">${items.join("")}</ol></div>
   ${s.message?`<div class="aud-msg"><span class="aud-ri">${I.quote}</span><div><span class="aud-rl">Mensaje clave</span><span class="aud-rv">${E(s.message)}</span></div><button class="aud-rb aud-rb-s" data-act="auCopy" data-t="${E(s.message)}" title="Copiar mensaje" aria-label="Copiar mensaje clave">${I.copy}</button></div>`:""}
   <button class="aud-cta" data-act="storyPost" data-q="${E(s.hook+". "+(s.message||""))}" ${ai?"":"disabled"}>${I.spark} Convertir en carrusel</button>
  </aside>`}

viewAudience=function(c){
  const d=S.audience;const g=S.audRun||{};const ai=S.sample&&!S.sampleOff&&S.canWrite;
  const ps=d?L(d.personas):[];FACE=facesFor(ps);const st=d?L(d.stories).filter(s=>s&&(s.niche||s.hook)):[];const ph=photos();
  const n=ps.length;const pi=clamp(S.auP||0,n);
  /* la entrada animada solo al abrir la página o al cambiar de historia, no en cada clic */
  const first=S.auSeen!==c.id;S.auSeen=c.id;const sk=c.id+":"+clamp(S.auS||0,st.length);const anim=first||S.auSk!==sk;S.auSk=sk;
  const cls="aud"+(first?" aud-first":"")+(anim?" aud-anim":"");
  const head=`<section class="greet aud-head">
    <div class="hello aud-hl"><h1>Audiencia</h1><p class="aud-sub">Mercado, buyer personas y la historia que le contamos a cada cliente de ${E(c.name)}.</p></div>
    <div class="aud-hr">
     ${n?`<div class="aud-online"><span>Buyer personas <span class="aud-cnt">(${n})</span></span><span class="aud-stack">${ps.map((p,i)=>`<button class="aud-av${i===pi?" on":""}" style="--av:${avTone(i)}" data-act="auP" data-to="${i}" aria-pressed="${i===pi}" title="${E(p.name)}" aria-label="Ver a ${E(p.name)}">${FACE[i]?faceImg(FACE[i],"av"):E(inits(p.name))}</button>`).join("")}</span></div>`:""}
     <button class="aud-ai" data-act="genAud" ${ai&&!g.running?"":"disabled"}>${I.spark} ${d?"Actualizar con IA":"Generar con IA"}</button>
    </div></section>`;
  const top=`${S.canWrite?`<form class="aud-ctx aud-in" data-form="audCtx"><label for="au-ctx">Lo que sabes de tus clientes</label><input type="text" id="au-ctx" data-draft="au-ctx-${E(c.id)}" value="${E(c.audCtx||"")}" placeholder="Ej. hoy nos compran desarrolladoras medianas; queremos llegar a inmobiliarias del interior"><button class="aud-save">Guardar</button></form>`:""}
   ${g.running?`<div class="thinkrow thinking">${loopSvg()} Analizando el mercado y armando las personas… <button class="btn sm" data-act="stopAud">${ic("stop")} Detener</button></div>`:""}${g.error?errLine(g.error):""}`;
  if(!d)return `${head}<div class="${cls}">${top}${emptyBox("Aún no hay análisis de audiencia","Genéralo con IA a partir del perfil de marca, las tendencias y la competencia.")}</div>`;
  return `${head}<div class="${cls}">${top}
   <div class="aud-grid">
    <div class="aud-main">${personaCard(c,d,ps)}${summary(d)}${storyCards(c,d,st,ph)}</div>
    ${st.length?feed(c,d,st,ph):`<aside class="aud-card aud-feed">${emptyBox("Sin historias todavía","Al actualizar con IA se arma la historia de cada cliente.")}</aside>`}
   </div>
   <p class="aud-note">Actualizado el ${E(fmtTs(d.updatedAt))}. Es una propuesta de trabajo: valídala con datos reales de ventas.${FACE.some(Boolean)?" Fotos de referencia de las personas: Freepik.":""}${ph.length?"":" Las fotos salen de las publicaciones de la marca; cuando suban fotos, aparecen aquí."}</p></div>`;
};

/* respeta el selector de estrategia por producto o línea (vistas/plan.js) */
if(window.BLP&&typeof window.BLP.wrap==="function")viewAudience=window.BLP.wrap("audience",viewAudience);

A.auP=b=>{const n=L(S.audience&&S.audience.personas).length;if(!n)return;S.auP=b.dataset.to!=null?+b.dataset.to:clamp((S.auP||0)+(+b.dataset.v||1),n);render()};
A.auK=b=>{S.auK=b.dataset.v;render()};
A.auG=b=>{S.auG=S.auG===b.dataset.v?null:b.dataset.v;render()};
A.auS=b=>{S.auS=+b.dataset.v||0;render();if(window.innerWidth<980){const f=document.querySelector(".aud-feed");if(f)f.scrollIntoView({behavior:"smooth",block:"start"})}};
A.auCopy=b=>{try{blCopy(b.dataset.t).then(()=>toast("Copiado")).catch(()=>toast("No se pudo copiar."))}catch(e){}};

document.head.insertAdjacentHTML("beforeend",`<style id="aud-css">
.aud{display:flex;flex-direction:column;gap:18px;--au-r:22px;--au-ink:#14171f}
.aud-i{width:18px;height:18px;flex:none}
.aud-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:4px 4px 0}
.aud-hl h1{font-size:clamp(30px,3.4vw,40px);font-weight:600;letter-spacing:-.02em;line-height:1.05}
.aud-sub{color:var(--muted);font-size:14.5px;margin-top:6px}
.aud-sub b{color:var(--fg);font-weight:600}
.aud-hr{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.aud-online{display:flex;align-items:center;gap:10px;font-weight:600;font-size:14.5px}
.aud-cnt{color:var(--muted);font-weight:500}
.aud-stack{display:inline-flex;align-items:center}
.aud-stack .aud-av{margin-left:-10px;border:2.5px solid var(--panel)}
.aud-stack .aud-av:first-child{margin-left:0}
.aud-av{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;flex:none;font:600 13px/1 var(--display);color:#fff;background:linear-gradient(145deg,color-mix(in srgb,var(--av,var(--accent)) 70%,#fff),var(--av,var(--accent)));padding:0}
button.aud-av{cursor:pointer;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s}
button.aud-av:hover{transform:translateY(-2px)}
button.aud-av.on{box-shadow:0 0 0 2px var(--panel),0 0 0 4px var(--fg)}
.aud-av.sm{width:30px;height:30px;font-size:11px}
.aud-av.aud-more{background:var(--ink);color:var(--on-ink)}
.aud-av-i{background:var(--inner);color:var(--fg)}
.aud-av-l{background:var(--inner);overflow:hidden}
.aud-av-l .aud-logo{max-width:28px;max-height:24px;object-fit:contain}
.aud-av-l .aud-logo-t{color:var(--fg);font-size:12px}
.aud-ai{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid var(--line);background:var(--panel);font-weight:600;font-size:14px;cursor:pointer;box-shadow:var(--shadow);transition:transform .2s,border-color .2s}
.aud-ai:hover:not(:disabled){border-color:var(--fg);transform:translateY(-1px)}
.aud-ai:disabled{opacity:.5;cursor:not-allowed}
.aud-ctx{display:flex;align-items:center;gap:10px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:6px 6px 6px 20px;max-width:760px}
.aud-ctx label{font-size:13px;font-weight:600;white-space:nowrap;color:var(--muted)}
.aud-ctx input{flex:1;min-width:0;border:0;background:transparent;outline:0;font-size:14px;padding:8px 4px}
.aud-save{min-height:38px;padding:0 16px;border-radius:999px;border:0;background:var(--ink);color:var(--on-ink);font-weight:600;cursor:pointer}
.aud-grid{display:grid;grid-template-columns:minmax(0,1.85fr) minmax(300px,1fr);gap:18px;align-items:stretch}
.aud-main{display:flex;flex-direction:column;gap:18px;min-width:0}
.aud-card{background:var(--panel);border:1px solid var(--line);border-radius:var(--au-r);padding:22px;box-shadow:var(--shadow);min-width:0}
.aud-ch-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.aud-ch-head h2{font-size:19px;font-weight:600}
.aud-pill{display:inline-flex;align-items:center;min-height:32px;padding:0 14px;border-radius:999px;border:1px solid var(--line);font-size:12.5px;font-weight:500;color:var(--muted);background:var(--inner);white-space:nowrap}
.aud-lead{font-size:14.5px;color:var(--muted);margin:-4px 0 16px;max-width:70ch}
.aud-muted{color:var(--muted);font-size:13.5px}
.aud-acts{display:flex;gap:8px}
.aud-rb{width:40px;height:40px;border-radius:50%;display:inline-grid;place-items:center;border:1px solid var(--line);background:var(--panel);color:var(--fg);cursor:pointer;flex:none;transition:background .2s,transform .2s}
button.aud-rb:hover{background:var(--inner);transform:translateY(-1px)}
.aud-rb-s{width:34px;height:34px}.aud-rb-s .aud-i{width:15px;height:15px}
.aud-rb-w{background:rgba(255,255,255,.92);border-color:transparent;color:#14171f}
/* persona */
.aud-pc-top{display:grid;grid-template-columns:170px minmax(0,1fr);gap:22px}
.aud-ph{border-radius:18px;min-height:168px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:var(--av);background:linear-gradient(160deg,color-mix(in srgb,var(--av) 16%,var(--panel)),color-mix(in srgb,var(--av) 7%,var(--panel)));border:1px solid color-mix(in srgb,var(--av) 18%,var(--line))}
.aud-ph.has{padding:0;justify-content:flex-end}
.aud-ph.has small{position:relative;margin-bottom:12px}
.aud-av{overflow:hidden}
.aud-av{position:relative;container-type:size}
.aud-ph.has{container-type:size}
.aud-face{position:absolute;max-width:none;display:block;--h:max(calc(var(--z) * 100cqh),calc(var(--hy) * 100cqh),calc(100cqw / (var(--a) * var(--mx))));--w:calc(var(--h) * var(--a));height:var(--h);width:var(--w);left:clamp(calc(100cqw - var(--w)),calc(50cqw - var(--fx) * var(--w)),0px);top:clamp(calc(100cqh - var(--h)),calc(var(--ty) * 100cqh - var(--fy) * var(--h)),0px)}
.aud-ph span{font:600 54px/1 var(--display);letter-spacing:-.02em}
.aud-ph small{font-size:11.5px;font-weight:600;color:var(--fg);background:var(--panel);padding:4px 10px;border-radius:999px;box-shadow:0 2px 8px rgba(20,25,40,.08)}
.aud-pc-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
.aud-pc-head h2{font-size:22px;font-weight:600}
.aud-pc-head .aud-sub{margin-top:4px}
.aud-rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 22px;margin-top:16px}
.aud-row{display:flex;gap:10px;align-items:flex-start;min-width:0}
.aud-ri{color:var(--muted);margin-top:1px;display:inline-flex}
.aud-rl{display:block;font-size:11.5px;color:var(--muted);font-weight:500}
.aud-rv{display:flex;flex-wrap:wrap;gap:6px;font-size:14px;line-height:1.4;margin-top:2px}
.aud-ch{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;padding:3px 10px;border-radius:999px;border:1px solid var(--line)}
.aud-ch i{width:7px;height:7px;border-radius:50%;background:var(--chc,var(--accent))}
.aud-q{display:flex;gap:10px;margin-top:16px;font-size:14px;color:var(--fg);font-style:italic;padding:12px 14px;border-radius:14px;background:var(--inner)}
.aud-q .aud-i{color:var(--accent)}
.aud-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:20px;padding-top:16px;border-top:1px solid var(--line)}
.aud-st{all:unset;cursor:pointer;display:flex;flex-direction:column;gap:6px;padding:4px 2px 0;position:relative;border-radius:8px}
.aud-st:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
.aud-stl{font-size:12.5px;color:var(--muted)}
.aud-st b{font:600 22px/1 var(--display)}
.aud-st i{display:block;height:4px;border-radius:4px;background:var(--t);opacity:.55;transition:opacity .25s,height .25s}
.aud-st.on i,.aud-st:hover i{opacity:1;height:5px}
.aud-st.on .aud-stl{color:var(--fg);font-weight:600}
.aud-list{margin-top:14px}
.aud-list ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
.aud-list li{padding:12px 14px;border-radius:14px;background:var(--inner);font-size:14px;line-height:1.45}
/* fichas pastel */
.aud-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.aud-tile{all:unset;box-sizing:border-box;cursor:pointer;position:relative;min-height:150px;padding:18px;border-radius:20px;background:var(--t);color:var(--au-ink);display:flex;flex-direction:column;transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.aud-tile:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(20,25,40,.12)}
.aud-tile:focus-visible{outline:2px solid var(--au-ink);outline-offset:3px}
.aud-tile.on{box-shadow:0 0 0 2px var(--panel),0 0 0 4px var(--au-ink)}
.aud-tt{font-weight:600;font-size:15px;line-height:1.25;max-width:70%}
.aud-tile .aud-rb{position:absolute;top:14px;right:14px;background:rgba(255,255,255,.55);border-color:transparent;color:var(--au-ink)}
.aud-tu{margin-top:auto;font-size:12px;opacity:.7;max-width:72%;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.aud-tn{position:absolute;right:14px;bottom:14px;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:rgba(0,0,0,.08);font:600 15px/1 var(--display)}
.aud-open{margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}
.aud-oi{padding:14px 16px;border-radius:16px;border:1px solid var(--line);border-left:5px solid var(--t);display:flex;flex-direction:column;gap:6px;font-size:14px}
/* tarjetas de historias */
.aud-sc{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.aud-scard{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;border-radius:20px;overflow:hidden;border:1px solid var(--line);background:var(--panel);transition:transform .3s cubic-bezier(.2,.8,.2,1),box-shadow .3s}
.aud-scard:hover{transform:translateY(-3px);box-shadow:0 14px 28px rgba(20,25,40,.12)}
.aud-scard:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.aud-scard.on{box-shadow:0 0 0 2px var(--accent)}
.aud-img{position:relative;display:block;aspect-ratio:16/10;overflow:hidden;border-radius:16px;margin:8px 8px 0;background:var(--inner)}
.aud-img img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.aud-scard:hover .aud-img img{transform:scale(1.04)}
.aud-noimg{position:absolute;inset:0;display:grid;place-items:center;background:radial-gradient(120% 120% at 20% 10%,color-mix(in srgb,var(--c) 75%,#fff),var(--c) 55%,color-mix(in srgb,var(--c) 70%,#000))}
.aud-noimg .aud-logo{max-width:46%;max-height:38%;object-fit:contain}
.aud-noimg .aud-logo-t{color:#fff;font:600 28px/1 var(--display)}
.aud-img .aud-rb{position:absolute;top:10px;right:10px}
.aud-badge{position:absolute;top:10px;left:10px;font-size:11.5px;font-weight:600;padding:4px 10px;border-radius:999px;color:#fff;background:#14171f}
.aud-badge.cur{background:#3bab6a}.aud-badge.fut{background:#e06a6a}
.aud-sct{display:flex;flex-direction:column;gap:4px;padding:12px 16px 16px}
.aud-sct b{font-size:15px;font-weight:600}
.aud-sct span{font-size:13px;color:var(--muted);line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
/* historia (feed) */
.aud-feed{background:color-mix(in srgb,var(--panel) 92%,var(--inner));contain:size;min-height:680px;display:flex;flex-direction:column}
.aud-fscroll{flex:1;min-height:0;overflow-y:auto;margin:0 -8px;padding:0 8px 6px;scrollbar-width:thin;-webkit-mask-image:linear-gradient(#000 calc(100% - 28px),transparent);mask-image:linear-gradient(#000 calc(100% - 28px),transparent)}
.aud-fsub{margin:-8px 0 14px}
.aud-fl-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:12px}
.aud-fi{display:grid;grid-template-columns:56px minmax(0,1fr);gap:10px}
.aud-anim .aud-fi{animation:auUp .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d)}
.aud-fl{display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:6px;font-size:11px;font-weight:600;color:var(--muted);text-align:center}
.aud-fic{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--inner);color:var(--fg)}
.aud-fic .aud-i{width:16px;height:16px}
.aud-fc{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:8px}
.aud-fc>p{font-size:13.5px;line-height:1.45}
.aud-fc .aud-img{margin:0;border-radius:12px}
.aud-hook{font-weight:500}
.aud-fch{display:flex;align-items:center;gap:10px}
.aud-fct{display:flex;flex-direction:column;min-width:0;flex:1}
.aud-fct b{font-size:14.5px;font-weight:600}
.aud-fct span{font-size:12px;color:var(--muted)}
.aud-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.aud-chips .aud-stack{margin-left:auto}
.aud-chip{font-size:11.5px;font-weight:500;padding:3px 10px;border-radius:999px;border:1px solid var(--line)}
.aud-chip.dk{background:var(--inner);border-color:transparent;margin-left:auto}
.aud-msg{display:flex;align-items:center;gap:10px;margin-top:14px;padding:10px 10px 10px 14px;border-radius:999px;background:var(--inner)}
.aud-msg>div{flex:1;min-width:0}
.aud-msg .aud-rv{font-size:13.5px}
.aud-cta{margin-top:12px;width:100%;min-height:46px;display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;border:0;background:var(--ink);color:var(--on-ink);font-weight:600;cursor:pointer;transition:transform .2s}
.aud-cta:hover:not(:disabled){transform:translateY(-1px)}
.aud-cta:disabled{opacity:.45;cursor:not-allowed}
.aud-note{font-size:12.5px;color:var(--muted);padding:0 4px}
.aud-logo{display:block}
/* entradas: fade in + slide up con ease */
.aud-first .aud-in{animation:auUp .55s cubic-bezier(.2,.8,.2,1) both}
.aud-first .aud-main>.aud-in:nth-child(2){animation-delay:.06s}.aud-first .aud-main>.aud-in:nth-child(3){animation-delay:.12s}
.aud-open.aud-in{animation:auUp .4s cubic-bezier(.2,.8,.2,1) both}
@keyframes auUp{from{opacity:0;transform:translateY(14px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
@media (prefers-reduced-motion:reduce){.aud-in,.aud-fi,.aud-open{animation:none!important}.aud-tile,.aud-scard,.aud-img img{transition:none}}
/* oscuro: las fichas pastel bajan un poco su brillo */
:root[data-theme="dark"] .aud-tile{background:color-mix(in srgb,var(--t) 82%,#000)}
:root[data-theme="dark"] .aud-scard:hover,:root[data-theme="dark"] .aud-tile:hover{box-shadow:0 14px 28px rgba(0,0,0,.45)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .aud-tile{background:color-mix(in srgb,var(--t) 82%,#000)}}
/* tablet y celular */
@media (max-width:1100px){.aud-grid{grid-template-columns:minmax(0,1fr)}.aud-feed{contain:none;min-height:0}.aud-fscroll{overflow:visible;-webkit-mask-image:none;mask-image:none}}
@media (max-width:700px){
 .aud-card{padding:16px;border-radius:18px}
 .aud-pc-top{grid-template-columns:1fr;gap:14px}
 .aud-ph{min-height:120px;flex-direction:row;justify-content:flex-start;padding:0 18px}
.aud-ph span{font-size:40px}
 .aud-rows{grid-template-columns:1fr}
 .aud-tiles{grid-template-columns:1fr}
 .aud-tile{min-height:112px}
 .aud-stats{gap:10px}.aud-st b{font-size:19px}
 .aud-ctx{border-radius:18px;flex-wrap:wrap;padding:10px 12px}.aud-ctx label{width:100%}
 .aud-head{align-items:flex-start}
 .aud-fi{grid-template-columns:44px minmax(0,1fr)}
 .aud-sc{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin:0 -16px;padding:2px 16px 8px;scrollbar-width:none}
 .aud-sc::-webkit-scrollbar{display:none}
 .aud-scard{flex:0 0 78%;scroll-snap-align:start}
 .aud-ch-head .aud-pill{display:none}
 .aud-ph{min-height:96px}
 .aud-ph.has{min-height:210px;align-items:flex-end;padding:0}
 .aud-ph.has small{margin:0 12px 12px 0}
}
</style>`);
})();
