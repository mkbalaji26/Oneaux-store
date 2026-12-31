import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!isStripeConfigured() || !webhookSecret || webhookSecret.includes("REPLACE_ME")) {
    return NextResponse.json(
      { error: "Stripe webhook secret is not configured." },
      { status: 503 }
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = await req.text();
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;

      if (orderId) {
        await db.$transaction(async (tx) => {
          const order = await tx.order.findUnique({
            where: { id: orderId },
            include: { items: true },
          });

          // Idempotency guard: skip if already processed
          if (!order || order.status === "paid") return;

          await tx.order.update({
            where: { id: order.id },
            data: {
              status: "paid",
              customerEmail: session.customer_details?.email ?? order.customerEmail,
              stripePaymentIntentId:
                typeof session.payment_intent === "string"
                  ? session.payment_intent
                  : null,
            },
          });

          // Decrement variant stock without going negative
          for (const item of order.items) {
            const variant = await tx.productVariant.findUnique({
              where: { id: item.variantId },
              select: { stock: true },
            });
            if (!variant) continue;
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: Math.max(0, variant.stock - item.quantity) },
            });
          }
        });
      }
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      if (orderId) {
        await db.order.updateMany({
          where: { id: orderId, status: "pending" },
          data: { status: "canceled" },
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook handler error:", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
