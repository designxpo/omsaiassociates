"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { query, queryOne, transaction } from "@/lib/db";
import { getLeadForUser } from "@/lib/admin/leads";
import { normalisePhone } from "@/lib/phone";
import { LEAD_STATUSES, LEAD_TYPE_VALUES, SHORTLIST_STATUSES, TIMELINES, VISIT_STATUSES, labelOf } from "@/lib/constants";
import { getLocality } from "@/content/localities";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const text = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max);
const rupees = (v: string): number | null => {
  const n = Number(v.replace(/[,\s₹]/g, ""));
  return v && Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
};

async function editableLead(id: string) {
  const user = await requireUser("leads:edit");
  const lead = UUID_RE.test(id) ? await getLeadForUser(id, user) : null;
  if (!lead) redirect("/admin/leads/?denied=1");
  return { user, lead };
}

async function logActivity(leadId: string, user: { id: string; fullName: string }, type: string, description: string, oldStatus: string | null = null, newStatus: string | null = null) {
  await query(
    "insert into lead_activities (lead_id, actor_id, actor_label, activity_type, description, old_status, new_status) values ($1, $2, $3, $4, $5, $6, $7)",
    [leadId, user.id, user.fullName, type, description, oldStatus, newStatus],
  );
}

/** Move a lead to a stage only if that moves it forward (a visit never drags a negotiating lead backwards). */
async function advanceStatus(lead: { id: string; status: string }, to: string, user: { id: string; fullName: string }) {
  const order = LEAD_STATUSES.map((s) => s.value as string);
  const from = order.indexOf(lead.status);
  const target = order.indexOf(to);
  if (["closed_won", "closed_lost", "on_hold"].includes(lead.status) || target <= from) return;
  await query("update leads set status = $2, updated_at = now() where id = $1", [lead.id, to]);
  await logActivity(lead.id, user, "status_change", `Status changed from ${labelOf(LEAD_STATUSES, lead.status)} to ${labelOf(LEAD_STATUSES, to)}.`, lead.status, to);
}

/* ------------------------------------------------------------------ contact & requirement */

export async function editLeadDetailsAction(fd: FormData) {
  const { user, lead } = await editableLead(text(fd, "id", 40));
  const phone = normalisePhone(text(fd, "phone", 30));
  if (!phone) redirect(`/admin/leads/${lead.id}/?details_error=phone#details`);
  const altRaw = text(fd, "alternate_phone", 30);
  const alt = altRaw ? normalisePhone(altRaw) : null;
  const leadType = text(fd, "lead_type", 20);
  const intent = text(fd, "intent", 20);
  const localitySlug = text(fd, "locality_slug", 80);
  const timeline = text(fd, "timeline", 40);
  const next = {
    name: text(fd, "name", 120) || lead.name,
    phone,
    alternate_phone: alt,
    email: text(fd, "email", 160) || null,
    lead_type: (LEAD_TYPE_VALUES as readonly string[]).includes(leadType) ? leadType : lead.leadType,
    intent: ["buy", "sell", "rent", "rent-out", "lease"].includes(intent) ? intent : null,
    locality_slug: getLocality(localitySlug) ? localitySlug : null,
    locality_text: text(fd, "locality_text", 160) || null,
    property_type: text(fd, "property_type", 40) || null,
    budget_min: rupees(text(fd, "budget_min", 20)),
    budget_max: rupees(text(fd, "budget_max", 20)),
    budget_text: text(fd, "budget_text", 80) || null,
    configuration: text(fd, "configuration", 60) || null,
    area_text: text(fd, "area_text", 60) || null,
    timeline: TIMELINES.some((t) => t.value === timeline) ? timeline : null,
    company: text(fd, "company", 120) || null,
    requirements: text(fd, "requirements", 4000) || null,
  };
  const before: Record<string, unknown> = {
    name: lead.name, phone: lead.phone, alternate_phone: lead.alternatePhone, email: lead.email, lead_type: lead.leadType, intent: lead.intent,
    locality_slug: lead.localitySlug, locality_text: lead.localityText, property_type: lead.propertyType, budget_min: lead.budgetMin,
    budget_max: lead.budgetMax, budget_text: lead.budgetText, configuration: lead.configuration, area_text: lead.areaText,
    timeline: lead.timeline, company: lead.company, requirements: lead.requirements,
  };
  const changed = Object.keys(next).filter((k) => String(before[k] ?? "") !== String((next as Record<string, unknown>)[k] ?? ""));
  if (changed.length) {
    const cols = Object.keys(next);
    await query(
      `update leads set ${cols.map((c, i) => `${c} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1`,
      [lead.id, ...cols.map((c) => (next as Record<string, unknown>)[c])],
    );
    await logActivity(lead.id, user, "details_edit", `Details updated: ${changed.map((c) => c.replace(/_/g, " ")).join(", ")}.`);
  }
  revalidatePath(`/admin/leads/${lead.id}/`);
  redirect(`/admin/leads/${lead.id}/?saved=${changed.length ? "1" : "0"}`);
}

/* ------------------------------------------------------------------ site visits */

export async function scheduleVisitAction(fd: FormData) {
  const { user, lead } = await editableLead(text(fd, "lead_id", 40));
  const when = text(fd, "scheduled_at", 20);
  if (!LOCAL_DT.test(when)) redirect(`/admin/leads/${lead.id}/?visit_error=when#visits`);
  const pid = text(fd, "property_id", 40);
  const property = UUID_RE.test(pid) ? await queryOne<{ id: string; property_code: string; title: string }>("select id, property_code, title from properties where id = $1", [pid]) : null;
  const propertyText = text(fd, "property_text", 200) || null;
  const note = text(fd, "note", 1000);
  await transaction(async (q) => {
    await q.query(
      `insert into site_visits (lead_id, property_id, property_text, scheduled_at, feedback, created_by)
       values ($1, $2, $3, ($4::timestamp at time zone 'Asia/Kolkata'), $5, $6)`,
      [lead.id, property?.id ?? null, propertyText, when, note || null, user.id],
    );
    // The visit is also the next touchpoint.
    await q.query("update leads set next_follow_up_at = ($2::timestamp at time zone 'Asia/Kolkata'), updated_at = now() where id = $1", [lead.id, when]);
  });
  const what = property ? `${property.property_code} — ${property.title}` : propertyText || "a property";
  await logActivity(lead.id, user, "site_visit", `Site visit scheduled for ${when.replace("T", " ")} IST: ${what}.${note ? `\n${note}` : ""}`);
  await advanceStatus(lead, "site_visit_scheduled", user);
  revalidatePath(`/admin/leads/${lead.id}/`);
  revalidatePath("/admin/today/");
  redirect(`/admin/leads/${lead.id}/?visit=1#visits`);
}

export async function visitStatusAction(fd: FormData) {
  const visitId = text(fd, "visit_id", 40);
  const status = text(fd, "status", 20);
  const back = text(fd, "back", 200);
  if (!UUID_RE.test(visitId) || !VISIT_STATUSES.some((s) => s.value === status)) redirect("/admin/today/");
  const visit = await queryOne<{ lead_id: string }>("select lead_id from site_visits where id = $1", [visitId]);
  if (!visit) redirect("/admin/today/");
  const { user, lead } = await editableLead(visit.lead_id);
  const feedback = text(fd, "feedback", 2000);
  await query("update site_visits set status = $2, feedback = coalesce(nullif($3, ''), feedback), updated_at = now() where id = $1", [visitId, status, feedback]);
  await logActivity(lead.id, user, "site_visit", `Site visit marked ${labelOf(VISIT_STATUSES, status).toLowerCase()}.${feedback ? `\nFeedback: ${feedback}` : ""}`);
  if (status === "completed") await advanceStatus(lead, "site_visit_completed", user);
  revalidatePath(`/admin/leads/${lead.id}/`);
  revalidatePath("/admin/today/");
  redirect(back.startsWith("/admin/") ? back : `/admin/leads/${lead.id}/#visits`);
}

/* ------------------------------------------------------------------ shortlist */

export async function shortlistAction(fd: FormData) {
  const { user, lead } = await editableLead(text(fd, "lead_id", 40));
  const op = text(fd, "op", 20);
  const pid = text(fd, "property_id", 40);
  const property = UUID_RE.test(pid) ? await queryOne<{ id: string; property_code: string; title: string }>("select id, property_code, title from properties where id = $1", [pid]) : null;
  if (!property) redirect(`/admin/leads/${lead.id}/#shortlist`);
  const label = `${property.property_code} — ${property.title}`;
  if (op === "add") {
    await query("insert into lead_shortlist (lead_id, property_id, added_by) values ($1, $2, $3) on conflict do nothing", [lead.id, property.id, user.id]);
    await logActivity(lead.id, user, "shortlist", `Added to shortlist: ${label}.`);
  } else if (op === "remove") {
    await query("delete from lead_shortlist where lead_id = $1 and property_id = $2", [lead.id, property.id]);
    await logActivity(lead.id, user, "shortlist", `Removed from shortlist: ${label}.`);
  } else if (op === "status") {
    const status = text(fd, "status", 20);
    if (SHORTLIST_STATUSES.some((s) => s.value === status)) {
      await query("update lead_shortlist set status = $3, updated_at = now() where lead_id = $1 and property_id = $2", [lead.id, property.id, status]);
      await logActivity(lead.id, user, "shortlist", `${label}: ${labelOf(SHORTLIST_STATUSES, status).toLowerCase()}.`);
      if (status === "shared") await advanceStatus(lead, "shortlisted", user);
    }
  }
  revalidatePath(`/admin/leads/${lead.id}/`);
  redirect(`/admin/leads/${lead.id}/#shortlist`);
}

/* ------------------------------------------------------------------ pipeline board */

/** Called from the board (drag and drop or the per-card menu). Returns instead of redirecting. */
export async function moveLeadAction(id: string, status: string): Promise<{ ok: boolean; error?: string }> {
  const user = await requireUser("leads:edit");
  if (!UUID_RE.test(id) || !LEAD_STATUSES.some((s) => s.value === status)) return { ok: false, error: "Unknown stage." };
  const lead = await getLeadForUser(id, user);
  if (!lead) return { ok: false, error: "You can't edit this lead." };
  if (lead.status === status) return { ok: true };
  const closing = status === "closed_won" || status === "closed_lost";
  await query(
    `update leads set status = $2, updated_at = now(),
       closed_at = case when $3 then coalesce(closed_at, now()) else null end
     where id = $1`,
    [id, status, closing],
  );
  await logActivity(id, user, "status_change", `Status changed from ${labelOf(LEAD_STATUSES, lead.status)} to ${labelOf(LEAD_STATUSES, status)} (pipeline board).`, lead.status, status);
  revalidatePath("/admin/leads/board/");
  revalidatePath(`/admin/leads/${id}/`);
  return { ok: true };
}

/** Quick "done" on the Today list: log the touchpoint and push the follow-up. */
export async function quickFollowUpAction(fd: FormData) {
  const { user, lead } = await editableLead(text(fd, "id", 40));
  const days = Math.max(0, Math.min(30, Number(text(fd, "days", 3)) || 0));
  const outcome = text(fd, "outcome", 200);
  if (days > 0) {
    await query(
      `update leads set next_follow_up_at = (date_trunc('day', now() at time zone 'Asia/Kolkata') + ($2 || ' days')::interval + interval '11 hours') at time zone 'Asia/Kolkata', updated_at = now() where id = $1`,
      [lead.id, String(days)],
    );
  } else {
    await query("update leads set next_follow_up_at = null, updated_at = now() where id = $1", [lead.id]);
  }
  await logActivity(lead.id, user, "follow_up", `${outcome || "Followed up"}. ${days > 0 ? `Next follow-up in ${days} day${days === 1 ? "" : "s"} (11:00 IST).` : "No further follow-up set."}`);
  revalidatePath("/admin/today/");
  redirect("/admin/today/?done=1");
}
