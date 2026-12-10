import { describe, expect, it } from "vitest";
import { normalisePhone } from "@/lib/phone";
import { leadInputSchema } from "@/lib/leads/schema";
import { scoreLead } from "@/lib/leads/scoring";
import { can } from "@/lib/auth/permissions";
import { csvCell, parseCsv, toCsv } from "@/lib/csv";
import { signBody } from "@/lib/integrations/taco";
import { createHmac } from "node:crypto";

describe("phone numbers", () => {
  it("normalises Indian mobiles in common formats", () => {
    for (const raw of ["9876543210", "09876543210", "+91 98765 43210", "91-98765-43210", "0091 9876543210"]) {
      expect(normalisePhone(raw)).toBe("+919876543210");
    }
  });
  it("accepts Delhi NCR landlines and international numbers", () => {
    expect(normalisePhone("011 2651 2345")).toBe("+911126512345");
    expect(normalisePhone("+44 20 7946 0958")).toBe("+442079460958");
  });
  it("rejects junk", () => {
    for (const raw of ["", "12345", "1234567890", "abc", "+91 12345 67890"]) expect(normalisePhone(raw)).toBeNull();
  });
});

describe("lead form validation", () => {
  const base = { form: "buyer", name: "Asha Mehta", phone: "9876543210", consent: true } as const;
  it("accepts a minimal valid submission", () => {
    expect(leadInputSchema.safeParse(base).success).toBe(true);
  });
  it("requires consent, a name and a real phone number", () => {
    expect(leadInputSchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(leadInputSchema.safeParse({ ...base, name: "A" }).success).toBe(false);
    expect(leadInputSchema.safeParse({ ...base, phone: "12345678" }).success).toBe(false);
  });
  it("rejects unknown property types and bad emails, and lower-cases emails", () => {
    expect(leadInputSchema.safeParse({ ...base, propertyType: "castle" }).success).toBe(false);
    expect(leadInputSchema.safeParse({ ...base, email: "not-an-email" }).success).toBe(false);
    const ok = leadInputSchema.parse({ ...base, email: "Asha@Example.COM" });
    expect(ok.email).toBe("asha@example.com");
  });
});

describe("lead scoring", () => {
  it("scores a detailed, urgent brief as hot with reasons", () => {
    const r = scoreLead({ leadType: "buyer", email: "a@b.c", localitySlug: "green-park", propertyType: "builder-floor", budgetMin: 3e7, timeline: "immediately", formId: "site_visit" });
    expect(r.priority).toBe("hot");
    expect(r.reasons).toContain("Requested a site visit");
  });
  it("scores a bare enquiry as cold", () => {
    expect(scoreLead({ leadType: "general" }).priority).toBe("cold");
  });
  it("never exceeds 100", () => {
    const r = scoreLead({ leadType: "buyer", email: "a@b.c", localitySlug: "x", propertyType: "apartment", budgetMin: 1, configuration: "3 BHK", timeline: "immediately", formId: "site_visit", relatedPropertyId: "x", requirements: "x".repeat(200) });
    expect(r.score).toBeLessThanOrEqual(100);
  });
});

describe("role permissions (enforced on the server)", () => {
  it("only super admins delete leads or manage users", () => {
    expect(can("super_admin", "leads:delete")).toBe(true);
    expect(can("admin", "leads:delete")).toBe(false);
    expect(can("admin", "users:manage")).toBe(false);
  });
  it("agents see assigned leads only; editors cannot see leads", () => {
    expect(can("agent", "leads:view_assigned")).toBe(true);
    expect(can("agent", "leads:view_all")).toBe(false);
    expect(can("editor", "leads:view_assigned")).toBe(false);
    expect(can("editor", "properties:edit")).toBe(true);
    expect(can("editor", "properties:private_fields")).toBe(false);
  });
  it("denies unknown roles", () => {
    expect(can(null, "dashboard:view")).toBe(false);
  });
});

describe("CSV", () => {
  it("neutralises spreadsheet formulas and quotes special characters", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell("+91 98765")).toBe("'+91 98765");
    expect(csvCell('He said "hi", then left')).toBe('"He said ""hi"", then left"');
  });
  it("round-trips through the parser", () => {
    const text = toCsv(["a", "b"], [["1", "x,y"], ["2", 'q"q']]);
    expect(parseCsv(text).filter((r) => r.some(Boolean))).toEqual([["a", "b"], ["1", "x,y"], ["2", 'q"q']]);
  });
});

describe("Taco AI webhook signature", () => {
  it("is HMAC-SHA256 over `${timestamp}.${body}`", () => {
    const body = JSON.stringify({ hello: "world" });
    const expected = createHmac("sha256", "s3cret").update(`1700000000.${body}`).digest("hex");
    expect(signBody("s3cret", "1700000000", body)).toBe(expected);
  });
});
