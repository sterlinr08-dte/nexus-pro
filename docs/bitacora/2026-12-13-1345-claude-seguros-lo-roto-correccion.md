# 13-dic-2026 13:45 (RD) · Claude · Corrección a la entrada 2026-12-13-1315 (Seguros «Lo roto»)

Corrige lo dicho en `2026-12-13-1315-claude-seguros-lo-roto.md`. Aquella entrada no se edita.

## 1. Punto 1 (Inicio): no se reprodujo a 1280 px
- En la copia local, a 1280, 1366 y 1440 px las tarjetas van en columna y ninguna etiqueta se corta.
- El corte solo se reprodujo a 1600 px y con pastillas de texto largo puestas a mano (por ejemplo «312 clientes»). No eran cifras reales.
- Se corrigió ese mecanismo, en modo fila.
- **Falta saber qué tarjeta vio cortada la otra sesión a 1280 px.**
- La sonda de 1280 px sí encontró cortado «Seguimiento 3 de …» (145/140 px), en «Lo próximo» del panel derecho. No se tocó.

## 2. Punto 9 (Auditoría): se separó lo que excedía el encargo
El encargo decía «solo presentación». En esta rama queda solo:
- **Fecha:** se muestra `ts` y, si falta, `created_at`, como antes (hora UTC, sin segundos).
- Dispositivo resumido.
- Descripción debajo de la acción.
- Una sola paginación.

Se **quitaron** de esta rama:
- La carga por `created_at` (`order=created_at.desc`).
- La hora de RD.
- El filtro de fecha en hora de RD.

Esos tres cambios cambian qué registros se cargan y qué hora se ve. Quedan en la rama aparte `claude/seguros-auditoria-orden`, para que **decida el dueño**.

Por qué importa el orden (lectura de la base, sin escribir nada):
- Hay 702 registros sin `ts`, del 02-jul al 13-dic.
- Con `order=ts.desc`, esos vacíos van primero.
- Las 300 filas que se cargan salen todas de ese grupo, así que la lista no muestra lo más reciente.

Muestra real:
- `ts` viene como «2026-12-13T15:14:38.828Z».
- Los registros sin `ts` traen el user-agent crudo del iPhone (135 letras). Ahora se ven como «Móvil · iOS · Safari».

## 3. Marca de la paginación: `data-pag10=""`, no `="1"`
- El POS (`parches-pos.js`) también lee `data-pag10`. Con un valor, le pondría su paginador de 10 a Auditoría en las empresas con tienda.
- Con la marca vacía, el POS la ignora (`if(!clave) return`) y el paginador global de 15 filas sigue sin tocarla.

## 4. Revisiones nuevas
- **Buzón, pantallas bajas:** hoy el Buzón ya pasa del borde inferior y la página se desplaza, sin este cambio, a 1366×768, 1280×720 y 1440×900. Con la fila de botones en dos líneas, la fila sube de 50 a 100 px y el desplazamiento crece 50 px. El chat y su caja de escribir siguen al final, como hoy. `parches-brillo-fijo.js` solo marca el botón elegido; no le afecta.
- **Punto 7 con el menú clásico** (`nx_m2_off`, acordeón cerrado): marca bien. Bancos (pestaña 14) no tiene botón en el menú, así que se queda la marca anterior.

## 5. Lo que sigue parcial
- **Punto 2:** de 769 a unos 880 px el título sigue en 0 px. Entre 900 y 1000 px los títulos largos salen con «…».
- **Punto 4:** la tercera tarjeta baja a una segunda línea, a 1280 px y a 1440 px.
- Todo se midió en la copia local (servidor de prueba 8942, tema Stripe), no en la vista previa.
