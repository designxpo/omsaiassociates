import "server-only";
import { query } from "@/lib/db";

/** Append-only audit trail for admin actions. Never throws: auditing must not block the action itself. */
export async function audit(
  actorId: string | null,
  action: string,
  entityType: string,
  entityId: string | null,
  details: Record<string, unknown> = {},
): Promise<void> {
  try {
    await query(`insert into audit_log (actor_id, action, entity_type, entity_id, details) values ($1, $2, $3, $4, $5::jsonb)`, [
      actorId,
      action,
      entityType,
      entityId,
      JSON.stringify(details),
    ]);
  } catch (err) {
    console.error("[audit]", (err as Error).message);
  }
}

export interface AuditEntry {
  id: string;
  action: string;
  actorName: string | null;
  details: Record<string, unknown>;
  createdAt: string;
}

export async function auditFor(entityType: string, entityId: string, limit = 20): Promise<AuditEntry[]> {
  const rows = await query<{ id: string; action: string; full_name: string | null; details: unknown; created_at: unknown }>(
    `select a.id, a.action, u.full_name, a.details, a.created_at
       from audit_log a left join admin_users u on u.id = a.actor_id
      where a.entity_type = $1 and a.entity_id = $2
      order by a.created_at desc limit $3`,
    [entityType, entityId, limit],
  );
  return rows.map((r) => ({
    id: r.id,
    action: r.action,
    actorName: r.full_name,
    details: (typeof r.details === "string" ? JSON.parse(r.details) : r.details) as Record<string, unknown>,
    createdAt: String(r.created_at instanceof Date ? r.created_at.toISOString() : r.created_at),
  }));
}
