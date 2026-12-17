-- NEXUS PRO · Un solo aviso de atraso por cliente y por día (hora de RD), también en el servidor.
-- Dueño, 17-dic-2026 («Mándale los dos»): el botón «Enviar aviso» de «Avisos» ya no repetía el aviso en la misma pantalla,
-- pero desde otra PC, otro usuario o una recarga rápida se podía mandar dos veces. Ahora lo impide la base.
--
-- Aplicar SOLO con el «Publícalo» del dueño, y ANTES de publicar la pantalla. Partes (una llamada cada una, nunca en paralelo):
--   1) la columna nueva;  2) la función.
--
-- Qué cambia en whatsapp_recordatorio_manual (el cuerpo de cálculo es el mismo de producción, md5 ddf10ca6… al 17-dic):
--   · bloquea la fila del cliente (FOR UPDATE): dos toques al mismo tiempo se atienden uno detrás del otro;
--   · rechaza si el cliente YA recibió hoy (hora de RD) un aviso de atraso: whatsapp_mensajes tipo 'atrasado' con estado
--     'enviado' de hoy, o clientes.ultimo_aviso_atraso_en de hoy (lo pone también el envío automático);
--   · rechaza si hay un aviso «en camino»: el envío se pidió hace menos de 2 minutos y todavía no llegó su resultado
--     a whatsapp_mensajes (el WhatsApp sale unos segundos después, por pg_net);
--   · anota clientes.recordatorio_manual_en = now() justo antes de pedir el envío.
--   Si el envío anterior FALLÓ (estado 'error'), no hay bloqueo: se puede intentar de nuevo.
-- Afecta igual al botón «Enviar recordatorio ahora» del Buzón (usa esta misma función): después de un aviso exitoso, ese
-- día ya no deja mandar otro al mismo cliente, y muestra el motivo.

-- ── Parte 1 ──
alter table public.clientes add column if not exists recordatorio_manual_en timestamptz;
comment on column public.clientes.recordatorio_manual_en is
  'Cuándo se pidió el último aviso de atraso manual (whatsapp_recordatorio_manual). Sirve para no mandar dos avisos a la vez; el aviso que de verdad salió lo dice ultimo_aviso_atraso_en.';

-- ── Parte 2 ──
create or replace function public.whatsapp_recordatorio_manual(p_cliente_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $function$
declare
  v_org uuid; v_hoy_key text; v_mes int; v_anio int; v_credito numeric; v_tot numeric; v_pay numeric; v_saldo numeric;
  v_saldo_total numeric := 0; v_meses_atrasados int := 0; v_primera_atrasada_id uuid; v_factura record; v_pagado numeric;
  v_optout timestamptz; v_periodos_atrasados text[] := '{}'::text[];
  v_ultimo timestamptz; v_manual timestamptz; v_hoy_rd date := (now() at time zone 'America/Santo_Domingo')::date;
begin
  if mi_rol() is null then raise exception 'no autorizado'; end if;
  select id into v_org from public.organizaciones where slug='nexus-pro';
  if mi_organizacion() <> v_org then raise exception 'no autorizado'; end if;

  -- FOR UPDATE: un segundo pedido para el mismo cliente espera a que termine el primero y ya ve su anotación.
  select pagado, whatsapp_optout_en, ultimo_aviso_atraso_en, recordatorio_manual_en
    into v_pagado, v_optout, v_ultimo, v_manual
    from public.clientes where id=p_cliente_id for update;
  if not found then raise exception 'cliente no encontrado'; end if;
  if v_optout is not null then
    raise exception 'este cliente pidió no recibir mensajes de WhatsApp (%). Quítale la marca desde el Buzón si te autorizó de nuevo.', to_char(v_optout,'DD/MM/YYYY');
  end if;

  -- Un aviso de atraso por día (hora de RD).
  if (v_ultimo is not null and (v_ultimo at time zone 'America/Santo_Domingo')::date = v_hoy_rd)
     or exists (select 1 from public.whatsapp_mensajes m
                 where m.cliente_id=p_cliente_id and m.tipo='atrasado' and m.estado='enviado'
                   and (m.created_at at time zone 'America/Santo_Domingo')::date = v_hoy_rd) then
    raise exception 'ya se le envió el aviso de atraso hoy a este cliente';
  end if;
  -- Aviso en camino: se pidió hace menos de 2 minutos y su resultado todavía no está en whatsapp_mensajes.
  if v_manual is not null and v_manual > now() - interval '2 minutes'
     and not exists (select 1 from public.whatsapp_mensajes m
                      where m.cliente_id=p_cliente_id and m.tipo='atrasado' and m.created_at >= v_manual) then
    raise exception 'ya hay un aviso en camino para este cliente; espere un momento';
  end if;

  if extract(day from now()) < 20 then
    v_mes := extract(month from now())::int - 1; v_anio := extract(year from now())::int;
    if v_mes < 1 then v_mes := 12; v_anio := v_anio - 1; end if;
  else
    v_mes := extract(month from now())::int; v_anio := extract(year from now())::int;
  end if;
  v_hoy_key := v_anio::text || '-' || lpad(v_mes::text,2,'0');
  v_credito := coalesce(v_pagado,0);
  for v_factura in select f.id,f.periodo,f.prima_base,f.prima_deps from public.facturas f
                    where f.cliente_id=p_cliente_id and f.estado is distinct from 'Anulada' order by f.periodo asc loop
    v_tot := coalesce(v_factura.prima_base,0)+coalesce(v_factura.prima_deps,0);
    v_pay := least(v_credito,v_tot); v_saldo := greatest(0,v_tot-v_pay); v_credito := v_credito-v_pay;
    if v_factura.periodo <= v_hoy_key and v_saldo > 0.009 then
      v_saldo_total := v_saldo_total+v_saldo; v_meses_atrasados := v_meses_atrasados+1;
      v_periodos_atrasados := array_append(v_periodos_atrasados,v_factura.periodo);
      if v_primera_atrasada_id is null then v_primera_atrasada_id := v_factura.id; end if;
    end if;
  end loop;
  if v_saldo_total <= 0.009 then raise exception 'este cliente no tiene saldo atrasado'; end if;

  update public.clientes set recordatorio_manual_en = now() where id=p_cliente_id;
  perform public.whatsapp_notificar_atraso_v2_base(p_cliente_id,v_primera_atrasada_id,
    jsonb_build_object('monto',v_saldo_total,'meses',v_meses_atrasados,'periodos',to_jsonb(v_periodos_atrasados)));
  return jsonb_build_object('ok',true,'monto',v_saldo_total,'meses',v_meses_atrasados,'periodos',to_jsonb(v_periodos_atrasados));
end;
$function$;
-- Permisos: create or replace conserva los de hoy (authenticated y service_role). Verificar después en el catálogo.
