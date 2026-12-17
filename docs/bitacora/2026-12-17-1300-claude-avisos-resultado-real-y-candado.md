# 17-dic-2026 13:00 RD — «Enviar aviso»: espera el resultado real y un aviso por día en el servidor (SIN PUBLICAR, SIN APLICAR)

Misma rama `claude/avisos-compacto`. Sigue a `2026-12-17-1225-claude-avisos-enviar-aviso.md`.

## Pedido
La sesión de revisión encontró 2 huecos. El dueño respondió **«Mándale los dos»** (sus palabras, citadas por el servidor).
1. **Falla silenciosa:** la pantalla decía «Aviso enviado» aunque el WhatsApp fallara después.
2. **Un aviso por día:** el «una vez al día» solo lo cuidaba la pantalla.

## Fuente de verdad (leída en producción, solo lectura)
- `whatsapp_recordatorio_manual` (md5 `ddf10ca6…`) calcula monto y meses y llama `whatsapp_notificar_atraso_v2_base`. Esa función manda el pedido por `net.http_post` (pg_net, asíncrono) a la Edge Function `whatsapp-notificar-atraso-v2` (versión 12, igual a la del repo).
- La Edge Function deja una fila en `whatsapp_mensajes` (tipo `atrasado`, estado `enviado` / `error` / `sin_configurar`, con `error_detalle`). Solo si sale bien pone `clientes.ultimo_aviso_atraso_en`.
- `whatsapp_mensajes` se puede leer desde la pantalla: política `whatsapp_mensajes_lectura`, usuarios con sesión de la organización.

## 1. Pantalla (`parches-por-cobrar.js`)
- Antes de enviar se lee la última fila de `whatsapp_mensajes` del cliente.
- Después del envío, cada 2 s y hasta 40 s, se espera una fila nueva:
  - `enviado` → «Aviso enviado» y «Avisado hoy».
  - `error` → «No se envió» con el motivo («El cliente pidió no recibir WhatsApp», «El cliente no tiene WhatsApp» o «WhatsApp rechazó el envío. Intente de nuevo»). Sin marca; se puede reintentar.
  - `sin_configurar` → «No se envió · WhatsApp sin configurar».
  - Sin respuesta en 40 s → «Sin confirmación · Revise el Buzón en un momento». Sin marca.
- Mientras espera, el botón dice «Enviando…» y no admite otro toque.
- Rechazos del servidor nuevo: «Ya se avisó hoy» (marca «Avisado hoy») y «Aviso en camino · Espere un momento».

## 2. Servidor: migración `supabase/migrations/20261217170000_whatsapp_recordatorio_manual_un_aviso_por_dia.sql`
- **No está aplicada.** Se aplica solo con el «Publícalo» del dueño, la base primero y la pantalla después, en 2 partes, una llamada cada una:
  1. Columna `clientes.recordatorio_manual_en timestamptz`.
  2. Nueva `whatsapp_recordatorio_manual`: mismo cálculo de producción, más:
     - `FOR UPDATE` sobre el cliente, para que dos toques simultáneos vayan en fila;
     - rechaza si ya hubo aviso de atraso hoy, en hora de RD (`whatsapp_mensajes` enviado hoy o `ultimo_aviso_atraso_en` de hoy, que también pone el envío automático);
     - rechaza «en camino» si se pidió hace menos de 2 min y aún no hay resultado;
     - anota `recordatorio_manual_en` antes de pedir el envío.
  - Si el envío anterior falló, se puede reintentar.
- **Permisos:** `create or replace` conserva los de hoy (authenticated y service_role). Se verifican en el catálogo después de aplicar.
- **Triggers de `clientes`:** `nx_clientes_proteger_dinero` solo vigila columnas de dinero; la columna nueva no choca.
- **Botón «Enviar recordatorio ahora» del Buzón:** usa la misma función, así que queda con el mismo candado. Después de un aviso exitoso, ese día ya no manda otro al mismo cliente y muestra el motivo del servidor («No se pudo enviar el recordatorio · ya se le envió el aviso de atraso hoy a este cliente»). Si el anterior falló, deja reintentar. El envío automático no se toca: ya respeta `ultimo_aviso_atraso_en`.

## Pruebas (sin WhatsApp reales)
- **Base: `scripts/qa-aviso-un-dia/correr.sh`** (Postgres 16 local, nunca producción), 11/11 OK:
  - el primer aviso sale; un doble toque responde «en camino»; después de una falla se puede reintentar;
  - ya enviado hoy: rechazado; avisado hoy por el automático: rechazado; avisado ayer: sí sale;
  - «en camino» vencido a los 3 min: sí sale; opt-out y sin saldo: rechazados sin anotar; sin sesión: no autorizado;
  - monto y meses los pone el servidor (3,000 / 2).
  - Además, **dos sesiones a la vez** (una espera con la fila bloqueada): sesión 1 «ENVIADO», sesión 2 «en camino», **1 solo pedido de envío**.
- **Pantalla: `av3.cjs`** (servidor y `whatsapp_mensajes` simulados):
  - Ana, resultado enviado: «Enviando…» → «Aviso enviado» → «Avisado hoy», y en «Cobrar» dice «Aviso hoy».
  - Juan, resultado error: «Enviando…» → «No se envió · WhatsApp rechazó el envío. Intente de nuevo»; queda «Enviar aviso».
  - Rosa, el servidor dice «ya se le envió hoy»: «Ya se avisó hoy» y «Avisado hoy».
  - «Aviso en camino · Espere un momento».
  - Sin respuesta en 40 s: «Sin confirmación…», sin marca.
