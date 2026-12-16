-- Copia mínima del esquema de producción (columnas reales del 16-dic-2026) + funciones vivas relevantes. Solo para pruebas locales.
do $r$ begin if not exists (select 1 from pg_roles where rolname=$q$anon$q$) then create role anon nologin; create role authenticated nologin; create role service_role nologin; end if; end $r$;
create schema if not exists auth; create schema if not exists extensions;
create or replace function auth.role() returns text language sql stable as $$ select coalesce(current_setting('test.role', true), 'service_role') $$;
create table public.organizaciones(id uuid primary key default gen_random_uuid(), slug text);
insert into public.organizaciones(id, slug) values ('00000000-0000-0000-0000-0000000000a1','nexus-pro');
create table public.usuarios_sistema(id uuid primary key, nom text);
insert into public.usuarios_sistema values ('00000000-0000-0000-0000-0000000000b1','Prueba Admin');
create or replace function public.mi_rol() returns text language sql stable as $$ select nullif(current_setting('test.rol', true),'') $$;
create or replace function public.mi_organizacion() returns uuid language sql stable as $$ select '00000000-0000-0000-0000-0000000000a1'::uuid $$;
create or replace function public.mi_usuario_id() returns uuid language sql stable as $$ select '00000000-0000-0000-0000-0000000000b1'::uuid $$;
create table public.clientes(id uuid primary key default gen_random_uuid(), nom text, plan text, empresa_id uuid, deps text, deuda_total numeric, pagado numeric, activo boolean default true, tipo_ncf text, dia_facturacion numeric, precio_titular numeric, precio_dep numeric, permitir_facturacion boolean, ultimo_aviso_atraso_en timestamptz, updated_at timestamptz);
create table public.facturas(id uuid primary key default gen_random_uuid(), cliente_id uuid, cliente_nom text, plan text, empresa_id uuid, periodo text, mes numeric, anio numeric, prima_base numeric, prima_deps numeric, deuda_ant numeric, total numeric, estado text, wa_sent boolean, fecha_emision timestamptz, created_at timestamptz default now(), ncf text, tipo_ncf text, created_by_name text, created_by_user_id text, updated_by_name text, updated_by_user_id text, updated_at timestamptz, origen text, notificado_atraso_en timestamptz);
create table public.asientos(id uuid primary key default gen_random_uuid(), fecha timestamptz, referencia text, descripcion text, cuenta_dr_cod text, cuenta_dr_nom text, monto_dr numeric, cuenta_cr_cod text, cuenta_cr_nom text, monto_cr numeric, created_at timestamptz default now(), cliente_id uuid, factura_id uuid, abono_id uuid, tipo_origen text, origen_id uuid, idempotency_key text unique);
create table public.secuencias_ncf(tipo text primary key, ultimo_numero numeric);
insert into public.secuencias_ncf values ('B02', 1000), ('B01', 50);
create table public.whatsapp_mensajes(id uuid primary key default gen_random_uuid(), cliente_id uuid, tipo text not null, referencia_id uuid, plantilla_nombre text, plantilla_variables jsonb, estado text not null, zernio_message_id text, error_detalle text, created_at timestamptz default now(), agente_id uuid);
create table public.auditoria(id uuid primary key default gen_random_uuid(), ts text, usuario text, rol text, accion text, detalle text, modulo text, created_at timestamptz default now(), user_id text, entity_table text, entity_id text, old_data text, new_data text, result text, error_message text, ip text, device text, origen text, cliente_id uuid, sucursal text, organizacion_id uuid);
-- Stubs de WhatsApp (en producción encolan el envío real; aquí solo dejan el renglón «pendiente»).
create or replace function public.whatsapp_automatizacion_activa(p text) returns boolean language sql stable as $$ select true $$;
create or replace function public.whatsapp_notificar_evento(p_tipo text, p_cliente uuid, p_ref uuid, p_vars jsonb) returns void language sql as $$
  insert into public.whatsapp_mensajes(cliente_id, tipo, referencia_id, plantilla_variables, estado) values (p_cliente, p_tipo, p_ref, p_vars, 'pendiente') $$;
