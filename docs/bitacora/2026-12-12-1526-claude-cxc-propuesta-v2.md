# Cuentas por cobrar de Seguros: propuesta v2, endurecida (Claude) — NO APLICADA

Corrige y completa `2026-12-12-1521-claude-cxc-propuesta.md` (no se edita esa entrada). El SQL `docs/propuestas/2026-12-12-ajuste-cxc-seguros.sql` se reescribió. **Ningún dato cambió.**

## Correcciones a la entrada anterior
- **Fecha de los asientos:** no hay candado de período en `asientos` (solo dos triggers: baja y bloqueo de borrado), y los ciclos de agentes van por `abonos`. Lo que sí importa es que el **Estado de resultados agrupa por la `fecha` del asiento** (`rPYG`, `index.html` ~18925). Por eso hay dos opciones y **las decide el dueño**:
  - **HOY:** los ~130,610 de ingresos de junio caen en el Estado de resultados de diciembre.
  - **MES_ORIGINAL:** las facturas se fechan el 20-jun y los cobros en su fecha original. Corrige mayo y junio.
- **«7 facturas cuyo precio se corrigió después»:** no está demostrado. Esto es lo que hay en la auditoría y en los cobros:
  - Solo Evelin Taveras (3,500→2,000) y Yoquelk Fernández aparecen en `FACTURA_PRECIO_CORREGIDO`. El cambio registrado de Yoquelk (4,000→3,500) no coincide con los 2,500 del libro.
  - Gilberta Abreu, Ada Ortiz, Oscar Rosario, Belkis Flores y Juan Frankelis Polanco (8,000 él solo) no tienen rastro.
  - Los cobros respaldan la prima vigente en Ada (6,500), Oscar (4,000), Belkis (4,000), Juan Frankelis (12,000) y Yoquelk (3,500). En Gilberta (pagó 4,500, prima 5,000) y en Evelin (pagó 3,500, prima 2,000) no queda claro.
  - Por eso van en un **grupo aparte (G2)** que el dueño puede excluir.
- **Mercedes Ortiz:** no hay rastro de si el pago real fue 4,500 o 5,500. Se toma el cobro vigente (4,500). Grupo aparte (G4).
- **Luz María Vargas:** sobran 8 asientos y la auditoría solo registra 6 borrados. **2 no tienen rastro.**

## Grupos (el dueño puede incluir o excluir cada uno)
| Grupo | Qué es | Asientos | Monto bruto | ¿Dentro del permiso? |
|---|---|---:|---:|---|
| G1 | Facturas de junio en 1,790, pagadas | 37 | 110,270 | Sí: facturas registradas por menos |
| G1b | 4 anuladas de junio: 3 sobre-reversadas (+2,710 c/u) y Mascimina sin anulación (−1,790) | 4 | 9,920 | En parte: Mascimina es de más |
| G2 | 7 facturas de junio con precio distinto sin rastro claro (neto +14,000) | 7 | 17,000 | En parte: Evelin es de más |
| G3 | Cobros de may–jun borrados sin reversa | 12 | 60,200 | Sí |
| G4 | Mercedes Ortiz | 1 | 1,000 | Sí |
| G5 | 2 cobros que nunca tuvieron asiento (Rafaelina, Ana Luisa) | 2 | 10,500 | **No** (son de menos, no de más) |
| Todos | | 63 | 208,890 | |

Con todos los grupos, 1201 queda en **102,900** y el Balance cuadra en 2,862,342 (ver la entrada anterior).

## El SQL ahora
- Una sola transacción (`do $$`) con `v_modo` (HOY / MES_ORIGINAL) y `v_grupos`.
- **Pre-chequeos:** aborta si ya existe un `ajuste_cxc_20261212`, si la base no está en 1,398 / 6,827,248 / 1201 = −78,410, si falta algún asiento de la foto o si algún cobro de G5 ya tiene asiento.
- **Respaldo en la misma transacción:** guarda las filas vivas de los 64 asientos, las 48 facturas y los 3 cobros afectados en `auditoria.old_data` (acción `AJUSTE_CXC_20261212`), como se hizo en `SANEAMIENTO_AST_BAJA`. Así no queda ningún dato de clientes en el repo.
- **Clave de repetición por fila** (`aju-cxc-20261212-fac-<NCF>` / `-cob-<asiento>` / `-abo-<cobro>`). El índice único `asientos_idempotency_key_uq` existe, así que un reintento no duplica nada.
- **Post-chequeos:** débitos = créditos. Con todos los grupos debe dar 63 asientos, 208,890 y 1201 = 102,900; si no, revierte todo.
- **Fechas a medianoche**, como las existentes.
- Verificado contra la tabla:
  - el CHECK `asientos_partida_balanceada_chk` (montos > 0 y dr = cr) se cumple;
  - ninguna clave `aju-cxc-20261212-*` está en uso;
  - los 2 cobros de G5 existen y no tienen asiento.
- `seguros_reversar_cobro` no busca el asiento original por `abono_id`, así que las filas de G5 no la afectan.
- **No se ejecutó.**

## Siguen fuera de este permiso
- A Geu Josué Peña Pichardo y Ana Rosa Peña Gómez **les falta el cobro de 25,000 en el sistema** (pagos reales, según el dueño). Su cuenta de cliente puede mostrar deuda de más.
- −9,300 de facturas de otros meses.
- La cifra de 226,010 de la revisión: `seguros_diagnostico_financiero` (que excluye cobros de deuda anterior) daría 152,600 como «primas − cobros», no 147,600. Sigue sin aclararse.
