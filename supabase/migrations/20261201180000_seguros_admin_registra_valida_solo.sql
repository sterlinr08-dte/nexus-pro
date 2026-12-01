-- NEXUS PRO Seguros · Lo que registra el administrador no vuelve a su cola de validación (dueño, 01-dic-2026).
-- Pedido: «si yo mismo, el administrador, aplico un pago, no me mande en solicitud para validarlo».
-- Auditoría (bitácora 2026-12-01-1330-claude): ya se validaba solo cuando el dinero entraba a SU cuenta (46 de 47 en
-- 60 días). Hueco: si él registraba un pago que entró a la cuenta de otro agente, quedaba pendiente y solo él podía
-- validarlo (regla del 12-nov-2026), o sea, doble trabajo.
--
-- Qué cambia (solo reglas de validación y avisos; no cambia montos, asientos ni custodia; no toca datos viejos):
--   1. Regla única `seguros_cobro_se_valida_solo`: se valida solo si (a) la cuenta es del administrador y la aplica
--      él mismo [regla vigente], o (b) lo registra un administrador de la organización nexus-pro [nuevo].
--   2. `trg_abono_preparar_validacion` usa esa regla.
--   3. `seguros_registrar_cobro_con_entrega`: en el caso (b) la entrega se confirma en el mismo paso, igual que si el
--      administrador hubiera tocado «Confirmar» (UPDATE, sin aviso nuevo al agente dueño de la cuenta).
--   4. `trg_whatsapp_pago_validado`: en un pago que NACE validado ya no manda «pago confirmado» al cliente, porque
--      `trg_whatsapp_pago_aplicado` ya lo manda. Antes el cliente recibía 2 mensajes iguales (verificado: 2 ids de
--      envío distintos por abono). Los avisos al agente y al administrador no cambian.
-- Lo que registran el cajero o un agente sigue quedando pendiente, igual que antes.
-- Vuelta atrás: volver a crear las 3 funciones con la definición de 20261112220000 / 20261015050000 y borrar
-- seguros_cobro_se_valida_solo.

create or replace function public.seguros_cobro_se_valida_solo(p_cuenta_destino uuid)
returns boolean language sql stable security definer set search_path to 'public','pg_temp' as $$
  select p_cuenta_destino is not null and (
    ( public.mi_agente_efectivo() is not null
      and public.mi_agente_efectivo() = p_cuenta_destino
      and public.seguros_cuenta_es_del_admin(p_cuenta_destino) )
    or
    ( public.mi_rol() = 'admin'
      and public.mi_organizacion() = (select id from public.organizaciones where slug = 'nexus-pro') )
  )
$$;
revoke all on function public.seguros_cobro_se_valida_solo(uuid) from public, anon, authenticated;
grant execute on function public.seguros_cobro_se_valida_solo(uuid) to service_role;

CREATE OR REPLACE FUNCTION public.trg_abono_preparar_validacion()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_yo uuid;
  v_cuenta_destino uuid;
begin
  if new.metodo in ('Transferencia','Depósito') then
    v_yo := public.mi_agente_efectivo();
    begin
      v_cuenta_destino := nullif(current_setting('nexus.cobro_cuenta_destino', true), '')::uuid;
    exception when others then
      v_cuenta_destino := null;
    end;
    if public.seguros_cobro_se_valida_solo(v_cuenta_destino) then
      new.validacion_estado := 'validado';
      new.validado_at := now();
      new.validado_por_user_id := public.mi_usuario_id();
      new.validado_por_agente_id := coalesce(v_yo, v_cuenta_destino);
      new.validacion_nota := case
        when v_yo is not null and v_yo = v_cuenta_destino
          then 'Validado automáticamente: el pago entró a la cuenta del administrador y lo registró él mismo'
        else 'Validado automáticamente: lo registró el administrador' end;
    else
      new.validacion_estado := 'pendiente';
      new.validado_at := null;
      new.validado_por_user_id := null;
      new.validado_por_agente_id := null;
      new.validacion_nota := null;
    end if;
  else
    new.validacion_estado := 'no_requerida';
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.seguros_registrar_cobro_con_entrega(p_cliente_id uuid, p_monto numeric, p_metodo text, p_referencia text, p_agente_cobro text, p_banco text DEFAULT NULL::text, p_destino text DEFAULT 'facturas'::text, p_permitir_adelanto boolean DEFAULT false, p_idempotency_key text DEFAULT NULL::text, p_fecha timestamp with time zone DEFAULT now(), p_cuenta_destino_id uuid DEFAULT NULL::uuid, p_comprobante_url text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_result jsonb; v_abono record; v_entrega_id uuid;
  v_mi_agente uuid; v_auto_conf boolean; v_admin_auto boolean; v_actor text; v_cuenta_nom text; v_cli_nom text;
  v_cta4 text; v_comp text := nullif(btrim(coalesce(p_comprobante_url,'')),'');
BEGIN
  IF p_cuenta_destino_id IS NOT NULL THEN
    IF p_metodo NOT IN ('Transferencia','Depósito') THEN
      RAISE EXCEPTION 'La cuenta destino solo aplica a pagos por Transferencia o Depósito';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.agentes WHERE id = p_cuenta_destino_id AND coalesce(activo,true)=true) THEN
      RAISE EXCEPTION 'La cuenta destino no existe o está inactiva';
    END IF;
  END IF;
  IF p_metodo IN ('Transferencia','Depósito')
     AND NOT EXISTS (SELECT 1 FROM public.abonos WHERE idempotency_key = p_idempotency_key) THEN
    IF v_comp IS NULL AND public.mi_rol() IS DISTINCT FROM 'admin' THEN
      RAISE EXCEPTION 'Falta el comprobante: adjunte la foto de la transferencia o del depósito';
    END IF;
    IF v_comp IS NOT NULL AND p_cuenta_destino_id IS NOT NULL
       AND NOT public.seguros_cuenta_es_del_admin(p_cuenta_destino_id) THEN
      SELECT right(regexp_replace(coalesce(pc.ia_cuenta_destino,''),'\D','','g'),4) INTO v_cta4
        FROM public.pago_comprobantes pc
       WHERE pc.storage_ref = v_comp
       ORDER BY pc.created_at DESC LIMIT 1;
      IF length(coalesce(v_cta4,'')) = 4 AND EXISTS (
           SELECT 1 FROM public.mis_cuentas_bancarias m
            WHERE coalesce(m.activa,true)
              AND right(regexp_replace(coalesce(m.numero,''),'\D','','g'),4) = v_cta4) THEN
        RAISE EXCEPTION 'El comprobante dice que el dinero entró a la cuenta terminada en % del administrador. Elija esa cuenta de destino.', v_cta4;
      END IF;
    END IF;
  END IF;
  PERFORM set_config('nexus.cobro_cuenta_destino', coalesce(p_cuenta_destino_id::text,''), true);
  SELECT public.seguros_registrar_cobro(
    p_cliente_id, p_monto, p_metodo, p_referencia, p_agente_cobro,
    p_banco, p_destino, p_permitir_adelanto, p_idempotency_key, p_fecha
  ) INTO v_result;
  PERFORM set_config('nexus.cobro_cuenta_destino', '', true);
  IF coalesce((v_result->>'reintento')::boolean, false) THEN
    RETURN v_result;
  END IF;
  IF p_cuenta_destino_id IS NULL THEN
    RETURN v_result;
  END IF;
  SELECT * INTO v_abono FROM public.abonos WHERE id = (v_result->>'abono_id')::uuid;
  IF v_abono.id IS NULL THEN
    RAISE EXCEPTION 'No se pudo releer el abono recién creado';
  END IF;
  IF v_abono.metodo NOT IN ('Transferencia','Depósito') THEN
    RAISE EXCEPTION 'La cuenta destino solo aplica a pagos por Transferencia o Depósito';
  END IF;
  SELECT nom INTO v_cuenta_nom FROM public.agentes WHERE id = p_cuenta_destino_id;
  SELECT nom INTO v_cli_nom FROM public.clientes WHERE id = v_abono.cliente_id;
  v_mi_agente := public.mi_agente_efectivo();
  v_auto_conf := (v_mi_agente IS NOT NULL AND v_mi_agente = p_cuenta_destino_id
                  AND public.seguros_cuenta_es_del_admin(p_cuenta_destino_id));
  -- Lo registró el administrador a la cuenta de otro agente: se confirma abajo, en el mismo paso.
  v_admin_auto := (NOT v_auto_conf AND public.seguros_cobro_se_valida_solo(p_cuenta_destino_id)
                   AND v_abono.validacion_estado = 'validado');
  SELECT coalesce(us.nom,'admin') INTO v_actor
    FROM public.usuarios_sistema us JOIN public.profiles p ON p.usuario_sistema_id = us.id
   WHERE p.id = auth.uid();
  INSERT INTO public.entregas_admin(
    agente_id, monto, metodo, banco, referencia, nota, fecha,
    confirmado, confirmado_at, confirmado_por,
    depositado, depositado_at, depositado_banco,
    es_directo, cobro_id, cobrado_por, created_by, abono_id, comprobante_url
  ) VALUES (
    p_cuenta_destino_id, v_abono.monto, v_abono.metodo, v_abono.banco, v_abono.referencia,
    'Depósito de cliente ' || coalesce(v_cli_nom,'?') || ' a cuenta ' || coalesce(v_cuenta_nom,'?'),
    coalesce(v_abono.fecha, now()),
    v_auto_conf, CASE WHEN v_auto_conf THEN now() ELSE NULL END, CASE WHEN v_auto_conf THEN v_actor ELSE NULL END,
    true, now(), v_abono.banco,
    true, v_abono.cliente_id, NULLIF(v_abono.agente_cobro,'')::uuid, v_actor, v_abono.id, p_comprobante_url
  ) RETURNING id INTO v_entrega_id;
  INSERT INTO public.auditoria(usuario, rol, accion, detalle, modulo, entity_table, entity_id, cliente_id)
  VALUES (v_actor, public.mi_rol(), 'ENTREGA_REGISTRADA',
    'Directa · abono ' || v_abono.id || ' · cuenta ' || coalesce(v_cuenta_nom,'?') || ' · RD$ ' || v_abono.monto,
    'Seguros', 'entregas_admin', v_entrega_id::text, v_abono.cliente_id);
  IF v_admin_auto THEN
    UPDATE public.entregas_admin
       SET confirmado = true, confirmado_at = now(), confirmado_por = v_actor
     WHERE id = v_entrega_id AND anulado = false AND confirmado = false;
    INSERT INTO public.auditoria(usuario, rol, accion, detalle, modulo, entity_table, entity_id)
    VALUES (v_actor, public.mi_rol(), 'ENTREGA_CONFIRMADA',
      'Entrega ' || v_entrega_id || ' (confirmada sola: la registró el administrador)',
      'Seguros', 'entregas_admin', v_entrega_id::text);
  END IF;
  RETURN v_result || jsonb_build_object('entrega_id', v_entrega_id, 'entrega_auto_confirmada', (v_auto_conf OR v_admin_auto));
END;
$function$;

CREATE OR REPLACE FUNCTION public.trg_whatsapp_pago_validado()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  v_saldo numeric; v_periodo text; v_pagado_actual numeric; v_agente uuid;
  v_cliente_nom text; v_cliente_ref text; v_cliente_admin text; v_agente_nom text;
  v_validador_id uuid; v_validador_nom text; v_ciclo_cobrado numeric; v_ciclo_anterior numeric;
  v_admin record; v_es_insert boolean; v_debe_disparar boolean;
begin
  begin
    v_es_insert := (TG_OP = 'INSERT');
    if v_es_insert then
      v_debe_disparar := (new.validacion_estado = 'validado' and new.estado is distinct from 'Reversado' and coalesce(new.monto,0) > 0);
    else
      v_debe_disparar := (old.validacion_estado = 'pendiente' and new.validacion_estado = 'validado' and new.estado is distinct from 'Reversado' and coalesce(new.monto,0) > 0);
    end if;
    if v_debe_disparar then
      -- En un pago que nace validado, el aviso al cliente ya lo manda trg_whatsapp_pago_aplicado (evita el doble).
      if not v_es_insert then
        select greatest(0,coalesce(deuda_total,0)-coalesce(pagado,0))+greatest(0,coalesce(deuda_anterior,0)), coalesce(pagado,0)
          into v_saldo,v_pagado_actual from public.clientes where id=new.cliente_id;
        if new.tipo is distinct from 'deuda_anterior' then
          v_periodo := public.seguros_meses_cubiertos_por_abono(new.cliente_id,v_pagado_actual-new.monto,v_pagado_actual);
        else v_periodo := null; end if;
        perform public.whatsapp_notificar_evento('pago_aplicado',new.cliente_id,new.id,
          jsonb_build_object('monto',new.monto,'saldo_actual',coalesce(v_saldo,0),'periodo',v_periodo));
      end if;
      begin v_agente := nullif(new.agente_cobro,'')::uuid; exception when others then v_agente := null; end;
      if v_agente is not null then
        select nom into v_agente_nom from public.agentes where id=v_agente;
        select nom, nullif(btrim(coalesce(referencia,'')),'') into v_cliente_nom, v_cliente_ref from public.clientes where id=new.cliente_id;
        v_cliente_admin := coalesce(v_cliente_nom,'Cliente') || case when v_cliente_ref is not null then ' (ref.: ' || v_cliente_ref || ')' else '' end;
        v_validador_id := coalesce(new.validado_por_agente_id, v_agente);
        if v_validador_id is distinct from v_agente then select nom into v_validador_nom from public.agentes where id=v_validador_id;
        else v_validador_nom := v_agente_nom; end if;
        v_validador_nom := coalesce(v_validador_nom, v_agente_nom, 'Agente');
        declare v_now timestamp := (now() at time zone 'America/Santo_Domingo')::timestamp; v_periodo_ciclo text;
        begin
          if extract(day from v_now) >= 20 then v_periodo_ciclo := to_char(v_now, 'YYYY-MM');
          else v_periodo_ciclo := to_char(v_now - interval '1 month', 'YYYY-MM'); end if;
          select r.cobrado_validado, r.saldo_inicial into v_ciclo_cobrado, v_ciclo_anterior
          from public.seguros_resumen_ciclo_agente_core(v_agente, v_periodo_ciclo) r;
          perform public.whatsapp_notificar_pago_agente('pago_validado_agente_ciclo', v_agente, new.id,
            jsonb_build_object('monto', new.monto, 'cliente', coalesce(v_cliente_nom,'Cliente'),
              'acumulado_ciclo', coalesce(v_ciclo_cobrado,0), 'acumulado_anterior', coalesce(v_ciclo_anterior,0)));
          for v_admin in select a.id, a.nom from public.agentes a
             where lower(coalesce(a.cargo,''))='admin' and coalesce(a.activo,true) and a.id is distinct from v_agente
          loop
            perform public.whatsapp_notificar_pago_agente('pago_validado_admin_ciclo', v_admin.id, new.id,
              jsonb_build_object('agente_nombre', coalesce(v_validador_nom,'Agente'), 'monto', new.monto, 'cliente', v_cliente_admin,
                'acumulado_ciclo', coalesce(v_ciclo_cobrado,0), 'acumulado_anterior', coalesce(v_ciclo_anterior,0)));
          end loop;
        exception when others then
          raise warning 'trg_whatsapp_pago_validado: error calculando ciclo para agente %: %', v_agente, sqlerrm;
          declare v_acum numeric;
          begin
            v_acum := public.seguros_acumulado_validado_agente(v_agente);
            perform public.whatsapp_notificar_pago_agente('pago_validado_resumen', v_agente, new.id,
              jsonb_build_object('monto', new.monto, 'acumulado', coalesce(v_acum,0)));
          end;
        end;
      end if;
    end if;
  exception when others then
    raise warning 'trg_whatsapp_pago_validado fallo (abono % no se vio afectado): %',new.id,sqlerrm;
  end;
  return new;
end;
$function$;
