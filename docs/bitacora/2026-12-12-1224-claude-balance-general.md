# Balance general que no cuadra (Seguros) — diagnóstico y arreglo (Claude)

## Pedido
El dueño (por otra sesión, mensaje de voz): trabajar el Balance general de NEXUS PRO Seguros, que no cuadra (activos ≠ pasivos +
patrimonio y «Cuentas por cobrar» en negativo). Rama nueva, nada en vivo; la sesión del canal nexus-pro-seguros lo revisa y el
dueño autoriza la publicación.

## Fuente de verdad (solo lectura, `tnwsgcxurfyuszxsewsn`, 12-dic-2026)
- `asientos`: 1,398 renglones, débitos = créditos (RD$ 6,827,248); ninguno descuadrado.
- **Causa 1 (el descuadre):** 569 asientos usan la cuenta **1103 «Depósitos bancarios»** (cobros por depósito/transferencia de
  la RPC `seguros_registrar_cobro`), pero el plan de cuentas de la pantalla (`CUENTAS` en `index.html`) no la tenía. El Balance
  la ignoraba: faltaban **RD$ 2,652,500** de activos.
  Con 1103: Activos = 1101 157,642 + 1103 2,652,500 + 1201 −78,410 = **2,731,732**; Pasivo 0 + Patrimonio 0 + utilidad
  (ingresos 2,982,490 − gastos 250,758) = **2,731,732**. Cuadra.
- **Causa 2 (CxC negativa, −78,410):** lo cobrado contra CxC (neto 3,120,900) es mayor que lo facturado como asiento (neto
  3,042,490). Las facturas cobradas incluyen **deuda anterior** (`facturas.deuda_ant`: 259,700 en pagadas) que nunca entró como
  cuenta por cobrar inicial: se cobra (crédito a 1201) sin haberse cargado (débito). También hay facturas con primas que no
  tienen su asiento. Es un tema de datos: **no se tocó**.

## Cambio (rama `claude/balance-general`)
- `index.html`: se agrega `{cod:'1103', nom:'Depósitos bancarios', tipo:'Activo'}` al plan de cuentas. Así lo suman el Balance,
  el Mayor y los selectores de cuenta del asiento manual. No cambia datos ni RPC.

## Pendiente (decisión del dueño, no hecho)
Para que CxC no salga negativa: asiento de apertura de la deuda anterior (Dr 1201 / Cr 3201 Utilidades retenidas) por lo que se
debía antes del sistema, y revisar las facturas sin asiento. Ambos cambian datos contables: requieren su autorización.

## Pruebas
Cuadre verificado con SQL sobre los asientos reales (arriba). Falta revisión de la otra sesión y verlo en la vista previa.
