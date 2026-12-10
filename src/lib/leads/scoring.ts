// Transparent, rule-based lead scoring so the team can call the most promising leads first.
// Pure function — no I/O — so it is easy to test and to explain to staff.

export interface ScoreInput {
  leadType: string;
  email?: string | null;
  localitySlug?: string | null;
  localityText?: string | null;
  propertyType?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  budgetText?: string | null;
  timeline?: string | null;
  moveInDate?: string | null;
  requirements?: string | null;
  relatedPropertyId?: string | null;
  formId?: string | null;
  areaText?: string | null;
  configuration?: string | null;
}

export interface ScoreResult {
  score: number;
  priority: "hot" | "warm" | "cold";
  reasons: string[];
}

export function scoreLead(i: ScoreInput): ScoreResult {
  let score = 20; // a validated phone number is always present
  const reasons: string[] = ["Valid phone number"];
  const add = (points: number, reason: string) => {
    score += points;
    reasons.push(reason);
  };

  if (i.email) add(5, "Email provided");
  if (i.localitySlug || i.localityText) add(15, "Locality specified");
  if (i.propertyType) add(10, "Property type specified");
  if (i.budgetMin || i.budgetMax || i.budgetText) add(15, "Budget or expected price shared");
  if (i.configuration || i.areaText) add(5, "Size / configuration shared");

  switch (i.timeline) {
    case "immediately":
    case "within-1-month":
      add(20, "Ready to move within a month");
      break;
    case "1-3-months":
      add(12, "Timeline 1–3 months");
      break;
    case "3-6-months":
      add(5, "Timeline 3–6 months");
      break;
  }
  if (!i.timeline && i.moveInDate) {
    const days = (new Date(i.moveInDate).getTime() - Date.now()) / 86_400_000;
    if (days <= 45) add(15, "Move-in within ~6 weeks");
    else if (days <= 100) add(8, "Move-in within ~3 months");
  }

  if (i.formId === "site_visit") add(15, "Requested a site visit");
  else if (i.relatedPropertyId) add(10, "Enquired about a specific listing");

  if ((i.leadType === "seller" || i.leadType === "landlord") && (i.budgetText || i.areaText)) {
    add(5, "Owner shared property details");
  }
  if ((i.requirements ?? "").trim().length >= 40) add(5, "Detailed requirement");

  score = Math.max(0, Math.min(100, score));
  const priority = score >= 70 ? "hot" : score >= 45 ? "warm" : "cold";
  return { score, priority, reasons };
}
