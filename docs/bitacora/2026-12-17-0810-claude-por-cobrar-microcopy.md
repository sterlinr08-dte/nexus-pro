# 17-dic-2026 08:10 RD — «Por cobrar»: textos según el reglamento de microcopy (sigue SIN PUBLICAR)

> Hora corregida: la bitácora se escribió el 17-dic-2026 hacia las 8:10 a. m. de RD (12:01 UTC). Lleva un número de archivo menor que `0846-…-revision.md` aunque se escribió después de ella.

## Pedido
El dueño escribió «Recuerda el reglamento MICROCOPY».
- El reglamento es del 30-oct-2026 y vale para los 3 proyectos.
- Estaba en `bayolcell-taller/DESIGN.md`, pero **no se había copiado a NEXUS**.
- Ahora está al final de `DESIGN.md` y en una línea de `docs/MEMORIA-ESENCIAL.md`.

## Antes → después (pantalla «Por cobrar»)
| Antes | Después |
|---|---|
| «Facturas pendientes y cobros en una sola lista · ciclo del 20 de noviembre al 20 de diciembre» | «Ciclo 20 nov – 20 dic» |
| FALTA POR COBRAR / ATRASADOS 2 MESES O MÁS / VENCEN EL DÍA 20 / COBRADO EN EL CICLO (en mayúsculas) | Pendiente / Atrasados 2+ meses / Vence el 20 / Cobrado del ciclo |
| «faltan 3 días» · «vence hoy» · «cargando» | «Faltan 3 días» · «Hoy» · «Cargando» |
| Chip «Sin aviso enviado» | «Sin aviso» |
| «Agente: todos» | «Todos los agentes» |
| Grupos «Atrasados · primero el que más meses debe», «Falta este mes · vence el día 20», «Abonaron una parte · les falta el resto», «Al día · no deben nada; …» | «Atrasados 3», «Este mes 0», «Parciales 1», «Al día 4»: el número de clientes, y el mismo nombre que el chip |
| Fila: «Sin aviso enviado» | «Sin aviso» |
| «Ningún cliente coincide con este filtro.» / «Nadie debe nada ahora mismo.» | «Sin resultados» / «Nadie debe» |
| COBRO RÁPIDO · «Elija un cliente de la lista y toque Cobrar.» | «Cobro rápido» · «Toque «Cobrar» en un cliente» |
| «¿Cuánto?» / «¿Cómo pagó?» | «Monto» / «Método» |
| «Todo lo que debe» / «Un mes (Ene)» | «Todo» / «Solo Ene '20» (o «Completar Ene '20» si ya abonó una parte) |
| Nota gris fija debajo del método | Detrás de la ⓘ junto a «Método» (misma burbuja `#nxInfoTip` del sistema); dice «custodia», como en el resto del sistema |
| «Registrar RD$ 5,500» | «Cobrar RD$ 5,500» |

Los textos de la ventana de cobro de siempre no se tocaron.

## Lo que no se cambió
- **Dinero:** sigue con `fmt()` del sistema, que redondea a pesos. El reglamento pide 2 decimales, pero todo NEXUS usa `fmt()`; cambiarlo solo aquí haría que la pantalla se vea distinta. Queda anotado en `DESIGN.md` y se le pregunta al dueño.

## Pruebas
- **Batería visual (`pc.cjs`):** 390 y 1280 px, en tema claro y Glass oscuro.
  - Sin errores y sin desborde.
  - Todo lo tocable mide ≥44 px, la ⓘ incluida (44×44).
  - El buscador mide 48 px con letra de 16 px; «Cobrar RD$ …» mide 54 px.
  - La ⓘ abre la burbuja con el texto.
  - El cobro abre la ventana con el monto y el método puestos.
- **Pruebas de uso (`pc2.cjs`):** buscador con tilde, WhatsApp, ficha, «Al día» y un cobro completo (1 solo POST): todas pasan.
