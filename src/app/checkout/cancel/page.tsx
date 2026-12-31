import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function CheckoutCancelPage() {
  return (
    <div className="container-shell py-20 max-w-xl">
      <div className="card-surface p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--status-out-stock-bg)] text-[var(--status-out-stock-fg)]">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Checkout Canceled</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          No charges were made. Your selected items remain in your bag whenever you are
          ready to complete checkout.
        </p>
        <div className="mt-7 flex justify-center gap-3">
          <Link href="/products">
            <Button>Return to Catalog</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
