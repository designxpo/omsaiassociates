import { LeadForm, type LeadValues } from "@/components/forms/LeadForm";
import type { LeadForm as LeadFormKind } from "@/lib/leads/schema";
import { localityOptionGroups } from "@/content/options";
import { getSettings } from "@/lib/settings";
import { IconCheck } from "@/components/ui/icons";
import { PROCESS } from "@/content/site";

/**
 * The core conversion block: a requirement brief on a dark panel, with the "how it works"
 * steps alongside. Used on the homepage, empty search results, locality and service pages.
 */
export async function BriefSection({
  id = "share-requirement",
  form = "brief",
  title = "Tell us what you're looking for",
  lede = "Many of the best properties in Delhi NCR are never advertised. Share your brief and a consultant will shortlist verified options from owners and our broker network.",
  defaults,
  eyebrow = "Share your requirement",
  points,
  placement,
}: {
  id?: string;
  form?: LeadFormKind;
  title?: string;
  lede?: string;
  defaults?: Partial<LeadValues>;
  eyebrow?: string;
  points?: string[];
  placement?: string;
}) {
  const settings = await getSettings();
  const bullets = points ?? PROCESS.map((p) => `${p.title} — ${p.body}`);
  return (
    <section id={id} className="scroll-mt-24 py-16 md:py-24" aria-labelledby={`${id}-title`}>
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest text-ivory">
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full border border-champagne/20" aria-hidden />
          <div className="pointer-events-none absolute -bottom-32 right-10 h-96 w-96 rounded-full border border-champagne/10" aria-hidden />
          <div className="relative grid gap-10 p-6 md:p-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <p className="chip chip-light">{eyebrow}
              </p>
              <h2 id={`${id}-title`} className="mt-4 text-[2rem] leading-[1.12] text-ivory md:text-[2.6rem]">
                {title}
              </h2>
              <p className="mt-4 leading-relaxed text-ivory/80">{lede}</p>
              <ul className="mt-8 space-y-4">
                {bullets.map((b) => (
                  <li key={b} className="flex gap-3 text-[0.95rem] leading-relaxed text-ivory/85">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-champagne/15 text-champagne">
                      <IconCheck size={14} />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-7">
              <div className="rounded-[1.5rem] bg-white p-5 text-charcoal md:p-8">
                <LeadForm
                  form={form}
                  localityGroups={localityOptionGroups()}
                  defaults={defaults}
                  whatsappNumber={settings.whatsapp || settings.phone || null}
                  submitLabel="Send my requirement"
                  placement={placement ?? id}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
