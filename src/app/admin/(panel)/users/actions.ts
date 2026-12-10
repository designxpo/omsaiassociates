"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser, startSession } from "@/lib/auth/session";
import { hashPassword, passwordProblems, verifyPassword } from "@/lib/auth/password";
import { query, queryOne } from "@/lib/db";
import { audit } from "@/lib/admin/audit";
import { isUuid } from "@/lib/admin/properties";
import { ROLES, type Role } from "@/lib/constants";

export interface UserFormState {
  ok?: boolean;
  message?: string;
}

const ROLE_VALUES = ROLES.map((r) => r.value as string);

export async function createUserAction(_prev: UserFormState, fd: FormData): Promise<UserFormState> {
  const actor = await requireUser("users:manage");
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const name = String(fd.get("full_name") ?? "").trim().slice(0, 80);
  const role = String(fd.get("role") ?? "");
  const password = String(fd.get("password") ?? "");
  if (!z.email().safeParse(email).success) return { message: "Enter a valid email." };
  if (name.length < 2) return { message: "Enter the person's name." };
  if (!ROLE_VALUES.includes(role)) return { message: "Choose a role." };
  const problem = passwordProblems(password);
  if (problem) return { message: problem };
  const exists = await queryOne("select id from admin_users where email = $1", [email]);
  if (exists) return { message: "A team member with that email already exists." };
  const row = await queryOne<{ id: string }>(
    "insert into admin_users (email, full_name, role, password_hash) values ($1, $2, $3, $4) returning id",
    [email, name, role, await hashPassword(password)],
  );
  await audit(actor.id, "user.create", "admin_user", row?.id ?? null, { email, role });
  revalidatePath("/admin/users/");
  return { ok: true, message: `${name} can now sign in with the temporary password. Ask them to change it from My account.` };
}

async function activeSuperAdmins(excludeId: string): Promise<number> {
  const r = await queryOne<{ n: string }>("select count(*)::text as n from admin_users where role = 'super_admin' and is_active and id <> $1", [excludeId]);
  return Number(r?.n ?? 0);
}

/** Role change, (de)activation and password reset. Guards against locking everyone out. */
export async function updateUserAction(fd: FormData) {
  const actor = await requireUser("users:manage");
  const id = String(fd.get("id") ?? "");
  const op = String(fd.get("op") ?? "");
  if (!isUuid(id)) redirect("/admin/users/");
  const target = await queryOne<{ id: string; role: Role; is_active: boolean; email: string }>("select id, role, is_active, email from admin_users where id = $1", [id]);
  if (!target) redirect("/admin/users/");
  const self = target.id === actor.id;

  if (op === "role") {
    const role = String(fd.get("role") ?? "");
    if (!ROLE_VALUES.includes(role) || self) redirect("/admin/users/?error=self");
    if (target.role === "super_admin" && role !== "super_admin" && (await activeSuperAdmins(id)) === 0) redirect("/admin/users/?error=last");
    await query("update admin_users set role = $2, token_version = token_version + 1, updated_at = now() where id = $1", [id, role]);
    await audit(actor.id, "user.role", "admin_user", id, { role });
  } else if (op === "toggle") {
    if (self) redirect("/admin/users/?error=self");
    if (target.is_active && target.role === "super_admin" && (await activeSuperAdmins(id)) === 0) redirect("/admin/users/?error=last");
    await query("update admin_users set is_active = not is_active, token_version = token_version + 1, updated_at = now() where id = $1", [id]);
    await audit(actor.id, target.is_active ? "user.deactivate" : "user.activate", "admin_user", id);
  } else if (op === "password") {
    const password = String(fd.get("password") ?? "");
    if (passwordProblems(password)) redirect("/admin/users/?error=password");
    await query("update admin_users set password_hash = $2, token_version = token_version + 1, updated_at = now() where id = $1", [id, await hashPassword(password)]);
    await audit(actor.id, "user.password_reset", "admin_user", id);
    if (self) redirect("/admin/login/");
  }
  revalidatePath("/admin/users/");
  redirect("/admin/users/?saved=1");
}

export async function changeOwnPasswordAction(_prev: UserFormState, fd: FormData): Promise<UserFormState> {
  const user = await requireUser();
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  const row = await queryOne<{ password_hash: string }>("select password_hash from admin_users where id = $1", [user.id]);
  if (!row || !(await verifyPassword(current, row.password_hash))) return { message: "Your current password is incorrect." };
  const problem = passwordProblems(next);
  if (problem) return { message: problem };
  if (next !== confirm) return { message: "The new passwords don't match." };
  const updated = await queryOne<{ token_version: number }>(
    "update admin_users set password_hash = $2, token_version = token_version + 1, updated_at = now() where id = $1 returning token_version",
    [user.id, await hashPassword(next)],
  );
  // Other devices are signed out; this one gets a fresh session.
  await startSession({ ...user, tokenVersion: Number(updated?.token_version ?? user.tokenVersion + 1) });
  await audit(user.id, "user.password_change", "admin_user", user.id);
  return { ok: true, message: "Password changed. Other devices have been signed out." };
}
