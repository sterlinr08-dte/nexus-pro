# 17-dic-2026 10:35 RD — Publicado #625: arreglos de «Cobrar»

El dueño dijo «Publícalo». Se publicó la rama `claude/cobrar-revision-2` (squash `bbcf9853`).

## Qué incluye (bitácoras 09:20, 09:55 y 10:10)
- **Deuda anterior:** se suma en «Cobrar» y se cobra aparte.
- **Excel:** el de la bandeja saca lo que se ve en pantalla; el de Clientes ya no trae «TIPO NCF»; el de Facturas llama «NÚMERO» a la columna NCF.
- **«Atrasados»:** cuadra con su grupo.
- **Buscador:** encuentra por cédula y póliza.
- **Entrada:** solo el menú abre «Cobrar».
- **Efectivo:** «Recibido por» en el cobro rápido.

## Revisiones antes de publicar (las pidió el asesor)
- **Base:** `origin/main` estaba incluido en la rama.
- **Cobro completo con efectivo, eligiendo a Robinson (RPC simulada):** `p_agente_cobro` llegó con el id de Robinson, como administrador y como agente. Ninguna otra capa toca `#aAgente`.
- **Menú en el celular (390 px):** el botón «Facturas» del segundo panel (`m2-pg`) abre «Cobrar». El «Ir a…» de ⌘K toca el mismo botón del menú. El botón flotante viejo (`NX_MENU_CATALOG`, que llama `nav('facturas')` sin el botón) no aparece hoy en pantalla; si se volviera a mostrar, abriría la lista de facturas.
- **Totales:** Inicio y Clientes ya sumaban la deuda anterior (`pendTot = pend + deudaAnt`), así que las tres pantallas cuadran.
- **Al recargar** estando en Facturas se vuelve a la pestaña Facturas, porque el último lugar se abre con `nav(..., null)`. Se cambia solo si el dueño lo pide.
- **Revisión de la otra sesión:** revisó la rama hasta los atajos y la columna «Número», pero no el commit `bd888a2c` («Recibido por»).
