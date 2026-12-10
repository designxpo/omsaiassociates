import { NextResponse, after } from "next/server";
import { z } from "zod";
import { queryOne, transaction } from "@/lib/db";
import { LEAD_STATUS_VALUES, LEAD_TYPE_VALUES, parseBudget } from "@/lib/constants";
import { LOCALITIES } from "@/content/localities";
import { verifyInbound, tacoConfig } from "@/lib/integrations/taco";
import { logIntegrationEvent } from "@/lib/integrations/events";
import { normalisePhone } from "@/lib/leads/schema";
import { createLead, dispatchNewLead } from "@/lib/leads/service";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  event: z.literal("lead.created"),
  lead: z.object({
    external_id: z.string().max(120).optional(),
    name: z.string().trim().min(1).max(80),
    phone: z.string().trim().max(20),
    email: z.string().trim().max(120).optional().nullable(),
    lead_type: z.enum(LEAD_TYPE_VALUES).optional(),
    intent: z.enum(["buy", "sell", "rent", "rent-out", "lease"]).optional().nullable(),
    locality: z.string().trim().max(120).optional().nullable(),
    property_type: z.string().trim().max(40).optional().nullable(),
    budget: z.string().trim().max(40).optional().nullable(),
    budget_min: z.number().nonnegative().optional().nullable(),
    budget_max: z.number().nonnegative().optional().nullable(),
    budget_text: z.string().trim().max(80).optional().nullable(),
    configuration: z.string().trim().max(40).optional().nullable(),
    timeline: z.string().trim().max(40).optional().nullable(),
    requirements: z.string().trim().max(4000).optional().nullable(),
    conversation_summary: z.string().trim().max(4000).optional().nullable(),
    channel: z.string().trim().max(40).optional().nullable(),
    score: z.number().int().min(0).max(100).optional().nullable(),
    consent: z.boolean().optional(),
  }),
});

const updateSchema = z.object({
  event: z.literal("lead.updated"),
  lead: z
    .object({
      reference: z.string().max(40).optional(),
      external_id: z.string().max(120).optional(),
      score: z.number().int().min(0).max(100).optional(),
      status: z.enum(LEAD_STATUS_VALUES).optional(),
      note: z.string().trim().max(4000).optional(),
    })
    .refine((l) => l.reference || l.external_id, "reference or external_id is required"),
});

function matchLocality(value: string | null | undefined): { slug: string | null; text: string | null } {
  if (!value) return { slug: null, text: null };
  const v = value.trim().toLowerCase();
  const hit = LOCALITIES.find((l) => l.slug === v || l.name.toLowerCase() === v);
  return hit ? { slug: hit.slug, text: null } : { slug: null, text: value.trim() };
}

function leadTypeFor(intent: string | null | undefined): "buyer" | "tenant" | "seller" | "landlord" | "commercial" | "general" {
  switch (intent) {
    case "buy":
      return "buyer";
    case "rent":
      return "tenant";
    case "sell":
      return "seller";
    case "rent-out":
      return "landlord";
    case "lease":
      return "commercial";
    default:
      return "general";
  }
}

export async function GET() {
  // Lets Taco AI (or you) check the endpoint is reachable and configured.
  return NextResponse.json({ ok: true, configured: Boolean(tacoConfig().inboundSecret) });
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyInbound(req.headers, raw)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const event = (body as { event?: string })?.event;

  if (event === "lead.created") {
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid payload", issues: parsed.error.issues.slice(0, 10) }, { status: 422 });
    }
    const l = parsed.data.lead;
    const phone = normalisePhone(l.phone);
    if (!phone) return NextResponse.json({ ok: false, error: "Invalid phone number" }, { status: 422 });

    if (l.external_id) {
      const existing = await queryOne<{ id: string; lead_reference: string }>(
        "select id, lead_reference from leads where external_ref = $1",
        [l.external_id],
      );
      if (existing) return NextResponse.json({ ok: true, id: existing.id, reference: existing.lead_reference, duplicate: true });
    }

    const loc = matchLocality(l.locality);
    const budget = l.budget ? parseBudget(l.budget) : { min: null, max: null };
    const created = await createLead(
      {
        name: l.name,
        phone,
        email: l.email || null,
        leadType: l.lead_type ?? leadTypeFor(l.intent),
        intent: l.intent ?? null,
        localitySlug: loc.slug,
        localityText: loc.text,
        propertyType: l.property_type ?? null,
        budgetMin: l.budget_min ?? budget.min,
        budgetMax: l.budget_max ?? budget.max,
        budgetText: l.budget_text ?? null,
        configuration: l.configuration ?? null,
        timeline: l.timeline ?? null,
        requirements: [l.requirements, l.conversation_summary ? `Taco AI summary: ${l.conversation_summary}` : null].filter(Boolean).join("\n\n") || null,
        source: "taco_ai",
        formId: l.channel ? `taco_ai:${l.channel}` : "taco_ai",
        consentAt: l.consent ? new Date() : null,
        externalRef: l.external_id ?? null,
        scoreOverride: l.score ?? null,
      },
      { label: "Taco AI" },
    );
    await logIntegrationEvent({
      provider: "taco_ai",
      direction: "inbound",
      eventType: "lead.created",
      leadId: created.id,
      status: "success",
      responseCode: 200,
      payload: { external_id: l.external_id ?? null, reference: created.reference },
    });
    if (!created.duplicate) after(() => dispatchNewLead(created.id));
    return NextResponse.json({ ok: true, id: created.id, reference: created.reference, duplicate: created.duplicate });
  }

  if (event === "lead.updated") {
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid payload", issues: parsed.error.issues.slice(0, 10) }, { status: 422 });
    }
    const u = parsed.data.lead;
    const lead = await queryOne<{ id: string; status: string; lead_reference: string }>(
      "select id, status, lead_reference from leads where ($1::text is not null and lead_reference = $1) or ($2::text is not null and external_ref = $2) limit 1",
      [u.reference ?? null, u.external_id ?? null],
    );
    if (!lead) return NextResponse.json({ ok: false, error: "Lead not found" }, { status: 404 });

    await transaction(async (q) => {
      if (u.score !== undefined) {
        const priority = u.score >= 70 ? "hot" : u.score >= 45 ? "warm" : "cold";
        await q.query("update leads set score = $2, priority = $3, updated_at = now() where id = $1", [lead.id, u.score, priority]);
        await q.query(
          "insert into lead_activities (lead_id, actor_label, activity_type, description) values ($1, 'Taco AI', 'integration', $2)",
          [lead.id, `Taco AI updated score to ${u.score} (${priority}).`],
        );
      }
      if (u.status && u.status !== lead.status) {
        await q.query("update leads set status = $2, updated_at = now() where id = $1", [lead.id, u.status]);
        await q.query(
          `insert into lead_activities (lead_id, actor_label, activity_type, description, old_status, new_status)
           values ($1, 'Taco AI', 'status_change', 'Status changed by Taco AI', $2, $3)`,
          [lead.id, lead.status, u.status],
        );
      }
      if (u.note) {
        await q.query(
          "insert into lead_activities (lead_id, actor_label, activity_type, description) values ($1, 'Taco AI', 'note', $2)",
          [lead.id, u.note],
        );
      }
    });
    await logIntegrationEvent({
      provider: "taco_ai",
      direction: "inbound",
      eventType: "lead.updated",
      leadId: lead.id,
      status: "success",
      responseCode: 200,
      payload: { reference: lead.lead_reference, fields: Object.keys(u) },
    });
    return NextResponse.json({ ok: true, id: lead.id, reference: lead.lead_reference });
  }

  return NextResponse.json({ ok: false, error: "Unsupported event" }, { status: 400 });
}
