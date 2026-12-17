# 2026-12-17 — Estado de facturas: navegador opción A (sigue `…-claude-facturas-estado-servidor.md`) — SIN publicar

- El dueño eligió **«Opción A»**, escrito en su canal de seguros y pasado por la otra sesión.
- `index.html` `resyncEstadoFacturas`: ya **no hace `API.patch('facturas', …)`**. Solo pone `f.estado` en memoria para la pantalla, con la misma regla que el servidor. El estado lo guarda el servidor al facturar, cobrar y reversar.
- Quienes la llaman (index.html 18033 y 18194, `parches-factura-cliente.js:169`, `parches-solicitudes-pagos-validacion.js:225`) no cambian: siguen llamándola y ahora solo actualiza la pantalla.
- Ya no queda ningún `API.patch('facturas'…)` en el front.
- Prueba en el navegador con el servidor simulado (`scripts/qa-facturas-estado-servidor/navegador-sin-escritura.cjs`), cliente con 2 facturas:
  - pagado = total → Pagado, Pagado;
  - pagado = 0 → Pendiente, Pendiente;
  - media prima → Parcial, Pendiente.
  - **0 escrituras** hacia `facturas` y sin errores de página.
- Las pruebas de la base siguen 15/15 (la migración no cambió).
- **Orden al publicar:** primero el front (este cambio) y después la migración. Así ningún agente queda con una pantalla que intenta escribir y falla.
