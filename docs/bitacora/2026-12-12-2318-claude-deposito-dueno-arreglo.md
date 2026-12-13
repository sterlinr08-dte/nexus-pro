# Depósito a la cuenta del dueño en «Detalles de Cobro»: arreglo (Claude)

- **Sigue a:** `2026-12-12-2057-claude-deposito-dueno-diagnostico.md`.
- **Pedido del dueño:** «Es que ya eso está hecho, es optimizarlo correctamente». La solicitud de depósito ya existe; falta que la pantalla aplique la regla.
- **Rama:** `claude/deposito-cuenta-dueno`. **Sin publicar.**

## Cambios (solo `parches-seguros-base.js`)
- **Filtro de entregas del agente (antes en la línea 2298).** El agente ya no descarta los depósitos directos que **él cobró** a la cuenta de otro, por ejemplo la del dueño. Ahora se restan de su dinero en mano.
- **`calcularPorAgente`, depósitos sin confirmar.**
  - Si es transferencia o depósito con `validacion_estado='pendiente'`, ya no cuenta como cobrado ni como en mano.
  - Su entrega directa tampoco cuenta mientras esté pendiente.
  - Es el mismo criterio que `seguros_acumulado_validado_agente` / `seguros_entrega_directa_vigente_at`.
- **Campos nuevos `porConfirmar` y `porConfirmarAcum`.** El KPI «DINERO EN MANO REAL» muestra debajo «Por confirmar: RD$ X (depósitos que el administrador aún no valida)», solo si hay algo pendiente.
  - **Punto a confirmar con el dueño en la vista previa:** se dijo por voz.
  - Se apaga con `window.NX_DC_POR_CONFIRMAR = false`.
- **Sin cambios** en la base, en las RPC ni en los datos.

## Pruebas
- `node --check` sin errores.
- La pantalla abre en la app local de pruebas, sin errores de página.
- Se reprodujo la fórmula nueva en SQL de solo lectura con los datos reales. Coincide al peso con el servidor:

| Agente | Pantalla nueva | Servidor (`seguros_acumulado_validado_agente`) | Pantalla antes |
|---|---:|---:|---:|
| Robinson | 480,190 | 480,190 | 1,386,190 |
| Esterlin | 2,503,610 | 2,503,610 | — |

## Pendiente o fuera de alcance
- El ciclo de un depósito confirmado se sigue tomando por la fecha del cobro y no por la de confirmación. Solo afecta en qué ciclo cae el depósito, no el acumulado. Se deja como está.
- El panel del formulario de cobro sigue diciendo «Bajo custodia de X» al registrar. Podría agregarse «por confirmar»; no se tocó.
- Las salidas de custodia del administrador (`seguros_salidas_custodia`) no entran en esta pantalla. Hoy no cambian el resultado de los agentes.
