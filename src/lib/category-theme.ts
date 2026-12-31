export interface CategoryStyle {
  /** Clean, natural studio backdrop */
  bg: string;
  /** Subtle, readable accent color */
  accent: string;
  /** Solid hue */
  solid: string;
  /** Soft shadow */
  glow: string;
  /** Short descriptor */
  tagline: string;
}

const CATEGORY_MAP: Record<string, CategoryStyle> = {
  lighting: {
    bg: "#f4f2ec",
    accent: "#475569",
    solid: "#0f172a",
    glow: "0 14px 30px rgba(15, 23, 42, 0.1)",
    tagline: "Task & ambient light",
  },
  bags: {
    bg: "#eef2f6",
    accent: "#1d4ed8",
    solid: "#2563eb",
    glow: "0 14px 30px rgba(37, 99, 235, 0.12)",
    tagline: "Structured daily carry",
  },
  drinkware: {
    bg: "#f3f4f6",
    accent: "#334155",
    solid: "#334155",
    glow: "0 14px 30px rgba(15, 23, 42, 0.1)",
    tagline: "Insulated ceramic ware",
  },
  apparel: {
    bg: "#eff3f2",
    accent: "#0f766e",
    solid: "#0f766e",
    glow: "0 14px 30px rgba(15, 118, 110, 0.1)",
    tagline: "Breathable merino layers",
  },
  workspace: {
    bg: "#f5f4f0",
    accent: "#475569",
    solid: "#334155",
    glow: "0 14px 30px rgba(15, 23, 42, 0.1)",
    tagline: "Desk organization",
  },
  tech: {
    bg: "#eff6ff",
    accent: "#2563eb",
    solid: "#1d4ed8",
    glow: "0 14px 30px rgba(37, 99, 235, 0.12)",
    tagline: "Fast magnetic docks",
  },
};

const FALLBACK_STYLE: CategoryStyle = {
  bg: "#f1f5f9",
  accent: "#334155",
  solid: "#0f172a",
  glow: "0 14px 30px rgba(15, 23, 42, 0.1)",
  tagline: "Core collection",
};

export function getCategoryStyle(category: string): CategoryStyle {
  const key = category.trim().toLowerCase();
  return CATEGORY_MAP[key] ?? FALLBACK_STYLE;
}
