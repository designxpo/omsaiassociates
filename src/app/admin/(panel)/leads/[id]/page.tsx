import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { assignableStaff, getLeadForUser, integrationEvents, leadActivities } from "@/lib/admin/leads";
import { ACTIVITY_TYPES, CALL_OUTCOMES, FURNISHING, LEAD_SOURCES, LEAD_STATUSES, LEAD_TYPES, LOST_REASONS, PROPERTY_CATEGORIES, SHORTLIST_STATUSES, TIMELINES, VISIT_STATUSES, labelOf, propertyTypeLabel } from "@/lib/constants";
import { localityName } from "@/content/localities";
import { localityOptionGroups } from "@/content/options";
import { leadShortlist, leadVisits, leadWantsProperty, listingPicker, matchingListings, type ListingOption } from "@/lib/admin/crm";
import { absoluteUrl } from "@/lib/seo";
import { formatDate, formatINR, timeAgo, whatsappLink } from "@/lib/format";
import { tacoConfig } from "@/lib/integrations/taco";
import { Badge, Card, DL, Field, Notice, PageHeader, PriorityBadge, StatusBadge, adminButton, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { deleteLeadAction, retryTacoAction, updateLeadAction } from "../actions";
import { editLeadDetailsAction, scheduleVisitAction, shortlistAction, visitStatusAction } from "../crm-actions";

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
  const wants = leadWantsProperty(lead);
  const [activities, events, staff, visits, shortlist, matches, picker] = await Promise.all([
    leadActivities(id),
    integrationEvents({ leadId: id, limit: 20 }),
    can(user.role, "leads:assign") ? assignableStaff() : Promise.resolve([]),
    leadVisits(id),
    leadShortlist(id),
    wants ? matchingListings(lead) : Promise.resolve([] as ListingOption[]),
    listingPicker(),
  ]);
  const canEdit = can(user.role, "leads:edit");
  const firstName = lead.name.split(" ")[0];
  const priceOf = (l: ListingOption) => l.priceLabel || (l.priceAmount ? formatINR(l.priceAmount, { perMonth: l.transactionType === "rent" }) : "Price on request");
  // Only published listings have public pages; the share message never includes an address.
  const shareable = shortlist.filter((l) => l.publishStatus === "published" && l.shortlistStatus !== "not_interested");
  const shareText = shortlist.length
    ? [
        `Hello ${firstName}, as discussed — properties that match your requirement:`,
        ...shortlist
          .filter((l) => l.shortlistStatus !== "not_interested")
          .map((l, i) => `${i + 1}. ${l.title}, ${l.localityName} — ${priceOf(l)}${l.publishStatus === "published" ? `\n${absoluteUrl(`/property/${l.slug}/`)}` : " (details on request)"}`),
        "Tell me which ones you'd like to visit and I'll arrange it. — Om Sai Associates",
      ].join("\n")
    : "";
  const shareLink = shareText ? whatsappLink(lead.phone, shareText) : null;
  const followNoun = visits.some((v) => v.status === "scheduled") ? "visit" : "follow-up";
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
      {sp.visit === "1" && <Notice>Site visit scheduled. It also shows on the Today page.</Notice>}
      {sp.visit_error === "when" && <Notice tone="red">Choose a date and time for the visit.</Notice>}
      {sp.details_error === "phone" && <Notice tone="red">Enter a valid phone number.</Notice>}
      {sp.saved === "0" && <Notice tone="amber">Nothing changed.</Notice>}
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
            {lead.status === "closed_won" && lead.dealValue ? <Badge tone="green">Deal {formatINR(lead.dealValue)}</Badge> : null}
            {lead.status === "closed_lost" && lead.lostReason ? <Badge tone="red">{labelOf(LOST_REASONS, lead.lostReason)}</Badge> : null}
          </span>
        }
        actions={
          <>
            <a href={`tel:${lead.phone}`} className={adminButton("primary")}>
              Call {lead.phone}
            </a>
            {lead.alternatePhone && (
              <a href={`tel:${lead.alternatePhone}`} className={adminButton("secondary")}>
                Alt: {lead.alternatePhone}
              </a>
            )}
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

          {canEdit && (
            <Card title="Edit details">
              <details id="details" className="group">
                <summary className="cursor-pointer list-none text-sm font-medium text-forest [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Correct the contact or requirement details ▾</span>
                  <span className="hidden group-open:inline">Hide ▴</span>
                </summary>
                <form action={editLeadDetailsAction} className="mt-4 grid gap-4 md:grid-cols-2">
                  <input type="hidden" name="id" value={lead.id} />
                  <Field label="Name" htmlFor="d_name"><input id="d_name" name="name" defaultValue={lead.name} required className={inputClass} /></Field>
                  <Field label="Phone" htmlFor="d_phone"><input id="d_phone" name="phone" defaultValue={lead.phone} required inputMode="tel" className={inputClass} /></Field>
                  <Field label="Alternate phone" htmlFor="d_alt"><input id="d_alt" name="alternate_phone" defaultValue={lead.alternatePhone ?? ""} inputMode="tel" className={inputClass} /></Field>
                  <Field label="Email" htmlFor="d_email"><input id="d_email" name="email" type="email" defaultValue={lead.email ?? ""} className={inputClass} /></Field>
                  <Field label="Lead type" htmlFor="d_type">
                    <select id="d_type" name="lead_type" defaultValue={lead.leadType} className={inputClass}>
                      {LEAD_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Looking to" htmlFor="d_intent">
                    <select id="d_intent" name="intent" defaultValue={lead.intent ?? ""} className={inputClass}>
                      <option value="">—</option>
                      {Object.entries(INTENT_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </Field>
                  <Field label="Locality" htmlFor="d_loc">
                    <select id="d_loc" name="locality_slug" defaultValue={lead.localitySlug ?? ""} className={inputClass}>
                      <option value="">Not sure / other</option>
                      {localityOptionGroups().map((g) => (
                        <optgroup key={g.label} label={g.label}>
                          {g.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </optgroup>
                      ))}
                    </select>
                  </Field>
                  <Field label="Other location" htmlFor="d_loct"><input id="d_loct" name="locality_text" defaultValue={lead.localityText ?? ""} className={inputClass} /></Field>
                  <Field label="Property type" htmlFor="d_ptype">
                    <select id="d_ptype" name="property_type" defaultValue={lead.propertyType ?? ""} className={inputClass}>
                      <option value="">Any</option>
                      {PROPERTY_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.title}</option>)}
                    </select>
                  </Field>
                  <Field label="Configuration" htmlFor="d_conf"><input id="d_conf" name="configuration" defaultValue={lead.configuration ?? ""} placeholder="e.g. 3 BHK" className={inputClass} /></Field>
                  <Field label="Budget from (₹)" htmlFor="d_bmin"><input id="d_bmin" name="budget_min" defaultValue={lead.budgetMin ?? ""} inputMode="numeric" className={inputClass} /></Field>
                  <Field label="Budget up to (₹)" htmlFor="d_bmax"><input id="d_bmax" name="budget_max" defaultValue={lead.budgetMax ?? ""} inputMode="numeric" className={inputClass} /></Field>
                  <Field label="Budget in words" htmlFor="d_btxt"><input id="d_btxt" name="budget_text" defaultValue={lead.budgetText ?? ""} placeholder="e.g. 3–4 Cr" className={inputClass} /></Field>
                  <Field label="Size" htmlFor="d_area"><input id="d_area" name="area_text" defaultValue={lead.areaText ?? ""} className={inputClass} /></Field>
                  <Field label="Timeline" htmlFor="d_tl">
                    <select id="d_tl" name="timeline" defaultValue={lead.timeline ?? ""} className={inputClass}>
                      <option value="">—</option>
                      {TIMELINES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Company" htmlFor="d_co"><input id="d_co" name="company" defaultValue={lead.company ?? ""} className={inputClass} /></Field>
                  <Field label="Requirement notes" htmlFor="d_req" className="md:col-span-2">
                    <textarea id="d_req" name="requirements" rows={3} defaultValue={lead.requirements ?? ""} className={inputClass} />
                  </Field>
                  <div className="md:col-span-2"><SubmitButton>Save details</SubmitButton></div>
                </form>
              </details>
            </Card>
          )}

          {(wants || shortlist.length > 0) && (
            <Card
              title="Shortlist"
              action={
                shareLink ? (
                  <a href={shareLink} target="_blank" rel="noopener noreferrer" className={adminButton("secondary", "sm")}>
                    Send shortlist on WhatsApp
                  </a>
                ) : undefined
              }
            >
              <div id="shortlist" className="scroll-mt-24" />
              {shortlist.length ? (
                <ul className="divide-y divide-[#f0ece4]">
                  {shortlist.map((l) => (
                    <li key={l.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <Link href={`/admin/properties/${l.id}/`} className="font-medium text-forest hover:underline">{l.code} — {l.title}</Link>
                        <p className="text-xs text-muted">{l.localityName} · {priceOf(l)}{l.publishStatus !== "published" ? " · not on website" : ""}</p>
                      </div>
                      {canEdit && (
                        <div className="flex items-center gap-2">
                          <form action={shortlistAction} className="flex items-center gap-2">
                            <input type="hidden" name="lead_id" value={lead.id} />
                            <input type="hidden" name="property_id" value={l.id} />
                            <input type="hidden" name="op" value="status" />
                            <select name="status" defaultValue={l.shortlistStatus} aria-label={`Status for ${l.code}`} className={`${inputClass} !w-auto !py-1.5 text-sm`}>
                              {SHORTLIST_STATUSES.map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
                            </select>
                            <SubmitButton size="sm" variant="secondary">Save</SubmitButton>
                          </form>
                          <form action={shortlistAction}>
                            <input type="hidden" name="lead_id" value={lead.id} />
                            <input type="hidden" name="property_id" value={l.id} />
                            <input type="hidden" name="op" value="remove" />
                            <SubmitButton size="sm" variant="ghost" aria-label={`Remove ${l.code}`}>Remove</SubmitButton>
                          </form>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">Nothing shortlisted yet. Add matching listings below, then send them on WhatsApp in one message.</p>
              )}
              {shareable.length < shortlist.filter((l) => l.shortlistStatus !== "not_interested").length && (
                <p className="mt-3 text-xs text-muted">Listings not on the website go in the message as “details on request” — no link and no address.</p>
              )}

              {wants && (
                <div className="mt-6 border-t border-[#f0ece4] pt-5">
                  <p className="text-sm font-medium text-charcoal">Matching listings</p>
                  {matches.length ? (
                    <ul className="mt-3 space-y-2">
                      {matches.map((m) => (
                        <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f0ece4] p-3">
                          <div className="min-w-0">
                            <Link href={`/admin/properties/${m.id}/`} className="text-sm font-medium text-forest hover:underline">{m.code} — {m.title}</Link>
                            <p className="text-xs text-muted">{m.localityName} · {priceOf(m)}{m.why?.length ? ` · ${m.why.join(", ")}` : ""}</p>
                          </div>
                          {canEdit && (
                            <form action={shortlistAction}>
                              <input type="hidden" name="lead_id" value={lead.id} />
                              <input type="hidden" name="property_id" value={m.id} />
                              <input type="hidden" name="op" value="add" />
                              <SubmitButton size="sm" variant="secondary">Add to shortlist</SubmitButton>
                            </form>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-muted">
                      {shortlist.length ? "No other available listing matches this brief." : "No available listing matches this brief yet."} Add one under Listings, or pick any listing below.
                    </p>
                  )}
                  {canEdit && picker.length > 0 && (
                    <form action={shortlistAction} className="mt-4 flex flex-wrap items-center gap-2">
                      <input type="hidden" name="lead_id" value={lead.id} />
                      <input type="hidden" name="op" value="add" />
                      <select name="property_id" aria-label="Add any listing" className={`${inputClass} !w-auto min-w-[16rem] text-sm`} defaultValue="">
                        <option value="" disabled>Add any listing…</option>
                        {picker.filter((pk) => !shortlist.some((s) => s.id === pk.id)).map((pk) => (
                          <option key={pk.id} value={pk.id}>{pk.code} — {pk.title} ({pk.localityName})</option>
                        ))}
                      </select>
                      <SubmitButton size="sm" variant="secondary">Add</SubmitButton>
                    </form>
                  )}
                </div>
              )}
            </Card>
          )}

          <Card title="Site visits">
            <div id="visits" className="scroll-mt-24" />
            {visits.length ? (
              <ul className="space-y-3">
                {visits.map((v) => (
                  <li key={v.id} className="rounded-xl border border-[#f0ece4] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-charcoal">
                        {v.scheduledLocal} IST · {v.property ? `${v.property.code} — ${v.property.title}` : v.propertyText || "Property to confirm"}
                      </p>
                      <Badge tone={v.status === "completed" ? "green" : v.status === "scheduled" ? "neutral" : "red"}>{labelOf(VISIT_STATUSES, v.status)}</Badge>
                    </div>
                    {v.feedback && <p className="mt-1 whitespace-pre-line text-xs text-muted">{v.feedback}</p>}
                    {canEdit && v.status === "scheduled" && (
                      <form action={visitStatusAction} className="mt-3 flex flex-wrap items-center gap-2">
                        <input type="hidden" name="visit_id" value={v.id} />
                        <input type="hidden" name="back" value={`/admin/leads/${lead.id}/#visits`} />
                        <input name="feedback" placeholder="How did it go?" aria-label="Visit feedback" className={`${inputClass} !w-auto min-w-[14rem] flex-1 !py-1.5 text-sm`} />
                        <select name="status" defaultValue="completed" aria-label="Visit outcome" className={`${inputClass} !w-auto !py-1.5 text-sm`}>
                          {VISIT_STATUSES.filter((st) => st.value !== "scheduled").map((st) => <option key={st.value} value={st.value}>{st.label}</option>)}
                        </select>
                        <SubmitButton size="sm" variant="secondary">Update</SubmitButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No visits yet.</p>
            )}
            {canEdit && (
              <form action={scheduleVisitAction} className="mt-5 grid gap-3 border-t border-[#f0ece4] pt-5 md:grid-cols-2">
                <input type="hidden" name="lead_id" value={lead.id} />
                <Field label="Date and time (IST)" htmlFor="v_when"><input id="v_when" name="scheduled_at" type="datetime-local" required className={inputClass} /></Field>
                <Field label="Property" htmlFor="v_prop">
                  <select id="v_prop" name="property_id" defaultValue={shortlist[0]?.id ?? ""} className={inputClass}>
                    <option value="">Other / to confirm</option>
                    {[...shortlist, ...picker.filter((pk) => !shortlist.some((s) => s.id === pk.id))].map((pk) => (
                      <option key={pk.id} value={pk.id}>{pk.code} — {pk.title}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Or describe the property" htmlFor="v_text"><input id="v_text" name="property_text" placeholder="e.g. owner's floor via a broker" className={inputClass} /></Field>
                <Field label="Note" htmlFor="v_note"><input id="v_note" name="note" placeholder="Meeting point, who's going…" className={inputClass} /></Field>
                <div className="md:col-span-2"><SubmitButton>Schedule visit</SubmitButton></div>
              </form>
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
                <Field label={`Next ${followNoun} (IST)`} htmlFor="next_follow_up_at" hint="Leave empty to clear.">
                  <input id="next_follow_up_at" name="next_follow_up_at" type="datetime-local" defaultValue={lead.nextFollowUpLocal} className={inputClass} />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Log" htmlFor="activity_type">
                    <select id="activity_type" name="activity_type" defaultValue="note" className={inputClass}>
                      {ACTIVITY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </Field>
                  <Field label="Call outcome" htmlFor="outcome">
                    <select id="outcome" name="outcome" defaultValue="" className={inputClass}>
                      <option value="">—</option>
                      {CALL_OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </Field>
                </div>
                <Field label="Note" htmlFor="note">
                  <textarea id="note" name="note" rows={4} className={inputClass} placeholder="Call summary, preferences, next steps…" />
                </Field>
                <details className="rounded-xl border border-[#f0ece4] p-3" open={lead.status === "closed_won" || lead.status === "closed_lost"}>
                  <summary className="cursor-pointer text-sm font-medium text-charcoal">Closing the lead</summary>
                  <div className="mt-3 space-y-3">
                    <p className="text-xs text-muted">Used when the status is “Closed — won” or “Closed — lost”.</p>
                    <Field label="Deal value (₹)" htmlFor="deal_value"><input id="deal_value" name="deal_value" defaultValue={lead.dealValue ?? ""} inputMode="numeric" className={inputClass} /></Field>
                    <Field label="Our commission (₹)" htmlFor="commission_value"><input id="commission_value" name="commission_value" defaultValue={lead.commissionValue ?? ""} inputMode="numeric" className={inputClass} /></Field>
                    <Field label="Lost reason" htmlFor="lost_reason">
                      <select id="lost_reason" name="lost_reason" defaultValue={lead.lostReason ?? ""} className={inputClass}>
                        <option value="">—</option>
                        {LOST_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                      </select>
                    </Field>
                  </div>
                </details>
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
