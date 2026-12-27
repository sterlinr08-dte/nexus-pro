// QA de la rueda de fecha (27-dic-2026) en la app real a 390 px, contra la REST simulada de qa-crm-mock-server.js. Las reglas de la rueda
// se prueban a fondo en bayolcell-taller/scripts/pruebas/rueda-fecha.cjs (mismo archivo); aquí, que engancha con NEXUS PRO.
// Uso: node scripts/qa-crm-mock-server.js &   QA_OUT=/ruta node scripts/qa-rueda-fecha.mjs
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node22/lib/node_modules/playwright'); }
const { chromium } = pw;
const path = require('path'), fs = require('fs'), os = require('os'), http = require('http');
const BASE = process.env.QA_BASE || 'http://127.0.0.1:8942';
const OUT = (process.env.QA_OUT || path.join(os.tmpdir(), 'qa-rueda-fecha')) + path.sep; fs.mkdirSync(OUT, { recursive: true });
const PFX = process.env.QA_PFX || 'v5-';
const TABLER = process.env.QA_TABLER || '';
let pass = 0, fail = 0;
const ok = (c, m, extra) => { if (c) { pass++; console.log('PASS  ' + m); } else { fail++; console.log('FAIL  ' + m + (extra !== undefined ? ' :: ' + JSON.stringify(extra).slice(0, 600) : '')); } };
const qa = (p) => new Promise((r) => http.get(BASE + '/__qa/' + p, (res) => { let s = ''; res.on('data', c => s += c); res.on('end', () => r(s)); }).on('error', () => r('')));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ID = { admin: '00000000-0000-4000-8000-000000000001', agente: '00000000-0000-4000-8000-000000000002' };

async function abrir(browser, { w, h, rol, login = false, tema = null, claroOff = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 769, hasTouch: w < 769, locale: 'es-DO', timezoneId: 'America/Santo_Domingo' });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') { const t = m.text(); if (/Failed to load resource|net::ERR|favicon|tabler|googleapis|sentry|emailjs/i.test(t)) return; errs.push('console: ' + t); } });
  page.on('dialog', d => d.dismiss().catch(() => {}));
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async r => { try { const u = r.request().url();
    if (TABLER && /tabler-icons\.min\.css/.test(u)) return r.fulfill({ path: path.join(TABLER, 'tabler-icons.min.css'), contentType: 'text/css' });
    if (TABLER && /tabler-icons\.woff2/.test(u)) return r.fulfill({ path: path.join(TABLER, 'fonts', 'tabler-icons.woff2'), contentType: 'font/woff2' });
    if (/supabase\.co\//.test(u)) { const resp = await r.fetch({ url: u.replace(/^https:\/\/[^/]+/, BASE + '/supa') }); return r.fulfill({ response: resp }); }
    return r.fulfill({ status: 200, contentType: /\.css|fonts\.googleapis/.test(u) ? 'text/css' : 'application/javascript', body: '' }); } catch (e) { /* contexto cerrado */ } });
  await page.addInitScript(({ rol, id, login, tema, claroOff }) => {
    if (tema) localStorage.setItem('nx_tema', tema); else localStorage.removeItem('nx_tema');
    localStorage.removeItem('nx_tgo_off');
    if (claroOff) localStorage.setItem('nx_claro_off', '1'); else localStorage.removeItem('nx_claro_off');
    if (login) return;
    localStorage.setItem('nx_auth_mode', 'legacy');
    sessionStorage.setItem('nx_sesion', JSON.stringify({ id, nom: rol === 'admin' ? 'Esterlin Espinal' : 'Robinson Perez', rol, cargo: rol.toUpperCase(), organizacion_id: '00000000-0000-4000-8000-000000000009', inicio: Date.now() }));
    sessionStorage.setItem('nx_sesion_actividad', String(Date.now())); sessionStorage.setItem('nx_ya_saludo', '1');
  }, { rol, id: ID[rol], login, tema, claroOff });
  await page.goto(BASE + '/index.html', { waitUntil: 'load' });
  if (!login) {
    await page.waitForFunction(() => typeof ST !== 'undefined' && (ST.clientes || []).length > 0, null, { timeout: 25000 });
    await page.waitForFunction(() => !document.getElementById('nxSplash') || getComputedStyle(document.getElementById('nxSplash')).opacity === '0', null, { timeout: 8000 }).catch(() => {});
  }
  await sleep(2500);
  return { ctx, page, errs };
}

const browser = await chromium.launch();
const cel = async (rol) => {
  const { ctx, page: p, errs } = await abrir(browser, { w: 390, h: 844, rol }), n = (t) => rol + ' 390: ' + t; const R = p.locator('#ruedaFecha'), dice = () => p.locator('#ruedaFecha .dice').innerText();
  await p.waitForFunction(() => window.RuedaFecha, null, { timeout: 30000 }).catch(() => {}); ok(await p.evaluate(() => !!window.RuedaFecha), n('la rueda se carga'));
  await p.evaluate(() => abrirNuevoCli()); await sleep(1500);
  const abierto = await p.locator('#mCli.open #cFecNac').count(); ok(abierto === 1, n('Nuevo cliente abierto'), abierto);
  if (abierto) {
    await p.locator('#cFecNac').scrollIntoViewIfNeeded(); await p.locator('#cFecNac').tap(); await sleep(700); ok(await R.count() === 1 && await p.locator('#ruedaFecha h2').innerText() === 'Fecha de nacimiento' && await dice() === 'Gire para elegir', n('nacimiento vacío abre la rueda sin inventar fecha'));
    const arriba = await p.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight - 60)?.id); ok(arriba === 'ruedaFecha', n('queda por encima de la ventana'), arriba); ok(await p.evaluate(() => !!document.getElementById('ruedaFecha').shadowRoot.querySelector('.osc') === (!document.documentElement.classList.contains('tema-claro'))), n('la rueda va con el tema')); await p.screenshot({ path: OUT + rol + '-cliente.png' });
    await p.locator('#ruedaFecha [data-c=d] .it').nth(2).tap(); await sleep(500); await p.locator('#ruedaFecha .listo').tap(); await sleep(500); ok(await p.inputValue('#cFecNac') === '1990-01-03' && await p.locator('#mCli.open').count() === 1 && !await R.count(), n('Listo la guarda y la ventana del cliente sigue abierta'), await p.inputValue('#cFecNac')); ok(!await p.evaluate(() => document.getElementById('cFecNac').dataset.nxVacio), n('la guía «dd/mm/aaaa» se quita'));
    await p.locator('#cFecNac').tap(); await sleep(500); await p.keyboard.press('Escape'); await sleep(400); ok(await p.locator('#mCli.open').count() === 1 && !await R.count(), n('Escape cierra solo la rueda'));
  }
  const q = await p.evaluate(() => [...document.querySelectorAll('input[type=date]')].map((i) => { RuedaFecha.abrir(i); const h = document.getElementById('ruedaFecha'), t = h ? h.shadowRoot.querySelector('h2').textContent : null; if (h) { RuedaFecha.cerrar(); h.remove(); } return i.id + '=' + t; })); console.log('CAMPOS ' + q.join(' · ')); ok(q.some((x) => /^pgFechaD=null/.test(x)) && q.some((x) => /^cFecIni=[^n]/.test(x)), n('rangos fuera, fechas sueltas dentro'), q);
  ok(!errs.length, n('sin errores'), errs); await ctx.close(); };
const pc = async () => { const { ctx, page: p, errs } = await abrir(browser, { w: 1280, h: 800, rol: 'admin' }); await p.waitForFunction(() => window.RuedaFecha, null, { timeout: 30000 }).catch(() => {}); await p.evaluate(() => { const i = document.createElement('input'); i.type = 'date'; i.id = 'zz'; i.style.cssText = 'position:fixed;top:80px;left:400px;z-index:2147483000'; document.body.appendChild(i); }); await p.click('#zz'); await sleep(300); ok(!await p.locator('#ruedaFecha').count(), 'PC 1280: con ratón no cambia'); ok(!errs.length, 'PC 1280: sin errores', errs); await ctx.close(); };
await Promise.all([cel('admin'), cel('agente'), pc()]); await browser.close(); console.log(pass + ' PASS · ' + fail + ' FAIL'); process.exit(fail ? 1 : 0);
