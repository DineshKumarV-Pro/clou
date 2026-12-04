export interface Env {
  OPENWEATHER_API_KEY?: string;
  WEATHERAPI_API_KEY?: string;
  GEOAPIFY_API_KEY?: string;
  OPENAQ_API_KEY?: string;
  METNO_USER_AGENT?: string;
  ENABLE_TOMORROW_DEV?: string;
  RATE_LIMITER?: {
    limit: (options: { key: string }) => Promise<{ success: boolean }>;
  };
}

const UPSTREAM_TIMEOUT_MS = 7000;

const ALLOWED_TILE_LAYERS = new Set([
  'precipitation_new',
  'clouds_new',
  'wind_new',
  'temp_new',
  'pressure_new',
]);

function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extraHeaders,
    },
  });
}

function parseCoordinates(url: URL): { lat: number; lon: number } | null {
  const latRaw = url.searchParams.get('lat');
  const lonRaw = url.searchParams.get('lon');
  if (!latRaw || !lonRaw) return null;

  const lat = Number(latRaw);
  const lon = Number(lonRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

  return {
    lat: Math.round(lat * 100) / 100,
    lon: Math.round(lon * 100) / 100,
  };
}

async function fetchUpstream(
  upstreamUrl: string,
  provider: string,
  headers?: Record<string, string>
): Promise<{ ok: true; response: Response } | { ok: false; response: Response }> {
  try {
    const response = await fetch(upstreamUrl, {
      headers,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    return { ok: true, response };
  } catch (err) {
    const isTimeout =
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError');
    console.error(
      JSON.stringify({
        event: 'upstream_fetch_error',
        provider,
        isTimeout,
        error: err instanceof Error ? err.message : 'Unknown fetch error',
      })
    );
    return {
      ok: false,
      response: jsonResponse(
        {
          error: isTimeout
            ? 'Upstream provider timed out'
            : 'Upstream provider network error',
          provider,
        },
        isTimeout ? 504 : 502
      ),
    };
  }
}

async function proxyJson(
  upstreamUrl: string,
  provider: string,
  ttlSeconds: number,
  headers?: Record<string, string>
): Promise<Response> {
  const result = await fetchUpstream(upstreamUrl, provider, headers);
  if (!result.ok) {
    return result.response;
  }
  const res = result.response;
  if (!res.ok) {
    return jsonResponse(
      { error: 'Upstream provider error', provider, status: res.status },
      res.status === 429 ? 429 : 502
    );
  }
  const text = await res.text();
  return new Response(text, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': `public, max-age=${ttlSeconds}`,
      'x-clou-provider': provider,
      'x-content-type-options': 'nosniff',
    },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET') {
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    const url = new URL(request.url);

    if (url.pathname === '/v1/health') {
      return jsonResponse({
        status: 'ok',
        tomorrowDevEnabled: env.ENABLE_TOMORROW_DEV === 'true',
      });
    }

    const clientIp = request.headers.get('cf-connecting-ip')?.trim();
    if (env.RATE_LIMITER && clientIp) {
      const rateLimitPrefix = url.pathname.startsWith('/v1/tiles/')
        ? 'tile'
        : 'api';
      const { success } = await env.RATE_LIMITER.limit({
        key: `${rateLimitPrefix}:${clientIp}`,
      });
      if (!success) {
        return jsonResponse({ error: 'Rate limit exceeded' }, 429, {
          'retry-after': '60',
        });
      }
    }

    if (url.pathname === '/v1/weather') {
      const coords = parseCoordinates(url);
      if (!coords) {
        return jsonResponse({ error: 'Invalid or missing lat/lon parameters' }, 400);
      }

      const provider = url.searchParams.get('provider') ?? 'openweather';
      if (provider === 'openweather') {
        if (!env.OPENWEATHER_API_KEY) {
          return jsonResponse({ error: 'OpenWeather key not configured' }, 503);
        }
        const upstream = `https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${encodeURIComponent(env.OPENWEATHER_API_KEY)}`;
        return proxyJson(upstream, 'openweather', 600);
      }

      if (provider === 'weatherapi') {
        if (!env.WEATHERAPI_API_KEY) {
          return jsonResponse({ error: 'WeatherAPI key not configured' }, 503);
        }
        const upstream = `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(env.WEATHERAPI_API_KEY)}&q=${coords.lat},${coords.lon}&days=3&aqi=yes&alerts=yes`;
        return proxyJson(upstream, 'weatherapi', 600);
      }

      return jsonResponse({ error: 'Unsupported provider' }, 400);
    }

    if (url.pathname === '/v1/forecast') {
      const coords = parseCoordinates(url);
      if (!coords) {
        return jsonResponse({ error: 'Invalid or missing lat/lon parameters' }, 400);
      }

      const provider = url.searchParams.get('provider') ?? 'openweather';
      if (provider === 'openweather') {
        if (!env.OPENWEATHER_API_KEY) {
          return jsonResponse({ error: 'OpenWeather key not configured' }, 503);
        }
        const upstream = `https://api.openweathermap.org/data/2.5/forecast?lat=${coords.lat}&lon=${coords.lon}&units=metric&appid=${encodeURIComponent(env.OPENWEATHER_API_KEY)}`;
        return proxyJson(upstream, 'openweather', 1800);
      }

      if (provider === 'metno') {
        const userAgent = env.METNO_USER_AGENT?.trim();
        if (!userAgent) {
          return jsonResponse({ error: 'METNO_USER_AGENT is not configured' }, 503);
        }
        const upstream = `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${coords.lat}&lon=${coords.lon}`;
        return proxyJson(upstream, 'metno', 1800, { 'User-Agent': userAgent });
      }

      if (provider === 'weatherapi') {
        if (!env.WEATHERAPI_API_KEY) {
          return jsonResponse({ error: 'WeatherAPI key not configured' }, 503);
        }
        const upstream = `https://api.weatherapi.com/v1/forecast.json?key=${encodeURIComponent(env.WEATHERAPI_API_KEY)}&q=${coords.lat},${coords.lon}&days=3&aqi=yes&alerts=yes`;
        return proxyJson(upstream, 'weatherapi', 1800);
      }

      return jsonResponse({ error: 'Unsupported provider' }, 400);
    }

    if (url.pathname === '/v1/aqi') {
      const coords = parseCoordinates(url);
      if (!coords) {
        return jsonResponse({ error: 'Invalid or missing lat/lon parameters' }, 400);
      }
      if (!env.OPENWEATHER_API_KEY) {
        return jsonResponse({ error: 'OpenWeather key not configured' }, 503);
      }
      const upstream = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${coords.lat}&lon=${coords.lon}&appid=${encodeURIComponent(env.OPENWEATHER_API_KEY)}`;
      return proxyJson(upstream, 'openweather', 1800);
    }

    if (url.pathname === '/v1/geocode') {
      const query = (url.searchParams.get('q') ?? '').trim();
      if (query.length < 2 || query.length > 80) {
        return jsonResponse({ error: 'Query parameter q must be 2-80 characters' }, 400);
      }

      if (env.GEOAPIFY_API_KEY) {
        const upstream = `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(query)}&type=city&limit=8&format=json&apiKey=${encodeURIComponent(env.GEOAPIFY_API_KEY)}`;
        return proxyJson(upstream, 'geoapify', 3600);
      }

      if (env.OPENWEATHER_API_KEY) {
        const upstream = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=8&appid=${encodeURIComponent(env.OPENWEATHER_API_KEY)}`;
        return proxyJson(upstream, 'openweather', 3600);
      }

      return jsonResponse({ error: 'No geocoding provider configured' }, 503);
    }

    const tileMatch = url.pathname.match(
      /^\/v1\/tiles\/([a-z_]+)\/(\d{1,2})\/(\d+)\/(\d+)\.png$/
    );
    if (tileMatch) {
      const [, layer, zRaw, xRaw, yRaw] = tileMatch;
      const z = Number(zRaw);
      const x = Number(xRaw);
      const y = Number(yRaw);
      const maxTile = 2 ** z;

      if (
        !ALLOWED_TILE_LAYERS.has(layer) ||
        z < 0 ||
        z > 19 ||
        x < 0 ||
        x >= maxTile ||
        y < 0 ||
        y >= maxTile
      ) {
        return jsonResponse({ error: 'Invalid tile layer or coordinates' }, 400);
      }

      if (!env.OPENWEATHER_API_KEY) {
        return jsonResponse({ error: 'OpenWeather key not configured' }, 503);
      }

      const upstream = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${encodeURIComponent(env.OPENWEATHER_API_KEY)}`;
      const result = await fetchUpstream(upstream, 'openweather');
      if (!result.ok) {
        return result.response;
      }
      const res = result.response;
      if (!res.ok) {
        return jsonResponse(
          {
            error: 'Upstream tile error',
            provider: 'openweather',
            status: res.status,
          },
          res.status === 429 ? 429 : 502
        );
      }
      return new Response(res.body, {
        status: 200,
        headers: {
          'content-type': 'image/png',
          'cache-control': 'public, max-age=600',
          'x-clou-provider': 'openweather',
          'x-content-type-options': 'nosniff',
        },
      });
    }

    return jsonResponse({ error: 'Not found' }, 404);
  },
} satisfies ExportedHandler<Env>;
