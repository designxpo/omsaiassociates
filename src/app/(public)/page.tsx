import type { Metadata } from "next";
import {
  AboutIntro,
  CategoryGrid,
  FeaturedProperties,
  HomeHero,
  InsightsSection,
  LocalitiesSection,
  OwnersSection,
  PrinciplesSection,
  ProcessSection,
  ServicesSection,
} from "@/components/sections/home";
import { BriefSection } from "@/components/sections/BriefSection";
import { FAQSection } from "@/components/sections/FAQSection";
import { FinalCTA } from "@/components/sections/FinalCTA";
import { getFeaturedProperties, getLocalityCounts, getTypeCounts } from "@/lib/properties/public";
import { HOME_FAQS } from "@/content/site";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export const metadata: Metadata = pageMetadata({
  title: "Om Sai Associates — Real Estate Consultancy in Delhi, Gurugram & NCR",
  description:
    "Buy, sell, rent or lease builder floors, houses, apartments and commercial property across South Delhi, Gurugram and Noida. Verified options and personal guidance from Om Sai Associates.",
  path: "/",
});

export default async function HomePage() {
  const [featured, typeCounts, localityCounts] = await Promise.all([getFeaturedProperties(6), getTypeCounts(), getLocalityCounts()]);
  return (
    <>
      <HomeHero />
      <AboutIntro />
      <FeaturedProperties items={featured} />
      <CategoryGrid counts={typeCounts} hasListings={featured.length > 0} />
      <LocalitiesSection counts={localityCounts} />
      <ProcessSection />
      <ServicesSection />
      <OwnersSection />
      <PrinciplesSection />
      <InsightsSection />
      <FAQSection faqs={HOME_FAQS} lede="Straight answers about how we work." />
      <BriefSection placement="home_brief" />
      <FinalCTA />
    </>
  );
}
