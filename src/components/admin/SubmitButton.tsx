"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";
import { adminButton } from "./ui";

export function SubmitButton({
  children,
  variant = "primary",
  size = "md",
  pendingLabel = "Saving…",
  confirm,
  className = "",
  name,
  value,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  pendingLabel?: string;
  confirm?: string;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      aria-busy={pending}
      className={`${adminButton(variant, size)} ${className}`}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
