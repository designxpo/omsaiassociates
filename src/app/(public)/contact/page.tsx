import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LeadForm } from "@/components/forms/LeadForm";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { IconArrowRight, IconClock, IconMail, IconMapPin, IconPhone, IconWhatsApp } from "@/components/ui/icons";
import { localityOptionGroups } from "@/content/options";
import { BRAND, SITE_URL } from "@/content/site";
import { getSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Contact Om Sai Associates — Speak to a Property Consultant",
  description:
    "Contact Om Sai Associates about buying, selling, renting or leasing property in Delhi, Gurugram or Noida. Call, WhatsApp or send a message and a consultant will get in touch.",
  path: "/contact/",
});

const SHORTCUTS = [
  { href: "/share-requirement/?intent=buy", t: "Buying a property", b: "Share your brief and budget." },
  { href: "/share-requirement/?intent=rent", t: "Renting a home", b: "Tell us your move-in date and needs." },
  { href: "/sell-property/", t: "Selling a property", b: "Get a realistic view of the market." },
  { href: "/sell-property/?mode=rent-out", t: "Renting out a property", b: "Find qualified tenants." },
  { href: "/commercial/", t: "Commercial space", b: "Offices, shops and showrooms." },
];

export default async function ContactPage() {
  const s = await getSettings();
  const tel = telLink(s.phone);
  const wa = whatsappLink(s.whatsapp || s.phone, s.whatsappGreeting);
  const mapUrl = /^https:\/\//.test(s.mapUrl) ? s.mapUrl : "";
  const hasDirect = Boolean(tel || wa || s.email || s.address);

  return (
    <>
      <section className="pb-16 pt-10 md:pb-24 md:pt-14">
        <div className="container-x">
          <Breadcrumbs items={[{ name: "Contact", href: "/contact/" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="chip">Contact
              </p>
              <h1 className="mt-4 display-lg text-charcoal">Speak to a consultant</h1>
              <p className="mt-5 text-lg leading-relaxed text-muted">
                Whether you are buying, selling, renting or leasing, tell us a little about what you need and a consultant will get in touch.
                There is no obligation.
              </p>

              {hasDirect && (
                <ul className="mt-8 space-y-3">
                  {tel && (
                    <li>
                      <TrackedLink href={tel} event="click_call" params={{ location: "contact_page" }} className="group flex items-center gap-4 rounded-2xl border border-border bg-white p-4 hover:border-forest/40">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory text-gold-ink">
                          <IconPhone size={20} />
                        </span>
                        <span>
                          <span className="block text-sm text-muted">Call</span>
                          <span className="block font-medium text-forest">{s.phone}</span>
                        </span>
                      </TrackedLink>
                    </li>
                  )}
                  {wa && (
                    <li>
                      <TrackedLink href={wa} event="click_whatsapp" params={{ location: "contact_page" }} external className="group flex items-center gap-4 rounded-2xl border border-border bg-white p-4 hover:border-forest/40">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory text-gold-ink">
                          <IconWhatsApp size={20} />
                        </span>
                        <span>
                          <span className="block text-sm text-muted">WhatsApp</span>
                          <span className="block font-medium text-forest">{s.whatsapp || s.phone}</span>
                        </span>
                      </TrackedLink>
                    </li>
                  )}
                  {s.email && (
                    <li>
                      <a href={`mailto:${s.email}`} className="flex items-center gap-4 rounded-2xl border border-border bg-white p-4 hover:border-forest/40">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory text-gold-ink">
                          <IconMail size={20} />
                        </span>
                        <span>
                          <span className="block text-sm text-muted">Email</span>
                          <span className="block break-all font-medium text-forest">{s.email}</span>
                        </span>
                      </a>
                    </li>
                  )}
                  {s.address && (
                    <li className="flex items-start gap-4 rounded-2xl border border-border bg-white p-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory text-gold-ink">
                        <IconMapPin size={20} />
                      </span>
                      <span>
                        <span className="block text-sm text-muted">Office</span>
                        <address className="whitespace-pre-line not-italic text-forest">{s.address}</address>
                        {mapUrl && (
                          <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-forest underline-offset-4 hover:underline">
                            Get directions <IconArrowRight size={14} />
                          </a>
                        )}
                      </span>
                    </li>
                  )}
                </ul>
              )}
              {s.hours && (
                <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                  <IconClock size={16} className="text-gold-ink" /> {s.hours}
                </p>
              )}
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[1.5rem] bg-white p-6 shadow-[var(--shadow-card)] md:p-8">
                <LeadForm
                  form="general"
                  localityGroups={localityOptionGroups()}
                  title="Send us a message"
                  description="A consultant will read it and get back to you."
                  submitLabel="Send message"
                  whatsappNumber={s.whatsapp || s.phone || null}
                  placement="contact_page"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-16 md:py-20" aria-labelledby="shortcuts-title">
        <div className="container-x">
          <h2 id="shortcuts-title" className="text-[1.8rem] text-forest md:text-[2.2rem]">
            Know what you need? Start here
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {SHORTCUTS.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-border bg-white p-5 transition-shadow hover:shadow-[var(--shadow-card)]">
                  <span className="font-display text-lg text-forest">{x.t}</span>
                  <span className="mt-1 flex-1 text-sm text-muted">{x.b}</span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-forest">
                    Continue <IconArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: `Contact ${BRAND.name}`,
          url: `${SITE_URL}/contact/`,
          inLanguage: "en-IN",
          mainEntity: { "@id": `${SITE_URL}/#organization` },
        }}
      />
    </>
  );
}
