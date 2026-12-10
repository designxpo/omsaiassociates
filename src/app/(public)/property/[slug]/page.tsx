import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { PropertyCard, priceText } from "@/components/property/PropertyCard";
import { LeadForm } from "@/components/forms/LeadForm";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { TrackView } from "@/components/analytics/TrackView";
import { JsonLd } from "@/components/seo/JsonLd";
import { buttonClass } from "@/components/ui/Button";
import { IconArea, IconBath, IconBed, IconCar, IconCheck, IconLayers, IconMapPin, IconPhone, IconSofa, IconWhatsApp, IconCompass, IconCalendar, IconLock } from "@/components/ui/icons";
import { getPropertyMedia, getPublicPropertyBySlug, getSimilarProperties } from "@/lib/properties/public";
import { getLocality } from "@/content/localities";
import { localityOptionGroups } from "@/content/options";
import { getSettings } from "@/lib/settings";
import { FURNISHING, labelOf, propertyTypeLabel, transactionLabel } from "@/lib/constants";
import { formatArea, formatDate, telLink, whatsappLink } from "@/lib/format";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/content/site";

export const revalidate = 300;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPublicPropertyBySlug(slug).catch(() => null);
  if (!p) return { title: "Property not found", robots: { index: false } };
  const title = p.seoTitle || `${p.title} — ${transactionLabel(p.transactionType)} in ${p.localityName}`;
  const description =
    p.seoDescription ||
    `${propertyTypeLabel(p.propertyType)} ${transactionLabel(p.transactionType).toLowerCase()} in ${p.localityName}. ${priceText(p)}. Property ID ${p.code}. Enquire with Om Sai Associates.`;
  return {
    ...pageMetadata({ title, description, path: `/property/${p.slug}/`, image: p.coverImageUrl }),
    // Listings that are no longer available stay reachable but drop out of the index.
    ...(p.availability !== "available" ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function PropertyPage({ params }: { params: Params }) {
  const { slug } = await params;
  const p = await getPublicPropertyBySlug(slug);
  if (!p) notFound();
  const [media, similar, settings] = await Promise.all([getPropertyMedia(p.id), getSimilarProperties(p), getSettings()]);
  const loc = getLocality(p.localitySlug);
  const images = [
    ...(p.coverImageUrl ? [{ url: p.coverImageUrl, alt: p.title }] : []),
    ...media.filter((m) => m.url !== p.coverImageUrl && m.mediaType === "image").map((m) => ({ url: m.url, alt: m.altText ?? p.title })),
  ];
  const floorPlans = media.filter((m) => m.mediaType === "floor-plan");
  const url = `${SITE_URL}/property/${p.slug}/`;
  const tel = telLink(settings.phone);
  const wa = whatsappLink(settings.whatsapp || settings.phone, `Hello Om Sai Associates, I'm interested in ${p.title} (ID ${p.code}). ${url}`);
  const available = p.availability === "available";

  const facts = [
    p.bedrooms ? { icon: IconBed, label: "Bedrooms", value: String(p.bedrooms) } : null,
    p.bathrooms ? { icon: IconBath, label: "Bathrooms", value: String(p.bathrooms) } : null,
    p.areaValue ? { icon: IconArea, label: "Area", value: formatArea(p.areaValue, p.areaUnit) } : null,
    p.floorLabel ? { icon: IconLayers, label: "Floor", value: p.totalFloors ? `${p.floorLabel} of ${p.totalFloors}` : p.floorLabel } : null,
    p.furnishing ? { icon: IconSofa, label: "Furnishing", value: labelOf(FURNISHING, p.furnishing) } : null,
    p.parkingCount !== null && p.parkingCount !== undefined ? { icon: IconCar, label: "Parking", value: p.parkingCount === 0 ? "None" : String(p.parkingCount) } : null,
    p.facing ? { icon: IconCompass, label: "Facing", value: p.facing } : null,
    p.possessionText ? { icon: IconCalendar, label: "Possession", value: p.possessionText } : null,
  ].filter(Boolean) as { icon: typeof IconBed; label: string; value: string }[];

  const listingSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: p.title,
    url,
    description: p.description.slice(0, 500) || undefined,
    datePosted: p.publishedAt ?? undefined,
    dateModified: p.updatedAt ?? undefined,
    image: images.map((i) => (i.url.startsWith("http") ? i.url : absoluteUrl(i.url))),
    identifier: p.code,
    provider: { "@id": `${SITE_URL}/#organization` },
    about: {
      "@type": p.propertyType === "apartment" || p.propertyType === "penthouse" ? "Apartment" : p.propertyType === "independent-house" ? "SingleFamilyResidence" : "Accommodation",
      address: { "@type": "PostalAddress", addressLocality: loc?.name ?? p.localityName, addressRegion: loc?.city ?? "Delhi", addressCountry: "IN" },
      ...(p.bedrooms ? { numberOfBedrooms: p.bedrooms } : {}),
      ...(p.bathrooms ? { numberOfBathroomsTotal: p.bathrooms } : {}),
      ...(p.areaValue && p.areaUnit === "sq-ft" ? { floorSize: { "@type": "QuantitativeValue", value: p.areaValue, unitCode: "FTK" } } : {}),
    },
    ...(p.priceAmount && !p.priceOnRequest && available
      ? { offers: { "@type": "Offer", price: p.priceAmount, priceCurrency: "INR", availability: "https://schema.org/InStock", businessFunction: p.transactionType === "sale" ? "http://purl.org/goodrelations/v1#Sell" : "http://purl.org/goodrelations/v1#LeaseOut" } }
      : {}),
  };

  return (
    <>
      <TrackView event="property_view" params={{ property_id: p.code, property_type: p.propertyType, transaction_type: p.transactionType, locality: p.localitySlug }} />
      <section className="pb-16 pt-8 md:pt-12">
        <div className="container-x">
          <Breadcrumbs
            items={[
              { name: "Properties", href: "/properties/" },
              ...(loc ? [{ name: loc.name, href: `/areas/${loc.slug}/` }] : []),
              { name: p.code, href: `/property/${p.slug}/` },
            ]}
          />

          {!available && (
            <p className="mt-6 rounded-2xl border border-champagne/60 bg-white px-5 py-4 text-forest" role="status">
              This property is no longer available ({p.availability.replace("-", " ")}). Share your requirement and we&rsquo;ll suggest similar options.
            </p>
          )}

          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-forest px-3 py-1 text-xs font-semibold text-white">{transactionLabel(p.transactionType)}</span>
                <span className="rounded-full border border-border bg-white px-3 py-1 text-xs text-muted">{propertyTypeLabel(p.propertyType)}</span>
                <span className="rounded-full border border-border bg-white px-3 py-1 text-xs text-muted">ID {p.code}</span>
              </div>
              <h1 className="mt-4 max-w-3xl display-lg text-charcoal">{p.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-muted">
                <IconMapPin size={17} className="text-gold-ink" />
                {[p.localityName, loc?.city].filter(Boolean).join(", ")}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <IconLock size={15} className="text-gold-ink" />
                Exact location is shared once your visit is confirmed.
              </p>
            </div>
            <div className="md:text-right">
              <p className="font-display text-3xl text-forest md:text-4xl">{priceText(p)}</p>
              {p.depositText && <p className="mt-1 text-sm text-muted">{p.depositText}</p>}
            </div>
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <PropertyGallery images={images} type={p.propertyType} title={p.title} />

              {facts.length > 0 && (
                <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {facts.map((f) => (
                    <div key={f.label} className="rounded-2xl border border-border bg-white p-4">
                      <dt className="flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] text-muted">
                        <f.icon size={15} className="text-gold-ink" /> {f.label}
                      </dt>
                      <dd className="mt-1.5 font-display text-lg text-forest">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {p.description && (
                <section className="mt-10" aria-labelledby="about-h">
                  <h2 id="about-h" className="font-display text-2xl text-forest">
                    About this property
                  </h2>
                  <div className="prose-osa mt-3 text-[1.02rem] text-charcoal">
                    {p.description
                      .split(/\n{2,}/)
                      .filter(Boolean)
                      .map((para, i) => (
                        <p key={i} className="whitespace-pre-line">
                          {para}
                        </p>
                      ))}
                  </div>
                </section>
              )}

              {p.features.length > 0 && (
                <section className="mt-10" aria-labelledby="features-h">
                  <h2 id="features-h" className="font-display text-2xl text-forest">
                    Features
                  </h2>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-charcoal">
                        <IconCheck size={18} className="mt-0.5 shrink-0 text-gold-ink" /> {f}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {floorPlans.length > 0 && (
                <section className="mt-10">
                  <h2 className="font-display text-2xl text-forest">Floor plans</h2>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {floorPlans.map((fp) => (
                      <li key={fp.id}>
                        <a href={fp.url} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-border bg-white p-4 text-forest underline-offset-4 hover:underline">
                          {fp.altText || "View floor plan"}
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {p.videoUrl && /^https:\/\//.test(p.videoUrl) && (
                <p className="mt-8">
                  <a href={p.videoUrl} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>
                    Watch the video walkthrough
                  </a>
                </p>
              )}

              {loc && (
                <section className="mt-12 rounded-[1.5rem] bg-forest p-7 text-ivory">
                  <p className="eyebrow !text-champagne">About the area</p>
                  <h2 className="mt-2 font-display text-2xl">{loc.name}</h2>
                  <p className="mt-3 leading-relaxed text-ivory/80">{loc.summary}</p>
                  <Link href={`/areas/${loc.slug}/`} className="mt-4 inline-block text-champagne underline-offset-4 hover:underline">
                    Read the {loc.name} guide →
                  </Link>
                </section>
              )}
              {p.updatedAt && <p className="mt-6 text-xs text-muted">Listing updated {formatDate(p.updatedAt)}. Details are confirmed with the owner but should be re-verified before any commitment.</p>}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-4">
                <div className="card p-5 md:p-6">
                  {available ? (
                    <LeadForm
                      form="site_visit"
                      propertyId={p.id}
                      localityGroups={localityOptionGroups()}
                      title="Arrange a visit"
                      description="Share your details and preferred date. A consultant will confirm availability and call you."
                      submitLabel="Request a visit"
                      whatsappNumber={settings.whatsapp || settings.phone || null}
                      placement="property_page"
                    />
                  ) : (
                    <LeadForm
                      form="brief"
                      localityGroups={localityOptionGroups()}
                      defaults={{ intent: p.transactionType === "sale" ? "buy" : p.transactionType === "rent" ? "rent" : "lease", localitySlug: p.localitySlug, propertyType: p.propertyType }}
                      title="Find something similar"
                      submitLabel="Send my requirement"
                      whatsappNumber={settings.whatsapp || settings.phone || null}
                      placement="property_page_unavailable"
                    />
                  )}
                </div>
                {(tel || wa) && (
                  <div className="grid grid-cols-2 gap-3">
                    {tel && (
                      <TrackedLink href={tel} event="click_call" params={{ location: "property_page", property_id: p.code }} className={buttonClass("secondary", "md", "w-full")}>
                        <IconPhone size={18} /> Call
                      </TrackedLink>
                    )}
                    {wa && (
                      <TrackedLink href={wa} event="click_whatsapp" params={{ location: "property_page", property_id: p.code }} external className={buttonClass("secondary", "md", "w-full")}>
                        <IconWhatsApp size={18} /> WhatsApp
                      </TrackedLink>
                    )}
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="bg-surface py-14 md:py-20">
          <div className="container-x">
            <h2 className="text-3xl text-forest">Similar properties</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((s) => (
                <PropertyCard key={s.id} p={s} />
              ))}
            </div>
          </div>
        </section>
      )}
      <JsonLd data={listingSchema} />
    </>
  );
}
