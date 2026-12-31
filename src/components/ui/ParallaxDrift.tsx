"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ParallaxDriftProps {
  children: ReactNode;
  speed?: number;
  className?: string;
}

/** Smooth scroll-linked parallax drift powered by requestAnimationFrame. */
export function ParallaxDrift({
  children,
  speed = 0.08,
  className = "",
}: ParallaxDriftProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;

    function update() {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const offset = (rect.top + rect.height / 2 - viewportCenter) * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
