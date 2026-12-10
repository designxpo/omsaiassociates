import Link from "next/link";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { FilterBar } from "@/components/search/FilterBar";
import { ListingResults } from "@/components/property/ListingResults";
import { BriefSection } from "@/components/sections/BriefSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ArrowLink, ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import type { PhotoKey } from "@/content/images";
import { IconArrowRight, IconCheck, IconMapPin } from "@/components/ui/icons";
import { firstSentence } from "@/lib/format";
import { localityOptionGroups, regionOptions } from "@/content/options";
import { getLocality } from "@/content/localities";
import { REGIONS } from "@/content/regions";
import type { FAQ } from "@/content/types";
import type { SearchFilters } from "@/lib/properties/public";
import type { LeadForm } from "@/lib/leads/schema";
import type { LeadValues } from "@/components/forms/LeadForm";

export interface IntentConfig {
  path: string;
  crumbs: Crumb[];
  eyebrow: string;
  h1: string;
  lede: string;
  /** Omit to let visitors choose buy / rent / lease (e.g. the commercial hub). */
  lockIntent?: "buy" | "rent" | "lease";
  presetType?: string;
  howTitle: string;
  how: { title: string; body: string }[];
  areaSlugs: string[];
  areaTitle: string;
  faqs: FAQ[];
  form: LeadForm;
  formTitle: string;
  formLede: string;
  formDefaults?: Partial<LeadValues>;
  secondaryCta?: { href: string; label: string };
  related?: { href: string; label: string }[];
  /** Hero photograph; defaults by intent. */
  photo?: PhotoKey;
}

export async function IntentLanding({ cfg, filters }: { cfg: IntentConfig; filters: SearchFilters }) {
  const f: SearchFilters = { ...filters, intent: cfg.lockIntent ?? filters.intent, type: filters.type ?? cfg.presetType };
  const areas = cfg.areaSlugs.map((s) => getLocality(s)).filter(Boolean) as NonNullable<ReturnType<typeof getLocality>>[];
  return (
    <>
      <section className="pb-8 pt-10 md:pt-14">
        <div className="container-x">
          <Breadcrumbs items={cfg.crumbs} />
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="chip rise">{cfg.eyebrow}</p>
              <h1 className="display-lg rise mt-5 text-charcoal" style={{ "--i": 1 } as React.CSSProperties}>
                {cfg.h1}
              </h1>
              <p className="rise mt-5 max-w-xl text-lg leading-relaxed text-muted" style={{ "--i": 2 } as React.CSSProperties}>
                {firstSentence(cfg.lede)}
              </p>
              <div className="rise mt-8 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
                <ArrowLink href="#share-requirement">Share your requirement</ArrowLink>
                {cfg.secondaryCta && (
                  <ButtonLink href={cfg.secondaryCta.href} variant="secondary" size="lg">
                    {cfg.secondaryCta.label}
                  </ButtonLink>
                )}
              </div>
            </div>
            <div className="relative hidden aspect-[5/4] overflow-hidden lg:col-span-5 lg:block organic">
              <Photo slot={cfg.photo ?? (cfg.lockIntent === "rent" ? "interior-living" : cfg.lockIntent === "buy" ? "type-builder-floor" : "type-commercial")} priority sizes="40vw" className="hero-settle" />
            </div>
          </div>
          <div className="mt-10">
            <FilterBar action={cfg.path} values={f} lockIntent={cfg.lockIntent} localityGroups={localityOptionGroups()} regionOptions={regionOptions()} />
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="container-x">
          <ListingResults filters={f} basePath={cfg.path} omitFromLinks={cfg.lockIntent ? ["intent"] : []} />
        </div>
      </section>

      <section className="bg-surface py-16 md:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="How we help" title={cfg.howTitle} />
          </div>
          <ol className="border-t border-forest/10 lg:col-span-7">
            {cfg.how.map((h, i) => (
              <li key={h.title} data-reveal style={{ "--i": i } as React.CSSProperties} className="flex items-baseline gap-6 border-b border-forest/10 py-5">
                <span className="w-8 shrink-0 font-display text-lg text-gold-ink">0{i + 1}</span>
                <h3 className="font-display text-xl text-charcoal md:text-2xl">{h.title}</h3>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container-x">
          <SectionHeading eyebrow="Areas" title={cfg.areaTitle} />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((l) => (
              <li key={l.slug}>
                <Link
                  href={`/areas/${l.slug}/`}
                  className="group press flex h-full items-center justify-between gap-3 rounded-2xl border border-border bg-white px-5 py-4 transition-colors hover:border-forest/30"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ivory text-forest">
                      <IconMapPin size={16} />
                    </span>
                    <span>
                      <span className="block font-display text-lg leading-tight text-charcoal">{l.name}</span>
                      <span className="text-xs text-muted">{l.city}</span>
                    </span>
                  </span>
                  <IconArrowRight size={16} className="text-forest/40 transition-colors group-hover:text-forest" />
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <li key={r.slug}>
                <Link href={`/areas/${r.slug}/`} className="inline-flex rounded-full border border-border bg-white px-4 py-2 text-sm text-forest hover:border-forest/40">
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
          {cfg.related && (
            <div className="mt-10 rounded-2xl bg-white p-6">
              <p className="eyebrow">Related guides</p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {cfg.related.map((r) => (
                  <li key={r.href} className="flex items-start gap-2 text-forest">
                    <IconCheck size={16} className="mt-1 text-gold-ink" />
                    <Link href={r.href} className="underline-offset-4 hover:underline">
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <FAQSection faqs={cfg.faqs} className="bg-surface" />
      <BriefSection form={cfg.form} title={cfg.formTitle} lede={cfg.formLede} defaults={cfg.formDefaults} placement={cfg.path} />
      <FinalCTA />
    </>
  );
}
