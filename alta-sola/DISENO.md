# Cliente nuevo solo con nombre, página y comentarios

Rama `alta-sola` del repositorio de la app · 9 dic 2026 · **sin publicar y sin desplegar**.

## Qué hace Luisa (y nada más)

1. En la app, **Agregar cliente**: nombre, página web y «Lo que sé de esta marca» (sus comentarios). Países y sector son opcionales.
2. Brandloop arma todo solo, paso por paso. Luisa ve el avance en **Clientes nuevos → Altas en curso**.
3. Cuando un paso termina, queda **«Para revisar»**. Luisa lo aprueba (pasa a la marca) o lo rechaza (se vuelve a hacer o se descarta).
4. La marca no ve nada del análisis hasta que Luisa lo aprueba.
5. Conectar Meta y LinkedIn sigue necesitando que la marca dé permiso una vez (regla de Meta y LinkedIn); la cadena lo deja anotado como pendiente de la marca.

## La cadena (función nueva `bl-alta`)

Un reloj (`brandloop-alta`, cada 2 minutos) llama a `bl-alta?mode=trabajo`; cada llamada hace **un paso** de una marca, como la revisión de cada noche. Antes de cada paso que gasta revisa `pauses/<cid>` y el tope de gasto de la marca (`BL_ALTA_MAX_USD`, 6 US$ por alta si no se cambia; Luisa lo ajusta por marca en Clientes nuevos).

| # | Paso | Usa | Qué deja |
|---|---|---|---|
| 1 | Identificar la empresa | `bl-research` (identificar) | nombre legal, productos, países, redes y canales, cada uno con su enlace |
| 2 | Leer la página | `bl-audit` (página) | qué tiene la página y qué le falta |
| 3 | Leer las redes | `bl-audit` (redes) con las redes del paso 1 | qué publica y qué no se pudo ver |
| 4 | Países | formulario de la marca > comentarios de Luisa > paso 1 (con enlace) | `countries` de la marca. Si no hay fuente, **espera a Luisa** (no adivina) |
| 5 | Competencia por país | `bl-research` (competencia) | competidores con fuente → mapa de competencia |
| 6 | Preguntas para las IA por país | modelo de lenguaje (preguntas de compra, no datos) | `geoPromptsBy` de la marca |
| 7 | Medición en las IA por país | `bl-geo` (cada IA con clave) | mediciones en IA Search |
| 8 | Plan | `bl-agent?mode=plan&cid=` (una sección por llamada) | auditoría web, audiencia, historias por producto, estrategia, embudo, pauta, innovación, correos |
| 9 | Escucha | `bl-escucha` (primera corrida) y reloj semanal `brandloop-escucha` | tablero de escucha |

Reglas que cumple el código (y sus pruebas):
- **Fijado a su `cid`**: toda escritura pasa por una sola función que rechaza rutas fuera de `alta/<cid>`, `clients/<cid>` o `notas/<cid>`.
- **Pausa**: `bl-alta` no llama a nada de una marca en pausa; además cada función llamada revisa la pausa por su cuenta.
- **Sin fuente, fuera**: producto, competidor, país o red sin enlace no pasa a la marca; queda en «Por conseguir».
- **Avisos solo a Luisa**: fallas, claves y saldo quedan en `alta/<cid>` (solo administración) y en `nightly/alerts`. La marca solo ve lo aprobado.
- **No se nombra a Claude**: lo que pasa a la marca se revisa con una lista de palabras (Claude, Anthropic, «inteligencia artificial propone»…); los nombres de las IA solo aparecen como lo que se mide en IA Search.

## Dónde queda cada cosa

| Ruta | Quién la lee | Qué es |
|---|---|---|
| `alta/<cid>` | solo administración | estado de la cadena: pasos, intentos, gasto, avisos |
| `alta/<cid>/borrador/<doc>` | solo administración | lo que espera la revisión de Luisa, con su ruta de destino (`destino`) |
| `notas/<cid>` | solo administración y agentes | «Lo que sé de esta marca»: texto de Luisa, cifrado con la llave de la marca, marcado `fuente: "Luisa"` |
| `clients/<cid>/...` | la marca | solo lo aprobado |

Mientras la marca está en revisión (`alta/<cid>.revision = true`), `bl-agent` y `bl-escucha` escriben en el borrador en vez de en `clients/<cid>`. Al aprobar, el borrador se copia tal cual (ya va cifrado con la llave de la marca).

## Funciones que cambian

| Función | Cambio |
|---|---|
| **bl-alta** (nueva) | la cadena: iniciar, trabajo, estado, aprobar, rechazar, repetir, notas |
| **bl-intake** | guarda países, moneda, productos, redes y modo; con `modo: "agencia"` y marca, el envío es real y marca el formulario como hecho; avisa a la cadena |
| **bl-agent** | modo plan: escribe en el borrador mientras la marca está en revisión, lee las notas de Luisa como contexto marcado, y acepta `cid` del reloj de altas |
| **bl-escucha** | escribe en el borrador mientras la marca está en revisión (sigue sin desplegar) |
| bl-research, bl-audit, bl-geo | sin cambios: no escriben en la base |
| bl-nightly | sin cambios: no toca marcas en revisión (salta las que tienen `alta/<cid>.revision`) — **un cambio de una línea** |

App (rama `alta-sola`): «Agregar cliente» con nombre, web y comentarios; caja «Lo que sé de esta marca» en el perfil; «Altas en curso» en Clientes nuevos con el avance por paso y Aprobar / Rechazar / Volver a hacer.

Relojes nuevos (solo con visto bueno): `brandloop-alta` cada 2 min y `brandloop-escucha` cada hora (toma una marca con 7 días sin escucha).
