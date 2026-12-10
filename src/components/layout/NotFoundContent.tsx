import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { PUBLISHED_LOCALITIES } from "@/content/localities";

export function NotFoundContent() {
  const areas = PUBLISHED_LOCALITIES.slice(0, 8);
  return (
    <section className="relative overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute left-1/2 top-24 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full border border-champagne/25" aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-36 h-[22rem] w-[22rem] -translate-x-1/2 rounded-full border border-champagne/15" aria-hidden />
      <div className="container-x relative mx-auto max-w-2xl text-center">
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-4 display-lg text-charcoal">This page has moved or no longer exists</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          If you were looking for a particular property, it may have been sold, rented or taken off the market. Tell us what you need and a
          consultant will suggest similar options.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/share-requirement/" size="lg">
            Share your requirement
          </ButtonLink>
          <ButtonLink href="/properties/" variant="secondary" size="lg">
            Browse properties
          </ButtonLink>
          <ButtonLink href="/" variant="ghost" size="lg">
            Go to the homepage
          </ButtonLink>
        </div>
        <nav aria-label="Popular areas" className="mt-12">
          <p className="eyebrow">Popular areas</p>
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {areas.map((l) => (
              <li key={l.slug}>
                <Link href={`/areas/${l.slug}/`} className="inline-flex rounded-full border border-border bg-white px-4 py-2 text-sm text-forest hover:border-forest/40">
                  {l.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
