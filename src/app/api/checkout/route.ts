import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { BRAND_CONFIG } from "@/lib/brand";
import { checkoutInputSchema } from "@/lib/validation";
import { getAppUrl, getStripe, isStripeConfigured } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Aggregate quantities by variantId in case duplicates were passed
    const quantityByVariant = new Map<string, number>();
    for (const item of parsed.data.items) {
      quantityByVariant.set(
        item.variantId,
        (quantityByVariant.get(item.variantId) ?? 0) + item.quantity
      );
    }

    const variantIds = Array.from(quantityByVariant.keys());
    const variants = await db.productVariant.findMany({
      where: { id: { in: variantIds }, active: true, product: { active: true } },
      include: { product: true },
    });

    if (variants.length !== variantIds.length) {
      return NextResponse.json(
        { error: "One or more selected variants are no longer available." },
        { status: 404 }
      );
    }

    // Authoritative stock check + total calculation from the database
    let totalCents = 0;
    const orderItemsData: {
      variantId: string;
      productName: string;
      variantTitle: string;
      sku: string;
      unitPriceCents: number;
      quantity: number;
      imageUrl: string;
    }[] = [];

    for (const variant of variants) {
      const quantity = quantityByVariant.get(variant.id) ?? 1;
      if (variant.stock < quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${variant.product.name} (${variant.title}). Only ${variant.stock} left.`,
          },
          { status: 409 }
        );
      }

      totalCents += variant.priceCents * quantity;
      orderItemsData.push({
        variantId: variant.id,
        productName: variant.product.name,
        variantTitle: variant.title,
        sku: variant.sku,
        unitPriceCents: variant.priceCents,
        quantity,
        imageUrl: variant.imageUrl || variant.product.imageUrl,
      });
    }

    if (!isStripeConfigured()) {
      return NextResponse.json(
        {
          error:
            "Stripe keys are not configured yet. Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to your .env file (see .env.example) to enable live test checkout.",
          code: "STRIPE_NOT_CONFIGURED",
          previewTotalCents: totalCents,
          currency: BRAND_CONFIG.currency,
        },
        { status: 503 }
      );
    }

    const appUrl = getAppUrl();
    const stripe = getStripe();

    const order = await db.order.create({
      data: {
        status: "pending",
        currency: BRAND_CONFIG.currency,
        totalCents,
        items: {
          create: orderItemsData.map((item) => ({
            variantId: item.variantId,
            productName: item.productName,
            variantTitle: item.variantTitle,
            sku: item.sku,
            unitPriceCents: item.unitPriceCents,
            quantity: item.quantity,
          })),
        },
      },
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: orderItemsData.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: BRAND_CONFIG.currency.toLowerCase(),
          unit_amount: item.unitPriceCents,
          product_data: {
            name: `${item.productName} — ${item.variantTitle}`,
            description: `SKU: ${item.sku}`,
            ...(item.imageUrl.startsWith("https://")
              ? { images: [item.imageUrl] }
              : {}),
          },
        },
      })),
      metadata: {
        orderId: order.id,
      },
      success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/cancel?order_id=${order.id}`,
    });

    await db.order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
    });

    return NextResponse.json({
      url: session.url,
      sessionId: session.id,
      orderId: order.id,
    });
  } catch (error) {
    console.error("POST /api/checkout error:", error);
    return NextResponse.json(
      { error: "Unable to initialize Stripe checkout." },
      { status: 500 }
    );
  }
}
