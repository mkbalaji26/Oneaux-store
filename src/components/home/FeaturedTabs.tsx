"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import type { ProductDTO } from "@/types/product";

interface FeaturedTabsProps {
  products: ProductDTO[];
  categories: string[];
}

export function FeaturedTabs({ products, categories }: FeaturedTabsProps) {
  const [selected, setSelected] = useState<string>("All");
  const tabs = useMemo(() => ["All", ...categories.slice(0, 5)], [categories]);

  const visibleProducts = useMemo(() => {
    const filtered =
      selected === "All"
        ? products
        : products.filter((p) => p.category === selected);
    return filtered.slice(0, 4);
  }, [products, selected]);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">Interactive Filter</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#142235] sm:text-4xl">
            Curated Collection
          </h2>
        </div>

        <Link
          href="/products"
          className="link-underline text-sm font-semibold text-[#142235] hover:text-[#c85a32]"
        >
          View all {products.length}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Interactive animated category filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((tab) => {
          const active = tab === selected;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSelected(tab)}
              className={`shrink-0 rounded-full px-5 py-2 text-xs font-bold transition-all duration-300 cursor-pointer ${
                active
                  ? "bg-[#142235] text-white shadow-xs"
                  : "bg-[#f2efe9] text-[#4f5561] hover:bg-[#e7e1d6] hover:text-[#142235]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 animate-fade-up"
      >
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
