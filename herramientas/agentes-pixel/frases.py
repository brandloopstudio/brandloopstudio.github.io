M=['Entras a la oficina','Está pensando','Está trabajando','Terminó algo','Hay algo para revisar','Pediste cambios','Aprobaste','Está libre']
F={
'Maya · Parrilla y copy':['¡Hola! Qué bueno verte.','Mmm… ¿y si lo digo así?','Estoy escribiendo.','¡Ya quedó la parrilla!','Te dejé algo para revisar.','Va, lo reescribo.','¡Qué emoción, gracias!','Lista para lo que sigue.'],
'Dani · Guiones':['¡Hola, hola!','Mmm… a ver, ¿cómo empieza?','Estoy en el guion.','¡Listo el guion!','Ya lo puedes leer.','Dale, lo cambio.','¡Eso! Gracias.','¿Qué historia sigue?'],
'Nico · Producción de video':['¡Hola! Aquí estoy.','A ver, a ver…','Estoy en eso.','¡Y… corte! Ya está.','Échale un ojo cuando puedas.','Va, lo ajusto.','¡Buenísimo!','Todo tranquilo por acá.'],
'Lía · Carruseles y posts':['¡Hola! ¿Cómo vas?','Mmm… a ver, a ver…','Estoy diseñando.','¡Ya lo tengo listo!','Mira cómo quedó.','Claro, lo muevo.','¡Ay, qué bueno!','Aquí estoy si me necesitas.'],
'Elena · Tendencias':['¡Hola! Te estaba esperando.','Mmm, déjame pensar…','Estoy investigando.','¡Encontré algo!','Te dejé algo para revisar.','Perfecto, busco más.','¡Gracias! Sigo atenta.','Sigo con los ojos abiertos.'],
'Iris · IA Search':['Hola, qué bueno verte.','Mmm… qué interesante.','Estoy midiendo.','Ya tengo el informe.','Está listo para ti.','Lo reviso de nuevo.','Gracias, anotado.','Todo en orden.'],
'Bruno · Pauta':['¡Buenas!','Mmm… hago cuentas.','Estoy viendo la pauta.','Ya tengo los números.','Te toca decidir a ti.','Va, lo recalculo.','¡Hecho!','Sin pendientes por ahora.'],
'Armando · Reportes y correo':['Buen día.','Mmm… déjame ver.','Estoy armando el reporte.','El reporte está listo.','Te lo dejé en la mesa.','Con gusto lo corrijo.','Muchas gracias.','A la orden.'],
'Renata · Propuestas':['¡Hola! Qué gusto.','Mmm… le falta algo.','Estoy con la propuesta.','¡Propuesta lista!','¿La vemos?','Sí, la mejoro.','¡Vamos con todo!','¿A quién le proponemos?'],
'Betty · Finanzas':['Hola, qué tal.','Mmm… esto tiene que cuadrar.','Estoy con los números.','¡Ya cuadró!','Te dejé el cierre.','Lo vuelvo a sumar.','Perfecto, gracias.','Todo cuadrado.'],
'Mateo · Oportunidades':['¡Qué tal!','Mmm… aquí hay algo.','Estoy buscando.','¡Encontré una buena!','Dale una mirada.','Va, busco otra.','¡Excelente!','Sigo buscando opciones.'],
'Sofía · Escucha social':['Hola, aquí escuchando.','Mmm… ¿oíste eso?','Estoy escuchando.','Ya sé qué dicen.','Te dejé el resumen.','Lo escucho otra vez.','¡Gracias!','Todo tranquilo en redes.']}
n=sum(len(x) for v in F.values() for x in v)
o='# Frases de los agentes\n\nCada frase suena solo cuando de verdad está pasando. Se graban una vez y se reutilizan en todas las marcas.\n'
for k,v in F.items(): o+=f'\n## {k}\n\n'+''.join(f'- **{m}:** {t}\n' for m,t in zip(M,v))
print(n,sum(len(v) for v in F.values()),min(map(len,F.values())));open('/tmp/w/frases.md','w').write(o)
