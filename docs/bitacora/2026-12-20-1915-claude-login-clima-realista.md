# Login según el clima, más realista (20-dic-2026)

**Pedido del dueño:** en el canal del proyecto eligió la **«3»**: fotos por clima, efectos suaves y la cajita del formulario de vidrio. Rama `claude/login-clima-realista`, **sin publicar**.

**Fotos** (Unsplash, **Licencia de Unsplash**: uso comercial gratis, sin crédito obligatorio; https://unsplash.com/license)

| Clima | Foto | Autor |
|---|---|---|
| Sol | «two white wooden tables near glass window», https://unsplash.com/photos/Q0AM87PsYkE | Matt Hoffman |
| Lluvia | «a view of a city through a rainy window», https://unsplash.com/photos/9RD0bE5C9WI | Milin John |
| Noche | «Man working late at a dimly lit office desk», https://unsplash.com/photos/l12wb6pAzuQ | Vitaly Gariev |

- Archivos `login-sol|lluvia|noche.webp` (PC, 1920 px: 41, 108 y 31 KB) y `-m.webp` (celular, 900×1600: 20, 45 y 29 KB).
- Solo se baja la foto del clima que toca; en celular, la liviana.
- La foto entra con fundido cuando termina de cargar. El login no la espera: si no llega, queda el fondo de siempre.

**Efectos** (un solo canvas; se detienen si el login se oculta o la pestaña no se ve; nada con «reducir movimiento»)
- Sol: rayos de luz que se mecen despacio (CSS) y polvo flotando, más visible cerca de la luz.
- Lluvia: rayas, gotas bajando por el vidrio y un relámpago cada 8–20 s.
- Noche: luces cálidas que titilan.

**Tarjeta de vidrio**
- `.lbox` pasa a `rgba(14,18,26,.6)` (.66 de día), con desenfoque de 22 px, borde claro y brillo arriba.
- Contraste medido sobre el fondo más claro detrás de cada texto, a 390 y 1280 px:
  - Todos ≥ 4.5 (AA). El mínimo es «Inicia sesión para continuar» de día, con 4.7.
  - Títulos 7.9–19.
- El crédito «Clima: MET Norway» lleva fondo propio para leerse sobre la foto de día.

**Sol amarillo:** una regla del tema pisaba el color del ícono. Ahora sale `rgb(251,191,36)`, verificado.

**Pruebas (Playwright)**

| Prueba | Resultado |
|---|---|
| 3 climas a 390 y 1280 px | Foto correcta (`-m` en celular) |
| Íconos | Sol amarillo, lluvia celeste, luna dorada |
| Tarjeta de vidrio | Aplicada |
| Servicio del clima caído | Entra con la hora; foto igual |
| «Reducir movimiento» | Sin canvas |
| Rendimiento | 58 cuadros/s en PC; 61 con la CPU 4 veces más lenta |
| Teléfonos 360–390 px | Botones 54 px y enlaces 44 px responden al toque |
| PC 1000–1440 px | La temperatura y el crédito no tapan la tarjeta |
| Errores de página | 0 |
