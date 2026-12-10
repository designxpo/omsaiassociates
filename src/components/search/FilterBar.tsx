"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { BUY_BUDGETS, FURNISHING, PROPERTY_TYPES, RENT_BUDGETS } from "@/lib/constants";
import type { OptionGroup } from "@/content/options";
import { track } from "@/lib/analytics";
import { IconSearch } from "@/components/ui/icons";

export interface FilterValues {
  intent?: string;
  locality?: string;
  type?: string;
  budget?: string;
  bedrooms?: string;
  furnishing?: string;
  q?: string;
  sort?: string;
}

/**
 * Filters submit as a plain GET form (works without JavaScript); with JS, empty params are
 * stripped and a filter_apply event is recorded. Filter state always lives in the URL.
 */
export function FilterBar({
  action,
  values,
  localityGroups,
  regionOptions,
  lockIntent,
}: {
  action: string;
  values: FilterValues;
  localityGroups: OptionGroup[];
  regionOptions: { value: string; label: string }[];
  lockIntent?: string;
}) {
  const router = useRouter();
  const intent = lockIntent ?? values.intent ?? "";
  const budgets = intent === "rent" || intent === "lease" ? RENT_BUDGETS : BUY_BUDGETS;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (typeof v === "string" && v.trim()) params.set(k, v.trim());
    if (lockIntent) params.delete("intent");
    track("filter_apply", {
      intent: lockIntent ?? params.get("intent") ?? undefined,
      locality: params.get("locality") ?? undefined,
      property_type: params.get("type") ?? undefined,
      budget: params.get("budget") ?? undefined,
      sort: params.get("sort") ?? undefined,
    });
    const qs = params.toString();
    router.push(qs ? `${action}?${qs}` : action);
  }

  const sel = "field h-11 text-sm";
  return (
    <form action={action} method="get" onSubmit={onSubmit} className="rounded-[1.25rem] border border-border bg-white p-3 shadow-[var(--shadow-card)] md:p-4" role="search" aria-label="Filter properties">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)_auto]">
        <div>
          <label htmlFor="f-q" className="sr-only">
            Keyword
          </label>
          <input id="f-q" name="q" defaultValue={values.q} placeholder="Keyword, block or property ID" className="field h-11 text-sm" maxLength={80} />
        </div>
        {!lockIntent && (
          <div>
            <label htmlFor="f-intent" className="sr-only">
              Buy, rent or lease
            </label>
            <select id="f-intent" name="intent" defaultValue={values.intent ?? ""} className={sel}>
              <option value="">Buy, rent or lease</option>
              <option value="buy">Buy</option>
              <option value="rent">Rent</option>
              <option value="lease">Lease</option>
            </select>
          </div>
        )}
        <div>
          <label htmlFor="f-locality" className="sr-only">
            Locality
          </label>
          <select id="f-locality" name="locality" defaultValue={values.locality ?? ""} className={sel}>
            <option value="">All localities</option>
            <optgroup label="Regions">
              {regionOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </optgroup>
            {localityGroups.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-type" className="sr-only">
            Property type
          </label>
          <select id="f-type" name="type" defaultValue={values.type ?? ""} className={sel}>
            <option value="">Any type</option>
            <option value="commercial">Any commercial</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-budget" className="sr-only">
            Budget
          </label>
          <select id="f-budget" name="budget" defaultValue={values.budget ?? ""} className={sel}>
            <option value="">Any budget</option>
            {budgets.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        {lockIntent && (
          <div>
            <label htmlFor="f-bedrooms" className="sr-only">
              Bedrooms
            </label>
            <select id="f-bedrooms" name="bedrooms" defaultValue={values.bedrooms ?? ""} className={sel}>
              <option value="">Any bedrooms</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}+ bedrooms
                </option>
              ))}
            </select>
          </div>
        )}
        <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-medium text-white hover:bg-forest-deep">
          <IconSearch size={17} /> Search
        </button>
      </div>
      <details className="group mt-2 px-1">
        <summary className="cursor-pointer list-none text-sm text-forest underline-offset-4 hover:underline [&::-webkit-details-marker]:hidden">
          More filters <span className="inline-block transition-transform group-open:rotate-180">▾</span>
        </summary>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {!lockIntent && (
            <div>
              <label htmlFor="f-bedrooms2" className="mb-1 block text-xs text-muted">
                Bedrooms
              </label>
              <select id="f-bedrooms2" name="bedrooms" defaultValue={values.bedrooms ?? ""} className={sel}>
                <option value="">Any</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}+
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label htmlFor="f-furnishing" className="mb-1 block text-xs text-muted">
              Furnishing
            </label>
            <select id="f-furnishing" name="furnishing" defaultValue={values.furnishing ?? ""} className={sel}>
              <option value="">Any</option>
              {FURNISHING.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-sort" className="mb-1 block text-xs text-muted">
              Sort by
            </label>
            <select id="f-sort" name="sort" defaultValue={values.sort ?? ""} className={sel}>
              <option value="">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>
      </details>
    </form>
  );
}
