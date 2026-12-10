import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { IconArrowRight, IconCalendar, IconDocument, IconHandshake, IconHome, IconMapPin, IconShield } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { PrinciplesSection, ProcessSection } from "@/components/sections/home";
import { FAQSection } from "@/components/sections/FAQSection";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { REGIONS } from "@/content/regions";
import { BRAND, SITE_URL } from "@/content/site";
import { REGION_PHOTO } from "@/content/images";
import { getSettings } from "@/lib/settings";
import { getPublishedTeam } from "@/lib/content/people";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "About Om Sai Associates — Real Estate Consultancy in Delhi NCR",
  description:
    "Om Sai Associates is a consultancy-led real estate firm helping buyers, sellers, tenants, landlords and businesses across South Delhi, central Delhi, Gurugram and Noida.",
  path: "/about-us/",
});

const FAQS = [
  {
    q: "What does Om Sai Associates do?",
    a: "We are a real estate consultancy. We help people buy, sell, rent and lease residential and commercial property — builder floors, independent houses, apartments, offices, shops, showrooms and plots — across Delhi, Gurugram and Noida.",
  },
  {
    q: "Is Om Sai Associates a developer?",
    a: "No. We do not build or own the properties we offer. We work for our clients: understanding what they need, finding and checking suitable options, and guiding them through visits, negotiation and paperwork.",
  },
  {
    q: "How is a consultancy-led approach different?",
    a: "Instead of sending you every listing that loosely matches, a consultant learns your brief and shares a short list of options that have been checked with the owner first — then stays with you through visits, negotiation and documentation.",
  },
  {
    q: "How do I get started?",
    a: "Share your requirement online, or call or message us. A consultant will get in touch to understand the details. Sharing a requirement places you under no obligation.",
  },
];

export default async function AboutPage() {
  const [s, team] = await Promise.all([getSettings(), getPublishedTeam()]);
  const facts = [
    { icon: IconMapPin, k: "Focus", v: "Delhi · Gurugram · Noida" },
    { icon: IconHome, k: "Property", v: "Homes, commercial and plots" },
    { icon: IconHandshake, k: "Services", v: "Buy · Sell · Rent · Lease" },
    { icon: IconShield, k: "Approach", v: "Checked before it is shared" },
    ...(s.foundingYear ? [{ icon: IconCalendar, k: "Established", v: String(s.foundingYear) }] : []),
    ...(s.reraNumber ? [{ icon: IconDocument, k: "RERA registration", v: s.reraNumber }] : []),
  ];
  return (
    <>
      <section className="pt-10 md:pt-14">
        <div className="container-x">
          <Breadcrumbs items={[{ name: "About us", href: "/about-us/" }]} />
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="chip">About {BRAND.name}
              </p>
              <h1 className="mt-5 display-xl text-charcoal">
                More than just <span className="accent">real estate.</span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">Calmer, clearer property decisions — with a consultant who checks first.</p>
              <p className="mt-4 font-display text-lg text-forest">{BRAND.tagline}</p>
            </div>
            <div className="lg:col-span-6">
              <div className="organic relative aspect-[5/4] overflow-hidden">
                <Photo slot="office-interior" priority sizes="(min-width: 1024px) 50vw, 100vw" className="hero-settle" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-24" aria-labelledby="who-title">
        <div className="container-x">
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <h2 id="who-title" className="display-lg text-charcoal">
              Who we are
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-muted md:text-xl">
              A real estate consultancy for Delhi, Gurugram and Noida — helping buyers, sellers, tenants, landlords and businesses through a personal,
              verification-first process.
            </p>
          </div>
          <dl className={`mt-12 grid gap-4 sm:grid-cols-2 ${facts.length > 4 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
            {facts.map((x, i) => (
              <div key={x.k} data-reveal style={{ "--i": i } as React.CSSProperties} className="flex flex-col items-center rounded-[1.5rem] bg-white px-5 py-8 text-center shadow-[var(--shadow-card)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-forest text-champagne">
                  <x.icon size={21} />
                </span>
                <dt className="eyebrow mt-5">{x.k}</dt>
                <dd className="mt-2 font-display text-lg text-charcoal">{x.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {team.length > 0 && (
        <section className="pb-16 md:pb-24" aria-labelledby="team-title">
          <div className="container-x">
            <div id="team-title">
              <SectionHeading eyebrow="The team" title="The people you'll work with" align="center" />
            </div>
            <ul className={`mt-12 grid gap-6 ${team.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "mx-auto max-w-3xl sm:grid-cols-2"}`}>
              {team.map((m, i) => (
                <li key={m.id} data-reveal style={{ "--i": i % 3 } as React.CSSProperties} className="flex flex-col items-center rounded-[1.5rem] bg-white p-7 text-center shadow-[var(--shadow-card)]">
                  {m.photoUrl ? (
                    <Image src={m.photoUrl} alt={m.name} width={160} height={160} className="h-28 w-28 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-28 w-28 items-center justify-center rounded-full bg-forest font-display text-3xl text-champagne" aria-hidden>
                      {m.name.slice(0, 1)}
                    </span>
                  )}
                  <h3 className="mt-5 font-display text-xl text-charcoal">{m.name}</h3>
                  <p className="text-sm text-gold-ink">{m.role}</p>
                  {m.bio && <p className="mt-3 text-sm leading-relaxed text-muted">{m.bio}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <PrinciplesSection />
      <ProcessSection />

      <section className="bg-surface py-16 md:py-24" aria-labelledby="where-title">
        <div className="container-x">
          <div id="where-title">
            <SectionHeading
              eyebrow="Where we work"
              title="Delhi, Gurugram and Noida"
                            action={
                <ButtonLink href="/areas/" variant="secondary">
                  All areas <IconArrowRight size={18} />
                </ButtonLink>
              }
            />
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {REGIONS.map((r, i) => (
              <li key={r.slug} data-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
                <Link href={`/areas/${r.slug}/`} className="group lift relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-[1.5rem] text-white">
                  <div className="zoom-img absolute inset-0">
                    <Photo slot={REGION_PHOTO[r.slug] ?? "region-south-delhi"} alt="" label="none" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/80 via-forest-deep/5 to-transparent" aria-hidden />
                  <span className="relative flex items-end justify-between gap-4 p-6">
                    <span>
                      <span className="block text-xs font-medium uppercase tracking-[0.16em] text-champagne-soft">{r.city}</span>
                      <span className="mt-1 block font-display text-2xl">{r.name}</span>
                    </span>
                    <span className="arrow-dot h-11 w-11 shrink-0 bg-white text-forest" aria-hidden>
                      <IconArrowRight size={18} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-muted">Area photographs are representative.</p>
        </div>
      </section>

      <FAQSection faqs={FAQS} title="About us, briefly" />
      <FinalCTA />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: `About ${BRAND.name}`,
          url: `${SITE_URL}/about-us/`,
          inLanguage: "en-IN",
          mainEntity: { "@id": `${SITE_URL}/#organization` },
        }}
      />
    </>
  );
}
