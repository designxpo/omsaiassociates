import type { Metadata } from "next";
import { IntentLanding } from "@/components/sections/IntentLanding";
import { LEASING } from "@/content/intents";
import { cleanFilters } from "@/lib/properties/public";
import { hasActiveFilters } from "@/lib/properties/describe";
import { pageMetadata } from "@/lib/seo";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const f = cleanFilters(await searchParams);
  return pageMetadata({
    title: "Commercial Leasing in Delhi NCR — For Owners & Occupiers",
    description: "Office and retail leasing across Delhi, Gurugram and Noida. Tenant search for owners, space search for businesses, and clear lease terms.",
    path: LEASING.path,
    noindex: hasActiveFilters(f),
  });
}

export default async function Page({ searchParams }: { searchParams: SP }) {
  const f = cleanFilters(await searchParams);
  return <IntentLanding cfg={LEASING} filters={f} />;
}
