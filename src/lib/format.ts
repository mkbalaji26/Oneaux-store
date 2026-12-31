import { BRAND_CONFIG } from "./brand";
import type { StockStatus } from "@/types/product";

export function formatPrice(
  cents: number,
  currency: string = BRAND_CONFIG.currency
): string {
  return new Intl.NumberFormat(BRAND_CONFIG.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) return "out_of_stock";
  if (stock <= BRAND_CONFIG.lowStockThreshold) return "low_stock";
  return "in_stock";
}

export function getStockLabel(stock: number): string {
  const status = getStockStatus(stock);
  if (status === "out_of_stock") return "Out of stock";
  if (status === "low_stock") return `Low stock · ${stock} left`;
  return `In stock · ${stock} available`;
}

export function buildVariantTitle(attrs: {
  color?: string | null;
  size?: string | null;
  material?: string | null;
}): string {
  const parts = [attrs.color, attrs.size, attrs.material]
    .map((v) => v?.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(" / ") : "Standard";
}

export function safeJsonArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      : [];
  } catch {
    return [];
  }
}

export function discountPercent(priceCents: number, compareAtCents: number | null): number | null {
  if (!compareAtCents || compareAtCents <= priceCents) return null;
  return Math.round(((compareAtCents - priceCents) / compareAtCents) * 100);
}
