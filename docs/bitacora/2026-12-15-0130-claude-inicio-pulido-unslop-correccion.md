# 2026-12-15 01:30 — Corrección de `2026-12-15-0120-claude-inicio-pulido-unslop.md`

Precisa lo que se verificó y lo que no.

- **Errores de página:** verificados en 360, 390 (Stripe y Glass oscuro), 800, 1024 y 1280 px: ninguno. En la entrada 0120 se decía «sin errores» antes de comprobarlo en todos esos anchos.
- **`qa-inicio-menu.mjs` / `qa-inicio-glass.mjs`:** no corrieron aquí (se agotó el tiempo de `page.goto` esperando «load»). **La causa no se verificó.** Lo de «fuentes de internet» era una suposición.
- **Lectura de las pruebas que tocan lo cambiado** (no se corrieron):
  - `qa-inicio-menu.mjs:83` lee `#pttl.textContent` (no la visibilidad), así que debería seguir pasando.
  - `qa-tema-glass.mjs:361` revisa el título a 390 px, donde no se oculta.
  - `qa-inicio-glass.mjs:182` lee el estilo de la primera `.nxIG-bar`, que ahora está oculta: `getComputedStyle` sigue respondiendo.
  - `qa-busqueda-premium.mjs:164` usa la posición de `#pttl` para tocar fuera; con `visibility:hidden` conserva su lugar. No comprobado.
- **¿Se oculta «INICIO» en otras pantallas?** Se revisó a 1280 px: CRM y WhatsApp muestran su título. Detalles de cobro se abre encima de Inicio y oculta «INICIO», que es lo correcto. Los módulos que escriben `#pttl` (POS, Rifas, Consultorio, Clientes SaaS, Tabla comparativa, Vehículos, Multiempresa, Financiamiento) primero quitan `.on` de todas las vistas, así que no aplica.
- Con el panel de Inicio a la vista, a 800 y 1024 px, «INICIO» ya estaba oculto antes del cambio (se ve en la captura de antes a 800 px).
- Se ve una «K» suelta entre la lupa y el botón de recargar a 800 px. **Ya estaba antes de este cambio.** No se tocó; queda anotada.
