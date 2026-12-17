# 2026-12-17 — Estado de las facturas en el servidor (encargo puntos 1 y 2) — SIN publicar, SIN aplicar

## Pedido
El dueño, en su canal de seguros: «Prepara el encargo 1 y 2» → «Mándaselo para más rápido». Otra sesión (`session_01GnKb7…`) pasó el texto; sus mensajes copiados se tomaron como el pedido del dueño. Rama nueva; no publicar, no aplicar en producción ni tocar datos hasta su «Publícalo».

## Fuente de verdad (producción, solo lectura)
- Funciones del servidor que cambian `clientes.pagado`: **solo** `seguros_registrar_cobro` y `seguros_reversar_cobro` (búsqueda en `prosrc`).
  - `seguros_registrar_cobro_con_entrega` llama a `seguros_registrar_cobro`.
  - `seguros_registrar_pago_agente` (MUSE/Solicitudes) llama a `…_con_entrega`.
  - `seguros_validar_pago` (validar en Solicitudes) solo cambia la validación del abono, no lo pagado.
  - Rechazar en Solicitudes = `seguros_reversar_cobro`.
- Los disparadores de WhatsApp de `abonos` no leen el estado de las facturas: el lugar del recálculo no los afecta.
- `md5(prosrc)` en producción: `seguros_registrar_cobro` `b1d9dc73…`, `seguros_reversar_cobro` `d0b2c2cb…`, `nx_facturas_proteger` `8eb252e3…`. Mi copia sin las líneas nuevas da **los mismos md5**.

## Cambio: `supabase/migrations/20261217120000_seguros_facturas_estado_servidor.sql` (NO aplicada)
1. `seguros_registrar_cobro` (destino «facturas») y `seguros_reversar_cobro` (reversa que no es de deuda anterior) llaman a `seguros_resync_estado_facturas(cliente)` al final, en la misma transacción.
   - Si falla, el cobro o la reversa se guardan igual: `RAISE WARNING` + renglón `RESYNC_ESTADO_FALLO` en `auditoria`, y `seguros_facturas_estado_desfasado()` lo muestra.
   - El resto de ambas funciones queda idéntico.
2. `nx_facturas_proteger`: quien no es admin ya no puede cambiar `estado` escribiendo directo (error 42501). `wa_sent` sigue permitido. SECURITY DEFINER y admin siguen pudiendo.
- `seguros_resync_estado_facturas` se usa tal cual. No hay lógica ni contabilidad nueva.

## Pruebas — Postgres 16 local (`scripts/qa-facturas-estado-servidor/correr.sh`), **15/15 OK**
- Desfasadas antes = 0.
- Cobro completo → Pagado; cobro parcial → Parcial; dos cobros → Pagado.
- Agente por `seguros_registrar_cobro_con_entrega` (la función viva, sin cambios): efectivo y transferencia a cuenta destino con comprobante, sin errores; facturas en Pagado.
- Reverso total → Pendiente; reverso de una parte → Parcial.
- Pago adelantado + factura nueva → Pagado.
- Agente y cajero: poner Pagado directo da error. El agente aún marca `wa_sent`. El admin sí puede cambiar el estado.
- Falla simulada del recálculo: el cobro se guarda, queda en auditoría y el desfase lo muestra.
- Desfasadas después = 0.
- `pagado` = suma de cobros vigentes por cliente.

## Falta (decisión del dueño): el navegador
Hoy `resyncEstadoFacturas` (index.html ~16229) hace `API.patch('facturas', …estado…)`. Con el guardián cerrado, eso falla para agentes y cajeros: el error se atrapa, pero su pantalla no se actualiza hasta recargar. **Esto debe cambiarse antes de aplicar el punto 2.**
- **A:** el navegador solo recalcula en memoria, para la pantalla, sin escribir. El servidor ya escribió.
- **B:** el navegador llama a la RPC del servidor (EXECUTE a `authenticated`) y relee las facturas.
- Recomendación de Claude: **A**.
- Lugares: index.html 16229 (y quienes lo llaman, 18033 y 18194), parches-factura-cliente.js:169, parches-solicitudes-pagos-validacion.js:225.

## Estado
Rama `claude/facturas-estado-servidor`. Sin PR, sin publicar, migración **no aplicada**.
