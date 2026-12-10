import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { assignableStaff, leadFilterQuery, listLeads, parseLeadFilters } from "@/lib/admin/leads";
import { LEAD_SOURCES, LEAD_STATUSES, LEAD_TYPES, labelOf, propertyTypeLabel } from "@/lib/constants";
import { localityName } from "@/content/localities";
import { formatDate, formatINR, timeAgo, whatsappLink } from "@/lib/format";
import { EmptyState, Notice, PageHeader, Pagination, PriorityBadge, StatusBadge, adminButton, inputClass } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Leads" };
const PAGE_SIZE = 25;
type SP = Promise<Record<string, string | string[] | undefined>>;

function budget(min: number | null, max: number | null, text: string | null, rent: boolean): string {
  if (text) return text;
  const f = (n: number) => formatINR(n, { perMonth: rent });
  if (min && max) return `${f(min)} – ${f(max)}`;
  if (max) return `Up to ${f(max)}`;
  if (min) return `From ${f(min)}`;
  return "";
}

export default async function LeadsPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser("leads:view_assigned");
  const sp = await searchParams;
  const f = parseLeadFilters(sp);
  const [{ rows, total }, staff] = await Promise.all([listLeads(f, user, { pageSize: PAGE_SIZE }), can(user.role, "leads:assign") ? assignableStaff() : Promise.resolve([])]);
  const filtered = Boolean(f.q || f.status || f.priority || f.type || f.source || f.assigned || f.from || f.to || f.followup);

  return (
    <>
      {sp.deleted === "1" && <Notice>Lead deleted.</Notice>}
      {sp.denied === "1" && <Notice tone="amber">That lead isn&rsquo;t available to you.</Notice>}
      <PageHeader
        title="Leads"
        description={can(user.role, "leads:view_all") ? "Every enquiry from the website, Taco AI and manual entries." : "Leads assigned to you."}
        actions={
          <>
            {can(user.role, "leads:export") && (
              <a href={`/api/admin/leads/export/${leadFilterQuery(f, { page: 1 })}`} className={adminButton("secondary")}>
                Export CSV
              </a>
            )}
            {can(user.role, "leads:edit") && (
              <Link href="/admin/leads/new/" className={adminButton("primary")}>
                + Add a lead
              </Link>
            )}
          </>
        }
      />

      <form method="get" className="mb-5 grid gap-2.5 rounded-2xl border border-[#ebe6dc] bg-white p-3.5 sm:grid-cols-2 lg:grid-cols-6" role="search">
        <input name="q" defaultValue={f.q} placeholder="Name, phone, email or OSA-…" aria-label="Search leads" className={`${inputClass} lg:col-span-2`} />
        <select name="status" defaultValue={f.status} aria-label="Status" className={inputClass}>
          <option value="">Any status</option>
          <option value="open">Open (not closed)</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="priority" defaultValue={f.priority} aria-label="Priority" className={inputClass}>
          <option value="">Any priority</option>
          <option value="hot">Hot</option>
          <option value="warm">Warm</option>
          <option value="cold">Cold</option>
        </select>
        <select name="type" defaultValue={f.type} aria-label="Lead type" className={inputClass}>
          <option value="">Any type</option>
          {LEAD_TYPES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select name="source" defaultValue={f.source} aria-label="Source" className={inputClass}>
          <option value="">Any source</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        {can(user.role, "leads:assign") && (
          <select name="assigned" defaultValue={f.assigned} aria-label="Assigned to" className={inputClass}>
            <option value="">Anyone</option>
            <option value="me">Assigned to me</option>
            <option value="none">Unassigned</option>
            {staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
        <input type="date" name="from" defaultValue={f.from} aria-label="Created from" className={inputClass} />
        <input type="date" name="to" defaultValue={f.to} aria-label="Created to" className={inputClass} />
        <select name="followup" defaultValue={f.followup} aria-label="Follow-up" className={inputClass}>
          <option value="">Any follow-up</option>
          <option value="due">Due by today</option>
          <option value="overdue">Overdue</option>
        </select>
        <select name="sort" defaultValue={f.sort} aria-label="Sort" className={inputClass}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="score">Highest score</option>
          <option value="follow_up">Next follow-up</option>
        </select>
        <div className="flex gap-2">
          <button type="submit" className={`${adminButton("primary")} flex-1`}>
            Filter
          </button>
          {filtered && (
            <Link href="/admin/leads/" className={adminButton("ghost")}>
              Clear
            </Link>
          )}
        </div>
      </form>

      {rows.length === 0 ? (
        <EmptyState
          title={filtered ? "No leads match these filters" : "No leads yet"}
          body={filtered ? "Try widening the filters." : "Enquiries from every form on the website land here instantly, along with leads from Taco AI."}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#ebe6dc] bg-white">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="border-b border-[#f0ece4] bg-[#fbfaf7] text-xs text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Lead</th>
                <th className="px-4 py-3 font-medium">Looking for</th>
                <th className="px-4 py-3 font-medium">Budget</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Follow-up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3efe8]">
              {rows.map((l) => {
                const wa = whatsappLink(l.phone, `Hello ${l.name.split(" ")[0]}, this is Om Sai Associates regarding your enquiry ${l.reference}.`);
                const overdue = l.nextFollowUpAt && new Date(l.nextFollowUpAt) < new Date() && !["closed_won", "closed_lost"].includes(l.status);
                return (
                  <tr key={l.id} className="align-top transition hover:bg-[#fbfaf7]">
                    <td className="px-4 py-3">
                      <Link href={`/admin/leads/${l.id}/`} className="font-medium text-forest hover:underline">
                        {l.name}
                      </Link>
                      <div className="mt-0.5 text-xs text-muted">
                        {l.reference} · {timeAgo(l.createdAt)} · {labelOf(LEAD_SOURCES, l.source)}
                      </div>
                      <div className="mt-1 flex gap-2 text-xs">
                        <a href={`tel:${l.phone}`} className="text-forest hover:underline">
                          {l.phone}
                        </a>
                        {wa && (
                          <a href={wa} target="_blank" rel="noopener noreferrer" className="text-[#167A55] hover:underline">
                            WhatsApp
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        {labelOf(LEAD_TYPES, l.leadType)}
                        {l.propertyType ? ` · ${propertyTypeLabel(l.propertyType)}` : ""}
                      </div>
                      <div className="text-xs text-muted">{l.localitySlug ? localityName(l.localitySlug) : l.localityText || "Any area"}</div>
                    </td>
                    <td className="px-4 py-3 text-sm">{budget(l.budgetMin, l.budgetMax, l.budgetText, l.intent === "rent" || l.intent === "rent-out") || <span className="text-muted">—</span>}</td>
                    <td className="px-4 py-3">
                      <PriorityBadge priority={l.priority} score={l.score} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="px-4 py-3 text-sm">{l.assignedName ?? <span className="text-muted">Unassigned</span>}</td>
                    <td className="px-4 py-3 text-xs">
                      {l.nextFollowUpAt ? (
                        <span className={overdue ? "font-medium text-[#b3302f]" : "text-charcoal"}>
                          {overdue ? "⚠ " : ""}
                          {formatDate(l.nextFollowUpAt, true)}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={f.page} total={total} pageSize={PAGE_SIZE} href={(p) => `/admin/leads/${leadFilterQuery(f, { page: p })}`} />
    </>
  );
}
