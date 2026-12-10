import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FAQSection } from "@/components/sections/FAQSection";
import { BriefSection } from "@/components/sections/BriefSection";
import { ArticleCard } from "@/components/sections/home";
import { JsonLd } from "@/components/seo/JsonLd";
import { IconCheck } from "@/components/ui/icons";
import { Photo } from "@/components/ui/Photo";
import { INSIGHT_PHOTO } from "@/content/images";
import { ARTICLES } from "@/content/insights";
import { getAllArticles, getArticleBySlug } from "@/lib/content/articles";
import { getLocality } from "@/content/localities";
import { BRAND, SITE_URL } from "@/content/site";
import { formatDate, slugify } from "@/lib/format";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

// Built-in guides are pre-rendered; articles written in the admin render on first request.
export const dynamicParams = true;
export const revalidate = 300;

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) return {};
  return pageMetadata({
    title: a.seoTitle || a.title,
    description: a.seoDescription || a.description,
    path: `/insights/${a.slug}/`,
    type: "article",
    publishedTime: a.publishedAt,
    modifiedTime: a.updatedAt,
  });
}

const CTA_COPY: Record<string, { title: string; intent: "buy" | "rent" | "sell" | "lease" }> = {
  buy: { title: "Looking to buy? Share your brief", intent: "buy" },
  rent: { title: "Looking for a home to rent?", intent: "rent" },
  sell: { title: "Thinking of selling?", intent: "sell" },
  commercial: { title: "Need commercial space?", intent: "lease" },
  general: { title: "Talk to a consultant", intent: "buy" },
};

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const a = await getArticleBySlug(slug);
  if (!a) notFound();
  const url = `${SITE_URL}/insights/${a.slug}/`;
  const related = (await getAllArticles()).filter((x) => x.slug !== a.slug && (x.category === a.category || x.relatedLocalities.some((l) => a.relatedLocalities.includes(l)))).slice(0, 3);
  const areas = a.relatedLocalities.map((s) => getLocality(s)).filter(Boolean) as NonNullable<ReturnType<typeof getLocality>>[];
  const cta = CTA_COPY[a.cta];

  return (
    <>
      <article>
        <header className="pt-3 md:pt-5">
          <div className="container-x">
            <div className="relative overflow-hidden rounded-[2rem] bg-forest-deep px-6 pb-28 pt-10 text-ivory md:px-12 md:pb-36">
              <Photo slot={INSIGHT_PHOTO[a.category] ?? "region-south-delhi"} alt="" label="none" priority sizes="100vw" className="hero-settle" />
              <div className="absolute inset-0 bg-gradient-to-r from-forest-deep/95 via-forest-deep/80 to-forest-deep/35" aria-hidden />
              <div className="relative max-w-3xl">
                <Breadcrumbs
                  light
                  items={[
                    { name: "Insights", href: "/insights/" },
                    { name: a.category, href: `/insights/?category=${encodeURIComponent(a.category)}` },
                    { name: a.title, href: `/insights/${a.slug}/` },
                  ]}
                />
                <p className="chip chip-light mt-8">{a.category}</p>
                <h1 className="mt-3 display-lg">{a.title}</h1>
                <p className="mt-5 text-sm text-ivory/75">
                  By the {BRAND.name} team · <time dateTime={a.publishedAt}>{formatDate(a.publishedAt)}</time>
                  {a.updatedAt !== a.publishedAt && (
                    <>
                      {" "}
                      · Updated <time dateTime={a.updatedAt}>{formatDate(a.updatedAt)}</time>
                    </>
                  )}{" "}
                  · {a.readingMinutes} min read
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="container-x py-12 md:py-16">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <section aria-label="Quick answer" className="rounded-[1.25rem] border-l-4 border-champagne bg-white p-6 shadow-[var(--shadow-card)]">
                <p className="eyebrow">In short</p>
                <p className="mt-2 text-[1.08rem] leading-relaxed text-charcoal">{a.quickAnswer}</p>
              </section>

              <section className="mt-8 rounded-[1.25rem] bg-surface p-6" aria-labelledby="takeaways-h">
                <h2 id="takeaways-h" className="font-display text-xl text-forest">
                  Key takeaways
                </h2>
                <ul className="mt-3 space-y-2">
                  {a.keyTakeaways.map((t) => (
                    <li key={t} className="flex items-start gap-2 text-charcoal">
                      <IconCheck size={18} className="mt-0.5 shrink-0 text-gold-ink" /> {t}
                    </li>
                  ))}
                </ul>
              </section>

              <div className="prose-osa mt-10 text-[1.05rem] text-charcoal">
                {a.sections.map((s) => (
                  <section key={s.heading} id={slugify(s.heading)} className="scroll-mt-24">
                    <h2 className="mt-10 font-display text-[1.7rem] leading-snug text-forest">{s.heading}</h2>
                    {s.paragraphs?.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
                    {s.bullets && (
                      <ul>
                        {s.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </section>
                ))}
              </div>
              <p className="mt-10 rounded-xl border border-border bg-white p-4 text-sm text-muted">
                This guide is general information, not legal or financial advice. Rules, rates and procedures change — confirm current
                requirements with the relevant authority and a qualified professional before you act.
              </p>
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-24 space-y-6">
                <nav aria-label="On this page" className="rounded-[1.25rem] border border-border bg-white p-5">
                  <p className="eyebrow">On this page</p>
                  <ol className="mt-3 space-y-2 text-sm">
                    {a.sections.map((s) => (
                      <li key={s.heading}>
                        <a href={`#${slugify(s.heading)}`} className="text-forest underline-offset-4 hover:underline">
                          {s.heading}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
                {areas.length > 0 && (
                  <div className="rounded-[1.25rem] border border-border bg-white p-5">
                    <p className="eyebrow">Related areas</p>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {areas.map((l) => (
                        <li key={l.slug}>
                          <Link href={`/areas/${l.slug}/`} className="inline-flex rounded-full border border-border px-3 py-1.5 text-sm text-forest hover:border-forest/40">
                            {l.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </div>
      </article>

      <FAQSection faqs={a.faqs} className="bg-surface" />

      {related.length > 0 && (
        <section className="py-14">
          <div className="container-x">
            <h2 className="text-3xl text-forest">Related guides</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((r) => (
                <ArticleCard key={r.slug} slug={r.slug} title={r.title} description={r.description} category={r.category} date={r.publishedAt} minutes={r.readingMinutes} />
              ))}
            </div>
          </div>
        </section>
      )}

      <BriefSection title={cta.title} defaults={{ intent: cta.intent }} placement={`article_${a.slug}`} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: a.title,
          description: a.description,
          datePublished: a.publishedAt,
          dateModified: a.updatedAt,
          mainEntityOfPage: url,
          url,
          image: absoluteUrl("/og-default.jpg"),
          articleSection: a.category,
          inLanguage: "en-IN",
          author: { "@type": "Organization", name: BRAND.name, url: SITE_URL },
          publisher: { "@id": `${SITE_URL}/#organization` },
          about: areas.map((l) => ({ "@type": "Place", name: `${l.name}, ${l.city}` })),
        }}
      />
    </>
  );
}
