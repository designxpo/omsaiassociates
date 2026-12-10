import "server-only";
import { createHash } from "node:crypto";
import { query } from "@/lib/db";

/** Fixed-window rate limit stored in Postgres (works across serverless instances). Returns true if allowed. */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  try {
    const rows = await query<{ count: number }>(
      `insert into rate_limits (key, window_start, count) values ($1, now(), 1)
       on conflict (key) do update set
         count = case when rate_limits.window_start < now() - make_interval(secs => $2::double precision) then 1 else rate_limits.count + 1 end,
         window_start = case when rate_limits.window_start < now() - make_interval(secs => $2::double precision) then now() else rate_limits.window_start end
       returning count`,
      [key, windowSeconds],
    );
    return Number(rows[0]?.count ?? 0) <= limit;
  } catch (err) {
    // Fail open on limiter errors so genuine enquiries are never lost.
    console.error("[rate-limit]", (err as Error).message);
    return true;
  }
}

/** Hash the client IP so raw IPs are never stored. */
export function clientKey(headers: Headers): string {
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip")?.trim() || headers.get("cf-connecting-ip")?.trim() || "unknown";
  return createHash("sha256")
    .update(`${ip}|${process.env.ADMIN_SESSION_SECRET ?? "osa"}`)
    .digest("hex")
    .slice(0, 32);
}

/** Reject cross-site form posts: if an Origin header is present it must match the host. */
export function sameOrigin(headers: Headers): boolean {
  const origin = headers.get("origin");
  if (!origin) return true;
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
