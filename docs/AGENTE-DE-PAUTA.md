# Agente de pauta

Nota para el equipo de desarrollo (22 dic 2026). Lu pidió dejar por escrito qué hace hoy el agente de pauta, qué falta y qué se puede mejorar, porque es una pieza importante de Brandloop.

## Qué tiene que hacer, en una frase

Armar cada mes el plan de anuncios pagados de cada marca, y después comparar todos los días ese plan contra lo que de verdad se gastó y lo que trajo, para avisar a tiempo y mover el dinero a lo que funciona, siempre dentro del tope que fijó la marca.

## Qué existe hoy

Son dos piezas separadas que todavía no se hablan entre sí.

### 1. El plan del mes (`functions/bl-agent`, documento `pautastrat`)

- Se genera con el resto del plan (`PLAN_ORDER`) y se actualiza cada mes (`MONTHLY`). Desde el último día hábil del mes ya trabaja el mes siguiente.
- Revisa si la competencia pauta (Biblioteca de anuncios de Meta, LinkedIn, Google) y entrega: titular, resumen, competidores, qué pautar (`do`), qué no pautar (`dont`), mensajes que ganan (`angles`), herramientas (`tools`) y el reparto por mes (`months[].parts[]` con `temp` frío/tibio/caliente, `l` etiqueta y `a` monto).
- Está cifrado de punta a punta (`SECRET_DOCS`).
- Problema: los montos llegan como texto libre ("Q 1,000 – 1,500"). Para comparar hacen falta números.

### 2. El piloto diario (`functions/bl-ads`)

**Lo que está desplegado hoy (v10)** corre una vez al día, lee por Windsor (en pausa, así que no recibe gasto real) y solo sabe pausar. Ninguna marca tiene tope guardado (`docs/adscfg`).

**La versión nueva, escrita y probada el 27 dic 2026, SIN desplegar** (rama `pauta-mueve-lo-que-queda`), lee Meta directo y sigue la regla de Lu: «que mueva el dinero de lo que quede… puede gastar menos si quieres, pero no más». Está apagada para todas las marcas. Encenderla en una marca necesita el sí de Lu, con la marca y el tope nombrados.

| Archivo | Qué hace |
|---|---|
| `app/vistas/pauta-regla.js` | La regla. La usan la pantalla y el servidor, así que siempre dicen lo mismo. |
| `functions/bl-ads/reparto.ts` | Decide qué proponer, sin tocar nada: `mover`, `bajar`, `parar`, `pausar_tope`, `revisar` o `nada`. |
| `functions/bl-ads/ejecutar.ts` | Aplica un cambio: primero baja, después sube. Si algo falla a medias, el total nunca queda más alto. |
| `functions/bl-ads/correr.ts` | Una revisión completa: candado para que no corran dos a la vez, avisos, aprobar, frenar y deshacer. |
| `functions/bl-ads/meta.ts` | Lee y escribe en Meta. |

#### Cuándo se dice cómo va una pauta

| Estado | Cuándo |
|---|---|
| Generando | Lleva 7 días o más con gasto y trajo al menos un resultado en los últimos 7 días. |
| Ya no genera | Cero resultados en 7 días con gasto, habiendo gastado lo que antes costaban 3 resultados. Si todo siguiera igual, eso pasa por suerte menos de 5 de cada 100 veces. |
| Todavía es pronto | Menos de 7 días con gasto, o todavía no gastó lo suficiente para saberlo. |

#### Qué se hace

- **Las dos generan:** nada. Si en una cada resultado cuesta la mitad o menos, y no puede ser suerte, solo se **sugiere** pasarle una parte. Siempre espera un sí, aunque la marca esté en automático (`pideSi`).
- **Una ya no genera y la otra sí:** se pasa dinero de la primera a la segunda, de a poco: hasta 20 % más al día para la que recibe y hasta 50 % menos para la que da. Descanso de 3 días entre cambios de la misma pauta. La que recibe necesita 5 resultados y no estar en fase de aprendizaje.
- **Ninguna genera, o solo hay una y dejó de generar:** se propone pararlas y preparar otra. La nueva nunca se enciende sola.
- **No se sabe la causa:** se dice «No sabemos la causa». No se inventa.

#### El tope del mes

El agente suma lo gastado y **lo peor que Meta podría gastar** de aquí a fin de mes, y no hace ningún cambio que pase de ahí. Meta puede gastar en un día hasta 75 % más que el presupuesto diario, y en una semana hasta 7 veces el diario; si el conjunto comparte presupuesto, un poco más. Si el tope ya se alcanzó, pausa, en cualquier nivel. El tope lleva su moneda (`adscfg.cur`); nunca se convierten monedas y, si no coincide con la cuenta de Meta, no se hace nada.

**Freno extra recomendado:** poner también el límite de gasto de la cuenta en Meta. Así, aunque Brandloop fallara, Meta tampoco pasaría de ahí.

#### Qué guarda cada movimiento (`docs/pautamov`)

`{id, at, dia, tipo, sugerencia, estado, paso, porque, hace, monto, moneda, ajustes:[{nombre, antes, despues, pausar}], de, a, ver:{vista, comparar:[de, a]}, deshacer, sale, nota, urgente}`

Es lo mismo que necesita el aviso de Bruno en la oficina: qué pasó (`paso`), por qué (`porque`), qué se propone (`hace`) y a dónde lleva «Muéstrame» (`BL_compararPauta(de, a)`). Una pauta sin leads **no** es una alarma: `urgente` solo va cuando se alcanzó el tope.

#### Pruebas

`node --experimental-strip-types --test pruebas/*.test.ts`: meses inventados que nunca pasan el tope, dos revisiones a la vez, fallas a medias, deshacer, moneda equivocada y las sugerencias que siempre esperan un sí. Ninguna toca Meta.

### 3. En la app

- **Estrategia de pauta** (`app/vistas/pauta.js`, nuevo): tablero con planeado contra gastado, cómo trabaja el agente, el plan contra los anuncios reales línea por línea y qué pauta la competencia. Abajo queda el detalle del plan (pestañas de siempre).
- **Comparativa de pauta** (`app/vistas/pauta-comparar.js`, sin publicar hasta que Lu lo apruebe): dos pautas lado a lado, escogidas de la parrilla, con el estado de cada una, el costo por resultado y el día en que dejó de generar. Lee `docs/pautaposts`, que llena `bl-ads`. Un anuncio se une a su post de la parrilla solo por el id de la publicación. Los hechos directo en Meta salen como «Con pauta, fuera de la parrilla».
- **Resultados de pauta** (`viewAds` en `app/index.html`): campañas, tope mensual y propuesta de pausa.
- La comparación de hoy la hace la app en el navegador: acomoda cada campaña en una línea del plan según su objetivo o su nombre (alcance → frío, mensajes o tráfico → tibio, leads, formularios o remarketing → caliente). Es una aproximación.

## Lo que falta (para el equipo de desarrollo)

1. **Que el plan y el piloto se conecten.** El piloto solo mira el tope y el costo por clic; no sabe qué decía el plan. Debería leer `pautastrat` del mes y avisar cuando una línea se pasa de lo planeado o se queda atrás, no solo cuando se toca el tope.
2. **Montos numéricos en el plan.** Pedir al agente `amount` y `parts[].a` como números (y el rango aparte si lo hay), en la moneda de la marca.
3. **Etiquetar cada campaña con su línea del plan.** Al crear o importar una campaña, guardar `planLine` (temperatura y etiqueta). Hoy la app lo adivina por el nombre y el objetivo.
4. **Medir por resultado, no solo por clic.** Ya escrito en la versión nueva (leads, mensajes, ventas o visitas). Falta desplegarla y confirmar una lectura real de BEX e IsiCare.
5. **Esfuerzo.** Contar cuántos anuncios y cuántas piezas de la parrilla (`posts[].ad.pautar`) se hicieron para cada línea, y cuántas horas del equipo, para ver si el esfuerzo va donde está el dinero.
6. **Lecturas de Meta en pausa.** Windsor está en el plan gratis (1 cuenta) y hay 15 cuentas conectadas: desde el 29 nov devuelve un aviso en lugar de números. La sincronización de la app guardó ese aviso como si fuera una campaña (`clients/bex/ads/meta_Uh-oh…`). Hay que (a) leer Meta directo (ya escrito en la versión nueva, falta desplegarla) y (b) no guardar respuestas de error como campañas.
7. **Más redes.** LinkedIn Ads, TikTok Ads y Google Ads no están en el piloto. El plan sí los menciona. Qué pide cada una: `docs/CONEXIONES.md`.
8. **Panel de movimientos en la app** (ver, frenar, aprobar, deshacer). El servidor ya lo permite; falta la pantalla.
9. **`bl-publish?mode=ads` usa la versión 21 de la API de Marketing**, que venció el 9 sep 2025. La nueva usa la 25.
10. **Informe semanal.** La app promete "cada lunes qué va a salir y cada viernes cómo fue". Revisar que el envío exista y que use la comparación plan contra real.

## Qué no debe hacer nunca

- Gastar dinero nuevo, subir presupuestos o crear campañas sin el sí de la marca.
- Pasar el tope mensual.
- Inventar cifras: si no hay dato, se deja vacío y se dice.
