import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getProductBySlug, listProducts } from "@/lib/products";
import { VariantSelector } from "@/components/products/VariantSelector";
import { ProductCard } from "@/components/products/ProductCard";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.name,
    description: product.subtitle || product.description.slice(0, 155),
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const relatedCandidates = await listProducts({
    category: product.category,
    sort: "featured",
  });
  const related = relatedCandidates.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="container-shell py-8 space-y-16">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]"
      >
        <Link href="/" className="hover:text-[var(--text-primary)]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-[var(--text-primary)]">
          Catalog
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-[var(--text-primary)]"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[var(--text-primary)]">{product.name}</span>
      </nav>

      {/* Main Variant Selector & Product View */}
      <VariantSelector product={product} />

      {/* Related products */}
      {related.length > 0 && (
        <section className="space-y-5 border-t border-[var(--border-subtle)] pt-12">
          <h2 className="text-xl font-bold tracking-tight">More in {product.category}</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
