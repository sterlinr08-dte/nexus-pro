# 2026-12-15 — Diagnóstico: «¿Por qué NEXUS parpadea de vez en cuando?» (solo revisión, sin cambios)

## Causa encontrada (medida en el servidor de prueba, 1280 px, tema Stripe)
- `index.html` ~10070: cada 30 s, con la pestaña visible, corre `refrescarVistaActual()` + `nxSyncDatos()`. Lo mismo pasa al volver a la app (`visibilitychange`).
- Ese refresco vuelve a armar con `innerHTML` las filas o tarjetas de la pantalla abierta. Esas piezas tienen una animación de entrada en CSS (`nxFadeUp`, `nxFadeSlideUp`, `nxMarcaIn`, `nxFadeSlideRight`; `index.html` ~1352–1370) que arranca en opacidad 0. Por eso, en cada refresco desaparecen y vuelven a entrar.
- Medido llamando al refresco y en un ciclo real de 33 s:
  - **Clientes:** las tarjetas de «Atención prioritaria» se ven casi transparentes en el primer cuadro (capturas `parp_clientes_0/1`).
  - **Pólizas:** las filas de la tabla desaparecen y vuelven.
  - **Inicio y Facturas:** sin cambio visible.
- No se vio en el iPhone real. Puede haber otras causas que no se midieron.

## Opciones dadas al dueño
- A. Al refrescar solo, terminar al instante las animaciones de entrada (las animaciones al cambiar de pantalla o de página se quedan).
- B. Redibujar solo si los datos cambiaron.
- C. Quitar las animaciones de entrada de filas y tarjetas.

Recomendación: A.
