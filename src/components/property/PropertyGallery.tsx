"use client";

import Image from "next/image";
import { useState } from "react";
import { MediaPlaceholderClient } from "./MediaPlaceholderClient";

export interface GalleryImage {
  url: string;
  alt: string;
}

export function PropertyGallery({ images, type, title }: { images: GalleryImage[]; type: string; title: string }) {
  const [active, setActive] = useState(0);
  if (!images.length) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem]">
        <MediaPlaceholderClient type={type} label="Photographs shared on request" />
      </div>
    );
  }
  const current = images[Math.min(active, images.length - 1)];
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-forest">
        <Image src={current.url} alt={current.alt || title} fill priority sizes="(min-width: 1024px) 66vw, 100vw" className="object-cover" />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActive((a) => (a - 1 + images.length) % images.length)}
              className="press absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-forest shadow"
              aria-label="Previous photo"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => setActive((a) => (a + 1) % images.length)}
              className="press absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-forest shadow"
              aria-label="Next photo"
            >
              →
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-forest-deep/80 px-3 py-1 text-xs text-ivory" aria-live="polite">
              {active + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto" aria-label="Photos">
          {images.map((img, i) => (
            <li key={img.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                className={`relative block h-16 w-24 overflow-hidden rounded-lg border-2 ${i === active ? "border-champagne" : "border-transparent opacity-75 hover:opacity-100"}`}
              >
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
