// QA (01-dic-2026): una foto de bauche pesada se achica antes de subir; una liviana sube tal cual.
// Uso: PORT=8942 node scripts/qa-crm-mock-server.js &   y   node scripts/qa-bauche-pesado.mjs
import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:8942';
let pass = 0, fail = 0; const ok = (c, t) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + t); };
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const page = await ctx.newPage();
const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('dialog', d => d.dismiss().catch(() => {}));
await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async r => { try { const u = r.request().url();
  if (/supabase\.co\//.test(u)) { const resp = await r.fetch({ url: u.replace(/^https:\/\/[^/]+/, BASE + '/supa') }); return await r.fulfill({ response: resp }); }
  return await r.fulfill({ status: 200, contentType: /\.css|fonts\.googleapis/.test(u) ? 'text/css' : 'application/javascript', body: '' }); } catch (e) {} });
await page.addInitScript(() => { localStorage.setItem('nx_auth_mode', 'legacy');
  sessionStorage.setItem('nx_sesion', JSON.stringify({ id: '00000000-0000-4000-8000-000000000001', nom: 'Esterlin Espinal', rol: 'admin', cargo: 'ADMIN', organizacion_id: '00000000-0000-4000-8000-000000000009', inicio: Date.now() }));
  sessionStorage.setItem('nx_sesion_actividad', String(Date.now())); sessionStorage.setItem('nx_ya_saludo', '1'); });
await page.goto(BASE + '/index.html', { waitUntil: 'load' });
await page.waitForFunction(() => typeof window.nxAchicarBauche === 'function', null, { timeout: 30000 });
const r = await page.evaluate(async () => {
  const hacer = async (w, h, tipo) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); const d = g.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) { d.data[i] = Math.random() * 255; d.data[i + 1] = Math.random() * 255; d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
    const bl = await new Promise(k => c.toBlob(k, tipo, 0.95)); return new File([bl], 'foto.' + (tipo === 'image/png' ? 'png' : 'jpg'), { type: tipo }); };
  const dim = async f => { const i = new Image(); i.src = URL.createObjectURL(f); await i.decode(); return [i.naturalWidth, i.naturalHeight]; };
  const grande = await hacer(3024, 4032, 'image/png'), chica = await hacer(600, 800, 'image/jpeg');
  const g2 = await window.nxAchicarBauche(grande), c2 = await window.nxAchicarBauche(chica);
  const pdf = new File([new Uint8Array(6 * 1024 * 1024)], 'x.pdf', { type: 'application/pdf' }); const p2 = await window.nxAchicarBauche(pdf);
  return { gIn: grande.size, gOut: g2.size, gTipo: g2.type, gDim: await dim(g2), cIgual: c2 === chica, cIn: chica.size, pIgual: p2 === pdf };
});
console.log(JSON.stringify(r));
ok(r.gIn > 5 * 1024 * 1024, `la foto de prueba pesa más de 5 MB (${(r.gIn / 1048576).toFixed(1)} MB)`);
ok(r.gOut <= 5 * 1024 * 1024, `sale por debajo del límite de 5 MB (${(r.gOut / 1048576).toFixed(2)} MB)`);
ok(r.gTipo === 'image/jpeg', 'sale como JPEG (tipo aceptado por el almacén)');
ok(Math.max(...r.gDim) <= 2000 && Math.max(...r.gDim) >= 1280, `lado mayor entre 1280 y 2000 px (${r.gDim.join('×')})`);
ok(r.cIgual, `la foto liviana (${(r.cIn / 1024).toFixed(0)} KB) sube tal cual, sin tocar`);
ok(r.pIgual, 'un PDF no se toca');
ok(errs.length === 0, 'sin errores de JS ' + errs.slice(0, 2).join(' | '));
await b.close(); console.log(`\n${pass} PASS · ${fail} FAIL`); process.exit(fail ? 1 : 0);
