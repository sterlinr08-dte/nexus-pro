# Limpieza de estilo de NEXUS PRO Seguros, solo visual (Claude)

- **Pedido:** llegó de la sesión de revisión con el «Allow» del dueño: 8 puntos vistos en vivo a 1440 px en tema claro. **No es permiso para publicar.**
- **Rama:** `claude/limpieza-estilo` desde `main`.
- **Alcance:** solo estilo. No toca lógica, datos, base ni control de caché.
- **Separado:** no se mezcla con la corrección de cuentas por cobrar, que espera dos respuestas del dueño.

## Qué cambió, por punto
1. **Emoji → iconos del sistema (Tabler) en Configuración.**
   - Títulos de tarjeta: ARS, Notificaciones por correo, Facturación automática, Historial, Plantilla WhatsApp, Empresas cotizantes, Agentes, Usuarios, Roles, Mis bases, Actualizaciones, Historial de versiones y Bancos.
   - Avisos (💡 ⚠️ 👤), mensajes de lista vacía, «ACTIVO/INACTIVO» de Bancos e iconos de los temas de Apariencia.
   - En Notificaciones: «HORAS» y «DÍAS» y el estado de las notificaciones del navegador.
   - Archivos: `index.html` y `parches-seguros-base.js`.
2. **Un solo botón por acción.**
   - Mayor general: se quitó «Nuevo asiento» del pie del Resumen; queda «Asiento» en la cabecera.
   - CRM: se quitó «+ Nueva tarea» de la Agenda; queda el botón principal «Nueva tarea» (`parches-crm.js`).
3. **Píldoras de filtro (Plan, Estado, Agente…) con un solo icono.**
   - Si la opción elegida trae su propio icono, se ocultan el de la categoría y el separador.
   - Se hace con las clases `nfcConOico` y `nfcCat` en `nxFiltroChip*`. El selector se subió de especificidad porque una regla global del tema forzaba los `.ti` a `inline-flex !important`.
4. **Lupa suelta en Usuarios y en el Diario.**
   - Una regla global ponía los `.ti` en `position:static` y la lupa quedaba encima del campo.
   - Ahora el buscador común (`parches-seguros-base.js`, «buscador de módulos») fija su posición con `!important`.
5. **Texto a 13 px como mínimo.**
   - Pólizas: nombre, cédula, referencia, inicio, fin, días, estado, NCF, plan y número.
   - Roles: permisos (más 44 px de alto) y «N permisos activos».
   - Notificaciones: días (44 px de alto), aviso y títulos.
   - Diario: fecha, descripción, montos y encabezados.
   - Apariencia: descripciones y «ACTIVO».
   - Notificaciones del navegador.
6. **Sin monoespaciada en:**
   - los días de Pólizas;
   - el contador de Empresa y tarifas;
   - la fecha y los montos del Diario (ahora cifras tabulares).
   - La fecha del Diario se muestra legible con `nxFechaAsientoRD`, que solo cambia la presentación. Si el valor es medianoche UTC (asientos viejos guardados como fecha) muestra la fecha tal cual (dd/mm/aaaa); si trae hora, la muestra en hora de RD.
7. **«usted» y ejemplos sin mayúsculas forzadas.**
   - Apariencia: «Elija», «su dispositivo», «Puede apagarlo cuando quiera», «solo usted», «Ábrala».
   - DGII / ARS: «Seleccione mes y año», «Escriba el nombre de la ARS».
   - Multiempresa: «Elija una empresa o módulo», «sus sistemas vendidos».
   - Inicio: «Hoy lleva… y tiene…»; también se ajustó el texto que se reemplaza si falla la carga.
   - Notificaciones: «Elija…», «Usted (admin) siempre recibe…», «use el email».
   - Los ejemplos de los campos (placeholders) de Configuración › Empresa (`#cfgPanel1`) y › Mis bases (`#cfgPanel9`) se ven como se escriben; lo que el usuario teclea no cambia.
8. **Tarjetas de «Atención prioritaria» en Clientes del mismo tamaño.** La #1 ya no es más ancha ni más alta (se quitó `.sf-fancard.top{width:254px…}`); conserva su color.

## Qué no se hizo y por qué
- **Encabezados de tabla (`th`) a 11 px:** es un estilo global de todas las tablas. Cambiarlo solo en Pólizas las dejaría desiguales, y cambiarlo en todas sale del encargo.
- **El resto del sistema sigue en mayúsculas globales** (decisión de diseño existente). Solo se tocaron los placeholders pedidos.
- **El tuteo de otras pantallas** (por ejemplo, el CRM: «Tus tareas pendientes») queda igual porque no estaba en la lista.
- **Fuera por pedido:** fecha vacía de Auditoría, saltos del Changelog, doble navegación de Configuración, tarjetas de Empresas, código interno en pagos y todo lo de números.

## Pruebas
- **App local** con datos simulados (`scripts/qa-crm-mock-server.js`, Playwright, tema clásico claro) a 1440 px: capturas de Inicio, Clientes, Pólizas, Mayor, Diario, DGII, CRM y las pestañas 1–7, 9 y 12 de Configuración. Sin errores de página.
- **Emoji visibles:** ninguno en esas pantallas.
- **Medido a 390 y 1280 px:**
  - permisos de Roles: 13 px y 44 px de alto;
  - días de Notificaciones: 13 px y 48 px de alto;
  - texto de Pólizas: 13 px;
  - lupa de Usuarios en `position:absolute`.
- **Sintaxis:** `node --check` en los 4 `.js` tocados. Los `<script>` en línea de `index.html` dan los mismos 2 falsos positivos (texto dentro de comentarios HTML) que en `main`.

## Pendiente
- La sesión de revisión lo mira en la vista previa y el dueño decide si se publica.
