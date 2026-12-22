/* Brújula de marca, ronda 5 (Lu, 22 dic: «en Brújula de marca nada está bien», «lo que pusiste no son valores»).
   Antes los «valores» salían de la lista «sí hacemos» de la marca y el propósito del eslogan. Ya no:
   - Todo sale de clients/<id>/docs/brujula: lo que la marca publica (web, brand book, informe anual) con su fuente.
   - Lo que la marca no ha definido queda «Pendiente», con botón para completarlo. Nada se inventa.
   - Lu y la marca editan cada parte desde su lápiz. Al guardar, el Brand book, el Perfil de marca y la
     Estrategia de pauta leen lo mismo (mbCpModel lee esta brújula).
   Partes: Propósito, Misión, Visión, Promesa de marca, Valores, Personalidad, Tono de voz, A quién le hablamos,
   Diferenciadores. Diseño claro y ordenado al estilo de «Métricas por red»: un tablero arriba y tarjetas. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof A==="undefined")return;
const E=s=>esc(s==null?"":String(s));
const L=x=>Array.isArray(x)?x:[];
const T=x=>x&&typeof x==="object"?String(x.t||"").trim():String(x||"").trim();
const PEN='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>';
const X='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

/* ---------- carga ---------- */
S._bj=S._bj||{};
function bjLoad(c){if(!c||!c.id||!S.db)return {loaded:true,data:null};const o=S._bj[c.id];if(o)return o;
 const n={loaded:false,data:null};S._bj[c.id]=n;
 try{S.db.doc(`clients/${c.id}/docs/brujula`).get().then(d=>{n.data=d.exists?d.data():null}).catch(()=>{}).finally(()=>{n.loaded=true;if(S.cid===c.id)render()})}catch(e){n.loaded=true}
 return n}
window.bjLoad=bjLoad;

/* ---------- partes ---------- */
const PARTS=[
 ["purpose","Propósito","Para qué existe la marca, más allá de vender."],
 ["mission","Misión","Qué hace hoy, para quién y cómo."],
 ["vision","Visión","A dónde quiere llegar."],
 ["promise","Promesa de marca","Lo que promete y su frase de marca."],
 ["values","Valores","Los principios que guían cómo trabaja."],
 ["personality","Personalidad","Cómo es la marca si fuera una persona."],
 ["tone","Tono de voz","Cómo habla y cómo no."],
 ["audience","A quién le hablamos","A quién le habla."],
 ["diff","Diferenciadores","Por qué elegirla y cómo lo demuestra."]];
const AUD=x=>{const t=String(x||"");const j=t.indexOf(":");return j>0?{n:t.slice(0,j).trim(),d:(d=>d.charAt(0).toUpperCase()+d.slice(1))(t.slice(j+1).trim())}:{n:t.trim(),d:""}};
const has=(B,k)=>{if(!B)return false;const v=B[k];if(!v)return false;
 if(k==="values")return L(v.items).some(x=>T(x.name));
 if(k==="personality")return !!(T(v.archetype)||L(v.words).length);
 if(k==="tone")return !!(L(v.words).length||L(v.do).length||L(v.dont).length);
 if(k==="audience")return L(v.items).length>0||!!T(v.t);
 if(k==="diff")return !!(T(v.line)||L(v.items).length);
 if(k==="promise")return !!(T(v.tagline)||T(v.t));
 return !!T(v)};

/* ---------- el modelo que leen Brand book, Perfil de marca y Pauta ---------- */
const _model=window.mbCpModel;
if(typeof _model==="function"){
 window.mbCpModel=function(c,d){const ld=bjLoad(c);const B=ld.data;
  if(!B){const m=_model(c,d);/* los «sí hacemos» no son valores: solo cuentan los valores de verdad */
   if(!(d&&L(d.values).length))m.values=[];if(!(d&&d.purpose))m.purpose=(d&&d.value&&d.value.line)||"";return m}
  const pr=B.promise||{},pe=B.personality||{},to=B.tone||{},df=B.diff||{};
  const dd=L(to.dont),yy=L(to.do);
  return {summary:"",purpose:T(B.purpose),mission:T(B.mission),vision:T(B.vision),promise:T(pr.t)||T(pr.tagline),tagline:T(pr.tagline),
   archetype:T(pe.archetype)?{name:T(pe.archetype),desc:T(pe.desc)}:null,traits:[],words:L(pe.words),
   values:L(B.values&&B.values.items).filter(v=>T(v.name)).map(v=>({name:T(v.name),desc:T(v.desc),proof:""})),
   tone:{words:L(to.words),channels:[],examples:dd.map((x,i)=>({no:x,yes:yy[i]||""})),voice:"",do:yy,dont:dd},
   audience:L(B.audience&&B.audience.items).map(x=>{const a=AUD(x);return {name:a.n,role:a.d,wants:[],pains:[],where:[]}}),
   diff:{line:T(df.line),items:L(df.items).map(x=>({t:x,d:""})),map:[]},
   steps:d?L(d.steps):[],essentials:d?L(d.essentials):[]}}}

/* ---------- estilos ---------- */
(function(){if(document.getElementById("bj5-css"))return;const st=document.createElement("style");st.id="bj5-css";st.textContent=`
.b5{display:flex;flex-direction:column;gap:18px}
.b5-hero{position:relative;overflow:hidden;border-radius:26px;padding:28px 30px;color:#f6f2ec;background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--bP) 34%,#111) 0%,#121014 52%,#0c0b0d 100%);box-shadow:0 20px 50px -26px rgba(0,0,0,.55);display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:28px;align-items:center}
.b5-hero:after{content:"";position:absolute;right:-120px;top:-150px;width:420px;height:420px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--bP) 42%,transparent),transparent 66%);pointer-events:none}
.b5-hero>*{position:relative;z-index:1}
.b5-hero .lg .mb-lg{--h:32px}
.b5-k{display:block;font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:rgba(246,242,236,.6);margin:22px 0 10px}
.b5-q{margin:0;font-size:clamp(22px,2.4vw,31px);line-height:1.25;letter-spacing:-.015em;font-weight:600;color:#fff;max-width:34ch}
.b5-q.pend{color:rgba(246,242,236,.55);font-weight:500}
.b5-tag{display:inline-flex;margin-top:16px;padding:7px 14px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:14.5px;font-weight:600;color:#fff}
.b5-ring{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.b5-ring svg{display:block}.b5-ring b{font:700 30px/1 var(--display);color:#fff}.b5-ring span{font-size:14px;color:rgba(246,242,236,.7);max-width:20ch;line-height:1.35}
.b5-ring circle{fill:none!important}.b5-ring .bar{stroke:rgba(255,255,255,.12)}.b5-ring .val{stroke:var(--bP);transition:stroke-dashoffset .9s cubic-bezier(.2,.7,.2,1)}
.b5-grid{display:grid;gap:16px}.b5-g3{grid-template-columns:repeat(3,minmax(0,1fr))}.b5-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.b5-c{background:var(--panel);border:1px solid var(--line);border-radius:22px;padding:22px 24px;display:flex;flex-direction:column;gap:12px;min-width:0;box-shadow:var(--shadow)}
.b5-c.pend{background:transparent;border-style:dashed;box-shadow:none}
.b5-h{display:flex;align-items:center;justify-content:space-between;gap:10px}
.b5-h h2{margin:0;font:600 19px/1.2 var(--display);letter-spacing:-.01em;display:flex;align-items:center;gap:10px}
.b5-h h2 i{width:10px;height:10px;border-radius:50%;background:var(--bP);flex:none}
.b5-sub{margin:-4px 0 0;color:var(--muted);font-size:14px}
.b5-ed{all:unset;cursor:pointer;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:var(--muted);border:1px solid var(--line);flex:none;transition:background .2s,color .2s}
.b5-ed:hover,.b5-ed:focus-visible{background:var(--inner);color:var(--fg)}
.b5-t{margin:0;font-size:16.5px;line-height:1.55;color:var(--fg)}
.b5-big{margin:0;font:600 20px/1.35 var(--display);letter-spacing:-.01em}
.b5-p{display:inline-flex;align-self:flex-start;font-size:13px;font-weight:600;padding:5px 11px;border-radius:999px;background:var(--inner);color:var(--muted);border:1px solid var(--line)}
.b5-p.pr{background:color-mix(in srgb,var(--bP) 10%,transparent);color:color-mix(in srgb,var(--bP) 70%,var(--fg));border-color:color-mix(in srgb,var(--bP) 30%,transparent)}.b5-hp{margin:0 0 12px;background:rgba(255,255,255,.08);color:rgba(246,242,236,.75);border-color:rgba(255,255,255,.16)}
.b5-p.ck{background:color-mix(in srgb,var(--warn,#e0a100) 14%,transparent);color:color-mix(in srgb,var(--warn,#e0a100) 80%,var(--fg));border-color:color-mix(in srgb,var(--warn,#e0a100) 35%,transparent)}
.b5-pe{margin:0;color:var(--muted);font-size:15px;line-height:1.5}
.b5-add{all:unset;cursor:pointer;align-self:flex-start;font-weight:600;font-size:14.5px;padding:9px 16px;border-radius:999px;background:var(--bP);color:var(--bOn)}
.b5-src{font-size:13px;color:var(--muted);margin-top:auto;padding-top:6px}
.b5-vals{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.b5-v{border-radius:18px;padding:18px;background:color-mix(in srgb,var(--bP) 8%,var(--inner));border:1px solid color-mix(in srgb,var(--bP) 22%,var(--line));display:flex;flex-direction:column;gap:8px}
.b5-v span{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font:700 14px var(--display);background:var(--bP);color:var(--bOn)}
.b5-v b{font:600 18px/1.25 var(--display)}.b5-v p{margin:0;font-size:14.5px;color:var(--muted);line-height:1.45}
.b5-ch{display:flex;flex-wrap:wrap;gap:8px}.b5-ch span{font-size:15px;font-weight:600;padding:7px 14px;border-radius:999px;background:color-mix(in srgb,var(--bP) 10%,var(--inner));border:1px solid color-mix(in srgb,var(--bP) 25%,var(--line))}
.b5-arch{display:flex;flex-direction:column;gap:4px}.b5-arch small{font-size:13px;color:var(--muted)}
.b5-yn{display:grid;grid-template-columns:1fr 1fr;gap:10px}.b5-yn div{border-radius:14px;padding:12px 14px;background:var(--inner);display:flex;flex-direction:column;gap:6px}
.b5-yn b{font-size:13px}.b5-yn .y b{color:var(--ok)}.b5-yn .n b{color:var(--bad)}.b5-yn ul{margin:0;padding-left:18px;font-size:14.5px;line-height:1.45}
.b5-ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;counter-reset:b5}
.b5-ol li{counter-increment:b5;display:grid;grid-template-columns:30px 1fr;gap:10px;align-items:start;font-size:15.5px;line-height:1.45}
.b5-ol li:before{content:counter(b5);width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font:700 13px var(--display);background:color-mix(in srgb,var(--bP) 14%,var(--inner));color:var(--fg)}
.b5-src-l{margin:0;padding:0 0 0 18px;font-size:14px;line-height:1.6;color:var(--muted)}.b5-src-l a{color:inherit}
.b5-det{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:14px 20px}.b5-det summary{cursor:pointer;font-weight:600;font-size:15px}
.b5-au{display:flex;flex-direction:column;gap:12px;margin-top:4px}.b5-au>div{padding:12px 14px;border-radius:14px;background:var(--inner);border:1px solid var(--line)}.b5-au b{font:600 16px/1.25 var(--display);color:var(--fg)}.b5-au p{margin:4px 0 0;font-size:14.5px;line-height:1.45;color:var(--muted)}
.b5-flow{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;align-items:start}
.b5-miss{border-style:dashed;box-shadow:none;background:transparent}
.b5-mchips{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}
.b5-mchips>*{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:4px;padding:14px 16px;border-radius:16px;background:var(--panel);border:1px solid var(--line);transition:border-color .2s,transform .2s}
.b5-mchips div{cursor:default}.b5-mchips button:hover,.b5-mchips button:focus-visible{border-color:var(--bP);transform:translateY(-1px)}
.b5-mchips b{font:600 16px/1.2 var(--display)}.b5-mchips span{font-size:13.5px;color:var(--muted);line-height:1.4}
.b5-hero .lg{display:flex;align-items:center;justify-content:space-between;gap:12px}.b5-hed{color:rgba(246,242,236,.7);border-color:rgba(255,255,255,.18)}.b5-hed:hover{background:rgba(255,255,255,.1);color:#fff}
@media (max-width:900px){.b5-flow>*{grid-column:1/-1!important}}
.b5-dr{position:fixed;inset:0;z-index:10050;display:flex;justify-content:flex-end;background:rgba(5,6,9,.5);backdrop-filter:blur(3px)}
.b5-dr .pn{width:min(500px,100%);height:100%;overflow-y:auto;background:var(--panel);color:var(--fg);padding:26px 24px 30px;display:flex;flex-direction:column;gap:16px;box-shadow:-30px 0 80px rgba(0,0,0,.35);animation:b5in .32s cubic-bezier(.23,1,.32,1) both}
@keyframes b5in{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}
.b5-dr h3{margin:0;font:600 21px/1.2 var(--display);color:var(--fg)}.b5-dr .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
.b5-dr label{display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:14.5px}
.b5-dr label small{font-weight:400;color:var(--muted);font-size:13px}
.b5-dr input,.b5-dr textarea{font:inherit;font-weight:400;font-size:15px;padding:11px 13px;border-radius:12px;border:1px solid var(--line);background:var(--inner);color:var(--fg);resize:vertical}
.b5-dr .ck{flex-direction:row;align-items:center;gap:10px;font-weight:500}
.b5-dr .act{display:flex;gap:10px;margin-top:6px}
.b5-dr .err{color:var(--bad);font-size:14px;margin:0}
@media (max-width:1100px){.b5-g3{grid-template-columns:1fr 1fr}}
@media (max-width:760px){.b5-hero{grid-template-columns:1fr;padding:22px 20px}.b5-ring{flex-direction:row;text-align:left}.b5-g3,.b5-g2{grid-template-columns:1fr}.b5-c{padding:18px}.b5-yn{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.b5-dr .pn{animation:none}.b5-ring .val{transition:none}}
`;document.head.appendChild(st)})();

/* ---------- piezas ---------- */
const canW=()=>!!S.canWrite;
const edBtn=k=>canW()?`<button class="b5-ed" data-act="bjEd" data-v="${k}" aria-label="Editar ${E((PARTS.find(p=>p[0]===k)||[])[1]||"")}">${PEN}</button>`:"";
const src=v=>{const s=v&&typeof v==="object"?String(v.src||""):"";if(!s)return "";const t=v.prop?s.replace(/^Propuesta de Brandloop\s*/i,"").replace(/^basada/,"Basada"):"Fuente: "+s;return `<div class="b5-src">${E(t)}</div>`};
const ckP=v=>!v||typeof v!=="object"?"":v.prop?`<span class="b5-p pr">Propuesta</span>`:v.check?`<span class="b5-p ck">Por confirmar con la marca</span>`:"";
const PEND={purpose:"La marca aún no tiene un propósito escrito.",mission:"La marca aún no tiene una misión escrita.",vision:"La marca aún no tiene una visión escrita.",
 promise:"Falta la frase de marca o la promesa.",values:"La marca aún no ha definido sus valores. Un valor es un principio, como transparencia o servicio; no es un producto ni un beneficio.",
 personality:"Falta describir cómo es la marca: su arquetipo y las palabras que la definen.",tone:"Falta definir cómo habla la marca y cómo no.",audience:"Falta escribir a quién le habla.",diff:"Falta escribir por qué elegirla."};
function card(B,k,body,cls,span){const p=PARTS.find(x=>x[0]===k);const ok=has(B,k);
 return `<article class="b5-c${ok?"":" pend"}${cls?" "+cls:""}" id="b5-${k}"${span?` style="grid-column:span ${span}"`:""}><header class="b5-h"><h2><i></i>${p[1]}</h2>${edBtn(k)}</header><p class="b5-sub">${p[2]}</p>`+
  (ok?body():`<span class="b5-p">Pendiente</span><p class="b5-pe">${PEND[k]}</p>${canW()?`<button class="b5-add" data-act="bjEd" data-v="${k}">Completar</button>`:""}`)+`</article>`}
function ring(n,tot){const r=46,C=2*Math.PI*r,off=C*(1-n/tot);
 return `<div class="b5-ring"><svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label="${n} de ${tot} partes completas"><circle class="bar" cx="56" cy="56" r="${r}" fill="none" stroke-width="9"/><circle class="val" cx="56" cy="56" r="${r}" fill="none" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 56 56)"/><text x="56" y="64" text-anchor="middle" style="font:700 26px var(--display);fill:#fff">${n}/${tot}</text></svg><span>${n===tot?"La brújula está completa.":n+" de "+tot+" partes definidas"}</span></div>`}

/* ---------- vista ---------- */
viewCompass=function(c){
 const ld=bjLoad(c);const k=typeof mbK==="function"?mbK(c):{P:c.color||"#f26a0a",onP:"#fff",DF:"var(--display)"};
 const hd=`<section class="greet"><div class="hello" style="flex:1 1 0;min-width:300px"><h1>Brújula de marca</h1><p class="sub">Quién es ${E(c.name)}, por qué existe y cómo habla.</p></div><div class="row"><button class="btn" data-act="view" data-v="book">Brand book</button><button class="btn" data-act="view" data-v="identity">Identidad visual</button></div></section>`;
 if(!ld.loaded)return hd+`<article class="panel"><div class="thinkrow thinking">${typeof loopSvg==="function"?loopSvg():""} Cargando…</div></article>`;
 const B=ld.data||{};const n=PARTS.filter(p=>has(B,p[0])).length;
 const logo=typeof mbLogo==="function"?mbLogo(c,"h","dark",c.id==="brandloop"?28:32):`<b>${E(c.name)}</b>`;
 const pr=B.promise||{},pe=B.personality||{},to=B.tone||{},df=B.diff||{};
 const DF=`style="font-family:${k.DF}"`;
 const hero=`<section class="b5-hero"><div><div class="lg">${logo}${has(B,"purpose")&&canW()?`<button class="b5-ed b5-hed" data-act="bjEd" data-v="purpose" aria-label="Editar Propósito">${PEN}</button>`:""}</div><span class="b5-k">Para qué existe ${E(c.name)}</span>`+
  (has(B,"purpose")?`${B.purpose&&B.purpose.prop?`<span class="b5-p b5-hp">Propuesta</span>`:""}<blockquote class="b5-q" ${DF}>${E(T(B.purpose))}</blockquote>`:`<p class="b5-q pend">Propósito pendiente de definir.</p>${canW()?`<button class="b5-add" style="margin-top:14px" data-act="bjEd" data-v="purpose">Escribir el propósito</button>`:""}`)+`</div>${ring(n,PARTS.length)}</section>`;
 const txt=key=>()=>`${ckP(B[key])}<p class="b5-t">${E(T(B[key]))}</p>${src(B[key])}`;
 const BODY={
  mission:txt("mission"),
  vision:()=>`${ckP(B.vision)}<p class="b5-big" ${DF}>${E(T(B.vision))}</p>${src(B.vision)}`,
  promise:()=>`${ckP(pr)}${T(pr.tagline)?`<p class="b5-big" ${DF}>${E(T(pr.tagline))}</p>`:""}${T(pr.t)?`<p class="b5-t">${E(T(pr.t))}</p>`:""}${src(pr)}`,
  values:()=>{const vals=L(B.values.items).filter(v=>T(v.name));return `${ckP(B.values)}<div class="b5-vals">${vals.map((v,i)=>`<div class="b5-v"><span>${i+1}</span><b ${DF}>${E(T(v.name))}</b>${T(v.desc)?`<p>${E(T(v.desc))}</p>`:""}</div>`).join("")}</div>${src(B.values)}`},
  personality:()=>`${ckP(pe)}${T(pe.archetype)?`<div class="b5-arch"><small>Arquetipo</small><p class="b5-big" ${DF}>${E(T(pe.archetype))}</p>${T(pe.desc)?`<p class="b5-t">${E(T(pe.desc))}</p>`:""}</div>`:""}${L(pe.words).length?`<div class="b5-ch">${pe.words.map(w=>`<span>${E(w)}</span>`).join("")}</div>`:""}${src(pe)}`,
  tone:()=>`${ckP(to)}${L(to.words).length?`<div class="b5-ch">${to.words.map(w=>`<span>${E(w)}</span>`).join("")}</div>`:""}${L(to.do).length||L(to.dont).length?`<div class="b5-yn">${L(to.do).length?`<div class="y"><b>Así sí</b><ul>${to.do.map(x=>`<li>${E(x)}</li>`).join("")}</ul></div>`:""}${L(to.dont).length?`<div class="n"><b>Así no</b><ul>${to.dont.map(x=>`<li>${E(x)}</li>`).join("")}</ul></div>`:""}</div>`:""}${src(to)}`,
  audience:()=>{const it=L(B.audience.items).map(AUD);const rows=it.some(a=>a.d);return `${ckP(B.audience)}${T(B.audience.t)?`<p class="b5-t">${E(T(B.audience.t))}</p>`:""}${it.length?(rows?`<div class="b5-au">${it.map(a=>`<div><b ${DF}>${E(a.n)}</b>${a.d?`<p>${E(a.d)}</p>`:""}</div>`).join("")}</div>`:`<div class="b5-ch">${it.map(a=>`<span>${E(a.n)}</span>`).join("")}</div>`):""}${src(B.audience)}`},
  diff:()=>`${ckP(df)}${T(df.line)?`<p class="b5-big" ${DF}>${E(T(df.line))}</p>`:""}${L(df.items).length?`<ol class="b5-ol">${df.items.map(x=>`<li>${E(x)}</li>`).join("")}</ol>`:""}${src(df)}`};
 /* las partes completas en tarjetas; lo que falta, junto en una sola tarjeta para no llenar la pantalla de cajas vacías */
 const grp=(keys,span)=>{const f=keys.filter(x=>has(B,x));return f.map((x,i)=>card(B,x,BODY[x],"",span(f.length,i)))};
 const cards=[].concat(grp(["mission","vision","promise"],n=>6/n),grp(["values"],()=>6),grp(["personality","tone","audience","diff"],(n,i)=>n%2&&i===n-1?6:3));
 const miss=PARTS.filter(p=>p[0]!=="purpose"&&!has(B,p[0]));
 const pend=miss.length?`<article class="b5-c b5-miss"><header class="b5-h"><h2><i></i>Por completar</h2></header><p class="b5-pe">${miss.length===1?"Falta esta parte":"Faltan estas "+miss.length+" partes"}. ${canW()?(miss.length===1?"Tócala para completarla.":"Toca cada una para completarla."):"Las completa el equipo con la marca."}${miss.some(p=>p[0]==="values")?" Un valor es un principio, como transparencia o servicio; no es un producto ni un beneficio.":""}</p><div class="b5-mchips">${miss.map(p=>canW()?`<button data-act="bjEd" data-v="${p[0]}"><b>${p[1]}</b><span>${E(p[2])}</span></button>`:`<div><b>${p[1]}</b><span>${E(p[2])}</span></div>`).join("")}</div></article>`:"";
 const body=`<div class="b5-flow">${cards.join("")}</div>${pend}`;
 const srcs=L(B.sources);
 const foot=srcs.length?`<details class="b5-det"><summary>De dónde sale cada dato (${srcs.length})</summary><ul class="b5-src-l">${srcs.map(s=>`<li>${/^https:\/\//.test(s.url||"")?`<a href="${E(s.url)}" target="_blank" rel="noopener">${E(s.label)}</a>`:E(s.label)}</li>`).join("")}</ul></details>`:"";
 const upd=B.updatedAt?`<p class="hint">Actualizado ${E(typeof fmtTs==="function"?fmtTs(B.updatedAt):"")}</p>`:"";
 return hd+`<div class="b5" style="--bP:${E(k.P)};--bOn:${E(k.onP)}">${hero}${body}${foot}${upd}</div>`+drawer(c,B)};

/* ---------- edición ---------- */
const lines=v=>String(v||"").split("\n").map(s=>s.trim()).filter(Boolean);
function fld(id,label,val,help,area){const dk="bj_"+id;const D=S.drafts||{};if(D[dk]!=null)val=D[dk];return `<label>${label}${help?`<small>${help}</small>`:""}${area?`<textarea id="${id}" data-draft="${dk}" rows="${area}">${E(val)}</textarea>`:`<input id="${id}" data-draft="${dk}" value="${E(val)}">`}</label>`}
const clrD=()=>{const D=S.drafts||{};Object.keys(D).forEach(x=>{if(x.indexOf("bj_")===0)delete D[x]})};
function form(k,B){const v=B[k]||{};const s=fld("bjf-src","Fuente",v.src||"","Dónde se publicó o quién lo definió. Ej.: página web, brand book, reunión con la marca.");
 const ck=`<label class="ck"><input type="checkbox" id="bjf-ck" ${v.check?"checked":""}> Falta que la marca lo confirme</label>`;
 if(["purpose","mission","vision"].includes(k))return fld("bjf-t","Texto",T(v),"",4)+s+ck;
 if(k==="promise")return fld("bjf-tag","Frase de marca (tagline)",T(v.tagline),"")+fld("bjf-t","Promesa",T(v.t),"Lo que la marca le promete a su cliente.",3)+s;
 if(k==="values")return fld("bjf-vals","Valores",L(v.items).map(x=>T(x.name)+(T(x.desc)?": "+T(x.desc):"")).join("\n"),"Uno por línea. Si tiene descripción, escríbela después de dos puntos. Ej.: Transparencia: decimos las cosas como son.",7)+s+ck;
 if(k==="personality")return fld("bjf-arch","Arquetipo",T(v.archetype),"Ej.: El Sabio, El Explorador, The Wise Guy.")+fld("bjf-desc","Cómo es",T(v.desc),"",3)+fld("bjf-words","Palabras que la definen",L(v.words).join("\n"),"Una por línea.",4)+s;
 if(k==="tone")return fld("bjf-words","Cómo suena",L(v.words).join("\n"),"Una palabra o frase por línea.",4)+fld("bjf-do","Así sí",L(v.do).join("\n"),"Una por línea.",3)+fld("bjf-dont","Así no",L(v.dont).join("\n"),"Una por línea.",3)+s;
 if(k==="audience")return fld("bjf-t","Texto",T(v.t),"A quién le habla la marca, en una o dos frases.",3)+fld("bjf-items","Grupos",L(v.items).join("\n"),"Uno por línea. Si quieres, escribe después de dos puntos lo que necesita. Ej.: Corredores: un socio que responda a tiempo.",6)+s;
 if(k==="diff")return fld("bjf-line","Posicionamiento",T(v.line),"Una frase.",2)+fld("bjf-items","Diferenciadores",L(v.items).join("\n"),"Uno por línea.",6)+s+ck;
 return ""}
function drawer(c,B){const k=S.bjEd;if(!k||!canW())return "";const p=PARTS.find(x=>x[0]===k);if(!p)return "";
 return `<div class="b5-dr" data-act="bjBg"><div class="pn" role="dialog" aria-modal="true" aria-label="Editar ${E(p[1])}"><div class="hd"><div><h3>${E(p[1])}</h3><p class="b5-sub" style="margin:6px 0 0">${E(p[2])}</p></div><button class="b5-ed" data-act="bjX" aria-label="Cerrar">${X}</button></div>${form(k,B)}${S.bjErr?`<p class="err">${E(S.bjErr)}</p>`:""}<div class="act"><button class="btn ink" data-act="bjSave">Guardar</button><button class="btn" data-act="bjX">Cancelar</button></div></div></div>`}
const val=id=>{const el=document.getElementById(id);return el?el.value:""};
A.bjEd=function(b){clrD();S.bjEd=b.dataset.v;S.bjErr=null;render()};
A.bjX=function(){clrD();S.bjEd=null;S.bjErr=null;render()};
A.bjBg=function(b,e){if(e&&e.target===b){clrD();S.bjEd=null;render()}};
A.bjSave=async function(){const c=typeof client==="function"?client():null;const k=S.bjEd;if(!c||!k)return;
 const ld=bjLoad(c);const B=JSON.parse(JSON.stringify(ld.data||{}));const s=val("bjf-src").trim();const ckEl=document.getElementById("bjf-ck");const ck=!!(ckEl&&ckEl.checked);
 if(["purpose","mission","vision"].includes(k)){const t=val("bjf-t").trim();B[k]=t?{t,src:s,check:ck}:null}
 else if(k==="promise")B.promise={tagline:val("bjf-tag").trim(),t:val("bjf-t").trim(),src:s};
 else if(k==="values")B.values={items:lines(val("bjf-vals")).map(x=>{const i=x.indexOf(":");return i>0?{name:x.slice(0,i).trim(),desc:x.slice(i+1).trim()}:{name:x,desc:""}}),src:s,check:ck};
 else if(k==="personality")B.personality={archetype:val("bjf-arch").trim(),desc:val("bjf-desc").trim(),words:lines(val("bjf-words")),src:s};
 else if(k==="tone")B.tone={words:lines(val("bjf-words")),do:lines(val("bjf-do")),dont:lines(val("bjf-dont")),src:s};
 else if(k==="audience")B.audience={t:val("bjf-t").trim(),items:lines(val("bjf-items")),src:s};
 else if(k==="diff")B.diff={line:val("bjf-line").trim(),items:lines(val("bjf-items")),src:s,check:ck};
 B.ver=1;B.updatedAt=Date.now();B.updatedBy=(S.me&&(S.me.name||S.me.email))||"";
 try{await S.db.doc(`clients/${c.id}/docs/brujula`).set(B);ld.data=B;clrD();S.bjEd=null;S.bjErr=null;render();if(typeof toast==="function")toast("Guardado. El brand book y la pauta ya usan este cambio.")}
 catch(e){console.error("brujula save",e);S.bjErr="No se pudo guardar. Revisa la conexión e inténtalo de nuevo.";render()}};
})();
