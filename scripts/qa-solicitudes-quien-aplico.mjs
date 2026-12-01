// QA (01-dic-2026): en Solicitudes → «Pagos pendientes por validar» debe verse quién aplicó el pago.
// Uso: PORT=8942 node scripts/qa-crm-mock-server.js &   y   QA_OUT=<carpeta> node scripts/qa-solicitudes-quien-aplico.mjs
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8942', OUT = process.env.QA_OUT || '.';
const TABLER = process.env.QA_TABLER || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const u = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ENT = [
  { id: u(9001), agente_id: u(101), cobrado_por: u(102), monto: 6500, metodo: 'Transferencia', banco: 'BHD', referencia: 'Paga la cuota de noviembre 2026', nota: 'Depósito de cliente Maria Perez a cuenta Esterlin', fecha: new Date().toISOString(), created_at: new Date().toISOString(), confirmado: false, depositado: true, es_directo: true, cobro_id: u(200), cliente_id: u(200), abono_id: u(8001), anulado: false, created_by: 'LORIBEL', comprobante_url: 'https://x/a.jpg' },
  { id: u(9002), agente_id: u(101), cobrado_por: u(102), monto: 4000, metodo: 'Transferencia', banco: 'Popular', referencia: 'Paga la cuota de diciembre 2026', nota: 'Depósito de cliente Juan Rodriguez a cuenta Esterlin', fecha: new Date().toISOString(), created_at: new Date().toISOString(), confirmado: false, depositado: true, es_directo: true, cobro_id: u(201), cliente_id: u(201), abono_id: u(8002), anulado: false, created_by: 'ROBINSON', comprobante_url: null },
  { id: u(9003), agente_id: u(102), cobrado_por: u(102), monto: 3500, metodo: 'Transferencia', banco: 'BHD', referencia: 'x', nota: '', fecha: new Date().toISOString(), created_at: new Date().toISOString(), confirmado: false, depositado: true, es_directo: true, cobro_id: u(202), cliente_id: u(202), abono_id: u(8003), anulado: true, created_by: 'LORIBEL', comprobante_url: null },
];
const PEND = [{ abono_id: u(8003), cliente_id: u(202), cliente: 'Ana Martinez', monto: 3500, metodo: 'Transferencia', banco: 'BHD', referencia: 'x', comprobante_url: '', fecha: new Date().toISOString(), agente_id: u(102), agente: 'Robinson Perez', cobrado_por_id: u(102), cobrado_por: 'Robinson Perez', puede_validar: true }];
let pass = 0, fail = 0; const ok = (c, t) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + t); };
const b = await chromium.launch();
for (const [nombre, w, h] of [['movil', 390, 844], ['pc', 1280, 800]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }); const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  page.on('dialog', d => d.dismiss().catch(() => {}));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async r => { try { const url = r.request().url();
    if (TABLER && /tabler-icons\.min\.css/.test(url)) return await r.fulfill({ path: path.join(TABLER, 'tabler-icons.min.css'), contentType: 'text/css' });
    if (TABLER && /tabler-icons\.woff2/.test(url)) return await r.fulfill({ path: path.join(TABLER, 'fonts', 'tabler-icons.woff2'), contentType: 'font/woff2' });
    if (/rest\/v1\/entregas_admin/.test(url)) { const q = decodeURIComponent(url); let d = ENT; if (/confirmado=eq\.false/.test(q)) d = d.filter(e => !e.confirmado && !e.anulado); const m = /abono_id=in\.\(([^)]*)\)/.exec(q); if (m) d = ENT.filter(e => m[1].split(',').includes(e.abono_id)); return await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(d) }); }
    if (/rpc\/seguros_pagos_pendientes_validacion/.test(url)) return await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(PEND) });
    if (/supabase\.co\//.test(url)) { const resp = await r.fetch({ url: url.replace(/^https:\/\/[^/]+/, BASE + '/supa') }); return await r.fulfill({ response: resp }); }
    return await r.fulfill({ status: 200, contentType: /\.css|fonts\.googleapis/.test(url) ? 'text/css' : 'application/javascript', body: '' }); } catch (e) {} });
  await page.addInitScript(() => { localStorage.setItem('nx_auth_mode', 'legacy');
    sessionStorage.setItem('nx_sesion', JSON.stringify({ id: '00000000-0000-4000-8000-000000000001', nom: 'Esterlin Espinal', rol: 'admin', cargo: 'ADMIN', organizacion_id: '00000000-0000-4000-8000-000000000009', inicio: Date.now() }));
    sessionStorage.setItem('nx_sesion_actividad', String(Date.now())); sessionStorage.setItem('nx_ya_saludo', '1'); });
  await page.goto(BASE + '/index.html', { waitUntil: 'load' });
  await page.waitForFunction(() => typeof ST !== 'undefined' && (ST.clientes || []).length > 0, null, { timeout: 25000 }); await sleep(2500);
  await page.evaluate(async () => { try { sesion.rol = 'admin'; } catch (e) {} API.token = 'qa-token'; window.nxAbrirSolicitudes(); });
  await page.waitForSelector('#v-solicitudes .nxSL-section-pend', { timeout: 15000 }); await sleep(3500);
  const r = await page.evaluate(() => { const s = document.querySelector('#v-solicitudes .nxSL-section-pend'); const t = s.innerText;
    const els = [...s.querySelectorAll('.nxSL-aplico')].map(e => { const c = getComputedStyle(e), q = e.getBoundingClientRect(); return { t: e.innerText.trim(), fs: parseFloat(c.fontSize), vis: q.width > 0 && q.height > 0, der: q.right, color: c.color }; });
    return { t, els, vw: innerWidth, sw: document.documentElement.scrollWidth, titulo: (s.querySelector('.nxSL-section-title') || {}).innerText }; });
  ok(/PAGOS PENDIENTES POR VALIDAR/i.test(r.titulo || ''), `${nombre}: título de la cola`);
  ok(r.els.some(e => /^LORIBEL$/i.test(e.t)), `${nombre}: entrega 1, columna APLICÓ = LORIBEL`);
  ok(r.els.some(e => /^ROBINSON$/i.test(e.t)), `${nombre}: entrega 2, columna APLICÓ = ROBINSON`);
  ok(r.els.length === 3, `${nombre}: 3 etiquetas (2 entregas + 1 validación bancaria) — hay ${r.els.length}`);
  ok(r.els.every(e => e.vis && e.fs >= 11), `${nombre}: visibles, misma letra que el resto de la tabla (${r.els.map(e => e.fs).join(', ')})`);
  ok(r.sw <= r.vw + 1, `${nombre}: sin desborde horizontal de la página (${r.sw} ≤ ${r.vw})`);
  ok(/APLICÓ/.test(r.t) && !/\bAGENTE\b/.test(r.t.split('VALIDACIONES BANCARIAS')[0]), `${nombre}: la columna dice APLICÓ y ya no AGENTE`);
  ok(/Cuenta de Esterlin/i.test(r.t), `${nombre}: sigue viéndose a qué cuenta entró`);
  ok(errs.length === 0, `${nombre}: sin errores de JS ${errs.slice(0, 2).join(' | ')}`);
  await page.locator('#v-solicitudes .nxSL-section-pend').screenshot({ path: path.join(OUT, `quien-aplico-${nombre}.png`) }).catch(() => {});
  await ctx.close();
}
await b.close(); console.log(`\n${pass} PASS · ${fail} FAIL`); process.exit(fail ? 1 : 0);
