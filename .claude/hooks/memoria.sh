#!/usr/bin/env bash
# Recarga la memoria al iniciar o al compactar el chat (dueño, 21-oct-2026: «que no se te olvide lo que
# tenemos cuando se compacta»). Solo lee archivos; nunca escribe ni falla.
# El sistema recorta la salida de un hook a ~10 mil caracteres, y docs/MEMORIA.md pasa de 50 KB. Por eso
# (02-dic-2026) se carga COMPLETA solo docs/MEMORIA-ESENCIAL.md (reglas, dinero y errores; máx. 8,500 bytes)
# y después la lista de secciones de docs/MEMORIA.md. Mantener la salida total por debajo de 9,500 caracteres.
base="${CLAUDE_PROJECT_DIR:-$(pwd)}"
padre="$(dirname "$base")"
echo "=== MEMORIA de $(basename "$base") (se recarga sola al compactar). Léela antes de seguir; actualízala en cada entrega. ==="
[ -f "$base/docs/MEMORIA-ESENCIAL.md" ] && cat "$base/docs/MEMORIA-ESENCIAL.md"
if [ -f "$base/docs/MEMORIA.md" ]; then
  echo
  echo "--- Secciones de docs/MEMORIA.md ---"
  grep '^## ' "$base/docs/MEMORIA.md"
  echo "El detalle completo está en docs/MEMORIA.md: leer la sección que toque el trabajo."
fi
for repo in "$padre/nexus-pro" "$padre/bayolcell-taller" "$padre/studio-rd"; do
  [ "$repo" = "$base" ] && continue
  [ -f "$repo/docs/MEMORIA.md" ] && echo "-> Si el trabajo toca $(basename "$repo"), leer primero $repo/docs/MEMORIA.md"
done
exit 0
