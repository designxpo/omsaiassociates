import type { Metadata } from "next";
import { IntentLanding } from "@/components/sections/IntentLanding";
import { RENT } from "@/content/intents";
import { cleanFilters } from "@/lib/properties/public";
import { hasActiveFilters } from "@/lib/properties/describe";
import { pageMetadata } from "@/lib/seo";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const f = cleanFilters(await searchParams);
  return pageMetadata({
    title: "Homes for Rent in South Delhi, Gurugram & Noida",
    description: "Rent builder floors, houses and apartments in Green Park, Hauz Khas, GK, Gurugram and Noida. Verified availability, clear agreements and local guidance.",
    path: RENT.path,
    noindex: hasActiveFilters(f),
  });
}

export default async function Page({ searchParams }: { searchParams: SP }) {
  const f = cleanFilters(await searchParams);
  return <IntentLanding cfg={RENT} filters={f} />;
}
