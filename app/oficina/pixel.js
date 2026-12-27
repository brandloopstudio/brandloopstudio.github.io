/* Agentes en pixel de Brandloop: personas dibujadas con código (sin imágenes ni créditos).
   Cada persona se arma por piezas (cabeza, torso, brazos, manos) en una cuadrícula de pixeles y se mueve con articulaciones. */
(function(root){
'use strict';
var CELL = 12;
var mk = function(w, h){ var c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function hash(x, y, s){ var n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function hex(h){ var n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
function mix(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
var DK = [26, 12, 26], LT = [255, 240, 214];
/* 9 tonos por color: sombra tirando a violeta, luz tirando a cálido */
function ramp(h, soft){ var c = hex(h), k = soft || 1; return [-.66, -.5, -.36, -.23, -.11, 0, .1, .22, .38].map(function(t){ return t < 0 ? mix(c, DK, -t * k) : mix(c, LT, t * k); }); }
var BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tone(R, v, x, y, d){ var b = BAY[(y & 3) * 4 + (x & 3)] / 16 - .47; return R[clamp(Math.round(v * 8 + b * (d == null ? .9 : d)), 0, 8)]; }
function rgb(c){ return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
/* dibuja una cuadrícula: fn(x,y) devuelve [color, trama] o nada */
function sprite(w, h, ox, oy, fn){
  var c = mk(w * CELL, h * CELL), g = c.getContext('2d');
  for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){
    var r = fn(x - ox, y - oy, x, y); if(!r) continue; var px = x * CELL, py = y * CELL, tr = r[1] == null ? 1 : r[1];
    g.fillStyle = rgb(r[0]); g.fillRect(px, py, CELL + .5, CELL + .5);
    if(tr){ g.fillStyle = 'rgba(255,255,255,' + (.055 * tr) + ')'; g.fillRect(px, py, CELL, 1.6); g.fillRect(px, py, 1.6, CELL);
      g.fillStyle = 'rgba(0,0,0,' + (.10 * tr) + ')'; g.fillRect(px, py + CELL - 1.8, CELL, 1.8); g.fillRect(px + CELL - 1.8, py, 1.8, CELL); }
  }
  return {c:c, ox:ox, oy:oy, w:w, h:h};
}
function map(rows, R, flip){ var h = rows.length, w = Math.max.apply(null, rows.map(function(r){ return r.length; })); if(flip) rows = rows.slice().reverse();
  return sprite(w, h, Math.floor(w / 2), 1, function(u, v, x, y){ var k = rows[y][x]; return k && k !== '.' && k !== ' ' ? [R[+k], .8] : null; }); }
function put(g, s, x, y, rot, sx){ g.save(); g.translate(x, y); if(rot) g.rotate(rot); if(sx) g.scale(sx, 1); g.drawImage(s.c, -s.ox - .5, -s.oy, s.w, s.h); g.restore(); }

/* ---------- cara ---------- */
function faceHW(w){ if(w < -31 || w > -3) return -1; if(w <= -30) return 10; if(w <= -28) return 11; if(w <= -12) return 12; if(w <= -9) return 11.5; if(w <= -7) return 10.6; if(w === -6) return 9.4; if(w === -5) return 8; if(w === -4) return 6.2; return 4; }
function hairline(P, u){ var H = P.hair;
  if(H.style === 'ondas') return -26.5 + Math.abs(u + 4) * (u > -4 ? .52 : .8) + (hash(u, 1, 3) - .5) * .8;
  if(H.style === 'afro') return -24.5 + u * u * .028 + (hash(u, 2, 5) - .5) * 1.4;
  if(H.style === 'corto') return -24.6 + (u > 0 ? -.5 : .4) + (hash(u >> 1, 4, 9) - .5) * 2.4 + (Math.abs(u) > 9 ? 3 : 0);
  var a = Math.abs(u);
  if(H.style === 'flequillo') return a < 10.4 ? -21 + (hash(u, 3, 6) - .5) * .9 : -26 + (a - 9) * 3;
  if(H.style === 'lacio') return a < 9.4 ? -20.6 + (hash(u, 3, 6) - .5) * 1.3 + (a < 1 ? -.8 : 0) : -26 + (a - 9) * 3;
  if(H.style === 'cola') return -27.2 + a * a * .035;
  if(H.style === 'bob') return -26 + Math.abs(u - 5) * (u < 5 ? .42 : .9);
  if(H.style === 'raya') return -26.5 + (u < -5 ? (-5 - u) * .5 : (u + 5) * .2) + (a > 10 ? 2 : 0);
  if(H.style === 'mono') return -27.5 + a * .55;
  if(H.style === 'trenza') return -27 + Math.abs(u + 3) * .5;
  if(H.style === 'rizocorto') return -25.4 + (hash(u >> 1, 5, 4) - .5) * 1.8 + (a > 9 ? 2.4 : 0);
  if(H.style === 'rizos') return -26 + Math.abs(u - 3) * .5 + (hash(u >> 1, 2, 8) - .5) * 1.8;
  return -25; }
var CURL = {rizocorto:1, rizos:1};
function hairTone(P, u, w, R){ var H = P.hair, v;
  if(H.style === 'ondas'){ var s = Math.sin((u * .9 + Math.sin(w * .34 + (u > 0 ? 1.4 : 0)) * 2.4)); v = .4 + s * .17 + clamp((-w - 20) / 40, -.18, .22) - Math.abs(u) * .004 + (hash(u, w, 2) - .5) * .1; if(w < -29 && w > -34 && Math.abs(u + 5) < 7) v += .16; return tone(R, v, u, w, .6); }
  if(H.style === 'afro'){ var oy = Math.floor(hash(Math.floor((u + 90) / 3), 0, 7) * 3), ox2 = Math.floor(hash(0, Math.floor((w + 90 + oy) / 3), 6) * 3), cx = Math.floor((u + 90 + ox2) / 3), cy = Math.floor((w + 90 + oy) / 3), fx = (u + 90 + ox2) % 3, fy = (w + 90 + oy) % 3, k = hash(cx, cy, 7); v = .28 + k * .16 + (fx === 0 && fy === 0 ? .2 : fx === 2 || fy === 2 ? -.09 : .05) + clamp((-w - 22) / 60, -.1, .2) - u * .005; return tone(R, v, u, w, .5); }
  if(CURL[H.style]){ var o1 = Math.floor(hash(Math.floor((u + 90) / 4), 1, 7) * 4), c1 = Math.floor((w + 90 + o1) / 4), k1 = hash(Math.floor((u + 90) / 4), c1, 9), lx = ((u + 90) % 4) - 1.5, ly = ((w + 90 + o1) % 4) - 1.5, rd = Math.hypot(lx, ly + .6); v = .36 + k1 * .14 + (rd < 1.1 ? .18 : rd > 2 ? -.16 : 0) + clamp((-w - 22) / 60, -.12, .2) - u * .005; return tone(R, v, u, w, .4); }
  if(H.style === 'trenza' && w > -8 && u > 4){ var bz = (w + 40) % 5, sd = u > 9 ? 1 : 0; v = .44 + ((bz + (sd ? 0 : 2)) % 5 < 1 ? -.24 : .06) + (u === 9 ? -.12 : 0) + ((bz + (sd ? 0 : 2)) % 5 === 2 ? .12 : 0); return tone(R, v, u, w, .3); }
  if(H.style !== 'corto'){ var ln = Math.sin(u * 2.1 + (H.style === 'raya' ? w * .5 : 0)) * .09; v = .4 + ln + clamp((-w - 24) / 34, -.14, .2) - Math.abs(u) * .004 + (hash(u, w, 3) - .5) * .07; var ban = H.style === 'cola' || H.style === 'mono' || H.style === 'raya' ? -32 + Math.abs(u) * .18 : -28 + Math.abs(u) * .2; if(Math.abs(w - ban) < 1.6 && Math.abs(u) < 10) v += .15; if(H.gris && Math.abs(u) > 9 && hash(u, w, 5) > .18) return tone(R.gris, .6, u, w, .5); return tone(R, v, u, w, .5); }
  v = .42 + Math.sin(u * 1.3 + w * .55) * .13 + clamp((-w - 26) / 26, -.12, .24) - u * .008 + (hash(u, w, 3) - .5) * .12; return tone(R, v, u, w, .6); }
function hairFront(P, u, w){ var H = P.hair, a = Math.abs(u), hl = hairline(P, u);
  if(H.style === 'ondas'){
    var top = -36 + (a > 6 ? (a - 6) * (a - 6) * .09 : 0) - (u > -9 && u < 3 ? 1 : 0);
    if(w >= top && w < hl && a <= 14.5 + (w > -30 ? .8 : 0)) return true;
    var wav = Math.sin(w * .34 + (u > 0 ? 1.4 : 0)) * 1.3; var inn = w < -12 ? 10.8 : w < -4 ? 10.2 - (w + 12) * -.02 : 9.2 + (w + 4) * .12, out = 15.2 + wav + (w > -14 ? .9 : 0), end = 11 + (hash(u, 0, 4) - .5) * 5 - Math.abs(a - 13) * .8;
    return w >= hl - 1 && a >= inn - wav * .35 && a <= out && w <= end; }
  if(H.style === 'afro'){ var r = Math.hypot(u, (w + 26) * 1.02), rr = 18.4 + (hash(Math.round(Math.atan2(w + 26, u) * 7), 3, 1) - .5) * 1.8; return r < rr && (w < hl || (a > 11.6 && w < -15 + (hash(u, 9, 2) - .5) * 3)); }
  var cap = function(top, side, k){ return w >= top + (a > 3 ? (a - 3) * (a - 3) * k * .62 : 0) && a <= side; };
  if(H.style === 'lacio') return (cap(-35.5, 14.2, .09) && w < hl) || (w >= hl - 1 && a >= 10.6 && a <= 14.4 && w <= 9 + (hash(u, 0, 4) - .5) * 2 && w >= -28);
  if(H.style === 'cola') return cap(-34.5, 13, .1) && w < hl || (a >= 11.2 && a <= 12.6 && w > -26 && w < -15);
  if(H.style === 'flequillo') return (cap(-35.6, 14.8, .085) && w < hl) || (w > -29 && w <= -5.4 && a >= (w > -12 ? 10.6 - (w + 12) * .2 : 10.8) && a <= 15.2);
  if(H.style === 'bob') return (cap(-35.6, 14.6, .09) && w < hl) || (w > -29 && w <= -5 - Math.abs(a - 12) * .5 && a >= (w > -11 ? 10 - (w + 11) * .25 : 10.8) && a <= 15 + (w > -14 ? .8 : 0));
  if(H.style === 'raya') return cap(-35.4 - (u > -5 ? 1 : 0), 12.8, .11) && w < hl || (a >= 11.2 && a <= 12.6 && w > -26 && w < -16);
  if(H.style === 'mono') return cap(-34.6, 13, .1) && w < hl || (a >= 11 && a <= 13 && w > -27 && w < -14);
  if(H.style === 'trenza') return cap(-35.4, 14.2, .1) && w < hl || (a >= 11 && a <= 14.2 && w > -27 && w < -11) || (w >= -11 && w <= 17 && Math.abs(u - 9.6) <= (w > 14 ? 2 : w < -8 ? 2.6 : 3.4 + (((w + 40) % 5) < 1 ? -.9 : 0)));
  if(H.style === 'rizocorto') return w >= -36.4 + (hash(u >> 1, 7, 3) - .5) * 2.2 + (a > 8 ? (a - 8) * .8 : 0) && w < hl && a <= 13.4 || (a >= 11 && a <= 12.6 && w >= -28 && w < -18);
  if(H.style === 'rizos'){ var rr2 = 16.6 + (hash(Math.floor((w + 90) / 3), u > 0 ? 1 : 2, 3) - .5) * 3; if(w < -18) return Math.hypot(u, (w + 20) * 1.02) < rr2 + 1 && w < hl; return a >= 10.8 - (w > -8 ? .8 : 0) && a <= rr2 && w <= 4 + (hash(u >> 1, 1, 6) - .5) * 5; }
  /* corto con copete */
  var t2 = -35.5 - (u > -8 && u < 9 ? 2.2 * Math.cos((u - 1) / 6) : 0) + (hash(u >> 1, 6, 2) - .5) * 1.6 + (a > 8 ? (a - 8) * 1.1 : 0);
  if(w >= t2 && w < hl && a <= 13) return true; return a >= 11 && a <= 12.6 && w >= -28 && w < -17 - (a < 12 ? 1 : 0); }
function hairBack(P, u, w){ var H = P.hair, a = Math.abs(u);
  if(H.style === 'lacio') return w > -30 && w < 9 && a < 14.4;
  if(H.style === 'bob' || H.style === 'flequillo') return w > -30 && w < -5 && a < 14.6;
  if(H.style === 'cola'){ var q = (w + 33) / 34, cx = 13 + Math.sin(q * 2.6) * 6.4; return w >= -35 && w <= 1 && Math.abs(u - cx) < 5.4 * Math.sin(Math.min(1, q * .9 + .25) * 3) + 1; }
  if(H.style === 'mono') return Math.hypot(u - 12.5, (w + 5) * 1.05) < 6.4 || Math.hypot(u + 12.5, (w + 5) * 1.05) < 0;
  if(H.style === 'trenza') return Math.hypot(u - 9, w + 11) < 6;
  if(H.style === 'rizos') return w > -30 && w < 3 && a < 15.5;
  if(H.style === 'ondas') return w > -30 && w < 12 + (hash(u, 5, 5) - .5) * 4 && a < 14.6 + Math.sin(w * .34) * 1.1;
  if(H.style === 'afro') return Math.hypot(u, (w + 26) * 1.02) < 18.2; return false; }

function buildHead(P, f){ // f: {m:boca, b:parpadeo, l:mirada, br:cejas}
  var S = P.R.skin, HR = P.R.hair, LIP = P.R.lip, ink = [34, 20, 28], W = 46, HH = 62;
  var hd = P.band ? ramp(P.band) : null;
  return sprite(W, HH, 23, 43, function(u, w){
    var a = Math.abs(u), F = hairFront(P, u, w), hl = hairline(P, u);
    if(hd && F && w < hl && w >= hl - 4 && a < 13.5){ var p = ((u + 60) % 4 < 2) !== ((Math.round(w - hl) + 8) % 4 < 2); return [tone(hd, .5 + (p ? .16 : -.06) - a * .012, u, w, .3), 1]; }
    if(P.lentesArriba && w >= -33 && w <= -28 && a <= 12){ var lx = a - 1.4; if(lx < 0){ if(w === -31) return [[70, 48, 58], .4]; } else if(!((lx > 9.4 || lx < 1) && (w === -33 || w === -28))) return [w === -33 || lx > 9.6 || lx < .8 ? [92, 62, 74] : w === -31 && lx > 2 && lx < 5 ? [120, 96, 112] : [44, 32, 42], .4]; }
    if(F) return [hairTone(P, u, w, HR), .9];
    /* aretes */
    if(P.arete && a >= 12 && a <= 15 && w >= -12 && w <= -5){ var ad = Math.hypot(a - 13.4, (w + 8.5) * .7); if(ad < 1.6) return [w < -9 ? [250, 226, 160] : hex(P.arete), .6]; }
    if(P.hoop && a >= 11 && a <= 17 && w >= -12 && w <= -5){ var ring = Math.hypot(a - 14, w + 8.6); if(ring > 1.7 && ring < 2.9) return [mix([226, 170, 70], [255, 224, 150], w < -9 ? .7 : .1), .6]; }
    /* orejas */
    if(a > 12 && a <= 14 && w >= -18 && w <= -12 && !(a > 13 && (w === -18 || w === -12))) return [tone(S, a > 13 ? .5 : .36, u, w, .4), .8];
    var hw = faceHW(w); if(a > hw) return null;
    /* piel: luz de arriba a la izquierda, sombra bajo el pelo y en la mandíbula */
    var v = .66 - clamp((u + 3) / 12, -1, 1.2) * .10 - (a > hw - 2 ? .09 : 0) - (w > -7 ? (w + 7) * .05 : 0) - (w < hl + 2.4 ? .15 : 0);
    if(P.hair.style === 'ondas' && a > 8.6) v -= .1;
    if(Math.abs(a - 7.5) < 2.2 && w >= -12 && w <= -10) return [mix(tone(S, v, u, w, .3), LIP[5], .22), .8];
    if(P.stubble && (w > -9 || (a > 9.6 && w > -15)) && !(w < -7 && a < 5)) v -= .10 + hash(u, w, 8) * .07;
    if(P.beard){ var bb = (w > -9 && a <= 11) || (a > 9.4 && w > -16), mo = Math.abs(w + 7.6) < .8 && a <= 4; if((bb && !(w >= -8 && w <= -4 && a <= 4.4 && w < -3.5 && !(w === -8))) || mo) return [tone(HR, .42 - (a > hw - 2 ? .1 : 0) + (hash(u, w, 8) - .5) * .16 + (w > -5 ? -.08 : 0), u, w, .5), .9]; }
    if(P.bigote && (w === -8 && a <= 4 && a > 0 || w === -7 && a >= 3 && a <= 5)) return [tone(P.R.big, .45 - a * .02, u, w, .4), .7];
    /* cejas */
    var by = -21 - (f.br > 0 ? 1 : 0) - (f.br === 2 && u > 0 ? 1 : 0), bx = a - (P.fem ? 3 : 2.6); if(f.br === -1){ by = -21; bx = 5.4 - bx; var pr = bx > 3.2 ? 1 : bx > 1.6 ? 0 : -1; if(bx >= 0 && bx <= 5.4 && (w === by - pr || (!P.fem && w === by - pr + 1))) return [tone(HR, .24, u, w, .3), .5]; bx = -9; }
    if(bx >= 0 && bx <= 5.4 && (w === by - (bx > 1.5 && bx < 4.6 ? 1 : 0) || (!P.fem && w === by))) return [tone(HR, .24, u, w, .3), .5];
    /* ojos */
    var ex = a - 3; // 0..5
    if(ex >= 0 && ex <= 5){
      if(f.b === 2){ if((w === -16 && ex >= 1.5 && ex <= 3.5) || (w === -15 && (ex === 1 || ex === 4)) || (w === -14 && (ex === 0 || ex === 5))) return [ink, .3]; if(w >= -18 && w <= -13) return [tone(S, v, u, w, .3), .8]; }
      else if(f.b){ if(w === -14 && ex > 0 && ex < 5.5) return [ink, .3]; if(w >= -17 && w <= -13) return [tone(S, v - .05, u, w, .3), .8]; }
      else {
        if(w === -18 && ex >= (P.fem ? 0 : 1)) return [ink, .3];
        if(P.fem && w === -17 && ex === 5) return [ink, .3];
        if(w >= -17 && w <= -14 && ex <= 4.6){ var side = u > 0 ? 1 : -1, c = 2 + side * f.l, dx = ex - c;
          if(f.dn && w === -17) return [tone(S, v - .08, u, w, .3), .8];
          if(Math.abs(dx) <= 1){ var hi = w === (f.dn ? -16 : -17) && dx === -side * -1 * -1; var pup = dx === 0 && w >= -16 && w <= -15; return [hi ? [255, 255, 255] : w === -14 ? P.iris2 : pup || w === -17 ? [32, 21, 27] : P.iris, .3]; }
          return [w === -17 ? [214, 205, 208] : [248, 244, 240], .4]; }
        if(w === -13 && ex > 0 && ex < 4.6) return [tone(S, v - .13, u, w, .2), .7];
      }
    }
    /* nariz */
    if(w === -9.0 && a <= 2) return [tone(S, v - (a < 2 ? .16 : .1), u, w, .2), .7];
    if((w === -10 || w === -11) && (u === 2)) return [tone(S, v - .1, u, w, .2), .7];
    if(w === -10 && u >= -1 && u <= 0) return [tone(S, v + .13, u, w, .2), .7];
    /* boca (w de -7 a -4) */
    var m = f.m, d = [70, 22, 34], tee = [250, 244, 236], lp = P.fem ? LIP[4] : mix(S[3], LIP[4], .35);
    if(m === 0){ if(w === -6 && a <= 3) return [mix(lp, d, .35), .4]; if(w === -7 && a > 3 && a <= 4.2) return [mix(lp, d, .35), .4]; if(P.fem && w === -5 && a <= 2) return [LIP[6], .5]; }
    if(m === 1){ if(w === -7 && a <= 3) return [lp, .4]; if(w === -6 && a <= 3) return [a < 3 ? tee : d, .3]; if(w === -5 && a <= 2) return [d, .3]; if(w === -4 && a <= 2) return [lp, .4]; }
    if(m === 2){ if(w === -8 && a <= 4) return [lp, .4]; if(w === -7 && a <= 4) return [a < 4 ? tee : d, .3]; if(w === -6 && a <= 4) return [d, .3]; if(w === -5 && a <= 3) return [a <= 2 ? [206, 84, 92] : d, .3]; if(w === -4 && a <= 2) return [lp, .4]; }
    if(m === 3){ if(w === -8 && a <= 1) return [lp, .4]; if(w >= -7 && w <= -5 && a <= 2) return [a === 2 ? lp : d, .4]; if(w === -4 && a <= 1) return [lp, .4]; }
    if(m === 6){ if(w === -8 && a <= 5) return [lp, .4]; if(w === -7 && a <= 5) return [a < 5 ? tee : d, .3]; if(w === -6 && a <= 4) return [d, .3]; if(w === -5 && a <= 3) return [a <= 2 ? [206, 84, 92] : d, .3]; if(w === -4 && a <= 2) return [lp, .4]; }
    if(m === 8){ if(w === -6 && a <= 2) return [mix(lp, d, .35), .4]; if(w === -5 && a > 2 && a <= 4) return [mix(lp, d, .35), .4]; }
    if(m === 7){ if(w === -6 && a <= 3) return [mix(lp, d, .3), .4]; if(w === -7 && a > 3 && a <= 5) return [mix(lp, d, .3), .4]; if(P.fem && w === -5 && a <= 2) return [LIP[6], .5]; }
    if(m === 4){ if(w === -6 && a <= 3) return [mix(lp, d, .25), .4]; }
    if(m === 5){ if(w === -6 && u >= -1 && u <= 4) return [mix(lp, d, .3), .4]; if(w === -7 && u === 5) return [mix(lp, d, .3), .4]; }
    return [tone(S, v, u, w, .55), .8];
  });
}
function glasses(P){ var c = hex(P.glasses), hi = mix(c, [255, 255, 255], .1);
  return sprite(34, 14, 17, 0, function(u, y){ var a = Math.abs(u), x = a - 1.4; // marco de y=0..8
    if(y === 2 && a <= 2) return [c, .4]; if(y === 1 && a >= 9 && a <= 13) return [c, .4];
    if(x < 0 || x > 8.2 || y > 8) return null; var ed = x < 1.1 || x > 7.2 || y === 0 || y === 8, co = (x < 1.1 || x > 7.2) && (y === 0 || y === 8);
    if(co) return null; if(P.redondos && ((x < 2.2 || x > 6.1) && (y === 1 || y === 7) )) return [c, .4]; return ed ? [y === 0 ? hi : c, .4] : null; }); }

/* ---------- ropa ---------- */
function torsoHW(P, y){ var t = [6, 9, 12, 14.4, 16, 16.9, 17.4], b = y < 7 ? t[Math.max(0, y)] : 17.6 - (y - 7) * (P.fem ? .13 : .05); return b + (P.fem ? -1.2 : .4); }
function base(P, u, y){ var hw = torsoHW(P, y), n = u / hw; return Math.abs(u) > hw ? null : .6 - n * .12 - n * n * .22 - (y > 24 ? (y - 24) * .009 : 0) - (y < 3 ? .05 : 0) - (y > 7 && Math.abs(u) > hw - 6 ? .13 : 0); }
function piel(S, u, y, a){ return [tone(S, .5 - (y < -1 ? .2 : 0) - u * .02 - (a > 3.4 ? .1 : 0), u, y, .4), .8]; }
function punto(u, y){ return ((u + 60) % 4 < 2 ? 1 : -1) * ((y >> 1) % 2 ? 1 : -1) * .055; }
var CUERPO = {
  gabardina:function(P, u, y, a, K, U, S){ if(y < 1){ if(a <= 4.6 && y >= -7) return y < -3 ? piel(S, u, y, a) : [tone(U, .6 - a * .03 + ((u + 40) % 3 ? .04 : -.08), u, y, .2), 1]; return null; } var hw = y > 28 ? torsoHW(P, 28) + (y - 28) * .16 : torsoHW(P, y); if(a > hw) return null; var v = y > 28 ? .54 - a * .01 : base(P, u, y); if(v == null) v = .4; if(y < 9 && a < 6.4 - y * .62) return [tone(U, .62 - a * .03 + Math.sin(u + y) * .06, u, y, .3), 1]; if(y < 13 && a < 12 - y * .55 && a >= 6.4 - y * .62) return [tone(K, v + (a > 10.8 - y * .55 ? -.2 : .16), u, y, .2), 1]; if(y >= 21 && y <= 24){ if(a < 3) return [y === 21 || y === 24 || a > 1.8 ? [226, 184, 104] : tone(K, .3, u, y, .2), .5]; return [tone(K, .34 + (y === 21 ? .1 : 0) - a * .006, u, y, .2), 1]; } if((a === 5 || a === 6) && (y === 15 || y === 18 || y === 28 || y === 34)) return [[92, 58, 36], .5]; if(u === 0 && y > 12) return [tone(K, v - .18, u, y, .2), 1]; if(y > 27 && y < 31 && a > 9 && a < 14) return [tone(K, v - .14, u, y, .2), 1]; return [tone(K, v + Math.sin(u * .4 - y * .25) * .03, u, y, .5), 1]; },
  sueter:function(P, u, y, a, K, U, S){ if(y < 3 && a <= 4.6) return y >= -7 && y < 1 ? piel(S, u, y, a) : [tone(K, .74 - a * .02, u, y, .2), 1.2]; if(y < 1) return null; var v = base(P, u, y); if(v == null) return null; if(y < 5 && a < 8.6 - y * .6) return [tone(K, v + ((u + 40) % 2 ? .1 : -.02), u, y, .2), 1.2]; if(y >= 13 && y <= 21 && ((y + Math.abs((u + 64) % 8 - 4)) === 17 || (y + Math.abs((u + 64) % 8 - 4)) === 21)) return [tone(U, .66 + (v - .6), u, y, .2), 1.1]; return [tone(K, v + punto(u, y), u, y, .4), 1.2]; },
  cuelloalto:function(P, u, y, a, K, U, S){ if(y < 1){ if(a > 5.4 || y < -7) return null; if(y < -5) return piel(S, u, y, a); return [tone(K, .55 - u * .03 + ((u + 40) % 2 ? .07 : -.05) - (y === -1 ? .12 : 0), u, y, .2), 1.1]; } var v = base(P, u, y); if(v == null) return null; if(P.dije){ if(Math.abs(a - (12 - y) * .42) < .6 && y >= 2 && y < 12) return [[226, 180, 92], .5]; if(Math.hypot(u, y - 13) < 1.8) return [y < 13 ? [255, 228, 160] : [222, 168, 76], .5]; } return [tone(K, v + ((u + 60) % 3 === 0 ? -.09 : .03), u, y, .4), 1.1]; },
  lazo:function(P, u, y, a, K, U, S){ if(y < 1) return a <= 4.6 && y >= -7 ? piel(S, u, y, a) : null; var v = base(P, u, y); if(v == null) return null; if(y >= 2 && y <= 8 && a <= 9 && Math.abs(y - 5) <= .6 + a * .38 && a > 1) return [tone(U, .7 - (Math.abs(y - 5) < 1 ? .24 : 0) - a * .015, u, y, .3), 1]; if(y >= 3 && y <= 7 && a <= 1.4) return [tone(U, .46, u, y, .2), 1]; if(y > 7 && y < 21 && (Math.abs(u + 2.6 + (y - 8) * .12) < 1.8 || Math.abs(u - 2.6 - (y - 8) * .12) < 1.8 && y < 18)) return [tone(U, .6 - (hash(u, 1, 1) * .12), u, y, .3), 1]; v += Math.sin(u * .55 + y * .15) * .05; return [tone(K, v, u, y, .5), .9]; },
  bomber:function(P, u, y, a, K, U, S){ if(y < 1){ if(a <= 4.6 && y >= -7) return piel(S, u, y, a); return null; } var v = base(P, u, y); if(v == null) return null; var op = 5 + y * .1; if(a < op){ if(y < 4 - a * a * .1 && a < 4.4) return piel(S, u, y, a); return [tone(U, .62 - Math.abs(u) * .02 - (a > op - 1.6 ? .2 : 0), u, y, .5), .9]; } if(y < 5 && a < op + 3.4) return [tone(K, .3 + ((u + 40) % 2 ? .08 : 0), u, y, .2), 1.1]; if(a < op + 1.2) return [y % 2 ? [238, 208, 150] : [168, 128, 70], .5]; if(y >= 14 && y <= 22 && a > 9 && a < 14 && Math.abs(a - 9 - (y - 14) * .5) < .9) return [tone(K, v - .22, u, y, .2), 1]; return [tone(K, v + Math.sin(u * .35 + y * .3) * .04, u, y, .5), .9]; },
  campo:function(P, u, y, a, K, U, S){ if(y < 1){ if(a <= 4.6 && y >= -7) return piel(S, u, y, a); return null; } var v = base(P, u, y); if(v == null) return null; var op = 4.6 + y * .05; if(a < op){ if(y < 4 - a * a * .1) return piel(S, u, y, a); return [tone(U, .68 - a * .03 - (a > op - 1.6 ? .2 : 0), u, y, .5), .9]; } if(y < 8 && a < op + 5 - y * .35) return [tone(K, v + (a > op + 3.6 - y * .35 ? -.16 : .12), u, y, .3), 1]; if(a < op + 2) return [tone(K, v + (y % 6 === 2 ? .3 : .06), u, y, .2), 1]; if((y >= 12 && y <= 19 || y >= 25 && y <= 34) && a > op + 4 && a < op + 11){ var y0 = y < 20 ? 12 : 25; if(y <= y0 + 2) return [tone(K, v + (y === y0 + 2 ? -.2 : .13), u, y, .2), 1]; v -= .05; } return [tone(K, v, u, y, .7), 1.1]; },
  chaleco:function(P, u, y, a, K, U, S){ if(y < 1){ if(a <= 4.6 && y >= -7) return y < -1 ? piel(S, u, y, a) : [tone(K, .75, u, y, .2), 1]; return null; } var v = base(P, u, y); if(v == null) return null; if(y < 6 && a < 7 - y * .5 && a > y * .7 - .4) return [tone(K, .84 - (a > 6 - y * .5 ? .24 : 0), u, y, .2), .9]; var ve = 9.6 - y * .5; if(a < ve) return [tone(K, .68 - (u === 0 ? .16 : 0) - (a > ve - 1.5 ? .16 : 0), u, y, .4), .9]; if(a > 13.4) return [tone(K, v + .06, u, y, .4), .9]; if(u >= -1 && u <= 0 && y % 7 === 3) return [[238, 206, 140], .5]; return [tone(U, v + (((u + y + 80) % 6 === 0 || (u - y + 200) % 6 === 0) ? -.09 : .04), u, y, .4), 1.1]; },
  traje:function(P, u, y, a, K, U, S){ if(y < 1){ if(a <= 4.6 && y >= -7) return y < -2 ? piel(S, u, y, a) : [tone(U, .7 - a * .03, u, y, .2), 1]; return null; } var v = base(P, u, y); if(v == null) return null; var lap = 9 - y * .42; if(y < 21 && a < lap){ if(a <= (y < 3 ? 1.6 : 1 + y * .09)) return [tone(P.R.tie, .56 - u * .05 + ((u + y + 60) % 5 === 0 ? .2 : 0) - (y === 3 ? .16 : 0), u, y, .3), 1]; if(y < 5 && a > 2 + y * .5) return [tone(U, .85, u, y, .2), .9]; return [tone(U, .66 - (a > lap - 1.4 ? .2 : 0), u, y, .3), .9]; } if(y < 22 && a < lap + 4.6 - (y > 14 ? (y - 14) * .5 : 0)) return [y === 8 && a > lap + 2 ? tone(K, .2, u, y, .2) : tone(K, v + (a > lap + 3.4 ? -.2 : .14), u, y, .3), 1]; if(y === 13 && u > 9 && u < 14) return [tone(U, .85, u, y, .2), .8]; if(u === 1 && (y === 23 || y === 29)) return [tone(K, .16, u, y, .2), .6]; if(u === 0 && y >= 21) return [tone(K, v - .2, u, y, .2), 1]; return [tone(K, v + ((u + 60) % 6 === 0 ? .07 : 0), u, y, .5), 1]; },
  mezclilla:function(P, u, y, a, K, U, S){ if(y < 1){ if(a <= 4.6 && y >= -7) return piel(S, u, y, a); return null; } var v = base(P, u, y); if(v == null) return null; var op = Math.max(0, 5.4 - y * .75); if(a < op) return piel(S, u, y, a); if(y < 8 && a < op + 5.4 - y * .2) return [tone(K, v + (a > op + 4 - y * .2 ? -.16 : .16), u, y, .2), 1.1]; if(a <= 1.6 && y >= 7) return y % 6 === 4 && a < 1 ? [[236, 222, 190], .5] : [tone(K, v + (a > 1 ? -.12 : .08), u, y, .2), 1]; if(y >= 13 && y <= 21 && a > 6 && a < 13){ if(y === 13 || y === 15 + Math.round(Math.abs(a - 9.5) * -.5) + 1) return [[214, 170, 96], .5]; v += .05; } return [tone(K, v + ((u * 2 + y + 200) % 4 === 0 ? .08 : 0) + (hash(u, y, 6) - .5) * .08, u, y, .4), 1.1]; }
};
function buildTorso(P){
  var K = P.R.top, U = P.R.under, S = P.R.skin, o = P.outfit;
  return sprite(48, 54, 24, 8, function(u, y){
    var a = Math.abs(u);
    if(CUERPO[o]){ var cu = CUERPO[o](P, u, y, a, K, U, S); if(cu !== 0) return cu; }
    var neckOpen = o === 'sudadera' ? 2 : o === 'saco' ? 11 - a * 1.5 : 5 - a * a * .09;
    if(y < 1 || (y < neckOpen && a < 7)){ if(a <= 4.6 && y >= -7) return [tone(S, .5 - (y < -1 ? .2 : 0) - u * .02 - (a > 3.4 ? .1 : 0), u, y, .4), .8]; if(y < 1 && !(o === 'sudadera' && y >= -3 && a < 9.5 && a > 4)) return null; if(y >= 1 && a > 4.6 && y < neckOpen) return [tone(S, .56 - u * .015, u, y, .4), .8]; }
    var hw = torsoHW(P, y); if(y >= 1 && a > hw) return null;
    var n = u / hw, v = .6 - n * .12 - n * n * .22 - (y > 24 ? (y - 24) * .009 : 0) - (y < 3 ? .05 : 0) - (y > 7 && a > hw - 6 ? .13 : 0);
    if(o === 'cardigan'){
      var op = 4.6 + y * .16; if(a < op && y >= 1){ var fold = Math.sin(u * .9 + y * .2) * .05; if(P.chain && Math.abs(Math.hypot(u, y - 2) - 5.4) < .6 && y > 4) return [[232, 182, 88], .5]; return [tone(U, .7 - Math.abs(n) * .3 + fold - (a > op - 1.6 ? .2 : 0), u, y, .5), .9]; }
      if(a < op + 2.4) return [tone(K, v + (y % 2 ? .1 : -.04) + .05, u, y, .2), 1.1]; // orilla tejida
      if(y > 20 && y < 31 && a > op + 5 && a < op + 11){ if(y === 21) return [tone(K, v + .16, u, y, .2), 1]; v -= .07; }
      var kn = ((u + 60) % 4 < 2 ? 1 : -1) * ((y >> 1) % 2 ? 1 : -1); return [tone(K, v + kn * .055 + (hash(u, y, 4) - .5) * .05, u, y, .4), 1.2]; }
    if(o === 'sudadera'){
      if(y < 6 && a < 10.4 - Math.max(0, y) * .5 && a > 3.6 - Math.max(0, 0)){ var hood = .44 + (a > 7 ? .16 : -.12) - u * .01 + (y < 0 ? .06 : 0); if(y >= 1 && a < 5.6 - y * .2) return [tone(U, .5, u, y, .3), .9]; return [tone(K, hood, u, y, .4), 1]; }
      if(y < 5 && a <= 3.6) return [tone(U, .55 - (y < 3 ? .2 : 0), u, y, .3), .9];
      if((a === 4 || a === 3) && y >= 5 && y < 16 + (u > 0 ? 3 : 0) && a === (y % 7 < 5 ? 4 : 3)) return [[236, 230, 244], .5];
      if(y > 22 && y < 36 && a < 12 - (y < 26 ? (26 - y) * 1.1 : 0)){ if(y === 23 || (y < 28 && a > 11 - (y < 26 ? (26 - y) * 1.1 : 0))) return [tone(K, v + .15, u, y, .2), 1]; v -= .05; }
      v += Math.sin(u * .5 + y * .33) * .035; return [tone(K, v, u, y, .6), 1]; }
    /* saco */
    var lap = 11 - y * .62; if(y < 18 && a < lap && y >= 1){ var bl = .68 - a * .02 + Math.sin(y * .8 + u * .3) * .05; if(a > lap - 1.4) bl -= .2; return [tone(U, bl, u, y, .4), .9]; }
    if(y < 20 && a < lap + 4.4 - (y > 13 ? (y - 13) * .5 : 0) && a >= lap){ if(y === 7 && a > lap + 2) return [tone(K, .22, u, y, .2), 1]; return [tone(K, v + (a > lap + 3.2 ? -.2 : .13), u, y, .3), 1]; }
    if(u >= -1 && u <= 0 && y >= 18) return [tone(K, v - (u === 0 ? .2 : -.04), u, y, .2), 1];
    if(u === 2 && (y === 21 || y === 28)) return [[240, 205, 130], .5];
    if(P.pin && y >= 11 && y <= 13 && u >= 9 && u <= 11) return [y === 11 ? [255, 226, 150] : [228, 176, 84], .5];
    if(y === 27 && a > 7 && a < 14) return [tone(K, v - .2, u, y, .2), 1];
    v += Math.sin(u * .4 - y * .25) * .03; return [tone(K, v + ((u + y) % 5 === 0 ? .03 : 0), u, y, .5), 1];
  });
}
function o0(P){ return P.outfit === 'cardigan' || P.outfit === 'sueter'; }
function sleeve(P, len, w0, w1, cuff){ var K = P.R.top, PT = o0(P), o = P.outfit, W = 14;
  return sprite(W, len + 6, 7, 3, function(u, y){ var k = clamp(y / len, 0, 1), hw = w0 + (w1 - w0) * k; if(y < (cuff ? 0 : 2)) hw = Math.sqrt(Math.max(0, hw * hw - (cuff ? y * y * 2.6 : (y - 2) * (y - 2) * 1.15))); if(y > len) hw = Math.sqrt(Math.max(0, hw * hw - (y - len) * (y - len) * (cuff ? 99 : 2.6)));
    var x = u + .5; if(Math.abs(x) > hw || hw <= 0) return null; var n = x / hw, v = (cuff ? .6 : .57 - (y > 9 ? (y - 9) * .012 : 0)) - n * .14 - n * n * .26;
    if(cuff && y >= len - 3) return [o === 'saco' || o === 'traje' ? (y >= len - 1 ? tone(P.R.under, .7 - n * .1, u, y, .2) : tone(K, v - .03, u, y, .3)) : tone(K, v - .08 + ((u + 20) % 2 ? .08 : -.06), u, y, .2), 1];
    if(PT) v += ((u + 60) % 4 < 2 ? 1 : -1) * ((y >> 1) % 2 ? 1 : -1) * .05; else v += Math.sin(y * .9 + u * .5) * (y > len - 7 ? .07 : .03);
    return [tone(K, v, u, y, .5), 1.1]; }); }
var HANDS = {
  rest:['..55555..','.6666665.','.66666655','.66766655','.66666654','.65656454','.65656454','..5.5.4..'],
  typeA:['..55555..','.6666665.','.66666655','.66766655','.65656454','.65656454','..5...4..'],
  typeB:['..55555..','.6666665.','.66666655','.66766655','.66666654','.6.656.54','.5.5.5...'],
  open:['...6..6....','.6.66.66...','.6.66.66.6.','.6566566566','.6566566566','.6566566566','.6666666665','56666777665','66667777664','.6667777654','..566676654','...5555554.','...455554..'],
  chin:['..65......','..665.....','..665.....','..66655...','.666666655','.666665655','.565656554','..5555554.','...45554..'],
  hold:['.55555...','6666665..','66666655.','66766655.','66666665.','.5656555.','.5656554.']
};
var FLIP = {open:1, chin:1};

function make(spec){
  var P = {id:spec.id, fem:spec.fem, hair:{style:spec.hair, gris:spec.gris}, outfit:spec.outfit, glasses:spec.glasses, lentesArriba:spec.lentesArriba, pant:spec.pant || '#2E2F3A', zap:spec.zap || '#3a2a22', band:spec.band, hoop:spec.hoop, chain:spec.chain, pin:spec.pin, stubble:spec.stubble, beard:spec.beard, bigote:spec.bigote, arete:spec.arete, dije:spec.dije, redondos:spec.redondos, iris:hex(spec.iris || '#5b3a22'), iris2:mix(hex(spec.iris || '#5b3a22'), [255, 220, 170], .35),
    R:{skin:ramp(spec.skin, .82), hair:ramp(spec.hairC), top:ramp(spec.top), under:ramp(spec.under || '#F1EBE2', .9), lip:ramp(spec.lip || '#B9545C'), tie:ramp(spec.tie || '#8A2F3B'), big:ramp(spec.bigC || spec.hairC)}}; P.R.hair.gris = ramp('#A9A3A0');
  P.torso = buildTorso(P); P.up = sleeve(P, 15, P.fem ? 4.95 : 5.9, P.fem ? 4.52 : 5.52); P.lo = sleeve(P, 13, P.fem ? 4.52 : 4.9, P.fem ? 3.52 : 4.1, true); P.hands = {}; Object.keys(HANDS).forEach(function(k){ P.hands[k] = map(HANDS[k], P.R.skin, FLIP[k]); });
  if(!{corto:1, raya:1, rizocorto:1}[P.hair.style]){ var B = P.R.hair.map(function(c){ return mix(c, DK, .34); }); P.back = sprite(46, 62, 23, 43, function(u, w){ return hairBack(P, u, w) ? [hairTone(P, u, w, B), .9] : null; }); }
  if(P.glasses) P.gl = glasses(P); P.heads = {};
  P.head = function(f){ var k = [f.m, +f.b || 0, f.l, f.br, f.dn ? 1 : 0].join(); return P.heads[k] || (P.heads[k] = buildHead(P, f)); };
  return P;
}

/* ---------- movimiento ---------- */
var REST = {lx:-10, ly:29, rx:10, ry:29, hr:0, hx:0, hy:0, lb:1, rb:1, dy:0};
function actor(P, seed){ return {P:P, seed:seed || 0, s:Object.assign({}, REST), lh:'rest', rh:'rest', la:null, ra:null, m:0, b:false, l:0, br:0, dn:false, bt:1 + (seed || 0) % 3, t0:0, mode:'libre', text:''}; }
function vis(tx, i){ if(i < 0 || i >= tx.length) return 0; var v = VIS[tx[i].toLowerCase()]; return v == null ? 1 : v; }
var VIS = {a:2, 'á':2, e:1, 'é':1, i:1, 'í':1, o:3, 'ó':3, u:3, 'ú':3, m:4, b:4, p:4, ' ':0, ',':0, '.':0, '…':0};
function step(A, t, dt){ // t: segundos; A.mode: libre | trabajando | piensa | habla | muestra | saluda
  var q = Object.assign({}, REST), k = A.seed * 1.7, e = t - A.t0, md = A.mode; A.lh = A.rh = 'rest'; A.la = A.ra = null; A.br = 0; A.dn = false; A.prop = null; A.feliz = false; var look = 0, mouth = 0;
  q.dy = Math.sin(t * 1.7 + k) * .22; q.hy = Math.sin(t * 1.7 + k + .5) * .3;
  if(md === 'libre'){ var c = (t * .13 + k) % 3; look = c < 1.9 ? 0 : c < 2.4 ? 1 : -1; q.hr = look * .03 + Math.sin(t * .6 + k) * .015; q.hx = look * .4; }
  if(md === 'trabajando'){ var h = t * 11 + k, br = Math.sin(t * .8 + k) > .78; q.lx = -7.4 + Math.sin(t * 2.1 + k) * .9; q.rx = 7.2 + Math.sin(t * 1.7 + k + 2) * .9; q.ly = 29.6 - (br ? 0 : Math.abs(Math.sin(h)) * .8); q.ry = 29.6 - (br ? 0 : Math.abs(Math.sin(h + 1.7)) * .8);
    A.lh = !br && Math.sin(h) > 0 ? 'typeA' : 'typeB'; A.rh = !br && Math.sin(h + 1.7) > 0 ? 'typeB' : 'typeA'; A.dn = !br; var pan = Math.sin(t * .55 + k) > -.25; look = pan ? -1 : 0; if(pan) A.dn = false; q.hr = (pan ? -.035 : .012) + Math.sin(t * .5 + k) * .015; q.hx = pan ? -.8 : 0; q.hy += .4; }
  if(md === 'piensa'){ q.rx = 6.6; q.ry = 6.2 + Math.sin(t * 2.2) * .25; A.rh = 'chin'; A.ra = Math.PI + .22; look = -1; A.br = 2; mouth = (A.text && Math.floor(e * 14.5) < A.text.length) ? vis(A.text, Math.floor(e * 14.5)) : [5, 4, 5, 8][Math.floor(e / .9) % 4]; q.hr = -.055 + Math.sin(t * 1.1) * .012; q.hx = -.5; }
  if(md === 'habla'){ var g = Math.sin(t * 1.9 + k), g2 = Math.sin(t * 1.35 + k + 1); q.lx = -27.5 - g * 1.6; q.ly = 15 + g2 * 2.4; q.lb = -1; A.lh = 'open'; A.la = Math.PI - .55 + g * .12; if(A.both){ q.rx = 27.5 + g2 * 1.6; q.ry = 15.5 + g * 2.4; q.rb = -1; A.rh = 'open'; A.ra = Math.PI + .55 + g2 * .12; }
    q.hr = Math.sin(t * 2.4 + k) * .035; q.hx = Math.sin(t * 1.3) * .5; q.hy += Math.sin(t * 4.2) * .25; A.br = Math.sin(t * 1.1 + k) > .3 ? 1 : 0; var tx = A.text, i = Math.floor(e * 14.5); mouth = vis(tx, i); }
  if(md === 'muestra'){ q.rx = 25; q.ry = 13.5 + Math.sin(t * 2) * .5; q.rb = -1; A.rh = 'hold'; A.ra = Math.PI + .2; A.prop = 1; look = e < .9 ? 1 : 0; A.br = 1; q.hr = .035 + Math.sin(t * 1.6) * .015; var tx2 = A.text, j = Math.floor((e - .5) * 14.5); mouth = j >= 0 && j < tx2.length ? vis(tx2, j) : 0; if(j > tx2.length + 12) mouth = 0; }
  if(md === 'saluda'){ q.lx = -26; q.ly = 7 + Math.sin(t * 3) * .4; q.lb = -1; A.lh = 'open'; A.la = Math.PI - .18 + Math.sin(t * 9) * .26; A.br = 1; q.hr = -.045 + Math.sin(t * 3) * .02; var tx3 = A.text, n = Math.floor(e * 14.5); mouth = vis(tx3, n); }
  if(md === 'bebe'){ var bb = e < .5 ? 0 : e < 2.1 ? 1 : 0; q.rx = bb ? 7.6 : 15; q.ry = bb ? 1.4 + Math.sin(t * 2) * .3 : 15; q.rb = 1; A.rh = 'hold'; A.ra = Math.PI + (bb ? -.35 : .1); A.prop = 1; q.hr = bb ? .05 : .01; q.hy += bb ? -.4 : 0; if(bb && e > 1) A.feliz = 'cierra'; mouth = e > 2.2 ? 7 : 0; }
  if(md === 'telefono'){ var ha = (t * .45 + k) % 1 < .62, tl = Math.sin(t * 1.4 + k); q.rx = 13.4; q.ry = -9 + Math.sin(t * 1.9) * .3; q.rb = -1; A.rh = 'hold'; A.ra = Math.PI + .2; A.prop = 1; q.hr = .07 + Math.sin(t * 1.3 + k) * .02; q.hx = .6; look = Math.sin(t * .5 + k) > 0 ? 1 : 0; if(ha){ q.lx = -24 - tl * 1.5; q.ly = 17 + tl * 2; q.lb = -1; A.lh = 'open'; A.la = Math.PI - .5 + tl * .14; var hb = Math.floor(t * 9); mouth = [1, 2, 0, 3, 1, 4, 2, 0][(hb + (A.seed || 0)) % 8]; } else mouth = 7; A.br = ha && tl > .4 ? 1 : 0; }
  if(md === 'risa'){ var rj = Math.abs(Math.sin(t * 9 + k)), rs = e % 3.2 < 2.3; q.dy = rs ? -rj * 1.1 : 0; q.hy += rs ? -rj * .5 : 0; q.lx = -6; q.ly = 18 + rj * .8; q.rx = 8; q.ry = 19 + rj * .8; q.hr = (A.seed % 2 ? 1 : -1) * (.05 + Math.sin(t * 2.2) * .03); mouth = rs ? (Math.sin(t * 9 + k) > -.2 ? 6 : 2) : 7; A.feliz = rs ? 2 : 0; }
  if(md === 'estira'){ var es = Math.min(1, e / .7) * Math.min(1, Math.max(0, (3 - e) / .6)); q.lx = -10 - 5 * es; q.ly = 29 - 46 * es; q.rx = 10 + 5 * es; q.ry = 29 - 46 * es; q.lb = q.rb = -1; q.hr = Math.sin(t * 1.3) * .04 * es; A.feliz = es > .7 ? 'cierra' : 0; mouth = es > .7 ? 3 : 0; }
  var fala = function(q0){ var n0 = Math.floor(e * 14.5); return n0 < (A.text || '').length ? vis(A.text, n0) : q0; };
  if(md === 'gusta'){ var gs = Math.abs(Math.sin(e * 5)); q.lx = -21; q.ly = 9 - gs * 1.4; q.lb = -1; A.lh = 'open'; A.la = Math.PI - .3 + Math.sin(t * 6) * .12; q.rx = 21; q.ry = 9 - gs * 1.4; q.rb = -1; A.rh = 'open'; A.ra = Math.PI + .3 - Math.sin(t * 6) * .12; q.dy = -gs * .8; q.hr = Math.sin(t * 3) * .05; A.br = 1; mouth = fala(6); if(mouth === 6 || mouth === 0) A.feliz = 2; }
  if(md === 'mala'){ q.rx = 9.4; q.ry = -1.5; q.rb = -.9; A.rh = 'chin'; A.ra = Math.PI + .5; q.hr = .05 + Math.sin(t * 2.6) * .035 * (e > 1 ? 1 : 0); q.hy += .8; A.br = -1; look = e % 3 < 1.6 ? 0 : 1; mouth = fala(8); }
  if(md === 'sorpresa'){ var sp0 = Math.max(0, 1 - e * 3); q.dy = -sp0 * 2; q.hy -= sp0 * 1.5; q.rx = 20; q.ry = 10; q.rb = -1; A.rh = 'open'; A.ra = Math.PI + .35; A.br = 1; mouth = fala(e < 1.2 ? 3 : 7); }
  if(md === 'asiente'){ q.hy += Math.sin(e * 9) * 1.1 * Math.max(0, 1 - e / 1.6); mouth = 7; A.br = 1; }
  var sp = 1 - Math.exp(-Math.max(0, dt) * 9); for(var z in q){ var fast = md === 'trabajando' && (z === 'ly' || z === 'ry'); A.s[z] += (q[z] - A.s[z]) * (fast ? Math.min(1, sp * 2.4) : sp); }
  A.l = look; A.m = mouth; /* parpadeo: cada quien a su ritmo; a veces dos seguidos */ var db = t - A.bt; A.b = db >= 0 && db < .16 ? 1 : 0; if(db > .16){ var hh = hash(Math.floor(t * 10), A.seed, 1); A.bt = !A.doble && hh > .72 ? t + .16 : t + 1.6 + hh * 3.6 + (A.seed % 5) * .22; A.doble = !A.doble && hh > .72; } if(A.feliz) A.b = A.feliz === 2 ? 2 : 1;
}
function ik(sx, sy, tx, ty, L1, L2, side, bend){ var dx = tx - sx, dy = ty - sy, d = clamp(Math.hypot(dx, dy), 3, L1 + L2 - .02), a = Math.atan2(dy, dx), c = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)); a += side * c * bend; return [sx + Math.cos(a) * L1, sy + Math.sin(a) * L1]; }
function arm(g, A, side){ var P = A.P, s = A.s, sx = side * (P.fem ? 14.2 : 15.8), sy = 6.5 + s.dy, tx = side < 0 ? s.lx : s.rx, ty = side < 0 ? s.ly : s.ry, E = ik(sx, sy, tx, ty, 15, 13.4, side < 0 ? 1 : -1, side < 0 ? s.lb : s.rb);
  var a1 = Math.atan2(E[1] - sy, E[0] - sx) - Math.PI / 2, a2 = Math.atan2(ty - E[1], tx - E[0]) - Math.PI / 2, hn = side < 0 ? A.lh : A.rh, ha = side < 0 ? A.la : A.ra;
  put(g, P.up, sx, sy, a1); var hd = P.hands[hn]; var flat = hn === 'rest' || hn.indexOf('type') === 0;
  var ante = A.mode === 'bebe'; if(hn === 'hold' && A.prop && A.drawProp && !ante) A.drawProp(g, tx, ty, A);
  put(g, hd, tx, ty - .6, ha == null ? (flat ? a2 * .35 : a2) : ha - 0, side > 0 ? -1 : 1);
  put(g, P.lo, E[0], E[1], a2); if(ante && hn === 'hold' && A.prop && A.drawProp) A.drawProp(g, tx, ty, A); }
/* dibuja al agente con el cuello en (x,y) y u unidades por pixel; mid() pinta el escritorio entre el cuerpo y las manos */
function draw(g, A, x, y, u, mid){ var P = A.P, s = A.s, hy = s.hy + s.dy; g.save(); g.translate(x, y); g.scale(u, u); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if(P.back){ g.save(); g.translate(s.hx, hy); g.rotate(s.hr); put(g, P.back, 0, 0); g.restore(); }
  put(g, P.torso, 0, s.dy);
  g.save(); g.translate(s.hx, hy); g.rotate(s.hr); put(g, P.head({m:A.m, b:A.b, l:A.l, br:A.br, dn:A.dn}), 0, 0); if(P.gl) put(g, P.gl, 0, -20); g.restore();
  if(mid){ g.restore(); mid(); g.save(); g.translate(x, y); g.scale(u, u); }
  if(!A.manosAparte){ arm(g, A, -1); arm(g, A, 1); } g.restore(); }
function manos(g, A, x, y, u){ g.save(); g.translate(x, y); g.scale(u, u); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; arm(g, A, -1); arm(g, A, 1); g.restore(); }

/* ---------- cuerpo entero: caminar de frente, de lado y de espaldas ---------- */
function curva(pts, w){ if(w <= pts[0][0]) return pts[0][1]; for(var i = 1; i < pts.length; i++) if(w <= pts[i][0]){ var a = pts[i - 1], b = pts[i]; return a[1] + (b[1] - a[1]) * (w - a[0]) / (b[0] - a[0]); } return pts[pts.length - 1][1]; }
var FRENTE = [[-31, 5], [-29, 8.4], [-26, 10], [-22, 10.6], [-20, 10.4], [-18, 9.6], [-15, 9.8], [-13, 11], [-11, 12.7], [-10, 12.6], [-9, 10.6], [-8, 10.8], [-7, 11.2], [-6, 10.6], [-5, 10.9], [-4, 10.2], [-3, 8.6], [-2, 5]];
function craneo(u, w){ return Math.hypot((u + 1.6) / 12.6, (w + 21.5) / 14) < 1; }
/* pelo visto de lado (mira a la derecha) */
function pelo(P, u, w){ var st = P.hair.style, e = Math.hypot((u + 1.8) / 14, (w + 21.5) / 14.6), top = e < 1 + (hash(u, 1, 3) - .5) * .05, hl = st === 'lacio' || st === 'flequillo' ? -20.4 : st === 'corto' ? -24.4 : st === 'cola' || st === 'mono' ? -26.4 : -25;
  var hacia = w < hl + (u < 6 ? (6 - u) * .55 : 0) && u > 1.5, sien = u <= 1.5 && u > -4 && w < -17.5, nuca = u <= -4 && w < (P.fem ? -6 : -9) + (u + 12) * .1;
  if(st === 'afro'){ var r = Math.hypot(u + 2, (w + 26) * 1.02), rr = 18.2 + (hash(Math.round(Math.atan2(w + 26, u) * 7), 3, 1) - .5) * 1.8; return r < rr && !(u > 1.5 && w > -24.4 + (6 - Math.min(6, u)) * .5) && !(u > -4 && w > -17); }
  if(st === 'corto') return (e < 1.02 && (hacia || sien || nuca)) || (w < -31 && w > -38.4 + Math.abs(u - 4) * .55 + (hash(u >> 1, 6, 2) - .5) * 1.4 && u > -7 && u < 12.4);
  if(st === 'rizocorto') return Math.hypot((u + 1.8) / 14.6, (w + 22) / 15.4) < 1 + (hash(u >> 1, w >> 1, 3) - .5) * .1 && (hacia || sien || nuca);
  if(st === 'raya') return top && (hacia || sien || nuca);
  if(st === 'lacio') return top && (hacia || u <= 1.5) || (w >= -24 && w <= 9 + (hash(u, 0, 4) - .5) * 2 && u > -14.4 && u < 1.6);
  if(st === 'bob' || st === 'flequillo') return top && (hacia || u <= 2) || (w >= -24 && w <= -4.4 && u > -15 - (w > -14 ? .6 : 0) && u < 2.4 + (w > -11 ? (w + 11) * .3 : 0));
  if(st === 'ondas'){ var wv = Math.sin(w * .34) * 1.3; return e < 1.05 && (hacia || u <= 1.5) || (w >= -24 && w <= 11 + (hash(u, 0, 4) - .5) * 4 && u > -15.4 - wv && u < 1.2 + wv * .6); }
  if(st === 'rizos'){ var o = (hash(Math.floor((w + 90) / 3), 1, 3) - .5) * 2.4; return e < 1.12 && (hacia || u <= 2) || (w >= -24 && w <= 4 + (hash(u >> 1, 1, 6) - .5) * 5 && u > -17 - o && u < 2 + o); }
  if(st === 'cola') return top && (hacia || sien || nuca) || (w >= -31 && w <= 3 && Math.abs(u + 14.6 + Math.sin((w + 31) / 34 * 3) * 3.4) < 4.6 * Math.sin(Math.min(1, (w + 34) / 36 * .92 + .16) * 3.1) + .6);
  if(st === 'mono') return top && (hacia || sien || nuca) || Math.hypot(u + 13.4, (w + 9) * 1.05) < 6.3;
  if(st === 'trenza') return top && (hacia || sien || nuca) || (w >= -14 && w <= 17 && Math.abs(u + 9.4) <= (w > 14 ? 2 : 3.4 + (((w + 40) % 5) < 1 ? -.9 : 0)));
  return top && (hacia || sien || nuca); }
function headSide(P, f){ var S = P.R.skin, HR = P.R.hair, LIP = P.R.lip, ink = [34, 20, 28], hd = P.band ? ramp(P.band) : null, gl = P.glasses ? hex(P.glasses) : null;
  return sprite(50, 62, 28, 43, function(u, w){
    if(P.lentesArriba && w >= -33 && w <= -29 && u > 1 && u < 12.4 && !(w === -29 && u > 11)) return [w === -33 ? [90, 60, 70] : u > 6 ? [38, 28, 36] : [58, 44, 52], .5];
    if(gl){ if(w === -19 && u >= -2 && u <= 10) return [gl, .4]; if(u >= 4 && u <= 11 && w >= -20 && w <= -12 && (u === 4 || u === 11 || w === -20 || w === -12) && !((u === 4 || u === 11) && (w === -20 || w === -12))) return [gl, .4]; }
    if(pelo(P, u, w)){ if(hd && P.hair.style === 'afro' && w > -30 + (u < 0 ? -u * .12 : 0) && w <= -25.4 + (u < 0 ? -u * .12 : 0) && u > -17){ var p = ((u + 60) % 4 < 2) !== ((w + 60) % 4 < 2); return [tone(hd, .5 + (p ? .16 : -.06) + u * .008, u, w, .3), 1]; } if(P.hair.gris) return [mix(hairTone(P, clamp(u - 1, -6, 6), w, HR), HR.gris[6], u > -13 && u < 2 && w > -25 ? (hash(u, w, 5) < .82 ? .62 : .15) * clamp((w + 26) / 5, .3, 1) : 0), .9]; return [hairTone(P, u - 4, w, HR), .9]; }
    if(P.hoop && Math.abs(u + 1) <= 3 && w >= -12 && w <= -5){ var ring = Math.hypot(u + 1, w + 8.6); if(ring > 1.7 && ring < 2.9) return [mix([226, 170, 70], [255, 224, 150], w < -9 ? .7 : .1), .6]; }
    if(P.arete && Math.hypot(u + 1, (w + 9) * .7) < 1.6) return [w < -9 ? [250, 226, 160] : hex(P.arete), .6];
    if(u >= -3 && u <= 1 && w >= -18 && w <= -12 && !((u === -3 || u === 1) && (w === -18 || w === -12))) return [tone(S, u === -1 && w > -17 && w < -13 ? .34 : .52, u, w, .3), .8];
    var fr = curva(FRENTE, w), at = w > -9 ? -3 - (w + 9) * .1 : w > -14 ? -7 + (w + 9) * .5 : -12; if(w < -31 || w > -2 || u > fr || u < at) return null; if(w < -14 && !craneo(u, w) && u < 0) return null;
    var v = .62 + (u - 2) * .012 - (w > -6 ? (w + 6) * .06 : 0) - (u < 0 ? .1 : 0);
    if(u >= 6 && u <= 9 && w >= -12 && w <= -10) return [mix(tone(S, v, u, w, .3), LIP[5], .24), .8];
    if(P.beard){ var mo = w === -8 && u > 6; if((w > -11 + (u > 4 ? (u - 4) * .55 : 0) && !(w >= -7 && w <= -5 && u > 8)) || (u < 3 && w > -17) || mo) return [tone(HR, .42 + (hash(u, w, 8) - .5) * .16, u, w, .5), .9]; }
    if(P.bigote && (w === -8 || w === -7) && u >= 7) return [tone(P.R.big, .46, u, w, .4), .7];
    if(P.stubble && (w > -9 && u < 9 || u < 3 && w > -15)) v -= .1 + hash(u, w, 8) * .07;
    if(u >= 4 && u <= 9 && w === (u > 5 && u < 9 ? -22 : -21)) return [tone(HR, .24, u, w, .3), .5]; if(!P.fem && u >= 4 && u <= 8 && w === -21) return [tone(HR, .26, u, w, .3), .5];
    if(f.b){ if(w === -14 && u >= 5 && u <= 9) return [ink, .3]; }
    else { if(w === -18 && u >= 5 && u <= 9) return [ink, .3]; if(P.fem && w === -17 && u === 4) return [ink, .3]; if(w >= -17 && w <= -14 && u >= 6 && u <= 9) return [u >= 8 ? (w === -17 && u === 8 ? [255, 255, 255] : w === -14 ? P.iris2 : u === 9 || w === -16 ? [32, 21, 27] : P.iris) : [248, 244, 240], .3]; }
    if(w === -9 && u >= 10) return [tone(S, v - .2, u, w, .2), .7];
    var lp = P.fem ? LIP[4] : mix(S[3], LIP[4], .35), d = [70, 22, 34];
    if(f.m >= 1 && f.m <= 3 || f.m === 6){ if(w === -7 && u >= 8) return [lp, .4]; if(w >= -6 && w <= -5 && u >= 8) return [w === -6 && u > 9 ? [250, 244, 236] : d, .3]; if(w === -4 && u >= 8) return [lp, .4]; }
    else { if(w === -6 && u >= 7) return [mix(lp, d, .35), .4]; if(P.fem && (w === -7 || w === -5) && u >= 9) return [LIP[w === -7 ? 5 : 6], .5]; }
    return [tone(S, v, u, w, .5), .8]; }); }
function headBack(P){ var S = P.R.skin, HR = P.R.hair, st = P.hair.style, hd = P.band ? ramp(P.band) : null; return sprite(50, 62, 25, 43, function(u, w){ var a = Math.abs(u), hw = faceHW(w), corto = {corto:1, raya:1, rizocorto:1, cola:1, mono:1, trenza:1}[st];
    if(st === 'cola' && w > -34 && w <= 2 && a < 5.6 * Math.sin(Math.min(1, (w + 37) / 40 * .9 + .12) * 3.1) + .4) return [hairTone(P, u + 3, w, HR), .9]; if(st === 'cola' && w === -33 && a < 3) return [[40, 28, 34], .5];
    if(st === 'mono' && Math.hypot(u, (w + 11) * 1.06) < 7) return [hairTone(P, u * 1.4 + 3, w * 1.3, HR), .9]; if(st === 'trenza' && w > -14 && w <= 17 && a <= (w > 14 ? 2 : 3.6 + (((w + 40) % 5) < 1 ? -.9 : 0))) return [hairTone(P, u + 9.6, Math.max(-7, w), HR), .9];
    if(P.hoop && a >= 11 && a <= 17 && w >= -12 && w <= -5){ var ring = Math.hypot(a - 14, w + 8.6); if(ring > 1.7 && ring < 2.9) return [[236, 186, 90], .6]; }
    var H = hairFront(P, u, w) || hairBack(P, u, w) && !corto || (a <= Math.max(hw, 11) + .6 && w > -33 && w < (corto ? -10.5 + a * .12 : -6)) || (hw > 0 && w < -28 && a <= hw + 1);
    if(H && !(st === 'trenza' && w > -9)){ if(hd && Math.abs(w + 23) < 2.4 && a < 17){ var p = ((u + 60) % 4 < 2) !== ((w + 60) % 4 < 2); return [tone(hd, .46 + (p ? .16 : -.06) - a * .012, u, w, .3), 1]; } var lz = {lacio:1, ondas:1, bob:1, flequillo:1, rizos:1}[st], tn = hairTone(P, u, w, HR); return [mix(tn, DK, lz && w > -12 ? .12 : .05), .9]; }
    if(a > 11.4 && a <= 14 && w >= -18 && w <= -12 && corto) return [tone(S, .46, u, w, .4), .8]; if(a > (w > -8 ? 5.4 : hw) || w > 1) return null; if(w < -31) return null; return [tone(S, .44 - (w > -8 ? .1 : 0) - a * .01, u, w, .4), .8]; }); }
/* torso de lado y de espaldas */
var ABIERTO = {cardigan:34, saco:17, bomber:34, campo:34, traje:18, gabardina:8};
function torsoSide(P){ var K = P.R.top, U = P.R.under, S = P.R.skin, o = P.outfit, L = o === 'gabardina' ? 52 : 33; return sprite(30, L + 9, 15, 8, function(u, y){ if(y < 1){ if(o === 'sudadera' && u >= -9 && u <= -1 && y > -5 && y > -5 + Math.abs(u + 5) * .5) return [tone(K, .5 + u * .02, u, y, .4), 1]; if((o === 'cuelloalto') && y > -5 && Math.abs(u) < 5) return [tone(K, .5 + u * .03, u, y, .2), 1]; return u >= -4 && u <= 4 && y > -7 ? [tone(S, .4 + u * .03, u, y, .4), .8] : null; }
    var fr = curva([[1, 5], [4, 7.4], [10, 9.6], [18, 9], [28, 9.4], [52, 11.4]], y) + (P.fem && y > 7 && y < 16 ? .9 : 0), at = -curva([[1, 5], [4, 7.6], [10, 9.4], [20, 8], [30, 9.4], [52, 11]], y); if(u > fr || u < at || y > L) return null;
    var v = .56 + (u + 2) * .016 - (y > 24 ? (y - 24) * .008 : 0) - (y < 3 ? .06 : 0); if(ABIERTO[o] && u > fr - 2.6 + (ABIERTO[o] < 30 ? y * 2.4 / ABIERTO[o] : 0) && y > 1 && y < ABIERTO[o]) return [tone(U, .66, u, y, .4), .9]; if(ABIERTO[o] && u > fr - 4.4 + (ABIERTO[o] < 30 ? y * 2.4 / ABIERTO[o] : 0) && y < Math.min(32, ABIERTO[o] + 2)) return [tone(K, v - .16, u, y, .2), 1];
    if(o === 'chaleco') return y > 29 || u > fr - 2 && y < 9 ? [tone(K, v + .1, u, y, .3), 1] : [tone(U, v, u, y, .4), 1]; if(o === 'gabardina' && y >= 21 && y <= 24) return [tone(K, .3 + (y === 21 ? .1 : 0), u, y, .2), 1]; if((o === 'bomber' || o === 'sudadera' || o === 'sueter' || o === 'cuelloalto') && y > L - 4) return [tone(K, v - .08 + ((u + 40) % 2 ? .08 : -.05), u, y, .2), 1];
    v += o0(P) ? punto(u, y) : Math.sin(u * .5 + y * .33) * .03; return [tone(K, v, u, y, .5), 1.1]; }); }
function torsoBack(P){ var K = P.R.top, U = P.R.under, S = P.R.skin, o = P.outfit, L = o === 'gabardina' ? 52 : 33; return sprite(48, L + 9, 24, 8, function(u, y){ var a = Math.abs(u); if(y < 1){ if(o === 'sudadera' && a < 9 - Math.max(0, -y) && y > -6) return [tone(K, .5 - a * .02, u, y, .4), 1]; if({saco:1, traje:1, gabardina:1, campo:1, mezclilla:1, cuelloalto:1, chaleco:1}[o] && a < 6.4 && y > -4) return [tone(K, o === 'chaleco' ? .74 : .62 - a * .03 - (y === 0 ? .2 : 0), u, y, .2), 1]; return a <= 4.6 && y >= -7 ? [tone(S, .36, u, y, .4), .8] : null; } if(y > L) return null; var v = o === 'gabardina' && y > 30 ? (a > torsoHW(P, 30) + (y - 30) * .14 ? null : .52 - a * .012) : base(P, u, y); if(v == null) return null; v -= .07;
    if(o === 'chaleco') return [y < 30 ? tone(a > 13 && y < 14 ? K : U, v, u, y, .4) : tone(K, v + .1, u, y, .3), 1]; if(o === 'sudadera' && y < 13 && a < 9.4 - Math.max(0, y - 6) * 1.2) return [tone(K, v + (y > 10 - a * .5 ? -.2 : .1), u, y, .3), 1]; if((o === 'saco' || o === 'traje' || o === 'gabardina') && u === 0 && y > 2) return [tone(K, v - .16, u, y, .2), 1]; if(o === 'gabardina' && y >= 21 && y <= 24) return [tone(K, .26 + (y === 21 ? .1 : 0), u, y, .2), 1]; if((o === 'campo' || o === 'mezclilla') && y === 9) return [tone(K, v - .16, u, y, .2), 1];
    if((o === 'bomber' || o === 'sudadera' || o === 'sueter' || o === 'cuelloalto') && y > L - 4) return [tone(K, v - .08 + ((u + 40) % 2 ? .08 : -.05), u, y, .2), 1]; v += o0(P) ? punto(u, y) : Math.sin(u * .5 + y * .33) * .03; return [tone(K, v, u, y, .5), 1.1]; }); }
function pierna(R, len, w0, w1, k){ return sprite(16, len + 7, 8, 3, function(u, y){ var q = clamp(y / len, 0, 1), hw = w0 + (w1 - w0) * q; if(y < 1) hw = Math.sqrt(Math.max(0, hw * hw - (y - 1) * (y - 1) * 1.2)); if(y > len) hw = Math.sqrt(Math.max(0, hw * hw - (y - len) * (y - len) * 2)); var x = u + .5; if(Math.abs(x) > hw) return null; var n = x / hw; return [tone(R, .56 - n * .13 - n * n * .22 - (k || 0) + Math.sin(y * .8 + u * .4) * .03, u, y, .5), 1]; }); }
function zapato(R, side){ var W = side ? 16 : 11; return sprite(W, 8, side ? 5 : 5, 1, function(u, y){ if(side){ if(u < -4 || u > 9 || y < -1 || y > 5) return null; if(y < 1 && u > 3 || y < 2 && u > 6 || y === 2 && u > 8) return null; if(y >= 5) return [[238, 232, 224], .6]; return [tone(R, .52 + (y === 1 || (y === 2 && u > 3) ? .2 : 0) - u * .01, u, y, .3), .9]; } var a = Math.abs(u); if(a > 4.6 || y < -1 || y > 5 || (y === -1 && a > 3) || (y === 5 && a > 4)) return null; if(y >= 5) return [[238, 232, 224], .6]; return [tone(R, .54 + (y === 1 ? .16 : 0) - a * .03, u, y, .3), .9]; }); }
function cuerpo(P){ if(P.full) return P.full; var pr = ramp(P.pant), zr = ramp(P.zap), F = P.full = {tl:torsoSide(P), tb:torsoBack(P), hb:headBack(P), hs:{}, m1:pierna(pr, 16, 6.4, 5.2), m2:pierna(pr, 16, 5.1, 4.1), n1:pierna(pr, 16, 6.4, 5.2, .14), n2:pierna(pr, 16, 5.1, 4.1, .14), zs:zapato(zr, true), zf:zapato(zr, false)};
  F.head = function(f){ var k = f.m + (f.b ? 'b' : 'a'); return F.hs[k] || (F.hs[k] = headSide(P, f)); };
  F.up2 = sleeve({R:{top:P.R.top.map(function(c){ return mix(c, DK, .28); }), under:P.R.under}, outfit:P.outfit}, 15, P.fem ? 4.95 : 5.9, P.fem ? 4.5 : 5.5); F.lo2 = sleeve({R:{top:P.R.top.map(function(c){ return mix(c, DK, .28); }), under:P.R.under}, outfit:P.outfit}, 13, P.fem ? 4.5 : 4.9, P.fem ? 3.5 : 4.1, true); return F; }
/* A.paso: avance del paso en radianes; dir: 'f' de frente, 'b' de espaldas, 'r' y 'l' de lado. Los pies quedan en (x, y). */
var CAD = 30, LARGO = 32, ALTO = CAD + LARGO + 4;
function camina(g, A, x, y, u, dir, andando){ var P = A.P, F = cuerpo(P), p = A.paso || 0, on = andando ? 1 : 0, bob = on ? -Math.abs(Math.sin(p)) * 1.3 : 0, s = A.s, i;
  g.save(); g.translate(x, y); g.scale(dir === 'l' ? -u : u, u); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(0, -ALTO + bob);
  var cabeza = {m:A.m, b:A.b, l:0, br:0, dn:false};
  if(dir === 'r' || dir === 'l'){
    var leg = function(ph, far){ var t1 = on ? Math.sin(ph) * .52 : (far ? .05 : -.05), kn = on ? Math.max(0, Math.cos(ph)) * .95 + .08 : .04, a = far ? F.n1 : F.m1, b = far ? F.n2 : F.m2, kx = Math.sin(t1) * 15.4, ky = CAD + Math.cos(t1) * 15.4, t2 = t1 - kn, fx = kx + Math.sin(t2) * 15.6, fy = ky + Math.cos(t2) * 15.6; put(g, F.zs, fx, fy - 1, -t2 * .55 + (on ? Math.max(0, -Math.sin(ph)) * .25 : 0)); put(g, b, kx, ky, -t2); put(g, a, 0, CAD, -t1); };
    var brazo = function(ph, far){ var w = on ? Math.sin(ph) * .5 : 0, sx = far ? 1 : -.5, sy = 7, a1, a2, hx, hy; if(A.carga){ a1 = far ? .5 : .38; a2 = 1.42; } else { a1 = w; a2 = w + .3 + (on ? .16 : 0); } var ex = sx + Math.sin(a1) * 14, ey = sy + Math.cos(a1) * 14; hx = ex + Math.sin(a2) * 13; hy = ey + Math.cos(a2) * 13; put(g, far ? F.up2 : P.up, sx, sy, -a1); put(g, P.hands.rest, hx, hy - .6, -a2 * .8); put(g, far ? F.lo2 : P.lo, ex, ey, -a2); return [hx, hy]; };
    var h2 = brazo(p + Math.PI, true); if(P.outfit === 'gabardina'){ leg(p, true); leg(p + Math.PI, false); put(g, F.tl, 0, 0); } else { leg(p, true); leg(p + Math.PI, false); put(g, F.tl, 0, 0); }
    if(A.carga) A.carga(g, h2[0] + 3, h2[1] - 3, 's');
    g.save(); g.translate(.6, 0); g.rotate(on ? .03 : 0); put(g, F.head(cabeza), 0, 0); g.restore(); brazo(p, false);
  } else { var back = dir === 'b';
    var pata = function(sd){ var ph = p + (sd > 0 ? Math.PI : 0), up = on ? Math.max(0, Math.sin(ph)) : 0, k = 1 - up * .2, X = sd * 7; g.save(); g.translate(X, CAD); g.scale(1, k); put(g, F.m1, 0, 0); put(g, F.m2, 0, 15.4); g.restore(); put(g, F.zf, X, CAD + 31 * k - 1); };
    pata(-1); pata(1);
    var bz = function(sd, front){ var ph = p + (sd > 0 ? 0 : Math.PI), w = on ? Math.sin(ph) : 0, sx = sd * (P.fem ? 14.2 : 15.8), a1 = -sd * .12, len = 1 - Math.abs(w) * .07, ex, ey; g.save(); g.translate(sx, 7); if(A.carga && !back){ var E = ik(0, 0, -sx + sd * 8, 17, 15, 13.4, sd < 0 ? 1 : -1, 1), q1 = Math.atan2(E[1], E[0]) - Math.PI / 2, q2 = Math.atan2(17 - E[1], -sx + sd * 8 - E[0]) - Math.PI / 2; put(g, P.up, 0, 0, q1); put(g, P.hands.rest, -sx + sd * 8, 16.4, q2 * .6, sd > 0 ? -1 : 1); put(g, P.lo, E[0], E[1], q2); } else { g.scale(1, len); put(g, P.up, 0, 0, a1); ex = -Math.sin(a1) * 14; ey = Math.cos(a1) * 14; put(g, P.hands.rest, ex - sd * .6 , ey + 12.4 + w * .8, 0, sd > 0 ? -1 : 1); put(g, P.lo, ex, ey, sd * .03); } g.restore(); };
    if(back){ bz(-1); bz(1); put(g, F.tb, 0, 0); put(g, F.hb, 0, 0); }
    else { if(P.back) put(g, P.back, 0, 0); g.save(); if(P.outfit !== 'gabardina'){ g.beginPath(); g.rect(-30, -20, 60, 20 + 33.2); g.clip(); } put(g, P.torso, 0, 0); g.restore(); if(A.pose){ g.translate(0, s.dy); g.save(); g.translate(s.hx, s.hy); g.rotate(s.hr); put(g, P.head({m:A.m, b:A.b, l:A.l, br:A.br, dn:false}), 0, 0); if(P.gl) put(g, P.gl, 0, -20); g.restore(); var d0 = s.dy; s.dy = 0; arm(g, A, -1); arm(g, A, 1); s.dy = d0; } else if(A.carga){ put(g, P.head(cabeza), 0, 0); if(P.gl) put(g, P.gl, 0, -20); A.carga(g, 0, 18, 'f'); bz(-1); bz(1); } else { bz(-1); bz(1); put(g, P.head(cabeza), 0, 0); if(P.gl) put(g, P.gl, 0, -20); } } }
  g.restore(); }

var CAST = {
  lia:{id:'lia', pant:'#4A5876', zap:'#F0E7DA', fem:true, hair:'ondas', hairC:'#6E3B22', skin:'#D9A078', top:'#D9982A', under:'#F4EEE4', outfit:'cardigan', chain:true, iris:'#6b4423', lip:'#B94F55'},
  nico:{id:'nico', pant:'#2B2F3A', zap:'#E9E4F2', fem:false, hair:'corto', hairC:'#7A5230', skin:'#EDC09A', top:'#6A4BC8', under:'#E9E4F2', outfit:'sudadera', glasses:'#1E1B26', stubble:true, iris:'#4a6a52', lip:'#B06A5C'},
  elena:{id:'elena', pant:'#1B5F7C', zap:'#6A3E26', fem:true, hair:'afro', hairC:'#38241C', skin:'#8E5A3C', top:'#1B8FB3', under:'#F3E3CC', outfit:'saco', band:'#E07A3C', hoop:true, pin:true, iris:'#3a2216', lip:'#A23E4B'},
  maya:{id:'maya', pant:'#3A3458', zap:'#8A2F4B', fem:true, hair:'lacio', hairC:'#2A1A18', skin:'#C98E6B', top:'#D6457A', under:'#F6DCE4', outfit:'sueter', arete:'#E8B04A', iris:'#4a2c1c', lip:'#C2415E'},
  dani:{id:'dani', pant:'#33293A', zap:'#F0E7DA', fem:true, hair:'cola', hairC:'#5B3220', skin:'#EBC1A2', top:'#D9482F', under:'#2B2730', outfit:'bomber', hoop:true, iris:'#5f7a4a', lip:'#C4534F'},
  iris:{id:'iris', pant:'#4B4038', zap:'#2A2F33', fem:true, hair:'bob', hairC:'#B5532A', skin:'#F2D0B3', top:'#2F9E6F', outfit:'cuelloalto', dije:true, iris:'#3f7f86', lip:'#C65A55'},
  bruno:{id:'bruno', pant:'#7A6A52', zap:'#5A3820', hair:'corto', hairC:'#B98B4E', skin:'#F0CFAE', top:'#EDE3D4', under:'#8F5A2B', outfit:'chaleco', beard:true, iris:'#4d6f8a', lip:'#B06A5C'},
  tomas:{id:'tomas', pant:'#2F4A9C', zap:'#2A1D18', hair:'raya', gris:true, hairC:'#4A3F3B', skin:'#D9A47E', top:'#3F62CC', under:'#F3F1EE', outfit:'traje', tie:'#C98B2E', bigote:true, bigC:'#6B5F5A', glasses:'#3A2C22', iris:'#3e2a1c', lip:'#A85F52'},
  renata:{id:'renata', pant:'#2C2746', zap:'#A83C87', fem:true, hair:'mono', hairC:'#1E1615', skin:'#A9714F', top:'#A83C87', under:'#F0C6DF', outfit:'lazo', arete:'#F0C24F', iris:'#3a2216', lip:'#B23A58'},
  victoria:{id:'victoria', pant:'#0B5F4E', zap:'#3A2A22', fem:true, hair:'trenza', hairC:'#3A2A26', skin:'#F2D0B3', top:'#0E7C66', under:'#F6F1E8', outfit:'saco', glasses:'#C08A3A', redondos:true, iris:'#5a4326', lip:'#B84C58'},
  mateo:{id:'mateo', pant:'#7A6440', zap:'#4B3222', hair:'rizocorto', hairC:'#33221A', skin:'#E0B48F', top:'#6B7A2F', under:'#F2EDE4', outfit:'campo', stubble:true, iris:'#4b3420', lip:'#AF6656'},
  sofia:{id:'sofia', pant:'#2E3F60', zap:'#F0E7DA', fem:true, hair:'rizos', hairC:'#4A2C1F', skin:'#C98E6B', top:'#4A6E9C', outfit:'mezclilla', arete:'#5FC2C9', iris:'#4a2c1c', lip:'#B84E54'},
  rita:{id:'rita', pant:'#2B2A33', zap:'#8E2432', fem:true, hair:'flequillo', hairC:'#241A1E', skin:'#E3B48E', top:'#C9A06A', under:'#9E2A3C', outfit:'gabardina', arete:'#E8B04A', lentesArriba:true, iris:'#3f5b46', lip:'#B3283C'}
};
root.AgentesPixel = {camina:camina, manos:manos, ALTO:ALTO, make:make, actor:actor, step:step, draw:draw, CAST:CAST, ramp:ramp, hash:hash, setCanvas:function(f){ mk = f; }};
})(typeof window !== 'undefined' ? window : globalThis);
