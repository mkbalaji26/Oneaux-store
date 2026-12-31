import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { TiltCard } from "@/components/ui/TiltCard";
import { formatPrice, discountPercent } from "@/lib/format";
import { summarizeProductVariants } from "@/lib/variants";
import { getCategoryStyle } from "@/lib/category-theme";
import type { ProductDTO } from "@/types/product";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const summary = summarizeProductVariants(product.variants);
  const catStyle = getCategoryStyle(product.category);

  const colorSwatches = Array.from(
    new Map(
      product.variants
        .filter((v) => v.active && v.colorHex)
        .map((v) => [v.color ?? v.colorHex!, v.colorHex!])
    ).entries()
  ).slice(0, 5);

  const maxDiscount = product.variants.reduce((best, v) => {
    const pct = discountPercent(v.priceCents, v.compareAtCents);
    return pct && pct > best ? pct : best;
  }, 0);

  const priceDisplay = summary.hasPriceRange
    ? `${formatPrice(summary.minPriceCents)} – ${formatPrice(summary.maxPriceCents)}`
    : formatPrice(summary.minPriceCents);

  return (
    <Link href={`/products/${product.slug}`} className="group flex flex-col">
      <TiltCard maxTilt={8} className="rounded-[26px]">
        <div
          className="relative aspect-[4/4.2] overflow-hidden rounded-[26px] p-6 transition-shadow duration-300 group-hover:shadow-[var(--shadow-md)]"
          style={{ background: catStyle.bg }}
        >
          <div className="relative h-full w-full">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-contain mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-2"
            />
          </div>

          <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
            {maxDiscount > 0 && <Badge tone="sale">Save {maxDiscount}%</Badge>}
            {summary.stockStatus === "out_of_stock" && (
              <Badge tone="out_of_stock">Sold out</Badge>
            )}
            {summary.stockStatus === "low_stock" && (
              <Badge tone="low_stock">Low stock</Badge>
            )}
          </div>

          <span className="btn-shimmer absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] px-4 py-2 text-[11px] font-bold text-white shadow-lg whitespace-nowrap">
            Pick Variant
            <ArrowRight className="h-3.5 w-3.5 text-[#60a5fa]" />
          </span>
        </div>
      </TiltCard>

      <div className="flex flex-1 flex-col pt-4 px-1">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-extrabold uppercase tracking-[0.14em]"
            style={{ color: catStyle.accent }}
          >
            {product.category}
          </span>
          {colorSwatches.length > 0 && (
            <div className="flex items-center gap-1.5" aria-label="Available colors">
              {colorSwatches.map(([label, hex]) => (
                <span
                  key={label}
                  title={label}
                  className="h-3.5 w-3.5 rounded-full ring-2 ring-white shadow-sm transition-transform hover:scale-125"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <h3 className="text-base font-extrabold text-[#0f172a] transition-colors group-hover:text-[#2563eb]">
            {product.name}
          </h3>
          <span className="shrink-0 text-sm font-extrabold tabular-nums text-[#0f172a]">
            {priceDisplay}
          </span>
        </div>

        {product.subtitle && (
          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-muted)]">
            {product.subtitle} · {summary.variantCount} SKUs
          </p>
        )}
      </div>
    </Link>
  );
}
