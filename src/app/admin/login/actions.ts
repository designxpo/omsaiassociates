"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authenticate, homeFor, startSession, type AdminUser } from "@/lib/auth/session";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/admin/audit";

export interface LoginState {
  error?: string;
  email?: string;
}

export async function loginAction(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const password = String(fd.get("password") ?? "").slice(0, 200);
  const next = String(fd.get("next") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", email };

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) return { error: "Admin sign-in is not configured on the server (ADMIN_SESSION_SECRET).", email };

  const h = await headers();
  const [ipOk, emailOk] = await Promise.all([rateLimit(`login-ip:${clientKey(h)}`, 10, 900), rateLimit(`login-email:${email}`, 8, 900)]);
  if (!ipOk || !emailOk) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again.", email };

  let user: AdminUser | null = null;
  try {
    user = await authenticate(email, password);
  } catch (err) {
    console.error("[login]", (err as Error).message);
    return { error: "Sign-in is temporarily unavailable. Please try again shortly.", email };
  }
  if (!user) return { error: "Incorrect email or password.", email };

  await startSession(user);
  await audit(user.id, "auth.login", "admin_user", user.id);
  const safeNext = next.startsWith("/admin/") && !next.startsWith("/admin/login") && !next.includes("//") ? next : homeFor(user.role);
  redirect(safeNext);
}
