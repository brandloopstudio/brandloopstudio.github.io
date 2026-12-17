# Brandloop · versión de prueba

Copia de la app de Brandloop para recorrerla completa sin tocar la app en vivo.

- **Usuarios:** directora / `brandloop-demo` (ve todas las marcas y todo el menú) y cliente / `brandloop-demo` (solo ve Café Volcán, como la ve un cliente).
- **Datos:** cinco marcas: Café Volcán y Clínica Aurora (inventadas), Brandloop y Zero Risk (marcas reales; de Zero Risk solo se usa lo público de su sitio, zerorisk.online). Todas las cifras, resultados y personas son de ejemplo. BEX Proptech (16 dic 2026, `extras/zz-bex.js`): marca real sin nada de ejemplo, solo con lo que BEX ya publicó. Tiene sus 15 publicaciones más recientes de Instagram (3 fijadas y las 12 últimas) como publicadas, con imagen, texto, fecha y sus me gusta y compartidos, y los seguidores de Instagram (261), Facebook (88) y LinkedIn (148), todo leído en sus redes el 16 dic 2026. El perfil sale de bex.com.gt. El archivo se llama `zz-bex.js` para que cargue al final y quite lo de ejemplo que los otros archivos generan para BEX.
- **Servidor:** no hay. Lo que en la app real hace Supabase (guardar, funciones, IA, publicación) aquí se simula en el navegador. Los cambios se quedan solo en ese navegador; «Reiniciar datos» vuelve al inicio.

## Cómo está hecha

- `index.html` es el mismo código de `app/index.html`. Solo cambia la capa de datos: en lugar de `supabase-js` y el bloque «capa de datos sobre Supabase», carga:
  - `datos.js`: genera los datos de ejemplo con la fecha del día (el mes actual siempre tiene contenido) y las cuentas cifradas de los dos usuarios, con el mismo esquema de cifrado por marca que la app real.
  - `shim.js`: expone la misma interfaz `window.claude.use(...)` (`db`, `user`, `sample`, `social`, `mcp`, `assets`, `downloads`) y `BL_AUTH`, `BL_FN`, `BL_TOOL`, guardando todo en `localStorage`.
- Se arma con `node herramientas/demo/construir.mjs` desde la raíz del repo. Volver a correrlo después de cambiar `app/` la deja al día.

## Qué no hace la demo

- No llama a ninguna función del servidor (escucha social, IA, eye tracking, publicación en redes, documentos): muestra un aviso.
- No tiene fotos reales de marcas; las piezas usan los diseños automáticos con la paleta de cada marca.
