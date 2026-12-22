/* Ventanas emergentes con el estilo de la ventana del eye tracking (Lu, 22 dic: «el interfaz de ese que es pantalla completa debería ser para todos»).
   Todas las ventanas usan el mismo fondo oscurecido con desenfoque, la misma tarjeta centrada (esquinas de 22 px, borde fino, sombra profunda),
   la misma entrada suave y el mismo botón redondo para cerrar. Los cajones laterales (eventos, plan, ventas) se abren al centro como ventana.
   Además: blConfirm y blPrompt reemplazan las cajitas del navegador con la ventana de ícono arriba, título, texto y botones. */
(function(){
  const CSS=`
  :root{--bw-scrim:rgba(6,7,10,.62);--bw-r:22px;--bw-sh:0 30px 90px rgba(0,0,0,.42),0 2px 10px rgba(0,0,0,.18);--bw-ease:cubic-bezier(.23,1,.32,1)}
  @keyframes bwFade{from{opacity:0}to{opacity:1}}
  @keyframes bwUp{from{opacity:0;transform:translateY(16px) scale(.985);filter:blur(4px)}to{opacity:1;transform:none;filter:none}}
  @keyframes bwPulse{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 26%,transparent)}50%{box-shadow:0 0 0 14px color-mix(in srgb,var(--accent) 0%,transparent)}}

  /* fondo de todas las ventanas */
  .ofsheet,.bl-sheet,.adlb,.so-lb,.fd-lb,.cx-sheet,.tour,.pv-dr,.cx-dr-bg,.vp-dr-bg{background:var(--bw-scrim)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:bwFade .22s ease-out both}

  /* la tarjeta */
  .ofs-in,.bl-sheet-in,.adlb-in,.so-lbin,.fd-lbin,.cx-sheet-in,.tour-in,.cx-dr,.vp-dr,.pv-dr .pn{border-radius:var(--bw-r)!important;border:1px solid var(--line);box-shadow:var(--bw-sh)!important;animation:bwUp .34s var(--bw-ease) both}
  .ofs-in,.bl-sheet-in,.cx-sheet-in,.tour-in{background:var(--panel)}
  .ofs-in{padding:32px}
  .ofsheet .ofs-in h2,.bl-sheet-h h2,.tour-in h1{letter-spacing:-.01em}

  /* los cajones laterales se abren al centro, como la ventana del eye tracking */
  .cx-dr,.vp-dr{position:fixed!important;inset:0!important;margin:auto!important;width:min(640px,calc(100vw - 32px))!important;height:fit-content!important;max-height:min(88vh,900px)!important;overflow:auto}
  .cx-dr .cx-drh{border-radius:var(--bw-r) var(--bw-r) 0 0}
  .pv-dr{position:fixed;inset:0;z-index:10050;display:flex;justify-content:center!important;align-items:center;padding:16px}
  .pv-dr .pn{width:min(640px,100%)!important;height:auto!important;max-height:min(88vh,900px);border:1px solid rgba(255,255,255,.08)!important}

  /* botón de cerrar: redondo, arriba a la derecha */
  .ofs-x,.bl-sheet-h .x,.mc-x,.so-x,.fd-lbx,.cx-dr .cx-drh .x,.pv-dr .cl{width:40px!important;height:40px!important;border-radius:50%!important;display:grid!important;place-items:center;border:0;cursor:pointer;transition:background .18s ease,transform .18s ease}
  .ofs-x,.bl-sheet-h .x{background:var(--inner)!important;color:var(--fg)}
  .ofs-x{top:16px!important;right:16px!important}
  .cx-dr .cx-drh .x,.pv-dr .cl{background:rgba(255,255,255,.1)!important;color:#fff!important}
  .ofs-x:hover,.bl-sheet-h .x:hover,.mc-x:hover,.so-x:hover,.fd-lbx:hover,.cx-dr .cx-drh .x:hover,.pv-dr .cl:hover{transform:scale(1.06)}

  /* ventana de aviso con ícono arriba (la misma de «Esta medición no terminó») */
  .bw-ov{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;padding:16px;background:var(--bw-scrim);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);animation:bwFade .2s ease-out both}
  @keyframes bwOut{to{opacity:0}}.bw-ov.out{animation:bwOut .18s ease-in both}
  .bw-card{position:relative;width:min(560px,100%);background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:var(--bw-r);box-shadow:var(--bw-sh);padding:44px 32px 30px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;animation:bwUp .34s var(--bw-ease) both}
  .bw-x{position:absolute;top:16px;right:16px;width:40px;height:40px;border-radius:50%;border:0;background:var(--inner);color:var(--fg);display:grid;place-items:center;cursor:pointer;font-size:18px;line-height:1}
  .bw-ic{width:72px;height:72px;border-radius:50%;display:grid;place-items:center;background:var(--accent-soft,color-mix(in srgb,var(--accent) 16%,transparent));color:var(--accent);animation:bwPulse 1.8s ease-in-out infinite;margin-bottom:4px}
  .bw-ic svg{width:32px;height:32px}
  .bw-ic.danger{background:color-mix(in srgb,var(--bad,#e5484d) 16%,transparent);color:var(--bad,#e5484d)}
  .bw-card h2{margin:0;font:700 21px/1.25 var(--display,system-ui);letter-spacing:-.01em}
  .bw-card p{margin:0;color:var(--muted);font-size:14px;line-height:1.5;max-width:44ch}
  .bw-card input{width:100%;margin-top:6px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--inner);color:var(--fg);font:inherit}
  .bw-card input:focus{outline:2px solid color-mix(in srgb,var(--accent) 55%,transparent);outline-offset:1px}
  .bw-act{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}
  .bw-act .btn{min-width:130px}
  .bw-act .bw-danger{background:var(--bad,#e5484d);color:#fff;border-color:transparent}

  @media (max-width:760px){
    .cx-dr,.vp-dr{width:calc(100vw - 20px)!important;max-height:90vh!important}
    .pv-dr{padding:10px}.pv-dr .pn{max-height:90vh}
    .ofs-in{padding:26px 18px}
    .bw-card{padding:40px 20px 24px}
  }
  @media (prefers-reduced-motion:reduce){
    .ofsheet,.bl-sheet,.adlb,.so-lb,.fd-lb,.cx-sheet,.tour,.pv-dr,.cx-dr-bg,.vp-dr-bg,.ofs-in,.bl-sheet-in,.adlb-in,.so-lbin,.fd-lbin,.cx-sheet-in,.tour-in,.cx-dr,.vp-dr,.pv-dr .pn,.bw-ov,.bw-card,.bw-ic{animation:none!important}
  }`;
  const put=()=>{if(document.getElementById("bw-css"))return;const s=document.createElement("style");s.id="bw-css";s.textContent=CSS;document.head.appendChild(s)};
  put();
  /* que quede siempre al final del <head>, por encima de los estilos que cada sección agrega cuando se abre */
  const last=()=>{const st=document.getElementById("bw-css");if(st&&st!==document.head.lastElementChild)document.head.appendChild(st)};
  addEventListener("load",last);try{new MutationObserver(ms=>{if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeName==="STYLE"&&n.id!=="bw-css")))last()}).observe(document.head,{childList:true})}catch(e){}

  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const IC={
    trash:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>`,
    ask:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4V14M12 17.2h.01"/></svg>`,
    edit:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>`
  };
  /* o: {title, text, ok, cancel, danger, icon, input:true, placeholder, value} → Promise (true/false, o el texto / null) */
  function blWin(o){put();o=o||{};
    return new Promise(res=>{
      const prev=document.activeElement;const ov=document.createElement("div");ov.className="bw-ov";ov.setAttribute("role",o.danger?"alertdialog":"dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","bw-t");
      ov.innerHTML=`<div class="bw-card"><button type="button" class="bw-x" aria-label="Cerrar">×</button><div class="bw-ic ${o.danger?"danger":""}">${IC[o.icon]||(o.danger?IC.trash:o.input?IC.edit:IC.ask)}</div><h2 id="bw-t">${esc(o.title||"¿Seguimos?")}</h2>${o.text?`<p>${esc(o.text)}</p>`:""}${o.input?`<input type="text" class="bw-in" placeholder="${esc(o.placeholder||"")}" value="${esc(o.value||"")}" aria-label="${esc(o.title||"Respuesta")}">`:""}<div class="bw-act"><button type="button" class="btn ghost bw-no">${esc(o.cancel||"Cancelar")}</button><button type="button" class="btn ${o.danger?"bw-danger":"ink"} bw-ok">${esc(o.ok||"Aceptar")}</button></div></div>`;
      document.body.appendChild(ov);const inp=ov.querySelector(".bw-in");
      const done=v=>{if(!ov.isConnected)return;document.removeEventListener("keydown",key,true);ov.classList.add("out");setTimeout(()=>ov.remove(),180);try{prev&&prev.focus&&prev.focus()}catch(e){}res(v)};
      const yes=()=>done(o.input?(inp.value||"").trim():true),no=()=>done(o.input?null:false);
      const key=e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();no()}else if(e.key==="Enter"&&(o.input||document.activeElement===ov.querySelector(".bw-ok"))){e.preventDefault();e.stopPropagation();yes()}};
      document.addEventListener("keydown",key,true);
      ov.addEventListener("click",e=>{if(e.target===ov||e.target.closest(".bw-x")||e.target.closest(".bw-no"))no();else if(e.target.closest(".bw-ok"))yes()});
      setTimeout(()=>{(inp||ov.querySelector(o.danger?".bw-no":".bw-ok")).focus()},40);
    });
  }
  window.blWin=blWin;
  window.blConfirm=(title,o)=>blWin(Object.assign({title},o||{}));
  window.blPrompt=(title,o)=>blWin(Object.assign({title,input:true,ok:"Enviar"},o||{}));
})();
