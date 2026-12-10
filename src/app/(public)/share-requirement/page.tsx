import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LeadForm } from "@/components/forms/LeadForm";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { IconCheck, IconPhone, IconWhatsApp } from "@/components/ui/icons";
import { localityOptionGroups } from "@/content/options";
import { PROCESS } from "@/content/site";
import { getSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

type SP = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = pageMetadata({
  title: "Share Your Property Requirement — Speak to a Consultant",
  description:
    "Tell Om Sai Associates what you want to buy, rent, sell or lease in Delhi, Gurugram or Noida. A consultant will call you with verified options.",
  path: "/share-requirement/",
});

const INTENTS = ["buy", "rent", "sell", "rent-out", "lease"] as const;

export default async function ShareRequirementPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const intentParam = typeof sp.intent === "string" && (INTENTS as readonly string[]).includes(sp.intent) ? (sp.intent as (typeof INTENTS)[number]) : "buy";
  const locality = typeof sp.locality === "string" ? sp.locality.slice(0, 80) : "";
  const s = await getSettings();
  const tel = telLink(s.phone);
  const wa = whatsappLink(s.whatsapp || s.phone, s.whatsappGreeting);

  return (
    <section className="pb-20 pt-10 md:pt-14">
      <div className="container-x">
        <Breadcrumbs items={[{ name: "Share your requirement", href: "/share-requirement/" }]} />
        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="chip">Speak to a consultant
            </p>
            <h1 className="mt-4 display-lg text-charcoal">Share your requirement</h1>
            <p className="mt-5 text-lg leading-relaxed text-muted">
              Buying, renting, selling or leasing — tell us what you need in a couple of minutes. A consultant will call you to understand the
              details and share options that genuinely fit.
            </p>
            <ol className="mt-8 space-y-5">
              {PROCESS.map((p) => (
                <li key={p.step} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-champagne/60 font-display text-sm text-forest">{p.step}</span>
                  <span>
                    <span className="block font-display text-lg text-forest">{p.title}</span>
                    <span className="block text-sm leading-relaxed text-muted">{p.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            {(tel || wa) && (
              <div className="mt-10 rounded-2xl border border-border bg-white p-5">
                <p className="text-sm text-muted">Prefer to talk now?</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  {tel && (
                    <TrackedLink href={tel} event="click_call" params={{ location: "share_requirement" }} className="inline-flex items-center gap-2 font-medium text-forest">
                      <IconPhone size={18} /> {s.phone}
                    </TrackedLink>
                  )}
                  {wa && (
                    <TrackedLink href={wa} event="click_whatsapp" params={{ location: "share_requirement" }} external className="inline-flex items-center gap-2 font-medium text-forest">
                      <IconWhatsApp size={18} /> WhatsApp
                    </TrackedLink>
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <div className="card p-5 md:p-8">
              <LeadForm
                form="brief"
                localityGroups={localityOptionGroups()}
                defaults={{ intent: intentParam, localitySlug: locality }}
                submitLabel="Send my requirement"
                whatsappNumber={s.whatsapp || s.phone || null}
                placement="share_requirement_page"
              />
            </div>
            <ul className="mt-6 grid gap-3 text-sm text-muted sm:grid-cols-3">
              {["No obligation", "Your details stay private", "Options verified before sharing"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <IconCheck size={16} className="text-gold-ink" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
