import "server-only";
import { query, queryOne, num, iso } from "@/lib/db";
import { can } from "@/lib/auth/permissions";
import type { AdminUser } from "@/lib/auth/session";
import { LEAD_SOURCES, LEAD_STATUS_VALUES, LEAD_TYPE_VALUES } from "@/lib/constants";

type SP = Record<string, string | string[] | undefined>;

export interface LeadFilters {
  q: string;
  status: string;
  priority: string;
  type: string;
  source: string;
  assigned: string;
  from: string;
  to: string;
  followup: string;
  sort: string;
  page: number;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export function parseLeadFilters(sp: SP): LeadFilters {
  const status = one(sp.status);
  const priority = one(sp.priority);
  const type = one(sp.type);
  const source = one(sp.source);
  const assigned = one(sp.assigned);
  const from = one(sp.from);
  const to = one(sp.to);
  const followup = one(sp.followup);
  const sort = one(sp.sort);
  return {
    q: one(sp.q).slice(0, 80),
    status: status === "open" || (LEAD_STATUS_VALUES as readonly string[]).includes(status) ? status : "",
    priority: ["hot", "warm", "cold"].includes(priority) ? priority : "",
    type: (LEAD_TYPE_VALUES as readonly string[]).includes(type) ? type : "",
    source: LEAD_SOURCES.some((s) => s.value === source) ? source : "",
    assigned: assigned === "me" || assigned === "none" || UUID_RE.test(assigned) ? assigned : "",
    from: DATE_RE.test(from) ? from : "",
    to: DATE_RE.test(to) ? to : "",
    followup: ["due", "overdue"].includes(followup) ? followup : "",
    sort: ["oldest", "score", "follow_up"].includes(sort) ? sort : "newest",
    page: Math.max(1, Math.min(500, Number.parseInt(one(sp.page), 10) || 1)),
  };
}

/** Querystring for a filter set (used by pagination and CSV export links). */
export function leadFilterQuery(f: LeadFilters, overrides: Partial<Record<keyof LeadFilters, string | number>> = {}): string {
  const params = new URLSearchParams();
  const merged = { ...f, ...overrides } as Record<string, string | number>;
  for (const [k, v] of Object.entries(merged)) {
    if (v === "" || v === undefined || (k === "page" && Number(v) <= 1) || (k === "sort" && v === "newest")) continue;
    params.set(k, String(v));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (m) => `\\${m}`);

/** WHERE clause honouring both the filters and what this user is allowed to see. */
function buildWhere(f: LeadFilters, user: AdminUser): { where: string; params: unknown[] } {
  const clauses: string[] = [];
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (!can(user.role, "leads:view_all")) clauses.push(`l.assigned_to = ${p(user.id)}`);
  if (f.q) {
    const like = `%${escapeLike(f.q)}%`;
    const digits = f.q.replace(/\D/g, "");
    const parts = [`l.name ilike ${p(like)}`, `l.email ilike ${p(like)}`, `l.lead_reference ilike ${p(like)}`, `l.requirements ilike ${p(like)}`];
    if (digits.length >= 4) parts.push(`regexp_replace(l.phone, '\\D', '', 'g') like ${p(`%${digits}%`)}`);
    clauses.push(`(${parts.join(" or ")})`);
  }
  if (f.status === "open") clauses.push(`l.status not in ('closed_won', 'closed_lost')`);
  else if (f.status) clauses.push(`l.status = ${p(f.status)}`);
  if (f.priority) clauses.push(`l.priority = ${p(f.priority)}`);
  if (f.type) clauses.push(`l.lead_type = ${p(f.type)}`);
  if (f.source) clauses.push(`l.source = ${p(f.source)}`);
  if (f.assigned === "me") clauses.push(`l.assigned_to = ${p(user.id)}`);
  else if (f.assigned === "none") clauses.push(`l.assigned_to is null`);
  else if (f.assigned) clauses.push(`l.assigned_to = ${p(f.assigned)}`);
  if (f.from) clauses.push(`l.created_at >= (${p(f.from)}::date)::timestamp at time zone 'Asia/Kolkata'`);
  if (f.to) clauses.push(`l.created_at < ((${p(f.to)}::date + 1)::timestamp) at time zone 'Asia/Kolkata'`);
  if (f.followup === "overdue") clauses.push(`l.next_follow_up_at < now() and l.status not in ('closed_won', 'closed_lost')`);
  if (f.followup === "due") {
    clauses.push(
      `l.next_follow_up_at < ((date_trunc('day', now() at time zone 'Asia/Kolkata') + interval '1 day') at time zone 'Asia/Kolkata') and l.status not in ('closed_won', 'closed_lost')`,
    );
  }
  return { where: clauses.length ? `where ${clauses.join(" and ")}` : "", params };
}

const ORDER: Record<string, string> = {
  newest: "l.created_at desc",
  oldest: "l.created_at asc",
  score: "l.score desc, l.created_at desc",
  follow_up: "l.next_follow_up_at asc nulls last, l.created_at desc",
};

export interface LeadRow {
  id: string;
  reference: string;
  name: string;
  phone: string;
  email: string | null;
  leadType: string;
  intent: string | null;
  localitySlug: string | null;
  localityText: string | null;
  propertyType: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  budgetText: string | null;
  configuration: string | null;
  areaText: string | null;
  timeline: string | null;
  moveInDate: string | null;
  furnishing: string | null;
  company: string | null;
  requirements: string | null;
  source: string;
  formId: string | null;
  sourcePage: string | null;
  referrer: string | null;
  utm: { source: string | null; medium: string | null; campaign: string | null; term: string | null; content: string | null };
  gclid: string | null;
  score: number;
  priority: "hot" | "warm" | "cold";
  status: string;
  assignedTo: string | null;
  assignedName: string | null;
  nextFollowUpAt: string | null;
  nextFollowUpLocal: string;
  consentAt: string | null;
  externalRef: string | null;
  relatedProperty: { id: string; code: string; title: string; slug: string; publishStatus: string } | null;
  alternatePhone: string | null;
  dealValue: number | null;
  commissionValue: number | null;
  lostReason: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const SELECT = `
  l.*, u.full_name as assigned_name,
  to_char(l.next_follow_up_at at time zone 'Asia/Kolkata', 'YYYY-MM-DD"T"HH24:MI') as follow_up_local,
  to_char(l.move_in_date, 'YYYY-MM-DD') as move_in_text,
  p.property_code as rp_code, p.title as rp_title, p.slug as rp_slug, p.publish_status as rp_status
  from leads l
  left join admin_users u on u.id = l.assigned_to
  left join properties p on p.id = l.related_property_id`;

type Raw = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? null : String(v));

function mapLead(r: Raw): LeadRow {
  return {
    id: String(r.id),
    reference: String(r.lead_reference),
    name: String(r.name),
    phone: String(r.phone),
    email: s(r.email),
    leadType: String(r.lead_type),
    intent: s(r.intent),
    localitySlug: s(r.locality_slug),
    localityText: s(r.locality_text),
    propertyType: s(r.property_type),
    budgetMin: num(r.budget_min),
    budgetMax: num(r.budget_max),
    budgetText: s(r.budget_text),
    configuration: s(r.configuration),
    areaText: s(r.area_text),
    timeline: s(r.timeline),
    moveInDate: s(r.move_in_text),
    furnishing: s(r.furnishing),
    company: s(r.company),
    requirements: s(r.requirements),
    source: String(r.source),
    formId: s(r.form_id),
    sourcePage: s(r.source_page),
    referrer: s(r.referrer),
    utm: { source: s(r.utm_source), medium: s(r.utm_medium), campaign: s(r.utm_campaign), term: s(r.utm_term), content: s(r.utm_content) },
    gclid: s(r.gclid),
    score: Number(r.score ?? 0),
    priority: (r.priority as LeadRow["priority"]) ?? "cold",
    status: String(r.status),
    assignedTo: s(r.assigned_to),
    assignedName: s(r.assigned_name),
    nextFollowUpAt: iso(r.next_follow_up_at),
    nextFollowUpLocal: s(r.follow_up_local) ?? "",
    consentAt: iso(r.consent_at),
    externalRef: s(r.external_ref),
    relatedProperty: r.related_property_id
      ? { id: String(r.related_property_id), code: String(r.rp_code ?? ""), title: String(r.rp_title ?? ""), slug: String(r.rp_slug ?? ""), publishStatus: String(r.rp_status ?? "") }
      : null,
    alternatePhone: s(r.alternate_phone),
    dealValue: num(r.deal_value),
    commissionValue: num(r.commission_value),
    lostReason: s(r.lost_reason),
    closedAt: iso(r.closed_at),
    createdAt: iso(r.created_at) ?? "",
    updatedAt: iso(r.updated_at) ?? "",
  };
}

export async function listLeads(f: LeadFilters, user: AdminUser, opts: { pageSize?: number } = {}): Promise<{ rows: LeadRow[]; total: number }> {
  const pageSize = opts.pageSize ?? 25;
  const { where, params } = buildWhere(f, user);
  const countRow = await queryOne<{ n: string }>(`select count(*)::text as n from leads l ${where}`, params);
  const rows = await query<Raw>(
    `select ${SELECT} ${where} order by ${ORDER[f.sort] ?? ORDER.newest} limit ${pageSize} offset ${(f.page - 1) * pageSize}`,
    params,
  );
  return { rows: rows.map(mapLead), total: Number(countRow?.n ?? 0) };
}

/** A lead this user may see, or null (agents only see leads assigned to them). */
export async function getLeadForUser(id: string, user: AdminUser): Promise<LeadRow | null> {
  if (!UUID_RE.test(id)) return null;
  const row = await queryOne<Raw>(`select ${SELECT} where l.id = $1`, [id]);
  if (!row) return null;
  const lead = mapLead(row);
  if (!can(user.role, "leads:view_all") && lead.assignedTo !== user.id) return null;
  return lead;
}

export interface Activity {
  id: string;
  type: string;
  description: string;
  actor: string | null;
  oldStatus: string | null;
  newStatus: string | null;
  createdAt: string;
}

export async function leadActivities(leadId: string): Promise<Activity[]> {
  const rows = await query<Raw>(
    `select a.*, coalesce(u.full_name, a.actor_label) as actor from lead_activities a
       left join admin_users u on u.id = a.actor_id where a.lead_id = $1 order by a.created_at desc limit 100`,
    [leadId],
  );
  return rows.map((r) => ({
    id: String(r.id),
    type: String(r.activity_type),
    description: String(r.description ?? ""),
    actor: s(r.actor),
    oldStatus: s(r.old_status),
    newStatus: s(r.new_status),
    createdAt: iso(r.created_at) ?? "",
  }));
}

export interface IntegrationEventRow {
  id: string;
  provider: string;
  direction: string;
  eventType: string;
  leadId: string | null;
  leadReference: string | null;
  status: string;
  attempts: number;
  responseCode: number | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function integrationEvents(opts: { leadId?: string; status?: string; provider?: string; limit?: number } = {}): Promise<IntegrationEventRow[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (opts.leadId) {
    params.push(opts.leadId);
    clauses.push(`e.lead_id = $${params.length}`);
  }
  if (opts.status) {
    params.push(opts.status);
    clauses.push(`e.status = $${params.length}`);
  }
  if (opts.provider) {
    params.push(opts.provider);
    clauses.push(`e.provider = $${params.length}`);
  }
  const rows = await query<Raw>(
    `select e.*, l.lead_reference from integration_events e left join leads l on l.id = e.lead_id
     ${clauses.length ? `where ${clauses.join(" and ")}` : ""} order by e.created_at desc limit ${opts.limit ?? 50}`,
    params,
  );
  return rows.map((r) => ({
    id: String(r.id),
    provider: String(r.provider),
    direction: String(r.direction),
    eventType: String(r.event_type),
    leadId: s(r.lead_id),
    leadReference: s(r.lead_reference),
    status: String(r.status),
    attempts: Number(r.attempts ?? 0),
    responseCode: num(r.response_code),
    error: s(r.error),
    createdAt: iso(r.created_at) ?? "",
    updatedAt: iso(r.updated_at) ?? "",
  }));
}

export interface StaffOption {
  id: string;
  name: string;
  role: string;
}

/** Staff who can be assigned leads. */
export async function assignableStaff(): Promise<StaffOption[]> {
  const rows = await query<{ id: string; full_name: string; role: string }>(
    `select id, full_name, role from admin_users where is_active and role in ('super_admin', 'admin', 'agent') order by full_name`,
  );
  return rows.map((r) => ({ id: r.id, name: r.full_name, role: r.role }));
}

/* ---------------------------------------------------------------- dashboard */

export interface DashboardStats {
  today: number;
  last7: number;
  prev7: number;
  last30: number;
  prev30: number;
  open: number;
  hotOpen: number;
  uncontacted: number;
  overdue: number;
  dueToday: number;
}

const OPEN = `status not in ('closed_won', 'closed_lost')`;
const IST_TODAY = `(date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata')`;

function scope(user: AdminUser, params: unknown[]): string {
  if (can(user.role, "leads:view_all")) return "true";
  params.push(user.id);
  return `assigned_to = $${params.length}`;
}

export async function dashboardStats(user: AdminUser): Promise<DashboardStats> {
  const params: unknown[] = [];
  const sc = scope(user, params);
  const r = await queryOne<Record<string, string>>(
    `select
       count(*) filter (where created_at >= ${IST_TODAY})::text as today,
       count(*) filter (where created_at >= now() - interval '7 days')::text as last7,
       count(*) filter (where created_at >= now() - interval '14 days' and created_at < now() - interval '7 days')::text as prev7,
       count(*) filter (where created_at >= now() - interval '30 days')::text as last30,
       count(*) filter (where created_at >= now() - interval '60 days' and created_at < now() - interval '30 days')::text as prev30,
       count(*) filter (where ${OPEN})::text as open,
       count(*) filter (where priority = 'hot' and ${OPEN})::text as hot_open,
       count(*) filter (where status = 'new')::text as uncontacted,
       count(*) filter (where next_follow_up_at < now() and ${OPEN})::text as overdue,
       count(*) filter (where next_follow_up_at >= now() and next_follow_up_at < ${IST_TODAY} + interval '1 day' and ${OPEN})::text as due_today
     from leads where ${sc}`,
    params,
  );
  const n = (k: string) => Number(r?.[k] ?? 0);
  return {
    today: n("today"),
    last7: n("last7"),
    prev7: n("prev7"),
    last30: n("last30"),
    prev30: n("prev30"),
    open: n("open"),
    hotOpen: n("hot_open"),
    uncontacted: n("uncontacted"),
    overdue: n("overdue"),
    dueToday: n("due_today"),
  };
}

export interface Breakdown {
  key: string;
  count: number;
}

/** Counts of leads created in the last `days`, grouped by a column (whitelisted). */
export async function leadBreakdown(user: AdminUser, column: "source" | "lead_type" | "status" | "locality", days: number): Promise<Breakdown[]> {
  const params: unknown[] = [days];
  const sc = scope(user, params);
  const expr = column === "locality" ? `coalesce(locality_slug, nullif(lower(trim(locality_text)), ''), 'unspecified')` : column;
  const rows = await query<{ key: string; n: string }>(
    `select ${expr} as key, count(*)::text as n from leads
      where created_at >= now() - make_interval(days => $1::int) and ${sc}
      group by 1 order by count(*) desc, 1 limit 12`,
    params,
  );
  return rows.map((r) => ({ key: r.key, count: Number(r.n) }));
}

/** Leads needing attention: overdue or due-today follow-ups, then new uncontacted leads. */
export async function attentionLeads(user: AdminUser): Promise<{ followUps: LeadRow[]; fresh: LeadRow[] }> {
  const params: unknown[] = [];
  const sc = scope(user, params).replace(/assigned_to/g, "l.assigned_to");
  const followUps = await query<Raw>(
    `select ${SELECT} where ${sc} and l.next_follow_up_at < ${IST_TODAY} + interval '1 day' and l.${OPEN}
     order by l.next_follow_up_at asc limit 8`,
    params,
  );
  const fresh = await query<Raw>(`select ${SELECT} where ${sc} and l.status = 'new' order by l.priority = 'hot' desc, l.created_at desc limit 8`, params);
  return { followUps: followUps.map(mapLead), fresh: fresh.map(mapLead) };
}

export interface RecentActivity {
  leadId: string;
  reference: string;
  name: string;
  type: string;
  description: string;
  actor: string | null;
  createdAt: string;
}

export async function recentActivity(user: AdminUser, limit = 10): Promise<RecentActivity[]> {
  const params: unknown[] = [];
  const sc = scope(user, params).replace(/assigned_to/g, "l.assigned_to");
  const rows = await query<Raw>(
    `select a.lead_id, l.lead_reference, l.name, a.activity_type, a.description, coalesce(u.full_name, a.actor_label) as actor, a.created_at
       from lead_activities a join leads l on l.id = a.lead_id left join admin_users u on u.id = a.actor_id
      where ${sc} order by a.created_at desc limit ${limit}`,
    params,
  );
  return rows.map((r) => ({
    leadId: String(r.lead_id),
    reference: String(r.lead_reference),
    name: String(r.name),
    type: String(r.activity_type),
    description: String(r.description ?? ""),
    actor: s(r.actor),
    createdAt: iso(r.created_at) ?? "",
  }));
}
