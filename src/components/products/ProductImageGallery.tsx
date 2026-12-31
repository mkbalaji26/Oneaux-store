"use client";

import { useState } from "react";
import Image from "next/image";

interface ProductImageGalleryProps {
  images: string[];
  alt: string;
  activeImage?: string | null;
}

export function ProductImageGallery({
  images,
  alt,
  activeImage,
}: ProductImageGalleryProps) {
  const uniqueImages = Array.from(
    new Set([activeImage, ...images].filter((src): src is string => Boolean(src)))
  );
  const [selected, setSelected] = useState<string>(uniqueImages[0] ?? "");
  const displaySrc = activeImage && uniqueImages.includes(activeImage)
    ? activeImage
    : selected || uniqueImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
        {displaySrc && (
          <Image src={displaySrc} alt={alt} fill className="object-cover" priority />
        )}
      </div>

      {uniqueImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
          {uniqueImages.map((src, idx) => {
            const isCurrent = src === displaySrc;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setSelected(src)}
                className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-md)] border-2 transition-colors cursor-pointer bg-[var(--surface-muted)] ${
                  isCurrent
                    ? "border-[var(--brand-primary)]"
                    : "border-transparent hover:border-[var(--border-strong)]"
                }`}
                aria-label={`View image ${idx + 1}`}
              >
                <Image src={src} alt={`${alt} view ${idx + 1}`} fill className="object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
