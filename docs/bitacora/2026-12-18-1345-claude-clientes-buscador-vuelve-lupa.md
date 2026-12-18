# Clientes (Seguros): el buscador vuelve a la lupa que abre y cierra — rama, SIN publicar (18-dic-2026, ~1:45 p. m. RD)

- **Pedido del dueño** (dicho en otra sesión, después de ver publicado el PR #628): «Pero pon el buscador como antes que abría y cerraba».
- **Cambio:** `index.html` vuelve exactamente a como estaba antes del PR #628:
  - la lupa plegable (`nxBuscaInlineHTML` compacto, plegado por `parches-busqueda-premium.js`) con su texto «Nombre, apodo, cédula, póliza...»;
  - sin `data-nxbp-no` ni el CSS de la barra.
  - Nada más cambia. El filtrado ya era el mismo en las dos versiones.
- **Se mantiene el registro:** la bitácora `2026-12-18-1240-claude-clientes-buscador-abierto.md` y su línea en MEMORIA quedan como historia.
- **Estado:** rama `claude/clientes-buscador-lupa`. No publicado.
- **Opción aparte, sin hacer:** dejar la lupa plegable pero más fácil de encontrar, con el borde de color y la palabra «Buscar» junto a la lupa. Solo si el dueño la pide.
