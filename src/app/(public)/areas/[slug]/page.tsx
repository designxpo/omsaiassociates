import type { Metadata } from "next";
import { ReadMore } from "@/components/ui/ReadMore";
import { firstSentence } from "@/lib/format";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Photo } from "@/components/ui/Photo";
import { REGION_PHOTO, photoForType } from "@/content/images";
import { LocalityCard } from "@/components/sections/LocalityCard";
import { PropertyCard } from "@/components/property/PropertyCard";
import { BriefSection } from "@/components/sections/BriefSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { ArticleCard } from "@/components/sections/home";
import { ButtonLink } from "@/components/ui/Button";
import { IconCheck } from "@/components/ui/icons";
import { LOCALITIES, PUBLISHED_LOCALITIES, getLocality, localitiesInRegion } from "@/content/localities";
import { REGIONS, getRegion } from "@/content/regions";
import { getAllArticles } from "@/lib/content/articles";
import { propertyTypeLabel } from "@/lib/constants";
import { getLocalityCounts, searchProperties } from "@/lib/properties/public";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return [...REGIONS.map((r) => ({ slug: r.slug })), ...PUBLISHED_LOCALITIES.map((l) => ({ slug: l.slug }))];
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const region = getRegion(slug);
  if (region) return pageMetadata({ title: region.seoTitle, description: region.seoDescription, path: `/areas/${slug}/` });
  const l = getLocality(slug);
  if (!l || !l.published) return {};
  return pageMetadata({ title: l.seoTitle, description: l.seoDescription, path: `/areas/${slug}/` });
}

async function safeListings(locality: string) {
  try {
    return await searchProperties({ locality }, { pageSize: 6 });
  } catch {
    return { items: [], total: 0, page: 1, pages: 1 };
  }
}

export default async function AreaPage({ params }: { params: Params }) {
  const { slug } = await params;
  const region = getRegion(slug);
  if (region) return <RegionView slug={slug} />;
  const l = getLocality(slug);
  if (!l || !l.published) notFound();

  const r = getRegion(l.region)!;
  const listings = await safeListings(l.slug);
  const nearby = l.nearby.map((s) => getLocality(s)).filter((x) => x && x.published) as typeof LOCALITIES;
  const articles = (await getAllArticles()).filter((a) => a.relatedLocalities.includes(l.slug)).slice(0, 3);

  return (
    <>
      <section className="pt-3 md:pt-5">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-forest-deep px-6 pb-32 pt-10 text-ivory md:px-12 md:pb-40 md:pt-12">
            <Photo slot={REGION_PHOTO[l.region] ?? "region-south-delhi"} alt="" label="none" priority sizes="100vw" className="hero-settle" />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest-deep/75 to-forest-deep/25" aria-hidden />
            <div className="relative">
              <Breadcrumbs
                light
                items={[
                  { name: "Areas", href: "/areas/" },
                  { name: r.name, href: `/areas/${r.slug}/` },
                  { name: l.name, href: `/areas/${l.slug}/` },
                ]}
              />
              <p className="chip chip-light mt-8">{l.city} · {r.name}</p>
              <h1 className="mt-3 max-w-3xl display-lg">Property in {l.name}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ivory/85">{firstSentence(l.summary)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={`/buy/?locality=${l.slug}`} variant="gold">
                  Buy in {l.name}
                </ButtonLink>
                <ButtonLink href={`/rent/?locality=${l.slug}`} variant="outline-light">
                  Rent in {l.name}
                </ButtonLink>
                <ButtonLink href="/sell-property/" variant="outline-light">
                  Sell or rent out
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="prose-osa text-[1.05rem] text-charcoal lg:col-span-7">
            <h2 className="font-display text-3xl text-forest">Living in {l.name}</h2>
            <ReadMore paragraphs={l.intro} label={`More about ${l.name}`} />
          </div>
          <aside className="lg:col-span-5">
            <div className="card p-6">
              <h2 className="font-display text-xl text-forest">Property you&rsquo;ll find here</h2>
              <ul className="mt-4 grid grid-cols-2 gap-3">
                {l.propertyMix.map((t) => (
                  <li key={t}>
                    <Link href={`/properties/?locality=${l.slug}&type=${t}`} className="flex h-full flex-col items-start gap-2 rounded-xl border border-border p-3 text-sm text-forest hover:border-champagne/70">
                      <span className="relative block h-12 w-full overflow-hidden rounded-lg">
                        <Photo slot={photoForType(t)} alt="" label="none" sizes="160px" />
                      </span>
                      {propertyTypeLabel(t)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <div className="container-x mt-10 grid gap-4 md:grid-cols-3">
          {l.highlights.map((h) => (
            <div key={h.title} className="rounded-[var(--radius-card)] border border-border bg-white p-6">
              <h3 className="font-display text-xl text-forest">{h.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{h.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface py-14 md:py-20" aria-labelledby="live-h">
        <div className="container-x">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="live-h" className="text-3xl text-forest md:text-4xl">
                Properties in {l.name}
              </h2>
              <p className="mt-2 text-muted">
                {listings.total > 0
                  ? "Verified listings currently on our books."
                  : `We don't have a public listing in ${l.name} right now — most homes here are shared privately. Share your requirement and we'll check current availability.`}
              </p>
            </div>
            {listings.total > 6 && (
              <Link href={`/properties/?locality=${l.slug}`} className="text-sm font-medium text-forest underline-offset-4 hover:underline">
                View all {listings.total} →
              </Link>
            )}
          </div>
          {listings.total > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.items.map((p) => (
                <PropertyCard key={p.id} p={p} />
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <ButtonLink href="#share-requirement">Share your {l.name} requirement</ButtonLink>
            </div>
          )}
        </div>
      </section>

      <section className="py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Before you commit</p>
            <h2 className="mt-3 text-3xl text-forest">What to check in {l.name}</h2>
            <ul className="mt-6 space-y-3">
              {l.checks.map((c) => (
                <li key={c} className="flex items-start gap-3 text-[0.98rem] leading-relaxed text-charcoal">
                  <IconCheck size={18} className="mt-1 shrink-0 text-gold-ink" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[1.5rem] bg-forest-deep p-7 text-ivory md:p-10">
            <p className="eyebrow !text-champagne">For owners</p>
            <h2 className="mt-3 font-display text-3xl">Selling or renting out in {l.name}?</h2>
            <p className="mt-4 leading-relaxed text-ivory/80">{l.sellerNote}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/sell-property/" variant="gold">
                Sell your property
              </ButtonLink>
              <ButtonLink href="/sell-property/?mode=rent-out" variant="outline-light">
                Rent it out
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <FAQSection faqs={l.faqs} title={`${l.name}: common questions`} className="bg-surface" />

      {nearby.length > 0 && (
        <section className="py-14 md:py-20">
          <div className="container-x">
            <h2 className="text-3xl text-forest">Nearby areas</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {nearby.slice(0, 4).map((n) => (
                <LocalityCard key={n.slug} l={n} />
              ))}
            </div>
          </div>
        </section>
      )}

      {articles.length > 0 && (
        <section className="pb-6">
          <div className="container-x">
            <h2 className="text-3xl text-forest">Guides for {l.name}</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {articles.map((a) => (
                <ArticleCard key={a.slug} slug={a.slug} title={a.title} description={a.description} category={a.category} date={a.publishedAt} minutes={a.readingMinutes} />
              ))}
            </div>
          </div>
        </section>
      )}

      <BriefSection
        title={`Looking in ${l.name}?`}
        lede={`Tell us what you need in ${l.name} or nearby. We'll check current availability with owners and our broker network, including homes that are not publicly listed.`}
        defaults={{ localitySlug: l.slug }}
        placement={`area_${l.slug}`}
      />
    </>
  );
}

async function RegionView({ slug }: { slug: string }) {
  const r = getRegion(slug)!;
  const locs = localitiesInRegion(r.slug);
  const [counts, listings] = await Promise.all([getLocalityCounts(), safeListings(r.slug)]);
  return (
    <>
      <section className="pt-3 md:pt-5">
        <div className="container-x">
          <div className="relative overflow-hidden rounded-[2rem] bg-forest-deep px-6 pb-32 pt-10 text-ivory md:px-12 md:pb-40 md:pt-12">
            <Photo slot={REGION_PHOTO[r.slug] ?? "region-south-delhi"} alt="" label="none" priority sizes="100vw" className="hero-settle" />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest-deep/75 to-forest-deep/25" aria-hidden />
            <div className="relative">
              <Breadcrumbs
                light
                items={[
                  { name: "Areas", href: "/areas/" },
                  { name: r.name, href: `/areas/${r.slug}/` },
                ]}
              />
              <h1 className="mt-8 max-w-3xl display-lg">Property in {r.name}</h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ivory/85">{firstSentence(r.summary)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={`/buy/?locality=${r.slug}`} variant="gold">
                  Buy in {r.name}
                </ButtonLink>
                <ButtonLink href={`/rent/?locality=${r.slug}`} variant="outline-light">
                  Rent in {r.name}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="py-14 md:py-20">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="prose-osa text-[1.05rem] lg:col-span-7">
            <ReadMore paragraphs={r.intro} label={`More about ${r.name}`} />
          </div>
          <aside className="lg:col-span-5">
            <div className="card p-6">
              <h2 className="font-display text-xl text-forest">Localities in {r.name}</h2>
              <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {locs.map((l) => (
                  <li key={l.slug}>
                    <Link href={`/areas/${l.slug}/`} className="text-forest underline-offset-4 hover:underline">
                      {l.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <div className="container-x mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {locs.map((l) => (
            <LocalityCard key={l.slug} l={l} count={counts[l.slug]} />
          ))}
        </div>
      </section>
      {listings.total > 0 && (
        <section className="bg-surface py-14 md:py-20">
          <div className="container-x">
            <h2 className="text-3xl text-forest">Properties in {r.name}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.items.map((p) => (
                <PropertyCard key={p.id} p={p} />
              ))}
            </div>
            {listings.total > 6 && (
              <Link href={`/properties/?locality=${r.slug}`} className="mt-6 inline-block text-sm font-medium text-forest underline-offset-4 hover:underline">
                View all {listings.total} →
              </Link>
            )}
          </div>
        </section>
      )}
      <FAQSection faqs={r.faqs} title={`${r.name}: common questions`} />
      <BriefSection title={`Looking in ${r.name}?`} placement={`region_${r.slug}`} />
    </>
  );
}
