"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ProductFiltersProps {
  categories: string[];
  colors: string[];
  sizes: string[];
  materials: string[];
  totalCount: number;
}

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A–Z" },
  { value: "stock_desc", label: "Most In Stock" },
];

export function ProductFilters({
  categories,
  colors,
  sizes,
  materials,
  totalCount,
}: ProductFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [searchValue, setSearchValue] = useState(searchParams.get("q") ?? "");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const currentCategory = searchParams.get("category") ?? "all";
  const currentColor = searchParams.get("color") ?? "";
  const currentSize = searchParams.get("size") ?? "";
  const currentMaterial = searchParams.get("material") ?? "";
  const currentSort = searchParams.get("sort") ?? "featured";
  const currentInStock = searchParams.get("inStock") === "true";

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === "all") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const queryString = next.toString();
      startTransition(() => {
        router.push(queryString ? `/products?${queryString}` : "/products", {
          scroll: false,
        });
      });
    },
    [router, searchParams]
  );

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParams({ q: searchValue.trim() || null });
  }

  function handleReset() {
    setSearchValue("");
    startTransition(() => {
      router.push("/products", { scroll: false });
    });
  }

  const hasActiveFilters =
    Boolean(searchParams.get("q")) ||
    currentCategory !== "all" ||
    Boolean(currentColor) ||
    Boolean(currentSize) ||
    Boolean(currentMaterial) ||
    currentInStock;

  return (
    <div className="space-y-4">
      {/* Top toolbar: search + sort + mobile toggle */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search products, categories, or SKU..."
            className="w-full rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] py-2 pl-9 pr-20 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-accent)]"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-[var(--radius-sm)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--border-subtle)] cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="inline-flex md:hidden items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-xs font-medium"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>

          <span className="text-xs text-[var(--text-muted)] mr-1">
            {isPending ? "Updating..." : `${totalCount} ${totalCount === 1 ? "product" : "products"}`}
          </span>

          <label className="sr-only" htmlFor="catalog-sort">
            Sort products
          </label>
          <select
            id="catalog-sort"
            value={currentSort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--text-primary)] cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => updateParams({ category: null })}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
            currentCategory === "all"
              ? "bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] border-transparent"
              : "bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => updateParams({ category: cat })}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
              currentCategory === cat
                ? "bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] border-transparent"
                : "bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Variant attribute filters */}
      <div
        className={`${
          showFiltersMobile ? "flex" : "hidden md:flex"
        } flex-wrap items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3`}
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Variant Filters
        </span>

        {colors.length > 0 && (
          <select
            aria-label="Filter by color"
            value={currentColor}
            onChange={(e) => updateParams({ color: e.target.value || null })}
            className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-page)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] cursor-pointer"
          >
            <option value="">Any color</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}

        {sizes.length > 0 && (
          <select
            aria-label="Filter by size"
            value={currentSize}
            onChange={(e) => updateParams({ size: e.target.value || null })}
            className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-page)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] cursor-pointer"
          >
            <option value="">Any size</option>
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}

        {materials.length > 0 && (
          <select
            aria-label="Filter by material"
            value={currentMaterial}
            onChange={(e) => updateParams({ material: e.target.value || null })}
            className="rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-page)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] cursor-pointer"
          >
            <option value="">Any material</option>
            {materials.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        )}

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer ml-1">
          <input
            type="checkbox"
            checked={currentInStock}
            onChange={(e) =>
              updateParams({ inStock: e.target.checked ? "true" : null })
            }
            className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--brand-primary)]"
          />
          In stock only
        </label>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={handleReset} className="ml-auto">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
