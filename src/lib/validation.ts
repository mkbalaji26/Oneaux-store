import { z } from "zod";

const optionalTrimmed = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null));

const optionalUrlOrPath = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (val && val.length > 0 ? val : null))
  .refine(
    (val) =>
      val === null ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "Must be a relative path (/...) or valid http(s) URL"
  );

export const variantInputSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(2, "SKU must be at least 2 characters").max(64),
  title: z.string().trim().max(120).optional().default(""),
  priceCents: z.number().int().min(50, "Price must be at least $0.50").max(100_000_000),
  compareAtCents: z.number().int().min(0).max(100_000_000).optional().nullable(),
  stock: z.number().int().min(0, "Stock cannot be negative").max(1_000_000),
  size: optionalTrimmed,
  color: optionalTrimmed,
  colorHex: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((val) => (val && val.length > 0 ? val : null))
    .refine(
      (val) => val === null || /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val),
      "Color hex must look like #14181F"
    ),
  material: optionalTrimmed,
  imageUrl: optionalUrlOrPath,
  active: z.boolean().optional().default(true),
});

export const productInputSchema = z.object({
  name: z.string().trim().min(2, "Product name is required").max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens")
    .optional()
    .or(z.literal("")),
  subtitle: optionalTrimmed,
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(4000),
  category: z.string().trim().min(2, "Category is required").max(60),
  imageUrl: z
    .string()
    .trim()
    .min(1, "Primary image path or URL is required")
    .refine(
      (val) => val.startsWith("/") || val.startsWith("https://") || val.startsWith("http://"),
      "Must be a relative path (/...) or valid http(s) URL"
    ),
  gallery: z.array(z.string().trim()).optional().default([]),
  tags: z.array(z.string().trim()).optional().default([]),
  featured: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  variants: z
    .array(variantInputSchema)
    .min(1, "Add at least one variant")
    .refine(
      (variants) => {
        const skus = variants.map((v) => v.sku.toLowerCase());
        return new Set(skus).size === skus.length;
      },
      { message: "Each variant must have a unique SKU" }
    ),
});

export const checkoutInputSchema = z.object({
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Add at least one item to checkout")
    .max(25),
});

export type VariantInput = z.infer<typeof variantInputSchema>;
export type ProductInput = z.infer<typeof productInputSchema>;
export type CheckoutInput = z.infer<typeof checkoutInputSchema>;
