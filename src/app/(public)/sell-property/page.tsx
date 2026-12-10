import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Photo } from "@/components/ui/Photo";
import { LeadForm } from "@/components/forms/LeadForm";
import { FAQSection } from "@/components/sections/FAQSection";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { IconCheck, IconDocument, IconHandshake, IconLock, IconUsers } from "@/components/ui/icons";
import { localityOptionGroups } from "@/content/options";
import { getSettings } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

type SP = Promise<Record<string, string | string[] | undefined>>;

export const metadata: Metadata = pageMetadata({
  title: "Sell or Rent Out Your Property in Delhi, Gurugram & Noida",
  description:
    "Selling or renting out a builder floor, house, apartment or commercial space? Realistic pricing, honest presentation, qualified buyers and tenants, and paperwork support from Om Sai Associates.",
  path: "/sell-property/",
});

const FAQS = [
  {
    q: "What happens after I submit my property details?",
    a: "A consultant calls you to understand the property, its documents and your goals. We then suggest a realistic asking range based on comparable properties and agree how you would like it marketed — publicly or privately to qualified buyers or tenants.",
  },
  {
    q: "Will my property be published on the website automatically?",
    a: "No. Nothing is published without your approval. We verify the details with you first, and you decide whether the property is listed publicly or shared privately.",
  },
  {
    q: "Can you guarantee a price or a sale date?",
    a: "No honest consultant can guarantee either. What we can do is price realistically, present the property well, bring serious buyers and keep the process moving.",
  },
  {
    q: "Which documents should I keep ready?",
    a: "Your sale deed and previous title documents, the sanctioned plan and completion or occupancy certificate, freehold or lease papers, recent property tax and utility bills, and a loan closure letter if the property was mortgaged.",
  },
  {
    q: "I live outside India. Can you still help?",
    a: "Yes. We coordinate visits, photographs and documentation on your behalf and keep you updated throughout, working alongside your lawyer for the legal steps.",
  },
];

export default async function SellPropertyPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const rentOut = sp.mode === "rent-out";
  const settings = await getSettings();
  return (
    <>
      <section className="pb-14 pt-10 md:pt-14">
        <div className="container-x">
          <Breadcrumbs items={[{ name: "Sell or rent out", href: "/sell-property/" }]} />
          <div className="mt-6 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="chip">For property owners
              </p>
              <h1 className="mt-4 display-lg text-charcoal">
                {rentOut ? "Thinking of renting out your property?" : "Thinking of selling your property?"}
              </h1>
              <p className="mt-5 text-lg leading-relaxed text-muted">
                Share a few details and a consultant will get in touch to understand your property and your goals. We&rsquo;ll give you a
                realistic view of the market, present your property honestly and bring only {rentOut ? "tenants" : "buyers"} who have been qualified
                first.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  { icon: IconHandshake, t: "Realistic pricing", b: "An asking range based on genuinely comparable properties." },
                  { icon: IconUsers, t: `Qualified ${rentOut ? "tenants" : "buyers"} only`, b: "Budget, timeline and intent checked before any visit." },
                  { icon: IconLock, t: "Your privacy, your choice", b: "Public listing or private marketing — exact address shared only with your permission." },
                  { icon: IconDocument, t: "Paperwork coordinated", b: rentOut ? "Clear agreements and tenant verification." : "Documents organised early, with support through to registration." },
                ].map((x) => (
                  <li key={x.t} className="flex gap-4">
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-gold-ink shadow-[var(--shadow-card)]">
                      <x.icon size={20} />
                    </span>
                    <span>
                      <span className="block font-display text-lg text-forest">{x.t}</span>
                      <span className="block text-sm leading-relaxed text-muted">{x.b}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <div className="organic relative mt-10 hidden aspect-[4/3] overflow-hidden lg:block">
                <Photo slot="type-independent-house" sizes="35vw" />
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="card p-5 md:p-8" id="owner-form">
                <LeadForm
                  key={rentOut ? "rent-out" : "sell"}
                  form="seller"
                  localityGroups={localityOptionGroups()}
                  defaults={{ intent: rentOut ? "rent-out" : "sell" }}
                  title="Tell us about your property"
                  description="Takes about two minutes. We'll call you to discuss — nothing is published without your approval."
                  submitLabel="Request a consultation"
                  whatsappNumber={settings.whatsapp || settings.phone || null}
                  placement="sell_page"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-16 md:py-20">
        <div className="container-x grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Before you list"
              title="What to keep ready"
              lede="Ready documents shorten the time from offer to registration — and give serious buyers confidence."
            />
            <p className="mt-6 text-sm text-muted">
              Read our full guide:{" "}
              <Link href="/insights/how-to-prepare-property-for-sale-delhi-ncr/" className="text-forest underline underline-offset-4">
                How to prepare your property for sale in Delhi NCR
              </Link>
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {[
              "Sale deed and previous title documents",
              "Sanctioned plan and completion / occupancy certificate",
              "Freehold conversion deed or authority lease papers",
              "Recent property tax and utility bills",
              "Society or RWA no-dues, where applicable",
              "Loan closure letter if the property was mortgaged",
            ].map((d) => (
              <li key={d} className="flex items-start gap-3 rounded-2xl border border-border bg-white p-4 text-[0.95rem] text-charcoal">
                <IconCheck size={18} className="mt-0.5 shrink-0 text-gold-ink" />
                {d}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FAQSection faqs={FAQS} title="Questions owners ask" />
      <FinalCTA title="Prefer to talk first?" body="Call or WhatsApp a consultant to discuss selling or renting out your property." />
    </>
  );
}
