"use client";

import { useActionState, useState } from "react";
import { savePropertyAction, type PropertyFormState } from "@/app/admin/(panel)/properties/actions";
import { Field, inputClass, adminButton } from "./ui";

interface Opt {
  value: string;
  label: string;
}

export interface PropertyFormValues {
  id?: string;
  code?: string;
  slug: string;
  title: string;
  transactionType: string;
  propertyType: string;
  localitySlug: string;
  subLocality: string;
  publicAddress: string;
  addressPrivate: string;
  priceAmount: string;
  priceOnRequest: boolean;
  priceLabel: string;
  depositText: string;
  areaValue: string;
  areaUnit: string;
  bedrooms: string;
  bathrooms: string;
  floorLabel: string;
  totalFloors: string;
  furnishing: string;
  parkingCount: string;
  facing: string;
  possessionText: string;
  description: string;
  features: string[];
  availability: string;
  publishStatus: string;
  isFeatured: boolean;
  coverImageUrl: string;
  videoUrl: string;
  seoTitle: string;
  seoDescription: string;
  verification: Record<string, boolean | undefined>;
  internalNotes: string;
}

export const EMPTY_PROPERTY: PropertyFormValues = {
  slug: "", title: "", transactionType: "sale", propertyType: "builder-floor", localitySlug: "", subLocality: "", publicAddress: "",
  addressPrivate: "", priceAmount: "", priceOnRequest: false, priceLabel: "", depositText: "", areaValue: "", areaUnit: "sq-ft",
  bedrooms: "", bathrooms: "", floorLabel: "", totalFloors: "", furnishing: "", parkingCount: "", facing: "", possessionText: "",
  description: "", features: [], availability: "available", publishStatus: "draft", isFeatured: false, coverImageUrl: "", videoUrl: "",
  seoTitle: "", seoDescription: "", verification: {}, internalNotes: "",
};

function Section({ title, children, id, note }: { title: string; children: React.ReactNode; id?: string; note?: string }) {
  return (
    <fieldset id={id} className="scroll-mt-24 rounded-2xl border border-[#ebe6dc] bg-white p-5 md:p-6">
      <legend className="sr-only">{title}</legend>
      <h2 className="text-[0.95rem] font-semibold text-charcoal">{title}</h2>
      {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-2">{children}</div>
    </fieldset>
  );
}

function Select({ id, value, options, blank }: { id: string; value: string; options: Opt[]; blank?: string }) {
  return (
    <select id={id} name={id} defaultValue={value} className={inputClass}>
      {blank !== undefined && <option value="">{blank}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function PropertyForm({
  values,
  canPublish,
  canPrivate,
  localityGroups,
  options,
  verificationItems,
}: {
  values: PropertyFormValues;
  canPublish: boolean;
  canPrivate: boolean;
  localityGroups: { label: string; options: Opt[] }[];
  options: { transaction: Opt[]; type: Opt[]; areaUnit: Opt[]; furnishing: Opt[]; availability: Opt[]; publish: Opt[] };
  verificationItems: { key: string; label: string; required: boolean }[];
}) {
  const [state, action, pending] = useActionState<PropertyFormState, FormData>(savePropertyAction, {});
  const e = state.fieldErrors ?? {};
  // After a failed save, re-fill the form with what was submitted.
  const sub = state.values as (Partial<PropertyFormValues> & { features?: string | string[] }) | undefined;
  const v: PropertyFormValues = sub
    ? {
        ...values,
        ...sub,
        id: values.id,
        code: values.code,
        features: typeof sub.features === "string" ? sub.features.split(/\r?\n/) : (sub.features ?? values.features),
        verification: (sub.verification as PropertyFormValues["verification"]) ?? values.verification,
      }
    : values;
  const [transaction, setTransaction] = useState(v.transactionType);
  const publishOptions = canPublish ? options.publish : options.publish.filter((o) => o.value === "draft" || o.value === "pending_review" || o.value === v.publishStatus);
  const statusLocked = !canPublish && ["published", "on_hold", "archived"].includes(v.publishStatus);

  return (
    <form key={state.nonce ?? 0} action={action} className="space-y-6" noValidate>
      {v.id && <input type="hidden" name="id" value={v.id} />}
      {state.message && (
        <p role="alert" className="rounded-xl border border-[#f2c9c7] bg-[#fdf0ef] px-4 py-3 text-sm text-[#a3302f]">
          {state.message}
        </p>
      )}

      <Section title="The basics">
        <Field label="Listing title *" htmlFor="title" error={e.title} className="md:col-span-2" hint="Descriptive and factual, e.g. “3 BHK builder floor with lift, Green Park Main”.">
          <input id="title" name="title" defaultValue={v.title} className={inputClass} required maxLength={140} />
        </Field>
        <Field label="For *" htmlFor="transactionType" error={e.transactionType}>
          <select id="transactionType" name="transactionType" value={transaction} onChange={(ev) => setTransaction(ev.target.value)} className={inputClass}>
            {options.transaction.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Property type *" htmlFor="propertyType" error={e.propertyType}>
          <Select id="propertyType" value={v.propertyType} options={options.type} />
        </Field>
        <Field label="Locality *" htmlFor="localitySlug" error={e.localitySlug}>
          <select id="localitySlug" name="localitySlug" defaultValue={v.localitySlug} className={inputClass}>
            <option value="">Choose…</option>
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
        <Field label="Block / sector / project" htmlFor="subLocality" error={e.subLocality} hint="Shown publicly, e.g. “M Block” or “DLF Camellias”.">
          <input id="subLocality" name="subLocality" defaultValue={v.subLocality} className={inputClass} />
        </Field>
        <Field label="Public address line" htmlFor="publicAddress" error={e.publicAddress} hint="Optional. Leave empty to show only the block and locality." className="md:col-span-2">
          <input id="publicAddress" name="publicAddress" defaultValue={v.publicAddress} className={inputClass} />
        </Field>
        {canPrivate && (
          <Field label="Exact address (private)" htmlFor="addressPrivate" error={e.addressPrivate} hint="Never shown on the website." className="md:col-span-2">
            <input id="addressPrivate" name="addressPrivate" defaultValue={v.addressPrivate} className={inputClass} />
          </Field>
        )}
      </Section>

      <Section title="Price">
        <Field label={transaction === "sale" ? "Asking price (₹)" : "Rent per month (₹)"} htmlFor="priceAmount" error={e.priceAmount} hint="Digits only, e.g. 45000000 for ₹4.5 Cr.">
          <input id="priceAmount" name="priceAmount" inputMode="numeric" defaultValue={v.priceAmount} className={inputClass} />
        </Field>
        <Field label="Price label (optional)" htmlFor="priceLabel" error={e.priceLabel} hint="Overrides the formatted price, e.g. “₹4.5 Cr, slightly negotiable”.">
          <input id="priceLabel" name="priceLabel" defaultValue={v.priceLabel} className={inputClass} />
        </Field>
        <label className="flex items-center gap-2.5 text-sm text-charcoal">
          <input type="checkbox" name="priceOnRequest" defaultChecked={v.priceOnRequest} className="h-4 w-4 accent-[#153B2F]" />
          Price on request (hide the price)
        </label>
        {transaction !== "sale" && (
          <Field label="Deposit / terms" htmlFor="depositText" error={e.depositText}>
            <input id="depositText" name="depositText" defaultValue={v.depositText} className={inputClass} placeholder="e.g. 2 months' rent, 11-month agreement" />
          </Field>
        )}
      </Section>

      <Section title="Size & specifications" note="Fill in only what you have confirmed — empty fields are simply not shown.">
        <div className="grid grid-cols-[1fr_8rem] gap-2">
          <Field label="Area" htmlFor="areaValue" error={e.areaValue}>
            <input id="areaValue" name="areaValue" inputMode="decimal" defaultValue={v.areaValue} className={inputClass} />
          </Field>
          <Field label="Unit" htmlFor="areaUnit" error={e.areaUnit}>
            <Select id="areaUnit" value={v.areaUnit} options={options.areaUnit} blank="—" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Bedrooms" htmlFor="bedrooms" error={e.bedrooms}>
            <input id="bedrooms" name="bedrooms" inputMode="numeric" defaultValue={v.bedrooms} className={inputClass} />
          </Field>
          <Field label="Bathrooms" htmlFor="bathrooms" error={e.bathrooms}>
            <input id="bathrooms" name="bathrooms" inputMode="numeric" defaultValue={v.bathrooms} className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Floor" htmlFor="floorLabel" error={e.floorLabel}>
            <input id="floorLabel" name="floorLabel" defaultValue={v.floorLabel} className={inputClass} placeholder="e.g. Second floor" />
          </Field>
          <Field label="Total floors" htmlFor="totalFloors" error={e.totalFloors}>
            <input id="totalFloors" name="totalFloors" inputMode="numeric" defaultValue={v.totalFloors} className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Furnishing" htmlFor="furnishing" error={e.furnishing}>
            <Select id="furnishing" value={v.furnishing} options={options.furnishing} blank="—" />
          </Field>
          <Field label="Parking spaces" htmlFor="parkingCount" error={e.parkingCount}>
            <input id="parkingCount" name="parkingCount" inputMode="numeric" defaultValue={v.parkingCount} className={inputClass} />
          </Field>
        </div>
        <Field label="Facing" htmlFor="facing" error={e.facing}>
          <input id="facing" name="facing" defaultValue={v.facing} className={inputClass} placeholder="e.g. Park facing, East" />
        </Field>
        <Field label="Possession" htmlFor="possessionText" error={e.possessionText}>
          <input id="possessionText" name="possessionText" defaultValue={v.possessionText} className={inputClass} placeholder="e.g. Ready to move" />
        </Field>
      </Section>

      <Section title="Description & features">
        <Field label="Description" htmlFor="description" error={e.description} className="md:col-span-2" hint="Plain, honest language. Blank lines start new paragraphs.">
          <textarea id="description" name="description" rows={7} defaultValue={v.description} className={inputClass} />
        </Field>
        <Field label="Features (one per line)" htmlFor="features" error={e.features} className="md:col-span-2">
          <textarea id="features" name="features" rows={5} defaultValue={v.features.join("\n")} className={inputClass} placeholder={"Lift\nPower backup\nModular kitchen"} />
        </Field>
        <Field label="Cover image URL" htmlFor="coverImageUrl" error={e.coverImageUrl} hint="Set automatically from the first uploaded photo.">
          <input id="coverImageUrl" name="coverImageUrl" defaultValue={v.coverImageUrl} className={inputClass} />
        </Field>
        <Field label="Video link" htmlFor="videoUrl" error={e.videoUrl} hint="https:// link to a walkthrough (YouTube etc.).">
          <input id="videoUrl" name="videoUrl" defaultValue={v.videoUrl} className={inputClass} />
        </Field>
      </Section>

      <Section title="Verification" id="verification" note="Both required checks must be ticked before a listing can be published.">
        <div className="space-y-2.5 md:col-span-2">
          {verificationItems.map((item) => (
            <div key={item.key}>
              <label className="flex items-center gap-2.5 text-sm text-charcoal">
                <input type="checkbox" name={`verify_${item.key}`} defaultChecked={Boolean(v.verification[item.key])} className="h-4 w-4 accent-[#153B2F]" />
                {item.label}
                {item.required && <span className="text-xs text-gold-ink">required to publish</span>}
              </label>
              {e[`verify_${item.key}`] && <p className="ml-6 text-xs text-[#a3302f]">{e[`verify_${item.key}`]}</p>}
            </div>
          ))}
          <label className="mt-3 flex items-center gap-2.5 rounded-xl bg-[#f7f5f0] px-3 py-2.5 text-sm text-charcoal">
            <input type="checkbox" name="markVerified" className="h-4 w-4 accent-[#153B2F]" />
            I re-confirmed this listing with the owner today (updates “last verified”)
          </label>
        </div>
      </Section>

      <Section title="Status & visibility">
        <Field label="Availability" htmlFor="availability" error={e.availability}>
          <Select id="availability" value={v.availability} options={options.availability} />
        </Field>
        <Field label="Publishing" htmlFor="publishStatus" error={e.publishStatus} hint={canPublish ? "Only published + available listings appear on the website." : "An admin publishes listings after review."}>
          {statusLocked ? (
            <>
              <input type="hidden" name="publishStatus" value={v.publishStatus} />
              <input className={inputClass} value={options.publish.find((o) => o.value === v.publishStatus)?.label ?? v.publishStatus} disabled readOnly />
            </>
          ) : (
            <Select id="publishStatus" value={v.publishStatus} options={publishOptions} />
          )}
        </Field>
        {canPublish && (
          <label className="flex items-center gap-2.5 text-sm text-charcoal">
            <input type="checkbox" name="isFeatured" defaultChecked={v.isFeatured} className="h-4 w-4 accent-[#153B2F]" />
            Feature on the homepage
          </label>
        )}
      </Section>

      <Section title="Search appearance" note="Optional — sensible defaults are generated from the title and locality.">
        <Field label="URL slug" htmlFor="slug" error={e.slug} hint="Changing this on a live listing breaks old links." className="md:col-span-2">
          <input id="slug" name="slug" defaultValue={v.slug} className={inputClass} placeholder="generated automatically" />
        </Field>
        <Field label="SEO title" htmlFor="seoTitle" error={e.seoTitle} hint="Up to 70 characters.">
          <input id="seoTitle" name="seoTitle" defaultValue={v.seoTitle} maxLength={70} className={inputClass} />
        </Field>
        <Field label="SEO description" htmlFor="seoDescription" error={e.seoDescription} hint="Up to 170 characters.">
          <input id="seoDescription" name="seoDescription" defaultValue={v.seoDescription} maxLength={170} className={inputClass} />
        </Field>
      </Section>

      {canPrivate && (
        <Section title="Internal notes" note="Private to the team. Never shown on the website.">
          <Field label="Notes" htmlFor="internalNotes" error={e.internalNotes} className="md:col-span-2">
            <textarea id="internalNotes" name="internalNotes" rows={4} defaultValue={v.internalNotes} className={inputClass} />
          </Field>
        </Section>
      )}

      <div className="sticky bottom-4 z-10 flex items-center justify-end gap-3 rounded-2xl border border-[#ebe6dc] bg-white/85 p-3 shadow-[0_10px_30px_-12px_rgba(14,43,34,0.25)] backdrop-blur-xl">
        <span className="mr-auto pl-2 text-sm text-muted">{v.code ? `Editing ${v.code}` : "New listing — saved as you choose under Publishing"}</span>
        <button type="submit" disabled={pending} className={adminButton("primary")}>
          {pending ? "Saving…" : v.id ? "Save changes" : "Create listing"}
        </button>
      </div>
    </form>
  );
}
