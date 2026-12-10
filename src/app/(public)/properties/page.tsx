import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FilterBar } from "@/components/search/FilterBar";
import { ListingResults } from "@/components/property/ListingResults";
import { BriefSection } from "@/components/sections/BriefSection";
import { cleanFilters } from "@/lib/properties/public";
import { describeSearch, hasActiveFilters } from "@/lib/properties/describe";
import { localityOptionGroups, regionOptions } from "@/content/options";
import { pageMetadata } from "@/lib/seo";
import { getRegion } from "@/content/regions";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const f = cleanFilters(await searchParams);
  const filtered = hasActiveFilters(f);
  // Filtered permutations are not indexed; they canonicalise to /properties/.
  return pageMetadata({
    title: filtered ? describeSearch(f) : "Properties for Sale, Rent & Lease in Delhi NCR",
    description:
      "Browse verified builder floors, houses, apartments and commercial properties across Delhi, Gurugram and Noida — or share your requirement for options shared privately.",
    path: "/properties/",
    noindex: filtered,
  });
}

export default async function PropertiesPage({ searchParams }: { searchParams: SP }) {
  const f = cleanFilters(await searchParams);
  const heading = hasActiveFilters(f) ? describeSearch(f) : "Properties across Delhi NCR";
  const regionLocality = getRegion(f.locality ?? "") ? "" : f.locality;
  return (
    <>
      <section className="pb-8 pt-10 md:pt-14">
        <div className="container-x">
          <Breadcrumbs items={[{ name: "Properties", href: "/properties/" }]} />
          <h1 className="mt-5 display-lg text-charcoal">{heading}</h1>
          <p className="mt-3 max-w-2xl text-muted">
            Verified listings currently on our books. Many properties are shared privately — if you don&rsquo;t see the right one, share your
            requirement below.
          </p>
          <div className="mt-8">
            <FilterBar action="/properties/" values={f} localityGroups={localityOptionGroups()} regionOptions={regionOptions()} />
          </div>
        </div>
      </section>
      <section className="pb-6">
        <div className="container-x">
          <ListingResults filters={f} basePath="/properties/" />
        </div>
      </section>
      <BriefSection
        placement="properties_page"
        title="Didn't find it? We'll look for you."
        defaults={{
          intent: (f.intent as "buy" | "rent" | "lease" | undefined) ?? "buy",
          localitySlug: regionLocality ?? "",
          propertyType: f.type && f.type !== "commercial" ? f.type : "",
          budget: f.budget ?? "",
        }}
      />
    </>
  );
}
