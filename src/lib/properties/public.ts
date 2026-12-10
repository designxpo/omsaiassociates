import "server-only";
import { query, queryOne, num, iso } from "@/lib/db";
import { COMMERCIAL_TYPES, intentToTransaction, parseBudget, PROPERTY_TYPE_VALUES } from "@/lib/constants";
import { getLocality, localitiesInRegion } from "@/content/localities";
import { getRegion } from "@/content/regions";

/** Columns safe to expose publicly. Never add address_private, internal_notes, verification or sources. */
const PUBLIC_COLUMNS = `
  p.id, p.property_code, p.slug, p.title, p.transaction_type, p.property_type, p.locality_slug, p.sub_locality,
  p.public_address, p.price_amount, p.price_on_request, p.price_label, p.deposit_text, p.area_value, p.area_unit,
  p.bedrooms, p.bathrooms, p.floor_label, p.total_floors, p.furnishing, p.parking_count, p.facing, p.possession_text,
  p.description, p.features, p.availability_status, p.is_featured, p.cover_image_url, p.video_url,
  p.seo_title, p.seo_description, p.published_at, p.updated_at, p.created_at`;

const PUBLIC_WHERE = `p.publish_status = 'published' and p.availability_status = 'available'`;

export interface PublicProperty {
  id: string;
  code: string;
  slug: string;
  title: string;
  transactionType: "sale" | "rent" | "lease";
  propertyType: string;
  localitySlug: string;
  localityName: string;
  subLocality: string | null;
  publicAddress: string | null;
  priceAmount: number | null;
  priceOnRequest: boolean;
  priceLabel: string | null;
  depositText: string | null;
  areaValue: number | null;
  areaUnit: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  floorLabel: string | null;
  totalFloors: number | null;
  furnishing: string | null;
  parkingCount: number | null;
  facing: string | null;
  possessionText: string | null;
  description: string;
  features: string[];
  isFeatured: boolean;
  coverImageUrl: string | null;
  videoUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
}

export interface PublicMedia {
  id: string;
  url: string;
  altText: string | null;
  mediaType: string;
}

type Row = Record<string, unknown>;

function mapProperty(r: Row): PublicProperty {
  const features = Array.isArray(r.features) ? (r.features as unknown[]).map(String) : [];
  return {
    id: String(r.id),
    code: String(r.property_code),
    slug: String(r.slug),
    title: String(r.title),
    transactionType: r.transaction_type as PublicProperty["transactionType"],
    propertyType: String(r.property_type),
    localitySlug: String(r.locality_slug),
    localityName: getLocality(String(r.locality_slug))?.name ?? String(r.locality_slug),
    subLocality: (r.sub_locality as string) || null,
    publicAddress: (r.public_address as string) || null,
    priceAmount: num(r.price_amount),
    priceOnRequest: Boolean(r.price_on_request),
    priceLabel: (r.price_label as string) || null,
    depositText: (r.deposit_text as string) || null,
    areaValue: num(r.area_value),
    areaUnit: (r.area_unit as string) || null,
    bedrooms: num(r.bedrooms),
    bathrooms: num(r.bathrooms),
    floorLabel: (r.floor_label as string) || null,
    totalFloors: num(r.total_floors),
    furnishing: (r.furnishing as string) || null,
    parkingCount: num(r.parking_count),
    facing: (r.facing as string) || null,
    possessionText: (r.possession_text as string) || null,
    description: String(r.description ?? ""),
    features,
    isFeatured: Boolean(r.is_featured),
    coverImageUrl: (r.cover_image_url as string) || null,
    videoUrl: (r.video_url as string) || null,
    seoTitle: (r.seo_title as string) || null,
    seoDescription: (r.seo_description as string) || null,
    publishedAt: iso(r.published_at),
    updatedAt: iso(r.updated_at),
  };
}

export interface SearchFilters {
  intent?: string;
  locality?: string; // locality slug or region slug
  type?: string; // property type or "commercial"
  budget?: string; // "min-max"
  bedrooms?: string;
  furnishing?: string;
  q?: string;
  sort?: string;
  page?: string;
}

export const PAGE_SIZE = 12;

export function cleanFilters(sp: Record<string, string | string[] | undefined>): SearchFilters {
  const pick = (k: string) => {
    const v = sp[k];
    const s = Array.isArray(v) ? v[0] : v;
    return s && s.length <= 120 ? s : undefined;
  };
  return {
    intent: pick("intent"),
    locality: pick("locality"),
    type: pick("type"),
    budget: pick("budget"),
    bedrooms: pick("bedrooms"),
    furnishing: pick("furnishing"),
    q: pick("q"),
    sort: pick("sort"),
    page: pick("page"),
  };
}

export async function searchProperties(f: SearchFilters, opts: { pageSize?: number } = {}): Promise<{ items: PublicProperty[]; total: number; page: number; pages: number }> {
  const where: string[] = [PUBLIC_WHERE];
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };

  const tx = intentToTransaction(f.intent);
  if (tx) where.push(`p.transaction_type = ${p(tx)}`);

  if (f.locality) {
    if (getRegion(f.locality)) {
      const slugs = localitiesInRegion(f.locality).map((l) => l.slug);
      if (slugs.length) where.push(`p.locality_slug in (${slugs.map((s) => p(s)).join(", ")})`);
    } else {
      where.push(`p.locality_slug = ${p(f.locality)}`);
    }
  }

  if (f.type === "commercial") {
    where.push(`p.property_type in (${COMMERCIAL_TYPES.map((t) => p(t)).join(", ")})`);
  } else if (f.type && (PROPERTY_TYPE_VALUES as readonly string[]).includes(f.type)) {
    where.push(`p.property_type = ${p(f.type)}`);
  }

  const { min, max } = parseBudget(f.budget);
  if (min !== null) where.push(`p.price_amount >= ${p(min)}`);
  if (max !== null) where.push(`p.price_amount <= ${p(max)}`);

  const beds = Number(f.bedrooms);
  if (Number.isInteger(beds) && beds > 0 && beds < 20) where.push(`p.bedrooms >= ${p(beds)}`);

  if (f.furnishing && ["unfurnished", "semi-furnished", "fully-furnished"].includes(f.furnishing)) {
    where.push(`p.furnishing = ${p(f.furnishing)}`);
  }

  if (f.q) {
    const term = `%${f.q.replace(/[%_\\]/g, (m) => `\\${m}`).trim()}%`;
    const t = p(term);
    where.push(`(p.title ilike ${t} or p.description ilike ${t} or p.sub_locality ilike ${t} or p.property_code ilike ${t} or p.locality_slug ilike ${t})`);
  }

  const order =
    f.sort === "price_asc"
      ? "p.price_on_request asc, p.price_amount asc nulls last, p.published_at desc"
      : f.sort === "price_desc"
        ? "p.price_on_request asc, p.price_amount desc nulls last, p.published_at desc"
        : "p.is_featured desc, coalesce(p.published_at, p.created_at) desc";

  const pageSize = opts.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, Math.min(500, Number(f.page) || 1));
  const whereSql = where.join(" and ");

  const [countRow] = await query<{ n: string }>(`select count(*)::text as n from properties p where ${whereSql}`, params);
  const total = Number(countRow?.n ?? 0);
  const rows = await query<Row>(
    `select ${PUBLIC_COLUMNS} from properties p where ${whereSql} order by ${order} limit ${pageSize} offset ${(page - 1) * pageSize}`,
    params,
  );
  return { items: rows.map(mapProperty), total, page, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getFeaturedProperties(limit = 6): Promise<PublicProperty[]> {
  try {
    const rows = await query<Row>(
      `select ${PUBLIC_COLUMNS} from properties p where ${PUBLIC_WHERE} and p.is_featured = true
       order by coalesce(p.published_at, p.created_at) desc limit $1`,
      [limit],
    );
    return rows.map(mapProperty);
  } catch (err) {
    console.error("[properties] featured:", (err as Error).message);
    return [];
  }
}

/** Detail pages follow the same rule as search: only published, available listings are public (PRD). */
export async function getPublicPropertyBySlug(slug: string): Promise<(PublicProperty & { availability: string }) | null> {
  const r = await queryOne<Row>(`select ${PUBLIC_COLUMNS} from properties p where p.slug = $1 and ${PUBLIC_WHERE}`, [slug]);
  if (!r) return null;
  return { ...mapProperty(r), availability: String(r.availability_status) };
}

export async function getPropertyMedia(propertyId: string): Promise<PublicMedia[]> {
  const rows = await query<Row>(
    "select id, url, alt_text, media_type from property_media where property_id = $1 order by sort_order asc, created_at asc",
    [propertyId],
  );
  return rows.map((r) => ({ id: String(r.id), url: String(r.url), altText: (r.alt_text as string) || null, mediaType: String(r.media_type) }));
}

export async function getSimilarProperties(prop: PublicProperty, limit = 3): Promise<PublicProperty[]> {
  const rows = await query<Row>(
    `select ${PUBLIC_COLUMNS} from properties p where ${PUBLIC_WHERE} and p.id <> $1 and p.transaction_type = $2
       and (p.locality_slug = $3 or p.property_type = $4)
     order by (p.locality_slug = $3) desc, (p.property_type = $4) desc, coalesce(p.published_at, p.created_at) desc limit $5`,
    [prop.id, prop.transactionType, prop.localitySlug, prop.propertyType, limit],
  );
  return rows.map(mapProperty);
}

/** Counts of live listings per property type (homepage category cards hide zero counts). */
export async function getTypeCounts(): Promise<Record<string, number>> {
  try {
    const rows = await query<{ property_type: string; n: string }>(
      `select p.property_type, count(*)::text as n from properties p where ${PUBLIC_WHERE} group by p.property_type`,
    );
    const out: Record<string, number> = {};
    for (const r of rows) out[r.property_type] = Number(r.n);
    out.commercial = COMMERCIAL_TYPES.reduce((acc, t) => acc + (out[t] ?? 0), 0);
    return out;
  } catch {
    return {};
  }
}

export async function getLocalityCounts(): Promise<Record<string, number>> {
  try {
    const rows = await query<{ locality_slug: string; n: string }>(
      `select p.locality_slug, count(*)::text as n from properties p where ${PUBLIC_WHERE} group by p.locality_slug`,
    );
    return Object.fromEntries(rows.map((r) => [r.locality_slug, Number(r.n)]));
  } catch {
    return {};
  }
}

/** Indexable listings for the sitemap: published and available (sold/let pages stay reachable but are noindexed). */
export async function getPublishedSlugs(): Promise<{ slug: string; updatedAt: string | null }[]> {
  try {
    const rows = await query<{ slug: string; updated_at: unknown }>(
      `select p.slug, p.updated_at from properties p where ${PUBLIC_WHERE} order by p.updated_at desc limit 5000`,
    );
    return rows.map((r) => ({ slug: r.slug, updatedAt: iso(r.updated_at) }));
  } catch {
    return [];
  }
}
