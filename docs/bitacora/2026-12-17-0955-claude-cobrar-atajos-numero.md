# 17-dic-2026 09:55 RD — «Cobrar»: solo el menú abre la bandeja; columna «Número» en el Excel de facturas (SIN PUBLICAR)

Sigue a `2026-12-17-0920-claude-cobrar-revision-2.md`, en la misma rama `claude/cobrar-revision-2`.

## Pedido
La sesión de revisión vio que, con la versión anterior, todos los atajos que llevan a Facturas abrían «Cobrar». El dueño respondió «Mándale los dos» (sus palabras, citadas por el servidor).

## Cambios
1. **`parches-por-cobrar.js`: solo el menú abre «Cobrar».**
   - El menú llama `nav('facturas', this)` con el botón tocado. Los demás atajos pasan `null` o nada y siguen abriendo la lista de facturas, como antes.
   - Esos atajos son: «Nueva factura» desde la ficha, las tarjetas de Inicio (atrasadas y pendientes), la búsqueda general, la facturación automática y volver al último lugar al recargar.
2. **`index.html`, Excel de facturas:** la columna «NCF» pasa a llamarse «NÚMERO», con el mismo dato. Es el número B02 que el sistema usa como número de factura. Los demás encabezados de ese Excel también van en mayúsculas.

## Pruebas (simulador 8942)
- **`pc3.cjs`, atajos:**
  - El menú abre «Cobrar».
  - La tarjeta «Facturas atrasadas» de Inicio abre la pestaña Facturas con el filtro «atrasadas».
  - La búsqueda general (`nav('facturas')`) y la llamada de la ficha (`nav('facturas', null)`) abren la pestaña Facturas.
- **Excel de facturas:** el encabezado empieza con «NÚMERO, CLIENTE, PLAN».
- **Siguen bien:** deuda anterior (destino `deuda_anterior` en la ventana) y el buscador por cédula y póliza.
- **`pc.cjs`:** 390 px en claro y 1280 px en oscuro. Sin desbordes; medidas ≥44, 48/16 y 54 px; sin errores.
- **`pc2.cjs`:** las 6 pruebas de uso pasan; el cobro completo hace 1 POST.
