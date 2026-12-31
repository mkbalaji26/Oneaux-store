"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/format";
import { summarizeProductVariants } from "@/lib/variants";
import type { ProductDTO } from "@/types/product";

interface AdminProductTableProps {
  products: ProductDTO[];
}

export function AdminProductTable({ products }: AdminProductTableProps) {
  const router = useRouter();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleDelete(product: ProductDTO) {
    const confirmed = window.confirm(
      `Remove "${product.name}" and its ${product.variants.length} variant(s)?`
    );
    if (!confirmed) return;

    setDeletingId(product.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Failed to delete product.");
        return;
      }
      setFeedback(
        data.archived
          ? `"${product.name}" was archived because it has past orders.`
          : `"${product.name}" was removed.`
      );
      router.refresh();
    } catch {
      setFeedback("Network error while removing product.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Product &amp; Variant Catalog
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Manage listings, pricing, SKUs, and per-variant inventory.
          </p>
        </div>
        <span className="text-xs text-[var(--text-muted)]">{products.length} total</span>
      </div>

      {feedback && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--brand-accent-soft)] px-5 py-2.5 text-xs text-[var(--brand-accent)]">
          {feedback}
        </div>
      )}

      {products.length === 0 ? (
        <div className="px-5 py-12 text-center text-sm text-[var(--text-muted)]">
          No products yet. Add your first product to populate the storefront.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 text-xs uppercase tracking-wide text-[var(--text-muted)]">
              <tr>
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Variants</th>
                <th className="px-4 py-3 font-medium">Price Range</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {products.map((product) => {
                const summary = summarizeProductVariants(product.variants);
                const priceText = summary.hasPriceRange
                  ? `${formatPrice(summary.minPriceCents)} – ${formatPrice(summary.maxPriceCents)}`
                  : formatPrice(summary.minPriceCents);

                return (
                  <tr
                    key={product.id}
                    className="hover:bg-[var(--surface-muted)]/40 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[var(--text-primary)] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs font-mono text-[var(--text-muted)] truncate">
                            /{product.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                      {product.category}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[var(--text-secondary)]">
                      {summary.variantCount} SKUs
                      {(summary.lowStockCount > 0 || summary.outOfStockCount > 0) && (
                        <span className="block text-[11px] text-[var(--status-low-stock-fg)]">
                          {summary.lowStockCount} low · {summary.outOfStockCount} out
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-medium whitespace-nowrap">
                      {priceText}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={summary.stockStatus}>{summary.totalStock} units</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={product.active ? "accent" : "neutral"}>
                        {product.active ? (product.featured ? "Featured" : "Active") : "Hidden"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/products/${product.slug}`}
                          target="_blank"
                          className="rounded-[var(--radius-sm)] p-2 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
                          title="View on storefront"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="rounded-[var(--radius-sm)] p-2 text-[var(--text-muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--brand-accent)]"
                          title="Edit product & variants"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          disabled={deletingId === product.id}
                          onClick={() => handleDelete(product)}
                          className="rounded-[var(--radius-sm)] p-2 text-[var(--text-muted)] hover:bg-[var(--status-out-stock-bg)] hover:text-[var(--status-out-stock-fg)] disabled:opacity-40 cursor-pointer"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
