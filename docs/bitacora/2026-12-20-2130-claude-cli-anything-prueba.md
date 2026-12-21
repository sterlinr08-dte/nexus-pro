# CLI-Anything: revisión e instalación de prueba (20/21-dic-2026, hora RD)

**Pedido del dueño**
- Mandó un reel sobre CLI-Anything (HKUDS/CLI-Anything) y pidió revisarlo, «también para Duet».
- Ante la recomendación de no instalarlo, dijo «Instálalo».

**Revisión (agente, solo lectura)**
- Proyecto real de la Universidad de Hong Kong: Apache-2.0, unas 75 mil estrellas, último cambio el 20-nov-2026.
- Genera comandos (Click, salida JSON) más una skill, para que la IA maneje programas por código. No son MCP, como decía el reel.
- Varios no usan el programa que nombran: el de GIMP usa Pillow y el de Audacity usa sox.
- Riesgo principal: `cli-hub install` baja paquetes de un registro público abierto a la comunidad.

**Instalación hecha (aislada)**
- Solo la pieza de Blender (`blender/agent-harness`, cli-anything-blender 1.0.0).
- Copia de `git clone --depth 1` (commit 34f5195), instalada en un entorno virtual dentro del scratchpad de la sesión.
- **No** se usó `cli-hub` ni el registro público, **no** se instaló como plugin de Claude Code y **no** se tocó ningún repositorio ni configuración.
- Revisión del código antes de instalar: solo ejecuta `blender` y a sí mismo (`subprocess`). Sin llamadas de red, sin telemetría, sin `eval`/`exec`.
- Blender 4.2.3 LTS oficial (download.blender.org) en el scratchpad, con permiso puntual del dueño.

**Pruebas**
- 228 de 239 pasan. Las 11 que fallan usan EEVEE, que necesita `libEGL` (no hay tarjeta de video). No es falla del proyecto.
- Prueba práctica con la escena del teléfono:
  - `render execute` solo genera el script; hubo que correr Blender aparte (7 s por cuadro con Cycles).
  - El resultado quedó tosco: sin materiales ni bisel y con otra convención de tamaños.
- Comparación: el mismo trabajo hecho con `blender -b --python` directo (mismo día) quedó mejor y con menos pasos.

**Conclusión:** funciona, pero no aporta frente a usar Blender directo. Queda solo en la máquina de trabajo temporal; desaparece con la sesión.

**Pendiente:** archivar la sesión de prueba aparte `session_01GnKb7NMW1xHYHzk9vEdSx8`. Se detuvo cuando el dueño dijo «Espera»; espera su decisión.
