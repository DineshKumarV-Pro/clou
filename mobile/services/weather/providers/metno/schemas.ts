import { z } from 'zod';

const metNoInstantDetailsSchema = z.object({
  air_pressure_at_sea_level: z.number().optional(),
  air_temperature: z.number().optional(),
  cloud_area_fraction: z.number().optional(),
  relative_humidity: z.number().optional(),
  wind_from_direction: z.number().optional(),
  wind_speed: z.number().optional(),
});

const metNoSummarySchema = z.object({
  symbol_code: z.string().optional(),
});

export const metNoForecastSchema = z.object({
  properties: z.object({
    meta: z.object({
      updated_at: z.string(),
    }),
    timeseries: z
      .array(
        z.object({
          time: z.string(),
          data: z.object({
            instant: z.object({
              details: metNoInstantDetailsSchema,
            }),
            next_1_hours: z
              .object({
                summary: metNoSummarySchema.optional(),
                details: z
                  .object({ precipitation_amount: z.number().optional() })
                  .optional(),
              })
              .optional(),
            next_6_hours: z
              .object({
                summary: metNoSummarySchema.optional(),
                details: z
                  .object({ precipitation_amount: z.number().optional() })
                  .optional(),
              })
              .optional(),
          }),
        })
      )
      .min(1),
  }),
});

export type MetNoForecastPayload = z.infer<typeof metNoForecastSchema>;
