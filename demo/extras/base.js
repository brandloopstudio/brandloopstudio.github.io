/* Versión de prueba: Conexiones simuladas (no hay servidor). Conectar, elegir cuenta, renovar y desconectar
   funcionan en este navegador para que se vea cómo será el flujo real con Meta, LinkedIn, TikTok y Google. */
(function(){
  var KEY="bl-demo-cx";
  var NAMES={x:"X (Twitter)",facebook:"Facebook",instagram:"Instagram",linkedin:"LinkedIn",tiktok:"TikTok",youtube:"YouTube",metaads:"Meta Ads",googleads:"Google Ads",analytics:"Google Analytics",searchconsole:"Search Console",business:"Perfil de Google",whatsapp:"WhatsApp"};
  var WHAT={x:"Publica posts y lee sus resultados.",facebook:"Publica en tu página y lee sus resultados.",instagram:"Publica posts, carruseles y reels, y lee sus resultados.",linkedin:"Publica en la página de empresa y en los perfiles del equipo.",tiktok:"Publica videos y lee sus vistas.",youtube:"Sube videos y lee sus vistas.",metaads:"Lee, pausa y activa tus campañas de Facebook e Instagram.",googleads:"Lee tus campañas de búsqueda y YouTube.",analytics:"Mide las visitas y contactos de tu web.",searchconsole:"Dice con qué búsquedas te encuentran en Google.",business:"Tu ficha en Google Maps y sus reseñas.",whatsapp:"Te avisa por WhatsApp cuando algo necesita tu visto bueno."};
  var D=864e5,now=Date.now();
  function base(cid,name){return {
    facebook:{state:"conectada",account:{id:"fb1",name:name},at:now-40*D,exp:now+52*D,options:[{id:"fb1",name:name},{id:"fb2",name:name+" Eventos"}]},
    instagram:{state:"conectada",account:{id:"ig1",name:"@"+cid.replace(/-/g,"")},at:now-40*D,exp:now+52*D,with:"facebook"},
    linkedin:{state:"por_vencer",account:{id:"li1",name:name},at:now-55*D,exp:now+6*D},
    tiktok:{state:"sin_conectar"},
    youtube:{state:"pronto",setup:"Muy pronto"},
    metaads:{state:"falta_elegir",options:[{id:"act1",name:"Cuenta publicitaria · "+name,sub:"USD · activa"},{id:"act2",name:"Cuenta de pruebas",sub:"USD · sin gasto"}]},
    googleads:{state:"sin_conectar"},
    analytics:{state:"conectada",account:{id:"ga1",name:name+" · web"},at:now-90*D},
    searchconsole:{state:"reconectar",account:{id:"sc1",name:cid+".example"},at:now-200*D},
    business:{state:"sin_conectar"},
    x:{state:"pronto",setup:"Muy pronto"},
    whatsapp:{state:"pronto",setup:"Muy pronto"}};}
  function db(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return {}}}
  function save(x){try{localStorage.setItem(KEY,JSON.stringify(x))}catch(e){}}
  function brandName(cid){try{var c=(window.S&&S.clients||[]).find(function(k){return k.id===cid});return c?c.name:cid}catch(e){return cid}}
  function get(cid){var x=db(),b=base(cid,brandName(cid)),ch=false;if(!x[cid]){x[cid]=b;ch=true}else Object.keys(b).forEach(function(k){if(!x[cid][k]){x[cid][k]=b[k];ch=true}});if(ch)save(x);return x}
  function items(cid){var x=get(cid)[cid];return Object.keys(NAMES).map(function(k){var it=Object.assign({key:k,name:NAMES[k],what:WHAT[k]},x[k]);if(it.with&&it.state!=="conectada")it.note="Se conecta junto con Facebook";return it})}
  function set(cid,k,v){var x=get(cid);x[cid][k]=Object.assign({},x[cid][k],v);if(k==="facebook"&&v.state)x[cid].instagram=Object.assign({},x[cid].instagram,{state:v.state,at:v.at,exp:v.exp});save(x)}
  var wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
  window.CX_MOCK=async function(mode,b){
    await wait(500);
    if(mode==="status")return {items:items(b.cid),admin:true};
    if(mode==="overview")return {brands:(window.S&&S.clients||[]).map(function(c){return {cid:c.id,items:items(c.id)}})};
    if(mode==="auth")return {url:"#demo"};
    if(mode==="open"){ // simula la ventana de permiso: a los 2 segundos queda conectada
      setTimeout(function(){var k=b.key,it=items(b.cid).find(function(i){return i.key===k})||{};
        if(it.options&&it.options.length&&k!=="facebook")set(b.cid,k,{state:"falta_elegir"});
        else set(b.cid,k,{state:"conectada",account:it.account||{id:k+"1",name:brandName(b.cid)},at:Date.now(),exp:Date.now()+60*D});
        try{toast("Listo: "+(NAMES[k]||k)+" quedó conectada (simulado en la versión de prueba)");A.cxReload()}catch(e){}},2000);return {}}
    if(mode==="choose"){var it2=items(b.cid).find(function(i){return i.key===b.key})||{};var o=(it2.options||[]).find(function(o){return o.id===b.account})||{id:b.account,name:b.account};set(b.cid,b.key,{state:"conectada",account:o,at:Date.now(),exp:Date.now()+60*D});return {ok:true}}
    if(mode==="disconnect"){set(b.cid,b.key,{state:"sin_conectar",account:null,at:null,exp:null});return {ok:true}}
    return {};
  };
})();
