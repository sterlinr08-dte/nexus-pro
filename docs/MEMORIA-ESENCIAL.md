# MEMORIA-ESENCIAL — lo que la IA nunca debe olvidar (NEXUS PRO)

> Se recarga **completa** al iniciar y al compactar el chat (hook `.claude/hooks/memoria.sh`). La versión larga es `docs/MEMORIA.md`.
> Si una regla del dueño cambia o se agrega, se actualiza **aquí y en MEMORIA.md** en la misma entrega. Máximo 8,500 bytes (`wc -c`).

## 1. Forma de trabajar con el dueño
- Dueño: Sterling. No es técnico. **Siempre en español** (también avisos cortos y errores), **de usted**, sencillo, una idea por renglón, tablas para decidir.
- **Publicar a `main` solo con su OK** («publícalo», «súbelo», «ponlo en vivo»), y vale solo para esa entrega. Al terminar, preguntar con botones «Publícalo» / «Todavía no». Sin OK: rama `claude/*`.
- En una serie, seguir solo con el paso siguiente después de publicar el anterior; cada publicación pide su OK.
- **Bitácora por cada cambio:** entrada nueva `docs/bitacora/AAAA-MM-DD-HHMM-claude.md` (hora de RD). Nunca editar ni borrar una vieja.
- **Nunca suponer:** comprobar en la fuente oficial o en el sistema y decir de dónde salió. Si no se pudo, decir «no lo verifiqué».
- **Secretos** (claves, tokens, `ZERNIO_API_KEY`): nunca en frontend, logs, repo, bitácora ni chat. El dueño escribe sus claves él mismo.
- No poner IDs de modelo de IA en commits ni en PR. No conectar cuentas ni gastar sin su OK.
- **WhatsApp:** nada a clientes sin su OK; las pruebas solo a su número.
- **Skills:** leer `HERRAMIENTAS.md` al empezar cada pedido y usar la que toque sin esperar a que la nombre. Diseño: primero `DESIGN.md` y `docs/REFERENCIAS-DISENO.md`.
- **Cinco directrices visuales (dueño, 31-dic-2026, `DESIGN.md`):** espacios en múltiplos de 8; radio de adentro = el de afuera menos el espacio; una sola familia de íconos sin emojis; un solo protagonista por pantalla (un número importante sale grande una sola vez); un solo color de acento para la acción principal, verde, ámbar y rojo solo para estados.
- **Puntos de control:** en cambios no triviales, 2–3 opciones sencillas con ventajas y desventajas; él decide; al final, informe de qué cambió y qué pruebas pasaron.
- **Microcopy (30-oct-2026, `DESIGN.md`):** verbo + qué + dato («Cobrar RD$ 1,500»); avisos de 2–5 palabras; etiquetas de 1–2 palabras; ayudas detrás de la ⓘ; sin MAYÚSCULAS ni relleno; mismo nombre para lo mismo. Al entregar, tabla antes → después.
- Botones ≥44×44 px; campos 48 px con letra 16 px; botón principal 54 px; medir a 390 y 1280 px.
- Quiere **ver** el resultado (capturas a 390–430 px y en PC). Al empezar un pedido, decir en una línea si conviene el modelo normal o el más capaz.
- **Asesor automático (dueño, 06-dic-2026):** con el asesor encendido (`/advisor`, hoy Fable 5.2), consultarlo SOLO, sin que el dueño lo pida: antes de empezar un cambio delicado (dinero, base de datos, publicar, borrar o algo difícil de deshacer) y al terminar, antes de decir «listo». Decir en una línea qué recomendó si cambia el plan.
- **Dejar TODO en la memoria:** al terminar cada pedido (aunque sea de chat) anotar una línea en `docs/MEMORIA.md` + bitácora. Las decisiones del dueño van a `CLAUDE.md`, `REGLAMENTOS.md` o la bitácora: lo que solo se dijo en el chat se pierde.
- STUDIO vive en `studio-rd`: aquí solo código genérico, nunca sus datos ni su marca.

## 2. Dinero y negocio (no se negocia)
- **Los agentes no tienen comisión.** Nada de comisión en reportes, acumulados ni plantillas.
- **Ciclo de agentes: del día 20 al 20.** Un pago nunca cae en dos ciclos. Antes del día 20, el mes vigente es el anterior.
- El acumulado del agente va por la **fecha real del cobro**, no por el período de la factura (pago atrasado cobrado hoy cuenta en el ciclo de hoy).
- **Una transferencia entre agentes no es un cobro:** solo cambia la custodia. Nunca sumarla otra vez al total cobrado.
- **Custodia = cobrado + recibido confirmado − enviado confirmado** (− salidas de custodia del administrador). Lo pendiente no cuenta hasta que el receptor acepta.
- **Ya está construido** (custodia, `transferencias_agentes`, `seguros_cierres_ciclo`, `seguros_salidas_custodia`, avisos de WhatsApp del ciclo): **extenderlo, nunca crear contabilidad paralela.**
- Antes de tocar dinero, cobros, transferencias o cierres: **auditar la fuente de verdad** y evitar doble contabilización. No tocar datos históricos ni hacer reparaciones masivas sin autorización.
- Seguros: `deuda_total` = suma de primas; `deuda_anterior` es bolsa aparte; el estado de la factura es caché (resincronizar todas las del cliente); NCF atómico y sin guion.
- La cajera cobra a nombre de quien recibió el depósito. Un bauche nunca registra un pago solo: lo confirma una persona.
- Nada para ocultar ventas o vender sin factura (evasión). Se ofrecen alternativas legales.

## 3. Errores que no se repiten
- **FOUC en iPhone:** nada de rediseños masivos ni capas tardías (se revirtió en PR #311). Cambios visuales aislados, reversibles, desde el primer pintado, probados a 390 px.
- Todo `.js`/`.css` propio se carga con el número de publicación (`qv()` / `window.NX_DEPLOY`); si no, queda viejo en los teléfonos hasta un año.
- **MCP de Supabase retiene sentencias «destructivas»** (`drop`, `revoke`, `UPDATE` sin `WHERE`): no burlarlo; partir el trabajo o que el dueño lo pegue en el SQL Editor; luego verificar en el catálogo.
- Conector de Supabase: SQL largos y `apply_migration` pueden colgarse 60 s; aplicar en sentencias pequeñas.
- Pruebas de concurrencia: un `DO` con candados dejó sesiones colgadas. Cada paso confirmado va en su propia llamada.
- **Consulta que envía algo y se corta por tiempo:** revisar `pg_stat_activity` antes de repetirla (01-dic: 22 clientes recibieron el atraso dos veces). Sin `pg_sleep` largos junto a acciones con efecto; en número nuevo, tandas chicas.
- No poner backticks dentro de plantillas CSS en JS. Antes de publicar una capa, **ejecutarla**, no solo parsearla.
- Diagnosticar desde el marcado que arma el elemento, no por correlaciones del CSS o la captura.
- Pruebas `qa-*` una a la vez, nunca en paralelo.
- Zernio: `POST /v1/webhooks/settings` crea una suscripción nueva en cada llamada. Nunca llamarlo en cada apertura.
- No sacar ramas de `claude/review-claude-md-jpzk7k` ni mezclarla con `main`.
- Consultas de «quién es este usuario» van con sesión puesta y se guardan por sesión (fallo de Multiempresa, PR #556).
- No usar `confirm()` del navegador en acciones nuevas: usar `nxConfirm`.
- Doble toque en botones de dinero: usar el candado (PR #537).
- Pantallas que fallan al cargar dicen «No se pudo cargar · Reintentar», nunca «No hay…» ni RD$ 0.
- **Notas, bitácoras, pruebas y commits: nunca datos de clientes ni empleados** (póliza, cédula, teléfono, referencias). Siempre inventados.
- No dar por «sin publicar» algo sin mirar `git log` / el PR: la memoria vieja puede estar atrasada.

## 4. Dónde leer más (en `docs/MEMORIA.md`)
- Dueño y pedidos recientes del chat → «## 2. Dueño y forma de trabajar».
- Qué está en producción (módulos, builds, PR) → «## 3. Qué tenemos funcionando».
- Reglas completas de dinero y POS → «## 5. Reglas de negocio clave» y `REGLAMENTOS.md`.
- Pendientes, esperas y lo que falta del dueño → «## 7. Pendientes y esperas».
- Errores con su historia → «## 8. Errores que no se deben repetir»; POS de tiendas → «## POS de tiendas».
