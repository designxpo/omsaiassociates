import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/Button";
import { IconArrowRight } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { PrinciplesSection, ProcessSection, ServicesSection } from "@/components/sections/home";
import { FAQSection } from "@/components/sections/FAQSection";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { REGIONS } from "@/content/regions";
import { localitiesInRegion } from "@/content/localities";
import { BRAND, SITE_URL } from "@/content/site";
import { getSettings } from "@/lib/settings";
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
  const s = await getSettings();
  const facts = [
    { k: "Focus", v: "South Delhi, central Delhi, West Delhi, Gurugram and Noida" },
    { k: "Property", v: "Builder floors, houses, apartments, commercial space and plots" },
    { k: "Services", v: "Buying, selling, renting and leasing" },
    { k: "Approach", v: "Consultancy-led, with options checked before they are shared" },
    ...(s.foundingYear ? [{ k: "Established", v: String(s.foundingYear) }] : []),
    ...(s.reraNumber ? [{ k: "RERA registration", v: s.reraNumber }] : []),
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
              <p className="mt-6 text-lg leading-relaxed text-muted">
                A home or a workplace is one of the most important decisions a family or a business makes. {BRAND.name} exists to make that
                decision calmer and clearer — with personal guidance, properties that have been checked, and honest advice at every step.
              </p>
              <p className="mt-4 font-display text-xl italic text-forest">{BRAND.tagline}</p>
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
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 id="who-title" className="display-lg text-charcoal">
              Who we are
            </h2>
            <div className="mt-6 rounded-[1.25rem] border-l-4 border-champagne bg-white p-6 shadow-[var(--shadow-card)]">
              <p className="text-[1.08rem] leading-relaxed text-charcoal">
                {BRAND.name} is a real estate consultancy serving Delhi, Gurugram, Noida and the wider NCR. We help buyers, sellers, tenants,
                landlords and businesses with residential and commercial property through a personal, verification-first process.
              </p>
            </div>
            <div className="prose-osa mt-8 text-[1.05rem] text-charcoal">
              <p>
                Much of the best property in Delhi NCR never reaches a public listing. It changes hands through owners, families and brokers who
                trust each other. Our role is to know that market, understand exactly what you need, and bring you only the options worth your
                time.
              </p>
              <p>
                Before we share a property, we confirm with the owner that it is available and check the facts that matter — the asking price,
                size, floor, parking and the paperwork behind it. When you decide to go ahead, we stay with you through visits, negotiation and
                documentation, working alongside your lawyer for the legal steps.
              </p>
              <p>
                For owners, we offer the same care: realistic pricing based on comparable properties, honest presentation, and visits only from
                buyers or tenants who have been qualified first — with the option of private marketing when discretion matters.
              </p>
            </div>
          </div>
          <dl className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {facts.map((x) => (
              <div key={x.k} className="rounded-2xl border border-border bg-white/70 p-5">
                <dt className="eyebrow">{x.k}</dt>
                <dd className="mt-2 text-[0.98rem] leading-snug text-forest">{x.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <PrinciplesSection />
      <ServicesSection />
      <ProcessSection />

      <section className="bg-surface py-16 md:py-24" aria-labelledby="where-title">
        <div className="container-x">
          <div id="where-title">
            <SectionHeading
              eyebrow="Where we work"
              title="Delhi, Gurugram and Noida"
              lede="Our consultants focus on a defined set of neighbourhoods, so the advice you receive is grounded in local knowledge."
              action={
                <ButtonLink href="/areas/" variant="secondary">
                  All areas <IconArrowRight size={18} />
                </ButtonLink>
              }
            />
          </div>
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {REGIONS.map((r) => {
              const locs = localitiesInRegion(r.slug).slice(0, 6);
              return (
                <li key={r.slug} className="rounded-[var(--radius-card)] border border-border bg-white p-6">
                  <h3 className="font-display text-xl text-forest">
                    <Link href={`/areas/${r.slug}/`} className="hover:underline">
                      {r.name}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{r.summary}</p>
                  {locs.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {locs.map((l) => (
                        <li key={l.slug}>
                          <Link href={`/areas/${l.slug}/`} className="inline-flex rounded-full border border-border px-3 py-1 text-xs text-forest hover:border-forest/40">
                            {l.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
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
