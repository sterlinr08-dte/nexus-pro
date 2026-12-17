#!/usr/bin/env bash
# Pruebas del estado de facturas en el servidor (cobro / reversa / guardián). NUNCA contra producción: Postgres local.
# Uso: PGHOST=<socket o host> PGPORT=<puerto> PGUSER=postgres bash scripts/qa-facturas-estado-servidor/correr.sh
set -euo pipefail
cd "$(dirname "$0")"
B=../qa-facturacion-dia20
P="psql -q -v ON_ERROR_STOP=1"
$P -d postgres -c "drop database if exists nxt_cobros" -c "create database nxt_cobros"
$P -d nxt_cobros -f $B/00_base.sql -f $B/01_vivas.sql -f ../../supabase/migrations/20261216120000_seguros_resync_estado_facturas.sql \
   -f 10_extra.sql -f ../../supabase/migrations/20261217120000_seguros_facturas_estado_servidor.sql -f 11_cobro_con_entrega_viva.sql
$P -d nxt_cobros -f 20_pruebas.sql -c "select n, case when ok then 'OK' else 'FALLO' end as resultado, prueba, detalle from r order by n" \
   -c "do \$\$ begin if exists (select 1 from r where not ok) then raise exception 'HAY PRUEBAS QUE FALLAN'; end if; end \$\$"
$P -d postgres -c "drop database nxt_cobros"
