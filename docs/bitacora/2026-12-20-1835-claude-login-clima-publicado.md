# Publicado: login según el clima de Santiago (20-dic-2026)

**Autorización:** el dueño dijo «Publícala» y luego «Si cambia y envíalo» (usar MET Norway y publicar).

**Publicación**
- PR #630, squash a `main` → commit `0cbbaaa77c409206a4c754589ef3f640024517de`.
- Build de Cloudflare en verde. `NX_DEPLOY="0ee18522"` en vivo.
- Edge Function `clima-santiago` desplegada en `tnwsgcxurfyuszxsewsn` (versión 1, verify_jwt=false).
  - Probada sin sesión: 200, `{"ok":true,"fuente":"MET Norway","actual":{"estado":"noche","temperature_2m":25.5}}`, CORS `*`.
  - La segunda llamada salió de la caché (max-age hasta Expires).

**Verificado en vivo (https://nexusprord.com/, 390×844)**
- Sin parámetro: `clima-noche`, «26 °C Santiago» y crédito «Clima: MET Norway · CC BY 4.0».
- `?clima=lluvia`: `clima-lluvia`.
- 0 errores de página.

**Cambios finales antes de publicar** (detalle en las bitácoras 1755 y 1820 de la rama)
- Teléfonos: la temperatura va encima de la tarjeta y el crédito debajo, en el flujo. En 390×664, 375×667 y 360×640 tapaban la tarjeta y los enlaces legales.
- PC (≥1000 px): ambos van a la derecha de la tarjeta, sin añadir alto.
- La clase `on` chocaba con un estilo global que dibujaba una línea; se cambió a `lc-on`.
- Rendimiento: lluvia a 61 cuadros/s con la CPU 4 veces más lenta (390 px).

**Notas honestas**
- La caché del servidor vive en la memoria de la función. No repetir antes de `Expires` es «lo mejor posible», no está garantizado entre instancias. Con este tráfico basta.
- Si se cierra sesión sin recargar, el login vuelve con el tono de lluvia pero sin gotas hasta cambiar de pestaña. Es solo visual.
- Las condiciones de MET Norway las acepta el dueño como responsable: https://api.met.no/doc/TermsOfService

**Pendiente aparte:** el video del aire Vizzion espera la grabación de una voz humana (Anthony u otra persona).
