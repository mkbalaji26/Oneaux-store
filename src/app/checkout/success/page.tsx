import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { ClearCartOnSuccess } from "@/components/cart/ClearCartOnSuccess";

export const dynamic = "force-dynamic";

interface CheckoutSuccessPageProps {
  searchParams: Promise<{ session_id?: string }>;
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  const { session_id: sessionId } = await searchParams;

  const order = sessionId
    ? await db.order.findUnique({
        where: { stripeSessionId: sessionId },
        include: { items: true },
      })
    : null;

  return (
    <div className="container-shell py-20 max-w-xl">
      <ClearCartOnSuccess />
      <div className="card-surface p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--status-in-stock-bg)] text-[var(--status-in-stock-fg)]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Payment Confirmed</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          Thank you for your order. A receipt will be sent via Stripe once processing
          completes.
        </p>

        {order && (
          <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--surface-page)] p-4 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Order Reference</span>
              <span className="font-mono font-medium">{order.id.slice(0, 12)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Items</span>
              <span className="font-medium">
                {order.items.reduce((sum, item) => sum + item.quantity, 0)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--border-subtle)] pt-2 text-sm">
              <span className="font-medium">Total</span>
              <span className="font-bold">
                {formatPrice(order.totalCents, order.currency)}
              </span>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
          <Link href="/admin">
            <Button variant="outline">View Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
