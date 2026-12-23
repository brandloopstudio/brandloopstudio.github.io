/* Brandloop · nada se sale de su cuadro (Lu, 23 dic 2026: «revisa cada cosa porque te das cuenta que se sale de cuadros»).
   Revisión de todas las pantallas en computadora y celular: lo que se salía eran filas de botones que no bajaban de línea,
   palabras largas que no cabían en su tarjeta y hojas de vista previa más anchas que la pantalla del celular.
   Después de cada pantalla, este ajuste revisa lo que se ve y corrige solo lo que se sale:
   · una fila (flex) más ancha que su caja baja sus cosas a la siguiente línea;
   · un botón más ancho que la pantalla parte su texto en dos líneas;
   · un texto que pasa el borde de su tarjeta parte la palabra;
   · una hoja más ancha que su caja (vista previa de documentos) se puede deslizar dentro de su caja en vez de salirse.
   No toca las tiras que ya se deslizan a propósito ni las cargas. */
(function(){
"use strict";
if(typeof S==="undefined"||typeof render!=="function")return;
const SKIP="#loopi,svg,.blr,.bp,.cnl,.hdl,.rpl,.ipll,.mkl,.myl,.blm";
const scroller=e=>/auto|scroll/.test(getComputedStyle(e).overflowX);
const inScroller=e=>{let p=e.parentElement;while(p&&p!==document.body){if(scroller(p))return true;p=p.parentElement}return false};
const isCard=e=>{const cs=getComputedStyle(e);if((parseFloat(cs.borderTopLeftRadius)||0)<8)return false;return cs.backgroundColor!=="rgba(0, 0, 0, 0)"||cs.backgroundImage!=="none"||parseFloat(cs.borderTopWidth)>0};
function fit(){try{
  const root=document.querySelector("main")||document.querySelector(".content")||document.body,W=document.documentElement.clientWidth,mob=W<760;
  const all=[...root.querySelectorAll("*")].filter(e=>!e.closest(SKIP));
  /* 1) filas que no caben: bajan de línea */
  all.forEach(e=>{const cs=getComputedStyle(e);if(!/flex/.test(cs.display)||cs.flexDirection.startsWith("column")||cs.flexWrap!=="nowrap"||scroller(e))return;
    if(e.scrollWidth>e.clientWidth+2&&!inScroller(e)&&e.children.length>1){e.style.flexWrap="wrap";e.dataset.blFit="1"}});
  /* 2) en el celular, ningún botón más ancho que la pantalla */
  if(mob)all.forEach(e=>{if(!e.matches("button,.btn,a.btn"))return;const r=e.getBoundingClientRect();if(r.right>W+1&&!inScroller(e)){e.style.whiteSpace="normal";e.style.maxWidth="100%";e.style.height="auto";e.dataset.blFit="1"}});
  /* 3) textos que pasan el borde de su tarjeta */
  all.forEach(e=>{if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1))return;if(inScroller(e))return;
    let p=e.parentElement;while(p&&p!==root&&!isCard(p))p=p.parentElement;if(!p||p===root)return;
    const r=e.getBoundingClientRect(),pr=p.getBoundingClientRect();if(r.width&&r.right>pr.right+2){e.style.overflowWrap="anywhere";e.style.minWidth="0";e.dataset.blFit="1"}});
  /* 5) imágenes más anchas que su tarjeta */
  all.forEach(e=>{if(e.tagName!=="IMG"||inScroller(e)||getComputedStyle(e).position==="absolute")return;let p=e.parentElement;while(p&&p!==root&&!isCard(p))p=p.parentElement;if(!p||p===root)return;if(e.getBoundingClientRect().right>p.getBoundingClientRect().right+2){e.style.maxWidth="100%";e.style.height="auto";e.dataset.blFit="1"}});
  /* 4) en el celular, hojas más anchas que la pantalla: se deslizan dentro de su caja */
  if(mob)all.forEach(e=>{const r=e.getBoundingClientRect();if(r.width>W+4&&!inScroller(e)&&e.parentElement&&getComputedStyle(e).position!=="absolute"){const p=e.parentElement;p.style.overflowX="auto";p.style.maxWidth="100%";p.dataset.blFit="1"}});
}catch(err){}}
let t1=0,t2=0;const plan=()=>{clearTimeout(t1);clearTimeout(t2);t1=setTimeout(fit,350);t2=setTimeout(fit,1600)};
const r0=render;render=function(){const out=r0.apply(this,arguments);plan();return out};
addEventListener("resize",plan);
window.blFit=fit;
})();
