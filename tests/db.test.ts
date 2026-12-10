import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

// next/cache needs a Next.js request context; in tests the cached functions simply run.
vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...a: never[]) => unknown>(fn: T) => fn,
  revalidateTag: () => {},
  revalidatePath: () => {},
}));

const { query, queryOne } = await import("@/lib/db");
const { createLead, dispatchNewLead } = await import("@/lib/leads/service");
const { searchProperties, getPublicPropertyBySlug, getPublishedSlugs } = await import("@/lib/properties/public");

let seq = 0;
async function insertProperty(over: Record<string, unknown>) {
  seq += 1;
  const row = {
    property_code: `T-${seq}`,
    slug: `test-${seq}`,
    title: `Test listing ${seq}`,
    transaction_type: "sale",
    property_type: "builder-floor",
    locality_slug: "green-park",
    address_private: "B-12, Private Lane",
    internal_notes: "Owner wants 2% commission",
    sub_locality: "Q Block Hidden",
    public_address: "Legacy Address Line 7",
    ...over,
  };
  const cols = Object.keys(row);
  await query(`insert into properties (${cols.join(",")}) values (${cols.map((_, i) => `$${i + 1}`).join(",")})`, Object.values(row));
  return row.slug as string;
}

beforeAll(async () => {
  await query("select 1");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("lead capture", () => {
  it("saves the lead before anything else and returns a reference", async () => {
    const res = await createLead({ name: "Test Buyer", phone: "+919876543210", leadType: "buyer", formId: "buyer", localitySlug: "green-park" }, { label: "test" });
    expect(res.duplicate).toBe(false);
    expect(res.reference).toMatch(/^OSA-\d+$/);
    const row = await queryOne<{ name: string; priority: string }>("select name, priority from leads where id = $1", [res.id]);
    expect(row?.name).toBe("Test Buyer");
  });

  it("treats a quick resubmission of the same form as the same lead", async () => {
    const a = await createLead({ name: "Dup", phone: "+919811111111", leadType: "buyer", formId: "buyer" }, { label: "test" });
    const b = await createLead({ name: "Dup", phone: "+919811111111", leadType: "buyer", formId: "buyer", requirements: "Also 3 BHK" }, { label: "test" });
    expect(b.duplicate).toBe(true);
    expect(b.id).toBe(a.id);
    const acts = await query("select 1 from lead_activities where lead_id = $1 and activity_type = 'resubmission'", [a.id]);
    expect(acts.length).toBe(1);
  });

  it("keeps the lead when email and Taco AI delivery both fail", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "Test <t@example.com>");
    vi.stubEnv("LEAD_NOTIFICATION_EMAIL", "team@example.com");
    vi.stubEnv("TACO_AI_WEBHOOK_URL", "https://taco.invalid/hook");
    vi.stubEnv("TACO_AI_SIGNING_SECRET", "secret");
    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new Error("network down");
    }));
    const lead = await createLead({ name: "Resilient", phone: "+919822222222", leadType: "seller", formId: "seller" }, { label: "test" });
    await expect(dispatchNewLead(lead.id)).resolves.toBeUndefined();
    expect(await queryOne("select id from leads where id = $1", [lead.id])).not.toBeNull();
    const events = await query<{ provider: string; status: string }>("select provider, status from integration_events where lead_id = $1 order by provider", [lead.id]);
    expect(events.map((e) => `${e.provider}:${e.status}`)).toEqual(expect.arrayContaining(["email:failed"]));
    expect(events.some((e) => e.provider.startsWith("taco") && e.status === "failed")).toBe(true);
  });
});

describe("public listing visibility", () => {
  it("shows only published, available listings — and never private fields", async () => {
    const live = await insertProperty({ publish_status: "published", availability_status: "available" });
    const draft = await insertProperty({ publish_status: "draft" });
    const sold = await insertProperty({ publish_status: "published", availability_status: "sold" });

    expect(await getPublicPropertyBySlug(live)).not.toBeNull();
    expect(await getPublicPropertyBySlug(draft)).toBeNull();
    expect(await getPublicPropertyBySlug(sold)).toBeNull();

    const { items } = await searchProperties({});
    const slugs = items.map((p) => p.slug);
    expect(slugs).toContain(live);
    expect(slugs).not.toContain(draft);
    expect(slugs).not.toContain(sold);

    const sitemap = (await getPublishedSlugs()).map((s) => s.slug);
    expect(sitemap).toEqual(expect.arrayContaining([live]));
    expect(sitemap).not.toContain(sold);

    const json = JSON.stringify(items) + JSON.stringify(await getPublicPropertyBySlug(live));
    expect(json).not.toContain("Private Lane");
    expect(json).not.toContain("commission");
    // Block / project and any old public address line stay internal: visitors see only the locality.
    expect(json).not.toContain("Q Block Hidden");
    expect(json).not.toContain("Legacy Address");
    // And they can't be confirmed by searching for them either.
    expect((await searchProperties({ q: "Q Block Hidden" })).items).toHaveLength(0);
  });
});
