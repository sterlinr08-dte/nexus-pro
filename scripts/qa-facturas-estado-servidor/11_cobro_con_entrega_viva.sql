-- seguros_registrar_cobro_con_entrega tal como está en producción (pg_get_functiondef, 17-dic-2026). No se modifica.
CREATE OR REPLACE FUNCTION public.seguros_registrar_cobro_con_entrega(p_cliente_id uuid, p_monto numeric, p_metodo text, p_referencia text, p_agente_cobro text, p_banco text DEFAULT NULL::text, p_destino text DEFAULT 'facturas'::text, p_permitir_adelanto boolean DEFAULT false, p_idempotency_key text DEFAULT NULL::text, p_fecha timestamp with time zone DEFAULT now(), p_cuenta_destino_id uuid DEFAULT NULL::uuid, p_comprobante_url text DEFAULT NULL::text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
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
