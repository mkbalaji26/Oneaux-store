"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-shell py-24 max-w-xl">
      <div className="card-surface p-8 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--status-out-stock-bg)] text-[var(--status-out-stock-fg)]">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-[#0f172a]">
          Unable to load this page
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          The server could not connect to the database. If you just deployed on
          Vercel, verify that <code className="font-mono">DATABASE_URL</code> is
          configured with a PostgreSQL database and that the schema has been
          pushed.
        </p>
        {error.digest && (
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Digest: {error.digest}
          </p>
        )}
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Button onClick={reset}>
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/login">
            <Button variant="outline">Go to Sign In</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
