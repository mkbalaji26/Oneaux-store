"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { useAuth } from "./AuthProvider";
import { Button } from "@/components/ui/Button";

interface AuthFormProps {
  mode: "login" | "register";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const { setUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      setUser(data.user);
      router.push(data.user?.role === "admin" ? "/admin" : "/account");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <div className="container-shell py-12 md:py-20">
      <div className="mx-auto grid max-w-5xl grid-cols-1 overflow-hidden rounded-[28px] bg-white shadow-[var(--shadow-md)] lg:grid-cols-12">
        {/* Left brand panel inspired by Oneaux AI logo arcs */}
        <div
          className="relative flex flex-col justify-between overflow-hidden p-8 text-white sm:p-12 lg:col-span-5"
          style={{
            background:
              "linear-gradient(155deg, #0f172a 0%, #1e293b 60%, #1e3a8a 100%)",
          }}
        >
          {/* Decorative interlocking arc motif echoing the logo */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 320"
            className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 opacity-15"
          >
            <path
              d="M60 160 A100 100 0 0 1 260 160"
              fill="none"
              stroke="#c59a47"
              strokeWidth="28"
            />
            <path
              d="M35 178 A100 100 0 0 0 235 178"
              fill="none"
              stroke="#d8dee7"
              strokeWidth="28"
            />
          </svg>

          <div className="relative z-10">
            <div className="inline-block rounded-2xl bg-black/90 px-5 py-4">
              <BrandLogo variant="full" className="w-40" />
            </div>
          </div>

          <div className="relative z-10 mt-12 space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#e7c47a]">
              {mode === "login" ? "Welcome Back" : "Join Oneaux AI"}
            </p>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
              {mode === "login"
                ? "Sign in to manage orders & preferences."
                : "Create your account in seconds."}
            </h1>
            <p className="text-sm leading-relaxed text-white/75">
              Save your favorite variants, track Stripe-verified orders, and
              unlock faster checkout across every collection.
            </p>
          </div>
        </div>

        {/* Right form panel */}
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7">
          <div className="mx-auto w-full max-w-md space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-[#142235]">
                {mode === "login" ? "Sign in" : "Create account"}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {mode === "login" ? (
                  <>
                    New here?{" "}
                    <Link
                      href="/register"
                      className="font-semibold text-[#c85a32] hover:underline"
                    >
                      Create a free account
                    </Link>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="font-semibold text-[#c85a32] hover:underline"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl bg-[var(--status-out-stock-bg)] p-3.5 text-xs font-medium text-[var(--status-out-stock-fg)]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-xs font-semibold text-[#142235]"
                  >
                    Full name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-page)] py-3 pl-10 pr-4 text-sm text-[#142235] placeholder:text-[var(--text-muted)] focus:border-[#c85a32] focus:bg-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-semibold text-[#142235]"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-page)] py-3 pl-10 pr-4 text-sm text-[#142235] placeholder:text-[var(--text-muted)] focus:border-[#c85a32] focus:bg-white focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-semibold text-[#142235]"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={mode === "register" ? 6 : 1}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      mode === "register" ? "At least 6 characters" : "Enter your password"
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-page)] py-3 pl-10 pr-11 text-sm text-[#142235] placeholder:text-[var(--text-muted)] focus:border-[#c85a32] focus:bg-white focus:outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[#142235] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                {submitting
                  ? mode === "login"
                    ? "Signing in..."
                    : "Creating account..."
                  : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {/* Quick demo account fillers on Login */}
            {mode === "login" && (
              <div className="rounded-2xl bg-[#f3ede2] p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a5838]">
                  Demo Accounts (Click to autofill)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo("demo@oneaux.example", "demo1234")}
                    className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#142235] shadow-2xs hover:bg-[#142235] hover:text-white transition-colors cursor-pointer"
                  >
                    Customer Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("admin@oneaux.example", "admin1234")}
                    className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#c85a32] shadow-2xs hover:bg-[#c85a32] hover:text-white transition-colors cursor-pointer"
                  >
                    Admin Demo
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
