/* Eye tracking: el dibujo del mapa de calor y del recorrido de la mirada (Lu, 27 dic 2026: «que se vea como un mapa de calor
   verdadero»). Lo usan la medición completa (index.html) y Eye tracking predictivo (social.js).
   Todo sale de la medición guardada (bl-mirada): el mapa de atención del modelo y las 10 fijaciones. Aquí no se inventa nada:
   - El color dice en qué parte del reparto cae cada punto: se ordena la pieza de lo más mirado a lo menos mirado y se va sumando.
     Del amarillo al rojo está la mitad de las miradas; lo que no lleva color junta apenas 6 de cada 100.
   - El detalle de la pieza (letras, bordes) se vuelve a poner encima del color para que el texto se lea.
   - El recorrido lleva los mismos números que la lista «en qué orden la leen»: se ilumina cada parte que la mirada alcanza. */
(function(){
const lienzo=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
/* rampa clásica de mapa de calor: azul, celeste, verde, amarillo, naranja, rojo; el cuarto valor es cuánto tapa */
const RAMPA=[[0,46,64,200,0],[.06,46,70,214,0],[.17,40,112,238,.46],[.29,22,180,220,.6],[.39,60,204,122,.68],[.5,238,226,52,.74],[.66,255,164,30,.79],[.83,246,80,32,.83],[1,204,16,36,.86]];
const LUT=(()=>{const n=1024,o=new Float32Array(n*4);for(let i=0;i<n;i++){const t=i/(n-1);let k=1;while(k<RAMPA.length-1&&RAMPA[k][0]<t)k++;const a=RAMPA[k-1],b=RAMPA[k];let f=(t-a[0])/(b[0]-a[0]);for(let c=0;c<4;c++)o[i*4+c]=a[c+1]+(b[c+1]-a[c+1])*f}return o})();
/* el mapa llega en 0–255 y en una rejilla de ~80×96: se suaviza un poco (en decimales, sin escalones) */
function leer(mp){const raw=atob(mp.d),w=mp.w,h=mp.h,o=new Float32Array(w*h);if(raw.length<w*h)throw new Error("mapa");for(let i=0;i<o.length;i++)o[i]=raw.charCodeAt(i);
  const g=[.06,.24,.4,.24,.06],t=new Float32Array(w*h),cl=(v,m)=>v<0?0:v>=m?m-1:v;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let k=-2;k<3;k++)s+=g[k+2]*o[j*w+cl(i+k,w)];t[j*w+i]=s}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let k=-2;k<3;k++)s+=g[k+2]*t[cl(j+k,h)*w+i];o[j*w+i]=s}
  return {w,h,v:o}}
/* de atención a «lugar en el reparto»: 1 = lo más mirado, 0 = lo último que se suma */
function reparto(m){const N=512;let mx=0;for(const x of m.v)if(x>mx)mx=x;mx=mx||1;const H=new Float64Array(N+1);let tot=0;for(const x of m.v){H[Math.round(x/mx*N)]+=x;tot+=x}
  const T=new Float32Array(N+1);let ac=0;for(let i=N;i>=0;i--){T[i]=1-(ac+H[i]/2)/(tot||1);ac+=H[i]}T[0]=0;return x=>{const p=Math.max(0,Math.min(N,x/mx*N)),i=Math.floor(p);return i>=N?T[N]:T[i]+(T[i+1]-T[i])*(p-i)}}
/* color del mapa en cada punto de un lienzo de w×h (interpolación suave entre celdas) */
function capaDatos(mp,w,h){const m=leer(mp),f=reparto(m),o=new Float32Array(w*h),cl=(v,n)=>v<0?0:v>=n?n-1:v;
  const eje=(n,mm)=>{const a=new Int32Array(n*4),b=new Float32Array(n*4);for(let i=0;i<n;i++){const p=(i+.5)*mm/n-.5,q=Math.floor(p),t=p-q;const W=[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6];for(let k=0;k<4;k++){a[i*4+k]=cl(q-1+k,mm);b[i*4+k]=W[k]}}return [a,b]};
  const [ax,bx]=eje(w,m.w),[ay,by]=eje(h,m.h),fil=new Float32Array(w*m.h);
  for(let j=0;j<m.h;j++)for(let i=0;i<w;i++){let s=0;for(let k=0;k<4;k++)s+=bx[i*4+k]*m.v[j*m.w+ax[i*4+k]];fil[j*w+i]=s}
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0;for(let k=0;k<4;k++)s+=by[j*4+k]*fil[ay[j*4+k]*w+i];o[j*w+i]=f(s)}
  return o}
/* mapa de calor fundido con la foto de la pieza; devuelve un lienzo */
function pintar(im,mp){const w=im.naturalWidth||im.width,h=im.naturalHeight||im.height;const cv=lienzo(w,h),x=cv.getContext("2d");x.drawImage(im,0,0,w,h);const D=x.getImageData(0,0,w,h),d=D.data;const T=capaDatos(mp,w,h);
  /* promedio alrededor de cada punto: achicar y volver a agrandar (sirve en todos los navegadores) */
  const sw=Math.max(8,Math.round(w/26)),sh=Math.max(8,Math.round(h/26));let src=cv;for(let q=w;q>sw*2;){q=Math.max(sw,q>>1);const c=lienzo(q,Math.max(1,Math.round(q*h/w))),y=c.getContext("2d");y.imageSmoothingQuality="high";y.drawImage(src,0,0,c.width,c.height);src=c}
  const p=lienzo(sw,sh);p.getContext("2d").drawImage(src,0,0,sw,sh);const g=lienzo(w,h),gx=g.getContext("2d");gx.imageSmoothingEnabled=true;gx.imageSmoothingQuality="high";gx.drawImage(p,0,0,w,h);const M=gx.getImageData(0,0,w,h).data;
  for(let q=0;q<w*h;q++){const k=q*4,t=T[q],l=Math.min(1023,t*1023|0)*4,a=LUT[l+3];
    const L=d[k]*.299+d[k+1]*.587+d[k+2]*.114,Lm=M[k]*.299+M[k+1]*.587+M[k+2]*.114;/* fuera del calor, la pieza queda un poco más apagada para que el color mande */
    const det=(L-Lm)*a*.78,ap=.42;for(let c=0;c<3;c++){const b=(d[k+c]*(1-ap)+L*ap)*.94;d[k+c]=b*(1-a)+LUT[l+c]*a+det}}
  x.putImageData(D,0,0);return cv}
/* la misma capa sola, transparente (para ponerla sobre un diseño vivo cuando no hay foto) */
function capa(mp,w,h){const cv=lienzo(w,h),x=cv.getContext("2d"),D=x.createImageData(w,h),T=capaDatos(mp,w,h);for(let q=0;q<w*h;q++){const l=Math.min(1023,T[q]*1023|0)*4;D.data[q*4]=LUT[l];D.data[q*4+1]=LUT[l+1];D.data[q*4+2]=LUT[l+2];D.data[q*4+3]=LUT[l+3]*235}x.putImageData(D,0,0);return cv}
/* ---------- recorrido ---------- */
const ORDEN=["cta","logo","titular","subtitulo","imagen"],NOM={cta:"Botón",logo:"Logo",titular:"Titular",subtitulo:"Texto de apoyo",imagen:"Imagen"};
/* la medición solo sabe que la mirada cae dentro de la imagen, no qué hay ahí (un texto, una cara): se dice «Zona de la imagen» y se marca el punto */
const nombre=o=>o.rol==="imagen"&&!/casi no/.test(o.cuando||"")?"Zona de la imagen":o.nombre;
/* igual que el servidor (functions/bl-mirada/lectura.ts): 10 fijaciones en 3 segundos */
const cuando=k=>{const t=(k+1)*.3;return k<0?"casi no llega":t<=1?"en el primer segundo":t<=2?"entre 1 y 2 s":"entre 2 y 3 s"};
/* a qué parte cae cada fijación (misma regla del servidor: un margen pequeño y, si hay dos encimadas, gana la más importante).
   Devuelve las partes en el orden en que la mirada llega; k = número de fijación, -1 si casi no llega.
   Las mediciones guardadas en la pieza antes del 27 dic solo traen 5 fijaciones: ahí manda el orden que ya calculó el servidor. */
function recorrido(R,orden){if((R.fx||[]).length<10&&orden&&orden.length&&(R.el||[]).length)return orden.map((o,i)=>{const e=R.el.find(e=>e.rol===o.rol);return e?{rol:o.rol,nombre:NOM[o.rol]||o.nombre,texto:o.texto||"",caja:e.caja,k:/casi no/.test(o.cuando||"")?-1:i,x:e.caja[0]+e.caja[2]/2,y:e.caja[1]+e.caja[3]/2,n:o.n||i+1,cuando:o.cuando||""}:null}).filter(Boolean);
  const W=R.w||1080,H=R.h||1350,mg=.012*Math.max(W,H),fx=(R.fx||[]).map(f=>Array.isArray(f)?f:[f.x,f.y]);
  const el=(R.el||[]).filter(e=>e&&Array.isArray(e.caja)).slice().sort((a,b)=>ORDEN.indexOf(a.rol)-ORDEN.indexOf(b.rol));
  const v=el.map(e=>({rol:e.rol,nombre:NOM[e.rol]||e.nombre||e.rol,texto:e.texto||"",caja:e.caja,k:-1,x:e.caja[0]+e.caja[2]/2,y:e.caja[1]+e.caja[3]/2}));
  fx.forEach((f,k)=>{const o=v.find(o=>{const [x,y,w,h]=o.caja;return f[0]>=x-mg&&f[0]<=x+w+mg&&f[1]>=y-mg&&f[1]<=y+h+mg});if(o&&o.k<0){o.k=k;o.x=f[0];o.y=f[1]}});
  const si=v.filter(o=>o.k>=0).sort((a,b)=>a.k-b.k);
  if(!si.length)return fx.slice(0,4).map((f,k)=>({rol:"",nombre:"",k,x:f[0],y:f[1],n:k+1,cuando:cuando(k)}));
  return si.concat(v.filter(o=>o.k<0)).map((o,i)=>({...o,n:i+1,cuando:cuando(o.k)}))}
/* cuánto detalle (letras, bordes) hay en cada zona de la foto: la etiqueta del número se pone donde hay menos, para no tapar nada */
function detalle(im){const w=108,h=Math.max(1,Math.round(w*(im.naturalHeight||im.height)/(im.naturalWidth||im.width))),k=4,c=lienzo(w*k,h*k),x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(im,0,0,w*k,h*k);const d=x.getImageData(0,0,w*k,h*k).data,o=new Float32Array(w*h),L=(i,j)=>{const q=(j*w*k+i)*4;return d[q]*.299+d[q+1]*.587+d[q+2]*.114};
  for(let j=0;j<h*k-1;j++)for(let i=0;i<w*k-1;i++){const a=L(i,j);if(Math.abs(a-L(i+1,j))+Math.abs(a-L(i,j+1))>34)o[(j/k|0)*w+(i/k|0)]+=1/(k*k)}return {w,h,d:o}}
function lleno(D,r,W,H){if(!D)return 0;const a=Math.max(0,Math.floor(r[0]/W*D.w)),b=Math.min(D.w,Math.ceil((r[0]+r[2])/W*D.w)),c=Math.max(0,Math.floor(r[1]/H*D.h)),e=Math.min(D.h,Math.ceil((r[1]+r[3])/H*D.h));let s=0,n=0;for(let j=c;j<e;j++)for(let i=a;i<b;i++){s+=D.d[j*D.w+i];n++}return n?s/n:0}
/* la app repinta la pantalla seguido: la entrada (1, 2, 3) corre una sola vez y sigue donde iba */
let AN={c:"",t:0};function avance(c){const t=Date.now();if(AN.c!==c)AN={c,t};const e=t-AN.t;return e<3200?e:null}
const leyenda=()=>`<span class="mr-ley" aria-hidden="true"><em>Se mira menos</em><i></i><em>Se mira más</em></span>`;
const TXT={calor:"Del amarillo al rojo se junta la mitad de las miradas. En verde y azul se mira menos. Sin color, casi nadie mira.",orden:"Los números dicen qué se ve primero en los 3 segundos iniciales. Lo que queda oscuro y sin número casi no se mira."};
const CSS=`.mr{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}.mr .mr-a{fill:none;stroke:#fff}.mr .mr-e{fill:#fff}.mr .mr-b{fill:#10131a}.mr text{font-family:var(--display,system-ui),system-ui,sans-serif;letter-spacing:-.01em}.mr .mr-n{fill:#fff;font-weight:800;text-anchor:middle}.mr .mr-t{fill:#10131a;font-weight:700;text-anchor:start}
.mr.an .mr-p{animation:mrIn .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--t) + .25s + var(--i)*.55s)}@keyframes mrIn{from{opacity:0;transform:translateY(22px)}}
.mr-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;z-index:1}
.mr-ley{display:flex;align-items:center;gap:10px;font-size:12.5px;color:var(--muted)}.mr-ley em{font-style:normal;white-space:nowrap}.mr-ley i{flex:1;max-width:220px;min-width:80px;height:8px;border-radius:99px;background:linear-gradient(90deg,#2870ee,#16b4dc 24%,#3ccc7a 40%,#eee234 54%,#ffa41e 70%,#f65020 86%,#cc1024)}
.mr-av{position:absolute;left:10px;right:10px;bottom:10px;z-index:3;padding:8px 12px;border-radius:10px;background:rgba(10,12,18,.82);color:#fff;font-size:12.5px;line-height:1.4;text-align:center}
@media (prefers-reduced-motion:reduce){.mr.an .mr-p{animation:none}}`;
try{if(document.head){const e=document.createElement("style");e.textContent=CSS;document.head.appendChild(e)}}catch(e){}
/* ancho aproximado de un texto en la letra de la app, en veces su tamaño */
const ancho=t=>[...t].reduce((a,c)=>a+(/[ijltfrI.,: ]/.test(c)?.33:/[mwMW]/.test(c)?.86:/[A-ZÁÉÍÓÚ]/.test(c)?.66:.57),0);
let UID=0;const r1=v=>Math.round(v*10)/10;
/* recorrido numerado sobre la pieza: cada parte que la mirada alcanza queda iluminada, más clara la primera; el número y el nombre
   van en una etiqueta por fuera del cuadro para no tapar el texto. Lo que casi no se mira se queda oscuro. */
function svg(R,o){o=o||{};const W=R.w||1080,H=R.h||1350,P=recorrido(R,o.orden),si=P.filter(p=>p.k>=0);if(!si.length)return "";const u=Math.min(W,H)/1080,id="mr"+(++UID),al=52*u,mar=14*u,fs=30*u;
  const caja=p=>{if(!p.caja){const r=70*u;return [p.x-r,p.y-r,2*r,2*r]}/* la imagen puede ser casi toda la pieza: el círculo va centrado justo donde cae la mirada */if(p.rol==="imagen"){const m=Math.min(270*u,Math.max(p.caja[2],p.caja[3])),q=8*u;return [Math.max(q,Math.min(W-m-q,p.x-m/2)),Math.max(q,Math.min(H-m-q,p.y-m/2)),m,m]}
    const g=16*u,[x,y,w,h]=p.caja,x0=Math.max(8*u,x-g),y0=Math.max(8*u,y-g);return [x0,y0,Math.min(W-8*u,x+w+g)-x0,Math.min(H-8*u,y+h+g)-y0]};
  const C=si.map(caja),usadas=[];const choca=(a,b)=>a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3];
  const eti=si.map((p,i)=>{const [x,y,w,h]=C[i],nm=nombre(p)||p.cuando,an=al+ancho(nm)*fs+20*u;let best=null;
    for(const [ex,ey,c] of [[x,y-al-mar/2,0],[x+w-an,y-al-mar/2,1],[x,y+h+mar/2,2],[x+w-an,y+h+mar/2,3],[x+w+mar/2,y,4],[x-an-mar/2,y,4],[x+mar,y+mar,8]]){if(ex<6*u||ey<6*u||ex+an>W-6*u||ey+al>H-6*u)continue;const r=[ex,ey,an,al];let s=c;C.forEach((q,j)=>{if(j!==i&&choca(r,q))s+=10});P.forEach(q=>{if(q.caja&&q.rol!=="imagen"&&choca(r,q.caja))s+=12});usadas.forEach(q=>{if(choca(r,q))s+=40});s+=lleno(o.det,r,W,H)*60;if(!best||s<best.s)best={r,s}}
    const r=best?best.r:[Math.max(6*u,Math.min(W-an-6*u,x)),Math.max(6*u,y),an,al];usadas.push(r);return {r,nm}});
  const an=o.clave?avance(o.clave):null;
  const rr=(i,x)=>{const [a,b,w,h]=C[i];return `x="${r1(a)}" y="${r1(b)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(Math.min(si[i].rol==="imagen"||!si[i].caja?w/2:20*u,h/2))}"${x||""}`};
  return `<svg class="mr${an!=null?" an":""}"${an!=null?` style="--t:-${an}ms"`:""} viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${si.map(p=>p.n+": "+(nombre(p)||"punto")+", "+p.cuando).join("; ")}"><defs><filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${r1(7*u)}"/></filter><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${si.map((p,i)=>`<rect ${rr(i)} fill="#000" opacity="${[1,.8,.66,.55,.48][i]||.45}" filter="url(#${id}f)"/>`).reverse().join("")}</mask></defs>
   <rect width="${W}" height="${H}" fill="#080a10" opacity=".54" mask="url(#${id}m)"/>${si.map((p,i)=>{const {r,nm}=eti[i];return `<g class="mr-p" style="--i:${i}"><rect class="mr-a" ${rr(i)} stroke-width="${r1((5-Math.min(i,3)*.8)*u)}"/><rect class="mr-e" x="${r1(r[0])}" y="${r1(r[1])}" width="${r1(r[2])}" height="${r1(r[3])}" rx="${r1(al/2)}"/><circle class="mr-b" cx="${r1(r[0]+al/2)}" cy="${r1(r[1]+al/2)}" r="${r1(al/2-5*u)}"/><text class="mr-n" x="${r1(r[0]+al/2)}" y="${r1(r[1]+al/2)}" dy=".355em" font-size="${r1(28*u)}">${p.n}</text><text class="mr-t" x="${r1(r[0]+al+4*u)}" y="${r1(r[1]+al/2)}" dy=".355em" font-size="${r1(fs)}">${nm}</text></g>`}).join("")}</svg>`}
window.BLCalor={pintar,capa,recorrido,nombre,svg,detalle,leyenda,TXT,CSS};
})();
