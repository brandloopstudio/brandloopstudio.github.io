# Brandloop Control (app del celular de la directora)

App web instalable (PWA) en `/control/` para que la dirección vea y reciba avisos de lo que pasa en Brandloop.
Solo entra una cuenta con `members.role = 'admin'`. Ningún cliente ve esta app ni sus avisos.

## Qué muestra
| Pantalla | De dónde sale |
|---|---|
| IA | `nightly/alerts` y `nightly/<día>/saldo-_sistema-web` (chequeo nocturno), gasto de `nightly/<día>/geo-*` |
| Alertas (emergencias) | `clients/<cid>/docs/escucha` (cifrado): menciones negativas o de riesgo de 30 días y alertas `crisis`/`atencion` |
| Posts | `clients/<cid>/posts` (cifrado) con fecha de hoy-7 a hoy+14 sin publicar, y la cola `office/<cid>/queue` |
| Comentarios | `changeLog` de cada post (cambios pedidos dentro de la app), 30 días |

## Piezas
- `control/` · la app (HTML, `app.js`, `sw.js`, manifiesto, íconos). No guarda datos de clientes en el servidor de páginas.
- `functions/bl-control/` · función de Supabase. Modos con sesión de dirección: `panel`, `vapid`, `suscribir`, `quitar`, `probar`, `leer`.
  Modo `revisar` solo con `x-agent-key` (reloj del servidor).
- Reloj `brandloop-control` (pg_cron, cada 10 min) llama `bl-control?mode=revisar`: compara con `control/estado` y manda avisos Web Push.
- Avisos: VAPID propio (llave en `bl_agent_secret`, id `vapid`; nunca en el repo). Teléfonos suscritos en `control/push/*`.
  Leídos en `control/leidas`. Todo `control/*` solo lo lee administración (RLS de `docs`).

## Reglas de avisos
- IA sin saldo o con error: un aviso por caída, entre 7 AM y 10 PM de Guatemala; otro cuando vuelve a funcionar.
- Emergencias de escucha: a cualquier hora; riesgo alto va con urgencia alta.
- Cambios pedidos en un post: aviso al momento (no los que pide la dirección).
- Posts: un resumen a las 8 AM con lo de hoy y lo atrasado.
- La primera revisión solo anota lo que ya existe (no manda todo de golpe).

## Pendiente conocido
- Correo y WhatsApp: no hay servicio de envío conectado; los avisos van por Web Push a la app instalada.
