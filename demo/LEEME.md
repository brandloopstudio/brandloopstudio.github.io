# Brandloop · versión de prueba

Copia de la app de Brandloop para recorrerla completa sin tocar la app en vivo.

- **Usuarios:** directora / `brandloop-demo` (ve todas las marcas y todo el menú) y cliente / `brandloop-demo` (solo ve Café Volcán, como la ve un cliente).
- **Datos:** cuatro marcas de ejemplo: Café Volcán y Clínica Aurora (inventadas), Brandloop y Zero Risk (marcas reales; de Zero Risk solo se usa lo público de su sitio, zerorisk.online). Todas las cifras, resultados y personas son de ejemplo.
- **Servidor:** no hay. Lo que en la app real hace Supabase (guardar, funciones, IA, publicación) aquí se simula en el navegador. Los cambios se quedan solo en ese navegador; «Reiniciar datos» vuelve al inicio.

## Cómo está hecha

- `index.html` es el mismo código de `app/index.html`. Solo cambia la capa de datos: en lugar de `supabase-js` y el bloque «capa de datos sobre Supabase», carga:
  - `datos.js`: genera los datos de ejemplo con la fecha del día (el mes actual siempre tiene contenido) y las cuentas cifradas de los dos usuarios, con el mismo esquema de cifrado por marca que la app real.
  - `shim.js`: expone la misma interfaz `window.claude.use(...)` (`db`, `user`, `sample`, `social`, `mcp`, `assets`, `downloads`) y `BL_AUTH`, `BL_FN`, `BL_TOOL`, guardando todo en `localStorage`.
- Se arma con `node herramientas/demo/construir.mjs` desde la raíz del repo. Volver a correrlo después de cambiar `app/` la deja al día.

## Qué no hace la demo

- No llama a ninguna función del servidor (escucha social, IA, eye tracking, publicación en redes, documentos): muestra un aviso.
- No tiene fotos reales de marcas; las piezas usan los diseños automáticos con la paleta de cada marca.
