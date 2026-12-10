import "server-only";
import { query, queryOne, transaction, iso, num } from "@/lib/db";
import { parseBudget, labelOf, LEAD_TYPES, propertyTypeLabel, TIMELINES } from "@/lib/constants";
import { getLocality } from "@/content/localities";
import { SITE_URL } from "@/content/site";
import { getSettings } from "@/lib/settings";
import { sendEmail, escapeHtml } from "@/lib/notify/email";
import { sendLeadToTaco, type TacoLeadPayload } from "@/lib/integrations/taco";
import { normalisePhone, type ParsedLeadInput } from "./schema";
import { scoreLead } from "./scoring";

export interface NewLead {
  name: string;
  phone: string;
  email?: string | null;
  leadType: "buyer" | "tenant" | "seller" | "landlord" | "commercial" | "general";
  intent?: "buy" | "sell" | "rent" | "rent-out" | "lease" | null;
  localitySlug?: string | null;
  localityText?: string | null;
  propertyType?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  budgetText?: string | null;
  configuration?: string | null;
  areaText?: string | null;
  timeline?: string | null;
  moveInDate?: string | null;
  furnishing?: string | null;
  company?: string | null;
  requirements?: string | null;
  relatedPropertyId?: string | null;
  source?: string;
  formId?: string | null;
  sourcePage?: string | null;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmTerm?: string | null;
  utmContent?: string | null;
  gclid?: string | null;
  consentAt?: Date | null;
  externalRef?: string | null;
  assignedTo?: string | null;
  scoreOverride?: number | null;
}

export interface CreatedLead {
  id: string;
  reference: string;
  duplicate: boolean;
}

/** Map a validated public form submission to a lead. */
export async function leadFromPublicInput(input: ParsedLeadInput): Promise<NewLead> {
  const phone = normalisePhone(input.phone) as string;
  let leadType: NewLead["leadType"] = "general";
  let intent: NewLead["intent"] = input.intent ?? null;
  let relatedPropertyId: string | null = null;
  let localitySlug = input.localitySlug && getLocality(input.localitySlug) ? input.localitySlug : null;
  let propertyType = input.propertyType ?? null;

  if (input.propertyId) {
    const p = await queryOne<{ id: string; transaction_type: string; locality_slug: string; property_type: string }>(
      `select id, transaction_type, locality_slug, property_type from properties
       where id = $1 and publish_status = 'published'`,
      [input.propertyId],
    );
    if (p) {
      relatedPropertyId = p.id;
      localitySlug = localitySlug ?? p.locality_slug;
      propertyType = propertyType ?? p.property_type;
      intent = intent ?? (p.transaction_type === "sale" ? "buy" : p.transaction_type === "rent" ? "rent" : "lease");
    }
  }

  switch (input.form) {
    case "buyer":
      leadType = "buyer";
      intent = "buy";
      break;
    case "tenant":
      leadType = "tenant";
      intent = "rent";
      break;
    case "seller":
      leadType = input.intent === "rent-out" ? "landlord" : "seller";
      intent = input.intent === "rent-out" ? "rent-out" : "sell";
      break;
    case "landlord":
      leadType = "landlord";
      intent = "rent-out";
      break;
    case "commercial":
      leadType = "commercial";
      intent = intent ?? "lease";
      break;
    case "site_visit":
    case "brief":
    case "general":
    case "callback":
      leadType =
        intent === "buy" ? "buyer" : intent === "rent" ? "tenant" : intent === "sell" ? "seller" : intent === "rent-out" ? "landlord" : intent === "lease" ? "commercial" : "general";
      if (propertyType && propertyType.startsWith("commercial") && (intent === "buy" || intent === "rent" || intent === "lease")) {
        leadType = "commercial";
      }
      break;
  }

  const { min, max } = parseBudget(input.budget);
  const requirementsParts = [input.requirements];
  if (input.preferredDate) requirementsParts.push(`Preferred visit date: ${input.preferredDate}`);

  return {
    name: input.name,
    phone,
    email: input.email ?? null,
    leadType,
    intent,
    localitySlug,
    localityText: input.localityText ?? (input.localitySlug && !localitySlug ? input.localitySlug : null),
    propertyType,
    budgetMin: min,
    budgetMax: max,
    budgetText: input.budgetText ?? null,
    configuration: input.configuration ?? null,
    areaText: input.areaText ?? null,
    timeline: input.timeline ?? null,
    moveInDate: input.moveInDate ?? null,
    furnishing: input.furnishing ?? null,
    company: input.company ?? null,
    requirements: requirementsParts.filter(Boolean).join("\n") || null,
    relatedPropertyId,
    source: "website",
    formId: input.form,
    sourcePage: input.sourcePage ?? null,
    referrer: input.referrer ?? null,
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    utmTerm: input.utmTerm ?? null,
    utmContent: input.utmContent ?? null,
    gclid: input.gclid ?? null,
    consentAt: new Date(),
  };
}

/**
 * Persist a lead (and its "created" activity) in one transaction.
 * A repeat submission from the same phone + form within 10 minutes is folded into the
 * existing lead instead of creating a duplicate.
 */
export async function createLead(lead: NewLead, actor: { id?: string | null; label: string }): Promise<CreatedLead> {
  const { score, priority, reasons } = scoreLead({
    leadType: lead.leadType,
    email: lead.email,
    localitySlug: lead.localitySlug,
    localityText: lead.localityText,
    propertyType: lead.propertyType,
    budgetMin: lead.budgetMin,
    budgetMax: lead.budgetMax,
    budgetText: lead.budgetText,
    timeline: lead.timeline,
    moveInDate: lead.moveInDate,
    requirements: lead.requirements,
    relatedPropertyId: lead.relatedPropertyId,
    formId: lead.formId,
    areaText: lead.areaText,
    configuration: lead.configuration,
  });
  const finalScore = lead.scoreOverride ?? score;
  const finalPriority = lead.scoreOverride != null ? (finalScore >= 70 ? "hot" : finalScore >= 45 ? "warm" : "cold") : priority;

  return transaction(async (q) => {
    if (lead.formId) {
      const dup = await q.query<{ id: string; lead_reference: string }>(
        `select id, lead_reference from leads
         where phone = $1 and form_id = $2 and created_at > now() - interval '10 minutes'
         order by created_at desc limit 1`,
        [lead.phone, lead.formId],
      );
      if (dup[0]) {
        await q.query(
          `insert into lead_activities (lead_id, actor_id, actor_label, activity_type, description)
           values ($1, $2, $3, 'resubmission', $4)`,
          [dup[0].id, actor.id ?? null, actor.label, lead.requirements ? `Submitted again: ${lead.requirements.slice(0, 500)}` : "Submitted the form again."],
        );
        return { id: dup[0].id, reference: dup[0].lead_reference, duplicate: true };
      }
    }

    const seq = await q.query<{ n: string }>("select nextval('lead_reference_seq')::text as n");
    const reference = `OSA-${seq[0].n}`;
    const rows = await q.query<{ id: string }>(
      `insert into leads (
         lead_reference, name, phone, email, lead_type, intent, locality_slug, locality_text, property_type,
         budget_min, budget_max, budget_text, configuration, area_text, timeline, move_in_date, furnishing, company,
         requirements, related_property_id, source, form_id, source_page, referrer,
         utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid,
         score, priority, consent_at, external_ref, assigned_to
       ) values (
         $1, $2, $3, $4, $5, $6, $7, $8, $9,
         $10, $11, $12, $13, $14, $15, $16, $17, $18,
         $19, $20, $21, $22, $23, $24,
         $25, $26, $27, $28, $29, $30,
         $31, $32, $33, $34, $35
       ) returning id`,
      [
        reference, lead.name, lead.phone, lead.email ?? null, lead.leadType, lead.intent ?? null, lead.localitySlug ?? null,
        lead.localityText ?? null, lead.propertyType ?? null,
        lead.budgetMin ?? null, lead.budgetMax ?? null, lead.budgetText ?? null, lead.configuration ?? null, lead.areaText ?? null,
        lead.timeline ?? null, lead.moveInDate ?? null, lead.furnishing ?? null, lead.company ?? null,
        lead.requirements ?? null, lead.relatedPropertyId ?? null, lead.source ?? "website", lead.formId ?? null,
        lead.sourcePage ?? null, lead.referrer ?? null,
        lead.utmSource ?? null, lead.utmMedium ?? null, lead.utmCampaign ?? null, lead.utmTerm ?? null, lead.utmContent ?? null,
        lead.gclid ?? null,
        finalScore, finalPriority, lead.consentAt ?? null, lead.externalRef ?? null, lead.assignedTo ?? null,
      ],
    );
    const id = rows[0].id;
    await q.query(
      `insert into lead_activities (lead_id, actor_id, actor_label, activity_type, description, new_status)
       values ($1, $2, $3, 'created', $4, 'new')`,
      [id, actor.id ?? null, actor.label, `Lead created (${lead.source ?? "website"}${lead.formId ? `, ${lead.formId} form` : ""}). Score ${finalScore}: ${reasons.join("; ")}.`],
    );
    return { id, reference, duplicate: false };
  });
}

interface LeadForDispatch {
  id: string;
  lead_reference: string;
  name: string;
  phone: string;
  email: string | null;
  lead_type: string;
  intent: string | null;
  locality_slug: string | null;
  locality_text: string | null;
  property_type: string | null;
  budget_min: unknown;
  budget_max: unknown;
  budget_text: string | null;
  configuration: string | null;
  timeline: string | null;
  requirements: string | null;
  related_property_id: string | null;
  score: number;
  priority: string;
  status: string;
  form_id: string | null;
  source: string;
  source_page: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  gclid: string | null;
  consent_at: unknown;
  created_at: unknown;
  p_code: string | null;
  p_title: string | null;
  p_slug: string | null;
}

async function loadLeadForDispatch(leadId: string): Promise<LeadForDispatch | null> {
  return queryOne<LeadForDispatch>(
    `select l.*, p.property_code as p_code, p.title as p_title, p.slug as p_slug
     from leads l left join properties p on p.id = l.related_property_id where l.id = $1`,
    [leadId],
  );
}

export async function buildTacoPayload(leadId: string, event: TacoLeadPayload["event"] = "lead.created"): Promise<TacoLeadPayload | null> {
  const l = await loadLeadForDispatch(leadId);
  if (!l) return null;
  return {
    event,
    occurred_at: new Date().toISOString(),
    source: "omsaiassociates-website",
    lead: {
      id: l.id,
      reference: l.lead_reference,
      name: l.name,
      phone: l.phone,
      email: l.email,
      lead_type: l.lead_type,
      intent: l.intent,
      locality: getLocality(l.locality_slug)?.name ?? l.locality_text,
      locality_slug: l.locality_slug,
      property_type: l.property_type,
      budget_min: num(l.budget_min),
      budget_max: num(l.budget_max),
      budget_text: l.budget_text,
      configuration: l.configuration,
      timeline: l.timeline,
      requirements: l.requirements,
      related_property:
        l.related_property_id && l.p_code
          ? { id: l.related_property_id, code: l.p_code, title: l.p_title ?? "", url: `${SITE_URL}/property/${l.p_slug}/` }
          : null,
      score: Number(l.score),
      priority: l.priority,
      status: l.status,
      form: l.form_id,
      source_page: l.source_page,
      utm: { source: l.utm_source, medium: l.utm_medium, campaign: l.utm_campaign, term: l.utm_term, content: l.utm_content },
      gclid: l.gclid,
      consent_at: iso(l.consent_at),
      created_at: iso(l.created_at) ?? new Date().toISOString(),
      admin_url: `${SITE_URL}/admin/leads/${l.id}/`,
    },
  };
}

/** Post-save side effects. Never throws — failures are logged in integration_events. */
export async function dispatchNewLead(leadId: string): Promise<void> {
  try {
    const payload = await buildTacoPayload(leadId);
    if (!payload) return;
    const l = payload.lead;
    const settings = await getSettings();
    const recipients = (settings.notificationEmail || process.env.LEAD_NOTIFICATION_EMAIL || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const lines: [string, string | null | undefined][] = [
      ["Reference", l.reference],
      ["Name", l.name],
      ["Phone", l.phone],
      ["Email", l.email],
      ["Type", labelOf(LEAD_TYPES, l.lead_type)],
      ["Locality", l.locality],
      ["Property type", l.property_type ? propertyTypeLabel(l.property_type) : null],
      ["Budget", l.budget_text ?? (l.budget_min || l.budget_max ? `${l.budget_min ?? ""}–${l.budget_max ?? ""}` : null)],
      ["Configuration", l.configuration],
      ["Timeline", l.timeline ? labelOf(TIMELINES, l.timeline) : null],
      ["Listing", l.related_property ? `${l.related_property.code} — ${l.related_property.title}` : null],
      ["Requirements", l.requirements],
      ["Score", `${l.score} (${l.priority})`],
      ["Source page", l.source_page],
      ["Campaign", [l.utm.source, l.utm.medium, l.utm.campaign].filter(Boolean).join(" / ") || null],
    ];
    const filled = lines.filter(([, v]) => v);
    const text = filled.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nOpen in admin: ${l.admin_url}`;
    const html =
      `<h2 style="font-family:Georgia,serif;color:#153B2F">New ${escapeHtml(labelOf(LEAD_TYPES, l.lead_type).toLowerCase())} enquiry — ${escapeHtml(l.reference)}</h2>` +
      `<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${filled
        .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5E5D56;vertical-align:top">${escapeHtml(k)}</td><td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(String(v))}</td></tr>`)
        .join("")}</table>` +
      `<p><a href="${escapeHtml(l.admin_url)}" style="background:#153B2F;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block">Open lead in admin</a></p>`;

    const subjectPrefix = l.priority === "hot" ? "🔥 " : "";
    await Promise.allSettled([
      sendEmail({
        to: recipients,
        subject: `${subjectPrefix}New ${labelOf(LEAD_TYPES, l.lead_type).toLowerCase()} lead ${l.reference}${l.locality ? ` — ${l.locality}` : ""}`,
        text,
        html,
        leadId,
        eventType: "lead.created.notification",
      }),
      // Leads that came *from* Taco AI are not echoed back to it.
      (await query<{ source: string }>("select source from leads where id = $1", [leadId]))[0]?.source === "taco_ai"
        ? Promise.resolve()
        : sendLeadToTaco(payload),
    ]);
  } catch (err) {
    console.error("[leads] dispatch failed for", leadId, (err as Error).message);
  }
}
