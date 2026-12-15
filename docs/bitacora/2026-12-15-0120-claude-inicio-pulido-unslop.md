# 2026-12-15 — Inicio: pulido «unslop» (opción A), SIN publicar

Corrige y continúa `2026-12-15-0100-claude-skill-unslop.md`. El dueño eligió «A».

## Qué cambió (`index.html`, solo Inicio)
- Un solo bloque CSS en el `<head>` (junto a las reglas de chips del tema), marcado «Pulido unslop». Al borrarlo, todo vuelve a como estaba:
  1. Las etiquetas de las tarjetas («2 pagos», «4 clientes», «50% al día») dejan de ser píldoras de color y quedan como texto gris.
  2. La mini gráfica queda solo en «Cobrado hoy». Se ocultan las de «Por cobrar», «Clientes activos» y «Atrasadas» (se siguen calculando; solo no se muestran).
  3. En PC (≥769 px), cuando el panel de Inicio está visible, se oculta «INICIO» de la barra de arriba (`visibility:hidden`, así el espacio no se mueve). En el celular se queda.
- Tarjeta «Atrasadas» → «Facturas atrasadas». «2 meses» pasa de la píldora a la línea de abajo: «de 2 meses anteriores» (`nxIGPintar`).
- No se tocaron colores del tema, el fondo, el botón Cobrar, datos, Supabase ni dinero.

## Pruebas (servidor de prueba, tema Stripe; a 390 px también Glass oscuro)
- A 360, 390, 800, 1024 y 1280 px: ninguna etiqueta ni línea se corta, no hay desplazamiento horizontal ni errores de página. «INICIO» se oculta a 800, 1024 y 1280 px y se ve a 360 y 390 px.
- Capturas revisadas a 1280 y 390 px (claro y oscuro).
- `qa-inicio-menu.mjs` y `qa-inicio-glass.mjs` no corren aquí: se cuelgan cargando fuentes de internet. Quedan pendientes en un entorno con red.
- No se cambió el tamaño de ningún botón.

## Estado
- Rama `claude/skill-unslop`. Sin PR y sin publicar. Espera el «Publícalo» del dueño.
- Riesgo: «Por cobrar» queda con espacio libre abajo, porque comparte fila con «Cobrado hoy», que sí tiene gráfica.
