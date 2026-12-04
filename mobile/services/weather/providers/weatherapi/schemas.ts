import { z } from 'zod';

export const weatherApiForecastSchema = z.object({
  location: z.object({
    name: z.string(),
    region: z.string().optional(),
    country: z.string().optional(),
    lat: z.number(),
    lon: z.number(),
  }),
  current: z.object({
    last_updated_epoch: z.number(),
    temp_c: z.number(),
    feelslike_c: z.number().optional(),
    is_day: z.number().optional(),
    condition: z.object({
      text: z.string(),
      code: z.number(),
    }),
    wind_kph: z.number().optional(),
    wind_degree: z.number().optional(),
    gust_kph: z.number().optional(),
    pressure_mb: z.number().optional(),
    precip_mm: z.number().optional(),
    humidity: z.number().optional(),
    cloud: z.number().optional(),
    vis_km: z.number().optional(),
    uv: z.number().optional(),
    dewpoint_c: z.number().optional(),
  }),
  forecast: z
    .object({
      forecastday: z.array(
        z.object({
          date: z.string(),
          day: z.object({
            maxtemp_c: z.number(),
            mintemp_c: z.number(),
            avghumidity: z.number().optional(),
            maxwind_kph: z.number().optional(),
            totalprecip_mm: z.number().optional(),
            daily_chance_of_rain: z.number().optional(),
            uv: z.number().optional(),
            condition: z.object({ text: z.string(), code: z.number() }),
          }),
          astro: z
            .object({
              sunrise: z.string().optional(),
              sunset: z.string().optional(),
              moonrise: z.string().optional(),
              moonset: z.string().optional(),
              moon_phase: z.string().optional(),
              moon_illumination: z.number().optional(),
            })
            .optional(),
          hour: z
            .array(
              z.object({
                time_epoch: z.number(),
                temp_c: z.number(),
                is_day: z.number().optional(),
                condition: z.object({ text: z.string(), code: z.number() }),
                wind_kph: z.number().optional(),
                humidity: z.number().optional(),
                chance_of_rain: z.number().optional(),
                precip_mm: z.number().optional(),
              })
            )
            .optional(),
        })
      ),
    })
    .optional(),
});

export type WeatherApiForecastPayload = z.infer<typeof weatherApiForecastSchema>;
