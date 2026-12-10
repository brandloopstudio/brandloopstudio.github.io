-- Relojes del alta. NO APLICADO: correr solo con el visto bueno de Luisa y después de publicar bl-alta y bl-escucha.
-- Copia los encabezados (clave de agentes incluida) del reloj brandloop-plan, así la clave no queda escrita en el repositorio.
select cron.schedule('brandloop-alta', '*/2 * * * *',
  replace((select command from cron.job where jobname = 'brandloop-plan'), 'bl-agent?mode=plan', 'bl-alta?mode=trabajo'));
-- escucha semanal: bl-escucha?mode=semana toma UNA marca que lleve 7 días sin escucha por llamada,
-- así que el reloj corre cada hora (minuto 17) y cada marca queda una vez por semana.
select cron.schedule('brandloop-escucha', '17 * * * *',
  replace((select command from cron.job where jobname = 'brandloop-plan'), 'bl-agent?mode=plan', 'bl-escucha?mode=semana'));
-- comprobar
select jobname, schedule from cron.job where jobname in ('brandloop-alta', 'brandloop-escucha');
-- para quitarlos: select cron.unschedule('brandloop-alta'); select cron.unschedule('brandloop-escucha');
