# 2026-12-15 — Inicio: mejoras 1 y 2 (sobre el pulido «unslop»), SIN publicar

El dueño respondió «Sí» para agregar la 1 y la 2 de la lista y pidió ver el antes y el después.

1. **La «K» suelta junto a la lupa** (ancho ≈800–999 px). La lupa de la barra se encoge a solo icono, pero el «Ctrl K» se salía y quedaba una «K» entre los botones. Ahora la lupa recorta lo que se sale y el «Ctrl K» se oculta por debajo de 1000 px, porque ahí no cabe. Afecta la barra en todas las pantallas (es la misma barra).
2. **Espacio vacío en «Por cobrar».** Se devuelve su barra de efectividad (76 %), que es un dato real. Así las dos tarjetas de arriba quedan parejas. Las de abajo («Clientes activos» y «Facturas atrasadas») siguen sin gráfica y también quedan parejas.

Las dos cosas van en el mismo bloque CSS «Pulido unslop» de `index.html`, que se puede quitar entero.

## Pruebas (servidor de prueba, tema Stripe)
- 390, 800, 901, 950, 1000 y 1280 px: sin errores de página ni desplazamiento horizontal.
- Las tarjetas «Cobrado hoy» y «Por cobrar» miden lo mismo: 176 px en el celular y 180 px en la PC.
- La lupa sigue midiendo 44 px de alto.
- Capturas antes/después a 800 y 1280 px, más una a 950 px.

## Estado
Rama `claude/skill-unslop`, sin PR y sin publicar.
