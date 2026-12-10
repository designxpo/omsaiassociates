"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { audit } from "@/lib/admin/audit";
import { deleteArticle, getArticleAdmin, saveArticle, type ArticleInput } from "@/lib/content/articles";
import { deleteTeamMember, deleteTestimonial, saveTeamMember, saveTestimonial } from "@/lib/content/people";
import { MAX_UPLOAD_BYTES, deleteImage, sanitizeImage, saveImage, sniffImage } from "@/lib/storage";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const t = (fd: FormData, k: string, max = 300) => String(fd.get(k) ?? "").trim().slice(0, max);

export type ArticleFormState = { errors?: Record<string, string>; message?: string; values?: ArticleInput & { faqText: string } };

export async function saveArticleAction(_prev: ArticleFormState, fd: FormData): Promise<ArticleFormState> {
  const user = await requireUser("content:edit");
  const idRaw = t(fd, "id", 40);
  const id = UUID_RE.test(idRaw) ? idRaw : null;
  const input: ArticleInput = {
    title: t(fd, "title", 160),
    slug: t(fd, "slug", 120),
    category: t(fd, "category", 30),
    description: t(fd, "description", 320),
    quickAnswer: t(fd, "quickAnswer", 1200),
    keyTakeaways: t(fd, "keyTakeaways", 2000),
    body: t(fd, "body", 40000),
    faqText: t(fd, "faqText", 8000),
    relatedLocalities: fd.getAll("relatedLocalities").map(String).slice(0, 20),
    cta: t(fd, "cta", 20),
    seoTitle: t(fd, "seoTitle", 70),
    seoDescription: t(fd, "seoDescription", 170),
    status: t(fd, "status", 20),
  };
  const res = await saveArticle(input, user.id, id);
  // Send the input back so the form (which React resets after an action) keeps what was typed.
  if (!res.ok) return { errors: res.errors, message: "A few things need attention.", values: input };
  await audit(user.id, id ? "article.update" : "article.create", "article", res.id, { slug: res.slug, status: input.status });
  revalidatePath("/insights/");
  revalidatePath(`/insights/${res.slug}/`);
  revalidatePath("/");
  redirect(`/admin/content/articles/${res.id}/?saved=1`);
}

export async function deleteArticleAction(fd: FormData) {
  const user = await requireUser("content:edit");
  const id = t(fd, "id", 40);
  if (UUID_RE.test(id)) {
    const a = await getArticleAdmin(id);
    await deleteArticle(id);
    await audit(user.id, "article.delete", "article", id, { slug: a?.slug });
    revalidatePath("/insights/");
  }
  redirect("/admin/content/?deleted=article");
}

export async function saveTestimonialAction(fd: FormData) {
  const user = await requireUser("content:edit");
  const idRaw = t(fd, "id", 40);
  const name = t(fd, "name", 120);
  const quote = t(fd, "quote", 1200);
  if (!name || quote.length < 20) redirect(`/admin/content/?t_error=1${idRaw ? `&t=${idRaw}` : ""}#testimonials`);
  const consent = fd.get("consent") === "on";
  const wantPublish = t(fd, "status", 20) === "published";
  const id = await saveTestimonial(UUID_RE.test(idRaw) ? idRaw : null, {
    name,
    context: t(fd, "context", 160) || null,
    quote,
    consentConfirmed: consent,
    status: wantPublish ? "published" : "draft",
    sortOrder: Number(t(fd, "sort_order", 6)) || 0,
  });
  await audit(user.id, "testimonial.save", "testimonial", id ?? "", { published: wantPublish && consent });
  revalidatePath("/");
  redirect(`/admin/content/?saved=testimonial${wantPublish && !consent ? "&consent=0" : ""}#testimonials`);
}

export async function deleteTestimonialAction(fd: FormData) {
  const user = await requireUser("content:edit");
  const id = t(fd, "id", 40);
  if (UUID_RE.test(id)) {
    await deleteTestimonial(id);
    await audit(user.id, "testimonial.delete", "testimonial", id, {});
    revalidatePath("/");
  }
  redirect("/admin/content/?deleted=testimonial#testimonials");
}

export async function saveTeamMemberAction(fd: FormData) {
  const user = await requireUser("content:edit");
  const idRaw = t(fd, "id", 40);
  const name = t(fd, "name", 120);
  const role = t(fd, "role", 120);
  if (!name || !role) redirect(`/admin/content/?m_error=1${idRaw ? `&m=${idRaw}` : ""}#team`);

  let photoUrl: string | null = null;
  const file = fd.get("photo");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_UPLOAD_BYTES) redirect("/admin/content/?m_error=size#team");
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!sniffImage(bytes)) redirect("/admin/content/?m_error=type#team");
    try {
      const clean = await sanitizeImage(bytes, "image");
      photoUrl = await saveImage("team", clean.bytes, clean);
    } catch {
      redirect("/admin/content/?m_error=upload#team");
    }
  }
  const id = await saveTeamMember(UUID_RE.test(idRaw) ? idRaw : null, {
    name,
    role,
    bio: t(fd, "bio", 1200) || null,
    photoUrl,
    status: t(fd, "status", 20) === "published" ? "published" : "draft",
    sortOrder: Number(t(fd, "sort_order", 6)) || 0,
  });
  await audit(user.id, "team.save", "team_member", id ?? "", { name });
  revalidatePath("/about-us/");
  redirect("/admin/content/?saved=team#team");
}

export async function deleteTeamMemberAction(fd: FormData) {
  const user = await requireUser("content:edit");
  const id = t(fd, "id", 40);
  if (UUID_RE.test(id)) {
    const photo = await deleteTeamMember(id);
    if (photo) await deleteImage(photo);
    await audit(user.id, "team.delete", "team_member", id, {});
    revalidatePath("/about-us/");
  }
  redirect("/admin/content/?deleted=team#team");
}
