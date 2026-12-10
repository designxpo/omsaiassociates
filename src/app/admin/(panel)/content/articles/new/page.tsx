import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { localityOptionGroups } from "@/content/options";
import { PageHeader } from "@/components/admin/ui";
import { ArticleForm } from "@/components/admin/ArticleForm";

export const metadata: Metadata = { title: "New article" };

const STARTER = `## Overview
Who this guide is for and what it helps them decide.

## What to check
- First thing to check
- Second thing to check

## Our advice
A short, honest recommendation.`;

export default async function NewArticlePage() {
  await requireUser("content:edit");
  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/admin/content/" className="hover:underline">
            ← Website content
          </Link>
        }
        title="New article"
        description="Saved as a draft until you publish it."
      />
      <ArticleForm
        localities={localityOptionGroups()}
        values={{ title: "", slug: "", category: "Buying", description: "", quickAnswer: "", keyTakeaways: "", body: STARTER, faqText: "", relatedLocalities: [], cta: "general", seoTitle: "", seoDescription: "", status: "draft" }}
      />
    </>
  );
}
