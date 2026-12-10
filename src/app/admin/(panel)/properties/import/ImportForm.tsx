"use client";

import { useActionState, useRef } from "react";
import { importPropertiesAction, type ImportState } from "../actions";
import { adminButton } from "@/components/admin/ui";

export const TEMPLATE_HEADERS = [
  "title", "transaction_type", "property_type", "locality_slug", "sub_locality", "price_amount", "price_on_request", "price_label",
  "area_value", "area_unit", "bedrooms", "bathrooms", "floor_label", "furnishing", "parking_count", "facing", "possession_text",
  "description", "features", "availability_status",
];

const SAMPLE = [
  "3 BHK builder floor with lift, Green Park", "sale", "builder-floor", "green-park", "M Block", "45000000", "no", "", "1800", "sq-ft",
  "3", "3", "Second floor", "semi-furnished", "1", "Park facing", "Ready to move", "Bright corner floor close to the metro.",
  "Lift|Power backup|Stilt parking", "available",
];

function templateHref() {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const csv = `${TEMPLATE_HEADERS.join(",")}\n${SAMPLE.map(esc).join(",")}\n`;
  return `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
}

export function ImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importPropertiesAction, {});
  const form = useRef<HTMLFormElement>(null);
  const valid = state.rows?.filter((r) => !r.errors.length).length ?? 0;

  return (
    <div className="space-y-5">
      <form ref={form} action={action} className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input type="file" name="file" accept=".csv,text/csv" className="text-sm file:mr-3 file:rounded-full file:border-0 file:bg-forest file:px-4 file:py-2 file:text-sm file:text-white" />
          <a href={templateHref()} download="omsai-listings-template.csv" className="text-sm text-forest underline-offset-4 hover:underline">
            Download template
          </a>
        </div>
        <div className="flex gap-2">
          <button type="submit" name="mode" value="preview" disabled={pending} className={adminButton("secondary")}>
            {pending ? "Checking…" : "Check file"}
          </button>
          {state.stage === "preview" && valid > 0 && (
            <button type="submit" name="mode" value="import" disabled={pending} className={adminButton("primary")}>
              Import {valid} valid row{valid === 1 ? "" : "s"} as drafts
            </button>
          )}
        </div>
        <p className="text-xs text-muted">Choose the file again before importing if you change it. Everything is imported as a draft — nothing is published.</p>
      </form>

      {state.message && <p className="rounded-xl bg-[#fdf0ef] px-4 py-3 text-sm text-[#a3302f]">{state.message}</p>}
      {state.stage === "done" && (
        <p className="rounded-xl bg-[#eef7f2] px-4 py-3 text-sm text-[#155c3f]">
          Imported {state.created} listing{state.created === 1 ? "" : "s"} as drafts. Open each one to add photos, verify and publish.
        </p>
      )}
      {state.rows && (
        <div className="overflow-x-auto rounded-2xl border border-[#ebe6dc] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#f0ece4] bg-[#fbfaf7] text-xs text-muted">
              <tr>
                <th className="px-4 py-2.5 font-medium">Row</th>
                <th className="px-4 py-2.5 font-medium">Title</th>
                <th className="px-4 py-2.5 font-medium">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f3efe8]">
              {state.rows.map((r) => (
                <tr key={r.line}>
                  <td className="px-4 py-2.5 text-muted">{r.line}</td>
                  <td className="px-4 py-2.5">{r.title}</td>
                  <td className={`px-4 py-2.5 ${r.errors.length ? "text-[#a3302f]" : "text-[#155c3f]"}`}>{r.errors.length ? r.errors.join("; ") : "✓ Ready"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
