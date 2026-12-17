# 17-dic-2026 08:55 RD — Publicados: 2 decimales (#622), bandeja de cobro (#623) y nombre «Cobrar» (#624)

## Orden de publicación
- **«Publícalo las dos»:**
  - #622: dinero con 2 decimales en todo el sistema. Commit `b8193075`.
  - Después, `main` se unió a la rama de la bandeja; se resolvió el choque en `docs/MEMORIA.md` (dos líneas en el mismo lugar) y se repitieron las pruebas sobre ese mismo punto.
  - #623: bandeja en Facturas con cobro rápido en ventana flotante. Commit `61624ab7`.
- **«Si publícalo»:** #624, la pestaña pasa a llamarse «Cobrar».

## Antes de publicar (revisión del asesor)
- **Búsqueda de formatos:** la primera se cortó en 40 líneas. Al repetirla salieron 9 formatos más, que también pasaron a 2 decimales: seguros-base (fmt, fmtRD ×3, fmt/fmtN de recibos y deuda de la lista), vehículos, respaldos de WhatsApp y el mini KPI.
- **`fmtN` del POS:** es local de su capa, así que las existencias no salen con «.00».
- **Montos del tamaño real de producción:**
  - Consultas de solo lectura: lo máximo facturado es RD$ 3,163,800, lo máximo por cliente RD$ 66,500 y la factura más alta RD$ 12,000.
  - Las cifras de la bandeja ya no se cortan con «…», porque la letra se ajusta al ancho.
  - El monto de cada fila no se parte en dos líneas.
  - La tarjeta de cliente a 390 px tiene las columnas de dinero más anchas.
- **Revisado a ojo:** recibo y factura imprimible con «.00».
- **Sesión de agente:** sin errores.

## En vivo (nexusprord.com)
- `parches-por-cobrar.js` con «Cobrar».
- `parches-seguros.js` carga la capa nueva.
- La página principal trae `fmt()` con 2 decimales.
- Nota: buscar el texto en `/index.html` da 0; el que sirve es `/`.
