/* Mystery Shopper · escena del pin de Lu (pin 1066579124266746919): un busto oscuro a contraluz,
   con grano, que gira la cabeza de frente a tres cuartos, y un signo de pregunta encendido en la cara.
   Cabeza: escaneo «Lee Perry-Smith» (Infinite-Realities, CC BY 3.0), vendor/modelos/LEEME.txt. */
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/GLTFLoader.js';

const V = window.BL_V || '';
let modelP = null;
function loadModel() {
  if (!modelP) modelP = new GLTFLoader().loadAsync(new URL('../vendor/modelos/cabeza.glb' + V, import.meta.url).href).then((g) => {
    let geo = null; g.scene.traverse((o) => { if (o.isMesh && !geo) geo = o.geometry; }); return geo;
  });
  return modelP;
}

/* sombra con borde de luz: oscuro adentro, luz blanca que entra por los bordes y por detrás */
function skin(q) {
  return new THREE.ShaderMaterial({
    uniforms: { uRim: { value: 1.25 }, uBack: { value: new THREE.Vector3(0.15, 0.55, -1).normalize() },
      uQ: { value: q || null }, uOn: { value: q ? 1 : 0 }, uK: { value: 1 }, uOff: { value: new THREE.Vector3() }, uQc: { value: new THREE.Vector2(-0.08, 0.95) }, uQs: { value: 2.3 }, uQa: { value: 1 } },
    vertexShader: `uniform float uK; uniform vec3 uOff; varying vec3 vN; varying vec3 vV; varying vec3 vO; varying vec3 vNo;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        vO = position * uK + uOff; vNo = normal; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uRim; uniform vec3 uBack; uniform sampler2D uQ; uniform float uOn; uniform vec2 uQc; uniform float uQs; uniform float uQa;
      varying vec3 vN; varying vec3 vV; varying vec3 vO; varying vec3 vNo;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ vec3 n = normalize(vN); float f = 1.0 - max(dot(n, normalize(vV)), 0.0);
        float rim = pow(f, 5.5) * uRim;
        float back = pow(max(dot(n, uBack), 0.0), 3.0) * 0.18 * pow(f, 2.5);
        float top = smoothstep(0.2, 1.0, n.y) * 0.03;
        float base = 0.028 + top;
        float g = (h(gl_FragCoord.xy) - 0.5) * 0.07;
        float c = base + rim + back + g;
        if (uOn > 0.5 && vO.z > 0.55 && vNo.z > 0.0) { vec2 uv = (vO.xy - uQc) / uQs + 0.5;
          if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) c += texture2D(uQ, uv).a * 1.25 * uQa * smoothstep(0.0, 0.35, vNo.z); }
        gl_FragColor = vec4(vec3(c), 1.0); }`,
  });
}

/* el signo, como luz en la cara */
function qTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 200px Georgia, "Times New Roman", serif';
  x.shadowColor = 'rgba(255,255,255,1)';
  for (const b of [60, 34, 16, 6]) { x.shadowBlur = b; x.fillStyle = 'rgba(255,255,255,.95)'; x.fillText('?', 128, 138); }
  x.shadowBlur = 0; x.fillStyle = '#fff'; x.fillText('?', 128, 138);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* hombros y cuello: un torno con el contorno de un busto, aplanado de frente */
function torso(mat) {
  const C = new THREE.SplineCurve([[3.0, -10], [3.0, -4.2], [2.95, -3.0], [2.8, -2.2], [2.45, -1.68], [1.9, -1.36], [1.3, -1.1], [0.92, -0.82], [0.8, -0.45], [0.74, 0.0]]
    .map(([r, y]) => new THREE.Vector2(r, y)));
  const P = [new THREE.Vector2(0, -10), ...C.getPoints(48), new THREE.Vector2(0, 0)];
  const g = new THREE.LatheGeometry(P, 72); const a = g.attributes.position;
  /* cuello casi redondo, hombros planos */
  for (let i = 0; i < a.count; i++) { const y = a.getY(i), t = Math.min(1, Math.max(0, (-y - 0.6) / 1.2)); a.setZ(i, a.getZ(i) * (0.95 - 0.4 * t)); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.position.z = -0.16; return m;
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/* giro: de frente, se voltea a tres cuartos, se queda, regresa (como el video, velocidad media) */
function turn(t) {
  const T = 9, p = (t % T) / T;
  if (p < 0.22) return 0;
  if (p < 0.42) return ease((p - 0.22) / 0.2);
  if (p < 0.72) return 1;
  if (p < 0.92) return 1 - ease((p - 0.72) / 0.2);
  return 0;
}

export async function mount(host) {
  if (!host || host.dataset.on) return null; host.dataset.on = '1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { host.dataset.on = ''; host.classList.add('no3d'); return null; }
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = 'my3d-c'; host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(26, 16 / 9, 1, 200);
  const mat = skin(); const qt = qTexture(); const hmat = skin(qt); const bust = new THREE.Group(); scene.add(bust);
  const body = torso(mat); bust.add(body);
  const head = new THREE.Group(); bust.add(head);
  const geo = await loadModel().catch(() => null);
  if (!geo) { renderer.dispose(); renderer.domElement.remove(); host.dataset.on = ''; host.classList.add('no3d'); return null; }
  geo.computeBoundingBox(); const bb = geo.boundingBox, sz = new THREE.Vector3(); bb.getSize(sz);
  const k = 4.6 / sz.y, ctr = new THREE.Vector3(); bb.getCenter(ctr);
  /* solo cabeza y cuello: lo que queda debajo del cuello (la base del escaneo) lo ponen los hombros, que no giran */
  const pos = geo.attributes.position, yw = (i) => (pos.getY(i) - ctr.y) * k + 0.2, cut = -0.5;
  if (geo.index) { const I = geo.index.array, keep = []; for (let i = 0; i < I.length; i += 3) if (yw(I[i]) > cut && yw(I[i + 1]) > cut && yw(I[i + 2]) > cut) keep.push(I[i], I[i + 1], I[i + 2]); geo.setIndex(keep); }
  /* une los vértices repetidos del escaneo para que no se vean costuras con el borde de luz */
  { const map = new Map(), rem = new Uint32Array(pos.count); for (let i = 0; i < pos.count; i++) { const key = `${Math.round(pos.getX(i) * 1e3)},${Math.round(pos.getY(i) * 1e3)},${Math.round(pos.getZ(i) * 1e3)}`;
      if (!map.has(key)) map.set(key, i); rem[i] = map.get(key); }
    const I = geo.index.array, J = new Uint32Array(I.length); for (let i = 0; i < I.length; i++) J[i] = rem[I[i]]; geo.setIndex(new THREE.BufferAttribute(J, 1)); geo.computeVertexNormals(); }
  const mesh = new THREE.Mesh(geo, hmat); mesh.scale.setScalar(k); mesh.position.set(-ctr.x * k, -ctr.y * k + 0.2, -ctr.z * k);
  hmat.uniforms.uK.value = k; hmat.uniforms.uOff.value.copy(mesh.position);
  head.add(mesh);

  /* encuadre como el video: la cabeza arriba del centro, los hombros cortados por abajo */
  const fit = () => { const w = host.clientWidth || 640, hh = host.clientHeight || 360; renderer.setSize(w, hh, false); cam.aspect = w / hh;
    const narrow = cam.aspect < 1.1; cam.position.set(0, narrow ? 0.2 : 0.6, narrow ? 22 : 15.6); cam.lookAt(0, narrow ? -0.7 : -0.4, 0); cam.updateProjectionMatrix(); };
  fit(); const ro = new ResizeObserver(fit); ro.observe(host);
  let raf = 0, t0 = performance.now(), alive = true;
  const frame = (now) => { if (!alive) return; if (!host.isConnected || document.hidden) { raf = requestAnimationFrame(frame); return; }
    const t = reduce ? 0 : (now - t0) / 1000, a = turn(t);
    head.rotation.y = -0.95 * a; head.rotation.x = 0.04 * Math.sin(t * 0.6); bust.rotation.y = -0.12 * a; bust.position.y = 0.06 * Math.sin(t * 0.8);
    hmat.uniforms.uQa.value = 0.88 + 0.12 * Math.sin(t * 2.1) - (Math.sin(t * 7.3) > 0.97 ? 0.25 : 0);
    renderer.render(scene, cam); raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame); host.classList.add('on3d');
  function stop() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); }
  return stop;
}
