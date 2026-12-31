import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { BRAND_CONFIG } from "@/lib/brand";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#0f172a] text-white">
      <div className="h-[2px] w-full bg-gradient-to-r from-[#2563eb] via-[#60a5fa] to-[#d4a04a]" />
      <div className="container-shell py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogo variant="full" className="w-52" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">
              {BRAND_CONFIG.description}
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-7">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#ffb703]">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/products" className="hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/products?sort=newest" className="hover:text-white transition-colors">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/#categories" className="hover:text-white transition-colors">
                  Categories
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#ffb703]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Register
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#ffb703]">
              Connect
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li className="break-all">{BRAND_CONFIG.contactEmail}</li>
              <li className="text-xs text-white/55">{BRAND_CONFIG.supportHours}</li>
              <li className="flex gap-4 pt-1">
                {BRAND_CONFIG.socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    className="text-xs text-white/65 hover:text-[#ffb703] transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>
            © {year} {BRAND_CONFIG.name} {BRAND_CONFIG.suffix}. All rights reserved.
          </p>
          <p className="uppercase tracking-[0.14em] text-[10px] text-[#ffb703]">
            {BRAND_CONFIG.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
