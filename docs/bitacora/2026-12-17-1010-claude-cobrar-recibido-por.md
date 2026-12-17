# 17-dic-2026 10:10 RD — «Cobrar»: «Recibido por» en el cobro rápido con efectivo (SIN PUBLICAR)

Misma rama `claude/cobrar-revision-2`. Sigue a `2026-12-17-0955-claude-cobrar-atajos-numero.md`.

## Pedido del dueño
> «Hay un error cuando es pago en efectivo: no está la opción para elegir a qué agente se le entregó ese efectivo.»

## Diagnóstico
- La ventana de cobro de siempre (`#mAbono`) sí tiene «Recibido por» (`#aAgente` con sus botones), con el agente del cliente marcado por defecto. Se comprobó en el simulador.
- Lo que faltaba era en la ventana flotante de «Cobro rápido» de la bandeja: solo pedía monto y método. Con efectivo no se veía a quién se le entregó el dinero.

## Cambio (`parches-por-cobrar.js`)
- **Con «Efectivo»:** «Cobro rápido» muestra «Recibido por» con los agentes. Es la misma lista que la ventana de cobro (`ST.agentes`), con el agente del cliente marcado por defecto.
- **Con Transferencia o Depósito no aparece:** el dinero queda con el dueño de la cuenta, y la ventana de siempre pide la cuenta y «Gestionado por».
- **Al tocar «Cobrar RD$ …»:** la ventana de siempre abre con ese agente marcado. Se toca el mismo botón (`#aAgenteChips`) que tocaría la persona, así que el resumen dice «Bajo custodia de: …».
- La bandeja sigue sin escribir en la base.

## Pruebas (simulador)
- **`ef.cjs`, celular a 390 px:**
  - «Cobro rápido» con efectivo muestra «Recibido por» con 3 agentes de 44 px y María (agente del cliente) marcada.
  - Se eligió Robinson: la ventana abrió con «Robinson Perez ✓» y `aAgente` = su id.
  - Con Transferencia, «Recibido por» no aparece.
- **Repaso:**
  - `pc.cjs` a 390 y 1280 px, claro y oscuro: sin desbordes, medidas bien y sin errores.
  - `pc2.cjs`: cobro completo con 1 POST.
  - `pc3.cjs`: deuda anterior y atajos siguen bien.
