-- 16-dic-2026 · Facturación del día 20: la factura nueva nace con el estado correcto.
--
-- Problema: crear_factura_auto_tx (y seguros_generar_factura_manual) insertaban siempre estado 'Pendiente'. Los cobros solo
-- suben clientes.pagado (los abonos no llevan factura_id) y el estado solo lo recalculaba el front (resyncEstadoFacturas,
-- index.html) al cobrar. Si el cliente pagó antes del 20, su factura nueva quedaba 'Pendiente' aunque estuviera cubierta
-- (9 facturas corregidas a mano el 14-dic).
--
-- Arreglo:
--   1. public.seguros_resync_estado_facturas(cliente): misma regla que _saldoFacturasCliente (front) y
--      whatsapp_detectar_atrasados: reparte clientes.pagado sobre las facturas NO anuladas por período ascendente, con base
--      prima_base+prima_deps. Saldo <= 0.009 → 'Pagado'; saldo < total-0.009 → 'Parcial'; si no → 'Pendiente'. Solo cambia
--      el estado donde no coincide. NO toca dinero, pagado, deuda_total ni asientos.
--   2. crear_factura_auto_tx y seguros_generar_factura_manual: idénticas a la definición viva (pg_get_functiondef,
--      16-dic-2026) + llamada a (1) después del insert y del update de deuda_total. Si (1) falla, la factura se crea
--      igual (opción 2 del dueño, 16-dic-2026) y (3) muestra el desfase.
--   3. public.seguros_facturas_estado_desfasado(): solo lectura, lista las facturas cuyo estado no coincide con el cálculo.
-- No se tocan la Edge auto-facturacion, trg_whatsapp_factura_generada (ya omite el aviso al cubierto) ni asientos.
-- El trigger de WhatsApp es AFTER INSERT y usa whatsapp_factura_cubierta(): no depende del estado, así que no cambia.

-- 1 ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
create or replace function public.seguros_resync_estado_facturas(p_cliente_id uuid)
returns integer
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_credito numeric;
  v_f record;
  v_tot numeric; v_pay numeric; v_saldo numeric; v_calc text;
  v_cambiadas integer := 0;
begin
  if p_cliente_id is null then return 0; end if;
  select coalesce(c.pagado, 0) into v_credito from public.clientes c where c.id = p_cliente_id;
  if not found then return 0; end if;

  for v_f in
    select f.id, f.estado, coalesce(f.prima_base, 0) + coalesce(f.prima_deps, 0) as tot
      from public.facturas f
     where f.cliente_id = p_cliente_id
       and f.estado is distinct from 'Anulada'
     order by f.periodo asc nulls last, f.created_at asc nulls last, f.id asc
  loop
    v_tot := v_f.tot;
    v_pay := least(greatest(v_credito, 0), v_tot);
    v_saldo := greatest(0, v_tot - v_pay);
    v_credito := v_credito - v_pay;
    v_calc := case when v_saldo <= 0.009 then 'Pagado'
                   when v_saldo < v_tot - 0.009 then 'Parcial'
                   else 'Pendiente' end;
    if v_f.estado is distinct from v_calc then
      update public.facturas set estado = v_calc where id = v_f.id;
      v_cambiadas := v_cambiadas + 1;
    end if;
  end loop;
  return v_cambiadas;
end;
$function$;

comment on function public.seguros_resync_estado_facturas(uuid) is
  'Recalcula el estado (Pagado/Parcial/Pendiente) de las facturas no anuladas de un cliente repartiendo clientes.pagado por período ascendente (base prima_base+prima_deps). Solo cambia el estado; no toca dinero ni asientos. 16-dic-2026.';

revoke all on function public.seguros_resync_estado_facturas(uuid) from public, anon, authenticated;
grant execute on function public.seguros_resync_estado_facturas(uuid) to service_role;

-- 2a ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.crear_factura_auto_tx(p_cliente_id uuid, p_cliente_nom text, p_plan text, p_empresa_id uuid, p_periodo text, p_mes integer, p_anio integer, p_prima_base numeric, p_prima_deps numeric, p_deuda_ant numeric, p_total numeric, p_tipo_ncf text, p_fecha_emision date, p_aumento_deuda numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare
  v_ultimo_numero integer;
  v_proximo_numero integer;
  v_ncf text;
  v_factura_id uuid;
  v_referencia text;
  v_estado text;
begin
  if exists (select 1 from facturas where cliente_id = p_cliente_id and periodo = p_periodo and estado <> 'Anulada') then
    return jsonb_build_object('ok', false, 'razon', 'Ya existe factura para este cliente en este período');
  end if;

  select ultimo_numero into v_ultimo_numero from secuencias_ncf where tipo = p_tipo_ncf for update;
  if v_ultimo_numero is null then
    raise exception 'No existe secuencia NCF para tipo %', p_tipo_ncf;
  end if;

  v_proximo_numero := v_ultimo_numero + 1;
  v_ncf := p_tipo_ncf || lpad(v_proximo_numero::text, 8, '0');

  insert into facturas (cliente_id, cliente_nom, plan, empresa_id, periodo, mes, anio, prima_base, prima_deps, deuda_ant, total, estado, wa_sent, ncf, tipo_ncf, fecha_emision)
  values (p_cliente_id, p_cliente_nom, p_plan, p_empresa_id, p_periodo, p_mes, p_anio, p_prima_base, p_prima_deps, p_deuda_ant, p_total, 'Pendiente', false, v_ncf, p_tipo_ncf, p_fecha_emision)
  returning id into v_factura_id;

  update clientes set deuda_total = coalesce(deuda_total, 0) + p_aumento_deuda where id = p_cliente_id;
  update secuencias_ncf set ultimo_numero = v_proximo_numero where tipo = p_tipo_ncf;

  -- 16-dic-2026: si el cliente ya pagó por adelantado, la factura nueva queda 'Pagado' (o 'Parcial') desde que nace.
  -- Opción 2 del dueño: si el recálculo fallara, la factura se crea igual (queda 'Pendiente') y
  -- seguros_facturas_estado_desfasado() lo muestra; el estado es caché y se puede recalcular después.
  begin
    perform public.seguros_resync_estado_facturas(p_cliente_id);
  exception when others then
    raise warning 'seguros_resync_estado_facturas fallo al facturar (cliente %, factura % se crea igual): %', p_cliente_id, v_factura_id, sqlerrm;
  end;
  select estado into v_estado from facturas where id = v_factura_id;

  v_referencia := 'AUTO-' || p_periodo || '-' || substring(v_factura_id::text from 1 for 8);
  insert into asientos (fecha, referencia, descripcion, cuenta_dr_cod, cuenta_dr_nom, monto_dr, cuenta_cr_cod, cuenta_cr_nom, monto_cr)
  values (p_fecha_emision, v_referencia, 'Factura automática ' || p_periodo || ' — ' || p_cliente_nom || ' [' || v_ncf || ']', '1201', 'Cuentas por cobrar', p_aumento_deuda, '4101', 'Ingresos por primas', p_aumento_deuda);

  return jsonb_build_object('ok', true, 'factura_id', v_factura_id, 'ncf', v_ncf, 'referencia', v_referencia, 'estado', v_estado);
end;
$function$;

-- 2b ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.seguros_generar_factura_manual(p_cliente_id uuid, p_periodo text, p_mes integer, p_anio integer, p_prima_base numeric, p_prima_deps numeric, p_tipo_ncf text, p_fecha_emision date, p_idempotency_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_rol text;
  v_cli public.clientes%ROWTYPE;
  v_existente public.asientos%ROWTYPE;
  v_deuda_ant numeric;
  v_total numeric;
  v_aumento numeric;
  v_ncf text;
  v_fact public.facturas%ROWTYPE;
  v_asiento_id uuid;
  v_referencia text;
  v_nombre_usuario text;
  v_deuda_total_nueva numeric;
BEGIN
  v_rol := public.mi_rol();
  IF v_rol IS NULL OR v_rol NOT IN ('admin','agente') THEN
    RAISE EXCEPTION 'No autorizado: generar factura manual requiere rol admin o agente de nexus-pro';
  END IF;
  IF public.mi_organizacion() IS DISTINCT FROM (SELECT id FROM public.organizaciones WHERE slug='nexus-pro') THEN
    RAISE EXCEPTION 'No autorizado: este módulo es exclusivo de la organización de seguros';
  END IF;

  IF p_idempotency_key IS NULL OR btrim(p_idempotency_key) = '' THEN
    RAISE EXCEPTION 'idempotency_key es obligatorio';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_idempotency_key, 0));
  SELECT * INTO v_existente FROM public.asientos WHERE idempotency_key = p_idempotency_key;
  IF FOUND THEN
    SELECT * INTO v_fact FROM public.facturas WHERE id = coalesce(v_existente.factura_id, v_existente.origen_id);
    SELECT deuda_total INTO v_deuda_total_nueva FROM public.clientes WHERE id = v_existente.cliente_id;
    RETURN jsonb_build_object('ok', true, 'reintento', true, 'factura', to_jsonb(v_fact), 'asiento_id', v_existente.id, 'cliente_deuda_total', v_deuda_total_nueva);
  END IF;

  IF p_cliente_id IS NULL THEN RAISE EXCEPTION 'cliente_id es obligatorio'; END IF;
  IF p_periodo IS NULL OR p_periodo !~ '^\d{4}-\d{2}$' THEN RAISE EXCEPTION 'periodo inválido (esperado AAAA-MM): %', p_periodo; END IF;
  IF p_mes IS NULL OR p_mes < 1 OR p_mes > 12 THEN RAISE EXCEPTION 'mes inválido'; END IF;
  IF p_anio IS NULL OR p_anio < 2020 OR p_anio > extract(year from now())::int + 1 THEN RAISE EXCEPTION 'año fuera de rango'; END IF;
  IF p_prima_base IS NULL OR p_prima_base < 0 THEN RAISE EXCEPTION 'prima_base inválida'; END IF;
  IF p_prima_deps IS NULL OR p_prima_deps < 0 THEN RAISE EXCEPTION 'prima_deps inválida'; END IF;
  IF p_prima_base + p_prima_deps <= 0 THEN RAISE EXCEPTION 'la prima total debe ser mayor que 0'; END IF;
  IF p_fecha_emision IS NULL OR p_fecha_emision < date '2020-01-01' OR p_fecha_emision > (current_date + interval '1 day')::date THEN
    RAISE EXCEPTION 'fecha_emision fuera de rango razonable';
  END IF;

  SELECT * INTO v_cli FROM public.clientes WHERE id = p_cliente_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Cliente no encontrado'; END IF;
  IF v_cli.activo IS DISTINCT FROM true THEN RAISE EXCEPTION 'El cliente no está activo'; END IF;
  IF v_cli.permitir_facturacion IS FALSE THEN RAISE EXCEPTION 'Este cliente tiene la facturación automática desactivada'; END IF;

  IF EXISTS (SELECT 1 FROM public.facturas WHERE cliente_id = p_cliente_id AND periodo = p_periodo AND estado <> 'Anulada') THEN
    RETURN jsonb_build_object('ok', false, 'razon', 'Ya existe una factura no anulada de este cliente para este período', 'periodo', p_periodo);
  END IF;

  v_deuda_ant := GREATEST(0, coalesce(v_cli.deuda_total,0) - coalesce(v_cli.pagado,0));
  v_total := p_prima_base + p_prima_deps + v_deuda_ant;
  v_aumento := p_prima_base + p_prima_deps;

  v_ncf := public.siguiente_ncf(p_tipo_ncf);
  IF v_ncf IS NULL AND p_tipo_ncf IS NOT NULL AND p_tipo_ncf <> 'SIN' THEN
    RAISE EXCEPTION 'No se pudo generar el NCF para %', p_tipo_ncf;
  END IF;

  SELECT nom INTO v_nombre_usuario FROM public.usuarios_sistema WHERE id = public.mi_usuario_id();

  INSERT INTO public.facturas(
    cliente_id, cliente_nom, plan, empresa_id, periodo, mes, anio,
    prima_base, prima_deps, deuda_ant, total, estado, wa_sent, ncf, tipo_ncf,
    fecha_emision, origen, created_by_user_id, created_by_name
  ) VALUES (
    p_cliente_id, v_cli.nom, v_cli.plan, v_cli.empresa_id, p_periodo, p_mes, p_anio,
    p_prima_base, p_prima_deps, v_deuda_ant, v_total, 'Pendiente', false, v_ncf, p_tipo_ncf,
    p_fecha_emision, 'MANUAL', public.mi_usuario_id()::text, coalesce(v_nombre_usuario, v_rol)
  ) RETURNING * INTO v_fact;

  UPDATE public.clientes SET deuda_total = coalesce(deuda_total,0) + v_aumento
    WHERE id = p_cliente_id
    RETURNING deuda_total INTO v_deuda_total_nueva;

  -- 16-dic-2026: si el cliente ya pagó por adelantado, la factura nueva queda 'Pagado' (o 'Parcial') desde que nace;
  -- se relee para que la respuesta traiga el estado real. Opción 2 del dueño: si el recálculo fallara, la factura se
  -- crea igual (queda 'Pendiente') y seguros_facturas_estado_desfasado() lo muestra.
  BEGIN
    PERFORM public.seguros_resync_estado_facturas(p_cliente_id);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'seguros_resync_estado_facturas fallo al facturar (cliente %, factura % se crea igual): %', p_cliente_id, v_fact.id, SQLERRM;
  END;
  SELECT * INTO v_fact FROM public.facturas WHERE id = v_fact.id;

  v_referencia := 'F-MAN-' || substring(v_fact.id::text from 1 for 8);
  INSERT INTO public.asientos(
    fecha, referencia, descripcion, cuenta_dr_cod, cuenta_dr_nom, monto_dr,
    cuenta_cr_cod, cuenta_cr_nom, monto_cr, cliente_id, factura_id, tipo_origen, origen_id, idempotency_key
  ) VALUES (
    p_fecha_emision, v_referencia,
    'Factura manual ' || p_periodo || ' — ' || v_cli.nom || ' [' || coalesce(v_ncf,'SIN NCF') || ']',
    '1201', 'Cuentas por cobrar', v_aumento, '4101', 'Ingresos por primas', v_aumento,
    p_cliente_id, v_fact.id, 'factura_manual', v_fact.id, p_idempotency_key
  ) RETURNING id INTO v_asiento_id;

  INSERT INTO public.auditoria(ts, usuario, rol, accion, detalle, modulo, entity_table, entity_id, new_data, result, origen, organizacion_id, cliente_id)
  VALUES (
    now()::text, public.mi_usuario_id()::text, v_rol, 'FACTURA_MANUAL_GENERADA',
    'Factura ' || p_periodo || ' — ' || v_cli.nom || ' · ' || v_aumento || ' · NCF ' || coalesce(v_ncf,'SIN'),
    'Facturas', 'facturas', v_fact.id::text,
    jsonb_build_object('periodo', p_periodo, 'monto', v_aumento, 'ncf', v_ncf)::text,
    'OK', 'seguros_generar_factura_manual', public.mi_organizacion(), p_cliente_id
  );

  RETURN jsonb_build_object(
    'ok', true, 'reintento', false, 'factura', to_jsonb(v_fact), 'asiento_id', v_asiento_id,
    'ncf', v_ncf, 'referencia', v_referencia, 'total', v_total, 'cliente_deuda_total', v_deuda_total_nueva
  );
END;
$function$;

-- 3 ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
create or replace function public.seguros_facturas_estado_desfasado()
returns table (factura_id uuid, cliente_id uuid, cliente_nom text, periodo text, estado text, estado_calculado text, total_mes numeric, saldo numeric)
language sql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
  with f as (
    select f.id, f.cliente_id, f.cliente_nom, f.periodo, f.estado,
           coalesce(f.prima_base, 0) + coalesce(f.prima_deps, 0) as tot,
           sum(coalesce(f.prima_base, 0) + coalesce(f.prima_deps, 0)) over (
             partition by f.cliente_id
             order by f.periodo asc nulls last, f.created_at asc nulls last, f.id asc
             rows between unbounded preceding and current row) as acumulado
      from public.facturas f
     where f.estado is distinct from 'Anulada'
  ), c as (
    select f.*, greatest(0, least(f.tot, coalesce(cl.pagado, 0) - (f.acumulado - f.tot))) as pagado_aqui
      from f join public.clientes cl on cl.id = f.cliente_id
  ), e as (
    select c.*, c.tot - c.pagado_aqui as saldo_mes,
           case when c.tot - c.pagado_aqui <= 0.009 then 'Pagado'
                when c.tot - c.pagado_aqui < c.tot - 0.009 then 'Parcial'
                else 'Pendiente' end as calc
      from c
  )
  select e.id, e.cliente_id, e.cliente_nom, e.periodo, e.estado, e.calc, e.tot, e.saldo_mes
    from e
   where e.estado is distinct from e.calc
   order by e.cliente_nom, e.periodo;
$function$;

comment on function public.seguros_facturas_estado_desfasado() is
  'Solo lectura: facturas no anuladas cuyo estado no coincide con el reparto de clientes.pagado (misma regla que seguros_resync_estado_facturas). Debe dar 0 filas. 16-dic-2026.';

revoke all on function public.seguros_facturas_estado_desfasado() from public, anon, authenticated;
grant execute on function public.seguros_facturas_estado_desfasado() to service_role;
