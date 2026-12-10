import "server-only";
import { logIntegrationEvent } from "@/lib/integrations/events";

/** Send a transactional email through Resend (https://resend.com). Configured via env only. */
export async function sendEmail(opts: { to: string[]; subject: string; text: string; html?: string; leadId?: string; eventType: string }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  const to = opts.to.map((t) => t.trim()).filter(Boolean);
  if (!apiKey || !from || to.length === 0) {
    await logIntegrationEvent({
      provider: "email",
      direction: "outbound",
      eventType: opts.eventType,
      leadId: opts.leadId,
      status: "skipped",
      error: !apiKey || !from ? "RESEND_API_KEY / EMAIL_FROM not configured" : "No notification recipient configured",
    });
    return false;
  }
  let code: number | null = null;
  let error: string | null = null;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject: opts.subject, text: opts.text, html: opts.html }),
      signal: AbortSignal.timeout(8000),
    });
    code = res.status;
    if (!res.ok) error = `HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`;
  } catch (err) {
    error = (err as Error).message;
  }
  await logIntegrationEvent({
    provider: "email",
    direction: "outbound",
    eventType: opts.eventType,
    leadId: opts.leadId,
    status: error ? "failed" : "success",
    responseCode: code,
    error,
    payload: { to: to.length },
  });
  return !error;
}

export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}
