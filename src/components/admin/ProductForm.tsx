"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { buildVariantTitle, slugify } from "@/lib/format";
import type { ProductDTO } from "@/types/product";

interface VariantDraft {
  id?: string;
  sku: string;
  title: string;
  priceDollars: string;
  compareAtDollars: string;
  stock: string;
  color: string;
  colorHex: string;
  size: string;
  material: string;
  imageUrl: string;
  active: boolean;
}

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: ProductDTO;
}

function emptyVariant(prefix = "ONX"): VariantDraft {
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return {
    sku: `${prefix}-VAR-${rand}`,
    title: "",
    priceDollars: "49.00",
    compareAtDollars: "",
    stock: "10",
    color: "",
    colorHex: "#14181F",
    size: "",
    material: "",
    imageUrl: "",
    active: true,
  };
}

const INPUT_CLASS =
  "w-full rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand-accent)]";

const LABEL_CLASS =
  "block text-xs font-medium text-[var(--text-secondary)] mb-1";

export function ProductForm({ mode, initialProduct }: ProductFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [subtitle, setSubtitle] = useState(initialProduct?.subtitle ?? "");
  const [category, setCategory] = useState(initialProduct?.category ?? "Workspace");
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [imageUrl, setImageUrl] = useState(
    initialProduct?.imageUrl ?? "/images/products/plinth-tray.svg"
  );
  const [tagsText, setTagsText] = useState(initialProduct?.tags.join(", ") ?? "");
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [active, setActive] = useState(initialProduct?.active ?? true);

  const [variants, setVariants] = useState<VariantDraft[]>(() => {
    if (initialProduct && initialProduct.variants.length > 0) {
      return initialProduct.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        title: v.title,
        priceDollars: (v.priceCents / 100).toFixed(2),
        compareAtDollars: v.compareAtCents ? (v.compareAtCents / 100).toFixed(2) : "",
        stock: String(v.stock),
        color: v.color ?? "",
        colorHex: v.colorHex ?? "",
        size: v.size ?? "",
        material: v.material ?? "",
        imageUrl: v.imageUrl ?? "",
        active: v.active,
      }));
    }
    return [emptyVariant()];
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateVariant(index: number, patch: Partial<VariantDraft>) {
    setVariants((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function addVariantRow() {
    const prefix = slugify(name).slice(0, 3).toUpperCase() || "ONX";
    setVariants((prev) => [...prev, emptyVariant(prefix)]);
  }

  function removeVariantRow(index: number) {
    setVariants((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        subtitle: subtitle.trim() || null,
        category: category.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim(),
        gallery: [imageUrl.trim()],
        tags: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        featured,
        active,
        variants: variants.map((v) => {
          const parsedPrice = Math.round(Number(v.priceDollars) * 100);
          const parsedCompare = v.compareAtDollars.trim()
            ? Math.round(Number(v.compareAtDollars) * 100)
            : null;
          return {
            ...(v.id ? { id: v.id } : {}),
            sku: v.sku.trim(),
            title:
              v.title.trim() ||
              buildVariantTitle({
                color: v.color,
                size: v.size,
                material: v.material,
              }),
            priceCents: Number.isFinite(parsedPrice) ? parsedPrice : 0,
            compareAtCents:
              parsedCompare && Number.isFinite(parsedCompare) ? parsedCompare : null,
            stock: Math.max(0, parseInt(v.stock || "0", 10) || 0),
            color: v.color.trim() || null,
            colorHex: v.colorHex.trim() || null,
            size: v.size.trim() || null,
            material: v.material.trim() || null,
            imageUrl: v.imageUrl.trim() || null,
            active: v.active,
          };
        }),
      };

      const url =
        mode === "create"
          ? "/api/products"
          : `/api/products/${initialProduct?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstFieldError = data.details
          ? Object.entries(data.details)
              .map(([k, msgs]) => `${k}: ${(msgs as string[]).join(", ")}`)
              .join(" · ")
          : null;
        setError(firstFieldError || data.error || "Could not save product.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>

        <Button type="submit" disabled={submitting}>
          <Save className="h-4 w-4" />
          {submitting
            ? "Saving..."
            : mode === "create"
            ? "Create Product"
            : "Save Changes"}
        </Button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--status-out-stock-border)] bg-[var(--status-out-stock-bg)] p-4 text-sm text-[var(--status-out-stock-fg)]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Core product metadata */}
      <section className="card-surface p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold">Product Details</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Base listing information displayed across the catalog and product page.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={LABEL_CLASS} htmlFor="prod-name">
              Product Name *
            </label>
            <input
              id="prod-name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (mode === "create" && !slug) {
                  // Leave slug auto-generated cleanly on submit
                }
              }}
              placeholder="e.g., Meridian Desk Lamp"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS} htmlFor="prod-slug">
              URL Slug (auto-generated if blank)
            </label>
            <input
              id="prod-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder={slugify(name) || "meridian-desk-lamp"}
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS} htmlFor="prod-subtitle">
              Subtitle
            </label>
            <input
              id="prod-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Short one-line value proposition"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS} htmlFor="prod-category">
              Category *
            </label>
            <input
              id="prod-category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Lighting, Bags, Apparel, Tech"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS} htmlFor="prod-image">
              Primary Image Path or URL *
            </label>
            <input
              id="prod-image"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="/images/products/meridian-lamp.svg"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS} htmlFor="prod-tags">
              Tags (comma-separated)
            </label>
            <input
              id="prod-tags"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="minimal, workspace, bestseller"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div>
          <label className={LABEL_CLASS} htmlFor="prod-desc">
            Description *
          </label>
          <textarea
            id="prod-desc"
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe materials, dimensions, and why customers will love it..."
            className={INPUT_CLASS}
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-1">
          <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--brand-primary)]"
            />
            Visible on storefront
          </label>

          <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--brand-primary)]"
            />
            Feature on homepage
          </label>
        </div>
      </section>

      {/* Dynamic variant builder */}
      <section className="card-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              Variants ({variants.length})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Model size, color, material, unique SKU, price, and stock per variant.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={addVariantRow}>
            <Plus className="h-4 w-4" />
            Add Variant
          </Button>
        </div>

        <div className="space-y-4">
          {variants.map((variant, idx) => (
            <div
              key={variant.id ?? `draft-${idx}`}
              className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-page)] p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                  Variant #{idx + 1}{" "}
                  {(variant.color || variant.size || variant.material) &&
                    `— ${buildVariantTitle(variant)}`}
                </span>

                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={variant.active}
                      onChange={(e) =>
                        updateVariant(idx, { active: e.target.checked })
                      }
                      className="h-3.5 w-3.5 accent-[var(--brand-primary)]"
                    />
                    Active
                  </label>
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariantRow(idx)}
                      className="inline-flex items-center gap-1 text-xs text-[var(--status-out-stock-fg)] hover:underline cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className={LABEL_CLASS}>SKU *</label>
                  <input
                    required
                    value={variant.sku}
                    onChange={(e) => updateVariant(idx, { sku: e.target.value })}
                    placeholder="ONX-ITEM-BLK-M"
                    className={`${INPUT_CLASS} font-mono text-xs`}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Price (USD) *</label>
                  <input
                    required
                    type="number"
                    min="0.50"
                    step="0.01"
                    value={variant.priceDollars}
                    onChange={(e) =>
                      updateVariant(idx, { priceDollars: e.target.value })
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Compare-at Price (optional)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={variant.compareAtDollars}
                    onChange={(e) =>
                      updateVariant(idx, { compareAtDollars: e.target.value })
                    }
                    placeholder="Sale strikethrough"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Stock Qty *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={variant.stock}
                    onChange={(e) => updateVariant(idx, { stock: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Color</label>
                  <input
                    value={variant.color}
                    onChange={(e) => updateVariant(idx, { color: e.target.value })}
                    placeholder="Matte Black"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Color Hex</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={/^#([0-9a-fA-F]{6})$/.test(variant.colorHex) ? variant.colorHex : "#14181f"}
                      onChange={(e) => updateVariant(idx, { colorHex: e.target.value })}
                      className="h-[38px] w-11 shrink-0 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-white p-0.5 cursor-pointer"
                    />
                    <input
                      value={variant.colorHex}
                      onChange={(e) => updateVariant(idx, { colorHex: e.target.value })}
                      placeholder="#14181F"
                      className={`${INPUT_CLASS} font-mono text-xs`}
                    />
                  </div>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Size</label>
                  <input
                    value={variant.size}
                    onChange={(e) => updateVariant(idx, { size: e.target.value })}
                    placeholder="S, M, L, 20L..."
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Material</label>
                  <input
                    value={variant.material}
                    onChange={(e) => updateVariant(idx, { material: e.target.value })}
                    placeholder="Aluminum, Wool..."
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
