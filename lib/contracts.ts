import { z } from "zod";
export const PublicId = z.uuid();
export const Quantity = z.int().positive();
export const Paise = z.int().nonnegative();
export const ApiError = z.object({
  code: z.string(),
  message: z.string(),
  requestId: PublicId,
  fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
});
export const Store = z.object({
  name: z.string().min(1),
  currency: z.literal("INR"),
  locale: z.literal("en-IN"),
  features: z.array(z.string()),
});
export const Slug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export const VariantOption = z.object({
  id: PublicId,
  colour: z.string(),
  hex: z.string(),
  size: z.string(),
  pricePaise: Paise,
  available: z.boolean(),
});
export const ProductSummary = z.object({
  id: PublicId,
  name: z.string(),
  slug: Slug,
  fabric: z.string(),
  pricePaise: Paise,
  variants: z.array(VariantOption).min(1),
});
export const ProductDetail = ProductSummary.extend({
  fit: z.string(),
  care: z.string(),
  description: z.string(),
});
export const Products = z.object({
  items: z.array(ProductSummary),
  nextCursor: PublicId.nullable(),
});
export type Category = { name: string; slug: string; children: Category[] };
export const CategoryTree: z.ZodType<Category[]> = z.lazy(() =>
  z.array(z.object({ name: z.string(), slug: Slug, children: CategoryTree })),
);
export type ProductSummary = z.infer<typeof ProductSummary>;
export type ProductDetail = z.infer<typeof ProductDetail>;
export type VariantOption = z.infer<typeof VariantOption>;
export type ApiError = z.infer<typeof ApiError>;
export type Filters = {
  size?: string;
  q?: string;
  category?: string;
  cursor?: string;
  limit?: number;
};
