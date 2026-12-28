# Países: dónde vende la marca y cuáles explora

Para todas las marcas. Cada marca guarda su propia lista.

- `countries`: países donde la marca vende. Las revisiones automáticas (visibilidad en IA cada 15 días, escucha) usan esta lista.
- `explore`: países que la marca solo quiere mirar. Nada corre solo: se investigan cuando alguien toca «Investigar». No entran en «Todos», en los textos ni en el plan.

## Dónde se eligen

- Barra «País» en Competencia, Tendencias, Social listening y Visibilidad en IA: botón «Otro país».
- El país explorado tiene su propia página, «Mercado en …», con su entrada en el menú. Tocar Competencia, Tendencias o Social listening en el menú vuelve a los países donde vende la marca.
- Perfil de marca (editar) y cliente nuevo: «Buscar otro país».

El buscador (`app/vistas/paises.js`, `BLPais.abrir`) muestra primero Centroamérica, México y Estados Unidos, y encuentra 241 países y territorios sin tildes, a medias o en inglés.

La lista se genera con `node herramientas/paises/generar.mjs`, que escribe `app/vistas/paises-lista.js` y `functions/_shared/paises.ts`. No editar esos dos archivos a mano.

## Qué usa el país explorado

| Parte | País donde vende | País explorado |
|---|---|---|
| Competencia y mercado (`bl-research`) | Sí | Sí, al tocar «Investigar» |
| Tendencias | Cada semana (`bl-agent`) | Salen del estudio de mercado |
| Oportunidades | Sí | Salen del estudio de competencia |
| Visibilidad en IA (`bl-geo`) | Cada 15 días y a mano | Solo a mano |
| Social listening (`bl-escucha`) | Sí | No: la escucha sigue solo donde vende |
| Revisión nocturna y pauta de la competencia | Sí | No |

Si Perplexity no acepta un país como ubicación, se repite la pregunta sin ubicación; la pregunta siempre nombra el país. Un país que no se reconoce ya no se toma como Guatemala.

## Costo aproximado (diciembre 2026)

- Agregar un país a la lista: nada.
- Investigar un país explorado (competencia y mercado): cerca de US$0.02.
- Medir 6 preguntas en las 4 IA a mano: cerca de US$3.
- Un país más en `countries`: cerca de US$1 por ronda, unos US$2 al mes por marca.

Los costos solo los ve la directora.

## Pruebas

`node --test pruebas/paises.test.mjs`. En la versión de prueba las respuestas son de ejemplo y lo dicen (`herramientas/demo/extras/paises.js`).

## Cómo se ve (27 dic 2026)

- La página es un tablero oscuro, con el lenguaje de Métricas por red: el país a la derecha, los cinco números abajo y, al tocar uno, su parte.
- El mapa es la silueta real del país: `app/data/mundo/siluetas.json` (Natural Earth 1:10m, dominio público), generado con `node herramientas/paises/siluetas.mjs <countries-10m.json>`. Las islas muy lejanas no se dibujan; 18 archipiélagos y territorios mínimos muestran su bandera.
- Las ciudades del mapa son solo referencia: no salen de la investigación.
- En la órbita, adentro van los competidores directos y afuera los indirectos. La distancia no mide nada más.
