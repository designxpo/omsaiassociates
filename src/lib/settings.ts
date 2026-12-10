import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { z } from "zod";
import { query } from "@/lib/db";

/**
 * Public business details live in the database (Admin → Settings), never in code,
 * so nothing unverified is published. Every field defaults to empty and the UI hides
 * what is not set.
 */
export const settingsSchema = z.object({
  phone: z.string().trim().max(30).default(""),
  whatsapp: z.string().trim().max(30).default(""),
  email: z.string().trim().max(120).default(""),
  address: z.string().trim().max(300).default(""),
  addressLocality: z.string().trim().max(80).default(""),
  postalCode: z.string().trim().max(12).default(""),
  mapUrl: z.string().trim().max(500).default(""),
  hours: z.string().trim().max(200).default(""),
  reraNumber: z.string().trim().max(80).default(""),
  foundingYear: z.string().trim().max(4).default(""),
  notificationEmail: z.string().trim().max(300).default(""),
  whatsappGreeting: z.string().trim().max(300).default("Hello Om Sai Associates, I'd like to discuss a property requirement."),
  reverifyDays: z.coerce.number().int().min(1).max(365).default(14),
  /** Analytics and search-console IDs. Empty falls back to the server's environment variables. */
  gaId: z.string().trim().max(30).regex(/^(G-[A-Z0-9]+)?$/i, "A GA4 ID looks like G-XXXXXXXXXX.").default(""),
  gtmId: z.string().trim().max(30).regex(/^(GTM-[A-Z0-9]+)?$/i, "A Tag Manager ID looks like GTM-XXXXXXX.").default(""),
  googleVerification: z.string().trim().max(120).regex(/^[A-Za-z0-9_-]*$/, "Paste only the content value of the Google meta tag.").default(""),
  bingVerification: z.string().trim().max(120).regex(/^[A-Za-z0-9_-]*$/, "Paste only the content value of the Bing meta tag.").default(""),
  social: z
    .object({
      instagram: z.string().trim().max(300).default(""),
      facebook: z.string().trim().max(300).default(""),
      linkedin: z.string().trim().max(300).default(""),
      youtube: z.string().trim().max(300).default(""),
      x: z.string().trim().max(300).default(""),
      googleBusiness: z.string().trim().max(300).default(""),
    })
    .default({ instagram: "", facebook: "", linkedin: "", youtube: "", x: "", googleBusiness: "" }),
});

export type SiteSettings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: SiteSettings = settingsSchema.parse({});

async function loadSettings(): Promise<SiteSettings> {
  try {
    const rows = await query<{ value: unknown }>("select value from site_settings where key = 'site'");
    const parsed = settingsSchema.safeParse(rows[0]?.value ?? {});
    return parsed.success ? parsed.data : DEFAULT_SETTINGS;
  } catch (err) {
    console.error("[settings] failed to load, using defaults:", (err as Error).message);
    return DEFAULT_SETTINGS;
  }
}

export const getSettings = unstable_cache(loadSettings, ["site-settings"], { tags: ["settings"], revalidate: 300 });

/** Uncached read for admin screens. */
export const getSettingsFresh = loadSettings;

export async function saveSettings(next: SiteSettings, actorId: string): Promise<void> {
  await query(
    `insert into site_settings (key, value, updated_by, updated_at) values ('site', $1::jsonb, $2, now())
     on conflict (key) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now()`,
    [JSON.stringify(next), actorId],
  );
  revalidateTag("settings");
}

export function sameAsLinks(s: SiteSettings): string[] {
  return Object.values(s.social).filter((v) => /^https?:\/\//.test(v));
}
