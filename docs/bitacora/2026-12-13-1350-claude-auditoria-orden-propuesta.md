# 13-dic-2026 13:50 (RD) · Claude · Propuesta aparte: Auditoría ordenada por `created_at` y en hora de RD

- **Rama:** `claude/seguros-auditoria-orden`, sobre `claude/seguros-lo-roto`.
- **Estado:** sin publicar. **Decide el dueño.**
- **Por qué va aparte:** el encargo «Lo roto» era solo presentación. Este cambio altera qué registros se cargan y qué hora se ve.

## Qué cambia (`index.html`)
1. **Orden de carga:** `cargarAuditoriaSupabase` pide `order=created_at.desc` en lugar de `order=ts.desc`.
   - Hay 702 registros sin `ts` (escritos por el servidor, del 02-jul al 13-dic).
   - Con el orden por `ts`, esos vacíos van arriba y llenan las 300 filas que se cargan, así que no se veía lo más reciente.
   - `created_at` lo tienen los 5,048 registros.
   - Es solo lectura; no se escribe nada.
2. **Hora de RD:** la columna muestra la hora de RD (UTC−4). Antes mostraba la hora UTC, 4 horas adelantada.
3. **Filtro por fecha:** usa el mismo día que se ve en la columna.

## Lo que no cambia
- El archivo exportado sigue con `ts` crudo.
- La auditoría de la ficha del cliente (`cliente_id=eq…&order=ts.desc`) tiene el mismo problema y no se tocó.

## Pruebas
- Copia local con 60 registros de prueba, la mitad sin `ts`: fecha y dispositivo llenos.
- Muestra real leída de la base: `ts` «2026-12-13T15:14:38.828Z» y `created_at` con zona. Los dos se leen bien.
