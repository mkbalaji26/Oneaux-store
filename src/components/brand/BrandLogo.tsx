import Image from "next/image";
import { BRAND_CONFIG } from "@/lib/brand";

interface BrandLogoProps {
  /** "compact" for navbar (icon + wordmark), "full" for footer/brand showcase */
  variant?: "compact" | "full";
  className?: string;
}

/**
 * Renders the supplied Oneaux AI logo cleanly on dark midnight/obsidian surfaces
 * using `mix-blend-screen` so zero rectangular black edge shows through.
 */
export function BrandLogo({ variant = "compact", className = "" }: BrandLogoProps) {
  if (variant === "full") {
    return (
      <Image
        src={BRAND_CONFIG.logo.fullSrc}
        alt={BRAND_CONFIG.logo.alt}
        width={260}
        height={200}
        className={`h-auto w-56 object-contain mix-blend-screen select-none ${className}`}
        priority
      />
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 select-none ${className}`}>
      {BRAND_CONFIG.logo.src && (
        <Image
          src={BRAND_CONFIG.logo.src}
          alt={BRAND_CONFIG.logo.alt}
          width={BRAND_CONFIG.logo.width}
          height={BRAND_CONFIG.logo.height}
          className="h-8 w-8 object-contain mix-blend-screen shrink-0 transition-transform duration-300 group-hover:rotate-6"
          priority
        />
      )}
      <span
        className="text-[17px] font-bold uppercase tracking-[0.18em] leading-none"
        style={{ fontFamily: "var(--font-display)" }}
      >
        <span className="text-white">{BRAND_CONFIG.name}</span>{" "}
        <span className="font-normal text-[var(--brand-silver-light)]">
          {BRAND_CONFIG.suffix}
        </span>
      </span>
    </span>
  );
}
