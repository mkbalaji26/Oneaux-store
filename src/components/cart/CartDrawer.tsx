"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, AlertCircle, Lock } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";

export function CartDrawer() {
  const { items, subtotalCents, isOpen, closeCart, updateQuantity, removeItem } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleCheckout() {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start checkout.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setError("Network error while contacting checkout service.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close bag"
        onClick={closeCart}
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
      />

      {/* Drawer */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--surface-card)] shadow-[var(--shadow-md)]">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[var(--text-primary)]" />
            <h2 className="text-base font-semibold">Your Bag</h2>
            <span className="text-xs text-[var(--text-muted)]">
              ({items.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
            aria-label="Close bag drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--text-muted)]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Your bag is empty</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Browse the catalog and pick a variant to get started.
              </p>
              <Link href="/products" onClick={closeCart} className="mt-5">
                <Button variant="secondary" size="sm">
                  Explore catalog
                </Button>
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-4 py-4">
                  <Link
                    href={`/products/${item.productSlug}`}
                    onClick={closeCart}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-muted)]"
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={closeCart}
                          className="truncate text-sm font-medium text-[var(--text-primary)] hover:underline block"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {item.variantTitle}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">SKU: {item.sku}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        className="p-1 text-[var(--text-muted)] hover:text-[var(--status-out-stock-fg)]"
                        aria-label={`Remove ${item.productName}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-subtle)]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                          className="px-2 py-1 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="px-2 py-1 text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold">
                        {formatPrice(item.unitPriceCents * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-page)] px-6 py-5 space-y-3">
            {error && (
              <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-low-stock-border)] bg-[var(--status-low-stock-bg)] p-3 text-xs text-[var(--status-low-stock-fg)]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--text-secondary)]">Subtotal</span>
              <span className="text-base font-semibold">{formatPrice(subtotalCents)}</span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Shipping and taxes are calculated securely at Stripe Checkout.
            </p>
            <Button
              size="lg"
              className="w-full"
              disabled={submitting}
              onClick={handleCheckout}
            >
              <Lock className="h-4 w-4" />
              {submitting ? "Redirecting to Stripe..." : "Proceed to Checkout"}
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
