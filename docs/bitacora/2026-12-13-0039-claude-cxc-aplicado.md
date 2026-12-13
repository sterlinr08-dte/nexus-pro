# Ajuste de cuentas por cobrar de Seguros: APLICADO (Claude)

- **Autorización:** el dueño lo escribió en este chat el 13-dic-2026: «Aplica la corrección de cuentas por cobrar, solo los grupos comprobados (G1, G1b, G3 y G5), con la fecha original de cada movimiento, no con fecha de hoy».
- **Script:** `docs/propuestas/2026-12-13-ajuste-cxc-seguros-aplicado.sql`, con `v_modo='MES_ORIGINAL'` y `v_grupos` = G1, G1b, G3, G5. Se aplicó en una sola transacción (`do $$`).
- **Chequeos dentro de la transacción:** la base seguía igual a la foto; la huella de las 55 filas coincidió (`4d9e9d60…`); 55 filas, RD$ 190,890, 1201 = 87,900; 1,453 asientos y 7,018,138 a cada lado.

## Resultado (leído después)
| | Antes | Después |
|---|---:|---:|
| Asientos | 1,398 | 1,453 |
| Debe = Haber | 6,827,248 | 7,018,138 |
| 1201 Cuentas por cobrar | −78,410 | **87,900** |
| 1101 Efectivo | 157,642 | 140,442 |
| 1103 Depósitos bancarios | 2,652,500 | 2,620,000 |
| 4101 Ingresos por primas | 2,982,490 | 3,099,100 |
| Activos = Pasivos + Patrimonio | 2,731,732 | **2,848,342** ✓ |

- **Fechas de los ajustes:**
  - mayo 2026: 3 asientos (RD$ 19,700, cobros borrados sin reversa);
  - junio 2026: 52 asientos (RD$ 171,190).
- **Respaldo:** fila de `auditoria` `ab5cc985-5683-4d83-930c-f46317212ec6`, acción `AJUSTE_CXC_20261212`. `old_data` tiene 72,369 caracteres con los asientos, facturas y cobros afectados tal como estaban.
  - El `update` que llenaba usuario/ts no encontró la fila: el trigger `trg_auditoria_metadata` ya pone el usuario. La fecha queda en `created_at`.
- **Deshacer:** insertar el asiento contrario de cada fila con `tipo_origen='ajuste_cxc_20261212'`. Los DELETE están bloqueados.

## No se tocó
- G2 (7 facturas con precio dudoso, neto +14,000).
- G4 (Mercedes Ortiz, 1,000).
- Los dos asientos de RD$ 25,000 del 25 de mayo: son pagos reales, pero **no tienen su cobro registrado** en la cuenta de Geu Josué Peña Pichardo y Ana Rosa Peña Gómez. Pendiente aparte.
- Facturas de otros meses (−9,300).
