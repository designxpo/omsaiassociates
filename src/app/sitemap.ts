import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";
import { REGIONS } from "@/content/regions";
import { PUBLISHED_LOCALITIES } from "@/content/localities";
import { getAllArticles } from "@/lib/content/articles";
import { getPublishedSlugs } from "@/lib/properties/public";

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

const STATIC: { path: string; priority: number; changeFrequency: Entry["changeFrequency"] }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/buy/", priority: 0.9, changeFrequency: "daily" },
  { path: "/rent/", priority: 0.9, changeFrequency: "daily" },
  { path: "/sell-property/", priority: 0.9, changeFrequency: "monthly" },
  { path: "/commercial/", priority: 0.8, changeFrequency: "weekly" },
  { path: "/commercial/leasing/", priority: 0.7, changeFrequency: "weekly" },
  { path: "/properties/", priority: 0.8, changeFrequency: "daily" },
  { path: "/areas/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/share-requirement/", priority: 0.7, changeFrequency: "yearly" },
  { path: "/insights/", priority: 0.6, changeFrequency: "weekly" },
  { path: "/about-us/", priority: 0.5, changeFrequency: "yearly" },
  { path: "/contact/", priority: 0.6, changeFrequency: "yearly" },
  { path: "/privacy-policy/", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms/", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (p: string) => `${SITE_URL}${p}`;
  const properties = await getPublishedSlugs();
  return [
    ...STATIC.map((s) => ({ url: url(s.path), changeFrequency: s.changeFrequency, priority: s.priority })),
    ...REGIONS.map((r) => ({ url: url(`/areas/${r.slug}/`), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...PUBLISHED_LOCALITIES.map((l) => ({
      url: url(`/areas/${l.slug}/`),
      changeFrequency: "weekly" as const,
      priority: l.priority === 1 ? 0.85 : 0.7,
    })),
    ...(await getAllArticles()).map((a) => ({ url: url(`/insights/${a.slug}/`), lastModified: a.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...properties.map((p) => ({ url: url(`/property/${p.slug}/`), lastModified: p.updatedAt ?? undefined, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
