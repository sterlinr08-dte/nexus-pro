# Tabla de Pólizas compacta en escritorio (Claude)

Corrige lo que vio la revisión en la vista previa de `claude/limpieza-estilo` (commit `0304531`): al subir el texto a 13 px, la última columna se cortaba, el N° de póliza se partía en 3 líneas y las filas medían ~110 px. Solo estilo, en `index.html`.

## Cambios (solo escritorio, `min-width:769px`)
- Separación de celdas: de 12 a 7 px por lado; letra mínima de 13 px.
- N° de póliza y fechas sin salto de línea. Asegurado con ancho mínimo de 170 px: el nombre queda en 1–2 líneas y la cédula debajo.
- Insignias de Plan, Estado y NCF más compactas (relleno 3×7, sin espacio extra entre letras).
- Botón «Cert.»: hasta 1500 px queda solo el icono, a 44×44, con `aria-label` y `title` «Certificado de seguro». Desde 1501 px vuelve el texto.
- Entre 769 y 1400 px:
  - el Estado puede ir en 2 líneas dentro de su insignia;
  - la columna de acciones queda **fija a la derecha** (`position:sticky`, fondo blanco o `#1e2026` en el tema oscuro) y el resto se desliza si no cabe.
- No se quitó ninguna columna ni se tocó la lógica.

## Medido (app local, nombres largos de prueba y fechas de inicio y fin)
| Ancho | Tabla / espacio | Alto de fila | Acciones a la vista |
|---|---|---|---|
| 1280 | 902 / 852 (se desliza) | 65–85 px | Sí, fijas a la derecha |
| 1366 | 938 / 938 | 65–85 px | Sí |
| 1440 | 1012 / 1012 | 65–69 px | Sí |
- Botones de acción: 44×44. Letra mínima en las celdas: 13 px.
- A 1280 px la insignia de NCF queda en parte debajo de la columna fija; se ve al deslizar. Con nueve columnas a 13 px no cabe todo en 852 px sin quitar o juntar columnas, y eso es una decisión del dueño.
