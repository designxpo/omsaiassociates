import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { query, queryOne } from "@/lib/db";

/**
 * Client testimonials and team members, managed in Admin → Website content.
 * Nothing is shown publicly until a person publishes it; a testimonial also needs the client's consent.
 */

export interface Testimonial {
  id: string;
  name: string;
  context: string | null;
  quote: string;
  consentConfirmed: boolean;
  status: "draft" | "published";
  sortOrder: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  photoUrl: string | null;
  status: "draft" | "published";
  sortOrder: number;
}

const mapT = (r: Record<string, unknown>): Testimonial => ({
  id: String(r.id),
  name: String(r.name),
  context: (r.context as string) || null,
  quote: String(r.quote),
  consentConfirmed: Boolean(r.consent_confirmed),
  status: r.status as Testimonial["status"],
  sortOrder: Number(r.sort_order ?? 0),
});

const mapM = (r: Record<string, unknown>): TeamMember => ({
  id: String(r.id),
  name: String(r.name),
  role: String(r.role),
  bio: (r.bio as string) || null,
  photoUrl: (r.photo_url as string) || null,
  status: r.status as TeamMember["status"],
  sortOrder: Number(r.sort_order ?? 0),
});

async function safe<T>(fn: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fn();
  } catch (err) {
    console.error("[content] failed to load:", (err as Error).message);
    return [];
  }
}

export const getPublishedTestimonials = unstable_cache(
  () => safe(async () => (await query<Record<string, unknown>>("select * from testimonials where status = 'published' and consent_confirmed order by sort_order, created_at desc")).map(mapT)),
  ["testimonials-published"],
  { tags: ["testimonials"], revalidate: 300 },
);

export const getPublishedTeam = unstable_cache(
  () => safe(async () => (await query<Record<string, unknown>>("select * from team_members where status = 'published' order by sort_order, created_at")).map(mapM)),
  ["team-published"],
  { tags: ["team"], revalidate: 300 },
);

export async function listTestimonials(): Promise<Testimonial[]> {
  return (await query<Record<string, unknown>>("select * from testimonials order by sort_order, created_at desc")).map(mapT);
}

export async function listTeam(): Promise<TeamMember[]> {
  return (await query<Record<string, unknown>>("select * from team_members order by sort_order, created_at")).map(mapM);
}

export async function saveTestimonial(id: string | null, t: Omit<Testimonial, "id">): Promise<string | null> {
  const status = t.status === "published" && t.consentConfirmed ? "published" : "draft";
  const values = [t.name, t.context, t.quote, t.consentConfirmed, status, t.sortOrder];
  const row = id
    ? await queryOne<{ id: string }>(
        "update testimonials set name = $1, context = $2, quote = $3, consent_confirmed = $4, status = $5, sort_order = $6, updated_at = now() where id = $7 returning id",
        [...values, id],
      )
    : await queryOne<{ id: string }>(
        "insert into testimonials (name, context, quote, consent_confirmed, status, sort_order) values ($1, $2, $3, $4, $5, $6) returning id",
        values,
      );
  revalidateTag("testimonials");
  return row?.id ?? null;
}

export async function saveTeamMember(id: string | null, m: Omit<TeamMember, "id">): Promise<string | null> {
  const values = [m.name, m.role, m.bio, m.photoUrl, m.status === "published" ? "published" : "draft", m.sortOrder];
  const row = id
    ? await queryOne<{ id: string }>(
        "update team_members set name = $1, role = $2, bio = $3, photo_url = coalesce($4, photo_url), status = $5, sort_order = $6, updated_at = now() where id = $7 returning id",
        [...values, id],
      )
    : await queryOne<{ id: string }>(
        "insert into team_members (name, role, bio, photo_url, status, sort_order) values ($1, $2, $3, $4, $5, $6) returning id",
        values,
      );
  revalidateTag("team");
  return row?.id ?? null;
}

export async function deleteTestimonial(id: string): Promise<void> {
  await query("delete from testimonials where id = $1", [id]);
  revalidateTag("testimonials");
}

export async function deleteTeamMember(id: string): Promise<string | null> {
  const row = await queryOne<{ photo_url: string | null }>("delete from team_members where id = $1 returning photo_url", [id]);
  revalidateTag("team");
  return row?.photo_url ?? null;
}
