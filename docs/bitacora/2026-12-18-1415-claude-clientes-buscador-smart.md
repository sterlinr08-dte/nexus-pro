# Clientes (Seguros): lupa con «Buscar» y búsqueda que perdona errores — rama, SIN publicar (18-dic-2026, ~2:15 p. m. RD)

Continúa a `2026-12-18-1345-claude-clientes-buscador-vuelve-lupa.md`, en la misma rama `claude/clientes-buscador-lupa`.

- **Pedido del dueño:** «Que sea smart». Entre A, B y C eligió **«A y B»**.
- **A · La palabra «Buscar» junto a la lupa** (`index.html`):
  - Es CSS en `html.nx-clis`, `#cliQLupa:not(:has(.nxbp-marco.open))::after`. Usa el color de acento, letra de 15 px, sin MAYÚSCULAS.
  - `pintarLupaCli()` pone un `onclick` en `#cliQLupa`: tocar la palabra abre la búsqueda igual que tocar la lupa.
  - Abierta, la lupa se estira como antes y la palabra se esconde.
- **B · Búsqueda que perdona errores** (`parches-clientes-ficha.js`, en `nxCliCoincide`):
  - Ya perdonaba tildes, guiones, el orden de las palabras y la cédula o el teléfono sin guiones.
  - Ahora también acepta 1 letra distinta en palabras de 4 a 6 letras, y 2 en las de 7 o más, con Levenshtein con tope.
  - Compara contra la palabra completa y contra su comienzo.
  - Solo cambia qué clientes coinciden; no toca datos ni Supabase.
- **Pruebas** (servidor de prueba, 390 y 1280 px):
  - Zona «lupa + Buscar»: 119×52 en el celular y 113×46 en la PC. Tocar la palabra abre la búsqueda y deja el foco en el campo.
  - Búsquedas: «rosa», «jimenes», «jimenez rosa» → Rosa Jiménez; «rodrigez» → Juan Rodríguez; «martines» → Ana Martínez; «xyzq» → 0; la cédula sin guiones → Ana Martínez.
  - 0 errores de página.
- **Estado:** rama `claude/clientes-buscador-lupa`. No publicado.
