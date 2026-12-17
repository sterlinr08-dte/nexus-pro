# 17-dic-2026 08:04 RD — «Por cobrar»: una sola bandeja en Facturas (P1 + M2) — SIN PUBLICAR

## Pedido del dueño
Muestra «Opción B» (artefacto OpcionB). Decisión: **«P1 y M2»**.
- **M2:** «Por cobrar» es la primera pestaña dentro de Facturas, en lugar de «Cobros» y «Pendientes».
- **P1:** el «Cobro rápido» elige el monto y el método. «Registrar» abre la misma ventana de cobro de siempre, ya llena; ahí van el comprobante, la cuenta, el recibo y el WhatsApp.
- Quitar «NCF» del subtítulo de Clientes y «Sin NCF» del buscador.
- Rama nueva. No publicar ni tocar datos hasta su «Publícalo».

## Qué se hizo (solo pantalla, sin migraciones)
- **Capa nueva `parches-por-cobrar.js`**, cargada al final de `parches-seguros.js` con `qv()`. Se apaga con `localStorage.nx_por_cobrar_off='1'` (vuelven «Cobros» y «Pendientes»).
- **Pestaña y panel**
  - Pestaña «Por cobrar» como primera de `#v-facturas .nxft-tabs`.
  - Se ocultan `#tabCob` y `#nxBtnPendPrev`; su código queda igual.
  - Se envuelve `switchTab`: `'cob'` y `'porcobrar'` muestran la bandeja; las demás pestañas siguen con su función original.
- **Cuatro cifras**
  - Falta por cobrar.
  - Atrasados 2 meses o más.
  - Vencen el día 20 (facturas del período `mesCorte()` y días de `nxDiasParaCorte()`).
  - Cobrado en el ciclo: los mismos abonos que el Inicio (`nxInicioAbonos` + `cicloDe`). Si falla, dice «No se pudo cargar», nunca RD$ 0.
- **Saldo por mes:** `_saldoFacturasCliente()`, la misma regla del servidor (lo pagado se aplica a los meses más viejos y la base es prima_base + prima_deps). No hay cálculo nuevo de dinero.
- **Grupos**
  - Atrasados: 2 o más meses, o un mes viejo sin abono; primero el que más meses debe.
  - Falta este mes.
  - Abonaron una parte.
- **Filtros:** chips Todos / Atrasados / Este mes / Parciales / Sin aviso enviado (`clientes.ultimo_aviso_atraso_en`), selector de agente y buscador.
- **Fila:** meses que debe, monto, último aviso, WhatsApp (`nxRecordarPago`, el mismo de «Pendientes») y Cobrar.
- **Cobro rápido**
  - En la PC va como panel al lado.
  - En el celular es una hoja desde abajo colgada del `<body>` (dentro del panel quedaba fuera de la pantalla).
  - «Registrar» llama a `abrirAbono(cid)` y, al abrir, toca el mismo botón de método que tocaría la persona (`#aMetChips`), lo que marca el botón y muestra los bancos. Después pone el monto en `#aMnt` con `nxMoney.format`.
  - **No guarda nada por su cuenta.**
- **Repintado:** con `refrescarVistaActual` y después de `regAbono`. Al cambiar de vista (`nav`) se cierra la hoja.
- **Temas**
  - El claro va por defecto; el oscuro solo con `html.tema-glass-oscuro` o `body.tema-premium`.
  - Se usa un `div` y no un `aside`, porque el tema pinta todos los `aside` de blanco.
  - El buscador lleva más fuerza de regla para ganarle al estilo de campos del Glass oscuro.
- **`index.html`**
  - «con número de póliza y NCF» → «con número de póliza».
  - En el buscador, el subtítulo de factura ya no dice «Sin NCF»: muestra el NCF solo si existe.
  - La exportación CSV no se tocó.

## Pruebas (simulador 8942, Playwright)
- 390 px y 1280 px, en tema claro (Stripe) y oscuro (Glass oscuro): sin errores de página y sin desborde horizontal.
- Medidas
  - Todo lo tocable mide ≥44 px.
  - El buscador mide 48 px con letra de 16 px.
  - «Registrar» mide 54 px.
- **«Registrar» con «Transferencia» y «Todo»:** la ventana abre con RD$ 5,500, el botón «Transferencia» marcado y los bancos a la vista.
- **«Registrar» con «Un mes»:** la ventana abre con RD$ 1,500, lo que falta del mes más viejo.
- **Sin escrituras:** la bandeja no hizo ninguna petición distinta de GET. El cobro real lo hace la ventana de siempre.

## Pendiente / nota
- Al entrar a Facturas sigue abriendo la pestaña «Facturas». Si el dueño quiere que abra «Por cobrar», es un cambio de una línea.
- Rama `claude/por-cobrar-bandeja`. **No publicado.** Espera su «Publícalo».
