# AGENTS.md — punto de entrada fijo para ChatGPT / Codex y Claude (NEXUS PRO Seguros)

**Ruta fija:** `https://github.com/sterlinr08-dte/nexus-pro/blob/main/AGENTS.md`
Este archivo no cambia de sitio ni de nombre. Toda sesión de IA en NEXUS PRO empieza aquí, siempre en la rama `main`.

## 1. Orden de lectura obligatorio (en este orden, sin saltarse ninguno)

1. `AGENTS.md` (este archivo).
2. `CLAUDE.md` — reglas del proyecto, estado estable, plantillas WhatsApp, iniciativa de acumulados/transferencias, encargo visual vigente.
3. `docs/bitacora/README.md` — cómo se escribe la bitácora.
4. Las **cinco entradas más recientes** de `docs/bitacora/` (orden alfabético = cronológico), sean `-claude.md` o `-chatgpt.md`.
5. `REGLAMENTOS.md` y `POLITICA-SEGURIDAD.md` cuando el cambio toque reglas de negocio o seguridad.
6. `docs/MEMORIA-ESENCIAL.md` (reglas que nunca se olvidan; se recarga sola) y `docs/MEMORIA.md` (estado completo y al día: qué está en producción, pendientes y errores). `HERRAMIENTAS.md` (skills y conectores). `docs/TRASPASO-CLAUDE.md` es histórico (estado al 13-oct-2026).
7. El código real que se va a tocar (`index.html`, `parches-seguros-base.js`, `parches-whatsapp-*.js`, `parches-pos.js`, `supabase/`). Nunca asumir cómo funciona un módulo sin leerlo.

## 2. Dónde escribir

- Cada cambio, auditoría o publicación deja **una entrada nueva** en `docs/bitacora/AAAA-MM-DD-HHMM-chatgpt.md` (ChatGPT/Codex) o `-claude.md` (Claude). Hora de República Dominicana. Nunca editar ni borrar entradas anteriores.
- Reglas y estado del proyecto: `CLAUDE.md`. Reglas de negocio decretadas por el dueño: `REGLAMENTOS.md`.
- Migraciones y Edge Functions: `supabase/` del proyecto madre `tnwsgcxurfyuszxsewsn`.

## 3. Reglas que no se negocian

- No publicar a `main` sin autorización explícita del dueño ("publícalo", "súbelo", "ponlo en vivo"). Trabajar en rama y PR.
- El deploy de `main` lo hace la integración Git de Cloudflare Workers; no usar GitHub Actions para publicar.
- Dinero, cobros, transferencias, comisiones y cierres: auditar la fuente de verdad primero y evitar doble contabilización. Una transferencia entre agentes no es un nuevo cobro.
- No tocar datos históricos ni hacer reparaciones masivas sin autorización específica.
- No enviar mensajes de WhatsApp a clientes sin autorización del dueño; pruebas solo al número del dueño. Dejar las plantillas como están.
- `ZERNIO_API_KEY` y cualquier secreto: jamás en frontend, logs, repo, bitácoras ni chat.
- Cambios visuales: aislados por módulo y reversibles; revisar la cascada `parches-whatsapp-*` antes de añadir capas; nada que reintroduzca FOUC en iPhone.
- **STUDIO ya no vive aquí**: es `sterlinr08-dte/studio-rd` con su propia base. No añadir nada de STUDIO a este repositorio.
  - **Excepción decidida por el dueño (07-oct-2026, Fase 1 de `docs/PLAN-POS-DESDE-STUDIO.md`):** se permite portar al POS multiempresa **funciones y código genérico** de STUDIO. Nunca sus datos, su base (`edbknlkjnlfmkkiizdbe`), su dominio, sus teléfonos, su marca (negro y oro, `studio-*.css`, `html.nx-studio`) ni los respaldos `'STUDIO'` en textos: en NEXUS se usa el nombre de la organización. Lista completa de lo que no se porta en la última sección del plan.

## 4. Estado vivo (actualizar aquí en cada entrega)

- **27-dic-2026:** rueda de fecha en el celular (`parches-rueda-fecha.js`, igual que `bc-rueda-fecha.js` del taller: cambiar los dos). En la PC la fecha se escribe; los «Desde / Hasta» no cambian. Apagar: `localStorage.rueda_fecha_off='1'`. Lo publicado entre el 02 y el 27-dic está en la bitácora y en los PR.
- **Al día (corregido 02-dic-2026):** producción = última publicación **build 6084** (PR #594, unido el 01-dic-2026: bauche pesado se achica antes de subir), etiquetada «59.82». Ojo: las etiquetas 59.80–59.82 se usaron dos veces (nov y dic); el número de build (`&b=` en `parches-seguros.js`) y el PR son la referencia fiable. Después se unió el PR #597 (Edge `nexus-mcp` etapa 2, sin build nuevo). Lo publicado y lo pendiente al detalle: `docs/MEMORIA.md` §3 y §7. **Lo que sigue en esta lista es historia** (oct-2026) y no se actualizó entrega por entrega.
- Producción: `https://nexusprord.com` = Worker Cloudflare `nexus-pro`. Versión publicada en su momento: **59.22** (12-oct-2026: modo claro nuevo —gemelo claro del grafito, `html.tema-claro`; se vuelve al Clásico de antes con `localStorage.nx_claro_off='1'` en un equipo o `NX_TEMA_CLARO=false` para todos—; riel azul NEXUS con su apertura animada, solo en la PC; Premium y Liquid Glass sin el cuadro clásico al abrir; la píldora del menú sigue a la pantalla abierta; «ea4a» de WhatsApp; bitácoras `2026-10-12-1000-claude.md` y `2026-10-12-1029-claude.md`; antes 59.21, 11-oct-2026: modo oscuro grafito; botones «nivel pro» y sin el botón flotante ☰ del celular; «Cobrar» en los menús de WhatsApp y menú del mensaje como el del iPhone; pantalla de Cobros; «Hoy, en vivo» en el Inicio —gráfica de lo cobrado hoy que sube sola, lee los abonos de hoy cada 30 s, se oculta con `window.NX_COBRO_VIVO=false`—; bitácoras `2026-10-11-2045-claude.md`, `2026-10-11-2257-claude.md`, `2026-10-11-2328-claude.md` y `2026-10-11-2331-claude.md`; antes 59.20, 11-oct-2026: isla de avisos de pagos y WhatsApp estilo Dynamic Island, `parches-isla-avisos.js`; se apaga en un equipo con `localStorage.nxIslaAvisos='0'`; bitácoras `2026-10-11-1834-claude.md` y `2026-10-11-1934-claude.md`; antes 59.19, 09-oct-2026: listas sin el efecto de rueda —Clientes, Facturas y demás—, bitácora `2026-10-09-1610-claude.md`; antes 59.18, 07-oct-2026: botón «Compartir imagen» en el recibo de Seguros, PR #402; antes 59.17 POS Fase 2 solo app, PR #401). La migración `20261007120000_pos_fiado_abono_servidor.sql` **NO estaba aplicada** al 07-oct-2026; esa misma tarde su prueba dio 9 de 9 OK (bitácoras `2026-10-07-1122` y `-1125`), pero no hay bitácora que diga que se aplicó (corregido 02-dic-2026: **verificar en la base** antes de afirmar su estado).
- ~~Lista para publicar~~ **Publicada** (corregido 02-dic-2026: `version.json` la lista y la versión siguiente 59.24 salió el 14-oct): **59.23** en la rama `claude/claro-contraste` (12-oct-2026): contraste del modo claro en Préstamos y Punto de venta (solo CSS, §12 de `style#nxTemaClaro`; de 1,402 textos con poco contraste a 0 en 78 pantallas, medido con `scripts/qa-claro-modulos.mjs`) y arreglo de los botones del POS que salían blancos sobre blanco. Bitácora `2026-10-12-1200-claude.md`.
- Publicadas **59.34–59.42** (18-oct-2026; 59.40 anillos del ciclo, 59.41 ⓘ en la ventana de cobro, 59.42 ⓘ en todo el sistema — capa `#nxInfoI`, se apaga con `NX_INFO_I=false` o `localStorage.nx_info_off='1'`). Antes: **59.34–59.38** (18-oct-2026): Inicio en vidrio (partes 1–3; capa `#nxInicioPane`, se apaga con `NX_INICIO_PANE=false` o `localStorage.nx_inicio_pane_off='1'`) y ventana de cobro rediseñada con textos profesionales (capa `#nxCobroPane`, se apaga con `NX_COBRO_PANE=false` o `localStorage.nx_cobro_pane_off='1'`). Publicada **59.39** («custodia» en todo el sistema).
- **Publicada 59.52** (bitácora `2026-10-19-0000-claude-publicado-59-52.md`): Configuración/Usuarios, Contabilidad y ventanas Asiento/Inhabilitar/PDF/Usuario, capa `#nxP5Pane` (`NX_P5_PANE` / `nx_p5_pane_off`), bitácora `2026-10-18-2345-claude-config-contabilidad-ventanas.md`.
- **Publicada 59.53** (bitácora `2026-10-19-0300-claude-publicado-59-53.md`): CRM, Solicitudes, Facturas → Pendientes/Avisos y Novedades, capa `#nxP6Pane` (`NX_P6_PANE` / `nx_p6_pane_off`); arregla Cobrar/Recordar invisibles en Pendientes. Bitácora `2026-10-19-0030-claude-crm-pendientes-avisos-novedades.md`.
- **59.54** (corregido 02-dic-2026: ya está en `main`; `nx_p7_pane_off` está en `index.html` y MEMORIA §3 la da en producción): Reportes (agente + ciclo 20→20, antigüedad, empresa, plan), filtros de Facturas PC, «Marcar hecha» y botón del menú; capa `#nxP7Pane` + `#nxP7PaneJs` (`NX_P7_PANE` / `nx_p7_pane_off`). Bitácora `2026-10-19-0330-claude-reportes-y-detalles.md`.
- **Publicada 59.51** (bitácora `2026-10-18-2330-claude-publicado-59-51.md`): Pólizas, Agentes, Empresas y ventanas Empresa/Agente/Documentos, capa `#nxP4Pane` (`NX_P4_PANE` / `nx_p4_pane_off`), bitácora `2026-10-18-2300-claude-polizas-agentes-empresas-docs.md`.
- **Publicada 59.50** (bitácora `2026-10-18-2230-claude-publicado-59-50.md`): Custodia y ventana «Cobros del cliente», capa `#nxCusPane` (`NX_CUS_PANE` / `nx_cus_pane_off`), bitácora `2026-10-18-2200-claude-custodia-y-cobros-cliente.md`.
- **Publicada 59.49** (bitácora `2026-10-18-2130-claude-publicado-59-49.md`): Cobros e Historial de pagos, capa `#nxCobPane` (`NX_COB_PANE` / `nx_cob_pane_off`), bitácora `2026-10-18-2100-claude-cobros-e-historial.md`.
- **Publicada 59.47** (contraste del Inicio y campo del monto; bitácora `2026-10-18-1930-claude-publicado-59-47.md`). **Publicada 59.48** (bitácora `2026-10-18-2030-claude-publicado-59-48.md`): Clientes compacta, capa `#nxCliPane` (`NX_CLI_PANE` / `nx_cli_pane_off`), bitácora `2026-10-18-2000-claude-clientes-compacta.md`.
- **Publicadas 59.43–59.46** (18-oct-2026, bitácora `2026-10-18-1830-claude-publicado-59-46.md`): **59.43** (ⓘ de 12 px) y **59.44** (ficha Nuevo/Editar cliente rediseñada; capa `#nxFichaPane`, se apaga con `NX_FICHA_PANE=false` o `localStorage.nx_ficha_pane_off='1'`; bitácora `2026-10-18-1710-claude-ficha-cliente-vidrio.md`). También **59.45** (Facturas compacta, capa `#nxFactPane`, `NX_FACT_PANE` / `nx_fact_pane_off`) y **59.46** (Ficha del cliente resumen, capa `#nxCsPane`, `NX_CS_PANE` / `nx_cs_pane_off`); bitácora `2026-10-18-1800-claude-facturas-y-ficha-resumen.md`. No publicar sin «publícalo».
- Supabase madre `tnwsgcxurfyuszxsewsn` — NEXUS PRO Seguros.
- WhatsApp: plantillas aprobadas listadas en `CLAUDE.md`; Inbox corporativo y automatizaciones en producción.
- Iniciativa de acumulados por agente y ciclo (20 → 20), transferencias, notificaciones y cierre por ciclo: **construida y en producción** (corregido 02-dic-2026; Fase 0 hecha el 09-nov, reconciliación en cero). Qué existe y qué falta: estado al inicio de esa sección en `CLAUDE.md`. Todo trabajo nuevo extiende eso; no crear contabilidad paralela.
- Trabajos abiertos: PR #326 (WhatsApp desktop compacto, borrador) y PR #327 (fix falso "0 conversaciones"), ambos de sep-2026 y muy atrasados frente a las capas actuales. El encargo visual móvil del Inbox de WhatsApp **ya se publicó** en 59.82 (PR #449, 06-nov-2026, `parches-whatsapp-movil.js`).
- Pendiente del dueño: rotar la Global API Key de Cloudflare y actualizar el Vault (`cloudflare_api_token`); borrar Edge Functions de diagnóstico `nx-cf-dominio` y `nx-env-nombres`.

## 5. Coordinación entre las dos IA

- Antes de empezar, leer la última bitácora de la otra IA para no pisar trabajo. Si dos ramas tocan el mismo archivo, la segunda rebasa sobre `main` y lo dice en su bitácora.
- Ramas: `chatgpt/*` o `codex/*` para ChatGPT; `claude/*` para Claude. Un PR por entrega, con la bitácora dentro del mismo PR.
- Dudas de alcance: preguntar al dueño en el chat, no decidir por él.
