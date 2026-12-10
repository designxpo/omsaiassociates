import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { LocalityCard } from "@/components/sections/LocalityCard";
import { BriefSection } from "@/components/sections/BriefSection";
import { REGIONS } from "@/content/regions";
import { localitiesInRegion } from "@/content/localities";
import { getLocalityCounts } from "@/lib/properties/public";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Areas We Serve — South Delhi, Central Delhi, Gurugram & Noida",
  description:
    "Local guides and property services across Green Park, Hauz Khas, Greater Kailash, Defence Colony, Golf Links, Dwarka, Golf Course Road, DLF Phases, Noida Expressway and more.",
  path: "/areas/",
});

export default async function AreasPage() {
  const counts = await getLocalityCounts();
  return (
    <>
      <section className="pb-6 pt-10 md:pt-14">
        <div className="container-x">
          <Breadcrumbs items={[{ name: "Areas", href: "/areas/" }]} />
          <p className="chip mt-6">Areas we serve
          </p>
          <h1 className="mt-4 max-w-3xl display-lg text-charcoal">Local knowledge across Delhi, Gurugram and Noida</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Our roots are in Green Park and Hauz Khas. Each guide below explains what an area offers, the kind of homes you will find, and the
            checks that matter there.
          </p>
          <nav aria-label="Regions" className="mt-8">
            <ul className="flex flex-wrap gap-2">
              {REGIONS.map((r) => (
                <li key={r.slug}>
                  <a href={`#${r.slug}`} className="inline-flex rounded-full border border-border bg-white px-4 py-2 text-sm text-forest hover:border-forest/40">
                    {r.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {REGIONS.map((r) => {
        const locs = localitiesInRegion(r.slug);
        if (!locs.length) return null;
        return (
          <section key={r.slug} id={r.slug} className="scroll-mt-24 py-12" aria-labelledby={`${r.slug}-h`}>
            <div className="container-x">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <h2 id={`${r.slug}-h`} className="text-3xl text-forest md:text-4xl">
                    {r.name}
                  </h2>
                  <p className="mt-2 leading-relaxed text-muted">{r.summary}</p>
                </div>
                <Link href={`/areas/${r.slug}/`} className="shrink-0 text-sm font-medium text-forest underline-offset-4 hover:underline">
                  {r.name} guide →
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {locs.map((l) => (
                  <LocalityCard key={l.slug} l={l} count={counts[l.slug]} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <BriefSection
        title="Looking somewhere not listed here?"
        lede="We regularly help clients in other Delhi NCR localities through our broker network. Tell us where and what you need, and we'll tell you honestly whether we can help."
        placement="areas_hub"
      />
    </>
  );
}
