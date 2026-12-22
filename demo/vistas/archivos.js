/* Brandloop · Archivos de la marca (Lu, 22 dic 2026).
   En Conexiones, dos espacios nuevos:
   1) «Archivos de la marca» (solo la administradora): por marca, sube brand books (PDF o HTML), ideas de posts,
      posts listos para acomodar en la parrilla y otros archivos, o pega enlaces de Drive. Un brand book en PDF o HTML
      se puede poner como el Brand book que ve la marca («Usar como brand book»).
      Lista: clients/<cid>/archivos (cifrada con la llave de la marca, como los posts). Archivos: bucket assets,
      ruta marcas/<cid>/<categoría>/… (nombre con parte aleatoria). Nada de esto va al repositorio.
   2) «Fotos y videos de la marca» (todos): el enlace de la carpeta de Drive donde la marca deja sus fotos y videos
      (clients/<cid>.driveLink). Lo puede guardar la marca o la administradora.
   Carga antes de vistas/brandbook.js. */
(function(){
"use strict";
if(typeof S==="undefined")return;
try{if(typeof SECRET_COLS!=="undefined")SECRET_COLS.add("archivos")}catch(e){}
const E=s=>(typeof esc==="function"?esc(s):String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
const adm=()=>typeof ofAdm==="function"?ofAdm():false;
const MAXB=50e6,MAXPDF=300e6;const maxOf=f=>/\.pdf$/i.test(f.name||"")||/pdf/.test(f.type||"")?MAXPDF:MAXB;
const CATS=[["brandbook","Brand book","El manual de la marca en PDF o HTML. Uno de ellos puede ser el Brand book que ve la marca."],
  ["ideas","Ideas de posts","Referencias, fotos e ideas para el contenido."],
  ["posts","Posts por acomodar","Piezas terminadas que luego se acomodan en la parrilla."],
  ["otros","Otros","Lo demás de la marca: logos, fotos, documentos."]];
const BF={list:{},busy:{},up:null,rm:null,link:false,cat:"brandbook",drag:false};
const kb=n=>!n?"":n>=1e6?(n/1e6).toFixed(1).replace(".",",")+" MB":Math.max(1,Math.round(n/1e3))+" KB";
const kindOf=f=>{if(f.kind==="link")return "link";const n=String(f.name||"").toLowerCase(),t=String(f.type||"");
  if(/^image\//.test(t)||/\.(png|jpe?g|webp|gif|avif|svg)$/.test(n))return "img";if(/^video\//.test(t)||/\.(mp4|mov|m4v|webm)$/.test(n))return "video";
  if(/pdf/.test(t)||/\.pdf$/.test(n))return "pdf";if(/html/.test(t)||/\.html?$/.test(n))return "html";
  if(/\.(pptx?|key)$/.test(n))return "ppt";if(/\.(docx?|txt|rtf)$/.test(n))return "doc";if(/\.(zip|rar|7z)$/.test(n))return "zip";return "file"};
const KIND={img:["Imagen","#3d6fe0"],video:["Video","#9b4de0"],pdf:["PDF","#d23f3f"],html:["HTML","#e0782b"],ppt:["PPT","#c4570f"],doc:["DOC","#2f6fd1"],zip:["ZIP","#6f6860"],file:["Archivo","#6f6860"],link:["Enlace","#1f9a62"]};
const IC={
  up:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
  link:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  lock:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  open:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
  book:'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  drive:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14.6 6h10.8l10.2 17.6-5.4 9.4L19.9 15.4z" fill="#FFC107"/><path d="M14.6 6 4.4 23.6 9.8 33l10.1-17.6z" fill="#1E88E5"/><path d="M9.8 33h20.4l5.4-9.4H15.2z" fill="#4CAF50"/></svg>'};

/* subir a almacenamiento: marcas/<cid>/<cat>/<fecha>-<aleatorio>-<nombre>; el HTML va como texto para que nadie lo abra como página desde el almacenamiento */
async function upBrand(file,cid,cat){
  const isHtml=/\.html?$/i.test(file.name||"")||/html/.test(file.type||"");
  const type=isHtml?"text/plain":(file.type||"application/octet-stream");
  if(window.BLSB&&window.BL_SB_URL){const safe=String(file.name||"archivo").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9._-]+/g,"-").replace(/-+/g,"-").slice(-60)||"archivo";
    const rnd=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,"0")).join("");
    const key=`marcas/${String(cid).replace(/[^a-z0-9-]/gi,"")}/${cat}/${Date.now()}-${rnd}-${safe}`;
    if(window.BLUP&&BLUP.xhr)return BLUP.xhr("assets",key,file,type,p=>{if(upBrand.onp)upBrand.onp(p)});
    const r=await window.BLSB.storage.from("assets").upload(key,file,{contentType:type,upsert:false});if(r.error){const e=new Error(r.error.message||"upload");e.code=r.error.statusCode||r.error.error||"upload";throw e}
    return {id:key,url:window.BLSB.storage.from("assets").getPublicUrl(key).data.publicUrl}}
  if(!S.assets)throw {code:"noassets"};
  return S.assets.upload(isHtml?new File([await file.text()],file.name,{type:"text/plain"}):file)}
window.blUpBrand=upBrand;

/* ---------- lista ---------- */
async function load(cid,force){if(!adm()||!S.db)return;if(BF.busy[cid]||(BF.list[cid]&&!force))return;BF.busy[cid]=1;
  try{const s=await S.db.collection(`clients/${cid}/archivos`).get();BF.list[cid]=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at||0)-(a.at||0))}
  catch(e){console.warn("archivos",e);BF.list[cid]=BF.list[cid]||[]}
  finally{delete BF.busy[cid];if(S.view==="conexiones")render()}}

function tile(f,c){const k=kindOf(f);const [lb,col]=KIND[k];const cur=(c.bookHtml&&c.bookHtml.url===f.url)||(c.bookPdf&&c.bookPdf.url===f.url);
  const canBook=f.cat==="brandbook"&&(k==="pdf"||k==="html");const ask=BF.rm===f.id;
  const prev=k==="img"&&/^(https:\/\/|data:image\/)/.test(f.url)?`<img src="${E(f.url)}" alt="" loading="lazy">`:k==="link"&&/drive\.google|docs\.google/.test(f.url)?`<span class="bfx-big">${IC.drive}</span>`:`<span class="bfx-badge" style="--k:${col}">${E(lb)}</span>`;
  return `<article class="bfx-t${cur?" cur":""}"><a class="bfx-pv" href="${E(f.url)}" target="_blank" rel="noopener" aria-label="Abrir ${E(f.name)}">${prev}${cur?`<span class="bfx-on">${IC.book} En uso</span>`:""}</a>
   <div class="bfx-meta"><b title="${E(f.name)}">${E(f.name||"Archivo")}</b><span>${E([lb,kb(f.size),f.at?fmtTs(f.at):""].filter(Boolean).join(" · "))}</span></div>
   <div class="bfx-act">${ask?`<span class="bfx-ask">¿Quitar?</span><button class="btn sm" data-act="bfRmNo">No</button><button class="btn sm bfx-danger" data-act="bfRmYes" data-id="${E(f.id)}">Quitar</button>`:
    `${canBook&&!cur?`<button class="btn sm ink" data-act="bfBook" data-id="${E(f.id)}">${IC.book} Usar como brand book</button>`:""}<a class="btn sm" href="${E(f.url)}" target="_blank" rel="noopener">${IC.open} Abrir</a><button class="btn sm ghost" data-act="bfRm" data-id="${E(f.id)}" aria-label="Quitar ${E(f.name)}">Quitar</button>`}</div></article>`}

function filesBox(c){if(!adm())return "";const L=BF.list[c.id];if(!L)load(c.id);const all=L||[];
  const cat=CATS.some(x=>x[0]===BF.cat)?BF.cat:"brandbook";const items=all.filter(f=>(f.cat||"otros")===cat);const ci=CATS.find(x=>x[0]===cat);const up=BF.up===c.id;
  return `<section class="cx-sec bfx" aria-labelledby="bfx-h"><div class="cx-sec-h"><h2 id="bfx-h">Archivos de la marca</h2><span class="bfx-only">${IC.lock} Solo tú ves esto</span><span class="hint">Brand books, ideas y posts de ${E(c.name)}, guardados en Brandloop.</span></div>
   <div class="bfx-card${BF.drag?" drag":""}" data-bfdrop>
    <div class="bfx-top"><div class="bfx-tabs" role="tablist" aria-label="Tipo de archivo">${CATS.map(([k,n])=>{const nn=all.filter(f=>(f.cat||"otros")===k).length;return `<button role="tab" aria-selected="${k===cat}" data-act="bfCat" data-v="${k}">${E(n)}${nn?`<i>${nn}</i>`:""}</button>`}).join("")}</div>
     <div class="bfx-btns"><button class="btn sm" data-act="bfLink">${IC.link} Agregar enlace</button>${items.length&&window.BLUP?BLUP.pill({id:"bfx-file",label:"Subir archivos",multiple:true,size:"sm",disabled:up}):`<label class="btn sm ink" for="bfx-file" ${up?'aria-disabled="true"':""}>${IC.up} ${up?"Subiendo…":"Subir archivos"}</label><input type="file" id="bfx-file" multiple hidden ${up?"disabled":""}>`}</div></div>
    <p class="bfx-help">${E(ci[2])}</p>
    ${BF.link?`<form class="bfx-lf" data-form="bfLinkSave"><label class="sr" for="bfx-url">Enlace</label><input type="url" id="bfx-url" placeholder="https://drive.google.com/…" required><label class="sr" for="bfx-ln">Nombre</label><input type="text" id="bfx-ln" placeholder="Nombre (opcional)"><button class="btn ink sm">Guardar enlace</button><button type="button" class="btn sm ghost" data-act="bfLinkNo">Cancelar</button></form>`:""}
    ${!L?`<p class="hint" role="status">Cargando archivos…</p>`:items.length?`<div class="bfx-grid">${items.map(f=>tile(f,c)).join("")}</div>`:
     window.BLUP?`<div class="bfx-empty bfx-pill">${BLUP.pill({id:"bfx-file",label:"Sube tus archivos",multiple:true,disabled:up})}<span>Arrastra aquí los archivos o toca para elegirlos. Hasta 50 MB cada uno; el PDF, hasta 300 MB.</span></div>`:`<label class="bfx-empty" for="bfx-file">${IC.up}<b>Arrastra aquí los archivos o toca para elegirlos</b><span>Hasta 50 MB cada uno; el PDF, hasta 300 MB. También puedes pegar un enlace de Drive.</span></label>`}
   </div></section>`}

function driveBox(c){const w=S.canWrite;const v=c.driveLink||"";const ed=BF.dEdit===c.id||!v;
  const tips=["Fotos de producto","El equipo trabajando","Eventos y clientes","Videos verticales cortos"];
  return `<section class="cx-sec bfd" aria-labelledby="bfd-h"><div class="cx-sec-h"><h2 id="bfd-h">Fotos y videos de ${E(c.name)}</h2><span class="hint">Una carpeta de Google Drive donde ${E(c.name)} deja sus fotos y videos. Se usan para armar el contenido.</span></div>
   <article class="cx-card bfd-c"><header class="cx-h"><span class="cx-logo">${IC.drive}</span><span class="cx-nm"><b>${v?"Carpeta de Drive":"Sin carpeta guardada"}</b><span class="cx-pill ${v?"ok":"off"}"><i aria-hidden="true"></i>${v?"Guardada":"Sin guardar"}</span></span></header>
    ${ed&&w?`<form class="cx-webf" data-form="bfDrive"><label class="sr" for="bfd-url">Enlace de la carpeta de Drive</label><input type="url" id="bfd-url" data-draft="bfd-${E(c.id)}" value="${E(v)}" placeholder="https://drive.google.com/drive/folders/…"><button class="btn ink sm">Guardar</button>${v?`<button type="button" class="btn sm ghost" data-act="bfDriveNo">Cancelar</button>`:""}</form>`:
     `<div class="bfd-row">${v?`<a class="btn ink sm" href="${E(v)}" target="_blank" rel="noopener">${IC.open} Abrir carpeta</a>`:""}${w?`<button class="btn sm" data-act="bfDriveEd">Cambiar enlace</button>`:""}</div>`}
    <div class="bfd-tips"><span>Qué subir</span><ul>${tips.map(t=>`<li>${E(t)}</li>`).join("")}</ul></div>
    <p class="hint">En Drive, comparte la carpeta con «Cualquier persona con el enlace» y pega aquí su enlace.</p></article></section>`}

/* se suma a Conexiones, en la pestaña de la marca, antes de la nota de privacidad */
if(typeof window.viewConexiones==="function"){const _v=window.viewConexiones;window.viewConexiones=function(c){const h=_v.apply(this,arguments);
  if(!c||(S.cx&&S.cx.tab==="todas"&&adm()))return h;cssOnce();const add=driveBox(c)+filesBox(c);const i=h.indexOf('<p class="cx-trust">');return i>=0?h.slice(0,i)+add+h.slice(i):h+add}}

/* ---------- acciones ---------- */
async function upMany(files){const c=client();if(!c||!adm())return;const cat=BF.cat;const fs=[...files].filter(Boolean);if(!fs.length)return;
  const big=fs.filter(f=>f.size>maxOf(f));if(big.length)toast(big.length===1?`«${big[0].name}» pesa más de ${maxOf(big[0])/1e6} MB. Súbelo a Drive y pega aquí el enlace.`:`${big.length} archivos pesan más de 50 MB. Súbelos a Drive y pega aquí los enlaces.`);
  const ok=fs.filter(f=>f.size<=maxOf(f));if(!ok.length)return;const U=window.BLUP;if(U)U.start("bfx-file",ok[0].name,ok.length);BF.up=c.id;render();let n=0,k=0;
  for(const f of ok){upBrand.onp=p=>{if(U)U.prog("bfx-file",(k+p/100)/ok.length*100)};try{const r=await upBrand(f,c.id,cat);k++;if(U)U.prog("bfx-file",k/ok.length*100);await S.db.collection(`clients/${c.id}/archivos`).add({name:String(f.name||"archivo").slice(0,120),url:r.url,path:r.id||"",size:f.size,type:f.type||"",cat,kind:"file",at:Date.now(),by:(V.user&&V.user.uname)||""});n++}
    catch(e){console.warn("bfUp",e);toast(`No se pudo subir «${f.name}».`)}}
  upBrand.onp=null;BF.up=null;if(U){if(n)U.done("bfx-file",n===1?"Subido":n+" subidos");else U.fail("bfx-file")}if(n)toast(n===1?"Archivo guardado":n+" archivos guardados");await load(c.id,true);render()}
document.addEventListener("change",e=>{const el=e.target;if(el&&el.id==="bfx-file"&&el.files&&el.files.length){const fs=[...el.files];el.value="";upMany(fs)}});
document.addEventListener("dragover",e=>{const z=e.target.closest&&e.target.closest("[data-bfdrop]");if(!z)return;e.preventDefault();if(!BF.drag){BF.drag=true;z.classList.add("drag")}});
document.addEventListener("dragleave",e=>{const z=e.target.closest&&e.target.closest("[data-bfdrop]");if(z&&!z.contains(e.relatedTarget)){BF.drag=false;z.classList.remove("drag")}});
document.addEventListener("drop",e=>{const z=e.target.closest&&e.target.closest("[data-bfdrop]");if(!z||(e.target.closest&&e.target.closest("[data-blup]")))return;e.preventDefault();BF.drag=false;z.classList.remove("drag");if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length)upMany(e.dataTransfer.files)});
document.addEventListener("submit",async e=>{const f=e.target;if(!f||!f.dataset)return;
  if(f.dataset.form==="bfLinkSave"){e.preventDefault();e.stopImmediatePropagation();const c=client();if(!c||!adm())return;let u=(f.querySelector("#bfx-url")||{}).value||"";u=u.trim();if(!/^https:\/\//i.test(u)){toast("Pega un enlace que empiece con https://");return}
    const nm=((f.querySelector("#bfx-ln")||{}).value||"").trim()||(/drive\.google/.test(u)?"Carpeta de Drive":u.replace(/^https:\/\//,"").split("/")[0]);
    const ok=await write(()=>S.db.collection(`clients/${c.id}/archivos`).add({name:nm.slice(0,120),url:u,kind:"link",cat:BF.cat,at:Date.now(),by:(V.user&&V.user.uname)||""}),"Enlace guardado");if(ok){BF.link=false;await load(c.id,true)}return}
  if(f.dataset.form==="bfDrive"){e.preventDefault();e.stopImmediatePropagation();const c=client();if(!c)return;let u=(f.querySelector("#bfd-url")||{}).value||"";u=u.trim();
    if(u&&!/^https:\/\/(drive|docs)\.google\.com\//i.test(u)){toast("Pega el enlace de una carpeta de Google Drive.");return}
    const ok=await write(()=>S.db.doc("clients/"+c.id).update({driveLink:u,updatedAt:Date.now()}),u?"Carpeta guardada":"Enlace quitado");if(ok){BF.dEdit=null;delete S.drafts["bfd-"+c.id];render()}}},true);

Object.assign(A,{
  bfCat:b=>{BF.cat=b.dataset.v;BF.rm=null;render()},
  bfLink:()=>{BF.link=true;render();setTimeout(()=>{const i=document.getElementById("bfx-url");if(i)i.focus()},30)},
  bfLinkNo:()=>{BF.link=false;render()},
  bfRm:b=>{BF.rm=b.dataset.id;render()},
  bfRmNo:()=>{BF.rm=null;render()},
  bfRmYes:async b=>{const c=client();if(!c||!adm())return;const id=b.dataset.id;BF.rm=null;const f=(BF.list[c.id]||[]).find(x=>x.id===id);
    const patch={};if(f&&c.bookHtml&&c.bookHtml.url===f.url)patch.bookHtml=null;if(f&&c.bookPdf&&c.bookPdf.url===f.url)patch.bookPdf=null;
    const ok=await write(async()=>{await S.db.doc(`clients/${c.id}/archivos/${id}`).delete();if(Object.keys(patch).length)await S.db.doc("clients/"+c.id).update({...patch,updatedAt:Date.now()})},Object.keys(patch).length?"Quitado. "+c.name+" vuelve a ver el libro automático":"Archivo quitado");
    if(ok)await load(c.id,true);render()},
  bfBook:async b=>{const c=client();if(!c||!adm())return;const f=(BF.list[c.id]||[]).find(x=>x.id===b.dataset.id);if(!f)return;const k=kindOf(f);
    const rec={url:f.url,name:f.name,size:f.size||0,at:Date.now(),by:(V.user&&V.user.uname)||""};
    const patch=k==="pdf"?{bookPdf:rec,bookHtml:null}:{bookHtml:rec,bookPdf:null};
    await write(()=>S.db.doc("clients/"+c.id).update({...patch,updatedAt:Date.now()}),"Listo: "+c.name+" ya ve este brand book");render()},
  bfDriveEd:()=>{BF.dEdit=S.cid;render()},
  bfDriveNo:()=>{BF.dEdit=null;render()}
});

function cssOnce(){if(document.getElementById("bfx-css"))return;const st=document.createElement("style");st.id="bfx-css";st.textContent=`
.bfx-only{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--muted);padding:4px 10px;border-radius:999px;background:var(--inner)}.bfx-only .i{width:13px;height:13px}
.bfx-card{background:var(--panel);border-radius:24px;padding:18px;box-shadow:var(--shadow);border:1.5px dashed transparent;transition:border-color .2s,background .2s}
.bfx-card.drag{border-color:var(--accent,#ff7a1a);background:color-mix(in srgb,var(--accent,#ff7a1a) 6%,var(--panel))}
.bfx-top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.bfx-tabs{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--inner);overflow-x:auto;scrollbar-width:none;max-width:100%}.bfx-tabs::-webkit-scrollbar{display:none}
.bfx-tabs button{all:unset;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;padding:7px 14px;border-radius:999px;color:var(--muted);transition:background .2s,color .2s}
.bfx-tabs button[aria-selected=true]{background:var(--panel);color:var(--fg);box-shadow:0 1px 2px rgba(0,0,0,.12)}.bfx-tabs button:focus-visible{outline:2px solid var(--accent,#ff7a1a)}
.bfx-tabs i{font-style:normal;font-size:11px;min-width:18px;height:18px;border-radius:9px;display:inline-grid;place-items:center;background:var(--line);color:var(--fg);padding:0 5px}
.bfx-btns{display:flex;gap:8px;flex-wrap:wrap}.bfx-btns label{cursor:pointer;display:inline-flex;align-items:center;gap:6px}.bfx-btns label[aria-disabled=true]{pointer-events:none;opacity:.6}.bfx-btns .btn{display:inline-flex;align-items:center;gap:6px}
.bfx-help{margin:12px 2px 14px;font-size:13px;color:var(--muted)}
.bfx-lf{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px}.bfx-lf input{flex:1 1 220px;min-width:0;padding:9px 12px;border-radius:12px;border:1px solid var(--line);background:var(--inner);color:var(--fg);font:inherit}
.bfx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.bfx-t{display:flex;flex-direction:column;border-radius:18px;background:var(--inner);overflow:hidden;border:1px solid transparent;transition:transform .2s cubic-bezier(.2,.7,.2,1),box-shadow .2s}
.bfx-t:hover{transform:translateY(-2px);box-shadow:0 14px 30px -18px rgba(0,0,0,.45)}.bfx-t.cur{border-color:color-mix(in srgb,var(--ok) 60%,transparent)}
.bfx-pv{position:relative;display:grid;place-items:center;aspect-ratio:4/3;background:color-mix(in srgb,var(--fg) 4%,var(--panel));overflow:hidden;text-decoration:none}
.bfx-pv img{width:100%;height:100%;object-fit:cover}
.bfx-badge{font:800 22px/1 var(--display,inherit);letter-spacing:.02em;color:var(--k);padding:16px 20px;border-radius:16px;background:color-mix(in srgb,var(--k) 12%,transparent)}
.bfx-big svg{width:56px;height:56px}
.bfx-on{position:absolute;left:10px;top:10px;display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;color:#fff;background:var(--ok);padding:5px 9px;border-radius:999px}.bfx-on .i{width:13px;height:13px}
.bfx-meta{display:flex;flex-direction:column;gap:2px;padding:12px 14px 4px;min-width:0}.bfx-meta b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.bfx-meta span{font-size:12px;color:var(--muted)}
.bfx-act{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 12px 12px}.bfx-act .btn{display:inline-flex;align-items:center;gap:5px;text-decoration:none;color:inherit}.bfx-act .btn.ink,.bfx-act .bfx-danger{color:revert}.bfx-act .i{width:14px;height:14px}
.bfx-ask{font-size:12.5px;font-weight:600;margin-right:2px}.bfx-danger{background:var(--bad);color:#fff;border-color:var(--bad)}
.bfx-empty{cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:34px 20px;border-radius:18px;border:1.5px dashed var(--line);color:var(--muted)}
.bfx-empty .i{width:26px;height:26px;color:var(--accent,#ff7a1a)}.bfx-empty b{color:var(--fg);font-size:14.5px}.bfx-empty span{font-size:12.5px}.bfx-empty:hover{border-color:var(--accent,#ff7a1a)}
.bfd-c{max-width:720px;min-height:0}.bfd-row{display:flex;gap:8px;flex-wrap:wrap}.bfd-row .btn{display:inline-flex;align-items:center;gap:6px;text-decoration:none}.bfd-row a.btn:not(.ink){color:inherit}.bfd-row .i{width:14px;height:14px}
.bfd-tips{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.bfd-tips>span{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.bfd-tips ul{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}.bfd-tips li{font-size:12.5px;padding:5px 11px;border-radius:999px;background:var(--inner)}
@media (max-width:700px){.bfx-top{flex-direction:column;align-items:stretch}.bfx-btns .btn,.bfx-btns label{flex:1;justify-content:center}.bfx-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.bfx-act .btn{padding:6px 9px}}
@media (prefers-reduced-motion:reduce){.bfx-t,.bfx-tabs button{transition:none}.bfx-t:hover{transform:none}}
`;document.head.appendChild(st)}
})();
