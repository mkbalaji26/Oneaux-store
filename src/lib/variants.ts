import type {
  ProductVariantDTO,
  VariantOptionAxis,
  VariantOptionKey,
  VariantSelection,
} from "@/types/product";
import { getStockStatus } from "./format";

const AXIS_META: { key: VariantOptionKey; label: string }[] = [
  { key: "color", label: "Color" },
  { key: "size", label: "Size" },
  { key: "material", label: "Material" },
];

/**
 * Extract the ordered list of option axes actually present on a product's variants.
 * E.g. if a product only varies by Color and Size, Material is omitted automatically.
 */
export function getVariantAxes(variants: ProductVariantDTO[]): VariantOptionAxis[] {
  const activeVariants = variants.filter((v) => v.active);
  const pool = activeVariants.length > 0 ? activeVariants : variants;

  const axes: VariantOptionAxis[] = [];

  for (const meta of AXIS_META) {
    const seen = new Map<string, string | null>();
    for (const variant of pool) {
      const value = variant[meta.key]?.trim();
      if (!value) continue;
      if (!seen.has(value)) {
        seen.set(value, meta.key === "color" ? variant.colorHex : null);
      }
    }
    if (seen.size > 0) {
      axes.push({
        key: meta.key,
        label: meta.label,
        values: Array.from(seen.entries()).map(([value, colorHex]) => ({
          value,
          ...(meta.key === "color" ? { colorHex } : {}),
        })),
      });
    }
  }

  return axes;
}

/**
 * Pick the best default variant on page load:
 * prefer first active in-stock variant, else first active, else first overall.
 */
export function getDefaultVariant(variants: ProductVariantDTO[]): ProductVariantDTO | null {
  if (variants.length === 0) return null;
  return (
    variants.find((v) => v.active && v.stock > 0) ??
    variants.find((v) => v.active) ??
    variants[0]
  );
}

/** Build a selection map from a specific variant. */
export function selectionFromVariant(variant: ProductVariantDTO | null): VariantSelection {
  if (!variant) return {};
  return {
    color: variant.color,
    size: variant.size,
    material: variant.material,
  };
}

/** Find the exact active variant matching all present axes in `selection`. */
export function findMatchingVariant(
  variants: ProductVariantDTO[],
  axes: VariantOptionAxis[],
  selection: VariantSelection
): ProductVariantDTO | null {
  const activeVariants = variants.filter((v) => v.active);
  return (
    activeVariants.find((variant) =>
      axes.every((axis) => {
        const chosen = selection[axis.key];
        if (!chosen) return false;
        return (variant[axis.key]?.trim() ?? "") === chosen;
      })
    ) ?? null
  );
}

/**
 * Evaluate whether a candidate option value exists in combination with the
 * current selections on the other axes, and whether any matching combo has stock.
 */
export function getOptionValueState(
  variants: ProductVariantDTO[],
  axes: VariantOptionAxis[],
  selection: VariantSelection,
  axisKey: VariantOptionKey,
  value: string
): { exists: boolean; inStock: boolean; matchedVariant: ProductVariantDTO | null } {
  const activeVariants = variants.filter((v) => v.active);
  const candidates = activeVariants.filter((variant) => {
    if ((variant[axisKey]?.trim() ?? "") !== value) return false;
    return axes.every((axis) => {
      if (axis.key === axisKey) return true;
      const chosen = selection[axis.key];
      if (!chosen) return true;
      return (variant[axis.key]?.trim() ?? "") === chosen;
    });
  });

  if (candidates.length === 0) {
    // Check if the value exists at all on another combination
    const existsAnywhere = activeVariants.some(
      (variant) => (variant[axisKey]?.trim() ?? "") === value
    );
    return {
      exists: existsAnywhere,
      inStock: false,
      matchedVariant: null,
    };
  }

  return {
    exists: true,
    inStock: candidates.some((v) => v.stock > 0),
    matchedVariant: candidates[0],
  };
}

/**
 * Compute price range & stock roll-up across a product's active variants
 * for catalog cards and admin tables.
 */
export function summarizeProductVariants(variants: ProductVariantDTO[]) {
  const active = variants.filter((v) => v.active);
  const pool = active.length > 0 ? active : variants;

  if (pool.length === 0) {
    return {
      minPriceCents: 0,
      maxPriceCents: 0,
      hasPriceRange: false,
      totalStock: 0,
      variantCount: 0,
      inStockCount: 0,
      lowStockCount: 0,
      outOfStockCount: 0,
      stockStatus: "out_of_stock" as const,
      hasSale: false,
    };
  }

  const prices = pool.map((v) => v.priceCents);
  const minPriceCents = Math.min(...prices);
  const maxPriceCents = Math.max(...prices);
  const totalStock = pool.reduce((sum, v) => sum + v.stock, 0);

  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  let hasSale = false;

  for (const v of pool) {
    const status = getStockStatus(v.stock);
    if (status === "in_stock") inStockCount++;
    else if (status === "low_stock") lowStockCount++;
    else outOfStockCount++;

    if (v.compareAtCents && v.compareAtCents > v.priceCents) {
      hasSale = true;
    }
  }

  return {
    minPriceCents,
    maxPriceCents,
    hasPriceRange: minPriceCents !== maxPriceCents,
    totalStock,
    variantCount: pool.length,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    stockStatus: getStockStatus(totalStock),
    hasSale,
  };
}
