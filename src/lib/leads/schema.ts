import { z } from "zod";
import { PROPERTY_TYPE_VALUES, TIMELINES } from "@/lib/constants";

export const LEAD_FORMS = ["buyer", "tenant", "seller", "landlord", "commercial", "general", "site_visit", "brief", "callback"] as const;
export type LeadForm = (typeof LEAD_FORMS)[number];

export { normalisePhone } from "@/lib/phone";
import { normalisePhone } from "@/lib/phone";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const leadInputSchema = z.object({
  form: z.enum(LEAD_FORMS),
  name: z.string().trim().min(2, "Please enter your name.").max(80, "Name is too long."),
  phone: z
    .string()
    .trim()
    .min(8, "Please enter a valid phone number.")
    .max(20, "Please enter a valid phone number.")
    .refine((v) => normalisePhone(v) !== null, "Please enter a valid mobile number (10 digits, or with country code)."),
  email: z
    .string()
    .trim()
    .max(120)
    .optional()
    .refine((v) => !v || z.email().safeParse(v).success, "Please enter a valid email address.")
    .transform((v) => (v ? v.toLowerCase() : undefined)),
  intent: z.enum(["buy", "sell", "rent", "rent-out", "lease"]).optional(),
  localitySlug: optionalText(80),
  localityText: optionalText(120),
  propertyType: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || v === "commercial" || v === "any" || (PROPERTY_TYPE_VALUES as readonly string[]).includes(v), "Unknown property type.")
    .transform((v) => (v && v !== "any" ? v : undefined)),
  budget: optionalText(40),
  budgetText: optionalText(80),
  configuration: optionalText(40),
  areaText: optionalText(80),
  timeline: z
    .string()
    .optional()
    .refine((v) => !v || TIMELINES.some((t) => t.value === v), "Unknown timeline.")
    .transform((v) => (v ? v : undefined)),
  moveInDate: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Please choose a valid date.")
    .transform((v) => (v ? v : undefined)),
  preferredDate: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Please choose a valid date.")
    .transform((v) => (v ? v : undefined)),
  furnishing: optionalText(40),
  company: optionalText(120),
  requirements: optionalText(2000),
  propertyId: z
    .string()
    .optional()
    .refine((v) => !v || /^[0-9a-f-]{36}$/i.test(v), "Invalid property reference.")
    .transform((v) => (v ? v : undefined)),
  consent: z.literal(true, { error: "Please agree to be contacted about your enquiry." }),
  // Anti-spam
  website: z.string().max(200).optional(), // honeypot — must stay empty
  startedAt: z.number().optional(),
  // Attribution
  sourcePage: optionalText(500),
  referrer: optionalText(500),
  utmSource: optionalText(120),
  utmMedium: optionalText(120),
  utmCampaign: optionalText(200),
  utmTerm: optionalText(200),
  utmContent: optionalText(200),
  gclid: optionalText(300),
});

export type LeadInput = z.input<typeof leadInputSchema>;
export type ParsedLeadInput = z.output<typeof leadInputSchema>;

/** Flatten zod issues into { field: message } for the form UI. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
