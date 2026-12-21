# Publicado: login en Liquid Glass (21-dic-2026)

**Autorización:** «Publícalo» del dueño, después de ver las capturas en celular (sol, lluvia, noche y tema Linear) y en PC.

**Publicación**
- PR #632, squash a `main` → `6004e7134ba53f7440f5b2abe6b1c618226b4a76`.
- Build de Cloudflare en verde. `NX_DEPLOY` en vivo: `e911ed0c`.

**Verificado en vivo (https://nexusprord.com/)**

| Pantalla | Resultado |
|---|---|
| 390 px | `clima-noche` + foto, 25 °C |
| 390 px con tema Linear | Igual |
| 1280 px | Igual |
| Errores de página | 0 en las tres |

**Pruebas finales** (detalle en la bitácora 2026-12-21-1930 de la rama)

| Prueba | Resultado |
|---|---|
| Contraste en 5 temas y sin foto | 378 mediciones; mínimo 5.6 |
| Fluidez con la CPU 4 veces más lenta | Sol 47, noche 52 y lluvia 60 cuadros/s (antes del vidrio: 51/61/60) |
| Toques en celulares de 360–390 px | Bien |
| PC | La temperatura y el crédito no tapan la tarjeta |
| Servicio del clima caído | Funciona |
| «Reducir movimiento» | Funciona |

**Pendiente:** que el dueño lo vea en su iPhone; Safari no se probó.
