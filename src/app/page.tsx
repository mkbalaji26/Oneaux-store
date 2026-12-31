import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Flame, Minus, Plus, Star } from "lucide-react";
import { BRAND_CONFIG } from "@/lib/brand";
import { getFilterOptions, listProducts } from "@/lib/products";
import { getCategoryStyle } from "@/lib/category-theme";
import { formatPrice } from "@/lib/format";
import { summarizeProductVariants } from "@/lib/variants";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { HeroShowcase } from "@/components/home/HeroShowcase";
import { FeaturedTabs } from "@/components/home/FeaturedTabs";
import { SpotlightInteractive } from "@/components/home/SpotlightInteractive";
import { ScrollShelf } from "@/components/home/ScrollShelf";
import { NewsletterSignup } from "@/components/home/NewsletterSignup";
import { ProductCard } from "@/components/products/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { TiltCard } from "@/components/ui/TiltCard";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { CursorSpotlight } from "@/components/ui/CursorSpotlight";
import { ParallaxDrift } from "@/components/ui/ParallaxDrift";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

const MARQUEE_TOP = [
  "Free Express Shipping Over $100",
  "Live Variant Pricing & SKUs",
  "Bold Everyday Colorways",
  "48-Hour Fast Dispatch",
  "Server-Verified Stripe Checkout",
  "30-Day Easy Returns",
];

const MARQUEE_BOTTOM = [
  "Lighting",
  "Bags & Carry",
  "Drinkware",
  "Merino Apparel",
  "Workspace",
  "Mag Tech",
  "Oneaux AI Edition",
];

const STORY_PILLARS = [
  {
    num: 100,
    suffix: "%",
    label: "Live Database",
    title: "Real-Time Catalog",
    gradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
    desc: "Every product, SKU, price, and stock count comes straight from Prisma — never hardcoded arrays.",
  },
  {
    num: 48,
    suffix: "h",
    label: "Fast Dispatch",
    title: "Quick Fulfillment",
    gradient: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)",
    desc: "In-stock variants ship fast with clear availability states and webhook-backed inventory tracking.",
  },
  {
    num: 30,
    suffix: "d",
    label: "Easy Returns",
    title: "Built to Trust",
    gradient: "linear-gradient(135deg, #1e293b 0%, #334155 100%)",
    desc: "Protected by Stripe Checkout, salted scrypt authentication, and hassle-free variant exchanges.",
  },
];

const REVIEWS = [
  {
    quote:
      "The warm-to-daylight dimmer transformed my studio desk. Picking the tall brass finish showed the exact SKU and stock right away.",
    author: "Priya Nair",
    role: "Industrial Designer",
    product: "Meridian Desk Lamp",
    bg: "#ffffff",
    accent: "#2563eb",
  },
  {
    quote:
      "Zero unnecessary bulk, genuine weather protection, and that Slate Blue waxed canvas gets better every single week.",
    author: "Daniel Reid",
    role: "Architect",
    product: "Arc Carry Backpack",
    bg: "#ffffff",
    accent: "#2563eb",
  },
  {
    quote:
      "Keeps pour-over hot all morning with no metallic aftertaste. The terracotta tone brings real warmth to my workspace.",
    author: "Maya Thomas",
    role: "Creative Director",
    product: "Forma Ceramic Tumbler",
    bg: "#ffffff",
    accent: "#2563eb",
  },
];

const FAQS = [
  {
    q: "How do I test the user login?",
    a: "Click Sign In in the top bar (or visit /login). Create a new account on /register, or click the Customer Demo / Admin Demo autofill buttons for instant access.",
  },
  {
    q: "How do product variants affect price and availability?",
    a: "Each size, color, and material combination resolves to its own SKU in Prisma. Selecting a variant immediately updates price, sale savings, SKU, and live stock status.",
  },
  {
    q: "How does payment security work?",
    a: "Checkout uses Stripe Checkout Sessions created on the server. Unit prices and stock availability are verified directly against the database before payment.",
  },
  {
    q: "Can I add, edit, or delete products?",
    a: "Yes. Open /admin to inspect stock health, add new products with multiple variants, update pricing or SKUs, and safely remove or archive listings.",
  },
];

export default async function HomePage() {
  const [products, filters] = await Promise.all([
    listProducts({ sort: "featured" }),
    getFilterOptions(),
  ]);

  const spotlightProduct = products[1] ?? products[0];
  const bentoA = products[0];
  const bentoB = products[3] ?? products[2];
  const bentoC = products[5] ?? products[4] ?? products[1];
  const totalVariants = products.reduce((sum, p) => sum + p.variants.length, 0);
  const totalUnits = products.reduce(
    (sum, p) => sum + p.variants.reduce((s, v) => s + v.stock, 0),
    0
  );

  return (
    <div className="bg-[var(--surface-page)] overflow-x-clip">
      {/* ------------------------------------------------------------------ */}
      {/* 1. ELECTRIC ANIMATED HERO WITH CURSOR GLOW & 3D SHOWCASE           */}
      {/* ------------------------------------------------------------------ */}
      <CursorSpotlight
        glowColor="rgba(59, 130, 246, 0.25)"
        className="bg-animated-hero text-white"
      >
        <div className="container-shell pt-14 pb-24 md:pt-20 md:pb-28">
          <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
            {/* Left kinetic copy */}
            <div className="lg:col-span-6 space-y-7">
              <div className="animate-fade-up inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200 backdrop-blur-md ring-1 ring-white/20">
                <Flame className="h-3.5 w-3.5 text-[#60a5fa]" />
                <span>{BRAND_CONFIG.name} {BRAND_CONFIG.suffix} · Collection 01</span>
              </div>

              <h1 className="animate-fade-up-delay-1 text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-6xl xl:text-[68px]">
                Bold gear.{" "}
                <span className="text-animated-gradient">Unstoppable</span>{" "}
                everyday energy.
              </h1>

              <p className="animate-fade-up-delay-2 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">
                Vibrant modular lighting, travel carry, drinkware, and apparel —
                pick colorways, watch live stock sync, and check out in seconds.
              </p>

              <div className="animate-fade-up-delay-2 flex flex-wrap items-center gap-4 pt-1">
                <Link href="/products">
                  <Button variant="secondary" size="lg">
                    Shop the Drop
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-full border-2 border-white/40 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition-all hover:bg-white hover:text-[#0f172a] hover:scale-[1.04] cursor-pointer"
                  >
                    Create Account
                  </button>
                </Link>
              </div>

              {/* Animated live counting stats */}
              <div className="animate-fade-up-delay-2 grid grid-cols-3 gap-6 pt-6 max-w-md border-t border-white/20">
                <div>
                  <p className="text-3xl font-extrabold text-[#60a5fa]">
                    <AnimatedCounter target={products.length} />
                  </p>
                  <p className="text-xs font-medium text-white/75">Core Lines</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-[#60a5fa]">
                    <AnimatedCounter target={totalVariants} suffix="+" />
                  </p>
                  <p className="text-xs font-medium text-white/75">Live SKUs</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold text-[#34d399]">
                    <AnimatedCounter target={totalUnits} />
                  </p>
                  <p className="text-xs font-medium text-white/75">Units Ready</p>
                </div>
              </div>
            </div>

            {/* Right 3D tilting auto-cycling hero stage */}
            <div className="lg:col-span-6">
              <HeroShowcase products={products} />
            </div>
          </div>
        </div>
      </CursorSpotlight>

      {/* ------------------------------------------------------------------ */}
      {/* 2. DUAL OPPOSING KINETIC MARQUEE RIBBONS                           */}
      {/* ------------------------------------------------------------------ */}
      <div aria-hidden="true" className="relative z-20 -mt-5 space-y-0">
        <div className="overflow-hidden bg-[#2563eb] py-3.5 text-white shadow-lg -rotate-[0.9deg] scale-[1.02]">
          <div className="animate-marquee gap-10">
            {[...MARQUEE_TOP, ...MARQUEE_TOP].map((item, idx) => (
              <span
                key={`t-${item}-${idx}`}
                className="inline-flex items-center gap-4 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.18em] px-3"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-hidden bg-[#0f172a] py-3 text-slate-200 shadow-md rotate-[0.7deg] scale-[1.02]">
          <div className="animate-marquee-reverse gap-12">
            {[...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM, ...MARQUEE_BOTTOM].map(
              (item, idx) => (
                <span
                  key={`b-${item}-${idx}`}
                  className="inline-flex items-center gap-4 whitespace-nowrap text-xs font-medium uppercase tracking-[0.22em] px-4"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#60a5fa]" />
                  {item}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 3. PARALLAX + 3D TILT BENTO MOSAIC                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative container-shell py-24 md:py-28">
        {/* Giant subtle scroll-parallax watermark */}
        <ParallaxDrift
          speed={-0.12}
          className="pointer-events-none absolute -top-4 left-0 right-0 text-center select-none overflow-hidden"
        >
          <span className="text-[110px] sm:text-[180px] font-extrabold tracking-tighter text-[#2563eb]/[0.05] whitespace-nowrap">
            ONEAUX AI
          </span>
        </ParallaxDrift>

        <Reveal direction="left">
          <div className="relative z-10 mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Signature Showcase</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-5xl">
                Color That Pops. Quality That Stays.
              </h2>
            </div>
            <Link
              href="/products"
              className="link-underline text-sm font-bold text-[#2563eb]"
            >
              Browse collections
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-12">
          {bentoA && (
            <Reveal direction="left" className="md:col-span-7">
              <TiltCard maxTilt={6} className="h-full rounded-[30px]">
                <Link
                  href={`/products/${bentoA.slug}`}
                  className="group relative flex min-h-[360px] h-full flex-col justify-between overflow-hidden rounded-[30px] p-8 shadow-[var(--shadow-sm)]"
                  style={{ background: getCategoryStyle(bentoA.category).bg }}
                >
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <div>
                      <p
                        className="text-xs font-extrabold uppercase tracking-[0.16em]"
                        style={{ color: getCategoryStyle(bentoA.category).accent }}
                      >
                        {bentoA.category} · #1 Bestseller
                      </p>
                      <h3 className="mt-1 text-2xl font-extrabold text-[#0f172a] sm:text-4xl">
                        {bentoA.name}
                      </h3>
                    </div>
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#0f172a] text-white shadow-lg transition-transform duration-300 group-hover:rotate-45 group-hover:scale-110">
                      <ArrowUpRight className="h-5 w-5 text-[#60a5fa]" />
                    </span>
                  </div>

                  <div className="relative my-4 h-52 sm:h-60 w-full">
                    <Image
                      src={bentoA.imageUrl}
                      alt={bentoA.name}
                      fill
                      className="object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3"
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm font-extrabold text-[#0f172a]">
                    <span>{bentoA.variants.length} vivid finishes</span>
                    <span className="rounded-full bg-[#0f172a] px-4 py-1.5 text-white tabular-nums">
                      From {formatPrice(summarizeProductVariants(bentoA.variants).minPriceCents)}
                    </span>
                  </div>
                </Link>
              </TiltCard>
            </Reveal>
          )}

          <div className="md:col-span-5 grid grid-cols-1 gap-6">
            <Reveal direction="right" delayMs={90}>
              <div className="bg-animated-cta relative overflow-hidden rounded-[30px] p-8 text-white shadow-[var(--shadow-md)]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 200 200"
                  className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44 opacity-25 animate-slow-spin"
                >
                  <path d="M30 100 A70 70 0 0 1 170 100" fill="none" stroke="#60a5fa" strokeWidth="18" />
                  <path d="M20 112 A70 70 0 0 0 160 112" fill="none" stroke="#ffffff" strokeWidth="18" />
                </svg>
                <p className="relative text-xs font-extrabold uppercase tracking-[0.18em] text-[#fef08a]">
                  Live Engine
                </p>
                <p className="relative mt-2 text-3xl font-extrabold leading-tight">
                  <AnimatedCounter target={totalVariants} /> SKUs ready to explore.
                </p>
                <Link
                  href="/admin"
                  className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-extrabold text-[#0f172a] shadow-md transition-transform hover:scale-105"
                >
                  Open Admin Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <div className="grid grid-cols-2 gap-5">
              {bentoB && (
                <Reveal direction="scale" delayMs={150}>
                  <TiltCard maxTilt={10} className="h-full rounded-[26px]">
                    <Link
                      href={`/products/${bentoB.slug}`}
                      className="group flex h-full flex-col justify-between rounded-[26px] p-5 shadow-xs"
                      style={{ background: getCategoryStyle(bentoB.category).bg }}
                    >
                      <div className="relative h-28 w-full">
                        <Image
                          src={bentoB.imageUrl}
                          alt={bentoB.name}
                          fill
                          className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                      <div className="mt-3">
                        <p className="truncate text-sm font-extrabold text-[#0f172a]">
                          {bentoB.name}
                        </p>
                        <p className="text-xs font-bold tabular-nums text-[#047857]">
                          {formatPrice(summarizeProductVariants(bentoB.variants).minPriceCents)}
                        </p>
                      </div>
                    </Link>
                  </TiltCard>
                </Reveal>
              )}

              {bentoC && (
                <Reveal direction="scale" delayMs={210}>
                  <TiltCard maxTilt={10} className="h-full rounded-[26px]">
                    <Link
                      href={`/products/${bentoC.slug}`}
                      className="group flex h-full flex-col justify-between rounded-[26px] p-5 shadow-xs"
                      style={{ background: getCategoryStyle(bentoC.category).bg }}
                    >
                      <div className="relative h-28 w-full">
                        <Image
                          src={bentoC.imageUrl}
                          alt={bentoC.name}
                          fill
                          className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                      <div className="mt-3">
                        <p className="truncate text-sm font-extrabold text-[#0f172a]">
                          {bentoC.name}
                        </p>
                        <p className="text-xs font-bold tabular-nums text-[#2563eb]">
                          {formatPrice(summarizeProductVariants(bentoC.variants).minPriceCents)}
                        </p>
                      </div>
                    </Link>
                  </TiltCard>
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. ELASTIC WOBBLE VIVID CATEGORY CIRCLES                           */}
      {/* ------------------------------------------------------------------ */}
      {filters.categories.length > 0 && (
        <section id="categories" className="container-shell scroll-mt-24 pb-24">
          <Reveal direction="up">
            <div className="mb-10 text-center">
              <p className="eyebrow">Pick Your Vibe</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
                Shop by Category
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
            {filters.categories.map((category, idx) => {
              const style = getCategoryStyle(category);
              const catProduct = products.find((p) => p.category === category);
              const count = products.filter((p) => p.category === category).length;

              return (
                <Reveal key={category} direction="scale" delayMs={idx * 70}>
                  <Link
                    href={`/products?category=${encodeURIComponent(category)}`}
                    className="group flex flex-col items-center text-center"
                  >
                    <div
                      className="hover-elastic relative aspect-square w-full overflow-hidden rounded-full p-6 shadow-md transition-shadow duration-300"
                      style={{ background: style.bg }}
                    >
                      {catProduct ? (
                        <Image
                          src={catProduct.imageUrl}
                          alt={category}
                          fill
                          className="object-contain p-5 mix-blend-multiply transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <span
                          className="flex h-full w-full items-center justify-center text-2xl font-extrabold"
                          style={{ color: style.accent }}
                        >
                          {category.slice(0, 1)}
                        </span>
                      )}
                    </div>
                    <p className="mt-4 text-sm font-extrabold text-[#0f172a] group-hover:text-[#2563eb] transition-colors">
                      {category}
                    </p>
                    <p
                      className="text-xs font-bold"
                      style={{ color: style.accent }}
                    >
                      {count} {count === 1 ? "line" : "lines"}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 5. INTERACTIVE FILTERABLE COLLECTION TABS                          */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-shell pb-24">
        <Reveal direction="up">
          <FeaturedTabs products={products} categories={filters.categories} />
        </Reveal>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 6. ANIMATED EMERALD-TO-VIOLET INTERACTIVE SPOTLIGHT                */}
      {/* ------------------------------------------------------------------ */}
      {spotlightProduct && (
        <section id="spotlight" className="scroll-mt-20">
          <CursorSpotlight
            glowColor="rgba(255, 255, 255, 0.18)"
            className="bg-animated-spotlight text-white"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 72"
              preserveAspectRatio="none"
              className="block w-full h-12 sm:h-16 -mt-px fill-[#f8fafc]"
            >
              <path d="M0,0 L1440,0 L1440,26 C1080,82 360,-4 0,50 Z" />
            </svg>

            <div className="container-shell py-16 md:py-24">
              <Reveal direction="scale">
                <SpotlightInteractive product={spotlightProduct} />
              </Reveal>
            </div>

            <svg
              aria-hidden="true"
              viewBox="0 0 1440 72"
              preserveAspectRatio="none"
              className="block w-full h-12 sm:h-16 -mb-px fill-[#f1f5f9]"
            >
              <path d="M0,22 C420,76 1020,0 1440,54 L1440,72 L0,72 Z" />
            </svg>
          </CursorSpotlight>
        </section>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* 7. CLEAN SLATE HORIZONTAL SCROLLABLE SHELF                         */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-[#f1f5f9] py-20 md:py-24">
        <div className="container-shell">
          <Reveal direction="right">
            <ScrollShelf
              eyebrow="Full Lineup"
              title="Swipe the Complete Drop"
              subtitle="Use the arrows or scroll horizontally across every active colorway."
              action={
                <Link
                  href="/products?sort=newest"
                  className="link-underline text-sm font-bold text-[#2563eb] whitespace-nowrap"
                >
                  See all
                </Link>
              }
            >
              {products.map((product) => (
                <div
                  key={`shelf-${product.id}`}
                  className="w-[270px] shrink-0 snap-start sm:w-[300px]"
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </ScrollShelf>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 8. BOLD GRADIENT METRIC PILLARS                                    */}
      {/* ------------------------------------------------------------------ */}
      <section id="story" className="scroll-mt-20 container-shell py-24">
        <Reveal direction="up">
          <div className="mb-12 max-w-2xl space-y-3">
            <p className="eyebrow">Built Different</p>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-5xl">
              Numbers that back every single detail.
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STORY_PILLARS.map((pillar, idx) => (
            <Reveal key={pillar.title} direction="scale" delayMs={idx * 100}>
              <TiltCard maxTilt={8} className="h-full rounded-[28px]">
                <div
                  className="h-full rounded-[28px] p-8 text-white shadow-[var(--shadow-md)] space-y-4"
                  style={{ background: pillar.gradient }}
                >
                  <p className="text-5xl font-extrabold tracking-tight">
                    <AnimatedCounter target={pillar.num} suffix={pillar.suffix} />
                  </p>
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-white/80">
                    {pillar.label}
                  </p>
                  <h3 className="text-xl font-extrabold">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed text-white/90">
                    {pillar.desc}
                  </p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 9. ONEAUX AI LOGO SHOWCASE BAND                                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative overflow-hidden bg-[#0f172a] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-[#2563eb]/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#64748b]/20 blur-3xl"
        />

        <div className="container-shell relative py-20 md:py-24">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <Reveal direction="left" className="flex justify-center lg:col-span-5 lg:justify-start">
              <TiltCard maxTilt={8} className="rounded-[24px]">
                <div className="rounded-[24px] bg-black px-9 py-8 ring-1 ring-white/15 shadow-2xl">
                  <BrandLogo variant="full" className="w-60 sm:w-64" />
                </div>
              </TiltCard>
            </Reveal>

            <Reveal direction="right" delayMs={120} className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d4a04a]">
                {BRAND_CONFIG.tagline}
              </p>
              <h2 className="text-3xl font-extrabold leading-tight sm:text-5xl">
                Ready for customers.{" "}
                <span className="text-animated-gradient">Ready to scale.</span>
              </h2>
              <p className="max-w-2xl text-base leading-relaxed text-white/80">
                Full Next.js App Router storefront with live Prisma database,
                user login, variant analytics, admin CRUD, and Stripe checkout.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/login">
                  <Button variant="secondary" size="lg">
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/admin">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-full border-2 border-white/35 px-7 py-3.5 text-sm font-bold text-white transition-all hover:bg-white hover:text-[#0b1026] hover:scale-105 cursor-pointer"
                  >
                    Open Dashboard
                  </button>
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 10. VIVID GRADIENT CUSTOMER REVIEWS                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="container-shell py-24 space-y-12">
        <Reveal direction="up">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Real Feedback</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
                Loved Everywhere It Lands
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-4 py-2 text-sm font-extrabold text-[#92400e]">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]" />
              ))}
              <span className="ml-1">4.9 / 5</span>
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {REVIEWS.map((review, idx) => (
            <Reveal key={review.author} direction="scale" delayMs={idx * 90}>
              <TiltCard maxTilt={7} className="h-full rounded-[26px]">
                <figure
                  className="flex h-full flex-col justify-between gap-6 rounded-[22px] border border-[#e2e8f0] p-7 shadow-xs"
                  style={{ background: review.bg }}
                >
                  <div className="space-y-3">
                    <div className="flex gap-0.5">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-[#f59e0b] text-[#f59e0b]"
                        />
                      ))}
                    </div>
                    <blockquote className="text-base font-medium leading-relaxed text-[#0f172a]">
                      &ldquo;{review.quote}&rdquo;
                    </blockquote>
                  </div>
                  <figcaption>
                    <p className="text-sm font-extrabold text-[#0f172a]">
                      {review.author}
                    </p>
                    <p className="text-xs font-semibold" style={{ color: review.accent }}>
                      {review.role} · {review.product}
                    </p>
                  </figcaption>
                </figure>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 11. CRISP FAQ ACCORDION                                            */}
      {/* ------------------------------------------------------------------ */}
      <section id="faq" className="scroll-mt-20 bg-[#f1f5f9] py-20 md:py-24">
        <div className="container-shell">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <Reveal direction="left" className="lg:col-span-4 space-y-3">
              <p className="eyebrow">Good to Know</p>
              <h2 className="text-3xl font-extrabold tracking-tight text-[#0f172a]">
                Common Questions
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Quick answers on login accounts, variants, checkout, and
                catalog editing.
              </p>
            </Reveal>

            <Reveal direction="right" delayMs={100} className="lg:col-span-8 space-y-3">
              {FAQS.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl bg-white border border-[#e2e8f0] px-6 py-1 shadow-xs transition-all open:border-[#2563eb]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-base font-bold text-[#0f172a] hover:text-[#2563eb] transition-colors">
                    <span>{item.q}</span>
                    <span className="shrink-0 text-[#2563eb]">
                      <Plus className="h-5 w-5 group-open:hidden" />
                      <Minus className="h-5 w-5 hidden group-open:block" />
                    </span>
                  </summary>
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {item.a}
                  </p>
                </details>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 12. EXPLOSIVE ANIMATED GRADIENT NEWSLETTER BAND                    */}
      {/* ------------------------------------------------------------------ */}
      <section className="bg-animated-cta py-20 text-white">
        <div className="container-shell">
          <Reveal direction="scale">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-lg space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#93c5fd]">
                  Stay in the Loop
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                  Fresh drops &amp; bold finishes.
                </h2>
                <p className="text-sm font-medium text-white/90">
                  Occasional notes whenever limited colorways and restocks land.
                </p>
              </div>
              <NewsletterSignup />
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
