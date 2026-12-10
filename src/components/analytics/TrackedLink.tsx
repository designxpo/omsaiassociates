"use client";

import type { ReactNode } from "react";
import { track, type AnalyticsEvent } from "@/lib/analytics";

/** An <a> that fires an analytics event on click (call / WhatsApp / external links). */
export function TrackedLink({
  href,
  event,
  params,
  className,
  external = false,
  children,
  ariaLabel,
}: {
  href: string;
  event: AnalyticsEvent;
  params?: Record<string, string | number | boolean | null | undefined>;
  className?: string;
  external?: boolean;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      onClick={() => track(event, params)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
