# 17-dic-2026 12:25 RD — «Avisos»: «Enviar aviso» con un toque (opción B del dueño) (SIN PUBLICAR)

Misma rama `claude/avisos-compacto`. Sigue a `2026-12-17-1205-claude-avisos-compacto.md`.

## Pedido
Pregunta: «A. Dejarlo así (abre el Buzón) / B. Un toque envía». El dueño respondió **«B»** (sus palabras, citadas por el servidor).

## Cambio (`parches-por-cobrar.js`, sección Atrasados de «Avisos»)
- **«Enviar aviso»:** antes de mandar, pide confirmar con la ventana del sistema (`nxConfirm`): «¿Enviar aviso por WhatsApp?», el nombre del cliente y el monto que llevará el aviso con sus meses.
- **Al confirmar:** llama `rpc/whatsapp_recordatorio_manual`, el mismo envío del servidor que usa el botón «Enviar recordatorio ahora» del Buzón. El servidor:
  - recalcula monto y meses con las facturas; nunca los recibe de la pantalla;
  - rechaza al cliente que pidió no recibir WhatsApp;
  - manda la plantilla de recordatorio por el mismo camino que el envío automático; si sale bien, ese envío anota `clientes.ultimo_aviso_atraso_en`.
- **Después de enviar:** la fila dice «Avisado hoy» (en «Avisos» y en «Cobrar») y el botón ya no deja repetirlo. También sale «Avisado hoy» si `ultimo_aviso_atraso_en` ya es de hoy. Mientras se envía, el botón dice «Enviando…» y no admite un segundo toque.
- **Avisos en pantalla:**
  - «Aviso enviado · cliente · monto».
  - Si falla: «No se envió», con el motivo («El cliente pidió no recibir WhatsApp», «Sin facturas atrasadas» o el texto del servidor). El botón queda para reintentar.
- **Casos especiales:**
  - Cliente sin número: «Poner WhatsApp», que abre su ficha.
  - Cliente que solo tiene deuda anterior: el servidor no manda aviso por eso, así que el botón abre el Buzón («WhatsApp»).
  - Si además de meses tiene deuda anterior, la ventana de confirmar aclara: «La deuda anterior no va en el aviso».
- **Sin cambios:** «Cobrar» (su botón sigue abriendo el Buzón), las pólizas y la lista de los agentes. No se cambió la base: no hay migración.

## Límite conocido
El bloqueo de «una vez al día» está en la pantalla (marca de hoy + `ultimo_aviso_atraso_en`). El servidor no lo impide: `whatsapp_recordatorio_manual` permite reenviar a propósito, como el botón del Buzón. Si se quiere el candado también en el servidor, es una migración aparte y necesita su OK.

## Pruebas (simulador, sin WhatsApp reales: la llamada al servidor se interceptó)
- **`av2.cjs` a 1280 px:**
  - Ana mostraba «Sin aviso · Enviar aviso». Al tocar salió la ventana con «Ana Martinez · Recordatorio de pago: RD$ 5,500.00 (2 meses: Ene '20, Feb '20)», sin envío todavía.
  - «Enviar» hizo 1 envío; la fila quedó «Aviso hoy · Avisado hoy» y en «Cobrar» también dice «Aviso hoy».
  - El segundo toque no hay botón para enviar.
  - «Cancelar» no envía.
  - Error de cliente que pidió no recibir: aviso «No se envió · El cliente pidió no recibir WhatsApp»; el botón queda para reintentar.
- **`av.cjs` a 390 px:** botones de 44×44, sin letra menor de 13 px, sin desborde, 0 escrituras al solo mirar.
- **Repaso de «Cobrar»:** `pc2.cjs` con cobro de 1 POST y `pc.cjs` a 390 px: bien.

## Nota
La ventana de confirmar del sistema (`nxConfirm`) sale en MAYÚSCULAS con el tema actual. Pasa en todo el sistema y no se tocó aquí.
