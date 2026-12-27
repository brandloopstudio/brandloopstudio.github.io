# Agentes de la oficina en pixel (muestra de estilo)

Personas dibujadas con código, sin imágenes ni créditos. Todavía **no** está conectado a la app: es la muestra de estilo con Lía, Nico y Elena.

- `pixel.js`: arma cada persona por piezas y la mueve (trabajando, piensa, habla, muestra, saluda).
- `scene.js`: el estudio de cada oficio, el escritorio con el logo de la marca y la versión chica para la oficina.
- `team.js`: la vista «Equipo», donde se agranda quien habla. Los estados son los de `app/oficina.html`.
- `render.js`, `office.js`, `marcas.js`: generan el video y las imágenes de muestra (Node, `@napi-rs/canvas` y `@fontsource/figtree`).
