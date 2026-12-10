"use client";

import { useActionState } from "react";
import { saveSettingsAction, type SettingsState } from "./actions";
import { Field, inputClass, adminButton } from "@/components/admin/ui";
import type { SiteSettings } from "@/lib/settings";

function Group({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#ebe6dc] bg-white p-5 md:p-6">
      <h2 className="text-[0.95rem] font-semibold text-charcoal">{title}</h2>
      {note && <p className="mt-0.5 text-xs text-muted">{note}</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  );
}

export function SettingsForm({ s }: { s: SiteSettings }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettingsAction, {});
  const e = state.fieldErrors ?? {};
  const text = (name: keyof SiteSettings | string, label: string, value: string, hint?: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field label={label} htmlFor={name} error={e[name]} hint={hint}>
      <input id={name} name={name} defaultValue={value} className={inputClass} {...props} />
    </Field>
  );
  return (
    <form action={action} className="space-y-6">
      {state.message && (
        <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${state.ok ? "border-[#cfe6da] bg-[#eef7f2] text-[#155c3f]" : "border-[#f2c9c7] bg-[#fdf0ef] text-[#a3302f]"}`}>
          {state.message}
        </p>
      )}
      <Group title="Contact details" note="Shown in the header, footer, contact page and structured data. Anything left empty stays hidden.">
        {text("phone", "Phone", s.phone, "Used for the Call buttons.", { type: "tel" })}
        {text("whatsapp", "WhatsApp number", s.whatsapp, "If empty, the phone number is used.", { type: "tel" })}
        {text("email", "Public email", s.email, undefined, { type: "email" })}
        {text("hours", "Opening hours", s.hours, "e.g. Mon–Sat, 10 am – 7 pm")}
        <Field label="Office address" htmlFor="address" error={e.address} className="md:col-span-2">
          <textarea id="address" name="address" rows={3} defaultValue={s.address} className={inputClass} />
        </Field>
        {text("addressLocality", "City / locality", s.addressLocality, "e.g. New Delhi")}
        {text("postalCode", "PIN code", s.postalCode)}
        {text("mapUrl", "Google Maps link", s.mapUrl, "https:// link to your Google Business location.")}
        {text("whatsappGreeting", "WhatsApp greeting", s.whatsappGreeting, "Pre-filled message when a visitor taps WhatsApp.")}
      </Group>

      <Group title="Credentials" note="Only enter verified facts. These appear on the About page, footer and in search results.">
        {text("reraNumber", "RERA agent registration number", s.reraNumber)}
        {text("foundingYear", "Year established", s.foundingYear, undefined, { inputMode: "numeric", maxLength: 4 })}
      </Group>

      <Group title="Social profiles" note="Full https:// links. Used in the footer and as sameAs links for Google.">
        {text("social_instagram", "Instagram", s.social.instagram)}
        {text("social_facebook", "Facebook", s.social.facebook)}
        {text("social_linkedin", "LinkedIn", s.social.linkedin)}
        {text("social_youtube", "YouTube", s.social.youtube)}
        {text("social_x", "X (Twitter)", s.social.x)}
        {text("social_googleBusiness", "Google Business Profile", s.social.googleBusiness)}
      </Group>

      <Group title="Operations">
        {text("notificationEmail", "New-lead email alerts to", s.notificationEmail, "Comma-separated. Requires RESEND_API_KEY and EMAIL_FROM on the server.")}
        {text("reverifyDays", "Re-verify live listings every (days)", String(s.reverifyDays), undefined, { inputMode: "numeric" })}
      </Group>

      <Group title="Analytics & search engines" note="Paste the IDs from Google Analytics, Tag Manager, Search Console and Bing Webmaster Tools. Changes go live within a few minutes.">
        {text("gaId", "Google Analytics 4 measurement ID", s.gaId, "Looks like G-XXXXXXXXXX. Use this or Tag Manager, not both for the same property.")}
        {text("gtmId", "Google Tag Manager container ID", s.gtmId, "Looks like GTM-XXXXXXX.")}
        {text("googleVerification", "Google Search Console verification", s.googleVerification, "From the HTML-tag method: only the content=\"…\" value.")}
        {text("bingVerification", "Bing Webmaster verification", s.bingVerification, "From the meta-tag method: only the content value.")}
      </Group>

      <div className="sticky bottom-4 flex justify-end rounded-2xl border border-[#ebe6dc] bg-white/85 p-3 backdrop-blur-xl">
        <button type="submit" disabled={pending} className={adminButton("primary")}>
          {pending ? "Saving…" : "Save settings"}
        </button>
      </div>
    </form>
  );
}
