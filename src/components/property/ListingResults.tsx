import Link from "next/link";
import { PropertyCard } from "./PropertyCard";
import { searchProperties, type SearchFilters } from "@/lib/properties/public";
import { ButtonLink } from "@/components/ui/Button";
import { IconCompass } from "@/components/ui/icons";

function pageHref(base: string, f: SearchFilters, page: number, omit: string[] = []) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v && k !== "page" && !omit.includes(k)) params.set(k, String(v));
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/**
 * Server-rendered result grid with pagination. When nothing matches, the visitor is pointed
 * to the requirement brief (pre-filled from the same filters) rather than a dead end.
 */
export async function ListingResults({
  filters,
  basePath,
  briefAnchor = "#share-requirement",
  emptyTitle = "No live listings match this search yet",
  emptyBody = "Much of our inventory is shared privately with clients rather than published. Share this brief and a consultant will check current availability from owners and our broker network.",
  omitFromLinks = [],
}: {
  filters: SearchFilters;
  basePath: string;
  briefAnchor?: string;
  emptyTitle?: string;
  emptyBody?: string;
  omitFromLinks?: string[];
}) {
  let result: Awaited<ReturnType<typeof searchProperties>>;
  try {
    result = await searchProperties(filters);
  } catch (err) {
    console.error("[listing-results]", (err as Error).message);
    result = { items: [], total: 0, page: 1, pages: 1 };
  }
  const { items, total, page, pages } = result;

  if (total === 0) {
    return (
      <div className="flex flex-col items-start gap-6 rounded-[1.5rem] border border-dashed border-champagne/60 bg-white/70 p-7 md:flex-row md:items-center md:justify-between md:p-10">
        <div className="flex gap-4">
          <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ivory text-gold-ink">
            <IconCompass size={22} />
          </span>
          <div>
            <h2 className="font-display text-2xl text-forest">{emptyTitle}</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted">{emptyBody}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ButtonLink href={briefAnchor}>Share this requirement</ButtonLink>
          <ButtonLink href={basePath} variant="secondary">
            Reset filters
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-5 text-sm text-muted" aria-live="polite">
        Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, total)} of {total} {total === 1 ? "property" : "properties"}
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p, i) => (
          <PropertyCard key={p.id} p={p} priority={i < 3} />
        ))}
      </div>
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={pageHref(basePath, filters, page - 1, omitFromLinks)} className="rounded-full border border-border bg-white px-4 py-2 text-sm text-forest hover:border-forest/40" rel="prev">
              ← Previous
            </Link>
          )}
          {Array.from({ length: pages }, (_, i) => i + 1)
            .filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1)
            .map((n, idx, arr) => (
              <span key={n} className="flex items-center gap-2">
                {idx > 0 && n - arr[idx - 1] > 1 && <span className="text-muted">…</span>}
                <Link
                  href={pageHref(basePath, filters, n, omitFromLinks)}
                  aria-current={n === page ? "page" : undefined}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm ${n === page ? "bg-forest text-white" : "border border-border bg-white text-forest hover:border-forest/40"}`}
                >
                  {n}
                </Link>
              </span>
            ))}
          {page < pages && (
            <Link href={pageHref(basePath, filters, page + 1, omitFromLinks)} className="rounded-full border border-border bg-white px-4 py-2 text-sm text-forest hover:border-forest/40" rel="next">
              Next →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
