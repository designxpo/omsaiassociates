import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";
import { LEGAL_UPDATED, termsSections } from "@/content/legal";
import { BRAND } from "@/content/site";
import { getSettings } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description: `The terms that govern use of the ${BRAND.name} website, including how property information should be read and relied on.`,
  path: "/terms/",
});

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <LegalPage
      title="Terms of Use"
      path="/terms/"
      updated={LEGAL_UPDATED}
      intro="Please read these terms before using our website. They explain what the website is for, how to read the property information on it, and the rules for using it."
      sections={termsSections(s)}
    />
  );
}
