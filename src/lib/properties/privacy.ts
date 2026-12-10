/**
 * Keeps a published listing from revealing who owns it or exactly where it is.
 *
 * Om Sai Associates' value is the introduction: if a listing showed the owner's number or the house
 * number, a visitor could skip the consultancy (or hand the address to another broker). The public site
 * therefore shows only the locality, and this check blocks publishing when free-text fields contain
 * contact details or address-level detail.
 */

type Rule = { test: RegExp; reason: string };

const RULES: Rule[] = [
  { test: /[\w.+-]+@[\w-]+\.[\w.-]+/, reason: "an email address" },
  // Ten or more digits, optionally split by spaces, dots or hyphens (mobile and landline numbers).
  { test: /(?:\+?\d[\s.-]?){10,}/, reason: "a phone number" },
  { test: /\b(?:wa\.me|whatsapp\.com|t\.me|https?:\/\/|www\.)/i, reason: "a link or messaging handle" },
  // "House No. 24", "H.No 24", "Plot number 7", "Flat no: 302" — the word "no"/"number" is required, so "plot 300 sq yd" is fine.
  {
    test: /\b(?:house|h|plot|flat|kothi|shop|unit|door|khasra|property)[.\s]*(?:no|num|number)\b\.?\s*[:#-]?\s*\d+/i,
    reason: "a house, plot or flat number",
  },
  { test: /#\s?\d+/, reason: "a house, plot or flat number" },
  // Delhi-style door numbers: "M-24", "E 45", "B-1/23", "C2-104" (not highways such as NH-48).
  { test: /\b(?!NH|SH)[A-Z]{1,2}\d?\s?-\s?\d{1,4}(?:\/\d{1,4})?\b/, reason: "a door or block number (e.g. “M-24”)" },
  // "M Block", "E-Block" — an upper-case letter, so "a block away" is fine.
  { test: /\b[A-Z]{1,2}[\s-]?[Bb]lock\b/, reason: "the block name" },
  // "Block C", "Pocket 2", "Gali No 5", "Street 3" — an upper-case letter or a number must follow.
  { test: /\b(?:[Bb]lock|[Pp]ocket|[Gg]ali|[Ll]ane|[Ss]treet)\s*(?:[Nn]o\.?\s*)?(?:\d{1,3}|[A-Z]{1,2}\d?)\b/, reason: "the block, pocket or street" },
  // Honorific + capitalised name. "Dr" is left out: Delhi place names such as "Dr Mukherjee Nagar".
  { test: /\b(?:[Mm]r|[Mm]rs|[Mm]s|[Ss]hri|[Ss]mt)\.?\s+[A-Z][a-z]+/, reason: "a person’s name" },
  { test: /\bowner'?s?\s+(?:name|number|contact|phone|mobile)\b/i, reason: "owner contact details" },
];

/** Every kind of private detail found in a piece of public text (each named once). */
export function findPrivateDetails(text: string | null | undefined): string[] {
  if (!text) return [];
  return [...new Set(RULES.filter((rule) => rule.test.test(text)).map((rule) => rule.reason))];
}

/** The private details found in a piece of public text, as one phrase, or null when it is safe. */
export function findPrivateDetail(text: string | null | undefined): string | null {
  const found = findPrivateDetails(text);
  if (!found.length) return null;
  return found.length === 1 ? found[0] : `${found.slice(0, -1).join(", ")} and ${found[found.length - 1]}`;
}

/**
 * Check every field that the public listing page shows. Returns field → message for anything that
 * would let a visitor identify the owner or the exact address.
 */
export function privacyErrors(fields: Record<string, string | readonly string[] | null | undefined>): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const [field, value] of Object.entries(fields)) {
    const parts = Array.isArray(value) ? value : [value as string | null | undefined];
    const hit = findPrivateDetail(parts.join("\n"));
    if (hit) errors[field] = `Remove ${hit} — the website shows only the locality. Keep exact details in the private address or internal notes.`;
  }
  return errors;
}
