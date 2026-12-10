"use client";

/**
 * Analytics events (GA4 via gtag, or GTM via dataLayer). Never pass personal data —
 * no names, phone numbers or emails. Only property IDs, types, intents and localities.
 */
export type AnalyticsEvent =
  | "property_search"
  | "property_view"
  | "click_call"
  | "click_whatsapp"
  | "lead_form_start"
  | "lead_form_submit"
  | "property_owner_submit"
  | "site_visit_request"
  | "filter_apply";

type Params = Record<string, string | number | boolean | null | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function track(event: AnalyticsEvent, params: Params = {}) {
  if (typeof window === "undefined") return;
  const clean: Params = {};
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") clean[k] = v;
  try {
    if (typeof window.gtag === "function") window.gtag("event", event, clean);
    else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event, ...clean });
  } catch {
    /* analytics must never break the page */
  }
}

/** First-touch attribution stored for the session (UTM + gclid + landing page). */
export function getAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const KEY = "osa_attr";
    const existing = sessionStorage.getItem(KEY);
    if (existing) return JSON.parse(existing);
    const sp = new URLSearchParams(window.location.search);
    const attr: Record<string, string> = {};
    for (const [param, key] of [
      ["utm_source", "utmSource"],
      ["utm_medium", "utmMedium"],
      ["utm_campaign", "utmCampaign"],
      ["utm_term", "utmTerm"],
      ["utm_content", "utmContent"],
      ["gclid", "gclid"],
    ] as const) {
      const v = sp.get(param);
      if (v) attr[key] = v.slice(0, 200);
    }
    if (document.referrer && !document.referrer.startsWith(window.location.origin)) attr.referrer = document.referrer.slice(0, 500);
    sessionStorage.setItem(KEY, JSON.stringify(attr));
    return attr;
  } catch {
    return {};
  }
}
