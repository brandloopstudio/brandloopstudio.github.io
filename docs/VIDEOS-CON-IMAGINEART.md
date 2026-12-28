# Videos desde una idea, con ImagineArt (28 dic 2026)

Cómo llega lo que una marca escribe hasta un video, qué guarda cada paso y qué falta.

## El camino

| Paso | Qué pasa | Dónde vive |
|---|---|---|
| 1. Idea | La marca escribe en **Contenido › Contenidos del próximo mes** (lanzamiento, tema, fecha, producto o ejemplo, con enlace e imágenes). También trae «No mencionar este mes». | `docs/clients/{marca}/wishes/{AAAA-MM}`, cifrado con la llave de la marca |
| 2. ADN | Se suman voz, colores, lo que la marca no dice y sus correcciones. | `brandCtx(c)` y `cbMarca(c)` en la app |
| 3. Guion y escenas | La IA de siempre (`bl-ai`) recibe la idea completa, el ADN y las reglas, y devuelve título, voz y escenas. **La petición exacta es la función `peticion()` de `app/vistas/tomas.js`**: es el único lugar donde se decide cómo entra la idea. | `video_piezas.ficha_e`, cifrado |
| 4. Tomas | Cada escena es un texto en inglés que la pantalla enseña tal cual. Al tocar «Generar» se aprueba con el costo que se vio y `bl-tomas` la pide a ImagineArt. | `video_tomas` |
| 5. Resultado | El reloj pregunta cada minuto, copia el archivo (los enlaces de ImagineArt vencen) y anota lo que cobró de verdad. | Bucket privado `tomas`, `video_tomas.creditos_real` |
| 6. Video y cambios | Se sube el video armado, se piden cambios con el segundo exacto y al final entra a la parrilla en «Por aprobar». Un cambio en una escena crea una versión nueva y conserva la anterior. | `video_finales`, `video_cambios`, `docs/clients/{marca}/posts/video-{id}` |

## Piezas

- **Pantalla:** `app/vistas/tomas.js`, en Contenido › Editor de video, pestaña «Desde una idea». Solo la ve la dirección. `video.js` sigue igual en la otra pestaña.
- **Servidor:** función `functions/bl-tomas`. `index.ts` atiende la pantalla, el reloj y el regreso del permiso; `imagineart.ts` habla con ImagineArt; `nucleo.ts` tiene las reglas, los modelos y los costos.
- **Base:** `functions/bl-tomas/esquema.sql`. Las cuatro tablas no tienen políticas: solo entra el servidor. El reloj es `cron.job` «brandloop-tomas» y solo llama a la función si hay algo pendiente.
- **Pruebas:** `pruebas/tomas.test.ts`, `pruebas/tomas-flujo.test.ts` (recorrido con ImagineArt simulado) y `pruebas/vista-tomas.test.mjs`.

## La conexión con ImagineArt

ImagineArt cobra por dos lados distintos:

1. **Su servidor MCP oficial** (`https://mcp.imagine.art`) usa los **créditos del plan**. Es el que se usa aquí.
2. **Su API con llave** (`api.imagine.art`) usa un **saldo aparte en dólares**. No se usa.

Se entra con OAuth 2.1 y PKCE: la directora toca «Conectar ImagineArt», entra en la página de ImagineArt y da permiso una vez. Brandloop nunca ve la contraseña. Los permisos quedan en `bl_agent_secret`, fila `imagineart`, que solo lee el servidor, y se renuevan solos. No hay ninguna llave que copiar.

Fuentes: [ayuda del MCP](https://docs.imagine.art/integrations/imagine-mcp) y paquete oficial `@imagineartofficial/mcp`.

## Reglas de gasto

- Está apagado de entrada (`docs/ajustes/video-ia`). La directora lo enciende y pone el tope de créditos por marca al mes (40).
- Cada toma se aprueba con el costo a la vista. Si el costo cambió, la base la rechaza (`bl_tomas_aprobar`).
- Una toma que se cortó al pedirla queda «dudosa» y **nunca se repite sola**, porque pudo haberse cobrado.
- Costos de partida según su ayuda: Seedream 5.5, 0.2 por imagen; Kling 3.0 Pro, cerca de 1 por segundo; Omni Flash 1.2, cerca de 0.17 por segundo. Después manda el promedio de lo que cobró de verdad.

## Cuando el plan se acabe

Los créditos del plan vencen con él. Lo ya hecho sigue en Brandloop porque está copiado; lo que se detiene es generar. Para seguir hay dos caminos: volver a tener un plan (no se cambia nada) o pasar a la API con saldo (se cambia solo `imagineart.ts`; la pantalla, las tablas y las reglas quedan igual).

## Lo que falta

- **Armar el video solo.** Hoy se unen las escenas, la voz y el sonido en un editor y se sube el resultado. Para que lo haga Brandloop hace falta la máquina del editor (`bl-video`, repositorio privado `brandloop-editor`).
- **Voz.** El guion queda escrito, pero no se genera audio.
- **Abrirlo a las marcas.** Hoy `bl-tomas` rechaza toda cuenta que no sea de dirección. Los términos de ImagineArt dicen que el acceso es para uso directo de quien contrata: antes de que un cliente genere con su propio botón, hay que preguntarle a ImagineArt por escrito.
