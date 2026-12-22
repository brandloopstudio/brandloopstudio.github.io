/* Brandloop · Subir archivos (pin de Lu, 22 dic 2026: «Stretchy file upload button»).
   Un mismo botón para todas las subidas: una píldora con la nube y «Sube tu archivo».
   - Al arrastrar un archivo encima, la píldora se estira para recibirlo.
   - Mientras sube muestra el nombre, la barra y el porcentaje real de la subida.
   - Al terminar se encoge a «✓ Subido» en verde y vuelve a quedar lista.
   Uso: BLUP.pill({id,label,accept,multiple,size}) arma el botón con su <input type=file id=…>; el código que ya
   escuchaba el «change» de ese input sigue igual. BLUP.start/prog/done/fail cuentan cómo va la subida.
   BLUP.xhr sube a Supabase Storage con progreso real. Carga antes de archivos.js, brandbook.js y presentaciones.js. */
(function(){
"use strict";
const E=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ST={};const T={};
const CLOUD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18.5h-.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.6 8.1 4.75 4.75 0 0 1 17.5 18.5H17"/><path d="M12 20.5v-8M8.8 15.4 12 12.2l3.2 3.2"/></svg>';
const FILE='<svg viewBox="0 0 22 26" aria-hidden="true"><path d="M3 1.5h10.5L20.5 8.5v15a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 23.5v-20A1.5 1.5 0 0 1 3 1.5z" fill="#fff" stroke="rgba(0,0,0,.14)"/><path d="M13.5 1.5v5.5a1.5 1.5 0 0 0 1.5 1.5h5.5" fill="#f1efec" stroke="rgba(0,0,0,.14)"/><path d="M5 9.5h7M5 12.5h10M5 15.5h8" stroke="#d9d6d1" stroke-width="1.6" stroke-linecap="round"/></svg>';
const kindOf=n=>{n=String(n||"").toLowerCase();const m=n.match(/\.([a-z0-9]{2,5})$/);return m?m[1].toUpperCase().slice(0,4):"ARCH"};
const KC={PDF:"#d23f3f",PPTX:"#c4570f",PPT:"#c4570f",DOCX:"#2f6fd1",DOC:"#2f6fd1",HTML:"#e0782b",HTM:"#e0782b",PNG:"#3d6fe0",JPG:"#3d6fe0",JPEG:"#3d6fe0",WEBP:"#3d6fe0",SVG:"#3d6fe0",MP4:"#9b4de0",MOV:"#9b4de0",TXT:"#6f6860",MD:"#6f6860",ZIP:"#6f6860"};

function cls(s){return s?(s.st==="up"?" up":s.st==="done"?" done":s.st==="err"?" err":""):""}
function pill(o){css();const id=String(o.id);const s=ST[id];const p=s&&s.st==="up"?Math.round(s.p||0):0;const k=s?kindOf(s.name):"";
  const lab=o.label||"Suelta tu archivo aquí";
  return `<div class="blup${o.size==="sm"?" sm":""}${o.block?" block":""}${cls(s)}" data-blup="${E(id)}" style="--p:${p}%">
   <span class="blup-pct" aria-hidden="true">${p}%</span>
   <label class="blup-in" for="${E(id)}" tabindex="0" role="button" aria-label="${E(lab)}${o.hint?". "+E(o.hint):""}" ${o.disabled?'aria-disabled="true"':""}>
    <span class="blup-ic">${CLOUD}</span>
    <span class="blup-tx"><span class="blup-l">${E(lab)}</span><span class="blup-f"><span class="blup-doc">${FILE}<i style="--k:${KC[k]||"#6f6860"}">${E(k)}</i></span><b>${E(s&&s.name||"")}</b></span></span>
   </label>
   <span class="blup-ok" role="status">${s&&s.st==="done"?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg>${E(s.msg||"Subido")}`:s&&s.st==="err"?E(s.msg||"No se pudo subir"):""}</span>
   <input type="file" id="${E(id)}" hidden${o.accept?` accept="${E(o.accept)}"`:""}${o.multiple?" multiple":""}${o.disabled?" disabled":""}>
  </div>`}
/* actualiza el botón en pantalla sin volver a pintar la página */
function paint(id){document.querySelectorAll(`[data-blup="${CSS.escape(id)}"]`).forEach(el=>{const s=ST[id];
  el.classList.remove("up","done","err","over");const c=cls(s).trim();if(c)el.classList.add(c);
  const p=s&&s.st==="up"?Math.round(s.p||0):0;el.style.setProperty("--p",p+"%");
  const pc=el.querySelector(".blup-pct");if(pc){pc.textContent=p+"%";pc.classList.toggle("hi",p>=60)}
  const b=el.querySelector(".blup-f b");if(b)b.textContent=s&&s.name||"";
  const k=s?kindOf(s.name):"";const i=el.querySelector(".blup-doc i");if(i){i.textContent=k;i.style.setProperty("--k",KC[k]||"#6f6860")}
  const ok=el.querySelector(".blup-ok");if(ok)ok.innerHTML=s&&s.st==="done"?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17 19 7.5"/></svg>${E(s.msg||"Subido")}`:s&&s.st==="err"?E(s.msg||"No se pudo subir"):""})}
function start(id,name,n){clearTimeout(T[id]);ST[id]={st:"up",name:n>1?`${n} archivos`:String(name||"archivo"),p:2};BLUP.cur=id;paint(id)}
function prog(id,p){const s=ST[id||BLUP.cur];if(!s||s.st!=="up")return;s.p=Math.max(s.p||0,Math.min(99,p));paint(id||BLUP.cur)}
function done(id,msg){clearTimeout(T[id]);ST[id]={st:"done",name:"",msg:msg||"Subido"};paint(id);if(BLUP.cur===id)BLUP.cur=null;T[id]=setTimeout(()=>{delete ST[id];paint(id)},1900)}
function fail(id,msg){clearTimeout(T[id]);ST[id]={st:"err",name:"",msg:msg||"No se pudo subir"};paint(id);if(BLUP.cur===id)BLUP.cur=null;T[id]=setTimeout(()=>{delete ST[id];paint(id)},2400)}
function busy(id){const s=ST[id];return !!(s&&s.st==="up")}

/* subida con progreso real (Supabase Storage, misma sesión de quien está dentro) */
async function xhr(bucket,key,file,type,onp){
  const sb=window.BLSB,url=window.BL_SB_URL,key0=window.BL_SB_KEY;if(!sb||!url)throw new Error("noupload");
  const ss=(await sb.auth.getSession()).data.session;const tk=ss&&ss.access_token;if(!tk)throw new Error("nosession");
  const path=String(key).split("/").map(encodeURIComponent).join("/");
  await new Promise((ok,ko)=>{const x=new XMLHttpRequest();x.open("POST",`${url}/storage/v1/object/${bucket}/${path}`);
    x.setRequestHeader("authorization","Bearer "+tk);if(key0)x.setRequestHeader("apikey",key0);x.setRequestHeader("x-upsert","false");x.setRequestHeader("content-type",type||file.type||"application/octet-stream");x.setRequestHeader("cache-control","max-age=3600");
    x.upload.onprogress=e=>{if(e.lengthComputable&&onp)onp(e.loaded/e.total*100)};
    x.onload=()=>x.status>=200&&x.status<300?ok():ko(Object.assign(new Error("upload "+x.status),{code:x.status}));x.onerror=()=>ko(new Error("network"));x.send(file)});
  return {id:key,url:sb.storage.from(bucket).getPublicUrl(key).data.publicUrl}}

/* arrastrar y soltar sobre el botón: se estira para recibir el archivo */
let overEl=null;
document.addEventListener("dragover",e=>{const z=e.target.closest&&e.target.closest("[data-blup]");if(!z)return;e.preventDefault();if(overEl!==z){overEl&&overEl.classList.remove("over");overEl=z;if(!z.classList.contains("up"))z.classList.add("over")}});
document.addEventListener("dragleave",e=>{const z=e.target.closest&&e.target.closest("[data-blup]");if(z&&!z.contains(e.relatedTarget)){z.classList.remove("over");if(overEl===z)overEl=null}});
document.addEventListener("drop",e=>{const z=e.target.closest&&e.target.closest("[data-blup]");if(!z)return;e.preventDefault();e.stopPropagation();z.classList.remove("over");overEl=null;
  const inp=z.querySelector("input[type=file]");const fs=e.dataTransfer&&e.dataTransfer.files;if(!inp||!fs||!fs.length||inp.disabled||busy(z.dataset.blup))return;
  try{const dt=new DataTransfer();[...fs].slice(0,inp.multiple?50:1).forEach(f=>dt.items.add(f));inp.files=dt.files;inp.dispatchEvent(new Event("change",{bubbles:true}))}catch(err){}},true);
document.addEventListener("keydown",e=>{const l=e.target&&e.target.closest&&e.target.closest(".blup-in");if(!l||(e.key!=="Enter"&&e.key!==" "))return;e.preventDefault();const i=document.getElementById(l.htmlFor);if(i&&!i.disabled)i.click()});
document.addEventListener("click",e=>{const l=e.target&&e.target.closest&&e.target.closest(".blup-in");if(l&&(l.getAttribute("aria-disabled")==="true"||busy(l.htmlFor)))e.preventDefault()},true);

function css(){if(document.getElementById("blup-css"))return;const st=document.createElement("style");st.id="blup-css";st.textContent=`
.blup{color-scheme:light;--h:46px;--seg:#ecebe8;--ring:#fbfaf8;--ink:#1c1b19;--acc:var(--accent,#ff7a1a);position:relative;display:inline-flex;vertical-align:middle;padding:5px;border-radius:999px;background:var(--ring);box-shadow:0 0 0 1px rgba(0,0,0,.06),0 14px 30px -18px rgba(0,0,0,.35);transition:transform .45s cubic-bezier(.34,1.56,.64,1),box-shadow .3s;isolation:isolate}
.blup.sm{--h:36px;padding:4px}.blup.block{display:flex;width:max-content;margin:6px auto}
.blup-in{display:flex;gap:5px;cursor:pointer;color:var(--ink);outline:none;border-radius:999px}
.blup-in:focus-visible{box-shadow:0 0 0 3px var(--acc)}
.blup-in[aria-disabled=true]{cursor:default;opacity:.6}
.blup-ic{width:var(--h);height:var(--h);display:grid;place-items:center;background:var(--seg);border-radius:999px 12px 12px 999px;transition:background .25s,transform .45s cubic-bezier(.34,1.56,.64,1)}
.blup-ic svg{width:42%;height:42%}
.blup-tx{position:relative;height:var(--h);display:flex;align-items:center;padding:0 22px;background:var(--seg);border-radius:12px 999px 999px 12px;font:600 15px/1 var(--body);white-space:nowrap;overflow:hidden;transition:background .25s,padding .35s}
.blup.sm .blup-tx{padding:0 16px;font-size:13px}
.blup-in:hover .blup-ic,.blup-in:hover .blup-tx{background:color-mix(in srgb,var(--seg) 82%,var(--ink))}
.blup-in:active{transform:scale(.97)}
.blup-f{display:none;align-items:center;gap:10px}.blup-f b{font-weight:600;max-width:240px;overflow:hidden;text-overflow:ellipsis}
.blup-doc{position:relative;width:22px;height:26px;flex:none;animation:blupDrop .55s cubic-bezier(.34,1.56,.64,1)}.blup-doc svg{width:100%;height:100%;display:block}
.blup-doc i{position:absolute;left:-4px;bottom:3px;font:800 6.5px/1 var(--body);font-style:normal;color:#fff;background:var(--k);padding:2px 3px;border-radius:3px;letter-spacing:.02em}
.blup-pct{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translate(-50%,6px);font:700 13px/1 var(--body);color:#8f8a83;opacity:0;transition:opacity .2s,transform .3s;pointer-events:none;font-variant-numeric:tabular-nums}
.blup-ok{display:none}
/* arrastrando encima: se estira */
.blup.over{transform:scale(1.07,1.14);box-shadow:0 0 0 2px var(--acc),0 18px 40px -18px rgba(0,0,0,.45)}
.blup.over .blup-ic{background:var(--acc);color:#fff;transform:translateY(-2px)}.blup.over .blup-ic svg{animation:blupBob .9s ease-in-out infinite}
/* subiendo: nombre, barra y porcentaje */
.blup.up .blup-l{display:none}.blup.up .blup-f{display:flex}
.blup.up .blup-tx{padding:0 38px}.blup.up .blup-f{position:relative}.blup.up .blup-doc{position:absolute;left:50%;top:50%;width:30px;height:36px;transform:translate(-50%,-38%);opacity:.32;z-index:-1;animation:blupIn .6s cubic-bezier(.34,1.56,.64,1)}.blup.up .blup-f b{position:relative}
.blup-pct.hi{color:#d39a2b}
.blup.up{animation:blupGoo 1.6s cubic-bezier(.45,0,.2,1) infinite}
@keyframes blupGoo{0%,100%{border-radius:999px;transform:scale(1,1)}30%{border-radius:46% 54% 52% 48%/58% 44% 56% 42%;transform:scale(1.045,.93)}60%{border-radius:54% 46% 44% 56%/44% 58% 42% 56%;transform:scale(.985,1.04)}}
@keyframes blupIn{0%{transform:translate(-50%,-160%) rotate(-10deg);opacity:0}100%{transform:translate(-50%,-38%);opacity:.32}}
.blup.up .blup-pct{opacity:1;transform:translate(-50%,0)}
.blup.up .blup-in{cursor:progress}
/* listo: se encoge a «Subido» */
.blup.done,.blup.err{padding:0;background:transparent;box-shadow:none}
.blup.done .blup-in,.blup.err .blup-in{display:none}
.blup.done .blup-ok,.blup.err .blup-ok{display:inline-flex;align-items:center;gap:8px;height:calc(var(--h) + 10px);padding:0 22px;border-radius:999px;background:#178a4c;color:#fff;font:600 15px/1 var(--body);box-shadow:0 0 0 4px var(--ring),0 14px 30px -16px rgba(23,138,76,.7);animation:blupPop .55s cubic-bezier(.34,1.56,.64,1)}
.blup.sm.done .blup-ok,.blup.sm.err .blup-ok{font-size:13px;padding:0 16px}
.blup-ok svg{width:16px;height:16px}
.blup.err .blup-ok{background:#c8372d;box-shadow:0 0 0 4px var(--ring);animation:blupShake .5s}
.docpill{display:flex;flex-direction:column;align-items:center;gap:10px;padding:22px 12px 16px;border:1.5px dashed var(--line);border-radius:18px;text-align:center}.docpill .hint{font-size:12.5px;color:var(--muted)}
.bfx-pill{display:flex;flex-direction:column;align-items:center;gap:12px;cursor:default}.bfx-pill>span:last-child{font-size:12.5px;color:var(--muted)}
@keyframes blupStretch{0%,100%{transform:scale(1,1)}45%{transform:scale(1.035,.94)}70%{transform:scale(.99,1.03)}}
@keyframes blupBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes blupDrop{0%{transform:translateY(-26px) rotate(-8deg);opacity:0}100%{transform:none;opacity:1}}
@keyframes blupPop{0%{transform:scale(.6,.8);opacity:0}100%{transform:none;opacity:1}}
@keyframes blupShake{0%,100%{transform:none}25%{transform:translateX(-6px)}50%{transform:translateX(5px)}75%{transform:translateX(-3px)}}
@media (prefers-reduced-motion:reduce){.blup,.blup.up,.blup-doc,.blup-ok,.blup.over .blup-ic svg{animation:none!important;transition:none!important}}`;document.head.appendChild(st)}

/* el borrador de Presentaciones se lee en el navegador: al elegirlo queda listo al momento */
document.addEventListener("change",e=>{const el=e.target;if(el&&el.id==="doc-in"&&el.files&&el.files[0]){const ok=/\.(docx|pptx|pdf|txt|md)$/i.test(el.files[0].name);setTimeout(()=>ok?done("doc-in","Listo"):fail("doc-in","Formato no válido"),30)}},true);
window.BLUP={pill,start,prog,done,fail,busy,xhr,css,cur:null};
})();
