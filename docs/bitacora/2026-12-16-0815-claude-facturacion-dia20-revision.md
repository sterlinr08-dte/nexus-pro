# 2026-12-16 — Facturación del día 20: revisión y precisiones (corrige y completa `…-claude-facturacion-dia20-estado.md`)

Revisión hecha antes de dar por terminado; todo lo de producción fue solo lectura.

- **Otros caminos que crean facturas:** en producción, solo `crear_factura_auto_tx` y `seguros_generar_factura_manual` hacen `insert into facturas`. En el front, `genFacturas`/`autoGenerar` (`index.html`) y «Facturar cliente» (`parches-factura-cliente.js`) llaman a la RPC manual y toman `r.factura` sin suponer 'Pendiente'.
  - Nota: si el resync cambia una factura **vieja** del mismo cliente, la pantalla la ve hasta el próximo refresco. «Facturar cliente» ya llama a `resyncEstadoFacturas` al final.
- **Hora real del día 20:** `cron.job` `auto-facturacion-diaria` = `5 10 * * *` (UTC), con reintentos a las 10:20 y 10:35 UTC. Es decir, **6:05 a. m. hora de RD del 20-dic**. La migración tiene que estar aplicada antes de esa hora.
- **Antes de aplicar:** volver a comprobar que `md5(prosrc)` en producción sigue siendo `5a5061f5a61ad6c8859c88a6e711f601` (`crear_factura_auto_tx`) y `026817fb8273e2c15e8b43f6d97fcec9` (`seguros_generar_factura_manual`). Si cambió, otra sesión las tocó: parar y rehacer la migración desde la versión viva.
- **«3 facturas sin cliente» (antes era un cálculo, ahora comprobado):** son 3 facturas 'Pagado' cuyo cliente ya no existe (ROBINSON 2026-01 y 2026-05, stacy espinal 2026-05). `seguros_facturas_estado_desfasado()` no las ve, porque no hay `pagado` con qué calcular. No afectan.
- **Facturas con período vacío:** 0. El orden `nulls last` no cambia nada frente al front.
- **«Hoy da 0»** se midió con una consulta equivalente; la función todavía no existe en producción.
- **Prueba 18 nueva:** factura manual hecha por un **agente** con crédito → Pagado. Total **18/18 OK**.
- **Decisión pendiente del dueño:** hoy, si el resync fallara, la factura de ese cliente **no se crea** (todo va en la misma transacción). La otra opción es crearla igual (con el resync blindado como el aviso de WhatsApp) y que la función de desfase lo detecte. Recomendación de Claude: la segunda, porque el estado es caché. No se cambió sin su decisión.
- Postgres local apagado y borrado (`/var/lib/postgresql/nxtest`).
