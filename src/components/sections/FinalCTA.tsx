import { getSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/format";
import { ArrowLink } from "@/components/ui/Button";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Photo } from "@/components/ui/Photo";
import { IconPhone, IconWhatsApp } from "@/components/ui/icons";

export async function FinalCTA({
  title = "Looking for the right property?",
  body = "Speak to a consultant about buying, selling, renting or leasing anywhere in Delhi, Gurugram or the NCR.",
}: {
  title?: string;
  body?: string;
}) {
  const s = await getSettings();
  const tel = telLink(s.phone);
  const wa = whatsappLink(s.whatsapp || s.phone, s.whatsappGreeting);
  const ghost = "press inline-flex h-[3.25rem] items-center gap-2 rounded-full border border-ivory/30 px-6 font-medium text-ivory hover:bg-ivory/10";
  return (
    <section className="pb-16 md:pb-24">
      <div className="container-x">
        <div data-reveal="scale" className="relative isolate overflow-hidden rounded-[2rem] bg-forest-deep px-6 py-14 text-ivory md:px-14 md:py-20">
          <div className="absolute inset-y-0 right-0 -z-10 w-full md:w-[55%]">
            <Photo slot="region-gurugram" alt="" label="none" sizes="(min-width: 768px) 55vw, 100vw" />
            <div className="absolute inset-0 bg-gradient-to-r from-forest-deep via-forest-deep/80 to-forest-deep/20 md:via-forest-deep/50" />
          </div>
          <div className="max-w-xl">
            <p className="chip chip-light">Speak to a consultant</p>
            <h2 className="display-lg mt-5 text-ivory">{title}</h2>
            <p className="mt-4 text-lg leading-relaxed text-ivory/80">{body}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <ArrowLink href="/share-requirement/" tone="gold">
                Share your requirement
              </ArrowLink>
              {tel && (
                <TrackedLink href={tel} event="click_call" params={{ location: "final_cta" }} className={ghost}>
                  <IconPhone size={18} /> Call us
                </TrackedLink>
              )}
              {wa && (
                <TrackedLink href={wa} event="click_whatsapp" params={{ location: "final_cta" }} external className={ghost}>
                  <IconWhatsApp size={18} /> WhatsApp
                </TrackedLink>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
