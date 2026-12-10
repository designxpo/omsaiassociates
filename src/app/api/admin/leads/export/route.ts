import { userWith } from "@/lib/auth/session";
import { listLeads, parseLeadFilters } from "@/lib/admin/leads";
import { audit } from "@/lib/admin/audit";
import { toCsv } from "@/lib/csv";
import { localityName } from "@/content/localities";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

/** CSV export of leads matching the same filters as the leads list. */
export async function GET(req: Request) {
  const user = await userWith("leads:export");
  if (!user) return new Response("Not allowed", { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const filters = { ...parseLeadFilters(sp), page: 1 };
  const { rows } = await listLeads(filters, user, { pageSize: 10000 });

  const headers = [
    "Reference", "Created (IST)", "Name", "Phone", "Email", "Lead type", "Intent", "Locality", "Property type", "Budget min", "Budget max",
    "Budget", "Configuration", "Area", "Timeline", "Move-in date", "Company", "Requirements", "Source", "Form", "Source page",
    "UTM source", "UTM medium", "UTM campaign", "UTM term", "UTM content", "GCLID", "Score", "Priority", "Status", "Assigned to",
    "Next follow-up (IST)",
  ];
  const data = rows.map((l) => [
    l.reference, formatDate(l.createdAt, true), l.name, l.phone, l.email, l.leadType, l.intent,
    l.localitySlug ? localityName(l.localitySlug) : l.localityText, l.propertyType, l.budgetMin, l.budgetMax, l.budgetText, l.configuration,
    l.areaText, l.timeline, l.moveInDate, l.company, l.requirements, l.source, l.formId, l.sourcePage, l.utm.source, l.utm.medium,
    l.utm.campaign, l.utm.term, l.utm.content, l.gclid, l.score, l.priority, l.status, l.assignedName,
    l.nextFollowUpAt ? formatDate(l.nextFollowUpAt, true) : "",
  ]);
  await audit(user.id, "leads.export", "lead", null, { count: rows.length, filters });
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response("﻿" + toCsv(headers, data), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="omsai-leads-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
