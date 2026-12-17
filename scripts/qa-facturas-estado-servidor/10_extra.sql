-- Agregados al esquema mínimo de scripts/qa-facturacion-dia20 (columnas reales de producción, 17-dic-2026) para cobros.
alter table public.clientes add column if not exists numero_poliza text, add column if not exists deuda_anterior numeric;
create table public.agentes(id uuid primary key default gen_random_uuid(), nom text, cargo text, tel text, email text, activo boolean default true, created_at timestamptz default now(), licencia text, lic_vence text);
create table public.abonos(id uuid primary key default gen_random_uuid(), cliente_id uuid, monto numeric, metodo text, referencia text, fecha timestamptz, created_at timestamptz default now(), factura_id text, tipo text, estado text, created_by_name text, created_by_user_id text, updated_by_name text, updated_by_user_id text, updated_at timestamptz, nota text, agente_cobro text, banco text, comprobante_url text, meses_cubiertos jsonb, recibo_num integer, recibo_anio integer, idempotency_key text unique, reversado_at timestamptz, reversado_por text, motivo_reversa text, reversa_idempotency_key text, validacion_estado text, validado_at timestamptz, validado_por_user_id uuid, validado_por_agente_id uuid, validacion_nota text);
create table public.entregas_admin(id uuid primary key default gen_random_uuid(), agente_id uuid, monto numeric, metodo text, banco text, referencia text, nota text, fecha timestamptz, confirmado boolean default false, confirmado_at timestamptz, confirmado_por text, depositado boolean, depositado_at timestamptz, depositado_banco text, es_directo boolean, cobro_id uuid, cobrado_por uuid, created_by text, abono_id uuid, comprobante_url text, anulado boolean default false);
create table public.pago_comprobantes(id uuid primary key default gen_random_uuid(), storage_ref text, ia_cuenta_destino text, created_at timestamptz default now());
create table public.mis_cuentas_bancarias(id uuid primary key default gen_random_uuid(), numero text, activa boolean default true);
create table public.profiles(id uuid primary key, usuario_sistema_id uuid, login text, nom text, rol text, agente_id uuid, activo boolean);
-- Stubs de funciones auxiliares (en producción hacen más; aquí solo lo necesario para recorrer el cobro)
create or replace function auth.uid() returns uuid language sql stable as $$ select '00000000-0000-0000-0000-0000000000c1'::uuid $$;
create or replace function public.transferencias_lock_agentes(p uuid) returns void language sql as $$ select $$;
create or replace function public.transferencias_saldo_disponible_agente(p uuid) returns numeric language sql as $$ select 0::numeric $$;
create or replace function public.seguros_cuenta_es_del_admin(p uuid) returns boolean language sql as $$ select false $$;
create or replace function public.mi_agente_efectivo() returns uuid language sql as $$ select null::uuid $$;
create or replace function public.seguros_cobro_se_valida_solo(p uuid) returns boolean language sql as $$ select false $$;
grant select, insert, update, delete on all tables in schema public to service_role, authenticated;
