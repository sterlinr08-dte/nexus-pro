# Memoria al día: la memoria que se recarga ya no se corta, y datos viejos corregidos — Claude

- **Pedido del dueño (02-dic-2026):** aprobó corregir la documentación desactualizada. Solo documentos y el gancho de memoria; nada de código del sistema.
- **Rama:** `claude/memoria-al-dia` (sacada de `main`). **Sin publicar y sin PR.** No toca `.js`, `.html` ni `.sql`.

## Problema principal
- El gancho `.claude/hooks/memoria.sh` imprimía solo los primeros 9,600 bytes de `docs/MEMORIA.md` (que pasa de 50 KB), porque el sistema corta la salida de un gancho a ~10 mil caracteres.
- Resultado: después de compactar el chat, la IA no veía las reglas de dinero (§5), los pendientes (§7) ni los errores que no se repiten (§8).

## Qué se hizo
1. **Nuevo `docs/MEMORIA-ESENCIAL.md`** (6,350 bytes; tope 8,500): reglas de trabajo del dueño, reglas de dinero, errores que no se repiten (uno por línea) y dónde leer más en MEMORIA.md.
2. **Gancho cambiado:** imprime MEMORIA-ESENCIAL completa, luego la lista de secciones `## ` de MEMORIA.md y la línea «El detalle completo está en docs/MEMORIA.md…». Conserva los avisos de los otros repos. Salida medida: **7,061 bytes** (`CLAUDE_PROJECT_DIR=$PWD bash .claude/hooks/memoria.sh | wc -c`).
3. `CLAUDE.md` y `MEMORIA.md` ahora dicen que se recarga MEMORIA-ESENCIAL, que MEMORIA es la versión completa y que una regla nueva se anota también en MEMORIA-ESENCIAL. No se borró ninguna regla del dueño.

## Datos viejos corregidos (cada uno comprobado antes)
| Dónde | Decía | Ahora | Cómo se comprobó |
|---|---|---|---|
| CLAUDE.md, iniciativa de acumulados | «empezar por la Fase 0» y plantillas propuestas `transferencia_agente_*`, `resumen_ciclo_admin` | Estado arriba: **construida y en producción**, con tablas, RPC, Edge y plantillas reales; extenderla, no hacer contabilidad paralela. Reglas del dueño intactas | migraciones `transferencias_agentes`, `seguros_cierres_ciclo`, `seguros_salidas_custodia`; Edge `whatsapp-resumen-ciclo-agentes`; `docs/whatsapp/PLANTILLAS.md`; los nombres `transferencia_agente_*` no aparecen en ningún archivo |
| CLAUDE.md, encargo visual WhatsApp móvil | vigente | Hecho en 59.82, PR #449 (`parches-whatsapp-movil.js`) | PR #449 unido el 06-nov |
| CLAUDE.md, build `5850` y plantillas conocidas | estado actual | Marcados como históricos; plantillas vigentes en `docs/whatsapp/PLANTILLAS.md` | build 6084 en `parches-seguros.js`; PR #594 unido el 01-dic |
| AGENTS.md §4 | producción 59.22; 59.23 «lista para publicar»; 59.54 «sin publicar»; iniciativa en Fase 0; encargo móvil abierto | Línea nueva al día (build 6084, PR #594) y lo demás marcado como publicado o historia | `version.json` (59.24 actual), `nx_p7_pane_off` en `index.html`, PR #449 |
| AGENTS.md, orden de lectura | `TRASPASO-CLAUDE.md` como estado | Primero MEMORIA-ESENCIAL y MEMORIA; TRASPASO es histórico | — |
| AGENTS.md, migración del fiado | «NO está aplicada» | «No estaba aplicada al 07-oct; prueba 9/9 OK; **verificar en la base**» | bitácoras `2026-10-07-1122` y `-1125` |
| MEMORIA.md | 59.74 sin publicar | Publicada, PR #427 | PR unido el 30-oct |
| MEMORIA.md | caché de Cloudflare sin publicar | Publicada, PR #403 | PR unido el 25-oct |
| MEMORIA.md | `claude/version-auto` en rama | En `main`, PR #404 | PR unido el 25-oct |
| MEMORIA.md | título §3 «producción = 59.82, PR #449» | build 6084, PR #594 | ver arriba |
| MEMORIA.md | Premium Blue vigente | Retirado en PR #563 | PR unido el 27-nov |
| MEMORIA.md | `script#nxTemaStripeOn` | `script#nxTemasPaletaOn` | el primero no existe en el código |
| MEMORIA.md | iniciativa y encargo móvil como pendientes | Hechos | ver arriba |
| MEMORIA.md | — | Notas: `seguros_generar_factura_manual` no tiene migración en el repo; `ai-content-generar` sigue como función vacía en el repo; `precio_volumen` sin aplicar según la última bitácora (verificar) | `grep` en `supabase/` |
| HERRAMIENTAS.md | `skill-creator`, `analizar-instagram`, `precios-competencia` como si estuvieran aquí | Marcadas: las dos últimas solo en bayolcell-taller; `skill-creator` es skill del sistema | `ls .claude/skills/` |
| HERRAMIENTAS.md | faltaban instaladas | Sección nueva: `design-taste-frontend`, `the-architect`, `ad-creative`, `figma`, `pr-to-video`, `gstack-unfreeze`, `i-have-adhd`, `seo/`, `seo-geo/`, `LICENCIAS-TERCEROS.md` | `ls .claude/skills/` |

## Lo que NO se pudo verificar (falta mirar la base o Supabase)
- Si la migración del fiado `20261007120000` está aplicada.
- Si la columna `pos_productos.precio_volumen` existe en la base.
- Si `ecf-mseller` con `pos_ecf_autorizadas` está desplegada.
- Si ya se borraron las Edge de diagnóstico `nx-cf-dominio` y `nx-env-nombres`, y si se rotó la clave de Cloudflare.
- Origen de la skill `i-have-adhd` (no hay bitácora de su instalación).

## Siguiente paso
- Que el dueño revise la rama y diga «Publícalo» si está de acuerdo.
- En otra sesión, revisar en la base los 4 puntos sin verificar (con el modelo más capaz si toca dinero).

## Verificado en la base (02-dic-2026, solo lectura, proyecto tnwsgcxurfyuszxsewsn)
- `seguros_generar_factura_manual`: **existe** en la base, pero no tiene archivo de migración en el repositorio.
- Fiado POS: la migración `20261007120000` no figura en el historial. Sin embargo, las funciones `pos_fiado_registrar_abono` y `pos_fiado_eliminar_abono` **existen**, así que se aplicó por otra vía.
- `pos_productos.precio_volumen`: **no existe**. `parches-pos-volumen.js` está cargado, pero si falta la columna solo muestra un aviso y no envía nada: la función de precio por cantidad está apagada, no rota. Para activarla hay que aplicar la migración `…_PROPUESTA` con el OK del dueño.
