# Inicio «Lo primero, primero» (opción B), sin publicar

**Dueño, 29-dic-2026:** «B».

- **Cambio (`index.html`):** script `nxInicioBOn` y estilo `nxInicioB` al final del `<head>`. Lo cobrado hoy arriba, luego por cobrar, atrasadas y clientes; «Lo próximo» sube. Cinco tamaños de letra (12, 14, 16, 20, 32) y espacios de 8.
- **Se oculta lo repetido:** tarjeta pequeña «Cobrado hoy» (con sus barras de 7 días), gráfica «Cobros del ciclo», perfil y etiquetas de prospectos. Se siguen calculando.
- «Hoy, en vivo» pasa a llamarse «Cobrado hoy».
- **Días del corte:** la tarjeta del ciclo contaba uno menos que el aviso de arriba; ahora los dos cuentan hasta el día 20.
- **Apagar:** `NX_INICIO_B=false`, o en un equipo `nx_inicio_b_off=1`.
- **Pruebas:** 360 a 1440 px, claro y oscuro, administrador y agente, montos de un millón: sin desborde, sin montos cortados, toques de 44 px, sin saltos al cargar ni errores.
- `qa-cobro-vivo.mjs`: 19 fallos ya existen en `main`; el único nuevo era la prueba del orden viejo, actualizada. No se repitió entera después de ese cambio.
- **No toca** datos, cobros ni permisos. **Sin publicar.**
