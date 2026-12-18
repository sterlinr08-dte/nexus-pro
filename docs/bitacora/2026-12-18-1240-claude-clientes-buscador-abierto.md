# Clientes (Seguros): buscador abierto en su sitio — rama, SIN publicar (18-dic-2026, ~12:40 p. m. RD)

- **Pedido del dueño:** «el buscador en el módulo de Clientes de nexus pro seguro no lo veo». Eligió la **opción B**: barra abierta en su sitio de ahora, junto a la lista.
- **Diagnóstico:**
  - El buscador existía, pero era solo una lupita redonda (`nxBuscaInlineHTML` compacto, plegado por `parches-busqueda-premium.js`) en la fila de Plan, Estado y Agente.
  - En el celular quedaba debajo de las cifras y de «Atención prioritaria», a ~890 px. En la PC, al fondo.
  - No lo rompió ningún cambio reciente.
- **Cambio** (`index.html`):
  - `pintarLupaCli()` pinta la barra abierta (`abierta:true` → `compact:false`) con el texto «Buscar cliente, cédula o póliza».
  - `data-nxbp-no` en `#cliQLupa` para que la capa premium no la vuelva lupa.
  - `nxBuscaInlineHTML` acepta `o.abierta`; las demás pantallas siguen igual, porque por defecto sigue compacta.
  - CSS (`html.nx-clis`): la barra ocupa su propio renglón arriba de los filtros, mide 48 px, letra 16 px y el texto sin MAYÚSCULAS.
  - El filtrado no cambia: sigue escribiendo en `#cliQ` y llamando `rCliBuscar()`.
- **Pruebas** (servidor de prueba `scripts/qa-crm-mock-server.js`, 390 y 1280 px):
  - La barra se ve abierta: 332×48 en el celular, 834×48 en la PC. Letra de 16 px y lupa de 44 px.
  - Al escribir «rosa», la lista baja a 1 cliente (Rosa Jiménez), el foco se queda en el campo y aparece la ✕ para limpiar.
  - 0 errores de página.
- **Estado:** rama `claude/clientes-buscador`. No publicado.
