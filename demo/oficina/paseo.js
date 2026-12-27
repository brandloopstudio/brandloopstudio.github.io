/* Un agente entra caminando por la esquina de abajo, dice en una línea lo que pasó y se queda ahí sin tapar nada.
   Al tocarlo cuenta el por qué y lo que propone. Uno a la vez. Loopi se hace a un lado mientras tanto. */
(function(root){
'use strict';
var AP = root.AgentesPixel, vivo = null, CSS = '' +
'#bl-paseo{position:fixed;right:0;bottom:env(safe-area-inset-bottom,0px);z-index:94;width:100vw;max-width:470px;height:0;pointer-events:none;font-family:var(--body,system-ui);color:var(--ink,#241712)}' +
'#bl-paseo canvas{position:absolute;right:0;bottom:6px;width:170px;height:130px;pointer-events:none}' +
'#bl-paseo .blp-yo{position:absolute;right:18px;bottom:6px;width:58px;height:122px;border:0;background:none;padding:0;cursor:pointer;pointer-events:auto;border-radius:16px}' +
'#bl-paseo .blp-g{position:absolute;right:92px;bottom:20px;width:max-content;max-width:min(340px,calc(100vw - 106px));background:var(--card,#fff);border:1px solid var(--line,#eadfd4);border-radius:16px;box-shadow:0 10px 28px -10px rgba(50,25,8,.38);opacity:0;transform:translateY(8px);transition:opacity .22s,transform .3s cubic-bezier(.22,1,.36,1);pointer-events:none}' +
'#bl-paseo.on .blp-g{opacity:1;transform:none;pointer-events:auto}' +
'#bl-paseo .blp-g:after{content:"";position:absolute;right:-6px;bottom:15px;width:11px;height:11px;background:inherit;border:solid var(--line,#eadfd4);border-width:1px 1px 0 0;transform:rotate(45deg)}' +
'#bl-paseo button{font:inherit;color:inherit}#bl-paseo button:focus-visible{outline:3px solid var(--accent,#e8590c);outline-offset:2px}' +
'#bl-paseo .blp-q{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:9px 12px 9px 15px;border:0;background:none;text-align:left;font-weight:700;font-size:14.5px;line-height:1.3;cursor:pointer;border-radius:16px}' +
'#bl-paseo .blp-q span{flex:1}#bl-paseo .blp-q svg{flex:none;width:16px;height:16px;color:var(--muted,#6f5f54);transition:transform .25s}#bl-paseo.abierto .blp-q svg{transform:rotate(180deg)}' +
'#bl-paseo .blp-m{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s cubic-bezier(.22,1,.36,1)}#bl-paseo.abierto .blp-m{grid-template-rows:1fr}#bl-paseo .blp-m>div{overflow:hidden;visibility:hidden}#bl-paseo.abierto .blp-m>div{visibility:visible}' +
'#bl-paseo .blp-g:not(.x) .blp-m{width:0;min-width:100%}#bl-paseo.abierto .blp-g{width:min(318px,calc(100vw - 106px))}' +
'#bl-paseo dl{margin:0;padding:0 15px 4px}#bl-paseo dt{font-size:13px;font-weight:700;color:var(--accent,#c2500a)}#bl-paseo dd{margin:1px 0 9px;font-size:14.5px;line-height:1.4}' +
'#bl-paseo .blp-b{display:flex;gap:8px;flex-wrap:wrap;padding:2px 15px 14px}#bl-paseo .blp-b button{min-height:44px;padding:0 15px;border:0;border-radius:12px;font-weight:700;font-size:14px;cursor:pointer;background:color-mix(in srgb,var(--ink,#241712) 9%,transparent)}#bl-paseo .blp-b .si{background:var(--ink,#241712);color:var(--on-ink,#fff)}' +
'#loopi{transition:transform .4s cubic-bezier(.4,0,.2,1),opacity .3s}#loopi.lp-lado{transform:translateY(130%);opacity:0;pointer-events:none}' +
'@media(max-width:480px){#bl-paseo .blp-q{font-size:13.5px;gap:6px;padding:9px 10px 9px 14px}}' +
'@media(prefers-reduced-motion:reduce){#bl-paseo .blp-g,#bl-paseo .blp-m,#loopi{transition:none}}';
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]; }); }
/* o: id, nombre, que, mas:[[título, texto]], si:[texto], no:[texto], alFin(motivo, loAbrió), tono (de ahí sale el sonido)
   deshacer(): si viene, en lugar de «no» sale «Deshacer», que se confirma con un segundo toque y regresa una promesa */
function sale(o){ if(vivo || !AP || !AP.CAST[o.id]) return null; if(!document.getElementById('bl-paseo-css')){ var st = document.createElement('style'); st.id = 'bl-paseo-css'; st.textContent = CSS; document.head.appendChild(st); }
  var quieto = root.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, d = document.createElement('aside'), W = 170, H = 130, q = Math.min(2, root.devicePixelRatio || 1), U = 1.1, lp = document.getElementById('loopi');
  d.id = 'bl-paseo'; d.setAttribute('aria-label', 'Aviso de ' + o.nombre);
  d.innerHTML = '<canvas width="' + W * q + '" height="' + H * q + '" aria-hidden="true"></canvas><button type="button" class="blp-yo" tabindex="-1" aria-hidden="true"></button><div class="blp-g"><button type="button" class="blp-q" aria-expanded="false"><span role="status"></span><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 8 5.5l5 5"/></svg></button><div class="blp-m"><div><dl>' + (o.mas || []).map(function(m){ return '<dt>' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd>'; }).join('') + '</dl><div class="blp-b"><button type="button" class="si">' + esc(o.si[0]) + '</button><button type="button" class="no">' + esc(o.deshacer ? 'Deshacer' : o.no[0]) + '</button></div></div></div></div>';
  document.body.appendChild(d); if(lp){ void lp.offsetWidth; lp.classList.add('lp-lado'); }
  var A = AP.actor(AP.make(AP.CAST[o.id]), 7), g = d.querySelector('canvas').getContext('2d'), CASA = W - 47, FUERA = W + 34, x = quieto ? CASA : FUERA, meta = CASA, t = 0, ant = 0, llego = 0, habla = 0, abierto = false, motivo = null, vio = false, ocupado = false, solo = 0, raf = 0, fin = false, Q = d.querySelector('.blp-q');
  A.id = o.id; A.mode = 'libre'; A.manosAparte = true; A.paso = 0; A.text = '';
  function pon(m){ if(A.mode !== m){ A.mode = m; A.t0 = t; } }
  function pinta(dir, anda){ g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(40,20,8,.2)'; g.beginPath(); g.ellipse(x, H - 5, 18 * U, 3.6 * U, 0, 0, 7); g.fill(); AP.camina(g, A, x, H - 5, U, dir, anda); }
  function cierra(){ if(fin) return; fin = true; cancelAnimationFrame(raf); d.remove(); vivo = null; if(lp) lp.classList.remove('lp-lado'); document.removeEventListener('keydown', tecla); if(o.alFin) o.alFin(motivo, vio); }
  function vete(m){ if(motivo) return; motivo = m; d.classList.remove('on'); if(quieto) return setTimeout(cierra, 200); setTimeout(function(){ meta = FUERA; }, 200); }
  function abre(){ abierto = !abierto; d.classList.toggle('abierto', abierto); Q.setAttribute('aria-expanded', String(abierto)); solo = 0; if(abierto){ vio = true; habla = t + 3.2; } }
  function tecla(e){ if(e.key === 'Escape' && (abierto || d.contains(document.activeElement))){ e.preventDefault(); vete('no'); } }
  /* deshacer mueve dinero de verdad: el primer toque pregunta y el segundo lo hace */
  var seguro = 0;
  function dice(s){ Q.querySelector('span').textContent = s; habla = t + 2; }
  function regresa(){ var n = d.querySelector('.no'), s = d.querySelector('.si'); if(ocupado || motivo) return;
    if(!seguro){ seguro = 1; n.textContent = 'Sí, deshacer'; setTimeout(function(){ if(!ocupado && !fin){ seguro = 0; n.textContent = 'Deshacer'; } }, 6000); return; }
    ocupado = true; n.disabled = s.disabled = true; n.textContent = 'Deshaciendo…';
    Promise.resolve().then(o.deshacer).then(function(){ if(fin) return; dice('Listo, lo regresé a como estaba.'); d.querySelector('.blp-m').remove(); d.querySelector('.blp-q svg').remove(); Q.onclick = null; setTimeout(function(){ vete('deshecho'); }, 4500); },
      function(){ if(fin) return; ocupado = false; seguro = 0; n.disabled = s.disabled = false; n.textContent = 'Deshacer'; dice('No pude deshacerlo. Toca Muéstrame para verlo.'); }); }
  function di(){ Q.querySelector('span').textContent = o.que; d.classList.add('on'); habla = t + 1.6; }
  Q.onclick = abre; d.querySelector('.blp-yo').onclick = abre; d.querySelector('.si').onclick = function(){ vete('si'); }; d.querySelector('.no').onclick = o.deshacer ? regresa : function(){ vete('no'); }; document.addEventListener('keydown', tecla);
  function vuelta(now){ if(fin) return; raf = requestAnimationFrame(vuelta); if(document.hidden || now - ant < 30) return; var dt = Math.min(.05, (now - (ant || now)) / 1000); ant = now; t += dt;
    var D = meta - x, anda = Math.abs(D) > .5; if(anda){ var v = 92 * Math.min(1, Math.max(.35, Math.abs(D) / 26)) * dt; v = Math.min(Math.abs(D), v); x += D > 0 ? v : -v; A.paso += v / (31 * U) * Math.PI; }
    if(!anda && motivo) return cierra(); if(!anda && !llego){ llego = t; di(); }
    A.anda = anda; A.pose = !anda; pon(anda || !llego ? 'libre' : t < llego + 1.3 ? 'saluda' : t < habla ? 'habla' : 'libre'); AP.step(A, t, dt); A.m = A.mode === 'habla' ? [0, 1, 2, 1, 3, 0, 1][Math.floor(t * 8) % 7] : 0; pinta(D > 0 ? 'r' : 'l', anda); if(!anda) pinta('f', false);
    /* si nadie lo toca, a los 16 segundos se va solo: el aviso queda en la oficina */
    if(llego && !abierto && !motivo && !ocupado && !d.matches(':hover') && !d.contains(document.activeElement)){ solo += dt; if(solo > 16) vete('solo'); } else solo = 0; }
  if(quieto){ AP.step(A, .2, .03); A.pose = true; pinta('f', false); setTimeout(di, 60); setTimeout(function(){ if(!abierto) vete('solo'); }, 16000); } else setTimeout(function(){ raf = requestAnimationFrame(vuelta); }, 380);
  if(root.BLSonido) root.BLSonido.aviso(o.tono, o.aviso);
  return vivo = {quita:cierra, vete:vete, nodo:d}; }
root.BLPaseo = {sale:sale, hay:function(){ return !!vivo; }, quita:function(){ if(vivo) vivo.quita(); }};
})(window);
