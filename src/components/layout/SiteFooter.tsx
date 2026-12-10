import Link from "next/link";
import Image from "next/image";
import { BRAND } from "@/content/site";
import { PROPERTY_CATEGORIES } from "@/lib/constants";
import { PUBLISHED_LOCALITIES } from "@/content/localities";
import { REGIONS } from "@/content/regions";
import type { SiteSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/format";
import { IconClock, IconMail, IconMapPin, IconPhone, IconWhatsApp } from "@/components/ui/icons";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Photo } from "@/components/ui/Photo";
import { ArrowLink } from "@/components/ui/Button";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const tel = telLink(settings.phone);
  const wa = whatsappLink(settings.whatsapp || settings.phone, settings.whatsappGreeting);
  const social = Object.entries(settings.social).filter(([, v]) => /^https?:\/\//.test(v));
  const topAreas = PUBLISHED_LOCALITIES.slice(0, 2);
  const year = new Date().getFullYear();

  return (
    <footer className="relative isolate overflow-hidden bg-forest-deep text-ivory">
      <div className="pointer-events-none absolute -right-24 -top-10 -z-10 h-[28rem] w-[36rem] opacity-40 [mask-image:radial-gradient(closest-side,black,transparent)]" aria-hidden>
        <Photo slot="footer-leaves" alt="" label="none" sizes="36rem" />
      </div>
      <div className="container-x relative border-b border-ivory/10 py-14 md:py-20">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <h2 className="display-lg max-w-2xl text-ivory">
            Exceptional properties. <span className="accent-light">Trusted guidance.</span>
          </h2>
          <div className="flex flex-wrap gap-3">
            <ArrowLink href="/share-requirement/" tone="gold">
              Speak to a Consultant
            </ArrowLink>
            {wa && (
              <TrackedLink
                href={wa}
                event="click_whatsapp"
                params={{ location: "footer_cta" }}
                external
                className="press inline-flex h-[3.25rem] items-center gap-2 rounded-full border border-ivory/25 px-6 font-medium text-ivory hover:bg-ivory/10"
              >
                <IconWhatsApp size={18} /> WhatsApp
              </TrackedLink>
            )}
          </div>
        </div>
      </div>
      <div className="container-x relative grid gap-12 py-14 md:grid-cols-12 md:py-16">
        <div className="md:col-span-4">
          <Image src="/brand/logo-horizontal-light.webp" alt={BRAND.name} width={900} height={237} className="h-14 w-auto" />
          <p className="mt-6 max-w-sm leading-relaxed text-ivory/75">{BRAND.shortDescription}</p>
          {social.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3 text-sm">
              {social.map(([k, v]) => (
                <li key={k}>
                  <a href={v} target="_blank" rel="noopener noreferrer" className="press inline-flex min-h-10 items-center rounded-full border border-ivory/20 px-4 capitalize hover:border-champagne hover:text-champagne">
                    {k === "x" ? "X" : k === "googleBusiness" ? "Google" : k}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Services" className="md:col-span-2">
          <h3 className="eyebrow !text-champagne">Services</h3>
          <ul className="mt-4 space-y-2.5 text-[0.95rem] text-ivory/80">
            <li><Link className="hover:text-white" href="/buy/">Buy property</Link></li>
            <li><Link className="hover:text-white" href="/rent/">Rent a home</Link></li>
            <li><Link className="hover:text-white" href="/sell-property/">Sell your property</Link></li>
            <li><Link className="hover:text-white" href="/sell-property/?mode=rent-out">Rent out your property</Link></li>
            <li><Link className="hover:text-white" href="/commercial/">Commercial property</Link></li>
            <li><Link className="hover:text-white" href="/commercial/leasing/">Commercial leasing</Link></li>
            <li><Link className="hover:text-white" href="/properties/">All properties</Link></li>
          </ul>
        </nav>

        <nav aria-label="Property types" className="md:col-span-2">
          <h3 className="eyebrow !text-champagne">Property types</h3>
          <ul className="mt-4 space-y-2.5 text-[0.95rem] text-ivory/80">
            {PROPERTY_CATEGORIES.map((c) => (
              <li key={c.key}>
                <Link className="hover:text-white" href={`/properties/?${c.query}`}>
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Areas" className="md:col-span-2">
          <h3 className="eyebrow !text-champagne">Areas</h3>
          <ul className="mt-4 space-y-2.5 text-[0.95rem] text-ivory/80">
            {topAreas.map((l) => (
              <li key={l.slug}>
                <Link className="hover:text-white" href={`/areas/${l.slug}/`}>
                  {l.name}
                </Link>
              </li>
            ))}
            {REGIONS.filter((r) => r.slug !== "south-delhi").map((r) => (
              <li key={r.slug}>
                <Link className="hover:text-white" href={`/areas/${r.slug}/`}>
                  {r.name}
                </Link>
              </li>
            ))}
            <li>
              <Link className="text-champagne hover:text-white" href="/areas/">
                All areas &rarr;
              </Link>
            </li>
          </ul>
        </nav>

        <div className="md:col-span-2">
          <h3 className="eyebrow !text-champagne">Contact</h3>
          <ul className="mt-4 space-y-3 text-[0.95rem] text-ivory/80">
            {tel && (
              <li>
                <TrackedLink href={tel} event="click_call" params={{ location: "footer" }} className="flex items-start gap-2 hover:text-white">
                  <IconPhone size={18} className="mt-0.5 shrink-0 text-champagne" />
                  {settings.phone}
                </TrackedLink>
              </li>
            )}
            {wa && (
              <li>
                <TrackedLink href={wa} event="click_whatsapp" params={{ location: "footer" }} className="flex items-start gap-2 hover:text-white" external>
                  <IconWhatsApp size={18} className="mt-0.5 shrink-0 text-champagne" />
                  WhatsApp us
                </TrackedLink>
              </li>
            )}
            {settings.email && (
              <li>
                <a href={`mailto:${settings.email}`} className="flex items-start gap-2 break-all hover:text-white">
                  <IconMail size={18} className="mt-0.5 shrink-0 text-champagne" />
                  {settings.email}
                </a>
              </li>
            )}
            {settings.address && (
              <li className="flex items-start gap-2">
                <IconMapPin size={18} className="mt-0.5 shrink-0 text-champagne" />
                <span>{settings.address}</span>
              </li>
            )}
            {settings.hours && (
              <li className="flex items-start gap-2">
                <IconClock size={18} className="mt-0.5 shrink-0 text-champagne" />
                <span>{settings.hours}</span>
              </li>
            )}
            <li>
              <Link href="/share-requirement/" className="inline-flex items-center gap-2 text-champagne underline-offset-4 hover:underline">
                Share your requirement →
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col gap-3 py-6 text-sm text-ivory/60 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {BRAND.legalName}. All rights reserved.
            {settings.reraNumber && <span className="ml-2">RERA: {settings.reraNumber}</span>}
            <span className="mt-1 block text-xs text-ivory/45">Photographs marked &ldquo;representative&rdquo; are illustrative and do not show a specific property.</span>
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            <li><Link href="/privacy-policy/" className="hover:text-white">Privacy policy</Link></li>
            <li><Link href="/terms/" className="hover:text-white">Terms</Link></li>
            <li><Link href="/areas/" className="hover:text-white">Areas we serve</Link></li>
            <li><Link href="/insights/" className="hover:text-white">Insights</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
