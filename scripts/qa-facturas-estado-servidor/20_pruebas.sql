-- Pruebas del encargo (puntos 1 y 2), 17-dic-2026. Postgres local; nunca producción.
create temp table r(n int, prueba text, ok boolean, detalle text);
grant all on r to public;
revoke all on function public.seguros_registrar_cobro(uuid,numeric,text,text,text,text,text,boolean,text,timestamptz) from public;
grant execute on function public.seguros_registrar_cobro(uuid,numeric,text,text,text,text,text,boolean,text,timestamptz) to authenticated, service_role;
revoke all on function public.seguros_reversar_cobro(uuid,text,text) from public;
grant execute on function public.seguros_reversar_cobro(uuid,text,text) to authenticated, service_role;
grant execute on function public.seguros_registrar_cobro_con_entrega(uuid,numeric,text,text,text,text,text,boolean,text,timestamptz,uuid,text) to authenticated;

insert into agentes(id, nom) values ('00000000-0000-0000-0000-0000000000e1','Agente Prueba'), ('00000000-0000-0000-0000-0000000000e2','Cuenta Destino');
insert into clientes(id, nom, plan, pagado, deuda_total, numero_poliza) values
 ('00000000-0000-0000-0000-000000000101','H cobro completo','Básico',0,1500,'POL-0001'),
 ('00000000-0000-0000-0000-000000000102','I cobro parcial','Básico',0,1500,'POL-0002'),
 ('00000000-0000-0000-0000-000000000103','J pagado y reverso parcial','Básico',0,1500,'POL-0003'),
 ('00000000-0000-0000-0000-000000000104','K adelanto','Básico',0,0,'POL-0004'),
 ('00000000-0000-0000-0000-000000000105','L con entrega','Básico',0,3000,'POL-0005'),
 ('00000000-0000-0000-0000-000000000106','M falla simulada','Básico',0,1500,'POL-0006');
insert into facturas(cliente_id, cliente_nom, periodo, prima_base, prima_deps, total, estado) values
 ('00000000-0000-0000-0000-000000000101','H','2026-11',1500,0,1500,'Pendiente'),
 ('00000000-0000-0000-0000-000000000102','I','2026-11',1500,0,1500,'Pendiente'),
 ('00000000-0000-0000-0000-000000000103','J','2026-11',1500,0,1500,'Pendiente'),
 ('00000000-0000-0000-0000-000000000105','L','2026-10',1500,0,1500,'Pendiente'),
 ('00000000-0000-0000-0000-000000000105','L','2026-11',1500,0,1500,'Pendiente'),
 ('00000000-0000-0000-0000-000000000106','M','2026-11',1500,0,1500,'Pendiente');
create function pg_temp.est(c uuid, p text) returns text language sql as $$ select estado from facturas where cliente_id=c and periodo=p and estado is distinct from 'Anulada' $$;
insert into r select 0,'Desfasadas ANTES = 0', count(*)=0, count(*)::text from public.seguros_facturas_estado_desfasado();

-- Cobros como AGENTE (authenticated, rol agente)
set test.rol = 'agente'; set role authenticated;
select public.seguros_registrar_cobro('00000000-0000-0000-0000-000000000101',1500,'Efectivo','R1','00000000-0000-0000-0000-0000000000e1',null,'facturas',false,'k-h1') as h1 \gset
select public.seguros_registrar_cobro('00000000-0000-0000-0000-000000000102',500,'Efectivo','R2','00000000-0000-0000-0000-0000000000e1',null,'facturas',false,'k-i1') as i1 \gset
select public.seguros_registrar_cobro('00000000-0000-0000-0000-000000000103',1000,'Efectivo','R3','00000000-0000-0000-0000-0000000000e1',null,'facturas',false,'k-j1') as j1 \gset
select public.seguros_registrar_cobro('00000000-0000-0000-0000-000000000103',500,'Efectivo','R4','00000000-0000-0000-0000-0000000000e1',null,'facturas',false,'k-j2') as j2 \gset
select public.seguros_registrar_cobro('00000000-0000-0000-0000-000000000104',1500,'Efectivo','R5','00000000-0000-0000-0000-0000000000e1',null,'facturas',true,'k-k1') as k1 \gset
-- Como en Solicitudes / pago del agente: pasa por seguros_registrar_cobro_con_entrega
select public.seguros_registrar_cobro_con_entrega('00000000-0000-0000-0000-000000000105',1500,'Efectivo','R6','00000000-0000-0000-0000-0000000000e1',null,'facturas',false,'k-l1',now(),null,null) as l1 \gset
select public.seguros_registrar_cobro_con_entrega('00000000-0000-0000-0000-000000000105',1500,'Transferencia','R7','00000000-0000-0000-0000-0000000000e1','BHD','facturas',false,'k-l2',now(),'00000000-0000-0000-0000-0000000000e2','comprobantes/x.jpg') as l2 \gset
reset role;
insert into r values
 (1,'Cobro que paga la factura completa → Pagado', pg_temp.est('00000000-0000-0000-0000-000000000101','2026-11')='Pagado', pg_temp.est('00000000-0000-0000-0000-000000000101','2026-11')),
 (2,'Cobro parcial → Parcial', pg_temp.est('00000000-0000-0000-0000-000000000102','2026-11')='Parcial', pg_temp.est('00000000-0000-0000-0000-000000000102','2026-11')),
 (3,'Dos cobros que completan → Pagado', pg_temp.est('00000000-0000-0000-0000-000000000103','2026-11')='Pagado', pg_temp.est('00000000-0000-0000-0000-000000000103','2026-11')),
 (4,'Agente con cobro con entrega (efectivo y transferencia a cuenta) sin errores; facturas Pagado',
    (:'l1')::jsonb->>'ok'='true' and (:'l2')::jsonb->>'ok'='true' and (:'l2')::jsonb ? 'entrega_id'
    and pg_temp.est('00000000-0000-0000-0000-000000000105','2026-10')='Pagado' and pg_temp.est('00000000-0000-0000-0000-000000000105','2026-11')='Pagado',
    'oct='||pg_temp.est('00000000-0000-0000-0000-000000000105','2026-10')||' nov='||pg_temp.est('00000000-0000-0000-0000-000000000105','2026-11'));

-- Reversos (solo admin)
set test.rol = 'admin'; set role authenticated;
select public.seguros_reversar_cobro(((:'h1')::jsonb->>'abono_id')::uuid,'prueba','k-rev-h1') as rh \gset
select public.seguros_reversar_cobro(((:'j2')::jsonb->>'abono_id')::uuid,'prueba','k-rev-j2') as rj \gset
reset role;
insert into r values
 (5,'Reverso total → vuelve a Pendiente', pg_temp.est('00000000-0000-0000-0000-000000000101','2026-11')='Pendiente', pg_temp.est('00000000-0000-0000-0000-000000000101','2026-11')),
 (6,'Reverso de una parte → vuelve a Parcial', pg_temp.est('00000000-0000-0000-0000-000000000103','2026-11')='Parcial', pg_temp.est('00000000-0000-0000-0000-000000000103','2026-11'));

-- Pago adelantado + factura nueva
set role service_role;
select public.crear_factura_auto_tx('00000000-0000-0000-0000-000000000104','K adelanto','Básico',null,'2026-12',12,2026,1500,0,0,1500,'B02',date '2026-12-20',1500) as kf \gset
reset role;
insert into r values (7,'Cliente con pago adelantado: la factura nueva sale Pagado', pg_temp.est('00000000-0000-0000-0000-000000000104','2026-12')='Pagado', pg_temp.est('00000000-0000-0000-0000-000000000104','2026-12'));

-- Punto 2: escritura directa
create function pg_temp.directo(rol text, sqlx text) returns text language plpgsql as $$
begin perform set_config('test.rol', rol, true); set local role authenticated; execute sqlx; reset role; return 'PUDO';
exception when insufficient_privilege then return 'NEGADO: '||sqlerrm; end $$;
begin;
insert into r select 8,'Agente: poner Pagado directo en la base da error',
  pg_temp.directo('agente',$$update facturas set estado='Pagado' where cliente_id='00000000-0000-0000-0000-000000000102'$$) like 'NEGADO%',
  pg_temp.directo('agente',$$update facturas set estado='Pagado' where cliente_id='00000000-0000-0000-0000-000000000102'$$);
insert into r select 9,'Cajero: poner Pagado directo en la base da error',
  pg_temp.directo('cajero',$$update facturas set estado='Pagado' where cliente_id='00000000-0000-0000-0000-000000000102'$$) like 'NEGADO%',
  pg_temp.directo('cajero',$$update facturas set estado='Pagado' where cliente_id='00000000-0000-0000-0000-000000000102'$$);
insert into r select 10,'Agente todavía puede marcar wa_sent (no cambia el estado)',
  pg_temp.directo('agente',$$update facturas set wa_sent=true where cliente_id='00000000-0000-0000-0000-000000000102'$$)='PUDO', 'ok';
commit;
insert into r select 11,'Admin sí puede cambiar el estado directo',
  pg_temp.directo('admin',$$update facturas set estado='Pagado' where cliente_id='00000000-0000-0000-0000-000000000102'$$)='PUDO', pg_temp.est('00000000-0000-0000-0000-000000000102','2026-11');
-- deshacer lo del admin para el control final
update facturas set estado='Parcial' where cliente_id='00000000-0000-0000-0000-000000000102';

-- Falla simulada del recálculo: el cobro se guarda igual y queda anotado
alter function public.seguros_resync_estado_facturas(uuid) rename to seguros_resync_estado_facturas_ok;
create function public.seguros_resync_estado_facturas(p uuid) returns integer language plpgsql security definer as $$ begin raise exception 'falla simulada'; end $$;
set test.rol = 'agente'; set role authenticated;
select public.seguros_registrar_cobro('00000000-0000-0000-0000-000000000106',1500,'Efectivo','R9','00000000-0000-0000-0000-0000000000e1',null,'facturas',false,'k-m1') as m1 \gset
reset role;
insert into r values (12,'Si el recálculo falla: el cobro se guarda, queda en auditoría y el desfase lo muestra',
  (:'m1')::jsonb->>'ok'='true' and (select pagado from clientes where id='00000000-0000-0000-0000-000000000106')=1500
  and exists (select 1 from auditoria where accion='RESYNC_ESTADO_FALLO' and cliente_id='00000000-0000-0000-0000-000000000106')
  and exists (select 1 from public.seguros_facturas_estado_desfasado() where cliente_id='00000000-0000-0000-0000-000000000106'),
  'estado='||pg_temp.est('00000000-0000-0000-0000-000000000106','2026-11'));
drop function public.seguros_resync_estado_facturas(uuid);
alter function public.seguros_resync_estado_facturas_ok(uuid) rename to seguros_resync_estado_facturas;
select public.seguros_resync_estado_facturas('00000000-0000-0000-0000-000000000106');

insert into r select 13,'Desfasadas DESPUÉS = 0', count(*)=0, count(*)::text from public.seguros_facturas_estado_desfasado();
insert into r select 14,'Dinero: pagado = suma de cobros vigentes por cliente',
  not exists (select 1 from clientes c where coalesce(c.pagado,0) <> coalesce((select sum(monto) from abonos a where a.cliente_id=c.id and a.estado is distinct from 'Reversado' and a.tipo is distinct from 'deuda_anterior'),0)),
  (select string_agg(nom||'='||pagado, ', ' order by nom) from clientes);
