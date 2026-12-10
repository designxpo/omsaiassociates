import "server-only";
import { z } from "zod";
import { query, queryOne, transaction, num, iso } from "@/lib/db";
import { can } from "@/lib/auth/permissions";
import type { AdminUser } from "@/lib/auth/session";
import { AREA_UNITS, AVAILABILITY, FURNISHING, PROPERTY_TYPE_VALUES, PUBLISH_STATUS, TRANSACTION_TYPES } from "@/lib/constants";
import { getLocality } from "@/content/localities";
import { slugify } from "@/lib/format";
import { privacyErrors } from "@/lib/properties/privacy";

type Raw = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? null : String(v));
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID_RE.test(v);

export const VERIFICATION_ITEMS = [
  { key: "availability", label: "Availability confirmed with the owner", required: true },
  { key: "permission", label: "Owner's permission to market this property", required: true },
  { key: "price", label: "Asking price / rent confirmed", required: false },
  { key: "area", label: "Area and configuration checked", required: false },
  { key: "documents", label: "Key documents seen (title, approvals)", required: false },
  { key: "photos", label: "Photos are of this property", required: false },
] as const;
export type VerificationKey = (typeof VERIFICATION_ITEMS)[number]["key"];

/* ------------------------------------------------------------------ list */

export interface PropertyFilters {
  q: string;
  publish: string;
  availability: string;
  type: string;
  transaction: string;
  stale: boolean;
  page: number;
}

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export function parsePropertyFilters(sp: Record<string, string | string[] | undefined>): PropertyFilters {
  const publish = one(sp.publish);
  const availability = one(sp.availability);
  const type = one(sp.type);
  const transaction = one(sp.transaction);
  return {
    q: one(sp.q).slice(0, 80),
    publish: PUBLISH_STATUS.some((x) => x.value === publish) ? publish : "",
    availability: AVAILABILITY.some((x) => x.value === availability) ? availability : "",
    type: (PROPERTY_TYPE_VALUES as readonly string[]).includes(type) ? type : "",
    transaction: TRANSACTION_TYPES.some((x) => x.value === transaction) ? transaction : "",
    stale: one(sp.stale) === "1",
    page: Math.max(1, Math.min(500, Number.parseInt(one(sp.page), 10) || 1)),
  };
}

export interface AdminPropertyRow {
  id: string;
  code: string;
  slug: string;
  title: string;
  transactionType: string;
  propertyType: string;
  localitySlug: string;
  priceAmount: number | null;
  priceOnRequest: boolean;
  priceLabel: string | null;
  publishStatus: string;
  availability: string;
  isFeatured: boolean;
  coverImageUrl: string | null;
  mediaCount: number;
  lastVerifiedAt: string | null;
  updatedAt: string;
}

export async function listAdminProperties(f: PropertyFilters, reverifyDays: number, pageSize = 25): Promise<{ rows: AdminPropertyRow[]; total: number }> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  if (f.q) {
    const like = `%${f.q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
    clauses.push(`(p.title ilike ${p(like)} or p.property_code ilike ${p(like)} or p.locality_slug ilike ${p(like)} or p.sub_locality ilike ${p(like)})`);
  }
  if (f.publish) clauses.push(`p.publish_status = ${p(f.publish)}`);
  if (f.availability) clauses.push(`p.availability_status = ${p(f.availability)}`);
  if (f.type) clauses.push(`p.property_type = ${p(f.type)}`);
  if (f.transaction) clauses.push(`p.transaction_type = ${p(f.transaction)}`);
  if (f.stale) {
    clauses.push(
      `p.publish_status = 'published' and p.availability_status = 'available' and (p.last_verified_at is null or p.last_verified_at < now() - make_interval(days => ${p(reverifyDays)}::int))`,
    );
  }
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  const total = await queryOne<{ n: string }>(`select count(*)::text as n from properties p ${where}`, params);
  const rows = await query<Raw>(
    `select p.*, (select count(*) from property_media m where m.property_id = p.id)::int as media_count
       from properties p ${where} order by p.updated_at desc limit ${pageSize} offset ${(f.page - 1) * pageSize}`,
    params,
  );
  return {
    total: Number(total?.n ?? 0),
    rows: rows.map((r) => ({
      id: String(r.id),
      code: String(r.property_code),
      slug: String(r.slug),
      title: String(r.title),
      transactionType: String(r.transaction_type),
      propertyType: String(r.property_type),
      localitySlug: String(r.locality_slug),
      priceAmount: num(r.price_amount),
      priceOnRequest: Boolean(r.price_on_request),
      priceLabel: s(r.price_label),
      publishStatus: String(r.publish_status),
      availability: String(r.availability_status),
      isFeatured: Boolean(r.is_featured),
      coverImageUrl: s(r.cover_image_url),
      mediaCount: Number(r.media_count ?? 0),
      lastVerifiedAt: iso(r.last_verified_at),
      updatedAt: iso(r.updated_at) ?? "",
    })),
  };
}

/** Published + available listings that have not been re-verified within `days`. */
export async function staleListings(days: number, limit = 8): Promise<{ id: string; code: string; title: string; lastVerifiedAt: string | null }[]> {
  const rows = await query<Raw>(
    `select id, property_code, title, last_verified_at from properties
      where publish_status = 'published' and availability_status = 'available'
        and (last_verified_at is null or last_verified_at < now() - make_interval(days => $1::int))
      order by last_verified_at asc nulls first limit $2`,
    [days, limit],
  );
  return rows.map((r) => ({ id: String(r.id), code: String(r.property_code), title: String(r.title), lastVerifiedAt: iso(r.last_verified_at) }));
}

export async function listingCounts(): Promise<Record<string, number>> {
  const rows = await query<{ k: string; n: string }>(
    `select publish_status as k, count(*)::text as n from properties group by 1
     union all select 'live', count(*)::text from properties where publish_status = 'published' and availability_status = 'available'`,
  );
  return Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
}

/* ------------------------------------------------------------------ one */

export interface AdminProperty {
  id: string;
  code: string;
  slug: string;
  title: string;
  transactionType: string;
  propertyType: string;
  localitySlug: string;
  subLocality: string;
  publicAddress: string;
  addressPrivate: string;
  priceAmount: string;
  priceOnRequest: boolean;
  priceLabel: string;
  depositText: string;
  areaValue: string;
  areaUnit: string;
  bedrooms: string;
  bathrooms: string;
  floorLabel: string;
  totalFloors: string;
  furnishing: string;
  parkingCount: string;
  facing: string;
  possessionText: string;
  description: string;
  features: string[];
  availability: string;
  publishStatus: string;
  isFeatured: boolean;
  coverImageUrl: string;
  videoUrl: string;
  seoTitle: string;
  seoDescription: string;
  verification: Partial<Record<VerificationKey, boolean>>;
  lastVerifiedAt: string | null;
  lastVerifiedBy: string | null;
  internalNotes: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export async function getAdminProperty(id: string, user: AdminUser): Promise<AdminProperty | null> {
  if (!isUuid(id)) return null;
  const r = await queryOne<Raw>(
    `select p.*, u.full_name as verified_by_name from properties p left join admin_users u on u.id = p.last_verified_by where p.id = $1`,
    [id],
  );
  if (!r) return null;
  const priv = can(user.role, "properties:private_fields");
  const features = Array.isArray(r.features) ? r.features : typeof r.features === "string" ? JSON.parse(r.features) : [];
  const verification = (typeof r.verification === "string" ? JSON.parse(r.verification) : r.verification) ?? {};
  return {
    id: String(r.id),
    code: String(r.property_code),
    slug: String(r.slug),
    title: String(r.title),
    transactionType: String(r.transaction_type),
    propertyType: String(r.property_type),
    localitySlug: String(r.locality_slug),
    subLocality: str(r.sub_locality),
    publicAddress: str(r.public_address),
    addressPrivate: priv ? str(r.address_private) : "",
    priceAmount: str(r.price_amount),
    priceOnRequest: Boolean(r.price_on_request),
    priceLabel: str(r.price_label),
    depositText: str(r.deposit_text),
    areaValue: r.area_value === null || r.area_value === undefined ? "" : String(Number(r.area_value)),
    areaUnit: str(r.area_unit),
    bedrooms: str(r.bedrooms),
    bathrooms: str(r.bathrooms),
    floorLabel: str(r.floor_label),
    totalFloors: str(r.total_floors),
    furnishing: str(r.furnishing),
    parkingCount: str(r.parking_count),
    facing: str(r.facing),
    possessionText: str(r.possession_text),
    description: str(r.description),
    features: (features as unknown[]).map(String),
    availability: String(r.availability_status),
    publishStatus: String(r.publish_status),
    isFeatured: Boolean(r.is_featured),
    coverImageUrl: str(r.cover_image_url),
    videoUrl: str(r.video_url),
    seoTitle: str(r.seo_title),
    seoDescription: str(r.seo_description),
    verification: verification as AdminProperty["verification"],
    lastVerifiedAt: iso(r.last_verified_at),
    lastVerifiedBy: s(r.verified_by_name),
    internalNotes: priv ? str(r.internal_notes) : "",
    publishedAt: iso(r.published_at),
    createdAt: iso(r.created_at) ?? "",
    updatedAt: iso(r.updated_at) ?? "",
  };
}

/* ------------------------------------------------------------------ save */

const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max} characters.`)
    .transform((v) => v || null);
const optInt = (min: number, max: number) =>
  z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (!v) return null;
      const n = Number(v);
      if (!Number.isInteger(n) || n < min || n > max) {
        ctx.addIssue({ code: "custom", message: `Enter a whole number between ${min} and ${max}.` });
        return z.NEVER;
      }
      return n;
    });

export const propertyInputSchema = z.object({
  title: z.string().trim().min(8, "Give the listing a descriptive title (at least 8 characters).").max(140),
  transactionType: z.enum(TRANSACTION_TYPES.map((t) => t.value) as [string, ...string[]], { error: "Choose sale, rent or lease." }),
  propertyType: z.enum(PROPERTY_TYPE_VALUES, { error: "Choose a property type." }),
  localitySlug: z
    .string()
    .trim()
    .refine((v) => Boolean(getLocality(v)), "Choose a locality."),
  subLocality: optText(120),
  publicAddress: optText(200),
  addressPrivate: optText(300),
  priceAmount: z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (!v) return null;
      const n = Number(v.replace(/[,\s₹]/g, ""));
      if (!Number.isFinite(n) || n < 0 || n > 1e12) {
        ctx.addIssue({ code: "custom", message: "Enter the amount in rupees, digits only (e.g. 45000000)." });
        return z.NEVER;
      }
      return Math.round(n);
    }),
  priceOnRequest: z.boolean(),
  priceLabel: optText(80),
  depositText: optText(120),
  areaValue: z
    .string()
    .trim()
    .transform((v, ctx) => {
      if (!v) return null;
      const n = Number(v.replace(/,/g, ""));
      if (!Number.isFinite(n) || n <= 0 || n > 1e9) {
        ctx.addIssue({ code: "custom", message: "Enter a valid area." });
        return z.NEVER;
      }
      return n;
    }),
  areaUnit: z
    .string()
    .trim()
    .refine((v) => !v || AREA_UNITS.some((u) => u.value === v), "Choose a unit.")
    .transform((v) => v || null),
  bedrooms: optInt(0, 50),
  bathrooms: optInt(0, 50),
  floorLabel: optText(60),
  totalFloors: optInt(0, 200),
  furnishing: z
    .string()
    .trim()
    .refine((v) => !v || FURNISHING.some((u) => u.value === v), "Choose a furnishing option.")
    .transform((v) => v || null),
  parkingCount: optInt(0, 100),
  facing: optText(60),
  possessionText: optText(120),
  description: z.string().trim().max(8000),
  features: z
    .string()
    .max(4000)
    .transform((v) =>
      v
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean)
        .slice(0, 30)
        .map((x) => x.slice(0, 100)),
    ),
  availability: z.enum(AVAILABILITY.map((a) => a.value) as [string, ...string[]]),
  publishStatus: z.enum(PUBLISH_STATUS.map((a) => a.value) as [string, ...string[]]),
  isFeatured: z.boolean(),
  coverImageUrl: z
    .string()
    .trim()
    .max(600)
    .refine((v) => !v || /^https:\/\//.test(v) || v.startsWith("/media/"), "Use an https:// image URL or upload an image below.")
    .transform((v) => v || null),
  videoUrl: z
    .string()
    .trim()
    .max(600)
    .refine((v) => !v || /^https:\/\//.test(v), "Use an https:// link (e.g. YouTube).")
    .transform((v) => v || null),
  seoTitle: optText(70),
  seoDescription: optText(170),
  slug: z
    .string()
    .trim()
    .max(120)
    .transform((v) => slugify(v)),
  verification: z.record(z.string(), z.boolean()),
  markVerified: z.boolean(),
  internalNotes: optText(4000),
});

export type PropertyInput = z.infer<typeof propertyInputSchema>;

export function propertyInputFromForm(fd: FormData): Record<string, unknown> {
  const t = (k: string) => String(fd.get(k) ?? "");
  const verification: Record<string, boolean> = {};
  for (const item of VERIFICATION_ITEMS) verification[item.key] = fd.get(`verify_${item.key}`) === "on";
  return {
    title: t("title"),
    transactionType: t("transactionType"),
    propertyType: t("propertyType"),
    localitySlug: t("localitySlug"),
    subLocality: t("subLocality"),
    publicAddress: t("publicAddress"),
    addressPrivate: t("addressPrivate"),
    priceAmount: t("priceAmount"),
    priceOnRequest: fd.get("priceOnRequest") === "on",
    priceLabel: t("priceLabel"),
    depositText: t("depositText"),
    areaValue: t("areaValue"),
    areaUnit: t("areaUnit"),
    bedrooms: t("bedrooms"),
    bathrooms: t("bathrooms"),
    floorLabel: t("floorLabel"),
    totalFloors: t("totalFloors"),
    furnishing: t("furnishing"),
    parkingCount: t("parkingCount"),
    facing: t("facing"),
    possessionText: t("possessionText"),
    description: t("description"),
    features: t("features"),
    availability: t("availability") || "available",
    publishStatus: t("publishStatus") || "draft",
    isFeatured: fd.get("isFeatured") === "on",
    coverImageUrl: t("coverImageUrl"),
    videoUrl: t("videoUrl"),
    seoTitle: t("seoTitle"),
    seoDescription: t("seoDescription"),
    slug: t("slug"),
    verification,
    markVerified: fd.get("markVerified") === "on",
    internalNotes: t("internalNotes"),
  };
}

export type SaveResult = { ok: true; id: string; slug: string } | { ok: false; message: string; fieldErrors?: Record<string, string> };

async function uniqueSlug(base: string, excludeId: string | null, q: { query: typeof query }): Promise<string> {
  const root = base.slice(0, 110) || "property";
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const hit = await q.query<{ id: string }>("select id from properties where slug = $1 and ($2::uuid is null or id <> $2::uuid)", [candidate, excludeId]);
    if (!hit.length) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

/**
 * Create or update a listing. Enforces permissions server-side:
 *  - only publishers may publish, feature, or change the status of a published listing;
 *  - private fields are written only by users allowed to see them;
 *  - publishing requires the two required verification checks.
 */
export async function saveProperty(input: PropertyInput, user: AdminUser, id: string | null): Promise<SaveResult> {
  const existing = id ? await queryOne<Raw>("select * from properties where id = $1", [id]) : null;
  if (id && !existing) return { ok: false, message: "This listing no longer exists." };

  const canPublish = can(user.role, "properties:publish");
  const canPrivate = can(user.role, "properties:private_fields");
  const prevStatus = existing ? String(existing.publish_status) : "draft";

  let publishStatus = input.publishStatus;
  let isFeatured = input.isFeatured;
  if (!canPublish) {
    // Non-publishers keep a published listing as it is; otherwise they may only draft or submit for review.
    if (prevStatus === "published" || prevStatus === "on_hold" || prevStatus === "archived") publishStatus = prevStatus;
    else if (!["draft", "pending_review"].includes(publishStatus)) publishStatus = "pending_review";
    isFeatured = existing ? Boolean(existing.is_featured) : false;
  }

  const fieldErrors: Record<string, string> = {};
  if (publishStatus === "published") {
    for (const item of VERIFICATION_ITEMS) {
      if (item.required && !input.verification[item.key]) fieldErrors[`verify_${item.key}`] = "Required before publishing.";
    }
    if (!input.priceOnRequest && input.priceAmount === null && !input.priceLabel) {
      fieldErrors.priceAmount = "Add a price, a price label, or tick 'Price on request' before publishing.";
    }
    // Nothing on the public page may identify the owner or the exact address (see lib/properties/privacy).
    Object.assign(
      fieldErrors,
      privacyErrors({
        title: input.title,
        slug: input.slug,
        description: input.description,
        features: input.features,
        priceLabel: input.priceLabel,
        depositText: input.depositText,
        floorLabel: input.floorLabel,
        facing: input.facing,
        possessionText: input.possessionText,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
      }),
    );
  }
  if (Object.keys(fieldErrors).length) {
    return { ok: false, message: "A few things need attention before this listing can be published.", fieldErrors };
  }

  const verification = Object.fromEntries(Object.entries(input.verification).filter(([k]) => VERIFICATION_ITEMS.some((i) => i.key === k)));
  const addressPrivate = canPrivate ? input.addressPrivate : existing ? (s(existing.address_private) ?? null) : null;
  const internalNotes = canPrivate ? input.internalNotes : existing ? (s(existing.internal_notes) ?? null) : null;

  return transaction(async (q) => {
    let code = existing ? String(existing.property_code) : "";
    if (!existing) {
      const seq = await q.query<{ n: string }>("select nextval('property_code_seq')::text as n");
      code = `OSA-P${seq[0].n}`;
    }
    const wantedSlug = input.slug || slugify(`${input.title} ${code}`);
    const slug = existing && wantedSlug === String(existing.slug) ? wantedSlug : await uniqueSlug(wantedSlug, id, q);

    const values = [
      input.title, input.transactionType, input.propertyType, input.localitySlug, input.subLocality, input.publicAddress, addressPrivate,
      input.priceAmount, input.priceOnRequest, input.priceLabel, input.depositText, input.areaValue, input.areaUnit,
      input.bedrooms, input.bathrooms, input.floorLabel, input.totalFloors, input.furnishing, input.parkingCount, input.facing,
      input.possessionText, input.description, JSON.stringify(input.features), input.availability, publishStatus, isFeatured,
      input.coverImageUrl, input.videoUrl, input.seoTitle, input.seoDescription, JSON.stringify(verification), internalNotes,
      user.id, slug, input.markVerified,
    ];

    if (!existing) {
      const rows = await q.query<{ id: string }>(
        `insert into properties (
           title, transaction_type, property_type, locality_slug, sub_locality, public_address, address_private,
           price_amount, price_on_request, price_label, deposit_text, area_value, area_unit,
           bedrooms, bathrooms, floor_label, total_floors, furnishing, parking_count, facing,
           possession_text, description, features, availability_status, publish_status, is_featured,
           cover_image_url, video_url, seo_title, seo_description, verification, internal_notes,
           created_by, updated_by, slug, property_code, published_at, last_verified_at, last_verified_by
         ) values (
           $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
           $21, $22, $23::jsonb, $24, $25, $26, $27, $28, $29, $30, $31::jsonb, $32,
           $33, $33, $34, $36, case when $25 = 'published' then now() else null end,
           case when $35 then now() else null end, case when $35 then $33::uuid else null end
         ) returning id`,
        [...values, code],
      );
      return { ok: true as const, id: rows[0].id, slug };
    }

    await q.query(
      `update properties set
         title = $1, transaction_type = $2, property_type = $3, locality_slug = $4, sub_locality = $5, public_address = $6,
         address_private = $7, price_amount = $8, price_on_request = $9, price_label = $10, deposit_text = $11, area_value = $12,
         area_unit = $13, bedrooms = $14, bathrooms = $15, floor_label = $16, total_floors = $17, furnishing = $18,
         parking_count = $19, facing = $20, possession_text = $21, description = $22, features = $23::jsonb,
         availability_status = $24, publish_status = $25, is_featured = $26, cover_image_url = $27, video_url = $28,
         seo_title = $29, seo_description = $30, verification = $31::jsonb, internal_notes = $32, updated_by = $33,
         slug = $34, updated_at = now(),
         published_at = case when $25 = 'published' and published_at is null then now() else published_at end,
         last_verified_at = case when $35 then now() else last_verified_at end,
         last_verified_by = case when $35 then $33::uuid else last_verified_by end
       where id = $36`,
      [...values, id],
    );
    return { ok: true as const, id: id as string, slug };
  });
}

/* ------------------------------------------------------------------ media */

export interface MediaItem {
  id: string;
  type: "image" | "floor-plan";
  url: string;
  alt: string;
  sortOrder: number;
}

export async function propertyMedia(propertyId: string): Promise<MediaItem[]> {
  const rows = await query<Raw>("select * from property_media where property_id = $1 order by sort_order, created_at", [propertyId]);
  return rows.map((r) => ({
    id: String(r.id),
    type: String(r.media_type) as MediaItem["type"],
    url: String(r.url),
    alt: str(r.alt_text),
    sortOrder: Number(r.sort_order ?? 0),
  }));
}

/* ------------------------------------------------------------------ sources */

export interface SourceRow {
  id: string;
  contactId: string;
  name: string;
  phone: string | null;
  email: string | null;
  sourceType: string;
  permissionToMarket: boolean;
  commissionTerms: string | null;
  notes: string | null;
}

export async function propertySources(propertyId: string): Promise<SourceRow[]> {
  const rows = await query<Raw>(
    `select s.*, c.name, c.phone, c.email from property_sources s join contacts c on c.id = s.contact_id
      where s.property_id = $1 order by s.created_at`,
    [propertyId],
  );
  return rows.map((r) => ({
    id: String(r.id),
    contactId: String(r.contact_id),
    name: String(r.name),
    phone: s(r.phone),
    email: s(r.email),
    sourceType: String(r.source_type),
    permissionToMarket: Boolean(r.permission_to_market),
    commissionTerms: s(r.commission_terms_private),
    notes: s(r.notes),
  }));
}
