# Gremios y actividades

Revisión de Lu del 21 de diciembre de 2026: «Campañas… pondría nada más gremios y actividades», y que eso se actualice.

## Qué cambió en la app
- El grupo del menú se llama **Gremios y actividades**, con tres pantallas: **Gremios y eventos**, **Actividades** y **Masterclass**.
- **Gremios y eventos** abre con un encabezado oscuro al estilo de «Métricas por red»: medidor de cuánto ya está decidido (Vamos o Descartar), gremios sugeridos, eventos del año, próximo evento y cuánto cuesta ir a lo marcado. Los gremios van primero y muestran el logo de su sitio oficial (mismo servicio de íconos que usa Competencia).
- **Actividades** (antes «Campañas y eventos») usa el mismo encabezado y ya no muestra correos: Brandloop no lleva email marketing.

## Qué se actualiza solo
- **Eventos**: el agente de investigación (`bl-agent`, sin `mode`) los busca para cada marca más o menos cada día.
- **Gremios**: antes solo se buscaban una vez, al dar de alta la marca. Ahora `bl-agent` en `mode=plan` los revisa **cada mes**:
  - abre el sitio oficial de cada gremio, confirma que siga activo y toma cuota y enlace de ahí;
  - cada gremio conserva su id, la decisión del equipo (Vamos / Evaluar / Descartar) y su costo estimado;
  - lo que el equipo agregó a mano (`source: "manual"`) no se toca; los nuevos se suman; nada se borra;
  - guarda la fecha en `clients/{id}.assocCheckedAt`, que la pantalla muestra como «revisados el…».
- La primera vez después de publicar, todas las marcas revisan sus gremios en la siguiente corrida del plan.

## Para publicar
1. Unir la rama a `main` (solo con el sí de Lu).
2. Desplegar la función: `supabase functions deploy bl-agent`.
