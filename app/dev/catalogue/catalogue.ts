import { z } from "zod";
export const catalogue = z.array(
  z.object({
    sku: z.string(),
    name: z.string(),
    category: z.string(),
    colour: z.string(),
    size: z.string(),
    price: z.number().int(),
    available: z.number().int().nonnegative(),
    status: z.string(),
  }),
);
