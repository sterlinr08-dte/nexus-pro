# 17-dic-2026 12:05 RD — «Avisos» compacto y con las mismas cifras que «Cobrar» (SIN PUBLICAR)

## Pedido
La sesión de revisión auditó «Avisos» en vivo y propuso dos opciones. El dueño eligió **«Opción 1»** (sus palabras, citadas por el servidor): compactar las 3 secciones, con las mismas cifras que «Cobrar» y sin inhabilitados. Rama `claude/avisos-compacto`, desde `main` (`bbcf9853`).

## Cambios
- **`parches-por-cobrar.js`**
  - Nuevo `rAvisos()`, que reemplaza `window.rAvisos`: la pestaña lo llama al abrirse. Usa el mismo `calcular()` de «Cobrar», así que cada cliente tiene una sola cifra.
  - **Atrasados:** el grupo «Atrasados» de «Cobrar». Solo activos y con la deuda anterior incluida. Antes contaba unos 17 clientes, 10 de ellos inhabilitados, y no sumaba la deuda anterior.
  - **Agentes:** cuenta solo los clientes atrasados de cada agente. Antes contaba también a los que solo deben el mes actual (19 en vez de 7).
  - **«Enviar lista»:** abre WhatsApp (wa.me) con solo esos clientes y la misma cifra. La envía la persona.
  - **Pólizas por vencer:** como antes, solo activos. Dice «Vencida», «Vence hoy» o «Vence en N días».
  - **Filas finas:** nombre, detalle, monto y un botón de 44 px. En el celular el botón es solo el ícono, con `aria-label`; en la PC lleva el texto. Usa los colores de «Cobrar», en tema claro y oscuro.
  - **Microcopy:** sin la ayuda bajo el título y sin emojis; «1 mes / 2 meses» y «1 cliente / 2 clientes» en vez de «mes(es)»; etiquetas «Atrasados», «Por vencer» y «Agentes»; letra mínima de 13 px; vacíos «Nadie atrasado», «Ninguna por vencer» y «Ningún agente con atrasados».
- **`index.html`:** se quitó la ayuda bajo el título «Avisos».

## Punto 4 («Enviar recordatorio» no manda nada ni marca el aviso)
- **Diagnóstico:**
  - El botón de WhatsApp de «Cobrar» (`nxCobroWA`) también solo abre el Buzón; tampoco marca el aviso.
  - `clientes.ultimo_aviso_atraso_en` solo lo pone la plantilla de recordatorio: el envío automático, o el botón «Enviar recordatorio ahora» del Buzón (`whatsapp_recordatorio_manual`), que aparece cuando la ventana de 24 h está cerrada.
- **Qué se hizo:** «Avisos» usa ahora el mismo botón que «Cobrar» (`nxCobroWA`) y se llama «WhatsApp», no «Enviar recordatorio», para no prometer un envío que no hace. Si el cliente no tiene número, el botón dice «Poner WhatsApp» y abre su ficha.
- **Lo que queda para el dueño:** que «Avisos» mande la plantilla con un toque y deje marcado el aviso significaría enviar WhatsApp a clientes desde este botón. Se le pregunta antes de hacerlo.

## Sin cambios
- No escribe en la base; solo las mismas anotaciones de auditoría (`AGENTE_RONDA_WA`, `POLIZA_VENCER_WA`).
- No toca el estado de las facturas, ni el NCF, ni el formato del dinero.

## Pruebas (simulador)
- **`av.cjs` a 390 y 1280 px, con un cliente inhabilitado con deuda, deuda anterior de 4,500 y 2 pólizas por vencer:**
  - «Atrasados» = 3 / RD$ 17,000.00, igual que el grupo «Atrasados» de «Cobrar».
  - Agentes: 3, con un cliente atrasado cada uno.
  - Pólizas: «Vencida» y «Vence en 12 días».
  - Sin emojis ni «(s)», sin ayuda; botones de 44×44; sin letra menor de 13 px; sin desborde.
  - El botón WhatsApp abre el Buzón del cliente.
  - «Enviar lista» arma «Tienes *1 cliente* con pago atrasado, RD$ 7,500.00 …» con solo los atrasados.
  - 0 escrituras en la base.
- **Repaso de «Cobrar»:** `pc.cjs` a 390 px, `pc2.cjs` con cobro de 1 POST y `pc3.cjs` (deuda anterior): todo bien.
