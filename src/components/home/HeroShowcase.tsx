"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Zap } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { formatPrice } from "@/lib/format";
import { getCategoryStyle } from "@/lib/category-theme";
import { summarizeProductVariants } from "@/lib/variants";
import type { ProductDTO } from "@/types/product";

interface HeroShowcaseProps {
  products: ProductDTO[];
}

export function HeroShowcase({ products }: HeroShowcaseProps) {
  const showcaseItems = products.slice(0, 4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-cycle hero showcase every 4.2s unless hovered
  useEffect(() => {
    if (paused || showcaseItems.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % showcaseItems.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [paused, showcaseItems.length]);

  if (showcaseItems.length === 0) return null;

  const active = showcaseItems[activeIndex] ?? showcaseItems[0];
  const style = getCategoryStyle(active.category);
  const summary = summarizeProductVariants(active.variants);

  return (
    <div
      className="relative mx-auto w-full max-w-[520px] lg:max-w-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Dual counter-rotating orbital rings echoing Oneaux AI interlocking arcs */}
      <svg
        aria-hidden="true"
        viewBox="0 0 460 460"
        className="pointer-events-none absolute -top-12 -right-8 h-[420px] w-[420px] animate-slow-spin hidden sm:block opacity-35"
      >
        <path
          d="M60 230 A170 170 0 0 1 400 230"
          fill="none"
          stroke="#d4a04a"
          strokeWidth="1.8"
          strokeDasharray="10 12"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 460 460"
        className="pointer-events-none absolute -bottom-10 -left-10 h-[360px] w-[360px] animate-slow-spin-reverse hidden sm:block opacity-35"
      >
        <path
          d="M40 230 A190 190 0 0 0 420 230"
          fill="none"
          stroke="#60a5fa"
          strokeWidth="1.5"
          strokeDasharray="6 14"
        />
      </svg>

      {/* 3D Tilt vivid product stage */}
      <TiltCard maxTilt={10} className="ml-auto w-full max-w-[430px] rounded-t-[999px] rounded-b-[34px]">
        <div
          className="relative aspect-[4/4.25] w-full overflow-hidden rounded-t-[999px] rounded-b-[34px] p-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)] transition-all duration-500 animate-float-bob"
          style={{ background: style.bg }}
        >
          <Link href={`/products/${active.slug}`} className="group block h-full w-full">
            <div className="relative h-[78%] w-full">
              <Image
                key={active.id}
                src={active.imageUrl}
                alt={active.name}
                fill
                className="object-contain p-3 mix-blend-multiply transition-transform duration-500 group-hover:scale-110 animate-soft-zoom"
                priority
              />
            </div>

            <div className="mt-2 flex items-end justify-between gap-3 text-[#0d1025]">
              <div className="min-w-0">
                <p
                  className="text-[11px] font-extrabold uppercase tracking-[0.14em]"
                  style={{ color: style.accent }}
                >
                  {active.category} · {summary.variantCount} Variants
                </p>
                <p className="truncate text-lg font-extrabold leading-tight">
                  {active.name}
                </p>
              </div>
              <span className="btn-shimmer shrink-0 inline-flex items-center gap-1 rounded-full bg-[#0d1025] px-4 py-2 text-xs font-extrabold text-white tabular-nums shadow-lg">
                {formatPrice(summary.minPriceCents)}
                <ArrowRight className="h-3.5 w-3.5 text-[#ffb703]" />
              </span>
            </div>
          </Link>
        </div>
      </TiltCard>

      {/* Floating animated callout badge */}
      <div className="hidden sm:flex absolute top-14 -left-4 lg:-left-10 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#0f172a] shadow-xl animate-float-bob-alt">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#10b981]" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#10b981]" />
        </span>
        <Zap className="h-3.5 w-3.5 text-[#2563eb]" />
        <span>Live Stock Sync</span>
      </div>

      {/* Interactive product switcher thumbnails */}
      <div className="mt-6 flex items-center justify-end gap-3">
        {showcaseItems.map((item, idx) => {
          const itemStyle = getCategoryStyle(item.category);
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Preview ${item.name}`}
              className={`relative h-16 w-16 overflow-hidden rounded-2xl p-2 transition-all duration-300 cursor-pointer ${
                isCurrent
                  ? "scale-110 ring-3 ring-[#ffb703] shadow-lg"
                  : "opacity-70 hover:opacity-100 hover:-translate-y-1"
              }`}
              style={{ background: itemStyle.bg }}
            >
              <Image
                src={item.imageUrl}
                alt={item.name}
                fill
                className="object-contain p-1.5 mix-blend-multiply"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
