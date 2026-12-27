/* La oficina viva dentro de la app: pinta el mundo en un lienzo, maneja la cámara y avisa qué se tocó.
   No conoce tareas ni datos: la página le pasa la marca, el equipo y el estado, y recibe los toques. */
(function(root){
'use strict';
var OP = root.OficinaPixel, AP = root.AgentesPixel;
/* la clave de ojos y boca de cada mascota, según la marca */
var CLAVE = {brandloop:'brandloop', bex:'bexter', zerorisk:'zerorisk', cyntia:'cyntia', isicare:'isicare', isi:'isicare', t2d:'t2d', 'el-roble':'elroble', mapfre:'mapfre', assa:'assa', sisa:'sisa', bantrab:'bantrab', sento:'sento', buddy:'buddy', workly:'workly', paylink:'paylink'};
/* frases escritas de cada quien: saludar, tocar, pensar, algo que gusta, trabajar, terminar, hallazgo y mala noticia */
var DICE = {
  maya:{entra:'¡Hola! Qué bueno verte.', toca:'¿Qué se nos ocurre hoy?', piensa:'Pensando, pensando…', gusta:'¡Ay, me encanta esa idea!', trabaja:'Estoy armando tu parrilla.', termina:'¡Ya quedó la parrilla!', hallazgo:'Se viene una buena fecha.', mala:'Nos falta contenido esta semana.'},
  lia:{entra:'¡Hola! ¿Cómo vas?', toca:'Cuéntame, ¿qué diseñamos?', piensa:'Mmm… a ver, a ver…', gusta:'¡Uy, sí! Eso se va a ver lindo.', trabaja:'Estoy diseñando.', termina:'Mira cómo quedó.', hallazgo:'Este post le encantó a tu gente.', mala:'Este diseño no se está viendo.'},
  nico:{entra:'¡Hola! Aquí estoy.', toca:'¿Grabamos algo?', piensa:'Mmm… déjame pensarlo.', gusta:'¡Eso está buenísimo para video!', trabaja:'Estoy en el guion.', termina:'¡Y… corte! Ya está.', hallazgo:'Este video se está moviendo.', mala:'Este video no enganchó.'},
  elena:{entra:'¡Hey! Te estaba esperando.', toca:'Cuéntame qué viste.', piensa:'Ajá… sigue, sigue.', gusta:'Hey, eso suena interesante, lo buscaré.', trabaja:'Estoy buscando qué se mueve.', termina:'Tengo algo que contarte.', hallazgo:'Estas son las top tendencias de esta semana.', mala:'Esa tendencia ya pasó.'},
  dani:{entra:'¡Hola, hola!', toca:'¿Qué historia contamos?', piensa:'Mmm… ¿cómo lo dirías tú?', gusta:'Me gusta tu idea, suena a ti.', trabaja:'Estoy escribiendo tu post.', termina:'Tu post ya suena a ti.', hallazgo:'Tu publicación está dando de qué hablar.', mala:'Llevamos días sin publicar en tu perfil.'},
  bruno:{entra:'¡Buenas!', toca:'¿Vemos la pauta?', piensa:'Mmm… hago cuentas.', gusta:'Eso puede funcionar, y mucho.', trabaja:'Estoy viendo tu pauta.', termina:'Ya tengo los números.', hallazgo:'Este anuncio está volando.', mala:'Hay algo que no está bien en la pauta.'},
  tomas:{entra:'Buen día, qué gusto.', toca:'A la orden.', piensa:'Mmm… déjame ver.', gusta:'Me parece muy bien.', trabaja:'Estoy leyendo tus mensajes.', termina:'Ya dejé listas las respuestas.', hallazgo:'Te escribieron algo muy bonito.', mala:'Llegó un comentario delicado.'},
  sofia:{entra:'Hola, aquí escuchando.', toca:'¿Quieres saber qué dicen?', piensa:'Mmm… ¿oíste eso?', gusta:'Ajá, me gusta por dónde vas.', trabaja:'Estoy escuchando las redes.', termina:'Ya sé qué dicen.', hallazgo:'Hear me out: están hablando de tu marca.', mala:'Ojo, hay comentarios que no me gustan.'},
  iris:{entra:'Hola, qué alegría.', toca:'¿Le preguntamos a la IA?', piensa:'Interesante… muy interesante.', gusta:'Eso nos puede hacer aparecer más.', trabaja:'Estoy midiendo.', termina:'Ya tengo tu medición.', hallazgo:'Tuve estos hallazgos.', mala:'La IA no nos está nombrando.'},
  mateo:{entra:'¡Qué tal!', toca:'¿A dónde vamos?', piensa:'Mmm… aquí hay algo.', gusta:'¡Vamos! Me apunto.', trabaja:'Estoy buscando oportunidades.', termina:'Tu lista ya está lista.', hallazgo:'Encontré esto y es para ti.', mala:'Esta fecha se nos va.'},
  victoria:{entra:'¡Hola! ¿Vemos los números?', toca:'Pregúntame lo que quieras.', piensa:'Mmm… esto tiene que cuadrar.', gusta:'Bien pensado, eso se puede medir.', trabaja:'Estoy revisando tus KPI.', termina:'Tus números ya están listos.', hallazgo:'Vamos arriba de la meta.', mala:'Los números bajaron, veámoslo.'},
  renata:{entra:'¡Hola! Qué gusto.', toca:'¿A quién le proponemos?', piensa:'Mmm… le falta un toque.', gusta:'Eso vende, me encanta.', trabaja:'Estoy con tu propuesta.', termina:'¡Propuesta lista!', hallazgo:'Esta propuesta tiene con qué.', mala:'Esta propuesta sigue sin respuesta.'},
  rita:{entra:'¡Hola! Vengo de incógnito.', toca:'¿A quién visitamos hoy?', piensa:'Mmm… sospechoso.', gusta:'Ajá, me gusta cómo piensas.', trabaja:'Estoy de compradora secreta.', termina:'Volví con el reporte.', hallazgo:'No vas a creer lo que hizo tu competencia.', mala:'La competencia se nos adelantó.'}
};
var NOTAS = ['#e9604d', '#f0a83c', '#3e93ac', '#d6457a', '#59a77f', '#6A4BC8', '#3f62cc', '#c98b2e'];
function hexa(h, d){ return /^#[0-9a-f]{6}$/i.test(h || '') ? h : d; }
function lum(h){ var n = parseInt(h.slice(1), 16); return (.2126 * (n >> 16 & 255) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; }
/* un color de marca muy oscuro no se vería como luz en la oficina de noche: se aclara, sin cambiar de tono */
function luz(h){ var n = parseInt(h.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], i = 0; while(lum(h) < .2 && i++ < 12){ c = c.map(function(v){ return Math.min(255, Math.round(v + (255 - v) * .14 + 4)); }); h = '#' + c.map(function(v){ return ('0' + v.toString(16)).slice(-2); }).join(''); } return h; }
/* con permiso de otro sitio se puede leer la imagen (centrar por lo que se ve, cerrar los ojos); si no lo da, se usa entera */
function imagen(u){ return new Promise(function(ok){ if(!u) return ok(null); var a = new Image(); a.crossOrigin = 'anonymous'; a.onload = function(){ ok(a); }; a.onerror = function(){ var b = new Image(); b.onload = function(){ ok(b); }; b.onerror = function(){ ok(null); }; b.src = u; }; a.src = u; }); }
/* ¿el logo es oscuro? entonces la pantalla se pone clara, para que siempre se lea */
function oscuro(im){ try{ var c = document.createElement('canvas'); c.width = c.height = 48; var g = c.getContext('2d'); g.drawImage(im, 0, 0, 48, 48); var d = g.getImageData(0, 0, 48, 48).data, s = 0, n = 0; for(var i = 0; i < d.length; i += 4) if(d[i + 3] > 120){ s += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; n++; } return n > 30 && s / n < .36; }catch(e){ return false; } }

var retratos = {};
/* la cara de un agente, para listas, la plática y los avisos */
function retrato(id, px){ if(!AP.CAST[id]) return ''; px = px || 112; var k = id + px; if(retratos[k]) return retratos[k]; var Z = AP.actor(AP.make(AP.CAST[id]), 3); Z.id = id; Z.mode = 'libre'; Z.manosAparte = true; AP.step(Z, .2, .033); Z.b = 0; var c = document.createElement('canvas'); c.width = c.height = px; var g = c.getContext('2d'), u = px / 45; AP.draw(g, Z, px / 2, px * .97, u, function(){}); try{ return retratos[k] = c.toDataURL('image/png'); }catch(e){ return ''; } }

function OficinaViva(o){ /* o: lienzo, capa, quieto, onToca, onLugar */
  var cv = o.lienzo, g = cv.getContext('2d'), M = null, W = 1, Hh = 1, q = 1, tema = 'noche', marca = null, equipo = [], estado = {}, sel = null, panel = {d:0, b:0}, pausa = false, usada = false, ultimo = 0, lento = 0, cuadro = 33, revisar = 0, notas = 0, saludo = null, turno = 0, img = {}, listo = false, manual = false;
  function pie(){ return o.pie ? o.pie() : 0; } /* lo que tapan abajo las caras del equipo */
  function base(){ var z = 1, v = OP.W * (Hh - pie()) / W; z = v < OP.H ? Math.max(v / OP.H, .86) : Math.max(1, v / 1070); return z; }
  function mide(){ var r = cv.parentNode.getBoundingClientRect(); if(!r.width || !r.height) return; W = r.width; Hh = r.height; q = Math.min(lento > 1 ? 1.25 : 2, root.devicePixelRatio || 1); cv.width = Math.round(W * q); cv.height = Math.round(Hh * q); if(M){ M.mide(W, Hh); if(!manual) vuelve(true); escala(); } }
  function escala(){ var k = W / OP.W; M.platica = !!(panel.d || panel.b); M.gs = Math.max(1, Math.min(2.6, 15.5 / (25 * k))); }
  function vuelve(ya){ if(!M) return; manual = false; var z = base(), b = pie() / (W / OP.W * z); M.margen = 0; M.abajo = b; M.meta = {x:800, y:(Hh > W ? 560 : 470) + b / 2, z:z}; if(ya){ M.cam = {x:M.meta.x, y:M.meta.y, z:M.meta.z}; M.dentro(M.cam); } }
  /* acerca a quien se tocó y lo deja en la parte libre de la pantalla */
  function acerca(id){ if(!M) return; var A = id === 'loop' ? M.J : M.de(id); if(!A){ return; } var z = Math.max(base() * (W < 700 ? 1.12 : 1.5), 1.1), k = W / OP.W * z, X = id === 'loop' ? 800 : A.casa.x, Y = id === 'loop' ? 350 : A.casa.y - 78; manual = true; var pb = Math.max(panel.b, pie()); M.margen = panel.d / k; M.abajo = pb / k; M.meta = {x:X + panel.d / 2 / k, y:Y + (pb - (W < 700 ? 122 : 0)) / 2 / k + (W < 700 ? 8 : 26), z:z}; }
  function arma(){ if(!marca || !listo) return; var B = marca, br = {id:B.id, name:B.name, c:luz(hexa(B.c1, '#F2620A')), c2:hexa(B.c2, '#FFB057'), logo:!img.logo && /brandloop/i.test(B.id + B.name) ? 'loop' : null}; if(img.logo){ br.img = img.logo; br.claro = tema === 'noche' && oscuro(img.logo); }
    var G = Object.keys(OP.LUGAR).filter(function(k){ return equipo.some(function(a){ return a.id === k; }); }).map(function(k){ var Z = AP.actor(AP.make(AP.CAST[k]), Object.keys(OP.LUGAR).indexOf(k) + 1); Z.id = k; Z.name = equipo.filter(function(a){ return a.id === k; })[0].name; Z.mode = trabaja(k) ? 'trabajando' : 'libre'; Z.manosAparte = true; return Z; });
    var viejo = M; M = new OP.Mundo(br, G, img.jefe, {tema:tema, revisar:Math.min(3, revisar), notas:[], escala:W < 700 ? 1.5 : 2, vida:!o.quieto, quieto:o.quieto, jefe:B.jefe || 'Loop'}); M.prisa = 4; M.guarda = true; ponNotas(); M.mide(W, Hh); for(var i = 0; i < 6; i++) M.step(1 / 30); if(viejo){ M.cam = viejo.cam; M.meta = viejo.meta; M.margen = viejo.margen; M.abajo = viejo.abajo; M.t = viejo.t; } else vuelve(true); escala();
    if(saludo){ var s = saludo; saludo = null; setTimeout(function(){ if(M) s(); }, 700); } if(o.quieto) pinta(); }
  function trabaja(k){ return estado[k] === 'trabajando' || estado[k] === 'cambios'; }
  function ponNotas(){ if(!M) return; var n = Math.min(10, notas); while(M.notas.length > n) M.notas.pop(); for(var i = M.notas.length; i < n; i++) M.notas.push({x:112 + (i % 5) * 58, y:98 + (i / 5 | 0) * 62, r:(AP.hash(i, 2, 3) - .5) * .16, c:NOTAS[i % 8], k:(i * 3 + 1) % 4, t0:M.t + i * .12}); }
  function pinta(){ if(!M) return; escala(); M.draw(g, cv.width, cv.height); }
  function vuelta(now){ root.requestAnimationFrame(vuelta); if(!M || pausa || document.hidden || !cv.isConnected || now - ultimo < cuadro) return; var dt = Math.min(.05, (now - ultimo) / 1000); ultimo = now; var a = performance.now(); if(o.quieto){ var c = M.cam, m = M.meta; if(M.a.some(function(A){ return A.decir || A.vuelve; }) || (M.J && M.J.decir) || Math.abs(c.x - m.x) + Math.abs(c.y - m.y) + Math.abs(c.z - m.z) * 400 > .6) { M.step(dt); pinta(); } return; }
    M.step(dt); pinta(); var ms = performance.now() - a; turno = turno * .92 + ms * .08; /* en un celular lento baja la nitidez y los cuadros antes que trabarse */ if(turno > 24 && lento < 2 && now > 4000){ lento++; turno = 8; if(lento === 1) cuadro = 48; else mide(); } }
  function lugar(e){ var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function que(e){ if(!M) return null; var p = lugar(e), w = M.punto(p[0], p[1], W, Hh); return M.que(w[0], w[1]); }
  var pts = {}, dr = null, pz = 0;
  cv.addEventListener('pointerdown', function(e){ pts[e.pointerId] = lugar(e); try{ cv.setPointerCapture(e.pointerId); }catch(x){} var l = Object.keys(pts); dr = l.length === 1 && M ? {p:lugar(e), x:M.meta.x, y:M.meta.y, movio:false} : null; if(l.length === 2) pz = Math.hypot(pts[l[0]][0] - pts[l[1]][0], pts[l[0]][1] - pts[l[1]][1]); });
  cv.addEventListener('pointermove', function(e){ if(!M) return; if(!pts[e.pointerId]){ if(e.pointerType === 'mouse'){ var c = que(e); cv.style.cursor = c ? 'pointer' : 'default'; M.sobre = c && c.tipo === 'agente' ? {id:c.id} : null; } return; } pts[e.pointerId] = lugar(e); var l = Object.keys(pts), k = W / OP.W * M.cam.z;
    if(l.length === 2){ var d = Math.hypot(pts[l[0]][0] - pts[l[1]][0], pts[l[0]][1] - pts[l[1]][1]); if(pz > 0) zoom(d / pz); pz = d; return; }
    if(dr){ var p = pts[e.pointerId], dx = p[0] - dr.p[0], dy = p[1] - dr.p[1]; if(Math.abs(dx) + Math.abs(dy) > 8) dr.movio = true; if(dr.movio){ manual = true; M.meta.x = dr.x - dx / k; M.meta.y = dr.y - dy / k; M.cam.x = M.meta.x; M.cam.y = M.meta.y; } } });
  function suelta(e){ if(!pts[e.pointerId]) return; delete pts[e.pointerId]; pz = 0; var d = dr; dr = null; if(d && !d.movio && e.type === 'pointerup'){ var c = que(e); if(!c) o.onLugar('nada'); else if(c.tipo === 'agente') o.onToca(c.id); else if(c.tipo === 'jefe') o.onToca('loop'); else { if(c.tipo === 'cafe') cafe(); o.onLugar(c.tipo); } } }
  cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta); cv.addEventListener('pointerleave', function(){ if(M) M.sobre = null; });
  function zoom(f){ if(!M) return; manual = true; M.meta.z = Math.max(base(), Math.min(base() * 2.4, M.meta.z * f)); }
  cv.addEventListener('wheel', function(e){ if(!e.ctrlKey && Math.abs(e.deltaY) < 2) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12); }, {passive:false});
  function cafe(){ if(o.quieto || !M || M.ocupa > 1) return; var L = M.libres(); if(L.length) M.hace('cafe', L[Math.floor(Math.random() * L.length)].id); }
  if(root.ResizeObserver) new ResizeObserver(mide).observe(cv.parentNode); else root.addEventListener('resize', mide);
  mide(); root.requestAnimationFrame(vuelta);
  var clave = '', kImg = '';
  function rearma(){ var B = marca; if(!B) return; var k = [B.id, B.c1, B.c2, tema, equipo.map(function(a){ return a.id + a.name; }).join()].join('|'), ki = [B.id, B.logo, B.logoN, B.hoja, B.solo].join('|'); if(ki !== kImg){ kImg = ki; clave = k; listo = false; var id = B.id; Promise.all([imagen(tema === 'noche' ? B.logoN || B.logo : B.logo), imagen(B.hoja || B.solo || o.robot), document.fonts && document.fonts.load ? document.fonts.load('700 25px Figtree').catch(function(){}) : null]).then(function(r){ if(!marca || marca.id !== id) return; img.logo = r[0]; var J = r[1]; if(J){ var tira = !!B.hoja && J.naturalWidth / J.naturalHeight > 2.4; if(!tira && J.naturalWidth / J.naturalHeight > .95) J = null; else { J.solo = !tira; J.ojos = tira ? (/bexter/i.test(B.jefe || '') ? 'bexter' : B.id === 'bex' ? 'bex' : CLAVE[B.id]) : (B.solo ? CLAVE[B.id] : null); } } img.jefe = J; listo = true; arma(); }); return; } if(k !== clave){ clave = k; if(listo) arma(); } }
  function cambiaTema(t){ if(t === tema) return; tema = t; if(marca && marca.logoN && marca.logoN !== marca.logo) kImg = ''; rearma(); }
  var api = {
    marca:function(b){ if(!marca || !b || marca.id !== b.id) manual = false; marca = b; rearma(); },
    pon:function(d){ equipo = d.equipo; estado = d.estado; var s0 = sel; sel = d.sel || null; if(revisar !== d.revisar){ if(M && d.revisar > revisar && usada && M.J) M.levanta(); revisar = d.revisar; if(M) M.revisar = Math.min(3, revisar); } if(notas !== d.notas){ notas = d.notas; ponNotas(); } if(M) M.a.forEach(function(A){ var b = trabaja(A.id) ? 'trabajando' : 'libre'; if(A.base !== b){ A.base = b; if(A.donde === 'silla' && !A.cola.length && !A.vuelve){ A.mode = b; A.t0 = M.t; } } }); usada = true; rearma(); if(s0 && !sel) vuelve(); if(o.quieto) pinta(); },
    acerca:acerca, vuelve:vuelve, zoom:zoom, mide:mide, panel:function(d, b){ panel = {d:d || 0, b:b || 0}; }, tema:cambiaTema, pausa:function(p){ pausa = !!p; },
    entra:function(f){ var h = function(){ M.entra(f); }; if(M) h(); else saludo = h; },
    dice:function(id, f, gesto, s, voz){ if(!M) return; var j = id === 'loop' ? 'jefe' : id; if(j === 'jefe' ? !M.J : !M.de(id)) return; M.dice(j, f, gesto || 'habla', s); if(voz && j !== 'jefe') M.de(id).text = voz; },
    calma:function(id){ var A = M && M.de(id); if(A && A.donde === 'silla'){ A.vuelve = 0; A.mode = A.base; A.t0 = M.t; } },
    listo:function(){ return !!M; }, medida:function(){ return {ms:turno, lento:lento, z:M && M.cam.z}; }
  };
  return api;
}
root.OficinaViva = OficinaViva; root.OficinaViva.DICE = DICE; root.OficinaViva.retrato = retrato;
})(window);
