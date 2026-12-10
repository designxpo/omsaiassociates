"use server";

import { redirect } from "next/navigation";
import { findPrivateDetail } from "@/lib/properties/privacy";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { query, queryOne, transaction } from "@/lib/db";
import { audit } from "@/lib/admin/audit";
import { isUuid, propertyInputFromForm, propertyInputSchema, saveProperty } from "@/lib/admin/properties";
import { deleteImage } from "@/lib/storage";
import { parseCsvObjects } from "@/lib/csv";
import { AREA_UNITS, AVAILABILITY, FURNISHING, PROPERTY_TYPE_VALUES, TRANSACTION_TYPES } from "@/lib/constants";
import { getLocality } from "@/content/localities";
import { slugify } from "@/lib/format";

export interface PropertyFormState {
  message?: string;
  fieldErrors?: Record<string, string>;
  /** What was submitted, so the form can be re-filled after an error (React resets forms after actions). */
  values?: Record<string, unknown>;
  nonce?: number;
}

function refreshPublic() {
  // Listings appear on many pages (home, search, areas, sitemap); refresh them all.
  revalidatePath("/", "layout");
}

export async function savePropertyAction(_prev: PropertyFormState, fd: FormData): Promise<PropertyFormState> {
  const user = await requireUser("properties:edit");
  const id = String(fd.get("id") ?? "");
  const raw = propertyInputFromForm(fd);
  const parsed = propertyInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { message: "Please check the highlighted fields.", fieldErrors, values: raw, nonce: Date.now() };
  }
  const result = await saveProperty(parsed.data, user, isUuid(id) ? id : null);
  if (!result.ok) return { message: result.message, fieldErrors: result.fieldErrors, values: raw, nonce: Date.now() };
  await audit(user.id, isUuid(id) ? "property.update" : "property.create", "property", result.id, {
    title: parsed.data.title,
    publishStatus: parsed.data.publishStatus,
    availability: parsed.data.availability,
    verified: parsed.data.markVerified || undefined,
  });
  refreshPublic();
  redirect(`/admin/properties/${result.id}/?saved=1`);
}

async function propertyOr404(id: string) {
  if (!isUuid(id)) redirect("/admin/properties/");
  const row = await queryOne<{ id: string; slug: string; title: string; publish_status: string }>("select id, slug, title, publish_status from properties where id = $1", [id]);
  if (!row) redirect("/admin/properties/");
  return row;
}

export async function markVerifiedAction(fd: FormData) {
  const user = await requireUser("properties:edit");
  const p = await propertyOr404(String(fd.get("id")));
  await query("update properties set last_verified_at = now(), last_verified_by = $2, updated_at = now() where id = $1", [p.id, user.id]);
  await audit(user.id, "property.verified", "property", p.id);
  refreshPublic();
  redirect(`/admin/properties/${p.id}/?verified=1`);
}

export async function duplicatePropertyAction(fd: FormData) {
  const user = await requireUser("properties:edit");
  const p = await propertyOr404(String(fd.get("id")));
  const newId = await transaction(async (q) => {
    const seq = await q.query<{ n: string }>("select nextval('property_code_seq')::text as n");
    const code = `OSA-P${seq[0].n}`;
    const slug = slugify(`${p.title} ${code}`);
    const rows = await q.query<{ id: string }>(
      `insert into properties (
         property_code, slug, title, transaction_type, property_type, locality_slug, sub_locality, address_private, public_address,
         price_amount, price_on_request, price_label, deposit_text, area_value, area_unit, bedrooms, bathrooms, floor_label, total_floors,
         furnishing, parking_count, facing, possession_text, description, features, availability_status, publish_status, is_featured,
         video_url, seo_title, seo_description, verification, internal_notes, created_by, updated_by
       )
       select $2, $3, title || ' (copy)', transaction_type, property_type, locality_slug, sub_locality, address_private, public_address,
         price_amount, price_on_request, price_label, deposit_text, area_value, area_unit, bedrooms, bathrooms, floor_label, total_floors,
         furnishing, parking_count, facing, possession_text, description, features, 'available', 'draft', false,
         video_url, null, null, '{}'::jsonb, internal_notes, $4, $4
       from properties where id = $1 returning id`,
      [p.id, code, slug, user.id],
    );
    return rows[0].id;
  });
  await audit(user.id, "property.duplicate", "property", newId, { from: p.id });
  redirect(`/admin/properties/${newId}/?duplicated=1`);
}

export async function archivePropertyAction(fd: FormData) {
  const user = await requireUser("properties:publish");
  const p = await propertyOr404(String(fd.get("id")));
  await query("update properties set publish_status = 'archived', is_featured = false, updated_at = now(), updated_by = $2 where id = $1", [p.id, user.id]);
  await audit(user.id, "property.archive", "property", p.id);
  refreshPublic();
  redirect(`/admin/properties/${p.id}/?archived=1`);
}

export async function deletePropertyAction(fd: FormData) {
  const user = await requireUser("properties:delete");
  const p = await propertyOr404(String(fd.get("id")));
  const media = await query<{ url: string }>("select url from property_media where property_id = $1", [p.id]);
  await query("delete from properties where id = $1", [p.id]);
  await Promise.all(media.map((m) => deleteImage(m.url)));
  await audit(user.id, "property.delete", "property", p.id, { title: p.title });
  refreshPublic();
  redirect("/admin/properties/?deleted=1");
}

/* ------------------------------------------------------------------ media */

export async function mediaAction(fd: FormData) {
  const user = await requireUser("properties:edit");
  const p = await propertyOr404(String(fd.get("property_id")));
  const mediaId = String(fd.get("media_id") ?? "");
  const op = String(fd.get("op") ?? "");
  if (!isUuid(mediaId)) redirect(`/admin/properties/${p.id}/#media`);
  const m = await queryOne<{ id: string; url: string; sort_order: number; media_type: string }>(
    "select id, url, sort_order, media_type from property_media where id = $1 and property_id = $2",
    [mediaId, p.id],
  );
  if (!m) redirect(`/admin/properties/${p.id}/#media`);

  if (op === "delete") {
    await query("delete from property_media where id = $1", [m.id]);
    await query(
      `update properties set cover_image_url = (select url from property_media where property_id = $1 and media_type = 'image' order by sort_order limit 1)
        where id = $1 and cover_image_url = $2`,
      [p.id, m.url],
    );
    await deleteImage(m.url);
    await audit(user.id, "property.media_delete", "property", p.id, { url: m.url });
  } else if (op === "cover" && m.media_type === "image") {
    await query("update properties set cover_image_url = $2, updated_at = now() where id = $1", [p.id, m.url]);
  } else if (op === "up" || op === "down") {
    await transaction(async (q) => {
      const all = await q.query<{ id: string }>("select id from property_media where property_id = $1 order by sort_order, created_at", [p.id]);
      const ids = all.map((r) => r.id);
      const i = ids.indexOf(m.id);
      const j = op === "up" ? i - 1 : i + 1;
      if (i < 0 || j < 0 || j >= ids.length) return;
      [ids[i], ids[j]] = [ids[j], ids[i]];
      for (let k = 0; k < ids.length; k++) await q.query("update property_media set sort_order = $2 where id = $1", [ids[k], k]);
    });
  } else if (op === "alt") {
    const alt = String(fd.get("alt") ?? "").trim().slice(0, 200) || null;
    // Image descriptions are public (alt text): keep owner names and door numbers out of them.
    if (findPrivateDetail(alt)) redirect(`/admin/properties/${p.id}/?media_error=private#media`);
    await query("update property_media set alt_text = $2 where id = $1", [m.id, alt]);
  }
  revalidatePath(`/property/${p.slug}/`);
  redirect(`/admin/properties/${p.id}/?media=1#media`);
}

/* ------------------------------------------------------------------ sources */

export async function addSourceAction(fd: FormData) {
  const user = await requireUser("properties:private_fields");
  if (!can(user.role, "contacts:view")) redirect("/admin/?denied=1");
  const p = await propertyOr404(String(fd.get("property_id")));
  let contactId = String(fd.get("contact_id") ?? "");
  const newName = String(fd.get("new_name") ?? "").trim().slice(0, 120);
  if (!isUuid(contactId)) {
    if (!newName || !can(user.role, "contacts:edit")) redirect(`/admin/properties/${p.id}/?source_error=1#sources`);
    const c = await queryOne<{ id: string }>(
      "insert into contacts (name, phone, email, contact_type, created_by) values ($1, $2, $3, $4, $5) returning id",
      [
        newName,
        String(fd.get("new_phone") ?? "").trim().slice(0, 30) || null,
        String(fd.get("new_email") ?? "").trim().slice(0, 120) || null,
        ["owner", "broker", "other"].includes(String(fd.get("source_type"))) ? String(fd.get("source_type")) : "owner",
        user.id,
      ],
    );
    contactId = c!.id;
  }
  const sourceType = ["owner", "broker", "other"].includes(String(fd.get("source_type"))) ? String(fd.get("source_type")) : "owner";
  await query(
    `insert into property_sources (property_id, contact_id, source_type, permission_to_market, commission_terms_private, notes)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (property_id, contact_id) do update set source_type = excluded.source_type, permission_to_market = excluded.permission_to_market,
       commission_terms_private = excluded.commission_terms_private, notes = excluded.notes, updated_at = now()`,
    [
      p.id,
      contactId,
      sourceType,
      fd.get("permission") === "on",
      String(fd.get("commission") ?? "").trim().slice(0, 500) || null,
      String(fd.get("notes") ?? "").trim().slice(0, 1000) || null,
    ],
  );
  await audit(user.id, "property.source_link", "property", p.id, { contactId });
  redirect(`/admin/properties/${p.id}/?source=1#sources`);
}

export async function removeSourceAction(fd: FormData) {
  const user = await requireUser("properties:private_fields");
  const p = await propertyOr404(String(fd.get("property_id")));
  const sourceId = String(fd.get("source_id") ?? "");
  if (isUuid(sourceId)) await query("delete from property_sources where id = $1 and property_id = $2", [sourceId, p.id]);
  await audit(user.id, "property.source_unlink", "property", p.id, { sourceId });
  redirect(`/admin/properties/${p.id}/#sources`);
}

/* ------------------------------------------------------------------ CSV import */

export interface ImportRow {
  line: number;
  title: string;
  errors: string[];
}
export interface ImportState {
  stage?: "preview" | "done";
  rows?: ImportRow[];
  created?: number;
  message?: string;
}

const yes = (v: string) => ["yes", "y", "true", "1"].includes(v.toLowerCase());

function validateRecord(r: Record<string, string>): string[] {
  const errors: string[] = [];
  if (!r.title || r.title.length < 8) errors.push("title must be at least 8 characters");
  if (!TRANSACTION_TYPES.some((t) => t.value === r.transaction_type)) errors.push("transaction_type must be sale, rent or lease");
  if (!(PROPERTY_TYPE_VALUES as readonly string[]).includes(r.property_type)) errors.push("unknown property_type");
  if (!getLocality(r.locality_slug)) errors.push("unknown locality_slug");
  for (const k of ["price_amount", "area_value", "bedrooms", "bathrooms", "parking_count"]) {
    if (r[k] && !Number.isFinite(Number(r[k].replace(/,/g, "")))) errors.push(`${k} must be a number`);
  }
  if (r.area_unit && !AREA_UNITS.some((u) => u.value === r.area_unit)) errors.push("unknown area_unit");
  if (r.furnishing && !FURNISHING.some((u) => u.value === r.furnishing)) errors.push("unknown furnishing");
  if (r.availability_status && !AVAILABILITY.some((u) => u.value === r.availability_status)) errors.push("unknown availability_status");
  return errors;
}

/** Two-step import: preview validates every row; import creates the valid rows as drafts (never published). */
export async function importPropertiesAction(_prev: ImportState, fd: FormData): Promise<ImportState> {
  const user = await requireUser("properties:import");
  const file = fd.get("file");
  const text = file instanceof File && file.size ? await file.text() : String(fd.get("csv") ?? "");
  if (!text.trim()) return { message: "Choose a CSV file first." };
  if (text.length > 2_000_000) return { message: "That file is too large (2 MB maximum)." };
  const { records } = parseCsvObjects(text);
  if (!records.length) return { message: "No rows found. Check the header row matches the template." };
  if (records.length > 500) return { message: "Import up to 500 rows at a time." };
  const rows: ImportRow[] = records.map((r, i) => ({ line: i + 2, title: r.title || "(no title)", errors: validateRecord(r) }));

  if (fd.get("mode") !== "import") return { stage: "preview", rows };

  let created = 0;
  for (const [i, r] of records.entries()) {
    if (rows[i].errors.length) continue;
    const n = (k: string) => (r[k] ? Number(r[k].replace(/,/g, "")) : null);
    await transaction(async (q) => {
      const seq = await q.query<{ n: string }>("select nextval('property_code_seq')::text as n");
      const code = `OSA-P${seq[0].n}`;
      await q.query(
        `insert into properties (property_code, slug, title, transaction_type, property_type, locality_slug, sub_locality, price_amount,
           price_on_request, price_label, area_value, area_unit, bedrooms, bathrooms, floor_label, furnishing, parking_count, facing,
           possession_text, description, features, availability_status, publish_status, created_by, updated_by)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21::jsonb, $22, 'draft', $23, $23)`,
        [
          code, slugify(`${r.title} ${code}`), r.title.slice(0, 140), r.transaction_type, r.property_type, r.locality_slug, r.sub_locality || null,
          n("price_amount"), yes(r.price_on_request ?? ""), r.price_label || null, n("area_value"), r.area_unit || null, n("bedrooms"), n("bathrooms"),
          r.floor_label || null, r.furnishing || null, n("parking_count"), r.facing || null, r.possession_text || null, (r.description ?? "").slice(0, 8000),
          JSON.stringify((r.features ?? "").split("|").map((x) => x.trim()).filter(Boolean).slice(0, 30)), r.availability_status || "available", user.id,
        ],
      );
    });
    created++;
  }
  await audit(user.id, "property.import", "property", null, { created, rows: records.length });
  revalidatePath("/admin/properties/");
  return { stage: "done", rows, created };
}
