"use client";

import { useActionState } from "react";
import { createManualLeadAction, type ManualLeadState } from "../actions";
import { Field, inputClass, adminButton } from "@/components/admin/ui";

interface Opt {
  value: string;
  label: string;
}

export function ManualLeadForm({
  leadTypes,
  sources,
  timelines,
  propertyTypes,
  localityGroups,
  staff,
  canAssign,
}: {
  leadTypes: Opt[];
  sources: Opt[];
  timelines: Opt[];
  propertyTypes: Opt[];
  localityGroups: { label: string; options: Opt[] }[];
  staff: Opt[];
  canAssign: boolean;
}) {
  const [state, action, pending] = useActionState<ManualLeadState, FormData>(createManualLeadAction, {});
  const e = state.fieldErrors ?? {};
  const v = state.values ?? {};
  return (
    <form key={state.nonce ?? 0} action={action} className="grid gap-5 md:grid-cols-2" noValidate>
      {state.error && (
        <p role="alert" className="rounded-xl border border-[#f2c9c7] bg-[#fdf0ef] px-4 py-3 text-sm text-[#a3302f] md:col-span-2">
          {state.error}
        </p>
      )}
      <Field label="Name *" htmlFor="name" error={e.name}>
        <input id="name" name="name" defaultValue={v.name} className={inputClass} required />
      </Field>
      <Field label="Phone *" htmlFor="phone" error={e.phone}>
        <input id="phone" name="phone" defaultValue={v.phone} type="tel" inputMode="tel" className={inputClass} required />
      </Field>
      <Field label="Email" htmlFor="email" error={e.email}>
        <input id="email" name="email" defaultValue={v.email} type="email" className={inputClass} />
      </Field>
      <Field label="Source *" htmlFor="source" error={e.source}>
        <select id="source" name="source" defaultValue={v.source ?? "phone"} className={inputClass}>
          {sources.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Lead type *" htmlFor="leadType" error={e.leadType}>
        <select id="leadType" name="leadType" defaultValue={v.leadType ?? "buyer"} className={inputClass}>
          {leadTypes.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Wants to" htmlFor="intent">
        <select id="intent" name="intent" defaultValue={v.intent ?? ""} className={inputClass}>
          <option value="">—</option>
          <option value="buy">Buy</option>
          <option value="rent">Rent</option>
          <option value="sell">Sell</option>
          <option value="rent-out">Rent out</option>
          <option value="lease">Lease (commercial)</option>
        </select>
      </Field>
      <Field label="Locality" htmlFor="localitySlug" error={e.localitySlug}>
        <select id="localitySlug" name="localitySlug" defaultValue={v.localitySlug ?? ""} className={inputClass}>
          <option value="">Not listed / any</option>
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
      </Field>
      <Field label="Other locality" htmlFor="localityText" hint="If the area isn't in the list.">
        <input id="localityText" name="localityText" defaultValue={v.localityText} className={inputClass} />
      </Field>
      <Field label="Property type" htmlFor="propertyType">
        <select id="propertyType" name="propertyType" defaultValue={v.propertyType ?? ""} className={inputClass}>
          <option value="">—</option>
          {propertyTypes.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Budget" htmlFor="budgetText" hint="e.g. ₹3.5–4 Cr, or ₹1.2 L / month">
        <input id="budgetText" name="budgetText" defaultValue={v.budgetText} className={inputClass} />
      </Field>
      <Field label="Timeline" htmlFor="timeline">
        <select id="timeline" name="timeline" defaultValue={v.timeline ?? ""} className={inputClass}>
          <option value="">—</option>
          {timelines.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      {canAssign && (
        <Field label="Assign to" htmlFor="assignedTo" error={e.assignedTo}>
          <select id="assignedTo" name="assignedTo" defaultValue={v.assignedTo ?? ""} className={inputClass}>
            <option value="">Unassigned</option>
            {staff.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Requirement / notes" htmlFor="requirements" className="md:col-span-2">
        <textarea id="requirements" name="requirements" rows={5} defaultValue={v.requirements} className={inputClass} />
      </Field>
      <div className="md:col-span-2">
        <button type="submit" disabled={pending} className={adminButton("primary")}>
          {pending ? "Saving…" : "Create lead"}
        </button>
      </div>
    </form>
  );
}
