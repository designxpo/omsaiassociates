import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import type { LegalSection } from "@/content/legal";
import { formatDate, slugify } from "@/lib/format";

export function LegalPage({ title, path, updated, intro, sections }: { title: string; path: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <section className="pb-20 pt-10 md:pt-14">
      <div className="container-x">
        <Breadcrumbs items={[{ name: title, href: path }]} />
        <div className="mx-auto mt-8 grid max-w-6xl gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="display-lg text-charcoal">{title}</h1>
            <p className="mt-3 text-sm text-muted">
              Last updated <time dateTime={updated}>{formatDate(updated)}</time>
            </p>
            <p className="mt-6 text-lg leading-relaxed text-muted">{intro}</p>
            <div className="prose-osa mt-8 text-[1.02rem] text-charcoal">
              {sections.map((s) => (
                <section key={s.heading} id={slugify(s.heading)} className="scroll-mt-24">
                  <h2 className="mt-10 font-display text-[1.5rem] leading-snug text-forest">{s.heading}</h2>
                  {s.paragraphs?.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
                  {s.bullets && (
                    <ul>
                      {s.bullets.map((b) => (
                        <li key={b.slice(0, 40)}>{b}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          </div>
          <aside className="hidden lg:col-span-4 lg:block">
            <nav aria-label="Contents" className="sticky top-24 rounded-[1.25rem] border border-border bg-white p-5">
              <p className="eyebrow">Contents</p>
              <ol className="mt-3 space-y-2 text-sm">
                {sections.map((s) => (
                  <li key={s.heading}>
                    <a href={`#${slugify(s.heading)}`} className="text-forest underline-offset-4 hover:underline">
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
        </div>
      </div>
    </section>
  );
}
