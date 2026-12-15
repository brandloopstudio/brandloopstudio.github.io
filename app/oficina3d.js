/* Oficina de agentes en 3D (three.js r160, sin CDN: app/vendor/).
   Se gira arrastrando, se acerca con la rueda o pellizcando, y los agentes se mueven según su estado:
   Trabajando → teclea en su escritorio · Para revisar → lleva su entrega a la mesa de la directora ·
   Con cambios → va al pizarrón y vuelve · Aprobado → celebra de vez en cuando.
   API: mount(el,{agents,sel,onPick,dark}) · update(agents,sel) · dispose() */
import * as THREE from './vendor/three.module.min.js';
import {OrbitControls} from './vendor/OrbitControls.js';

const ORANGE = 0xff7a1a;
let R = null; // estado de la escena montada

/* puestos de trabajo: escritorio (x,z) y hacia dónde mira la silla */
const DESKS = [[-6.5,-3.2],[-2.2,-3.2],[2.2,-3.2],[6.5,-3.2],[-4.3,1.4],[4.3,1.4]];
const REVIEW = new THREE.Vector3(0,0,5.2);   // mesa de la directora (entregas)
const BOARD = new THREE.Vector3(-8.2,0,2.6); // pizarrón (cambios)

function mat(color, o={}) { return new THREE.MeshStandardMaterial({color, roughness:o.r??.62, metalness:o.m??.05, emissive:o.e??0x000000, emissiveIntensity:o.ei??1, transparent:!!o.t, opacity:o.t??1}); }
function box(w,h,d,m){ const g=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m); g.castShadow=true; g.receiveShadow=true; return g; }
function rbox(w,h,d,r,m){ // caja con bordes suaves (aspecto de juguete)
  const s=new THREE.Shape(),x=-w/2,y=-d/2; s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r); s.lineTo(x+w,y+d-r); s.quadraticCurveTo(x+w,y+d,x+w-r,y+d); s.lineTo(x+r,y+d); s.quadraticCurveTo(x,y+d,x,y+d-r); s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2}); g.rotateX(-Math.PI/2); g.translate(0,0,0);
  const m2=new THREE.Mesh(g,m); m2.castShadow=true; m2.receiveShadow=true; return m2;
}
function labelTex(text, sub, color){
  const c=document.createElement('canvas'); c.width=512; c.height=150; const x=c.getContext('2d');
  x.fillStyle='rgba(18,14,11,.86)'; const r=46; x.beginPath(); x.roundRect(4,4,504,142,r); x.fill();
  x.strokeStyle=color; x.lineWidth=5; x.stroke();
  x.fillStyle='#fff'; x.font='600 54px Inter,system-ui,sans-serif'; x.textBaseline='middle'; x.fillText(text,40,sub?52:75);
  if(sub){ x.fillStyle='rgba(255,255,255,.7)'; x.font='400 34px Inter,system-ui,sans-serif'; x.fillText(sub.length>26?sub.slice(0,25)+'…':sub,40,108); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function avatarTex(src, color, cb){
  const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  const draw=img=>{ x.clearRect(0,0,256,256); x.fillStyle=color; x.beginPath(); x.arc(128,128,124,0,7); x.fill(); x.save(); x.beginPath(); x.arc(128,128,108,0,7); x.clip(); x.fillStyle='#fff'; x.fillRect(0,0,256,256); if(img) x.drawImage(img,20,20,216,216); x.restore(); t.needsUpdate=true; cb&&cb(); };
  draw(null); const im=new Image(); im.onload=()=>draw(im); im.src=src; return t;
}
function screenTex(color){
  const c=document.createElement('canvas'); c.width=256; c.height=160; const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,256,160); g.addColorStop(0,'#14100c'); g.addColorStop(1,'#241a12'); x.fillStyle=g; x.fillRect(0,0,256,160);
  x.fillStyle=color; for(let i=0;i<6;i++){ x.globalAlpha=.25+.12*i; x.fillRect(18,18+i*22,40+Math.random()*170,9); }
  x.globalAlpha=1; x.fillStyle=color; x.fillRect(200,110,38,32);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
function logoTex(){
  const c=document.createElement('canvas'); c.width=1024; c.height=256; const x=c.getContext('2d');
  x.fillStyle='#120d09'; x.fillRect(0,0,1024,256);
  const g=x.createLinearGradient(0,0,1024,0); g.addColorStop(0,'#ff9a3c'); g.addColorStop(1,'#ff5a00');
  x.strokeStyle=g; x.lineWidth=26; x.lineCap='round'; x.beginPath(); // ∞
  for(let i=0;i<=200;i++){ const t=i/200*Math.PI*2, s=1+Math.sin(t)**2; const px=180+95*Math.cos(t)/s, py=128+95*Math.sin(t)*Math.cos(t)/s; i?x.lineTo(px,py):x.moveTo(px,py); }
  x.stroke(); x.fillStyle='#fff'; x.font='700 112px Sora,Inter,system-ui,sans-serif'; x.textBaseline='middle'; x.fillText('Brandloop',330,134);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}

function buildRoom(scene, dark){
  const floorC = dark?0x3a3029:0xefe7dc, lineC = ORANGE;
  const base = rbox(22,.5,15,1.2, mat(dark?0x221a15:0xe0d6c8)); base.position.y=-.5; scene.add(base);
  const floor = rbox(21.4,.02,14.4,1, mat(floorC,{r:.9})); floor.position.y=0; scene.add(floor);
  const grid = new THREE.GridHelper(20,20,lineC,lineC); grid.material.transparent=true; grid.material.opacity=dark?.14:.12; grid.position.y=.03; scene.add(grid);
  // paredes del fondo y lateral, bajas, para ver adentro
  const wallM = mat(dark?0x52433a:0xd9cfc2,{r:.8});
  const back = box(21.4,2.6,.25,wallM); back.position.set(0,1.3,-7.1); scene.add(back);
  const side = box(.25,2.6,14.4,wallM); side.position.set(-10.6,1.3,0); scene.add(side);
  // pantalla con el logo
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(6,1.5), new THREE.MeshBasicMaterial({map:logoTex()})); scr.position.set(0,1.55,-6.96); scene.add(scr);
  // mamparas de vidrio entre zonas
  const glass = mat(0x9fd8ff,{t:.12,r:.1,m:.2});
  [[-4.3,-1],[4.3,-1]].forEach(([x,z])=>{ const g=box(3.6,1.3,.06,glass); g.position.set(x,.65,z); g.castShadow=false; scene.add(g); });
  // pizarrón
  const bd = box(.12,1.5,3,mat(0xf7f3ee,{r:.4})); bd.position.set(-10.35,1.4,2.6); scene.add(bd);
  for(let i=0;i<5;i++){ const n=box(.02,.28,.36,mat([0xffd166,0xff8fab,0x9be7a5,0x8ecdf7,0xffb14a][i])); n.position.set(-10.27,1.6-(i%2)*.4,1.6+i*.5); scene.add(n); }
  // plantas
  const potM=mat(dark?0x3a2e25:0xc9b7a3), leafM=mat(0x3f8f5a,{r:.8});
  [[-9.6,-6.2],[9.6,-6.2],[9.6,6.2],[-9.6,6.3]].forEach(([x,z])=>{ const p=new THREE.Mesh(new THREE.CylinderGeometry(.35,.28,.6,16),potM); p.position.set(x,.3,z); p.castShadow=true; scene.add(p);
    for(let i=0;i<5;i++){ const l=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),leafM); l.position.set(x+Math.cos(i*1.3)*.2,.85+i*.12,z+Math.sin(i*1.3)*.2); l.scale.set(1,1.3,1); l.castShadow=true; scene.add(l); } });
  // sala de juntas
  const tbl = rbox(3.2,.1,1.6,.5,mat(dark?0x3b2c22:0xb99c80,{r:.5})); tbl.position.set(7.6,.78,4.4); scene.add(tbl);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,.78,12),mat(0x222222)); leg.position.set(7.6,.39,4.4); scene.add(leg);
  for(let i=0;i<4;i++){ const s=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.45,16),mat(0x4a4a52)); s.position.set(6.4+i*.8,.23,i%2?5.6:3.2); s.castShadow=true; scene.add(s); }
  // mesa de la directora (entregas) con anillo de luz
  const rv = rbox(3,.12,1.2,.4,mat(0xffffff,{r:.35})); rv.position.set(0,.8,REVIEW.z+.9); scene.add(rv);
  const rl = new THREE.Mesh(new THREE.CylinderGeometry(.12,.16,.8,12),mat(0x333333)); rl.position.set(0,.4,REVIEW.z+.9); scene.add(rl);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1,.05,12,64), new THREE.MeshBasicMaterial({color:ORANGE})); ring.rotation.x=-Math.PI/2; ring.position.set(0,.05,REVIEW.z); scene.add(ring);
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex('Entregas','Aquí llega lo que revisas',  '#ff7a1a'),depthWrite:false})); tag.scale.set(2.6,.76,1); tag.position.set(0,2.1,REVIEW.z+.9); scene.add(tag);
  return {ring};
}

function buildDesk(scene, x, z, color){
  const g = new THREE.Group(); g.position.set(x,0,z);
  const top = rbox(2.4,.08,1.1,.2,mat(0xf4efe9,{r:.45})); top.position.y=.76; g.add(top);
  [[-1.05,-.45],[1.05,-.45],[-1.05,.45],[1.05,.45]].forEach(([a,b])=>{ const l=box(.06,.76,.06,mat(0x2b2b2b)); l.position.set(a,.38,b); g.add(l); });
  const mon = box(1.1,.66,.06,mat(0x111111)); mon.position.set(0,1.25,-.32); g.add(mon);
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(1,.56), new THREE.MeshBasicMaterial({map:screenTex(color)})); sc.position.set(0,1.25,-.285); g.add(sc);
  const st = box(.08,.3,.08,mat(0x222222)); st.position.set(0,.93,-.32); g.add(st);
  const kb = box(.7,.03,.22,mat(0x2a2a2a)); kb.position.set(0,.81,.05); g.add(kb);
  const glow = new THREE.PointLight(new THREE.Color(color), .6, 3); glow.position.set(0,1.3,.2); g.add(glow);
  // silla
  const seat = rbox(.6,.1,.6,.15,mat(0x2f2f36)); seat.position.set(0,.48,.85); g.add(seat);
  const backr = box(.6,.6,.08,mat(0x2f2f36)); backr.position.set(0,.85,1.12); g.add(backr);
  const post = box(.06,.44,.06,mat(0x222222)); post.position.set(0,.24,.85); g.add(post);
  scene.add(g); return g;
}

function buildAgent(scene, ag){
  const g = new THREE.Group();
  const col = new THREE.Color(ag.c);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.26,.5,6,16), mat(col,{r:.45})); body.position.y=.72; body.castShadow=true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.24,20,16), mat(0xf1c9a5,{r:.6})); head.position.y=1.32; head.castShadow=true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.25,20,16,0,Math.PI*2,0,Math.PI/2.1), mat(0x2b1b12)); hair.position.y=1.35; g.add(hair);
  const armM = mat(col,{r:.45});
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(.07,.36,4,8),armM); armL.position.set(-.33,.82,0); g.add(armL);
  const armR = armL.clone(); armR.position.x=.33; g.add(armR);
  const legM = mat(0x2b2f3a);
  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(.08,.34,4,8),legM); legL.position.set(-.12,.24,0); g.add(legL);
  const legR = legL.clone(); legR.position.x=.12; g.add(legR);
  const av = new THREE.Sprite(new THREE.SpriteMaterial({map:avatarTex(ag.img,ag.c),depthWrite:false})); av.scale.set(1.25,1.25,1); av.position.y=2.25; g.add(av);
  const lb = new THREE.Sprite(new THREE.SpriteMaterial({map:labelTex(ag.name,ag.stLabel,ag.c),depthWrite:false,transparent:true})); lb.scale.set(3.4,1,1); lb.position.y=3.35; lb.visible=false; g.add(lb);
  const halo = new THREE.Mesh(new THREE.RingGeometry(.45,.6,40), new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.0,side:THREE.DoubleSide})); halo.rotation.x=-Math.PI/2; halo.position.y=.04; g.add(halo);
  g.userData={a:ag.a, parts:{body,head,armL,armR,legL,legR,av,lb,halo}};
  g.traverse(o=>{o.userData.a=ag.a});
  scene.add(g); return g;
}

function pathLine(from, to, color){
  const mid = new THREE.Vector3(from.x, .06, (from.z+to.z)/2);
  const pts=[new THREE.Vector3(from.x,.06,from.z), mid, new THREE.Vector3(to.x,.06,(from.z+to.z)/2), new THREE.Vector3(to.x,.06,to.z)];
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const l = new THREE.Line(geo, new THREE.LineDashedMaterial({color, dashSize:.35, gapSize:.22, transparent:true, opacity:.95}));
  l.computeLineDistances(); return l;
}

export function mount(el, o){
  dispose();
  const dark = o.dark!==false;
  const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(2, devicePixelRatio||1)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=dark?1.3:1.15;
  renderer.domElement.className='of3d-canvas'; el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 200); cam.position.set(11.5,11,13);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.enablePan=false; ctl.minDistance=7; ctl.maxDistance=32; ctl.maxPolarAngle=Math.PI*.44; ctl.minPolarAngle=Math.PI*.12;
  ctl.target.set(0,.6,0); ctl.autoRotate=true; ctl.autoRotateSpeed=.45;
  let idleT=null; const stopAuto=()=>{ ctl.autoRotate=false; clearTimeout(idleT); idleT=setTimeout(()=>{ctl.autoRotate=true},9000); };
  ctl.addEventListener('start', stopAuto);

  scene.add(new THREE.HemisphereLight(0xfff1e0, dark?0x3a2a22:0xb8a998, dark?1.25:1.1));
  const sun = new THREE.DirectionalLight(0xffe2c4, dark?2.4:2.2); sun.position.set(8,16,10); sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-14,right:14,top:12,bottom:-12,near:1,far:50}); sun.shadow.bias=-.0004; scene.add(sun);
  const fill = new THREE.PointLight(ORANGE, dark?2.2:1.2, 20); fill.position.set(0,4,5); scene.add(fill);

  const room = buildRoom(scene, dark);
  R = {renderer, scene, cam, ctl, el, room, desks:[], agents:new Map(), lines:[], sel:o.sel, onPick:o.onPick, t0:performance.now(), raf:0, dark};
  sync(o.agents, o.sel);

  // tocar un agente lo selecciona
  const ray = new THREE.Raycaster(), m = new THREE.Vector2(); let down=null;
  renderer.domElement.addEventListener('pointerdown', e=>{down=[e.clientX,e.clientY]});
  renderer.domElement.addEventListener('pointerup', e=>{
    if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6) return; const r=renderer.domElement.getBoundingClientRect();
    m.set((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(m,cam);
    const hit = ray.intersectObjects([...R.agents.values()].map(x=>x.g), true)[0]; if(hit&&hit.object.userData.a&&R.onPick){ stopAuto(); R.onPick(hit.object.userData.a); }
  });
  renderer.domElement.addEventListener('pointermove', e=>{ const r=renderer.domElement.getBoundingClientRect(); m.set((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(m,cam);
    const hit = ray.intersectObjects([...R.agents.values()].map(x=>x.g), true)[0]; renderer.domElement.style.cursor = hit?'pointer':'grab'; });

  const fit = ()=>{ const w=el.clientWidth||600, h=el.clientHeight||400; renderer.setSize(w,h,false); cam.aspect=w/h; cam.fov = w/h<1 ? 48 : 34; cam.updateProjectionMatrix(); };
  R.ro = new ResizeObserver(fit); R.ro.observe(el); fit();
  const loop = now=>{ R.raf=requestAnimationFrame(loop); animate(now); ctl.update(); renderer.render(scene,cam); };
  R.raf = requestAnimationFrame(loop);
  return R;
}

function stLabel(st){ return st==='Listo'?'Para revisar':st; }
function sync(agents, sel){
  const {scene} = R;
  agents.forEach((ag,i)=>{
    const d = DESKS[i%DESKS.length];
    if(!R.desks[i]) R.desks[i]=buildDesk(scene, d[0], d[1], ag.c);
    let A = R.agents.get(ag.a);
    if(!A){ const g = buildAgent(scene, {...ag, stLabel:stLabel(ag.st)}); A={g, home:new THREE.Vector3(d[0],0,d[1]+.85), st:ag.st, phase:i*1.7, i}; g.position.copy(A.home); R.agents.set(ag.a,A); }
    if(A.st!==ag.st){ A.st=ag.st; const lb=A.g.userData.parts.lb; lb.material.map=labelTex(ag.name,stLabel(ag.st),ag.c); lb.material.needsUpdate=true; }
  });
  R.sel = sel;
  R.lines.forEach(l=>scene.remove(l)); R.lines=[];
  for(const [a,A] of R.agents){ const p=A.g.userData.parts, on=a===sel; p.lb.visible=on; p.halo.material.opacity=on?.85:0;
    if(on){ const l=pathLine(A.home, REVIEW, 0x3dff8f); scene.add(l); R.lines.push(l); } }
}
export function update(agents, sel){ if(R) sync(agents, sel); }

function animate(now){
  const t=(now-R.t0)/1000;
  R.room.ring.material.color.setHSL(.07, 1, .5+.08*Math.sin(t*2));
  for(const [a,A] of R.agents){
    const g=A.g, p=g.userData.parts, ph=t+A.phase;
    let target=A.home, walking=false;
    if(A.st==='Listo'||A.st==='Con cambios'){ // ir y volver cada 14 s
      const dest = A.st==='Listo' ? REVIEW.clone().add(new THREE.Vector3((A.i%3-1)*.7,0,.1)) : BOARD.clone().add(new THREE.Vector3(.8,0,(A.i%2)*.6));
      const cyc=(ph%14)/14; // 0-.35 va, .35-.55 se queda, .55-.9 vuelve, .9-1 en su lugar
      const k = cyc<.35? cyc/.35 : cyc<.55? 1 : cyc<.9? 1-(cyc-.55)/.35 : 0;
      walking = (cyc<.35||(cyc>=.55&&cyc<.9));
      // camino en L: primero en z, luego en x
      const hz = A.home.z, dz = dest.z, mid=new THREE.Vector3(A.home.x,0,(hz+dz)/2);
      const P0=A.home, P1=mid, P2=new THREE.Vector3(dest.x,0,mid.z), P3=dest;
      const seg=[P0.distanceTo(P1),P1.distanceTo(P2),P2.distanceTo(P3)], tot=seg[0]+seg[1]+seg[2]; let s=k*tot;
      const pts=[P0,P1,P2,P3]; let pos=P0.clone(), dir=new THREE.Vector3(0,0,1);
      for(let j=0;j<3;j++){ if(s<=seg[j]||j===2){ const f=seg[j]?Math.min(1,s/seg[j]):1; pos=pts[j].clone().lerp(pts[j+1],f); dir=pts[j+1].clone().sub(pts[j]); break; } s-=seg[j]; }
      if(cyc>=.55&&cyc<.9) dir.negate();
      g.position.set(pos.x,0,pos.z); if(walking&&dir.lengthSq()>1e-4) g.rotation.y=Math.atan2(dir.x,dir.z);
      target=null;
    }
    if(target){ g.position.lerp(target,.08); g.rotation.y += ((Math.PI) - g.rotation.y)*.08; }
    // movimientos
    const sw = walking? Math.sin(ph*9)*.6 : 0;
    p.legL.rotation.x = sw; p.legR.rotation.x = -sw; p.armL.rotation.x = -sw*.8; p.armR.rotation.x = sw*.8;
    if(!walking && A.st==='Trabajando'){ p.armL.rotation.x = -1.1+Math.sin(ph*14)*.15; p.armR.rotation.x = -1.1+Math.cos(ph*14)*.15; p.body.position.y=.72+Math.sin(ph*3)*.01; }
    let hop=0; if(A.st==='Aprobado'){ const c=(ph%6); if(c<.8){ hop=Math.sin(c/.8*Math.PI)*.35; p.armL.rotation.z=.9; p.armR.rotation.z=-.9; } else { p.armL.rotation.z=0; p.armR.rotation.z=0; } }
    g.position.y = hop + (walking? Math.abs(Math.sin(ph*9))*.05 : 0);
    p.av.position.y = 2.25 + Math.sin(ph*2)*.05;
    p.halo.rotation.z = t;
  }
}

export function dispose(){
  if(!R) return; cancelAnimationFrame(R.raf); R.ro&&R.ro.disconnect(); R.ctl.dispose(); R.renderer.dispose(); R.renderer.domElement.remove(); R=null;
}
