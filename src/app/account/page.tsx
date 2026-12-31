import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, ShoppingBag, ShieldCheck, UserCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Badge } from "@/components/ui/Badge";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Account",
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="container-shell py-14 max-w-4xl space-y-10">
      {/* Header profile banner */}
      <div
        className="flex flex-wrap items-center justify-between gap-6 rounded-[24px] p-8 text-white shadow-[var(--shadow-sm)]"
        style={{
          background: "linear-gradient(125deg, #0f172a 0%, #1e3a8a 100%)",
        }}
      >
        <div className="flex items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e7c47a] text-xl font-extrabold text-[#142235]">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight">{user.name}</h1>
              <Badge tone="accent">{user.role === "admin" ? "Admin" : "Member"}</Badge>
            </div>
            <p className="mt-1 text-sm text-white/75">{user.email}</p>
          </div>
        </div>

        <div className="rounded-full bg-white">
          <SignOutButton />
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/products"
          className="group rounded-[22px] bg-[#f6ebd4] p-6 transition-transform duration-300 hover:-translate-y-1"
        >
          <ShoppingBag className="h-6 w-6 text-[#a97723]" />
          <h2 className="mt-4 text-lg font-bold text-[#142235]">Browse Catalog</h2>
          <p className="mt-1 text-xs text-[#5d4a26]">
            Explore collections and configure color, size, or material variants.
          </p>
        </Link>

        <div className="rounded-[22px] bg-[#ddece5] p-6">
          <UserCheck className="h-6 w-6 text-[#24614d]" />
          <h2 className="mt-4 text-lg font-bold text-[#142235]">Session Active</h2>
          <p className="mt-1 text-xs text-[#2b5245]">
            Secured with salted scrypt password hashing and an httpOnly session cookie.
          </p>
        </div>

        {user.role === "admin" ? (
          <Link
            href="/admin"
            className="group rounded-[22px] bg-[#f6e4db] p-6 transition-transform duration-300 hover:-translate-y-1"
          >
            <LayoutDashboard className="h-6 w-6 text-[#b84e2a]" />
            <h2 className="mt-4 text-lg font-bold text-[#142235]">Admin Dashboard</h2>
            <p className="mt-1 text-xs text-[#703620]">
              Add, edit, and remove products, SKUs, and variant stock.
            </p>
          </Link>
        ) : (
          <div className="rounded-[22px] bg-[#e2eaf3] p-6">
            <ShieldCheck className="h-6 w-6 text-[#294b73]" />
            <h2 className="mt-4 text-lg font-bold text-[#142235]">Stripe Checkout</h2>
            <p className="mt-1 text-xs text-[#314c6b]">
              Server-verified payment protection on every order.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
