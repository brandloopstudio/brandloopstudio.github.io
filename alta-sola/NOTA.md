# Alta sola: qué está hecho y qué falta para publicarlo

Rama `alta-sola` (worktree `~/brandloop-app-alta-sola`). Funciones y relojes desplegados el 9 dic 2026 (ver abajo); la app sin publicar. El diseño está en `DISENO.md`.

## Qué hace
Luisa crea el cliente en **Nuevo cliente** con nombre, página web y «Lo que sé de esta marca» (los países son opcionales).
La app crea la marca y su llave, y llama a `bl-alta` (`mode=iniciar`). Desde ahí un reloj del servidor hace un paso cada 2 minutos:
identificar la empresa → leer la página → leer las redes → países (con fuente o se los pregunta a Luisa) → competencia y preguntas por país →
medición en cada IA con clave → plan (bl-agent) → primera escucha social.
Todo cae en `alta/<cid>/borrador` (solo administración). En **Clientes nuevos → Altas en curso** Luisa ve cada paso con su estado,
lo que armó con sus fuentes, lo que quedó «por conseguir» por no tener fuente, los avisos (solo ella), el gasto y el tope,
y aprueba, descarta o pide que se repita. Solo lo aprobado pasa a `clients/<cid>`, ya cifrado con la llave de la marca.
Mientras tanto la ficha lleva `alta_revision: true` y la app no arma contenido sola para esa marca.

## Pruebas (todas pasan)
```bash
node --test pruebas/*.test.ts pruebas/*.test.mjs
```
23 pruebas con la marca de prueba «Aseguradora Prueba Regional» (`prueba-alta`, https://aseguradora-prueba.example):
recorrido completo hasta aprobar, nada sin fuente, escrituras fijadas al `cid`, pausa, tope de gasto, avisos solo para Luisa,
nada nombra a Claude, países pedidos a Luisa, formulario de la marca, repetir/descartar, escucha sin publicar, notas;
capa de revisión de bl-agent; bl-intake (países, moneda, productos); y la vista «Altas en curso».
Sintaxis: `node pruebas/revisar-ts.mjs functions/*/*.ts` y `node pruebas/revisar-js.mjs app/index.html plan/index.html`.

La prueba es simulada (las funciones de IA responden con datos fijos). **Falta una corrida real** con una marca de prueba
después de desplegar: no se pudo hacer sin desplegar, y desplegar necesita el visto bueno de Luisa.

## Estado del despliegue (9 dic 2026, con visto bueno de Luisa)
- Hecho: `bl-alta` v1, `bl-intake` v8, `bl-audit` v7, `bl-escucha` v1 (nueva), `bl-nightly` v8, `bl-agent` v28. Todas arrancan.
- Hecho: relojes `brandloop-alta` (*/2) y `brandloop-escucha` (minuto 17 de cada hora). La escucha toma una marca por hora, cada una cada 7 días, y salta las pausadas y las que están en alta.
- Hecho: app publicada (main 803e5ed, junto con «¿Dónde mira la gente?» que ya estaba en main).
- Corrida real empezada el 9 dic 2026 (21:20 hora GT) con `aseguradora-prueba-regional` (marca de prueba, web ficticia aseguradora-prueba.example):
  identificar → «sin datos» (correcto: la web no existe), 0.0037 US$. Leer la página → falló: **sin saldo en la API de Claude**.
  El aviso «Se acabó el saldo de Claude» salió solo para Luisa, como debía. La corrida sigue sola cuando haya saldo; luego se borra la marca.

## Para publicarlo (en este orden, con visto bueno)
1. Desplegar funciones (todas incluyen `_shared/revision.ts` donde lo importan):
   - `bl-alta` (nueva), `bl-escucha` (primera vez), `bl-agent`, `bl-intake`, `bl-audit`, `bl-nightly`.
2. Variables (opcionales): `BL_ALTA_MAX_USD` (tope por alta, 6 US$ si no se pone) y `BL_ALTA_MODEL` (modelo para las preguntas por país).
3. Relojes: correr `alta-sola/despliegue.sql` (`brandloop-alta` cada 2 min y `brandloop-escucha` cada hora). Copia los encabezados del reloj `brandloop-plan`.
4. Publicar la app (`app/index.html` y `plan/index.html`) desde esta rama.
5. Corrida real con una marca de prueba (no un cliente) y borrarla al terminar.

## Lo que queda pendiente o sin verificar
- **Costos**: los montos por paso (`EST` en `nucleo.ts`) son estimados, no medidos. Medirlos en la corrida real.
- **Perplexity**: sin su clave, identificar y competencia usan el motor que tenga `bl-research`; la medición en IA salta ese motor.
- **Redes de la marca**: conectar Facebook/Instagram y LinkedIn necesita que la marca dé el permiso una vez; queda listado en cada alta.
- **bl-office** (oficina de agentes) todavía no lee «Lo que sé de esta marca»; bl-agent sí.
- La vista se probó armando el HTML con datos de prueba, no en el navegador con sesión real.
- Interno (solo Luisa): la clave de los agentes está escrita en texto plano dentro de los relojes de `cron.job`. Conviene moverla a Vault de Supabase.
