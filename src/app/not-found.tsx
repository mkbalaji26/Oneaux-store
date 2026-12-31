import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-shell py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--brand-accent)]">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">
        The product or page you were looking for may have been moved or removed.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/products">
          <Button>Browse Catalog</Button>
        </Link>
        <Link href="/">
          <Button variant="outline">Return Home</Button>
        </Link>
      </div>
    </div>
  );
}
