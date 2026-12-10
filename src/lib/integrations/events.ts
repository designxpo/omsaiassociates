import "server-only";
import { query, queryOne } from "@/lib/db";

export type EventStatus = "pending" | "success" | "failed" | "skipped";

export async function logIntegrationEvent(e: {
  provider: string;
  direction: "outbound" | "inbound";
  eventType: string;
  leadId?: string | null;
  status: EventStatus;
  attempts?: number;
  responseCode?: number | null;
  error?: string | null;
  payload?: unknown;
}): Promise<string | null> {
  try {
    const row = await queryOne<{ id: string }>(
      `insert into integration_events (provider, direction, event_type, lead_id, status, attempts, response_code, error, payload)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb) returning id`,
      [
        e.provider,
        e.direction,
        e.eventType,
        e.leadId ?? null,
        e.status,
        e.attempts ?? 1,
        e.responseCode ?? null,
        e.error ? e.error.slice(0, 1000) : null,
        JSON.stringify(e.payload ?? {}),
      ],
    );
    return row?.id ?? null;
  } catch (err) {
    console.error("[integrations] could not log event:", (err as Error).message);
    return null;
  }
}

export async function updateIntegrationEvent(id: string, patch: { status: EventStatus; responseCode?: number | null; error?: string | null }) {
  await query(
    `update integration_events set status = $2, response_code = $3, error = $4, attempts = attempts + 1, updated_at = now() where id = $1`,
    [id, patch.status, patch.responseCode ?? null, patch.error ? patch.error.slice(0, 1000) : null],
  );
}
