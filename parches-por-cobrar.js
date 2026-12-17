/* NEXUS PRO · «Cobrar» (antes «Por cobrar»; renombrada por el dueño el 17-dic-2026) (dueño 17-dic-2026: Opción B de la muestra, con P1 y M2).
   Una sola bandeja dentro de Facturas, como PRIMERA pestaña, en lugar de «Cobros» y «Pendientes» (esas dos pestañas se
   ocultan; su código sigue igual y switchTab('cob') trae aquí). Facturas, Historial de pagos y Avisos quedan igual.
   · Arriba 4 cifras: falta por cobrar, atrasados 2 meses o más, vencen el día 20 y cobrado en el ciclo (mismos abonos que
     el Inicio: nxInicioAbonos + cicloDe, sin consulta nueva).
   · Chips: Todos, Atrasados, Este mes, Parciales, Sin aviso enviado, y el agente.
   · Lista por urgencia: atrasados (más meses primero), luego este mes, luego los que abonaron una parte.
     Saldo por mes = _saldoFacturasCliente() (la misma regla del servidor: lo pagado se aplica a los meses más viejos).
   · Cada fila: meses que debe, monto, último aviso (clientes.ultimo_aviso_atraso_en), WhatsApp (nxRecordarPago) y Cobrar.
   · «Cobro rápido» (P1): elige monto (todo o una cuota) y método; «Registrar» abre LA MISMA ventana de cobro de siempre
     (abrirAbono) ya llena. Ahí van la cuenta, el comprobante, el recibo y el WhatsApp. No guarda nada por su cuenta.
   Solo pantalla: no escribe en la base. Apagar en un equipo: localStorage.nx_por_cobrar_off='1' (vuelven Cobros y Pendientes). */
(function () {
  'use strict';
  if (window.__nxPorCobrar) return; window.__nxPorCobrar = true;
  try { if (localStorage.getItem('nx_por_cobrar_off') === '1') return; } catch (e) {}

  const d = document, html = d.documentElement;
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MES3 = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const MESL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const G = n => { try { switch (n) {
    case 'ST': return typeof ST !== 'undefined' ? ST : window.ST;
    case 'fmt': return typeof fmt === 'function' ? fmt : window.fmt;
    case 'mesCorte': return typeof mesCorte === 'function' ? mesCorte : window.mesCorte;
    case 'nxDiasParaCorte': return typeof nxDiasParaCorte === 'function' ? nxDiasParaCorte : window.nxDiasParaCorte;
    case '_saldoFacturasCliente': return typeof _saldoFacturasCliente === 'function' ? _saldoFacturasCliente : window._saldoFacturasCliente;
    case 'abrirAbono': return typeof abrirAbono === 'function' ? abrirAbono : window.abrirAbono;
    case 'nxInicioAbonos': return typeof nxInicioAbonos === 'function' ? nxInicioAbonos : window.nxInicioAbonos;
    case 'hoyRD': return typeof hoyRD === 'function' ? hoyRD : window.hoyRD;
    case 'fechaRD': return typeof fechaRD === 'function' ? fechaRD : window.fechaRD;
    case 'cicloDe': return typeof cicloDe === 'function' ? cicloDe : window.cicloDe;
    case 'nxCobroWA': return typeof nxCobroWA === 'function' ? nxCobroWA : window.nxCobroWA;
    case 'verCliente': return typeof verCliente === 'function' ? verCliente : window.verCliente;
    case 'API': return typeof API !== 'undefined' ? API : window.API;
    case 'nxWa': return typeof nxWa === 'function' ? nxWa : window.nxWa;
    case 'getEstPol': return typeof getEstPol === 'function' ? getEstPol : window.getEstPol;
    case 'nxVencerWA': return typeof nxVencerWA === 'function' ? nxVencerWA : window.nxVencerWA;
    case 'editarCli': return typeof editarCli === 'function' ? editarCli : window.editarCli;
    case 'editarAgt': return typeof editarAgt === 'function' ? editarAgt : window.editarAgt;
    case 'logAudit': return typeof logAudit === 'function' ? logAudit : window.logAudit;
    case 'CFG': return typeof CFG !== 'undefined' ? CFG : window.CFG;
    case 'descCSV': return typeof descCSV === 'function' ? descCSV : window.descCSV;
    default: return window[n];
  } } catch (e) { return window[n]; } };
  const dinero = n => { const f = G('fmt'); return f ? f(n) : 'RD$ ' + Math.round(Number(n) || 0).toLocaleString('es-DO'); };

  const st = { chip: 'todos', agente: '', q: '', sel: null, modo: 'todo', metodo: 'Efectivo', ciclo: null, cicloCargando: false, cicloViejo: false };
  let cache = null; /* resultado de calcular(): se reusa al escribir en el buscador o tocar un filtro; se borra al refrescar o cobrar */
  const enviadosHoy = {}; const enVuelo = new Set(); /* avisos mandados desde «Avisos» en esta sesión (para no repetir el mismo día) */

  /* ── estilos: tema oscuro por defecto y claro; toques ≥44 px, campos 48 px/16 px, botón principal 54 px ── */
  const css = `
  html.nx-porcobrar #tabCob,html.nx-porcobrar #nxBtnPendPrev{display:none!important}
  #panelPorCobrar,#pcHoja{--pc-tx:#0f172a;--pc-tx2:#475569;--pc-bd:#e2e8f0;--pc-card:#fff;--pc-sel:#eff6ff;--pc-acc:#2563EB}
  :is(html.tema-glass-oscuro,body.tema-premium) :is(#panelPorCobrar,#pcHoja){--pc-tx:#f1f5f9;--pc-tx2:#94a3b8;--pc-bd:rgba(148,163,184,.22);--pc-card:rgba(15,23,42,.55);--pc-sel:rgba(37,99,235,.18)}
  :is(#panelPorCobrar,#pcHoja) :is(div,span,b,small,h2,h3,p,button,input,select,label,section){text-transform:none}
  #panelPorCobrar .pc-wrap{display:flex;flex-direction:column;gap:14px;color:var(--pc-tx)}
  #panelPorCobrar .pc-cab{display:flex;flex-wrap:wrap;align-items:center;gap:10px}
  #panelPorCobrar .pc-cab h2{margin:0;font-size:20px;font-weight:700;letter-spacing:-.01em;color:var(--pc-tx)}
  #panelPorCobrar .pc-cab p{margin:2px 0 0;font-size:13px;color:var(--pc-tx2)}
  #panelPorCobrar .pc-busca{display:flex;align-items:center;gap:8px;flex:0 1 320px;min-width:200px;height:48px;padding:0 14px;border-radius:12px;border:1px solid var(--pc-bd);background:var(--pc-card)}
  /* :not(#_a):not(#_b) sube la fuerza de la regla por encima del estilo de campos del Glass oscuro */
  #panelPorCobrar .pc-busca input#pcQ::placeholder{text-transform:none;color:var(--pc-tx2)}
  #panelPorCobrar .pc-busca input#pcQ:not(#_a):not(#_b){flex:1;min-width:0;height:100%;border:0!important;outline:0;box-shadow:none!important;padding:0!important;margin:0;border-radius:0!important;background:transparent!important;color:var(--pc-tx);font:inherit;font-size:16px}
  #panelPorCobrar .pc-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
  #panelPorCobrar .pc-kpi{border-radius:14px;padding:12px 14px;border:1px solid var(--pc-bd);background:var(--pc-card);min-width:0}
  #panelPorCobrar .pc-kpi .l{font-size:13px;color:var(--pc-tx2);font-weight:600}
  #panelPorCobrar .pc-kpi{container-type:inline-size}
  /* el monto nunca se corta con «…»: la letra baja con el ancho de la tarjeta (montos de millones con .00) */
  #panelPorCobrar .pc-kpi .v{font-size:clamp(15px,11cqi,21px);font-weight:700;margin-top:4px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow-wrap:normal}
  #panelPorCobrar .pc-kpi .s{font-size:12.5px;color:var(--pc-tx2);margin-top:2px}
  #panelPorCobrar .pc-kpi.mal .v{color:#b91c1c} #panelPorCobrar .pc-kpi.aviso .v{color:#b45309} #panelPorCobrar .pc-kpi.ok .v{color:#15803d}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-kpi.mal .v{color:#f87171} :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-kpi.aviso .v{color:#fbbf24} :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-kpi.ok .v{color:#4ade80}
  #panelPorCobrar .pc-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
  #panelPorCobrar .pc-chip{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--pc-bd);background:var(--pc-card);color:var(--pc-tx);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
  #panelPorCobrar .pc-chip[aria-pressed="true"]{border-color:var(--pc-acc);background:var(--pc-sel);color:var(--pc-tx)}
  #panelPorCobrar .pc-chips select{min-height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--pc-bd);background:var(--pc-card);color:var(--pc-tx);font:inherit;font-size:14px;margin-left:auto}
  #panelPorCobrar .pc-cuerpo{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}
  #panelPorCobrar .pc-lista{flex:1 1 100%;min-width:0;display:flex;flex-direction:column;gap:12px}
  #panelPorCobrar .pc-grupo{border:1px solid var(--pc-bd);background:var(--pc-card);border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
  #panelPorCobrar .pc-gt{display:flex;align-items:center;gap:8px;padding:4px 4px 6px;font-size:14px;font-weight:700}
  #panelPorCobrar .pc-gt i.pt{width:10px;height:10px;border-radius:50%;display:inline-block}
  #panelPorCobrar .pc-gt span{font-size:13px;font-weight:500;color:var(--pc-tx2)}
  #panelPorCobrar .pc-fila{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:8px;border-radius:12px;border:1px solid transparent}
  #panelPorCobrar .pc-fila.sel{border-color:var(--pc-acc);background:var(--pc-sel)}
  #panelPorCobrar .pc-nom{flex:1 1 200px;min-width:0;min-height:44px;text-align:left;background:transparent;border:0;padding:0;color:inherit;font:inherit;cursor:pointer}
  #panelPorCobrar .pc-nom:hover b{text-decoration:underline}
  #panelPorCobrar .pc-fila button.pc-nom:not(#_a):not(#_b){background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;border-radius:8px!important;backdrop-filter:none!important;color:inherit!important;text-transform:none!important}
  #panelPorCobrar .pc-excel{min-height:48px;padding:0 16px;border-radius:12px;border:1px solid var(--pc-bd);background:var(--pc-card);color:var(--pc-tx);font:inherit;font-size:14px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
  #panelPorCobrar .pc-mes.ok{background:#f0fdf4;color:#15803d}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-mes.ok{background:rgba(34,197,94,.16);color:#86efac}
  #panelPorCobrar .pc-nom b{display:block;font-size:14.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  #panelPorCobrar .pc-nom small{display:block;font-size:13px;color:var(--pc-tx2)}
  #panelPorCobrar .pc-meses{display:flex;flex-wrap:wrap;gap:4px;flex:0 1 auto;max-width:200px}
  #panelPorCobrar .pc-mes{font-size:13px;font-weight:600;padding:3px 8px;border-radius:7px;background:rgba(148,163,184,.16)}
  #panelPorCobrar .pc-grupo.g-a .pc-mes{background:#fef2f2;color:#b91c1c}
  #panelPorCobrar .pc-grupo.g-b .pc-mes{background:#fffbeb;color:#b45309}
  #panelPorCobrar .pc-grupo.g-c .pc-mes{background:#eff6ff;color:#1d4ed8}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-grupo.g-a .pc-mes{background:rgba(239,68,68,.16);color:#fca5a5}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-grupo.g-b .pc-mes{background:rgba(245,158,11,.16);color:#fcd34d}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-grupo.g-c .pc-mes{background:rgba(59,130,246,.16);color:#93c5fd}
  #panelPorCobrar .pc-aviso{opacity:.85}
  #panelPorCobrar .pc-monto{flex:0 0 auto;min-width:96px;text-align:right;font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
  #panelPorCobrar .pc-wa{width:44px;height:44px;flex:none;border-radius:12px;border:1px solid var(--pc-bd);background:transparent;color:#15803d;display:inline-flex;align-items:center;justify-content:center;font-size:20px;cursor:pointer}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelPorCobrar .pc-wa{color:#4ade80}
  #panelPorCobrar .pc-cobrar{min-height:44px;padding:0 18px;flex:none;border-radius:12px;border:0;background:var(--pc-acc);color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
  #panelPorCobrar .pc-vacio{padding:28px 16px;text-align:center;color:var(--pc-tx2);font-size:14px}
  :is(#panelPorCobrar,#pcHoja) .pc-panel{flex:1 1 300px;max-width:380px;box-sizing:border-box;border:1px solid var(--pc-acc);background:var(--pc-card);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px;position:sticky;top:12px}
  :is(#panelPorCobrar,#pcHoja) .pc-panel .t{font-size:13px;font-weight:700;color:var(--pc-acc)}
  :is(#panelPorCobrar,#pcHoja) .pc-panel h3{margin:2px 0 0;font-size:19px;font-weight:700}
  :is(#panelPorCobrar,#pcHoja) .pc-panel .r{font-size:13px;color:var(--pc-tx2)}
  :is(#panelPorCobrar,#pcHoja) .pc-panel .q{font-size:13.5px;font-weight:600;margin-bottom:6px}
  :is(#panelPorCobrar,#pcHoja) .pc-op{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  :is(#panelPorCobrar,#pcHoja) .pc-op button,:is(#panelPorCobrar,#pcHoja) .pc-met button{min-height:48px;padding:6px 10px;border-radius:12px;border:1px solid var(--pc-bd);background:transparent;color:var(--pc-tx);font:inherit;font-size:14px;font-weight:600;text-align:left;cursor:pointer}
  :is(#panelPorCobrar,#pcHoja) .pc-op button b{display:block;font-variant-numeric:tabular-nums;white-space:nowrap}
  :is(#panelPorCobrar,#pcHoja) .pc-met{display:flex;flex-wrap:wrap;gap:6px}
  :is(#panelPorCobrar,#pcHoja) .pc-met button{min-height:44px;text-align:center}
  :is(#panelPorCobrar,#pcHoja) .pc-ag button{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  :is(#panelPorCobrar,#pcHoja) :is(.pc-op,.pc-met) button[aria-pressed="true"]{border:2px solid var(--pc-acc);background:var(--pc-sel)}
  :is(#panelPorCobrar,#pcHoja) .pc-nota{font-size:13px;line-height:1.45;color:var(--pc-tx2);background:rgba(148,163,184,.1);border-radius:10px;padding:10px 12px}
  :is(#panelPorCobrar,#pcHoja) .pc-reg{min-height:54px;border-radius:14px;border:0;background:var(--pc-acc);color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer;box-shadow:0 0 0 1px rgba(255,255,255,.12) inset,0 8px 22px rgba(37,99,235,.35)}
  :is(#panelPorCobrar,#pcHoja) .pc-cerrar{display:none}
  :is(#panelPorCobrar,#pcHoja) .pc-i{display:inline-grid;place-items:center;vertical-align:middle;width:44px;height:44px;margin:-12px -10px -12px -4px;padding:0;border:0;background:transparent;cursor:pointer;color:var(--pc-acc)}
  :is(#panelPorCobrar,#pcHoja) .pc-i>span{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font:italic 700 12px/1 Georgia,serif;box-shadow:inset 0 0 0 1.5px currentColor}
  #panelPorCobrar button:focus-visible,#panelPorCobrar select:focus-visible,#pcHoja button:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(59,130,246,.45)}
  #panelPorCobrar button:active,#pcHoja button:active{transform:scale(.97)}
  /* «Cobro rápido» = ventana flotante colgada del <body> (dueño 17-dic: que la lista quede completa y en línea).
     PC: centrada. Celular: hoja desde abajo. Se cierra con la ×, tocando fuera o con Escape. */
  #pcHoja .pc-fondo{position:fixed;inset:0;background:rgba(2,6,23,.5);z-index:10599;animation:pcFondo .18s ease-out}
  #pcHoja .pc-panel{position:fixed;z-index:10600;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 32px));max-width:none;max-height:calc(100vh - 48px);overflow:auto;border-radius:20px;padding:20px;box-shadow:0 24px 60px -12px rgba(0,0,0,.45);background:#fff;color:var(--pc-tx);border:1px solid var(--pc-bd);animation:pcVentana .2s cubic-bezier(.22,.8,.24,1)}
  :is(html.tema-glass-oscuro,body.tema-premium) #pcHoja .pc-panel{background:#0f172a}
  #pcHoja .pc-panel:focus{outline:none}
  #pcHoja .pc-cerrar{display:inline-flex;position:absolute;top:12px;right:12px;width:44px;height:44px;border-radius:12px;border:1px solid var(--pc-bd);background:transparent;color:var(--pc-tx);align-items:center;justify-content:center;font-size:20px;cursor:pointer}
  #pcHoja .pc-panel h3{padding-right:48px}
  @keyframes pcFondo{from{opacity:0}}
  @keyframes pcVentana{from{opacity:0;transform:translate(-50%,-48%) scale(.98)}}
  @keyframes pcHojaSube{from{transform:translateY(100%)}}
  @media (min-width:901px){
    /* lista en una sola línea por cliente */
    #panelPorCobrar .pc-fila{flex-wrap:nowrap}
    #panelPorCobrar .pc-meses{max-width:none;justify-content:flex-end}
    #panelPorCobrar .pc-monto{min-width:140px}
  }
  @media (max-width:900px){
    #panelPorCobrar .pc-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
    #panelPorCobrar .pc-chips select{margin-left:0}
    #pcHoja .pc-panel{left:0;right:0;top:auto;bottom:0;transform:none;width:auto;max-height:86vh;border-radius:20px 20px 0 0;border-width:1px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -12px 40px rgba(0,0,0,.35);animation:pcHojaSube .22s cubic-bezier(.22,.8,.24,1)}
  }
  /* ── «Avisos» compacto (dueño 17-dic: opción 1): mismas cifras que «Cobrar», filas finas, botón de 44 px ── */
  #panelAvisos{--pc-tx:#0f172a;--pc-tx2:#475569;--pc-bd:#e2e8f0;--pc-card:#fff;--pc-acc:#2563EB}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelAvisos{--pc-tx:#f1f5f9;--pc-tx2:#94a3b8;--pc-bd:rgba(148,163,184,.22);--pc-card:rgba(15,23,42,.55)}
  #panelAvisos .av-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:14px}
  #panelAvisos .av-kpi{border-radius:14px;padding:10px 12px;border:1px solid var(--pc-bd);background:var(--pc-card);color:var(--pc-tx);min-width:0}
  #panelAvisos .av-kpi .l{font-size:13px;font-weight:600;color:var(--pc-tx2)}
  #panelAvisos .av-kpi .v{font-size:20px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:2px}
  #panelAvisos .av-kpi .s{font-size:13px;color:var(--pc-tx2);font-variant-numeric:tabular-nums;white-space:nowrap}
  #panelAvisos .av-sec{border:1px solid var(--pc-bd);background:var(--pc-card);border-radius:16px;padding:8px 12px;margin-bottom:12px;color:var(--pc-tx)}
  #panelAvisos .av-st{display:flex;align-items:center;gap:8px;padding:6px 2px 4px;font-size:14px;font-weight:700}
  #panelAvisos .av-st i.pt{width:10px;height:10px;border-radius:50%;display:inline-block}
  #panelAvisos .av-st span{font-weight:500;color:var(--pc-tx2)}
  #panelAvisos .av-fila{display:flex;align-items:center;gap:10px;padding:6px 2px;border-top:1px solid var(--pc-bd);min-height:52px}
  #panelAvisos .av-st+.av-fila{border-top:0}
  #panelAvisos .av-nom{flex:1 1 auto;min-width:0}
  #panelAvisos .av-nom b{display:block;font-size:14.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #panelAvisos .av-nom small{display:block;font-size:13px;color:var(--pc-tx2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #panelAvisos .av-monto{flex:none;font-size:14.5px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}
  #panelAvisos .av-btn{flex:none;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--pc-bd);background:transparent;color:#15803d;font:inherit;font-size:14px;font-weight:600;display:inline-flex;align-items:center;gap:6px;cursor:pointer;white-space:nowrap}
  :is(html.tema-glass-oscuro,body.tema-premium) #panelAvisos .av-btn{color:#4ade80}
  #panelAvisos .av-btn.falta{color:var(--pc-tx2)}
  #panelAvisos .av-btn:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(59,130,246,.45)}
  #panelAvisos .av-vacio{padding:10px 2px;font-size:13.5px;color:var(--pc-tx2)}
  @media (max-width:560px){#panelAvisos .av-btn .t{display:none}#panelAvisos .av-btn{width:44px;justify-content:center;padding:0;font-size:19px}#panelAvisos .av-kpi .v{font-size:18px}}
  @media (prefers-reduced-motion:reduce){#panelPorCobrar button:active,#pcHoja button:active{transform:none}#pcHoja .pc-panel,#pcHoja .pc-fondo{animation:none}}
  `;
  function ponerCSS() { if (d.getElementById('nxPorCobrarCSS')) return; const s = d.createElement('style'); s.id = 'nxPorCobrarCSS'; s.textContent = css; (d.head || html).appendChild(s); }

  /* ── datos: solo lee ST (y los abonos del ciclo, como el Inicio) ─────────────────────── */
  function periodoKey(f) { if (f.periodo) return String(f.periodo); if (f.anio && f.mes) return f.anio + '-' + String(f.mes).padStart(2, '0'); return ''; }
  function mesTxt(f) { const k = periodoKey(f).split('-'); const m = Number(k[1]); const a = Number(k[0]); if (!m) return '—'; return MES3[m - 1] + (a && a !== new Date().getFullYear() ? " '" + String(a).slice(2) : ''); }
  function cicloKey() { const mc = G('mesCorte') ? G('mesCorte')() : null; return mc ? mc.anio + '-' + String(mc.mes).padStart(2, '0') : ''; }
  function avisadoHoy(c) {
    if (!c) return false; if (enviadosHoy[String(c.id)] === hoyIso()) return true;
    const f = G('fechaRD'); const t = c.ultimo_aviso_atraso_en; return !!(t && f && f(t) === hoyIso());
  }
  function hoyIso() { const h = G('hoyRD'); return h ? h() : new Date().toISOString().slice(0, 10); }
  function avisoTxt(c) {
    if (c && enviadosHoy[String(c.id)] === hoyIso()) return { txt: 'Aviso hoy', sin: false };
    const t = c && c.ultimo_aviso_atraso_en ? Date.parse(c.ultimo_aviso_atraso_en) : NaN;
    if (!isFinite(t)) return { txt: 'Sin aviso', sin: true };
    const dias = Math.floor((Date.now() - t) / 86400000);
    return { txt: dias <= 0 ? 'Aviso hoy' : dias === 1 ? 'Aviso ayer' : 'Aviso hace ' + dias + ' días', sin: false };
  }
  function invalidar() { cache = null; }
  function calcular() {
    const S = G('ST') || {};
    if (cache && cache.cli === S.clientes && cache.fac === S.facturas && cache.nf === (S.facturas || []).length) return cache.filas;
    const saldoDe = G('_saldoFacturasCliente');
    const clientes = (S.clientes || []).filter(c => c && c.activo !== false);
    const agentes = S.agentes || [];
    const porCli = {};
    (S.facturas || []).forEach(f => { if (f && f.estado !== 'Anulada') (porCli[String(f.cliente_id)] = porCli[String(f.cliente_id)] || []).push(f); });
    const cur = cicloKey(); const filas = [];
    clientes.forEach(c => {
      const facs = (porCli[String(c.id)] || []).slice().sort((a, b) => periodoKey(a) < periodoKey(b) ? -1 : periodoKey(a) > periodoKey(b) ? 1 : 0);
      const ag = agentes.find(a => String(a.id) === String(c.agente_id));
      const base = { c, agenteId: c.agente_id ? String(c.agente_id) : '', agente: ag ? ag.nom : 'Oficina', plan: c.plan || '' };
      if (typeof saldoDe !== 'function') return;
      const m = facs.length ? (saldoDe(c.id) || {}) : {};
      const deben = facs.map(f => ({ f, tot: Number(f.prima_base || 0) + Number(f.prima_deps || 0), saldo: Number(m[f.id] ?? 0) })).filter(x => x.saldo > 0.009);
      /* Deuda de antes del sistema (clientes.deuda_anterior): bolsa aparte, no está en las facturas. Se suma al total del cliente
         y a «Pendiente», y el cliente cuenta como atrasado (es deuda vieja). Se cobra con destino «deuda anterior» en la ventana de siempre. */
      const da0 = Math.max(0, Number(c.deuda_anterior) || 0); const da = da0 > 0.009 ? da0 : 0;
      /* «Al día»: sin nada pendiente. No suma a las cifras; sirve para cobrar por adelantado, como en la vieja pestaña Cobros. */
      if (!deben.length && !da) { filas.push(Object.assign(base, { deben: [], totFac: 0, da: 0, total: 0, parcial: false, grupo: 'd', n: 0, cuota: 0, venceHoy: false, aviso: '', sinAviso: false })); return; }
      const totFac = deben.reduce((s, x) => s + x.saldo, 0);
      const parcial = deben.some(x => x.saldo < x.tot - 0.009);
      const viejos = deben.filter(x => cur && periodoKey(x.f) < cur).length;
      const grupo = (da || deben.length >= 2 || (viejos >= 1 && !parcial)) ? 'a' : parcial ? 'c' : 'b';
      const av = avisoTxt(c);
      filas.push(Object.assign(base, { deben, totFac, da, total: totFac + da, parcial, grupo, n: deben.length,
        cuota: deben.length ? deben[0].saldo : 0, cuotaCompleta: deben.length ? deben[0].saldo >= deben[0].tot - 0.009 : true,
        venceHoy: deben.some(x => periodoKey(x.f) === cur), aviso: av.txt, sinAviso: av.sin }));
    });
    cache = { cli: S.clientes, fac: S.facturas, nf: (S.facturas || []).length, filas };
    return filas;
  }
  async function cargarCiclo() {
    if (st.cicloCargando) return; st.cicloCargando = true;
    try {
      const get = G('nxInicioAbonos'), hoy = G('hoyRD'), fRD = G('fechaRD'), cDe = G('cicloDe'), mc = G('mesCorte') && G('mesCorte')();
      if (!get || !hoy || !fRD || !cDe || !mc) throw new Error('sin funciones');
      const abonos = await get(hoy()) || [];
      let total = 0, n = 0;
      abonos.forEach(a => { if (!a.fecha) return; const iso = fRD(a.fecha); if (!iso) return; const c = cDe(iso); if (c.mes === mc.mes && c.anio === mc.anio) { total += Number(a.monto) || 0; n += (a._n || 1); } });
      st.ciclo = { total, n, ok: true };
    } catch (e) { if (!(st.ciclo && st.ciclo.ok)) st.ciclo = { ok: false }; }
    st.cicloCargando = false; st.cicloViejo = false; pintar();
  }

  /* ── pantalla ─────────────────────────────────────────────────────────────── */
  function panelEl() {
    let p = d.getElementById('panelPorCobrar'); if (p) return p;
    const tabs = d.querySelector('#v-facturas .nxft-tabs'); if (!tabs) return null;
    p = d.createElement('div'); p.id = 'panelPorCobrar'; p.className = 'nxSf'; p.style.display = 'none';
    p.innerHTML = '<div class="nc"><div class="pc-wrap" id="pcWrap"><div class="pc-cab" id="pcCab"></div><div id="pcCuerpo" style="display:flex;flex-direction:column;gap:14px"></div></div></div>';
    tabs.insertAdjacentElement('afterend', p);
    p.addEventListener('click', onClick); p.addEventListener('input', onInput); p.addEventListener('change', onInput);
    return p;
  }
  function tabEl() {
    let t = d.getElementById('tabPorCobrar'); if (t) return t;
    const tabs = d.querySelector('#v-facturas .nxft-tabs'); if (!tabs) return null;
    t = d.createElement('button'); t.type = 'button'; t.id = 'tabPorCobrar'; t.className = 'nxft-tab';
    t.innerHTML = '<i class="ti ti-cash"></i> Cobrar';
    t.addEventListener('click', () => { try { window.switchTab('porcobrar'); } catch (e) {} });
    tabs.insertBefore(t, tabs.firstChild);
    return t;
  }
  function visible() { const p = d.getElementById('panelPorCobrar'); return !!(p && p.style.display !== 'none' && p.offsetParent !== null); }

  function filtrar(filas) {
    const q = st.q.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return filas.filter(r => {
      if (st.agente && r.agenteId !== st.agente) return false;
      if (q) {
        const txt = [r.c.nom, r.c.numero_poliza].map(v => String(v || '')).join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const dig = q.replace(/\D/g, ''); const ced = String(r.c.cedula || '').replace(/\D/g, ''); const pol = String(r.c.numero_poliza || '').replace(/\D/g, '');
        if (!txt.includes(q) && !(dig.length >= 3 && (ced.includes(dig) || pol.includes(dig)))) return false;
      }
      if (st.chip === 'aldia') return r.grupo === 'd';
      if (r.grupo === 'd') return false;
      if (st.chip === 'atrasados') return r.grupo === 'a';
      if (st.chip === 'mes') return r.grupo === 'b';
      if (st.chip === 'parciales') return r.grupo === 'c';
      if (st.chip === 'sinaviso') return r.sinAviso;
      return true;
    });
  }
  function filaHTML(r) {
    const on = st.sel === String(r.c.id); const nom = esc(r.c.nom || 'Cliente');
    const meses = r.deben.map(x => '<span class="pc-mes">' + esc(mesTxt(x.f)) + '</span>').join('') + (r.da ? '<span class="pc-mes">Deuda anterior</span>' : '');
    const det = [r.plan && ('Plan ' + r.plan.replace(/^plan\s+/i, '')), r.agente].filter(Boolean).join(' · ');
    return '<div class="pc-fila' + (on ? ' sel' : '') + '" data-cid="' + esc(r.c.id) + '">' +
      '<button type="button" class="pc-nom" data-acc="ver" aria-label="Ver la ficha de ' + nom + '"><b>' + nom + '</b><small>' + esc(det) + '</small>' + (r.aviso ? '<small class="pc-aviso">' + esc(r.aviso) + '</small>' : '') + '</button>' +
      (r.grupo === 'd' ? '<span class="pc-meses"><span class="pc-mes ok">Al día</span></span>' : '<span class="pc-meses" aria-label="Meses que debe">' + meses + '</span><span class="pc-monto">' + esc(dinero(r.total)) + '</span>') +
      '<button type="button" class="pc-wa" data-acc="wa" aria-label="WhatsApp a ' + nom + '"><i class="ti ti-brand-whatsapp" aria-hidden="true"></i></button>' +
      '<button type="button" class="pc-cobrar" data-acc="cobrar">' + (r.grupo === 'd' ? 'Adelantar' : 'Cobrar') + '</button></div>';
  }
  function grupoHTML(cls, titulo, sub, color, filas) {
    if (!filas.length) return '';
    return '<section class="pc-grupo g-' + cls + '"><div class="pc-gt"><i class="pt" style="background:' + color + '" aria-hidden="true"></i>' + esc(titulo) + ' <span>' + filas.length + '</span></div>' + filas.map(filaHTML).join('') + '</section>';
  }
  function panelHTML(r) {
    const monto = montoDe(r);
    const bancario = st.metodo !== 'Efectivo';
    const meses = r.deben.map(x => mesTxt(x.f)).join(', ');
    /* «Una parte»: lo que falta del mes más viejo. Si ese mes está entero es «Un mes»; si ya abonaron algo, «Completar …». */
    const viejo = r.deben[0] ? mesTxt(r.deben[0].f) : '';
    const unaParte = r.cuotaCompleta ? 'Solo ' + viejo : 'Completar ' + viejo;
    const op = (v, txt, m) => '<button type="button" data-acc="modo" data-v="' + v + '" aria-pressed="' + (st.modo === v) + '">' + esc(txt) + '<b>' + esc(dinero(m)) + '</b></button>';
    /* La deuda anterior se cobra aparte (la ventana de cobro la aplica a su propia bolsa), por eso va como opción propia. */
    const opciones = (r.n ? op('todo', r.da ? 'Meses' : 'Todo', r.totFac) : '') +
      (r.n > 1 ? op('cuota', unaParte, r.cuota) : '') + /* con un solo mes, «Completar» cobraría lo mismo que «Meses»/«Todo» */
      (r.da ? op('ant', 'Deuda anterior', r.da) : '');
    return '<button type="button" class="pc-cerrar" data-acc="cerrar" aria-label="Cerrar"><i class="ti ti-x" aria-hidden="true"></i></button>' +
      '<div><div class="t">Cobro rápido</div><h3>' + esc(r.c.nom || 'Cliente') + '</h3><div class="r">' + esc([r.n ? r.n + (r.n > 1 ? ' meses' : ' mes') + ' · ' + meses : '', r.da ? 'Deuda anterior ' + dinero(r.da) : ''].filter(Boolean).join(' · ')) + '</div></div>' +
      '<div><div class="q">Monto</div><div class="pc-op">' + opciones + '</div></div>' +
      '<div><div class="q">Método <button type="button" class="nxInfoI pc-i" data-acc="info" aria-label="Más información" aria-expanded="false"><span aria-hidden="true">i</span></button>' +
        '<span class="pc-nota-txt" hidden>' + (bancario
          ? 'En la ventana de cobro elija la cuenta donde cayó y adjunte el comprobante. El dinero queda en custodia del dueño de esa cuenta.'
          : 'El efectivo queda en custodia de quien lo recibió hasta que lo entregue.') + ' El pago se aplica primero a los meses más viejos.</span></div>' +
        '<div class="pc-met">' + ['Efectivo', 'Transferencia', 'Depósito'].map(m =>
        '<button type="button" data-acc="met" data-v="' + m + '" aria-pressed="' + (st.metodo === m) + '">' + m + '</button>').join('') + '</div></div>' +
      /* Efectivo: a quién se le entregó (queda en su custodia). Misma lista y mismo agente por defecto que la ventana de cobro. */
      (bancario ? '' : '<div><div class="q">Recibido por</div><div class="pc-met pc-ag">' + ((G('ST') || {}).agentes || []).map(a =>
        '<button type="button" data-acc="recibe" data-v="' + esc(a.id) + '" aria-pressed="' + (st.recibe === String(a.id)) + '">' + esc(a.nom || '') + '</button>').join('') + '</div></div>') +
      '<button type="button" class="pc-reg" data-acc="registrar">Cobrar ' + esc(dinero(monto)) + '</button>';
  }
  function montoDe(r) { return st.modo === 'ant' ? r.da : st.modo === 'cuota' ? r.cuota : r.totFac; }
  /* Cabecera (título, buscador y Excel): se pinta UNA vez. Así el buscador no se reemplaza mientras se escribe
     (en el iPhone, cambiar un campo con el foco puede cerrar el teclado o romper las tildes). */
  function pintarCab() {
    const cab = d.getElementById('pcCab'); if (!cab || cab.firstChild) return;
    const mc = G('mesCorte') ? G('mesCorte')() : null;
    let pm = mc ? mc.mes + 1 : 0; if (pm > 12) pm = 1;
    cab.innerHTML = '<div style="flex:1 1 200px"><h2>Cobrar</h2>' + (mc ? '<p>Ciclo 20 ' + MESL[mc.mes - 1].slice(0, 3) + ' – 20 ' + MESL[(pm || 1) - 1].slice(0, 3) + '</p>' : '') + '</div>' +
      '<label class="pc-busca"><i class="ti ti-search" aria-hidden="true"></i><input id="pcQ" type="search" placeholder="Cliente, cédula o póliza" aria-label="Buscar por cliente, cédula o póliza" autocomplete="off"></label>' +
      '<button type="button" class="pc-excel" data-acc="excel"><i class="ti ti-file-spreadsheet" aria-hidden="true"></i> Excel</button>';
  }
  function pintar() {
    const p = panelEl(); if (!p) return; const w = d.getElementById('pcCuerpo'); if (!w) return;
    pintarCab();
    const todas = calcular(); const filas = filtrar(todas); const deben = todas.filter(r => r.grupo !== 'd');
    const sel = todas.find(r => String(r.c.id) === st.sel && r.grupo !== 'd') || null; if (!sel) st.sel = null;
    const A = filas.filter(r => r.grupo === 'a').sort((x, y) => y.n - x.n || y.total - x.total);
    const B = filas.filter(r => r.grupo === 'b').sort((x, y) => y.total - x.total);
    const C = filas.filter(r => r.grupo === 'c').sort((x, y) => y.total - x.total);
    const D = filas.filter(r => r.grupo === 'd').sort((x, y) => String(x.c.nom || '').localeCompare(String(y.c.nom || '')));
    const falta = deben.reduce((s, r) => s + r.total, 0);
    const atr = deben.filter(r => r.grupo === 'a'); const vencen = deben.filter(r => r.venceHoy);
    const dias = G('nxDiasParaCorte') ? G('nxDiasParaCorte')() : null;
    const cuenta = k => todas.filter(r => k === 'aldia' ? r.grupo === 'd' : r.grupo === 'd' ? false : k === 'todos' ? true : k === 'atrasados' ? r.grupo === 'a' : k === 'mes' ? r.grupo === 'b' : k === 'parciales' ? r.grupo === 'c' : r.sinAviso).length;
    const chips = [['todos', 'Todos'], ['atrasados', 'Atrasados'], ['mes', 'Este mes'], ['parciales', 'Parciales'], ['sinaviso', 'Sin aviso'], ['aldia', 'Al día']];
    const ags = (G('ST') || {}).agentes || [];
    const agOpts = '<option value="">Todos los agentes</option>' + ags.filter(a => todas.some(r => r.agenteId === String(a.id))).map(a => '<option value="' + esc(a.id) + '"' + (st.agente === String(a.id) ? ' selected' : '') + '>' + esc(a.nom) + '</option>').join('');
    const ciclo = st.ciclo; if ((!ciclo || st.cicloViejo) && !st.cicloCargando) setTimeout(cargarCiclo, 0);
    w.innerHTML =
      '<div class="pc-kpis">' +
        '<div class="pc-kpi"><div class="l">Pendiente</div><div class="v">' + esc(dinero(falta)) + '</div><div class="s">' + deben.length + (deben.length === 1 ? ' cliente' : ' clientes') + '</div></div>' +
        '<div class="pc-kpi mal"><div class="l">Atrasados</div><div class="v">' + atr.length + '</div><div class="s">' + esc(dinero(atr.reduce((s, r) => s + r.total, 0))) + '</div></div>' +
        '<div class="pc-kpi aviso"><div class="l">Vence el 20</div><div class="v">' + vencen.length + '</div><div class="s">' + (dias == null ? '' : dias === 0 ? 'Hoy' : dias === 1 ? 'Falta 1 día' : 'Faltan ' + dias + ' días') + '</div></div>' +
        '<div class="pc-kpi ok"><div class="l">Cobrado del ciclo</div><div class="v">' + (ciclo && ciclo.ok ? esc(dinero(ciclo.total)) : ciclo ? '—' : '…') + '</div><div class="s">' + (ciclo && ciclo.ok ? ciclo.n + (ciclo.n === 1 ? ' pago' : ' pagos') : ciclo ? 'No se pudo cargar' : 'Cargando') + '</div></div>' +
      '</div>' +
      '<div class="pc-chips" role="group" aria-label="Filtrar">' + chips.map(([k, t]) => '<button type="button" class="pc-chip" data-acc="chip" data-v="' + k + '" aria-pressed="' + (st.chip === k) + '">' + t + ' · ' + cuenta(k) + '</button>').join('') +
        '<select id="pcAg" aria-label="Agente">' + agOpts + '</select></div>' +
      '<div class="pc-cuerpo"><div class="pc-lista">' +
        (filas.length ? grupoHTML('a', 'Atrasados', '', '#ef4444', A) + grupoHTML('b', 'Este mes', '', '#f59e0b', B) + grupoHTML('c', 'Parciales', '', '#3b82f6', C) + grupoHTML('d', 'Al día', '', '#22c55e', D)
          : '<div class="pc-vacio">' + (deben.length ? 'Sin resultados' : 'Nadie debe') + '</div>') +
      '</div></div>';
    hoja(sel);
  }

  /* Ventana flotante colgada del <body>: dentro del panel, un contenedor con transform/blur la dejaba fuera de la pantalla. */
  function hoja(sel) {
    let h = d.getElementById('pcHoja');
    if (!sel || !visible()) { if (h) h.remove(); return; }
    const nueva = !h;
    if (!h) { h = d.createElement('div'); h.id = 'pcHoja'; h.addEventListener('click', onClick); d.body.appendChild(h); }
    const foco = d.activeElement && h.contains(d.activeElement) ? (d.activeElement.getAttribute('data-acc') || '') + '|' + (d.activeElement.getAttribute('data-v') || '') : '';
    h.innerHTML = '<div class="pc-fondo" data-acc="cerrar"' + (nueva ? '' : ' style="animation:none"') + '></div><div class="pc-panel" role="dialog" aria-modal="true" aria-label="Cobro rápido" tabindex="-1"' + (nueva ? '' : ' style="animation:none"') + '>' + panelHTML(sel) + '</div>';
    const pnl = h.querySelector('.pc-panel');
    if (nueva) { try { pnl.focus({ preventScroll: true }); } catch (e) {} }
    else if (foco) { const [a, v] = foco.split('|'); const el = h.querySelector('[data-acc="' + a + '"]' + (v ? '[data-v="' + v + '"]' : '')); if (el) try { el.focus({ preventScroll: true }); } catch (e) {} }
  }
  function onClick(ev) {
    const b = ev.target.closest('[data-acc]'); if (!b) return;
    const acc = b.getAttribute('data-acc'); const fila = b.closest('.pc-fila'); const cid = fila ? fila.getAttribute('data-cid') : null;
    if (acc === 'chip') { st.chip = b.getAttribute('data-v'); pintar(); }
    else if (acc === 'wa' && cid) { try { const f = G('nxCobroWA') || window.nxRecordarPago; if (typeof f === 'function') f(cid); } catch (e) {} }
    else if (acc === 'ver' && cid) { try { const f = G('verCliente'); if (typeof f === 'function') f(cid); } catch (e) {} }
    else if (acc === 'excel') excel();
    else if (acc === 'cobrar' && cid) {
      const r = calcular().find(x => String(x.c.id) === cid);
      if (r && r.grupo === 'd') { const ab = G('abrirAbono'); if (typeof ab === 'function') ab(r.c.id); return; } /* al día: la ventana de siempre, con «Adelantar» */
      st.sel = cid; st.modo = r && !r.n && r.da ? 'ant' : 'todo'; st.recibe = r && r.c.agente_id ? String(r.c.agente_id) : ''; pintar();
    }
    else if (acc === 'modo') { st.modo = b.getAttribute('data-v'); pintar(); }
    else if (acc === 'met') { st.metodo = b.getAttribute('data-v'); pintar(); }
    else if (acc === 'recibe') { st.recibe = b.getAttribute('data-v'); pintar(); }
    else if (acc === 'cerrar') { st.sel = null; pintar(); }
    else if (acc === 'registrar') registrar();
    else if (acc === 'info') info(b);
  }
  /* Excel de lo que se ve en la bandeja (mismo filtro, grupos y montos), con descCSV() del sistema. */
  function excel() {
    const dl = G('descCSV'); if (typeof dl !== 'function') return;
    const GR = { a: 'Atrasados', b: 'Este mes', c: 'Parciales', d: 'Al día' };
    const orden = { a: 0, b: 1, c: 2, d: 3 };
    const filas = filtrar(calcular()).slice().sort((x, y) => orden[x.grupo] - orden[y.grupo] || y.total - x.total);
    const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
    const hoy = G('hoyRD') ? G('hoyRD')() : new Date().toISOString().slice(0, 10);
    const rows = [['Cobrar — ' + hoy], ['Clientes: ' + filas.length], [],
      ['GRUPO', 'CLIENTE', 'CÉDULA', 'PÓLIZA', 'AGENTE', 'PLAN', 'MESES', 'MESES RD$', 'DEUDA ANTERIOR RD$', 'TOTAL RD$', 'ÚLTIMO AVISO']];
    filas.forEach(r => rows.push([GR[r.grupo] || '', r.c.nom || '', r.c.cedula || '', r.c.numero_poliza || '', r.agente || '', r.plan || '',
      r.deben.map(x => mesTxt(x.f)).join(', '), r2(r.totFac), r2(r.da), r2(r.total), r.aviso || '']));
    rows.push([], ['TOTAL', '', '', '', '', '', '', r2(filas.reduce((s, r) => s + r.totFac, 0)), r2(filas.reduce((s, r) => s + r.da, 0)), r2(filas.reduce((s, r) => s + r.total, 0)), '']);
    dl(rows, 'NEXUS_Cobrar_' + hoy + '.csv');
    try { window.toast && window.toast('ok', 'Excel listo', filas.length + (filas.length === 1 ? ' cliente' : ' clientes')); } catch (e) {}
  }
  /* ⓘ: misma burbuja (#nxInfoTip) y mismo botón (.nxInfoI) que el resto del sistema; el cierre al tocar fuera lo hace el sistema. */
  function info(b) {
    const ya = d.getElementById('nxInfoTip'); if (ya) { const mismo = ya._b === b; if (ya._b) ya._b.setAttribute('aria-expanded', 'false'); ya.remove(); if (mismo) return; }
    const n = b.closest('.pc-panel') && b.closest('.pc-panel').querySelector('.pc-nota-txt'); if (!n) return;
    const t = d.createElement('div'); t.id = 'nxInfoTip'; t.setAttribute('role', 'tooltip'); t.textContent = n.textContent; t._b = b;
    d.body.appendChild(t); b.setAttribute('aria-expanded', 'true');
    const br = b.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
    const x = Math.max(16, Math.min(innerWidth - w - 16, br.left + br.width / 2 - w / 2)); let y = br.bottom + 4;
    if (y + h > innerHeight - 12 && br.top - h - 4 > 12) { y = br.top - h - 4; t.classList.add('arriba'); }
    t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.setProperty('--fx', (br.left + br.width / 2 - x) + 'px');
  }
  d.addEventListener('keydown', ev => { if (ev.key === 'Escape' && st.sel && d.getElementById('pcHoja') && !d.getElementById('nxInfoTip')) { st.sel = null; pintar(); } });
  function onInput(ev) {
    if (ev.target.id === 'pcQ') { st.q = ev.target.value || ''; pintar(); }
    else if (ev.target.id === 'pcAg' && ev.type === 'change') { st.agente = ev.target.value || ''; pintar(); }
  }

  /* P1: abre LA MISMA ventana de cobro (abrirAbono) y solo le pone el monto y el método; todo lo demás es lo de siempre. */
  function registrar() {
    const r = calcular().find(x => String(x.c.id) === st.sel); if (!r) return;
    const abrir = G('abrirAbono'); if (typeof abrir !== 'function') { try { window.toast && window.toast('err', 'No se pudo abrir el cobro', ''); } catch (e) {} return; }
    const monto = montoDe(r); const destino = st.modo === 'ant' ? 'deuda_anterior' : 'facturas';
    const metodo = st.metodo; const recibe = metodo === 'Efectivo' ? st.recibe : '';
    const llenar = () => {
      try {
        /* destino: a qué se aplica el pago (solo aparece si el cliente trae deuda anterior); se toca el mismo botón que tocaría la persona */
        const sd = d.getElementById('aDestino');
        if (sd && sd.value !== destino) {
          const ch = d.querySelector('#aDestinoChips .nxOptChip[data-v="' + destino + '"]');
          if (ch) ch.click(); else { sd.value = destino; sd.dispatchEvent(new Event('change', { bubbles: true })); }
        }
        /* método: se toca el mismo botón que tocaría la persona (marca el botón y muestra los bancos) */
        const s = d.getElementById('aMet');
        if (s && s.value !== metodo) {
          const chip = d.querySelector('#aMetChips .nxOptChip[data-v="' + metodo + '"]');
          if (chip) chip.click(); else { s.value = metodo; s.dispatchEvent(new Event('change', { bubbles: true })); }
        }
        /* efectivo: quién lo recibió; se toca el mismo botón de «Recibido por» que tocaría la persona */
        const sa = d.getElementById('aAgente');
        if (recibe && sa && sa.value !== recibe) {
          const ch = d.querySelector('#aAgenteChips .nxOptChip[data-v="' + recibe + '"]');
          if (ch) ch.click(); else { sa.value = recibe; sa.dispatchEvent(new Event('change', { bubbles: true })); }
        }
        const m = d.getElementById('aMnt');
        if (m) { const v = Math.round(monto * 100) / 100; m.value = window.nxMoney ? window.nxMoney.format(String(v)) : String(v); m.dispatchEvent(new Event('input', { bubbles: true })); }
      } catch (e) {}
    };
    st.sel = null; pintar();
    Promise.resolve(abrir(r.c.id)).then(llenar, llenar);
  }

  /* ── «Avisos»: lee el MISMO cálculo que «Cobrar» (calcular()). Atrasados = grupo «Atrasados» de Cobrar (solo activos y con deuda
     anterior incluida); agentes = sus clientes atrasados; pólizas por vencer igual que antes. No escribe en la base (solo la
     auditoría que ya anotaban los botones). WhatsApp: el mismo botón de «Cobrar» (abre el Buzón del cliente). ── */
  function plural(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function diasPara(f) { const t = Date.parse(f); if (!isFinite(t)) return null; return Math.ceil((t - Date.now()) / 86400000); }
  function rAvisos() {
    const tb = d.getElementById('tbAvisos'); if (!tb) return;
    const S = G('ST') || {}; const nxWa = G('nxWa') || (x => x);
    const atr = calcular().filter(r => r.grupo === 'a').sort((x, y) => y.total - x.total);
    const ags = (S.agentes || []).map(ag => { const suyos = atr.filter(r => r.agenteId === String(ag.id)); return { ag, n: suyos.length, total: suyos.reduce((s, r) => s + r.total, 0) }; })
      .filter(x => x.n).sort((x, y) => y.total - x.total);
    const getEst = G('getEstPol');
    const vencen = (S.clientes || []).filter(c => c && c.activo !== false && typeof getEst === 'function' && /^(gracia|vencida)$/.test(getEst(c).est))
      .sort((a, b) => String(a.fecha_fin || '').localeCompare(String(b.fecha_fin || '')));
    const rz = d.getElementById('avisosResumen');
    if (rz) rz.innerHTML = '<div class="av-kpis">' +
      '<div class="av-kpi"><div class="l">Atrasados</div><div class="v">' + atr.length + '</div><div class="s">' + esc(dinero(atr.reduce((s, r) => s + r.total, 0))) + '</div></div>' +
      '<div class="av-kpi"><div class="l">Por vencer</div><div class="v">' + vencen.length + '</div><div class="s">Pólizas</div></div>' +
      '<div class="av-kpi"><div class="l">Agentes</div><div class="v">' + ags.length + '</div><div class="s">Con atrasados</div></div></div>';
    const btn = (acc, id, tieneWa, txtSi, txtNo) => '<button type="button" class="av-btn' + (tieneWa ? '' : ' falta') + '" data-acc="' + (tieneWa ? acc : acc + '-tel') + '" data-id="' + esc(id) + '" aria-label="' + esc(tieneWa ? txtSi : txtNo) + '">' +
      '<i class="ti ' + (tieneWa ? 'ti-brand-whatsapp' : 'ti-phone-plus') + '" aria-hidden="true"></i><span class="t">' + esc(tieneWa ? txtSi : txtNo) + '</span></button>';
    const sec = (titulo, color, n, filas, vacio) => '<section class="av-sec"><div class="av-st"><i class="pt" style="background:' + color + '" aria-hidden="true"></i>' + esc(titulo) + ' <span>' + n + '</span></div>' + (filas || '<div class="av-vacio">' + esc(vacio) + '</div>') + '</section>';
    const filaAg = x => '<div class="av-fila"><div class="av-nom"><b>' + esc(x.ag.nom || '') + '</b><small>' + esc(plural(x.n, 'cliente atrasado', 'clientes atrasados')) + '</small></div>' +
      '<span class="av-monto">' + esc(dinero(x.total)) + '</span>' + btn('ronda', x.ag.id, !!nxWa(x.ag.tel), 'Enviar lista', 'Poner WhatsApp') + '</div>';
    const filaCli = r => {
      const sub = [r.n ? plural(r.n, 'mes', 'meses') : '', r.da ? 'Deuda anterior' : '', r.aviso].filter(Boolean).join(' · ');
      /* Botón (dueño 17-dic, opción B): un toque manda la plantilla de recordatorio (mismo envío del servidor que el automático y el
         Buzón; el servidor calcula el monto con las facturas y anota el aviso). Sin facturas atrasadas (solo deuda anterior) el servidor
         no lo manda: ahí el botón abre el Buzón. Ya avisado hoy: no se repite. */
      let b;
      if (!nxWa(r.c.wa)) b = btn('wa', r.c.id, false, '', 'Poner WhatsApp');
      else if (avisadoHoy(r.c)) b = '<button type="button" class="av-btn falta" disabled aria-label="Avisado hoy"><i class="ti ti-check" aria-hidden="true"></i><span class="t">Avisado hoy</span></button>';
      else if (r.totFac > 0.009) b = '<button type="button" class="av-btn" data-acc="aviso" data-id="' + esc(r.c.id) + '"' + (enVuelo.has(String(r.c.id)) ? ' disabled' : '') + ' aria-label="Enviar aviso a ' + esc(r.c.nom || '') + '"><i class="ti ti-brand-whatsapp" aria-hidden="true"></i><span class="t">' + (enVuelo.has(String(r.c.id)) ? 'Enviando…' : 'Enviar aviso') + '</span></button>';
      else b = btn('wa', r.c.id, true, 'WhatsApp', '');
      return '<div class="av-fila"><div class="av-nom"><b>' + esc(r.c.nom || '') + '</b><small>' + esc(sub) + '</small></div>' +
        '<span class="av-monto">' + esc(dinero(r.total)) + '</span>' + b + '</div>';
    };
    const filaPol = c => {
      const dd = diasPara(c.fecha_fin); const sub = dd == null ? '' : dd < 0 ? 'Vencida' : dd === 0 ? 'Vence hoy' : 'Vence en ' + plural(dd, 'día', 'días');
      return '<div class="av-fila"><div class="av-nom"><b>' + esc(c.nom || '') + '</b><small>' + esc(sub) + '</small></div>' + btn('poliza', c.id, !!nxWa(c.wa), 'WhatsApp', 'Poner WhatsApp') + '</div>';
    };
    tb.innerHTML = sec('Agentes', '#3b82f6', ags.length, ags.map(filaAg).join(''), 'Ningún agente con atrasados') +
      sec('Atrasados', '#ef4444', atr.length, atr.map(filaCli).join(''), 'Nadie atrasado') +
      sec('Pólizas por vencer', '#f59e0b', vencen.length, vencen.map(filaPol).join(''), 'Ninguna por vencer');
  }
  /* Lista de un agente por WhatsApp (wa.me, la escribe y envía la persona): SOLO sus clientes atrasados, con la misma cifra de «Cobrar». */
  function rondaAgente(agId) {
    const S = G('ST') || {}; const nxWa = G('nxWa'); const ag = (S.agentes || []).find(a => String(a.id) === String(agId)); if (!ag || typeof nxWa !== 'function') return;
    const suyos = calcular().filter(r => r.grupo === 'a' && r.agenteId === String(ag.id)).sort((x, y) => y.total - x.total);
    const toast = window.toast || (() => {});
    if (!suyos.length) { toast('ok', 'Sin atrasados', ag.nom); return; }
    const total = suyos.reduce((s, r) => s + r.total, 0); const CUPO = 1750; const inc = []; let usado = 0;
    for (const r of suyos) { const l = '• ' + r.c.nom + ' — ' + dinero(r.total); const peso = encodeURIComponent(l + '\n').length; if (usado + peso > CUPO) break; inc.push(l); usado += peso; }
    const resto = suyos.length > inc.length ? '\n…y ' + (suyos.length - inc.length) + ' más.' : '';
    const emp = (G('CFG') || {}).empNom || '';
    const msg = 'Hola *' + String(ag.nom || '').split(' ')[0] + '*,\n\nTienes *' + plural(suyos.length, 'cliente', 'clientes') + '* con pago atrasado, ' + dinero(total) + ' en total. Por favor dales seguimiento:\n\n' + inc.join('\n') + resto + (emp ? '\n\n_' + emp + '_' : '');
    window.open('https://wa.me/' + nxWa(ag.tel) + '?text=' + encodeURIComponent(msg), '_blank');
    toast('ok', 'WhatsApp abierto', ag.nom + ' · ' + plural(suyos.length, 'cliente', 'clientes'));
    try { const la = G('logAudit'); if (typeof la === 'function') la('AGENTE_RONDA_WA', ag.nom + ' · ' + suyos.length + ' clientes · ' + dinero(total), 'Cobros'); } catch (e) {}
  }
  /* Manda la plantilla de recordatorio (rpc whatsapp_recordatorio_manual: la misma del Buzón; recalcula monto y meses en el servidor
     y, si sale bien, el envío anota clientes.ultimo_aviso_atraso_en igual que el automático). Pide confirmar antes. */
  async function enviarAviso(id) {
    const r = calcular().find(x => String(x.c.id) === String(id)); if (!r || enVuelo.has(String(id))) return;
    const toast = window.toast || (() => {});
    if (avisadoHoy(r.c)) { toast('warn', 'Ya se avisó hoy', r.c.nom || ''); return; }
    const conf = window.nxConfirm;
    const meses = r.deben.map(x => mesTxt(x.f)).join(', ');
    const texto = (r.c.nom || '') + '\nRecordatorio de pago: ' + dinero(r.totFac) + ' (' + plural(r.n, 'mes', 'meses') + ': ' + meses + ').' + (r.da ? '\nLa deuda anterior no va en el aviso.' : '');
    const ok = typeof conf === 'function' ? await conf('¿Enviar aviso por WhatsApp?', texto, { ok: 'Enviar', cancel: 'Cancelar', tipo: 'info' }) : false;
    if (!ok) return;
    const api = G('API'); if (!api || typeof api.post !== 'function') { toast('err', 'No se envió', 'Sin conexión con el sistema'); return; }
    enVuelo.add(String(id)); rAvisos();
    /* El servidor acepta al instante y el WhatsApp sale unos segundos después (pg_net → Edge Function). El resultado real queda en
       whatsapp_mensajes (tipo 'atrasado': 'enviado', 'error' o 'sin_configurar'). Se espera esa fila NUEVA (distinta de la última
       que había antes de enviar) hasta 40 s; solo con 'enviado' se marca «Avisado hoy». */
    const q = 'select=id,estado,error_detalle&cliente_id=eq.' + encodeURIComponent(String(r.c.id)) + '&tipo=eq.atrasado&order=created_at.desc&limit=1';
    const ultima = async () => { try { const x = await api.get('whatsapp_mensajes', q); return (x && x[0]) || null; } catch (e) { return undefined; } };
    try {
      const antes = await ultima();
      /* Si no se pudo leer el último resultado, no se envía: sin esa referencia, un aviso viejo podría parecer el nuevo. */
      if (antes === undefined) { toast('err', 'No se envió', 'Sin conexión. Intente de nuevo'); return; }
      await api.post('rpc/whatsapp_recordatorio_manual', { p_cliente_id: r.c.id });
      let fila = null; const fin = Date.now() + 40000;
      while (Date.now() < fin) {
        await new Promise(ok => setTimeout(ok, 2000));
        const u = await ultima();
        /* solo cuenta una fila NUEVA con resultado final; cualquier otro estado se sigue esperando */
        if (u && (!antes || String(u.id) !== String(antes.id)) && /^(enviado|error|sin_configurar)$/.test(String(u.estado))) { fila = u; break; }
      }
      if (fila && fila.estado === 'enviado') {
        enviadosHoy[String(id)] = hoyIso();
        toast('ok', 'Aviso enviado', r.c.nom || '');
      } else if (fila) {
        const det = String(fila.error_detalle || '');
        toast('err', 'No se envió', fila.estado === 'sin_configurar' ? 'WhatsApp sin configurar'
          : /opt-out|optout/i.test(det) ? 'El cliente pidió no recibir WhatsApp'
          : /sin whatsapp/i.test(det) ? 'El cliente no tiene WhatsApp' : 'WhatsApp rechazó el envío. Intente de nuevo');
      } else {
        toast('warn', 'Sin confirmación', 'Revise el Buzón en un momento');
      }
    } catch (e) {
      const m = String((e && (e.message || e.msg)) || e || '');
      if (/ya se le envi/i.test(m)) { enviadosHoy[String(id)] = hoyIso(); toast('warn', 'Ya se avisó hoy', r.c.nom || ''); }
      else if (/en camino/i.test(m)) toast('warn', 'Aviso en camino', 'Espere un momento');
      else toast('err', 'No se envió', /optout|no recibir/i.test(m) ? 'El cliente pidió no recibir WhatsApp' : /no tiene saldo/i.test(m) ? 'Sin facturas atrasadas' : (m.slice(0, 120) || 'Intente de nuevo'));
    } finally {
      enVuelo.delete(String(id)); invalidar(); rAvisos(); if (visible()) pintar();
    }
  }
  function onClickAvisos(ev) {
    const b = ev.target.closest('[data-acc]'); if (!b || !b.closest('#panelAvisos')) return;
    const id = b.getAttribute('data-id'); const acc = b.getAttribute('data-acc');
    try {
      if (acc === 'aviso') enviarAviso(id);
      else if (acc === 'wa') G('nxCobroWA')(id);
      else if (acc === 'poliza') G('nxVencerWA')(id);
      else if (acc === 'ronda') rondaAgente(id);
      else if (acc === 'wa-tel' || acc === 'poliza-tel') G('editarCli')(id);
      else if (acc === 'ronda-tel') G('editarAgt')(id);
    } catch (e) {}
  }

  /* ── pestaña y switchTab ──────────────────────────────────────────────────── */
  function mostrar() {
    const p = panelEl(), t = tabEl(); if (!p || !t) return;
    ['panelFact', 'panelCob', 'panelPagos', 'panelAvisos', 'panelPend'].forEach(id => { const e = d.getElementById(id); if (e) e.style.display = 'none'; });
    d.querySelectorAll('#v-facturas .nxft-tabs .nxft-tab').forEach(e => e.classList.remove('is-active'));
    p.style.display = ''; t.classList.add('is-active'); invalidar(); st.cicloViejo = !!st.ciclo; pintar();
  }
  function envolverSwitchTab() {
    const orig = window.switchTab; if (typeof orig !== 'function' || orig.__nxPorCobrar) return !!(orig && orig.__nxPorCobrar);
    const nuevo = function (tab) {
      if (tab === 'porcobrar' || tab === 'cob' || (tab === 'fact' && st.navFact)) return mostrar(); /* al entrar a Facturas desde el menú abre «Cobrar» */
      const p = d.getElementById('panelPorCobrar'); if (p) p.style.display = 'none';
      const h = d.getElementById('pcHoja'); if (h) h.remove(); st.sel = null;
      const t = d.getElementById('tabPorCobrar'); if (t) t.classList.remove('is-active');
      return orig.apply(this, arguments);
    };
    nuevo.__nxPorCobrar = true; nuevo.__nxPendWrapped = orig.__nxPendWrapped; window.switchTab = nuevo; return true;
  }
  /* El refresco de 30 s y los cobros repintan con los datos nuevos; si la bandeja está a la vista, se vuelve a pintar. */
  function envolverRefresco() {
    const o = window.refrescarVistaActual; if (typeof o !== 'function' || o.__nxPorCobrar) return;
    const n = function () { const r = o.apply(this, arguments); try { invalidar(); if (visible()) { st.cicloViejo = true; pintar(); } } catch (e) {} return r; };
    n.__nxPorCobrar = true; window.refrescarVistaActual = n;
  }
  function envolverRegAbono() {
    const o = window.regAbono; if (typeof o !== 'function' || o.__nxPorCobrar) return;
    const n = async function () { const r = await o.apply(this, arguments); try { invalidar(); if (visible()) { st.cicloViejo = true; pintar(); } } catch (e) {} return r; };
    n.__nxPorCobrar = true; Object.keys(o).forEach(k => { try { n[k] = o[k]; } catch (e) {} }); window.regAbono = n;
  }

  function init() {
    let i = 0;
    (function intentar() {
      i++;
      const ok = !!d.querySelector('#v-facturas .nxft-tabs') && typeof window.switchTab === 'function';
      if (ok || i > 60) {
        ponerCSS(); html.classList.add('nx-porcobrar'); tabEl(); panelEl(); envolverSwitchTab(); envolverRefresco();
        /* «Avisos» usa el mismo cálculo que «Cobrar»: se reemplaza su pintado (la pestaña llama rAvisos() al abrirse). */
        window.rAvisos = rAvisos; const pa = d.getElementById('panelAvisos'); if (pa && !pa.__nxAv) { pa.__nxAv = true; pa.addEventListener('click', onClickAvisos); }
        try { const n0 = window.nav; if (typeof n0 === 'function' && !n0.__nxPorCobrar) { /* Solo el MENÚ abre «Cobrar»: el menú llama nav('facturas', this) con el botón tocado; los atajos (Inicio, ficha del cliente, búsqueda,
           facturación automática, volver al último lugar) pasan null y siguen abriendo la lista de facturas, como antes. */
        const n1 = function (view, el) { const h = d.getElementById('pcHoja'); if (h) h.remove(); st.sel = null; st.navFact = view === 'facturas' && !!el && el.nodeType === 1; try { return n0.apply(this, arguments); } finally { st.navFact = false; } }; n1.__nxPorCobrar = true; Object.keys(n0).forEach(k => { try { n1[k] = n0[k]; } catch (e) {} }); window.nav = n1; } } catch (e) {}
        setTimeout(envolverRegAbono, 1500);
        return;
      }
      setTimeout(intentar, 200);
    })();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init, { once: true }); else init();
  window.nxPorCobrar = { pintar, mostrar, calcular, invalidar, rAvisos };
})();
