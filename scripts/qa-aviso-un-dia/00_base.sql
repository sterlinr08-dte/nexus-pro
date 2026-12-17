-- Base mínima para probar whatsapp_recordatorio_manual (NUNCA contra producción).
create extension if not exists pgcrypto;
create schema if not exists extensions;
create table public.organizaciones(id uuid primary key default gen_random_uuid(), slug text);
insert into public.organizaciones(id, slug) values ('00000000-0000-0000-0000-0000000000a1','nexus-pro');
create or replace function public.mi_rol() returns text language sql stable as $$ select nullif(current_setting('test.rol', true),'') $$;
create or replace function public.mi_organizacion() returns uuid language sql stable as $$ select '00000000-0000-0000-0000-0000000000a1'::uuid $$;
create table public.clientes(id uuid primary key, nom text, pagado numeric default 0, whatsapp_optout_en timestamptz, ultimo_aviso_atraso_en timestamptz);
create table public.facturas(id uuid primary key default gen_random_uuid(), cliente_id uuid, periodo text, prima_base numeric, prima_deps numeric default 0, estado text default 'Pendiente');
create table public.whatsapp_mensajes(id uuid primary key default gen_random_uuid(), cliente_id uuid, tipo text not null, estado text not null, error_detalle text, created_at timestamptz default now());
-- El envío real (pg_net → Edge Function → Zernio) se reemplaza por una anotación: así se cuentan los pedidos de envío.
create table public.llamadas(n serial, cliente_id uuid, datos jsonb, at timestamptz default clock_timestamp());
create or replace function public.whatsapp_notificar_atraso_v2_base(p_cliente_id uuid, p_referencia_id uuid, p_datos jsonb) returns void
  language sql as $$ insert into public.llamadas(cliente_id, datos) values (p_cliente_id, p_datos) $$;
-- Clientes: A (2 meses), B (avisado hoy por el automático), C (avisado ayer), D (pedido hace 3 min sin resultado),
-- E (pidió no recibir WhatsApp), F (sin saldo).
insert into public.clientes(id, nom, pagado, ultimo_aviso_atraso_en, whatsapp_optout_en) values
 ('00000000-0000-0000-0000-00000000000a','A',0,null,null),
 ('00000000-0000-0000-0000-00000000000b','B',0,now(),null),
 ('00000000-0000-0000-0000-00000000000c','C',0,now()-interval '1 day',null),
 ('00000000-0000-0000-0000-00000000000d','D',0,null,null),
 ('00000000-0000-0000-0000-00000000000e','E',0,null,now()),
 ('00000000-0000-0000-0000-00000000000f','F',99999,null,null);
insert into public.facturas(cliente_id, periodo, prima_base)
 select c, p, 1500 from unnest(array['00000000-0000-0000-0000-00000000000a','00000000-0000-0000-0000-00000000000b','00000000-0000-0000-0000-00000000000c',
   '00000000-0000-0000-0000-00000000000d','00000000-0000-0000-0000-00000000000e','00000000-0000-0000-0000-00000000000f']::uuid[]) c,
   unnest(array['2026-09','2026-10']) p;
insert into public.whatsapp_mensajes(cliente_id, tipo, estado, created_at) values ('00000000-0000-0000-0000-00000000000c','atrasado','enviado', now()-interval '1 day');
create table r(n int, ok boolean, prueba text, detalle text);
create table ult(n serial, v text);
-- Cada intento guarda su resultado en «ult»; la comprobación va en la instrucción siguiente (así ve lo que la función anotó).
create or replace function intento(p uuid) returns text language plpgsql as $$
declare v text;
begin begin perform public.whatsapp_recordatorio_manual(p); v := 'ENVIADO'; exception when others then v := 'RECHAZADO: '||sqlerrm; end;
  insert into ult(v) values (v); return v; end $$;
