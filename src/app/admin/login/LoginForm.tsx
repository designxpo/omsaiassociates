"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";
import { inputClass, labelClass, adminButton } from "@/components/admin/ui";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <p role="alert" className="rounded-xl border border-[#f2c9c7] bg-[#fdf0ef] px-3.5 py-2.5 text-sm text-[#a3302f]">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="email" className={labelClass}>
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} className={inputClass} autoFocus />
      </div>
      <div>
        <label htmlFor="password" className={labelClass}>
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </div>
      <button type="submit" disabled={pending} className={`${adminButton("primary")} w-full !h-11`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
