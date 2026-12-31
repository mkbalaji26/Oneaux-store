"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Check, Lock, Minus, Plus, ShoppingBag } from "lucide-react";
import type { ProductDTO, VariantOptionKey, VariantSelection } from "@/types/product";
import {
  findMatchingVariant,
  getDefaultVariant,
  getOptionValueState,
  getVariantAxes,
  selectionFromVariant,
} from "@/lib/variants";
import { discountPercent, formatPrice, getStockLabel, getStockStatus } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useCart } from "@/components/cart/CartProvider";
import { ProductImageGallery } from "./ProductImageGallery";

interface VariantSelectorProps {
  product: ProductDTO;
}

export function VariantSelector({ product }: VariantSelectorProps) {
  const { addItem } = useCart();

  const axes = useMemo(() => getVariantAxes(product.variants), [product.variants]);
  const initialVariant = useMemo(
    () => getDefaultVariant(product.variants),
    [product.variants]
  );

  const [selection, setSelection] = useState<VariantSelection>(() =>
    selectionFromVariant(initialVariant)
  );
  const [quantity, setQuantity] = useState(1);
  const [buyingNow, setBuyingNow] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const activeVariant = useMemo(() => {
    if (axes.length === 0) return initialVariant;
    return findMatchingVariant(product.variants, axes, selection);
  }, [axes, initialVariant, product.variants, selection]);

  const galleryImages = useMemo(() => {
    const imgs = [product.imageUrl, ...product.gallery];
    return Array.from(new Set(imgs.filter(Boolean)));
  }, [product.gallery, product.imageUrl]);

  function handleSelectOption(axisKey: VariantOptionKey, value: string) {
    setCheckoutError(null);
    const nextSelection: VariantSelection = { ...selection, [axisKey]: value };
    const exactMatch = findMatchingVariant(product.variants, axes, nextSelection);

    if (exactMatch) {
      setSelection(nextSelection);
      setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, exactMatch.stock))));
      return;
    }

    // If the exact combination doesn't exist, jump smoothly to the nearest valid variant with this value
    const fallback =
      product.variants.find(
        (v) => v.active && (v[axisKey]?.trim() ?? "") === value && v.stock > 0
      ) ??
      product.variants.find((v) => v.active && (v[axisKey]?.trim() ?? "") === value);

    if (fallback) {
      setSelection(selectionFromVariant(fallback));
      setQuantity((q) => Math.max(1, Math.min(q, Math.max(1, fallback.stock))));
    } else {
      setSelection(nextSelection);
    }
  }

  function handleAddToBag() {
    if (!activeVariant || activeVariant.stock <= 0) return;
    addItem(
      {
        variantId: activeVariant.id,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        variantTitle: activeVariant.title,
        sku: activeVariant.sku,
        unitPriceCents: activeVariant.priceCents,
        imageUrl: activeVariant.imageUrl || product.imageUrl,
        maxStock: activeVariant.stock,
      },
      quantity
    );
  }

  async function handleBuyNow() {
    if (!activeVariant || activeVariant.stock <= 0) return;
    setCheckoutError(null);
    setBuyingNow(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ variantId: activeVariant.id, quantity }],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(data.error || "Unable to start checkout.");
        return;
      }
      if (data.url) {
        window.location.href = data.url;
      }
    } catch {
      setCheckoutError("Network error while reaching the checkout service.");
    } finally {
      setBuyingNow(false);
    }
  }

  const stockStatus = activeVariant ? getStockStatus(activeVariant.stock) : "out_of_stock";
  const salePct = activeVariant
    ? discountPercent(activeVariant.priceCents, activeVariant.compareAtCents)
    : null;
  const canPurchase = Boolean(activeVariant && activeVariant.stock > 0);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Gallery column */}
      <div className="lg:col-span-7">
        <ProductImageGallery
          images={galleryImages}
          alt={product.name}
          activeImage={activeVariant?.imageUrl}
        />
      </div>

      {/* Purchase & Variant Analysis column */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{product.category}</Badge>
          {product.featured && <Badge tone="accent">Featured</Badge>}
          {salePct && <Badge tone="sale">Save {salePct}%</Badge>}
        </div>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          {product.name}
        </h1>

        {product.subtitle && (
          <p className="mt-1.5 text-base text-[var(--text-secondary)]">{product.subtitle}</p>
        )}

        {/* Dynamic price + stock for selected variant */}
        <div className="mt-5 flex flex-wrap items-baseline gap-3">
          {activeVariant ? (
            <>
              <span className="text-3xl font-bold text-[var(--text-primary)]">
                {formatPrice(activeVariant.priceCents)}
              </span>
              {activeVariant.compareAtCents &&
                activeVariant.compareAtCents > activeVariant.priceCents && (
                  <span className="text-base text-[var(--text-muted)] line-through">
                    {formatPrice(activeVariant.compareAtCents)}
                  </span>
                )}
            </>
          ) : (
            <span className="text-lg font-medium text-[var(--text-muted)]">
              Combination unavailable
            </span>
          )}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          {activeVariant ? (
            <>
              <Badge tone={stockStatus}>{getStockLabel(activeVariant.stock)}</Badge>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                SKU: {activeVariant.sku}
              </span>
            </>
          ) : (
            <Badge tone="out_of_stock">Unavailable combination</Badge>
          )}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          {product.description}
        </p>

        {/* Interactive variant option selectors */}
        {axes.length > 0 && (
          <div className="mt-7 space-y-5 border-t border-[var(--border-subtle)] pt-6">
            {axes.map((axis) => (
              <div key={axis.key}>
                <div className="mb-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wide text-[var(--text-primary)]">
                    {axis.label}
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {selection[axis.key] ?? "Select"}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {axis.values.map((option) => {
                    const isSelected = selection[axis.key] === option.value;
                    const state = getOptionValueState(
                      product.variants,
                      axes,
                      selection,
                      axis.key,
                      option.value
                    );

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleSelectOption(axis.key, option.value)}
                        className={`relative inline-flex items-center gap-2 rounded-[var(--radius-md)] border px-3.5 py-2 text-sm font-medium transition-all cursor-pointer ${
                          isSelected
                            ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-primary-fg)] shadow-xs"
                            : state.inStock
                            ? "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
                            : "border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)]/60 text-[var(--text-muted)]"
                        }`}
                      >
                        {axis.key === "color" && option.colorHex && (
                          <span
                            className={`h-4 w-4 rounded-full border ${
                              isSelected ? "border-white/50" : "border-black/15"
                            }`}
                            style={{ backgroundColor: option.colorHex }}
                          />
                        )}
                        <span className={!state.inStock && !isSelected ? "line-through" : ""}>
                          {option.value}
                        </span>
                        {isSelected && <Check className="h-3.5 w-3.5 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quantity + Actions */}
        <div className="mt-7 space-y-3 border-t border-[var(--border-subtle)] pt-6">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-11 items-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
              <button
                type="button"
                disabled={!canPurchase || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-9 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                disabled={!canPurchase || (activeVariant ? quantity >= activeVariant.stock : true)}
                onClick={() =>
                  setQuantity((q) =>
                    Math.min(activeVariant?.stock ?? 1, q + 1)
                  )
                }
                className="px-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              className="flex-1 h-11"
              disabled={!canPurchase}
              onClick={handleAddToBag}
            >
              <ShoppingBag className="h-4 w-4" />
              {canPurchase ? "Add to Bag" : "Out of Stock"}
            </Button>
          </div>

          <Button
            variant="outline"
            size="lg"
            className="w-full h-11"
            disabled={!canPurchase || buyingNow}
            onClick={handleBuyNow}
          >
            <Lock className="h-4 w-4" />
            {buyingNow ? "Starting Stripe Checkout..." : "Buy Now with Stripe"}
          </Button>

          {checkoutError && (
            <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--status-low-stock-border)] bg-[var(--status-low-stock-bg)] p-3 text-xs text-[var(--status-low-stock-fg)]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{checkoutError}</span>
            </div>
          )}
        </div>

        {/* All variants comparison matrix */}
        {product.variants.length > 1 && (
          <div className="mt-8 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--surface-card)] overflow-hidden">
            <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 px-4 py-2.5">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Variant Matrix ({product.variants.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                  <tr>
                    <th className="px-4 py-2 font-medium">Variant</th>
                    <th className="px-3 py-2 font-medium">SKU</th>
                    <th className="px-3 py-2 font-medium text-right">Price</th>
                    <th className="px-4 py-2 font-medium text-right">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {product.variants.map((v) => {
                    const isCurrent = activeVariant?.id === v.id;
                    const vStatus = getStockStatus(v.stock);
                    return (
                      <tr
                        key={v.id}
                        onClick={() => {
                          setSelection(selectionFromVariant(v));
                          setQuantity(1);
                          setCheckoutError(null);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isCurrent
                            ? "bg-[var(--brand-accent-soft)]/60"
                            : "hover:bg-[var(--surface-muted)]/60"
                        }`}
                      >
                        <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                          {v.title}
                        </td>
                        <td className="px-3 py-2.5 font-mono text-[var(--text-muted)]">
                          {v.sku}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold">
                          {formatPrice(v.priceCents)}
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <span
                            className={
                              vStatus === "out_of_stock"
                                ? "text-[var(--status-out-stock-fg)] font-medium"
                                : vStatus === "low_stock"
                                ? "text-[var(--status-low-stock-fg)] font-medium"
                                : "text-[var(--status-in-stock-fg)] font-medium"
                            }
                          >
                            {v.stock > 0 ? v.stock : "Out"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
