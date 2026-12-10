import type { Metadata } from "next";
import { BRAND, SITE_URL } from "@/content/site";
import { REGIONS } from "@/content/regions";
import { PUBLISHED_LOCALITIES } from "@/content/localities";
import type { FAQ } from "@/content/types";
import { sameAsLinks, type SiteSettings } from "@/lib/settings";

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Page metadata with canonical + OG defaults. */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const url = absoluteUrl(opts.path);
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: opts.title,
      description: opts.description,
      url,
      type: opts.type ?? "website",
      siteName: BRAND.name,
      locale: "en_IN",
      images: [{ url: opts.image || "/og-default.jpg", width: 1200, height: 630, alt: opts.title }],
      ...(opts.type === "article" ? { publishedTime: opts.publishedTime, modifiedTime: opts.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description },
  };
}

/** Organization / RealEstateAgent entity. Only verified, configured details are included. */
export function organizationSchema(s: SiteSettings): Record<string, unknown> {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${SITE_URL}/#organization`,
    name: BRAND.name,
    alternateName: "Om Sai Associates Real Estate Consultancy",
    url: SITE_URL,
    logo: absoluteUrl("/brand/logo-full.webp"),
    image: absoluteUrl("/og-default.jpg"),
    description: BRAND.shortDescription,
    slogan: BRAND.tagline,
    areaServed: [
      { "@type": "City", name: "New Delhi" },
      { "@type": "City", name: "Delhi" },
      { "@type": "City", name: "Gurugram" },
      { "@type": "City", name: "Noida" },
      { "@type": "City", name: "Greater Noida" },
      ...REGIONS.map((r) => ({ "@type": "Place", name: r.name })),
      ...PUBLISHED_LOCALITIES.slice(0, 15).map((l) => ({ "@type": "Place", name: `${l.name}, ${l.city}` })),
    ],
    knowsAbout: [
      "Builder floors in South Delhi",
      "Independent houses and bungalows",
      "Luxury apartments in Gurugram",
      "Commercial property leasing",
      "Residential property buying and selling",
      "Rental property",
      "Property documentation and due diligence",
    ],
    makesOffer: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Property buying assistance" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Property selling and marketing" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Residential rentals" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Commercial property and leasing" } },
    ],
  };
  if (s.phone) data.telephone = s.phone;
  if (s.email) data.email = s.email;
  if (s.foundingYear && /^\d{4}$/.test(s.foundingYear)) data.foundingDate = s.foundingYear;
  if (s.address) {
    data.address = {
      "@type": "PostalAddress",
      streetAddress: s.address,
      addressLocality: s.addressLocality || "New Delhi",
      addressRegion: "Delhi",
      postalCode: s.postalCode || undefined,
      addressCountry: "IN",
    };
  }
  if (s.mapUrl && /^https?:\/\//.test(s.mapUrl)) data.hasMap = s.mapUrl;
  const same = sameAsLinks(s);
  if (same.length) data.sameAs = same;
  return data;
}

export function websiteSchema(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BRAND.name,
    inLanguage: "en-IN",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function faqSchema(faqs: FAQ[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}
