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

### 2. El piloto automático diario (`functions/bl-ads`)

- Corre una vez al día por marca con cuenta de Meta (`META_ACC`: hoy solo BEX e IsiCare).
- Lee el gasto del mes por campaña en Meta vía Windsor.
- Si el gasto llega al tope (`docs/adscfg.cap`) pausa todo lo activo, en cualquier nivel de autonomía. Al 80 % avisa una vez. En mes nuevo vuelve a encender lo que pausó por tope (salvo en nivel "aprobar").
- Busca la campaña con costo por clic mayor al doble del promedio: en nivel "auto" la pausa, en "avisar" la propone y la dueña la aprueba en la app.
- Nunca sube presupuestos ni crea campañas.
- Guarda su estado en `docs/adsauto` y deja todo en la bitácora (`docs/activity`, autor "bruno").

### 3. En la app

- **Estrategia de pauta** (`app/vistas/pauta.js`, nuevo): tablero con planeado contra gastado, cómo trabaja el agente, el plan contra los anuncios reales línea por línea y qué pauta la competencia. Abajo queda el detalle del plan (pestañas de siempre).
- **Resultados de pauta** (`viewAds` en `app/index.html`): campañas, tope mensual y propuesta de pausa.
- La comparación de hoy la hace la app en el navegador: acomoda cada campaña en una línea del plan según su objetivo o su nombre (alcance → frío, mensajes o tráfico → tibio, leads, formularios o remarketing → caliente). Es una aproximación.

## Lo que falta (para el equipo de desarrollo)

1. **Que el plan y el piloto se conecten.** El piloto solo mira el tope y el costo por clic; no sabe qué decía el plan. Debería leer `pautastrat` del mes y avisar cuando una línea se pasa de lo planeado o se queda atrás, no solo cuando se toca el tope.
2. **Montos numéricos en el plan.** Pedir al agente `amount` y `parts[].a` como números (y el rango aparte si lo hay), en la moneda de la marca.
3. **Etiquetar cada campaña con su línea del plan.** Al crear o importar una campaña, guardar `planLine` (temperatura y etiqueta). Hoy la app lo adivina por el nombre y el objetivo.
4. **Medir por resultado, no solo por clic.** El piloto decide con costo por clic. Para marcas de mensajes o formularios hay que usar costo por mensaje o por lead (Windsor trae `actions`/leads).
5. **Esfuerzo.** Contar cuántos anuncios y cuántas piezas de la parrilla (`posts[].ad.pautar`) se hicieron para cada línea, y cuántas horas del equipo, para ver si el esfuerzo va donde está el dinero.
6. **Lecturas de Meta en pausa.** Windsor está en el plan gratis (1 cuenta) y hay 15 cuentas conectadas: desde el 29 nov devuelve un aviso en lugar de números. La sincronización de la app guardó ese aviso como si fuera una campaña (`clients/bex/ads/meta_Uh-oh…`). Hay que (a) subir el plan de Windsor o leer Meta directo con la API de Marketing, y (b) no guardar respuestas de error como campañas.
7. **Más redes.** LinkedIn Ads y Google Ads no están en el piloto. El plan sí los menciona.
8. **Informe semanal.** La app promete "cada lunes qué va a salir y cada viernes cómo fue". Revisar que el envío exista y que use la comparación plan contra real.

## Qué no debe hacer nunca

- Gastar dinero nuevo, subir presupuestos o crear campañas sin el sí de la marca.
- Pasar el tope mensual.
- Inventar cifras: si no hay dato, se deja vacío y se dice.
