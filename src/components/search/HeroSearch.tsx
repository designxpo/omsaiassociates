"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BUY_BUDGETS, PROPERTY_TYPES, RENT_BUDGETS } from "@/lib/constants";
import type { OptionGroup } from "@/content/options";
import { track } from "@/lib/analytics";
import { IconHome, IconLayers, IconMapPin, IconSearch } from "@/components/ui/icons";

const TABS = [
  { value: "buy", label: "Buy" },
  { value: "rent", label: "Rent" },
  { value: "lease", label: "Lease" },
] as const;

export function HeroSearch({ localityGroups, regionOptions }: { localityGroups: OptionGroup[]; regionOptions: { value: string; label: string }[] }) {
  const router = useRouter();
  const [intent, setIntent] = useState<(typeof TABS)[number]["value"]>("buy");
  const budgets = intent === "buy" ? BUY_BUDGETS : RENT_BUDGETS;
  const types = PROPERTY_TYPES.filter((t) => (intent === "lease" ? t.group === "commercial" : true));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    for (const [k, v] of fd.entries()) if (typeof v === "string" && v) params.set(k, v);
    track("property_search", {
      intent: params.get("intent") ?? undefined,
      locality: params.get("locality") ?? undefined,
      property_type: params.get("type") ?? undefined,
      budget: params.get("budget") ?? undefined,
      placement: "hero",
    });
    router.push(`/properties/?${params.toString()}`);
  }

  const seg = "relative flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-2.5 transition-colors duration-200 focus-within:bg-ivory/70 hover:bg-ivory/50 md:rounded-full md:px-5";
  const sel =
    "peer w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent pr-5 text-[0.95rem] font-medium text-charcoal outline-none [background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='7' fill='none'%3E%3Cpath stroke='%23153B2F' stroke-width='1.5' d='m1 1.5 4 4 4-4'/%3E%3C/svg%3E\")] bg-[right_center] bg-no-repeat";
  const icon = "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ivory text-forest";
  const cap = "block text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted";

  return (
    <div>
      <div role="tablist" aria-label="What are you looking for?" className="mb-3 inline-flex gap-1 rounded-full border border-forest/10 bg-white/80 p-1 shadow-sm backdrop-blur">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={intent === t.value}
            onClick={() => setIntent(t.value)}
            className={`press min-h-9 rounded-full px-4 text-sm font-medium ${intent === t.value ? "bg-forest text-white shadow-sm" : "text-charcoal/75 hover:text-forest"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <form
        action="/properties/"
        method="get"
        onSubmit={onSubmit}
        className="flex flex-col gap-1 rounded-[1.75rem] border border-forest/[0.07] bg-white p-2 shadow-[var(--shadow-float)] md:flex-row md:items-center md:rounded-full"
      >
        <input type="hidden" name="intent" value={intent} />
        <div className={seg}>
          <span className={icon} aria-hidden>
            <IconMapPin size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <label htmlFor="hs-locality" className={cap}>
              Location
            </label>
            <select id="hs-locality" name="locality" className={sel} defaultValue="">
              <option value="">All of Delhi NCR</option>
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
          </span>
        </div>
        <span className="mx-1 hidden h-10 w-px bg-border md:block" aria-hidden />
        <div className={seg}>
          <span className={icon} aria-hidden>
            <IconHome size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <label htmlFor="hs-type" className={cap}>
              Property type
            </label>
            <select id="hs-type" name="type" className={sel} defaultValue="" key={`type-${intent}`}>
              <option value="">{intent === "lease" ? "Any commercial" : "Any type"}</option>
              {intent !== "lease" && <option value="commercial">Any commercial</option>}
              {types.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </span>
        </div>
        <span className="mx-1 hidden h-10 w-px bg-border md:block" aria-hidden />
        <div className={seg}>
          <span className={icon} aria-hidden>
            <IconLayers size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <label htmlFor="hs-budget" className={cap}>
              {intent === "buy" ? "Budget" : "Monthly budget"}
            </label>
            <select id="hs-budget" name="budget" className={sel} defaultValue="" key={`budget-${intent}`}>
              <option value="">Any budget</option>
              {budgets.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </span>
        </div>
        <button
          type="submit"
          className="press mt-1 inline-flex h-14 shrink-0 items-center justify-center gap-2 rounded-full bg-forest px-7 font-medium text-white hover:bg-forest-deep md:mt-0"
        >
          <IconSearch size={18} /> Search
        </button>
      </form>
      <p className="mt-3 px-2 text-sm text-muted">
        Selling or renting out?{" "}
        <Link href="/sell-property/" className="font-medium text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest">
          Get a consultation
        </Link>
      </p>
    </div>
  );
}
