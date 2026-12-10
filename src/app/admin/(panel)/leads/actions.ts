"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { queryOne, transaction } from "@/lib/db";
import { getLeadForUser } from "@/lib/admin/leads";
import { audit } from "@/lib/admin/audit";
import { LEAD_SOURCES, LEAD_STATUS_VALUES, LEAD_TYPE_VALUES, TIMELINES, labelOf, LEAD_STATUSES } from "@/lib/constants";
import { normalisePhone } from "@/lib/phone";
import { buildTacoPayload, createLead } from "@/lib/leads/service";
import { sendLeadToTaco, tacoConfig } from "@/lib/integrations/taco";
import { getLocality } from "@/content/localities";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL_DT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Status, assignment, follow-up and note — each change is written to the lead's activity log. */
export async function updateLeadAction(fd: FormData) {
  const user = await requireUser("leads:edit");
  const id = String(fd.get("id") ?? "");
  const lead = await getLeadForUser(id, user);
  if (!lead) redirect("/admin/leads/?denied=1");

  const status = String(fd.get("status") ?? lead.status);
  const nextStatus = (LEAD_STATUS_VALUES as readonly string[]).includes(status) ? status : lead.status;

  let assignedTo = lead.assignedTo;
  if (can(user.role, "leads:assign")) {
    const raw = String(fd.get("assigned_to") ?? "");
    if (raw === "") assignedTo = null;
    else if (UUID_RE.test(raw)) {
      const ok = await queryOne<{ id: string }>("select id from admin_users where id = $1 and is_active", [raw]);
      if (ok) assignedTo = raw;
    }
  }

  const followRaw = String(fd.get("next_follow_up_at") ?? "").trim();
  const followUp = LOCAL_DT.test(followRaw) ? followRaw : "";
  const note = String(fd.get("note") ?? "").trim().slice(0, 4000);

  const changes: string[] = [];
  await transaction(async (q) => {
    await q.query(
      `update leads set status = $2, assigned_to = $3,
         next_follow_up_at = case when $4 = '' then null else ($4::timestamp at time zone 'Asia/Kolkata') end,
         updated_at = now()
       where id = $1`,
      [id, nextStatus, assignedTo, followUp],
    );
    const log = (type: string, description: string, oldStatus: string | null = null, newStatus: string | null = null) =>
      q.query(
        `insert into lead_activities (lead_id, actor_id, actor_label, activity_type, description, old_status, new_status) values ($1, $2, $3, $4, $5, $6, $7)`,
        [id, user.id, user.fullName, type, description, oldStatus, newStatus],
      );
    if (nextStatus !== lead.status) {
      changes.push("status");
      await log("status_change", `Status changed from ${labelOf(LEAD_STATUSES, lead.status)} to ${labelOf(LEAD_STATUSES, nextStatus)}.`, lead.status, nextStatus);
    }
    if (assignedTo !== lead.assignedTo) {
      changes.push("assignment");
      const who = assignedTo ? (await q.query<{ full_name: string }>("select full_name from admin_users where id = $1", [assignedTo]))[0]?.full_name : null;
      await log("assignment", who ? `Assigned to ${who}.` : "Unassigned.");
    }
    if (followUp !== lead.nextFollowUpLocal) {
      changes.push("follow_up");
      await log("follow_up", followUp ? `Follow-up set for ${followUp.replace("T", " ")} IST.` : "Follow-up cleared.");
    }
    if (note) {
      changes.push("note");
      await log("note", note);
    }
  });

  if (changes.includes("status") && tacoConfig().webhookUrl) {
    after(async () => {
      const payload = await buildTacoPayload(id, "lead.updated");
      if (payload) await sendLeadToTaco(payload);
    });
  }
  revalidatePath(`/admin/leads/${id}/`);
  redirect(`/admin/leads/${id}/?saved=${changes.length ? "1" : "0"}`);
}

export async function deleteLeadAction(fd: FormData) {
  const user = await requireUser("leads:delete");
  const id = String(fd.get("id") ?? "");
  if (!UUID_RE.test(id)) redirect("/admin/leads/");
  const row = await queryOne<{ lead_reference: string }>("delete from leads where id = $1 returning lead_reference", [id]);
  if (row) await audit(user.id, "lead.delete", "lead", id, { reference: row.lead_reference });
  redirect("/admin/leads/?deleted=1");
}

/** Re-send a failed or skipped Taco AI event for a lead. */
export async function retryTacoAction(fd: FormData) {
  const user = await requireUser();
  if (!can(user.role, "leads:edit") && !can(user.role, "integrations:view")) redirect("/admin/?denied=1");
  const eventId = String(fd.get("event_id") ?? "");
  const back = String(fd.get("back") ?? "/admin/integrations/");
  const safeBack = back.startsWith("/admin/") ? back : "/admin/integrations/";
  if (!UUID_RE.test(eventId)) redirect(safeBack);
  const ev = await queryOne<{ lead_id: string | null; event_type: string; status: string }>(
    "select lead_id, event_type, status from integration_events where id = $1 and provider = 'taco_ai' and direction = 'outbound'",
    [eventId],
  );
  let result = "0";
  if (ev?.lead_id && ev.status !== "success") {
    const lead = await getLeadForUser(ev.lead_id, user);
    if (lead) {
      const payload = await buildTacoPayload(ev.lead_id, ev.event_type === "lead.updated" ? "lead.updated" : "lead.created");
      if (payload) {
        const r = await sendLeadToTaco(payload, eventId);
        result = r.ok ? "1" : "0";
        await audit(user.id, "integration.retry", "integration_event", eventId, { ok: r.ok, status: r.status });
      }
    }
  }
  redirect(`${safeBack}${safeBack.includes("?") ? "&" : "?"}retried=${result}`);
}

/* ------------------------------------------------------------ manual lead */

export interface ManualLeadState {
  error?: string;
  fieldErrors?: Record<string, string>;
  values?: Record<string, string>;
  nonce?: number;
}

const manualSchema = z.object({
  name: z.string().trim().min(2, "Enter the name.").max(80),
  phone: z
    .string()
    .trim()
    .refine((v) => normalisePhone(v) !== null, "Enter a valid phone number."),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => !v || z.email().safeParse(v).success, "Enter a valid email.")
    .transform((v) => (v ? v.toLowerCase() : null)),
  leadType: z.enum(LEAD_TYPE_VALUES),
  intent: z
    .string()
    .refine((v) => !v || ["buy", "sell", "rent", "rent-out", "lease"].includes(v))
    .transform((v) => (v || null) as "buy" | "sell" | "rent" | "rent-out" | "lease" | null),
  source: z.string().refine((v) => LEAD_SOURCES.some((s) => s.value === v), "Choose a source."),
  localitySlug: z
    .string()
    .refine((v) => !v || Boolean(getLocality(v)))
    .transform((v) => v || null),
  localityText: z.string().trim().max(120).transform((v) => v || null),
  propertyType: z.string().trim().max(40).transform((v) => v || null),
  budgetText: z.string().trim().max(120).transform((v) => v || null),
  timeline: z
    .string()
    .refine((v) => !v || TIMELINES.some((t) => t.value === v))
    .transform((v) => v || null),
  requirements: z.string().trim().max(4000).transform((v) => v || null),
  assignedTo: z.string().refine((v) => !v || UUID_RE.test(v)).transform((v) => v || null),
});

export async function createManualLeadAction(_prev: ManualLeadState, fd: FormData): Promise<ManualLeadState> {
  const user = await requireUser("leads:edit");
  const raw = Object.fromEntries(
    ["name", "phone", "email", "leadType", "intent", "source", "localitySlug", "localityText", "propertyType", "budgetText", "timeline", "requirements", "assignedTo"].map(
      (k) => [k, String(fd.get(k) ?? "")],
    ),
  );
  const parsed = manualSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { error: "Please check the highlighted fields.", fieldErrors, values: raw, nonce: Date.now() };
  }
  const d = parsed.data;
  // Agents can only create leads for themselves.
  const assignedTo = can(user.role, "leads:assign") ? d.assignedTo : user.id;
  if (assignedTo) {
    const ok = await queryOne("select id from admin_users where id = $1 and is_active", [assignedTo]);
    if (!ok) return { error: "Choose an active team member.", fieldErrors: { assignedTo: "Not an active team member." }, values: raw, nonce: Date.now() };
  }
  const created = await createLead(
    {
      name: d.name,
      phone: normalisePhone(d.phone) as string,
      email: d.email,
      leadType: d.leadType,
      intent: d.intent,
      localitySlug: d.localitySlug,
      localityText: d.localitySlug ? null : d.localityText,
      propertyType: d.propertyType,
      budgetText: d.budgetText,
      timeline: d.timeline,
      requirements: d.requirements,
      source: d.source,
      formId: "admin_manual",
      assignedTo,
    },
    { id: user.id, label: user.fullName },
  );
  await audit(user.id, "lead.create_manual", "lead", created.id, { reference: created.reference, source: d.source });
  if (!created.duplicate && d.source !== "taco_ai" && tacoConfig().webhookUrl) {
    after(async () => {
      const payload = await buildTacoPayload(created.id, "lead.created");
      if (payload) await sendLeadToTaco(payload);
    });
  }
  redirect(`/admin/leads/${created.id}/?created=1`);
}
