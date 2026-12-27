/* La oficina viva dentro de la app: pinta el mundo en un lienzo, maneja la cámara y avisa qué se tocó.
   No conoce tareas ni datos: la página le pasa la marca, el equipo y el estado, y recibe los toques. */
(function(root){
'use strict';
var OP = root.OficinaPixel, AP = root.AgentesPixel;
/* la clave de ojos y boca de cada mascota, según la marca */
var CLAVE = {brandloop:'brandloop', bex:'bexter', zerorisk:'zerorisk', cyntia:'cyntia', isicare:'isicare', isi:'isicare', t2d:'t2d', 'el-roble':'elroble', mapfre:'mapfre', assa:'assa', sisa:'sisa', bantrab:'bantrab', sento:'sento', buddy:'buddy', workly:'workly', paylink:'paylink'};
/* frases escritas de cada quien, sin el nombre de la persona. hola: la misma que está grabada.
   Cada una tiene su tono, y solo sale con una noticia de ese tono: hallazgo y termina son buenas; delicada se dice con calma;
   hola, toca, piensa y trabaja son neutras. «Hear me out» es siempre una buena noticia. */
var DICE = {
  maya:{hola:'¡Hola! ¿Cómo estás?', toca:'¿Qué se nos ocurre hoy?', piensa:'Pensando, pensando…', gusta:'¡Ay, me encanta esa idea!', trabaja:'Estoy armando tu parrilla.', termina:'¡Ya quedó la parrilla!', hallazgo:'Se viene una buena fecha.', delicada:'Esta semana nos falta contenido, lo vemos.'},
  lia:{hola:'¡Hola! ¿Cómo vas?', toca:'Cuéntame, ¿qué diseñamos?', piensa:'Mmm… a ver, a ver…', gusta:'¡Uy, sí! Eso se va a ver lindo.', trabaja:'Estoy diseñando.', termina:'Mira cómo quedó.', hallazgo:'Este post le encantó a tu gente.', delicada:'Este diseño se está viendo poco, lo mejoramos.'},
  nico:{hola:'¡Hola! ¿Qué tal todo?', toca:'¿Grabamos algo?', piensa:'Mmm… déjame pensarlo.', gusta:'¡Eso está buenísimo para video!', trabaja:'Estoy en el guion.', termina:'¡Y… corte! Ya está.', hallazgo:'Este video se está moviendo.', delicada:'Este video enganchó poco, probemos otro inicio.'},
  elena:{hola:'¡Hey! ¿Cómo estás?', toca:'Cuéntame qué viste.', piensa:'Ajá… sigue, sigue.', gusta:'Hey, eso suena interesante, lo buscaré.', trabaja:'Estoy buscando qué se mueve.', termina:'Tengo algo que contarte.', hallazgo:'Estas son las top tendencias de esta semana.', delicada:'Esa tendencia ya pasó, busquemos otra.'},
  dani:{hola:'¡Hola, hola! ¿Cómo estás?', toca:'¿Qué historia contamos?', piensa:'Mmm… ¿cómo lo dirías tú?', gusta:'Me gusta tu idea, suena a ti.', trabaja:'Estoy escribiendo tu post.', termina:'Tu post ya suena a ti.', hallazgo:'Tu publicación está dando de qué hablar.', delicada:'Llevamos días sin publicar en este perfil.'},
  bruno:{hola:'¡Buenas! ¿Cómo vamos?', toca:'¿Vemos la pauta?', piensa:'Mmm… hago cuentas.', gusta:'Eso puede funcionar, y mucho.', trabaja:'Estoy viendo tu pauta.', termina:'Ya tengo los números.', hallazgo:'Este anuncio está volando.', delicada:'Este anuncio ya no trae leads, lo movemos.'},
  tomas:{hola:'Hola, qué gusto. ¿Cómo estás?', toca:'A la orden.', piensa:'Mmm… déjame ver.', gusta:'Me parece muy bien.', trabaja:'Estoy leyendo tus mensajes.', termina:'Ya dejé listas las respuestas.', hallazgo:'Te escribieron algo muy bonito.', delicada:'Hay un mensaje que conviene responder hoy.'},
  sofia:{hola:'Hola, ¿cómo te va?', toca:'¿Quieres saber qué dicen?', piensa:'Mmm… ¿oíste eso?', gusta:'Ajá, me gusta por dónde vas.', trabaja:'Estoy escuchando las redes.', termina:'Ya sé qué dicen.', hallazgo:'Hear me out: están hablando bien de tu marca.', delicada:'Hay un comentario que conviene responder hoy.'},
  iris:{hola:'Hola, ¿cómo va tu día?', toca:'¿Le preguntamos a la IA?', piensa:'Interesante… muy interesante.', gusta:'Eso nos puede hacer aparecer más.', trabaja:'Estoy midiendo.', termina:'Ya tengo tu medición.', hallazgo:'Tuve estos hallazgos.', delicada:'La IA todavía no nos nombra, trabajemos en eso.'},
  mateo:{hola:'¡Qué tal! ¿Cómo estás?', toca:'¿A dónde vamos?', piensa:'Mmm… aquí hay algo.', gusta:'¡Vamos! Me apunto.', trabaja:'Estoy buscando oportunidades.', termina:'Tu lista ya está lista.', hallazgo:'Encontré esto y es para ti.', delicada:'Hay una fecha por vencer, ¿la vemos?'},
  victoria:{hola:'Hola, ¿cómo vamos hoy?', toca:'Pregúntame lo que quieras.', piensa:'Mmm… esto tiene que cuadrar.', gusta:'Bien pensado, eso se puede medir.', trabaja:'Estoy revisando tus KPI.', termina:'Tus números ya están listos.', hallazgo:'Vamos arriba de la meta.', delicada:'Los números bajaron, veámoslos con calma.'},
  renata:{hola:'¡Hola! Qué alegría. ¿Cómo estás?', toca:'¿A quién le proponemos?', piensa:'Mmm… le falta un toque.', gusta:'Eso vende, me encanta.', trabaja:'Estoy con tu propuesta.', termina:'¡Propuesta lista!', hallazgo:'Esta propuesta tiene con qué.', delicada:'Esta propuesta sigue sin respuesta.'},
  rita:{hola:'¡Hola! ¿Cómo has estado?', toca:'¿A quién visitamos hoy?', piensa:'Mmm… sospechoso.', gusta:'Ajá, me gusta cómo piensas.', trabaja:'Estoy de compradora secreta.', termina:'Volví con el reporte.', hallazgo:'No vas a creer lo que hizo tu competencia.', delicada:'La competencia hizo algo nuevo, te lo enseño.'}
};
var ROL = {maya:'Plan y parrilla', lia:'Diseño de posts', nico:'Video y guiones', elena:'Ideas y tendencias', dani:'LinkedIn personal', iris:'Visibilidad en IA', bruno:'Pauta', tomas:'Comentarios', renata:'Propuestas', victoria:'KPI y resultados', mateo:'Oportunidades', sofia:'Escucha de redes', rita:'Competencia'};
/* la hora de quien está conectado: cambia el saludo, las ventanas y la luz */
function momento(d){ var h = (d || new Date()).getHours(); return h >= 4 && h < 12 ? 'dia' : h >= 12 && h < 18 ? 'tarde' : 'noche'; }
function saludoHora(id){ var m = momento(), t = {dia:'Buenos días', tarde:'Buenas tardes', noche:'Buenas noches'}[m]; return {t:id === 'tomas' || id === 'iris' ? t + '.' : '¡' + t + '!', k:{dia:'dias', tarde:'tardes', noche:'noches'}[m]}; }
/* la frase que va con una noticia: nunca una alegre para algo delicado, ni al revés */
function frase(id, tono){ var D = DICE[id] || {}; return tono === 'buena' ? D.hallazgo || 'Te tengo buenas noticias.' : tono === 'delicada' ? D.delicada || 'Hay algo que conviene ver hoy.' : 'Tengo algo que mostrarte.'; }
var NOTAS = ['#e9604d', '#f0a83c', '#3e93ac', '#d6457a', '#59a77f', '#6A4BC8', '#3f62cc', '#c98b2e'];
function hexa(h, d){ return /^#[0-9a-f]{6}$/i.test(h || '') ? h : d; }
function lum(h){ var n = parseInt(h.slice(1), 16); return (.2126 * (n >> 16 & 255) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255; }
/* un color de marca muy oscuro no se vería como luz en la oficina de noche: se aclara, sin cambiar de tono */
function luz(h){ var n = parseInt(h.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], i = 0; while(lum(h) < .2 && i++ < 12){ c = c.map(function(v){ return Math.min(255, Math.round(v + (255 - v) * .14 + 4)); }); h = '#' + c.map(function(v){ return ('0' + v.toString(16)).slice(-2); }).join(''); } return h; }
/* con permiso de otro sitio se puede leer la imagen (centrar por lo que se ve, cerrar los ojos); si no lo da, se usa entera */
function imagen(u){ return new Promise(function(ok){ if(!u) return ok(null); var a = new Image(); a.crossOrigin = 'anonymous'; a.onload = function(){ ok(a); }; a.onerror = function(){ var b = new Image(); b.onload = function(){ ok(b); }; b.onerror = function(){ ok(null); }; b.src = u; }; a.src = u; }); }
/* ¿el logo es oscuro? entonces la pantalla se pone clara, para que siempre se lea */
function oscuro(im){ try{ var c = document.createElement('canvas'); c.width = c.height = 48; var g = c.getContext('2d'); g.drawImage(im, 0, 0, 48, 48); var d = g.getImageData(0, 0, 48, 48).data, s = 0, n = 0; for(var i = 0; i < d.length; i += 4) if(d[i + 3] > 120){ s += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255; n++; } s /= n || 1; return n > 30 ? s < .36 ? true : s > .8 ? false : null : null; }catch(e){ return null; } }

var retratos = {};
/* la cara de un agente, para listas, la plática y los avisos */
function retrato(id, px){ if(!AP.CAST[id]) return ''; px = px || 112; var k = id + px; if(retratos[k]) return retratos[k]; var Z = AP.actor(AP.make(AP.CAST[id]), 3); Z.id = id; Z.mode = 'libre'; Z.manosAparte = true; AP.step(Z, .2, .033); Z.b = 0; var c = document.createElement('canvas'); c.width = c.height = px; var g = c.getContext('2d'), u = px / 45; AP.draw(g, Z, px / 2, px * .97, u, function(){}); try{ return retratos[k] = c.toDataURL('image/png'); }catch(e){ return ''; } }

function OficinaViva(o){ /* o: lienzo, capa, quieto, onToca, onLugar */
  var cv = o.lienzo, g = cv.getContext('2d'), M = null, W = 1, Hh = 1, q = 1, tema = momento(), marca = null, equipo = [], estado = {}, sel = null, panel = {d:0, b:0}, pausa = false, usada = false, ultimo = 0, lento = 0, cuadro = 33, revisar = 0, notas = 0, saludo = null, turno = 0, img = {}, listo = false, manual = false;
  function pie(){ return o.pie ? o.pie() : 0; } /* lo que tapan abajo las caras del equipo */
  function base(){ var z = 1, v = OP.W * (Hh - pie()) / W; z = v < OP.H ? Math.max(v / OP.H, .86) : Math.max(1, v / 1070); return z; }
  function mide(){ var r = cv.parentNode.getBoundingClientRect(); if(!r.width || !r.height) return; W = r.width; Hh = r.height; q = Math.min(lento > 1 ? 1.25 : 2, root.devicePixelRatio || 1); cv.width = Math.round(W * q); cv.height = Math.round(Hh * q); if(M){ M.mide(W, Hh); if(!manual) vuelve(true); escala(); } }
  function escala(){ var k = W / OP.W; M.platica = !!(panel.d || panel.b); M.gs = Math.max(1, Math.min(2.6, 15.5 / (25 * k))); }
  function vuelve(ya){ if(!M) return; manual = false; var z = base(), b = pie() / (W / OP.W * z); M.margen = 0; M.abajo = b; M.meta = {x:800, y:(Hh > W ? 560 : 470) + b / 2, z:z}; if(ya){ M.cam = {x:M.meta.x, y:M.meta.y, z:M.meta.z}; M.dentro(M.cam); } }
  /* acerca a quien se tocó y lo deja en la parte libre de la pantalla */
  function acerca(id){ if(!M) return; var A = id === 'loop' ? M.J : M.de(id); if(!A){ return; } var z = Math.max(base() * (W < 700 ? .98 : 1.5), 1.1), k = W / OP.W * z, X = id === 'loop' ? 800 : A.casa.x, Y = id === 'loop' ? 350 : A.casa.y - 78; manual = true; var pb = Math.max(panel.b, pie()); M.margen = panel.d / k; M.abajo = pb / k; M.meta = {x:X + panel.d / 2 / k, y:Y + (pb - (W < 700 ? 122 : 0)) / 2 / k + (W < 700 ? 8 - 14 / k : 26), z:z}; }
  function arma(){ if(!marca || !listo) return; var B = marca, br = {id:B.id, name:B.name, c:luz(hexa(B.c1, '#F2620A')), c2:hexa(B.c2, '#FFB057'), logo:null}; if(img.logo){ var osc = oscuro(img.logo); br.img = img.logo; br.claro = tema === 'noche' && osc === true; br.oscura = tema !== 'noche' && osc === false; }
    var ka = [B.id, B.hoja, B.solo, B.jefe, equipo.map(function(a){ return a.id + a.name; }).join()].join('|'); if(M && ka === claveA){ M.viste(br, tema, o.quieto ? 0 : 4); if(o.quieto) pinta(); return; } claveA = ka;
    var G = Object.keys(OP.LUGAR).filter(function(k){ return equipo.some(function(a){ return a.id === k; }); }).map(function(k){ var Z = AP.actor(AP.make(AP.CAST[k]), Object.keys(OP.LUGAR).indexOf(k) + 1); Z.id = k; Z.name = equipo.filter(function(a){ return a.id === k; })[0].name; Z.rol = ROL[k]; Z.mode = trabaja(k) ? 'trabajando' : 'libre'; Z.manosAparte = true; return Z; });
    var viejo = M; M = new OP.Mundo(br, G, img.jefe, {tema:tema, revisar:Math.min(3, revisar), notas:[], escala:W < 700 ? 1.5 : 2, vida:!o.quieto, quieto:o.quieto, jefe:B.jefe || 'Loop', objeto:B.hoja || B.solo ? null : 'megafono'}); if(M.J){ M.J.rol = 'Dirige al equipo'; M.J.placa = B.jefe || 'Loop'; } M.alServir = function(){ if(o.alServir) o.alServir(); }; M.prisa = 4; M.guarda = true; ponNotas(); M.mide(W, Hh); for(var i = 0; i < 6; i++) M.step(1 / 30); if(viejo){ M.cam = viejo.cam; M.meta = viejo.meta; M.margen = viejo.margen; M.abajo = viejo.abajo; M.t = viejo.t; } else vuelve(true); escala();
    if(saludo){ var s = saludo; saludo = null; setTimeout(function(){ if(M) s(); }, 700); } if(o.quieto) pinta(); }
  function trabaja(k){ return estado[k] === 'trabajando' || estado[k] === 'cambios'; }
  function ponNotas(){ if(!M) return; var n = Math.min(5, notas); while(M.notas.length > n) M.notas.pop(); for(var i = M.notas.length; i < n; i++) M.notas.push({x:112 + (i % 5) * 58, y:221, r:(AP.hash(i, 2, 3) - .5) * .16, c:NOTAS[i % 8], k:(i * 3 + 1) % 4, t0:M.t + i * .12}); }
  function pinta(){ if(!M) return; escala(); M.draw(g, cv.width, cv.height); corcho(); }
  /* dónde quedó el tablero de la pared, para prender ahí lo que espera a la persona sin tapar a nadie */
  var cor = ''; function corcho(){ if(!o.corcho) return; var k = W / OP.W * M.cam.z, x = W / 2 + (82 - M.cam.x) * k, y = Hh / 2 + (80 - M.cam.y) * k, an = 298 * k, si = !manual && !panel.d && !panel.b && W > 760 && an >= 190 && x > 0 && y > 34, c = si ? [Math.round(x), Math.round(y), Math.round(an)].join() : 'no'; if(c === cor) return; cor = c; o.corcho(si ? {x:Math.round(x), y:Math.round(y), w:Math.round(an)} : null); }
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
  var clave = '', kImg = '', claveA = '';
  function rearma(){ var B = marca; if(!B) return; var k = [B.id, B.c1, B.c2, tema, equipo.map(function(a){ return a.id + a.name; }).join()].join('|'), ki = [B.id, B.logo, B.logoN, B.hoja, B.solo].join('|'); if(ki !== kImg){ kImg = ki; clave = k; listo = false; var id = B.id, lg = id === 'brandloop' ? 'img/brandloop-original.png' : tema === 'noche' ? B.logoN || B.logo : B.logo || B.logoN; Promise.all([imagen(lg), imagen(B.hoja || B.solo || o.robot), document.fonts && document.fonts.load ? document.fonts.load('700 25px Figtree').catch(function(){}) : null]).then(function(r){ if(!marca || marca.id !== id) return; img.logo = r[0]; var J = r[1]; if(J){ var tira = (!!B.hoja || !B.solo) && J.naturalWidth / J.naturalHeight > 2.4; if(!tira && J.naturalWidth / J.naturalHeight > .95) J = null; else { J.solo = !tira; J.ojos = tira ? (!B.hoja ? 'brandloop' : /bexter/i.test(B.jefe || '') ? 'bexter' : B.id === 'bex' ? 'bex' : CLAVE[B.id]) : (B.solo ? /mascberna/.test(B.solo) ? 'vista1' : CLAVE[B.id] : null); } } img.jefe = J; listo = true; arma(); }); return; } if(k !== clave){ clave = k; if(listo) arma(); } }
  function cambiaTema(t){ if(t === tema) return; tema = t; if(o.alMomento) o.alMomento(t); if(marca && marca.logoN && marca.logoN !== marca.logo) kImg = ''; rearma(); }
  setInterval(function(){ cambiaTema(o.momento || momento()); }, 60000); if(o.momento) tema = o.momento; if(o.alMomento) o.alMomento(tema);
  var api = {
    marca:function(b){ if(!marca || !b || marca.id !== b.id) manual = false; marca = b; rearma(); },
    pon:function(d){ equipo = d.equipo; estado = d.estado; var s0 = sel; sel = d.sel || null; if(revisar !== d.revisar){ if(M && d.revisar > revisar && usada && M.J) M.levanta(); revisar = d.revisar; if(M) M.revisar = Math.min(3, revisar); } if(notas !== d.notas){ notas = d.notas; ponNotas(); } if(M) M.a.forEach(function(A){ var b = trabaja(A.id) ? 'trabajando' : 'libre'; if(A.base !== b){ A.base = b; if(A.donde === 'silla' && !A.cola.length && !A.vuelve){ A.mode = b; A.t0 = M.t; } } }); usada = true; rearma(); if(s0 && !sel) vuelve(); if(o.quieto) pinta(); },
    acerca:acerca, vuelve:vuelve, zoom:zoom, mide:mide, panel:function(d, b){ panel = {d:d || 0, b:b || 0}; }, momento:function(){ return tema; }, pausa:function(p){ pausa = !!p; },
    entra:function(f){ var h = function(){ M.entra(f); }; if(M) h(); else saludo = h; },
    /* la voz que ya empezó a sonar mueve la boca del globo que está abierto */
    voz:function(id, v){ var j = id === 'loop' ? 'jefe' : id, A = M && (j === 'jefe' ? M.J : M.de(j)); if(!A || !A.decir) return; var r = M.t - A.decir.ini; A.decir.fin = Math.max(A.decir.fin, M.t + v.dur + .9); if(A.vuelve) A.vuelve = Math.max(A.vuelve, A.decir.fin); M.voz(j, function(q){ return q < r ? 0 : v.boca(q - r); }, v.dur + r); },
    dice:function(id, f, gesto, s){ if(!M) return; var j = id === 'loop' ? 'jefe' : id; if(j === 'jefe' ? !M.J : !M.de(id)) return; M.dice(j, f, gesto || 'habla', s); },
    calma:function(id){ var A = M && M.de(id); if(A && A.donde === 'silla'){ A.vuelve = 0; A.mode = A.base; A.t0 = M.t; } },
    listo:function(){ return !!M; }, medida:function(){ return {ms:turno, lento:lento, z:M && M.cam.z}; }
  };
  return api;
}
root.OficinaViva = OficinaViva; root.OficinaViva.DICE = DICE; root.OficinaViva.retrato = retrato; root.OficinaViva.frase = frase; root.OficinaViva.saludo = saludoHora; root.OficinaViva.momento = momento; root.OficinaViva.ROL = ROL;
})(window);
