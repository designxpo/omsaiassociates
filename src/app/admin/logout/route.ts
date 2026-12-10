import { NextResponse } from "next/server";
import { endSession, getCurrentUser } from "@/lib/auth/session";
import { sameOrigin } from "@/lib/rate-limit";
import { audit } from "@/lib/admin/audit";

export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return new Response("Bad origin", { status: 403 });
  const user = await getCurrentUser();
  await endSession();
  if (user) await audit(user.id, "auth.logout", "admin_user", user.id);
  return NextResponse.redirect(new URL("/admin/login/", req.url), 303);
}
