# Depósito a la cuenta del dueño frente al estado de cuenta del agente: diagnóstico (Claude)

Pedido del dueño, enviado por otra sesión con su «Allow». **Solo lectura**: no se cambió código ni datos.

**Regla:** si el agente registra un cobro depositado en la cuenta del dueño, ese dinero no sale en su poder. Si lo depositó en la cuenta del propio agente, sí sale. Mientras el dueño no confirma el depósito, al agente le sale «por confirmar». Lo de «por confirmar» se dijo por voz y **falta confirmarlo en la vista previa**.

## 1. Cómo se guarda el destino
- En Transferencia o Depósito, quien registra el cobro elige «Cuenta de destino» (`#aDirectoCuenta`, `parches-seguros-base.js:5893-5945`, lista de agentes activos).
- Se envía como `p_cuenta_destino_id` a `seguros_registrar_cobro_con_entrega` (`index.html:18027, 18049, 18100`). La IA del comprobante puede sugerirla (`parches-bauche-unico.js:141-148`).
- El servidor crea `entregas_admin` con `agente_id` = dueño de la cuenta, `es_directo=true`, `cobrado_por` = el agente y `abono_id`.
- La cuenta del dueño es la del agente con cargo «admin» (`seguros_cuenta_es_del_admin`).

## 2. La solicitud y la confirmación
- `abonos.validacion_estado` nace en 'pendiente'. El dueño la confirma con `seguros_validar_pago`, que la pasa a 'validado' y llena `validado_at`.
- Al confirmar, el servidor (`seguros_acumulado_validado_agente`, vía `seguros_entrega_directa_vigente_at`):
  - cuenta el cobro al agente;
  - le resta el depósito si fue a la cuenta de otro.
  - Efecto: neto 0 si fue a la cuenta del dueño, +monto si fue a la cuenta del agente.
- Mientras está pendiente, el servidor no lo cuenta en ningún lado.

## 3. Lo que ve el agente
| Lugar | Fuente | ¿Respeta el destino? | ¿Respeta la confirmación? |
|---|---|---|---|
| «Detalles de Cobro» / «DINERO EN MANO REAL» (`renderDetallesCobro`, `parches-seguros-base.js:2238`) | Suma propia en el navegador (`calcularPorAgente`, :1634-1731) | **No** | **No** |
| Reporte diario de WhatsApp y aviso de pago validado | RPC del servidor | Sí | Sí (lo pendiente no sale) |
| Panel del formulario de cobro (`index.html:17531-17536, 17974-17975`) | Texto | Sí | No: dice «Bajo custodia de X» de inmediato |
| Custodia, tarjetas de Inicio y reporte del ciclo | RPC del servidor | Sí | Sí (solo los ve el administrador) |

## 4. Dónde se rompe (`parches-seguros-base.js`)
- **:2298** `entregas.filter(e => String(e.agente_id) === miId)`:
  - para el agente se descartan los depósitos directos a la cuenta del dueño;
  - `dirSalen` (:1672) queda en 0 y el cobro sigue contándole como suyo (:1676/:1690).
  - **Ejemplo real (Robinson, todo el historial):** la pantalla da RD$ 1,386,190 y el servidor RD$ 480,190. La diferencia de RD$ 906,000 son exactamente sus depósitos a la cuenta del dueño.
- **:1580 y :1676-1702** no miran `validacion_estado`:
  - lo pendiente cuenta como «en mano» de inmediato;
  - el ciclo se toma por `fecha` y no por `validado_at`.
- **:1666-1668**: en la vista del administrador, un depósito pendiente a su cuenta ya se resta del agente.

## 5. «Por confirmar»
- No existe para el agente: el único «Por confirmar» es el de entregas físicas en Solicitudes (:5167).
- Hoy, un depósito pendiente:
  - en «Detalles de Cobro» sale como dinero en mano;
  - en el servidor y en WhatsApp no sale;
  - en el formulario sale como «Bajo custodia de…».

## Datos de los últimos 60 días
- Cobros:
  - 93 transferencias a la cuenta del dueño cobradas por agentes (RD$ 463,000);
  - 6 a la cuenta del propio agente (RD$ 25,000);
  - 0 pendientes ahora.
- La confirmación tarda una mediana de unas 13 horas; en ese tiempo la pantalla del agente las cuenta como efectivo en mano.
- Hay 111 cobros viejos de Robinson por banco **sin** fila de destino (RD$ 535,000). `seguros_custodia_desglose_agente` los trata como suyos. Es un dato histórico y **no se toca**.

## Arreglo propuesto
- **Rama:** `claude/deposito-cuenta-dueno`. Espera la opción del dueño.
- **Alcance:** solo `parches-seguros-base.js`, «Detalles de Cobro». Sin cambios en la base ni en los datos.
