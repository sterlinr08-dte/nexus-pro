# 14-dic-2026 22:40 (RD) · Claude · Las 9 facturas para pasar a «Pagado» ya estaban así (no se cambió nada)

## Pedido del dueño
Cambiar `facturas.estado` de «Pendiente» a «Pagado» en 9 facturas, solo si siguen en «Pendiente» y `whatsapp_factura_cubierta(...)` da verdadero:
- Adelma (nov);
- Estela (nov);
- Johnquely (ago, sep, oct y nov);
- José Natividad (oct y nov);
- Teófilo (oct).

No tocar abonos, clientes ni asientos.

## Verificación (solo lectura)
- Las **9 ya estaban en «Pagado»** y `whatsapp_factura_cubierta` da **verdadero** en las 9.
- Primas: 4,500 · 5,000 · 4,500 × 4 · 4,500 × 2 · 3,500. Total igual a la prima en todas.
- Las 9 tienen el mismo `updated_at`: **2026-12-15 02:22:15.600293 UTC** (22:22 RD del 14-dic).
  - Eso indica que ya se cambiaron juntas en una sola operación, antes de este pedido.
  - No sale de esta sesión: no hay registro de quién lo hizo.
- **El UPDATE no se corrió:** habría cambiado 0 filas.
- Triggers de `facturas`: ninguno envía WhatsApp al actualizar. El único que envía es `trg_whatsapp_factura_generada`, solo al crear una factura.
