# 17-dic-2026 09:45 RD — «Por cobrar» pasa a llamarse «Cobrar» (SIN PUBLICAR)

## Pedido del dueño
> «Quitar la palabra por cobrar y poner COBRAR»

## Qué cambió
`parches-por-cobrar.js`: la pestaña dice «Cobrar» y el título de la pantalla también.
- En la PC la pestaña sale en mayúsculas («COBRAR») por el estilo de las pestañas.
- Los nombres internos (`panelPorCobrar`, `nx_por_cobrar_off`) no cambian, para no romper el interruptor ni las pruebas.

## Pruebas
Simulador a 390 px: las pestañas quedan «Cobrar, Facturas, Historial de pagos, Avisos, Novedades», sin errores.

## También se le explicó la diferencia
- **Facturas** = lo que se le cobra al cliente cada mes (el documento: período, NCF, PDF, anular, generar).
- **Cobrar** = quién debe y registrar el dinero que entra.
