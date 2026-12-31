import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "btn-shimmer bg-[#0f172a] text-white hover:bg-[#1e293b] border border-transparent shadow-[var(--shadow-glow-cobalt)] hover:scale-[1.02]",
  secondary:
    "btn-shimmer bg-[#2563eb] text-white hover:bg-[#1d4ed8] border border-transparent shadow-[var(--shadow-glow-coral)] hover:scale-[1.02]",
  outline:
    "bg-transparent text-[#0f172a] hover:bg-[#0f172a] hover:text-white border border-[#cbd5e1] hover:border-[#0f172a]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)] border border-transparent",
  danger:
    "bg-[var(--status-out-stock-bg)] text-[var(--status-out-stock-fg)] hover:brightness-95 border border-[var(--status-out-stock-border)]",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "px-3.5 py-2 text-xs font-bold rounded-[var(--radius-sm)] gap-1.5",
  md: "px-5 py-2.5 text-sm font-bold rounded-full gap-2",
  lg: "px-8 py-4 text-sm font-bold rounded-full gap-2.5",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.96] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    />
  );
}
