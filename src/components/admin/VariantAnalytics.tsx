import Link from "next/link";
import { AlertTriangle, Boxes, Layers, Package } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { VariantAnalyticsSummary } from "@/types/product";

interface VariantAnalyticsProps {
  analytics: VariantAnalyticsSummary;
}

export function VariantAnalytics({ analytics }: VariantAnalyticsProps) {
  const stats = [
    {
      label: "Total Products",
      value: String(analytics.totalProducts),
      sub: `${analytics.activeProducts} active in catalog`,
      icon: Package,
    },
    {
      label: "Modeled Variants",
      value: String(analytics.totalVariants),
      sub: `${analytics.inStockVariants} healthy · ${analytics.lowStockVariants} low · ${analytics.outOfStockVariants} out`,
      icon: Layers,
    },
    {
      label: "Units in Stock",
      value: analytics.totalUnitsInStock.toLocaleString(),
      sub: `${analytics.categories.length} active categories`,
      icon: Boxes,
    },
    {
      label: "Inventory Value",
      value: formatPrice(analytics.inventoryValueCents),
      sub: "Retail value across variants",
      icon: AlertTriangle,
    },
  ];

  const totalVariantsSafe = Math.max(1, analytics.totalVariants);
  const healthyPct = (analytics.inStockVariants / totalVariantsSafe) * 100;
  const lowPct = (analytics.lowStockVariants / totalVariantsSafe) * 100;
  const outPct = (analytics.outOfStockVariants / totalVariantsSafe) * 100;

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-[var(--text-muted)]">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-[var(--text-muted)]" />
              </div>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{stat.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Variant health & alerts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Variant Stock Health
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Distribution of inventory status across all {analytics.totalVariants} SKUs.
          </p>

          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
            <div
              className="h-full bg-[#12b76a]"
              style={{ width: `${healthyPct}%` }}
              title={`In stock: ${analytics.inStockVariants}`}
            />
            <div
              className="h-full bg-[#f79009]"
              style={{ width: `${lowPct}%` }}
              title={`Low stock: ${analytics.lowStockVariants}`}
            />
            <div
              className="h-full bg-[#f04438]"
              style={{ width: `${outPct}%` }}
              title={`Out of stock: ${analytics.outOfStockVariants}`}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
            <div>
              <span className="inline-block h-2 w-2 rounded-full bg-[#12b76a] mr-1.5" />
              <span className="text-[var(--text-secondary)]">In stock</span>
              <p className="mt-0.5 text-sm font-semibold">{analytics.inStockVariants}</p>
            </div>
            <div>
              <span className="inline-block h-2 w-2 rounded-full bg-[#f79009] mr-1.5" />
              <span className="text-[var(--text-secondary)]">Low stock</span>
              <p className="mt-0.5 text-sm font-semibold">{analytics.lowStockVariants}</p>
            </div>
            <div>
              <span className="inline-block h-2 w-2 rounded-full bg-[#f04438] mr-1.5" />
              <span className="text-[var(--text-secondary)]">Out of stock</span>
              <p className="mt-0.5 text-sm font-semibold">{analytics.outOfStockVariants}</p>
            </div>
          </div>

          <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 space-y-2">
            <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">
              Stock by Category
            </p>
            {analytics.categories.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-xs">
                <span className="font-medium text-[var(--text-primary)]">
                  {cat.name}{" "}
                  <span className="text-[var(--text-muted)] font-normal">
                    ({cat.productCount} products · {cat.variantCount} variants)
                  </span>
                </span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {cat.stockUnits} units
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Low &amp; Out-of-Stock Variants
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              {analytics.lowStockItems.length} alerts
            </span>
          </div>

          {analytics.lowStockItems.length === 0 ? (
            <p className="mt-6 text-xs text-[var(--text-muted)]">
              All variants are comfortably stocked.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[var(--border-subtle)]">
              {analytics.lowStockItems.map((item) => (
                <li
                  key={item.variantId}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/products/${item.productId}/edit`}
                      className="font-medium text-[var(--text-primary)] hover:text-[var(--brand-accent)] truncate block"
                    >
                      {item.productName}
                    </Link>
                    <p className="text-[var(--text-muted)] truncate">
                      {item.title} · <span className="font-mono">{item.sku}</span>
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-semibold ${
                      item.stock <= 0
                        ? "bg-[var(--status-out-stock-bg)] text-[var(--status-out-stock-fg)]"
                        : "bg-[var(--status-low-stock-bg)] text-[var(--status-low-stock-fg)]"
                    }`}
                  >
                    {item.stock <= 0 ? "Out" : `${item.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
