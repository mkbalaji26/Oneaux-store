"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingBag, User, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { BRAND_CONFIG } from "@/lib/brand";
import { useAuth } from "@/components/auth/AuthProvider";
import { useCart } from "@/components/cart/CartProvider";

const NAV_LINKS = [
  { href: "/products", label: "Catalog" },
  { href: "/#categories", label: "Categories" },
  { href: "/#spotlight", label: "Spotlight" },
  { href: "/#story", label: "Story" },
  { href: "/admin", label: "Dashboard" },
];

export function Header() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { totalItems, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0f172a]/95 text-white backdrop-blur-lg">
      {BRAND_CONFIG.announcement && (
        <div className="bg-[#090d16] px-4 py-1.5 text-center text-[11px] font-medium tracking-[0.06em] text-slate-300">
          {BRAND_CONFIG.announcement}
        </div>
      )}

      <div className="container-shell flex h-[var(--header-height)] items-center justify-between gap-6">
        <Link
          href="/"
          className="group shrink-0 transition-transform duration-300 hover:scale-[1.03]"
          aria-label={`${BRAND_CONFIG.name} ${BRAND_CONFIG.suffix} home`}
        >
          <BrandLogo variant="compact" />
        </Link>

        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = !link.href.includes("#") && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`link-underline py-1 text-[13px] font-semibold tracking-wide transition-colors ${
                  active ? "text-[#ffb703]" : "text-white/85 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <Link
              href="/account"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/25 transition-all hover:scale-105"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#ffb703] text-[10px] font-extrabold text-[#0b1026]">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-1.5 text-xs font-semibold text-white hover:border-[#ffb703] hover:text-[#ffb703] transition-all hover:scale-105"
            >
              <User className="h-3.5 w-3.5" />
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={openCart}
            className="btn-shimmer inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-[#1d4ed8] hover:scale-105 cursor-pointer shadow-[var(--shadow-glow-coral)]"
            aria-label={`Open bag (${totalItems} items)`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-[#2563eb] tabular-nums">
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-full p-2 text-white hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <ScrollProgress />

      {mobileOpen && (
        <nav className="bg-[#0b1026] px-5 py-4 md:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active = !link.href.includes("#") && pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${
                    active ? "bg-white/15 text-[#ffb703]" : "text-white/90"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href={user ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="mt-1 rounded-xl bg-[#2563eb] px-3 py-2.5 text-sm font-semibold text-white"
            >
              {user ? `Account (${user.name.split(" ")[0]})` : "Sign In / Register"}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
