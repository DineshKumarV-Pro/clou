# CLOU — Weather Data Ecosystem & API Integration Handoff

## 1. Architecture Overview
CLOU uses a **provider-independent weather intelligence layer** (`ClouWeather`) backed by:
- **Mobile (`mobile/`):** Expo SDK 58, React Native 0.88, TanStack React Query, `expo-sqlite` offline cache, `expo-location`, Zod response validation, and local thermodynamic/astronomical calculations.
- **Gateway (`gateway/`):** Zero-cost Cloudflare Workers Free proxy (`100,000 req/day`, `10ms` CPU limit) that holds all upstream API keys in server-side secrets, enforces per-IP rate limiting (`60 req / 60s`), validates parameters, and caches responses at the edge (`caches.default`).

---

## 2. Verified Provider Matrix (Free Tiers)

| Provider | Role | Free Limits | Horizon | Commercial Mobile App | Mandatory Attribution |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenWeather (Classic)** | Primary weather, 5-day forecast, AQI, map tiles | 60/min, 1,000,000/mo | 5 days (3h steps) | Yes | `"Weather data provided by OpenWeather"` + link + logo |
| **WeatherAPI.com** | Secondary current, 3-day forecast, astronomy | 100,000/mo (after 7-day trial) | 3 days | Yes (light commercial) | `"Powered by WeatherAPI.com"` + link |
| **MET Norway** | Global forecast fallback | < 20 req/sec + mandatory cache | Multi-day | Yes (CC BY 4.0) | `"Weather forecast from MET Norway (CC BY 4.0)"` + link |
| **Geoapify** | Primary city search / geocoding | 3,000 credits/day (~90k/mo) | N/A | Yes | `"Powered by Geoapify · © OpenStreetMap contributors"` |
| **OpenAQ (v3)** | Supplementary station PM2.5/PM10 | Dynamic `x-ratelimit-*` | Current/station | Per-station (`commercialUseAllowed`) | Credit OpenAQ + originating station |
| **Tomorrow.io** | **Dev/Testing ONLY** (`ENABLE_TOMORROW_DEV=false`) | 500/day, 25/hr, 3/sec | 5 days | No (prototyping only) | `"Powered by Tomorrow.io"` |

**Excluded from Commercial Production:** Open-Meteo Free (non-commercial), WAQI (non-commercial), IQAir Community (non-commercial), RainViewer Public (non-commercial), Public `tile.openstreetmap.org` servers, OpenWeather One Call 3.0 (paid).

---

## 3. Gateway Endpoints (`gateway/src/index.ts`)
- `GET /v1/health` — Gateway status & feature flags
- `GET /v1/weather?lat={lat}&lon={lon}&provider={openweather|weatherapi}` — Edge-cached 10m
- `GET /v1/forecast?lat={lat}&lon={lon}&provider={openweather|metno|weatherapi}` — Edge-cached 30m
- `GET /v1/aqi?lat={lat}&lon={lon}` — OpenWeather Air Pollution, edge-cached 30m
- `GET /v1/geocode?q={query}` — Geoapify autocomplete (OpenWeather fallback), edge-cached 60m
- `GET /v1/tiles/{layer}/{z}/{x}/{y}.png` — OpenWeather Maps 1.0 (`precipitation_new`, `clouds_new`, `wind_new`, `temp_new`, `pressure_new`), edge-cached 10m

---

## 4. Environment & Secrets Setup

### Mobile (`mobile/.env.example`)
Copy to `mobile/.env` (gitignored):
```ini
EXPO_PUBLIC_WEATHER_GATEWAY_URL=https://clou-weather-gateway.<your-subdomain>.workers.dev
```
**Never** put third-party weather API keys in `mobile/.env` or `EXPO_PUBLIC_*` variables.

### Gateway (`gateway/.dev.vars.example`)
For local testing, copy to `gateway/.dev.vars` (gitignored). For production Cloudflare Workers, set encrypted secrets via Wrangler:
```bash
cd gateway
npm install
npx wrangler secret put OPENWEATHER_API_KEY
npx wrangler secret put WEATHERAPI_API_KEY
npx wrangler secret put GEOAPIFY_API_KEY
npx wrangler secret put OPENAQ_API_KEY
npx wrangler secret put METNO_USER_AGENT
npx wrangler deploy
```

---

## 5. SQLite Schema & Offline Cache Policy (`mobile/database/`)
- `weather_cache`: Keyed by 2-decimal rounded coordinates (`lat,lon`), stores normalized `ClouWeather` JSON, `observation_ts`, `updated_at_ms`, and `expires_at_ms` (`15m` default TTL).
- `saved_locations`: Stores current GPS location + saved cities with `~2km` coordinate deduplication.
- `recent_searches`: Retains the 8 most recent city searches.
- **Freshness Semantics:** UI badges explicitly distinguish `live`, `cached` (within TTL), `stale` (expired TTL fallback), `offline`, and `sample`. Corrupt JSON rows are automatically purged.

---

## 6. Fallback & Quota Protection (`mobile/services/weather/`)
- **Deduplication:** `deduplicateRequest` merges concurrent calls for the same coordinate.
- **Circuit Breaker:** `quotaManager.ts` places a provider in a `10m` cooldown after 3 consecutive failures, or `60m` immediately on `401/403` (`AUTH_ERROR`).
- **Fallback Chain:** `SQLite fresh cache` → `OpenWeather` → `WeatherAPI` → `MET Norway` → `SQLite stale cache` → `Sample fallback` (explicitly labeled).

---

## 7. Verification Commands
```powershell
# TypeScript check (mobile)
cd mobile
node ./node_modules/typescript/bin/tsc --noEmit
```
