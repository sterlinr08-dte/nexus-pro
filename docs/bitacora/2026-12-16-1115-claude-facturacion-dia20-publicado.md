# 2026-12-16 — Publicado: facturación del día 20 con estado real (opción 2)

- El dueño dijo «Publícalo, con la opción 2».
- **Opción 2:** si el recálculo falla, la factura se crea igual y queda 'Pendiente'. Un bloque `begin … exception … end` atrapa el error, como ya hace el aviso de WhatsApp, y `seguros_facturas_estado_desfasado()` lo muestra.
- **Prueba 19** (falla simulada del recálculo): la factura y el asiento se crean, y la función de desfase la lista. **19/19 OK** en Postgres local.
- **Antes de aplicar:** el `md5(prosrc)` de producción seguía siendo `5a5061f5…` y `026817fb…`, así que nadie había tocado las funciones.
- **Aplicado en Seguros (`tnwsgcxurfyuszxsewsn`), en 4 partes**, con el mismo contenido que `20261216120000_seguros_resync_estado_facturas.sql`:
  1. `seguros_resync_estado_facturas_1_funcion`
  2. `…_2a_auto`
  3. `…_2b_manual`
  4. `…_3_desfasado`
  - La parte 4 chocó la primera vez en `schema_migrations` (dos llamadas en el mismo segundo). Se revirtió sola y se aplicó de nuevo sola. Se verificó en el catálogo.
- **Verificado en producción después de aplicar:**
  - `crear_factura_auto_tx` y `seguros_generar_factura_manual` llaman al recálculo. Permisos iguales que antes: service_role y authenticated, respectivamente.
  - Las 2 funciones nuevas: EXECUTE solo postgres y service_role; anon y authenticated, no.
  - `seguros_facturas_estado_desfasado()` = **0**.
  - Facturas de 2026-12 = 0: ningún dato cambió.
- **Siguiente control:** después de la corrida del **20-dic, 6:05 a. m. hora de RD**, revisar:
  - `select * from seguros_facturas_estado_desfasado()` (debe dar 0);
  - que los 9 clientes de la lista hayan salido Pagado (la lista puede cambiar con pagos de estos días);
  - que en `whatsapp_mensajes` su aviso «factura_generada» esté como 'omitido'.
