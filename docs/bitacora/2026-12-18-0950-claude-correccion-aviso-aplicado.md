# Corrección: la migración «un aviso por día» SÍ está aplicada (18-dic-2026, 9:50 a. m. RD)

Corrige el título de `2026-12-17-1300-claude-avisos-resultado-real-y-candado.md`, que dice «SIN PUBLICAR, SIN APLICAR». Esa entrada se escribió antes de aplicar y publicar; no se edita, como manda la regla de la bitácora.

- **Pedido del dueño:** «Corrige la bitácora».
- **Estado real, verificado hoy en Supabase NEXUS PRO Seguros** (`tnwsgcxurfyuszxsewsn`, solo lectura):
  - En el historial de migraciones están `whatsapp_recordatorio_manual_un_aviso_por_dia_1_columna` (versión `20261217164740`) y `whatsapp_recordatorio_manual_un_aviso_por_dia_2_funcion` (`20261217164808`). Se aplicaron el 17-dic-2026 a las 12:47–12:48 p. m. RD.
  - La columna `clientes.recordatorio_manual_en` existe.
  - La función `whatsapp_recordatorio_manual` la usa y cuenta el día en hora RD.
- **Pantalla:** publicada en `main` con el PR #626.
- **Detalle de la publicación:** la entrada `2026-12-17-1330-claude-publicado-avisos-626.md` de la rama de notas `claude/notas-unslop-publicado` (md5 de la función y SQL para deshacer).
- **No se tocó la base ni el código;** solo esta anotación.
