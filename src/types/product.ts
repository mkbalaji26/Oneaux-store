export interface ProductVariantDTO {
  id: string;
  productId: string;
  sku: string;
  title: string;
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  material: string | null;
  imageUrl: string | null;
  active: boolean;
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  description: string;
  category: string;
  imageUrl: string;
  gallery: string[];
  tags: string[];
  featured: boolean;
  active: boolean;
  variants: ProductVariantDTO[];
  createdAt: string;
  updatedAt: string;
}

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export type VariantOptionKey = "color" | "size" | "material";

export interface VariantOptionValue {
  value: string;
  colorHex?: string | null;
}

export interface VariantOptionAxis {
  key: VariantOptionKey;
  label: string;
  values: VariantOptionValue[];
}

export interface VariantSelection {
  color?: string | null;
  size?: string | null;
  material?: string | null;
}

export type ProductSortOption =
  | "featured"
  | "newest"
  | "price_asc"
  | "price_desc"
  | "name_asc"
  | "stock_desc";

export interface ProductFilterParams {
  query?: string;
  category?: string;
  color?: string;
  size?: string;
  material?: string;
  inStockOnly?: boolean;
  minPriceCents?: number;
  maxPriceCents?: number;
  sort?: ProductSortOption;
  includeInactive?: boolean;
}

export interface VariantAnalyticsSummary {
  totalProducts: number;
  activeProducts: number;
  totalVariants: number;
  totalUnitsInStock: number;
  inventoryValueCents: number;
  inStockVariants: number;
  lowStockVariants: number;
  outOfStockVariants: number;
  categories: {
    name: string;
    productCount: number;
    variantCount: number;
    stockUnits: number;
  }[];
  lowStockItems: {
    productId: string;
    productName: string;
    productSlug: string;
    variantId: string;
    sku: string;
    title: string;
    stock: number;
    priceCents: number;
  }[];
}
