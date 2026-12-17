-- 17-dic-2026 · Estado de las facturas: lo recalcula el servidor al cobrar y al reversar, y nadie que no sea admin lo
-- cambia escribiendo directo en la base. Encargo del dueño (puntos 1 y 2), pasado por otra sesión a pedido suyo.
--
-- 1. seguros_registrar_cobro y seguros_reversar_cobro: idénticas a la definición viva (pg_get_functiondef, 17-dic-2026)
--    + llamada a seguros_resync_estado_facturas(cliente) al final, en la misma transacción. Son las ÚNICAS funciones
--    del servidor que cambian clientes.pagado: seguros_registrar_cobro_con_entrega y seguros_registrar_pago_agente
--    llaman a seguros_registrar_cobro, y seguros_validar_pago (Solicitudes) no cambia lo pagado.
--    Como en la facturación del día 20 (opción 2 del dueño): si el recálculo falla, el cobro o la reversa se guardan
--    igual, queda un renglón 'RESYNC_ESTADO_FALLO' en auditoria y seguros_facturas_estado_desfasado() lo muestra.
-- 2. nx_facturas_proteger: idéntica a la viva + un usuario que no es admin (anon/authenticated sin rol admin) ya no puede
--    cambiar facturas.estado escribiendo directo. Las funciones SECURITY DEFINER y el admin siguen pudiendo.
-- seguros_resync_estado_facturas se usa tal como está (migración 20261216120000). No hay lógica ni contabilidad nueva.

-- 1a ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.seguros_registrar_cobro(p_cliente_id uuid, p_monto numeric, p_metodo text, p_referencia text, p_agente_cobro text, p_banco text DEFAULT NULL::text, p_destino text DEFAULT 'facturas'::text, p_permitir_adelanto boolean DEFAULT false, p_idempotency_key text DEFAULT NULL::text, p_fecha timestamp with time zone DEFAULT now())
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_cli public.clientes%ROWTYPE;
  v_abono public.abonos%ROWTYPE;
  v_asiento_id uuid;
  v_pendiente numeric;
  v_nuevo_pagado numeric;
  v_nueva_deuda_anterior numeric;
  v_cuenta_dr_cod text;
  v_cuenta_dr_nom text;
  v_ref_asiento text;
  v_adelanto numeric := 0;
BEGIN
  IF public.mi_rol() IS NULL THEN RAISE EXCEPTION 'No autorizado'; END IF;
  IF public.mi_organizacion() IS DISTINCT FROM (SELECT id FROM public.organizaciones WHERE slug='nexus-pro') THEN
    RAISE EXCEPTION 'No autorizado: este módulo es exclusivo de la organización de seguros';
  END IF;
  IF p_idempotency_key IS NULL OR btrim(p_idempotency_key) = '' THEN RAISE EXCEPTION 'idempotency_key es obligatorio'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_idempotency_key, 0));
  SELECT * INTO v_abono FROM public.abonos WHERE idempotency_key = p_idempotency_key;
  IF FOUND THEN
    RETURN jsonb_build_object('ok', true,'reintento', true,'abono_id', v_abono.id,'cliente_id', v_abono.cliente_id,'monto', v_abono.monto);
  END IF;
  IF p_monto IS NULL OR p_monto <= 0 THEN RAISE EXCEPTION 'Monto inválido: debe ser mayor que 0'; END IF;
  IF p_metodo NOT IN ('Efectivo','Transferencia','Depósito','Tarjeta','Cheque') THEN RAISE EXCEPTION 'Método de pago no permitido: %', p_metodo; END IF;
  IF p_referencia IS NULL OR btrim(p_referencia) = '' THEN RAISE EXCEPTION 'Referencia obligatoria'; END IF;
  IF p_agente_cobro IS NULL OR btrim(p_agente_cobro) = '' THEN RAISE EXCEPTION 'Agente de cobro obligatorio'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.agentes a WHERE a.id::text = p_agente_cobro AND coalesce(a.activo,true)=true) THEN RAISE EXCEPTION 'Agente de cobro inválido o inactivo'; END IF;
  IF p_metodo IN ('Transferencia','Depósito') AND (p_banco IS NULL OR btrim(p_banco)='') THEN RAISE EXCEPTION 'Banco obligatorio para transferencia/depósito'; END IF;
  IF p_destino NOT IN ('facturas','deuda_anterior') THEN RAISE EXCEPTION 'Destino de pago inválido'; END IF;
  SELECT * INTO v_cli FROM public.clientes WHERE id=p_cliente_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Cliente no encontrado'; END IF;
  IF p_destino='facturas' THEN
    v_pendiente := greatest(coalesce(v_cli.deuda_total,0)-coalesce(v_cli.pagado,0),0);
    IF p_monto > v_pendiente + 0.01 AND NOT p_permitir_adelanto THEN RAISE EXCEPTION 'El monto (%) excede lo pendiente (%); requiere autorización de adelanto', p_monto, v_pendiente; END IF;
    v_adelanto := greatest(p_monto-v_pendiente,0);
    v_nuevo_pagado := coalesce(v_cli.pagado,0)+p_monto;
    UPDATE public.clientes SET pagado=v_nuevo_pagado WHERE id=p_cliente_id;
  ELSE
    v_nueva_deuda_anterior := coalesce(v_cli.deuda_anterior,0)-p_monto;
    IF coalesce(v_cli.deuda_anterior,0) <= 0 THEN RAISE EXCEPTION 'El cliente no tiene deuda anterior'; END IF;
    IF v_nueva_deuda_anterior < -0.01 THEN RAISE EXCEPTION 'El monto (%) excede la deuda anterior (%)', p_monto, coalesce(v_cli.deuda_anterior,0); END IF;
    v_nueva_deuda_anterior := greatest(v_nueva_deuda_anterior,0);
    UPDATE public.clientes SET deuda_anterior=v_nueva_deuda_anterior WHERE id=p_cliente_id;
  END IF;
  INSERT INTO public.abonos(cliente_id,monto,metodo,referencia,fecha,agente_cobro,banco,nota,tipo,created_by_user_id,idempotency_key)
  VALUES (p_cliente_id,p_monto,p_metodo,btrim(p_referencia),p_fecha,p_agente_cobro,NULLIF(btrim(coalesce(p_banco,'')),''),CASE WHEN p_destino='deuda_anterior' THEN 'Pago a DEUDA ANTES DEL SISTEMA' ELSE NULL END,CASE WHEN p_destino='deuda_anterior' THEN 'deuda_anterior' ELSE NULL END,public.mi_usuario_id()::text,p_idempotency_key)
  RETURNING * INTO v_abono;
  IF p_metodo='Cheque' THEN v_cuenta_dr_cod:='1102'; v_cuenta_dr_nom:='Cheques en tránsito';
  ELSIF p_metodo IN ('Transferencia','Depósito') THEN v_cuenta_dr_cod:='1103'; v_cuenta_dr_nom:='Depósitos bancarios';
  ELSE v_cuenta_dr_cod:='1101'; v_cuenta_dr_nom:='Efectivo'; END IF;
  v_ref_asiento := 'AST-COB-' || coalesce(nullif(right(replace(coalesce(v_cli.numero_poliza,''),'POL-',''),4),''),'0000');
  INSERT INTO public.asientos(fecha,referencia,descripcion,cuenta_dr_cod,cuenta_dr_nom,monto_dr,cuenta_cr_cod,cuenta_cr_nom,monto_cr,cliente_id,abono_id,tipo_origen,origen_id,idempotency_key)
  VALUES (p_fecha,v_ref_asiento,CASE WHEN p_destino='deuda_anterior' THEN 'Cobro deuda anterior '||p_metodo||' — '||coalesce(v_cli.nom,'')||' ['||coalesce(v_cli.numero_poliza,'—')||']' ELSE 'Cobro '||p_metodo||' — '||coalesce(v_cli.nom,'')||' ['||coalesce(v_cli.numero_poliza,'—')||'] Plan '||coalesce(v_cli.plan,'') END,v_cuenta_dr_cod,v_cuenta_dr_nom,p_monto,'1201','Cuentas por cobrar — Clientes',p_monto,p_cliente_id,v_abono.id,'cobro',v_abono.id,'asiento:'||p_idempotency_key)
  RETURNING id INTO v_asiento_id;
  -- 17-dic-2026: el estado de las facturas lo recalcula el servidor (antes solo el navegador). Si falla, el cobro se
  -- guarda igual y queda anotado en auditoria; seguros_facturas_estado_desfasado() lo muestra.
  IF p_destino='facturas' THEN
    BEGIN
      PERFORM public.seguros_resync_estado_facturas(p_cliente_id);
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'seguros_resync_estado_facturas fallo al cobrar (cliente %, abono % se guarda igual): %', p_cliente_id, v_abono.id, SQLERRM;
      BEGIN
        INSERT INTO public.auditoria(ts,usuario,rol,accion,detalle,modulo,entity_table,entity_id,result,error_message,origen,cliente_id)
        VALUES (now()::text,public.mi_usuario_id()::text,public.mi_rol(),'RESYNC_ESTADO_FALLO','El cobro se guardó; el estado de las facturas no se pudo recalcular','Cobros','abonos',v_abono.id::text,'ERROR',SQLERRM,'seguros_registrar_cobro',p_cliente_id);
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END;
  END IF;
  RETURN jsonb_build_object('ok',true,'reintento',false,'abono_id',v_abono.id,'asiento_id',v_asiento_id,'cliente_id',p_cliente_id,'destino',p_destino,'monto',p_monto,'nuevo_pagado',CASE WHEN p_destino='facturas' THEN v_nuevo_pagado ELSE coalesce(v_cli.pagado,0) END,'nueva_deuda_anterior',CASE WHEN p_destino='deuda_anterior' THEN v_nueva_deuda_anterior ELSE coalesce(v_cli.deuda_anterior,0) END,'adelanto',v_adelanto);
END;
$function$;

-- 1b ────────────────────────────────────────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.seguros_reversar_cobro(p_abono_id uuid, p_motivo text, p_idempotency_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_rol text;
  v_abono public.abonos%ROWTYPE;
  v_cli public.clientes%ROWTYPE;
  v_asiento_id uuid;
  v_cuenta_cr_cod text;
  v_cuenta_cr_nom text;
  v_nuevo_pagado numeric;
  v_nueva_deuda_anterior numeric;
  v_agente_afectado uuid;
  v_saldo_antes numeric;
  v_saldo_despues numeric;
  v_afectados jsonb := '[]'::jsonb;
BEGIN
  v_rol := public.mi_rol();
  IF v_rol IS NULL OR v_rol <> 'admin' THEN
    RAISE EXCEPTION 'No autorizado: la reversa de un cobro requiere rol admin';
  END IF;
  IF public.mi_organizacion() IS DISTINCT FROM (SELECT id FROM public.organizaciones WHERE slug='nexus-pro') THEN
    RAISE EXCEPTION 'No autorizado: este módulo es exclusivo de la organización de seguros';
  END IF;
  IF p_idempotency_key IS NULL OR btrim(p_idempotency_key)='' THEN RAISE EXCEPTION 'idempotency_key es obligatorio'; END IF;
  IF p_motivo IS NULL OR btrim(p_motivo)='' THEN RAISE EXCEPTION 'Motivo de reversa obligatorio'; END IF;
  SELECT * INTO v_abono FROM public.abonos WHERE id=p_abono_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Cobro no encontrado'; END IF;
  IF v_abono.estado='Reversado' THEN
    IF v_abono.reversa_idempotency_key=p_idempotency_key THEN
      RETURN jsonb_build_object('ok',true,'reintento',true,'abono_id',v_abono.id,'estado','Reversado');
    END IF;
    RAISE EXCEPTION 'Este cobro ya fue reversado';
  END IF;
  SELECT * INTO v_cli FROM public.clientes WHERE id=v_abono.cliente_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Cliente del cobro no encontrado'; END IF;
  v_agente_afectado := NULLIF(v_abono.agente_cobro,'')::uuid;
  PERFORM public.transferencias_lock_agentes(v_agente_afectado);
  IF v_agente_afectado IS NOT NULL THEN
    v_saldo_antes := public.transferencias_saldo_disponible_agente(v_agente_afectado);
  END IF;
  IF coalesce(v_abono.tipo,'')='deuda_anterior' THEN
    v_nueva_deuda_anterior := coalesce(v_cli.deuda_anterior,0)+coalesce(v_abono.monto,0);
    UPDATE public.clientes SET deuda_anterior=v_nueva_deuda_anterior WHERE id=v_cli.id;
    v_nuevo_pagado := coalesce(v_cli.pagado,0);
  ELSE
    v_nuevo_pagado := coalesce(v_cli.pagado,0)-coalesce(v_abono.monto,0);
    IF v_nuevo_pagado < -0.01 THEN RAISE EXCEPTION 'Reversa inválida: pagado del cliente quedaría negativo'; END IF;
    v_nuevo_pagado := greatest(v_nuevo_pagado,0);
    UPDATE public.clientes SET pagado=v_nuevo_pagado WHERE id=v_cli.id;
    v_nueva_deuda_anterior := coalesce(v_cli.deuda_anterior,0);
  END IF;
  IF v_abono.metodo='Cheque' THEN
    v_cuenta_cr_cod:='1102'; v_cuenta_cr_nom:='Cheques en tránsito';
  ELSIF v_abono.metodo IN ('Transferencia','Depósito') THEN
    v_cuenta_cr_cod:='1103'; v_cuenta_cr_nom:='Depósitos bancarios';
  ELSE
    v_cuenta_cr_cod:='1101'; v_cuenta_cr_nom:='Efectivo';
  END IF;
  INSERT INTO public.asientos(fecha,referencia,descripcion,cuenta_dr_cod,cuenta_dr_nom,monto_dr,cuenta_cr_cod,cuenta_cr_nom,monto_cr,cliente_id,abono_id,tipo_origen,origen_id,idempotency_key)
  VALUES (now(),'AST-COB-REV','Reversa cobro — '||coalesce(v_cli.nom,'')||' · Motivo: '||btrim(p_motivo),'1201','Cuentas por cobrar — Clientes',v_abono.monto,v_cuenta_cr_cod,v_cuenta_cr_nom,v_abono.monto,v_cli.id,v_abono.id,'reversa_cobro',v_abono.id,'asiento-reversa:'||p_idempotency_key)
  RETURNING id INTO v_asiento_id;
  UPDATE public.abonos SET estado='Reversado',reversado_at=now(),reversado_por=public.mi_usuario_id()::text,motivo_reversa=btrim(p_motivo),reversa_idempotency_key=p_idempotency_key,updated_at=now(),updated_by_user_id=public.mi_usuario_id()::text WHERE id=v_abono.id;
  IF v_agente_afectado IS NOT NULL THEN
    v_saldo_despues := public.transferencias_saldo_disponible_agente(v_agente_afectado);
    v_afectados := jsonb_build_array(jsonb_build_object(
      'agente_id', v_agente_afectado,
      'saldo_antes', v_saldo_antes,
      'saldo_despues', v_saldo_despues,
      'genero_deficit', (v_saldo_despues < 0),
      'deuda_despues', greatest(0, -v_saldo_despues)
    ));
  END IF;
  INSERT INTO public.auditoria(ts,usuario,rol,accion,detalle,modulo,entity_table,entity_id,old_data,new_data,result,origen,cliente_id)
  VALUES (now()::text,public.mi_usuario_id()::text,v_rol,'COBRO_REVERSADO','Reversa atómica de cobro · Motivo: '||btrim(p_motivo),'Cobros','abonos',v_abono.id::text,row_to_json(v_abono)::text,jsonb_build_object('estado','Reversado','asiento_reversa_id',v_asiento_id,'nuevo_pagado',v_nuevo_pagado,'nueva_deuda_anterior',v_nueva_deuda_anterior,'agentes_afectados',v_afectados)::text,'OK','seguros_reversar_cobro',v_cli.id);
  -- 17-dic-2026: el estado de las facturas lo recalcula el servidor (antes solo el navegador). Si falla, la reversa se
  -- guarda igual y queda anotada en auditoria; seguros_facturas_estado_desfasado() lo muestra.
  IF coalesce(v_abono.tipo,'')<>'deuda_anterior' THEN
    BEGIN
      PERFORM public.seguros_resync_estado_facturas(v_cli.id);
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'seguros_resync_estado_facturas fallo al reversar (cliente %, abono % se reversa igual): %', v_cli.id, v_abono.id, SQLERRM;
      BEGIN
        INSERT INTO public.auditoria(ts,usuario,rol,accion,detalle,modulo,entity_table,entity_id,result,error_message,origen,cliente_id)
        VALUES (now()::text,public.mi_usuario_id()::text,v_rol,'RESYNC_ESTADO_FALLO','La reversa se guardó; el estado de las facturas no se pudo recalcular','Cobros','abonos',v_abono.id::text,'ERROR',SQLERRM,'seguros_reversar_cobro',v_cli.id);
      EXCEPTION WHEN OTHERS THEN NULL;
      END;
    END;
  END IF;
  RETURN jsonb_build_object('ok',true,'reintento',false,'abono_id',v_abono.id,'estado','Reversado','asiento_reversa_id',v_asiento_id,'nuevo_pagado',v_nuevo_pagado,'nueva_deuda_anterior',v_nueva_deuda_anterior);
END;
$function$;

-- 2 ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.nx_facturas_proteger()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  if not public.nx_escritura_directa_no_admin() then return coalesce(new, old); end if;
  if tg_op in ('INSERT', 'DELETE') then
    raise exception 'No autorizado: las facturas se crean o eliminan solo desde el sistema' using errcode = '42501';
  end if;
  if old.estado = 'Anulada' or new.estado = 'Anulada'
     or new.estado not in ('Pendiente', 'Parcial', 'Pagado')
     or (to_jsonb(new) - array['estado','wa_sent','updated_at','updated_by_name','updated_by_user_id'])
        is distinct from (to_jsonb(old) - array['estado','wa_sent','updated_at','updated_by_name','updated_by_user_id']) then
    raise exception 'No autorizado: solo un administrador puede modificar esta factura' using errcode = '42501';
  end if;
  -- 17-dic-2026: el estado (Pendiente/Parcial/Pagado) ya no se cambia escribiendo directo si no se es admin; lo calcula
  -- el servidor (seguros_resync_estado_facturas) al facturar, cobrar y reversar.
  if new.estado is distinct from old.estado then
    raise exception 'No autorizado: el estado de la factura lo calcula el sistema al cobrar' using errcode = '42501';
  end if;
  return new;
end $function$;
