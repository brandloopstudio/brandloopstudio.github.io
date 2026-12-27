(async()=>{const q=new URLSearchParams(location.search),K=(q.get("p")||"b08,b06,b15,b10,b05").split(",");const wait=ms=>new Promise(r=>setTimeout(r,ms));
const m={};for(const k of ["b08","b06","b15","b10","b05"])m[k]=await(await fetch("t/"+k+".d.json")).json();
await wait(1500);const D=await window.BL_DEMO_SEED();const c=Object.assign({id:"bex"},D["clients/bex"]);
window.mirPost=async(path,b)=>{const s=JSON.parse(JSON.stringify(m[b.pz]));s.a.foto=new URL("t/"+b.pz+".jpg",location.href).href;await wait(300);return s};
const posts=K.map(k=>{const p=Object.assign({id:k},D["clients/bex/posts/"+k]);const s=m[k];p.atencion={at:Date.now()-864e5,rid:"r-"+k,pz:k,lectura:s.lectura,a:mirRes(s.a),b:null};return p});
window.BL_DEMO=false;S.gate=null;S.clients=[c];S.cid="bex";S.posts=posts;S.view="mirada";S.mf="all";S.modLoaded=true;S.soMir=K[0];S.soMirV=q.get("v")||"calor";S.soMirT=q.get("t")||"diseno";if(q.get("tema"))document.documentElement.dataset.theme=q.get("tema");
render();await wait(300);if(q.get("modal"))miradaVer(K[0]).then?.(()=>{S.mirada.vista=q.get("v")||"calor";render()});document.querySelectorAll("#bl-demo-bar").forEach(e=>e.remove());})().catch(e=>{document.title="ERR "+e.message;console.error(e)});
