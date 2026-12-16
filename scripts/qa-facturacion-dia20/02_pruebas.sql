-- Permisos como en producción
revoke all on function public.crear_factura_auto_tx(uuid,text,text,uuid,text,integer,integer,numeric,numeric,numeric,numeric,text,date,numeric) from public;
grant execute on function public.crear_factura_auto_tx(uuid,text,text,uuid,text,integer,integer,numeric,numeric,numeric,numeric,text,date,numeric) to service_role;
revoke all on function public.seguros_generar_factura_manual(uuid,text,integer,integer,numeric,numeric,text,date,text) from public;
grant execute on function public.seguros_generar_factura_manual(uuid,text,integer,integer,numeric,numeric,text,date,text) to authenticated;

create temp table r(n int, prueba text, ok boolean, detalle text);
grant all on r to public;

insert into clientes(id, nom, plan, pagado, deuda_total, dia_facturacion, tipo_ncf) values
 ('00000000-0000-0000-0000-00000000000a','A credito igual','Básico',1500,0,20,'B02'),
 ('00000000-0000-0000-0000-00000000000b','B credito parcial','Básico',500,0,20,'B02'),
 ('00000000-0000-0000-0000-00000000000c','C sin credito','Básico',0,0,20,'B02'),
 ('00000000-0000-0000-0000-00000000000d','D vieja + credito','Básico',1500,1500,20,'B02'),
 ('00000000-0000-0000-0000-00000000000e','E manual con credito','Básico',3000,0,20,'B02');
insert into facturas(cliente_id, cliente_nom, periodo, prima_base, prima_deps, total, estado, created_at)
 values ('00000000-0000-0000-0000-00000000000d','D vieja + credito','2026-11',1500,0,1500,'Pendiente', now() - interval '30 days');

create function pg_temp.auto(c uuid, nom text, prima numeric) returns jsonb language sql as $$
  select public.crear_factura_auto_tx(c, nom, 'Básico', null, '2026-12', 12, 2026, prima, 0, 0, prima, 'B02', date '2026-12-20', prima) $$;
create function pg_temp.est(c uuid, p text) returns text language sql as $$ select estado from facturas where cliente_id=c and periodo=p and estado is distinct from 'Anulada' $$;
create function pg_temp.wa(c uuid) returns text language sql as $$ select string_agg(m.estado, ',' order by m.created_at) from whatsapp_mensajes m join facturas f on f.id=m.referencia_id where m.cliente_id=c and m.tipo='factura_generada' and f.periodo='2026-12' $$;

-- Foto de dinero antes (para comprobar que el resync no toca dinero)
create temp table antes as select id, pagado, deuda_total from clientes;
set role service_role;
select pg_temp.auto('00000000-0000-0000-0000-00000000000a','A credito igual',1500) \gset a_
select pg_temp.auto('00000000-0000-0000-0000-00000000000b','B credito parcial',1500) \gset b_
select pg_temp.auto('00000000-0000-0000-0000-00000000000c','C sin credito',1500) \gset c_
select pg_temp.auto('00000000-0000-0000-0000-00000000000d','D vieja + credito',1500) \gset d_
select pg_temp.auto('00000000-0000-0000-0000-00000000000a','A credito igual',1500) as segunda \gset a2_
reset role;

insert into r values
 (1,'Crédito igual a la prima → Pagado', pg_temp.est('00000000-0000-0000-0000-00000000000a','2026-12')='Pagado', pg_temp.est('00000000-0000-0000-0000-00000000000a','2026-12')),
 (2,'Crédito parcial → Parcial', pg_temp.est('00000000-0000-0000-0000-00000000000b','2026-12')='Parcial', pg_temp.est('00000000-0000-0000-0000-00000000000b','2026-12')),
 (3,'Sin crédito → Pendiente', pg_temp.est('00000000-0000-0000-0000-00000000000c','2026-12')='Pendiente', pg_temp.est('00000000-0000-0000-0000-00000000000c','2026-12')),
 (4,'Vieja sin pagar + crédito: la vieja se cubre primero', pg_temp.est('00000000-0000-0000-0000-00000000000d','2026-11')='Pagado' and pg_temp.est('00000000-0000-0000-0000-00000000000d','2026-12')='Pendiente', 'nov='||pg_temp.est('00000000-0000-0000-0000-00000000000d','2026-11')||' dic='||pg_temp.est('00000000-0000-0000-0000-00000000000d','2026-12')),
 (5,'WhatsApp: cubierto omitido, los que deben normal', pg_temp.wa('00000000-0000-0000-0000-00000000000a')='omitido' and pg_temp.wa('00000000-0000-0000-0000-00000000000b')='pendiente' and pg_temp.wa('00000000-0000-0000-0000-00000000000c')='pendiente' and pg_temp.wa('00000000-0000-0000-0000-00000000000d')='pendiente', 'A='||pg_temp.wa('00000000-0000-0000-0000-00000000000a')||' B='||pg_temp.wa('00000000-0000-0000-0000-00000000000b')||' C='||pg_temp.wa('00000000-0000-0000-0000-00000000000c')||' D='||pg_temp.wa('00000000-0000-0000-0000-00000000000d'));
insert into r values
 (6,'Correr dos veces el mismo día no duplica', (select count(*) from facturas where cliente_id='00000000-0000-0000-0000-00000000000a' and periodo='2026-12')=1
    and (:'a2_segunda')::jsonb->>'ok'='false'
    and (select count(*) from asientos where descripcion like '%A credito igual%')=1
    and (select ultimo_numero from secuencias_ncf where tipo='B02')=1004,
    'facturas='||(select count(*) from facturas where cliente_id='00000000-0000-0000-0000-00000000000a' and periodo='2026-12')||' segunda='||(:'a2_segunda')||' ncf_ultimo='||(select ultimo_numero from secuencias_ncf where tipo='B02')),
 (7,'Respuesta del automático trae el estado', (:'a_auto')::jsonb->>'estado'='Pagado', (:'a_auto')::jsonb->>'estado'),
 (8,'El resync no toca pagado ni deuda_total (deuda sube solo por la prima)',
   not exists (select 1 from clientes c join antes a using(id) where c.nom <> 'E manual con credito' and (c.pagado is distinct from a.pagado or c.deuda_total is distinct from a.deuda_total + 1500)),
   (select string_agg(c.nom||': pagado '||a.pagado||'→'||c.pagado||', deuda '||a.deuda_total||'→'||c.deuda_total, '; ') from clientes c join antes a using(id) where c.nom <> 'E manual con credito')),
 (9,'Un asiento por factura automática, montos = prima', (select count(*) from asientos where referencia like 'AUTO-2026-12-%')=4 and (select bool_and(monto_dr=1500 and monto_cr=1500) from asientos where referencia like 'AUTO-2026-12-%'), (select count(*)::text from asientos where referencia like 'AUTO-2026-12-%'));
