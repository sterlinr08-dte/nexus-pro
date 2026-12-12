# Cuentas por cobrar de Seguros: comprobación registro por registro (Claude)

Pedido del dueño (vía la sesión de revisión): comprobar las dos causas fila por fila, preparar la lista de cambios y el respaldo **sin aplicar**, y parar si algo no coincide. **No se cambió ningún dato.** Punto de partida: 1,398 asientos, 6,827,248 a cada lado, cuenta 1201 en −78,410 (igual hoy).

## Resultado: algo no coincide → me detengo (paso 4)

### Causa A — facturas de junio asentadas en RD$ 1,790 (confirmada)
- 41 facturas automáticas de 2026-06 (`crear_factura_auto_tx`, 20-jun) se asentaron en RD$ 1,790. La factura tiene su prima real y **no hay registro en `auditoria`** de cambio de precio para ellas: el asiento salió mal desde el inicio.
- 37 están **Pagadas**: diferencia RD$ 110,270.
- 4 están **Anuladas**: diferencia RD$ 10,840. 3 de ellas tienen asiento de anulación, probablemente por la prima completa, así que se reversó más de lo asentado. Falta comprobar esas 4 una por una.
- Las 17 «FACTURA_PRECIO_CORREGIDO» de la auditoría son ajustes chicos de ±500 a ±2,500 en mayo–julio (más uno en septiembre y uno en octubre). Explican lo poco que queda de A en otros meses, no los 1,790.

### Causa B — cobros de más en mayo–junio (solo explicada en parte; aparece algo nuevo)
Se emparejó cada asiento de cobro viejo con su abono (mismo cliente, fecha y monto). 220 de 252 emparejan exacto. De los otros:

| Hallazgo | Monto |
|---|---:|
| Cobros borrados **sin** asiento de reversa: Esterlin Espinal 12,200 + 2,500; Stacy Espinal 5,000; Luz María Vargas López 7 × 4,500 (la auditoría registra 6 borrados); Ana Rosa Peña Gómez 4,500 | 55,700 |
| **Nuevo:** dos asientos «Cobro Transferencia» de RD$ 25,000 del 25-may (Geu Josué Peña Pichardo y Ana Rosa Peña Gómez) **sin ningún cobro ni rastro en la auditoría** | 50,000 |
| Mercedes Ortiz Fernández: asiento 5,500 y cobro 4,500 | 1,000 |
| Cobros **sin** asiento: Rafaelina Estévez Tejada 4,000 (20-jun, «depósito de mayo que se había perdido») y Ana Luisa Gómez García 6,500 (30-jun, «registrado manualmente tras auditoría») | −10,500 |
| Pares del mismo dinero con otro nombre de cliente: Robinson ↔ (cliente borrado) 13,200; Hiriberto ↔ Heriberto Genao; Yensi Ramírez ↔ Divina Rivas; Nova Ramírez ↔ Javier Díaz | 0 |
| Borrados que sí tienen reversa: Donis, Valerio, Kelvin ×2, Nova, Jensen (21,900); y Elia Pimentel (6,500, reversa ligada) | 0 |
| **Suma comprobada** | **96,200** de 100,700 |

- Quedan **RD$ 4,500 sin explicar**.
- Los **RD$ 50,000** no estaban en el diagnóstico: no se sabe si fueron pagos reales cobrados por otra vía, pruebas o un error. **Eso lo tiene que aclarar el dueño** antes de cualquier corrección.

## Lo que falta para seguir (no hecho)
1. El dueño dice qué fueron los dos RD$ 25,000 del 25-may.
2. Ubicar los 4,500 restantes y comprobar una por una las 4 facturas anuladas de la causa A.
3. Con eso, preparar la lista exacta de asientos de corrección y el respaldo, para la revisión.
