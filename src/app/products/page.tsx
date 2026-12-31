import { Suspense } from "react";
import Link from "next/link";
import { getFilterOptions, listProducts } from "@/lib/products";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductFilters } from "@/components/products/ProductFilters";
import { Button } from "@/components/ui/Button";
import type { ProductSortOption } from "@/types/product";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Catalog",
  description: "Filter and sort products by category, color, size, material, and availability.",
};

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    color?: string;
    size?: string;
    material?: string;
    inStock?: string;
    sort?: ProductSortOption;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = await searchParams;

  const [products, filters] = await Promise.all([
    listProducts({
      query: sp.q,
      category: sp.category,
      color: sp.color,
      size: sp.size,
      material: sp.material,
      inStockOnly: sp.inStock === "true",
      sort: sp.sort ?? "featured",
    }),
    getFilterOptions(),
  ]);

  return (
    <div className="container-shell py-10 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Product Catalog
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Explore dynamic listings sourced from Prisma. Filter by category or variant
          attributes including color, size, material, and stock status.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-28 animate-pulse rounded-[var(--radius-lg)] bg-[var(--surface-muted)]" />
        }
      >
        <ProductFilters
          categories={filters.categories}
          colors={filters.colors}
          sizes={filters.sizes}
          materials={filters.materials}
          totalCount={products.length}
        />
      </Suspense>

      {products.length === 0 ? (
        <div className="card-surface px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            No matching products found
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Try clearing one or more filters or broadening your search term.
          </p>
          <Link href="/products" className="mt-5 inline-block">
            <Button variant="secondary">Clear all filters</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
