/* Voces cortas y sonidos de la oficina. Todo son archivos ya grabados: aquí no se genera nada.
   Una sola bocina apaga todo, y se recuerda por persona. Si el navegador todavía no deja sonar, se queda callado sin error. */
(function(root){
'use strict';
if(root.BLSonido) return;
var BASE = (document.currentScript && document.currentScript.src || 'oficina/sonidos.js').replace(/[^/]*$/, ''), ctx = null, buf = {}, voz = null, oyen = [];
function lee(k){ try{ return localStorage.getItem(k) || ''; }catch(e){ return ''; } }
function llave(){ return 'bl-bocina:' + lee('bl-bocina-de'); }
function on(){ return lee(llave()) !== 'no'; }
function pon(b){ try{ localStorage.setItem(llave(), b ? 'si' : 'no'); }catch(e){} if(!b) calla(); oyen.forEach(function(f){ f(!!b); }); }
/* solo se abre cuando la persona ya tocó algo: antes, el navegador no deja */
function abre(){ var u = navigator.userActivation, C = root.AudioContext || root.webkitAudioContext; if(!C || (u && !u.hasBeenActive)) return null; try{ if(!ctx) ctx = new C(); if(ctx.state === 'suspended') ctx.resume().catch(function(){}); }catch(e){ return null; } return ctx; }
function trae(ruta){ return buf[ruta] || (buf[ruta] = fetch(BASE + ruta + '.mp3').then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a){ return new Promise(function(ok, no){ ctx.decodeAudioData(a, ok, no); }); }).catch(function(e){ delete buf[ruta]; throw e; })); }
function suena(ruta, vol){ if(!on() || !abre()) return Promise.resolve(null); return trae(ruta).then(function(b){ if(!on() || ctx.state !== 'running') return null; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(ctx.destination); s.start(); return {s:s, g:g, b:b}; }).catch(function(){ return null; }); }
function calla(){ if(voz){ try{ voz.g.gain.setTargetAtTime(0, ctx.currentTime, .03); voz.s.stop(ctx.currentTime + .15); }catch(e){} voz = null; } }
/* qué tan fuerte suena en cada instante, de 0 a 1: con eso se mueve la boca */
function onda(b){ if(b._o) return b._o; var d = b.getChannelData(0), p = Math.floor(b.sampleRate / 30), L = [], mx = .001; for(var i = 0; i < d.length; i += p){ var s = 0, n = Math.min(p, d.length - i); for(var k = 0; k < n; k += 4) s += d[i + k] * d[i + k]; s = Math.sqrt(s / (n / 4)); L.push(s); if(s > mx) mx = s; } return b._o = L.map(function(v){ return Math.min(1, v / mx * 1.25); }); }
root.BLSonido = {on:on, pon:pon, calla:calla, cambia:function(f){ oyen.push(f); },
  de:function(quien){ try{ localStorage.setItem('bl-bocina-de', String(quien || '')); }catch(e){} },
  ocupada:function(){ return !!voz; },
  /* una frase grabada; nunca dos a la vez */
  voz:function(clave){ calla(); return suena('voces/' + clave, .9).then(function(r){ if(!r) return null; voz = r; r.s.onended = function(){ if(voz === r) voz = null; }; var L = onda(r.b); return {dur:r.b.duration, boca:function(t){ return L[Math.max(0, Math.floor(t * 30))] || 0; }}; }); },
  /* aviso: el toque corto de quien entra · cafe: bajito, mientras alguien se sirve, y nunca encima de una voz */
  aviso:function(){ return suena('sonidos/marimba', .55); }, cafe:function(){ return voz ? Promise.resolve(null) : suena('sonidos/cafe', .35); }};
})(window);
