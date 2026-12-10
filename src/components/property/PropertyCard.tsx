import Image from "next/image";
import Link from "next/link";
import type { PublicProperty } from "@/lib/properties/public";
import { formatArea, formatINR } from "@/lib/format";
import { propertyTypeLabel, transactionLabel } from "@/lib/constants";
import { Photo } from "@/components/ui/Photo";
import { photoForType } from "@/content/images";
import { IconArea, IconArrowRight, IconBath, IconBed, IconMapPin } from "@/components/ui/icons";

export function priceText(p: Pick<PublicProperty, "priceOnRequest" | "priceAmount" | "priceLabel" | "transactionType">): string {
  if (p.priceLabel) return p.priceLabel;
  if (p.priceOnRequest || p.priceAmount === null) return "Price on request";
  return formatINR(p.priceAmount, { perMonth: p.transactionType !== "sale" });
}

/** No photographs yet: a representative photo of the property type, clearly marked as such. */
export function MediaPlaceholder({ type, label = "Photos on request", className = "", sizes = "(min-width: 1024px) 33vw, 100vw" }: { type: string; label?: string; className?: string; sizes?: string }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <Photo slot={photoForType(type)} alt="" label="none" sizes={sizes} />
      <span className="absolute bottom-3 left-3 rounded-full bg-forest-deep/75 px-3 py-1 text-[0.7rem] font-medium text-ivory backdrop-blur-sm">
        Representative image · {label}
      </span>
    </div>
  );
}

export function PropertyCard({ p, priority = false }: { p: PublicProperty; priority?: boolean }) {
  const specs = [
    p.bedrooms ? { icon: IconBed, text: `${p.bedrooms} ${p.bedrooms === 1 ? "Bed" : "Beds"}` } : null,
    p.bathrooms ? { icon: IconBath, text: `${p.bathrooms} ${p.bathrooms === 1 ? "Bath" : "Baths"}` } : null,
    p.areaValue ? { icon: IconArea, text: formatArea(p.areaValue, p.areaUnit) } : null,
  ].filter(Boolean) as { icon: typeof IconBed; text: string }[];

  return (
    <article className="group lift relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-[var(--shadow-card)]">
      <div className="zoom-img relative aspect-[4/3] overflow-hidden">
        {p.coverImageUrl ? (
          <Image
            src={p.coverImageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
            priority={priority}
          />
        ) : (
          <MediaPlaceholder type={p.propertyType} />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest shadow-sm">
          {transactionLabel(p.transactionType)}
        </span>
        {p.isFeatured && (
          <span className="absolute right-3 top-3 rounded-full bg-champagne px-3 py-1 text-xs font-semibold text-forest-deep shadow-sm">Featured</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <p className="font-display text-[1.45rem] leading-none text-forest">{priceText(p)}</p>
        <h3 className="mt-3 text-[1.02rem] font-semibold leading-snug text-charcoal">
          <Link href={`/property/${p.slug}/`} className="after:absolute after:inset-0 after:content-['']">
            {p.title}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <IconMapPin size={15} className="shrink-0 text-gold-ink" />
          {p.subLocality ? `${p.subLocality}, ` : ""}
          {p.localityName} · {propertyTypeLabel(p.propertyType)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          {specs.length > 0 ? (
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-charcoal/85">
              {specs.map((s) => (
                <li key={s.text} className="flex items-center gap-1.5">
                  <s.icon size={16} className="text-gold-ink" /> {s.text}
                </li>
              ))}
            </ul>
          ) : (
            <span className="text-xs text-muted">{p.code}</span>
          )}
          <span className="arrow-dot h-10 w-10 shrink-0 bg-forest text-white" aria-hidden>
            <IconArrowRight size={16} />
          </span>
        </div>
      </div>
    </article>
  );
}
