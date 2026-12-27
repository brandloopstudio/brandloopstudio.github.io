/* Vista «Equipo»: el que habla se agranda; los demás siguen en su puesto */
(function(root){
'use strict';
var AP = root.AgentesPixel, ES = root.EstudioPixel, rr = ES.rr, F = 'Figtree, Inter, system-ui, sans-serif';
var ST = {trabajando:['Trabajando', '#3DBB82'], revisar:['Para revisar', '#FF8A2B'], cambios:['Rehaciendo', '#F2B841'], libre:['Libre', '#8E877F']};
function ease(x){ x = x < 0 ? 0 : x > 1 ? 1 : x; return 1 - Math.pow(1 - x, 3); }
function Team(br, cast){ var me = this; me.br = br; me.a = cast; me.big = 0; me.prev = 0; me.sw = -9; me.cap = ''; me.capT = -9; me.t = 0; me.now = null; }
Team.prototype.say = function(i, mode, text, st, both){ var A = this.a[i]; if(this.now != null && this.now !== i) this.rest(this.now); if(this.big !== i){ this.prev = this.big; this.big = i; this.sw = this.t; } A.mode = mode; A.t0 = this.t + (mode === 'habla' || mode === 'saluda' ? .25 : 0); A.text = mode === 'piensa' ? '' : text; A.both = both; if(st) A.st = st; this.cap = text; this.capT = this.t; this.now = i; };
Team.prototype.rest = function(i){ var A = this.a[i]; A.mode = A.st === 'trabajando' || A.st === 'cambios' ? 'trabajando' : 'libre'; if(this.now === i){ this.now = null; this.cap = ''; } };
Team.prototype.step = function(dt){ this.t += dt; var t = this.t; this.a.forEach(function(A){ if(!A.mascot) AP.step(A, t, dt); }); };
Team.prototype.layout = function(W, H){ var n = this.a.length, L = {W:W, H:H}, p = W < H; if(p){ var m = W * .03, bw = W - 2 * m, s = W / 1080; L.s = s; L.head = [m, 40 * s, bw, 100 * s]; L.big = [m, 164 * s, bw, bw / 1.6]; var y = L.big[1] + L.big[3]; L.cap = [W / 2, y + 76 * s, 62 * s, bw]; y += 150 * s; var g = 16 * s, tw = (bw - g) / 2; L.th = this.a.map(function(_, i){ return [m + (i % 2) * (tw + g), y + (i / 2 | 0) * (tw / 1.6 + g), tw, tw / 1.6]; }); L.end = y + Math.ceil(n / 2) * (tw / 1.6 + g) + m - g; }
  else { var s2 = H / 900; L.s = s2; var bh = 540 * s2, bw2 = bh * 1.6; L.head = [40 * s2, 14 * s2, W - 80 * s2, 62 * s2]; L.big = [(W - bw2) / 2, 86 * s2, bw2, bh]; L.cap = [W / 2, 666 * s2, 40 * s2, bw2]; var g2 = 14 * s2, th = 176 * s2, tw2 = th * 1.6, x0 = (W - n * tw2 - (n - 1) * g2) / 2; L.th = this.a.map(function(_, i){ return [x0 + i * (tw2 + g2), 704 * s2, tw2, th]; }); L.end = H; }
  return L; };
function tile(g, R, r, fn){ g.save(); rr(g, R[0], R[1], R[2], R[3], r); g.clip(); fn(); g.restore(); }
Team.prototype.studio = function(g, A, R, z, dy){ var k = R[2] / 1600 * z; g.save(); g.translate(R[0] + R[2] / 2, R[1] + R[3] * .46); g.scale(k, k); g.translate(-800, -460 + (dy || 0)); ES.studio(g, A, this.br, this.t); g.restore(); };
Team.prototype.icon = function(g, x, y, r, A){ var t = this.t, k = A.mode === 'piensa' ? 0 : A.mode === 'habla' || A.mode === 'saluda' || A.mode === 'muestra' ? 1 : 2; if(k === 2) return; g.fillStyle = this.br.c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = this.br.on || '#1d0f05'; for(var i = -1; i < 2; i++){ if(k === 0){ g.beginPath(); g.arc(x + i * r * .46, y - Math.max(0, Math.sin(t * 6 - i * 1.1)) * r * .2, r * .13, 0, 7); g.fill(); } else { var h = r * (.36 + .62 * Math.abs(Math.sin(t * (7 + i) + i * 1.7))); rr(g, x + i * r * .42 - r * .11, y - h / 2, r * .22, h, r * .11); g.fill(); } } };
Team.prototype.draw = function(g, W, H){ var me = this, L = me.layout(W, H), s = L.s, t = me.t, br = me.br, i; me.L = L; g.textBaseline = 'middle';
  g.fillStyle = '#14110f'; g.fillRect(0, 0, W, H); 
  /* encabezado */
  var hd = L.head, hy = hd[1] + hd[3] / 2, p = W < H; g.lineJoin = 'round'; if(br.logo === 'loop'){ var ls = (p ? 40 : 27) * s; g.lineWidth = ls * .2; g.strokeStyle = ES.lin(g, hd[0], 0, hd[0] + ls * 2.2, 0, [[0, '#ffb057'], [1, '#ff6a00']]); ES.loopPath(g, hd[0] + ls * 1.15, hy, ls); g.stroke(); }
  g.fillStyle = '#fff6ec'; g.textAlign = 'left'; g.font = '700 ' + (p ? 46 : 28) * s + 'px ' + F; g.fillText('Equipo de ' + br.name, hd[0] + (br.logo === 'loop' ? (p ? 108 : 74) * s : 0), hy);
  /* cuadro grande */
  var B = L.big, A = me.a[me.big], R = 26 * s, k = ease((t - me.sw) / .55), z = 1.05 - .05 * k + (me.now === me.big ? Math.min(1, (t - me.capT) / 6) * .035 : 0);
  tile(g, B, R, function(){ if(k < 1) me.studio(g, me.a[me.prev], B, 1 + .05 * k); g.globalAlpha = k; me.studio(g, A, B, z); g.globalAlpha = 1; g.fillStyle = ES.lin(g, 0, B[1] + B[3] * .72, 0, B[1] + B[3], [[0, 'rgba(10,6,4,0)'], [1, 'rgba(10,6,4,.78)']]); g.fillRect(B[0], B[1], B[2], B[3]);
    var nx = B[0] + 28 * s, ny = B[1] + B[3] - (p ? 40 : 30) * s, fs = (p ? 42 : 30) * s; g.fillStyle = '#fff'; g.font = '700 ' + fs + 'px ' + F; g.fillText(A.name, nx, ny); var nw = g.measureText(A.name).width; g.fillStyle = 'rgba(255,240,222,.78)'; g.font = '500 ' + fs * .74 + 'px ' + F; g.fillText(A.role, nx + nw + 18 * s, ny + 2 * s);
    if(A.st){ var S = ST[A.st], cf = (p ? 28 : 20) * s; g.font = '700 ' + cf + 'px ' + F; var cw = g.measureText(S[0]).width, ch = cf * 1.9, cx = B[0] + 24 * s, cy = B[1] + 24 * s; g.fillStyle = 'rgba(16,11,8,.78)'; rr(g, cx, cy, cw + cf * 2.4, ch, ch / 2); g.fill(); g.fillStyle = S[1]; g.beginPath(); g.arc(cx + cf * .95, cy + ch / 2, cf * .3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(S[0], cx + cf * 1.6, cy + ch / 2 + cf * .04); }
    me.icon(g, B[0] + B[2] - (p ? 58 : 44) * s, B[1] + (p ? 58 : 44) * s, (p ? 34 : 24) * s, A); });
  g.strokeStyle = me.now != null ? br.c : 'rgba(255,230,200,.16)'; g.lineWidth = (me.now != null ? 5 : 2) * s; rr(g, B[0], B[1], B[2], B[3], R); g.stroke();
  /* frase */
  if(me.cap){ var ct = t - me.capT - .12, e = ease(ct / .4); g.save(); g.globalAlpha = Math.max(0, e); g.textAlign = 'center'; g.fillStyle = '#fff'; var f2 = L.cap[2]; g.font = '800 ' + f2 + 'px ' + F; while(g.measureText(me.cap).width > L.cap[3] && f2 > 12){ f2 *= .94; g.font = '800 ' + f2 + 'px ' + F; } g.fillText(me.cap, L.cap[0], L.cap[1] + (1 - e) * 18 * s); g.restore(); }
  /* los demás */
  L.th.forEach(function(q, j){ var C = me.a[j], on = j === me.big, r2 = 18 * s; tile(g, q, r2, function(){ me.studio(g, C, q, 1.22); g.fillStyle = ES.lin(g, 0, q[1] + q[3] * .62, 0, q[1] + q[3], [[0, 'rgba(10,6,4,0)'], [1, 'rgba(10,6,4,.85)']]); g.fillRect(q[0], q[1], q[2], q[3]);
      var f3 = (p ? 30 : 20) * s, nx2 = q[0] + f3 * .7, ny2 = q[1] + q[3] - f3 * .95; if(C.st){ g.fillStyle = ST[C.st][1]; g.beginPath(); g.arc(nx2 + f3 * .22, ny2, f3 * .24, 0, 7); g.fill(); nx2 += f3 * .75; } g.fillStyle = '#fff'; g.font = '700 ' + f3 + 'px ' + F; g.fillText(C.name, nx2, ny2 + f3 * .04);
      me.icon(g, q[0] + q[2] - f3 * 1.05, q[1] + f3 * 1.05, f3 * .62, C); });
    if(on){ g.strokeStyle = br.c; g.lineWidth = 4 * s; rr(g, q[0], q[1], q[2], q[3], r2); g.stroke(); } }); };
Team.prototype.hit = function(x, y){ var L = this.L; if(!L) return -1; for(var i = 0; i < L.th.length; i++){ var q = L.th[i]; if(x >= q[0] && x <= q[0] + q[2] && y >= q[1] && y <= q[1] + q[3]) return i; } var B = L.big; return x >= B[0] && x <= B[0] + B[2] && y >= B[1] && y <= B[1] + B[3] ? this.big : -1; };
root.EquipoPixel = {Team:Team, ST:ST};
})(typeof window !== 'undefined' ? window : globalThis);
