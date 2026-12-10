import Link from "next/link";
import type { Locality } from "@/content/types";
import { Photo } from "@/components/ui/Photo";
import { REGION_PHOTO } from "@/content/images";
import { IconArrowRight } from "@/components/ui/icons";

export function LocalityCard({ l, count, size = "md" }: { l: Locality; count?: number; size?: "md" | "lg" }) {
  return (
    <Link
      href={`/areas/${l.slug}/`}
      className={`group lift relative flex h-full flex-col justify-end overflow-hidden rounded-[1.5rem] text-white shadow-[var(--shadow-card)] ${
        size === "lg" ? "min-h-[20rem]" : "min-h-[15rem]"
      }`}
    >
      <div className="zoom-img absolute inset-0">
        <Photo slot={REGION_PHOTO[l.region] ?? "region-south-delhi"} alt="" label="none" sizes={size === "lg" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/35 to-transparent" aria-hidden />
      <div className={`relative ${size === "lg" ? "p-7" : "p-6"}`}>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-champagne-soft">{l.city}</p>
        <h3 className={`mt-1 font-display text-white ${size === "lg" ? "text-3xl" : "text-2xl"}`}>{l.name}</h3>
        <p className="mt-2 line-clamp-2 max-w-sm text-sm leading-relaxed text-white/80">{l.tagline}</p>
        <p className="mt-4 flex items-center justify-between border-t border-white/20 pt-3 text-sm">
          <span className="text-white/85">{count ? `${count} live listing${count === 1 ? "" : "s"}` : "Area guide & enquiries"}</span>
          <span className="arrow-dot h-9 w-9 bg-white text-forest" aria-hidden>
            <IconArrowRight size={16} />
          </span>
        </p>
      </div>
    </Link>
  );
}
