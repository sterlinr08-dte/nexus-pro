# Revisión de las pruebas que fallan en NEXUS PRO (sin cambiar nada)

**Pedido:** el dueño dijo «Si» a «¿Quiere que revise esas fallas de «Cobros» y le diga cuáles son de verdad, sin cambiar nada?».
**Resultado:** ninguna falla encontrada es de dinero. Las mismas fallas salían en `main` antes del PR #634.

| Prueba | Fallas | Causa |
|---|---|---|
| `qa-cobros` | 24 | Mira la lista vieja, que «Cobrar» (`parches-por-cobrar.js`) reemplazó. Con `nx_por_cobrar_off='1'` quedan 12, todas de diseño viejo |
| `qa-salidas-custodia` | 2 | Espera montos sin decimales |
| `qa-registrar-pago` | 3 | 2 esperan la referencia «Efectivo» y ahora dice qué cuota paga; 1 es altura: 1,464 px contra 1,450 |
| `qa-iphone` | 1 | Se corta a la mitad porque la fila de dependientes cambió: **lo que sigue no se está probando** |
| `qa-clientes-ficha` | 1 | El ajuste automático al abrir (`reconciliarDeudasClientes`, `reconciliarPagosClientes`) escribe en el simulador. Es a propósito y solo sube |

**Base de producción (solo lectura):** 119 clientes, 0 diferencias entre `deuda_total`/`pagado` y sus facturas y pagos. El último ajuste automático fue el 20-oct-2026.

**Pantalla «Cobrar»:** no tenía prueba guardada. Se probó en el simulador con un script temporal: 20 PASS, 0 FAIL (admin y agente a 390; admin a 1280): monto completo y de un mes, agente que recibe, doble toque = un solo pago con su candado. Solo Efectivo; **no** se probó transferencia, depósito ni cobro anticipado. Los dos primeros intentos fallaron por errores del script, no de la pantalla.

**Sin cambios** en código, base ni producción. **Pendiente (espera OK):** poner al día esas 5 pruebas y guardar una para «Cobrar».
