# 2026-12-12 12:35 — Balance general: correcciones de la revisión y diagnóstico de cuentas por cobrar (Claude)

Sigue a `2026-12-12-1224-claude-balance-general.md`. Rama `claude/balance-general`, PR #613. **Sin publicar. No se cambió nada en vivo (ni código ni datos).**

## Pedido
La sesión de revisión (enviada por el dueño con su «Allow») pidió en la misma rama:
1. Cheques: la RPC `seguros_registrar_cobro` asienta los cobros con cheque en **1102 Cheques en tránsito**, que tampoco estaba en `CUENTAS`.
2. Asiento manual: con 1103 en `CUENTAS`, el formulario la ofrecía, pero `seguros_registrar_asiento_manual` la rechaza.
3. Cuentas por cobrar: los RD$ 259,700 de `deuda_ant` son meses facturados dentro del sistema, **no** deuda previa → **se descarta el asiento de apertura** propuesto antes. Diagnosticar el saldo, solo leyendo.

## Cambios (solo `index.html`)
- `CUENTAS`: se agrega `{cod:'1102',nom:'Cheques en tránsito',tipo:'Activo'}`. 1102 y 1103 llevan `soloSistema:true`.
- `abrirAsiento()` y la edición de asiento filtran `!c.soloSistema`: el asiento manual ya no ofrece cuentas que la RPC rechaza. No se tocó la RPC.
- Revisión de las demás cuentas: las funciones de Seguros que escriben en `asientos` usan 1101, 1102, 1103, 1201, 4101 y la lista fija del asiento manual/egreso (1101…5401, todas en `CUENTAS`). Hoy en `asientos` solo hay 1101, 1103, 1201, 4101, 5101 y 5201. Los códigos 1104, 2105, 2199, 4103 son de las funciones `pos_*` (otro módulo), no de Seguros.

## Diagnóstico de cuentas por cobrar (solo lectura)
- Contabilidad 1201: Dr 3,189,040 − Cr 3,267,450 = **−78,410**.
- Documentos: primas de facturas no anuladas 3,163,800 − cobros vigentes (abonos sin reversar) 3,020,200 = **143,600**.
- Diferencia **222,010**, explicada al peso:

| Causa | Monto | Detalle |
|---|---:|---|
| Facturas asentadas por menos de lo facturado | 121,310 | Casi todo junio 2026 (130,610): 41 facturas automáticas se asentaron en RD$ 1,790 y luego la factura se cambió a su prima real sin ajustar el asiento. Resto: mayo −10,800, julio 1,000, sept 3,000, oct −2,500. |
| Cobros asentados de más (período viejo, sin `abono_id`) | 100,700 | Mayo 2026: asientos 159,400 vs cobros 89,700 (+69,700). Junio: 434,000 vs 396,500 (+37,500), menos 6,500 de un cobro viejo cuya reversa sí quedó ligada. Julio y agosto cuadran exacto. Desde el 11-ago (cobros ligados) cuadra todo. Lo más probable: cobros borrados o corregidos en mayo–junio sin reversar su asiento (la reversa automática empezó ~24-jun). |
| **Total** | **222,010** | 143,600 − 222,010 = −78,410 ✓ |

- La revisión habla de 226,010; la diferencia de 4,000 depende de cómo se mida «lo que deben los clientes» (aquí: primas de facturas vigentes − cobros vigentes). Falta acordar esa cifra.
- `deuda_ant` no entra en la cuenta 1201 (las facturas se asientan por primas), así que no explica el saldo.

## Pendiente
- Corregir los datos (ajustes de junio y de mayo–junio) solo con autorización del dueño; no se hizo nada.
- Revisar en la vista previa y que el dueño autorice publicar.
