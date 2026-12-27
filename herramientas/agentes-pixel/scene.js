/* Estudios y vista «Equipo» de los agentes en pixel */
(function(root){
'use strict';
var AP = root.AgentesPixel, W = 1600, H = 1000, DESK = 742, NECK = 482, U = 8.6;
var mk = function(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function rr(g, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function lin(g, x0, y0, x1, y1, st){ var a = g.createLinearGradient(x0, y0, x1, y1); st.forEach(function(s){ a.addColorStop(s[0], s[1]); }); return a; }
function rgba(h, a){ var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
function glow(g, x, y, r, col, a, sy){ g.save(); g.translate(x, y); g.scale(1, sy || 1); var d = g.createRadialGradient(0, 0, 0, 0, 0, r); d.addColorStop(0, rgba(col, a)); d.addColorStop(.45, rgba(col, a * .38)); d.addColorStop(1, rgba(col, 0)); g.fillStyle = d; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
function shadow(g, b, c, f, y){ g.save(); g.shadowBlur = b; g.shadowColor = c; g.shadowOffsetY = y || 0; f(); g.restore(); }
function arch(g, cx, w, top, bot){ var r = w / 2; g.beginPath(); g.moveTo(cx - r, bot); g.lineTo(cx - r, top + r); g.arc(cx, top + r, r, Math.PI, 0); g.lineTo(cx + r, bot); }
function plant(g, x, y, s, tall){ g.save(); g.translate(x, y); g.scale(s, s); for(var i = 0; i < (tall ? 11 : 9); i++){ var a = -Math.PI / 2 + (i - (tall ? 5 : 4)) * (tall ? .2 : .27), L = (tall ? 150 : 96) * (1 - Math.abs(i - (tall ? 5 : 4)) * .06), ex = Math.cos(a) * L, ey = Math.sin(a) * L, nx = -Math.sin(a) * 13, ny = Math.cos(a) * 13;
    g.fillStyle = lin(g, 0, 0, ex, ey, [[0, '#16321f'], [.6, i % 2 ? '#2f6b3f' : '#255835'], [1, i % 2 ? '#5fa063' : '#478a50']]); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ex * .5 + nx, ey * .5 + ny, ex, ey); g.quadraticCurveTo(ex * .5 - nx, ey * .5 - ny, 0, 0); g.fill(); }
  g.fillStyle = lin(g, -30, 0, 30, 0, [[0, '#4b3a2e'], [.35, '#8a6d56'], [1, '#2c211a']]); g.beginPath(); g.moveTo(-30, -6); g.lineTo(30, -6); g.lineTo(23, 48); g.lineTo(-23, 48); g.fill(); g.restore(); }
function books(g, x, y, list){ list.forEach(function(b){ var w = b[0], h = b[1]; g.fillStyle = lin(g, x, 0, x + w, 0, [[0, b[2]], [.25, b[3]], [1, b[2]]]); g.fillRect(x, y - h, w, h); g.fillStyle = 'rgba(255,220,170,.28)'; g.fillRect(x + 3, y - h + 12, w - 6, 3); x += w + 3; }); }

/* fondo fijo: madera acanalada, nicho con luz cálida, repisa y lo propio de cada oficio */
function back(id, br){
  var c = mk(W, H), g = c.getContext('2d'), CX = 800, i;
  g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#120d0b'], [.5, '#1b1410'], [1, '#0f0b09']]); g.fillRect(0, 0, W, H);
  for(i = 0; i < W; i += 25){ g.fillStyle = lin(g, i, 0, i + 25, 0, [[0, '#0c0806'], [.14, '#2a1e17'], [.5, '#33251c'], [.86, '#20160f'], [1, '#0a0605']]); g.fillRect(i, 0, 25, 822); }
  g.fillStyle = lin(g, 0, 0, 0, 822, [[0, 'rgba(8,5,4,.72)'], [.35, 'rgba(8,5,4,.28)'], [1, 'rgba(8,5,4,.62)']]); g.fillRect(0, 0, W, 822);
  /* bañadores de luz sobre la madera */
  [[250, 1], [1350, 1]].forEach(function(p){ glow(g, p[0], 40, 470, '#ffb468', .34, 1.25); });
  /* nicho */
  [70, 40, 18].forEach(function(b, k){ shadow(g, b, '#ffb566', function(){ g.strokeStyle = 'rgba(255,196,124,' + [.25, .4, .9][k] + ')'; g.lineWidth = [10, 7, 4][k]; arch(g, CX, 560, 66, 822); g.stroke(); }); });
  g.save(); arch(g, CX, 552, 70, 822); g.clip(); g.fillStyle = lin(g, 0, 70, 0, 822, [[0, '#5a4332'], [.45, '#382920'], [1, '#1b1410']]); g.fillRect(500, 60, 600, 800);
  glow(g, CX, 130, 430, '#ffcf96', .5); glow(g, CX, 470, 330, br.c, .16); g.fillStyle = lin(g, 524, 0, 1076, 0, [[0, 'rgba(10,6,4,.55)'], [.2, 'rgba(10,6,4,0)'], [.8, 'rgba(10,6,4,0)'], [1, 'rgba(10,6,4,.55)']]); g.fillRect(500, 60, 600, 800); g.restore();
  /* piso */
  g.fillStyle = lin(g, 0, 822, 0, H, [[0, '#2c1d13'], [1, '#130c08']]); g.fillRect(0, 822, W, 178); g.fillStyle = '#0b0705'; g.fillRect(0, 816, W, 8);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for(i = -14; i < 15; i++){ g.beginPath(); g.moveTo(800 + i * 90, 824); g.lineTo(800 + i * 190, H); g.stroke(); }
  /* repisas de la derecha */
  function shelf(y, x0, x1){ glow(g, (x0 + x1) / 2, y + 14, 230, '#ffb260', .34, .55); shadow(g, 22, '#ffb566', function(){ g.fillStyle = '#ffd9a0'; g.fillRect(x0 + 10, y + 13, x1 - x0 - 20, 3); }); g.fillStyle = lin(g, 0, y, 0, y + 13, [[0, '#7a583c'], [1, '#38271b']]); g.fillRect(x0, y, x1 - x0, 13); }
  if(id !== 'nico'){ shelf(330, 1160, 1500); shelf(540, 1160, 1500); }
  if(id === 'lia'){
    /* abanico de colores, cámara, libros de diseño */
    ['#e9604d', '#f0a83c', '#f2d779', '#6cab84', '#4b8fb8', '#8a6fc0'].forEach(function(k, n){ g.save(); g.translate(1232, 326); g.rotate(-.62 + n * .25); g.fillStyle = k; rr(g, -15, -104, 30, 108, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-15, -30, 30, 16); g.restore(); });
    books(g, 1335, 330, [[24, 96, '#5b3b2c', '#8d5f45'], [18, 110, '#2f4a4a', '#4c7673'], [28, 88, '#8b6d3c', '#c49b58'], [20, 102, '#3f3347', '#67546f']]); plant(g, 1476, 283, .62);
    g.fillStyle = '#1b1a1d'; rr(g, 1206, 474, 112, 66, 10); g.fill(); g.fillStyle = '#3a383e'; rr(g, 1236, 460, 48, 18, 6); g.fill(); g.beginPath(); g.arc(1262, 508, 25, 0, 7); g.fillStyle = '#48454d'; g.fill(); g.beginPath(); g.arc(1262, 508, 16, 0, 7); g.fillStyle = lin(g, 1246, 492, 1278, 524, [[0, '#7ba6c9'], [1, '#15202c']]); g.fill();
    books(g, 1360, 540, [[90, 20, '#7d3f35', '#b56455']]); books(g, 1366, 517, [[78, 18, '#d9c7a6', '#efe2c8']]); books(g, 1358, 496, [[86, 16, '#33515c', '#54808d']]);
  }
  if(id === 'elena'){
    books(g, 1180, 330, [[22, 104, '#2c4450', '#48707f'], [28, 92, '#7c4a2a', '#b3743f'], [18, 110, '#4a3650', '#75567d'], [24, 98, '#8b7440', '#c3a663']]);
    /* globo terráqueo */
    g.fillStyle = '#b98a4a'; g.fillRect(1407, 300, 8, 26); g.beginPath(); g.ellipse(1411, 328, 34, 6, 0, 0, 7); g.fill(); g.beginPath(); g.arc(1411, 248, 52, 0, 7); g.fillStyle = lin(g, 1370, 205, 1450, 295, [[0, '#6fb5c8'], [1, '#123644']]); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(232,206,150,.85)'; [[1392, 226, 22, 15, .5], [1404, 268, 14, 20, .2], [1440, 240, 16, 24, -.4]].forEach(function(e){ g.beginPath(); g.ellipse(e[0], e[1], e[2], e[3], e[4], 0, 7); g.fill(); }); g.restore(); g.strokeStyle = '#d3a860'; g.lineWidth = 5; g.beginPath(); g.arc(1411, 248, 60, -1.9, 1.5); g.stroke();
    plant(g, 1225, 492, .72); [['#d8674f', 0], ['#efe0c4', 1], ['#3e7f92', 2], ['#e2b04f', 3]].forEach(function(m){ g.fillStyle = m[0]; g.fillRect(1310 + (m[1] % 2) * 8, 522 - m[1] * 17, 150, 15); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(1310 + (m[1] % 2) * 8, 534 - m[1] * 17, 150, 3); });
  }
  if(id === 'nico'){
    /* softbox encendido y paneles acústicos */
    for(i = 0; i < 6; i++){ var px = 1150 + (i % 2) * 0, qx = 1112 + (i % 3) * 122, qy = 96 + (i / 3 | 0) * 122; g.fillStyle = '#14100e'; rr(g, qx, qy, 112, 112, 8); g.fill(); for(var k = 0; k < 7; k++){ g.fillStyle = lin(g, 0, qy + k * 16, 0, qy + k * 16 + 16, [[0, '#4a3b63'], [.5, '#2c2340'], [1, '#17112a']]); if((i & 1)) g.fillRect(qx + 4, qy + k * 16 + 1, 104, 13); else g.fillRect(qx + k * 16 + 1, qy + 4, 13, 104); } }
    glow(g, 1385, 470, 330, '#ffe6bf', .55); g.strokeStyle = '#0c0a0a'; g.lineWidth = 11; g.beginPath(); g.moveTo(1385, 540); g.lineTo(1385, 850); g.moveTo(1385, 800); g.lineTo(1320, 905); g.moveTo(1385, 800); g.lineTo(1450, 905); g.stroke();
    g.save(); g.translate(1385, 470); g.rotate(.06); g.fillStyle = '#0d0b0b'; rr(g, -118, -92, 236, 184, 14); g.fill(); shadow(g, 60, '#ffdba6', function(){ g.fillStyle = lin(g, 0, -80, 0, 80, [[0, '#fffaf0'], [1, '#ffe2b4']]); rr(g, -106, -80, 212, 160, 8); g.fill(); }); g.strokeStyle = 'rgba(190,150,100,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -80); g.lineTo(0, 80); g.moveTo(-106, 0); g.lineTo(106, 0); g.stroke(); g.restore();
  }
  if(id === 'jefe'){ books(g, 1190, 330, [[26, 100, '#3b3b45', '#5c5c69'], [20, 108, '#75542f', '#a87b47'], [26, 90, '#2f4a4a', '#4c7673']]); plant(g, 1420, 283, .8); plant(g, 1240, 492, .66); g.fillStyle = lin(g, 1370, 0, 1440, 0, [[0, '#8a6530'], [.4, '#f0cd84'], [1, '#7a5527']]); g.beginPath(); g.moveTo(1370, 440); g.lineTo(1440, 440); g.quadraticCurveTo(1436, 502, 1412, 508); g.lineTo(1412, 526); g.lineTo(1432, 540); g.lineTo(1378, 540); g.lineTo(1398, 526); g.lineTo(1398, 508); g.quadraticCurveTo(1374, 502, 1370, 440); g.fill(); }
  /* planta de piso */
  plant(g, 120, 800, 1.25, true);
  /* pantalla o tablero de la izquierda (marco) */
  if(id === 'lia'){ shadow(g, 30, 'rgba(0,0,0,.6)', function(){ g.fillStyle = lin(g, 0, 190, 0, 520, [[0, '#d9c4a5'], [1, '#a98f6d']]); rr(g, 96, 178, 392, 352, 10); g.fill(); }, 14); g.strokeStyle = '#5a4430'; g.lineWidth = 10; rr(g, 96, 178, 392, 352, 10); g.stroke(); }
  else { glow(g, 292, 350, 330, br.c, .22); shadow(g, 34, 'rgba(0,0,0,.7)', function(){ g.fillStyle = '#0b0a0c'; rr(g, 82, 214, 420, 268, 14); g.fill(); }, 14); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; rr(g, 83, 215, 418, 266, 13); g.stroke(); }
  return c; }

/* lo que se mueve en la pantalla o el tablero */
function screen(g, id, br, t){
  var x = 94, y = 226, w = 396, h = 244, i;
  if(id === 'lia'){
    var P = [[br.c, '#fff3e2'], ['#fff3e2', br.c], ['#2b2320', '#f1b24a'], ['#e8d5bb', '#2b2320'], [br.c2, '#fff3e2'], ['#fff', br.c]];
    for(i = 0; i < 6; i++){ var X = 120 + (i % 3) * 120, Y = 202 + (i / 3 | 0) * 158, sw = Math.sin(t * .8 + i * 1.3) * .012; g.save(); g.translate(X + 52, Y); g.rotate(sw + (i % 2 ? .02 : -.02)); g.save(); g.shadowBlur = 10; g.shadowColor = 'rgba(40,20,5,.5)'; g.shadowOffsetY = 5; g.fillStyle = P[i][0]; g.fillRect(-50, 6, 100, 130); g.restore(); g.fillStyle = P[i][1];
      if(i === 0){ g.beginPath(); g.arc(0, 60, 30, 0, 7); g.fill(); g.fillRect(-34, 106, 68, 10); } if(i === 1){ g.fillRect(-36, 24, 72, 13); g.fillRect(-36, 44, 50, 13); g.beginPath(); g.moveTo(-50, 136); g.lineTo(50, 78); g.lineTo(50, 136); g.fill(); } if(i === 2){ for(var k = 0; k < 4; k++) g.fillRect(-34 + k * 18, 110 - 18 - k * 17, 13, 18 + k * 17); } if(i === 3){ g.fillRect(-34, 24, 68, 62); g.fillStyle = br.c; g.fillRect(-34, 98, 48, 11); } if(i === 4){ g.lineWidth = 11; g.strokeStyle = P[i][1]; g.beginPath(); g.arc(-10, 70, 26, 0, 7); g.stroke(); g.beginPath(); g.arc(18, 70, 26, 0, 7); g.stroke(); } if(i === 5){ g.beginPath(); g.moveTo(-18, 46); g.lineTo(26, 71); g.lineTo(-18, 96); g.fill(); }
      g.fillStyle = '#d8422f'; g.beginPath(); g.arc(0, 9, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-2, 7, 2, 0, 7); g.fill(); g.restore(); }
    return; }
  g.save(); rr(g, x, y, w, h, 6); g.clip(); g.fillStyle = lin(g, x, y, x + w, y + h, [[0, '#1a1826'], [1, '#0e0d15']]); g.fillRect(x, y, w, h);
  if(id === 'nico'){
    /* visor y línea de tiempo */
    var sc = (t * .28) % 1; g.save(); rr(g, x + 118, y + 14, 160, 104, 6); g.clip(); g.fillStyle = lin(g, x + 118, y, x + 278, y + 118, [[0, br.c], [1, br.c2]]); g.fillRect(x + 118, y + 14, 160, 104); g.fillStyle = 'rgba(255,245,230,.95)'; g.beginPath(); g.arc(x + 150 + sc * 96, y + 66 - Math.sin(sc * Math.PI) * 22, 17, 0, 7); g.fill(); g.fillStyle = 'rgba(20,12,20,.4)'; g.fillRect(x + 118, y + 92, 160, 26); g.restore();
    var ro = [[['#6A4BC8', 0, 120], ['#8f74e6', 124, 90], ['#6A4BC8', 218, 150]], [[br.c, 40, 74], [br.c2, 170, 110]], [['#2f8f7a', 0, 368]]];
    ro.forEach(function(r, n){ g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 14, y + 136 + n * 32, 368, 26); r.forEach(function(b){ g.fillStyle = b[0]; rr(g, x + 14 + b[1], y + 136 + n * 32, b[2], 26, 5); g.fill(); if(n === 2){ g.fillStyle = 'rgba(210,255,240,.75)'; for(var k = 0; k < 60; k++){ var a = 3 + AP.hash(k, 1, 3) * 16; g.fillRect(x + 18 + k * 6.1, y + 213 - a / 2, 3, a); } } }); });
    var ph = x + 14 + ((t * 26) % 368); g.fillStyle = '#fff'; g.fillRect(ph, y + 128, 3, 108); g.beginPath(); g.moveTo(ph - 7, y + 124); g.lineTo(ph + 10, y + 124); g.lineTo(ph + 1.5, y + 136); g.fill(); }
  if(id === 'elena'){
    g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; for(i = 1; i < 5; i++){ g.beginPath(); g.moveTo(x, y + i * 49); g.lineTo(x + w, y + i * 49); g.stroke(); }
    var pts = [], pr = Math.min(1, (t % 9) / 3.4); pr = 1 - Math.pow(1 - pr, 3); for(i = 0; i <= 40; i++){ var q = i / 40; pts.push([x + 20 + q * 356, y + 202 - (Math.pow(q, 1.7) * 132 + Math.sin(q * 15) * 13 + Math.sin(q * 6 + 1) * 10)]); }
    var n2 = Math.max(2, Math.round(pr * 41)); g.beginPath(); pts.slice(0, n2).forEach(function(p, k){ k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.strokeStyle = br.c; g.lineWidth = 6; g.lineJoin = 'round'; g.lineCap = 'round'; g.save(); g.shadowBlur = 16; g.shadowColor = br.c; g.stroke(); g.restore(); var L = pts[n2 - 1]; g.lineTo(L[0], y + h); g.lineTo(pts[0][0], y + h); g.closePath(); g.fillStyle = lin(g, 0, y + 40, 0, y + h, [[0, rgba(br.c, .42)], [1, rgba(br.c, 0)]]); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(L[0], L[1], 8 + Math.sin(t * 5) * 1.5, 0, 7); g.fill(); [[70, '#4fb3cf', .5], [150, '#f0c266', .8], [236, '#e2745d', .65]].forEach(function(b, k){ g.fillStyle = b[1]; g.globalAlpha = .85; rr(g, x + 24, y + 24 + k * 24, b[0] * (.86 + Math.sin(t * .9 + k) * .1) * .8, 12, 6); g.fill(); g.globalAlpha = 1; }); }
  if(id === 'jefe'){ for(i = 0; i < 3; i++){ g.fillStyle = 'rgba(255,255,255,.07)'; rr(g, x + 22 + i * 120, y + 24, 108, 196, 10); g.fill(); for(var k2 = 0; k2 < 3 - (i === 1 ? 0 : 1); k2++){ g.fillStyle = [br.c, '#efe3d0', br.c2][(i + k2) % 3]; g.globalAlpha = .9; rr(g, x + 32 + i * 120, y + 38 + k2 * 58, 88, 46, 7); g.fill(); g.globalAlpha = 1; } } }
  g.fillStyle = lin(g, x, y, x + w * .7, y + h, [[0, 'rgba(255,255,255,.09)'], [.4, 'rgba(255,255,255,0)']]); g.fillRect(x, y, w, h); g.restore(); }

/* escritorio y lo que va encima */
function loopPath(g, cx, cy, s){ g.beginPath(); for(var i = 0; i <= 90; i++){ var a = i / 90 * Math.PI * 2, d = 1 + Math.sin(a) * Math.sin(a), px = cx + s * Math.cos(a) / d, py = cy + s * .98 * Math.sin(a) * Math.cos(a) / d; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
function desk(id, br){
  var c = mk(W, H), g = c.getContext('2d'), X0 = 214, X1 = 1386, T = DESK, i;
  g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(800, 988, 640, 30, 0, 0, 7); g.fill();
  g.fillStyle = lin(g, 0, T + 40, 0, H, [[0, '#1d1613'], [.6, '#120d0b'], [1, '#0b0807']]); rr(g, X0 + 26, T + 34, X1 - X0 - 52, 300, 6); g.fill();
  for(i = X0 + 60; i < X1 - 60; i += 37){ g.fillStyle = 'rgba(255,200,140,.028)'; g.fillRect(i, T + 90, 18, 200); }
  shadow(g, 26, br.c, function(){ g.fillStyle = br.c; g.fillRect(X0 + 70, T + 82, X1 - X0 - 140, 4); });
  /* tapa de madera en perspectiva */
  g.beginPath(); g.moveTo(X0 + 44, T - 22); g.lineTo(X1 - 44, T - 22); g.lineTo(X1, T + 30); g.lineTo(X0, T + 30); g.closePath(); g.fillStyle = lin(g, X0, 0, X1, 0, [[0, '#5b3a24'], [.3, '#93633e'], [.5, '#b98253'], [.7, '#93633e'], [1, '#52331f']]); g.fill();
  g.save(); g.clip(); g.globalAlpha = .16; g.strokeStyle = '#2a160a'; g.lineWidth = 2; for(i = 0; i < 7; i++){ g.beginPath(); for(var k = 0; k <= 30; k++){ var xx = X0 + k * 40, yy = T - 20 + i * 8 + Math.sin(k * .5 + i * 2) * 2.4; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } g.restore();
  g.fillStyle = lin(g, 0, T + 30, 0, T + 48, [[0, '#6d4629'], [1, '#2f1c10']]); g.fillRect(X0, T + 30, X1 - X0, 17);
  /* logo de la marca encendido en el frente */
  if(br.logo === 'loop'){ [34, 14].forEach(function(b){ shadow(g, b, br.c, function(){ g.lineWidth = 13; g.lineJoin = 'round'; g.strokeStyle = lin(g, 735, 0, 865, 0, [[0, '#ffb057'], [1, '#ff6a00']]); loopPath(g, 800, 912, 68); g.stroke(); }); }); }
  else if(br.img){ var iw = br.img.width, ih = br.img.height, k3 = Math.min(230 / iw, 84 / ih); shadow(g, 30, rgba(br.c, .7), function(){ g.drawImage(br.img, 800 - iw * k3 / 2, 910 - ih * k3 / 2, iw * k3, ih * k3); }); }
  /* taza */
  function mug(x, col){ g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 6, T + 14, 34, 7, 0, 0, 7); g.fill(); g.strokeStyle = col[1]; g.lineWidth = 8; g.beginPath(); g.arc(x + 26, T - 18, 13, -1.4, 1.4); g.stroke(); g.fillStyle = lin(g, x - 25, 0, x + 25, 0, [[0, col[0]], [.35, col[1]], [1, col[0]]]); g.beginPath(); g.moveTo(x - 25, T - 46); g.lineTo(x + 25, T - 46); g.lineTo(x + 22, T + 8); g.quadraticCurveTo(x, T + 18, x - 22, T + 8); g.closePath(); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.ellipse(x, T - 46, 25, 6, 0, 0, 7); g.fill(); }
  function kbd(){ g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.moveTo(656, T + 24); g.lineTo(944, T + 24); g.lineTo(930, T - 8); g.lineTo(670, T - 8); g.fill(); g.fillStyle = lin(g, 0, T - 12, 0, T + 20, [[0, '#4a4650'], [1, '#26232b']]); g.beginPath(); g.moveTo(672, T - 11); g.lineTo(928, T - 11); g.lineTo(944, T + 19); g.lineTo(656, T + 19); g.closePath(); g.fill(); for(var r = 0; r < 3; r++) for(var q = 0; q < 16; q++){ g.fillStyle = q % 7 === 3 && r === 1 ? rgba(br.c, .8) : 'rgba(230,225,240,.2)'; var ins = 12 - r * 5; g.fillRect(666 + ins + q * (268 - ins * 2) / 16, T - 7 + r * 8.6, (268 - ins * 2) / 16 - 3, 5.6); } }
  if(id !== 'jefe') kbd();
  if(id === 'lia'){ mug(1120, ['#a8552f', '#e58c58']); g.save(); g.translate(1262, T + 2); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-68, 8, 142, 10); g.fillStyle = '#17151a'; g.beginPath(); g.moveTo(-62, 10); g.lineTo(-44, -88); g.lineTo(66, -88); g.lineTo(62, 10); g.closePath(); g.fill(); g.fillStyle = lin(g, -50, -80, 60, 0, [[0, '#fff4e4'], [1, br.c]]); g.beginPath(); g.moveTo(-51, 1); g.lineTo(-36, -79); g.lineTo(57, -79); g.lineTo(54, 1); g.closePath(); g.fill(); g.fillStyle = br.c2; g.beginPath(); g.arc(8, -42, 21, 0, 7); g.fill(); g.restore();
    [['#e9604d', 0], ['#f0c23c', 1], ['#4b8fb8', 2]].forEach(function(p){ g.save(); g.translate(330 + p[1] * 26, T + 6); g.rotate(-.1 + p[1] * .1); g.fillStyle = p[0]; rr(g, -7, -84, 14, 86, 5); g.fill(); g.fillStyle = '#1a1412'; g.fillRect(-7, -84, 14, 14); g.restore(); }); g.fillStyle = lin(g, 306, 0, 408, 0, [[0, '#2a2422'], [.4, '#5c514b'], [1, '#1c1715']]); rr(g, 310, T - 44, 94, 58, 10); g.fill(); }
  if(id === 'nico'){ g.save(); g.translate(1180, T + 6); g.rotate(-.03); g.fillStyle = '#16141a'; rr(g, -72, -78, 146, 86, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-56, -52, 70, 7); g.fillRect(-56, -34, 104, 7); g.fillStyle = br.c; g.fillRect(-56, -16, 44, 8); g.save(); g.translate(-72, -80); g.rotate(-.2); g.fillStyle = '#16141a'; g.fillRect(0, -24, 148, 24); g.fillStyle = '#f3efe8'; for(i = 0; i < 4; i++){ g.beginPath(); g.moveTo(8 + i * 38, 0); g.lineTo(26 + i * 38, 0); g.lineTo(38 + i * 38, -24); g.lineTo(20 + i * 38, -24); g.fill(); } g.restore(); g.restore();
    /* micrófono */
    g.strokeStyle = '#2d2a31'; g.lineWidth = 10; g.beginPath(); g.moveTo(360, T + 6); g.lineTo(360, T - 60); g.lineTo(430, T - 118); g.stroke(); g.fillStyle = '#2d2a31'; g.beginPath(); g.ellipse(360, T + 9, 46, 9, 0, 0, 7); g.fill(); g.save(); g.translate(440, T - 124); g.rotate(-.7); g.fillStyle = lin(g, 0, -24, 0, 24, [[0, '#6d6875'], [1, '#26232b']]); rr(g, -14, -24, 78, 48, 20); g.fill(); g.fillStyle = br.c; g.fillRect(0, -24, 7, 48); g.restore(); mug(520, ['#3d3470', '#7e6ad0']); }
  if(id === 'elena'){ [['#e9dfcd', 0], [br.c, 1], ['#f6efe2', 2]].forEach(function(p){ g.save(); g.translate(1190 + p[1] * 5, T + 6 - p[1] * 13); g.rotate(p[1] % 2 ? .02 : -.02); g.fillStyle = p[0]; g.fillRect(-92, -12, 184, 13); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-92, -1, 184, 3); g.restore(); }); mug(390, ['#17627c', '#3fa9c8']);
    g.save(); g.translate(1200, T - 34); g.fillStyle = '#c99a4f'; g.beginPath(); g.arc(-30, -34, 26, 0, 7); g.lineWidth = 8; g.strokeStyle = '#c99a4f'; g.stroke(); g.fillStyle = 'rgba(190,225,235,.35)'; g.fill(); g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, -14); g.lineTo(26, 6); g.stroke(); g.restore(); }
  if(id === 'jefe'){ mug(1130, ['#2a2326', '#5d5358']); g.fillStyle = '#efe6d8'; g.save(); g.translate(420, T + 8); g.fillRect(-90, -9, 180, 10); g.fillStyle = br.c; g.fillRect(-84, -19, 168, 10); g.restore(); }
  return c; }

function tablet(br, done){ return function(g, x, y){ var w = 19, h = 25; g.save(); g.translate(x + 4, y - 14); g.rotate(.05); var R = function(a, b, c, d, k){ g.fillStyle = k; g.fillRect(a, b, c, d); };
  R(-w / 2, -h / 2 + 1, w, h - 2, '#1a181d'); R(-w / 2 + 1, -h / 2, w - 2, h, '#1a181d'); R(-w / 2 + 1, -h / 2 + 1, w - 2, 1, '#3c3942'); R(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, '#fdf5ea'); R(-w / 2 + 3, -h / 2 + 3, w - 6, 10, br.c); R(-3, -h / 2 + 5, 6, 6, '#fff3e2'); R(-w / 2 + 3, 2, 10, 2, '#4a3a34'); R(-w / 2 + 3, 5, 7, 2, '#c9b7a4');
  R(2, 5, 6, 6, '#2f9e6f'); R(3, 8, 1, 1, '#fff'); R(4, 9, 1, 1, '#fff'); R(5, 8, 1, 1, '#fff'); R(6, 7, 1, 1, '#fff'); g.restore(); }; }

var cache = {};
function layer(kind, id, br){ var k = kind + id + br.id; return cache[k] || (cache[k] = kind === 'b' ? back(id, br) : desk(id, br)); }
/* pinta el estudio completo (1600×1000) */
function studio(g, A, br, t, lite){ var id = A.id; g.drawImage(layer('b', id, br), 0, 0); screen(g, id, br, t);
  /* cono de luz, suave y por detrás de la persona */
  g.drawImage(cache.cone || (cache.cone = (function(){ var c = mk(W, H), q = c.getContext('2d'); q.save(); arch(q, 800, 552, 70, 742); q.clip(); for(var n = 0; n < 12; n++){ var e = n * 9; q.fillStyle = lin(q, 0, 60, 0, 742, [[0, 'rgba(255,216,164,.045)'], [.75, 'rgba(255,200,140,.012)'], [1, 'rgba(255,200,140,0)']]); q.beginPath(); q.moveTo(752 - e * .45, 0); q.lineTo(848 + e * .45, 0); q.lineTo(1010 + e, 742); q.lineTo(590 - e, 742); q.fill(); } q.restore(); return c; })()), 0, 0);
  /* halo cálido detrás de la persona */
  if(A.mascot){ var im = A.mascot, fw = im.width / 4, h = 640, w = h * fw / im.height, bob = Math.sin(t * 1.8) * 5; glow(g, 800, 460, 330, br.c, .3); g.save(); g.translate(800, 880 + bob); g.rotate(Math.sin(t * .9) * .012); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, fw, im.height, -w / 2, -h - 20, w, h); g.restore(); g.drawImage(layer('d', id, br), 0, 0); }
  else { A.drawProp = tablet(br);
    /* silla */
    g.fillStyle = lin(g, 660, 0, 940, 0, [[0, '#0f0c0c'], [.3, '#2f2826'], [.7, '#231d1c'], [1, '#0b0908']]); rr(g, 652, 548, 296, 260, 46); g.fill();
    AP.draw(g, A, 800, NECK, U, function(){ g.drawImage(layer('d', id, br), 0, 0); }); }
  var v = cache.vig || (cache.vig = (function(){ var c = mk(W, H), q = c.getContext('2d'), d = q.createRadialGradient(800, 470, 380, 800, 520, 1080); d.addColorStop(0, 'rgba(8,4,3,0)'); d.addColorStop(1, 'rgba(8,4,3,.72)'); q.fillStyle = d; q.fillRect(0, 0, W, H); return c; })()); g.drawImage(v, 0, 0); }

/* persona con su escritorio chico, para ponerla dentro de la oficina; (x,y) es el piso al frente del escritorio */
function mini(g, A, br, t, x, y, k){ g.save(); g.translate(x, y); g.scale(k, k); var T = -205, i;
  g.save(); g.scale(1, .26); var d = g.createRadialGradient(0, -30, 60, 0, -30, 420); d.addColorStop(0, 'rgba(12,6,20,.62)'); d.addColorStop(1, 'rgba(12,6,20,0)'); g.fillStyle = d; g.fillRect(-430, -460, 860, 860); g.restore();
  function dk(){ g.fillStyle = lin(g, 0, T + 20, 0, 0, [[0, '#2a211d'], [1, '#120d0b']]); rr(g, -226, T + 26, 452, 205, 8); g.fill(); shadow(g, 18, br.c, function(){ g.fillStyle = br.c; g.fillRect(-196, T + 66, 392, 5); }); g.beginPath(); g.moveTo(-222, T - 18); g.lineTo(222, T - 18); g.lineTo(252, T + 24); g.lineTo(-252, T + 24); g.closePath(); g.fillStyle = lin(g, -252, 0, 252, 0, [[0, '#7a4f31'], [.5, '#c48b59'], [1, '#6d4529']]); g.fill(); g.fillStyle = lin(g, 0, T + 24, 0, T + 42, [[0, '#6d4629'], [1, '#2f1c10']]); g.fillRect(-252, T + 24, 504, 17);
    if(br.logo === 'loop'){ shadow(g, 20, br.c, function(){ g.lineWidth = 11; g.strokeStyle = br.c; loopPath(g, 0, -72, 50); g.stroke(); }); }
    g.fillStyle = lin(g, 0, T - 10, 0, T + 16, [[0, '#4a4650'], [1, '#26232b']]); g.beginPath(); g.moveTo(-120, T - 10); g.lineTo(120, T - 10); g.lineTo(136, T + 16); g.lineTo(-136, T + 16); g.fill(); }
  if(A.mascot){ var im = A.mascot, fw = im.width / 4, h = 560, w = h * fw / im.height; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, fw, im.height, -w / 2, -h - 70 + Math.sin(t * 1.8) * 4, w, h); dk(); }
  else { g.fillStyle = '#1a1614'; rr(g, -140, T - 190, 280, 230, 44); g.fill(); A.drawProp = tablet(br); AP.draw(g, A, 0, T - 258, U, dk); }
  g.restore(); }
root.EstudioPixel = {mini:mini, studio:studio, W:W, H:H, rr:rr, lin:lin, rgba:rgba, shadow:shadow, loopPath:loopPath, setCanvas:function(f){ mk = f; }};
})(typeof window !== 'undefined' ? window : globalThis);
