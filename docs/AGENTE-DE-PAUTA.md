# Agente de pauta

Nota para el equipo de desarrollo (22 dic 2026). Lu pidió dejar por escrito qué hace hoy el agente de pauta, qué falta y qué se puede mejorar, porque es una pieza importante de Brandloop.

## Qué tiene que hacer, en una frase

Armar cada mes el plan de anuncios pagados de cada marca, y después comparar todos los días ese plan contra lo que de verdad se gastó y lo que trajo, para avisar a tiempo y mover el dinero a lo que funciona, siempre dentro del tope que fijó la marca.

## La regla: una pauta se pausa si ya no está funcionando

Decidida por Lu el 27 dic 2026. Vale para todas las marcas y manda sobre cualquier otra parte de este documento.

1. **Se pausa sola.** Si una pauta lleva 7 días gastando y no trae leads, se pausa sin preguntar. Si otra sí está funcionando, el dinero que queda pasa a esa, de a poco.
2. **El tope del mes nunca se pasa.** Se puede gastar menos, nunca más.
3. **Hay casos en que no se toca nada.** Cuando la pauta no busca leads, y cuando parece que lo que falla es el registro de leads o la lectura de los números. En esos dos últimos se avisa.
4. **Todo cambio se explica y se puede deshacer.** Dice qué se cambió, por qué y cuándo.
5. **Una pauta nueva espera un sí.** Crearla o encenderla siempre necesita el sí de la directora.
6. **La pantalla es para todas las marcas y se entiende sin saber de pauta.** Lu, 27 dic 2026: «la gente, ¿qué va a saber?» y «tiene que estar para todos». En la pantalla no se habla de topes, permisos ni palabras técnicas.
7. **La pantalla se mantiene gráfica.** La «Comparativa de pauta» cuenta todo esto con los posts en grande, números grandes, colores y una sola gráfica. Si hay que agregar algo, se dibuja; no se llena de texto ni de tablas.

El cambio automático solo corre en las marcas donde la directora lo encendió, con su tope. El detalle de cómo se mide está en «El piloto diario».

## Qué existe hoy

Son dos piezas separadas que todavía no se hablan entre sí.

### 1. El plan del mes (`functions/bl-agent`, documento `pautastrat`)

- Se genera con el resto del plan (`PLAN_ORDER`) y se actualiza cada mes (`MONTHLY`). Desde el último día hábil del mes ya trabaja el mes siguiente.
- Revisa si la competencia pauta (Biblioteca de anuncios de Meta, LinkedIn, Google) y entrega: titular, resumen, competidores, qué pautar (`do`), qué no pautar (`dont`), mensajes que ganan (`angles`), herramientas (`tools`) y el reparto por mes (`months[].parts[]` con `temp` frío/tibio/caliente, `l` etiqueta y `a` monto).
- Está cifrado de punta a punta (`SECRET_DOCS`).
- Problema: los montos llegan como texto libre ("Q 1,000 – 1,500"). Para comparar hacen falta números.

### 2. El piloto diario (`functions/bl-ads`)

**Lo que está desplegado hoy (v10)** corre una vez al día, lee por Windsor (en pausa, así que no recibe gasto real) y solo sabe pausar. Ninguna marca tiene tope guardado (`docs/adscfg`).

**La versión nueva del agente que mueve el dinero, escrita y probada el 27 dic 2026, SIN desplegar**, lee Meta directo y sigue la regla de Lu: «que mueva el dinero de lo que quede… puede gastar menos si quieres, pero no más». Está apagada para todas las marcas. Encenderla en una marca necesita el sí de Lu, con la marca y el tope nombrados.

| Archivo | Qué hace |
|---|---|
| `app/vistas/pauta-regla.js` | La regla. La usan la pantalla y el servidor, así que siempre dicen lo mismo. |
| `functions/bl-ads/reparto.ts` | Decide qué proponer, sin tocar nada: `mover`, `bajar`, `parar`, `pausar_tope`, `revisar` o `nada`. |
| `functions/bl-ads/ejecutar.ts` | Aplica un cambio: primero baja, después sube. Si algo falla a medias, el total nunca queda más alto. |
| `functions/bl-ads/correr.ts` | Una revisión completa: candado para que no corran dos a la vez, avisos, aprobar, frenar y deshacer. |
| `functions/bl-ads/meta.ts` | Lee y escribe en Meta. También pregunta qué deja hacer el permiso (`permisos`). |
| `functions/bl-ads/leer.ts` | Desplegada como `bl-ads-leer`. Solo lee en Meta: rechaza toda petición que no sea GET. La usa el botón «Leer los anuncios» de la Comparativa; la directora puede leer cualquier marca y cada persona solo la suya. Guarda `pautaposts`, cifrado, solo si hubo gasto real. |

#### Cuándo se dice cómo va una pauta

| Estado | Cuándo |
|---|---|
| Generando | Lleva 7 días o más con gasto y trajo al menos un resultado en los últimos 7 días. |
| Estancada | Cero resultados en 7 días con gasto, habiendo gastado lo que antes le costaban 3 resultados. Si todo siguiera igual, eso pasa por suerte menos de 5 de cada 100 veces. La que nunca trajo, o trajo menos de 5, no tiene con qué compararse: se le dan 14 días, o lo que tarde en gastar 3 veces lo que le cuesta un resultado a la otra. |
| Todavía es pronto | Menos de 7 días con gasto, o todavía no gastó lo suficiente para saberlo. |
| Por revisar | Parece que lo que falla es el registro, no la pauta (ver abajo). |

#### Qué se hace

Regla de Lu (27 dic 2026): «si ya no está trayendo leads y solo está generando gastos, se debe cambiar automáticamente». Vale en **cualquier** nivel de autonomía, siempre que el agente esté encendido en la marca.

- **Una se estancó y la otra genera:** la estancada se **para sola** y su dinero pasa a la otra, de a poco: hasta 20 % más, cada 3 días, para que Meta no vuelva a empezar el aprendizaje. Lo que todavía no se le puede sumar **no se gasta** (`guardado`). La que recibe necesita 5 resultados y no estar en aprendizaje.
- **Ninguna genera, o solo hay una y se estancó:** se paran solas y se pide escoger otra. La nueva nunca se enciende sin un sí.
- **Las dos generan:** no cambia nada solo. Si en una cada resultado cuesta la mitad o menos, y no puede ser suerte, se **sugiere** pasarle una parte (`pideSi`). Siempre espera un sí.
- **No se sabe la causa:** se dice «No sabemos la causa». No se inventa.
- **Deshacer:** vuelve a encender la que se paró, con su presupuesto de antes, y baja la otra. No se vuelve a juzgar en 7 días. Lo mismo si alguien la enciende directo en Meta.

#### Cuándo NO se toca nada

- La pauta no busca resultados (alcance, reproducciones, interacción): nunca se juzga por leads. El objetivo se lee del conjunto de anuncios (`optimization_goal`).
- Meta no contestó completo, o todavía no entrega los números de ayer.
- Los resultados los cuenta la página de la marca (píxel: `registro: "sitio"`) y nunca llegó ninguno, o la gente sigue dando clic igual y ninguna otra que se cuente así está trayendo.
- Dos o más se quedaron en cero el mismo día y la gente sigue dando clic igual.

En los dos últimos casos se avisa una vez por semana («Hay que revisar cómo se registran los leads») y se pide probar el formulario.

#### El tope del mes

El agente suma lo gastado y **lo peor que Meta podría gastar** de aquí a fin de mes, y no hace ningún cambio que pase de ahí. Meta puede gastar en un día hasta 75 % más que el presupuesto diario, y en una semana hasta 7 veces el diario; si el conjunto comparte presupuesto, un poco más. Si el tope ya se alcanzó, pausa, en cualquier nivel. El tope lleva su moneda (`adscfg.cur`); nunca se convierten monedas y, si no coincide con la cuenta de Meta, no se hace nada.

**Freno extra recomendado:** poner también el límite de gasto de la cuenta en Meta. Así, aunque Brandloop fallara, Meta tampoco pasaría de ahí.

#### Qué guarda cada movimiento (`docs/pautamov`)

`{id, at, dia, tipo, sugerencia, estado, paso, porque, hace, monto, guarda, moneda, ajustes:[{id, nombre, antes, despues, pausar}], de, a, ver:{vista, comparar:[de, a]}, deshacer, sale, nota, urgente}`

Es lo mismo que necesita el aviso de Bruno en la oficina: qué pasó (`paso`), por qué (`porque`), qué se hizo o se sugiere (`hace`, ya en pasado cuando `estado` es `hecho`) y a dónde lleva «Muéstrame» (`BL_compararPauta(de, a)`). Una pauta sin leads **no** es una alarma: `urgente` solo va cuando se alcanzó el tope.

#### Pruebas

`node --experimental-strip-types --test pruebas/*.test.ts`: meses inventados que nunca pasan el tope, dos revisiones a la vez, fallas a medias, deshacer, moneda equivocada y las sugerencias que siempre esperan un sí. Ninguna toca Meta.

### 3. En la app

- **Estrategia de pauta** (`app/vistas/pauta.js`, nuevo): tablero con planeado contra gastado, cómo trabaja el agente, el plan contra los anuncios reales línea por línea y qué pauta la competencia. Abajo queda el detalle del plan (pestañas de siempre).
- **Comparativa de pauta** (`app/vistas/pauta-comparar.js`, publicada para todas las marcas el 27 dic 2026; Lu: «sí, publica la comparativa con el botón… tiene que estar para todos»): dos pautas lado a lado, escogidas de la parrilla, con los leads de cada una, si alguna se estancó y desde qué día, qué se cambió, por qué, un botón para deshacer y el historial de cambios (`docs/pautamov`). Lee `docs/pautaposts`, que llena `bl-ads`. Un anuncio se une a su post de la parrilla solo por el id de la publicación. Los hechos directo en Meta salen como «Con pauta, fuera de la parrilla».
- **Resultados de pauta** (`viewAds` en `app/index.html`): campañas, tope mensual y propuesta de pausa.
- La comparación de hoy la hace la app en el navegador: acomoda cada campaña en una línea del plan según su objetivo o su nombre (alcance → frío, mensajes o tráfico → tibio, leads, formularios o remarketing → caliente). Es una aproximación.

## Lo que falta (para el equipo de desarrollo)

1. **Que el plan y el piloto se conecten.** El piloto solo mira el tope y el costo por clic; no sabe qué decía el plan. Debería leer `pautastrat` del mes y avisar cuando una línea se pasa de lo planeado o se queda atrás, no solo cuando se toca el tope.
2. **Montos numéricos en el plan.** Pedir al agente `amount` y `parts[].a` como números (y el rango aparte si lo hay), en la moneda de la marca.
3. **Etiquetar cada campaña con su línea del plan.** Al crear o importar una campaña, guardar `planLine` (temperatura y etiqueta). Hoy la app lo adivina por el nombre y el objetivo.
4. **Medir por resultado, no solo por clic.** Ya escrito en la versión nueva (leads, mensajes, ventas o visitas). Falta desplegarla y confirmar una lectura real.
5. **Esfuerzo.** Contar cuántos anuncios y cuántas piezas de la parrilla (`posts[].ad.pautar`) se hicieron para cada línea, y cuántas horas del equipo, para ver si el esfuerzo va donde está el dinero.
6. **Lecturas de Meta en pausa.** Windsor está en el plan gratis (1 cuenta) y hay 15 cuentas conectadas: desde el 29 nov devuelve un aviso en lugar de números. La sincronización de la app guardó ese aviso como si fuera una campaña (`clients/bex/ads/meta_Uh-oh…`). Hay que (a) leer Meta directo (ya escrito en la versión nueva, falta desplegarla) y (b) no guardar respuestas de error como campañas.
7. **Más redes.** LinkedIn Ads, TikTok Ads y Google Ads no están en el piloto. El plan sí los menciona. Qué pide cada una: `docs/CONEXIONES.md`.
8. **El permiso de Meta Ads tiene que incluir `ads_management`.** Con `ads_read` solo se puede leer, no pausar ni cambiar presupuestos. Los permisos dados antes de que `bl-publish` pidiera los dos hay que darlos otra vez en Conexiones. `leer.ts` dice qué deja hacer cada uno.
9. **`bl-publish?mode=ads` usa la versión 21 de la API de Marketing**, que venció el 9 sep 2025. La nueva usa la 25.
10. **Informe semanal.** La app promete "cada lunes qué va a salir y cada viernes cómo fue". Revisar que el envío exista y que use la comparación plan contra real.

## Qué no debe hacer nunca

- Gastar dinero nuevo, o crear o encender campañas, sin el sí de la directora. Lo único que sube solo es el presupuesto de la pauta que sí funciona, y solo con el dinero que dejó de gastar la que se pausó.
- Pasar el tope mensual.
- Inventar cifras: si no hay dato, se deja vacío y se dice.
