import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { query, queryOne } from "@/lib/db";
import type { Role } from "@/lib/constants";
import { can, type Permission } from "./permissions";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, signSession, verifySessionToken } from "./jwt";
import { hashPassword, verifyPassword } from "./password";

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
  tokenVersion: number;
}

interface UserRow {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  token_version: number;
  password_hash: string;
}

function toUser(r: UserRow): AdminUser {
  return { id: r.id, email: r.email, fullName: r.full_name, role: r.role, isActive: r.is_active, tokenVersion: Number(r.token_version) };
}

export async function startSession(user: AdminUser): Promise<void> {
  const token = await signSession({ sub: user.id, r: user.role, v: user.tokenVersion });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

/** The signed-in, active admin user for this request, or null. */
export const getCurrentUser = cache(async (): Promise<AdminUser | null> => {
  const jar = await cookies();
  const claims = await verifySessionToken(jar.get(SESSION_COOKIE)?.value);
  if (!claims) return null;
  const row = await queryOne<UserRow>("select * from admin_users where id = $1", [claims.sub]);
  if (!row || !row.is_active || Number(row.token_version) !== claims.v) return null;
  return toUser(row);
});

export function homeFor(role: Role): string {
  return can(role, "dashboard:view") ? "/admin/" : "/admin/properties/";
}

/** Use at the top of every admin page and server action. */
export async function requireUser(permission?: Permission): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login/");
  if (permission && !can(user.role, permission)) {
    redirect(`${homeFor(user.role)}?denied=1`);
  }
  return user;
}

/** For route handlers: returns the user or null without redirecting. */
export async function userWith(permission: Permission): Promise<AdminUser | null> {
  const user = await getCurrentUser();
  if (!user || !can(user.role, permission)) return null;
  return user;
}

/**
 * Verify credentials. If no admin users exist yet, the first sign-in that matches
 * ADMIN_EMAIL / ADMIN_PASSWORD from the environment creates the super admin.
 */
export async function authenticate(emailRaw: string, password: string): Promise<AdminUser | null> {
  const email = emailRaw.trim().toLowerCase();
  const row = await queryOne<UserRow>("select * from admin_users where email = $1", [email]);
  if (row) {
    if (!row.is_active) return null;
    const ok = await verifyPassword(password, row.password_hash);
    if (!ok) return null;
    await query("update admin_users set last_login_at = now() where id = $1", [row.id]);
    return toUser(row);
  }

  const count = await queryOne<{ n: string }>("select count(*)::text as n from admin_users");
  const bootstrapEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const bootstrapPassword = process.env.ADMIN_PASSWORD;
  if (Number(count?.n ?? 0) === 0 && bootstrapEmail && bootstrapPassword && email === bootstrapEmail && password === bootstrapPassword) {
    const hash = await hashPassword(password);
    const created = await queryOne<UserRow>(
      `insert into admin_users (email, full_name, role, password_hash, last_login_at)
       values ($1, $2, 'super_admin', $3, now()) returning *`,
      [email, process.env.ADMIN_NAME?.trim() || "Administrator", hash],
    );
    return created ? toUser(created) : null;
  }
  // Equalise timing for unknown emails.
  await verifyPassword(password, "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA==$AAAA");
  return null;
}
