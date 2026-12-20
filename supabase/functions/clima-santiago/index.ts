// Clima actual de Santiago de los Caballeros para el login de NEXUS PRO (20-dic-2026).
// Pública a propósito (verify_jwt=false): solo devuelve clima, nada del sistema.
// Coordenadas fijas: el navegador nunca pide la ubicación del usuario.
// Caché en memoria de 15 min: cada login NO llama a Open-Meteo.
// Licencia: el uso gratis de Open-Meteo es solo NO comercial. NEXUS PRO es comercial, así que:
//   - con el secreto OPEN_METEO_API_KEY (plan de pago) usa customer-api.open-meteo.com;
//   - sin llave, responde ok:false y el login usa día/noche por la hora de RD,
//     salvo que el secreto CLIMA_PERMITIR_GRATIS = "1" (solo para pruebas).
// La llave vive solo en los secretos de Supabase; nunca en el navegador.

const LAT = 19.4517, LON = -70.6970;
const TTL = 15 * 60 * 1000;
let cache: { t: number; body: string } | null = null;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function resp(body: string, status = 200, maxAge = 900) {
  return new Response(body, { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": `public, max-age=${maxAge}` } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return resp(JSON.stringify({ ok: false }), 405, 0);
  if (cache && Date.now() - cache.t < TTL) return resp(cache.body);

  const key = Deno.env.get("OPEN_METEO_API_KEY") || "";
  const gratis = Deno.env.get("CLIMA_PERMITIR_GRATIS") === "1";
  if (!key && !gratis) return resp(JSON.stringify({ ok: false, motivo: "sin_plan" }), 200, 3600);

  const base = key ? "https://customer-api.open-meteo.com/v1/forecast" : "https://api.open-meteo.com/v1/forecast";
  const u = new URL(base);
  u.searchParams.set("latitude", String(LAT));
  u.searchParams.set("longitude", String(LON));
  u.searchParams.set("current", "weather_code,is_day,temperature_2m");
  u.searchParams.set("timezone", "America/Santo_Domingo");
  if (key) u.searchParams.set("apikey", key);

  try {
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), 3000);
    const r = await fetch(u, { signal: ac.signal });
    clearTimeout(to);
    if (!r.ok) return resp(JSON.stringify({ ok: false }), 200, 120);
    const j = await r.json();
    const c = j?.current;
    if (!c || typeof c.weather_code !== "number") return resp(JSON.stringify({ ok: false }), 200, 120);
    const body = JSON.stringify({ ok: true, actual: { weather_code: c.weather_code, is_day: c.is_day, temperature_2m: c.temperature_2m, hora: c.time } });
    cache = { t: Date.now(), body };
    return resp(body);
  } catch (_e) {
    return resp(JSON.stringify({ ok: false }), 200, 120);
  }
});
