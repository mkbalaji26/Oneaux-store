"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  }

  if (submitted) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-3 text-sm font-semibold text-white">
        <Check className="h-4 w-4 text-[#e7c47a] shrink-0" />
        <span>You are subscribed — watch for new drops.</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full max-w-md flex-col gap-3 sm:flex-row"
    >
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@domain.com"
        className="flex-1 rounded-full bg-white/12 px-5 py-3.5 text-sm text-white placeholder:text-white/60 focus:bg-white/20 focus:outline-none transition-colors"
      />
      <button
        type="submit"
        className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-[#0f172a] transition-all hover:bg-[#eff6ff] hover:scale-[1.02] cursor-pointer whitespace-nowrap"
      >
        Join
        <ArrowRight className="h-4 w-4 text-[#2563eb]" />
      </button>
    </form>
  );
}
