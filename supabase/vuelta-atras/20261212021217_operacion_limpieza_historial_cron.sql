-- Vuelta atrás de 20261212021217_operacion_limpieza_historial_cron.sql
-- Quita la limpieza mensual. Lo que ya se borró no se recupera.
select cron.unschedule(jobid) from cron.job where jobname = 'limpieza-historial-cron-mensual';
delete from public.operacion_automatizaciones_catalogo where jobname = 'limpieza-historial-cron-mensual';
drop function if exists public.operacion_limpiar_historial_cron();
