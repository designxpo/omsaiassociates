import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroSearch } from "@/components/search/HeroSearch";
import { ArrowLink, ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Photo } from "@/components/ui/Photo";
import { Carousel } from "@/components/ui/Carousel";
import { PropertyCard } from "@/components/property/PropertyCard";
import { IconArrowRight, IconBuilding, IconCheck, IconCompass, IconDocument, IconHandshake, IconHome, IconKey, IconLock, IconShield, IconUsers } from "@/components/ui/icons";
import { localityOptionGroups, regionOptions } from "@/content/options";
import { PROPERTY_CATEGORIES } from "@/lib/constants";
import { PRINCIPLES, PROCESS, SERVICES } from "@/content/site";
import { PUBLISHED_LOCALITIES } from "@/content/localities";
import { REGIONS } from "@/content/regions";
import { ARTICLES } from "@/content/insights";
import { INSIGHT_PHOTO, REGION_PHOTO, photoForType } from "@/content/images";
import type { PublicProperty } from "@/lib/properties/public";
import { formatDate } from "@/lib/format";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

export function HomeHero() {
  return (
    <section className="relative overflow-hidden pb-10 md:pb-16" aria-labelledby="hero-title">
      {/* Photograph sits on the right and dissolves into the ivory page on its left edge. */}
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[60%] lg:block">
        <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,black_28%,black_100%)]">
          <div data-parallax="0.08" className="absolute -inset-y-8 inset-x-0">
            <Photo slot="hero-home" priority sizes="60vw" className="hero-settle" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ivory to-transparent" />
        </div>
      </div>

      <div className="container-x relative">
        <div className="grid min-h-[min(44rem,calc(100svh-5.25rem))] items-center pb-36 pt-8 lg:grid-cols-12 lg:pb-40 lg:pt-10">
          <div className="lg:col-span-6">
            <p className="chip rise" style={stagger(0)}>
              Real estate consultancy · Delhi NCR
            </p>
            <h1 id="hero-title" className="display-xl rise mt-6 text-charcoal" style={stagger(1)}>
              Find a place that <span className="accent">feels like yours.</span>
            </h1>
            <p className="rise mt-6 max-w-xl text-lg leading-relaxed text-muted" style={stagger(2)}>
              Builder floors, family homes, apartments and commercial space across South Delhi, central Delhi, Gurugram and Noida — shortlisted by a
              consultant who checks before you visit.
            </p>
            <div className="rise mt-9 flex flex-wrap items-center gap-x-6 gap-y-4" style={stagger(3)}>
              <ArrowLink href="/share-requirement/">Speak to a Consultant</ArrowLink>
              <Link href="/properties/" className="group inline-flex items-center gap-3 font-medium text-forest">
                <span className="arrow-dot h-12 w-12 border border-forest/20 bg-white/70 transition-colors group-hover:border-forest/50" aria-hidden>
                  <IconHome size={18} />
                </span>
                Browse properties
              </Link>
            </div>
            <ul className="rise mt-10 hidden flex-wrap gap-x-5 gap-y-2 text-sm text-muted sm:flex" style={stagger(4)} aria-label="Services">
              {["Buy", "Sell", "Rent", "Commercial", "Leasing"].map((s, i) => (
                <li key={s} className="flex items-center gap-5">
                  {i > 0 && <span className="h-1 w-1 rounded-full bg-champagne" aria-hidden />}
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Small screens: the photograph becomes a rounded card under the copy. */}
          <div className="rise relative mt-10 aspect-[4/3] overflow-hidden rounded-[2rem] lg:hidden" style={stagger(4)}>
            <Photo slot="hero-home" priority sizes="100vw" />
          </div>

          <div className="relative hidden h-full lg:col-span-6 lg:block">
            <div className="rise material absolute bottom-48 right-6 flex max-w-[17rem] items-start gap-3 rounded-2xl p-4 shadow-[var(--shadow-float)]" style={stagger(6)}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-white">
                <IconShield size={17} />
              </span>
              <p className="text-sm leading-snug text-charcoal">
                <strong className="block font-semibold text-forest">Checked before you visit</strong>
                Availability and key facts confirmed with the owner first.
              </p>
            </div>
          </div>
        </div>

        <div className="rise relative z-10 -mt-28 lg:-mt-32" style={stagger(5)}>
          <div className="mx-auto max-w-5xl">
            <HeroSearch localityGroups={localityOptionGroups()} regionOptions={regionOptions()} />
          </div>
        </div>
      </div>
    </section>
  );
}

const ABOUT_POINTS = [
  { icon: IconShield, title: "Verified before you visit", body: "We confirm availability and key facts with the owner before sharing a property." },
  { icon: IconLock, title: "Your details stay private", body: "Owner details and exact addresses are shared only with permission." },
  { icon: IconUsers, title: "One consultant, start to finish", body: "From your first call to the final paperwork, you deal with the same person." },
];

export function AboutIntro() {
  return (
    <section className="py-16 md:py-28" aria-labelledby="about-title">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div data-reveal="scale" className="relative lg:col-span-6">
          <div className="organic relative aspect-[5/4] overflow-hidden lg:aspect-[4/5]">
            <Photo slot="interior-living" sizes="(min-width: 1024px) 45vw, 100vw" />
          </div>
          <div className="absolute -bottom-6 left-4 right-4 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[var(--shadow-float)] sm:left-auto sm:right-8 sm:max-w-xs">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ivory text-forest">
              <IconCompass size={22} />
            </span>
            <p className="text-sm leading-snug text-muted">
              <strong className="block font-display text-lg font-medium text-charcoal">Green Park &amp; Hauz Khas</strong>
              Our home ground in South Delhi
            </p>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div id="about-title">
            <SectionHeading
              eyebrow="About us"
              title={
                <>
                  More than just <span className="accent">real estate.</span>
                </>
              }
              lede="Property decisions deserve thoughtful guidance. Om Sai Associates helps buyers, sellers, tenants, landlords and businesses find the right opportunity — with a personal, consultancy-led approach."
            />
          </div>
          <ul className="mt-10 space-y-6">
            {ABOUT_POINTS.map((p, i) => (
              <li key={p.title} data-reveal style={stagger(i + 1)} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-champagne">
                  <p.icon size={22} />
                </span>
                <div>
                  <h3 className="font-display text-xl text-charcoal">{p.title}</h3>
                  <p className="mt-1 leading-relaxed text-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <div data-reveal style={stagger(4)} className="mt-10">
            <ArrowLink href="/about-us/">Discover Om Sai Associates</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Live featured listings in a carousel. With no published listings the section is omitted — never padded with samples. */
export function FeaturedProperties({ items }: { items: PublicProperty[] }) {
  if (!items.length) return null;
  return (
    <section className="py-16 md:py-24" aria-labelledby="featured-title">
      <div className="container-x">
        <div id="featured-title">
          <SectionHeading
            eyebrow="Featured properties"
            title={
              <>
                Selected <span className="accent">opportunities</span>
              </>
            }
            lede="Listings our consultants are actively handling, checked for availability."
            action={
              <ButtonLink href="/properties/" variant="secondary">
                View all properties <IconArrowRight size={18} />
              </ButtonLink>
            }
          />
        </div>
        <div data-reveal className="mt-10">
          <Carousel label="Featured properties">
            {items.map((p, i) => (
              <PropertyCard key={p.id} p={p} priority={i < 2} />
            ))}
          </Carousel>
        </div>
      </div>
    </section>
  );
}

export function CategoryGrid({ counts, hasListings }: { counts: Record<string, number>; hasListings: boolean }) {
  return (
    <section className="bg-surface py-16 md:py-24" aria-labelledby="categories-title">
      <div className="container-x">
        <div id="categories-title">
          <SectionHeading
            eyebrow="Property types"
            title={
              <>
                Every kind of property, <span className="accent">one consultant</span>
              </>
            }
            lede="From South Delhi builder floors to Gurugram offices. Many of the best homes are shared privately, before or instead of a public listing — so tell us what you need."
          />
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PROPERTY_CATEGORIES.map((c, i) => {
            const n = counts[c.key] ?? 0;
            return (
              <li key={c.key} data-reveal style={stagger(i % 3)}>
                <Link href={`/properties/?${c.query}`} className="group lift relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-[var(--shadow-card)]">
                  <div className="zoom-img relative aspect-[4/3] overflow-hidden">
                    <Photo slot={photoForType(c.key)} alt="" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest shadow-sm">
                      {n > 0 ? `${n} live` : hasListings ? "On request" : "Shared on request"}
                    </span>
                  </div>
                  <div className="flex flex-1 items-end justify-between gap-4 p-6">
                    <span>
                      <span className="block font-display text-[1.4rem] leading-tight text-charcoal">{c.title}</span>
                      <span className="mt-2 block text-sm leading-relaxed text-muted">{c.blurb}</span>
                    </span>
                    <span className="arrow-dot h-11 w-11 shrink-0 bg-forest text-white" aria-hidden>
                      <IconArrowRight size={18} />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <div data-reveal className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[1.5rem] border border-forest/10 bg-white p-6 md:flex-row md:items-center md:p-8">
          <p className="max-w-2xl text-lg leading-relaxed text-charcoal">
            <span className="font-display text-xl">Not seeing the right home?</span>{" "}
            <span className="text-muted">Share your brief and we&rsquo;ll shortlist verified options from owners and our broker network.</span>
          </p>
          <ArrowLink href="/share-requirement/">Share your requirement</ArrowLink>
        </div>
      </div>
    </section>
  );
}

export function LocalitiesSection({ counts }: { counts: Record<string, number> }) {
  const byRegion = (slug: string) => PUBLISHED_LOCALITIES.filter((l) => l.region === slug);
  const live = (slug: string) => byRegion(slug).reduce((sum, l) => sum + (counts[l.slug] ?? 0), 0);
  const southTop = byRegion("south-delhi").slice(0, 8);
  return (
    <section className="py-16 md:py-28" aria-labelledby="areas-title">
      <div className="container-x">
        <div id="areas-title">
          <SectionHeading
            eyebrow="Areas we serve"
            title={
              <>
                Rooted in South Delhi. <span className="accent">Trusted across the NCR.</span>
              </>
            }
            lede="Our home ground is Green Park and Hauz Khas. From there we serve South and central Delhi, West Delhi and Dwarka, Gurugram and Noida."
            action={
              <ButtonLink href="/areas/" variant="secondary">
                All areas <IconArrowRight size={18} />
              </ButtonLink>
            }
          />
        </div>
        <ul className="mt-12 grid auto-rows-[15rem] gap-5 md:grid-cols-4 md:auto-rows-[17rem]">
          {REGIONS.map((r, i) => {
            const big = i === 0;
            const n = live(r.slug);
            const areas = byRegion(r.slug).length;
            return (
              <li key={r.slug} data-reveal style={stagger(i)} className={big ? "md:col-span-2 md:row-span-2" : ""}>
                <Link href={`/areas/${r.slug}/`} className="group lift relative flex h-full flex-col justify-end overflow-hidden rounded-[1.5rem] text-white">
                  <div className="zoom-img absolute inset-0">
                    <Photo slot={REGION_PHOTO[r.slug]} alt="" label="none" sizes={big ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 100vw"} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/85 via-forest-deep/25 to-transparent" aria-hidden />
                  <div className="relative flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-champagne-soft">{r.city}</p>
                      <h3 className={`mt-1 font-display text-white ${big ? "text-4xl" : "text-2xl"}`}>{r.name}</h3>
                      <p className="mt-1.5 text-sm text-white/80">
                        {n > 0 ? `${n} live listing${n === 1 ? "" : "s"} · ` : ""}
                        {areas > 0 ? `${areas} area guide${areas === 1 ? "" : "s"}` : "Area guide"}
                      </p>
                      {big && <p className="mt-3 hidden max-w-md text-[0.95rem] leading-relaxed text-white/85 md:block">{r.summary}</p>}
                    </div>
                    <span className="arrow-dot h-11 w-11 shrink-0 bg-white text-forest" aria-hidden>
                      <IconArrowRight size={18} />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
        <div data-reveal className="mt-8 flex flex-wrap items-center gap-2">
          <span className="mr-2 text-sm text-muted">Popular in South Delhi:</span>
          {southTop.map((l) => (
            <Link
              key={l.slug}
              href={`/areas/${l.slug}/`}
              className="press rounded-full border border-forest/15 bg-white px-4 py-2 text-sm text-forest hover:border-forest/45"
            >
              {l.name}
            </Link>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted">Area photographs are representative and do not show specific properties.</p>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section className="bg-surface py-16 md:py-28" aria-labelledby="process-title">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <div id="process-title">
              <SectionHeading
                eyebrow="How we work"
                title={
                  <>
                    A calmer way to <span className="accent">find property</span>
                  </>
                }
                lede="Four clear steps, one consultant — and nothing shared with you until it has been checked."
              />
            </div>
            <div data-reveal="scale" className="relative mt-10 hidden aspect-[4/3] overflow-hidden rounded-[1.5rem] lg:block">
              <Photo slot="consult-keys" sizes="40vw" />
            </div>
          </div>
        </div>
        <ol className="relative space-y-4 lg:col-span-7">
          {PROCESS.map((s, i) => (
            <li key={s.step} data-reveal style={stagger(i)} className="flex gap-5 rounded-[1.5rem] border border-forest/[0.08] bg-white p-6 md:gap-7 md:p-8">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-forest font-display text-lg text-champagne">{s.step}</span>
              <div>
                <h3 className="font-display text-2xl text-charcoal">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.body}</p>
              </div>
            </li>
          ))}
          <li data-reveal style={stagger(4)} className="pt-4">
            <ArrowLink href="/share-requirement/">Start with your brief</ArrowLink>
          </li>
        </ol>
      </div>
    </section>
  );
}

const SERVICE_ICONS = { buy: IconHome, sell: IconHandshake, rent: IconKey, commercial: IconBuilding, lease: IconDocument } as const;

export function ServicesSection() {
  return (
    <section className="py-16 md:py-28" aria-labelledby="services-title">
      <div className="container-x">
        <div id="services-title">
          <SectionHeading
            eyebrow="Services"
            align="center"
            title={
              <>
                Whatever your <span className="accent">next move</span>
              </>
            }
            lede="Buying, selling, renting, commercial property and leasing — handled with the same care."
          />
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {SERVICES.map((s, i) => {
            const Icon = SERVICE_ICONS[s.key];
            return (
              <Link
                key={s.key}
                href={s.href}
                data-reveal
                style={stagger(i)}
                className="group lift flex flex-col rounded-[1.5rem] border border-forest/[0.08] bg-white p-6 shadow-[var(--shadow-card)]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ivory text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-champagne">
                  <Icon size={22} />
                </span>
                <h3 className="mt-6 font-display text-[1.4rem] text-charcoal">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{s.body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-forest">
                  Learn more
                  <span className="arrow-dot h-7 w-7 bg-ivory" aria-hidden>
                    <IconArrowRight size={14} />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function OwnersSection() {
  return (
    <section className="pb-16 md:pb-28" aria-labelledby="owners-title">
      <div className="container-x">
        <div data-reveal="scale" className="grid overflow-hidden rounded-[2rem] bg-forest-deep text-ivory lg:grid-cols-12">
          <div className="relative min-h-[18rem] lg:col-span-5">
            <Photo slot="type-independent-house" sizes="(min-width: 1024px) 40vw, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/60 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-forest-deep/30" aria-hidden />
          </div>
          <div className="p-7 md:p-12 lg:col-span-7">
            <p className="chip chip-light">For property owners</p>
            <h2 id="owners-title" className="display-lg mt-5 text-ivory">
              Selling or renting out? Work with people who <span className="accent-light">know your street.</span>
            </h2>
            <p className="mt-5 max-w-xl leading-relaxed text-ivory/80">
              We price against genuinely comparable properties, present your home honestly, and bring only buyers or tenants who have been qualified first.
              Prefer discretion? We can market privately to a short list of serious buyers.
            </p>
            <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {["Realistic, comparable-based pricing", "Honest presentation and photographs", "Qualified visits only", "Paperwork coordinated to registration"].map((t) => (
                <li key={t} className="flex items-start gap-3 text-[0.95rem] text-ivory/90">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-champagne text-forest-deep">
                    <IconCheck size={12} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <ArrowLink href="/sell-property/" tone="gold">
                Sell your property
              </ArrowLink>
              <ButtonLink href="/sell-property/?mode=rent-out" variant="outline-light" size="lg">
                Rent out your property
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** In place of testimonials (none are published until real, attributable reviews exist): the commitments clients can hold us to. */
export function PrinciplesSection() {
  const icons = [IconUsers, IconShield, IconCompass, IconBuilding, IconLock, IconHandshake];
  return (
    <section className="bg-surface py-16 md:py-28" aria-labelledby="why-title">
      <div className="container-x">
        <div id="why-title">
          <SectionHeading
            eyebrow="Why Om Sai Associates"
            align="center"
            title={
              <>
                Promises you can <span className="accent">hold us to</span>
              </>
            }
            lede="No pressure tactics, no exaggerated claims — just clear advice and properties that have been checked."
          />
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p, i) => {
            const Icon = icons[i] ?? IconShield;
            return (
              <li key={p.title} data-reveal style={stagger(i % 3)} className="rounded-[1.5rem] bg-white p-7 shadow-[var(--shadow-card)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-champagne/60 text-gold-ink">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 font-display text-xl text-charcoal">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{p.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function InsightsSection() {
  const items = ARTICLES.slice(0, 3);
  return (
    <section className="py-16 md:py-28" aria-labelledby="insights-title">
      <div className="container-x">
        <div id="insights-title">
          <SectionHeading
            eyebrow="Insights"
            title={
              <>
                Know before <span className="accent">you decide</span>
              </>
            }
            lede="Practical guides on buying, selling and renting in Delhi NCR."
            action={
              <ButtonLink href="/insights/" variant="secondary">
                All insights <IconArrowRight size={18} />
              </ButtonLink>
            }
          />
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((a, i) => (
            <div key={a.slug} data-reveal style={stagger(i)}>
              <ArticleCard slug={a.slug} title={a.title} description={a.description} category={a.category} date={a.publishedAt} minutes={a.readingMinutes} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ArticleCard({ slug, title, description, category, date, minutes }: { slug: string; title: string; description: string; category: string; date: string; minutes: number }) {
  return (
    <article className="group lift relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-[var(--shadow-card)]">
      <div className="zoom-img relative aspect-[16/10] overflow-hidden">
        <Photo slot={INSIGHT_PHOTO[category] ?? "region-south-delhi"} alt="" label="none" sizes="(min-width: 768px) 33vw, 100vw" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest shadow-sm">{category}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-[1.35rem] leading-snug text-charcoal">
          <Link href={`/insights/${slug}/`} className="after:absolute after:inset-0 after:content-['']">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{description}</p>
        <p className="mt-5 flex items-center justify-between text-xs text-muted">
          <span>
            <time dateTime={date}>{formatDate(date)}</time> · {minutes} min read
          </span>
          <span className="arrow-dot h-9 w-9 bg-ivory text-forest" aria-hidden>
            <IconArrowRight size={16} />
          </span>
        </p>
      </div>
    </article>
  );
}
