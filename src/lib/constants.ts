// Shared, framework-free domain constants. Safe to import from client and server.

export const PROPERTY_TYPES = [
  { value: "builder-floor", label: "Builder Floor", plural: "Builder Floors", group: "residential" },
  { value: "independent-house", label: "Independent House / Bungalow", plural: "Independent Houses & Bungalows", group: "residential" },
  { value: "apartment", label: "Apartment / Flat", plural: "Apartments & Flats", group: "residential" },
  { value: "penthouse", label: "Penthouse", plural: "Penthouses", group: "residential" },
  { value: "commercial-office", label: "Office Space", plural: "Office Spaces", group: "commercial" },
  { value: "commercial-retail", label: "Shop / Retail", plural: "Shops & Retail", group: "commercial" },
  { value: "commercial-showroom", label: "Showroom", plural: "Showrooms", group: "commercial" },
  { value: "commercial-building", label: "Commercial Building", plural: "Commercial Buildings", group: "commercial" },
  { value: "plot", label: "Plot / Land", plural: "Plots & Land", group: "land" },
  { value: "farmhouse", label: "Farmhouse", plural: "Farmhouses", group: "land" },
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number]["value"];
export const PROPERTY_TYPE_VALUES = PROPERTY_TYPES.map((t) => t.value) as [PropertyType, ...PropertyType[]];
export const COMMERCIAL_TYPES: PropertyType[] = PROPERTY_TYPES.filter((t) => t.group === "commercial").map((t) => t.value);

export function propertyTypeLabel(value: string | null | undefined): string {
  return PROPERTY_TYPES.find((t) => t.value === value)?.label ?? (value ? value.replace(/-/g, " ") : "");
}

/** Category cards on the homepage map to these filter values. */
export const PROPERTY_CATEGORIES = [
  { key: "builder-floor", title: "Builder Floors", query: "type=builder-floor", blurb: "Low-rise floors in established colonies — the signature South Delhi home." },
  { key: "independent-house", title: "Independent Houses & Bungalows", query: "type=independent-house", blurb: "Standalone homes and kothis on their own plot, for families who want space." },
  { key: "apartment", title: "Apartments & Flats", query: "type=apartment", blurb: "Gated societies and DDA/group-housing flats across Delhi, Gurugram and Noida." },
  { key: "commercial", title: "Commercial Properties", query: "type=commercial", blurb: "Offices, shops, showrooms and buildings for owners, occupiers and investors." },
  { key: "plot", title: "Plots & Land", query: "type=plot", blurb: "Residential plots for rebuild or redevelopment, checked for title and use." },
  { key: "farmhouse", title: "Farmhouses", query: "type=farmhouse", blurb: "Weekend and full-time farmhouses on the southern fringe of Delhi and in the NCR." },
] as const;

export const TRANSACTION_TYPES = [
  { value: "sale", label: "For Sale", intent: "buy" },
  { value: "rent", label: "For Rent", intent: "rent" },
  { value: "lease", label: "For Lease", intent: "lease" },
] as const;
export type TransactionType = (typeof TRANSACTION_TYPES)[number]["value"];

export const INTENTS = [
  { value: "buy", label: "Buy", transaction: "sale" },
  { value: "rent", label: "Rent", transaction: "rent" },
  { value: "lease", label: "Lease", transaction: "lease" },
] as const;
export type SearchIntent = (typeof INTENTS)[number]["value"];

export function intentToTransaction(intent: string | undefined | null): TransactionType | null {
  return (INTENTS.find((i) => i.value === intent)?.transaction as TransactionType | undefined) ?? null;
}

export function transactionLabel(t: string): string {
  return TRANSACTION_TYPES.find((x) => x.value === t)?.label ?? t;
}

/** Budget presets in INR. `max: null` = no upper bound. */
export const BUY_BUDGETS = [
  { value: "0-10000000", label: "Up to ₹1 Cr", min: null, max: 10_000_000 },
  { value: "10000000-30000000", label: "₹1 – 3 Cr", min: 10_000_000, max: 30_000_000 },
  { value: "30000000-60000000", label: "₹3 – 6 Cr", min: 30_000_000, max: 60_000_000 },
  { value: "60000000-100000000", label: "₹6 – 10 Cr", min: 60_000_000, max: 100_000_000 },
  { value: "100000000-200000000", label: "₹10 – 20 Cr", min: 100_000_000, max: 200_000_000 },
  { value: "200000000-", label: "₹20 Cr+", min: 200_000_000, max: null },
] as const;

export const RENT_BUDGETS = [
  { value: "0-50000", label: "Up to ₹50,000 / month", min: null, max: 50_000 },
  { value: "50000-100000", label: "₹50,000 – 1 Lakh", min: 50_000, max: 100_000 },
  { value: "100000-200000", label: "₹1 – 2 Lakh", min: 100_000, max: 200_000 },
  { value: "200000-500000", label: "₹2 – 5 Lakh", min: 200_000, max: 500_000 },
  { value: "500000-", label: "₹5 Lakh+ / month", min: 500_000, max: null },
] as const;

export function parseBudget(value: string | null | undefined): { min: number | null; max: number | null } {
  if (!value) return { min: null, max: null };
  const [a, b] = value.split("-");
  const min = a ? Number(a) : null;
  const max = b ? Number(b) : null;
  return {
    min: min !== null && Number.isFinite(min) && min > 0 ? min : null,
    max: max !== null && Number.isFinite(max) && max > 0 ? max : null,
  };
}

export const FURNISHING = [
  { value: "unfurnished", label: "Unfurnished" },
  { value: "semi-furnished", label: "Semi-furnished" },
  { value: "fully-furnished", label: "Fully furnished" },
] as const;

export const AREA_UNITS = [
  { value: "sq-ft", label: "sq ft" },
  { value: "sq-yd", label: "sq yd" },
  { value: "sq-m", label: "sq m" },
  { value: "acre", label: "acre" },
] as const;

export const AVAILABILITY = [
  { value: "available", label: "Available" },
  { value: "under-offer", label: "Under offer" },
  { value: "sold", label: "Sold" },
  { value: "rented", label: "Rented" },
  { value: "leased", label: "Leased" },
  { value: "off-market", label: "Off market" },
] as const;

export const PUBLISH_STATUS = [
  { value: "draft", label: "Draft" },
  { value: "pending_review", label: "Pending review" },
  { value: "published", label: "Published" },
  { value: "on_hold", label: "On hold" },
  { value: "archived", label: "Archived" },
] as const;

export const LEAD_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "shortlisted", label: "Shortlisted" },
  { value: "site_visit_scheduled", label: "Site visit scheduled" },
  { value: "site_visit_completed", label: "Site visit completed" },
  { value: "negotiation", label: "Negotiation" },
  { value: "closed_won", label: "Closed — won" },
  { value: "closed_lost", label: "Closed — lost" },
  { value: "on_hold", label: "On hold" },
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number]["value"];
export const LEAD_STATUS_VALUES = LEAD_STATUSES.map((s) => s.value) as [LeadStatus, ...LeadStatus[]];

export const LEAD_TYPES = [
  { value: "buyer", label: "Buyer" },
  { value: "tenant", label: "Tenant" },
  { value: "seller", label: "Seller" },
  { value: "landlord", label: "Landlord" },
  { value: "commercial", label: "Commercial" },
  { value: "general", label: "General" },
] as const;
export type LeadType = (typeof LEAD_TYPES)[number]["value"];
export const LEAD_TYPE_VALUES = LEAD_TYPES.map((s) => s.value) as [LeadType, ...LeadType[]];

export const LEAD_SOURCES = [
  { value: "website", label: "Website" },
  { value: "taco_ai", label: "Taco AI" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "phone", label: "Phone call" },
  { value: "walk_in", label: "Walk-in" },
  { value: "referral", label: "Referral" },
  { value: "broker", label: "Broker network" },
  { value: "portal", label: "Property portal" },
  { value: "other", label: "Other" },
] as const;

export const TIMELINES = [
  { value: "immediately", label: "Immediately" },
  { value: "within-1-month", label: "Within a month" },
  { value: "1-3-months", label: "1 – 3 months" },
  { value: "3-6-months", label: "3 – 6 months" },
  { value: "exploring", label: "Just exploring" },
] as const;

export const CONFIGURATIONS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "5+ BHK", "Studio", "Not applicable"] as const;

export const ROLES = [
  { value: "super_admin", label: "Super admin" },
  { value: "admin", label: "Admin" },
  { value: "agent", label: "Agent / Staff" },
  { value: "editor", label: "Content editor" },
] as const;
export type Role = (typeof ROLES)[number]["value"];

export function labelOf<T extends readonly { value: string; label: string }[]>(list: T, value: string | null | undefined): string {
  return list.find((x) => x.value === value)?.label ?? value ?? "";
}

/* ------------------------------------------------------------------ mini CRM */

export const ACTIVITY_TYPES = [
  { value: "note", label: "Note" },
  { value: "call", label: "Call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
  { value: "meeting", label: "Meeting" },
] as const;

export const CALL_OUTCOMES = [
  { value: "connected", label: "Connected" },
  { value: "no_answer", label: "No answer" },
  { value: "busy", label: "Busy / call back" },
  { value: "switched_off", label: "Switched off" },
  { value: "wrong_number", label: "Wrong number" },
] as const;

export const LOST_REASONS = [
  { value: "budget", label: "Budget mismatch" },
  { value: "bought_elsewhere", label: "Bought / rented elsewhere" },
  { value: "not_responding", label: "Not responding" },
  { value: "plans_changed", label: "Plans changed" },
  { value: "no_inventory", label: "No matching property" },
  { value: "spam", label: "Spam / not genuine" },
  { value: "other", label: "Other" },
] as const;

export const VISIT_STATUSES = [
  { value: "scheduled", label: "Scheduled" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "no_show", label: "No-show" },
] as const;

export const SHORTLIST_STATUSES = [
  { value: "suggested", label: "To share" },
  { value: "shared", label: "Shared" },
  { value: "interested", label: "Interested" },
  { value: "not_interested", label: "Not interested" },
] as const;

/** Pipeline columns, in order. Closed stages sit at the end of the board. */
export const PIPELINE: { value: LeadStatus; label: string }[] = LEAD_STATUSES.filter((s) => s.value !== "on_hold").map((s) => ({ ...s }));
