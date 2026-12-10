import type { Metadata } from "next";
import { IntentLanding } from "@/components/sections/IntentLanding";
import { BUY } from "@/content/intents";
import { cleanFilters } from "@/lib/properties/public";
import { hasActiveFilters } from "@/lib/properties/describe";
import { pageMetadata } from "@/lib/seo";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const f = cleanFilters(await searchParams);
  return pageMetadata({
    title: "Buy Property in Delhi, Gurugram & Noida — Floors, Houses & Apartments",
    description: "Buy builder floors, independent houses, apartments and commercial property across South Delhi, Gurugram and Noida. Verified shortlists and personal guidance from Om Sai Associates.",
    path: BUY.path,
    noindex: hasActiveFilters(f),
  });
}

export default async function Page({ searchParams }: { searchParams: SP }) {
  const f = cleanFilters(await searchParams);
  return <IntentLanding cfg={BUY} filters={f} />;
}
