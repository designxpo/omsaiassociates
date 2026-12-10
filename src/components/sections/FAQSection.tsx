import type { FAQ } from "@/content/types";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqSchema } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";

/** Accessible accordion (native <details>) + FAQPage structured data for answer engines. */
export function FAQSection({
  faqs,
  title = "Frequently asked questions",
  eyebrow = "Answers",
  lede,
  withSchema = true,
  className = "",
}: {
  faqs: FAQ[];
  title?: string;
  eyebrow?: string;
  lede?: string;
  withSchema?: boolean;
  className?: string;
}) {
  if (!faqs.length) return null;
  return (
    <section className={`py-16 md:py-24 ${className}`} aria-labelledby="faq-title">
      <div className="container-x grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          <div id="faq-title">
            <SectionHeading eyebrow={eyebrow} title={title} lede={lede} />
          </div>
        </div>
        <div className="md:col-span-8">
          <ul className="divide-y divide-border border-y border-border">
            {faqs.map((f, i) => (
              <li key={i}>
                <details className="group py-5" {...(i === 0 ? { open: true } : {})}>
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-left font-display text-lg text-forest md:text-xl [&::-webkit-details-marker]:hidden">
                    <h3 className="font-display">{f.q}</h3>
                    <span
                      aria-hidden
                      className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-champagne/60 text-champagne transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-3xl leading-relaxed text-muted">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {withSchema && <JsonLd data={faqSchema(faqs)} />}
    </section>
  );
}
