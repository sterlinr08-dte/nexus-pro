# 13-dic-2026 13:15 (RD) · Claude · Seguros: grupo «Lo roto» de la auditoría visual (solo presentación)

## Pedido
- Hubo una auditoría visual de Seguros en otra sesión de Claude.
- El dueño eligió ahí la opción 1, «Lo roto» (texto citado por el servidor: «1»): corregir los textos cortados en laptop que quedan en la lista.
- Alcance que se pidió:
  - solo presentación;
  - rama nueva `claude/*` desde `main`, con bitácora;
  - **sin publicar** y sin unir a `main`;
  - sin tocar datos, cálculos ni la base.

## Aclaración sobre la publicación de la limpieza de estilo (PR #615)
- La otra sesión preguntó si la limpieza de estilo se publicó sin orden.
- No fue así. El dueño escribió «Publícalo» en este chat el 13-dic a las 10:03:56 (14:03:56 UTC).
- La unión a `main` (`9f379439`) fue a las 10:04:52. Hubo orden.

## Qué se cambió (todo en `index.html`)

| # | Punto | Causa | Cambio |
|---|---|---|---|
| 1 | Inicio: etiqueta de tarjeta con «…» | En fila (contenedor ≥ 820 px), la etiqueta y la pastilla no cabían juntas. Se reprodujo a 1600 px con cifras reales: «Clientes activos» 100/81 px. | En fila, la pastilla baja a otra línea (`flex-wrap`) y la etiqueta ya no lleva «…». |
| 2 | Barra superior: título cortado de 769 a 1199 px | Solo había regla desde 1200 px. Debajo, el título quedaba en 0 px. | Regla nueva de 769 a 1199 px. Cede primero la búsqueda, que puede quedar en solo la lupa. El título se queda con lo que sobra después de los 7 botones y la lupa (`calc(100% − 430px)`). |
| 3 | Buzón WhatsApp: último botón cortado | `.nxWaProActs` es una fila sin salto de línea y con scroll. Con «Revisar bauches» visible, a 1366 y 1440 px ya no cabía. | En computadora (≥ 769 px) los botones pasan a una segunda línea. |
| 4 | Mayor general: monto en dos líneas | Tres tarjetas de 128 px. | Las tarjetas piden 170 px y el monto va en una línea (`#resumC .sf-kpi .v`, en el `style#nxLoRoto` nuevo). Si no caben 3, la tercera baja. |
| 5 | DGII / ARS: año cortado | `width:68px` fijo, con letra de 16 px del tema. | `min-width:96px` en «Clientes nuevos del mes». |
| 6 | Empresas: asegurados y monto pegados | `space-between` sin separación ni salto. | `flex-wrap` + `gap` en las dos copias de la tarjeta (`renderEmpresasCfg` y la otra). El monto no se parte. |
| 7 | Configuración: el menú izquierdo marcaba otra sección | `switchCfgTab` no movía la marca `.on` del menú. | Al cambiar de pestaña se marca el botón `#sbConfig` correspondiente. El menú de dos niveles se repinta solo. |
| 8 | Changelog: «\n» literal y fecha partida | La descripción guardada trae «\n» escrito como texto. | Se convierten en saltos de línea. La fecha va sin segundos y en una línea. Se escapa todo el texto, que antes se pintaba sin escapar. |
| 9 | Auditoría (ver detalle abajo) | | |

### Punto 9: Auditoría

**Fecha vacía.** En la base hay 5,048 registros.
- 702 no tienen `ts`, pero todos tienen `created_at` (consulta de solo lectura).
- La carga ordenaba por `ts` de mayor a menor, y en ese orden los vacíos van primero. Por eso las filas visibles salían sin fecha.
- Ahora la columna muestra `ts` o, si falta, `created_at`, en hora de RD (UTC−4). El filtro por fecha usa lo mismo.
- La carga ordena por `created_at` (`order=created_at.desc`). Solo cambia el orden de la lectura; no se escribe nada.

**Dispositivo.** Si llega el user-agent crudo (más de 40 letras), se resume con la misma función `dispositivoActual()`, que ahora acepta el texto. Ejemplo: «Escritorio · Windows · Chrome». El texto completo queda en el `title`.

**Descripción fuera de pantalla y filas de unos 150 px.**
- La descripción va debajo de la acción, en una columna «ACCIÓN Y DESCRIPCIÓN».
- Sucursal solo aparece si alguna fila la trae (Seguros no la usa).
- La acción se puede partir en los `_`.
- El archivo exportado no cambia.

**Dos paginaciones.** El paginador global de 15 filas (`parches-seguros-base.js`) se sumaba a la paginación propia de 25.
- Se marcó el `tbody` con `data-pag10`, el aviso que ese paginador ya respeta.
- Comprobado: sin la marca salen 15 filas y «Ver más»; con la marca salen 25 filas y una sola paginación.

## Mediciones (copia local, servidor de prueba 8942, tema Stripe, Playwright)

| Punto | Antes | Después | Anchos medidos |
|---|---|---|---|
| 1 | — | Etiquetas completas; la tarjeta con pastilla larga pasa de 22 a 44 px | 1280, 1366, 1440, 1600 |
| 2 | Título de 0 px | Título completo desde unos 1000 px. A 900 px los largos salen con «…» («MAYOR GENERAL» 72/188 px). De 769 a unos 880 px sigue sin caber: hay 7 botones de 44 px y la barra mide 417 px. | 769, 800, 900, 1024, 1199, 1280 |
| 3 | — | Ningún botón pasa del borde | 1280, 1366, 1440 |
| 4 | Monto en 60 px de alto | Monto de 20 px (una línea), tarjetas de 198/238 px | 1280, 1440, 390 (sin desborde) |
| 5 | — | Selector de 96 px; el texto mide 40 px + 34 de relleno | 1024, 1280, 1440 |
| 6 | Separación de 0 px | Monto en su propia línea, 13 px más abajo | 1280, 1440 |
| 7 | — | Pestañas 5, 8 y 10: el menú muestra Configuración y marca Agentes, Auditoría y Changelog | 1280 |
| 8 | — | `<br>` en lugar de «\n»; fecha «2026-12-13 14:03» en una línea | 1280 |
| 9 | Fila de 173 px | Fila de 91 px (77 a 1440); la tabla cabe sin scroll (804/804 y 890/890); fecha y dispositivo llenos; 25 filas y una sola paginación | 1280, 1366, 1440 |

Otras pruebas:
- Recorrido de 13 pantallas a 1280 px y 6 a 390 px: **0 errores** de página.
- Scripts del `index.html`: mismos 2 falsos avisos del verificador que en `main`.

## Fuera del encargo (no se tocó)
- Efectividad del reporte por plan, días al corte, Balance, temas oscuros y teléfono.
- **Visto y no tocado:** la auditoría *del cliente* (ficha, `cliente_id=eq…&order=ts.desc`) tiene el mismo problema de `ts` vacío. No está en esta lista.

## Estado
- Rama `claude/seguros-lo-roto` desde `main` `9f379439`.
- **Sin publicar** y sin PR a `main`. Lo revisa la otra sesión y decide el dueño.
- Las capturas son de la copia local.
