import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { logIntegrationEvent, updateIntegrationEvent } from "./events";

/**
 * Taco AI connector.
 *
 * Outbound: every new website lead is POSTed to TACO_AI_WEBHOOK_URL as JSON, signed with
 *   X-OSA-Signature: sha256=<hex HMAC of "<timestamp>.<body>" using TACO_AI_SIGNING_SECRET>
 *   X-OSA-Timestamp: <unix seconds>
 * plus `Authorization: Bearer <TACO_AI_API_KEY>` when an API key is configured.
 *
 * Inbound: Taco AI can create or update leads at POST /api/integrations/taco
 * (see docs/TACO-AI-INTEGRATION.md for the contract).
 *
 * The exact Taco AI API is not yet documented here — everything is configuration-driven so
 * it can be pointed at the real endpoint without code changes.
 */

export interface TacoLeadPayload {
  event: "lead.created" | "lead.updated";
  occurred_at: string;
  source: "omsaiassociates-website";
  lead: {
    id: string;
    reference: string;
    name: string;
    phone: string;
    email: string | null;
    lead_type: string;
    intent: string | null;
    locality: string | null;
    locality_slug: string | null;
    property_type: string | null;
    budget_min: number | null;
    budget_max: number | null;
    budget_text: string | null;
    configuration: string | null;
    timeline: string | null;
    requirements: string | null;
    related_property: { id: string; code: string; title: string; url: string } | null;
    score: number;
    priority: string;
    status: string;
    form: string | null;
    source_page: string | null;
    utm: { source: string | null; medium: string | null; campaign: string | null; term: string | null; content: string | null };
    gclid: string | null;
    consent_at: string | null;
    created_at: string;
    admin_url: string;
  };
}

export function tacoConfig() {
  return {
    webhookUrl: process.env.TACO_AI_WEBHOOK_URL?.trim() || "",
    apiKey: process.env.TACO_AI_API_KEY?.trim() || "",
    signingSecret: process.env.TACO_AI_SIGNING_SECRET?.trim() || "",
    inboundSecret: process.env.TACO_AI_INBOUND_SECRET?.trim() || "",
    widgetSrc: process.env.NEXT_PUBLIC_TACO_AI_WIDGET_SRC?.trim() || "",
  };
}

export function signBody(secret: string, timestamp: string, body: string): string {
  return createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
}

export async function sendLeadToTaco(payload: TacoLeadPayload, existingEventId?: string): Promise<{ ok: boolean; status: string; error?: string }> {
  const cfg = tacoConfig();
  if (!cfg.webhookUrl) {
    if (!existingEventId) {
      await logIntegrationEvent({
        provider: "taco_ai",
        direction: "outbound",
        eventType: payload.event,
        leadId: payload.lead.id,
        status: "skipped",
        error: "TACO_AI_WEBHOOK_URL is not configured",
        payload: { reference: payload.lead.reference },
      });
    }
    return { ok: false, status: "skipped", error: "not configured" };
  }

  const body = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "OmSaiAssociates-Website/1.0",
    "X-OSA-Event": payload.event,
    "X-OSA-Timestamp": timestamp,
  };
  if (cfg.signingSecret) headers["X-OSA-Signature"] = `sha256=${signBody(cfg.signingSecret, timestamp, body)}`;
  if (cfg.apiKey) headers["Authorization"] = `Bearer ${cfg.apiKey}`;

  let status: "success" | "failed" = "failed";
  let code: number | null = null;
  let error: string | null = null;
  try {
    const res = await fetch(cfg.webhookUrl, { method: "POST", headers, body, signal: AbortSignal.timeout(8000) });
    code = res.status;
    if (res.ok) status = "success";
    else error = `HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`;
  } catch (err) {
    error = (err as Error).message;
  }

  if (existingEventId) {
    await updateIntegrationEvent(existingEventId, { status, responseCode: code, error });
  } else {
    await logIntegrationEvent({
      provider: "taco_ai",
      direction: "outbound",
      eventType: payload.event,
      leadId: payload.lead.id,
      status,
      responseCode: code,
      error,
      payload: { reference: payload.lead.reference },
    });
  }
  return { ok: status === "success", status, error: error ?? undefined };
}

/** Verify an inbound request from Taco AI: bearer secret or HMAC signature (5-minute window). */
export function verifyInbound(headers: Headers, rawBody: string): boolean {
  const cfg = tacoConfig();
  if (!cfg.inboundSecret) return false;
  const auth = headers.get("authorization") ?? "";
  if (auth.startsWith("Bearer ")) {
    const given = Buffer.from(auth.slice(7));
    const expected = Buffer.from(cfg.inboundSecret);
    if (given.length === expected.length && timingSafeEqual(given, expected)) return true;
  }
  const sig = headers.get("x-taco-signature") ?? "";
  const ts = headers.get("x-taco-timestamp") ?? "";
  if (sig && ts && Math.abs(Date.now() / 1000 - Number(ts)) < 300) {
    const expected = Buffer.from(`sha256=${signBody(cfg.inboundSecret, ts, rawBody)}`);
    const given = Buffer.from(sig);
    return given.length === expected.length && timingSafeEqual(given, expected);
  }
  return false;
}
