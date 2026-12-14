# 13-dic-2026 22:05 (RD) · Claude · «Corregir el precio» no abría nada (Facturas y ficha de la cliente)

## Pedido
- **Qué fallaba:** en Facturas, «Corregir el precio», y en la ficha de la cliente, «Precio», no abrían nada.
- **Dónde se probó:** el 13-dic-2026, como administrador, con dos facturas de noviembre 2026:
  - YOHANNA JOSEFINA REYES PEÑA, B0200000966, RD$ 4,000;
  - DILENIA VALERIO VARGAS.
- **Para qué se necesita:** la factura de YOHANNA debe pasar de RD$ 4,000 a RD$ 4,500 para aplicarle su pago.

## Diagnóstico
- `nxEditarPrecioFactura` pedía el monto con `prompt()`, la ventanita del navegador.
- En la copia local (Playwright), el clic **sí** llega a `prompt()`: el navegador registra el diálogo.
- Algunos navegadores no muestran esas ventanitas y devuelven «cancelado» sin ningún error:
  - el que usan las pruebas automáticas;
  - Chrome, cuando se marcó «no dejar que esta página abra más diálogos».
  - Por eso no salía nada en el registro de errores.
- La pregunta siguiente, «¿precio permanente?», usaba `confirm()` y tenía el mismo problema.
- **Segundo fallo,** al pasar a ventanas propias de la app: la ficha de la cliente (`#csPanel`) está en el nivel 600 en PC y 10702 en el celular. Las ventanas de la app quedaban **detrás**.

## Cambio (solo `index.html`)
- **Ventana nueva `nxPedirPrecio()` en lugar de `prompt()`:**
  - título, detalle (cliente, mes, precio actual) y campo de 48 px con letra de 16 px;
  - botones «Cancelar» y «Corregir precio» de 54 px, distintos en todos los temas;
  - Enter acepta y Esc cancela.
- **La pregunta «¿Usar este precio desde ahora?»** usa `nxConfirm` en lugar de `confirm()`, con «Sí, desde ahora» y «No, solo este mes».
- **Las dos ventanas suben al nivel 10750** solo en esta acción, para verse encima de la ficha. Al cerrar, la de confirmación vuelve a su nivel.
- **No cambia:** la misma RPC `seguros_corregir_precio_factura`, los mismos permisos y las mismas validaciones. El PATCH de `precio_titular` solo ocurre si se elige «Sí».

## Pruebas (copia local, servidor de prueba 8942, tema Stripe; las llamadas al servidor se interceptaron, no se tocó ningún dato)
- **Menú de Facturas, a 1280 y 390 px:**
  - la ventana abre con el foco en el campo;
  - al escribir 4,500 se llama a la RPC con `p_nuevo_monto_mes: 4500`;
  - sale la pregunta «¿Usar este precio desde ahora?».
  - No se abrió ninguna ventana del navegador.
- **Botón «Precio» de la ficha, a 1280 y 390 px:** la ventana y la pregunta quedan **encima** de la ficha (comprobado con `elementFromPoint`).
- **Cancelar y Esc** cierran sin llamar a la RPC. **Enter** acepta.
- Capturas a 1280 y 390 px. 0 errores de página.

## Datos reales (solo lectura)
- B0200000966 · 11/2026 · Pendiente · prima_base 4000 · total 4000 · cliente YOHANNA, `precio_titular` 4500.
- La corrección a 4,500 la hace el dueño desde la app cuando esto esté publicado. La RPC exige sesión de administrador.
- **Visto, no tocado:** la factura de noviembre de DILENIA (B0200001009) tiene prima 4000 y total 8000.

## Estado
- Rama `claude/corregir-precio-dialogo` desde `main`.
- Sin publicar; espera el «Publícalo».
