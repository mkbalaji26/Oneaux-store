// =============================================================================
// ONEAUX AI — BRAND CONFIGURATION (SINGLE SOURCE OF TRUTH)
// -----------------------------------------------------------------------------
// Logo files sourced directly from the supplied Oneaux AI brand artwork:
//   - `public/oneaux-logo.jpg`       (original 1024x1024 uploaded logo)
//   - `public/oneaux-logo-full.png`  (tight crop of full lockup + tagline)
//   - `public/oneaux-mark.png`       (two-arc emblem crop for compact navbar)
// =============================================================================

export const BRAND_CONFIG = {
  /** Primary brand name (overridable via NEXT_PUBLIC_BRAND_NAME) */
  name: process.env.NEXT_PUBLIC_BRAND_NAME || "ONEAUX",

  /** Secondary brand suffix rendered in brushed silver from the logo */
  suffix: "AI",

  /** Official logo tagline */
  tagline: "Intelligence in every bid.",

  /** SEO description */
  description:
    "Precision-built essentials with structured size, color, and material variants — engineered for clarity and lasting utility.",

  /** Subtle top announcement strip (set to empty string to hide) */
  announcement: "Complimentary shipping on orders over $100 — worldwide dispatch within 48 hours.",

  /** Currency configuration (ISO 4217 uppercase code) */
  currency: "USD",
  locale: "en-US",

  /** Supplied Oneaux AI logo assets */
  logo: {
    src: "/oneaux-mark.png" as string | null,
    fullSrc: "/oneaux-logo-full.png",
    originalSrc: "/oneaux-logo.jpg",
    alt: "Oneaux AI logo",
    width: 36,
    height: 36,
  },

  /** Contact & social placeholders */
  contactEmail: "hello@oneaux.example",
  supportHours: "Mon–Fri, 09:00 – 18:00 EST",
  socialLinks: [
    { label: "Instagram", href: "#" },
    { label: "X", href: "#" },
    { label: "LinkedIn", href: "#" },
  ],

  /** Low-stock threshold used across product cards, detail pages, and dashboard */
  lowStockThreshold: 5,
} as const;
