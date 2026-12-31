"use client";

import { useState, type MouseEvent, type ReactNode } from "react";

interface CursorSpotlightProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
}

/** Interactive radiant glow following the cursor across hero / feature sections. */
export function CursorSpotlight({
  children,
  className = "",
  glowColor = "rgba(255, 183, 3, 0.26)",
}: CursorSpotlightProps) {
  const [pos, setPos] = useState({ x: 55, y: 40 });

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }

  return (
    <div onMouseMove={handleMove} className={`relative overflow-hidden ${className}`}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(520px circle at ${pos.x}% ${pos.y}%, ${glowColor} 0%, transparent 65%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
