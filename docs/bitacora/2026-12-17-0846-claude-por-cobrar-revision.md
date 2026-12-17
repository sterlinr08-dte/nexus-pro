# 17-dic-2026 08:46 RD — «Por cobrar»: segunda pasada tras revisión (sigue SIN PUBLICAR)

Continúa `2026-12-17-0804-claude-por-cobrar-bandeja.md`. El asesor revisó la primera versión antes del «listo». Esto fue lo que se cambió.

## Lo que tenían «Cobros» y «Pendientes» y ahora vive en «Por cobrar»
| Acción vieja | Dónde quedó |
|---|---|
| Excel (`exportarCSV`) de «Cobros» | Botón «Excel» en la cabecera |
| Ver ficha del cliente (`verCliente` / `nxVerClientePend`) | Tocar el nombre del cliente |
| WhatsApp (`nxCobroWA` / `nxRecordarPago`) | Botón verde; usa `nxCobroWA`, que avisa si el cliente no tiene número |
| Filtro «Al día» y cobrar a un cliente al día (adelantos) | Chip «Al día» → botón «Adelantar», que abre la ventana de cobro de siempre |
| Filtro por agente / buscador | Igual |

Los enlaces que llamaban `switchTab('cob')` (Inicio, CRM, WhatsApp) ahora abren «Por cobrar». Ninguna pestaña se ocultaba por rol: la vista Facturas completa es la que decide quién la ve.

## Arreglos
- **Buscador:** la cabecera se pinta una sola vez y solo se repintan las cifras y la lista. Así el campo no se reemplaza al escribir (en el iPhone eso puede cerrar el teclado o romper las tildes).
- **Cifra «Cobrado en el ciclo»:** al refrescar conserva el valor anterior mientras recarga y ya no pasa por «cargando».
- **«Un mes» decía RD$ 1,500 y la ventana «Una cuota» decía RD$ 4,000.** Ahora el botón dice lo que cobra: «Un mes (Ene)» si ese mes está entero, o «Completar Ene» si ya abonaron una parte.
- **Arranque:** ya no espera al botón viejo de «Pendientes» (evita el cambio tardío de pestañas).
- **Rendimiento:** el resultado del cálculo queda guardado mientras se escribe o se filtra, y se borra al refrescar o cobrar.
  - Con 1,508 clientes y 18,016 facturas tarda 339 ms la primera vez y unos 10 ms por tecla.
  - Producción hoy tiene 119 clientes y 705 facturas (consulta de solo lectura): unos milisegundos.

## Pruebas nuevas (simulador 8942, `pc2.cjs` en el scratchpad)
1. **Buscador:** se escribió «Ána» con tilde. Es el mismo campo, conserva el foco y filtra a «Ana Martinez».
2. **WhatsApp:** abre el chat del cliente con 0 escrituras.
3. **Nombre:** abre `verCliente` con el id correcto.
4. **«Al día»:** muestra 4 clientes con el botón «Adelantar».
5. **Cobro completo en Efectivo desde «Cobro rápido» (RPC simulada):**
   - Hubo **1 solo** POST a `seguros_registrar_cobro_con_entrega`.
   - Ana desaparece de la lista.
   - «Falta por cobrar» bajó de RD$ 16,500 a RD$ 11,000.
6. **Refresco:** la cifra del ciclo no parpadeó (solo se vio «RD$ 19,000»).
7. **Rendimiento:** los números de arriba.

Batería visual: 390 y 1280 px, temas claro y Glass oscuro.
- Sin errores de página y sin desborde.
- Todo lo tocable mide ≥44 px.
- El buscador mide 48 px con letra de 16 px; «Registrar» mide 54 px.

## No incluido (decírselo al dueño)
- El botón «Avisar a los N sin aviso» de la muestra no está hecho: enviaría WhatsApp a clientes y eso necesita su OK aparte.
- Al entrar a Facturas sigue abriendo la pestaña «Facturas», no «Por cobrar».
