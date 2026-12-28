/* Brandloop · orden del menú (revisión de Lu, 21 dic 2026).
   De lo general a lo diario: Marca → Plan → Mercado → Contenido → Resultados → Pauta y ventas → Gremios y actividades → Presentaciones → Equipo.
   Carga al final: los otros archivos de vistas pueden haber movido o agregado opciones; aquí se vuelve a armar todo el menú
   con el orden nuevo. Lo que no esté en este orden se queda en el grupo donde estaba, al final, para que nada desaparezca. */
(function(){
"use strict";
if(typeof GROUPS_ALL==="undefined")return;
/* [id del grupo, nombre, icono, [[vista, nombre en el menú], …]] */
const ORDER=[
  ["home","Inicio","home",[["home","Inicio"]]],
  ["brandg","Marca","brand",[["book","Brand book"],["cerebro","ADN"],["compass","Brújula de marca"],["brand","Perfil de marca"],["identity","Identidad visual"],["mockups","Aplicaciones de marca"],["prodstory","Historias por producto"],["web","Página web"]]],
  ["mkt","Plan y estrategia","plan",[["plan","Plan 2027"],["mes","Plan del mes"],["strategy","Estrategia del trimestre"],["audience","Audiencia"]]],
  ["market","Mercado","trends",[["comp","Competencia"],["mystery","Mystery Shopper"],["trends:sector","Tendencias"],["escucha","Social listening"],["geo","Visibilidad en IA"],["innovation","Oportunidades de negocio"]]],
  ["social","Contenido","posts",[["wish","Contenidos del próximo mes"],["posts","Parrilla diaria"],["subir","Subir post"],["video","Editor de video"],["feed","Vista del feed"],["mirada","Eye tracking predictivo"],["people","Perfiles de LinkedIn"],["email","Email marketing"]]],
  ["res","Resultados","track",[["redes","Métricas por red"],["organic","Resultados en redes"]]],
  ["sales","Pauta y ventas","pipe",[["pauta","Estrategia de pauta"],["comparativa","Comparativa de pauta"],["ads","Resultados de pauta"],["pipe","Pipeline de ventas"],["funnel","Embudo de ventas"],["track","Indicadores"]]],
  ["ads","Gremios y actividades","people",[["events","Gremios y eventos"],["campaigns","Actividades"],["mc","Masterclass"]]],
  ["docs","Presentaciones","deck",[["docs","Presentaciones"],["bdocs","Documentos con marca"],["export","Documentos de ventas"]]],
  ["ai","Equipo de IA","spark",[["office","Oficina de agentes"],["loop","Pregúntale"]]]
];
/* lo que el menú anterior ya había quitado a propósito sigue fuera */
/* «Actividades» (campañas) fuera del menú por pedido de Lu (22 dic); los datos se quedan */
/* «Calendario del mes» fuera: el calendario vive junto a la parrilla (Lu, 22 dic) */
const HIDE=new Set(["mockups","email","campaigns","cal"]);
const CLIENT=new Set(["home","plan","mes","strategy","escucha","geo","cal","wish","posts","feed","mirada","redes","organic","comparativa","ads","campaigns","events","mc","email"]);
function rebuild(G,only){
  const had=new Map(),where=new Map();
  G.forEach(g=>g[3].forEach(it=>{had.set(it[0],it);where.set(it[0],g[0])}));
  const used=new Set();
  const out=ORDER.map(([id,name,icon,items])=>[id,name,icon,items.filter(([k])=>had.has(k)&&!HIDE.has(k)&&(!only||only.has(k))).map(([k,l])=>{used.add(k);return [k,l]})]);
  /* lo que sobra: al final de su grupo de siempre (o del más parecido) */
  const MOVE={mkt:"mkt",market:"market",social:"social",ads:"ads",brandg:"brandg",sales:"sales",ai:"ai",home:"home",escucha:"market",mirada:"social"};
  had.forEach((it,k)=>{if(used.has(k)||HIDE.has(k))return;const gid=MOVE[where.get(k)]||"ai";const g=out.find(x=>x[0]===gid);if(g)g[3].push(it)});
  G.splice(0,G.length,...out.filter(g=>g[3].length));
}
try{rebuild(GROUPS_ALL,null)}catch(e){console.warn("menú",e)}
try{if(typeof CLIENT_GROUPS!=="undefined"){const all=new Set();GROUPS_ALL.forEach(g=>g[3].forEach(([k])=>all.add(k)));CLIENT_GROUPS.splice(0,CLIENT_GROUPS.length,...GROUPS_ALL.map(g=>[g[0],g[1],g[2],g[3].filter(([k])=>CLIENT.has(k)&&all.has(k)).map(x=>x.slice())]).filter(g=>g[3].length))}}catch(e){console.warn("menú cliente",e)}
/* títulos de las tres partes del menú */
window.NAV_SECS=[["Marca y estrategia",["home","brandg","mkt","market"]],["Contenido y resultados",["social","res"]],["Ventas y equipo",["sales","ads","docs","ai"]]];
})();
