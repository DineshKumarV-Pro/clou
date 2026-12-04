import { z } from 'zod';

const weatherConditionItemSchema = z.object({
  id: z.number(),
  main: z.string(),
  description: z.string(),
  icon: z.string(),
});

export const openWeatherCurrentSchema = z.object({
  coord: z.object({ lon: z.number(), lat: z.number() }),
  weather: z.array(weatherConditionItemSchema).min(1),
  main: z.object({
    temp: z.number(),
    feels_like: z.number().optional(),
    temp_min: z.number().optional(),
    temp_max: z.number().optional(),
    pressure: z.number().optional(),
    humidity: z.number().optional(),
  }),
  visibility: z.number().optional(),
  wind: z
    .object({
      speed: z.number().optional(), // m/s when units=metric
      deg: z.number().optional(),
      gust: z.number().optional(),
    })
    .optional(),
  clouds: z.object({ all: z.number().optional() }).optional(),
  rain: z.object({ '1h': z.number().optional() }).optional(),
  snow: z.object({ '1h': z.number().optional() }).optional(),
  dt: z.number(),
  sys: z
    .object({
      country: z.string().optional(),
      sunrise: z.number().optional(),
      sunset: z.number().optional(),
    })
    .optional(),
  timezone: z.number().optional(),
  name: z.string().optional(),
});

export const openWeatherForecastSchema = z.object({
  list: z.array(
    z.object({
      dt: z.number(),
      main: z.object({
        temp: z.number(),
        temp_min: z.number().optional(),
        temp_max: z.number().optional(),
        humidity: z.number().optional(),
      }),
      weather: z.array(weatherConditionItemSchema).min(1),
      wind: z.object({ speed: z.number().optional() }).optional(),
      pop: z.number().optional(),
      rain: z.object({ '3h': z.number().optional() }).optional(),
    })
  ),
});

export const openWeatherAirPollutionSchema = z.object({
  list: z.array(
    z.object({
      dt: z.number(),
      main: z.object({ aqi: z.number() }), // 1..5 OpenWeather scale
      components: z.object({
        co: z.number().optional(),
        no2: z.number().optional(),
        o3: z.number().optional(),
        so2: z.number().optional(),
        pm2_5: z.number().optional(),
        pm10: z.number().optional(),
      }),
    })
  ),
});

export const openWeatherGeocodeSchema = z.array(
  z.object({
    name: z.string(),
    lat: z.number(),
    lon: z.number(),
    country: z.string().optional(),
    state: z.string().optional(),
  })
);

export type OpenWeatherCurrentPayload = z.infer<typeof openWeatherCurrentSchema>;
export type OpenWeatherForecastPayload = z.infer<typeof openWeatherForecastSchema>;
export type OpenWeatherAirPollutionPayload = z.infer<typeof openWeatherAirPollutionSchema>;
