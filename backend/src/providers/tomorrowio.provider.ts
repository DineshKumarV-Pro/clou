
const BASE_URL = "https://api.tomorrow.io/v4/weather";

function getApiKey(): string {
  const apiKey = process.env.TOMORROWIO_API_KEY;

  if (!apiKey) {
    throw new Error("TOMORROWIO_API_KEY is missing.");
  }

  return apiKey;
}

async function request(endpoint: string, location: string) {
  const url = new URL(`${BASE_URL}/${endpoint}`);

  url.search = new URLSearchParams({
    location,
    units: "metric",
  }).toString();

  const response = await fetch(url, {
    headers: {
      apikey: getApiKey(),
      accept: "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));

    throw new Error(
      `Tomorrow.io API error (${response.status}): ${
        error.message || "Request failed"
      }`
    );
  }

  return response.json();
}

export async function getRealtimeWeather(location: string) {
  return request("realtime", location);
}
