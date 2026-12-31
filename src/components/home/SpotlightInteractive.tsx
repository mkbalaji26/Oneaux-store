"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { discountPercent, formatPrice, getStockStatus } from "@/lib/format";
import type { ProductDTO } from "@/types/product";

interface SpotlightInteractiveProps {
  product: ProductDTO;
}

export function SpotlightInteractive({ product }: SpotlightInteractiveProps) {
  const defaultIdx = Math.max(
    0,
    product.variants.findIndex((v) => v.stock > 0)
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);

  const activeVariant = product.variants[selectedIdx] ?? product.variants[0];
  const activeStatus = activeVariant
    ? getStockStatus(activeVariant.stock)
    : "out_of_stock";
  const salePct = activeVariant
    ? discountPercent(activeVariant.priceCents, activeVariant.compareAtCents)
    : null;

  return (
    <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 items-center">
      <div className="lg:col-span-5 relative">
        <TiltCard maxTilt={10} className="mx-auto max-w-md rounded-t-[999px] rounded-b-[32px]">
          <div className="relative aspect-[4/4.3] rounded-t-[999px] rounded-b-[32px] bg-[#f1f5f9] p-10 overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.35)] animate-float-bob">
            <Image
              key={activeVariant?.id ?? product.id}
              src={activeVariant?.imageUrl || product.imageUrl}
              alt={product.name}
              fill
              className="object-contain p-8 mix-blend-multiply transition-transform duration-500 hover:scale-110 animate-soft-zoom"
            />

            {activeVariant && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 inline-flex items-center gap-2 rounded-full bg-[#0d1025] px-5 py-2.5 text-xs font-bold text-white shadow-xl whitespace-nowrap">
                {activeVariant.colorHex && (
                  <span
                    className="h-3.5 w-3.5 rounded-full ring-2 ring-white/60"
                    style={{ backgroundColor: activeVariant.colorHex }}
                  />
                )}
                <span>{activeVariant.color || activeVariant.title}</span>
                <span className="text-[#ffb703] tabular-nums">
                  {formatPrice(activeVariant.priceCents)}
                </span>
              </div>
            )}
          </div>
        </TiltCard>
      </div>

      <div className="lg:col-span-7 space-y-6">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#ffb703] backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-[#ffb703] animate-ping" />
          Interactive Spotlight · {product.category}
        </p>

        <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
          {product.name}
        </h2>

        <p className="max-w-xl text-base leading-relaxed text-white/85">
          {product.description}
        </p>

        <div className="pt-2 space-y-2.5">
          {product.variants.map((v, idx) => {
            const isSelected = idx === selectedIdx;
            const status = getStockStatus(v.stock);
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-4 text-left text-sm transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "bg-white text-[#0d1025] shadow-xl scale-[1.02]"
                    : "bg-white/10 hover:bg-white/20 text-white backdrop-blur-sm"
                }`}
              >
                <span className="inline-flex items-center gap-3 font-bold">
                  {v.colorHex && (
                    <span
                      className={`h-4 w-4 rounded-full ring-2 ${
                        isSelected ? "ring-[#0d1025]/25" : "ring-white/50"
                      }`}
                      style={{ backgroundColor: v.colorHex }}
                    />
                  )}
                  <span>{v.title}</span>
                  {isSelected && <Check className="h-4 w-4 text-[#00b87c]" />}
                </span>

                <div className="flex items-center gap-5 tabular-nums">
                  <span
                    className={`font-mono text-[11px] hidden sm:inline ${
                      isSelected ? "text-[#434a6b]" : "text-white/60"
                    }`}
                  >
                    {v.sku}
                  </span>
                  <span className="font-extrabold">{formatPrice(v.priceCents)}</span>
                  <span
                    className={`text-xs font-extrabold min-w-[74px] text-right ${
                      status === "out_of_stock"
                        ? isSelected
                          ? "text-[#be123c]"
                          : "text-[#fda4af]"
                        : status === "low_stock"
                        ? isSelected
                          ? "text-[#b45309]"
                          : "text-[#fcd34d]"
                        : isSelected
                        ? "text-[#047857]"
                        : "text-[#6ee7b7]"
                    }`}
                  >
                    {v.stock > 0 ? `${v.stock} left` : "Sold out"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-4 flex flex-wrap items-center gap-5">
          <Link href={`/products/${product.slug}`}>
            <button
              type="button"
              className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold text-[#0f172a] shadow-xl transition-all hover:bg-[#eff6ff] hover:scale-105 cursor-pointer"
            >
              {activeStatus === "out_of_stock"
                ? "Explore Other Variants"
                : "Buy Selected Variant"}
              <ArrowRight className="h-4 w-4 text-[#2563eb]" />
            </button>
          </Link>
          {salePct && (
            <span className="rounded-full bg-[#2563eb] px-4 py-1.5 text-xs font-bold text-white shadow-md">
              SAVE {salePct}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
