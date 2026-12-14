# 13-dic-2026 22:25 (RD) · Claude · Ajustes a «Corregir el precio» (sigue a 2026-12-13-2205)

Revisión antes de entregar, con el asesor.

- **Esc dentro de la ficha también cerraba la ficha de la cliente.**
  - Ahora la tecla se escucha en `window` (fase de captura) con `stopImmediatePropagation`.
  - Probado desde la ficha a 1280 px: Esc cierra solo la ventana y la ficha queda abierta. Enter acepta y la ficha queda abierta.
- **El campo vacío contaba como RD$ 0, y la RPC acepta 0** (validación del servidor: `p_nuevo_monto_mes IS NULL OR < 0`, lectura de la definición).
  - Ahora, si no se escribe ningún número, sale «Precio vacío» y no se llama a la RPC.
  - Probado: vacío y espacios no llaman; 4500 llama una vez.
  - Un 0 escrito a propósito sigue permitido, igual que antes.
- **Tema oscuro** (Glass oscuro), 1280 y 390 px: título, detalle y campo se leen bien, y los botones son distintos.

## Visto y no tocado: otros diálogos del navegador
Siguen usando `prompt()` o `confirm()`. En un navegador que esconde esas ventanas fallan igual, sin aviso:
- Anular factura: motivo, línea ~16579.
- Reversar cobro: ~17959.
- Cobro mayor que lo pendiente: ~18110. El pago de RD$ 4,500 de YOHANNA no lo activa si la factura ya está en 4,500.
- Generar facturas del mes: ~16141.
- Eliminar cliente, bancos, configuración.

## Lo que no se verificó
- La causa se dedujo y no se vio en el navegador del dueño.
- En la copia local el clic sí llega a `prompt()`. La única salida sin error es que `prompt()` devuelva «cancelado».
