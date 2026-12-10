import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { query, queryOne } from "@/lib/db";
import { audit } from "@/lib/admin/audit";
import { isUuid } from "@/lib/admin/properties";
import { normalisePhone } from "@/lib/phone";
import { EmptyState, Field, Notice, PageHeader, adminButton, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";

export const metadata: Metadata = { title: "Owners & brokers" };
type SP = Promise<Record<string, string | string[] | undefined>>;

const TYPES = ["owner", "broker", "other"];

function readContact(fd: FormData) {
  const phoneRaw = String(fd.get("phone") ?? "").trim().slice(0, 30);
  return {
    name: String(fd.get("name") ?? "").trim().slice(0, 120),
    phone: phoneRaw ? (normalisePhone(phoneRaw) ?? phoneRaw) : null,
    email: String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 120) || null,
    type: TYPES.includes(String(fd.get("contact_type"))) ? String(fd.get("contact_type")) : "owner",
    pref: String(fd.get("communication_preference") ?? "").trim().slice(0, 60) || null,
    notes: String(fd.get("notes") ?? "").trim().slice(0, 2000) || null,
  };
}

async function saveContactAction(fd: FormData) {
  "use server";
  const user = await requireUser("contacts:edit");
  const id = String(fd.get("id") ?? "");
  const c = readContact(fd);
  if (c.name.length < 2) redirect("/admin/contacts/?error=1");
  if (isUuid(id)) {
    await query(
      `update contacts set name = $2, phone = $3, email = $4, contact_type = $5, communication_preference = $6, notes = $7, updated_at = now() where id = $1`,
      [id, c.name, c.phone, c.email, c.type, c.pref, c.notes],
    );
    await audit(user.id, "contact.update", "contact", id);
  } else {
    const row = await queryOne<{ id: string }>(
      `insert into contacts (name, phone, email, contact_type, communication_preference, notes, created_by) values ($1, $2, $3, $4, $5, $6, $7) returning id`,
      [c.name, c.phone, c.email, c.type, c.pref, c.notes, user.id],
    );
    await audit(user.id, "contact.create", "contact", row?.id ?? null);
  }
  revalidatePath("/admin/contacts/");
  redirect("/admin/contacts/?saved=1");
}

async function deleteContactAction(fd: FormData) {
  "use server";
  const user = await requireUser("contacts:edit");
  const id = String(fd.get("id") ?? "");
  if (isUuid(id)) {
    await query("delete from contacts where id = $1", [id]);
    await audit(user.id, "contact.delete", "contact", id);
  }
  redirect("/admin/contacts/?deleted=1");
}

function ContactFields({ c }: { c?: { id: string; name: string; phone: string | null; email: string | null; contact_type: string; communication_preference: string | null; notes: string | null } }) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Field label="Name *" htmlFor={`name-${c?.id ?? "new"}`}>
        <input id={`name-${c?.id ?? "new"}`} name="name" defaultValue={c?.name} required minLength={2} className={inputClass} />
      </Field>
      <Field label="Phone" htmlFor={`phone-${c?.id ?? "new"}`}>
        <input id={`phone-${c?.id ?? "new"}`} name="phone" defaultValue={c?.phone ?? ""} className={inputClass} />
      </Field>
      <Field label="Email" htmlFor={`email-${c?.id ?? "new"}`}>
        <input id={`email-${c?.id ?? "new"}`} name="email" type="email" defaultValue={c?.email ?? ""} className={inputClass} />
      </Field>
      <Field label="Type" htmlFor={`type-${c?.id ?? "new"}`}>
        <select id={`type-${c?.id ?? "new"}`} name="contact_type" defaultValue={c?.contact_type ?? "owner"} className={inputClass}>
          <option value="owner">Owner</option>
          <option value="broker">Broker</option>
          <option value="other">Other</option>
        </select>
      </Field>
      <Field label="Prefers" htmlFor={`pref-${c?.id ?? "new"}`}>
        <input id={`pref-${c?.id ?? "new"}`} name="communication_preference" defaultValue={c?.communication_preference ?? ""} placeholder="e.g. WhatsApp after 6 pm" className={inputClass} />
      </Field>
      <Field label="Notes" htmlFor={`notes-${c?.id ?? "new"}`}>
        <input id={`notes-${c?.id ?? "new"}`} name="notes" defaultValue={c?.notes ?? ""} className={inputClass} />
      </Field>
    </div>
  );
}

export default async function ContactsPage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser("contacts:view");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const like = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  const rows = await query<{ id: string; name: string; phone: string | null; email: string | null; contact_type: string; communication_preference: string | null; notes: string | null; listings: string }>(
    `select c.*, (select count(*) from property_sources s where s.contact_id = c.id)::text as listings from contacts c
      ${q ? "where c.name ilike $1 or c.phone ilike $1 or c.email ilike $1" : ""} order by c.updated_at desc limit 200`,
    q ? [like] : [],
  );
  const canEdit = can(user.role, "contacts:edit");

  return (
    <>
      {sp.saved === "1" && <Notice>Contact saved.</Notice>}
      {sp.deleted === "1" && <Notice>Contact deleted.</Notice>}
      {sp.error === "1" && <Notice tone="red">Enter a name for the contact.</Notice>}
      <PageHeader title="Owners & brokers" description="Private contact book for the people behind each listing. Never shown on the website." />

      {canEdit && (
        <details className="mb-6 rounded-2xl border border-[#ebe6dc] bg-white p-5">
          <summary className="cursor-pointer text-sm font-semibold text-forest">+ Add a contact</summary>
          <form action={saveContactAction} className="mt-4 space-y-4">
            <ContactFields />
            <SubmitButton>Save contact</SubmitButton>
          </form>
        </details>
      )}

      <form method="get" className="mb-5 flex gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Search name, phone or email" aria-label="Search contacts" className={`${inputClass} max-w-md`} />
        <button className={adminButton("secondary")}>Search</button>
      </form>

      {rows.length === 0 ? (
        <EmptyState title={q ? "No matches" : "No contacts yet"} body="Add owners and brokers here, or link them from a listing's page." />
      ) : (
        <ul className="space-y-3">
          {rows.map((c) => (
            <li key={c.id} className="rounded-2xl border border-[#ebe6dc] bg-white">
              <details>
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <span>
                    <span className="font-medium text-charcoal">{c.name}</span> <span className="text-xs capitalize text-muted">· {c.contact_type}</span>
                    <span className="block text-sm text-muted">{[c.phone, c.email].filter(Boolean).join(" · ") || "No contact details"}</span>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-muted">
                    {c.phone && (
                      <a href={`tel:${c.phone}`} className="text-forest hover:underline">
                        Call
                      </a>
                    )}
                    {Number(c.listings)} listing{c.listings === "1" ? "" : "s"}
                    {canEdit && <span className="text-forest">Edit ▾</span>}
                  </span>
                </summary>
                {canEdit && (
                  <div className="border-t border-[#f0ece4] px-5 py-4">
                    <form action={saveContactAction} className="space-y-4">
                      <ContactFields c={c} />
                      <div className="flex gap-2">
                        <SubmitButton size="sm">Save</SubmitButton>
                      </div>
                    </form>
                    <form action={deleteContactAction} className="mt-3">
                      <input type="hidden" name="id" value={c.id} />
                      <SubmitButton size="sm" variant="danger" confirm="Delete this contact? It will be unlinked from its listings." pendingLabel="Deleting…">
                        Delete
                      </SubmitButton>
                    </form>
                  </div>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 text-xs text-muted">
        Showing up to 200 contacts. Link contacts to a listing from its <Link href="/admin/properties/" className="underline">listing page</Link>.
      </p>
    </>
  );
}
