import type { ReactNode } from "react";

type BadgeTone = "neutral" | "accent" | "in_stock" | "low_stock" | "out_of_stock" | "sale";

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_STYLES: Record<BadgeTone, string> = {
  neutral:
    "bg-[var(--surface-muted)] text-[var(--text-secondary)] border-transparent",
  accent:
    "bg-[var(--brand-accent-soft)] text-[var(--brand-accent)] border-transparent",
  in_stock:
    "bg-[var(--status-in-stock-bg)] text-[var(--status-in-stock-fg)] border-[var(--status-in-stock-border)]",
  low_stock:
    "bg-[var(--status-low-stock-bg)] text-[var(--status-low-stock-fg)] border-[var(--status-low-stock-border)]",
  out_of_stock:
    "bg-[var(--status-out-stock-bg)] text-[var(--status-out-stock-fg)] border-[var(--status-out-stock-border)]",
  sale: "bg-[var(--brand-accent)] text-white border-transparent",
};

export function Badge({ tone = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-full border whitespace-nowrap ${TONE_STYLES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
