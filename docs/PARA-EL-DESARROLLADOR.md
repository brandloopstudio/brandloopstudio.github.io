# Brandloop · Lo que tiene que construir el desarrollador

Nota para el equipo de desarrollo, actualizada el 22 de diciembre de 2026 a las 8:45 a. m. (Guatemala). La pidió Lu (directora de Brandloop) para mandarla tal cual. Lo que se publicó en la app el 22 dic está en la sección 8; lo que se quiere pero aún no se sabe cómo hacer, en la sección 9.

Brandloop ya tiene las pantallas. Lo que falta es lo que vive en el servidor: conectarse de verdad a cada red, que los agentes respondan lo que entra por pauta, publicar solo, el agente de Mystery Shopper y que la escucha social esté siempre al día. Este documento dice, para cada pieza, qué hace hoy la interfaz, qué hay que construir y cuándo se da por terminada.

Documentos que completan este: `docs/CONEXIONES.md`, `docs/AGENTE-DE-PAUTA.md`, `docs/EYE-TRACKING.md`, `docs/GREMIOS-Y-ACTIVIDADES.md` y `docs/MARCA-Y-PRESENTACIONES.md`.

## Reglas que valen para todo

| Regla | Qué significa en el código |
|---|---|
| Cada marca solo ve lo suyo | Toda conexión, permiso y dato queda bajo `clients/{marca}/…` o `secrets/conn/{marca}`. Nunca se mezclan cuentas de dos marcas. |
| Permisos cifrados | Los tokens de cada red se guardan cifrados (AES-GCM, ya existe en `bl-conexiones`) y nunca salen en una respuesta al navegador. |
| Nada inventado | Si un dato no llega, se deja vacío y se dice. Nunca se rellena con números de ejemplo. |
| Errores solo para la directora | Un error técnico (token vencido, límite, función caída) se avisa a Lu. La marca nunca lo ve en pantalla: ve un estado tranquilo como «Lo activa el equipo de Brandloop». |
| Sin el sí de la marca no se gasta ni se publica | Los agentes proponen. Publicar, responder en nombre de la marca o mover dinero sigue el nivel de autonomía que eligió cada marca (aprobar, avisar o automático), y la campana siempre avisa. |
| Repositorio público | `brandloopstudio/brandloopstudio.github.io` es público: ninguna llave, token ni dato de cliente en el código. Todo va como secreto de las funciones. |
| Sin correo electrónico de marketing | Brandloop no lleva email marketing en los planes de las marcas (decisión de Lu, 21 dic). |
| Marcas Demo y Fija | Cada marca está en **Fija** (corre todo en automático) o **Demo** (nada corre solo; solo cuando la directora aprieta un botón). Vive en `modos/{marca}` `{demo:true}`, solo la dirección lo lee y escribe, y se cambia en Usuarios y accesos. Es distinto de la pausa (`pauses/{marca}`), que frena también lo que se corre a mano. Toda tarea programada nueva tiene que saltarse las marcas demo. |

## Resumen de piezas

| # | Pieza | Agente | Prioridad |
|---|---|---|---|
| 1 | Seguridad y pendientes urgentes | (desarrollador) | Primero |
| 2 | Conexión directa con cada red, sin Windsor | Rafa (conexiones) | Muy alta |
| 3 | Respuesta a lo que entra por pauta (formularios y mensajes) | Bruno (pauta) y Loop | Alta |
| 4 | Publicación automática en cada red y página web de la marca | Rafa | Alta |
| 5 | Mystery Shopper: completar el agente (ya corre solo cada mes) | Rita | Media |
| 6 | Escucha social siempre al día | Sofía | Alta |
| 7 | Política de IA: qué IA hace qué, cada cuánto y qué pasa si se acaba el saldo | (todos) | Alta |
| 8 | Lo que ya se publicó el 22 dic (para no rehacerlo) | — | Leer |
| 9 | Por hacer, sin saber aún cómo | (desarrollador) | Proponer cómo |

---

## 1. Seguridad y pendientes urgentes

Esto va antes que todo lo demás porque hoy hay datos que no se están leyendo y llaves débiles.

| Pendiente | Estado al 22 dic 2026 | Qué hacer |
|---|---|---|
| Llave del servidor y clave de OpenAI | Pendiente de rotar | Cambiar la llave del servidor (es corta) y rotar la de OpenAI. Sacar la clave de los agentes de las tareas programadas. |
| 8 funciones de la base abiertas sin sesión | Pendiente | `bl_brand_ok`, `bl_can_read`, `bl_claim`, `bl_is_admin`, `bl_me`, `bl_set_verifier`, `bl_vault_meta`, `bl_vault_record`: quitar el acceso sin sesión o justificar cada una. |
| Windsor sin datos | Desde el 29 nov | El plan gratis incluye 1 cuenta y hay 15 conectadas, así que Windsor devuelve el aviso «Uh-oh! These are not your real numbers…» en lugar de números. La sincronización lo guardó como si fueran campañas y posts de BEX (`clients/bex/ads/meta_Uh-oh…` y `clients/bex/organic/{ig_,igs_,fb_,li_}Uh-oh…`). La app ya los oculta y el servidor ya no los guarda; falta borrar esos registros y decidir: pagar Windsor o pasar a la conexión directa (pieza 2). |
| Números de prueba como reales | Desde el 29 nov | Por lo mismo, BEX, IsiCare, T2D, Cyntia y Zero Risk muestran números de prueba de Windsor como reales. Limpiarlos junto con lo anterior. |
| `bl-conexiones` | Nunca se publicó (responde 404) | Publicarla. Sin ella la pantalla Conexiones solo muestra lo que la app ya sabe (Meta y LinkedIn personal). |
| Gemini | Se acabó el saldo prepagado | Recargarlo para que la medición de Visibilidad en IA vuelva a preguntarle. |
| ChatGPT en Visibilidad en IA | Fallaba en todas las búsquedas | OpenAI retiró las series `gpt-4` y `gpt-5`. Desde el 22 dic `bl-nightly`, `bl-geo`, `bl-audit`, `bl-office` y `bl-control` usan `gpt-6.1-terra` si el secreto dice un modelo viejo (commit 1bc7f70). Corregir los secretos `BL_OPENAI_MODEL` y `OPENAI_MODEL`. |
| Perplexity | Fallaba porque cambió su API | Ya usa la API nueva en `bl-geo`, `bl-office` y `bl-escucha` (6f5d949). Ante el límite (429) reintenta y usa Bing Noticias de respaldo (41367ae). Revisar saldo. |
| Llave de los agentes visible en la base | Se ve en claro en la configuración de las tareas programadas (`cron.job`) | Moverla a Vault o a un secreto y rotarla. |
| Permiso de Meta Ads de BEX | Vence el 25 ene 2027 | Volver a conectar antes de esa fecha. |
| `bl-office` carga su código desde GitHub | Así funciona hoy | Depende de que GitHub responda y el repo siga público. Conviene publicarla con su código adentro. |

Está terminado cuando la revisión de seguridad de Supabase ya no marca esas funciones, los registros de Windsor falsos ya no existen y ninguna pantalla muestra números de prueba.

---

## 2. Conexión directa con cada red

**Para qué:** que cada marca conecte sus propias redes una vez y Brandloop saque las métricas directo, sin pagar Windsor. Es la pieza central: medir, publicar, responder y pautar dependen de ella.

**Lo que ya hace la interfaz** (`app/conexiones.js`, menú lateral «Conexiones»):
- Una tarjeta por red con su logo, su estado (Conectada, Falta elegir la cuenta, Vence pronto, Hay que volver a conectar, Sin conectar) y su botón «Conectar».
- Si la plataforma dio varias cuentas, una ventana para elegir cuál es la de la marca.
- La directora ve una tabla con todas las marcas y todas las redes.
- Un campo para guardar la página web de la marca (`clients/{marca}.website`).
- La sección «LinkedIn de los profesionales» con cada persona del equipo de la marca y su estado.
- Si el servidor no responde, la marca ve un estado tranquilo; solo la directora ve qué falta.

**Lo que ya hace el servidor** (`functions/bl-conexiones`, sin publicar): los modos `status`, `overview`, `auth`, `cb`, `choose`, `disconnect` y `sweep` (revisión diaria de vencimientos, agente Rafa). OAuth listo para LinkedIn, TikTok y Google. Meta entra por `bl-publish`.

### Lo que pidió Lu (27 dic 2026)

Lu pidió que el equipo de desarrollo deje funcionando estas conexiones, desde la pantalla Conexiones de cada marca:

1. **LinkedIn personal** de cada profesional de la marca.
2. **LinkedIn de la empresa** (página de la marca).
3. **Meta** (Facebook e Instagram).
4. **TikTok** («si se puede, sería increíble»).
5. **Manejo de pauta en Meta y en LinkedIn**: leer y administrar las campañas de cada marca desde Brandloop, con las reglas de `docs/AGENTE-DE-PAUTA.md`.

**Reglas de Lu para LinkedIn (27 dic 2026):**
- Cada marca lleva su página de empresa y **2 perfiles personales**. La directora puede habilitar **uno más** como excepción con un interruptor que solo ve la directora. Hoy la pantalla Conexiones muestra 5 espacios; ese cambio en la app lo hace la tarea del ADN (antes «Cerebro»; en el código sigue como `cerebro`).
- Ritmo de publicación: **2 publicaciones a la semana** en cada LinkedIn personal y **de 3 a 4 a la semana** en la página de la empresa. El plan del mes y la parrilla tienen que respetarlo.

**Cómo está Meta al 27 dic** (detalle en `docs/CONEXIONES.md`):
- Ya publicado (PR #148): `bl-agent?mode=organic` lee Facebook e Instagram directo de la Graph API con el permiso guardado por `bl-publish`; Windsor queda de respaldo. BEX, IsiCare y T2D ya traen seguidores, me gusta y comentarios reales.
- Ya hecho en la app de Meta «Brandloop» (id `2201698424065562`, modo desarrollo, Inicio de sesión con Facebook para empresas): el dominio `uejlnwahphvzdghroyzm.supabase.co` en «Dominios de la aplicación». La URI de redirección `https://uejlnwahphvzdghroyzm.supabase.co/functions/v1/bl-publish?mode=cb` ya estaba.
- Falta: dar el permiso con los tres permisos de estadísticas (`read_insights`, `pages_read_user_content`, `instagram_manage_insights`) con «Dar permiso» en Conexiones de BEX. Si Meta los rechaza, agregarlos en «Casos de uso» de la app. Para que otras marcas (no administradas por Lu) se conecten, la app tiene que pasar a modo en vivo con revisión de Meta.

### Qué hay que construir por red

| Red | Qué se lee y se hace | Permisos y trámite | Dónde se guarda |
|---|---|---|---|
| **Facebook (páginas)** | Seguidores, alcance, interacción por post, posts con su enlace, comentarios, foto de perfil y portada reales, publicar | App de Meta en modo en vivo con revisión: `pages_show_list`, `pages_read_engagement`, `pages_read_user_content`, `pages_manage_posts`, `pages_manage_engagement`, `read_insights`. Negocio verificado y video de uso de cada permiso. | `clients/{marca}/docs/social` (página elegida, perfil), `clients/{marca}/organic/*` (posts con `url`) |
| **Instagram (cuenta profesional)** | Seguidores, alcance, interacción, posts y reels con enlace, comentarios, foto de perfil, usuario y «seguidos», publicar | `instagram_basic`, `instagram_manage_insights`, `instagram_manage_comments`, `instagram_content_publish`, más `business_management` | Igual que Facebook |
| **Meta Ads** | Gasto, resultados y leads por campaña, conjunto y anuncio; formularios de leads; pausar | `ads_read`, `ads_management`, `leads_retrieval`, `pages_manage_ads`. Usuario de sistema de Meta para una llave que no venza. | `clients/{marca}/ads/*` (solo ids numéricos de campaña), `clients/{marca}/docs/adsconn` |
| **LinkedIn Ads** | Gasto, impresiones, clics, leads y costo por lead por campaña; formularios de leads (Lead Gen Forms); crear, editar y pausar campañas | Acceso a la Advertising API (se solicita en LinkedIn Developers, en la misma app de LinkedIn): `r_ads`, `rw_ads`, `r_ads_reporting`, y `r_marketing_leadgen_automation` para los leads. La persona que conecta tiene que tener rol en la cuenta publicitaria de la marca. | `clients/{marca}/ads/*` (con `platform: "LinkedIn"`), `secrets/conn/{marca}` |
| **LinkedIn (página de empresa)** | Seguidores, impresiones, interacción por post, publicar | App en LinkedIn Developers con Community Management API: `r_organization_social`, `w_organization_social`, `rw_organization_admin`. Empresa registrada y página verificada. | `secrets/conn/{marca}`, `clients/{marca}/organic/li_*` |
| **LinkedIn (perfil de cada profesional)** | Publicar en nombre de la persona lo que se aprueba; sus estadísticas cuando LinkedIn lo permita | «Sign In with LinkedIn» y `w_member_social`. Leer estadísticas personales (`r_member_social`) hoy LinkedIn no lo abre a nuevas apps. Cada persona autoriza con su cuenta; dura 60 días. | `clients/{marca}/people/{persona}.li` (estado y vencimiento; el token cifrado aparte) |
| **TikTok** | Videos, vistas, interacción, publicar | TikTok for Developers: `user.info.basic`, `video.list`, `video.upload`, `video.publish`. Auditoría para que lo publicado no quede privado. | `secrets/conn/{marca}` |
| **YouTube** | Videos y Shorts, vistas, subir | Google Cloud con pantalla de permisos verificada: `youtube.upload`, `youtube.readonly` | `secrets/conn/{marca}` |
| **Google Business Profile** | Reseñas, llamadas, cómo llegar; responder reseñas | `business.manage` | `secrets/conn/{marca}` |
| **Google Analytics 4** | Visitas, origen, conversiones de la página web | `analytics.readonly` | `secrets/conn/{marca}` |
| **Search Console** | Búsquedas y posiciones en Google | `webmasters.readonly` | `secrets/conn/{marca}` |
| **X** | Publicar y leer conversación | App y plan de la API de X (el plan gratis casi no deja leer). Confirmar precio antes de ofrecerlo. | `secrets/conn/{marca}` |
| **WhatsApp Business** | Avisos, aprobaciones y respuesta a quien escribe por pauta | API de Cloud de WhatsApp con número propio verificado en Meta | `secrets/conn/{marca}` |

### Lecturas diarias

- Una tarea programada por red que lea las métricas de cada marca conectada y escriba en los mismos lugares que hoy llena Windsor, para que las pantallas (Métricas por red, Resultados en redes, Estrategia de pauta, Inicio) no cambien.
- Cada post guardado lleva su `url` real: Lu necesita abrir cada resultado para demostrarlo.
- Cada campaña guarda su historial diario corto (gasto, resultados, leads) para la tendencia que ya muestra Estrategia de pauta.
- Si una lectura falla, se reintenta y se avisa a la directora. Nunca se guarda un mensaje de error como dato.

### Costos

La conexión directa no tiene costo mensual por plataforma (salvo X y WhatsApp, que cobran por uso). El costo está en el desarrollo y en las revisiones de Meta, LinkedIn, TikTok y Google, que tardan semanas.

**Está terminado cuando** una marca que hoy no está en el código conecta Facebook, Instagram y LinkedIn desde la app sin que nadie toque código; al día siguiente Métricas por red muestra sus números reales; Windsor se puede apagar; y Rafa deja en la oficina un aviso cuando un permiso está por vencer.

---

## 3. Respuesta a lo que entra por pauta

**Para qué:** que nadie que escribe por un anuncio se quede sin respuesta. Los agentes contestan los formularios de leads y los mensajes (Messenger, Instagram y, más adelante, WhatsApp) con el tono de la marca.

**Lo que ya hace la interfaz:** el nivel de autonomía por marca (aprobar, avisar, automático) con la rueda de autonomía; la campana que avisa siempre a la directora; el pipeline de ventas donde cae cada prospecto; Estrategia de pauta con leads y costo por lead por campaña.

**Qué hay que construir:**

| Parte | Detalle |
|---|---|
| Entrada | Webhooks de Meta: `leadgen` (formularios), `messages` de la página y de Instagram. Más adelante WhatsApp. |
| Respuesta | El agente redacta con la brújula y el tono de la marca (`clients/{marca}/docs/compass`) y con lo que sabe de sus productos. Nunca promete precios, descuentos ni fechas que la marca no haya dado. |
| Autonomía | «Aprobar»: la respuesta espera el sí en la app. «Avisar»: sale sola después del tiempo que fije la marca si nadie la frena. «Automático»: sale de inmediato. En los tres casos la campana avisa a Lu. |
| Pipeline | Cada lead crea o actualiza su ficha en el pipeline con su campaña de origen, para calcular costo por lead y tendencia por campaña. |
| Límites | Ventanas de 24 horas de Meta para mensajes; sin respuestas fuera de esa ventana salvo las plantillas permitidas. |
| Permisos | `leads_retrieval`, `pages_messaging`, `instagram_manage_messages`, `pages_manage_metadata` (para suscribir el webhook). |

**Está terminado cuando** un lead de prueba llega por un formulario de Meta, aparece en el pipeline con su campaña, recibe una respuesta según el nivel de la marca y Lu ve el aviso en la campana.

---

## 4. Publicación automática y página web de la marca

**Para qué:** que lo aprobado salga solo a su hora en cada red, y que cada marca tenga guardada su página web para publicar con enlace y analizarla.

**Lo que ya hace:**
- La cola de publicación (`office/{marca}/queue`) ya publica en Facebook e Instagram para una marca, con la app de Meta en modo de prueba.
- El campo de página web está en Conexiones y en Página web (`clients/{marca}.website`).
- Cada post de la parrilla se descarga en todas sus versiones (zip con videos y PDF para LinkedIn).

**Qué hay que construir:**
- Sumar a la cola LinkedIn (página y perfiles personales: post, varias imágenes, PDF de carrusel, video), TikTok (video 9:16) y YouTube Shorts.
- Usar el enlace de la página web de la marca en los posts que lo lleven.
- Guardar el enlace real de cada publicación al salir (para Resultados en redes).
- Si una publicación falla, Rafa lo revisa, la reintenta y avisa a Lu.

**Está terminado cuando** una pieza aprobada sale sola, visible al público, en Facebook, Instagram, LinkedIn y TikTok, y su enlace aparece en Resultados en redes.

---

## 5. Mystery Shopper

**Lo que ya hace (22 dic):** es un agente, no un formulario. Desde el 22 dic 10:50 a. m. Lu pidió que revise a la **competencia**, no a la propia marca (commits 61d5915, 539a350, 1d60f6d, dce1600). Cada mes `bl-agent?mode=mystery` toma hasta 4 competidores principales de `clients/{marca}/competitors` (amenaza alta primero, con sitio https, sin «Excel + WhatsApp», sin repetir la misma empresa de otro país) y entra como cliente incógnito a cada uno: sitio, si muestra precios, si ofrece demo o prueba gratis, qué pide su formulario (lo mira, no lo llena), qué tan claro queda qué vende, sus redes oficiales y sus reseñas de terceros. Luego lo compara con la marca: en qué le gana, en qué la marca está mejor y qué debería hacer. Cada hallazgo lleva el enlace donde se vio; las cifras que dice la empresa de sí misma van marcadas «según la empresa». Revisa **un competidor por llamada** para no pasarse del tiempo de la función; guarda `clients/{marca}/docs/mystery` con `v: 2`, `plan` (los que faltan) y `comps` (los revisados). Si un competidor falla dos veces se salta. La tarea `brandloop-mystery` corre cada 10 minutos de 6 a 10 a. m. (Guatemala) los días 28 a 31 y solo trabaja el último día del mes; se salta las Demo y las pausadas. Costo aproximado: 4 llamadas a Claude con búsqueda web por marca Fija, unas 28 al mes para las 7 Fija. La pantalla conserva la escena del pin de Lu (busto de frente) y muestra un cuadro comparativo (precios, demo, formulario, reseñas, experiencia) y la ficha de cada competidor «Frente a la marca». «Correr ahora» (solo dirección) revisa uno por uno hasta terminar.

**Escribirles, llenar formularios o pedir demos a la competencia sigue APAGADO** hasta que Lu diga que sí (ver sección 9).

**El código desplegado** de `bl-agent` es un archivo de una línea que importa `functions/bl-agent/index.ts` de este repo fijado a un commit (raw.githubusercontent.com/…/<commit>/…). Para desplegar un cambio: subir el commit y cambiar el hash en ese archivo.

**Qué falta construir:**

| Parte | Detalle |
|---|---|
| Redes de la competencia | Instagram y Facebook muchas veces no se dejan leer desde afuera; el agente solo califica lo que pudo ver. |
| Velocidad del sitio | PageSpeed de Google sale vacío: falta una llave de la API de PageSpeed como secreto. |
| Tiempo de respuesta de la competencia | Ver la sección 9: escribirles como cliente está apagado hasta el sí de Lu. |
| Precios de la competencia | Registrar precios publicados de cada competidor con fecha y fuente, y avisar a Lu cuando uno cambie. |

**Está terminado cuando** cada marca Fija tiene su revisión de fin de mes de sus competidores principales, con fuente en cada dato, y un cambio de precio de un competidor avisa a Lu.

---|---|
| Registro | Por marca: empresas a revisar (la propia y la competencia de `clients/{marca}/competitors`), productos, precios con su fecha y su fuente, horarios, canales de contacto. Documento sugerido: `clients/{marca}/mystery/{empresa}`. |
| Visitas | Guion por visita (qué pregunta el cliente de prueba), canal (página web, formulario, WhatsApp, chat), fecha, tiempo de respuesta, si contestaron, qué precio dieron, qué tan claro fue, si intentaron vender. |
| Agente (Rita) | Revisa cada mes las páginas públicas y los precios publicados. Las visitas por WhatsApp o formulario las propone y las hace una persona, o el agente solo si la ley y la plataforma lo permiten y la marca lo aprueba; nunca deja datos personales falsos en formularios de terceros sin aprobación. |
| Informe | Comparación de precios con la competencia, tiempos de respuesta, lo que la competencia hace mejor y recomendaciones. Cada dato con su fuente y fecha. |
| Avisos | Cuando un competidor cambia un precio, la campana le avisa a Lu. |

**Está terminado cuando** una marca tiene registrados los precios de su competencia con fuente y fecha, hay al menos una visita completa con su informe, y el cambio de precio de un competidor genera un aviso.

---

## 6. Escucha social siempre al día

**Regla de Lu:** los comentarios buenos y malos se actualizan siempre.

**Lo que ya hace (22 dic, commits d747af3, 3cb90e7, 41367ae, b51457b):** `bl-escucha` busca con Perplexity (prensa, premios, gremiales y redes), con Bing Noticias de respaldo si Google o Perplexity no responden, entrega un reporte en cada revisión aunque no haya ruido y hace el análisis completo cada 15 días. La corrida completa cabe en los 400 s del servidor. Lo que no sale en buscadores (una nota impresa, una premiación) se registra con «Agregar mención» y se guarda cifrado en `clients/{marca}/escmano`. Si una fuente no respondió, a la dirección le dice qué faltó; a la marca, que seguimos revisando.

**Qué hay que construir:**
- Comentarios propios (Facebook e Instagram) por webhook de Meta, en vivo, en lugar de esperar la revisión rápida. Permisos `pages_read_user_content` e `instagram_manage_comments`.
- Que la revisión rápida pase por todas las marcas conectadas varias veces al día (por ejemplo, en paralelo de a 3 o 4).
- Mostrar en la app cuándo se revisó por última vez y que se está actualizando.

**Costo de referencia:** hoy una corrida completa cuesta entre USD 0.04 y 0.08 por marca (Claude para clasificar y buscar en redes). La revisión rápida cuesta menos porque no busca en redes ni en la competencia.

**Está terminado cuando** un comentario nuevo en Instagram aparece clasificado (bueno, malo, pide respuesta) en Social listening en minutos, y Sofía avisa si es una crisis.

---

## 7. Política de IA (decisión de Lu, 22 dic)

**Marcas que corren en automático (Fija):** Seguros Universales, ASSA, BEX, IsiCare, Brandloop, Cyntia y T2D. Las demás están en Demo: Zero Risk, Panadería Berna, Sento, Paygoc, Bantrab, Mapfre, El Roble, SISA, Paylink, Workly, Buddy, Aseguradora prueba regional y RisksAnalyzer cuando exista. Lo que se describe aquí aplica solo a las Fija; en una Demo cada cosa corre solo cuando la directora aprieta su botón.

### Social listening y competencia: Perplexity

| Qué | Cada cuánto | Con qué |
|---|---|---|
| Revisión rápida de menciones nuevas de la marca | Todos los días | Perplexity Sonar (búsqueda corta) |
| Aviso inmediato a Lu si sale un comentario negativo o de riesgo | En cuanto lo detecta la revisión diaria | Campana de la directora; la marca lo ve en Social listening como mención, nunca como aviso técnico |
| Análisis completo (redes, prensa, competencia, temas, sentimiento) | Cada 15 días | Perplexity Sonar Pro |

**Hoy:** `bl-escucha` busca con Claude (búsqueda web) y clasifica con Claude, con la revisión completa semanal y la rápida cada ~20 h. **Hay que construir:** pasar la búsqueda a Perplexity, la revisión rápida a diaria para las Fija, la completa a cada 15 días, y el aviso inmediato a Lu cuando una mención nueva sale `negativo` o con `riesgo` alto. La clasificación puede seguir en Claude.

**Costo diario de la revisión rápida con Perplexity para las 7 marcas Fija** (precios publicados de Sonar: USD 1 por millón de tokens de entrada y USD 1 por millón de salida, más USD 5 por cada 1,000 búsquedas con contexto bajo o USD 8 con contexto medio; fuente: amnic.com, junio 2026, porque la página de precios de Perplexity ya no muestra la tabla de Sonar):
- Supuestos: 2 búsquedas por marca al día (la marca y su competencia), unos 1,500 tokens de entrada y 800 de salida por búsqueda.
- Por búsqueda: USD 0.005 de cuota + USD 0.0023 de tokens = **USD 0.0073** (contexto bajo) o USD 0.0103 (contexto medio).
- **7 marcas × 2 búsquedas = USD 0.10 al día** (unos USD 3 al mes) con contexto bajo; USD 0.14 al día (unos USD 4.30 al mes) con contexto medio.
- El análisis completo cada 15 días con Sonar Pro (unas 6 búsquedas por marca, contexto medio) suma cerca de USD 0.30 por marca por corrida, unos USD 4 al mes para las 7.
- No incluye a Claude para clasificar, que ya se paga hoy (USD 0.04 a 0.08 por marca por corrida completa).

### Visibilidad en IA: siempre las 4

- Se mide con **ChatGPT, Gemini, Claude y Perplexity**, cada 15 días por marca.
- **Nunca se publica una medición con menos de 4.** Si falta una, la marca sigue viendo la última medición completa.
- ChatGPT usa `gpt-6.1-terra` (OpenAI retiró `gpt-4` y `gpt-5`); el código cambia solo si el secreto dice un modelo viejo. Igual conviene corregir el secreto.
- La pantalla siempre muestra las 4. Si a una le falta la medición, la marca ve «se está midiendo» y el motivo solo lo ve la directora.
- Ya existe dónde guardar una medición hecha a mano: `bl-nightly` en modo `manual` (marca, país y respuestas) la guarda cifrada y la marca la ve igual que las demás; lo de «manual» solo lo ve la dirección.
- Preguntas por país: Brandloop ya escribió 6 preguntas por cada país que no tenía (BEX El Salvador y Honduras, Cyntia, T2D, Universales).
- **Gemini va a mano mientras no tenga saldo** (ver respaldo manual). `gemini.google.com` está bloqueado en el navegador de la nube de Brandloop, así que hoy alguien tiene que copiar las respuestas desde una ventana privada en una computadora.

**Hay que construir:** pasar la medición de cada noche a cada 15 días por marca y bloquear la publicación si no están las 4 respuestas de la misma ronda.

### Si una IA se queda sin saldo o con la clave mala

- No se reintenta cada noche. `bl-nightly` ya no arma trabajos para una IA marcada sin saldo o con clave mala en `nightly/alerts` hasta que la prueba de saldo vuelva a pasar.
- La marca nunca ve el error. Se queda la última medición buena.
- Se le avisa **solo a Lu**, cada vez que una se queda sin saldo, para que ella pague.

### Respaldo manual (mientras Lu paga)

Para cualquiera de las 4 IA que se quede sin saldo:
1. Abrir la IA en una **ventana privada o de incógnito, sin iniciar sesión**, para que no influya el historial.
2. Hacer las mismas preguntas de la medición de esa marca, en el mismo orden.
3. Guardar las respuestas reales, tal cual, en la medición de esa ronda.
4. Seguir así hasta que Lu pague. Al cliente no se le dice que fue manual.

### Marcas Demo en el código (ya hecho el 22 dic)

`bl-escucha` (semana y pulsos), `bl-agent` (plan, orgánico e investigación), `bl-nightly`, `bl-office`, `bl-ads` y `bl-digest` se saltan las marcas Demo cuando corren por el reloj del servidor. Cuando la directora corre una marca a mano (con su `cid`), sí corre. `bl-agent` acepta además una corrida a mano de la directora (botón «Correr ahora» en Tendencias y en Gremios y eventos). `bl-publish`, `bl-alta` y `bl-leads` no se tocaron: publican lo que ya se aprobó, dan de alta marcas nuevas o responden a leads que entran.

---

## 8. Lo que ya se publicó el 22 dic (para no rehacerlo)

Todo está en `main`. Para deshacer una parte, se revierte su commit.

| Parte | Qué hace | Commit |
|---|---|---|
| Brand book subible | La administradora sube el brand book en HTML o PDF por marca; la marca ve ese archivo; descarga en HTML, PDF o PowerPoint; el PDF se ve como revista | 6e17256, dabd2e0 |
| Archivos de la marca y Drive | En Conexiones: archivos por categoría (solo administradora, hasta 50 MB, cifrados en `clients/{marca}/archivos`) y la carpeta de Drive de la marca (`clients/{marca}.driveLink`) | dabd2e0 |
| Conexiones más pequeña | Solo Facebook, Instagram, Meta Ads, LinkedIn empresa y TikTok; espacios de LinkedIn personales (desde el 27 dic: 2 por marca, 3 con excepción) y la página web | 8beb081 |
| Subida de archivos | Un solo botón (pin de Lu) en brand book, archivos y Presentaciones, con avance real (`vistas/subida.js`) | 5a149de |
| Presentaciones | Tablero de paneles de vidrio (pin de Lu): resumen, plan de marketing, borradores y documentos con marca | 2b3f773 |
| Eye tracking | La foto del diseño ya no se cae en Safari; respaldo propio cuando html2canvas falla | 4b6a594 |
| Social listening | Perplexity + Bing de respaldo, reporte siempre, «Agregar mención», completo cada 15 días | d747af3, 3cb90e7, 41367ae, b51457b |
| Audiencia | Look claro y ordenado, cada persona con su historia al lado | 47f030d |
| Plan 2027 y dinero | Plan 2027 editable (metas, campañas, eventos, stand y POP); Pauta sale del plan (meta de prospectos, costo máximo, olas, embudo); una sola fuente de dinero para Plan del mes, trimestre y Números e inversión | b4b094f, 8154a2c, 7b7e08d |
| Mystery Shopper | Agente mensual que revisa a la competencia (sección 5) | ffbb34e, e95130d, 61d5915, dce1600 |
| Comentarios de las marcas | Una sola bandeja para la directora (Inicio › «Comentarios de las marcas» y la app del celular), separada por marca; «Contenidos del próximo mes» explicado para la marca; `bl-control` modo `comentarios` | 99b0f2d |
| Visibilidad en IA | Pantalla con el pin de Lu y la lupa mientras mide; las 4 IA siempre; Perplexity con su API nueva | 6f5d949, 250e0b5 |
| Redes | Vista del feed en celular con scroll y posts que se abren; datos reales de BEX (posts, foto de perfil, portadas, seguidores en `app/data/redes/bex.json`); parrilla con el pin de Lu | 9107e2a |
| Calendario | Uno solo, debajo de la parrilla, con el pin de Lu (semana por horas y panel del color de la marca) | 741c91f |
| Ventanas | Todas las ventanas emergentes con el estilo de la del eye tracking (`vistas/ventanas.js`) | d87cc9d |
| Competencia | Pestañas arriba (Resumen, Pauta, Benchmarking, Posicionamiento, Fichas); el Resumen abre con la competencia por herramienta | a0d7f5d |
| Brandloop Control | App del celular de la directora con avisos al teléfono, semáforo por marca y pestaña Sistema | 989a1b8, 1bc7f70 |

**Datos reales de redes de las demás marcas:** solo BEX tiene su archivo. Las demás muestran su logo y ninguna cifra hasta que se conecten (pieza 2) o se cargue su archivo. Los posts nuevos de BEX no entran solos.

## 9. Por hacer, sin saber aún cómo

Cosas que Lu quiere y que todavía no tienen una forma segura o clara de hacerse. Se pide al desarrollador que proponga cómo.

| Qué | Por qué no está hecho | Idea de Lu o pista |
|---|---|---|
| Mystery Shopper escribiendo a la competencia (WhatsApp, chat, formulario o pedir demo como cliente) | Manda mensajes afuera en nombre de alguien; hoy está apagado | Lu propone conectarlo a su número de teléfono / WhatsApp. Definir cuenta, guion, quién aprueba cada envío y cómo se mide el tiempo. |
| Mystery Shopper leyendo Instagram y Facebook de la marca | Esas redes no se dejan ver desde afuera | Usar las cuentas que la marca ya conectó (tokens cifrados, pieza 2). |
| Medición de Gemini mientras no haya saldo | `gemini.google.com` está bloqueado en el navegador de la nube; la regla pide ventana privada sin sesión | Que una persona la haga desde una computadora y la guarde con `bl-nightly` modo `manual`, o recargar el saldo de la API de Gemini. |
| Volver a correr la medición de Visibilidad en IA de forma segura cuando Lu lo pida | Desde aquí no se puede disparar en lote sin un reloj temporal | Un botón de la directora («Medir ahora» por marca o todas) con tope de gasto. |

## Pantallas de carga y detalles de la app

Esto lo hace el equipo de Brandloop en la app, no el desarrollador, pero se deja anotado para que no choque:
- Cada sección tendrá su pantalla de carga al entrar (el Plan con «cargando tu plan», Visibilidad en IA con la lupa, Eye tracking con el ojo; las demás con una animación que arma el logo de Brandloop).
- Documentos con la marca de cada cliente listos para descargar: minutas, cotizaciones, cartas y requerimientos (la persona pega el texto y descarga).
- La directora podrá subir posts a mano a la parrilla cuando no lleguen solos.

## Editor de video (27 dic 2026)

Para todas las marcas. La persona sube un video hablando a la cámara y vuelve editado con la identidad de esa marca.

- **Pantalla:** `app/vistas/video.js` (Contenido › Editor de video). Muestra el avance real que manda el servidor; no simula nada. Mientras no haya máquina conectada solo la ve la directora. Para abrirla a las marcas, agregar `"video"` a `CLIENT` en `app/vistas/menu.js`.
- **Logo:** sale en todas las escenas y en el cierre. Se toma el de la marca (`logoOnDark` o `logoUrl`) o el que se suba en la tarjeta «Logo» de esa pantalla. Un archivo que se llame «logo» entra como logo, no como foto de apoyo. El motor solo quita fondos lisos cuando la imagen no trae transparencia; si no puede leer el logo, lo avisa al terminar.
- **Ritmo:** la IA propone el guion (`functions/bl-video/guia.ts`) y el motor (`web/ritmo.js`, repo privado) completa lo que falte: nunca más de unos 2 segundos sin texto nuevo, escenas de hasta 3.5 s y sin repetir tipo en tres escenas. El motor en Python de la nube, en pausa, todavía no conoce las escenas `muro`, `revista`, `tira` y `garabato`.
- **Diagnóstico:** cada prueba guarda en `videopruebas/{id}.informe` las escenas, el hueco más largo sin texto, si cargó el logo y si hubo que volver a escuchar un tramo. No guarda lo que se dijo.
- **Servidor:** función `bl-video`. `guia.ts` es el criterio de edición que recibe la IA; `topes.ts`, los límites: 2 videos por cuenta al mes, 1 ronda de cambios y estilo Collage de entrada. Los cambia solo la directora desde la pantalla (`docs/ajustes/video`).
- **Editar en la computadora de quien sube (en prueba, solo la directora):** mientras no haya máquina conectada, el video se edita en el navegador, sin nube y sin tarjeta. El video y el sonido no salen de la computadora; solo viaja el texto de lo que se dijo, para elegir las palabras clave. No toca la parrilla ni el cupo, y se quita al aceptarlo o rechazarlo. Modos `nav-…` de `bl-video`; la bitácora (tiempos, costo, decisión y nota) queda en `docs/videopruebas/{id}`, sin el texto dicho.
- **Motor del navegador:** repositorio privado `brandloop-editor`, carpeta `web/`. Se empaqueta con esbuild y se guarda en la tabla privada `bl_agent_secret`, fila `motor`; la función solo se lo entrega a la directora. Para subir una versión nueva: guardar en `bl_agent_secret` una llave temporal `video-motor` (`{"sha256": …}`), mandar el archivo con el modo `motor` (`{"mode":"motor","codigo":"…"}`), comparar el `sha256` que responde y borrar la llave. Para apagarlo, borrar la fila `motor`. Usa CanvasKit, Mediabunny, MediaPipe y Transformers.js desde jsDelivr; fuentes y sonidos están en `app/editor/`.
- **Banco de pruebas:** `herramientas/prueba-editor.html` corre un motor y un video elegidos de la computadora, sin servidor.
- **Máquina que edita (opcional, en pausa):** repositorio privado `brandloop-editor`, carpeta `editor/` (`editar.py`). Es un trabajo de Google Cloud Run que la función despierta por cada video. Lu prefirió no poner tarjeta; para activarla falta la cuenta de Google Cloud, subir la caja y guardar los secretos `editor` y `video` en `bl_agent_secret`.
- **Tiempo de máquina medido:** 183 s con 4 procesadores para un video de 12 s, o sea unos 15 minutos para uno de 1 minuto.
- **La IA no escribe tiempos ni textos:** solo señala palabras por su número. El motor calcula los tiempos, y una revisión automática mide que nada quede tapado, encimado o fuera del cuadro.

## Lo que no se pudo verificar

- Los tiempos de revisión de Meta, LinkedIn, TikTok y Google son estimados; las plataformas no publican un plazo fijo.
- El costo de X y de WhatsApp depende del plan que se elija.
- Que los secretos `BL_OPENAI_MODEL` y `OPENAI_MODEL` sigan o no en un modelo viejo no se puede leer desde aquí; el código ya cambia a `gpt-6.1-terra` si lo encuentra.
- Los precios de Perplexity Sonar salen de una fuente secundaria (amnic.com, junio 2026); conviene confirmarlos en la cuenta de Perplexity.

## Mundo de oportunidades y agente de viaje (27 dic 2026)

En «Gremios y eventos» el bloque «Dónde» es un globo que gira. Es otra vista de los mismos eventos: no tiene datos propios. Todo está explicado en [MUNDO-Y-VIAJES.md](MUNDO-Y-VIAJES.md).

## Países que investiga cada marca (27 dic 2026)

Publicado. Cada marca elige cualquier país y separa dónde vende (`countries`) de lo que solo explora (`explore`). Ver `docs/PAISES.md`.
