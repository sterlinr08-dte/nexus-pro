-- Definiciones VIVAS (pg_get_functiondef, 16-dic-2026), sin cambios.
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $function$
begin new.updated_at = now(); return new; end;
$function$;
CREATE OR REPLACE FUNCTION public.nx_escritura_directa_no_admin() RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public', 'pg_temp' AS $function$
  select current_user in ('authenticated', 'anon') and coalesce(public.mi_rol(), '') <> 'admin'
$function$;
CREATE OR REPLACE FUNCTION public.nx_facturas_proteger() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public', 'pg_temp' AS $function$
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
  return new;
end $function$;
CREATE OR REPLACE FUNCTION public.whatsapp_factura_cubierta(p_cliente_id uuid, p_factura_id uuid, p_periodo text, p_monto numeric) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  select coalesce((
    select coalesce(sum(coalesce(f.prima_base,0) + coalesce(f.prima_deps,0)), 0)
    from public.facturas f
    where f.cliente_id = p_cliente_id
      and f.estado is distinct from 'Anulada'
      and f.periodo <= p_periodo
      and f.id is distinct from p_factura_id
  ), 0) + coalesce(p_monto, 0)
  <= coalesce((select c.pagado from public.clientes c where c.id = p_cliente_id), 0) + 0.009;
$function$;
CREATE OR REPLACE FUNCTION public.trg_whatsapp_factura_generada() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions' AS $function$
declare
  v_monto numeric;
begin
  begin
    if new.estado is distinct from 'Anulada' then
      v_monto := coalesce(new.prima_base, 0) + coalesce(new.prima_deps, 0);
      if public.whatsapp_factura_cubierta(new.cliente_id, new.id, new.periodo, v_monto) then
        if public.whatsapp_automatizacion_activa('factura_generada') then
          insert into public.whatsapp_mensajes (cliente_id, tipo, referencia_id, plantilla_nombre, plantilla_variables, estado, error_detalle)
          values (new.cliente_id, 'factura_generada', new.id, null, null, 'omitido',
                  'No se envió: el cliente ya tiene este período pagado por adelantado (' || new.periodo || ')');
        end if;
      else
        perform public.whatsapp_notificar_evento(
          'factura_generada', new.cliente_id, new.id,
          jsonb_build_object('monto', v_monto, 'periodo', new.periodo)
        );
      end if;
    end if;
  exception when others then
    raise warning 'trg_whatsapp_factura_generada fallo (factura % no se vio afectada): %', new.id, sqlerrm;
  end;
  return new;
end;
$function$;
CREATE OR REPLACE FUNCTION public.siguiente_ncf(p_tipo text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_num integer;
BEGIN
  IF auth.role() IS DISTINCT FROM 'service_role' AND session_user <> 'postgres' THEN
    IF public.mi_rol() IS NULL OR public.mi_organizacion() IS DISTINCT FROM (SELECT id FROM public.organizaciones WHERE slug='nexus-pro') THEN
      RAISE EXCEPTION 'No autorizado: siguiente_ncf() es exclusiva de la organización nexus-pro' USING errcode='42501';
    END IF;
  END IF;
  IF p_tipo IS NULL OR p_tipo='SIN' THEN RETURN NULL; END IF;
  UPDATE public.secuencias_ncf SET ultimo_numero=coalesce(ultimo_numero,0)+1 WHERE tipo=p_tipo RETURNING ultimo_numero INTO v_num;
  IF v_num IS NULL THEN
    INSERT INTO public.secuencias_ncf(tipo,ultimo_numero) VALUES(p_tipo,1)
    ON CONFLICT(tipo) DO UPDATE SET ultimo_numero=public.secuencias_ncf.ultimo_numero+1
    RETURNING ultimo_numero INTO v_num;
  END IF;
  RETURN p_tipo || lpad(v_num::text,8,'0');
END;
$function$;
CREATE TRIGGER trg_facturas_updated BEFORE UPDATE ON public.facturas FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_nx_facturas_proteger BEFORE INSERT OR DELETE OR UPDATE ON public.facturas FOR EACH ROW EXECUTE FUNCTION nx_facturas_proteger();
CREATE TRIGGER trg_whatsapp_factura_generada AFTER INSERT ON public.facturas FOR EACH ROW EXECUTE FUNCTION trg_whatsapp_factura_generada();
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to service_role, authenticated;
