// Clima actual de Santiago de los Caballeros para el login de NEXUS PRO (20-dic-2026).
// Fuente: MET Norway, Locationforecast 2.0 (api.met.no). Gratis también para uso comercial,
// con crédito CC BY 4.0 visible en el login. Condiciones: https://api.met.no/doc/TermsOfService
//   - User-Agent que identifica el sistema (nada inventado ni aleatorio);
//   - coordenadas con máximo 4 decimales;
//   - caché en el servidor hasta la hora de Expires y consulta con If-Modified-Since;
//   - el navegador NUNCA llama a api.met.no directo; no se usa «Yr» ni su logo.
// Pública a propósito (verify_jwt=false): solo devuelve clima, nada del sistema.
// Coordenadas fijas: el navegador nunca pide la ubicación del usuario.

const LAT = "19.4517", LON = "-70.6970";
const UA = "NEXUS-PRO/1.0 https://nexusprord.com";
const URL_MET = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`;
const MIN_TTL = 10 * 60 * 1000;

let cache: { hasta: number; lastMod: string; body: string } | null = null;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function resp(body: string, maxAge = 600) {
  return new Response(body, { status: 200, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": `public, max-age=${maxAge}` } });
}

function horaRD(): number {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: "America/Santo_Domingo", hour: "numeric", hour12: false }).format(new Date())) % 24;
}

function estado(sym: string): "sol" | "lluvia" | "noche" {
  if (/rain|sleet|thunder|drizzle/.test(sym)) return "lluvia";
  if (sym.endsWith("_night")) return "noche";
  if (sym.endsWith("_day")) return "sol";
  const h = horaRD();
  return h >= 6 && h < 18 ? "sol" : "noche";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return resp(JSON.stringify({ ok: false }), 0);
  const ahora = Date.now();
  if (cache && ahora < cache.hasta) return resp(cache.body, Math.round((cache.hasta - ahora) / 1000));

  try {
    const h: Record<string, string> = { "User-Agent": UA }; // gzip lo negocia el runtime solo
    if (cache?.lastMod) h["If-Modified-Since"] = cache.lastMod;
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), 3000);
    const r = await fetch(URL_MET, { headers: h, signal: ac.signal, redirect: "follow" });
    clearTimeout(to);
    const exp = Date.parse(r.headers.get("expires") || "");
    const hasta = Math.max(isFinite(exp) ? exp : 0, ahora + MIN_TTL);
    if (r.status === 304 && cache) { cache.hasta = hasta; return resp(cache.body); }
    if (!r.ok) return resp(JSON.stringify({ ok: false }), 120);
    const j = await r.json();
    const t = j?.properties?.timeseries?.[0]?.data;
    const sym: string = t?.next_1_hours?.summary?.symbol_code || "";
    const temp = t?.instant?.details?.air_temperature;
    if (!sym || typeof temp !== "number") return resp(JSON.stringify({ ok: false }), 120);
    const body = JSON.stringify({ ok: true, fuente: "MET Norway", actual: { estado: estado(sym), temperature_2m: temp } });
    cache = { hasta, lastMod: r.headers.get("last-modified") || "", body };
    return resp(body);
  } catch (_e) {
    return resp(JSON.stringify({ ok: false }), 120);
  }
});
