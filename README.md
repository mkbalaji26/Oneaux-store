# Oneaux — Reusable Next.js Product Catalog Starter Template

A clean, production-ready **Next.js (App Router)** product listing starter built for **Oneaux** with TypeScript, Prisma ORM, structured product variant modeling, an admin dashboard, centralized brand/theme tokens, and Stripe Checkout integration.

---

## Features

- **Standard App Router architecture** (`src/app`, `src/components`, `src/lib`, `src/styles`, `src/types`, `prisma`).
- **One-place brand & theme customization**:
  - Swap colors, typography, radii, and shadows in `src/styles/theme.css`.
  - Swap brand name, tagline, contact details, currency, and logo file path in `src/lib/brand.ts`.
  - Replace the placeholder logo inside `public/logo-placeholder.svg` (or add `/public/logo.svg` and set `BRAND_CONFIG.logo.src`).
- **Dynamic product listing & detail pages** (`/products`, `/products/[slug]`):
  - Search by product name, description, category, tags, or SKU.
  - Filter by category, color, size, material, and in-stock availability.
  - Sort by featured, newest, price (low/high), name, or stock level.
- **Product variant engine**:
  - Models `Product` → `ProductVariant` with unique SKUs, cent-based integer pricing, compare-at sale prices, stock counts, color swatches (`color` + `colorHex`), `size`, and `material`.
  - Interactive selector dynamically updates price, SKU, sale discount, and live stock status, plus a clickable variant matrix table.
- **Admin Dashboard** (`/admin`):
  - Variant stock health overview (in-stock, low-stock, out-of-stock, category breakdown, inventory value).
  - Add, edit, and remove products and their variants (with safe archiving if a product has past orders).
  - Recent Stripe orders table.
- **Stripe Payment Gateway**:
  - Server-side `POST /api/checkout` creates Checkout Sessions using authoritative database prices and validates stock before redirect.
  - `POST /api/webhooks/stripe` verifies signatures, marks orders `paid`, and decrements variant stock idempotently.

---

## Project Structure

```text
├── prisma/
│   ├── schema.prisma           # Product, ProductVariant, Order, OrderItem models
│   └── seed.ts                 # 6 sample products with multi-attribute variants
├── public/
│   ├── logo-placeholder.svg    # Replace with final Oneaux logo
│   └── images/products/        # Local SVG artwork placeholders (swap with real photos)
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, Google fonts, CartProvider, Header/Footer
│   │   ├── page.tsx            # Storefront home (hero, featured products, categories)
│   │   ├── products/
│   │   │   ├── page.tsx        # Dynamic catalog with search, filters, and sort
│   │   │   └── [slug]/page.tsx # Product detail with interactive variant selector
│   │   ├── checkout/
│   │   │   ├── success/page.tsx
│   │   │   └── cancel/page.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx                  # Dashboard KPIs, variant analytics, product table
│   │   │   └── products/
│   │   │       ├── new/page.tsx          # Create product + variants
│   │   │       └── [id]/edit/page.tsx    # Edit product + add/edit/remove variants
│   │   └── api/
│   │       ├── products/route.ts         # GET (filtered list), POST (create)
│   │       ├── products/[id]/route.ts    # GET, PATCH, DELETE
│   │       ├── categories/route.ts       # GET available filter options
│   │       ├── checkout/route.ts         # POST Stripe Checkout Session
│   │       ├── orders/route.ts           # GET recent orders
│   │       └── webhooks/stripe/route.ts  # POST Stripe webhook receiver
│   ├── components/
│   │   ├── admin/              # ProductForm, AdminProductTable, VariantAnalytics
│   │   ├── brand/              # BrandLogo (single swap point for final logo)
│   │   ├── cart/               # CartProvider, CartDrawer, ClearCartOnSuccess
│   │   ├── layout/             # Header, Footer
│   │   ├── products/           # ProductCard, ProductFilters, ProductImageGallery, VariantSelector
│   │   └── ui/                 # Minimal theme-token primitives (Button, Badge)
│   ├── lib/
│   │   ├── admin-auth.ts       # Optional ADMIN_API_KEY guard for write endpoints
│   │   ├── brand.ts            # Single source of truth for Oneaux brand config
│   │   ├── db.ts               # PrismaClient singleton
│   │   ├── format.ts           # Currency, slugify, stock status helpers
│   │   ├── products.ts         # Server-side Prisma query & analytics helpers
│   │   ├── stripe.ts           # Stripe SDK singleton + configuration check
│   │   ├── validation.ts       # Zod schemas for products, variants, and checkout
│   │   └── variants.ts         # Pure TS variant axes, matching, and summary logic
│   ├── styles/
│   │   ├── theme.css           # Centralized CSS variables & Tailwind v4 @theme bridge
│   │   └── globals.css         # Tailwind import & shared layout utilities
│   └── types/
│       └── product.ts          # Shared TypeScript DTOs and filter/analytics types
├── .env.example                # Environment variable template
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Local Development

### 1. Install dependencies

```bash
npm install
```

*(Windows PowerShell note: if script execution policy blocks `npm`, use `npm.cmd` instead.)*

### 2. Configure environment variables

```bash
cp .env.example .env
```

By default, `.env.example` uses local SQLite (`DATABASE_URL="file:./dev.db"`), which requires zero external database setup.

### 3. Generate Prisma client, push schema, and seed sample products

```bash
npm run setup
```

*(Or individually: `npm run db:generate`, `npm run db:push`, `npm run db:seed`.)*

### 4. Start the development server

```bash
npm run dev
```

Visit:
- Storefront Home: `http://localhost:3000`
- Product Catalog: `http://localhost:3000/products`
- Admin Dashboard: `http://localhost:3000/admin`

---

## Swapping the Brand, Logo, and Colors

1. **Logo**: Add your final logo file to `public/logo.svg` (or `.png`), then set `BRAND_CONFIG.logo.src = "/logo.svg"` in [`src/lib/brand.ts`](src/lib/brand.ts).
2. **Brand copy & currency**: Edit `name`, `tagline`, `announcement`, `currency`, `contactEmail`, and `lowStockThreshold` in [`src/lib/brand.ts`](src/lib/brand.ts).
3. **Palette, fonts & radii**: Edit `--brand-primary`, `--brand-accent`, surface/border/text colors, and `--radius-*` in [`src/styles/theme.css`](src/styles/theme.css). To change Google Fonts, update the imports in [`src/app/layout.tsx`](src/app/layout.tsx).

---

## Configuring Stripe Checkout (Optional in Dev, Required for Live Payments)

1. Create a free Stripe account and copy your test keys from the Stripe Dashboard (`Developers → API keys`).
2. Add them to `.env`:
   ```env
   STRIPE_SECRET_KEY="sk_test_..."
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
   ```
3. To test webhook stock decrements locally with the Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```
   Copy the printed `whsec_...` value into `STRIPE_WEBHOOK_SECRET` in `.env`.

> When Stripe keys are left blank, the storefront and dashboard continue to work normally and display a clear configuration notice if someone clicks checkout.

---

## Deploying to Production (Vercel)

SQLite files cannot persist on serverless platforms like Vercel. Switch to PostgreSQL (e.g., [Neon](https://neon.tech), [Supabase](https://supabase.com), or Vercel Postgres) before publishing:

1. **Create a PostgreSQL database** and copy its connection string (`DATABASE_URL`).
2. **Switch Prisma provider** in [`prisma/schema.prisma`](prisma/schema.prisma):
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. **Push schema & seed the production DB** (run locally with your prod `DATABASE_URL` exported):
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. **Push the repository to GitHub/GitLab/Bitbucket** and import it into [Vercel](https://vercel.com/new).
5. **Configure Environment Variables in Vercel Project Settings**:
   - `NEXT_PUBLIC_APP_URL` — your production URL (e.g., `https://oneaux.com`)
   - `NEXT_PUBLIC_BRAND_NAME` — `Oneaux`
   - `DATABASE_URL` — PostgreSQL connection string
   - `STRIPE_SECRET_KEY` — live or test Stripe secret key
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — matching Stripe publishable key
   - `STRIPE_WEBHOOK_SECRET` — signing secret from Stripe Dashboard webhook pointing to `https://YOUR_DOMAIN/api/webhooks/stripe` (events: `checkout.session.completed`, `checkout.session.expired`)
   - `ADMIN_API_KEY` — set a strong secret (or wire up NextAuth / Clerk / Supabase Auth before exposing `/admin` publicly)
6. **Deploy**: Vercel automatically runs `npm run build` (`prisma generate && next build`).

---

## Useful Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Generate Prisma client and build for production |
| `npm run start` | Run the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check (`tsc --noEmit`) |
| `npm run setup` | Generate Prisma client, push schema, and seed DB |
| `npm run db:studio` | Open Prisma Studio visual database browser |
