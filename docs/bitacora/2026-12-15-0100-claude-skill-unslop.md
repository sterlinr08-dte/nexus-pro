# 2026-12-15 01:00 — Skill «unslop» instalada y probada en Inicio (sin publicar)

## Pedido del dueño
Reel Dg5Tt8hOOhC (presenta la skill «unslop» de heydamir). El dueño eligió «A»: revisarla, instalarla en NEXUS PRO y probarla en una pantalla, sin publicar.

## Revisión de la skill
- Origen: github.com/heydamir/unslop @ 896748a, licencia CC BY 4.0 (Damir Sokolovsky). Crédito en `.claude/skills/LICENCIAS-TERCEROS.md`.
- Son solo instrucciones + 3 guiones (`snapshot.mjs`, `story.mjs`, `story-path.mjs`): abren con Playwright la página que se les da y arman un video con ffmpeg. No envían datos fuera; solo borran su propia carpeta de cuadros.
- Se quitó `agents/openai.yaml` (es para Codex).
- Nota de instalación al inicio de `SKILL.md`: mandan las reglas del dueño (DESIGN.md, temas elegidos = marca, nada de rediseños masivos ni capas tardías, tamaños 44/48/16, proponer antes de tocar, no publicar sin «Publícalo»).
- `HERRAMIENTAS.md` (fila «Se nota hecho con IA») y catálogo de diseño en `CLAUDE.md`.

## Prueba en una pantalla: Inicio (tema Stripe, servidor de prueba, 1280 y 390 px)
Solo pasos 1–4 de la skill (revisar, nivel, dirección). **No se cambió código.**

Señales encontradas (`references/signs.md`):
| Señal | Dónde |
|---|---|
| Manchas de color borrosas en el fondo | arriba de toda la pantalla (rosa, celeste, lila); es parte del tema Stripe |
| Píldora de color en cada tarjeta | «2 pagos», «4 clientes», «50% al día», «2 meses» |
| Mini gráfica en las 4 tarjetas | barras, barra de avance, barras rojas: las 4 iguales, nada manda |
| Título repetido 3 veces | «INICIO» (mayúsculas) arriba, «Inicio / Resumen del día» en el panel, y el saludo |
| Morado en todo | logo, menú activo, día 15, barras, botón Cobrar: nada resalta |
| Dato que no se entiende | «Atrasadas 16 · 2 meses»: no dice 16 qué |
| Gráfica «Hoy, en vivo» casi vacía | línea plana con un punto a la 1 a. m. |
| Columna con una sola opción (PC) | el panel blanco solo tiene «Inicio» |

Nivel: **ligero** → modo pulido (no rediseño). Botón «Cobrar» encendido = excepción de DESIGN.md, se queda.

Dirección (5 líneas):
- Producto: oficina de cobros de seguros; se abre para saber cuánto entró hoy y a quién cobrar.
- Carácter: cuaderno de caja ordenado: serio, claro, sin adornos.
- Mundo: recibos, NCF, sello; papel claro, tinta oscura, un solo acento.
- Momentos: «Cobrado hoy» y «Lo próximo» (Cobrar / WhatsApp) son lo único que resalta.
- Firma: la cifra del día con «Ayer a esta hora» (ya existe).

## Estado
- Rama `claude/skill-unslop`. Sin PR, sin publicar. Capturas en el scratchpad de la sesión.
- Siguiente: el dueño decide si se pule Inicio (opciones en el chat) o queda solo la skill instalada.
