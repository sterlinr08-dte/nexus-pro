# Plantillas de WhatsApp de NEXUS PRO Seguros (texto exacto)

Guardadas el 01-dic-2026 al recrearlas en la cuenta nueva (809-519-4877). Categoría UTILITY, idioma `es`, solo cuerpo.
Si otra vez se pierde la cuenta de WhatsApp, se recrean desde aquí (`POST https://zernio.com/api/v1/whatsapp/templates`).

## `pago_pendiente_validacion_agente_v2`

Fuente: código.

```text
Hola {{1}}. Tienes un pago pendiente de validar en NEXUS PRO por RD$ {{2}}. Cliente: {{3}}. Revisa el módulo Pagos por validar.
```

Ejemplo de variables: ["ROBINSON", "4,500.00", "JUAN PEREZ"]

## `pago_validado_resumen_agente`

Fuente: código.

```text
Hola {{1}}. Validaste un pago de RD$ {{2}}. Tu monto acumulado validado en NEXUS PRO es RD$ {{3}}. Puedes consultarlo en el módulo de pagos.
```

Ejemplo de variables: ["ROBINSON", "4,500.00", "18,750.00"]

## `transferencia_confirmada_emisor`

Fuente: código.

```text
Hola {{1}}. Tu transferencia de RD$ {{2}} a {{3}} fue confirmada. Tu monto acumulado en NEXUS PRO ahora es RD$ {{4}}. Consulta el detalle en NEXUS PRO.
```

Ejemplo de variables: ["ROBINSON", "20,000.00", "ESTERLIN", "5,000.00"]

## `transferencia_recibida`

Fuente: código.

```text
Hola {{1}}. Recibiste una transferencia de {{2}} por RD$ {{3}}. Tu monto acumulado en NEXUS PRO ahora es RD$ {{4}}. Consulta el detalle en NEXUS PRO.
```

Ejemplo de variables: ["ESTERLIN", "ROBINSON", "20,000.00", "60,000.00"]

## `transferencia_admin_resumen`

Fuente: código.

```text
Hola {{1}}. Transferencia entre agentes confirmada en NEXUS PRO: {{2}} transfirió RD$ {{3}} a {{4}}. Consulta el detalle en NEXUS PRO.
```

Ejemplo de variables: ["ESTERLIN", "ROBINSON", "20,000.00", "MARIA"]

## `cierre_ciclo_fallido`

Fuente: código.

```text
Hola {{1}}. El cierre automático del ciclo {{2}} no se completó en NEXUS PRO. Motivo: {{3}}. Revisa el sistema para resolverlo.
```

Ejemplo de variables: ["ESTERLIN", "2026-08", "diferencia de reconciliacion en ROBINSON"]

## `pago_validado_agente_ciclo`

Fuente: código.

```text
Hola {{1}}. Se validó un pago de RD$ {{2}} del cliente {{3}} en NEXUS PRO. Cobrado en este ciclo: RD$ {{4}}. Acumulado de ciclos anteriores: RD$ {{5}}. Consulta el detalle en el sistema.
```

Ejemplo de variables: ["ROBINSON", "4,500.00", "JUAN PEREZ", "25,000.00", "140,000.00"]

## `pago_validado_admin_ciclo`

Fuente: código.

```text
Hola {{1}}. El agente {{2}} validó un pago de RD$ {{3}} del cliente {{4}} en NEXUS PRO. Cobrado por el agente este ciclo: RD$ {{5}}. Acumulado de ciclos anteriores: RD$ {{6}}. Consulta en el sistema.
```

Ejemplo de variables: ["ESTERLIN", "ROBINSON", "4,500.00", "JUAN PEREZ", "25,000.00", "140,000.00"]

## `reporte_diario_agente_v2`

Fuente: código.

```text
📊 *Cierre del día — {{1}}*
Hola {{2}}, este es tu resumen de hoy en NEXUS PRO.

💰 *DINERO DEL CICLO ({{3}})*
• Tenías al empezar el ciclo: RD$ {{4}}
• Cobraste en este ciclo: RD$ {{5}}
• Entregaste a administración: RD$ {{6}}
• *Queda en tu poder: RD$ {{7}}*
(Efectivo RD$ {{8}} · Banco RD$ {{9}})

📅 Ciclo anterior cobraste: RD$ {{10}}

👥 *TUS CLIENTES*
• Atrasados: {{11}} — deben RD$ {{12}}
• En proceso: {{13}}
• Nuevos hoy: {{14}}

⚠️ *COBRAR PRIMERO*
1. {{15}}
2. {{16}}
3. {{17}}
Otros atrasados: {{18}} (ver NEXUS PRO)
```

Ejemplo de variables: ["01/10/2026", "JUAN", "20 sep–20 oct", "333,190", "93,500", "80,000", "346,690", "190,500", "156,190", "264,500", "14", "52,300", "2", "0", "María Pérez — 3 meses — RD$ 9,000", "Pedro Gómez — 2 meses — RD$ 6,000", "Luis Díaz — 1 mes — RD$ 3,000", "11"]

## `reporte_diario_admin`

Fuente: código.

```text
📊 *Cierre del día — {{1}}*
Hola {{2}}, este es el resumen de hoy en NEXUS PRO.

🏢 *NEGOCIO ({{3}})*
• *Total cobrado: RD$ {{4}}*
• Ciclo anterior: RD$ {{5}}

💰 *TU DINERO*
• Tenías al empezar el ciclo: RD$ {{6}}
• Cobraste: RD$ {{7}}
• Recibiste de agentes: RD$ {{8}}
• *En tu poder: RD$ {{9}}*
(Efectivo RD$ {{10}} · Banco RD$ {{11}})

👥 *TUS CLIENTES*
• Atrasados: {{12}} — deben RD$ {{13}}
• En proceso: {{14}} · Nuevos hoy: {{15}}

⚠️ *COBRAR PRIMERO*
1. {{16}}
2. {{17}}
3. {{18}}
Otros atrasados: {{19}}

🧑‍💼 *AGENTE: {{20}}*
• Cobró: RD$ {{21}}
• Te entregó: RD$ {{22}}
• En su poder: RD$ {{23}}
• Atrasados: {{24}} — deben RD$ {{25}}
• En proceso: {{26}}

El detalle completo está en NEXUS PRO.
```

Ejemplo de variables: ["01/10/2026", "ANA", "20 sep–20 oct", "217,000", "409,300", "1,402,310", "123,500", "80,000", "1,605,810", "88,900", "1,516,910", "13", "41,200", "2", "0", "Luis Díaz — 4 meses — RD$ 12,000", "Rosa Peña — 2 meses — RD$ 8,000", "Juan Cruz — 1 mes — RD$ 6,500", "10", "JUAN", "93,500", "80,000", "346,690", "14", "52,300", "2"]

## `acumulado_agentes_diario`

Fuente: código.

```text
📊 *ACUMULADO POR AGENTE*
📅 Ciclo {{1}}
🕖 Cierre del {{2}}

━━━━━━━━━━
👤 *{{3}}*
Cobrado en el ciclo: *RD$ {{4}}*
Cobrado hoy: *RD$ {{5}}*
Clientes que pagaron hoy, de mayor a menor:
{{6}}
{{7}}
{{8}}
{{9}}
{{10}}
{{11}}
{{12}}
{{13}}
━━━━━━━━━━
👤 *{{14}}*
Cobrado en el ciclo: *RD$ {{15}}*
Cobrado hoy: *RD$ {{16}}*
Clientes que pagaron hoy, de mayor a menor:
{{17}}
{{18}}
{{19}}
{{20}}
{{21}}
{{22}}
{{23}}
{{24}}
━━━━━━━━━━
💰 *TOTALES*
Ciclo: *RD$ {{25}}*
Hoy: *RD$ {{26}}*

ℹ️ Cada pago cuenta en el ciclo del día en que se cobró o se validó (del 20 al 20). Lo que un agente le entrega a otro no se suma otra vez. Si no caben todos los clientes, ve el resto en NEXUS PRO.
```

Ejemplo de variables: ["20 sep–20 oct", "01/10/2026", "JUAN", "123,500", "39,500 · 8 clientes", "1. Ana Gómez — RD$ 6,500", "2. Orlando Reyes — RD$ 6,500", "3. Yesenia Siri — RD$ 5,000", "4. Ángel Bueno — RD$ 4,500", "5. Luis Pimentel — RD$ 4,500", "6. Nuris Pérez — RD$ 4,500", "7. Rey De Oleo — RD$ 4,000", "8. Domingo De Los Santos — RD$ 4,000", "PEDRO", "93,500", "28,000 · 8 clientes", "1. Ana Gómez — RD$ 6,500", "2. Orlando Reyes — RD$ 6,500", "3. Yesenia Siri — RD$ 5,000", "4. Ángel Bueno — RD$ 4,500", "5. Luis Pimentel — RD$ 4,500", "6. Nuris Pérez — RD$ 4,500", "7. Rey De Oleo — RD$ 4,000", "8. Domingo De Los Santos — RD$ 4,000", "217,000", "67,500"]

## `factura_generada_v2`

Fuente: texto de mensajes ya enviados (verificado contra whatsapp_hilo_mensajes).

```text
Hola {{1}}, se generó tu factura por RD$ {{2}} correspondiente a {{3}}.

Puedes depositar en cualquiera de estas cuentas, todas a nombre de Esterlin Espinal:
• BHD — Ahorros — 24877470011
• Popular — Ahorros — 773351036
• Banreservas — Ahorros — 0600511654

Al depositar, envíanos el comprobante por aquí para que lo apliquemos a tu cuenta.
```

Ejemplo de variables: ["Juan Pérez", "6,500.00", "noviembre 2026"]

## `recordatorio_atraso`

Fuente: texto de mensajes ya enviados (verificado contra whatsapp_hilo_mensajes).

```text
Hola {{1}}, tienes un balance pendiente de RD$ {{2}} correspondiente a {{3}} de atraso en tu póliza de seguro. Por favor realiza tu pago para evitar la suspensión de tu cobertura.
```

Ejemplo de variables: ["Juan Pérez", "4,500.00", "1 mes (octubre)"]

## `pago_confirmado_periodo_v2`

Fuente: texto de mensajes ya enviados (verificado contra whatsapp_hilo_mensajes).

```text
Hola {{1}}, confirmamos tu pago de RD$ {{2}} correspondiente a {{3}}. Tu saldo pendiente actual es de RD$ {{4}}. Gracias por tu pago.
```

Ejemplo de variables: ["Juan Pérez", "4,000.00", "Noviembre 2026", "0.00"]

## `entrega_confirmada`

Fuente: texto de mensajes ya enviados (verificado contra whatsapp_hilo_mensajes).

```text
Hola {{1}}, confirmamos que registraste un depósito de RD$ {{2}} a tu cuenta. Tu monto acumulado disponible en NEXUS PRO es de RD$ {{3}}. Gracias por tu gestión.
```

Ejemplo de variables: ["ROBINSON", "4,000.00", "25,000.00"]

## `resumen_ciclo_agente`

Fuente: texto de mensajes ya enviados (verificado contra whatsapp_hilo_mensajes).

```text
Hola {{1}}, resumen del ciclo cerrado {{2}}:

*Cobrado:* RD$ {{3}}
*Entregado a admin:* RD$ {{4}}
*Transferido:* RD$ {{5}}
*Recibido:* RD$ {{6}}
*Saldo final:* RD$ {{7}}

*Ciclo anterior ({{8}}):*
Cobrado: RD$ {{9}}
Saldo final: RD$ {{10}}

*Nuevo ciclo {{11}}:*
Saldo inicial: RD$ {{12}}

— NEXUS PRO Seguros
```

Ejemplo de variables: ["ROBINSON", "2026-10", "277,000.00", "218,000.00", "0.00", "0.00", "441,690.00", "2026-09", "214,000.00", "382,690.00", "2026-11", "441,690.00"]

## `alerta_error_sistema`

Fuente: código.

```text
Alerta de sistema: se detectó un error nuevo en {{1}}. Detalle: {{2}}. Ambiente: {{3}}. Puedes revisarlo aquí: {{4}} — Aviso automático de NEXUS PRO.
```

Ejemplo de variables: ["NEXUS PRO", "TypeError: no se pudo leer el cliente", "produccion", "https://esterlin-espinal.sentry.io/issues/123/"]

## `aviso_nuevo_numero`

Fuente: texto elegido por el dueño el 01-dic-2026 (opción «C · Con cuentas de banco»). Avisa a los clientes del número nuevo.

```text
Hola {{1}}, te informamos que Corredores de Seguros JM tiene un nuevo número de WhatsApp: 809-519-4877. El anterior ya no está en servicio.

Nuestras cuentas para depositar siguen siendo las mismas, a nombre de Esterlin Espinal:
• BHD — Ahorros — 24877470011
• Popular — Ahorros — 773351036
• Banreservas — Ahorros — 0600511654

Envíanos tu comprobante por este número.
```

Ejemplo de variables: ["Juan Pérez"]
