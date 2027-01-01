# 2026-12-31-2239 · Claude · Logos de bancos desde la propia página

- **Pedido del dueño:** «Sí, arréglalo y publícalo».
- **Cambio:** en `parches-seguros-base.js` los logos de Popular, BHD y Banreservas salen de `/logos/` en nexusprord.com y ya no de GitHub. Son los mismos archivos.
- **Prueba:** las funciones reales pintan los tres logos y no piden nada a GitHub.
- **Queda igual:** `index.html` conserva GitHub solo como respaldo si falla `version.json` de la página; si ese respaldo no responde, no pasa nada.
- **Regla:** en notas, bitácoras y pruebas no van datos de clientes; siempre datos inventados.
