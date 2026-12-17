// 17-dic-2026 · resyncEstadoFacturas (opción A): cambia el estado solo en pantalla y NO manda escrituras a facturas.
// Correr con el servidor simulado: node scripts/qa-crm-mock-server.js &  luego  W=1280 H=900 node scripts/qa-facturas-estado-servidor/navegador-sin-escritura.cjs x
// (usa los íconos de tabler de la carpeta T si existe; si no, la página carga sin íconos).
// Capturas locales (mock 8942) para la limpieza de estilo. Uso: node shots.cjs <outdir> [vistas...]
const { chromium } = require('playwright'); const path=require('path'),fs=require('fs');
const OUT=process.argv[2]; fs.mkdirSync(OUT,{recursive:true});
const T='/tmp/claude-0/-home-user-nexus-pro/93030ade-f60e-5c69-95e5-b8cd3ec95121/scratchpad/tabler/package/dist';
const V={
 dashboard:"nav('dashboard')", clientes:"nav('clientes')", polizas:"(ST.clientes||[]).forEach((c,i)=>{c.nom=['JOHNQUELY CEFERINO ESTEVEZ CORDERO','RAFAEL EMILIO BARRIENTOS RODRIGUEZ','YSOLINA MERCEDES CASTILLO GOMEZ','ANA MARTINEZ'][i%4];if(c.numero_poliza)c.numero_poliza='POL-2026-1548'+String(i).padStart(2,'0');c.fecha_fin='2027-01-15'});nav('polizas')", mayor:"nav('mayor')", asientos:"nav('asientos')", dgii:"nav('dgii')",
 crm:"nxAbrirCrm()",
 cfg1:"nav('config');setTimeout(()=>switchCfgTab(1),500)",cfg2:"nav('config');setTimeout(()=>switchCfgTab(2),500)",cfg3:"nav('config');setTimeout(()=>switchCfgTab(3),500)",cfg4:"nav('config');setTimeout(()=>switchCfgTab(4),500)",cfg5:"nav('config');setTimeout(()=>switchCfgTab(5),500)",cfg6:"nav('config');setTimeout(()=>switchCfgTab(6),500)",cfg7:"nav('config');setTimeout(()=>switchCfgTab(7),500)",cfg9:"nav('config');setTimeout(()=>switchCfgTab(9),500)",cfg12:"nav('config');setTimeout(()=>switchCfgTab(12),500)",
 dc:"window.nxAbrirDetallesCobro()", wa:"nav('waInbox')", cfg8:"navConfig(8,document.querySelector('#sbConfig .ni[onclick*=\"navConfig(8\"]'))", aud:'navConfig(8,document.querySelector(\'#sbConfig .ni[onclick^="navConfig(8"]\'));setTimeout(()=>{(async()=>{const UA=\'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36\'; AUDIT.length=0;for(let i=0;i<60;i++)AUDIT.push({ts:i%2?null:\'2026-12-13T16:5\'+(i%10)+\':00.000Z\',created_at:\'2026-12-13T16:5\'+(i%10)+\':00.000+00:00\',usuario:\'Esterlin Espinal\',rol:\'admin\',accion:\'PAGADO_RECONCILIADO\',detalle:\'3 clientes tenían cuotas pagadas sin sumar al total — cuadre automático del sistema en el cierre del día\',modulo:\'Cobros\',device:i%2?UA:\'Escritorio · Windows · Chrome\',ip:\'190.166.12.34\'}); rAuditoria();await new Promise(r=>setTimeout(r,800)); const t=document.querySelector(\'#auditRows table\');const tw=t.closest(\'.tw\');const tr=t.querySelector(\'tbody tr\');const tds=tr.querySelectorAll(\'td\');const tr2=t.querySelectorAll(\'tbody tr\')[1].querySelectorAll(\'td\'); const desc=tds[8].getBoundingClientRect(),twr=tw.getBoundingClientRect(); const pags=[...document.querySelectorAll(\'#cfgPanel8 *\')].filter(e=>e.offsetParent&&/^(1|2|3)$/.test(e.textContent.trim())&&e.tagName===\'BUTTON\').length; return \'fila1 fecha=\'+tds[0].textContent+\' | fila2 fecha=\'+tr2[0].textContent+\' dev=\'+tr2[4].textContent+\' h=\'+t.querySelectorAll(\'tbody tr\')[1].offsetHeight+\' | desc L=\'+Math.round(desc.left)+\' R=\'+Math.round(desc.right)+\' twR=\'+Math.round(twr.right)+\' tw sw/cw=\'+tw.scrollWidth+\'/\'+tw.clientWidth+\' | botones de página visibles=\'+pags+\' | pagers=\'+[...document.querySelectorAll(\'#cfgPanel8 .nxPag, #cfgPanel8 [class*=pag]\')].filter(e=>e.offsetParent).map(e=>e.className).join(\',\')})();setTimeout(()=>{const t=document.querySelector(\'#auditRows table\');t.scrollIntoView();},900)},800)', cfg10:"nav('config');setTimeout(()=>switchCfgTab(10),500)", cfg4b:"nav('config');setTimeout(()=>{switchCfgTab(4);setTimeout(()=>{ST.empresas=[{id:'e1',nom:'CONSTRUCTORA DEL CIBAO SRL',rnc:'131234567',sector:'Construcción'},{id:'e2',nom:'FARMACIA LA ESPERANZA',rnc:'101987654',sector:'Salud'},{id:'e3',nom:'COLMADO JUAN',rnc:'',sector:''}];ST.clientes.forEach((c,i)=>{c.empresa_id=['e1','e2','e1','e3'][i%4]});renderEmpresasCfg()},300)},500)",
};
const want=process.argv.slice(3).length?process.argv.slice(3):Object.keys(V);
(async()=>{
 const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:+(process.env.W||1440),height:+(process.env.H||900)},deviceScaleFactor:1}); const page=await ctx.newPage();
 const errs=[]; page.on('pageerror',e=>errs.push(e.message)); const escrituras=[]; page.on('request',q=>{const m=q.method(); if(m!=='GET'&&m!=='HEAD'&&m!=='OPTIONS'&&/facturas/.test(q.url()))escrituras.push(m+' '+q.url().replace(/^https?:\/\/[^/]+/,''));}); page.on('dialog',d=>d.dismiss().catch(()=>{}));
 await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async r=>{const u=r.request().url();
  if(/tabler-icons[^/]*\.css/.test(u))return r.fulfill({path:path.join(T,'tabler-icons.min.css'),contentType:'text/css'});
  if(/tabler-icons[^/]*\.woff2/.test(u))return r.fulfill({path:path.join(T,'fonts','tabler-icons.woff2'),contentType:'font/woff2'});
  if(/supabase\.co\//.test(u)){const resp=await r.fetch({url:u.replace(/^https:\/\/[^/]+/,'http://127.0.0.1:8942/supa')});return r.fulfill({response:resp});}
  return r.fulfill({status:200,contentType:/\.css|fonts\.googleapis/.test(u)?'text/css':'application/javascript',body:''});});
 await page.addInitScript(()=>{localStorage.setItem('nx_auth_mode','legacy');localStorage.setItem('nx_tema','stripe');
  sessionStorage.setItem('nx_sesion',JSON.stringify({id:'00000000-0000-4000-8000-000000000001',nom:'Esterlin Espinal',rol:'admin',cargo:'ADMIN',organizacion_id:'00000000-0000-4000-8000-000000000009',inicio:Date.now()}));
  sessionStorage.setItem('nx_sesion_actividad',String(Date.now()));sessionStorage.setItem('nx_ya_saludo','1');});
 await page.goto('http://127.0.0.1:8942/index.html',{waitUntil:'load'});
 await page.waitForFunction(()=>typeof ST!=='undefined'&&(ST.clientes||[]).length>0,null,{timeout:30000}).catch(()=>{});
 await page.waitForTimeout(3000); await page.evaluate(()=>{try{window.NX_TEMA_CLARO=true;aplicarTema('stripe',false)}catch(e){}}); await page.waitForTimeout(800);
 const r=await page.evaluate(async()=>{
   const c=ST.clientes[0]; const fs=ST.facturas.filter(f=>String(f.cliente_id)===String(c.id)&&f.estado!=='Anulada');
   const tot=fs.reduce((a,f)=>a+Number(f.prima_base||0)+Number(f.prima_deps||0),0);
   const antes=fs.map(f=>f.estado).join(',');
   c.pagado=tot; await resyncEstadoFacturas(c.id); const todo=fs.map(f=>f.estado).join(',');
   c.pagado=0; await resyncEstadoFacturas(c.id); const nada=fs.map(f=>f.estado).join(',');
   const prim=Number(fs.sort((a,b)=>a.periodo<b.periodo?-1:1)[0].prima_base||0)+Number(fs[0].prima_deps||0);
   c.pagado=prim/2; await resyncEstadoFacturas(c.id); const parcial=fs.map(f=>f.estado).join(',');
   return {n:fs.length,antes,todo,nada,parcial};});
 await page.waitForTimeout(800);
 console.log(JSON.stringify(r)); console.log('escrituras a facturas:', JSON.stringify(escrituras)); console.log('errores', JSON.stringify(errs.slice(0,5)));
 await b.close();})();
