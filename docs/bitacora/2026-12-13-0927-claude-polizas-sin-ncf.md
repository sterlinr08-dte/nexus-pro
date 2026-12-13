# Pólizas sin la columna NCF (Claude)

- **Pedido:** el dueño respondió «Si» a «¿Debo pedirle a Claude Code que quite la columna NCF de Pólizas?». Aquí no se vende con comprobante fiscal.
- **Rama:** `claude/limpieza-estilo`. **Sin publicar.**
- **Cambio (solo presentación, `index.html`):**
  - se quitó el encabezado «NCF» y su celda de la tabla de Pólizas (`rPolizas`);
  - las celdas «colspan» de «Cargando» y «Sin resultados» pasan de 9 a 8;
  - el ancho se repartió: Asegurado 26 %, Estado 12 % y PDF 11 %;
  - se borró la variable `ultimaFac`, que solo se usaba para esa celda.
- **No se tocó:** la generación del NCF, los datos, el Excel ni el NCF de otras pantallas (Clientes, ficha del cliente, Configuración).
- **Medido** (app local, nombres largos y fechas): la tabla cabe sin deslizar y las acciones se ven completas en los tres anchos.

| Ancho | Tabla / espacio | Borde de WhatsApp / borde del panel | Alto de fila |
|---|---|---|---|
| 1280 | 852 / 852 | 1223 / 1231 | 69 px |
| 1366 | 938 / 938 | 1309 / 1317 | 69 px |
| 1440 | 1012 / 1012 | 1378 / 1391 | 69 px |

- El botón de WhatsApp que se cortaba unos 10 px a 1440 px en la vista previa ya queda dentro: 13 px antes del borde.
