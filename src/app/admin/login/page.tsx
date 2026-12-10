import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getCurrentUser, homeFor } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function LoginPage({ searchParams }: { searchParams: SP }) {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect(homeFor(user.role));
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "";
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-16">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full border border-champagne/25" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 -right-32 h-[38rem] w-[38rem] rounded-full border border-champagne/20" aria-hidden />
      <div className="relative w-full max-w-sm">
        <Image src="/brand/logo-horizontal.webp" alt="Om Sai Associates" width={900} height={237} className="mx-auto h-14 w-auto" priority />
        <div className="mt-8 rounded-3xl border border-[#ebe6dc] bg-white/90 p-7 shadow-[0_20px_60px_-20px_rgba(14,43,34,0.25)] backdrop-blur">
          <h1 className="text-center text-2xl text-forest">Team sign-in</h1>
          <p className="mb-6 mt-1 text-center text-sm text-muted">Leads, listings and settings.</p>
          <LoginForm next={next} />
        </div>
        {process.env.NODE_ENV !== "production" && (
          <p className="mt-5 text-center text-xs text-muted">
            First sign-in uses ADMIN_EMAIL and ADMIN_PASSWORD from your environment file.
          </p>
        )}
      </div>
    </main>
  );
}
