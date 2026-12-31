import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { listProducts, serializeProduct } from "@/lib/products";
import { productInputSchema } from "@/lib/validation";
import { buildVariantTitle, slugify } from "@/lib/format";
import { isAdminAuthorized } from "@/lib/admin-auth";
import type { ProductSortOption } from "@/types/product";

const ALLOWED_SORTS: ProductSortOption[] = [
  "featured",
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
  "stock_desc",
];

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const rawSort = sp.get("sort") as ProductSortOption | null;
    const sort: ProductSortOption =
      rawSort && ALLOWED_SORTS.includes(rawSort) ? rawSort : "featured";

    const minPrice = sp.get("minPrice");
    const maxPrice = sp.get("maxPrice");

    const products = await listProducts({
      query: sp.get("q") ?? undefined,
      category: sp.get("category") ?? undefined,
      color: sp.get("color") ?? undefined,
      size: sp.get("size") ?? undefined,
      material: sp.get("material") ?? undefined,
      inStockOnly: sp.get("inStock") === "true",
      minPriceCents: minPrice ? Math.round(Number(minPrice) * 100) : undefined,
      maxPriceCents: maxPrice ? Math.round(Number(maxPrice) * 100) : undefined,
      sort,
      includeInactive: sp.get("includeInactive") === "true",
    });

    return NextResponse.json({ products, count: products.length });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = productInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const baseSlug = data.slug && data.slug.length > 0 ? data.slug : slugify(data.name);

    // Ensure slug uniqueness when auto-generating
    let finalSlug = baseSlug || `product-${Date.now()}`;
    const existingSlug = await db.product.findUnique({ where: { slug: finalSlug } });
    if (existingSlug) {
      finalSlug = `${finalSlug}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const created = await db.product.create({
      data: {
        slug: finalSlug,
        name: data.name,
        subtitle: data.subtitle ?? null,
        description: data.description,
        category: data.category,
        imageUrl: data.imageUrl,
        galleryJson: JSON.stringify(
          data.gallery && data.gallery.length > 0 ? data.gallery : [data.imageUrl]
        ),
        tagsJson: JSON.stringify(data.tags ?? []),
        featured: data.featured ?? false,
        active: data.active ?? true,
        variants: {
          create: data.variants.map((variant) => ({
            sku: variant.sku.toUpperCase(),
            title:
              variant.title && variant.title.trim().length > 0
                ? variant.title.trim()
                : buildVariantTitle({
                    color: variant.color,
                    size: variant.size,
                    material: variant.material,
                  }),
            priceCents: variant.priceCents,
            compareAtCents: variant.compareAtCents ?? null,
            stock: variant.stock,
            size: variant.size ?? null,
            color: variant.color ?? null,
            colorHex: variant.colorHex ?? null,
            material: variant.material ?? null,
            imageUrl: variant.imageUrl ?? null,
            active: variant.active ?? true,
          })),
        },
      },
      include: { variants: true },
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "A product slug or variant SKU already exists." },
        { status: 409 }
      );
    }
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}
