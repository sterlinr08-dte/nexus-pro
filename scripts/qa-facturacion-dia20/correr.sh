#!/usr/bin/env bash
# Pruebas de la facturación del día 20 (estado de la factura nueva). NUNCA contra producción: Postgres local.
# Uso: PGHOST=<socket o host> PGPORT=<puerto> PGUSER=postgres bash scripts/qa-facturacion-dia20/correr.sh
# Crea y borra la base local «nxt_dia20». 00_base = copia mínima del esquema; 01_vivas = funciones vivas del 16-dic-2026.
set -euo pipefail
cd "$(dirname "$0")"
P="psql -q -v ON_ERROR_STOP=1"
$P -d postgres -c "drop database if exists nxt_dia20" -c "create database nxt_dia20"
$P -d nxt_dia20 -f 00_base.sql -f 01_vivas.sql -f ../../supabase/migrations/20261216120000_seguros_resync_estado_facturas.sql
$P -d nxt_dia20 -f 02_pruebas.sql -f 03_pruebas.sql -c "select n, case when ok then 'OK' else 'FALLO' end as resultado, prueba, detalle from r order by n" \
   -c "do \$\$ begin if exists (select 1 from r where not ok) then raise exception 'HAY PRUEBAS QUE FALLAN'; end if; end \$\$"
$P -d postgres -c "drop database nxt_dia20"
