import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";
import { LEGAL_UPDATED, privacySections } from "@/content/legal";
import { BRAND } from "@/content/site";
import { getSettings } from "@/lib/settings";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${BRAND.name} collects, uses, shares and protects personal data, and your rights under India's Digital Personal Data Protection Act, 2023.`,
  path: "/privacy-policy/",
});

export default async function PrivacyPolicyPage() {
  const s = await getSettings();
  return (
    <LegalPage
      title="Privacy Policy"
      path="/privacy-policy/"
      updated={LEGAL_UPDATED}
      intro="Your trust matters to us. This policy explains, in plain language, what personal data we collect when you use our website or enquire about a property, why we collect it, and the choices you have."
      sections={privacySections(s)}
    />
  );
}
