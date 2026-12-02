-- NEXUS PRO Seguros · Pagos registrados por el agente Muse como SOLICITUD (dueño, 01-dic-2026).
-- Decisiones del dueño (bitácora 2026-12-02-…-claude): A) Muse entra «como la cajera» con su propio usuario MUSE
-- (rol cajero); «gestionado por» = el dueño de la cuenta de destino; llave aparte y topes.
--
-- Esta función NO tiene contabilidad propia: actúa como el usuario MUSE y llama a las funciones de siempre
-- (comprobante_registrar → seguros_registrar_cobro_con_entrega → comprobante_vincular). Por eso el pago:
--   · nace PENDIENTE (un cajero nunca se valida solo) y sale en Solicitudes con «APLICÓ: MUSE»;
--   · baja la deuda del cliente y hace su asiento al registrarse, igual que cuando lo registra la cajera;
--   · pasa por el detector de bauches repetidos (misma foto o mismo número de transacción).
-- Además aquí se exige: solo Transferencia/Depósito, foto del bauche guardada en el almacén «comprobantes», llave
-- anti-duplicado, nunca más de lo que el cliente debe (sin adelantos, sin «deuda anterior») y un tope por día.
-- «Siempre pendiente» se COMPRUEBA dos veces (antes y después); si no se cumple, no se guarda nada.
-- Apagado mientras no exista el usuario MUSE: sin él la función responde con error y no escribe.
-- Solo service_role (la Edge nexus-mcp). Vuelta atrás: drop function public.seguros_registrar_pago_agente(...).

create or replace function public.seguros_registrar_pago_agente(
  p_cliente_id uuid,
  p_monto numeric,
  p_metodo text,
  p_banco text,
  p_referencia text,
  p_cuenta_destino_id uuid,
  p_comprobante_url text,
  p_idempotency_key text,
  p_ia jsonb default null,
  p_sha256 text default null
) returns jsonb
language plpgsql security definer set search_path to 'public', 'pg_temp'
as $function$
declare
  c_tope_dia constant int := 30;
  c_almacen constant text := 'https://tnwsgcxurfyuszxsewsn.supabase.co/storage/v1/object/public/comprobantes/';
  v_org uuid; v_uid uuid; v_us uuid; v_us_nom text; v_n int;
  v_key text; v_comp text := nullif(btrim(coalesce(p_comprobante_url, '')), '');
  v_ia jsonb := coalesce(p_ia, '{}'::jsonb);
  v_sha text := nullif(lower(btrim(coalesce(p_sha256, ''))), '');
  v_prev_sub text; v_prev_claims text;
  v_ab public.abonos%rowtype; v_res jsonb; v_comp_id uuid; v_hoy int; v_ea record; v_cuenta_nom text; v_cli_nom text;
begin
  -- 1. Datos mínimos
  if p_cliente_id is null then raise exception 'Falta el cliente'; end if;
  if p_monto is null or p_monto <= 0 then raise exception 'Monto inválido: debe ser mayor que 0'; end if;
  if p_metodo is null or p_metodo not in ('Transferencia', 'Depósito') then
    raise exception 'El agente solo puede registrar Transferencia o Depósito';
  end if;
  if coalesce(btrim(p_banco), '') = '' then raise exception 'Falta el banco'; end if;
  if coalesce(btrim(p_referencia), '') = '' then raise exception 'Falta la referencia (ej.: Paga la cuota de noviembre 2026)'; end if;
  if p_cuenta_destino_id is null then raise exception 'Falta la cuenta de destino'; end if;
  if coalesce(btrim(p_idempotency_key), '') = '' or length(btrim(p_idempotency_key)) < 6 then
    raise exception 'Falta la llave anti-duplicado (mínimo 6 caracteres)';
  end if;
  if v_comp is null then raise exception 'Falta el comprobante'; end if;
  if left(v_comp, length(c_almacen)) <> c_almacen then
    raise exception 'El comprobante debe estar guardado en el almacén de NEXUS PRO';
  end if;
  if v_sha is not null and v_sha !~ '^[0-9a-f]{64}$' then raise exception 'La huella de la foto no es válida'; end if;
  if v_sha is null and length(coalesce(public.pago_comprobante_norm(v_ia->>'numero'), '')) < 5 then
    raise exception 'Falta el número de transacción del bauche (o la huella de la foto)';
  end if;

  -- 2. El usuario MUSE: debe existir, ser cajero de la organización de seguros y no ser agente
  select id into v_org from public.organizaciones where slug = 'nexus-pro';
  select count(*) into v_n
    from public.profiles p join public.usuarios_sistema us on us.id = p.usuario_sistema_id
   where lower(btrim(us.login)) = 'muse' and us.organizacion_id = v_org;
  if v_n <> 1 then
    raise exception 'Registro por agente apagado: no existe el usuario MUSE (o hay más de uno)';
  end if;
  select p.id, us.id, us.nom into v_uid, v_us, v_us_nom
    from public.profiles p join public.usuarios_sistema us on us.id = p.usuario_sistema_id
   where lower(btrim(us.login)) = 'muse' and us.organizacion_id = v_org
     and us.rol = 'cajero' and p.rol = 'cajero'
     and coalesce(us.activo, true) and coalesce(p.activo, true)
     and p.agente_id is null and not coalesce(us.es_superadmin, false);
  if v_uid is null then
    raise exception 'Registro por agente apagado: el usuario MUSE debe estar activo, ser cajero y no tener agente';
  end if;
  if exists (select 1 from public.agentes a where lower(btrim(a.nom)) = lower(btrim(v_us_nom))) then
    raise exception 'Registro por agente apagado: hay un agente con el mismo nombre que el usuario MUSE';
  end if;

  -- 3. Un solo registro de Muse a la vez (para que el tope del día no se pueda saltar)
  perform pg_advisory_xact_lock(hashtextextended('nexus:muse:pagos', 0));

  -- 4. Reintento con la misma llave: devuelve el primer pago, nunca otro
  v_key := 'muse:' || btrim(p_idempotency_key);
  select * into v_ab from public.abonos where idempotency_key = v_key;
  if found then
    if coalesce(v_ab.estado, '') = 'Reversado' or v_ab.reversado_at is not null then
      raise exception 'Ese bauche ya se registró antes y el dueño lo rechazó. El agente no lo vuelve a registrar: lo revisa una persona';
    end if;
    if v_ab.cliente_id is distinct from p_cliente_id or v_ab.monto is distinct from p_monto then
      raise exception 'Esa llave ya se usó para otro pago (cliente o monto distinto)';
    end if;
    return jsonb_build_object('ok', true, 'reintento', true, 'abono_id', v_ab.id, 'cliente_id', v_ab.cliente_id,
      'monto', v_ab.monto, 'validacion_estado', v_ab.validacion_estado, 'estado', v_ab.estado);
  end if;

  -- 5. Tope del día (hora de República Dominicana)
  select count(*) into v_hoy from public.abonos
   where created_by_user_id = v_us::text
     and created_at >= (date_trunc('day', now() at time zone 'America/Santo_Domingo') at time zone 'America/Santo_Domingo');
  if v_hoy >= c_tope_dia then
    raise exception 'Tope del día alcanzado: el agente ya registró % pagos hoy', v_hoy;
  end if;

  -- 6. Actuar como MUSE (solo dentro de esta transacción; si algo falla, todo se deshace)
  v_prev_sub := current_setting('request.jwt.claim.sub', true);
  v_prev_claims := current_setting('request.jwt.claims', true);
  perform set_config('request.jwt.claim.sub', v_uid::text, true);
  perform set_config('request.jwt.claims', jsonb_build_object('sub', v_uid, 'role', 'authenticated')::text, true);

  if public.mi_rol() is distinct from 'cajero'
     or public.mi_organizacion() is distinct from v_org
     or public.mi_agente_efectivo() is not null
     or public.seguros_cobro_se_valida_solo(p_cuenta_destino_id) then
    raise exception 'Registro por agente apagado: el usuario MUSE no está configurado como cajero sin agente';
  end if;

  -- 7. Mismo orden que la pantalla: detector de repetidos → cobro → enlazar comprobante
  v_comp_id := public.comprobante_registrar(v_comp, v_sha, null, v_ia, null, v_us_nom, p_monto);
  v_res := public.seguros_registrar_cobro_con_entrega(
    p_cliente_id, p_monto, p_metodo, btrim(p_referencia), p_cuenta_destino_id::text,
    btrim(p_banco), 'facturas', false, v_key, now(), p_cuenta_destino_id, v_comp);
  if coalesce((v_res->>'reintento')::boolean, false) then
    raise exception 'Esa llave ya se usó para otro pago';
  end if;
  perform public.comprobante_vincular(v_comp_id, (v_res->>'abono_id')::uuid);

  perform set_config('request.jwt.claim.sub', coalesce(v_prev_sub, ''), true);
  perform set_config('request.jwt.claims', coalesce(v_prev_claims, ''), true);

  -- 8. Comprobar que quedó como SOLICITUD; si no, se deshace todo
  select * into v_ab from public.abonos where id = (v_res->>'abono_id')::uuid;
  select * into v_ea from public.entregas_admin where id = (v_res->>'entrega_id')::uuid;
  if v_ab.id is null or v_ab.validacion_estado is distinct from 'pendiente' then
    raise exception 'El pago del agente no quedó pendiente; no se guardó';
  end if;
  if v_ea.id is null or coalesce(v_ea.confirmado, false) or v_ea.agente_id is distinct from p_cuenta_destino_id then
    raise exception 'La entrega del pago del agente no quedó pendiente; no se guardó';
  end if;

  select nom into v_cuenta_nom from public.agentes where id = p_cuenta_destino_id;
  select nom into v_cli_nom from public.clientes where id = p_cliente_id;
  insert into public.auditoria(usuario, rol, accion, detalle, modulo, entity_table, entity_id, cliente_id, origen, result)
  values (v_us_nom, 'cajero', 'PAGO_REGISTRADO_AGENTE',
    'Agente Muse · ' || coalesce(v_cli_nom, '?') || ' · RD$ ' || p_monto || ' · ' || p_metodo || ' ' || btrim(p_banco)
      || ' · cuenta ' || coalesce(v_cuenta_nom, '?') || ' · queda pendiente de validar',
    'Seguros', 'abonos', v_ab.id::text, p_cliente_id, 'agente-muse', 'ok');

  return jsonb_build_object('ok', true, 'reintento', false, 'abono_id', v_ab.id, 'entrega_id', v_ea.id,
    'cliente_id', p_cliente_id, 'cliente', v_cli_nom, 'monto', p_monto, 'cuenta', v_cuenta_nom,
    'validacion_estado', v_ab.validacion_estado, 'nuevo_pagado', v_res->'nuevo_pagado', 'registrados_hoy', v_hoy + 1);
end;
$function$;

revoke all on function public.seguros_registrar_pago_agente(uuid, numeric, text, text, text, uuid, text, text, jsonb, text) from public, anon, authenticated;
grant execute on function public.seguros_registrar_pago_agente(uuid, numeric, text, text, text, uuid, text, text, jsonb, text) to service_role;
