-- Limpieza mensual del historial de tareas programadas (cron.job_run_details).
-- Pedido del dueño (11-dic-2026): «A ok hazlo» a la limpieza automática mensual
-- de las corridas de más de 45 días. Ver docs/bitacora/2026-12-11-2213-claude.md.
--
-- Borra las corridas con más de 45 días, pero conserva siempre la última corrida
-- terminada de cada tarea: es la que lee operacion_monitorear_automatizaciones().
-- Así una tarea mensual nunca queda «sin ejecución» por culpa de la limpieza.

create or replace function public.operacion_limpiar_historial_cron()
returns integer
language plpgsql
security definer
set search_path to 'public', 'cron'
as $function$
declare
  v_borradas integer;
begin
  delete from cron.job_run_details d
  where d.start_time < now() - interval '45 days'
    and d.runid not in (
      select distinct on (u.jobid) u.runid
      from cron.job_run_details u
      where u.status is distinct from 'running'
      order by u.jobid, u.start_time desc nulls last, u.runid desc
    );
  get diagnostics v_borradas = row_count;
  return v_borradas;
end;
$function$;

revoke all on function public.operacion_limpiar_historial_cron() from public, anon, authenticated;

-- Día 12 de cada mes, 08:30 UTC (4:30 a. m. en RD). No coincide con otra tarea.
select cron.unschedule(jobid) from cron.job where jobname = 'limpieza-historial-cron-mensual';
select cron.schedule(
  'limpieza-historial-cron-mensual',
  '30 8 12 * *',
  'select public.operacion_limpiar_historial_cron();'
);

-- Que el monitor la vigile como a las demás.
insert into public.operacion_automatizaciones_catalogo
  (jobname, objetivo, meta, max_minutos_sin_ejecucion, criticidad)
values (
  'limpieza-historial-cron-mensual',
  'Borrar el historial de tareas programadas con más de 45 días',
  '1 limpieza exitosa por mes',
  65000,
  'baja'
)
on conflict (jobname) do update set
  objetivo = excluded.objetivo,
  meta = excluded.meta,
  max_minutos_sin_ejecucion = excluded.max_minutos_sin_ejecucion,
  criticidad = excluded.criticidad,
  updated_at = now();
