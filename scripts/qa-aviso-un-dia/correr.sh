#!/usr/bin/env bash
# Pruebas del candado «un aviso de atraso por día» (whatsapp_recordatorio_manual). NUNCA contra producción: Postgres local.
# Uso: PGHOST=<socket o host> PGPORT=<puerto> PGUSER=postgres bash scripts/qa-aviso-un-dia/correr.sh
set -euo pipefail
cd "$(dirname "$0")"
P="psql -q -v ON_ERROR_STOP=1"
$P -d postgres -c "drop database if exists nxt_aviso" -c "create database nxt_aviso"
$P -d nxt_aviso -f 00_base.sql -f ../../supabase/migrations/20261217170000_whatsapp_recordatorio_manual_un_aviso_por_dia.sql
$P -d nxt_aviso -f 20_pruebas.sql -c "select n, case when ok then 'OK' else 'FALLO' end as resultado, prueba, detalle from r order by n" \
   -c "do \$\$ begin if exists (select 1 from r where not ok) or (select count(*) from r) < 11 then raise exception 'HAY PRUEBAS QUE FALLAN'; end if; end \$\$"
# Dos toques AL MISMO TIEMPO (dos sesiones): uno espera al otro por el FOR UPDATE y ve «en camino».
$P -d nxt_aviso -c "update clientes set recordatorio_manual_en=null, ultimo_aviso_atraso_en=null where id='00000000-0000-0000-0000-00000000000c'; delete from whatsapp_mensajes where cliente_id='00000000-0000-0000-0000-00000000000c'; delete from llamadas where cliente_id='00000000-0000-0000-0000-00000000000c';"
( psql -q -d nxt_aviso -Atc "set test.rol='admin'; begin; select intento('00000000-0000-0000-0000-00000000000c'); select pg_sleep(1.5); commit;" > /tmp/nxt_s1.txt ) &
sleep 0.4
psql -q -d nxt_aviso -Atc "set test.rol='admin'; select intento('00000000-0000-0000-0000-00000000000c');" > /tmp/nxt_s2.txt
wait
echo "sesión 1: $(tr '\n' ' ' </tmp/nxt_s1.txt)"; echo "sesión 2: $(tr '\n' ' ' </tmp/nxt_s2.txt)"
n=$(psql -q -d nxt_aviso -Atc "select count(*) from llamadas where cliente_id='00000000-0000-0000-0000-00000000000c'")
echo "pedidos de envío con dos toques a la vez: $n (debe ser 1)"; [ "$n" = "1" ] || { echo FALLO; exit 1; }
$P -d postgres -c "drop database nxt_aviso"
echo "TODO OK"
