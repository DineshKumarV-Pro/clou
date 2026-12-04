/**
 * Local weather unit conversions and validated thermodynamic formulas.
 * All derived functions return `null` when required inputs are missing
 * or outside the formula's valid range.
 */

export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

export function fahrenheitToCelsius(f: number): number {
  return ((f - 32) * 5) / 9;
}

export function kmhToMph(kmh: number): number {
  return kmh * 0.621371;
}

export function kmhToMs(kmh: number): number {
  return kmh / 3.6;
}

export function kmhToKnots(kmh: number): number {
  return kmh * 0.539957;
}

export function msToKmh(ms: number): number {
  return ms * 3.6;
}

const CARDINALS = [
  'N', 'NNE', 'NE', 'ENE',
  'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW',
  'W', 'WNW', 'NW', 'NNW',
] as const;

export function degreesToCardinal(degrees: number | null): string | null {
  if (degrees === null || !Number.isFinite(degrees)) return null;
  const normalized = ((degrees % 360) + 360) % 360;
  const idx = Math.round(normalized / 22.5) % 16;
  return CARDINALS[idx];
}

export function getBeaufortScale(
  kmh: number | null
): { scale: number; label: string } | null {
  if (kmh === null || !Number.isFinite(kmh) || kmh < 0) return null;
  if (kmh < 1) return { scale: 0, label: 'Calm' };
  if (kmh <= 5) return { scale: 1, label: 'Light air' };
  if (kmh <= 11) return { scale: 2, label: 'Light breeze' };
  if (kmh <= 19) return { scale: 3, label: 'Gentle breeze' };
  if (kmh <= 28) return { scale: 4, label: 'Moderate breeze' };
  if (kmh <= 38) return { scale: 5, label: 'Fresh breeze' };
  if (kmh <= 49) return { scale: 6, label: 'Strong breeze' };
  if (kmh <= 61) return { scale: 7, label: 'Near gale' };
  if (kmh <= 74) return { scale: 8, label: 'Gale' };
  if (kmh <= 88) return { scale: 9, label: 'Strong gale' };
  if (kmh <= 102) return { scale: 10, label: 'Storm' };
  if (kmh <= 117) return { scale: 11, label: 'Violent storm' };
  return { scale: 12, label: 'Hurricane' };
}

/**
 * Magnus-Tetens dew point approximation (°C).
 * Valid for tempC in [-45, 60] and humidityPct in (0, 100].
 */
export function calculateDewPointC(
  tempC: number | null,
  humidityPct: number | null
): number | null {
  if (tempC === null || humidityPct === null) return null;
  if (tempC < -45 || tempC > 60 || humidityPct <= 0 || humidityPct > 100) {
    return null;
  }
  const a = 17.625;
  const b = 243.04;
  const gamma = Math.log(humidityPct / 100) + (a * tempC) / (b + tempC);
  return Math.round(((b * gamma) / (a - gamma)) * 10) / 10;
}

/**
 * NOAA Rothfusz heat index (°C).
 * Valid only when tempC >= 26.7°C (80°F) and humidityPct >= 40%.
 */
export function calculateHeatIndexC(
  tempC: number | null,
  humidityPct: number | null
): number | null {
  if (tempC === null || humidityPct === null) return null;
  if (tempC < 26.7 || humidityPct < 40 || humidityPct > 100) return null;

  const t = celsiusToFahrenheit(tempC);
  const rh = humidityPct;
  const hiF =
    -42.379 +
    2.04901523 * t +
    10.14333127 * rh -
    0.22475541 * t * rh -
    0.00683783 * t * t -
    0.05481717 * rh * rh +
    0.00122874 * t * t * rh +
    0.00085282 * t * rh * rh -
    0.00000199 * t * t * rh * rh;

  return Math.round(fahrenheitToCelsius(hiF) * 10) / 10;
}

/**
 * Environment Canada / NOAA wind chill (°C).
 * Valid only when tempC <= 10°C and windKmh >= 4.8 km/h.
 */
export function calculateWindChillC(
  tempC: number | null,
  windKmh: number | null
): number | null {
  if (tempC === null || windKmh === null) return null;
  if (tempC > 10 || windKmh < 4.8) return null;

  const v016 = Math.pow(windKmh, 0.16);
  const wc = 13.12 + 0.6215 * tempC - 11.37 * v016 + 0.3965 * tempC * v016;
  return Math.round(wc * 10) / 10;
}

/**
 * Derives feels-like temperature (°C) using wind chill or heat index when applicable,
 * otherwise returns the measured ambient temperature.
 */
export function calculateFeelsLikeC(
  tempC: number | null,
  humidityPct: number | null,
  windKmh: number | null
): number | null {
  if (tempC === null) return null;
  const chill = calculateWindChillC(tempC, windKmh);
  if (chill !== null) return chill;
  const heat = calculateHeatIndexC(tempC, humidityPct);
  if (heat !== null) return heat;
  return tempC;
}

export function summarizeRainAccumulation(
  precipMmValues: (number | null)[]
): number | null {
  const valid = precipMmValues.filter((v): v is number => v !== null && v >= 0);
  if (valid.length === 0) return null;
  const total = valid.reduce((sum, v) => sum + v, 0);
  return Math.round(total * 10) / 10;
}
