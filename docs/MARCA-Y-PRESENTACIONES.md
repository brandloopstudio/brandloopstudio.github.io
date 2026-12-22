# Marca como brand book y presentaciones automáticas

Nota para el equipo de desarrollo (22 dic 2026). Sale de la revisión de Lu del 21 de diciembre:

> «Marca debería ser tipo un brand book. Y la parte de presentaciones, que puedan subir los slides y lo hagan limpio y bonito […] se entrega en HTML, en PDF y en PowerPoint […] quisiera que fuera automático. Tal vez solo hay que hacer una base para cada uno y simplemente ese se usa.»
> «Historia de producto y la página web se tienen que estar actualizando. Si no tienen página web, solo no aparecen los datos.»

## 1. Brand book (`app/vistas/brandbook.js`)

- Nueva vista `book`, primera opción del grupo Marca: al tocar «Marca» se abre el libro.
- Una sola página con portada (logo sobre el color oscuro de la marca, frase, paleta y letras) y capítulos numerados:
  Esencia, Personalidad y tono, Logo, Color, Tipografía, Audiencia, Aplicaciones, Productos, Página web y, si existe, el brand book oficial que entregó la marca (`BOOKS` en `index.html` o `c.book`).
- No inventa nada. Cada capítulo sale de datos que ya existen: `clients/{cid}` (logo, paleta, letras, tono, dos/donts), `docs/compass` (Brújula), `docs/prodstories` y `docs/webaudit`. Si la marca no tiene un dato, el capítulo no aparece (por ejemplo, sin página web no hay capítulo de página web).
- Reusa las piezas de `vistas/marca.js` (`mbK`, `mbLogo`, `mbSwatches`, `mbVariants`, `mbRulesVis`, `mbTypeSpec`, `mbCard`, `mbPost`…). Las pantallas de detalle (Brújula, Perfil, Identidad, Historias por producto, Página web) siguen igual y cada capítulo lleva a la suya.
- Ruta: `book` no está en el `switch` de `index.html`; `brandbook.js` envuelve `viewHome` y atiende `S.view==="book"` antes de caer en el Inicio. Si prefieren, agreguen `case "book": return viewBook(c);` y quiten el envoltorio.
- «Descargar en PDF» usa la ventana de imprimir del navegador con un estilo de impresión que solo deja el libro.
- Pendiente para ustedes: las fotos de las personas en el capítulo Audiencia. Hoy salen iniciales; la Audiencia ya tiene sus fotos (`vistas/audiencia.js`), pero esa función está dentro de su archivo. Si la exponen (`window.BL_personaFoto`), el libro puede usarla.

## 2. Que la historia de producto y la página web se actualicen solas (`functions/bl-agent`)

- `prodstories` pasa de trimestral a **mensual**, igual que `webaudit`. Las historias por producto salen de la página oficial de la marca, así que se renuevan cada mes con ella.
- Sin página web registrada (`clients/{cid}.website` vacío), el agente **ya no analiza ninguna página**. Antes el texto pedía «búscalo», y podía tomar la página de otra empresa. Ahora la sección queda vacía y en el brand book no aparece.

## 3. Presentaciones automáticas (`app/vistas/presentaciones.js` y `functions/bl-documento`)

### Cómo funciona

1. Arriba de Presentaciones está «Sube tus láminas»: se sube un PowerPoint, PDF o Word en borrador (o se pega el texto). Por defecto queda elegido «Presentación».
2. `bl-documento` lee el archivo (`leer.ts`), reparte el texto en láminas que caben, y lo arma con **la base de la marca**: logo para fondo oscuro, color principal, color oscuro, letras de títulos y textos (`marca.ts`). No hay que subir nada 48 horas antes: tarda menos de un minuto.
3. Salen tres archivos en el bucket privado `documentos/{cid}/{id}/`: `documento.pdf`, `documento.html` y, nuevo, **`documento.pptx`** (editable, mismo diseño). La app muestra los botones PDF, HTML y PowerPoint.
4. Debajo sigue el «Plan de marketing, armado solo», que ya bajaba en PDF, HTML y PowerPoint desde el navegador.

### Lo nuevo en el servidor

- `functions/bl-documento/pptx.ts`: arma el PowerPoint con `pptxgenjs@3.12.0` (MIT) a partir de las mismas láminas que dibuja el PDF (`pdfPresentacion` devuelve `slides`). Portada, separadores de parte, láminas con título, párrafos, viñetas, notas, tablas e imágenes; fondo del color oscuro y aro del color principal, igual que el PDF.
- `index.ts`: genera `documento.pptx` solo para presentaciones, lo sube con el PDF y el HTML, devuelve `pptx: true` y el enlace `pptx_bajar`. `mode:"enlaces"` y `mode:"borrar"` ya incluyen el `.pptx`. Si el PowerPoint falla, igual salen el PDF y el HTML con un aviso.
- Probado en Node con `pptxgenjs` y abierto con LibreOffice (6 láminas: portada, parte, texto con viñetas, imagen, solo imágenes y tabla). **Falta probarlo en Deno al desplegar la función**: `npm:pptxgenjs` debería funcionar, pero confirmen que `p.write({ outputType: "uint8array" })` responde en Supabase Edge.
- Las presentaciones subidas antes de este cambio no tienen PowerPoint; la app avisa que hay que subirlas otra vez.

### Lo que no se hace (a propósito)

- No se cambia el texto del cliente. Solo cambia la forma.
- No se usan plantillas de PowerPoint de cada marca: la base sale de los datos de la marca. Si una marca entrega su propia plantilla `.potx`, se puede agregar después como `base` por marca.

## Cómo desplegar

1. Unir la rama a `main` (solo con el sí de Lu).
2. `supabase functions deploy bl-documento` y `supabase functions deploy bl-agent`.
3. Subir un PowerPoint de prueba en Presentaciones y bajar los tres archivos.
