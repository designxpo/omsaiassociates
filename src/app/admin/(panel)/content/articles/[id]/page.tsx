import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { faqsToText, getArticleAdmin } from "@/lib/content/articles";
import { localityOptionGroups } from "@/content/options";
import { Card, Notice, PageHeader, adminButton } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { deleteArticleAction } from "../../actions";

export const metadata: Metadata = { title: "Edit article" };
type Params = Promise<{ id: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function EditArticlePage({ params, searchParams }: { params: Params; searchParams: SP }) {
  await requireUser("content:edit");
  const { id } = await params;
  const sp = await searchParams;
  const a = /^[0-9a-f-]{36}$/i.test(id) ? await getArticleAdmin(id) : null;
  if (!a) notFound();
  return (
    <>
      {sp.saved === "1" && <Notice>{a.status === "published" ? "Saved and live on the website." : "Saved as a draft."}</Notice>}
      <PageHeader
        eyebrow={
          <Link href="/admin/content/" className="hover:underline">
            ← Website content
          </Link>
        }
        title={a.title}
        actions={
          a.status === "published" ? (
            <a href={`/insights/${a.slug}/`} target="_blank" rel="noopener noreferrer" className={adminButton("secondary")}>
              View on website ↗
            </a>
          ) : undefined
        }
      />
      <ArticleForm
        localities={localityOptionGroups()}
        values={{
          id: a.id,
          title: a.title,
          slug: a.slug,
          category: a.category,
          description: a.description,
          quickAnswer: a.quickAnswer,
          keyTakeaways: a.keyTakeaways,
          body: a.body,
          faqText: faqsToText(a.faqs),
          relatedLocalities: a.relatedLocalities,
          cta: a.cta,
          seoTitle: a.seoTitle ?? "",
          seoDescription: a.seoDescription ?? "",
          status: a.status,
        }}
      />
      <div className="mt-8 max-w-md">
        <Card title="Delete article">
          <p className="mb-3 text-sm text-muted">Removes it from the website. If it has been live for a while, consider keeping it as a draft instead.</p>
          <form action={deleteArticleAction}>
            <input type="hidden" name="id" value={a.id} />
            <SubmitButton variant="danger" size="sm" confirm="Delete this article permanently?">
              Delete
            </SubmitButton>
          </form>
        </Card>
      </div>
    </>
  );
}
