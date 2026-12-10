import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroSearch } from "@/components/search/HeroSearch";
import { ArrowLink, ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Photo } from "@/components/ui/Photo";
import { Carousel } from "@/components/ui/Carousel";
import { PropertyCard } from "@/components/property/PropertyCard";
import { IconArrowRight, IconBuilding, IconCompass, IconDocument, IconHandshake, IconHome, IconKey, IconLock, IconMapPin, IconShield, IconUsers } from "@/components/ui/icons";
import { localityOptionGroups, regionOptions } from "@/content/options";
import { PROPERTY_CATEGORIES } from "@/lib/constants";
import { PRINCIPLES, PROCESS, SERVICES } from "@/content/site";
import { PUBLISHED_LOCALITIES } from "@/content/localities";
import { REGIONS } from "@/content/regions";
import { getAllArticles } from "@/lib/content/articles";
import { getPublishedTestimonials } from "@/lib/content/people";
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
            <p className="rise mt-6 max-w-md text-lg leading-relaxed text-muted" style={stagger(2)}>
              Homes and workspaces across Delhi NCR — checked before you visit.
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
          </div>

          {/* Small screens: the photograph becomes a rounded card under the copy. */}
          <div className="rise relative mt-10 aspect-[4/3] overflow-hidden rounded-[2rem] lg:hidden" style={stagger(4)}>
            <Photo slot="hero-home" priority sizes="100vw" />
          </div>

          <div className="relative hidden h-full lg:col-span-6 lg:block">
            <div className="rise material absolute bottom-48 right-6 flex items-center gap-3 rounded-full py-2 pl-2 pr-5 shadow-[var(--shadow-float)]" style={stagger(6)}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-white">
                <IconShield size={17} />
              </span>
              <span className="text-sm font-medium text-forest">Verified before every visit</span>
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
  { icon: IconShield, title: "Verified before you visit" },
  { icon: IconLock, title: "Private by default" },
  { icon: IconUsers, title: "One consultant, start to finish" },
];

export function AboutIntro() {
  return (
    <section className="py-16 md:py-28" aria-labelledby="about-title">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
        <div data-reveal="scale" className="relative lg:col-span-6">
          <div className="organic relative aspect-[5/4] overflow-hidden lg:aspect-[4/5]">
            <Photo slot="interior-living" sizes="(min-width: 1024px) 45vw, 100vw" />
          </div>
          <div className="absolute left-4 top-4 flex items-center gap-3 rounded-full bg-white py-2 pl-2 pr-5 shadow-[var(--shadow-float)] sm:-bottom-6 sm:left-8 sm:top-auto">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-forest">
              <IconCompass size={19} />
            </span>
            <span className="font-display text-lg text-charcoal">Green Park &amp; Hauz Khas</span>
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
              lede="Personal, consultancy-led guidance for every property decision."
            />
          </div>
          <ul className="mt-10 border-t border-forest/10">
            {ABOUT_POINTS.map((p, i) => (
              <li key={p.title} data-reveal style={stagger(i + 1)} className="flex items-center gap-5 border-b border-forest/10 py-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-champagne">
                  <p.icon size={20} />
                </span>
                <span className="font-display text-xl text-charcoal md:text-[1.4rem]">{p.title}</span>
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
            action={
              <ButtonLink href="/properties/" variant="secondary">
                View all <IconArrowRight size={18} />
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

/** Photo-first property types: the picture carries the category, a short title names it. */
export function CategoryGrid({ counts }: { counts: Record<string, number> }) {
  return (
    <section className="bg-surface py-16 md:py-28" aria-labelledby="categories-title">
      <div className="container-x">
        <div id="categories-title">
          <SectionHeading
            eyebrow="Property types"
            title={
              <>
                Every kind of property, <span className="accent">one consultant</span>
              </>
            }
            action={
              <ButtonLink href="/properties/" variant="secondary">
                All properties <IconArrowRight size={18} />
              </ButtonLink>
            }
          />
        </div>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROPERTY_CATEGORIES.map((c, i) => {
            const n = counts[c.key] ?? 0;
            return (
              <li key={c.key} data-reveal style={stagger(i % 3)}>
                <Link
                  href={`/properties/?${c.query}`}
                  className="group lift relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-[1.5rem] text-white"
                >
                  <div className="zoom-img absolute inset-0">
                    <Photo slot={photoForType(c.key)} alt="" label="none" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/5 to-transparent" aria-hidden />
                  {n > 0 && (
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest shadow-sm">{n} live</span>
                  )}
                  <span className="relative flex items-end justify-between gap-4 p-6">
                    <h3 className="font-display text-2xl leading-tight text-white">{c.title}</h3>
                    <span className="arrow-dot h-11 w-11 shrink-0 bg-white text-forest" aria-hidden>
                      <IconArrowRight size={18} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div data-reveal className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted">Photographs are representative.</p>
          <Link href="/share-requirement/" className="group inline-flex items-center gap-2 font-medium text-forest">
            Can&rsquo;t find it? Share your requirement
            <span className="arrow-dot h-8 w-8 bg-forest text-white" aria-hidden>
              <IconArrowRight size={15} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export function LocalitiesSection({ counts }: { counts: Record<string, number> }) {
  const byRegion = (slug: string) => PUBLISHED_LOCALITIES.filter((l) => l.region === slug);
  const live = (slug: string) => byRegion(slug).reduce((sum, l) => sum + (counts[l.slug] ?? 0), 0);
  const southTop = byRegion("south-delhi").slice(0, 6);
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
            return (
              <li key={r.slug} data-reveal style={stagger(i)} className={big ? "md:col-span-2 md:row-span-2" : ""}>
                <Link href={`/areas/${r.slug}/`} className="group lift relative flex h-full flex-col justify-end overflow-hidden rounded-[1.5rem] text-white">
                  <div className="zoom-img absolute inset-0">
                    <Photo slot={REGION_PHOTO[r.slug]} alt="" label="none" sizes={big ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 100vw"} />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/10 to-transparent" aria-hidden />
                  <div className="relative flex items-end justify-between gap-4 p-6">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-champagne-soft">{r.city}</p>
                      <h3 className={`mt-1 font-display text-white ${big ? "text-4xl md:text-5xl" : "text-2xl"}`}>{r.name}</h3>
                      {n > 0 && <p className="mt-1.5 text-sm text-white/80">{`${n} live listing${n === 1 ? "" : "s"}`}</p>}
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
          {southTop.map((l) => (
            <Link
              key={l.slug}
              href={`/areas/${l.slug}/`}
              className="press inline-flex items-center gap-1.5 rounded-full border border-forest/15 bg-white px-4 py-2 text-sm text-forest hover:border-forest/45"
            >
              <IconMapPin size={14} />
              {l.name}
            </Link>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted">Area photographs are representative.</p>
      </div>
    </section>
  );
}

export function ProcessSection() {
  return (
    <section className="bg-surface py-16 md:py-28" aria-labelledby="process-title">
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
        <div data-reveal="scale" className="organic relative aspect-[4/3] overflow-hidden lg:col-span-6 lg:aspect-[5/6]">
          <Photo slot="consult-keys" sizes="(min-width: 1024px) 45vw, 100vw" />
        </div>
        <div className="lg:col-span-6">
          <div id="process-title">
            <SectionHeading
              eyebrow="How we work"
              title={
                <>
                  A calmer way to <span className="accent">find property</span>
                </>
              }
            />
          </div>
          <ol className="mt-10 border-t border-forest/10">
            {PROCESS.map((s, i) => (
              <li key={s.step} data-reveal style={stagger(i)} className="flex items-baseline gap-6 border-b border-forest/10 py-5">
                <span className="w-8 shrink-0 font-display text-lg text-gold-ink">{s.step}</span>
                <span className="font-display text-xl text-charcoal md:text-2xl">{s.title}</span>
              </li>
            ))}
          </ol>
          <div data-reveal style={stagger(4)} className="mt-10">
            <ArrowLink href="/share-requirement/">Start with your brief</ArrowLink>
          </div>
        </div>
      </div>
    </section>
  );
}

const SERVICE_ICONS = { buy: IconHome, sell: IconHandshake, rent: IconKey, commercial: IconBuilding, lease: IconDocument } as const;

/** Five services as icon tiles — a name and a symbol, no paragraphs. */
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
          />
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {SERVICES.map((s, i) => {
            const Icon = SERVICE_ICONS[s.key];
            return (
              <li key={s.key} data-reveal style={stagger(i)} className="last:col-span-2 sm:last:col-span-1">
                <Link
                  href={s.href}
                  className="group lift flex h-full flex-col items-center gap-5 rounded-[1.5rem] bg-white px-4 py-9 text-center shadow-[var(--shadow-card)]"
                >
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-forest text-champagne transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-[1.06]">
                    <Icon size={26} />
                  </span>
                  <span className="font-display text-xl text-charcoal">{s.title}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function OwnersSection() {
  return (
    <section className="pb-16 md:pb-28" aria-labelledby="owners-title">
      <div className="container-x">
        <div data-reveal="scale" className="grid overflow-hidden rounded-[2rem] bg-forest-deep text-ivory lg:grid-cols-12">
          <div className="relative min-h-[18rem] lg:col-span-6 lg:min-h-[30rem]">
            <Photo slot="type-independent-house" sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
          <div className="flex flex-col justify-center p-7 md:p-14 lg:col-span-6">
            <p className="chip chip-light self-start">For property owners</p>
            <h2 id="owners-title" className="display-lg mt-5 text-ivory">
              Selling or renting out? <span className="accent-light">We know your street.</span>
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-ivory/75">Fair pricing, qualified visits, paperwork handled.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ArrowLink href="/sell-property/" tone="gold">
                Sell your property
              </ArrowLink>
              <ButtonLink href="/sell-property/?mode=rent-out" variant="outline-light" size="lg">
                Rent out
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
          />
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p, i) => {
            const Icon = icons[i] ?? IconShield;
            return (
              <li key={p.title} data-reveal style={stagger(i % 3)} className="rounded-[1.5rem] bg-white p-7 shadow-[var(--shadow-card)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest text-champagne">
                  <Icon size={22} />
                </span>
                <h3 className="mt-5 font-display text-xl text-charcoal">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export async function InsightsSection() {
  const items = (await getAllArticles()).slice(0, 3);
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
              <ArticleCard slug={a.slug} title={a.title} category={a.category} date={a.publishedAt} minutes={a.readingMinutes} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ArticleCard({
  slug,
  title,
  description,
  category,
  date,
  minutes,
}: {
  slug: string;
  title: string;
  /** Optional: omitted on the homepage, where the title carries the card. */
  description?: string;
  category: string;
  date: string;
  minutes: number;
}) {
  return (
    <article className="group lift relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-white shadow-[var(--shadow-card)]">
      <div className="zoom-img relative aspect-[16/10] overflow-hidden">
        <Photo slot={INSIGHT_PHOTO[category] ?? "region-south-delhi"} alt="" label="none" sizes="(min-width: 768px) 33vw, 100vw" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-forest shadow-sm">{category}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="flex-1 font-display text-[1.35rem] leading-snug text-charcoal">
          <Link href={`/insights/${slug}/`} className="after:absolute after:inset-0 after:content-['']">
            {title}
          </Link>
        </h3>
        {description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{description}</p>}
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

/** Real client testimonials added in Admin → Website content. Renders nothing until one is published with consent. */
export async function TestimonialsSection() {
  const items = (await getPublishedTestimonials()).slice(0, 6);
  if (!items.length) return null;
  return (
    <section className="bg-surface py-16 md:py-28" aria-labelledby="testimonials-title">
      <div className="container-x">
        <div id="testimonials-title">
          <SectionHeading
            eyebrow="Client stories"
            align="center"
            title={
              <>
                In our clients&rsquo; <span className="accent">own words</span>
              </>
            }
          />
        </div>
        <ul className={`mt-12 grid gap-5 ${items.length === 1 ? "mx-auto max-w-2xl" : items.length === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3"}`}>
          {items.map((t, i) => (
            <li key={t.id} data-reveal style={stagger(i % 3)} className="flex flex-col rounded-[1.5rem] bg-white p-7 shadow-[var(--shadow-card)]">
              <span className="font-display text-5xl leading-none text-champagne" aria-hidden>
                &ldquo;
              </span>
              <blockquote className="mt-2 flex-1 text-[1.02rem] leading-relaxed text-charcoal">{t.quote}</blockquote>
              <p className="mt-6 text-sm font-medium text-charcoal">{t.name}</p>
              {t.context && <p className="text-xs text-muted">{t.context}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
