# 2026-12-17 — Publicado: estado de facturas en el servidor (PR #621)

- El dueño escribió «Publícalo» en su canal de seguros, justo después de la revisión de la rama que proponía primero la base y después la pantalla. La otra sesión lo pasó copiado. Se publicó en ese orden.
- **Antes de aplicar:** `md5(prosrc)` en producción sin cambios: `b1d9dc73…`, `d0b2c2cb…` y `8eb252e3…`.
- **Base de Seguros, aplicada en 3 partes** (`seguros_facturas_estado_servidor_1a_cobro`, `…_1b_reversa`, `…_2_guardian`), con el mismo contenido que `20261217120000_seguros_facturas_estado_servidor.sql`. Verificado en el catálogo:
  - las dos funciones de cobro llaman al recálculo;
  - el guardián tiene el candado del estado;
  - permisos iguales que antes;
  - `seguros_facturas_estado_desfasado()` = **0**.
- **Pantalla:** PR #621 unido con squash, commit `70707a8`. En vivo en nexusprord.com: el HTML publicado ya trae el `resyncEstadoFacturas` que solo cambia la pantalla (comprobado al 6.º intento, unos 60 s).
- **No visto con un cobro real.** Siguiente control: después de los próximos cobros, `select * from seguros_facturas_estado_desfasado()` debe seguir en 0 y no deben aparecer renglones `RESYNC_ESTADO_FALLO` en auditoría.
