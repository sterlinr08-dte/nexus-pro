# Cuentas por cobrar de Seguros: lista de correcciones propuesta (Claude) — NO APLICADA

Sigue a `2026-12-12-1434-claude-cxc-comprobacion.md`. El dueño respondió que los dos asientos de RD$ 25,000 del 25-may (Geu Josué Peña Pichardo y Ana Rosa Peña Gómez) fueron **pagos reales**: esos asientos se quedan como están. **No se cambió ningún dato.** Lectura de partida (19:20 UTC): 1,398 asientos, 6,827,248 a cada lado, 1201 = −78,410.

## Comprobación cerrada
- **Los 4,500 que faltaban:** Luz María Vargas López no tiene 7 asientos de cobro de 4,500 en junio, sino **9**, y un solo cobro vigente (05-jun). Sobran 8 asientos (36,000). Con eso la causa B cuadra al peso: 60,200 de cobros borrados sin reversa + 50,000 pagos reales sin cobro en el sistema + 1,000 de Mercedes − 10,500 de cobros sin asiento = 100,700 ✓.
- **4 facturas anuladas de junio:** Mascimina Díaz Sánchez (B0200000437) tiene el asiento de 1,790 y **ninguna** anulación, así que sobran 1,790. Lorenzo Jorge (0424), Juan Minaya (0491) y Teófilo Cepeda (0498) se asentaron en 1,790 y se anularon por 4,500: cada una quedó en −2,710.
- **Junio completo:** 48 facturas con diferencia entre libro y prima vigente, total **130,610**. Son las 41 de 1,790 y otras 7 cuyo precio se corrigió después sin ajustar el asiento.

## Propuesta: 63 asientos nuevos, nada se edita ni se borra
SQL en `docs/propuestas/2026-12-12-ajuste-cxc-seguros.sql` (tipo_origen `ajuste_cxc_20261212`, fecha de hoy para no mover ciclos cerrados).

| Grupo | Asientos | Débito / Crédito | Monto |
|---|---:|---|---:|
| Facturas de junio asentadas por menos | 46 | 1201 / 4101 | 133,900 |
| Facturas de junio asentadas de más (Mascimina 1,790; Evelin Taveras 1,500) | 2 | 4101 / 1201 | 3,290 |
| Reversa de cobros sin cobro vigente (Esterlin 12,200 y 2,500; Stacy 5,000; Luz María 8 × 4,500; Ana Rosa 4,500) | 12 | 1201 / 1101 o 1103 | 60,200 |
| Mercedes Ortiz: asiento 5,500, cobro real 4,500 | 1 | 1201 / 1101 | 1,000 |
| Cobros que nunca tuvieron asiento (Rafaelina 4,000; Ana Luisa 6,500) | 2 | 1103 / 1201 | 10,500 |
| **Total** | **63** | | **208,890** a cada lado |

## Cómo quedaría (calculado, no aplicado)
| Cuenta | Hoy | Después |
|---|---:|---:|
| 1101 Efectivo | 157,642 | 139,442 |
| 1103 Depósitos | 2,652,500 | 2,620,000 |
| 1201 Cuentas por cobrar | −78,410 | **102,900** |
| Activos | 2,731,732 | 2,862,342 |
| 4101 Ingresos | 2,982,490 | 3,113,100 |
| Utilidad = Pasivos + Patrimonio | 2,731,732 | 2,862,342 ✓ |
| Débitos = Créditos | 6,827,248 | 7,036,138 |

- 1201 queda **positiva**. Lo que todavía la separa de «primas − cobros» (143,600) son dos cosas: los 50,000 de pagos reales que **no tienen su cobro registrado** en el sistema, y −9,300 de facturas de otros meses (mayo −10,800, julio 1,000, sept 3,000, oct −2,500). Las dos quedan fuera de este permiso.
- **Pendiente del dueño, fuera de este permiso:** si los dos 25,000 fueron reales, a Geu Josué y Ana Rosa les falta el cobro en el sistema y su cuenta puede verse con deuda de más. Registrar esos cobros toca la cuenta del cliente; hace falta un permiso aparte.

## Respaldo y forma de deshacer
- Respaldo completo, leído a las 19:20 UTC: los 51 asientos de factura, las 48 facturas, los 13 asientos de cobro y los 3 cobros afectados. Se guarda **fuera del repo** porque trae datos de clientes: `respaldo-cxc-2026-12-12.json` en el scratchpad de la sesión. Si se aprueba, conviene guardarlo en la base antes de aplicar.
- Los originales no se tocan. Para deshacer se inserta el asiento contrario de cada uno de los 63 (el trigger `seguros_bloquear_delete_asiento` impide borrar).
- No toca facturas, cobros, deuda de clientes ni la custodia de los agentes. Solo cambia la contabilidad.

## Siguiente paso
La sesión de revisión comprueba la lista y el SQL, y el dueño autoriza aplicarlo.
