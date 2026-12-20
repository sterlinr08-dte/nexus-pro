# Login según el clima: fuente MET Norway y publicación (20-dic-2026)

Corrige y amplía `2026-12-20-1755-claude-login-clima.md`.

**Decisión del dueño**
- En el canal del proyecto eligió «Dale con el gratis»: dejar Open-Meteo, cuyo plan gratis no permite uso comercial (US$ 29/mes para comercial), y usar **MET Norway**.
- Aquí dijo «Publícala».

**Qué cambió**
- `supabase/functions/clima-santiago/index.ts` ahora usa MET Norway Locationforecast 2.0 compact (gratis también comercial, licencia CC BY 4.0). Cumple sus condiciones (https://api.met.no/doc/TermsOfService), verificadas el 20-dic:
  - User-Agent `NEXUS-PRO/1.0 https://nexusprord.com`.
  - Coordenadas de 4 decimales.
  - Caché en el servidor hasta `Expires` (mínimo 10 min) y consulta con `If-Modified-Since`.
  - Pide gzip, sigue redirecciones y solo usa HTTPS.
  - Sin «Yr» ni su logo.
- Cómo se traduce el `symbol_code` de next_1_hours:
  - rain, sleet, thunder o drizzle → lluvia;
  - `_night` → noche;
  - `_day` → sol;
  - sin sufijo → por la hora de RD.
- La temperatura sale de `air_temperature`.
- Se quitó todo lo de la llave de Open-Meteo.
- `index.html`:
  - acepta `actual.estado`;
  - nuevo crédito visible abajo a la derecha, «Clima: MET Norway · CC BY 4.0», con enlace a la licencia (13 px, 44 px de alto). Sale solo cuando hay dato real.
- Prueba real desde el equipo: api.met.no respondió 200 para Santiago (25.5 °C, «cloudy»), con Expires de 30 min.

**Pruebas (Playwright)**

| Prueba | Resultado |
|---|---|
| 3 estados a 390 y 1280 px | Correctos |
| Respuesta simulada `estado: lluvia` | Lluvia y «26 °C» |
| Servicio caído | Día/noche por la hora |
| «Reducir movimiento» | Sin canvas |
| Lluvia en PC | 57 cuadros/s |
| Botón Entrar | 54 px |
| Errores de página | 0 |
