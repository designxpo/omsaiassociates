import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { query, queryOne, iso } from "@/lib/db";
import { ARTICLES } from "@/content/insights";
import type { Article, ArticleSection, FAQ } from "@/content/types";
import { getLocality } from "@/content/localities";
import { slugify } from "@/lib/format";

/**
 * Insights articles: the built-in guides in src/content/insights.ts plus articles written in
 * Admin → Website content. The body uses a few plain-text conventions instead of HTML:
 *
 *   ## Section heading
 *   A paragraph. A blank line starts the next paragraph.
 *   - A bullet point
 */

export const ARTICLE_CATEGORY_VALUES = ["Buying", "Selling", "Renting", "Commercial", "Localities", "Documents"] as const;
export const ARTICLE_CTA_VALUES = ["buy", "rent", "sell", "commercial", "general"] as const;

export function parseArticleBody(body: string): ArticleSection[] {
  const sections: ArticleSection[] = [];
  let current: ArticleSection | null = null;
  let para: string[] = [];
  const flush = () => {
    if (para.length && current) (current.paragraphs ??= []).push(para.join(" "));
    para = [];
  };
  const ensure = () => {
    if (!current) {
      current = { heading: "Overview" };
      sections.push(current);
    }
    return current;
  };
  for (const raw of body.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      flush();
      current = { heading: line.slice(3).trim() || "Overview" };
      sections.push(current);
    } else if (/^[-*•]\s+/.test(line)) {
      flush();
      (ensure().bullets ??= []).push(line.replace(/^[-*•]\s+/, ""));
    } else if (!line) {
      flush();
    } else {
      ensure();
      para.push(line);
    }
  }
  flush();
  return sections.filter((s) => s.paragraphs?.length || s.bullets?.length);
}

/** "Q: question" followed by "A: answer" lines; blank lines between pairs are optional. */
export function parseFaqText(text: string): FAQ[] {
  const out: FAQ[] = [];
  let q = "";
  let a: string[] = [];
  const push = () => {
    if (q && a.length) out.push({ q, a: a.join(" ") });
    q = "";
    a = [];
  };
  for (const raw of text.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    if (/^q[:.]\s*/i.test(line)) {
      push();
      q = line.replace(/^q[:.]\s*/i, "");
    } else if (/^a[:.]\s*/i.test(line)) a.push(line.replace(/^a[:.]\s*/i, ""));
    else if (line && a.length) a.push(line);
  }
  push();
  return out;
}

export function faqsToText(faqs: FAQ[]): string {
  return faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n");
}

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

export interface ArticleRow {
  id: string;
  slug: string;
  title: string;
  category: Article["category"];
  description: string;
  quickAnswer: string;
  keyTakeaways: string;
  body: string;
  faqs: FAQ[];
  relatedLocalities: string[];
  cta: Article["cta"];
  seoTitle: string | null;
  seoDescription: string | null;
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string;
}

function mapRow(r: Record<string, unknown>): ArticleRow {
  const faqs = Array.isArray(r.faqs) ? (r.faqs as FAQ[]) : typeof r.faqs === "string" ? (JSON.parse(r.faqs) as FAQ[]) : [];
  const locs = Array.isArray(r.related_localities) ? (r.related_localities as string[]) : [];
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    category: r.category as Article["category"],
    description: String(r.description ?? ""),
    quickAnswer: String(r.quick_answer ?? ""),
    keyTakeaways: String(r.key_takeaways ?? ""),
    body: String(r.body ?? ""),
    faqs,
    relatedLocalities: locs,
    cta: r.cta as Article["cta"],
    seoTitle: (r.seo_title as string) || null,
    seoDescription: (r.seo_description as string) || null,
    status: r.status as ArticleRow["status"],
    publishedAt: iso(r.published_at),
    updatedAt: iso(r.updated_at) ?? "",
  };
}

export function rowToArticle(r: ArticleRow): Article & { seoTitle?: string | null; seoDescription?: string | null; managed: true } {
  const sections = parseArticleBody(r.body);
  const text = [r.quickAnswer, r.body].join(" ");
  return {
    slug: r.slug,
    title: r.title,
    description: r.description,
    category: r.category,
    publishedAt: (r.publishedAt ?? r.updatedAt).slice(0, 10),
    updatedAt: r.updatedAt.slice(0, 10),
    readingMinutes: Math.max(2, Math.round(words(text) / 200)),
    quickAnswer: r.quickAnswer,
    keyTakeaways: r.keyTakeaways.split("\n").map((t) => t.replace(/^[-*•]\s*/, "").trim()).filter(Boolean),
    sections,
    faqs: r.faqs,
    relatedLocalities: r.relatedLocalities.filter((s) => getLocality(s)),
    cta: r.cta,
    seoTitle: r.seoTitle,
    seoDescription: r.seoDescription,
    managed: true,
  };
}

async function loadPublished(): Promise<Article[]> {
  try {
    const rows = await query<Record<string, unknown>>("select * from articles where status = 'published' order by published_at desc");
    return rows.map(mapRow).map(rowToArticle);
  } catch (err) {
    console.error("[articles] failed to load:", (err as Error).message);
    return [];
  }
}

const cachedPublished = unstable_cache(loadPublished, ["articles-published"], { tags: ["articles"], revalidate: 300 });

/** Everything on the Insights page: admin-written articles first (newest), then the built-in guides. */
export async function getAllArticles(): Promise<Article[]> {
  const managed = await cachedPublished();
  const taken = new Set(managed.map((a) => a.slug));
  return [...managed, ...ARTICLES.filter((a) => !taken.has(a.slug))].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getArticleBySlug(slug: string): Promise<(Article & { seoTitle?: string | null; seoDescription?: string | null }) | undefined> {
  return (await getAllArticles()).find((a) => a.slug === slug);
}

/* ------------------------------------------------------------------ admin */

export async function listArticlesAdmin(): Promise<ArticleRow[]> {
  return (await query<Record<string, unknown>>("select * from articles order by updated_at desc")).map(mapRow);
}

export async function getArticleAdmin(id: string): Promise<ArticleRow | null> {
  const r = await queryOne<Record<string, unknown>>("select * from articles where id = $1", [id]);
  return r ? mapRow(r) : null;
}

export interface ArticleInput {
  title: string;
  slug: string;
  category: string;
  description: string;
  quickAnswer: string;
  keyTakeaways: string;
  body: string;
  faqText: string;
  relatedLocalities: string[];
  cta: string;
  seoTitle: string;
  seoDescription: string;
  status: string;
}

export function validateArticle(input: ArticleInput, id: string | null): Record<string, string> {
  const e: Record<string, string> = {};
  if (input.title.trim().length < 10) e.title = "Write a descriptive title (at least 10 characters).";
  if (!(ARTICLE_CATEGORY_VALUES as readonly string[]).includes(input.category)) e.category = "Choose a category.";
  if (input.description.trim().length < 40) e.description = "Add a one or two sentence summary (at least 40 characters) — it shows on cards and in Google.";
  if (input.status === "published") {
    if (!parseArticleBody(input.body).length) e.body = "Add the article text before publishing.";
    if (input.quickAnswer.trim().split(/\s+/).length < 15) e.quickAnswer = "Add a short direct answer (about 40–60 words) before publishing.";
  }
  const slug = slugify(input.slug || input.title);
  if (!slug) e.slug = "Add a web address.";
  else if (!id && ARTICLES.some((a) => a.slug === slug)) e.slug = "A built-in guide already uses this address. Choose another.";
  return e;
}

export async function saveArticle(input: ArticleInput, userId: string, id: string | null): Promise<{ ok: true; id: string; slug: string } | { ok: false; errors: Record<string, string> }> {
  const errors = validateArticle(input, id);
  const slug = slugify(input.slug || input.title);
  const clash = await queryOne<{ id: string }>("select id from articles where slug = $1 and ($2::uuid is null or id <> $2::uuid)", [slug, id]);
  if (clash) errors.slug = "Another article already uses this address.";
  if (Object.keys(errors).length) return { ok: false, errors };
  const values = [
    input.title.trim(), slug, input.category, input.description.trim(), input.quickAnswer.trim(), input.keyTakeaways.trim(), input.body.trim(),
    JSON.stringify(parseFaqText(input.faqText)), JSON.stringify(input.relatedLocalities.filter((s) => getLocality(s))), ARTICLE_CTA_VALUES.includes(input.cta as never) ? input.cta : "general",
    input.seoTitle.trim() || null, input.seoDescription.trim() || null, input.status === "published" ? "published" : "draft", userId,
  ];
  let row: { id: string } | null;
  if (id) {
    row = await queryOne<{ id: string }>(
      `update articles set title = $1, slug = $2, category = $3, description = $4, quick_answer = $5, key_takeaways = $6, body = $7, faqs = $8::jsonb,
         related_localities = array(select jsonb_array_elements_text($9::jsonb)), cta = $10, seo_title = $11, seo_description = $12, status = $13, updated_by = $14, updated_at = now(),
         published_at = case when $13 = 'published' then coalesce(published_at, now()) else published_at end
       where id = $15 returning id`,
      [...values, id],
    );
  } else {
    row = await queryOne<{ id: string }>(
      `insert into articles (title, slug, category, description, quick_answer, key_takeaways, body, faqs, related_localities, cta, seo_title, seo_description, status, created_by, updated_by, published_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, array(select jsonb_array_elements_text($9::jsonb)), $10, $11, $12, $13, $14, $14, case when $13 = 'published' then now() else null end) returning id`,
      values,
    );
  }
  revalidateTag("articles");
  return row ? { ok: true, id: row.id, slug } : { ok: false, errors: { title: "This article no longer exists." } };
}

export async function deleteArticle(id: string): Promise<void> {
  await query("delete from articles where id = $1", [id]);
  revalidateTag("articles");
}
