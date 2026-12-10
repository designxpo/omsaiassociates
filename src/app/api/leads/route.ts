import { NextResponse, after } from "next/server";
import { leadInputSchema, fieldErrors } from "@/lib/leads/schema";
import { createLead, dispatchNewLead, leadFromPublicInput } from "@/lib/leads/service";
import { clientKey, rateLimit, sameOrigin } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const allowed = await rateLimit(`lead:${clientKey(req.headers)}`, 8, 600);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions from this connection. Please wait a few minutes, or call us directly." },
      { status: 429 },
    );
  }

  const parsed = leadInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }, { status: 422 });
  }
  const input = parsed.data;

  // Bot checks: hidden honeypot field filled, or submitted implausibly fast.
  if (input.website || (input.startedAt && Date.now() - input.startedAt < 2500)) {
    return NextResponse.json({ ok: false, error: "We could not verify this submission. Please try again." }, { status: 422 });
  }

  try {
    const lead = await leadFromPublicInput(input);
    const created = await createLead(lead, { label: "Website visitor" });
    if (!created.duplicate) {
      after(() => dispatchNewLead(created.id));
    }
    return NextResponse.json({ ok: true, reference: created.reference });
  } catch (err) {
    console.error("[api/leads] could not save lead:", (err as Error).message);
    return NextResponse.json(
      { ok: false, error: "Sorry — we could not save your enquiry. Please try again, or contact us by phone or WhatsApp." },
      { status: 500 },
    );
  }
}
