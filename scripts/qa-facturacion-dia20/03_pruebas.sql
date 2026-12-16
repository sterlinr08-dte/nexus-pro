-- 10–11: factura manual (rol admin, como authenticated)
set test.rol = 'admin'; set test.role = 'authenticated';
set role authenticated;
select public.seguros_generar_factura_manual('00000000-0000-0000-0000-00000000000e','2026-12',12,2026,1500,0,'B02',current_date,'prueba-man-1') as m1 \gset
select public.seguros_generar_factura_manual('00000000-0000-0000-0000-00000000000e','2026-12',12,2026,1500,0,'B02',current_date,'prueba-man-1') as m2 \gset
reset role;
insert into r values
 (10,'Manual con crédito → Pagado, y la respuesta trae Pagado', pg_temp.est('00000000-0000-0000-0000-00000000000e','2026-12')='Pagado' and (:'m1')::jsonb->'factura'->>'estado'='Pagado', 'bd='||pg_temp.est('00000000-0000-0000-0000-00000000000e','2026-12')||' respuesta='||((:'m1')::jsonb->'factura'->>'estado')),
 (11,'Manual repetida (misma llave) no duplica', (:'m2')::jsonb->>'reintento'='true' and (select count(*) from facturas where cliente_id='00000000-0000-0000-0000-00000000000e')=1, 'reintento='||((:'m2')::jsonb->>'reintento')),
 (12,'Aviso del cubierto por factura manual: omitido', pg_temp.wa('00000000-0000-0000-0000-00000000000e')='omitido', pg_temp.wa('00000000-0000-0000-0000-00000000000e'));

-- 13–15: función de desfase
insert into r select 13,'Desfasadas después de facturar = 0', count(*)=0, count(*)::text from public.seguros_facturas_estado_desfasado();
update facturas set estado='Pendiente' where cliente_id='00000000-0000-0000-0000-00000000000a' and periodo='2026-12';
insert into r select 14,'Detecta una factura mal marcada', count(*)=1, string_agg(cliente_nom||' '||periodo||' '||estado||'→'||estado_calculado, '; ') from public.seguros_facturas_estado_desfasado();
create temp table dinero1 as select (select sum(pagado) p from clientes), (select sum(deuda_total) d from clientes), (select count(*) n from asientos), (select sum(monto_dr) m from asientos);
select public.seguros_resync_estado_facturas('00000000-0000-0000-0000-00000000000a') as cambiadas \gset
insert into r select 15,'Resync la corrige (1 cambio) y no toca dinero ni asientos',
  :cambiadas = 1 and (select count(*) from public.seguros_facturas_estado_desfasado())=0
  and (select (p,d,n,m) from dinero1) = ((select sum(pagado) from clientes),(select sum(deuda_total) from clientes),(select count(*) from asientos),(select sum(monto_dr) from asientos)),
  'cambiadas='||:cambiadas;
select public.seguros_resync_estado_facturas('00000000-0000-0000-0000-00000000000a') as cambiadas2 \gset
insert into r values (16,'Resync otra vez no cambia nada', :cambiadas2 = 0, 'cambiadas='||:cambiadas2);

-- 17: permisos
create function pg_temp.prueba_permiso(rol text, sql text) returns text language plpgsql as $$
begin execute 'set local role '||rol; execute sql; execute 'reset role'; return 'PUDO';
exception when insufficient_privilege then return 'NEGADO'; end $$;
begin;
insert into r select 17,'anon y authenticated no pueden llamar las funciones nuevas',
  pg_temp.prueba_permiso('anon','select public.seguros_resync_estado_facturas(null)')='NEGADO'
  and pg_temp.prueba_permiso('authenticated','select public.seguros_resync_estado_facturas(null)')='NEGADO'
  and pg_temp.prueba_permiso('anon','select * from public.seguros_facturas_estado_desfasado()')='NEGADO'
  and pg_temp.prueba_permiso('authenticated','select * from public.seguros_facturas_estado_desfasado()')='NEGADO'
  and pg_temp.prueba_permiso('service_role','select public.seguros_resync_estado_facturas(null)')='PUDO',
  'ver detalle en la prueba';
commit;

-- 18: factura manual hecha por un AGENTE (el caso que depende de SECURITY DEFINER y de nx_facturas_proteger)
insert into clientes(id, nom, plan, pagado, deuda_total, tipo_ncf) values ('00000000-0000-0000-0000-00000000000f','F agente con credito','Básico',1500,0,'B02');
set test.rol = 'agente'; set test.role = 'authenticated';
set role authenticated;
select public.seguros_generar_factura_manual('00000000-0000-0000-0000-00000000000f','2026-12',12,2026,1500,0,'B02',current_date,'prueba-agente-1') as m3 \gset
reset role;
insert into r values (18,'Manual hecha por un agente con crédito → Pagado', pg_temp.est('00000000-0000-0000-0000-00000000000f','2026-12')='Pagado' and (:'m3')::jsonb->'factura'->>'estado'='Pagado', 'bd='||pg_temp.est('00000000-0000-0000-0000-00000000000f','2026-12'));

-- 19: opción 2 del dueño — si el recálculo falla, la factura se crea igual (Pendiente) y la función de desfase la muestra
alter function public.seguros_resync_estado_facturas(uuid) rename to seguros_resync_estado_facturas_ok;
create function public.seguros_resync_estado_facturas(p uuid) returns integer language plpgsql security definer as $$ begin raise exception 'falla simulada'; end $$;
grant execute on function public.seguros_resync_estado_facturas(uuid) to service_role;
insert into clientes(id, nom, plan, pagado, deuda_total, tipo_ncf) values ('00000000-0000-0000-0000-000000000010','G falla simulada','Básico',1500,0,'B02');
set role service_role;
select public.crear_factura_auto_tx('00000000-0000-0000-0000-000000000010','G falla simulada','Básico',null,'2026-12',12,2026,1500,0,0,1500,'B02',date '2026-12-20',1500) as g1 \gset
reset role;
insert into r values (19,'Si el recálculo falla, la factura se crea igual y el desfase la muestra',
  (:'g1')::jsonb->>'ok'='true' and pg_temp.est('00000000-0000-0000-0000-000000000010','2026-12')='Pendiente'
  and (select count(*) from asientos where descripcion like '%G falla simulada%')=1
  and exists (select 1 from public.seguros_facturas_estado_desfasado() where cliente_nom='G falla simulada' and estado_calculado='Pagado'),
  'ok='||((:'g1')::jsonb->>'ok')||' estado='||pg_temp.est('00000000-0000-0000-0000-000000000010','2026-12'));
drop function public.seguros_resync_estado_facturas(uuid);
alter function public.seguros_resync_estado_facturas_ok(uuid) rename to seguros_resync_estado_facturas;
