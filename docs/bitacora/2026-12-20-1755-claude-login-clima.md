# Login de NEXUS PRO según el clima de Santiago (20-dic-2026)

**Pedido del dueño:** «En el Loging de nexus pro vamos a montar dependiendo el Clima» (canal del proyecto, 4:29 PM). La otra sesión le dio 2 opciones y eligió **«Opción 1»**: clima real de Santiago sin pedir ubicación; el login nunca espera al clima.

**Qué se hizo (rama `claude/login-clima`, SIN publicar)**
- `index.html`:
  - Capas nuevas dentro de `#loginScreen`: `.lclima-sol`, `.lclima-noche`, `.lclima-lluvia`, `<canvas id="lclimaLluvia">` y la pastilla de temperatura `#lclimaChip` («27 °C Santiago», arriba a la derecha).
  - Estados:
    - Sol: fondo claro, luz cálida arriba.
    - Noche: luz tenue y cálida abajo.
    - Lluvia: rayas que caen y gotas que bajan por el cristal (canvas).
  - Fundido de 1 s entre estados.
  - Script en línea junto al markup:
    - Pone el estado al instante, desde el primer pintado (`?clima=sol|lluvia|noche` para demos, si no día/noche por la hora de RD).
    - Después pide el clima real sin bloquear: tiempo límite 4 s y caché de 15 min en sessionStorage.
  - Sin `navigator.geolocation` y sin scripts externos nuevos.
  - La lluvia se detiene sola si el login se oculta o la pestaña no se ve. Con «reducir movimiento» no hay lluvia animada ni fundidos.
  - Sin clase, el login queda igual que antes.
- `supabase/functions/clima-santiago/index.ts` (nueva, **NO desplegada**):
  - GET público (desplegar con `verify_jwt=false`), coordenadas fijas 19.4517, −70.6970.
  - Pide `weather_code`, `is_day` y `temperature_2m` en America/Santo_Domingo, con caché en memoria de 15 min.
  - Lluvia = códigos 51–67, 80–82 y 95–99.

**Licencia de Open-Meteo:** gratis solo para uso no comercial; NEXUS PRO es comercial.
- Con el secreto `OPEN_METEO_API_KEY` (plan de pago, decide el dueño) la función usa `customer-api.open-meteo.com`.
- Sin llave responde `ok:false` y el login usa día/noche por la hora.
- `CLIMA_PERMITIR_GRATIS=1` existe solo para pruebas.
- La llave nunca va al navegador.

**Pruebas (Playwright, local)**

| Prueba | Resultado |
|---|---|
| 390 y 1280 px, `?clima=sol/lluvia/noche` | Clase correcta desde el inicio |
| Clima real simulado (código 63) | Lluvia y «27 °C» |
| Servicio caído | Día/noche por la hora; sin pastilla; formulario disponible al instante |
| «Reducir movimiento» | El canvas no se activa |
| Lluvia en PC | 58 cuadros/s; se detiene al ocultar el login |
| Medidas | Botón Entrar 54 px; pastilla 40 px de alto (no se toca); sin errores de página |

**Pendiente**
- Que el dueño vea la vista previa y diga «Publícalo».
- Desplegar `clima-santiago`.
- Decidir el plan de pago de Open-Meteo. Sin él, solo día/noche.
