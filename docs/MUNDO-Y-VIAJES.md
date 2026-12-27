# Mundo de oportunidades y agente de viaje

Está en «Gremios y actividades > Gremios y eventos», para todas las marcas. Cada marca ve solo sus eventos.

## El mundo (`app/vistas/mundo.js`)

- Dibuja un globo en un `<canvas>` 2D, sin librerías. Gira solo, se arrastra, se acerca y se puede detener. Respeta «reducir movimiento».
- Recibe la lista desde `cxMundo()` en `app/vistas/campanas.js` (`BLMundo.poner(...)`). No guarda ni lee nada del servidor.
- `BLMundo.lugar(ciudad, país, textoOriginal)` pone cada evento en su punto real: devuelve país, región y coordenadas. Si no conoce la ciudad, marca el país y lo dice («el punto marca el país, falta la ciudad»). Si es en línea o no hay lugar, el evento queda solo en la lista.
- Los países con oportunidades se encienden en naranja. Se tocan los países o los puntos.
- Si los datos no cargan, queda la lista por región de antes (`cxWhere`).
- Ya no se filtra por el país elegido arriba: el mundo muestra todos.

Datos en `app/data/mundo/`: `fronteras.json` y `lugares.json` (Natural Earth, dominio público) y `aeropuertos.json` (OurAirports, dominio público).

## Oportunidades de negocio

Son eventos con `kind: "negocio"`, o cuyo `type` dice rueda de negocios, misión comercial, convocatoria, licitación o aceleradora. En las tres últimas la fecha es el día en que cierran, así que no ofrecen viaje. `bl-agent` también las busca.

## El agente de viaje (`app/vistas/viaje.js`)

- Sale en la ficha de un evento que está en otro país (se compara con el primer país de la marca). Si el evento está en «Vamos» se abre solo; si no, aparece «¿Te interesa ir?».
- Vuelos: arma el enlace de Google Vuelos, Skyscanner y Kayak con ruta y fechas. No lee precios, no compra y no reserva. Los tres enlaces se probaron el 27 dic 2026.
- Requisitos: `app/data/viaje/requisitos.json`. Cada uno tiene título, detalle, nivel, cuándo, para qué pasaportes, enlace oficial y la fecha en que se leyó (`v`). Hay 11 países de destino y 6 pasaportes de Centroamérica. Para lo demás se enlaza IATA Travel Centre.
- El pasaporte y la lista de pendientes se guardan solo en ese navegador (`localStorage`), nunca en la marca.

### Para mantenerlo

- Revisar `requisitos.json` cada pocos meses y cambiar `v` solo cuando se haya leído la página otra vez.
- Precios dentro de la app: haría falta un servicio con llave (por ejemplo SerpApi). No está activado.

## La pantalla del viaje (27 dic, segunda versión)
- `vistas/viaje.js` abre su propia ventana: pase de abordar (salida, llegada, fechas y días), tres páginas para ver vuelos y los requisitos por etapas. Se entra desde un evento fuera del país o desde «Planea tu viaje», debajo del mundo, con cualquier salida y destino.
- `vistas/paisajes.js` dibuja con código la entrada (el avión y las nubes, 2.6 segundos, se salta con un toque o Escape y no sale con «reducir movimiento») y el paisaje del destino. Cada país tiene un tipo de paisaje; lo que no está en la lista sale con colinas. Para cambiar uno: tablas `P` (país) y `CIU` (ciudad).
- Al cambiar de destino, las nubes pasan otra vez y queda el paisaje nuevo.
- `requisitos.json`: lo no revisado se dice y manda a IATA; nunca se rellena.

## Preguntas antes del viaje, visa y hospedaje (27 dic, tercera versión)

- Lu: «antes hay que preguntar si tienen visa, pasaporte de dónde, porque puede ser que no sean de Guatemala o que salgan de otro lugar, y hoteles o Airbnb».
- `pasoDe(c)` decide qué falta preguntar: destino (solo si no viene de un evento), ciudad de salida, país del pasaporte y, solo si la piden, si ya tiene visa. Nada viene llenado de antemano. Quien ya contestó entra directo a su viaje y puede tocar «Cambiar».
- Solo se pregunta el país del pasaporte. Nunca el número ni una foto. Las respuestas viven en `localStorage` (`bl-viaje-origen`, `bl-viaje-pasaporte`, `bl-viaje-visa-PAS-ISO`).
- Con visa se quitan los pasos para sacarla (`s:"visa"`) y queda un recordatorio de vigencia. «Tengo otra visa» aparece solo donde el país de destino la acepta.
- `visas` en `requisitos.json`: listas oficiales de EE. UU., los 29 países de Schengen, México, Colombia y Panamá para cualquier pasaporte. `falta` son los que no se pudieron confirmar. Para los demás destinos hay datos de 7 pasaportes; el resto muestra «Confírmalo antes de comprar».
- El texto de la cabecera va sobre cielo liso: en las preguntas el paisaje queda a la derecha (compu) o abajo (celular), y en el pase los códigos van sobre el suelo.
- Hospedaje: enlaces de búsqueda a Booking y Airbnb con destino y fechas, cerca de la sede cuando se conoce. Sin hoteles elegidos por nosotros, sin precios y sin reservar.
