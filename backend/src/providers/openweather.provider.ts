
const BASE_URL = "https://api.openweathermap.org/data/2.5";

function getApiKey(): string {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENWEATHER_API_KEY is missing.");
  }

  return apiKey;
}

async function request(endpoint: string, params: Record<string, string>) {
  const url = new URL(`${BASE_URL}/${endpoint}`);

  url.search = new URLSearchParams({
    ...params,
    appid: getApiKey(),
  }).toString();

  const response = await fetch(url);

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      `OpenWeather API error (${response.status}): ${
        error.message || "Request failed"
      }`
    );
  }

  return response.json();
}

export async function getCurrentWeather(city: string) {
  return request("weather", {
    q: city,
    units: "metric",
  });
}

export async function getFiveDayForecast(city: string) {
  return request("forecast", {
    q: city,
    units: "metric",
  });
}

export async function getAirPollution(lat: number, lon: number) {
  return request("air_pollution", {
    lat: String(lat),
    lon: String(lon),
  });
}
