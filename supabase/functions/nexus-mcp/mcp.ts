// NEXUS PRO · Conector personal para Claude (MCP) — ETAPA 1: SOLO CONSULTAR (dueño, 06-nov-2026, opción A).
// Protocolo MCP «Streamable HTTP» mínimo: el cliente (la app de Claude) manda JSON-RPC por POST y aquí se responde con JSON.
// Este archivo no toca la base: recibe las consultas ya hechas (datos.ts) para poder probarlo sin Supabase.
// Nada aquí cobra, factura, cambia datos ni manda WhatsApp. La etapa 2 (aplicar pago / generar factura con confirmación
// del dueño) se agrega aparte, cuando el dueño lo apruebe.

export type Consultas = {
  buscarClientes(texto: string, limite: number): Promise<any[]>;
  estadoCuenta(clienteId: string): Promise<any | null>;
  quienDebe(mesesMin: number, agente: string | null, limite: number): Promise<any[]>;
  cobrosDelDia(fecha: string): Promise<any>;
  resumenCiclo(periodo: string): Promise<any>;
  polizasPorVencer(dias: number, limite: number): Promise<any[]>;
  registrar(accion: string, detalle: string, modo?: Modo): Promise<void>;
  // Etapa 2 (solo con la llave de pagos): el agente Muse deja pagos como SOLICITUD.
  prepararComprobante?(clienteId: string, tipo: string): Promise<{ subir_a: string; comprobante: string }>;
  registrarPago?(p: PagoAgente): Promise<any>;
};
export type Modo = 'consulta' | 'pagos';
export type PagoAgente = { cliente_id: string; monto: number; metodo: string; banco: string; referencia: string; cuenta_destino: string; comprobante: string; numero_transaccion: string; fecha_bauche?: string | null; hora_bauche?: string | null; ordenante?: string | null; cuenta_ultimos4?: string | null };

export const PROTOCOLOS = ['2025-06-18', '2025-03-26', '2024-11-05'];

const fmt = (n: number) => 'RD$ ' + Math.round(Number(n) || 0).toLocaleString('en-US');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const mesTxt = (p: string) => { const m = /^(\d{4})-(\d{2})$/.exec(p || ''); return m ? `${MESES[+m[2] - 1]} ${m[1]}` : (p || ''); };

// Fecha y hora de República Dominicana (UTC-4, sin horario de verano).
export function hoyRD(ahora = new Date()) {
  const d = new Date(ahora.getTime() - 4 * 3600 * 1000);
  const y = d.getUTCFullYear(), mo = d.getUTCMonth() + 1, dia = d.getUTCDate();
  return { fecha: `${y}-${String(mo).padStart(2, '0')}-${String(dia).padStart(2, '0')}`, anio: y, mes: mo, dia };
}
// Ciclo de agentes del 20 al 20: el período lleva el mes en que EMPIEZA (20-oct → 20-nov = «2026-10»).
export function cicloActual(ahora = new Date()) {
  const h = hoyRD(ahora);
  let y = h.anio, m = h.mes;
  if (h.dia < 20) { m -= 1; if (m === 0) { m = 12; y -= 1; } }
  return `${y}-${String(m).padStart(2, '0')}`;
}

export const HERRAMIENTAS = [
  {
    name: 'buscar_cliente',
    title: 'Buscar cliente',
    description: 'Busca clientes de NEXUS PRO Seguros por nombre, cédula, número de póliza o WhatsApp. Devuelve hasta 10 con su id, agente, estado y lo que deben (facturas + deuda anterior). Úsalo primero cuando el dueño nombre a un cliente.',
    inputSchema: { type: 'object', properties: { texto: { type: 'string', description: 'Nombre, cédula, póliza o teléfono (parcial vale).' } }, required: ['texto'] },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'estado_cuenta',
    title: 'Estado de cuenta de un cliente',
    description: 'Estado de cuenta de UN cliente: pendiente total, deuda anterior, facturas abiertas por mes y sus últimos pagos. Necesita el id que da buscar_cliente.',
    inputSchema: { type: 'object', properties: { cliente_id: { type: 'string', description: 'id (uuid) del cliente, sacado de buscar_cliente.' } }, required: ['cliente_id'] },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'quien_debe',
    title: 'Quién debe',
    description: 'Clientes activos con facturas atrasadas (de meses anteriores al actual, sin pagar), ordenados por lo que deben. Se puede filtrar por agente.',
    inputSchema: { type: 'object', properties: { meses_minimos: { type: 'integer', minimum: 1, maximum: 24, description: 'Mínimo de facturas atrasadas (por defecto 1).' }, agente: { type: 'string', description: 'Nombre (o parte) del agente, opcional.' }, limite: { type: 'integer', minimum: 1, maximum: 50, description: 'Cuántos mostrar (por defecto 20).' } } },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'cobros_del_dia',
    title: 'Cobros del día',
    description: 'Pagos registrados en un día (hora de República Dominicana): lista, total y total por agente y por método. Sin fecha, es hoy. No cuenta pagos anulados ni reversados.',
    inputSchema: { type: 'object', properties: { fecha: { type: 'string', description: 'AAAA-MM-DD (opcional, por defecto hoy).' } } },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'resumen_ciclo_agentes',
    title: 'Resumen del ciclo 20→20 por agente',
    description: 'Cifras oficiales del ciclo de agentes (del día 20 al 20): cobrado validado, transferido, recibido, entregado al administrador y lo que cada uno tiene en custodia. Las transferencias entre agentes no son cobros. Sin período, es el ciclo actual. Los agentes no tienen comisión.',
    inputSchema: { type: 'object', properties: { periodo: { type: 'string', description: 'AAAA-MM del mes en que EMPIEZA el ciclo (20-oct→20-nov = 2026-10). Opcional.' } } },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'polizas_por_vencer',
    title: 'Pólizas por vencer',
    description: 'Clientes activos cuya póliza vence en los próximos N días (por defecto 30).',
    inputSchema: { type: 'object', properties: { dias: { type: 'integer', minimum: 1, maximum: 365 }, limite: { type: 'integer', minimum: 1, maximum: 50 } } },
    annotations: { readOnlyHint: true },
  },
];

// Etapa 2 (dueño, 01-dic-2026): solo aparecen cuando se entra con la llave de pagos (NEXUS_MCP_LLAVE_PAGOS).
export const HERRAMIENTAS_PAGOS = [
  {
    name: 'preparar_comprobante',
    title: 'Preparar la subida del bauche',
    description: 'Paso 1 para registrar un pago: devuelve un enlace de un solo uso para subir la foto del bauche (HTTP PUT con la imagen como cuerpo, máximo 5 MB, JPG/PNG/WebP) y el valor «comprobante» que después se le pasa a registrar_pago. Suba la foto enseguida: el enlace vence.',
    inputSchema: { type: 'object', properties: { cliente_id: { type: 'string', description: 'id (uuid) del cliente, sacado de buscar_cliente.' }, tipo: { type: 'string', enum: ['jpg', 'png', 'webp'], description: 'Tipo de imagen (por defecto jpg).' } }, required: ['cliente_id'] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  },
  {
    name: 'registrar_pago',
    title: 'Registrar pago como solicitud',
    description: 'Registra un pago por Transferencia o Depósito de un cliente de seguros y lo deja PENDIENTE: el dueño lo valida o lo rechaza en Solicitudes. Al registrarse ya le baja la deuda al cliente, así que úselo solo cuando el cliente, el monto y el bauche estén verificados. No acepta más de lo que el cliente debe, ni efectivo, ni pagos a «deuda anterior». Un bauche ya registrado (misma foto o mismo número de transacción) se rechaza. «Gestionado por» queda el dueño de la cuenta de destino. Máximo 30 por día.',
    inputSchema: { type: 'object', properties: {
      cliente_id: { type: 'string', description: 'id (uuid) del cliente, sacado de buscar_cliente.' },
      monto: { type: 'number', description: 'Monto en RD$, igual al del bauche.' },
      metodo: { type: 'string', enum: ['Transferencia', 'Depósito'] },
      banco: { type: 'string', description: 'Banco del bauche: Banreservas, BHD, Popular u otro.' },
      referencia: { type: 'string', description: 'Frase del mes que paga: «Paga la cuota de noviembre 2026».' },
      cuenta_destino: { type: 'string', description: 'Nombre del dueño de la cuenta donde entró el dinero (ej.: ESTERLIN o ROBINSON).' },
      comprobante: { type: 'string', description: 'El valor «comprobante» que dio preparar_comprobante, ya con la foto subida.' },
      numero_transaccion: { type: 'string', description: 'Número de confirmación o referencia que trae el bauche. Sirve para no registrar el mismo bauche dos veces.' },
      fecha_bauche: { type: 'string', description: 'AAAA-MM-DD que dice el bauche (opcional).' },
      hora_bauche: { type: 'string', description: 'HH:MM que dice el bauche (opcional).' },
      ordenante: { type: 'string', description: 'Nombre de quien envió el dinero según el bauche (opcional).' },
      cuenta_ultimos4: { type: 'string', description: 'Últimos 4 dígitos de la cuenta que RECIBIÓ el dinero según el bauche (opcional, recomendado: el sistema avisa si no coincide con la cuenta de destino elegida).' },
    }, required: ['cliente_id', 'monto', 'metodo', 'banco', 'referencia', 'cuenta_destino', 'comprobante', 'numero_transaccion'] },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
  },
];
export const herramientasDe = (modo: Modo) => modo === 'pagos' ? [...HERRAMIENTAS, ...HERRAMIENTAS_PAGOS] : HERRAMIENTAS;

const INSTRUCCIONES_PAGOS = 'Conector del agente Muse para NEXUS PRO Seguros (República Dominicana, montos en RD$). Puede consultar y, además, registrar pagos por Transferencia o Depósito como SOLICITUD con registrar_pago: quedan pendientes y solo el dueño los valida o rechaza en la pantalla Solicitudes. ' +
  'Antes de registrar: identifique al cliente con buscar_cliente y estado_cuenta, confirme que el monto del bauche no pasa de lo que debe, y suba la foto con preparar_comprobante. Si hay duda sobre el cliente o el bauche, no registre: pregunte al dueño. No puede validar, anular, facturar ni enviar WhatsApp. ' +
  'Reglas: los agentes no tienen comisión; el ciclo de agentes va del día 20 al 20; una transferencia entre agentes no es un cobro.';

const INSTRUCCIONES = 'Conector personal del dueño de NEXUS PRO Seguros (República Dominicana, montos en RD$). Responde en español sencillo, de usted, corto y con tablas cuando ayude. ' +
  'ETAPA 1: solo consulta; no puede cobrar, facturar, cambiar datos ni enviar WhatsApp. Si el dueño pide aplicar un pago o generar una factura, dígale que eso todavía se hace en NEXUS (pantalla «Registrar pago» o «Generar factura»). ' +
  'Reglas: los agentes no tienen comisión; el ciclo de agentes va del día 20 al 20; una transferencia entre agentes no es un cobro.';

const ent = (v: unknown, def: number, min: number, max: number) => { const n = Math.floor(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function tabla(cab: string[], filas: (string | number)[][]) {
  if (!filas.length) return '';
  return ['| ' + cab.join(' | ') + ' |', '|' + cab.map(() => '---').join('|') + '|', ...filas.map(f => '| ' + f.map(x => String(x ?? '').replace(/\|/g, '/')).join(' | ') + ' |')].join('\n');
}

export async function ejecutarHerramienta(nombre: string, args: any, q: Consultas, ahora = new Date(), modo: Modo = 'consulta'): Promise<{ texto: string; datos: any }> {
  args = args && typeof args === 'object' ? args : {};
  if (nombre === 'preparar_comprobante' || nombre === 'registrar_pago') {
    if (modo !== 'pagos' || !q.prepararComprobante || !q.registrarPago) throw new Error('Registrar pagos no está habilitado en este conector.');
    const cid = String(args.cliente_id || '').trim();
    if (!uuid.test(cid)) throw new Error('Falta el id del cliente: use primero buscar_cliente.');
    if (nombre === 'preparar_comprobante') {
      const tipo = ['jpg', 'png', 'webp'].includes(String(args.tipo || 'jpg')) ? String(args.tipo || 'jpg') : 'jpg';
      const r = await q.prepararComprobante(cid, tipo);
      return { texto: `Suba la foto del bauche con HTTP PUT (la imagen como cuerpo, cabecera Content-Type: image/jpeg, image/png o image/webp, máximo 5 MB) a:\n${r.subir_a}\n\nEl enlace sirve una sola vez y vence: suba la foto enseguida. Después llame a registrar_pago con:\ncomprobante = ${r.comprobante}`, datos: r };
    }
    const monto = Math.round(Number(args.monto) * 100) / 100;
    if (!Number.isFinite(monto) || monto <= 0) throw new Error('El monto debe ser mayor que 0.');
    const metodo = String(args.metodo || '').trim();
    if (metodo !== 'Transferencia' && metodo !== 'Depósito') throw new Error('Solo Transferencia o Depósito.');
    const txt = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
    const banco = txt(args.banco, 60), referencia = txt(args.referencia, 120), cuenta = txt(args.cuenta_destino, 60), comprobante = txt(args.comprobante, 400), numero = txt(args.numero_transaccion, 60);
    if (!banco) throw new Error('Falta el banco.');
    if (!referencia) throw new Error('Falta la referencia (ej.: Paga la cuota de noviembre 2026).');
    if (!cuenta) throw new Error('Falta la cuenta de destino (ESTERLIN o ROBINSON).');
    if (!comprobante) throw new Error('Falta el comprobante: use primero preparar_comprobante.');
    if (numero.replace(/[^A-Za-z0-9]/g, '').length < 5) throw new Error('Falta el número de transacción del bauche (mínimo 5 caracteres).');
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(String(args.fecha_bauche || '')) ? String(args.fecha_bauche) : null;
    const hora = /^\d{1,2}:\d{2}/.test(String(args.hora_bauche || '')) ? String(args.hora_bauche).slice(0, 5) : null;
    const r = await q.registrarPago({ cliente_id: cid, monto, metodo, banco, referencia, cuenta_destino: cuenta, comprobante, numero_transaccion: numero, fecha_bauche: fecha, hora_bauche: hora, ordenante: txt(args.ordenante, 80) || null, cuenta_ultimos4: /^\d{4}$/.test(String(args.cuenta_ultimos4 || '').trim()) ? String(args.cuenta_ultimos4).trim() : null });
    return {
      texto: r.reintento
        ? `Ese pago ya estaba registrado (no se duplicó): ${fmt(r.monto)} · ${r.validacion_estado === 'validado' ? 'ya validado por el dueño' : 'sigue pendiente de validar'}.`
        : `Pago registrado como SOLICITUD: **${r.cliente || 'cliente'}** · **${fmt(r.monto)}** · ${metodo} ${banco} · cuenta de ${r.cuenta || cuenta}.\nQueda pendiente: el dueño lo valida o lo rechaza en Solicitudes. Van ${r.registrados_hoy} de 30 hoy.`,
      datos: r,
    };
  }
  if (nombre === 'buscar_cliente') {
    const texto = String(args.texto || '').trim().slice(0, 80);
    if (texto.length < 2) throw new Error('Escriba al menos 2 letras o números.');
    const r = await q.buscarClientes(texto, 10);
    if (!r.length) return { texto: `No encontré clientes con «${texto}».`, datos: { clientes: [] } };
    return {
      texto: `${r.length} cliente(s) con «${texto}»:\n\n` + tabla(['Cliente', 'Cédula', 'Póliza', 'Agente', 'Estado', 'Debe', 'id'],
        r.map(c => [c.nombre, c.cedula || '—', c.poliza || '—', c.agente || '—', c.activo ? 'Activo' : 'Inactivo', fmt(c.pendiente), c.id])),
      datos: { clientes: r },
    };
  }
  if (nombre === 'estado_cuenta') {
    const id = String(args.cliente_id || '').trim();
    if (!uuid.test(id)) throw new Error('Falta el id del cliente: use primero buscar_cliente.');
    const e = await q.estadoCuenta(id);
    if (!e) return { texto: 'No existe un cliente con ese id.', datos: null };
    const fa = tabla(['Mes', 'Total', 'Estado'], (e.facturas_abiertas || []).map((f: any) => [mesTxt(f.periodo), fmt(f.total), f.estado]));
    const pa = tabla(['Fecha', 'Monto', 'Método', 'Banco', 'Agente', 'Estado'], (e.ultimos_pagos || []).map((p: any) => [p.fecha, fmt(p.monto), p.metodo || '—', p.banco || '—', p.agente || '—', p.estado || 'Activo']));
    return {
      texto: `**${e.nombre}**${e.activo ? '' : ' (inactivo)'} · agente ${e.agente || '—'} · póliza ${e.poliza || '—'}${e.vence ? ' · vence ' + e.vence : ''}\n\n` +
        `Debe en facturas: **${fmt(e.pendiente_facturas)}**` + (e.deuda_anterior > 0 ? ` · deuda anterior: ${fmt(e.deuda_anterior)} · total: **${fmt(e.pendiente_total)}**` : '') +
        `\nFacturado: ${fmt(e.deuda_total)} · pagado: ${fmt(e.pagado)}\n\n` +
        (fa ? `Facturas abiertas:\n${fa}\n\n` : 'No tiene facturas abiertas.\n\n') +
        (pa ? `Últimos pagos:\n${pa}` : 'Sin pagos registrados.'),
      datos: e,
    };
  }
  if (nombre === 'quien_debe') {
    const meses = ent(args.meses_minimos, 1, 1, 24), lim = ent(args.limite, 20, 1, 50);
    const agente = args.agente ? String(args.agente).trim().slice(0, 60) : null;
    const r = await q.quienDebe(meses, agente, lim);
    if (!r.length) return { texto: `Nadie tiene ${meses}+ factura(s) atrasada(s)${agente ? ' con el agente «' + agente + '»' : ''}.`, datos: { clientes: [] } };
    const total = r.reduce((s, c) => s + (Number(c.pendiente) || 0), 0);
    return {
      texto: `${r.length} cliente(s) con ${meses}+ factura(s) atrasada(s)${agente ? ' · agente «' + agente + '»' : ''} · suman ${fmt(total)}:\n\n` +
        tabla(['Cliente', 'Atrasadas', 'Más vieja', 'Debe', 'Agente', 'WhatsApp'], r.map(c => [c.nombre, c.atrasadas, mesTxt(c.mas_vieja), fmt(c.pendiente), c.agente || '—', c.wa || '—'])),
      datos: { clientes: r, total },
    };
  }
  if (nombre === 'cobros_del_dia') {
    const fecha = args.fecha ? String(args.fecha).trim() : hoyRD(ahora).fecha;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) throw new Error('La fecha va como AAAA-MM-DD.');
    const r = await q.cobrosDelDia(fecha);
    if (!r.pagos.length) return { texto: `No hay pagos registrados el ${fecha}.`, datos: r };
    return {
      texto: `Pagos del ${fecha}: **${r.pagos.length}** por **${fmt(r.total)}**.\n\nPor agente:\n` +
        tabla(['Agente', 'Pagos', 'Total'], r.por_agente.map((a: any) => [a.agente, a.cantidad, fmt(a.total)])) + '\n\nPor método:\n' +
        tabla(['Método', 'Total'], r.por_metodo.map((m: any) => [m.metodo, fmt(m.total)])) + '\n\nDetalle:\n' +
        tabla(['Hora', 'Cliente', 'Monto', 'Método', 'Agente'], r.pagos.slice(0, 40).map((p: any) => [p.hora, p.cliente, fmt(p.monto), p.metodo || '—', p.agente || '—'])),
      datos: r,
    };
  }
  if (nombre === 'resumen_ciclo_agentes') {
    const periodo = args.periodo ? String(args.periodo).trim() : cicloActual(ahora);
    if (!/^\d{4}-\d{2}$/.test(periodo)) throw new Error('El período va como AAAA-MM (mes en que empieza el ciclo).');
    const r = await q.resumenCiclo(periodo);
    return {
      texto: `Ciclo del 20 de ${mesTxt(periodo)} al 20 del mes siguiente${r.cerrado ? ' (cerrado)' : ' (en curso)'} · total cobrado del negocio: **${fmt(r.total_cobrado)}** (las transferencias no se suman).\n\n` +
        tabla(['Agente', 'Cobrado', 'Transferido', 'Recibido', 'Entregó al admin', 'En custodia'],
          r.agentes.map((a: any) => [a.agente, fmt(a.cobrado), fmt(a.transferido), fmt(a.recibido), fmt(a.entregado_admin), fmt(a.en_custodia)])),
      datos: r,
    };
  }
  if (nombre === 'polizas_por_vencer') {
    const dias = ent(args.dias, 30, 1, 365), lim = ent(args.limite, 30, 1, 50);
    const r = await q.polizasPorVencer(dias, lim);
    if (!r.length) return { texto: `Ninguna póliza vence en los próximos ${dias} días.`, datos: { clientes: [] } };
    return {
      texto: `${r.length} póliza(s) vencen en los próximos ${dias} días:\n\n` + tabla(['Cliente', 'Vence', 'Días', 'Agente', 'WhatsApp'], r.map(c => [c.nombre, c.vence, c.dias, c.agente || '—', c.wa || '—'])),
      datos: { clientes: r },
    };
  }
  throw new Error('Herramienta desconocida: ' + nombre);
}

// JSON-RPC 2.0. Devuelve el objeto de respuesta, o null para notificaciones (sin id).
export async function manejarMensaje(msg: any, q: Consultas, ahora = new Date(), modo: Modo = 'consulta'): Promise<any | null> {
  const id = msg && Object.prototype.hasOwnProperty.call(msg, 'id') ? msg.id : undefined;
  const ok = (result: any) => ({ jsonrpc: '2.0', id, result });
  const err = (code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });
  if (!msg || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') return err(-32600, 'Solicitud inválida');
  if (id === undefined) return null; // notificación (p. ej. notifications/initialized)
  const m = msg.method, p = msg.params || {};
  if (m === 'initialize') {
    const pedida = String(p.protocolVersion || '');
    return ok({
      protocolVersion: PROTOCOLOS.includes(pedida) ? pedida : PROTOCOLOS[0],
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: 'nexus-pro', title: 'NEXUS PRO Seguros', version: modo === 'pagos' ? '2.0.0' : '1.0.0' },
      instructions: modo === 'pagos' ? INSTRUCCIONES_PAGOS : INSTRUCCIONES,
    });
  }
  if (m === 'ping') return ok({});
  if (m === 'tools/list') return ok({ tools: herramientasDe(modo) });
  if (m === 'tools/call') {
    const nombre = String(p.name || '');
    if (!herramientasDe(modo).some(h => h.name === nombre)) return err(-32602, 'Herramienta desconocida: ' + nombre);
    const escribe = HERRAMIENTAS_PAGOS.some(h => h.name === nombre);
    const resumen = `${nombre} ${JSON.stringify(p.arguments || {}).slice(0, 300)}`;
    try {
      const r = await ejecutarHerramienta(nombre, p.arguments, q, ahora, modo);
      try { await q.registrar(escribe ? 'MCP_PAGO_AGENTE' : 'MCP_CONSULTA', resumen, modo); } catch (_) { /* la consulta no falla por la auditoría */ }
      return ok({ content: [{ type: 'text', text: r.texto }], structuredContent: { resultado: r.datos }, isError: false });
    } catch (e) {
      // Un intento de escribir que se rechaza también queda anotado.
      if (escribe) { try { await q.registrar('MCP_PAGO_AGENTE_RECHAZADO', `${resumen} → ${String((e as Error)?.message || e).slice(0, 160)}`, modo); } catch (_) { /* idem */ } }
      return ok({ content: [{ type: 'text', text: 'No se pudo: ' + String((e as Error)?.message || e) }], isError: true });
    }
  }
  if (m === 'resources/list') return ok({ resources: [] });
  if (m === 'prompts/list') return ok({ prompts: [] });
  return err(-32601, 'Método no disponible: ' + m);
}

// Comparación de texto en tiempo constante (para la llave del enlace).
export function igualSeguro(a: string, b: string) {
  const ea = new TextEncoder().encode(a), eb = new TextEncoder().encode(b);
  let d = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i++) d |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return d === 0;
}

export const LLAVE_MINIMA = 32;

// Petición HTTP completa. La llave va como último tramo del enlace: …/functions/v1/nexus-mcp/<llave>.
// llavePagos (opcional): una SEGUNDA llave, distinta, que además habilita registrar pagos como solicitud.
// Si falta, es corta o es igual a la de consulta, escribir queda apagado.
export async function manejarHttp(req: Request, llave: string, q: Consultas, ahora = new Date(), llavePagos = ''): Promise<Response> {
  const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  const partes = new URL(req.url).pathname.split('/').filter(Boolean);
  const dada = decodeURIComponent(partes[partes.length - 1] || '');
  const okConsulta = !!llave && llave.length >= LLAVE_MINIMA && igualSeguro(dada, llave);
  const pagosActivo = !!llavePagos && llavePagos.length >= LLAVE_MINIMA && !igualSeguro(llavePagos, llave || '');
  const okPagos = pagosActivo && igualSeguro(dada, llavePagos);
  const modo: Modo = okPagos && !okConsulta ? 'pagos' : 'consulta';
  if (!okConsulta && !okPagos) {
    await new Promise(r => setTimeout(r, 400)); // frena a quien prueba llaves
    return new Response(JSON.stringify({ error: 'no autorizado' }), { status: 401, headers: H });
  }
  if (req.method === 'GET') return new Response(null, { status: 405, headers: { Allow: 'POST' } }); // sin canal de eventos
  if (req.method === 'DELETE') return new Response(null, { status: 204 });
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const crudo = await req.text();
  if (crudo.length > 65536) return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Demasiado grande' } }), { status: 413, headers: H });
  let cuerpo: any;
  try { cuerpo = JSON.parse(crudo); } catch (_) { return new Response(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON inválido' } }), { status: 400, headers: H }); }
  if (Array.isArray(cuerpo)) {
    const rs = (await Promise.all(cuerpo.slice(0, 20).map(x => manejarMensaje(x, q, ahora, modo)))).filter(Boolean);
    return rs.length ? new Response(JSON.stringify(rs), { status: 200, headers: H }) : new Response(null, { status: 202 });
  }
  const r = await manejarMensaje(cuerpo, q, ahora, modo);
  return r ? new Response(JSON.stringify(r), { status: 200, headers: H }) : new Response(null, { status: 202 });
}
