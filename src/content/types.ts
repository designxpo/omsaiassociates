import type { PropertyType } from "@/lib/constants";

export type RegionSlug = "south-delhi" | "central-delhi" | "west-delhi" | "gurugram" | "noida";

export interface Region {
  slug: RegionSlug;
  name: string;
  city: string;
  /** One-sentence, answer-first summary (used for AEO snippets and meta descriptions). */
  summary: string;
  intro: string[];
  seoTitle: string;
  seoDescription: string;
  faqs: FAQ[];
}

export interface FAQ {
  q: string;
  a: string;
}

export interface Locality {
  slug: string;
  name: string;
  region: RegionSlug;
  city: string;
  /** Set to false to hide the page (and its sitemap entry) until the business actively serves the area. */
  published: boolean;
  /** Lower = shown first. */
  priority: number;
  tagline: string;
  /** Answer-first summary: what the area is and who it suits, in one or two sentences. */
  summary: string;
  intro: string[];
  highlights: { title: string; body: string }[];
  propertyMix: PropertyType[];
  /** Locality-specific things a buyer or tenant should check. */
  checks: string[];
  sellerNote: string;
  nearby: string[];
  faqs: FAQ[];
  seoTitle: string;
  seoDescription: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  category: "Buying" | "Selling" | "Renting" | "Commercial" | "Localities" | "Documents";
  publishedAt: string;
  updatedAt: string;
  readingMinutes: number;
  /** 40–60 word direct answer shown at the top (AEO / featured-snippet target). */
  quickAnswer: string;
  keyTakeaways: string[];
  sections: ArticleSection[];
  faqs: FAQ[];
  relatedLocalities: string[];
  cta: "buy" | "rent" | "sell" | "commercial" | "general";
}
