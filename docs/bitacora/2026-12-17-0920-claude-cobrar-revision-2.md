# 17-dic-2026 09:20 RD — «Cobrar»: arreglos de la segunda revisión (SIN PUBLICAR)

## Pedido
La otra sesión de revisión encontró fallas en la bandeja publicada (#623/#624). El dueño respondió «Mándale todo» (sus palabras, citadas por el servidor). Rama `claude/cobrar-revision-2`, desde `main`.

## Arreglos (`parches-por-cobrar.js` salvo donde se indica)
1. **Deuda de antes del sistema (`clientes.deuda_anterior`)**
   - Se suma al total del cliente y a «Pendiente».
   - La fila muestra la etiqueta «Deuda anterior».
   - El cliente cuenta en «Atrasados»; un cliente que solo tiene deuda anterior ya no sale como «Al día».
   - En «Cobro rápido» es una opción aparte: al cobrar, la ventana de siempre abre con el destino «Deuda anterior» marcado (`#aDestino`, se toca el mismo botón que tocaría la persona).
   - Los meses van en la opción «Meses», porque la ventana aplica cada pago a una sola bolsa.
   - En producción el único cliente activo con deuda anterior es Lino Andrés Peña Reyes (RD$ 4,500.00). Otros 3, con RD$ 19,000.00, están inhabilitados y la bandeja no muestra clientes inhabilitados, igual que antes.
2. **Excel**
   - El botón de la bandeja exporta lo que se ve: mismo filtro, grupos y montos. Columnas: grupo, cliente, cédula, póliza, agente, plan, meses, meses RD$, deuda anterior RD$, total RD$ y último aviso, con totales. Usa `descCSV()` del sistema.
   - `index.html`: el Excel de Clientes ya no trae la columna «TIPO NCF».
   - `index.html`: el Excel de Facturas deja en blanco el NCF que falte, en vez de «Sin NCF». En producción las 705 facturas tienen NCF; se dejó la columna NCF.
3. **Detalles**
   - La cifra «Atrasados 2+ meses» pasa a «Atrasados» y cuenta los mismos clientes que el grupo.
   - Se quitó el texto de ayuda que nunca se veía (el aviso «Toque Cobrar…» de la ventana vacía).
   - El buscador encuentra por nombre, cédula o póliza, también escribiendo solo los números (desde 3 cifras). El texto guía pasa a «Cliente, cédula o póliza».
   - Con un solo mes a medio pagar, la opción «Completar» repetía el mismo monto que «Todo»: ahora sale solo cuando se deben 2 meses o más.
4. **Pestaña de entrada**
   - Entrar a Facturas desde el menú (`nav('facturas')`) abre «Cobrar».
   - Tocar la pestaña «Facturas» sigue abriendo Facturas.

La bandeja sigue sin escribir en la base; el cobro se hace en la ventana de siempre.

## Pruebas (simulador 8942)
- **`pc3.cjs`:**
  - Al entrar se abre «Cobrar»; tocar Facturas abre Facturas.
  - Deuda anterior de prueba (Rosa +4,500, Luisa +2,000): «Pendiente» pasó de RD$ 16,500.00 a RD$ 23,000.00. «Atrasados» marca 5, igual que el grupo.
  - La ventana de cobro de Luisa abre con destino `deuda_anterior` y RD$ 2,000.
  - Buscador: encuentra por las últimas 5 cifras de la cédula y por póliza.
  - Excel: 5 filas, totales 16,500 + 6,500 = 23,000; el Excel de Clientes ya no trae «TIPO NCF».
- **`pc.cjs`:** 390 y 1280 px, tema claro y oscuro, montos de millones. Sin desbordes; medidas ≥44, 48/16 y 54 px; sin errores.
- **`pc2.cjs`:** buscador con tilde, WhatsApp, ficha, «Al día», cerrar la ventana y cobro completo con 1 POST.
- **Escrituras:** en la primera corrida con el simulador recién encendido salieron 3 PATCH a `clientes`. Son el cuadre automático de la app (`PAGADO_RECONCILIADO`), que corre una vez; la capa no tiene ninguna llamada a la base y en la segunda corrida no aparecieron.
