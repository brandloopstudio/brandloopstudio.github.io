# Conexiones de redes

Nota para el equipo de desarrollo (22 dic 2026). Lu pidió que en Conexiones estén LinkedIn (página de empresa y perfiles personales), Meta (Facebook e Instagram), TikTok y X.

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
| LinkedIn página de empresa | OAuth listo en el código | Registrar Brandloop en LinkedIn Developers con el permiso de páginas de empresa (`LINKEDIN_CLIENT_ID` y `LINKEDIN_CLIENT_SECRET`). |
| LinkedIn perfiles personales | Pantalla «Perfiles de LinkedIn» con consentimiento simulado | La misma app de LinkedIn con «Sign In with LinkedIn» y `w_member_social` para publicar. Leer las estadísticas de una persona (`r_member_social`) hoy no acepta solicitudes. |
| TikTok | OAuth listo en el código | Registrar la app en TikTok for Developers y pasar su auditoría para publicar (`TIKTOK_CLIENT_KEY` y `TIKTOK_CLIENT_SECRET`). |
| X (Twitter) | Nuevo: aparece como «Muy pronto» | Crear la app en el portal de desarrolladores de X, OAuth 2.0 con PKCE (igual que TikTok) y elegir plan de la API: el plan gratis deja publicar poco y casi no deja leer resultados. Confirmar límites y precio en developer.x.com antes de prometerlo a una marca. |
| YouTube, Google Ads, Analytics, Search Console, Perfil de Google | OAuth listo en el código | Registrar Brandloop en Google Cloud y pasar la verificación de la app (`GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`). |
| WhatsApp Business | «Muy pronto» | Cuenta de WhatsApp Business de Brandloop. |

Para activar X en el servidor: cambiar `via: "soon"` por `via: "oauth"` con `prov: "x"`, agregar `x` a `PROV` (autorización `https://x.com/i/oauth2/authorize`, token `https://api.x.com/2/oauth2/token`, separador de permisos con espacio) y quitar la línea que lo agrega como «pronto» en `armarEstado`.

## Lecturas de métricas

Hoy las métricas de Meta, Instagram y LinkedIn se leen con Windsor. Windsor está en el plan gratis (1 cuenta) con 15 cuentas conectadas, y desde el 29 nov devuelve un aviso en lugar de números (ver `docs/AGENTE-DE-PAUTA.md`). Cuando las conexiones propias estén listas, conviene leer las métricas con ellas y dejar de depender de Windsor.
