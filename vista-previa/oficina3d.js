/* Oficina de agentes en 3D (three.js r160, sin CDN: app/vendor/).
   Sigue el plano isométrico que eligió Lu: recepción, área de trabajo abierta, sala de vidrio con TV,
   baño, biblioteca con alfombras, oficina de entregas, oficina pequeña, sala de juntas y sala morada.
   Se gira arrastrando y se acerca con la rueda o pellizcando. Los agentes son personajes tipo juguete:
   Trabajando → teclea sentado · Para revisar → lleva su entrega a la oficina de entregas ·
   Con cambios → va al pizarrón del pasillo · Aprobado → celebra de vez en cuando.
   API: mount(el,{agents,sel,onPick,dark}) · update(agents,sel) · dispose() */
import * as THREE from './vendor/three.module.min.js';
import {OrbitControls} from './vendor/OrbitControls.js';

const ORANGE = 0xff7a1a;
let R = null;

/* ---------- plano (x a la derecha, z hacia la cámara) ---------- */
const HALL_Z = -2.35;                                   // pasillo central
const SEATS = [[-2.6,-7.5],[0.6,-7.5],[3.8,-7.5],[-2.6,-5.1],[0.6,-5.1],[3.8,-5.1]]; // donde se sienta cada agente
const REVIEW = new THREE.Vector3(-3.3,0,.55);            // frente a la mesa de entregas
const BOARD = new THREE.Vector3(3.2,0,-1.55);            // pizarrón de cambios en el pasillo

/* ---------- materiales y piezas básicas ---------- */
const M = {};
function mat(color, o={}) {
  const k = color+'|'+JSON.stringify(o); if (M[k]) return M[k];
  return M[k] = new THREE.MeshStandardMaterial({color, roughness:o.r??.7, metalness:o.m??0, emissive:o.e??0x000000, emissiveIntensity:o.ei??1, transparent:o.t!=null, opacity:o.t??1});
}
function sh(m){ m.castShadow=true; m.receiveShadow=true; return m; }
function rgeo(w,h,d,r){ // caja con esquinas redondeadas (look de maqueta)
  r=Math.min(r,w/2-.001,d/2-.001); const s=new THREE.Shape(),x=-w/2,y=-d/2;
  s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+d-r); s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);
  s.lineTo(x+r,y+d); s.quadraticCurveTo(x,y+d,x,y+d-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  const b=Math.min(.05,h/4); const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:6});
  g.rotateX(-Math.PI/2); g.translate(0,b,0); return g;
}
function rb(p, w,h,d,r,m,x=0,y=0,z=0){ const o=sh(new THREE.Mesh(rgeo(w,h,d,r),m)); o.position.set(x,y,z); p.add(o); return o; }
function bx(p, w,h,d,m,x=0,y=0,z=0){ const o=sh(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m)); o.position.set(x,y+h/2,z); p.add(o); return o; }
function cy(p, r1,r2,h,m,x=0,y=0,z=0,seg=24){ const o=sh(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m)); o.position.set(x,y+h/2,z); p.add(o); return o; }
function sp(p, r,m,x=0,y=0,z=0,sx=1,sy=1,sz=1){ const o=sh(new THREE.Mesh(new THREE.SphereGeometry(r,24,18),m)); o.position.set(x,y,z); o.scale.set(sx,sy,sz); p.add(o); return o; }
function canvasTex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; }

/* ---------- texturas ---------- */
const tileTex = dark => { const t=canvasTex(256,256,(x,w,h)=>{ x.fillStyle=dark?'#3f3c48':'#eeedf3'; x.fillRect(0,0,w,h); x.strokeStyle=dark?'#34313d':'#dddbe6'; x.lineWidth=5; x.strokeRect(0,0,w,h); x.fillStyle=dark?'rgba(255,255,255,.03)':'rgba(255,255,255,.35)'; x.fillRect(10,10,w-20,h/2-10); }); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(.5,.5); return t; };
const paint = (cols) => canvasTex(256,180,(x,w,h)=>{ x.fillStyle=cols[0]; x.fillRect(0,0,w,h); x.fillStyle=cols[1]; x.fillRect(0,h*.62,w,h); x.fillStyle=cols[2]; x.beginPath(); x.arc(w*.7,h*.38,h*.2,0,7); x.fill(); x.fillStyle=cols[3]; x.fillRect(w*.12,h*.3,w*.14,h*.5); x.fillRect(w*.32,h*.42,w*.1,h*.38); });
const screenTex = color => canvasTex(256,160,(x,w,h)=>{ const g=x.createLinearGradient(0,0,w,h); g.addColorStop(0,'#1c2436'); g.addColorStop(1,'#0e131d'); x.fillStyle=g; x.fillRect(0,0,w,h); x.fillStyle=color; for(let i=0;i<6;i++){ x.globalAlpha=.35+.1*i; x.fillRect(18,16+i*22,40+((i*53)%170),9); } x.globalAlpha=1; x.fillRect(196,104,40,36); });
const logoTex = () => canvasTex(1024,256,(x,w,h)=>{ x.fillStyle='#16110d'; x.fillRect(0,0,w,h); const g=x.createLinearGradient(0,0,w,0); g.addColorStop(0,'#ffa04a'); g.addColorStop(1,'#ff5a00'); x.strokeStyle=g; x.lineWidth=24; x.lineCap='round'; x.beginPath(); for(let i=0;i<=200;i++){ const t=i/200*Math.PI*2,s=1+Math.sin(t)**2,px=170+92*Math.cos(t)/s,py=128+92*Math.sin(t)*Math.cos(t)/s; i?x.lineTo(px,py):x.moveTo(px,py);} x.stroke(); x.fillStyle='#fff'; x.font='700 110px Sora,Inter,system-ui,sans-serif'; x.textBaseline='middle'; x.fillText('Brandloop',310,134); });
const notesTex = () => canvasTex(256,140,(x,w,h)=>{ x.fillStyle='#fbfbfb'; x.fillRect(0,0,w,h); x.strokeStyle='#cfcfcf'; x.lineWidth=6; x.strokeRect(0,0,w,h); const C=['#ffd166','#ff8fab','#9be7a5','#8ecdf7','#ffb14a','#c3a6ff']; for(let i=0;i<12;i++){ x.fillStyle=C[i%6]; x.fillRect(18+(i%6)*38,20+Math.floor(i/6)*54,30,30);} });
function labelTex(text, sub, color){
  return canvasTex(512,150,(x)=>{ x.fillStyle='rgba(22,17,13,.9)'; x.beginPath(); x.roundRect(4,4,504,142,60); x.fill(); x.strokeStyle=color; x.lineWidth=6; x.stroke();
    x.fillStyle='#fff'; x.font='600 56px Inter,system-ui,sans-serif'; x.textBaseline='middle'; x.fillText(text,44,sub?52:75);
    if(sub){ x.fillStyle='rgba(255,255,255,.72)'; x.font='400 34px Inter,system-ui,sans-serif'; x.fillText(sub.length>26?sub.slice(0,25)+'…':sub,44,108); } });
}
const dotTex = color => canvasTex(64,64,(x)=>{ x.fillStyle='#fff'; x.beginPath(); x.arc(32,32,30,0,7); x.fill(); x.fillStyle=color; x.beginPath(); x.arc(32,32,21,0,7); x.fill(); });

/* ---------- muebles ---------- */
function plant(p, x, z, s=1, big=false){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s); p.add(g);
  cy(g,.22,.17,.36,mat(0xffffff,{r:.4}));
  const leaf=mat(big?0x3e9b3a:0x46a546,{r:.75}), leaf2=mat(0x2f7f33,{r:.75});
  if(big){ cy(g,.04,.05,.7,mat(0x6b4a2f),0,.36,0,8); for(let i=0;i<9;i++){ const a=i*2.4; sp(g,.26,i%2?leaf:leaf2,Math.cos(a)*.22,1.1+(i%3)*.16,Math.sin(a)*.22,1,.85,1); } }
  else for(let i=0;i<7;i++){ const a=i*.9, l=sh(new THREE.Mesh(new THREE.ConeGeometry(.07,.55,6),i%2?leaf:leaf2)); l.position.set(Math.cos(a)*.08,.6,Math.sin(a)*.08); l.rotation.set(Math.sin(a)*.5,0,Math.cos(a)*.5); g.add(l); }
  return g;
}
function chair(p, x, z, rot=0, color=0x2b2d33){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; p.add(g);
  const m=mat(color,{r:.5}); rb(g,.5,.09,.5,.12,m,0,.42,0); rb(g,.5,.5,.08,.04,m,0,.5,-.24);
  cy(g,.035,.035,.38,mat(0x1a1a1a),0,.04,0,8); cy(g,.22,.22,.04,mat(0x1a1a1a),0,0,0,5); return g;
}
function workDesk(p, x, z, color){ // escritorio blanco; el agente se sienta detrás (z menor) mirando a la cámara
  const g=new THREE.Group(); g.position.set(x,0,z); p.add(g);
  const w=mat(0xffffff,{r:.45}); rb(g,1.7,.07,.8,.06,w,0,.72,0); bx(g,.07,.72,.74,w,-.8,0,0); bx(g,.07,.72,.74,w,.8,0,0); bx(g,.36,.5,.7,w,.55,.05,0);
  // portátil bajito para que se le vea la cara al agente
  bx(g,.62,.03,.42,mat(0xc9ccd2,{m:.5,r:.35}),0,.79,-.05);
  const lid=new THREE.Group(); lid.position.set(0,.82,.16); lid.rotation.x=-.32; g.add(lid);
  bx(lid,.62,.4,.025,mat(0xc9ccd2,{m:.5,r:.35}),0,0,0); const sc=new THREE.Mesh(new THREE.PlaneGeometry(.56,.34),new THREE.MeshBasicMaterial({map:screenTex(color)})); sc.position.set(0,.2,-.014); sc.rotation.y=Math.PI; lid.add(sc);
  cy(g,.07,.06,.12,mat(color,{r:.5}),.55,.79,-.15,16);
  plant(g,-.62,.2,.55); return g;
}
function shelf(p, x, z, w, h, rot=0, wood=0xc8742c){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; p.add(g);
  const m=mat(wood,{r:.6}); bx(g,w,h,.4,m); const C=[0xe94f37,0x3f88c5,0xf2bb05,0x44af69,0x8e5cd9,0xff8c42,0x1f2041];
  const rows=Math.max(2,Math.round(h/.45));
  for(let r=0;r<rows;r++){ let px=-w/2+.1; let i=r*3; while(px<w/2-.12){ const bw=.07+((i*7)%5)*.015, bh=.26+((i*3)%4)*.03; bx(g,bw,bh,.3,mat(C[i%C.length],{r:.6}),px+bw/2,.06+r*(h/rows),.1); px+=bw+.015; i++; } }
  return g;
}
function sofa(p, x, z, w, color, rot=0){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; p.add(g);
  const m=mat(color,{r:.85}); rb(g,w,.32,.8,.12,m,0,.08,0); rb(g,w,.42,.22,.1,m,0,.3,-.3); rb(g,.22,.5,.8,.1,m,-w/2+.11,.08,0); rb(g,.22,.5,.8,.1,m,w/2-.11,.08,0);
  for(let i=0;i<2;i++) rb(g,(w-.5)/2-.04,.12,.55,.08,mat(color,{r:.9}),(i?1:-1)*((w-.5)/4+.01),.4,.06);
  return g;
}
function door(p, x, z, rot=0){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; p.add(g); bx(g,.9,1.45,.06,mat(0x8a4b2a,{r:.55})); sp(g,.035,mat(0xd9b45b,{m:.6,r:.3}),.32,.72,.05); return g; }
function frame(p, x, y, z, w, h, cols, rot=0){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=rot; p.add(g); bx(g,w+.1,h+.1,.05,mat(0x1d1d1d),0,-h/2-.05,0); const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:paint(cols),roughness:.8})); m.position.z=.03; g.add(m); return g; }
function rug(p, x, z, w, d, color, round=false){ const m=round?sh(new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,.025,40),mat(color,{r:.95}))):sh(new THREE.Mesh(rgeo(w,.025,d,.08),mat(color,{r:.95}))); m.position.set(x,round?.0125:0,z); p.add(m); return m; }

/* ---------- edificio ---------- */
function wall(p, x1,z1,x2,z2, h, dark){
  const g=new THREE.Group(); p.add(g); const L=Math.hypot(x2-x1,z2-z1), t=.18, a=Math.atan2(z2-z1,x2-x1);
  g.position.set((x1+x2)/2,0,(z1+z2)/2); g.rotation.y=-a;
  bx(g,L+t,h,t,mat(dark?0x5d5868:0xf8f7fc,{r:.85})); bx(g,L+t+.02,.03,t+.02,mat(dark?0x77708a:0xffffff,{r:.6}),0,h,0); bx(g,L+t+.01,.12,t+.03,mat(dark?0x5a5080:0xcfc6f7,{r:.7}),0,0,0);
  return g;
}
function glass(p, x1,z1,x2,z2,h){ const L=Math.hypot(x2-x1,z2-z1), a=Math.atan2(z2-z1,x2-x1); const g=new THREE.Mesh(new THREE.BoxGeometry(L,h,.05),mat(0xbfe6ee,{t:.28,r:.05,m:.1})); g.position.set((x1+x2)/2,h/2,(z1+z2)/2); g.rotation.y=-a; p.add(g); const f=bx(p,L,.05,.08,mat(0xd8dde2,{m:.4,r:.3})); f.position.set((x1+x2)/2,h,(z1+z2)/2); f.rotation.y=-a; return g; }

function buildOffice(scene, dark){
  const P=new THREE.Group(); scene.add(P);
  const H=1.55;
  // losa con escalones, como la maqueta
  const out=[[-14.6,-9.3],[13.2,-9.3],[13.2,-2.2],[14.6,-2.2],[14.6,7.4],[4.2,7.4],[4.2,8.9],[-5.8,8.9],[-5.8,7.4],[-14.6,7.4]];
  const s=new THREE.Shape(); out.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));
  const slab=new THREE.ExtrudeGeometry(s,{depth:.45,bevelEnabled:false}); slab.rotateX(-Math.PI/2); slab.translate(0,-.45,0);
  const tiles=new THREE.MeshStandardMaterial({map:tileTex(dark),roughness:.85});
  P.add(sh(new THREE.Mesh(slab,[tiles,mat(dark?0x4d4766:0xcac3f2,{r:.8})])));
  const low=new THREE.ExtrudeGeometry(s,{depth:.25,bevelEnabled:false}); low.rotateX(-Math.PI/2); low.scale(1.025,1,1.03); low.translate(0,-.7,.05);
  P.add(sh(new THREE.Mesh(low,mat(dark?0x3c3746:0xdedce8,{r:.9}))));

  /* paredes exteriores (fondo y laterales) */
  wall(P,-12.3,-9,13,-9,H,dark); wall(P,13,-9,13,-2.4,H,dark); wall(P,-14.3,-3.2,-14.3,6.8,H*.62,dark);
  wall(P,-12.3,-9,-12.3,-3.2,H,dark); wall(P,-12.3,-3.2,-14.3,-3.2,H,dark);
  /* recepción */
  wall(P,-4.7,-9,-4.7,-6.6,H,dark); wall(P,-4.7,-4.6,-4.7,-3.3,H,dark);
  door(P,-10.6,-8.88); door(P,-9.4,-8.88);
  frame(P,-7.6,1.35,-8.88,.7,.55,['#2f6fb5','#1f4f86','#f2c14e','#e9ecef']);
  { const g=new THREE.Group(); g.position.set(-11.6,0,-8.4); P.add(g); bx(g,.36,.8,.36,mat(0xf5f5f5,{r:.4})); cy(g,.16,.16,.42,mat(0x57b3ff,{t:.7,r:.1}),0,.8,0); }
  sofa(P,-7.3,-4.3,2.2,0xc7dd6a,Math.PI);
  { const d=new THREE.Group(); d.position.set(-10,0,-6.2); P.add(d); rb(d,1.8,.75,.7,.08,mat(0x6b4a33,{r:.6}),0,0,0); bx(d,.7,.42,.04,mat(0x15171c),0,.75,-.12); chair(P,-10,-6.95,0); }
  plant(P,-5.4,-8.4,1.2,true); plant(P,-11.6,-5.2,1);
  { const lg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:logoTex()})); lg.position.set(-8.4,1.1,-8.87); P.add(lg); }

  /* área de trabajo abierta: impresoras, pizarrón de notas y escritorios */
  { const g=new THREE.Group(); g.position.set(-3.2,0,-8.5); P.add(g); rb(g,1.3,.7,.6,.06,mat(0xf2f2f2,{r:.5})); rb(g,.9,.28,.5,.05,mat(0xdedede,{r:.5}),0,.7,0); bx(g,.6,.03,.3,mat(0x2b2b2b),0,.99,0); }
  { const g=new THREE.Group(); g.position.set(-1.6,0,-8.55); P.add(g); rb(g,.8,.95,.55,.05,mat(0xe9e9e9,{r:.5})); bx(g,.5,.05,.3,mat(0x333333),0,.95,0); }
  { const n=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1),new THREE.MeshStandardMaterial({map:notesTex(),roughness:.7})); n.position.set(2.2,1.0,-8.88); P.add(n); }
  plant(P,5.4,-8.4,1.1,true); plant(P,-4.1,-3.9,.9);

  /* sala de vidrio con TV y alfombra azul */
  glass(P,6.1,-9,6.1,-3.6,H); glass(P,6.1,-3.6,11,-3.6,H); wall(P,11,-9,11,-3.6,H,dark);
  rug(P,8.55,-6.3,4.2,4.2,0x4f9bd9);
  { const g=new THREE.Group(); g.position.set(8.55,0,-6.3); P.add(g); rb(g,2.6,.07,1.1,.1,mat(0x3a3f4a,{r:.4}),0,.72,0); bx(g,.12,.72,.12,mat(0x2a2a2a),-.9,0,0); bx(g,.12,.72,.12,mat(0x2a2a2a),.9,0,0);
    [-.8,0,.8].forEach(x=>{ chair(g,x,-.85,0,0x44474f); chair(g,x,.85,Math.PI,0x44474f); }); }
  bx(P,2,1.05,.08,mat(0x101114,{r:.25,m:.2}),8.55,.75,-8.88);
  plant(P,10.4,-8.4,.9);

  /* baño */
  wall(P,11,-6.8,13,-6.8,H*.9,dark); wall(P,11,-3.6,11,-2.4,H,dark); wall(P,11,-2.4,13,-2.4,H*.9,dark);
  rug(P,12,-4.7,1.8,4.2,0x9fd4ea);
  { const g=new THREE.Group(); g.position.set(12.4,0,-6.2); P.add(g); rb(g,.55,.4,.7,.2,mat(0xffffff,{r:.3})); rb(g,.55,.5,.18,.06,mat(0xffffff,{r:.3}),0,.4,-.28); }
  { const g=new THREE.Group(); g.position.set(11.5,0,-3.2); P.add(g); rb(g,.6,.85,.45,.08,mat(0xffffff,{r:.3})); bx(g,.5,.04,.04,mat(0xbfc6cc,{m:.6}),0,1.0,-.18); }
  door(P,11.12,-4.6,Math.PI/2); plant(P,12.6,-3.0,.7);

  /* biblioteca: libreros naranjas, alfombras roja y azul */
  wall(P,-6.2,-1.0,-6.2,3.6,H,dark);
  rug(P,-10.2,1.5,3.4,2.8,0xd23c3c); rug(P,-11.2,3.9,2.8,2.4,0x3d6fd1);
  shelf(P,-13.8,-.5,1.8,1.25,Math.PI/2); shelf(P,-13.8,1.6,1.8,1.25,Math.PI/2); shelf(P,-8.6,-2.75,2.2,1.0,0,0xd4812f);
  sofa(P,-12.3,5.6,2.4,0xf6f4fa,0); sofa(P,-7.6,4.9,1.2,0xe8e2d4,-Math.PI/2);
  cy(P,.55,.55,.06,mat(0x9a9a9a,{r:.4,m:.2}),-10.7,.62,3.5,32); cy(P,.06,.1,.62,mat(0x777777),-10.7,0,3.5,10);
  { const d=new THREE.Group(); d.position.set(-9.2,0,.9); P.add(d); rb(d,1.6,.74,.7,.06,mat(0x7a4a2a,{r:.6})); bx(d,.6,.38,.04,mat(0x15171c),0,.74,-.15); chair(P,-9.2,1.6,Math.PI,0x3b3d44); }
  plant(P,-13.6,5.9,1); plant(P,-6.8,-.4,.9); cy(P,.18,.18,.12,mat(0xf2b134),-10.7,.68,3.5);
  // bloque de entrada oscuro, con lámpara
  bx(P,1.2,2.6,3.6,mat(dark?0x2a2a2e:0x3b3c40,{r:.6}),-15.3,-.45,2.2); sp(P,.12,new THREE.MeshStandardMaterial({color:0xfff2cc,emissive:0xffd27a,emissiveIntensity:1.5}),-14.6,1.9,1.2);
  plant(P,-14.2,7.0,1.3,true);

  /* oficina de entregas (la directora revisa aquí) */
  wall(P,-6.2,-1.0,-4.0,-1.0,H,dark); wall(P,-2.6,-1.0,-.4,-1.0,H,dark); wall(P,-.4,-1.0,-.4,3.6,H,dark); wall(P,-6.2,3.6,-.4,3.6,H*.62,dark);
  { const g=new THREE.Group(); g.position.set(-3.3,0,1.75); P.add(g); rb(g,2.4,.08,1.0,.1,mat(0xb9c6a8,{r:.55}),0,.72,0); rb(g,1.1,.72,.9,.08,mat(0xa9b897,{r:.6}),.55,0,0); bx(g,.8,.46,.05,mat(0x15171c,{r:.3}),-.4,.8,.3); chair(g,-.4,.9,Math.PI,0x2f3036); }
  shelf(P,-1.0,2.1,1.6,1.0,-Math.PI/2,0x3d5fb8); plant(P,-5.6,3.0,.9); plant(P,-1.0,-.4,.8);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.045,12,64),new THREE.MeshBasicMaterial({color:ORANGE})); ring.rotation.x=-Math.PI/2; ring.position.set(REVIEW.x,.05,REVIEW.z); P.add(ring);
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex('Entregas','Aquí revisas lo que llega','#ff7a1a'),depthWrite:false})); tag.scale.set(2.4,.7,1); tag.position.set(-3.3,2.45,1.8); P.add(tag);
  const yt=tagTex('Tú','Directora','#7b5cf6'); const you=new THREE.Sprite(new THREE.SpriteMaterial({map:yt,depthWrite:false,sizeAttenuation:false})); you.scale.set(.04*yt.userData.aspect,.04,1); you.position.set(-3.7,1.65,2.65); P.add(you);

  /* oficina pequeña al frente */
  wall(P,-4.3,3.6,-4.3,6.6,H*.62,dark); wall(P,.2,3.6,.2,6.6,H*.62,dark); wall(P,-4.3,6.6,.2,6.6,H*.5,dark);
  { const g=new THREE.Group(); g.position.set(-2.1,0,4.9); P.add(g); rb(g,1.6,.74,.7,.06,mat(0xd9b38c,{r:.6})); bx(g,.62,.4,.05,mat(0x15171c),0,.74,-.15); chair(P,-2.1,5.65,Math.PI,0x2f3036); }
  plant(P,-3.8,4.1,.8); frame(P,.06,1.0,5.0,.5,.4,['#f0e6d2','#c9b18c','#d9534f','#5b8c5a'],-Math.PI/2);

  /* sala de juntas con mesa larga */
  wall(P,1.0,-.6,9.1,-.6,H,dark); wall(P,1.0,-.6,1.0,5.3,H*.62,dark); wall(P,9.1,-.6,9.1,5.3,H*.62,dark);
  { const g=new THREE.Group(); g.position.set(5.05,0,2.4); P.add(g); rb(g,4.6,.12,1.6,.12,mat(0x8b2f1d,{r:.4}),0,.68,0); bx(g,.2,.68,.9,mat(0x5a1e12),-1.7,0,0); bx(g,.2,.68,.9,mat(0x5a1e12),1.7,0,0);
    for(let i=0;i<5;i++){ const x=-1.8+i*.9; chair(g,x,-1.15,0); chair(g,x,1.15,Math.PI); bx(g,.25,.01,.32,mat(0xffffff),x,.8,(i%2?.35:-.35)); } chair(g,-2.75,0,Math.PI/2); chair(g,2.75,0,-Math.PI/2); }
  frame(P,5.05,1.1,-.48,2.0,.75,['#f6d7a7','#e98a3a','#3f6db5','#2e4a7a']);
  rb(P,2.6,.45,.4,.06,mat(0x23356f,{r:.5}),5.05,0,-.3);
  plant(P,1.6,-.1,1.2,true); plant(P,8.5,4.7,1.1,true); plant(P,8.5,-.1,.9);

  /* sala morada */
  wall(P,9.6,.3,14.4,.3,H,dark); wall(P,9.6,.3,9.6,5.6,H*.62,dark); wall(P,14.4,.3,14.4,6.9,H*.62,dark); wall(P,9.6,6.9,14.4,6.9,H*.45,dark);
  rug(P,12,3.6,4.2,5.2,0x7b5cc4);
  sofa(P,12.2,4.4,2.4,0xf4efe6,Math.PI*.98); sp(P,.38,mat(0x6b3fbf,{r:.85}),10.6,.36,3.9,1,.8,1);
  cy(P,.45,.45,.06,mat(0x7a4a2a,{r:.5}),12,.42,2.9,28); cy(P,.06,.08,.42,mat(0x5a3a22),12,0,2.9,8); sp(P,.12,mat(0x46a546),12,.6,2.9,1,.7,1);
  shelf(P,13.1,.62,1.8,1.25,Math.PI,0x3d5fb8); door(P,10.6,.42,Math.PI);
  { const g=new THREE.Group(); g.position.set(10.3,0,1.0); P.add(g); cy(g,.03,.03,1.2,mat(0x333333),0,0,0,8); cy(g,.22,.3,.3,new THREE.MeshStandardMaterial({color:0xfff6dd,emissive:0xffe2a0,emissiveIntensity:.8}),0,1.15,0); }
  frame(P,11.7,1.15,.42,.6,.5,['#e7eaf6','#5b6bd6','#f2c14e','#2b2f6b'],Math.PI);
  plant(P,13.9,6.3,1); plant(P,9.95,6.4,.8);


  /* estilo estudio: ventanas con ciudad, luz lila arriba de las paredes, pósters y aro de luz */
  const cityTex=canvasTex(320,180,(x,w,h)=>{ const g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,dark?'#2a2350':'#bcd7ff'); g.addColorStop(1,dark?'#5b3f8f':'#e9dcff'); x.fillStyle=g; x.fillRect(0,0,w,h);
    for(let k=0;k<14;k++){ const bw=14+((k*37)%26), bh=40+((k*53)%90), bx0=k*24-6; x.fillStyle=dark?'rgba(20,16,40,.75)':'rgba(150,160,200,.55)'; x.fillRect(bx0,h-bh,bw,bh); x.fillStyle=dark?'rgba(255,214,120,.55)':'rgba(255,255,255,.7)'; for(let r=0;r<bh/14;r++) if((r+k)%3) x.fillRect(bx0+4,h-bh+6+r*14,3,5); } });
  const win=(x,z,w,rot=0)=>{ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; P.add(g); bx(g,w+.12,1.02,.06,mat(0xffffff,{r:.4}),0,.38,0); const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,.9),new THREE.MeshBasicMaterial({map:cityTex})); pl.position.set(0,.89,.035); g.add(pl); bx(g,.04,.9,.07,mat(0xffffff,{r:.4}),0,.44,0); };
  win(4.4,-8.86,1.6); win(-6.6,-8.86,1.3); win(9.6,-8.86,1.4); win(-14.16,0.6,1.8,Math.PI/2); win(-14.16,4.0,1.8,Math.PI/2);
  const led=mat(0xb9a6ff,{e:0x8b6cff,ei:dark?1.6:.55,r:.3});
  [[-12.3,-9,13,-9],[13,-9,13,-2.4],[-12.3,-9,-12.3,-3.2]].forEach(([x1,z1,x2,z2])=>{ const L=Math.hypot(x2-x1,z2-z1),a=Math.atan2(z2-z1,x2-x1); const m=new THREE.Mesh(new THREE.BoxGeometry(L,.04,.05),led); m.position.set((x1+x2)/2,H-.12,(z1+z2)/2+(z1===z2?.12:0)); if(x1===x2)m.position.x+=x1<0?.12:-.12; m.rotation.y=-a; P.add(m); });
  const poster=(x,y,z,c1,c2,rot=0)=>{ const t=canvasTex(160,220,(c,w,h)=>{ const g=c.createLinearGradient(0,0,w,h); g.addColorStop(0,c1); g.addColorStop(1,c2); c.fillStyle=g; c.fillRect(0,0,w,h); c.fillStyle='rgba(255,255,255,.92)'; c.font='700 26px Inter,system-ui'; c.fillText('Ideas',16,52); c.fillText('que',16,84); c.fillText('venden',16,116); c.fillRect(16,180,60,8); });
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.52,.72),new THREE.MeshBasicMaterial({map:t})); m.position.set(x,y,z); m.rotation.y=rot; P.add(m); };
  poster(-0.2,1.0,-8.87,'#7b5cf6','#c4b5fd'); poster(12.9,1.0,-5.2,'#6d28d9','#a78bfa',-Math.PI/2);
  { const g=new THREE.Group(); g.position.set(-.9,0,4.4); P.add(g); [[-.18,0],[.18,0],[0,.2]].forEach(([a,b])=>{ const l=sh(new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1.45,6),mat(0x2a2a30))); l.position.set(a*.6,.7,b*.6); l.rotation.set(b?-.12:0,0,a?(a>0?-.12:.12):0); g.add(l); });
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.26,.035,12,40),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff3e0,emissiveIntensity:1.2})); ring.position.y=1.6; g.add(ring); }
  { const g=new THREE.Group(); g.position.set(-11.6,0,2.0); P.add(g); [[0,0,.42],[.38,.05,.34],[-.36,.04,.32],[.05,.32,.3]].forEach(([a,b,r])=>sp(g,r,mat(0xf8f7fc,{r:.9}),a,.26,b,1.25,.62,1)); }
  /* pasillo: pizarrón de cambios */
  { const g=new THREE.Group(); g.position.set(BOARD.x,0,BOARD.z-.7); P.add(g); bx(g,.06,1.7,.06,mat(0x8a8f99,{m:.5}),-.9,0,0); bx(g,.06,1.7,.06,mat(0x8a8f99,{m:.5}),.9,0,0);
    const b=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.95),new THREE.MeshStandardMaterial({map:notesTex(),roughness:.7,side:THREE.DoubleSide})); b.position.y=1.15; g.add(b);
    const t=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex('Cambios','Ajustes que pediste','#ffb14a'),depthWrite:false})); t.scale.set(2.2,.64,1); t.position.y=2.05; g.add(t); }

  return {ring};
}

/* ---------- personajes (estilo estudio: proporciones de persona, cara amable, nombre y rol encima) ---------- */
const SKIN=[0xf3cfb3,0xe2b08a,0xc68c62,0x8f5f3e,0xf0c4a0,0xd59e76];
const HAIR=[0x2b1a12,0x4a2c1a,0x121212,0x8a5230,0xc99a5b,0x3a2414];
const WOMEN=/^(maya|l[ií]a|sof[ií]a|ana|vale|valeria|camila|paula|isa|iris|elena|mia|luc[ií]a|marta|andrea|lu|ari|carla|daniela|zoe|mira|nika)$/i;
const ROLE={lia:'Diseño',lía:'Diseño',nico:'Edición de video',maya:'Textos',elena:'Pauta',iris:'Visibilidad en IA',dani:'Eventos y plan',sofia:'Escucha social',sofía:'Escucha social'};
function tagTex(name, role, color, n){
  const m=document.createElement('canvas').getContext('2d'); m.font='700 40px Inter,system-ui,sans-serif'; const w1=m.measureText(name).width; m.font='500 34px Inter,system-ui,sans-serif'; const w2=m.measureText(role).width;
  const W=Math.ceil(84+w1+16+w2+(n?84:40)+20);
  const t=canvasTex(W,120,(x)=>{ x.shadowColor='rgba(40,30,80,.18)'; x.shadowBlur=14; x.shadowOffsetY=4; x.fillStyle='rgba(255,255,255,.97)'; x.beginPath(); x.roundRect(10,10,W-20,96,48); x.fill(); x.shadowColor='transparent';
    x.fillStyle=color; x.beginPath(); x.arc(56,58,12,0,7); x.fill();
    x.textBaseline='middle'; x.fillStyle='#17142a'; x.font='700 40px Inter,system-ui,sans-serif'; x.fillText(name,84,58);
    x.fillStyle='#7a7591'; x.font='500 34px Inter,system-ui,sans-serif'; x.fillText(role,84+w1+16,59);
    if(n){ x.fillStyle='#7b5cf6'; x.beginPath(); x.roundRect(W-98,36,58,44,22); x.fill(); x.fillStyle='#fff'; x.font='700 28px Inter,system-ui,sans-serif'; x.textAlign='center'; x.fillText(String(n),W-69,59); } });
  t.userData={aspect:W/120}; return t;
}
function buildAgent(scene, ag, i){
  const g=new THREE.Group(), body=new THREE.Group(); g.add(body);
  const shirt=mat(new THREE.Color(ag.c).getHex(),{r:.6}), skin=mat(SKIN[i%SKIN.length],{r:.62}), hairM=mat(HAIR[(i*2+1)%HAIR.length],{r:.5}), pants=mat([0x2c3446,0x3b3f52,0xe9e4dc,0x5a6b8c][i%4],{r:.7}), shoe=mat(i%2?0xffffff:0x2a2a30,{r:.5});
  const first=String(ag.name||'').trim().split(/\s+/)[0]; const woman=WOMEN.test(first);
  const legs=[-1,1].map(sx=>{ const hip=new THREE.Group(); hip.position.set(sx*.09,.52,0); body.add(hip); const l=sh(new THREE.Mesh(new THREE.CapsuleGeometry(.075,.32,6,12),pants)); l.position.y=-.24; hip.add(l); const s=sh(new THREE.Mesh(rgeo(.13,.08,.24,.05),shoe)); s.position.set(0,-.5,.04); hip.add(s); return hip; });
  const torso=sh(new THREE.Mesh(new THREE.CapsuleGeometry(.18,.36,8,20),shirt)); torso.position.y=.86; torso.scale.set(1.05,1,.72); body.add(torso);
  if(woman&&i%2===0){ const sk=sh(new THREE.Mesh(new THREE.CylinderGeometry(.17,.23,.24,20),pants)); sk.position.y=.6; body.add(sk); }
  cy(body,.055,.06,.1,skin,0,1.08,0,12);
  const arms=[-1,1].map(sx=>{ const sho=new THREE.Group(); sho.position.set(sx*.23,1.04,0); body.add(sho); const a=sh(new THREE.Mesh(new THREE.CapsuleGeometry(.05,.3,6,12),shirt)); a.position.y=-.2; sho.add(a); sp(sho,.055,skin,0,-.41,0); return sho; });
  const head=new THREE.Group(); head.position.y=1.36; body.add(head);
  sp(head,.24,skin,0,0,0,.96,1.08,1);
  sp(head,.04,skin,-.235,-.01,0,.6,1,1); sp(head,.04,skin,.235,-.01,0,.6,1,1); // orejas
  const eyeM=new THREE.MeshStandardMaterial({color:0x1d1a22,roughness:.3}), white=new THREE.MeshBasicMaterial({color:0xffffff});
  [-1,1].forEach(sx=>{ const e=new THREE.Mesh(new THREE.SphereGeometry(.032,16,12),eyeM); e.scale.set(.9,1.15,.5); e.position.set(sx*.085,.0,.222); head.add(e); const hl=new THREE.Mesh(new THREE.SphereGeometry(.01,8,6),white); hl.position.set(sx*.085+.01,.012,.236); head.add(hl);
    const br=new THREE.Mesh(new THREE.CapsuleGeometry(.008,.05,4,6),hairM); br.rotation.z=Math.PI/2+sx*.15; br.position.set(sx*.088,.07,.222); head.add(br);
    const ch=new THREE.Mesh(new THREE.CircleGeometry(.03,20),new THREE.MeshBasicMaterial({color:0xff9aa8,transparent:true,opacity:.35})); ch.position.set(sx*.14,-.07,.2); ch.rotation.y=sx*.55; head.add(ch); });
  sp(head,.025,skin,0,-.03,.235,1,1,.8); // nariz
  const smile=new THREE.Mesh(new THREE.TorusGeometry(.04,.009,8,20,Math.PI),eyeM); smile.rotation.z=Math.PI; smile.position.set(0,-.1,.218); head.add(smile);
  const cap=sh(new THREE.Mesh(new THREE.SphereGeometry(.255,28,20,0,Math.PI*2,0,Math.PI*.5),hairM)); cap.rotation.x=-.38; cap.position.y=.03; cap.scale.set(1,1.1,1.04); head.add(cap);
  const bang=sh(new THREE.Mesh(new THREE.SphereGeometry(.15,20,14),hairM)); bang.scale.set(1.25,.4,.7); bang.position.set(i%2?.05:-.05,.18,.14); bang.rotation.z=i%2?-.3:.3; head.add(bang);
  if(woman){
    if(i%2){ const back=sh(new THREE.Mesh(new THREE.CapsuleGeometry(.21,.3,8,20),hairM)); back.scale.set(1.15,1,.55); back.position.set(0,-.2,-.1); head.add(back); }
    else { sp(head,.11,hairM,0,.1,-.27); const tail=sh(new THREE.Mesh(new THREE.CapsuleGeometry(.07,.22,6,12),hairM)); tail.position.set(0,-.08,-.31); tail.rotation.x=.3; head.add(tail); }
  }
  const role=ag.role||ROLE[first.toLowerCase()]||'Agente';
  const tt=tagTex(first,role,ag.c,ag.n); const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:tt,depthWrite:false,depthTest:false,sizeAttenuation:false})); tag.scale.set(.04*tt.userData.aspect,.04,1); tag.position.y=2.15; tag.renderOrder=10; g.add(tag);
  const lb=new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex(ag.name,ag.stLabel,ag.c),depthWrite:false,depthTest:false})); lb.scale.set(2.6,.76,1); lb.position.y=2.75; lb.visible=false; lb.renderOrder=11; g.add(lb);
  const dot=tag; // el punto de estado va dentro de la etiqueta
  const halo=new THREE.Mesh(new THREE.RingGeometry(.4,.52,40),new THREE.MeshBasicMaterial({color:new THREE.Color(ag.c),transparent:true,opacity:0,side:THREE.DoubleSide})); halo.rotation.x=-Math.PI/2; halo.position.y=.03; g.add(halo);
  g.userData={a:ag.a, parts:{body,legs,arms,head,dot,tag,lb,halo}}; g.traverse(o=>{o.userData.a=ag.a});
  scene.add(g); return g;
}

/* ---------- caminos (por el pasillo, sin atravesar paredes) ---------- */
function route(home, st, i){
  const ax=home.x+1.55, out=[home.clone(), new THREE.Vector3(ax,0,home.z), new THREE.Vector3(ax,0,HALL_Z)];
  if(st==='Listo'){ const d=REVIEW.clone().add(new THREE.Vector3(((i%3)-1)*.55,0,0)); out.push(new THREE.Vector3(d.x,0,HALL_Z), d); }
  else { const d=BOARD.clone().add(new THREE.Vector3(((i%3)-1)*.6,0,0)); out.push(new THREE.Vector3(d.x,0,HALL_Z), d); }
  return out;
}
function along(pts, k){
  const seg=[]; let tot=0; for(let j=0;j<pts.length-1;j++){ const L=pts[j].distanceTo(pts[j+1]); seg.push(L); tot+=L; }
  let s=k*tot; for(let j=0;j<seg.length;j++){ if(s<=seg[j]||j===seg.length-1){ const f=seg[j]?Math.min(1,s/seg[j]):1; return {pos:pts[j].clone().lerp(pts[j+1],f), dir:pts[j+1].clone().sub(pts[j])}; } s-=seg[j]; }
  return {pos:pts[pts.length-1].clone(), dir:new THREE.Vector3(0,0,1)};
}
function pathLine(pts, color){
  const geo=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(p.x,.06,p.z)));
  const l=new THREE.Line(geo,new THREE.LineDashedMaterial({color,dashSize:.3,gapSize:.2,transparent:true,opacity:.95})); l.computeLineDistances(); return l;
}

/* ---------- montaje ---------- */
export function mount(el, o){
  dispose();
  const dark = o.dark!==false;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=dark?1.1:1.25;
  renderer.setClearColor(dark?0x15131c:0xf1f0f6,1);
  renderer.domElement.className='of3d-canvas'; el.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  const cam=new THREE.PerspectiveCamera(30,1,.1,300); cam.position.set(-5,12.5,12.5);
  const ctl=new OrbitControls(cam,renderer.domElement);
  ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.enablePan=false; ctl.minDistance=7; ctl.maxDistance=50; ctl.maxPolarAngle=Math.PI*.42; ctl.minPolarAngle=Math.PI*.1;
  ctl.target.set(-.4,0,-3.2); ctl.autoRotate=false; ctl.autoRotateSpeed=.35;
  let idleT=null; const stopAuto=()=>{ ctl.autoRotate=false; clearTimeout(idleT); idleT=setTimeout(()=>{ctl.autoRotate=true},15000); };
  ctl.addEventListener('start',stopAuto);

  scene.add(new THREE.HemisphereLight(0xffffff, dark?0x3a2f2a:0xcfc8c0, dark?.9:1.25));
  const sun=new THREE.DirectionalLight(0xfff1e2, dark?1.9:2.3); sun.position.set(-10,22,14); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-19,right:19,top:14,bottom:-14,near:1,far:70}); sun.shadow.bias=-.0005; sun.shadow.normalBias=.02; sun.shadow.radius=4; scene.add(sun);
  const fill=new THREE.DirectionalLight(0xdfe8ff, dark?.35:.55); fill.position.set(14,10,-6); scene.add(fill);
  if(dark){ const warm=new THREE.PointLight(ORANGE,1.4,18); warm.position.set(-3.3,3,1.5); scene.add(warm); }

  const room=buildOffice(scene,dark);
  R={renderer,scene,cam,ctl,el,room,desks:[],chairs:[],agents:new Map(),lines:[],sel:o.sel,onPick:o.onPick,t0:performance.now(),raf:0,dark};
  sync(o.agents,o.sel);

  const ray=new THREE.Raycaster(), m=new THREE.Vector2(); let down=null;
  const hitAt=e=>{ const r=renderer.domElement.getBoundingClientRect(); m.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(m,cam); return ray.intersectObjects([...R.agents.values()].map(x=>x.g),true)[0]; };
  renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
  renderer.domElement.addEventListener('pointerup',e=>{ if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return; const h=hitAt(e); if(h&&h.object.userData.a&&R.onPick){ stopAuto(); R.onPick(h.object.userData.a); } });
  renderer.domElement.addEventListener('pointermove',e=>{ renderer.domElement.style.cursor=hitAt(e)?'pointer':'grab'; });

  const fit=()=>{ const w=el.clientWidth||600,h=el.clientHeight||400; renderer.setSize(w,h,false); cam.aspect=w/h; cam.fov=w/h<1.2?44:30; cam.updateProjectionMatrix(); };
  R.ro=new ResizeObserver(fit); R.ro.observe(el); fit();
  const loop=now=>{ R.raf=requestAnimationFrame(loop); animate(now); ctl.update(); renderer.render(scene,cam); };
  R.raf=requestAnimationFrame(loop);
  try{ window.__of3d=R; }catch(e){}
  return R;
}

const ST_C={'Trabajando':'#3b82f6','Listo':'#2fd17a','Con cambios':'#ffb14a','Aprobado':'#a78bfa'};
function stLabel(st){ return st==='Listo'?'Para revisar':st; }
function sync(agents, sel){
  const {scene}=R;
  agents.forEach((ag,i)=>{
    const s=SEATS[i%SEATS.length];
    if(!R.desks[i]){ R.desks[i]=workDesk(scene,s[0],s[1]+.82,ag.c); R.chairs[i]=chair(scene,s[0],s[1]-.05,0); }
    let A=R.agents.get(ag.a);
    if(!A){ const g=buildAgent(scene,{...ag,stLabel:stLabel(ag.st),dotC:ST_C[ag.st]},i); A={g,home:new THREE.Vector3(s[0],0,s[1]),st:ag.st,phase:i*2.3,i}; g.position.copy(A.home); R.agents.set(ag.a,A); }
    if(A.st!==ag.st){ A.st=ag.st; const p=A.g.userData.parts; p.lb.material.map=labelTex(ag.name,stLabel(ag.st),ag.c); p.lb.material.needsUpdate=true;  }
  });
  R.sel=sel;
  R.lines.forEach(l=>scene.remove(l)); R.lines=[];
  for(const [a,A] of R.agents){ const p=A.g.userData.parts, on=a===sel; p.lb.visible=on; p.halo.material.opacity=on?.9:0;
    if(on){ const l=pathLine(route(A.home,'Listo',A.i),0x2fd17a); scene.add(l); R.lines.push(l); } }
}
export function update(agents, sel){ if(R) sync(agents,sel); }

function animate(now){
  const t=(now-R.t0)/1000;
  R.room.ring.material.color.setHSL(.07,1,.5+.08*Math.sin(t*2));
  for(const [a,A] of R.agents){
    const g=A.g, p=A.g.userData.parts, ph=t+A.phase; let walking=false, seated=false;
    if(A.st==='Listo'||A.st==='Con cambios'){
      const pts=route(A.home,A.st,A.i), cyc=(ph%16)/16;              // 0-.35 va · .35-.55 entrega · .55-.9 vuelve · .9-1 sentado
      const k=cyc<.35?cyc/.35:cyc<.55?1:cyc<.9?1-(cyc-.55)/.35:0; walking=(cyc<.35)||(cyc>=.55&&cyc<.9); seated=cyc>=.9;
      const {pos,dir}=along(pts,k); if(cyc>=.55&&cyc<.9) dir.negate();
      g.position.set(pos.x,0,pos.z);
      const want = walking&&dir.lengthSq()>1e-4 ? Math.atan2(dir.x,dir.z) : (cyc>=.35&&cyc<.55 ? Math.PI : 0);
      g.rotation.y += (((want-g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI)*.25;
    } else {
      seated = A.st==='Trabajando';
      g.position.lerp(A.home,.1); g.rotation.y += ((0-g.rotation.y))*.1;
    }
    const sw=walking?Math.sin(ph*9)*.6:0;
    p.legs[0].rotation.x=seated?-1.45:sw; p.legs[1].rotation.x=seated?-1.45:-sw;
    p.arms[0].rotation.set(-sw*.8,0,-.12); p.arms[1].rotation.set(sw*.8,0,.12);
    p.body.position.y = seated? -.07 : 0; p.body.position.z = seated? -.06 : 0;
    p.head.rotation.set(0,0,0);
    if(seated && A.st==='Trabajando'){ p.arms[0].rotation.x=-1.2+Math.sin(ph*14)*.12; p.arms[1].rotation.x=-1.2+Math.cos(ph*14)*.12; p.head.rotation.x=.12+Math.sin(ph*.7)*.05; p.head.rotation.y=Math.sin(ph*.4)*.15; }
    if(!walking && !seated && (A.st==='Listo'||A.st==='Con cambios')){ p.arms[1].rotation.x=-1.0; p.head.rotation.y=Math.sin(ph*2)*.2; }
    let hop=0;
    if(A.st==='Aprobado'){ const c=ph%7; if(c<1){ hop=Math.sin(c*Math.PI)*.35; p.arms[0].rotation.z=-2.4; p.arms[1].rotation.z=2.4; } else { p.head.rotation.y=Math.sin(ph*.8)*.3; } }
    g.position.y = hop + (walking? Math.abs(Math.sin(ph*9))*.05 : 0);
    p.tag.position.y = 2.15 + Math.sin(ph*1.6)*.03;
    p.halo.rotation.z = t;
  }
}

export function dispose(){
  if(!R) return; cancelAnimationFrame(R.raf); R.ro&&R.ro.disconnect(); R.ctl.dispose(); R.renderer.dispose(); R.renderer.domElement.remove(); R=null;
}
