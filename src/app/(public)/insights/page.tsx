import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ArticleCard } from "@/components/sections/home";
import { BriefSection } from "@/components/sections/BriefSection";
import { getAllArticles } from "@/lib/content/articles";
import { pageMetadata } from "@/lib/seo";

type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  return pageMetadata({
    title: "Property Insights — Buying, Selling & Renting in Delhi NCR",
    description: "Practical, plain-English guides on buying, selling, renting and leasing property in Delhi, Gurugram and Noida from Om Sai Associates.",
    path: "/insights/",
    noindex: Boolean(sp.category),
  });
}

export default async function InsightsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "";
  const all = await getAllArticles();
  const categories = Array.from(new Set(all.map((a) => a.category)));
  const list = category ? all.filter((a) => a.category === category) : all;
  return (
    <>
      <section className="pb-14 pt-10 md:pt-14">
        <div className="container-x">
          <Breadcrumbs items={[{ name: "Insights", href: "/insights/" }]} />
          <p className="chip mt-6">Insights
          </p>
          <h1 className="mt-4 max-w-3xl display-lg text-charcoal">Know before you decide</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Clear, practical guides to buying, selling, renting and leasing property in Delhi NCR — written to answer the questions our clients
            actually ask.
          </p>
          <nav aria-label="Categories" className="mt-8">
            <ul className="flex flex-wrap gap-2">
              <li>
                <Link
                  href="/insights/"
                  aria-current={!category ? "page" : undefined}
                  className={`inline-flex rounded-full px-4 py-2 text-sm ${!category ? "bg-forest text-white" : "border border-border bg-white text-forest"}`}
                >
                  All
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c}>
                  <Link
                    href={`/insights/?category=${encodeURIComponent(c)}`}
                    aria-current={category === c ? "page" : undefined}
                    className={`inline-flex rounded-full px-4 py-2 text-sm ${category === c ? "bg-forest text-white" : "border border-border bg-white text-forest"}`}
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((a) => (
              <ArticleCard key={a.slug} slug={a.slug} title={a.title} description={a.description} category={a.category} date={a.publishedAt} minutes={a.readingMinutes} />
            ))}
          </div>
        </div>
      </section>
      <BriefSection placement="insights_index" />
    </>
  );
}
