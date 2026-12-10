"use client";

import { useActionState } from "react";
import { changeOwnPasswordAction, createUserAction, type UserFormState } from "./actions";
import { Field, inputClass, adminButton } from "@/components/admin/ui";

function Message({ s }: { s: UserFormState }) {
  if (!s.message) return null;
  return (
    <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${s.ok ? "border-[#cfe6da] bg-[#eef7f2] text-[#155c3f]" : "border-[#f2c9c7] bg-[#fdf0ef] text-[#a3302f]"}`}>
      {s.message}
    </p>
  );
}

export function CreateUserForm({ roles }: { roles: { value: string; label: string }[] }) {
  const [state, action, pending] = useActionState<UserFormState, FormData>(createUserAction, {});
  return (
    <form action={action} className="space-y-4">
      <Message s={state} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Full name" htmlFor="full_name">
          <input id="full_name" name="full_name" required className={inputClass} />
        </Field>
        <Field label="Email" htmlFor="new_email">
          <input id="new_email" name="email" type="email" required className={inputClass} />
        </Field>
        <Field label="Role" htmlFor="role">
          <select id="role" name="role" defaultValue="agent" className={inputClass}>
            {roles.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Temporary password" htmlFor="password" hint="At least 10 characters with letters and numbers.">
          <input id="password" name="password" type="text" autoComplete="new-password" required className={inputClass} />
        </Field>
      </div>
      <button disabled={pending} className={adminButton("primary")}>
        {pending ? "Adding…" : "Add team member"}
      </button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState<UserFormState, FormData>(changeOwnPasswordAction, {});
  return (
    <form action={action} className="max-w-md space-y-4">
      <Message s={state} />
      <Field label="Current password" htmlFor="current">
        <input id="current" name="current" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      <Field label="New password" htmlFor="next" hint="At least 10 characters with letters and numbers.">
        <input id="next" name="next" type="password" autoComplete="new-password" required className={inputClass} />
      </Field>
      <Field label="Confirm new password" htmlFor="confirm">
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={inputClass} />
      </Field>
      <button disabled={pending} className={adminButton("primary")}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
