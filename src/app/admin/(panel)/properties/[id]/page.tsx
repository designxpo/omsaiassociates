import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { getAdminProperty, propertyMedia, propertySources } from "@/lib/admin/properties";
import { auditFor } from "@/lib/admin/audit";
import { query } from "@/lib/db";
import { storageMode } from "@/lib/storage";
import { formatDate, timeAgo } from "@/lib/format";
import { AvailabilityBadge, Badge, Card, Field, Notice, PageHeader, PublishBadge, adminButton, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { PropertyForm } from "@/components/admin/PropertyForm";
import { MediaManager } from "@/components/admin/MediaManager";
import { propertyFormProps } from "../shared";
import { addSourceAction, archivePropertyAction, deletePropertyAction, duplicatePropertyAction, markVerifiedAction, removeSourceAction } from "../actions";

export const metadata: Metadata = { title: "Edit listing" };
type Params = Promise<{ id: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

const NOTICES: Record<string, string> = {
  saved: "Listing saved.",
  verified: "Marked as verified today.",
  duplicated: "Copy created as a draft. Update the details and add photos.",
  archived: "Listing archived and removed from the website.",
  media: "Photos updated.",
  source: "Owner / broker linked.",
};

export default async function EditPropertyPage({ params, searchParams }: { params: Params; searchParams: SP }) {
  const user = await requireUser("properties:view");
  const { id } = await params;
  const sp = await searchParams;
  const p = await getAdminProperty(id, user);
  if (!p) notFound();
  const canEdit = can(user.role, "properties:edit");
  const canPrivate = can(user.role, "properties:private_fields");
  const seeContacts = canPrivate && can(user.role, "contacts:view");
  const [media, sources, history, contacts] = await Promise.all([
    propertyMedia(p.id),
    seeContacts ? propertySources(p.id) : Promise.resolve([]),
    auditFor("property", p.id, 15),
    seeContacts ? query<{ id: string; name: string; contact_type: string }>("select id, name, contact_type from contacts order by name limit 500") : Promise.resolve([]),
  ]);
  const live = p.publishStatus === "published";
  const notice = Object.keys(NOTICES).find((k) => sp[k] === "1");

  return (
    <>
      {notice && <Notice>{NOTICES[notice]}</Notice>}
      {sp.source_error === "1" && <Notice tone="red">Choose an existing contact or enter a name for a new one.</Notice>}
      {sp.media_error === "private" && (
        <Notice tone="red">Image descriptions are public — remove names, phone numbers and house or plot numbers. Nothing was changed.</Notice>
      )}
      <PageHeader
        eyebrow={
          <Link href="/admin/properties/" className="hover:underline">
            ← All listings
          </Link>
        }
        title={p.title}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span>{p.code}</span>
            <PublishBadge status={p.publishStatus} />
            <AvailabilityBadge status={p.availability} />
            {p.isFeatured && <Badge tone="gold">Featured</Badge>}
            <span className="text-muted">
              · Verified {p.lastVerifiedAt ? `${timeAgo(p.lastVerifiedAt)}${p.lastVerifiedBy ? ` by ${p.lastVerifiedBy}` : ""}` : "never"}
            </span>
          </span>
        }
        actions={
          <>
            {live && (
              <a href={`/property/${p.slug}/`} target="_blank" rel="noopener noreferrer" className={adminButton("secondary")}>
                View on website ↗
              </a>
            )}
            {canEdit && (
              <form action={markVerifiedAction}>
                <input type="hidden" name="id" value={p.id} />
                <SubmitButton variant="secondary" pendingLabel="Saving…">
                  Mark verified today
                </SubmitButton>
              </form>
            )}
            {canEdit && (
              <form action={duplicatePropertyAction}>
                <input type="hidden" name="id" value={p.id} />
                <SubmitButton variant="ghost" pendingLabel="Copying…">
                  Duplicate
                </SubmitButton>
              </form>
            )}
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          {canEdit ? (
            <>
              <MediaManager propertyId={p.id} items={media} coverUrl={p.coverImageUrl} storageReady={storageMode() !== "none"} />
              <PropertyForm values={p} canPublish={can(user.role, "properties:publish")} canPrivate={canPrivate} {...propertyFormProps()} />
            </>
          ) : (
            <Card title="Read only">
              <p className="text-sm text-muted">You can view this listing but not edit it.</p>
            </Card>
          )}
        </div>

        <aside className="space-y-6">
          {seeContacts && (
            <Card title="Owners & brokers" className="scroll-mt-24" action={<span className="text-xs text-muted">Private</span>}>
              <div id="sources" className="scroll-mt-24" />
              {sources.length ? (
                <ul className="space-y-3">
                  {sources.map((s) => (
                    <li key={s.id} className="rounded-xl border border-[#f0ece4] p-3 text-sm">
                      <div className="flex items-start justify-between gap-2">
                        <span>
                          <span className="font-medium">{s.name}</span> <span className="text-xs capitalize text-muted">({s.sourceType})</span>
                          <span className="block text-xs text-muted">{[s.phone, s.email].filter(Boolean).join(" · ")}</span>
                        </span>
                        {s.permissionToMarket ? <Badge tone="green">Can market</Badge> : <Badge tone="amber">No permission</Badge>}
                      </div>
                      {s.commissionTerms && <p className="mt-1.5 text-xs text-charcoal/80">Terms: {s.commissionTerms}</p>}
                      {s.notes && <p className="mt-1 text-xs text-muted">{s.notes}</p>}
                      <form action={removeSourceAction} className="mt-2">
                        <input type="hidden" name="property_id" value={p.id} />
                        <input type="hidden" name="source_id" value={s.id} />
                        <SubmitButton size="sm" variant="ghost" confirm="Remove this contact from the listing?" pendingLabel="Removing…">
                          Remove
                        </SubmitButton>
                      </form>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">No owner or broker linked yet.</p>
              )}
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-medium text-forest">+ Link an owner or broker</summary>
                <form action={addSourceAction} className="mt-3 space-y-3">
                  <input type="hidden" name="property_id" value={p.id} />
                  <Field label="Existing contact" htmlFor="contact_id">
                    <select id="contact_id" name="contact_id" className={inputClass} defaultValue="">
                      <option value="">— or add a new one below —</option>
                      {contacts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.contact_type})
                        </option>
                      ))}
                    </select>
                  </Field>
                  {can(user.role, "contacts:edit") && (
                    <div className="grid gap-2 rounded-xl bg-[#f7f5f0] p-3">
                      <input name="new_name" placeholder="New contact name" className={inputClass} aria-label="New contact name" />
                      <input name="new_phone" placeholder="Phone" className={inputClass} aria-label="New contact phone" />
                      <input name="new_email" placeholder="Email" className={inputClass} aria-label="New contact email" />
                    </div>
                  )}
                  <Field label="Role" htmlFor="source_type">
                    <select id="source_type" name="source_type" className={inputClass} defaultValue="owner">
                      <option value="owner">Owner</option>
                      <option value="broker">Broker</option>
                      <option value="other">Other</option>
                    </select>
                  </Field>
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="permission" className="h-4 w-4 accent-[#153B2F]" /> Permission to market confirmed
                  </label>
                  <Field label="Commission / terms (private)" htmlFor="commission">
                    <input id="commission" name="commission" className={inputClass} />
                  </Field>
                  <Field label="Notes" htmlFor="src_notes">
                    <textarea id="src_notes" name="notes" rows={2} className={inputClass} />
                  </Field>
                  <SubmitButton size="sm">Link contact</SubmitButton>
                </form>
              </details>
            </Card>
          )}

          <Card title="History">
            {history.length ? (
              <ul className="space-y-2.5 text-sm">
                {history.map((h) => (
                  <li key={h.id}>
                    <span className="text-charcoal">{h.action.replace("property.", "").replace(/_/g, " ")}</span>
                    <span className="block text-xs text-muted">
                      {h.actorName ?? "System"} · {formatDate(h.createdAt, true)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No changes recorded yet.</p>
            )}
            <p className="mt-4 text-xs text-muted">
              Created {formatDate(p.createdAt)}
              {p.publishedAt ? ` · first published ${formatDate(p.publishedAt)}` : ""}
            </p>
          </Card>

          {(can(user.role, "properties:publish") || can(user.role, "properties:delete")) && (
            <Card title="Remove listing">
              <div className="flex flex-wrap gap-2">
                {can(user.role, "properties:publish") && p.publishStatus !== "archived" && (
                  <form action={archivePropertyAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <SubmitButton variant="secondary" size="sm" confirm="Archive this listing? It will be removed from the website." pendingLabel="Archiving…">
                      Archive
                    </SubmitButton>
                  </form>
                )}
                {can(user.role, "properties:delete") && (
                  <form action={deletePropertyAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <SubmitButton variant="danger" size="sm" confirm={`Delete ${p.code} and its photos permanently?`} pendingLabel="Deleting…">
                      Delete permanently
                    </SubmitButton>
                  </form>
                )}
              </div>
              <p className="mt-2 text-xs text-muted">Archiving keeps the record; sold or let listings can also just change availability.</p>
            </Card>
          )}
        </aside>
      </div>
    </>
  );
}
