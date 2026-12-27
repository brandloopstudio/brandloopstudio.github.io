# Conexiones de redes

Nota para el equipo de desarrollo (22 dic 2026). Lu pidió que en Conexiones estén LinkedIn (página de empresa y perfiles personales), Meta (Facebook e Instagram), TikTok y X. El 27 dic pidió que el equipo de desarrollo termine LinkedIn personal, LinkedIn de la empresa, Meta y TikTok, y el manejo de pauta en Meta y en LinkedIn (ver `docs/PARA-EL-DESARROLLADOR.md`, sección 2).

## Cómo se ve ahora (`app/conexiones.js`)

- Arriba, un tablero oscuro como Métricas por red: cuántas cuentas están conectadas y una fila con el logo y el estado de cada red.
- Debajo, las tarjetas agrupadas así:
  - **Meta:** Facebook, Instagram y Meta Ads. Facebook e Instagram se conectan juntos en una sola ventana de Meta; Instagram queda conectado si la página tiene una cuenta profesional vinculada. Meta Ads se conecta aparte.
  - **LinkedIn:** la página de empresa (conexión de la marca) y los perfiles personales. Los perfiles personales no son una conexión de la marca: cada persona conecta el suyo en «Perfiles de LinkedIn» (`viewPeople` en `app/vistas/social.js`). La tarjeta solo muestra cuántas personas van conectadas y lleva a esa pantalla.
  - **Otras redes:** TikTok, X y YouTube.
  - **Pauta en Google**, **Medición y búsqueda** y **Mensajes**, como antes.

## Qué necesita cada conexión para funcionar de verdad

| Red | Estado en el servidor (`functions/bl-conexiones/nucleo.ts`) | Qué falta |
|---|---|---|
| Facebook, Instagram, Meta Ads | Entran por `bl-publish` (ventana de Meta) | App de Meta aprobada para publicar y leer anuncios. El permiso de anuncios de BEX vence el 25 ene 2027 según el plan. |
| LinkedIn Ads (pauta) | No existe todavía | Pedido por Lu (27 dic). Acceso a la Advertising API en la app de LinkedIn: `r_ads`, `rw_ads`, `r_ads_reporting` y `r_marketing_leadgen_automation`. Detalle en `docs/PARA-EL-DESARROLLADOR.md`, sección 2. |
| LinkedIn página de empresa | OAuth listo en el código | Registrar Brandloop en LinkedIn Developers con el permiso de páginas de empresa (`LINKEDIN_CLIENT_ID` y `LINKEDIN_CLIENT_SECRET`). |
| LinkedIn perfiles personales | Pantalla «Perfiles de LinkedIn» con consentimiento simulado | La misma app de LinkedIn con «Sign In with LinkedIn» y `w_member_social` para publicar. Leer las estadísticas de una persona (`r_member_social`) hoy no acepta solicitudes. |
| TikTok | OAuth listo en el código | Registrar la app en TikTok for Developers y pasar su auditoría para publicar (`TIKTOK_CLIENT_KEY` y `TIKTOK_CLIENT_SECRET`). |
| X (Twitter) | Nuevo: aparece como «Muy pronto» | Crear la app en el portal de desarrolladores de X, OAuth 2.0 con PKCE (igual que TikTok) y elegir plan de la API: el plan gratis deja publicar poco y casi no deja leer resultados. Confirmar límites y precio en developer.x.com antes de prometerlo a una marca. |
| YouTube, Google Ads, Analytics, Search Console, Perfil de Google | OAuth listo en el código | Registrar Brandloop en Google Cloud y pasar la verificación de la app (`GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`). |
| WhatsApp Business | «Muy pronto» | Cuenta de WhatsApp Business de Brandloop. |

Para activar X en el servidor: cambiar `via: "soon"` por `via: "oauth"` con `prov: "x"`, agregar `x` a `PROV` (autorización `https://x.com/i/oauth2/authorize`, token `https://api.x.com/2/oauth2/token`, separador de permisos con espacio) y quitar la línea que lo agrega como «pronto» en `armarEstado`.

## Lecturas de métricas

**Facebook e Instagram se leen directo de Meta, gratis (23 dic 2026).** `bl-agent?mode=organic` (reloj `brandloop-organico`, 6 AM y 1 PM de Guatemala, una marca por llamada) usa el permiso de Meta que guarda `bl-publish` en `secrets/social/{marca}`:

- Un solo permiso de Lu trae todas las páginas que ella administra. Cada marca usa el permiso más reciente que incluya **su** página: la elegida en su ficha o la de `ORG` en `bl-agent`. Todo se lee en el servidor; el permiso nunca sale.
- Para alcance, vistas, impresiones, guardados, compartidos y publicaciones de Facebook hacen falta tres permisos de estadísticas: `read_insights`, `pages_read_user_content` e `instagram_manage_insights`. `bl-publish` ya los pide. Sin ellos se guarda solo lo que Meta deja leer (seguidores, me gusta y comentarios de Instagram) y lo demás queda vacío; la pantalla oculta esas cifras en lugar de mostrar ceros.
- Si falta ese permiso, `clients/{marca}/docs/social` queda con `meta.stats: false` y Conexiones le muestra **solo a la directora** «Falta el permiso de estadísticas · Dar permiso», que abre la ventana de Meta con los permisos nuevos.
- Windsor queda solo como respaldo para una marca sin permiso de Meta, y para LinkedIn (Windsor está en el plan gratis y no lee).

### Estado de la app de Meta al 27 dic 2026

- App «Brandloop», id `2201698424065562`, sin publicar (modo desarrollo), con Inicio de sesión con Facebook para empresas.
- 23 dic: se agregó `uejlnwahphvzdghroyzm.supabase.co` en «Dominios de la aplicación» (estaba vacío y Meta respondía «No se puede cargar la URL»). La URI de redirección de `bl-publish` ya estaba registrada.
- Falta dar el permiso de estadísticas con «Dar permiso» en Conexiones de BEX. Si Meta rechaza `read_insights`, `pages_read_user_content` o `instagram_manage_insights`, hay que agregarlos en «Casos de uso» de la app.
