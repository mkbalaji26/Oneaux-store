import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { BRAND_CONFIG } from "./brand";
import { safeJsonArray } from "./format";
import { summarizeProductVariants } from "./variants";
import type {
  ProductDTO,
  ProductFilterParams,
  ProductSortOption,
  VariantAnalyticsSummary,
} from "@/types/product";

type ProductWithVariants = Prisma.ProductGetPayload<{
  include: { variants: true };
}>;

export function serializeProduct(record: ProductWithVariants): ProductDTO {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    subtitle: record.subtitle,
    description: record.description,
    category: record.category,
    imageUrl: record.imageUrl,
    gallery: safeJsonArray(record.galleryJson),
    tags: safeJsonArray(record.tagsJson),
    featured: record.featured,
    active: record.active,
    variants: record.variants.map((v) => ({
      id: v.id,
      productId: v.productId,
      sku: v.sku,
      title: v.title,
      priceCents: v.priceCents,
      compareAtCents: v.compareAtCents,
      stock: v.stock,
      size: v.size,
      color: v.color,
      colorHex: v.colorHex,
      material: v.material,
      imageUrl: v.imageUrl,
      active: v.active,
    })),
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export async function listProducts(params: ProductFilterParams = {}): Promise<ProductDTO[]> {
  const {
    query,
    category,
    color,
    size,
    material,
    inStockOnly,
    minPriceCents,
    maxPriceCents,
    sort = "featured",
    includeInactive = false,
  } = params;

  const variantConditions: Prisma.ProductVariantWhereInput[] = [];
  if (!includeInactive) {
    variantConditions.push({ active: true });
  }
  if (color) {
    variantConditions.push({ color: { equals: color } });
  }
  if (size) {
    variantConditions.push({ size: { equals: size } });
  }
  if (material) {
    variantConditions.push({ material: { equals: material } });
  }
  if (inStockOnly) {
    variantConditions.push({ stock: { gt: 0 } });
  }
  if (typeof minPriceCents === "number" && !Number.isNaN(minPriceCents)) {
    variantConditions.push({ priceCents: { gte: minPriceCents } });
  }
  if (typeof maxPriceCents === "number" && !Number.isNaN(maxPriceCents)) {
    variantConditions.push({ priceCents: { lte: maxPriceCents } });
  }

  const where: Prisma.ProductWhereInput = {};
  if (!includeInactive) {
    where.active = true;
  }
  if (category && category !== "all") {
    where.category = { equals: category };
  }
  if (query && query.trim().length > 0) {
    const q = query.trim();
    where.OR = [
      { name: { contains: q } },
      { subtitle: { contains: q } },
      { description: { contains: q } },
      { category: { contains: q } },
      { tagsJson: { contains: q } },
      { variants: { some: { sku: { contains: q } } } },
    ];
  }
  if (variantConditions.length > 0) {
    where.variants = { some: { AND: variantConditions } };
  }

  const records = await db.product.findMany({
    where,
    include: {
      variants: {
        orderBy: [{ priceCents: "asc" }, { title: "asc" }],
      },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  const products = records.map(serializeProduct);
  return sortProducts(products, sort);
}

function sortProducts(products: ProductDTO[], sort: ProductSortOption): ProductDTO[] {
  const copy = [...products];
  switch (sort) {
    case "price_asc":
      return copy.sort(
        (a, b) =>
          summarizeProductVariants(a.variants).minPriceCents -
          summarizeProductVariants(b.variants).minPriceCents
      );
    case "price_desc":
      return copy.sort(
        (a, b) =>
          summarizeProductVariants(b.variants).maxPriceCents -
          summarizeProductVariants(a.variants).maxPriceCents
      );
    case "name_asc":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "newest":
      return copy.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    case "stock_desc":
      return copy.sort(
        (a, b) =>
          summarizeProductVariants(b.variants).totalStock -
          summarizeProductVariants(a.variants).totalStock
      );
    case "featured":
    default:
      return copy.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }
}

export async function getProductBySlug(slug: string): Promise<ProductDTO | null> {
  const record = await db.product.findUnique({
    where: { slug },
    include: {
      variants: {
        orderBy: [{ priceCents: "asc" }, { title: "asc" }],
      },
    },
  });
  if (!record || !record.active) return null;
  return serializeProduct(record);
}

export async function getProductById(id: string): Promise<ProductDTO | null> {
  const record = await db.product.findUnique({
    where: { id },
    include: {
      variants: {
        orderBy: [{ priceCents: "asc" }, { title: "asc" }],
      },
    },
  });
  return record ? serializeProduct(record) : null;
}

export async function getFilterOptions() {
  const [products, variants] = await Promise.all([
    db.product.findMany({
      where: { active: true },
      select: { category: true },
    }),
    db.productVariant.findMany({
      where: { active: true, product: { active: true } },
      select: { color: true, size: true, material: true },
    }),
  ]);

  const categories = Array.from(new Set(products.map((p) => p.category))).sort();
  const colors = Array.from(
    new Set(variants.map((v) => v.color).filter((v): v is string => Boolean(v)))
  ).sort();
  const sizes = Array.from(
    new Set(variants.map((v) => v.size).filter((v): v is string => Boolean(v)))
  ).sort();
  const materials = Array.from(
    new Set(variants.map((v) => v.material).filter((v): v is string => Boolean(v)))
  ).sort();

  return { categories, colors, sizes, materials };
}

export async function getVariantAnalytics(): Promise<VariantAnalyticsSummary> {
  const products = await db.product.findMany({
    include: { variants: true },
    orderBy: { name: "asc" },
  });

  let totalVariants = 0;
  let totalUnitsInStock = 0;
  let inventoryValueCents = 0;
  let inStockVariants = 0;
  let lowStockVariants = 0;
  let outOfStockVariants = 0;

  const categoryMap = new Map<
    string,
    { productCount: number; variantCount: number; stockUnits: number }
  >();
  const lowStockItems: VariantAnalyticsSummary["lowStockItems"] = [];

  for (const product of products) {
    const entry = categoryMap.get(product.category) ?? {
      productCount: 0,
      variantCount: 0,
      stockUnits: 0,
    };
    entry.productCount += 1;
    entry.variantCount += product.variants.length;

    for (const v of product.variants) {
      totalVariants += 1;
      totalUnitsInStock += v.stock;
      inventoryValueCents += v.stock * v.priceCents;
      entry.stockUnits += v.stock;

      if (v.stock <= 0) {
        outOfStockVariants += 1;
        lowStockItems.push({
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          variantId: v.id,
          sku: v.sku,
          title: v.title,
          stock: v.stock,
          priceCents: v.priceCents,
        });
      } else if (v.stock <= BRAND_CONFIG.lowStockThreshold) {
        lowStockVariants += 1;
        lowStockItems.push({
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          variantId: v.id,
          sku: v.sku,
          title: v.title,
          stock: v.stock,
          priceCents: v.priceCents,
        });
      } else {
        inStockVariants += 1;
      }
    }

    categoryMap.set(product.category, entry);
  }

  lowStockItems.sort((a, b) => a.stock - b.stock);

  return {
    totalProducts: products.length,
    activeProducts: products.filter((p) => p.active).length,
    totalVariants,
    totalUnitsInStock,
    inventoryValueCents,
    inStockVariants,
    lowStockVariants,
    outOfStockVariants,
    categories: Array.from(categoryMap.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.stockUnits - a.stockUnits),
    lowStockItems: lowStockItems.slice(0, 8),
  };
}

export async function getRecentOrders(limit = 10) {
  const orders = await db.order.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return orders.map((order) => ({
    id: order.id,
    status: order.status,
    customerEmail: order.customerEmail,
    currency: order.currency,
    totalCents: order.totalCents,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
    createdAt: order.createdAt.toISOString(),
  }));
}
