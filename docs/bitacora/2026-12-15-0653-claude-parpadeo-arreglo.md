# 2026-12-15 — Parpadeo cada 30 s: arreglo (opción A), SIN publicar

Sigue al diagnóstico `2026-12-15-*-claude-parpadeo-diagnostico.md` (en la rama `claude/notas-unslop-publicado`). El dueño eligió «A».

## Cambio (`index.html`)
- Nueva `nxRefrescoSinEntrada(vista)`, que se llama al final de `refrescarVistaActual()`. Esa función solo la usan los refrescos: cada 30 s, al volver a la app, después de `nxSyncDatos` y con el botón «Actualizar».
- Termina al instante las animaciones de entrada recién empezadas (`currentTime` < 80 ms, con fin finito) dentro de la pantalla abierta. También las de lo que se dibuje hasta 1,5 s después (`MutationObserver` → microtarea, antes de pintar).
- No toca las animaciones infinitas (punto «en vivo», cargando), las ventanas, los avisos ni la animación al cambiar de pantalla (`nav`/materializar).
- Apagar: `localStorage.nx_refresco_anima='1'`.

## Pruebas (servidor de prueba)
- Clientes a 1280 y 390 px y Pólizas a 1280 px: en los 6 cuadros siguientes al refresco la imagen ya no cambia (antes las tarjetas y filas salían casi transparentes). También pasa en un ciclo real de 33 s.
- Al cambiar de Clientes a Pólizas siguen corriendo 15 animaciones de entrada (nxFadeUp, nxFadeSlideUp, nxFadeSlideRight).
- Sin errores de página en las capturas.
- No probado en el iPhone real.

## Riesgo
Si el dueño cambia de página dentro de la misma pantalla en el segundo y medio después de un refresco, esa página entra sin animación.
