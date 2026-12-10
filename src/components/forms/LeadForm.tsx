"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  BUY_BUDGETS,
  CONFIGURATIONS,
  FURNISHING,
  PROPERTY_TYPES,
  RENT_BUDGETS,
  TIMELINES,
} from "@/lib/constants";
import type { OptionGroup } from "@/content/options";
import type { LeadForm as LeadFormKind } from "@/lib/leads/schema";
import { normalisePhone } from "@/lib/phone";
import { getAttribution, track } from "@/lib/analytics";
import { Button } from "@/components/ui/Button";
import { IconCheck, IconLock, IconWhatsApp } from "@/components/ui/icons";

type Intent = "buy" | "sell" | "rent" | "rent-out" | "lease";

export interface LeadValues {
  intent: Intent | "";
  name: string;
  phone: string;
  email: string;
  localitySlug: string;
  localityText: string;
  propertyType: string;
  budget: string;
  budgetText: string;
  configuration: string;
  areaText: string;
  timeline: string;
  moveInDate: string;
  preferredDate: string;
  furnishing: string;
  company: string;
  requirements: string;
}

type FieldKey = keyof LeadValues;

const EMPTY: LeadValues = {
  intent: "",
  name: "",
  phone: "",
  email: "",
  localitySlug: "",
  localityText: "",
  propertyType: "",
  budget: "",
  budgetText: "",
  configuration: "",
  areaText: "",
  timeline: "",
  moveInDate: "",
  preferredDate: "",
  furnishing: "",
  company: "",
  requirements: "",
};

const INTENT_CHOICES: Record<string, { value: Intent; label: string }[]> = {
  brief: [
    { value: "buy", label: "Buy" },
    { value: "rent", label: "Rent" },
    { value: "sell", label: "Sell" },
    { value: "rent-out", label: "Rent out" },
    { value: "lease", label: "Commercial lease" },
  ],
  seller: [
    { value: "sell", label: "Sell my property" },
    { value: "rent-out", label: "Rent it out" },
  ],
  commercial: [
    { value: "lease", label: "Lease / rent" },
    { value: "buy", label: "Buy" },
  ],
};

function fieldsFor(form: LeadFormKind, intent: Intent | ""): FieldKey[] {
  switch (form) {
    case "buyer":
      return ["localitySlug", "propertyType", "budget", "configuration", "timeline", "name", "phone", "email", "requirements"];
    case "tenant":
      return ["localitySlug", "propertyType", "budget", "configuration", "furnishing", "moveInDate", "name", "phone", "email", "requirements"];
    case "seller":
    case "landlord":
      return ["localitySlug", "propertyType", "areaText", "configuration", "budgetText", "name", "phone", "email", "requirements"];
    case "commercial":
      return ["localitySlug", "propertyType", "areaText", "budgetText", "company", "name", "phone", "email", "requirements"];
    case "site_visit":
      return ["name", "phone", "preferredDate", "requirements"];
    case "callback":
      return ["name", "phone"];
    case "general":
      return ["name", "phone", "email", "requirements"];
    case "brief":
      if (intent === "sell" || intent === "rent-out") return ["localitySlug", "propertyType", "areaText", "budgetText", "name", "phone", "email", "requirements"];
      if (intent === "lease") return ["localitySlug", "propertyType", "areaText", "budgetText", "company", "name", "phone", "email", "requirements"];
      return ["localitySlug", "propertyType", "budget", "timeline", "name", "phone", "email", "requirements"];
  }
}

const OWNER = (form: LeadFormKind, intent: Intent | "") => form === "seller" || form === "landlord" || intent === "sell" || intent === "rent-out";

export interface LeadFormProps {
  form: LeadFormKind;
  localityGroups: OptionGroup[];
  defaults?: Partial<LeadValues>;
  propertyId?: string;
  propertyLabel?: string;
  title?: string;
  description?: ReactNode;
  submitLabel?: string;
  tone?: "light" | "dark";
  whatsappNumber?: string | null;
  className?: string;
  /** Analytics context, e.g. "home_hero" */
  placement?: string;
}

export function LeadForm({
  form,
  localityGroups,
  defaults,
  propertyId,
  propertyLabel,
  title,
  description,
  submitLabel,
  tone = "light",
  whatsappNumber,
  className = "",
  placement,
}: LeadFormProps) {
  const uid = useId();
  const initialIntent: Intent | "" =
    (defaults?.intent as Intent) ||
    (form === "seller" ? "sell" : form === "landlord" ? "rent-out" : form === "commercial" ? "lease" : form === "brief" ? "buy" : "");
  const [values, setValues] = useState<LeadValues>({ ...EMPTY, ...defaults, intent: initialIntent });
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const startedAt = useRef<number>(0);
  const started = useRef(false);
  const successRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const dark = tone === "dark";
  const labelCls = `mb-1.5 block text-sm font-medium ${dark ? "text-ivory/90" : "text-charcoal"}`;
  const errCls = "mt-1 text-xs font-medium text-error";
  const intent = values.intent;
  const owner = OWNER(form, intent);
  const fields = fieldsFor(form, intent);
  const isRentIntent = form === "tenant" || intent === "rent";
  const intentChoices = INTENT_CHOICES[form];

  const set = (k: FieldKey, v: string) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: "" }));
  };

  const onFirstInteract = () => {
    if (started.current) return;
    started.current = true;
    track("lead_form_start", { form, placement });
  };

  const typeOptions = PROPERTY_TYPES.filter((t) => {
    if (form === "commercial" || intent === "lease") return t.group === "commercial";
    if (form === "tenant" || intent === "rent") return t.group === "residential" || t.group === "commercial";
    return true;
  });

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (values.name.trim().length < 2) e.name = "Please enter your name.";
    if (!normalisePhone(values.phone)) e.phone = "Please enter a valid mobile number (10 digits, or with country code).";
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) e.email = "Please enter a valid email address.";
    if (!consent) e.consent = "Please agree to be contacted about your enquiry.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const clientErrors = validate();
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      setStatus("error");
      setMessage("Please check the highlighted fields.");
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setStatus("submitting");
    setMessage("");
    setErrors({});

    const payload: Record<string, unknown> = {
      form,
      consent: true,
      website: honeypot,
      startedAt: startedAt.current,
      sourcePage: typeof window !== "undefined" ? window.location.pathname + window.location.search : undefined,
      ...getAttribution(),
    };
    if (propertyId) payload.propertyId = propertyId;
    if (intent) payload.intent = intent;
    for (const k of [...fields, "localityText"] as FieldKey[]) {
      const v = values[k];
      if (typeof v === "string" && v.trim() && !(k === "localitySlug" && v === "other")) payload[k] = v.trim();
    }

    try {
      const res = await fetch("/api/leads/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; reference?: string; error?: string; fields?: Record<string, string> };
      if (res.ok && data.ok && data.reference) {
        setReference(data.reference);
        setStatus("success");
        const evParams = { form, placement, intent: intent || undefined, locality: values.localitySlug || undefined, property_type: values.propertyType || undefined, property_id: propertyId };
        track("lead_form_submit", evParams);
        if (owner) track("property_owner_submit", evParams);
        if (form === "site_visit") track("site_visit_request", evParams);
      } else {
        setErrors(data.fields ?? {});
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
        requestAnimationFrame(() => errorRef.current?.focus());
      }
    } catch {
      setStatus("error");
      setMessage("We could not reach the server. Please check your connection and try again.");
      requestAnimationFrame(() => errorRef.current?.focus());
    }
  }

  if (status === "success") {
    const first = values.name.trim().split(/\s+/)[0];
    const waDigits = (whatsappNumber ?? "").replace(/\D/g, "");
    const waHref =
      waDigits.length >= 10
        ? `https://wa.me/${waDigits}?text=${encodeURIComponent(`Hello Om Sai Associates, my enquiry reference is ${reference}.`)}`
        : null;
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className={`rounded-[var(--radius-card)] p-6 outline-none md:p-8 ${dark ? "bg-forest-soft/60 text-ivory" : "bg-white"} ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
          <IconCheck size={26} />
        </div>
        <h3 className={`mt-5 font-display text-2xl ${dark ? "text-ivory" : "text-forest"}`}>Thank you{first ? `, ${first}` : ""}.</h3>
        <p className={`mt-2 ${dark ? "text-ivory/80" : "text-muted"}`}>
          Your enquiry has been received. Your reference number is{" "}
          <strong className={dark ? "text-champagne" : "text-forest"}>{reference}</strong>.
        </p>
        <ol className={`mt-5 space-y-2 text-sm ${dark ? "text-ivory/80" : "text-charcoal"}`}>
          <li className="flex gap-2"><span className="text-champagne">1.</span> A consultant reviews your {owner ? "property details" : "requirement"}.</li>
          <li className="flex gap-2"><span className="text-champagne">2.</span> We call you on the number you shared to understand the details.</li>
          <li className="flex gap-2"><span className="text-champagne">3.</span> {owner ? "We agree how you would like the property marketed." : "We share options that genuinely match — verified before we send them."}</li>
        </ol>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("click_whatsapp", { location: "form_success", form })}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1f7a4d] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#186640]"
          >
            <IconWhatsApp size={18} /> Continue on WhatsApp
          </a>
        )}
      </div>
    );
  }

  const fieldId = (k: string) => `${uid}-${k}`;
  const errId = (k: string) => `${uid}-${k}-err`;
  const a11y = (k: string) => ({
    id: fieldId(k),
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? errId(k) : undefined,
  });
  const Err = ({ k }: { k: string }) =>
    errors[k] ? (
      <p id={errId(k)} className={errCls}>
        {errors[k]}
      </p>
    ) : null;

  const renderField = (k: FieldKey) => {
    switch (k) {
      case "localitySlug":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              {owner ? "Property locality" : "Preferred locality"}
            </label>
            <select {...a11y(k)} className="field" value={values.localitySlug} onChange={(e) => set("localitySlug", e.target.value)}>
              <option value="">{owner ? "Select locality" : "Any / not sure yet"}</option>
              {localityGroups.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value="other">Other locality…</option>
            </select>
            {values.localitySlug === "other" && (
              <input
                aria-label="Locality name"
                className="field mt-2"
                placeholder="Type the locality or sector"
                value={values.localityText}
                maxLength={120}
                onChange={(e) => set("localityText", e.target.value)}
              />
            )}
            <Err k={k} />
          </div>
        );
      case "propertyType":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Property type
            </label>
            <select {...a11y(k)} className="field" value={values.propertyType} onChange={(e) => set("propertyType", e.target.value)}>
              <option value="">{owner ? "Select type" : "Any type"}</option>
              {typeOptions.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <Err k={k} />
          </div>
        );
      case "budget": {
        const list = isRentIntent ? RENT_BUDGETS : BUY_BUDGETS;
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              {isRentIntent ? "Monthly budget" : "Budget"}
            </label>
            <select {...a11y(k)} className="field" value={values.budget} onChange={(e) => set("budget", e.target.value)}>
              <option value="">Flexible / not sure</option>
              {list.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
            <Err k={k} />
          </div>
        );
      }
      case "budgetText": {
        const label =
          form === "commercial" || intent === "lease"
            ? "Budget (optional)"
            : intent === "rent-out" || form === "landlord"
              ? "Expected monthly rent (optional)"
              : "Expected price (optional)";
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              {label}
            </label>
            <input {...a11y(k)} className="field" value={values.budgetText} maxLength={80} placeholder={owner ? "e.g. ₹4.5 Cr, negotiable" : "e.g. ₹3 L / month"} onChange={(e) => set("budgetText", e.target.value)} />
            <Err k={k} />
          </div>
        );
      }
      case "configuration":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Configuration
            </label>
            <select {...a11y(k)} className="field" value={values.configuration} onChange={(e) => set("configuration", e.target.value)}>
              <option value="">{owner ? "Select" : "Any"}</option>
              {CONFIGURATIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Err k={k} />
          </div>
        );
      case "areaText":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              {form === "commercial" || intent === "lease" ? "Required area" : "Approximate area (optional)"}
            </label>
            <input
              {...a11y(k)}
              className="field"
              value={values.areaText}
              maxLength={80}
              placeholder={form === "commercial" || intent === "lease" ? "e.g. 1,500 sq ft carpet" : "e.g. 250 sq yd plot / 1,800 sq ft"}
              onChange={(e) => set("areaText", e.target.value)}
            />
            <Err k={k} />
          </div>
        );
      case "timeline":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Timeline
            </label>
            <select {...a11y(k)} className="field" value={values.timeline} onChange={(e) => set("timeline", e.target.value)}>
              <option value="">Select</option>
              {TIMELINES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <Err k={k} />
          </div>
        );
      case "furnishing":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Furnishing
            </label>
            <select {...a11y(k)} className="field" value={values.furnishing} onChange={(e) => set("furnishing", e.target.value)}>
              <option value="">Any</option>
              {FURNISHING.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
            <Err k={k} />
          </div>
        );
      case "moveInDate":
      case "preferredDate":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              {k === "moveInDate" ? "Move-in date" : "Preferred visit date (optional)"}
            </label>
            <input {...a11y(k)} type="date" className="field" value={values[k]} min={new Date().toISOString().slice(0, 10)} onChange={(e) => set(k, e.target.value)} />
            <Err k={k} />
          </div>
        );
      case "company":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Company (optional)
            </label>
            <input {...a11y(k)} className="field" value={values.company} maxLength={120} autoComplete="organization" onChange={(e) => set("company", e.target.value)} />
            <Err k={k} />
          </div>
        );
      case "name":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Your name <span className="text-error">*</span>
            </label>
            <input {...a11y(k)} className="field" value={values.name} maxLength={80} autoComplete="name" required onChange={(e) => set("name", e.target.value)} />
            <Err k={k} />
          </div>
        );
      case "phone":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Mobile number <span className="text-error">*</span>
            </label>
            <input
              {...a11y(k)}
              type="tel"
              inputMode="tel"
              className="field"
              value={values.phone}
              maxLength={20}
              autoComplete="tel"
              placeholder="10-digit mobile or +country code"
              required
              onChange={(e) => set("phone", e.target.value)}
            />
            <Err k={k} />
          </div>
        );
      case "email":
        return (
          <div key={k}>
            <label htmlFor={fieldId(k)} className={labelCls}>
              Email (optional)
            </label>
            <input {...a11y(k)} type="email" className="field" value={values.email} maxLength={120} autoComplete="email" onChange={(e) => set("email", e.target.value)} />
            <Err k={k} />
          </div>
        );
      case "requirements":
        return (
          <div key={k} className="md:col-span-2">
            <label htmlFor={fieldId(k)} className={labelCls}>
              {owner ? "About the property (optional)" : form === "commercial" || intent === "lease" ? "Business requirement (optional)" : form === "site_visit" ? "Message (optional)" : "Anything else we should know? (optional)"}
            </label>
            <textarea
              {...a11y(k)}
              className="field min-h-[96px] resize-y"
              value={values.requirements}
              maxLength={2000}
              placeholder={owner ? "Floor, facing, parking, age of building, current status…" : "Must-haves, preferred blocks, parking, schools, office location…"}
              onChange={(e) => set("requirements", e.target.value)}
            />
            <Err k={k} />
          </div>
        );
      default:
        return null;
    }
  };

  const submitting = status === "submitting";

  return (
    <form noValidate onSubmit={onSubmit} onFocusCapture={onFirstInteract} className={className} aria-describedby={title ? `${uid}-title` : undefined}>
      {title && (
        <h3 id={`${uid}-title`} className={`font-display text-2xl ${dark ? "text-ivory" : "text-forest"}`}>
          {title}
        </h3>
      )}
      {description && <div className={`mt-2 text-sm leading-relaxed ${dark ? "text-ivory/75" : "text-muted"}`}>{description}</div>}
      {propertyLabel && (
        <p className={`mt-3 rounded-xl px-3 py-2 text-sm ${dark ? "bg-ivory/10 text-ivory" : "bg-ivory text-forest"}`}>
          Regarding: <strong>{propertyLabel}</strong>
        </p>
      )}

      {intentChoices && (
        <fieldset className="mt-5">
          <legend className={labelCls}>{form === "brief" ? "I want to" : "What would you like to do?"}</legend>
          <div className="flex flex-wrap gap-2">
            {intentChoices.map((c) => {
              const active = intent === c.value;
              return (
                <label
                  key={c.value}
                  className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-champagne ${
                    active
                      ? "border-forest bg-forest text-white"
                      : dark
                        ? "border-ivory/30 text-ivory hover:border-ivory/60"
                        : "border-border bg-white text-charcoal hover:border-forest/40"
                  }`}
                >
                  <input
                    type="radio"
                    name={`${uid}-intent`}
                    value={c.value}
                    checked={active}
                    onChange={() => setValues((v) => ({ ...v, intent: c.value, budget: "", propertyType: "" }))}
                    className="sr-only"
                  />
                  {c.label}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">{fields.map(renderField)}</div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} name="website" />
        </label>
      </div>

      <div className="mt-5">
        <label className={`flex items-start gap-3 text-sm ${dark ? "text-ivory/80" : "text-muted"}`}>
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (errors.consent) setErrors((x) => ({ ...x, consent: "" }));
            }}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? errId("consent") : undefined}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#153B2F]"
          />
          <span>
            I agree to be contacted by Om Sai Associates by phone, WhatsApp or email about this enquiry. See our{" "}
            <Link href="/privacy-policy/" className="underline underline-offset-2">
              privacy policy
            </Link>
            .
          </span>
        </label>
        <Err k="consent" />
      </div>

      {status === "error" && message && (
        <p ref={errorRef} tabIndex={-1} role="alert" className="mt-4 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error outline-none">
          {message}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" variant={dark ? "gold" : "primary"} disabled={submitting} aria-busy={submitting}>
          {submitting ? "Sending…" : (submitLabel ?? "Send enquiry")}
        </Button>
        <p className={`flex items-center gap-1.5 text-xs ${dark ? "text-ivory/60" : "text-muted"}`}>
          <IconLock size={14} /> Your details are never shared publicly.
        </p>
      </div>
    </form>
  );
}
