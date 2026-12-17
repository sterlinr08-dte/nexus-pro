# 17-dic-2026 08:30 RD — «Por cobrar»: el cobro rápido pasa a ventana flotante (sigue SIN PUBLICAR)

## Pedido del dueño
> «Donde dice cobro rápido, vamos a quitarlo de ahí y vamos a poner una ventana flotante que cuando se le dé a cobrar, la ventana surja… para que se mantenga toda la información lineal, horizontal.»

## Qué cambió (`parches-por-cobrar.js`)
- **Panel del costado:** se quitó. La lista ocupa todo el ancho.
- **Filas en la PC (≥901 px):** una sola línea por cliente con nombre, meses, monto, WhatsApp y Cobrar.
- **Ventana de «Cobro rápido»:** sale al tocar «Cobrar».
  - En la PC aparece centrada, de 440 px, sobre un fondo oscuro.
  - En el celular sube como hoja desde abajo, igual que antes.
  - Va colgada del `<body>` (`#pcHoja`).
  - Se cierra con la ×, tocando fuera o con Escape.
- **Foco:** al abrir, el foco va a la ventana. Al cambiar el monto o el método, el foco vuelve al mismo botón.
- **Animación:** solo al abrir; no se repite cuando la ventana se repinta. Se apaga con «reducir movimiento».
- **Lo que no cambió:** el contenido, los textos y el paso a la ventana de cobro de siempre.

## Pruebas
- **`pc.cjs`:** 390 y 1280 px, en tema claro y Glass oscuro.
  - Sin errores.
  - Todo lo tocable mide ≥44 px; la ⓘ mide 44×44 y «Cobrar RD$ …» mide 54 px.
  - La ventana de siempre abre con el monto y el método puestos.
- **`pc2.cjs`:**
  - La ventana abre al tocar «Cobrar».
  - Escape y tocar fuera la cierran.
  - Buscador con tilde, WhatsApp, ficha y «Al día» funcionan.
  - En el cobro completo hubo 1 solo POST de cobro.
