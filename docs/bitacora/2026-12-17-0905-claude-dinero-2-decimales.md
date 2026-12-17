# 17-dic-2026 09:05 RD — Dinero con 2 decimales en todo el sistema (SIN PUBLICAR)

## Pedido del dueño
Le pregunté: «¿Pasamos todo el sistema a 2 decimales, como pide el reglamento de microcopy, o seguimos con pesos redondos (RD$ 16,500)?».
Respondió: «1- si».

## Qué se cambió (rama `claude/dinero-2-decimales`, sacada de `main`)
- **`index.html`**
  - `fmt()` (el formato principal, ~280 usos): `RD$ 16,500` → `RD$ 16,500.00`. Redondea a centavos.
  - `fmtN()`: es el número sin «RD$» y siempre se usa para montos (estado de cuenta, mensajes de cobranza, precios de planes). También pasa a 2 decimales.
  - Recordatorio a agentes: `RD$ ${fmtN(total)}` → `${fmt(total)}`.
  - Tarjetas de «Atención prioritaria» (Clientes): el monto ya no se parte en dos líneas; si no cabe, la etiqueta («VENCIDO») baja.
- **Formatos propios de las capas que redondeaban a pesos:**
  - `parches-seguros-base.js`: `money`, dos `getFmt`, el cierre de mes `F`, `fmt` y el aviso «entregó RD$ …».
  - `parches-reporte-ciclo-agentes.js`, `parches-isla-avisos.js`, `parches-financiamiento.js`, `parches-panel-dueno.js` (3), `parches-rifas.js`.
  - Respaldos de `parches-crm.js`, `parches-costado.js` y `parches-bauche-unico.js`.
  - `parches-factura-cliente.js`: antes ponía decimales solo si existían; ahora siempre 2.
- **Sin cambios:** el POS, que ya usaba 2 decimales; los campos donde se escribe un monto (`nxMoney`); la base de datos; las plantillas de WhatsApp aprobadas.
  - Los mensajes que arma el sistema con `fmt()` sí saldrán con `.00`.

## Pruebas
- **Desbordes:** script que busca montos cortados o fuera de su caja, a 390 y 1280 px. Vistas revisadas: Inicio, Clientes, Pólizas, Detalles de cobro, Facturas, Cobros, Historial de pagos, ventana de cobro y Agentes.
  - Resultado: 0 cortados y sin desborde horizontal.
  - Lo único que marca son las tarjetas del carrusel de «Atención prioritaria», que quedan fuera de la pantalla a propósito porque se deslizan.
- **`qa-isla-avisos.mjs`:** 37 OK y 1 falla.
  - La falla («la capa carga y envuelve window.toast») también ocurre en `main` sin este cambio (comprobado con `git stash`), así que viene de antes.
  - Se actualizó la comparación que lee el monto del sistema (`RD$ 4,000.00`).

## Coordinación
- Es independiente de la rama `claude/por-cobrar-bandeja`: cada una puede publicarse sola.
- «Por cobrar» usa `fmt()`, así que también saldrá con 2 decimales cuando las dos estén en `main`.
