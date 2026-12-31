"use client";

import { useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface ScrollShelfProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  action?: ReactNode;
}

export function ScrollShelf({
  eyebrow,
  title,
  subtitle,
  children,
  action,
}: ScrollShelfProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  function scrollByDirection(dir: "left" | "right") {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-4">
          {action}
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByDirection("left")}
              aria-label="Scroll left"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--text-primary)] shadow-xs transition-all hover:bg-[var(--brand-primary)] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection("right")}
              aria-label="Scroll right"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--text-primary)] shadow-xs transition-all hover:bg-[var(--brand-primary)] hover:text-white cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 no-scrollbar scroll-smooth"
      >
        {children}
      </div>
    </div>
  );
}
