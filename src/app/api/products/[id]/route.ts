import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getProductById, serializeProduct } from "@/lib/products";
import { productInputSchema } from "@/lib/validation";
import { buildVariantTitle, slugify } from "@/lib/format";
import { isAdminAuthorized } from "@/lib/admin-auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await db.product.findUnique({
      where: { id },
      include: { variants: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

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
    const nextSlug =
      data.slug && data.slug.length > 0 ? data.slug : slugify(data.name) || existing.slug;

    const existingIds = new Set(existing.variants.map((v) => v.id));
    const incomingIds = new Set(
      data.variants
        .map((v) => v.id)
        .filter((vid): vid is string => Boolean(vid && existingIds.has(vid)))
    );

    // Variants removed in the dashboard UI (if referenced by an OrderItem, archive instead of hard delete)
    const removedVariants = existing.variants.filter((v) => !incomingIds.has(v.id));

    const updated = await db.$transaction(async (tx) => {
      await tx.product.update({
        where: { id },
        data: {
          slug: nextSlug,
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
        },
      });

      for (const variant of removedVariants) {
        const orderRefCount = await tx.orderItem.count({
          where: { variantId: variant.id },
        });
        if (orderRefCount > 0) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { active: false, stock: 0 },
          });
        } else {
          await tx.productVariant.delete({ where: { id: variant.id } });
        }
      }

      for (const variant of data.variants) {
        const computedTitle =
          variant.title && variant.title.trim().length > 0
            ? variant.title.trim()
            : buildVariantTitle({
                color: variant.color,
                size: variant.size,
                material: variant.material,
              });

        const payload = {
          sku: variant.sku.toUpperCase(),
          title: computedTitle,
          priceCents: variant.priceCents,
          compareAtCents: variant.compareAtCents ?? null,
          stock: variant.stock,
          size: variant.size ?? null,
          color: variant.color ?? null,
          colorHex: variant.colorHex ?? null,
          material: variant.material ?? null,
          imageUrl: variant.imageUrl ?? null,
          active: variant.active ?? true,
        };

        if (variant.id && existingIds.has(variant.id)) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: payload,
          });
        } else {
          await tx.productVariant.create({
            data: {
              ...payload,
              productId: id,
            },
          });
        }
      }

      return tx.product.findUniqueOrThrow({
        where: { id },
        include: { variants: { orderBy: [{ priceCents: "asc" }, { title: "asc" }] } },
      });
    });

    return NextResponse.json({ product: serializeProduct(updated) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "That product slug or variant SKU is already in use." },
        { status: 409 }
      );
    }
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  if (!isAdminAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const existing = await db.product.findUnique({
      where: { id },
      include: { variants: { select: { id: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const orderCount = await db.orderItem.count({
      where: { variantId: { in: existing.variants.map((v) => v.id) } },
    });

    if (orderCount > 0) {
      // Preserve order history integrity by archiving instead of hard-deleting
      await db.product.update({
        where: { id },
        data: { active: false },
      });
      return NextResponse.json({
        archived: true,
        message: "Product has past orders and was archived instead of deleted.",
      });
    }

    await db.product.delete({ where: { id } });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
