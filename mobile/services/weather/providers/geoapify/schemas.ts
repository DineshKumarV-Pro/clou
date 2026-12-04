import { z } from 'zod';

export const geoapifyAutocompleteSchema = z.object({
  results: z.array(
    z.object({
      place_id: z.string().optional(),
      city: z.string().optional(),
      name: z.string().optional(),
      state: z.string().optional(),
      country: z.string().optional(),
      lat: z.number(),
      lon: z.number(),
    })
  ),
});
