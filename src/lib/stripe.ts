import Stripe from "stripe";

// =============================================================================
// Stripe Client Helper
// -----------------------------------------------------------------------------
// Reads keys from environment variables (see `.env.example`).
// When keys are missing or still set to placeholders, `isStripeConfigured()`
// returns false so the checkout endpoint responds with a clear setup message
// rather than crashing the template.
// =============================================================================

const secretKey = process.env.STRIPE_SECRET_KEY ?? "";

export function isStripeConfigured(): boolean {
  return (
    secretKey.length > 0 &&
    !secretKey.includes("REPLACE_ME") &&
    (secretKey.startsWith("sk_test_") || secretKey.startsWith("sk_live_"))
  );
}

let cachedStripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!isStripeConfigured()) {
    throw new Error(
      "Stripe is not configured. Set STRIPE_SECRET_KEY in .env (see .env.example)."
    );
  }
  if (!cachedStripe) {
    cachedStripe = new Stripe(secretKey, {
      typescript: true,
    });
  }
  return cachedStripe;
}

export function getAppUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return configured.replace(/\/$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}
