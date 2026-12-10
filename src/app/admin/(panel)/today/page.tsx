import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { followUpQueues, pipelineValue, upcomingVisits, type FollowUpLead, type Visit } from "@/lib/admin/crm";
import { LEAD_STATUSES, VISIT_STATUSES, labelOf } from "@/lib/constants";
import { formatINR, whatsappLink } from "@/lib/format";
import { Badge, Card, EmptyState, Notice, PageHeader, PriorityBadge, adminButton, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { quickFollowUpAction, visitStatusAction } from "../leads/crm-actions";

export const metadata: Metadata = { title: "Today" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function TodayPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser("leads:view_assigned");
  const sp = await searchParams;
  const [queues, visits, money] = await Promise.all([followUpQueues(user), upcomingVisits(user, 14), pipelineValue(user)]);
  const canEdit = can(user.role, "leads:edit");
  const todayVisits = visits.filter((v) => new Date(v.scheduledAt).toDateString() === new Date().toDateString() || new Date(v.scheduledAt) < new Date());
  const laterVisits = visits.filter((v) => !todayVisits.includes(v));

  return (
    <>
      {sp.done === "1" && <Notice>Logged. The lead moved to its next follow-up.</Notice>}
      <PageHeader
        title="Today"
        description="Who to call, who to meet and what's slipping — for the leads you can see."
        actions={
          <>
            <Link href="/admin/leads/board/" className={adminButton("secondary")}>Pipeline</Link>
            <Link href="/admin/leads/new/" className={adminButton("primary")}>Add lead</Link>
          </>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Overdue follow-ups" value={queues.overdue.length} tone={queues.overdue.length ? "red" : undefined} />
        <Stat label="Due today" value={queues.today.length} />
        <Stat label="Visits today" value={todayVisits.length} />
        {can(user.role, "leads:assign") && <Stat label="New & unassigned" value={queues.unassignedNew} href="/admin/leads/?status=new&assigned=none" />}
        <Stat label="Won this month" value={money.wonCount ? `${money.wonCount} · ${formatINR(money.commissionThisMonth) || "₹0"} comm.` : "0"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Queue title="Overdue" items={queues.overdue} canEdit={canEdit} tone="red" empty="Nothing overdue." />
          <Queue title="Due today" items={queues.today} canEdit={canEdit} empty="No follow-ups due today." />
          <Queue title="Next 7 days" items={queues.upcoming} canEdit={canEdit} empty="Nothing scheduled this week." compact />
        </div>
        <div className="space-y-6">
          <VisitList title="Site visits today" visits={todayVisits} canEdit={canEdit} empty="No visits today." />
          <VisitList title="Upcoming visits" visits={laterVisits} canEdit={false} empty="No visits in the next two weeks." />
        </div>
      </div>
    </>
  );
}

function Stat({ label, value, tone, href }: { label: string; value: number | string; tone?: "red"; href?: string }) {
  const body = (
    <div className={`rounded-2xl border bg-white p-4 ${tone === "red" ? "border-[#f3c9c5]" : "border-[#ebe6dc]"}`}>
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${tone === "red" ? "text-[#a3302f]" : "text-charcoal"}`}>{value}</p>
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

function Queue({ title, items, canEdit, tone, empty, compact = false }: { title: string; items: FollowUpLead[]; canEdit: boolean; tone?: "red"; empty: string; compact?: boolean }) {
  return (
    <Card title={<span className={tone === "red" && items.length ? "text-[#a3302f]" : ""}>{title} ({items.length})</span>}>
      {items.length === 0 ? (
        <EmptyState title={empty} />
      ) : (
        <ul className="divide-y divide-[#f0ece4]">
          {items.map((l) => {
            const wa = whatsappLink(l.phone, `Hello ${l.name.split(" ")[0]}, this is Om Sai Associates regarding your enquiry ${l.reference}.`);
            return (
              <li key={l.id} className="py-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/admin/leads/${l.id}/`} className="font-medium text-forest hover:underline">{l.name}</Link>{" "}
                    <PriorityBadge priority={l.priority} />
                    <p className="mt-0.5 text-xs capitalize text-muted">{l.summary || "No requirement details yet"}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {l.dueLocal} IST · {labelOf(LEAD_STATUSES, l.status)}
                      {l.assignedName ? ` · ${l.assignedName}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a href={`tel:${l.phone}`} className={adminButton("secondary", "sm")}>Call</a>
                    {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className={adminButton("secondary", "sm")}>WhatsApp</a>}
                  </div>
                </div>
                {canEdit && !compact && (
                  <form action={quickFollowUpAction} className="mt-2 flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={l.id} />
                    <input name="outcome" placeholder="What happened? (optional)" aria-label={`Outcome for ${l.name}`} className={`${inputClass} !w-auto min-w-[14rem] flex-1 !py-1.5 text-sm`} />
                    <select name="days" defaultValue="2" aria-label="Next follow-up" className={`${inputClass} !w-auto !py-1.5 text-sm`}>
                      <option value="1">Again tomorrow</option>
                      <option value="2">In 2 days</option>
                      <option value="7">In a week</option>
                      <option value="0">No more follow-up</option>
                    </select>
                    <SubmitButton size="sm">Done</SubmitButton>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function VisitList({ title, visits, canEdit, empty }: { title: string; visits: Visit[]; canEdit: boolean; empty: string }) {
  return (
    <Card title={`${title} (${visits.length})`}>
      {visits.length === 0 ? (
        <p className="text-sm text-muted">{empty}</p>
      ) : (
        <ul className="space-y-3">
          {visits.map((v) => (
            <li key={v.id} className="rounded-xl border border-[#f0ece4] p-3">
              <p className="text-sm font-medium text-charcoal">{v.scheduledLocal} IST</p>
              <p className="text-sm">
                <Link href={`/admin/leads/${v.leadId}/#visits`} className="text-forest hover:underline">{v.leadName}</Link>
                <span className="text-muted"> · {v.property ? v.property.code : v.propertyText || "property to confirm"}</span>
              </p>
              {v.assignedName && <p className="text-xs text-muted">{v.assignedName}</p>}
              {canEdit && (
                <form action={visitStatusAction} className="mt-2 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="visit_id" value={v.id} />
                  <input type="hidden" name="back" value="/admin/today/" />
                  <input name="feedback" placeholder="Feedback" aria-label="Visit feedback" className={`${inputClass} !py-1.5 text-sm`} />
                  <select name="status" defaultValue="completed" aria-label="Visit outcome" className={`${inputClass} !w-auto !py-1.5 text-sm`}>
                    {VISIT_STATUSES.filter((s) => s.value !== "scheduled").map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <SubmitButton size="sm" variant="secondary">Save</SubmitButton>
                </form>
              )}
              {!canEdit && <Badge>{labelOf(VISIT_STATUSES, v.status)}</Badge>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
