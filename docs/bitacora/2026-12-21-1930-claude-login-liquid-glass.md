# Login en Liquid Glass (20/21-dic-2026)

**Pedido del dueño:** «Pon el login Liquid Glass». Luego invocó la skill `apple-design`. Revisó las capturas y dijo «Publícalo».

**Qué cambió** (`index.html`; solo con el login del clima activo)
- Tarjeta de vidrio claro estilo Apple:
  - degradado blanco muy suave sobre `rgba(12,16,24,.42)` (.5 de día);
  - `backdrop-filter: blur(30px) saturate(185%) brightness(.82)` (.7 de día);
  - borde de luz, sombras interiores y un brillo especular curvo arriba (`.lbox::after`).
- Campos, escudo, pastilla de temperatura y crédito con el mismo material.
- Skill `apple-design`:
  - vibrancia: etiquetas en 600 y subtítulo en 500;
  - entrada «materializada» (`lgMaterial`: desenfoque y escala);
  - el botón «Entrar» se hunde a `scale(.97)` al presionar;
  - `prefers-reduced-transparency` y `prefers-contrast:more` dejan la tarjeta casi sólida;
  - `prefers-reduced-motion` quita la entrada.
- Contraste en Linear: «Privacidad» y «Términos» ganaban por una regla del tema glass-oscuro (`[style*=color]:not(#tgo)`). Se subió la especificidad (`#loginScreen#loginScreen`).
- «Recordarme» quedó con su peso normal; con 600 empujaba «¿Olvidaste…?» a otra línea a 390 px.

**Pruebas (Playwright)**

| Prueba | Resultado |
|---|---|
| Contraste en 5 temas (glass-oscuro, Claro, Stripe, Apple, Linear) y sin foto, a 390 y 1280 px | 351 mediciones; mínimo **5.6** (AA 4.5) |
| Fila «Recordarme / ¿Olvidaste?» | En una línea a 390 px. A 360–375 px sigue en dos líneas, igual que antes |

**No verificado:** iPhone Safari.
