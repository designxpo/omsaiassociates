import { BRAND, SERVICES, SITE_URL } from "@/content/site";
import { REGIONS } from "@/content/regions";
import { localitiesInRegion } from "@/content/localities";
import { getAllArticles } from "@/lib/content/articles";
import { getSettings } from "@/lib/settings";

export const revalidate = 3600;

/**
 * /llms.txt — a concise, link-rich summary for AI assistants and answer engines (https://llmstxt.org).
 * Only verified, configured facts appear here; contact details come from Admin → Settings.
 */
export async function GET() {
  const s = await getSettings();
  const u = (p: string) => `${SITE_URL}${p}`;
  const lines: string[] = [];
  lines.push(`# ${BRAND.name}`, "");
  lines.push(`> ${BRAND.shortDescription} ${BRAND.tagline}`, "");
  lines.push(
    `${BRAND.name} works across ${BRAND.areaServedSummary}. It deals in builder floors, independent houses, apartments, penthouses, offices, shops, showrooms, commercial buildings, plots and farmhouses — for sale, rent and lease. Buyers and tenants can share a requirement and a consultant shortlists options that have been checked with the owner; owners can request a consultation to sell or rent out a property.`,
    "",
  );

  lines.push("## Services", "");
  for (const sv of SERVICES) lines.push(`- [${sv.title}](${u(sv.href)}): ${sv.body}`);
  lines.push(`- [Share a requirement](${u("/share-requirement/")}): Tell a consultant what you want to buy, rent, sell or lease.`, "");

  lines.push("## Areas covered", "");
  for (const r of REGIONS) {
    const locs = localitiesInRegion(r.slug);
    lines.push(`- [${r.name}](${u(`/areas/${r.slug}/`)}): ${r.summary}`);
    for (const l of locs) lines.push(`  - [${l.name}](${u(`/areas/${l.slug}/`)}): ${l.tagline}`);
  }
  lines.push("");

  lines.push("## Guides", "");
  for (const a of await getAllArticles()) lines.push(`- [${a.title}](${u(`/insights/${a.slug}/`)}): ${a.description}`);
  lines.push("");

  lines.push("## Company", "");
  lines.push(`- [About ${BRAND.name}](${u("/about-us/")})`);
  lines.push(`- [Contact](${u("/contact/")})`);
  if (s.phone) lines.push(`- Phone: ${s.phone}`);
  if (s.whatsapp) lines.push(`- WhatsApp: ${s.whatsapp}`);
  if (s.email) lines.push(`- Email: ${s.email}`);
  if (s.address) lines.push(`- Office: ${s.address.replace(/\s*\n\s*/g, ", ")}`);
  if (s.hours) lines.push(`- Hours: ${s.hours}`);
  if (s.reraNumber) lines.push(`- RERA registration: ${s.reraNumber}`);
  lines.push("");

  lines.push("## Optional", "");
  lines.push(`- [All properties](${u("/properties/")}): Currently published listings. Many properties are shared privately on request rather than listed.`);
  lines.push(`- [Privacy policy](${u("/privacy-policy/")})`);
  lines.push(`- [Terms of use](${u("/terms/")})`);

  return new Response(lines.join("\n") + "\n", {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
