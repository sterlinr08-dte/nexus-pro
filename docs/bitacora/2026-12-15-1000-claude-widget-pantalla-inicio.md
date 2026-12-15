# 15-dic-2026 · Claude · Widget de pantalla de inicio para NEXUS PRO (decisión: ícono)

## Pedido y decisión
- **Pedido:** el dueño quería un widget para la pantalla de inicio del iPhone con NEXUS PRO.
- **Límite:** un widget de la app de Claude no puede mostrar el dinero de una empresa sacado de su sistema de cobros o contabilidad, ni siquiera con una tarea programada.
- **Opciones:** se le mostraron 3, con maqueta:
  - A, el ícono de NEXUS PRO;
  - B, un widget de seguimientos del día, sin montos;
  - C, una lista que él marca.
- **Eligió A.**

## Comprobado en vivo (nexusprord.com)
- `apple-mobile-web-app-capable` está activo: abre a pantalla completa.
- Título: «NEXUS PRO».
- Íconos `apple-touch-icon` de 180, 152, 120 y 76 px; el de 180 responde HTTP 200.
- `manifest.json`: `display: standalone`, `start_url: index.html`.
- No hizo falta cambiar nada en el sistema.
