import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { assignableStaff, getLeadForUser, integrationEvents, leadActivities } from "@/lib/admin/leads";
import { FURNISHING, LEAD_SOURCES, LEAD_STATUSES, LEAD_TYPES, TIMELINES, labelOf, propertyTypeLabel } from "@/lib/constants";
import { localityName } from "@/content/localities";
import { formatDate, formatINR, timeAgo, whatsappLink } from "@/lib/format";
import { tacoConfig } from "@/lib/integrations/taco";
import { Badge, Card, DL, Field, Notice, PageHeader, PriorityBadge, StatusBadge, adminButton, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { deleteLeadAction, retryTacoAction, updateLeadAction } from "../actions";

export const metadata: Metadata = { title: "Lead" };
type Params = Promise<{ id: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

const INTENT_LABEL: Record<string, string> = { buy: "Buy", sell: "Sell", rent: "Rent", "rent-out": "Rent out", lease: "Lease" };

export default async function LeadDetailPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const user = await requireUser("leads:view_assigned");
  const { id } = await params;
  const sp = await searchParams;
  const lead = await getLeadForUser(id, user);
  if (!lead) notFound();
  const [activities, events, staff] = await Promise.all([leadActivities(id), integrationEvents({ leadId: id, limit: 20 }), can(user.role, "leads:assign") ? assignableStaff() : Promise.resolve([])]);
  const canEdit = can(user.role, "leads:edit");
  const rent = lead.intent === "rent" || lead.intent === "rent-out";
  const money = (n: number | null) => (n ? formatINR(n, { perMonth: rent }) : "");
  const budget = lead.budgetText || [money(lead.budgetMin), money(lead.budgetMax)].filter(Boolean).join(" – ");
  const wa = whatsappLink(lead.phone, `Hello ${lead.name.split(" ")[0]}, this is Om Sai Associates regarding your enquiry ${lead.reference}.`);
  const tacoOn = Boolean(tacoConfig().webhookUrl);

  return (
    <>
      {sp.saved === "1" && <Notice>Lead updated.</Notice>}
      {sp.created === "1" && <Notice>Lead created.</Notice>}
      {sp.retried === "1" && <Notice>Sent to Taco AI.</Notice>}
      {sp.retried === "0" && <Notice tone="red">Taco AI did not accept the event. Check the error below and the Integrations page.</Notice>}

      <PageHeader
        eyebrow={
          <Link href="/admin/leads/" className="hover:underline">
            ← All leads
          </Link>
        }
        title={lead.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{lead.reference}</span>
            <span aria-hidden>·</span>
            <span>
              {labelOf(LEAD_TYPES, lead.leadType)}
              {lead.intent ? ` (${INTENT_LABEL[lead.intent]})` : ""}
            </span>
            <span aria-hidden>·</span>
            <span>Received {formatDate(lead.createdAt, true)}</span>
            <PriorityBadge priority={lead.priority} score={lead.score} />
            <StatusBadge status={lead.status} />
          </span>
        }
        actions={
          <>
            <a href={`tel:${lead.phone}`} className={adminButton("primary")}>
              Call {lead.phone}
            </a>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className={adminButton("secondary")}>
                WhatsApp
              </a>
            )}
            {lead.email && (
              <a href={`mailto:${lead.email}?subject=${encodeURIComponent(`Your enquiry ${lead.reference} — Om Sai Associates`)}`} className={adminButton("secondary")}>
                Email
              </a>
            )}
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Requirement">
            <DL
              items={[
                { k: "Locality", v: lead.localitySlug ? localityName(lead.localitySlug) : lead.localityText },
                { k: "Property type", v: lead.propertyType ? propertyTypeLabel(lead.propertyType) : null },
                { k: "Budget", v: budget },
                { k: "Configuration", v: lead.configuration },
                { k: "Size", v: lead.areaText },
                { k: "Timeline", v: lead.timeline ? labelOf(TIMELINES, lead.timeline) : null },
                { k: "Move-in date", v: lead.moveInDate ? formatDate(lead.moveInDate) : null },
                { k: "Furnishing", v: lead.furnishing ? labelOf(FURNISHING, lead.furnishing) : null },
                { k: "Company", v: lead.company },
                { k: "Email", v: lead.email },
              ]}
            />
            {lead.requirements && (
              <div className="mt-5 rounded-xl bg-[#f7f5f0] p-4">
                <p className="text-xs text-muted">In their words</p>
                <p className="mt-1 whitespace-pre-line text-[0.95rem] text-charcoal">{lead.requirements}</p>
              </div>
            )}
            {lead.relatedProperty && (
              <p className="mt-5 text-sm">
                Enquired about{" "}
                {can(user.role, "properties:view") ? (
                  <Link href={`/admin/properties/${lead.relatedProperty.id}/`} className="font-medium text-forest hover:underline">
                    {lead.relatedProperty.code} — {lead.relatedProperty.title}
                  </Link>
                ) : (
                  <span className="font-medium">
                    {lead.relatedProperty.code} — {lead.relatedProperty.title}
                  </span>
                )}
              </p>
            )}
          </Card>

          <Card title="Activity">
            {activities.length ? (
              <ol className="relative space-y-4 border-l border-[#ebe6dc] pl-5">
                {activities.map((a) => (
                  <li key={a.id} className="relative">
                    <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#167A55]" aria-hidden />
                    <p className="whitespace-pre-line text-sm text-charcoal">{a.description}</p>
                    <p className="mt-0.5 text-xs text-muted">
                      {a.actor ?? "System"} · {formatDate(a.createdAt, true)} ({timeAgo(a.createdAt)})
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted">No activity yet.</p>
            )}
          </Card>

          <Card title="Where this lead came from">
            <DL
              items={[
                { k: "Source", v: labelOf(LEAD_SOURCES, lead.source) },
                { k: "Form", v: lead.formId },
                { k: "Page", v: lead.sourcePage },
                { k: "Referrer", v: lead.referrer },
                { k: "UTM source", v: lead.utm.source },
                { k: "UTM medium", v: lead.utm.medium },
                { k: "UTM campaign", v: lead.utm.campaign },
                { k: "UTM term", v: lead.utm.term },
                { k: "UTM content", v: lead.utm.content },
                { k: "Google click ID", v: lead.gclid },
                { k: "Consent given", v: lead.consentAt ? formatDate(lead.consentAt, true) : null },
                { k: "External reference", v: lead.externalRef },
              ]}
            />
          </Card>
        </div>

        <div className="space-y-6">
          {canEdit && (
            <Card title="Update">
              <form action={updateLeadAction} className="space-y-4">
                <input type="hidden" name="id" value={lead.id} />
                <Field label="Status" htmlFor="status">
                  <select id="status" name="status" defaultValue={lead.status} className={inputClass}>
                    {LEAD_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </Field>
                {can(user.role, "leads:assign") && (
                  <Field label="Assigned to" htmlFor="assigned_to">
                    <select id="assigned_to" name="assigned_to" defaultValue={lead.assignedTo ?? ""} className={inputClass}>
                      <option value="">Unassigned</option>
                      {staff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                )}
                <Field label="Next follow-up (IST)" htmlFor="next_follow_up_at" hint="Leave empty to clear.">
                  <input id="next_follow_up_at" name="next_follow_up_at" type="datetime-local" defaultValue={lead.nextFollowUpLocal} className={inputClass} />
                </Field>
                <Field label="Add a note" htmlFor="note">
                  <textarea id="note" name="note" rows={4} className={inputClass} placeholder="Call summary, preferences, next steps…" />
                </Field>
                <SubmitButton className="w-full">Save update</SubmitButton>
              </form>
            </Card>
          )}

          {!canEdit && (
            <Card title="Assignment">
              <p className="text-sm">{lead.assignedName ?? "Unassigned"}</p>
            </Card>
          )}

          <Card title="Taco AI">
            {!tacoOn && <p className="mb-3 text-sm text-muted">Taco AI isn&rsquo;t connected yet. Events are logged as skipped until it is.</p>}
            {events.length ? (
              <ul className="space-y-3">
                {events.map((e) => (
                  <li key={e.id} className="rounded-xl border border-[#f0ece4] p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span>
                        {e.direction === "inbound" ? "← " : "→ "}
                        {e.eventType}
                      </span>
                      <Badge tone={e.status === "success" ? "green" : e.status === "failed" ? "red" : "neutral"}>{e.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {formatDate(e.createdAt, true)} · {e.attempts} attempt{e.attempts === 1 ? "" : "s"}
                      {e.responseCode ? ` · HTTP ${e.responseCode}` : ""}
                    </p>
                    {e.error && <p className="mt-1 break-words text-xs text-[#a3302f]">{e.error}</p>}
                    {canEdit && tacoOn && e.provider === "taco_ai" && e.direction === "outbound" && e.status !== "success" && (
                      <form action={retryTacoAction} className="mt-2">
                        <input type="hidden" name="event_id" value={e.id} />
                        <input type="hidden" name="back" value={`/admin/leads/${lead.id}/`} />
                        <SubmitButton size="sm" variant="secondary" pendingLabel="Sending…">
                          Retry
                        </SubmitButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No integration events for this lead.</p>
            )}
          </Card>

          {can(user.role, "leads:delete") && (
            <Card title="Danger zone">
              <p className="mb-3 text-sm text-muted">Deleting removes the lead and its history permanently. Use it for spam or a data-deletion request.</p>
              <form action={deleteLeadAction}>
                <input type="hidden" name="id" value={lead.id} />
                <SubmitButton variant="danger" size="sm" pendingLabel="Deleting…" confirm={`Delete ${lead.reference} permanently?`}>
                  Delete lead
                </SubmitButton>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
