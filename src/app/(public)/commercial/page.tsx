import type { Metadata } from "next";
import { IntentLanding } from "@/components/sections/IntentLanding";
import { COMMERCIAL } from "@/content/intents";
import { cleanFilters } from "@/lib/properties/public";
import { hasActiveFilters } from "@/lib/properties/describe";
import { pageMetadata } from "@/lib/seo";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const f = cleanFilters(await searchParams);
  return pageMetadata({
    title: "Commercial Property in Delhi NCR — Offices, Shops & Showrooms",
    description: "Buy, rent or lease offices, shops, showrooms and commercial buildings in South Delhi, Gurugram and Noida with Om Sai Associates.",
    path: COMMERCIAL.path,
    noindex: hasActiveFilters(f),
  });
}

export default async function Page({ searchParams }: { searchParams: SP }) {
  const f = cleanFilters(await searchParams);
  return <IntentLanding cfg={COMMERCIAL} filters={f} />;
}
