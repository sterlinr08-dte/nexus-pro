# CLAUDE.md — NEXUS PRO Seguros

Este archivo es el **contexto de arranque obligatorio** para Claude y para cualquier sesión que trabaje en `sterlinr08-dte/nexus-pro`.

**MEMORIA (dueño, 21-oct-2026):** `docs/MEMORIA.md` resume qué tenemos, las reglas del dueño, lo pendiente y los errores que no se repiten. **Actualizarla en cada entrega**; si el dueño dice «anótalo en la memoria», va ahí. (corregido 02-dic-2026: MEMORIA.md pasa de 50 KB y el sistema corta la salida del hook a ~10 mil caracteres, así que al iniciar y al compactar el chat se recarga **completa** `docs/MEMORIA-ESENCIAL.md` —reglas del dueño, reglas de dinero y errores que no se repiten, máx. 8,500 bytes— más la lista de secciones de MEMORIA.md, que es la versión completa. Hook `.claude/hooks/memoria.sh` en `.claude/settings.json`. **Si una regla del dueño cambia o se agrega, actualizar también MEMORIA-ESENCIAL.md** en la misma entrega.)

**Punto de entrada fijo para toda IA:** `AGENTS.md` en la raíz de `main`
(`https://github.com/sterlinr08-dte/nexus-pro/blob/main/AGENTS.md`). Ahí está el orden de lectura, dónde escribir y el estado vivo.

## Proyecto

- Sistema: **NEXUS PRO Seguros**.
- Repositorio: `sterlinr08-dte/nexus-pro`.
- Rama de producción: `main`.
- Producción: `https://nexusprord.com`.
- Supabase producción: proyecto `tnwsgcxurfyuszxsewsn` — **NEXUS PRO Seguros**.
- El deploy de `main` se realiza por integración Git de Cloudflare Workers. No usar GitHub Actions para publicar.

## Regla de coordinación ChatGPT ↔ Claude

Antes de modificar el proyecto:

1. Leer este `CLAUDE.md`.
2. Leer `docs/bitacora/README.md`.
3. Leer las entradas más recientes de `docs/bitacora/` en orden cronológico.
4. Revisar el código y las fuentes reales antes de asumir cómo funciona un módulo.

### Regla obligatoria de bitácora

**Cada cambio, auditoría, decisión técnica, corrección o publicación relevante debe dejar una entrada nueva `.md` para que la otra IA conozca exactamente qué se hizo.**

Formato:

`docs/bitacora/AAAA-MM-DD-HHMM-chatgpt.md`

o

`docs/bitacora/AAAA-MM-DD-HHMM-claude.md`

Nunca editar ni borrar una entrada anterior. Si hay que corregir algo, crear una entrada nueva que haga referencia a la anterior.

Cada entrada debe incluir, cuando aplique:

- solicitud del dueño / objetivo;
- diagnóstico y fuente de verdad encontrada;
- archivos modificados;
- migraciones, RPC, triggers o Edge Functions afectados;
- rama, PR y commit;
- estado de publicación/deploy;
- pruebas realizadas;
- riesgos o pendientes;
- siguiente paso recomendado.

## Ventana de contexto y memoria de la IA (explicado al dueño, 05-oct-2026)

La **ventana de contexto** es la memoria de trabajo de la IA durante una conversación: tus mensajes y sus respuestas, cada archivo que lee (`parches-pos.js` o `index.html` ocupan mucho), los resultados de comandos, pruebas y consultas, y las imágenes o cuadros de video que revisa.

**Qué pasa al llenarse:** nunca se bloquea. Antes de llegar al 100 % el sistema **compacta** automáticamente.
- Resume la parte más vieja: qué se pidió, qué se hizo, ramas, qué está publicado y qué falta.
- Borra el texto original de esa parte.
- La conversación sigue con ese resumen más lo reciente; el dueño no tiene que hacer nada.

**Qué se conserva:** pedidos, decisiones, estado del trabajo (versiones, ramas, publicado o pendiente) y tareas abiertas.

**Qué se puede perder:** detalles finos, como el texto exacto de un archivo leído hace horas, una línea concreta, cifras de una prueba vieja o los matices de cómo se dijo algo. La IA debe **volver a leerlos** del repo o de la base; nunca debe suponerlos.

**Reglas que se derivan:**
1. Toda decisión importante del dueño se escribe en `CLAUDE.md`, `REGLAMENTOS.md` o la bitácora. Lo escrito ahí no se resume ni se pierde; lo que solo se dijo en el chat, sí.
2. La memoria de la conversación desaparece al terminar la sesión; la bitácora no. Por eso cada cambio deja su entrada en `docs/bitacora/`.
3. **Una sesión por tema grande** (por ejemplo, acumulados y transferencias, diseño o financiamiento): arranca con la memoria limpia y se pone al día leyendo `AGENTS.md`, este archivo y la bitácora.
4. Si se compacta varias veces, el resumen se vuelve más general. Si la IA parece olvidar algo acordado, el dueño puede recordárselo, y la IA debe confirmarlo contra la bitácora o el código antes de actuar.
5. Las grabaciones de pantalla y las capturas son muy útiles, pero ocupan mucho espacio: mejor cortas y al punto.

## Regla de publicación

- No publicar a `main` sin autorización explícita del dueño.
- Si el dueño dice “publícalo”, “súbelo”, “ponlo en vivo” o equivalente, se considera autorización para esa entrega concreta.
- No tocar datos históricos ni hacer reparaciones masivas sin autorización específica.
- Antes de cambios de dinero, cobros, transferencias, comisiones o cierres, auditar primero la fuente de verdad y evitar doble contabilización.

## Regla del dueño: usar SIEMPRE las skills instaladas (08-oct-2026)

> «Siempre tener en cuenta, siempre, siempre… todas las skills que hemos instalado, para las cosas que vamos necesitando o que podamos sacarle provecho según vayamos desarrollando o programando.»

**Lista completa de herramientas y conectores (skills + MCP + estado): [`HERRAMIENTAS.md`](HERRAMIENTAS.md). Leerla al empezar cada pedido.**

**Antes de empezar cualquier tarea:**
- revisar la lista de skills disponibles (`.claude/skills/` de este repo y las que anuncie la sesión);
- usar la que corresponda **sin esperar a que el dueño la nombre**;
- si una skill puede mejorar el trabajo aunque no se haya pedido (diseño, seguridad, video, revisión), proponerla o aplicarla;
- si se combinan varias, decirlo.

**Catálogo (por necesidad):**

| Necesidad | Skills |
|---|---|
| Diseño / pantallas | **Leer primero `DESIGN.md` (estilo NEXUS, igual en los 3 proyectos, 20-oct-2026)**; `design-taste-frontend` (Taste Skill: solo páginas públicas nuevas, pesada), `impeccable`, `unslop` (quitar huellas de diseño hecho con IA; propone y espera el OK, 15-dic-2026), `apple-design`, `frontend-design`, `ui-ux-pro-max`, `web-design-guidelines`, `emil-design-eng`, `review-animations`, `animation-vocabulary`, `canvas-design`; conectores `chrome-devtools` (revisar páginas en Chrome, sin estadísticas a Google) y `shadcn` (referencia de componentes) |
| Seguridad | `security-audit` (Cloudflare; auditoría completa solo si se pide), `penetration-testing-with-strix`, `fix-security-vulnerabilities-with-strix`, `ci-security-scanning-with-strix`, `managed-pentesting-with-strix`, `gstack-cso` |
| Código y revisión | `the-architect` (entrevista y plano completo antes de un proyecto o función grande, 20-oct-2026), `gstack-review`, `gstack-investigate`, `gstack-plan-eng-review`, `gstack-spec`, `gstack-health`, `ponytail*` (simplificar), `senior-architect`, `webapp-testing`, `graphify-nexus` (mapa del código, local), Agent Skills (`context-engineering`, `incremental-implementation`, `doubt-driven-development`, `debugging-and-error-recovery`, `test-driven-development`, `frontend-ui-engineering`, `performance-optimization`, `security-and-hardening` y demás de `HERRAMIENTAS.md`), `gstack-careful` / `gstack-guard` / `gstack-freeze` (seguridad al editar) |
| Video y reels | `hyperframes` (entrada) → `product-launch-video`, `embedded-captions`, `talking-head-recut`, `music-to-video`, `motion-graphics`, `slideshow`, `faceless-explainer`, `general-video`, `media-use`, `hyperframes-*`; `remotion-*`. Para personas y escenas con IA: Buzzy (MCP). Sonido (17-nov-2026): `openverse-sonidos` (buscar sonidos libres) → `real-sfx` (efectos reales en el cuadro exacto) → `earshot` (oír y comprobar) y `real-sound` (banda sonora completa). |
| Redes sociales | `ver-video-redes` (bajar y analizar reels de Instagram/TikTok por enlace) |
| Negocio | `lead-research-assistant`, `invoice-organizer`, `gstack-plan-ceo-review`, `gstack-retro` |
| Marketing, anuncios y SEO (10-oct-2026) | `product-marketing`, `copywriting`, `copy-editing`, `offers`, `marketing-psychology`, `social`, `content-strategy`, `influencer-marketing`, `image`, `sms`, `referrals`, `marketing-plan`, `competitor-profiling`, `cro`, `analytics`; anuncios `ads` + `ads-meta`, `ads-creative`, `ads-competitor`, `ads-plan`, `ads-create`, `ads-math`, `ads-budget` (solo lectura); SEO `seo-local`, `seo-maps`, `seo-technical`, `seo-page`, `seo-schema`, `seo-sitemap`, `seo-images`, `seo-content`, `seo-plan` |

**Otros repos:**
- `studio-rd`: `impeccable`, `remotion-*`, `security-audit`, `studio-automatizaciones`.
- `bayolcell-taller`: `apple-design`, `impeccable`, `nexus-*`, `security-audit`, `supabase`, `supabase-postgres-best-practices`.

**Reglas de uso:**
- HyperFrames siempre con la telemetría apagada (`HYPERFRAMES_NO_TELEMETRY=1`, `DO_NOT_TRACK=1`).
- Nunca usar `npx hyperframes usage`.
- No conectar cuentas ni gastar en servicios de pago sin el OK del dueño.
- Las skills nuevas se revisan antes de instalarlas y quedan con su bitácora.

## Referencias de diseño compartidas (dueño, 14-oct-2026)
- La lista de referencias que manda el dueño (reels y páginas: The Kitchen, Originkit, GetLayers, Stage, Raylight, MotionSites, beUI, Skecher UI…) vive en **`docs/REFERENCIAS-DISENO.md`**, **igual en los 3 proyectos** (`nexus-pro`, `bayolcell-taller`, `studio-rd`).
- **Cuando el dueño mande un reel o una página de referencia a cualquier chat, se agrega la fila en ese archivo de los 3 proyectos** (más una bitácora en cada uno), no solo en el proyecto del chat.
- **Antes de cualquier pedido de diseño, leer esa lista primero.** Un chat no puede leer la conversación de otro: solo comparten lo que queda escrito.

## Regla del dueño: tamaño de los botones (18-oct-2026)
> «Recuerda el tamaño de los botones.»

En toda pantalla nueva o rediseñada, y en celular y PC:
- **Todo lo que se toca mide al menos 44 × 44 px.** Esto incluye botones, chips, la ⓘ, la × de quitar y las casillas, contando la fila o etiqueta completa.
- **Campos de escribir:** 48 px de alto y letra de 16 px, para que el iPhone no haga zoom.
- **Botón principal** (Guardar, Cobrar): 54 px.
- **Letra mínima de los controles:** 13 px.
- **Antes de entregar:** medir con Playwright a 390 px y a 1280 px, y anotar el resultado en la bitácora.

## Estado estable reciente

### Rollback visual

El rediseño visual profesional de fases 1–4 y los hotfixes posteriores de parpadeo se revirtieron porque provocaban cambios visuales/FOUC en iPhone. El dueño confirmó que el sistema volvió correctamente al estado anterior.

- PR de rollback: `#311`.
- Commit en `main`: `39c2feb8656b55967c24f2f0f4122fa1eaf66b85`.
- Se preservaron las funciones ya existentes antes del rediseño: pagos en Solicitudes, WhatsApp, cumpleaños, automatizaciones y lógica de negocio.

### Solicitudes — pagos pendientes

Se eliminó la duplicación visual entre “Pagos pendientes de validar” y “Entregas pendientes de confirmar”. Ahora debe existir una sola cola operativa denominada:

**PAGOS PENDIENTES POR VALIDAR**

La cola reutiliza la sección operativa existente y conserva las acciones reales de confirmación/anulación. También incorpora las validaciones bancarias de `seguros_pagos_pendientes_validacion` dentro de la misma sección.

- PR: `#312`.
- Commit en `main`: `062cff2d9db00eb893257b0d926e5ad8c3cc6548`.
- Loader publicado como build `5850` (dato histórico de sep-2026; corregido 02-dic-2026: hoy las publicaciones se numeran por build, la última es la 6084 del PR #594, 01-dic-2026, y los archivos se cargan con `window.NX_DEPLOY`/`qv()`. El estado vivo está en `AGENTS.md` §4 y `docs/MEMORIA.md` §3).

## WhatsApp — plantillas conocidas

Plantillas que ya estaban enviando correctamente en los últimos registros verificados:

- `factura_generada`
- `pago_confirmado_periodo_v2`
- `recordatorio_atraso`
- `entrega_confirmada`
- `pago_pendiente_validacion_agente_v2` — **APPROVED**
- `pago_validado_resumen_agente` — **APPROVED**

Las dos plantillas de agente anteriores ya fueron aprobadas por Meta. La vigilancia automática que esperaba su aprobación ya no es necesaria.

(corregido 02-dic-2026: esta lista es de sep-2026. El 01-dic-2026 se cambió al número nuevo 809-519-4877 y se recrearon 18 plantillas, todas APPROVED; la factura usa `factura_generada_v2`. **La lista y el texto exacto vigentes están en `docs/whatsapp/PLANTILLAS.md`.**)

## Próxima iniciativa acordada — acumulados, transferencias y cierre por ciclo

> **ESTADO (corregido 02-dic-2026): YA ESTÁ CONSTRUIDA Y EN PRODUCCIÓN.** La Fase 0 se hizo el 09-nov-2026 (fases A, B y C en producción, reconciliación en cero; ver `docs/MEMORIA.md` §7). Lo que existe en el código:
> - **Transferencias:** tabla `transferencias_agentes` (pendiente → aceptada por el receptor), trigger `trg_whatsapp_transferencia_aceptada`, pantalla `parches-transferir-arrastrar.js`.
> - **Custodia y acumulado:** RPC `seguros_custodia_desglose_agente`, `seguros_acumulado_validado_agente`, `seguros_ciclo_limites`, `seguros_dia_ciclo_facturacion`.
> - **Cierre por ciclo (día 20):** tablas `seguros_cierres_ciclo` y `seguros_cierres_ciclo_agentes`; RPC `seguros_cerrar_ciclo`, `seguros_cerrar_ciclo_automatico`, `seguros_cerrar_ciclo_core`, `seguros_cierre_ciclo_admin`; resúmenes `seguros_resumen_ciclo_agente`, `seguros_resumen_ciclo_admin`; reporte `parches-reporte-ciclo-agentes.js`. Migraciones `20260910002000_seguros_cierre_ciclo_20.sql` y siguientes.
> - **Salidas de la custodia del administrador:** tabla `seguros_salidas_custodia` y RPC `seguros_registrar_salida_custodia`, `seguros_anular_salida_custodia`, `seguros_salidas_ciclo` (migración `20261109230000`, pantalla `parches-salidas-custodia.js`).
> - **WhatsApp:** Edge Function `whatsapp-resumen-ciclo-agentes` y `whatsapp_enviar_resumen_ciclo`; plantillas reales `transferencia_confirmada_emisor`, `transferencia_recibida`, `transferencia_admin_resumen`, `resumen_ciclo_agente`, `pago_validado_agente_ciclo`, `pago_validado_admin_ciclo`, `cierre_ciclo_fallido`, `acumulado_agentes_diario` (texto en `docs/whatsapp/PLANTILLAS.md`).
>
> **Trabajo nuevo en este tema debe extender lo que ya existe; nunca construir una contabilidad paralela ni plantillas duplicadas.** Pendientes conocidos (MEMORIA §7): el cierre guardado de 2026-08 difiere RD$ 8,000 del cálculo vivo; el «Consolidado» es por ciclo, no por mes calendario; mostrar las salidas en el resumen de WhatsApp del ciclo. Las reglas de negocio de abajo **siguen vigentes** (son decisiones del dueño); el plan de fases queda como historia.

El dueño quiere integrar correctamente:

1. acumulado de dinero por agente y por ciclo de facturación;
2. transferencias entre agentes;
3. notificaciones WhatsApp al emisor, receptor y administrador;
4. cierre/reporte por ciclo;
5. consolidado mensual sin duplicar ingresos.

### Principio contable obligatorio

**Una transferencia entre agentes NO es un nuevo cobro. Solo cambia la custodia del dinero.**

Ejemplo:

- Robinson cobra RD$25,000.
- Robinson transfiere RD$20,000 a Esterlin.
- Total cobrado real del negocio sigue siendo RD$25,000.
- Robinson queda con RD$5,000 en custodia.
- Esterlin pasa a custodiar RD$20,000 provenientes de Robinson.

Nunca sumar una transferencia interna nuevamente al total cobrado.

### Ecuación de custodia por agente

`Cobrado directamente + transferencias confirmadas recibidas - transferencias confirmadas enviadas = dinero actualmente en custodia`

Las transferencias pendientes no deben cambiar la custodia oficial hasta ser confirmadas por el receptor.

### Flujo esperado de transferencia

Preferencia funcional:

`Pendiente → Confirmada`

Con anulación/corrección si el sistema actual ya la soporta.

Registrar y conservar trazabilidad de:

- agente origen;
- agente destino;
- monto;
- fecha;
- ciclo/período;
- estado;
- referencias/auditoría.

### Notificaciones WhatsApp esperadas

Al confirmarse una transferencia:

- Emisor: monto transferido, receptor y saldo que queda bajo su custodia.
- Receptor: quién transfirió, monto recibido y nuevo acumulado/custodia.
- Administrador: informar si no es participante; si es receptor/emisor, evitar mensaje administrativo duplicado.

También se requiere:

- resumen del acumulado del período para cada agente;
- resumen administrativo por agente;
- cierre por ciclo;
- consolidado mensual.

Plantillas que **ya existen** para este flujo (corregido 02-dic-2026; antes aquí se proponían nombres `transferencia_agente_*` y `resumen_ciclo_admin` que nunca se crearon):

- `transferencia_confirmada_emisor` (emisor)
- `transferencia_recibida` (receptor)
- `transferencia_admin_resumen` (administrador)
- `resumen_ciclo_agente` (cierre del ciclo, por agente)
- `pago_validado_agente_ciclo` y `pago_validado_admin_ciclo` (pago validado con acumulado del ciclo)
- `acumulado_agentes_diario` y `cierre_ciclo_fallido`

No crear plantillas nuevas sin revisar primero si alguna existente cubre el mismo caso (lista completa en `docs/whatsapp/PLANTILLAS.md`).

### Regla de ciclos y atribución de pagos — decisión del dueño (11-sep-2026)

- **Los agentes no tienen comisión.** No incluir comisión en reportes, acumulados ni plantillas relacionadas con este flujo.
- El ciclo operativo de agentes es **del día 20 de un mes al día 20 del mes siguiente**.
- La implementación debe definir el corte técnico del día 20 de forma que un mismo pago nunca pueda caer en dos ciclos. Antes de modificar cálculos existentes, auditar timestamps, zona horaria y fuente de verdad.
- **La atribución del acumulado del agente se hace por la fecha real en que el pago fue aplicado/cobrado, no por el período de la deuda que ese pago está saldando.**
- Si un cliente tiene, por ejemplo, una cuota atrasada del ciclo anterior y otra del ciclo actual, y el agente cobra ambas durante el ciclo actual, **ambos importes cuentan como dinero cobrado por el agente en el ciclo actual**.
- El período de la factura/cuota del cliente debe conservarse para la cuenta por cobrar y el historial del cliente, pero **no debe mover retroactivamente el efectivo cobrado hacia un ciclo anterior del agente**.
- Por tanto, NEXUS PRO debe distinguir dos conceptos distintos:
  1. **período/cuota a la que corresponde la deuda del cliente**;
  2. **fecha efectiva del pago y ciclo de cobro del agente**.
- No reconstruir el acumulado del agente usando solamente el mes o período de la factura; eso distorsionaría el dinero realmente recibido dentro de cada ciclo.

#### Caso mínimo obligatorio de QA para esta regla

Cliente con dos pagos pendientes:

- uno correspondiente al ciclo anterior;
- uno correspondiente al ciclo actual;
- ambos cobrados/aplicados por el mismo agente dentro del ciclo actual.

Resultado esperado:

- la deuda del cliente queda aplicada a sus períodos correctos;
- el acumulado de cobro del agente en el ciclo actual aumenta por **la suma de ambos pagos**;
- el ciclo anterior del agente no se recalcula retroactivamente por ese cobro tardío;
- no existe doble contabilización.

### Reporte por ciclo

Para cada agente y ciclo debe poder determinarse:

- cobrado directamente;
- transferido a otros agentes;
- recibido de otros agentes;
- saldo pendiente en su poder;
- movimientos que explican cada cifra.

Ejemplo:

| Agente | Cobrado | Transferido | Recibido | Pendiente en poder |
|---|---:|---:|---:|---:|
| Robinson | RD$25,000 | RD$20,000 | RD$0 | RD$5,000 |
| Esterlin | RD$40,000 | RD$0 | RD$20,000 | RD$60,000 |

En ese ejemplo el total real cobrado es **RD$65,000**, no RD$85,000.

### Orden de trabajo obligatorio

Antes de implementar esta iniciativa:

**Fase 0 — Auditoría.** Revisar tablas, RPC, triggers, Edge Functions y frontend reales relacionados con cobros, `entregas_admin`, transferencias entre agentes, acumulados, períodos y reportes. Determinar qué ya existe y cuál es la fuente de verdad. No crear contabilidad paralela.

Después, si la auditoría lo confirma:

- **Fase A:** modelo/cálculo de custodia y transferencias.
- **Fase B:** notificaciones WhatsApp.
- **Fase C:** cierre por ciclo y reportes.
- **Fase D:** QA y reconciliación matemática.

### Casos mínimos de QA

Probar como mínimo:

- Robinson cobra RD$25,000 y transfiere RD$20,000 a Esterlin;
- transferencia parcial;
- varias transferencias en el mismo ciclo;
- transferencia pendiente sin confirmar;
- transferencia anulada;
- agente que recibe de dos agentes;
- administrador cobrando directamente y recibiendo transferencias;
- dos ciclos dentro del mismo mes;
- cierre mensual;
- comprobación matemática de que ninguna transferencia aumenta el total cobrado;
- pago tardío de un período anterior cobrado dentro del ciclo actual, verificando que el acumulado del agente se atribuya al ciclo de cobro real.

## Criterio de aceptación de la iniciativa

NEXUS PRO debe responder sin ambigüedad:

- ¿Cuánto cobró cada agente?
- ¿Cuánto transfirió?
- ¿Cuánto recibió?
- ¿Cuánto todavía tiene bajo su custodia?
- ¿Cuánto recibió el administrador de cada agente?
- ¿Cuánto cobró el administrador directamente?
- ¿Cuál fue el total real cobrado del ciclo?
- ¿Cuál fue el consolidado mensual sin doble contabilización?

Si alguna respuesta depende de sumar manualmente datos de distintas pantallas, la implementación todavía no está completa.

---

## Encargo visual vigente — WhatsApp móvil (10-sep-2026, 20:09 RD)

> **ESTADO (corregido 02-dic-2026): HECHO Y PUBLICADO** en 59.82 (PR #449, unido el 06-nov-2026): buzón compacto en el celular (cabecera de 1 línea, 5 datos + Contactos en 2 columnas, filas de 2 líneas, campana y lupa de 44 px; de 6 a 8 chats a la vista). Capa `parches-whatsapp-movil.js`, se apaga con `localStorage.nx_whatsapp_movil_off='1'`. Después llegaron el teclado del iPhone (`parches-whatsapp-teclado.js`, build 6081, PR #558) y el chat «Parloteo» (59.59). Un cambio nuevo en el buzón móvil parte de esa capa; no agregar otra encima. Lo de abajo queda como historia del encargo. PR #326 y #327 siguen abiertos como borrador (sep-2026) y están muy atrasados respecto a las capas actuales.

El dueño compartió una captura real de **NEXUS PRO en iPhone/Safari** y pidió que **Claude + ChatGPT optimicen visualmente el Inbox de WhatsApp**. Esta solicitud es de **diseño/densidad visual**, no de lógica de negocio.

### Lo que se ve en la captura y debe mejorar

La pantalla conserva el concepto visual actual y funciona, pero en móvil consume demasiada altura antes de llegar a las conversaciones:

- bloque `WHATSAPP / INBOX` demasiado alto;
- las 5 tarjetas KPI (`Conversaciones`, `Sin responder`, `Cobranza`, `Póliza`, `Sin vincular`) tienen demasiado volumen vertical;
- la zona de acciones deja `CONTACTOS` como elemento muy protagonista y ocupa otra franja completa;
- la cabecera `CONVERSACIONES / 20 CHATS` también es alta;
- las tarjetas de cada conversación son cómodas pero demasiado altas para una bandeja operativa;
- el botón flotante morado inferior derecho puede invadir visualmente la lista;
- hay mucho radio, padding y espacio en blanco acumulado entre bloques;
- resultado: se ven pocas conversaciones por pantalla y el Inbox se siente “gigante”.

### Objetivo visual

Mantener la estética moderna, clara y tipo glass/píldora que ya gusta al dueño, pero convertir la pantalla en un **Inbox móvil mucho más compacto y operativo**:

1. **Header WhatsApp compacto**: conservar logo + `WHATSAPP / INBOX`, pero reducir altura y padding sin perder identidad.
2. **KPIs compactos**: mantener los 5 datos y sus iconos, pero con menor altura, tipografía jerárquica y separación más estrecha. No eliminar información útil solo para ganar espacio.
3. **Acciones compactas**: `Contactos` y las demás acciones deben convivir sin crear otra “tarjeta gigante”. Preferir píldoras/scroll horizontal controlado si aplica.
4. **Lista como protagonista**: la zona `CONVERSACIONES` debe empezar bastante más arriba y ocupar la mayor parte del viewport.
5. **Filas de conversación**: reducir padding/altura, manteniendo avatar, nombre, preview, hora, etiqueta de estado y acceso. Deben poder verse más chats simultáneamente.
6. **Buscador**: mantener el patrón actual de lupa que abre búsqueda; evitar un input permanente ocupando ancho/alto innecesario.
7. **Botón flotante**: revisar tamaño/posición/z-index para que no tape conversaciones ni compita con acciones del módulo.
8. **Safe areas iPhone**: respetar `env(safe-area-inset-*)`, Safari y teclado. No volver a introducir FOUC, saltos al cargar ni problemas de scroll.
9. **Sin barra inferior nueva**: el dueño ha preferido evitar navegación inferior fija cuando duplica funciones.
10. **No duplicar funciones**: conservar una sola entrada por acción real.

### Restricciones técnicas

- **No tocar Supabase, pagos, Zernio, Realtime, automatizaciones ni reglas de negocio por este trabajo visual.**
- No modificar la lógica estable de carga/envío del chat para resolver un tema de tamaño.
- No reintroducir el rediseño masivo que ya fue revertido por FOUC.
- Hacer cambios visuales **aislados, por módulo y reversibles**.
- Revisar la cascada completa de capas `parches-whatsapp-*` antes de agregar otro override; hay muchas capas existentes y no queremos seguir acumulando CSS contradictorio.
- Antes de implementar, identificar cuál es hoy la **última capa que gana la cascada** para cada selector que se quiera compactar.
- Probar al menos en ancho aproximado de iPhone 390–430 px y en escritorio; no asumir que una regla desktop sirve para móvil.
- No publicar a `main` sin autorización explícita del dueño.

### Coordinación con trabajos abiertos

- **PR #326**: propuesta de compactación de WhatsApp **desktop**. Sigue siendo borrador; no mezclarla ciegamente con este encargo móvil.
- **PR #327**: fix del falso `0 conversaciones` tras fallo transitorio de carga. Es funcional/resiliencia y debe revisarse por separado; no atribuirle este cambio visual.

### Qué debe hacer Claude al leer esto

1. Leer la bitácora más reciente y revisar los PR #326 y #327 antes de tocar archivos.
2. Auditar la cascada real de `parches-whatsapp-*` en móvil.
3. Proponer una **optimización visual móvil concreta** basada en la captura del dueño, priorizando densidad y espacio útil.
4. Si implementa, hacerlo en rama/PR aislado, con bitácora nueva y sin publicar.
5. Explicar exactamente qué alturas/paddings/radios/anchos cambia y por qué, y verificar que no afecte chat, scroll, teclado, Realtime ni envío.
6. Dejar la versión lista para que el dueño la vea antes de autorizar publicación.

## Regla del dueño: puntos de control antes de escribir código (23-oct-2026)
> Reel de VibeWise (instagram.com/reel/De0wcU4Pxl9): «me gustaría eso».

Para todo cambio que no sea trivial: **primero 2–3 opciones en palabras sencillas con ventajas y desventajas (y maqueta si se puede
ver), el dueño decide, y después un informe de qué cambió, por qué y qué pruebas pasaron.** Si el módulo no se conoce, antes un mapa
corto del código. Detalle en `.claude/skills/puntos-de-control/SKILL.md` (igual en los 3 proyectos).
