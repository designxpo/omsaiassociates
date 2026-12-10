"use client";

import { useActionState } from "react";
import { saveArticleAction, type ArticleFormState } from "@/app/admin/(panel)/content/actions";
import { Field, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";

export interface ArticleFormValues {
  id?: string;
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

const CATEGORIES = ["Buying", "Selling", "Renting", "Commercial", "Localities", "Documents"];
const CTAS = [
  { value: "general", label: "Share your requirement" },
  { value: "buy", label: "Buying brief" },
  { value: "rent", label: "Renting brief" },
  { value: "sell", label: "Sell / rent out your property" },
  { value: "commercial", label: "Commercial brief" },
];

export function ArticleForm({ values: initial, localities }: { values: ArticleFormValues; localities: { label: string; options: { value: string; label: string }[] }[] }) {
  const [state, action] = useActionState<ArticleFormState, FormData>(saveArticleAction, {});
  const e = state.errors ?? {};
  const values: ArticleFormValues = state.values ? { ...state.values, id: initial.id } : initial;
  return (
    <form action={action} className="grid gap-6 lg:grid-cols-3">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="space-y-5 lg:col-span-2">
        {state.message && (
          <p role="alert" className="rounded-xl bg-[#fdf0ef] px-3 py-2 text-sm text-[#a3302f]">
            {state.message}
          </p>
        )}
        <Field label="Title *" htmlFor="title" error={e.title} hint="Ask or answer one question, e.g. “Builder floor or apartment in South Delhi: which suits a young family?”">
          <input id="title" name="title" defaultValue={values.title} required className={inputClass} />
        </Field>
        <Field label="Summary *" htmlFor="description" error={e.description} hint="One or two sentences. Shown on article cards and in Google results.">
          <textarea id="description" name="description" rows={2} defaultValue={values.description} className={inputClass} />
        </Field>
        <Field label="Quick answer" htmlFor="quickAnswer" error={e.quickAnswer} hint="40–60 words answering the title directly. Google and AI assistants quote this part most often.">
          <textarea id="quickAnswer" name="quickAnswer" rows={3} defaultValue={values.quickAnswer} className={inputClass} />
        </Field>
        <Field label="Key takeaways (one per line)" htmlFor="keyTakeaways">
          <textarea id="keyTakeaways" name="keyTakeaways" rows={4} defaultValue={values.keyTakeaways} className={inputClass} />
        </Field>
        <Field
          label="Article"
          htmlFor="body"
          error={e.body}
          hint={
            <>
              Start a section with <code className="rounded bg-[#f1eee8] px-1">## Heading</code>. Leave a blank line between paragraphs. Start a line with{" "}
              <code className="rounded bg-[#f1eee8] px-1">- </code> for a bullet point.
            </>
          }
        >
          <textarea id="body" name="body" rows={18} defaultValue={values.body} className={`${inputClass} font-mono text-[0.85rem] leading-relaxed`} />
        </Field>
        <Field label="FAQs" htmlFor="faqText" hint={<>Write each as a pair: <code className="rounded bg-[#f1eee8] px-1">Q: question</code> on one line, <code className="rounded bg-[#f1eee8] px-1">A: answer</code> on the next.</>}>
          <textarea id="faqText" name="faqText" rows={6} defaultValue={values.faqText} className={`${inputClass} font-mono text-[0.85rem]`} />
        </Field>
      </div>

      <div className="space-y-5">
        <div className="space-y-4 rounded-2xl border border-[#ebe6dc] bg-white p-5">
          <Field label="Status" htmlFor="status">
            <select id="status" name="status" defaultValue={values.status} className={inputClass}>
              <option value="draft">Draft — not on the website</option>
              <option value="published">Published</option>
            </select>
          </Field>
          <Field label="Category *" htmlFor="category" error={e.category}>
            <select id="category" name="category" defaultValue={values.category} className={inputClass}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Web address" htmlFor="slug" error={e.slug} hint="Leave empty to build it from the title.">
            <input id="slug" name="slug" defaultValue={values.slug} placeholder="builder-floor-vs-apartment" className={inputClass} />
          </Field>
          <Field label="Call to action at the end" htmlFor="cta">
            <select id="cta" name="cta" defaultValue={values.cta} className={inputClass}>
              {CTAS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <SubmitButton className="w-full">Save article</SubmitButton>
        </div>

        <div className="rounded-2xl border border-[#ebe6dc] bg-white p-5">
          <p className="text-sm font-medium text-charcoal">Related areas</p>
          <p className="mt-1 text-xs text-muted">The article is linked from these area pages.</p>
          <div className="mt-3 max-h-64 space-y-3 overflow-y-auto pr-1">
            {localities.map((g) => (
              <fieldset key={g.label}>
                <legend className="text-xs font-semibold uppercase tracking-wide text-muted">{g.label}</legend>
                {g.options.map((o) => (
                  <label key={o.value} className="mt-1 flex items-center gap-2 text-sm">
                    <input type="checkbox" name="relatedLocalities" value={o.value} defaultChecked={values.relatedLocalities.includes(o.value)} className="h-4 w-4 accent-[#153B2F]" />
                    {o.label}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#ebe6dc] bg-white p-5">
          <p className="text-sm font-medium text-charcoal">Search engines (optional)</p>
          <Field label="SEO title" htmlFor="seoTitle" hint="Up to ~60 characters. Defaults to the title.">
            <input id="seoTitle" name="seoTitle" defaultValue={values.seoTitle} maxLength={70} className={inputClass} />
          </Field>
          <Field label="SEO description" htmlFor="seoDescription" hint="Up to ~155 characters. Defaults to the summary.">
            <textarea id="seoDescription" name="seoDescription" rows={3} defaultValue={values.seoDescription} maxLength={170} className={inputClass} />
          </Field>
        </div>
      </div>
    </form>
  );
}
