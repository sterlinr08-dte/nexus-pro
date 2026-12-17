# 17-dic-2026 13:30 RD — Publicado #626: «Avisos» compacto y «Enviar aviso» con un aviso por día

El dueño dijo «Publícalo». Orden: base primero, pantalla después.

## Antes de aplicar (revisión del asesor, todo en solo lectura)
- `authenticated` tiene SELECT en `whatsapp_mensajes` (con RLS y la política `whatsapp_mensajes_lectura`), así que la pantalla puede leer el resultado.
- Estados de `whatsapp_mensajes` en producción: tipo `atrasado`: enviado 607, error 878, sin_configurar 6; en todos los tipos solo existen esos 3 estados. Aun así, la pantalla solo toma como final `enviado`, `error` y `sin_configurar`; cualquier otro estado lo sigue esperando.
- md5 de `whatsapp_recordatorio_manual` justo antes de aplicar: `ddf10ca6bc404c2138367ac0ccee3803`, sin cambios.
- **Arreglo de último momento (commit `7a7ff599`):** si la lectura previa de `whatsapp_mensajes` falla, no se envía («No se envió · Sin conexión. Intente de nuevo»). Así un aviso viejo nunca se confunde con el nuevo. Probado: 0 envíos en ese caso.

## Base (apply_migration, una parte por llamada)
1. `whatsapp_recordatorio_manual_un_aviso_por_dia_1_columna`: existe `clientes.recordatorio_manual_en timestamptz`. ✔
2. `whatsapp_recordatorio_manual_un_aviso_por_dia_2_funcion`: nueva definición, md5 `052dc3aaede57dafb0fa7c31b833bdc8`, `security definer`, con el candado del día, el de «en camino» y `for update`. ✔
   - ACL sin cambios: `{postgres=X, authenticated=X, service_role=X}`.

## Pantalla
- PR #626, squash `5c3e527b`.
- Antes de unir: `origin/main` estaba incluido en la rama; `av.cjs` (0 escrituras), `pc2.cjs` (cobro de 1 POST) y `pc.cjs` a 390 px pasaron sobre esa misma punta.

## Para volver atrás (rollback de la función)
Definición anterior (md5 `ddf10ca6…`), tal como estaba en producción:
```sql
CREATE OR REPLACE FUNCTION public.whatsapp_recordatorio_manual(p_cliente_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions'
AS $function$ declare v_org uuid; v_hoy_key text; v_mes int; v_anio int; v_credito numeric; v_tot numeric; v_pay numeric; v_saldo numeric; v_saldo_total numeric := 0; v_meses_atrasados int := 0; v_primera_atrasada_id uuid; v_factura record; v_pagado numeric; v_optout timestamptz; v_periodos_atrasados text[] := '{}'::text[]; begin if mi_rol() is null then raise exception 'no autorizado'; end if; select id into v_org from public.organizaciones where slug='nexus-pro'; if mi_organizacion() <> v_org then raise exception 'no autorizado'; end if; select pagado,whatsapp_optout_en into v_pagado,v_optout from public.clientes where id=p_cliente_id; if not found then raise exception 'cliente no encontrado'; end if; if v_optout is not null then raise exception 'este cliente pidió no recibir mensajes de WhatsApp (%). Quítale la marca desde el Buzón si te autorizó de nuevo.',to_char(v_optout,'DD/MM/YYYY'); end if; if extract(day from now()) < 20 then v_mes := extract(month from now())::int - 1; v_anio := extract(year from now())::int; if v_mes < 1 then v_mes := 12; v_anio := v_anio - 1; end if; else v_mes := extract(month from now())::int; v_anio := extract(year from now())::int; end if; v_hoy_key := v_anio::text || '-' || lpad(v_mes::text,2,'0'); v_credito := coalesce(v_pagado,0); for v_factura in select f.id,f.periodo,f.prima_base,f.prima_deps from public.facturas f where f.cliente_id=p_cliente_id and f.estado is distinct from 'Anulada' order by f.periodo asc loop v_tot := coalesce(v_factura.prima_base,0)+coalesce(v_factura.prima_deps,0); v_pay := least(v_credito,v_tot); v_saldo := greatest(0,v_tot-v_pay); v_credito := v_credito-v_pay; if v_factura.periodo <= v_hoy_key and v_saldo > 0.009 then v_saldo_total := v_saldo_total+v_saldo; v_meses_atrasados := v_meses_atrasados+1; v_periodos_atrasados := array_append(v_periodos_atrasados,v_factura.periodo); if v_primera_atrasada_id is null then v_primera_atrasada_id := v_factura.id; end if; end if; end loop; if v_saldo_total <= 0.009 then raise exception 'este cliente no tiene saldo atrasado'; end if; perform public.whatsapp_notificar_atraso_v2_base(p_cliente_id,v_primera_atrasada_id,jsonb_build_object('monto',v_saldo_total,'meses',v_meses_atrasados,'periodos',to_jsonb(v_periodos_atrasados))); return jsonb_build_object('ok',true,'monto',v_saldo_total,'meses',v_meses_atrasados,'periodos',to_jsonb(v_periodos_atrasados)); end; $function$;
```
La columna `recordatorio_manual_en` puede quedarse: la función vieja no la usa.

## Pendiente / avisos al dueño
- **Todavía no se hizo ningún envío real** desde «Avisos». El primero en producción es la primera prueba completa: que el dueño elija el cliente. Después se revisa la fila de `whatsapp_mensajes` y `ultimo_aviso_atraso_en` de ese cliente, para confirmar que la pantalla dijo la verdad.
- **Buzón:** «Enviar recordatorio ahora» quedó con el candado desde que se aplicó la parte 2.
- **En el celular,** el botón «Enviar aviso» es solo el ícono de WhatsApp. Pide confirmar antes de mandar.
- **Revisión de la otra sesión:** no vio los commits `9c2c3a3f` (resultado real + candado) ni `7a7ff599`.
