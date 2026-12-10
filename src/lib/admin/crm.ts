import "server-only";
import { query, num, iso } from "@/lib/db";
import { can } from "@/lib/auth/permissions";
import type { AdminUser } from "@/lib/auth/session";
import { COMMERCIAL_TYPES } from "@/lib/constants";
import { getLocality } from "@/content/localities";
import type { LeadRow } from "@/lib/admin/leads";

/* Mini CRM reads: site visits, shortlists and matching listings, follow-up queues, pipeline board. */

const IST_DAY_START = `(date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')`;
const IST_DAY_END = `((date_trunc('day', now() at time zone 'Asia/Kolkata') + interval '1 day') at time zone 'Asia/Kolkata')`;

/** Agents see only their own leads; admins see everyone's. Returns a SQL fragment on alias `l`. */
function scope(user: AdminUser, params: unknown[]): string {
  if (can(user.role, "leads:view_all")) return "true";
  params.push(user.id);
  return `l.assigned_to = $${params.length}`;
}

export interface Visit {
  id: string;
  leadId: string;
  leadName: string;
  leadReference: string;
  leadPhone: string;
  property: { id: string; code: string; title: string } | null;
  propertyText: string | null;
  scheduledAt: string;
  scheduledLocal: string;
  status: string;
  feedback: string | null;
  assignedName: string | null;
}

const VISIT_SELECT = `
  v.id, v.lead_id, v.property_text, v.scheduled_at, v.status, v.feedback,
  to_char(v.scheduled_at at time zone 'Asia/Kolkata', 'DD Mon, HH12:MI AM') as when_local,
  l.name as lead_name, l.lead_reference, l.phone as lead_phone, u.full_name as assigned_name,
  p.id as p_id, p.property_code, p.title as p_title
  from site_visits v
  join leads l on l.id = v.lead_id
  left join admin_users u on u.id = l.assigned_to
  left join properties p on p.id = v.property_id`;

function mapVisit(r: Record<string, unknown>): Visit {
  return {
    id: String(r.id),
    leadId: String(r.lead_id),
    leadName: String(r.lead_name),
    leadReference: String(r.lead_reference),
    leadPhone: String(r.lead_phone),
    property: r.p_id ? { id: String(r.p_id), code: String(r.property_code), title: String(r.p_title) } : null,
    propertyText: (r.property_text as string) || null,
    scheduledAt: iso(r.scheduled_at) ?? "",
    scheduledLocal: String(r.when_local ?? ""),
    status: String(r.status),
    feedback: (r.feedback as string) || null,
    assignedName: (r.assigned_name as string) || null,
  };
}

export async function leadVisits(leadId: string): Promise<Visit[]> {
  const rows = await query<Record<string, unknown>>(`select ${VISIT_SELECT} where v.lead_id = $1 order by v.scheduled_at desc`, [leadId]);
  return rows.map(mapVisit);
}

/** Scheduled visits from today onwards (and any still "scheduled" in the past, so nothing is forgotten). */
export async function upcomingVisits(user: AdminUser, days = 14): Promise<Visit[]> {
  const params: unknown[] = [];
  const where = scope(user, params);
  const rows = await query<Record<string, unknown>>(
    `select ${VISIT_SELECT}
      where ${where} and v.status = 'scheduled' and v.scheduled_at < ${IST_DAY_START} + interval '${Math.max(1, Math.min(60, days))} days'
      order by v.scheduled_at asc limit 100`,
    params,
  );
  return rows.map(mapVisit);
}

export interface FollowUpLead {
  id: string;
  reference: string;
  name: string;
  phone: string;
  status: string;
  priority: string;
  dueAt: string;
  dueLocal: string;
  summary: string;
  assignedName: string | null;
}

/** Open leads with a follow-up: overdue (before today), today, and the next 7 days. */
export async function followUpQueues(user: AdminUser): Promise<{ overdue: FollowUpLead[]; today: FollowUpLead[]; upcoming: FollowUpLead[]; unassignedNew: number }> {
  const params: unknown[] = [];
  const where = scope(user, params);
  const rows = await query<Record<string, unknown>>(
    `select l.id, l.lead_reference, l.name, l.phone, l.status, l.priority, l.next_follow_up_at, l.locality_slug, l.locality_text,
            l.property_type, l.intent, l.budget_text, u.full_name as assigned_name,
            to_char(l.next_follow_up_at at time zone 'Asia/Kolkata', 'DD Mon, HH12:MI AM') as due_local,
            case when l.next_follow_up_at < ${IST_DAY_START} then 'overdue' when l.next_follow_up_at < ${IST_DAY_END} then 'today' else 'upcoming' end as bucket
       from leads l left join admin_users u on u.id = l.assigned_to
      where ${where} and l.next_follow_up_at is not null and l.status not in ('closed_won', 'closed_lost')
        and l.next_follow_up_at < ${IST_DAY_END} + interval '7 days'
      order by l.next_follow_up_at asc limit 300`,
    params,
  );
  const out = { overdue: [] as FollowUpLead[], today: [] as FollowUpLead[], upcoming: [] as FollowUpLead[], unassignedNew: 0 };
  for (const r of rows) {
    const loc = r.locality_slug ? (getLocality(String(r.locality_slug))?.name ?? String(r.locality_slug)) : (r.locality_text as string) || "";
    const item: FollowUpLead = {
      id: String(r.id),
      reference: String(r.lead_reference),
      name: String(r.name),
      phone: String(r.phone),
      status: String(r.status),
      priority: String(r.priority),
      dueAt: iso(r.next_follow_up_at) ?? "",
      dueLocal: String(r.due_local ?? ""),
      summary: [r.intent, r.property_type, loc, r.budget_text].filter(Boolean).join(" · "),
      assignedName: (r.assigned_name as string) || null,
    };
    out[r.bucket as "overdue" | "today" | "upcoming"].push(item);
  }
  if (can(user.role, "leads:assign")) {
    const n = await query<{ n: string }>("select count(*)::text as n from leads where status = 'new' and assigned_to is null");
    out.unassignedNew = Number(n[0]?.n ?? 0);
  }
  return out;
}

export interface BoardCard {
  id: string;
  reference: string;
  name: string;
  status: string;
  priority: string;
  summary: string;
  dueLocal: string | null;
  overdue: boolean;
  assignedName: string | null;
  createdAt: string;
}

/** Open leads plus anything closed in the last 30 days, for the pipeline board. */
export async function boardLeads(user: AdminUser, opts: { assigned?: string } = {}): Promise<BoardCard[]> {
  const params: unknown[] = [];
  const clauses = [scope(user, params), `(l.status not in ('closed_won', 'closed_lost') or l.updated_at > now() - interval '30 days')`];
  if (opts.assigned === "me") {
    params.push(user.id);
    clauses.push(`l.assigned_to = $${params.length}`);
  }
  const rows = await query<Record<string, unknown>>(
    `select l.id, l.lead_reference, l.name, l.status, l.priority, l.created_at, l.locality_slug, l.locality_text, l.property_type, l.intent,
            l.budget_text, l.budget_max, u.full_name as assigned_name, l.next_follow_up_at < now() as overdue,
            to_char(l.next_follow_up_at at time zone 'Asia/Kolkata', 'DD Mon') as due_local
       from leads l left join admin_users u on u.id = l.assigned_to
      where ${clauses.join(" and ")}
      order by case l.priority when 'hot' then 0 when 'warm' then 1 else 2 end, l.created_at desc limit 500`,
    params,
  );
  return rows.map((r) => {
    const loc = r.locality_slug ? (getLocality(String(r.locality_slug))?.name ?? String(r.locality_slug)) : (r.locality_text as string) || "";
    return {
      id: String(r.id),
      reference: String(r.lead_reference),
      name: String(r.name),
      status: String(r.status),
      priority: String(r.priority),
      summary: [r.intent, loc, r.budget_text].filter(Boolean).join(" · "),
      dueLocal: (r.due_local as string) || null,
      overdue: Boolean(r.overdue),
      assignedName: (r.assigned_name as string) || null,
      createdAt: iso(r.created_at) ?? "",
    };
  });
}

/* ------------------------------------------------------------------ shortlist & matching */

export interface ListingOption {
  id: string;
  code: string;
  title: string;
  slug: string;
  localitySlug: string;
  localityName: string;
  propertyType: string;
  transactionType: string;
  priceAmount: number | null;
  priceLabel: string | null;
  bedrooms: number | null;
  publishStatus: string;
  shortlistStatus?: string;
  why?: string[];
}

function mapListing(r: Record<string, unknown>): ListingOption {
  const slug = String(r.locality_slug);
  return {
    id: String(r.id),
    code: String(r.property_code),
    title: String(r.title),
    slug: String(r.slug),
    localitySlug: slug,
    localityName: getLocality(slug)?.name ?? slug,
    propertyType: String(r.property_type),
    transactionType: String(r.transaction_type),
    priceAmount: num(r.price_amount),
    priceLabel: (r.price_label as string) || null,
    bedrooms: num(r.bedrooms),
    publishStatus: String(r.publish_status),
    shortlistStatus: r.sl_status ? String(r.sl_status) : undefined,
  };
}

const LISTING_COLS = `p.id, p.property_code, p.title, p.slug, p.locality_slug, p.property_type, p.transaction_type, p.price_amount, p.price_label, p.bedrooms, p.publish_status`;

export async function leadShortlist(leadId: string): Promise<ListingOption[]> {
  const rows = await query<Record<string, unknown>>(
    `select ${LISTING_COLS}, s.status as sl_status from lead_shortlist s join properties p on p.id = s.property_id where s.lead_id = $1 order by s.created_at asc`,
    [leadId],
  );
  return rows.map(mapListing);
}

const INTENT_TO_TX: Record<string, string> = { buy: "sale", rent: "rent", lease: "lease" };

/** Buyer/tenant/commercial leads only: sellers and landlords are supply, not demand. */
export function leadWantsProperty(lead: Pick<LeadRow, "intent" | "leadType">): boolean {
  if (lead.intent) return lead.intent in INTENT_TO_TX;
  return ["buyer", "tenant", "commercial"].includes(lead.leadType);
}

/**
 * Available listings (published or not — this is the team's own inventory) ranked against the lead's brief:
 * same locality, then same region; property type; budget within range.
 */
export async function matchingListings(lead: LeadRow, limit = 6): Promise<ListingOption[]> {
  if (!leadWantsProperty(lead)) return [];
  const tx = lead.intent ? INTENT_TO_TX[lead.intent] : lead.leadType === "tenant" ? "rent" : null;
  const params: unknown[] = [lead.id];
  let txClause = "";
  if (tx) {
    params.push(tx);
    txClause = `and p.transaction_type = $${params.length}`;
  }
  const rows = await query<Record<string, unknown>>(
    `select ${LISTING_COLS} from properties p
      where p.availability_status = 'available' and p.publish_status <> 'archived' ${txClause}
        and p.id not in (select property_id from lead_shortlist where lead_id = $1)
      order by p.updated_at desc limit 300`,
    params,
  );
  const wantLoc = lead.localitySlug ? getLocality(lead.localitySlug) : undefined;
  const wantType = lead.propertyType;
  const max = lead.budgetMax ?? null;
  const min = lead.budgetMin ?? null;
  const scored = rows.map(mapListing).flatMap((l) => {
    const why: string[] = [];
    let score = 0;
    if (wantLoc) {
      if (l.localitySlug === wantLoc.slug) {
        score += 4;
        why.push("same locality");
      } else if (getLocality(l.localitySlug)?.region === wantLoc.region) {
        score += 1;
        why.push("same area");
      }
    }
    if (wantType) {
      const typeOk = wantType === "commercial" ? (COMMERCIAL_TYPES as readonly string[]).includes(l.propertyType) : l.propertyType === wantType;
      if (typeOk) {
        score += 3;
        why.push("type matches");
      }
    }
    if (l.priceAmount && (max || min)) {
      if (max && l.priceAmount > max * 1.3) return []; // clearly over budget
      if ((!max || l.priceAmount <= max * 1.1) && (!min || l.priceAmount >= min * 0.8)) {
        score += 2;
        why.push("within budget");
      }
    }
    return [{ ...l, why, score }];
  });
  return scored
    .filter((l) => l.score > 0 || (!wantLoc && !wantType))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((l) => {
      const { score, ...rest } = l;
      void score;
      return rest;
    });
}

/** Listings to pick from when scheduling a visit or adding to a shortlist by hand. */
export async function listingPicker(): Promise<ListingOption[]> {
  const rows = await query<Record<string, unknown>>(
    `select ${LISTING_COLS} from properties p where p.publish_status <> 'archived' and p.availability_status = 'available' order by p.updated_at desc limit 300`,
  );
  return rows.map(mapListing);
}

/* ------------------------------------------------------------------ CRM headline numbers */

export async function pipelineValue(user: AdminUser): Promise<{ wonThisMonth: number; commissionThisMonth: number; wonCount: number; lostCount: number }> {
  const params: unknown[] = [];
  const where = scope(user, params);
  const [r] = await query<Record<string, unknown>>(
    `select coalesce(sum(deal_value) filter (where status = 'closed_won'), 0)::text as won,
            coalesce(sum(commission_value) filter (where status = 'closed_won'), 0)::text as commission,
            count(*) filter (where status = 'closed_won')::text as won_n,
            count(*) filter (where status = 'closed_lost')::text as lost_n
       from leads l
      where ${where} and l.closed_at >= date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'`,
    params,
  );
  return { wonThisMonth: Number(r?.won ?? 0), commissionThisMonth: Number(r?.commission ?? 0), wonCount: Number(r?.won_n ?? 0), lostCount: Number(r?.lost_n ?? 0) };
}
