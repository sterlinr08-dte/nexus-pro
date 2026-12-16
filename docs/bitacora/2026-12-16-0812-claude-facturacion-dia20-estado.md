# 2026-12-16 — Facturación del día 20: la factura nueva nace con su estado real (SIN publicar, SIN aplicar)

## Pedido del dueño
- `crear_factura_auto_tx` insertaba siempre 'Pendiente'.
- Los cobros solo suben `clientes.pagado` (los abonos no llevan `factura_id`), y el estado solo lo recalculaba el front (`resyncEstadoFacturas`, `index.html`) al cobrar.
- Si el cliente pagó antes del 20, su factura nueva quedaba 'Pendiente' aunque estuviera cubierta. Pasó con 9 facturas, corregidas a mano el 14-dic.
- Rama nueva desde `main`. No publicar, no aplicar nada a producción, no cambiar datos.

## Fuente de verdad (leída en producción, solo lectura)
- `pg_get_functiondef` de `crear_factura_auto_tx` (invoker; EXECUTE solo para service_role), `seguros_generar_factura_manual` (definer; EXECUTE para authenticated), `whatsapp_detectar_atrasados`, `whatsapp_factura_cubierta`, `trg_whatsapp_factura_generada`, `nx_facturas_proteger` y `siguiente_ncf`.
- Ninguna de las dos funciones de facturación estaba en `supabase/migrations`.
- Disparadores de `facturas`: `set_updated_at`, `nx_facturas_proteger` y `trg_whatsapp_factura_generada` (solo AFTER INSERT). **Ningún disparador envía WhatsApp al cambiar el estado.**
- Regla del front (`_saldoFacturasCliente` / `resyncEstadoFacturas`): reparto de `pagado` por período ascendente con base `prima_base+prima_deps`. Saldo ≤ 0.009 → Pagado; saldo < total−0.009 → Parcial; si no → Pendiente.

## Cambio: `supabase/migrations/20261216120000_seguros_resync_estado_facturas.sql` (NO aplicada)
1. `public.seguros_resync_estado_facturas(p_cliente_id uuid) returns integer` (SECURITY DEFINER): la misma regla. Solo hace UPDATE del estado donde no coincide y devuelve cuántas cambió. No toca dinero, `pagado`, `deuda_total` ni asientos. Desempate: `periodo, created_at, id`. EXECUTE solo para service_role (revocado a public, anon y authenticated).
2. `crear_factura_auto_tx` y `seguros_generar_factura_manual` quedan **idénticas a la versión viva**. Comprobado: `md5(prosrc)` de producción = md5 de la copia sin las líneas nuevas: `5a5061f5…` y `026817fb…`. Se agrega `perform seguros_resync_estado_facturas(cliente)` después del insert y del update de `deuda_total`.
   - La automática devuelve además `'estado'`.
   - La manual relee la factura para que su respuesta traiga el estado real.
   - `CREATE OR REPLACE` conserva los permisos actuales.
3. `public.seguros_facturas_estado_desfasado()`: solo lectura; lista las facturas no anuladas cuyo estado no coincide. EXECUTE solo para service_role.
- No se tocaron la Edge `auto-facturacion`, `trg_whatsapp_factura_generada` ni los asientos.

## Pruebas — Postgres 16 local (nunca producción)
Se usó una copia mínima del esquema con las columnas reales y las funciones vivas (`scripts/qa-facturacion-dia20/`, `correr.sh`): **17/17 OK**.
- Crédito igual a la prima → **Pagado**.
- Crédito parcial → **Parcial**.
- Sin crédito → **Pendiente**.
- Factura vieja sin pagar + crédito: la vieja pasa a Pagado y la nueva queda **Pendiente**.
- WhatsApp: el cubierto queda **omitido**; los que deben, normal (pendiente de envío).
- Correr dos veces el mismo día: 1 factura, la 2.ª llamada devuelve `ok:false`, sin NCF ni asiento extra.
- La respuesta de la automática trae el estado.
- `pagado` sin cambio; `deuda_total` sube solo por la prima; 1 asiento por factura, por la prima.
- Manual con crédito → Pagado, y su respuesta trae Pagado.
- Manual repetida con la misma llave → reintento, sin duplicar.
- Aviso de la manual cubierta: omitido.
- Desfasadas después de facturar = 0.
- Detecta una factura mal marcada, la corrige (1 cambio) sin tocar dinero ni asientos; la 2.ª corrida cambia 0.
- anon y authenticated no pueden llamar las funciones nuevas; service_role sí.
- **Contraprueba:** con la función vieja, el caso «crédito igual» queda **Pendiente**. La prueba detecta el error.

## Producción (solo lectura)
- Hoy, con la misma regla: **0 facturas desfasadas** de 684 con cliente.
- Hay 3 facturas no anuladas cuyo cliente no existe; la función no las lista.
- **Ensayo en seco del 20-dic:** 94 clientes facturan el día 20; **9 saldrían Pagado** y 0 Parcial. Son ANA LUISA GOMEZ GARCIA, DANY MENDEZ DIAZ, DOMINGO ANT CRUZ PEÑA, DOMINGO DE LOS SANTOS, GEOVANNY ANTONIO GUERRERO CASTILLO, HERCULANO PIMENTEL MARTINEZ, JOHNQUELY CEFERINO ESTEVEZ CORDERO, JOSE NATIVIDAD GOMEZ y LINO DE LOS SANTOS MUÑOZ. Coincide con la lista del dueño.

## Estado
- Rama `claude/facturacion-dia20-estado`. Sin PR, sin publicar, migración **no aplicada**.
- Riesgo: al facturar, el resync recalcula **todas** las facturas del cliente, no solo la nueva. Es la misma regla que ya aplica el front al cobrar, y hoy no hay desfasadas, así que no se espera ningún otro cambio.
- Siguiente paso: con el «Publícalo» del dueño, aplicar la migración antes del 20-dic y verificar `seguros_facturas_estado_desfasado()` = 0 después de la corrida del 20.
