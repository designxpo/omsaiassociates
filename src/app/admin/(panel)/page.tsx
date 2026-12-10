import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { attentionLeads, dashboardStats, leadBreakdown, recentActivity, type LeadRow } from "@/lib/admin/leads";
import { listingCounts, staleListings } from "@/lib/admin/properties";
import { getSettings } from "@/lib/settings";
import { LEAD_SOURCES, LEAD_STATUSES, LEAD_TYPES, labelOf } from "@/lib/constants";
import { localityName, getLocality } from "@/content/localities";
import { formatDate, timeAgo } from "@/lib/format";
import { BarList } from "@/components/admin/BarList";
import { Card, Notice, PageHeader, PriorityBadge, adminButton } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Dashboard" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const RANGES = [7, 30, 90] as const;

function Delta({ now, prev, period }: { now: number; prev: number; period: string }) {
  if (prev === 0 && now === 0) return <p className="mt-2 text-xs text-muted">No leads {period}</p>;
  const diff = now - prev;
  const up = diff > 0;
  const same = diff === 0;
  const color = same ? "text-muted" : up ? "text-[#0a7a1c]" : "text-[#b3302f]";
  return (
    <p className={`mt-2 text-xs ${color}`}>
      <span aria-hidden>{same ? "→" : up ? "▲" : "▼"}</span> {same ? "No change" : `${up ? "+" : "−"}${Math.abs(diff)}`}{" "}
      <span className="text-muted">vs {period}</span>
    </p>
  );
}

function Tile({ label, value, children, href, alert }: { label: string; value: number; children?: React.ReactNode; href?: string; alert?: boolean }) {
  const body = (
    <>
      <p className="text-[0.8rem] text-muted">{label}</p>
      <p className={`mt-1 text-[2rem] font-semibold leading-none tracking-tight ${alert ? "text-[#b3302f]" : "text-charcoal"}`}>{value.toLocaleString("en-IN")}</p>
      {children}
    </>
  );
  const cls = "block rounded-2xl border border-[#ebe6dc] bg-white p-5 shadow-[0_1px_2px_rgba(14,43,34,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-12px_rgba(14,43,34,0.18)]";
  return href ? (
    <Link href={href} className={cls}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function LeadMini({ l, showFollowUp }: { l: LeadRow; showFollowUp?: boolean }) {
  const overdue = l.nextFollowUpAt && new Date(l.nextFollowUpAt) < new Date();
  return (
    <li>
      <Link href={`/admin/leads/${l.id}/`} className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition hover:bg-[#f7f5f0]">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-charcoal">{l.name}</span>
          <span className="block truncate text-xs text-muted">
            {l.reference} · {labelOf(LEAD_TYPES, l.leadType)}
            {l.localitySlug ? ` · ${localityName(l.localitySlug)}` : l.localityText ? ` · ${l.localityText}` : ""}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <PriorityBadge priority={l.priority} />
          {showFollowUp && l.nextFollowUpAt ? (
            <span className={`text-xs ${overdue ? "font-medium text-[#b3302f]" : "text-muted"}`}>
              {overdue ? "⚠ Overdue · " : ""}
              {formatDate(l.nextFollowUpAt, true)}
            </span>
          ) : (
            <span className="text-xs text-muted">{timeAgo(l.createdAt)}</span>
          )}
        </span>
      </Link>
    </li>
  );
}

export default async function DashboardPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser("dashboard:view");
  const sp = await searchParams;
  const range = RANGES.find((r) => String(r) === sp.range) ?? 30;
  const settings = await getSettings();
  const seeListings = can(user.role, "properties:view");
  const [stats, bySource, byType, byStatus, byLocality, attention, activity, stale, counts] = await Promise.all([
    dashboardStats(user),
    leadBreakdown(user, "source", range),
    leadBreakdown(user, "lead_type", range),
    leadBreakdown(user, "status", range),
    leadBreakdown(user, "locality", range),
    attentionLeads(user),
    recentActivity(user),
    seeListings ? staleListings(settings.reverifyDays) : Promise.resolve([]),
    seeListings ? listingCounts() : Promise.resolve({} as Record<string, number>),
  ]);
  const scopeNote = can(user.role, "leads:view_all") ? "All leads" : "Leads assigned to you";
  const statusOrder = LEAD_STATUSES.map((s) => s.value as string);

  return (
    <>
      {sp.denied === "1" && <Notice tone="amber">You don&rsquo;t have access to that page.</Notice>}
      <PageHeader
        title={`Good ${greeting()}, ${user.fullName.split(" ")[0]}`}
        description={`${scopeNote} · ${formatDate(new Date())}`}
        actions={
          <>
            {can(user.role, "leads:edit") && (
              <Link href="/admin/leads/new/" className={adminButton("secondary")}>
                + Add a lead
              </Link>
            )}
            <Link href="/admin/leads/?status=open" className={adminButton("primary")}>
              Open leads
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Tile label="New leads today" value={stats.today} href="/admin/leads/" />
        <Tile label="New leads, last 7 days" value={stats.last7}>
          <Delta now={stats.last7} prev={stats.prev7} period="previous 7 days" />
        </Tile>
        <Tile label="New leads, last 30 days" value={stats.last30}>
          <Delta now={stats.last30} prev={stats.prev30} period="previous 30 days" />
        </Tile>
        <Tile label="Open hot leads" value={stats.hotOpen} href="/admin/leads/?status=open&priority=hot">
          <p className="mt-2 text-xs text-muted">{stats.open.toLocaleString("en-IN")} open in total</p>
        </Tile>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Tile label="Awaiting first contact" value={stats.uncontacted} href="/admin/leads/?status=new" />
        <Tile label="Follow-ups due today" value={stats.dueToday} href="/admin/leads/?followup=due&sort=follow_up" />
        <Tile label="Overdue follow-ups" value={stats.overdue} href="/admin/leads/?followup=overdue&sort=follow_up" alert={stats.overdue > 0} />
      </div>

      <div className="mt-10 grid gap-6 xl:grid-cols-2">
        <Card title="Follow-ups due" action={<Link href="/admin/leads/?followup=due&sort=follow_up" className="text-xs text-forest hover:underline">View all</Link>}>
          {attention.followUps.length ? (
            <ul className="-my-1 divide-y divide-[#f3efe8]">{attention.followUps.map((l) => <LeadMini key={l.id} l={l} showFollowUp />)}</ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted">Nothing due. Set a follow-up date on a lead to see it here.</p>
          )}
        </Card>
        <Card title="New leads awaiting contact" action={<Link href="/admin/leads/?status=new" className="text-xs text-forest hover:underline">View all</Link>}>
          {attention.fresh.length ? (
            <ul className="-my-1 divide-y divide-[#f3efe8]">{attention.fresh.map((l) => <LeadMini key={l.id} l={l} />)}</ul>
          ) : (
            <p className="py-6 text-center text-sm text-muted">Every new lead has been contacted.</p>
          )}
        </Card>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-2" role="group" aria-label="Date range for the breakdowns below">
        <span className="mr-1 text-sm text-muted">Leads created in the last</span>
        {RANGES.map((r) => (
          <Link
            key={r}
            href={`/admin/?range=${r}`}
            aria-current={r === range ? "true" : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm transition ${r === range ? "bg-forest text-white" : "border border-[#e3ded3] bg-white text-forest hover:border-forest/30"}`}
          >
            {r} days
          </Link>
        ))}
      </div>
      <div className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Card title="Leads by source">
          <BarList items={bySource.map((b) => ({ label: labelOf(LEAD_SOURCES, b.key), count: b.count, href: `/admin/leads/?source=${b.key}` }))} />
        </Card>
        <Card title="Leads by type">
          <BarList items={byType.map((b) => ({ label: labelOf(LEAD_TYPES, b.key), count: b.count, href: `/admin/leads/?type=${b.key}` }))} />
        </Card>
        <Card title="Pipeline status">
          <BarList
            items={[...byStatus]
              .sort((a, b) => statusOrder.indexOf(a.key) - statusOrder.indexOf(b.key))
              .map((b) => ({ label: labelOf(LEAD_STATUSES, b.key), count: b.count, href: `/admin/leads/?status=${b.key}` }))}
          />
        </Card>
        <Card title="Most requested areas">
          <BarList items={byLocality.slice(0, 8).map((b) => ({ label: getLocality(b.key)?.name ?? (b.key === "unspecified" ? "Not specified" : b.key), count: b.count }))} />
        </Card>
      </div>

      <div className="mt-10 grid gap-6 xl:grid-cols-3">
        <Card title="Recent activity" className="xl:col-span-2">
          {activity.length ? (
            <ol className="-my-1 divide-y divide-[#f3efe8]">
              {activity.map((a, i) => (
                <li key={`${a.leadId}-${i}`} className="flex items-start justify-between gap-4 py-2.5">
                  <span className="min-w-0 text-sm">
                    <Link href={`/admin/leads/${a.leadId}/`} className="font-medium text-forest hover:underline">
                      {a.name}
                    </Link>{" "}
                    <span className="text-muted">({a.reference})</span>
                    <span className="block truncate text-muted">{a.description}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {a.actor ? `${a.actor} · ` : ""}
                    {timeAgo(a.createdAt)}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="py-6 text-center text-sm text-muted">No activity yet. Leads from the website appear here the moment they are submitted.</p>
          )}
        </Card>
        {seeListings && (
          <Card title="Listings" action={<Link href="/admin/properties/" className="text-xs text-forest hover:underline">Manage</Link>}>
            <dl className="grid grid-cols-3 gap-3 text-center">
              {[
                { k: "Live", v: counts.live ?? 0 },
                { k: "Drafts", v: counts.draft ?? 0 },
                { k: "In review", v: counts.pending_review ?? 0 },
              ].map((x) => (
                <div key={x.k} className="rounded-xl bg-[#f7f5f0] py-3">
                  <dt className="text-xs text-muted">{x.k}</dt>
                  <dd className="text-xl font-semibold text-charcoal">{x.v}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-5 text-sm font-semibold text-charcoal">Due for re-verification</h3>
            <p className="text-xs text-muted">Live listings not checked with the owner in {settings.reverifyDays} days.</p>
            {stale.length ? (
              <ul className="mt-2 space-y-1.5">
                {stale.map((p) => (
                  <li key={p.id}>
                    <Link href={`/admin/properties/${p.id}/#verification`} className="flex justify-between gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-[#f7f5f0]">
                      <span className="truncate">
                        <span className="text-muted">{p.code}</span> {p.title}
                      </span>
                      <span className="shrink-0 text-xs text-[#8a5a00]">{p.lastVerifiedAt ? timeAgo(p.lastVerifiedAt) : "Never"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">All live listings are up to date.</p>
            )}
          </Card>
        )}
      </div>
    </>
  );
}

function greeting(): string {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
}
