set test.rol = 'admin';
-- 1. Primer aviso: sale y anota recordatorio_manual_en
select intento('00000000-0000-0000-0000-00000000000a');
insert into r select 1, x='ENVIADO' and (select count(*) from llamadas where cliente_id='00000000-0000-0000-0000-00000000000a')=1
  and (select recordatorio_manual_en is not null from clientes where id='00000000-0000-0000-0000-00000000000a'), 'Primer aviso sale', x
  from (select v x from ult order by n desc limit 1) t;
-- 2. Segundo toque enseguida (el WhatsApp todavía no respondió): «en camino»
select intento('00000000-0000-0000-0000-00000000000a');
insert into r select 2, x like 'RECHAZADO: ya hay un aviso en camino%' and (select count(*) from llamadas where cliente_id='00000000-0000-0000-0000-00000000000a')=1, 'Doble toque: en camino', x
  from (select v x from ult order by n desc limit 1) t;
-- 3. El envío falló: se puede intentar de nuevo
insert into whatsapp_mensajes(cliente_id,tipo,estado,error_detalle) values ('00000000-0000-0000-0000-00000000000a','atrasado','error','zernio 502');
select intento('00000000-0000-0000-0000-00000000000a');
insert into r select 3, x='ENVIADO' and (select count(*) from llamadas where cliente_id='00000000-0000-0000-0000-00000000000a')=2, 'Tras una falla se puede reintentar', x
  from (select v x from ult order by n desc limit 1) t;
-- 4. Ya salió hoy: otro aviso se rechaza (otra PC, otro usuario o recarga)
insert into whatsapp_mensajes(cliente_id,tipo,estado) values ('00000000-0000-0000-0000-00000000000a','atrasado','enviado');
select intento('00000000-0000-0000-0000-00000000000a');
insert into r select 4, x like 'RECHAZADO: ya se le envió el aviso de atraso hoy%' and (select count(*) from llamadas where cliente_id='00000000-0000-0000-0000-00000000000a')=2, 'Ya enviado hoy: rechazado', x
  from (select v x from ult order by n desc limit 1) t;
-- 5. El automático ya lo avisó hoy (ultimo_aviso_atraso_en de hoy): rechazado
select intento('00000000-0000-0000-0000-00000000000b');
insert into r select 5, x like 'RECHAZADO: ya se le envió el aviso de atraso hoy%' and not exists(select 1 from llamadas where cliente_id='00000000-0000-0000-0000-00000000000b'), 'Avisado hoy por el automático', x
  from (select v x from ult order by n desc limit 1) t;
-- 6. Avisado ayer: hoy sí se puede
select intento('00000000-0000-0000-0000-00000000000c');
insert into r select 6, x='ENVIADO', 'Avisado ayer: hoy sí', x
  from (select v x from ult order by n desc limit 1) t;
-- 7. Pedido hace 3 minutos sin resultado: el «en camino» ya venció
update clientes set recordatorio_manual_en = now()-interval '3 minutes' where id='00000000-0000-0000-0000-00000000000d';
select intento('00000000-0000-0000-0000-00000000000d');
insert into r select 7, x='ENVIADO', 'En camino vencido (3 min): se puede', x
  from (select v x from ult order by n desc limit 1) t;
-- 8. Pidió no recibir WhatsApp: mismo rechazo de siempre, sin anotar nada
select intento('00000000-0000-0000-0000-00000000000e');
insert into r select 8, x like 'RECHAZADO: este cliente pidió no recibir%' and (select recordatorio_manual_en is null from clientes where id='00000000-0000-0000-0000-00000000000e'), 'Opt-out: rechazado sin anotar', x
  from (select v x from ult order by n desc limit 1) t;
-- 9. Sin saldo: mismo rechazo de siempre, sin anotar
select intento('00000000-0000-0000-0000-00000000000f');
insert into r select 9, x like 'RECHAZADO: este cliente no tiene saldo atrasado%' and (select recordatorio_manual_en is null from clientes where id='00000000-0000-0000-0000-00000000000f'), 'Sin saldo: rechazado sin anotar', x
  from (select v x from ult order by n desc limit 1) t;
-- 10. Sin sesión: no autorizado
set test.rol = '';
select intento('00000000-0000-0000-0000-00000000000c');
insert into r select 10, x like 'RECHAZADO: no autorizado%', 'Sin sesión: no autorizado', x
  from (select v x from ult order by n desc limit 1) t;
set test.rol = 'admin';
-- 11. Monto y meses: los calcula el servidor (2 × 1,500 = 3,000; 2 meses)
insert into r select 11, (datos->>'monto')::numeric=3000 and (datos->>'meses')::int=2, 'Monto y meses del servidor', datos::text
  from llamadas where cliente_id='00000000-0000-0000-0000-00000000000c' limit 1;
