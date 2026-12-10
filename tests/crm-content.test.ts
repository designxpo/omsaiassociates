import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...a: never[]) => unknown>(fn: T) => fn,
  revalidateTag: () => {},
  revalidatePath: () => {},
}));

const { query, queryOne } = await import("@/lib/db");
const { parseArticleBody, parseFaqText, saveArticle, getAllArticles, getArticleBySlug } = await import("@/lib/content/articles");
const { saveTestimonial, getPublishedTestimonials } = await import("@/lib/content/people");
const { matchingListings, leadWantsProperty, followUpQueues, boardLeads } = await import("@/lib/admin/crm");
const { getLeadForUser } = await import("@/lib/admin/leads");
const { ARTICLES } = await import("@/content/insights");

const admin = { id: "00000000-0000-4000-8000-000000000001", role: "super_admin", fullName: "Test Admin", email: "a@test.local" } as never;

describe("article text format", () => {
  it("turns headings, paragraphs and bullets into sections", () => {
    const s = parseArticleBody("Intro line one\nstill intro.\n\n## Documents\nCheck the deed.\n\n- Sale deed\n- Mutation\n\n## Advice\nTake your time.");
    expect(s.map((x) => x.heading)).toEqual(["Overview", "Documents", "Advice"]);
    expect(s[0].paragraphs).toEqual(["Intro line one still intro."]);
    expect(s[1].bullets).toEqual(["Sale deed", "Mutation"]);
  });

  it("reads Q:/A: pairs", () => {
    expect(parseFaqText("Q: One?\nA: Yes.\n\nQ: Two?\nA: First line\ncontinues.")).toEqual([
      { q: "One?", a: "Yes." },
      { q: "Two?", a: "First line continues." },
    ]);
  });
});

describe("website content", () => {
  it("publishes an admin article alongside the built-in guides", async () => {
    await query("insert into admin_users (id, email, full_name, password_hash, role) values ($1, 'a@test.local', 'Test Admin', 'x', 'super_admin') on conflict do nothing", [
      "00000000-0000-4000-8000-000000000001",
    ]);
    const base = {
      slug: "",
      category: "Renting",
      description: "What tenants in Green Park should check before paying a token amount to a landlord.",
      quickAnswer: "Before paying any token, confirm the owner's identity and title, read the draft agreement, agree the lock-in and notice period in writing and get a receipt for every payment you make.",
      keyTakeaways: "Verify the owner\nGet receipts",
      body: "## Before the token\nAsk for the owner's ID.\n\n- Title papers\n- Draft agreement",
      faqText: "Q: How much token?\nA: Usually one month's rent.",
      relatedLocalities: ["green-park", "not-a-place"],
      cta: "rent",
      seoTitle: "",
      seoDescription: "",
    };
    const draft = await saveArticle({ ...base, title: "Renting in Green Park: what to check before paying a token", status: "draft" }, "00000000-0000-4000-8000-000000000001", null);
    expect(draft.ok).toBe(true);
    expect(await getArticleBySlug("renting-in-green-park-what-to-check-before-paying-a-token")).toBeUndefined();

    if (!draft.ok) return;
    const live = await saveArticle({ ...base, title: "Renting in Green Park: what to check before paying a token", status: "published" }, "00000000-0000-4000-8000-000000000001", draft.id);
    expect(live.ok).toBe(true);
    const a = await getArticleBySlug("renting-in-green-park-what-to-check-before-paying-a-token");
    expect(a?.sections[0].heading).toBe("Before the token");
    expect(a?.relatedLocalities).toEqual(["green-park"]);
    expect(a?.faqs).toHaveLength(1);
    expect((await getAllArticles()).length).toBe(ARTICLES.length + 1);
  });

  it("refuses an address already used by a built-in guide", async () => {
    const res = await saveArticle(
      { title: "Anything at all here", slug: ARTICLES[0].slug, category: "Buying", description: "x".repeat(50), quickAnswer: "", keyTakeaways: "", body: "", faqText: "", relatedLocalities: [], cta: "general", seoTitle: "", seoDescription: "", status: "draft" },
      "00000000-0000-4000-8000-000000000001",
      null,
    );
    expect(res.ok).toBe(false);
  });

  it("never publishes a testimonial without the client's consent", async () => {
    await saveTestimonial(null, { name: "No Consent", context: null, quote: "Lovely experience with the whole team.", consentConfirmed: false, status: "published", sortOrder: 0 });
    await saveTestimonial(null, { name: "With Consent", context: "Rented in Hauz Khas", quote: "Clear advice and no pressure at all.", consentConfirmed: true, status: "published", sortOrder: 1 });
    const names = (await getPublishedTestimonials()).map((t) => t.name);
    expect(names).toContain("With Consent");
    expect(names).not.toContain("No Consent");
  });
});

describe("mini CRM", () => {
  async function lead(over: Record<string, unknown>) {
    const ref = `OSA-T${Math.floor(Math.random() * 1e6)}`;
    const row = await queryOne<{ id: string }>(
      `insert into leads (lead_reference, name, phone, lead_type, intent, locality_slug, property_type, budget_max, status, next_follow_up_at)
       values ($1, $2, '+919800000000', $3, $4, $5, $6, $7, $8, $9) returning id`,
      [ref, over.name ?? "Lead", over.lead_type ?? "buyer", over.intent ?? "buy", over.locality ?? "green-park", over.type ?? "builder-floor", over.budget ?? 50000000, over.status ?? "new", over.follow ?? null],
    );
    return row!.id;
  }
  async function listing(code: string, over: Record<string, unknown>) {
    await query(
      `insert into properties (property_code, slug, title, transaction_type, property_type, locality_slug, price_amount, publish_status, availability_status)
       values ($1, $2, $3, $4, $5, $6, $7, 'published', $8)`,
      [code, code.toLowerCase(), `Listing ${code}`, over.tx ?? "sale", over.type ?? "builder-floor", over.locality ?? "green-park", over.price ?? 42000000, over.avail ?? "available"],
    );
  }

  it("ranks listings in the same locality, type and budget first and skips sold or over-budget ones", async () => {
    await listing("M-SAME", {});
    await listing("M-REGION", { locality: "hauz-khas" });
    await listing("M-RENT", { tx: "rent", price: 150000 });
    await listing("M-SOLD", { avail: "sold" });
    await listing("M-PRICEY", { price: 90000000 });
    const id = await lead({});
    const l = await getLeadForUser(id, admin);
    const codes = (await matchingListings(l!)).map((m) => m.code);
    expect(codes[0]).toBe("M-SAME");
    expect(codes).toContain("M-REGION");
    expect(codes).not.toContain("M-RENT");
    expect(codes).not.toContain("M-SOLD");
    expect(codes).not.toContain("M-PRICEY");
  });

  it("does not suggest listings to sellers", async () => {
    const id = await lead({ lead_type: "seller", intent: "sell" });
    const l = await getLeadForUser(id, admin);
    expect(leadWantsProperty(l!)).toBe(false);
    expect(await matchingListings(l!)).toEqual([]);
  });

  it("sorts follow-ups into overdue / today / upcoming and keeps agents to their own leads", async () => {
    const overdue = await lead({ name: "Overdue Person", follow: new Date(Date.now() - 3 * 86400e3).toISOString() });
    const upcoming = await lead({ name: "Upcoming Person", follow: new Date(Date.now() + 3 * 86400e3).toISOString() });
    const q = await followUpQueues(admin);
    expect(q.overdue.map((x) => x.id)).toContain(overdue);
    expect(q.upcoming.map((x) => x.id)).toContain(upcoming);

    const agent = { id: "00000000-0000-4000-8000-0000000000aa", role: "agent", fullName: "Agent", email: "ag@test.local" } as never;
    const mine = await followUpQueues(agent);
    expect([...mine.overdue, ...mine.today, ...mine.upcoming]).toHaveLength(0);
    expect((await boardLeads(agent)).length).toBe(0);
    expect((await boardLeads(admin)).map((c) => c.id)).toContain(overdue);
  });
});
