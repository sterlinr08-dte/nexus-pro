# MEMORIA.md — memoria corta de NEXUS PRO para la IA (borrador, 21-oct-2026)

> Parte técnica y detalle: `docs/MEMORIA-TECNICA.md` (leerla cuando el trabajo toque esas piezas).

## 1. Para qué sirve este archivo
- Se vuelve a leer solo después de cada compactación del contexto. Es un resumen; la fuente completa sigue siendo `AGENTS.md`, `CLAUDE.md` y la bitácora.
- Se actualiza en cada entrega. Nunca se borra una regla del dueño sin su OK.

## 2. Dueño y forma de trabajar
- Dueño: Sterling (sterlinr08). No es técnico. Hablarle en español sencillo, de usted, con respuestas cortas: una idea por renglón y tablas cuando haya que decidir.
- **Siempre en español (dueño, 07-nov-2026):** todo lo que se le escribe va en español, incluidos los avisos cortos (PR publicado, notificaciones de GitHub, errores). Nunca responderle en inglés.
- **Botón «Publícalo» (dueño, 08-nov-2026):** cuando una entrega está lista, preguntar con botones (herramienta de preguntas del chat): «Publícalo» / «Todavía no». Tocar «Publícalo» autoriza solo esa entrega. Escribirlo sigue valiendo.
- **Seguir solo en una serie (dueño, 08-nov-2026):** «Continúa siempre que falte un paso luego de publicar el anterior». Publicar sigue pidiendo su OK en cada entrega.
- **Nunca suponer (dueño, 15-nov-2026: «Verifica bien por favor, nunca me supongas»):** antes de afirmar un dato (precios, plazos, reglas de Apple, Meta, DGII, bancos, cómo funciona una herramienta), comprobarlo en la fuente oficial o en el sistema y decir de dónde salió. Si no se pudo comprobar, no darlo como hecho: decir «no lo verifiqué» y verificarlo antes de que el dueño decida o pague.
- Quiere **ver** el resultado: capturas o video a 390–430 px (iPhone) y en PC.
- Escribe en mensajes cortos y con errores de dictado. Interpretar lo más probable y confirmarlo en una línea.
- **Qué modelo conviene (dueño, 09-nov-2026):** al empezar cada pedido, decir en una línea si conviene el modelo normal (familia Opus, cuesta la mitad) o el más capaz (familia Fable). Regla corta: si un error cuesta dinero o es difícil de deshacer (auditar dinero, contabilidad, base de datos con riesgo, diseñar un módulo completo, errores difíciles, revisar a otra IA en algo delicado), el más capaz; si se ve en pantalla y se corrige en un minuto (textos, botones, compactar, reportes de anuncios, publicar, bitácoras, referencias), el normal. El cambio lo hace el dueño con `/model`.
- **Publicar a `main`** solo con «publícalo», «súbelo», «ponlo en vivo» o algo equivalente. Vale **solo para esa entrega**. Sin eso, se trabaja en una rama `claude/*`.
- **Bitácora:** cada cambio, auditoría o publicación deja una entrada nueva `docs/bitacora/AAAA-MM-DD-HHMM-claude.md` (hora de RD). Nunca se edita ni se borra una entrada anterior.
- Las decisiones del dueño se escriben en `CLAUDE.md`, `REGLAMENTOS.md` o la bitácora. Lo que solo se dijo en el chat se pierde.
- **Secretos** (`ZERNIO_API_KEY`, claves, tokens): nunca en el frontend, los logs, el repo, la bitácora ni el chat. El dueño escribe sus claves él mismo en el panel.
- No poner IDs de modelo de IA en commits ni en PR.
- No conectar cuentas, iniciar sesión ni gastar sin su OK.
- WhatsApp: nada a clientes sin su OK. Las pruebas, solo a su número.
- **Skills:** leer `HERRAMIENTAS.md` al empezar cada pedido y usar la skill que corresponda sin esperar a que la nombre. Para diseño, leer primero `DESIGN.md` y `docs/REFERENCIAS-DISENO.md`.
- Una referencia de diseño nueva se agrega en los 3 proyectos (`nexus-pro`, `bayolcell-taller` y `studio-rd`), con su bitácora en cada uno.
- STUDIO no vive aquí (`studio-rd`). Solo se puede portar al POS código genérico, nunca sus datos ni su marca.
- **Dejar TODO en la memoria (dueño, 28-nov-2026: «Recuerda siempre dejar todo en la memoria»):** al terminar cada pedido, aunque sea solo de chat (explicaciones, archivos enviados, análisis de reels, ajustes de Claude Code), anotar en este archivo una línea con qué se hizo y dónde quedó, más su bitácora. No esperar a que lo pida.
- **Asesor de Claude Code (dueño, 28-nov-2026):** el dueño puso `/advisor fable`: un modelo más capaz (Fable) revisa el trabajo antes de empezar y antes de entregar en tareas importantes; en preguntas cortas no se usa. Queda guardado para todas las sesiones. `/advisor` muestra el estado; `/advisor off` lo apaga. La IA decide cuándo consultarlo (no hay forma de forzarlo).
- **Hecho en el chat 28-nov-2026 (sin cambios en el sistema):** (1) 4 skills propias limpias de datos del negocio (`puntos-de-control`, `redaccion-clara`, `ver-video-redes`, `openverse-sonidos`) entregadas en ZIP para compartir (`skills-para-claude.zip` con LEEME; se suben en claude.ai → Personalizar → Skills, con ejecución de código encendida). Los ZIP estaban en el scratchpad de la sesión: si se necesitan de nuevo, se rehacen desde `.claude/skills/` quitando nombres y datos. (2) Reel de @hackerr.ia (instagram.com/reel/DgNZPMmh83f): Claude Code revisa y mejora el wifi del router (168→341 Mbps, no verificado). El dueño eligió que se le explicara cómo hacerlo él mismo (app de escritorio de Claude → Code, en una PC conectada a ese wifi).
- **Todo «smart» (dueño, 30-oct-2026):** cada pantalla que se toque debe (1) pensar por el usuario (valores puestos, autocompletar, formatos solos, avisos antes de fallar), (2) verse elegante y moderna y (3) funcionar igual en iPhone y PC. Detalle en `DESIGN.md`.

## 3. Qué tenemos funcionando (producción = **59.82**, publicada en `main` con el PR #449, 06-nov-2026)
| Módulo | Estado / versión |
|---|---|
| Inicio en vidrio (saludo, «Lo próximo», buscador ⌘K y ficha rápida, anillos del ciclo 20→20) | 59.34–59.36 y 59.40; capa `#nxInicioPane` |
| «Hoy, en vivo» (gráfica de lo cobrado hoy) | 59.21; desde 59.33 lee la RPC `seguros_inicio_cobros` |
| Ventana de cobro «Registrar pago» en vidrio, con textos profesionales | 59.31, 59.37 y 59.38; capa `#nxCobroPane`; las notas van detrás de una ⓘ (59.41) |
| ⓘ de ayuda en todo el sistema | 59.42–59.43; capa `#nxInfoI` |
| Ficha Nuevo/Editar cliente y ficha resumen | 59.44 (`#nxFichaPane`) y 59.46 (`#nxCsPane`) |
| Facturas, Clientes, Cobros e Historial de pagos | 59.45 (`#nxFactPane`), 59.48 (`#nxCliPane`) y 59.49 (`#nxCobPane`) |
| Custodia de fondos y ventana «Cobros del cliente» | 59.50 (`#nxCusPane`); la palabra «custodia» en todo el sistema desde 59.39 |
| «Cuenta segura» en Registrar pago (14-nov-2026): Transferencia/Depósito lleva comprobante (el administrador no); solo la cuenta del administrador se valida sola; la de otro agente la valida el administrador | Servidor: migración `20261112220000`; avisos: `parches-cobro-cuenta-segura.js` (apagar avisos: `nx_cuenta_segura_off`) |
| Pólizas, Agentes, Empresas y Documentos | 59.51 (`#nxP4Pane`) |
| Configuración/Usuarios, Contabilidad y ventanas | 59.52 (`#nxP5Pane`) |
| CRM, Solicitudes, Pendientes, Avisos y Novedades | 59.53 (`#nxP6Pane`) |
| Reportes (agente con ciclo 20→20, antigüedad, empresa y plan), filtros de Facturas en PC y botón del menú | 59.54 (`#nxP7Pane`) |
| Menú de dos niveles (estilo 7): riel de secciones + páginas; solo empresas de seguros; con el Punto de venta abierto queda solo el riel | 6069 (`#nxM2`, `parches-menu-dos-niveles.js`; apagar `nx_m2_off`) |
| «Multiempresa» con icono propio (edificio) en el riel del menú de dos niveles, debajo de Inicio, solo para el dueño (`rpc/mi_es_superadmin`, botón `#niMultiM2`, sección `multi`) | 6076 (PR #547); icono propio en 6079 (PR #554). **6080 (PR #556):** no le salía al dueño porque se preguntaba antes de tener sesión y se guardaba el «no»; ahora se pregunta con `API.token` y por sesión. Regla: toda consulta de «quién es este usuario» va con sesión puesta y se guarda por sesión |
| La pantalla Multiempresa y su tarjeta del tablero solo abren para el dueño (`window.nxEsDuenoSistema`); otros admins: «Acceso restringido». Los módulos (Financiamiento, Vehículos, Rifas, POS) no se cerraron | 6077 (PR #549) |
| Menú de dos niveles dentro de un chat de WhatsApp: ya responde a los toques (antes se repintaba ~6 veces por segundo y el toque se perdía; ahora no toca el DOM si el dibujo no cambió) | 6078 (PR #552). Pendiente menor: el chat de atrás se desliza con el menú abierto |
| Cajón ☰ del Punto de venta en el iPhone: el fondo oscuro siempre cierra, no queda velo pegado tras el refresco de Inicio y mide la pantalla | 6070 (PR #534; `nxPosCerrarSide`, `#v-pos.view.on{animation-fill-mode:backwards}` ≤860 px) |
| Candado contra el doble toque en botones de dinero: Confirmar venta, Nota de crédito, Caja y Anular venta (POS), Aceptar transferencia y Registrar pago con bauche | 6071 (PR #537; apagar POS con `nx_candado_off`). Pendiente: pantallas que dicen «No hay…»/RD$ 0 cuando falla la carga (bitácora de la auditoría, PR #536) |
| Preguntas de «Anular venta» y «Cerrar sesión» en la ventana de NEXUS PRO (`nxConfirm`, botones blanco/azul/rojo en todos los temas) y sombra al pie de la lista del cajón del Punto de venta | 6072 (PR #539). Regla: no usar `confirm()` del navegador en acciones nuevas; usar `nxConfirm` |
| «No se pudo cargar · Reintentar» en vez de «No hay…» o RD$ 0 cuando falla la carga: aviso fijo `#nxCargaFallo` (`cargarTodo`), Facturas, Cobros, Solicitudes, Pagos por validar, Detalles de cobro y Cobros del cliente | 6073 (PR #541). Falta: Inicio, Contabilidad, Cliente 360, Reportes/saldos del POS y abrir chat de WhatsApp |
| Página pública `/negocios` (`negocios.html`) en **estilo Stripe** (dueño, 27-nov, entre Apple, Stripe y Linear). Va aparte: la raíz `/` sigue siendo la entrada al sistema. Contenido real de registro y demo, sin precios ni fuentes de terceros | **PUBLICADA 27-nov** (PR #561, `2773a91`); bit. 2026-11-27-1825/1835 |
| **Apariencia:** Premium Blue retirado (quien lo tenía pasa a Glass oscuro) y tema **Stripe** nuevo = Claro + paleta Stripe (`html.tema-claro.tema-stripe`; `script#nxTemaStripeOn` copia cada regla con color al lado de su original con `:where(html.tema-stripe)`, sin subirle la prioridad). Solo lo ve el dueño del sistema (`mi_es_superadmin`) hasta que apruebe abrirlo a todos (`NX_TEMA_STRIPE_TODOS`); apagar con `NX_TEMA_STRIPE=false` | **PUBLICADO 27-nov** (PR #563, `a56e065`); bit. 2026-11-27-1905/1910 |
| **Temas Apple y Linear** (mismo mecanismo `script#nxTemasPaletaOn`: tema base + paleta). Apple = Claro + `#0066cc`/`#1d1d1f`/`#f5f5f7` (los morados también a azul); Linear = Glass oscuro + `#010102`/`#0f1011`/lila `#5e6ad2`. Solo el dueño los ve (`NX_TEMA_APPLE_TODOS`/`NX_TEMA_LINEAR_TODOS` para todos) | **PUBLICADO 27-nov** (PR #565, `9723df0`); bit. 2026-11-27-1930/1956 |
| Revisión de los temas de paleta (dos revisores independientes): **1** guardar la migración de Premium solo con la base leída y **2** sol/luna por usuario, ya en `main` desde la otra sesión (`55399b2`, sin PR). **4** menú del color del tema (`sinNot`), **5** Linear con Glass apagado → Claro y **6** barra de `/negocios` con borde seguro: rama `claude/temas-arreglos`. **3** velocidad (+170 ms en CPU lenta) pendiente antes de abrir a todos | **PUBLICADO 27-nov** (4, 5, 6: PR #567, `60e9a6e`); bit. 2026-11-27-2142/2147 |
| **Velocidad de los temas de paleta:** copias sin condición (mismo selector, justo después; `quitar()` las borra al cambiar de tema) y filtro rápido por regla. Cambiar de pantalla va igual que en el tema base (antes +25 a 40 %). El arranque queda +~40 ms en iPhone: el dueño eligió «Dejarlo así» | **PUBLICADO 27-nov** (PR #569, `c733aa2`); bit. 2026-11-27-2254/2305 |
| Demo: «Cerrar sesión» vuelve a «Entrar a la demo» (`slug === 'demo'`); novedades de seguros no se cargan sin sesión ni en tiendas | 6074 (PR #543) |
| Carga fallida, segunda parte: Inicio (cobros, «Hoy, en vivo», saludo), Contabilidad (`nxAsiAviso`), Cliente 360 y línea de tiempo, POS Reportes/Clientes y abrir chat de WhatsApp con «Reintentar» | 6075 (PR #545). Con esto queda completa la auditoría de «cargando» |
| «Registrar pago»: meses por adelantado a la vista (cuotas, cuadrícula de meses, «pagado hasta») | 59.55 (`#nxAdelPane`, apagar `nx_adel_off`) |
| Bauche repetido (foto/número bloquea, compartido, «posible repetido») | 59.56; Edge `comprobante-leer` v6 (clave «NEXUS PRO BAUCHE» activa desde el 25-oct) |
| Cobro rápido con el bauche: la IA lee la foto apenas llega, chip «Bauche RD$… · Cobrar» en el chat y «Registrar pago» se llena solo (monto del bauche + aviso) | 59.58, **publicado** (PR #406, webhook v14); Edge `bauche-auto-leer`; columnas `bauche_ia`; RPC `comprobante_cuenta_sugerida`; apagar con el secreto `BAUCHE_AUTO_LEER=off` |
| WhatsApp «factura generada» no se manda si el cliente ya tiene el mes pagado por adelantado (lo pagado cubre todas sus facturas hasta la nueva); queda fila `estado=omitido` en `whatsapp_mensajes` | 20-nov-2026, migración `20261120120000` (solo base de datos). Pendiente con OK del dueño: poner «Pagado» las facturas ya cubiertas por adelantado (José Natividad, 2026-10 y 2026-11) |
| Chat de WhatsApp en el iPhone con el teclado abierto: el chat ocupa la parte visible (cabecera arriba, caja pegada al teclado), sin hueco ni mensajes bajo la hora | 6081 (PR #558); `parches-whatsapp-teclado.js` (visualViewport); apagar `nx_wa_teclado_off` |
| Chat de WhatsApp «Parloteo» (degradado continuo, «✓✓ Leído h:mm», reacciones rápidas con chat borroso, enviar/micrófono azul, «escribiendo…» entre agentes) | 59.59, **publicado** (PR #407); `style#nxParloteo` + `parches-whatsapp-parloteo.js`; apagar `nx_parloteo_off` |
| Buzón de WhatsApp compacto en el celular (cabecera de 1 línea, 5 datos + Contactos en 2 columnas, filas de 2 líneas con letra más grande, campana y lupa de 44 px; 6 → 8 chats a la vista) | 59.82, **publicado** (PR #449); `parches-whatsapp-movil.js`; apagar `nx_whatsapp_movil_off` |
| Usuarios con acceso real (empleado y clave en un paso, sincronizado con Auth) | 59.30; Edge Function `usuarios-acceso` |
| Transferir dinero arrastrando el billete al agente | 59.32; `parches-transferir-arrastrar.js` |
| Isla de avisos (pagos y WhatsApp) | 59.20; `parches-isla-avisos.js` |
| Temas: oscuro grafito y modo claro gemelo | 59.21 y 59.22; contraste del claro en Préstamos y POS en 59.23 |
| «Detalles pro» (beUI) y rapidez tipo Raycast | 59.24 y 59.26; Cobros en dos líneas 59.27 |
| «Costado» en Clientes y Facturas (resumen al lado sin tapar la lista, solo lectura) | 12-nov-2026; `parches-costado.js`; apagar `nx_costado_off`. Publicado (PR #462) |
| Solicitudes: una sola cola «PAGOS PENDIENTES POR VALIDAR» | PR #312 |
| WhatsApp: Inbox corporativo, plantillas y automatizaciones | En producción (capas `parches-whatsapp-*`) |

- Cada capa visual se apaga para todos con `NX_<CAPA>=false` o en un equipo con `localStorage.nx_<capa>_off='1'`. Ejemplos: `nx_inicio_pane_off`, `nx_cobro_pane_off`, `nx_info_off` y `nx_p7_pane_off`. El detalle de cada una está en su bitácora.
- **Regla de botones (18-oct-2026):** todo lo que se toca mide ≥44×44 px; los campos 48 px con letra de 16 px; el botón principal 54 px. Se mide con Playwright a 390 y 1280 px y se anota en la bitácora.

- **Botones encendidos (25-oct-2026, 59.57, publicado en PR #405):** el principal de cada pantalla y la opción elegida llevan luz realista en su propio color (`style#nxLuz`, apagar con `nx_luz_off`). El dueño eligió el estilo NEXUS (no la maqueta genérica) y «el acabado realista». Solo dentro de las pantallas; nada de barra fija abajo.

- **Bauches con IA (dueño, 25-oct-2026):** la IA lee las fotos «apenas llegan» y en el cobro «pone el del bauche y avisa». Nunca registra un pago sola: el cobro siempre lo confirma una persona.
- Pendiente visual aparte (ya estaba en 59.57): en el simulador, la cita de un mensaje que responde a una foto muestra «Cliente» en letras verticales. Revisar si pasa en el iPhone real.

- **WhatsApp no avisa cuando el CLIENTE escribe** (Meta no lo manda a ningún sistema). El «escribiendo…» de NEXUS es entre agentes del mismo chat (canal Realtime `nx-wa-escribiendo`, solo hilo + primer nombre).

- **Chat sin ventana de 24 h (59.60, PR #408):** la caja muestra un candado («Ventana de 24 h cerrada · toque para usar una plantilla») y abre las plantillas aprobadas. Para escribir libre, el cliente tiene que escribir primero.
- **Clientes con sistema propio (base aparte + subdominio de nexusprord.com):** Deluxe, Amatista, Geriatra y **PIZZERÍA UNIVE 2** (25-oct-2026, en su propio chat: caja + e-CF). El PSFE candidato para la e-CF de todos es **eCF MSeller**; su clave va solo en los Secrets de Supabase (`MSELLER_API_KEY`).

## 5. Reglas de negocio clave
- **Los agentes no tienen comisión.** Nada de comisión en reportes, acumulados ni plantillas.
- **Ciclo de agentes: del día 20 al día 20.** Un pago nunca cae en dos ciclos.
- El acumulado del agente va por la **fecha real del cobro**, no por el período de la factura.
- **Una transferencia entre agentes no es un cobro:** solo cambia la custodia. Custodia = cobrado + recibido confirmado − enviado confirmado. Lo pendiente no cuenta hasta que el receptor lo acepta.
- Antes de tocar dinero, cobros o cierres: auditar la fuente de verdad, no crear contabilidad paralela y evitar la doble contabilización. No tocar datos históricos sin autorización.
- **Seguros (REGLAMENTOS §9):**
  - `deuda_total` = suma de las primas facturadas.
  - `deuda_anterior` es una bolsa aparte.
  - El estado de la factura es una caché: hay que resincronizar todas las del cliente.
  - Se cobra con agente, referencia y banco.
  - El NCF es atómico y sin guion.
- La cajera cobra **a nombre de quien recibió el depósito del cliente** (caso LORIBEL, 15-oct).

- **Bauche (59.64, 26-oct):** la tarjeta dice «Comprobante listo» (sin frases de desconfianza) y qué cuota paga («Paga la cuota de octubre 2026»), de la más vieja a la más nueva, igual que `seguros_meses_cubiertos_por_abono`.

- **Caja para competir de forma legal (59.65–59.67, PR #413, 27-oct):** botón «Cubrir 6 % del ITBIS» (descuento; la factura sigue al 18 %), margen por producto, precio por cantidad (falta aplicar la columna `pos_productos.precio_volumen`, PROPUESTA), clientes con RNC, compra segura en el recibo, clientes que vuelven y prefactura que aparta (7 días por defecto). «Abrir WhatsApp» abre el teléfono, nunca envía solo.
- **Regla firme:** no se construye nada para ocultar ventas, vender sin factura ni usar la proforma o la «venta interna» para descontar inventario sin facturar (evasión fiscal). Se ofrecen alternativas legales.

## 7. Pendientes y esperas
- **POS 6061 (16-nov-2026):** Prefactura estilo Bayol (capa `pfbOn`, apagar con `nx_pfb_off`), accesos rápidos editables (`pos_config.accesos_rapidos`), foto en el Resumen del artículo. Falta: colores del reel de Code & Chill (pedir captura al dueño).
- **POS (16-nov-2026):** publicado hasta la 6055. Órdenes de compra (6055) y todos los reportes de Infoplus pedidos ya están. Falta: botón «Borrar» del panel y demo con proveedores (bloqueados por la ventana de confirmación de Supabase), datos de Boutique Aura (pide autorización), e-CF, demo.nexusprord.com, contabilidad de Bayol, pie de botones a 48 px.
- **Prueba de la demo por Muse (15-nov-2026):** Muse = asistente/IA del dueño, sin usuario en el sistema; prueba la demo por `nexusprord.com/demo` y reporta en el chat. Sus 10 hallazgos quedaron atendidos en builds 6040–6043: sin destello de Seguros al recargar, sin restos de taller, módulos de tienda general (apagados Entidades, CRM, RRHH, Cuotas, Apartados; Contabilidad encendida — decisión del dueño), un solo número de factura, ventas y existencia al instante, aviso de caja cerrada con «Abrir caja», ITBIS/Exento por línea, existencia en la lista angosta y agregar con un toque. Pendiente: que Muse repita la venta; desplegar `ecf-mseller` con `pos_ecf_autorizadas` (código fiscal: con el modelo más capaz).
- **Demo del POS publicada (15-nov-2026, build 6038):** `nexusprord.com/demo` → Edge `demo-entrar` → empresa `demo` (usuario gerente, no admin; sin IA ni WhatsApp). `demo_reiniciar()` restablece los datos; falta dejar programada la limpieza nocturna y la prueba de punta a punta. «Muse» (IA del dueño) puede probar por ese enlace.
- **Seguridad multiempresa (15-nov-2026):** config POS/roles solo admin; NCF crear/borrar solo admin; `ai-content-generar` retirada; `sms-httpsms-enviar` con sesión y cliente de la empresa; 5 funciones internas sin ejecución directa. **Falta desplegar `ecf-mseller` con `pos_ecf_autorizadas`** (código ya en el repo) antes del registro por la web. Regla del dueño: la demo va **sin IA ni WhatsApp**.
- **POS estándar, bloque 1 publicado (15-nov-2026, build 6037):** datos del negocio y módulos por empresa (`pos_config.emp_*`, `ticket_pie`, `modulos_off`), prefactura con mejoras de Bayol (candado, F9, ticket/carta, COPIA) y base contable (centavos, costo en anulación/devolución, plan automático, reportes por páginas). Solo `bayolsale` usa el camino contable del servidor; el resto registra desde la pantalla. Falta: empresa demo, pantallas contables de Bayol, resto de prefactura.
- **POS estándar — decisiones del dueño (15-nov-2026):** solo República Dominicana; primero tienda general; las empresas se registran por la web; nombre comercial NEXUS PRO; demo sugerida en `demo.nexusprord.com` (opción A: demo primero, falta su «arranca»). Motivo: los interesados le piden una demo y no tiene qué enseñar. Para la página de precios, usar los 6 bloques del reel `Dftu0gdDtuT` (bitácora del 15-nov).
- **POS como sistema estándar (análisis 15-nov-2026):** hoy no lo usa nadie a diario; el aislamiento por empresa está bien, pero falta alta de empresa con botón, datos y recibo por empresa, usuarios por empresa, suspensión real, contabilidad para todas (hoy fija a una), permisos de rol en la base y módulos por tipo de negocio. Detalle y fases en `docs/bitacora/2026-11-15-0934-claude-pos-estandar-analisis.md`. Espera decisión del dueño.
- **Salidas de la custodia del administrador — 59.83 (PUBLICADO, 09-nov; base aplicada el mismo día):**
  - Problema: la custodia del administrador solo subía (RD$ 2.07 millones), porque no existía un movimiento de salida.
  - Tabla `seguros_salidas_custodia` y RPC `seguros_registrar_salida_custodia`, `seguros_anular_salida_custodia` y `seguros_salidas_ciclo`. Solo administrador.
  - Motivos: pago a la aseguradora, gasto, retiro del dueño, ajuste inicial y depósito al banco (este último no baja el total: pasa de efectivo a banco).
  - Regla: una salida no es un cobro; cuenta por su fecha de registro y anularla devuelve el dinero en el ciclo en que se anula.
  - Pantalla: botón «Salida» y lista en Custodia de fondos, y columna «Salidas» en el reporte del ciclo. Capa `parches-salidas-custodia.js`; apagar con `nx_salidas_custodia_off`.
  - Falta: que el dueño dé su cifra real (efectivo y banco) para la salida inicial de ajuste, probar con su usuario, y mostrar las salidas en el resumen de WhatsApp del ciclo.
- **Auditoría Fase 0 de acumulados (09-nov):** las fases A, B y C ya están en producción (custodia, transferencias, cierre automático del día 20, avisos de WhatsApp) y la reconciliación da cero. Pendiente de decidir con el dueño: el cierre guardado de 2026-08 difiere RD$ 8,000 del cálculo vivo, y el «Consolidado» es por ciclo, no por mes calendario. Bitácora en la rama `claude/review-claude-md-jpzk7k`.
- **5 mejoras + Comisiones oculta — 59.82 (PUBLICADO, PR #449, 06-nov):**
  - Inicio y menú: `parches-inicio-menu.js`, ⌘K «Ir a…».
  - Clientes y ficha: `parches-clientes-ficha.js`, búsqueda sin tildes y avisos al escribir.
  - Facturas, Cobros e Historial: `parches-facturas-cobros-ui.js`, listas vacías que dicen el motivo.
  - WhatsApp móvil: `parches-whatsapp-movil.js`.
  - Pulido: `parches-pulido-global.js`.
  - «Comisiones» oculta del menú: los agentes no tienen comisión. Queda la sección «Agentes/comisiones» del reporte por correo/WA (`parches-seguros-base.js`), por decidir.
  - Cada capa se apaga con `nx_<nombre>_off`.
- **WhatsApp masivo de Clientes y Facturas — 59.81 (PUBLICADO, PR #447, 06-nov):** los botones daban error (`abrirWAMasivo` no existía). Ahora abren una ventana: qué mensaje → a quiénes → «Confirmar y enviar», con el mismo envío del Buzón (plantillas, bajas, cadencia). Capa `parches-whatsapp-masivo-elegidos.js`, apagar `nx_wa_masivo_elegidos_off`. Falta la primera prueba real, solo al cliente de prueba del dueño.
- **Solicitudes sin pago doble — 59.80 (PUBLICADO, PR #444, 05-nov):** si un pago tiene una entrega directa pendiente, ya no se repite abajo en «Validaciones bancarias». **Confirmar** resuelve las dos cosas. Si la entrega se anula, el pago vuelve a salir abajo con Validar / Rechazar.
- **Páginas legales (05-nov, PUBLICADAS):** NEXUS tiene `/privacidad` y `/terminos`, enlazadas en la pantalla de entrada. El texto dice que el sistema es interno y que los clientes no entran. No tiene página de cookies: el dueño la quitó porque solo la usa el personal. Bayol tiene privacidad, términos y cookies, enlazadas al pie y en la solicitud, y están en el `sitemap`. Pendiente: Search Console de bayolcell.com; el dueño debe mandar la etiqueta `google-site-verification` desde su cuenta de Google.
- **«Generar factura» en la ficha normal del cliente — 59.79** (**PUBLICADO** en `main`, PR #440, 05-nov): en 59.78 el botón quedó solo en «Cliente 360», que no está en el menú. Ahora va primero en la barra de la ficha (Generar factura · Documentos · Abonos · Certificado PDF). Bitácora `2026-11-05-0904-claude-boton-factura-ficha.md`.
- **«Generar factura» de un solo cliente — 59.78** (**PUBLICADO** en `main`, PR #438, 05-nov): ventana con elección de uno o varios meses (6 atrás, el actual y 2 adelante); usa la RPC `seguros_generar_factura_manual` una vez por mes. Se ofrece al registrar un cliente nuevo, y «Nueva factura» de la ficha la abre. Cada factura manda el WhatsApp «Factura generada» (automatización ya activa). Capa `parches-factura-cliente.js`; apagar con `nx_fact_cli_off`. Bitácora `2026-11-05-0815-claude-factura-un-cliente.md`.
- **«Rechazar pago» en Solicitudes — 59.77** (**PUBLICADO** en `main`, PR #436, 05-nov; el dueño debe probarlo con el primer pago que quiera rechazar): botón RECHAZAR solo para admin, con motivo; usa la reversa real `seguros_reversar_cobro` y deja la cuota en Pendiente. Además, `reversarAbono()` ahora resincroniza las facturas (antes se quedaban en «Pagado»). La factura 2026-10 de Juan Minaya ya se corrigió en producción con el OK del dueño. Aparte, 11 facturas de 8 clientes tienen el estado desfasado (ninguna dice «Pagado» de más) y se pueden resincronizar con su OK. Bitácora `2026-11-05-0040-claude-rechazar-pago.md`.
- **Ficha «Nuevo / Editar cliente» — 59.73** (**PUBLICADO** en `main`, PR #425, 30-oct): el dueño eligió el paquete C de la auditoría. La parte 1 (paquete B) está hecha: guardado sin reintentos silenciosos ni altas dobles, Cancelado/Suspendido quedan inactivos, estado y ficha sincronizados, cédula con dígito verificador, WhatsApp 809/829/849, aviso de WhatsApp repetido, día 1–28, B01 con RNC, preguntar antes de descartar, accesibilidad y teclado. La parte 2 (**59.74**, rama `claude/cliente-secciones`, **sin publicar**, 30-oct) ya está construida: 6 secciones numeradas (Datos personales · Contacto · Seguro · Deuda · Estado y proceso plegable · Dependientes), ARS y Agente como buscador de una línea (el `<select>` oculto sigue mandando), nº de póliza al editar y dependientes con cédula y nacimiento opcionales (`deps` admite `cedula?` y `fecha_nacimiento?`; nadie que lo lee se rompe). Se hace moviendo los mismos nodos desde JS (capa `nxCliSec`, apagar con `nx_cli_sec_off='1'` = se ve como 59.73). Pruebas 93/93 a 390 y 1280, 64/64 con la capa apagada; incluye las 6 mejoras de las capturas del iPhone del dueño (fechas que se salían, asa del menú, «Cónyuge», guía de Dirección). El dueño dijo «Sí, publícalo» a la maqueta; falta que la vea en el iPhone y se abra el PR. Bitácoras `2026-10-30-0028-claude-cliente-ficha.md` y `2026-10-30-0730-claude-cliente-secciones.md`.
- **Números que ruedan cifra por cifra — 59.76** (**PUBLICADO** en `main`, PR #433, 31-oct; el dueño eligió «la 2» de la maqueta de React Vibe): mismo `parches-beui-pro.js` de 59.24, ahora como cuentakilómetros (solo giran las cifras que cambian; el texto real queda intacto mientras gira). Pruebas 64/64. Bitácora `2026-10-31-2235-claude-numeros-ruedan.md`.
- **WhatsApp de otro país en la ficha del cliente — 59.75** (**PUBLICADO** en `main`, PR #430, 30-oct; repone lo que 59.73 dejó de aceptar; el dueño debe probarlo en su iPhone con `+34…` y `00 34…`): el dueño dijo «sí» a clientes con WhatsApp internacional. Un solo normalizador `nxTelNorm`: RD 809/829/849 igual que hoy; con `+` o `00` (8–15 dígitos) se guarda `+código+número` y se ve `+34 612345678`; 10 dígitos no RD sin `+` → aviso suave «Número fuera de RD», pide el `+código` (no adivina el país). Al editar, un número viejo sin cambiar se respeta tal cual. El aviso de WhatsApp repetido compara por dígitos y codifica el `+` en la consulta. Se descubrió que `parches-rapidez.js` cortaba a 10 dígitos al escribir: ahora respeta `+`/`00`. Los envíos (plantillas, wa.me, Inbox) quitan todo menos dígitos, así que funcionan con cualquier país de 11–15 dígitos; caso límite: países con 10 dígitos en total (Cuba) en las copias de `waNum` de `parches-*.js` y en las Edge Functions, pendiente. Pruebas 121/121 a 390 y 1280, 92/92 con la capa de secciones apagada. Bitácora `2026-10-30-0854-claude-whatsapp-internacional.md`.
- **Espaciado de formularios — 59.72** (**PUBLICADO** en `main` con el PR #422, 29-oct): el dueño aprobó el piloto 59.71 («Me gusta así, corrige lo de recibido por»). 59.72 corrige «Recibido por» en Registrar pago y extiende la capa `style#nxFormEspaciado` a 52 formularios que cumplen a 390 y 1280. Pendientes: 5 con motivo (casilla del login, botón partido del artículo POS, líneas del asiento POS, examen físico del consultorio y Configuración en PC), 15 que no abren con datos de prueba y 13 «por código», que no se tocaron (cobrar venta, caja, rifas y WhatsApp). Apagar con `nx_fesp_off='1'`. El dueño debe revisarlo en su iPhone (login y Registrar pago). Bitácoras `2026-10-29-2120` y `2026-10-29-2245`.
- **Tema «Premium Blue»:** 59.69 publicado (PR #418); 59.70 «como la imagen» (fondo degradado cielo → azul rey → marino; dueño eligió esa opción el 27-oct) **publicado en `main` (PR #420)**. Paleta #021024 · #052659 · #5483B3 · #7DA0CA · #C1E8FF. Capa `style#nxPremiumBlue`; apagar con `nx_premium_blue_off`.
- **Animación «materializar» (59.68, publicada, PR #416):** `parches-nx-materializar.js`; apagar con `nx_materializar_off`. Después, vidrio sobre foto pantalla por pantalla (referencia «Glassy Dashboard V5»; demo https://claude.ai/artifact/2TQ1V4jnJy4JRjHWRVwnbj).
- **Factura electrónica (e-CF, MSeller) — PUBLICADA en 59.63 (26-oct, dueño: «Publícalo en NEXUS PRO»):** emisión E31/E32 desde la caja con QR, seguimiento cada 15 min en lote, nota de crédito E34 y nota de débito E33. Edge `ecf-mseller` v10. No se ve en la caja hasta agregar una secuencia E en Ajustes. Fecha límite DGII para pequeños: 15-nov-2026. **Bloqueo:** MSeller exige subir el certificado .p12 incluso para probar. Plan: `docs/planes/2026-10-26-ecf-mseller.md`.
  - **En pendiente por orden del dueño (26-oct):** botón «Reemitir» para e-CF rechazadas (número nuevo: el rechazado cuenta como usado), «Corregir factura» (E34 total + factura nueva en un paso), corrección de texto (código 2), ANECF de números no usados, nota de débito a crédito. La DGII no permite borrar un e-CF: solo corregir con notas.
- **Caché en Cloudflare** (rama `claude/nexus-cache`, sin publicar, 24-oct-2026): `_headers` + Worker solo en `/` y `/boleto.html`; `/` con Last-Modified = fecha de la publicación (Cloudflare borra el ETag del HTML). 2ª visita 461→77 KB. Bitácoras `2026-10-24-2148` y `2200`.
- **Clave IA de NEXUS inválida:** el dueño pone `ANTHROPIC_API_KEY`; luego leer los 138 viejos (modo `lote`, bitácora 22-oct 10:30).
- **Iniciativa de acumulados y transferencias por ciclo:** empieza por la Fase 0 de auditoría (ver `CLAUDE.md`). Ya existen la custodia, las transferencias y el reporte del ciclo 20→20. Falta completar cierre, consolidado y notificaciones según la auditoría.
- **Encargo visual móvil del Inbox de WhatsApp** (`CLAUDE.md`): compactar sin tocar la lógica. Antes, auditar la cascada `parches-whatsapp-*`.
- Meta del anillo «Cobrado»: la decide el dueño (Configuración → Metas mensuales → «Meta cobros»).
- **Supabase avisó** que la organización superó su cuota y que los proyectos quedan restringidos desde el 27-oct-2026. Falta revisar el uso con el dueño.
- La contabilidad debería pedir `asientos` por partes, para no depender del tope de filas.
- **Pendiente del dueño:**
  - rotar la Global API Key de Cloudflare y actualizar el Vault (`cloudflare_api_token`);
  - borrar las Edge Functions de diagnóstico `nx-cf-dominio` y `nx-env-nombres`.
- **En pausa o en estudio:** app nativa de iPhone con xtool (solo estudio) y app de servicios técnicos.
  - **Plugin oficial de Xcode para Claude Code** (reel `DfvefG3Ou54`, 15-nov-2026; dueño: «Anótalo»): hecho por Apple; Claude Code arma la app, mira las pantallas en el simulador y la vuelve a probar. Se instala con `/plugin install xcode`. Pide: una Mac (**la del dueño es una MacBook Pro 2017, Intel: no sirve para esto**; verificado el 15-nov en Apple: su tope es macOS Ventura 13 y ahí el Xcode más nuevo es el 15.2, mientras el Xcode actual pide macOS 26.6 y chip M1 o posterior), plan de Claude y, solo para publicar en la App Store, la cuenta de desarrollador de Apple (US$ 99 al año). Verificado el 15-nov en developer.apple.com: cuota 99 USD al año; sin pagar, la app instalada desde Xcode dura 7 días (máx. 3 apps por equipo); TestFlight hasta 10,000 invitados y cada versión dura 90 días; «app no listada» (solo con enlace) pasa revisión y hay que solicitarla; si la cuota vence, la app deja de descargarse pero sigue abriendo a quien ya la tiene; inscribirse como empresa pide número D-U-N-S, sitio web y correo del dominio. El plugin está en el directorio oficial `anthropics/claude-plugins-official` (PR #6338, unido el 6-nov-2026). No se ha instalado ni verificado: estos chats corren en Linux y ahí no hay Xcode; se usa desde Claude Code en la Mac. Sirve sin publicar: probar en el simulador y en el iPhone propio.
- **OpenClaw:** es el agente del dueño en WhatsApp, en su PC, para Bayol. Se reactivó el 19-oct.

## 8. Errores que no se deben repetir
- **Caché de JS/CSS por 1 año (paso 2, rama `claude/version-auto`):** todo `.js`/`.css` propio debe cargarse con el número de publicación (`qv()` en parches-seguros.js, el cargador final de index.html o `window.NX_DEPLOY`). Un cargador nuevo sin él dejaría ese archivo viejo en los teléfonos hasta un año.
- **FOUC en iPhone:** el rediseño masivo de las fases 1–4 se revirtió (PR #311). Por eso:
  - nada de capas tardías ni rediseños masivos;
  - los cambios visuales van aislados por módulo, son reversibles, se cargan desde el primer pintado y se prueban a 390 px.
- **La herramienta MCP de Supabase retiene las sentencias «destructivas»** (`drop policy`, `revoke`, `drop trigger`, incluso dentro de `execute`). Espera una confirmación que no llega y la llamada muere o vuelve «cancelled» sin ejecutar nada.
  - No intentar burlar ese control.
  - Partir el trabajo en bloques sin esas sentencias, o dejar que el dueño lo pegue en el SQL Editor.
  - Después, verificar en el catálogo que no quedó nada a medias.
- En pruebas de concurrencia con `execute_sql`, un `DO` con candados dejó sesiones colgadas (hubo que usar `pg_terminate_backend`). Cada paso que deba quedar confirmado va en su propia llamada.
- **No citar identificadores con acentos graves (backticks) dentro de plantillas CSS en JS**, porque rompen la plantilla. Antes de publicar una capa hay que **ejecutarla**, no solo parsearla.
- **Diagnosticar desde el marcado que arma el elemento**, no por correlaciones vistas en el CSS o en la captura.
- **Pruebas `qa-*` en paralelo:** mezclan las preferencias del simulador y dan falsos fallos.
- No mezclar `claude/review-claude-md-jpzk7k` con `main` ni sacar ramas nuevas de ella: hay que sacarlas de `main`.
- **Zernio:** `POST /v1/webhooks/settings` **crea** una suscripción nueva en cada llamada (el CRM del taller llegó a 25 copias). Nunca llamarlo en cada apertura.
- En las vistas, el corte 20→20 manda: antes del día 20, el mes vigente es el anterior.

- Conector de Supabase (comprobado en Bayol, 21-oct-2026): `apply_migration` y los SQL largos pueden colgarse 60 s → aplicar en sentencias pequeñas con `execute_sql`; un `UPDATE` sin `WHERE` se queda esperando confirmación.
- Al compactar se pierden detalles: esta MEMORIA se recarga sola. Lo importante que solo quedó en el chat, anotarlo aquí.

- **Candado de secretos** (hook `secretos.sh`) y skill `redaccion-clara` instalados el 23-oct (HERRAMIENTAS.md).

## 9. Dónde buscar más
- `AGENTS.md` (estado vivo, en `origin/main`), `CLAUDE.md`, `REGLAMENTOS.md`, `HERRAMIENTAS.md`, `docs/TRASPASO-CLAUDE.md`, `docs/bitacora/` y `docs/MEMORIA-TECNICA.md`.

- **Puntos de control (dueño, 23-oct-2026, reel de VibeWise):** antes de código no trivial, 2–3 opciones con ventajas y desventajas (maqueta si se puede), él decide; después informe de qué cambió y qué pruebas pasaron. Skill `puntos-de-control` en los 3 proyectos.

## POS de tiendas — estado 16-nov-2026
- Registro web en vivo (6047, PR #486): /registro crea la tienda con 14 días; usuarios `usuario@tienda`; el dueño aprueba/suspende en su panel.
- Demo 6048 (PR #487): arreglos de la prueba de Muse (devoluciones visibles, asiento NC a 2105, fechas, Inicio, menú, carga).
- Decisión: **Compras sin paso «Recibir»** (opción A): la mercancía entra al guardar.
- Pendiente: borrar tienda de prueba `colmado-prueba-claude`; resumen contable de la demo (punto 10); proveedores de ejemplo en `demo_reiniciar()`.
- 6049 (PR #489): correcciones de Boutique Aura — numeración real del servidor (`nextSeq` con PATCH condicionado), compra de contado sale de caja, inventario inicial/ajustes asentados (no retroactivo), categoría desde la ficha. Datos viejos de Boutique Aura sin tocar (necesita autorización).
- Siguiente (dueño, 16-nov): variantes talla/color; 5 reportes de inventario de Infoplus (Resumen valorizado, Alta/Baja existencia, Fichero/Kardex, Sin movimiento, Ajustes; hay 19 más); e-CF allowlist antes de anunciar el registro; demo con proveedores y ventas; contabilidad Bayol.
- 6050 (PR #491): **tallas y colores** — cada combinación es un artículo propio (`talla`, `color`, `variante_grupo` en `pos_productos`); ficha con «Guardar y nuevo» en vez de la flechita.
- **La ventana de confirmación del conector de Supabase no le aparece al dueño**: todo SQL que borre (o cree funciones que borran) se queda sin respuesta a los 60 s. Leer, agregar columnas y desplegar funciones sí pasa. En espera por eso: `claude/pos-borrar-registro` (botón «Borrar» del panel), borrar la tienda `colmado-prueba-claude`, proveedores/ventas en `demo_reiniciar()`.
- 6051 (PR #493): **Reportes → «Reportes de inventario»** con 5 pestañas (Resumen valorizado, Existencia baja, Movimientos, Sin movimiento, Ajustes), CSV e impresión, solo lectura. Faltan 19 reportes de Infoplus. NEXUS no guarda máximo, unidad, subcategoría, ni precio/sujeto/almacén en el kardex.
- La demo es una empresa más del mismo POS (no un sistema aparte); Bayol Cell es otro repo.
- 6052 (PR #495): 12 reportes más → **17 en Reportes → «Inventario, ventas y compras»** (grupos Inventario / Ventas / Compras y despachos). No hechos por falta de módulo o dato: órdenes de compra, requisiciones, solicitudes, activos fijos, historial de precios, «Agregar Costo». Límite viejo: Reportes carga máx. 2,000 ventas.
- 6053 (PR #497): **Cambios de precio** (historial por disparador), **Activos fijos** (depreciación informativa) y **Agregar costo** (`rpc/pos_agregar_costo`, reparte entre la existencia; asiento y salida de caja). Costo por artículo, no por IMEI. Faltan órdenes de compra y requisiciones/solicitudes.
- 6054 (PR #499): **pedidos entre almacenes** (Kardex → Almacenes → «Pedidos», solo con 2+ almacenes; despachar = transferencia existente ya llena) y reportes Solicitudes de inventario / Requisiciones pendientes. De los 6 de Infoplus solo falta «Faltante orden compra».
