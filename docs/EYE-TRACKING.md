# Eye tracking predictivo y Resultados en redes

Revisión del 22 de diciembre de 2026.

## Cómo mide el eye tracking

1. Brandloop toma una foto de la pieza tal como se ve en la parrilla (html2canvas, en el navegador).
2. Encuentra el titular, el logo, el botón y la imagen dentro de la pieza.
3. El modelo de atención UNISAL (`mirada/modelo/unisal_mit1003.onnx`) predice el mapa de calor: dónde mira la gente en los **primeros 3 segundos**, sin buscar nada en particular. Está entrenado con el estudio MIT1003, que registró la mirada de personas reales con cámaras de eye tracking.
4. El servidor (`functions/bl-mirada/lectura.ts`) reparte ese mapa entre las partes de la pieza (de cada 100 miradas, cuántas caen en cada parte) y calcula el orden en que la mirada llega a cada parte (10 fijaciones simuladas).
5. Con eso arma el semáforo, el puntaje de 0 a 100, los problemas, los consejos y, si hace falta, una versión ajustada.

Lo ideal por pieza: titular 25 de cada 100 miradas o más, botón 10 o más, logo 5 o más.

## Qué revisé y qué cambió

Corrí el modelo real (el mismo archivo ONNX) sobre piezas de prueba. El mapa de calor sale bien: el texto grande atrae la mirada y un botón de poco contraste casi no la recibe.

Lo que estaba mal era **cómo se contaba**:

- El semáforo solo miraba el porcentaje. Un logo chico podía salir «casi nadie lo ve» y, en la misma pantalla, «la mirada llega al logo entre el segundo 1 y 2». Ahora el estado cuenta las dos cosas:
  - **Se ve bien**: llega a lo ideal, o la mirada llega en los primeros 3 segundos y tiene al menos la mitad de lo ideal (el titular, además, si es lo primero que se mira).
  - **Regular**: la mirada llega pero con poco, o tiene la mitad de lo ideal pero la mirada no llega a tiempo.
  - **Mal**: ni llega ni tiene la mitad.
- El puntaje ahora respeta el semáforo: si algo «se ve bien», suma completo.
- Cada parte dice cuándo llega la mirada («llega en el primer segundo», «no llega en los primeros 3 segundos»).
- La advertencia de «miradas que caen fuera del titular, el logo y el botón» ya no llama «partes sin mensaje» a una foto de fondo.
- En la versión de prueba, los datos de ejemplo siguen la misma regla (el orden de lectura solo muestra lo que la mirada alcanza a ver).

Pruebas: `node --experimental-strip-types --test pruebas/mirada.test.ts` (5 pasan).

## Cómo se dibuja (27 de diciembre de 2026)

Todo el dibujo vive en `app/vistas/calor.js` (`window.BLCalor`) y lo usan la pantalla principal, la medición completa, las miniaturas, las pruebas A/B y el reporte.

- **Mapa de calor.** Sale del mapa de atención que guarda el servidor. Antes, la pantalla principal lo armaba con manchas a partir de las cajas y de 5 fijaciones, y podía pintar de rojo una zona que casi no se mira. Ahora pide el mapa real a `bl-mirada/v1/datos` (solo lee lo guardado: no vuelve a medir). Si la medición no guardó su mapa, lo dice.
- **Color.** Se ordena la pieza de lo más mirado a lo menos mirado y se va sumando: del amarillo al rojo está la mitad de las miradas; lo que queda sin color junta lo último. No depende de un tope inventado.
- **Texto legible.** Las letras y los bordes se vuelven a poner encima del color.
- **Orden de la mirada.** Sin flechas: se ilumina cada parte que la mirada alcanza, con su número y su nombre por fuera, donde la foto tiene menos detalle. Los números son los mismos de la lista. Lo que «casi no llega» va oscuro y sin número. Usa las 10 fijaciones y la misma regla del servidor (`lectura.ts`).
- En la versión de prueba (`demo/`) no hay servidor: el mapa es de ejemplo, con el mismo pincel.

Pruebas: `node --test pruebas/calor.test.mjs`.

## Lo que la medición no hace

- Es una predicción, no una prueba con personas. No usa cámaras, no mide clics ni ventas.
- Predice los primeros 3 segundos de una mirada libre. Si la persona busca algo concreto (un precio, un botón), mira distinto.
- El porcentaje depende del tamaño: una parte grande junta más miradas. Por eso el estado también cuenta si la mirada llega a tiempo.
- La foto de la pieza la toma el navegador; fuentes o imágenes que no cargan a tiempo pueden cambiar un poco el resultado. Medir de nuevo lo corrige.

## Diseño (estilo «Métricas por red»)

- **Eye tracking**: tablero oscuro con medidor circular del puntaje promedio, la frase principal, piezas medidas / por mejorar / puntaje con ajustes, y las barras de logo, titular y botón. Filtros con el logo de cada red. La ficha de cada pieza es oscura, con medidor de su puntaje.
- **Resultados en redes**: tarjetas oscuras por red con su logo y degradado real, la tarjeta elegida brilla con el color de la red. El resumen lleva el logo grande de la red. Las gráficas (formato, tema, tipo de texto, día y hora, tendencia) usan el color de la red.
- Los logos y colores salen de `app/vistas/redes.js` (`window.BL_NETS`), los mismos de Métricas por red.

## Para publicar

1. Unir la rama a `main` (lo decide Lu).
2. Subir la función del servidor con el cambio del semáforo: `supabase functions deploy bl-mirada`. Sin este paso, las pantallas ya se ven nuevas, pero las mediciones nuevas siguen con la regla anterior.
3. Las mediciones viejas no cambian solas; con «Medir de nuevo» se recalculan.
