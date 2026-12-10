import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { listAdminProperties, parsePropertyFilters } from "@/lib/admin/properties";
import { getSettings } from "@/lib/settings";
import { AVAILABILITY, PROPERTY_TYPES, PUBLISH_STATUS, TRANSACTION_TYPES, propertyTypeLabel, transactionLabel } from "@/lib/constants";
import { localityName } from "@/content/localities";
import { formatINR, timeAgo } from "@/lib/format";
import { AvailabilityBadge, Badge, EmptyState, Notice, PageHeader, Pagination, PublishBadge, adminButton, inputClass } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Listings" };
const PAGE_SIZE = 25;
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function PropertiesPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser("properties:view");
  const sp = await searchParams;
  const f = parsePropertyFilters(sp);
  const settings = await getSettings();
  const { rows, total } = await listAdminProperties(f, settings.reverifyDays, PAGE_SIZE);
  const staleCutoff = Date.now() - settings.reverifyDays * 86400000;
  const qs = (page: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: f.q, publish: f.publish, availability: f.availability, type: f.type, transaction: f.transaction, stale: f.stale ? "1" : "" })) if (v) p.set(k, v);
    if (page > 1) p.set("page", String(page));
    const s = p.toString();
    return `/admin/properties/${s ? `?${s}` : ""}`;
  };
  const filtered = Boolean(f.q || f.publish || f.availability || f.type || f.transaction || f.stale);

  return (
    <>
      {sp.deleted === "1" && <Notice>Listing deleted.</Notice>}
      {sp.denied === "1" && <Notice tone="amber">You don&rsquo;t have access to that page.</Notice>}
      <PageHeader
        title="Listings"
        description="Only listings that are published and available appear on the website."
        actions={
          <>
            {can(user.role, "properties:import") && (
              <Link href="/admin/properties/import/" className={adminButton("secondary")}>
                Import CSV
              </Link>
            )}
            <Link href="/admin/properties/new/" className={adminButton("primary")}>
              + New listing
            </Link>
          </>
        }
      />
      <form method="get" className="mb-5 grid gap-2.5 rounded-2xl border border-[#ebe6dc] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-6" role="search">
        <input name="q" defaultValue={f.q} placeholder="Title, code or locality" aria-label="Search listings" className={`${inputClass} lg:col-span-2`} />
        <select name="publish" defaultValue={f.publish} aria-label="Publishing" className={inputClass}>
          <option value="">Any publishing state</option>
          {PUBLISH_STATUS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="availability" defaultValue={f.availability} aria-label="Availability" className={inputClass}>
          <option value="">Any availability</option>
          {AVAILABILITY.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="type" defaultValue={f.type} aria-label="Type" className={inputClass}>
          <option value="">Any type</option>
          {PROPERTY_TYPES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="transaction" defaultValue={f.transaction} aria-label="Sale or rent" className={inputClass}>
          <option value="">Sale, rent or lease</option>
          {TRANSACTION_TYPES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 px-1 text-sm text-charcoal">
          <input type="checkbox" name="stale" value="1" defaultChecked={f.stale} className="h-4 w-4 accent-[#153B2F]" /> Needs re-verification
        </label>
        <div className="flex gap-2 lg:col-start-6">
          <button className={`${adminButton("primary")} flex-1`}>Filter</button>
          {filtered && (
            <Link href="/admin/properties/" className={adminButton("ghost")}>
              Clear
            </Link>
          )}
        </div>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          title={filtered ? "No listings match" : "No listings yet"}
          body={filtered ? "Try different filters." : "Add your first verified listing, or import several from a spreadsheet. Until listings are live, the website invites visitors to share their requirement."}
          action={
            !filtered && (
              <Link href="/admin/properties/new/" className={adminButton("primary")}>
                + New listing
              </Link>
            )
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#ebe6dc] bg-white">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-[#f0ece4] bg-[#fbfaf7] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Listing</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Verified</th>
                <th className="px-4 py-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3efe8]">
              {rows.map((p) => {
                const live = p.publishStatus === "published" && p.availability === "available";
                const stale = live && (!p.lastVerifiedAt || new Date(p.lastVerifiedAt).getTime() < staleCutoff);
                return (
                  <tr key={p.id} className="transition hover:bg-[#fbfaf7]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f3f0ea]">
                          {p.coverImageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.coverImageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <Link href={`/admin/properties/${p.id}/`} className="font-medium text-forest hover:underline">
                            {p.title}
                          </Link>
                          <span className="block text-xs text-muted">
                            {p.code} · {propertyTypeLabel(p.propertyType)} · {transactionLabel(p.transactionType)} · {localityName(p.localitySlug)} · {p.mediaCount} photo
                            {p.mediaCount === 1 ? "" : "s"}
                          </span>
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.priceOnRequest ? "On request" : p.priceLabel || (p.priceAmount ? formatINR(p.priceAmount, { perMonth: p.transactionType !== "sale" }) : <span className="text-muted">—</span>)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <PublishBadge status={p.publishStatus} />
                        <AvailabilityBadge status={p.availability} />
                        {p.isFeatured && <Badge tone="gold">Featured</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.lastVerifiedAt ? <span className={stale ? "font-medium text-[#8a5a00]" : ""}>{stale ? "⚠ " : ""}{timeAgo(p.lastVerifiedAt)}</span> : <span className={stale ? "font-medium text-[#8a5a00]" : "text-muted"}>{stale ? "⚠ Never" : "—"}</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{timeAgo(p.updatedAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={f.page} total={total} pageSize={PAGE_SIZE} href={qs} />
    </>
  );
}
