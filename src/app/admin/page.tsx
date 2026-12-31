import Link from "next/link";
import { Plus, AlertCircle } from "lucide-react";
import { getRecentOrders, getVariantAnalytics, listProducts } from "@/lib/products";
import { isStripeConfigured } from "@/lib/stripe";
import { formatPrice } from "@/lib/format";
import { VariantAnalytics } from "@/components/admin/VariantAnalytics";
import { AdminProductTable } from "@/components/admin/AdminProductTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const [products, analytics, recentOrders] = await Promise.all([
    listProducts({ includeInactive: true, sort: "newest" }),
    getVariantAnalytics(),
    getRecentOrders(6),
  ]);

  const stripeReady = isStripeConfigured();

  return (
    <div className="container-shell py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage products, variants, stock health, and recent checkout activity.
          </p>
        </div>

        <Link href="/admin/products/new">
          <Button size="md">
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Stripe setup notice */}
      {!stripeReady && (
        <div className="flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--status-low-stock-border)] bg-[var(--status-low-stock-bg)] p-4 text-xs text-[var(--status-low-stock-fg)]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Stripe keys not configured yet</p>
            <p className="mt-0.5">
              Copy <code className="font-mono">.env.example</code> to{" "}
              <code className="font-mono">.env</code> and set{" "}
              <code className="font-mono">STRIPE_SECRET_KEY</code>,{" "}
              <code className="font-mono">NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code>, and{" "}
              <code className="font-mono">STRIPE_WEBHOOK_SECRET</code> to activate live test
              payments.
            </p>
          </div>
        </div>
      )}

      {/* Variant analytics summary */}
      <VariantAnalytics analytics={analytics} />

      {/* Product & Variant table */}
      <AdminProductTable products={products} />

      {/* Recent orders snapshot */}
      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Recent Checkout Orders
          </h2>
          <Badge tone={stripeReady ? "in_stock" : "neutral"}>
            {stripeReady ? "Stripe Connected" : "Stripe Pending"}
          </Badge>
        </div>

        {recentOrders.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--text-muted)]">
            No checkout sessions yet. Complete a test order from any product page to see it
            recorded here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 uppercase tracking-wide text-[var(--text-muted)]">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Order ID</th>
                  <th className="px-4 py-2.5 font-medium">Customer</th>
                  <th className="px-4 py-2.5 font-medium">Items</th>
                  <th className="px-4 py-2.5 font-medium">Total</th>
                  <th className="px-5 py-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="px-5 py-3 font-mono">{order.id.slice(0, 12)}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {order.customerEmail || "Pending"}
                    </td>
                    <td className="px-4 py-3">{order.itemCount}</td>
                    <td className="px-4 py-3 font-semibold">
                      {formatPrice(order.totalCents, order.currency)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Badge
                        tone={
                          order.status === "paid"
                            ? "in_stock"
                            : order.status === "canceled"
                            ? "out_of_stock"
                            : "low_stock"
                        }
                      >
                        {order.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
