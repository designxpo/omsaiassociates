import Link from "next/link";
import type { ReactNode } from "react";
import { LEAD_STATUSES, labelOf, PUBLISH_STATUS, AVAILABILITY } from "@/lib/constants";

export const inputClass =
  "w-full rounded-xl border border-[#e3ded3] bg-white px-3.5 py-2.5 text-[0.95rem] text-charcoal shadow-[inset_0_1px_0_rgba(0,0,0,0.02)] outline-none transition focus:border-forest/50 focus:ring-4 focus:ring-forest/10 disabled:bg-[#f4f2ed] disabled:text-muted";
export const labelClass = "mb-1.5 block text-[0.8rem] font-medium text-charcoal/80";

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <div className="mb-2 text-sm text-muted">{eyebrow}</div>}
        <h1 className="text-[1.9rem] leading-tight text-forest md:text-[2.2rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[0.95rem] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, action, children, className = "", padded = true }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; padded?: boolean }) {
  return (
    <section className={`rounded-2xl border border-[#ebe6dc] bg-white shadow-[0_1px_2px_rgba(14,43,34,0.04)] ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-[#f0ece4] px-5 py-3.5">
          {title && <h2 className="text-[0.95rem] font-semibold text-charcoal">{title}</h2>}
          {action}
        </header>
      )}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

type Tone = "neutral" | "green" | "gold" | "red" | "amber" | "blue" | "dark";
const TONES: Record<Tone, string> = {
  neutral: "bg-[#f1eee7] text-charcoal/80",
  green: "bg-[#e3f1ea] text-[#155c3f]",
  gold: "bg-[#f4ecdc] text-gold-ink",
  red: "bg-[#fbe7e6] text-[#a3302f]",
  amber: "bg-[#fdf1d8] text-[#8a5a00]",
  blue: "bg-[#e6eefb] text-[#2a4f8f]",
  dark: "bg-forest text-ivory",
};

export function Badge({ tone = "neutral", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}>{children}</span>;
}

const STATUS_TONE: Record<string, Tone> = {
  new: "blue",
  contacted: "neutral",
  qualified: "gold",
  shortlisted: "gold",
  site_visit_scheduled: "amber",
  site_visit_completed: "amber",
  negotiation: "amber",
  closed_won: "green",
  closed_lost: "red",
  on_hold: "neutral",
};
export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={STATUS_TONE[status] ?? "neutral"}>{labelOf(LEAD_STATUSES, status)}</Badge>;
}

export function PriorityBadge({ priority, score }: { priority: string; score?: number }) {
  const tone: Tone = priority === "hot" ? "red" : priority === "warm" ? "amber" : "neutral";
  const icon = priority === "hot" ? "▲" : priority === "warm" ? "●" : "○";
  return (
    <Badge tone={tone}>
      <span aria-hidden>{icon}</span>
      {priority[0].toUpperCase() + priority.slice(1)}
      {score !== undefined && <span className="opacity-70">· {score}</span>}
    </Badge>
  );
}

export function PublishBadge({ status }: { status: string }) {
  const tone: Tone = status === "published" ? "green" : status === "pending_review" ? "amber" : status === "archived" ? "neutral" : status === "on_hold" ? "gold" : "blue";
  return <Badge tone={tone}>{labelOf(PUBLISH_STATUS, status)}</Badge>;
}

export function AvailabilityBadge({ status }: { status: string }) {
  return <Badge tone={status === "available" ? "green" : status === "under-offer" ? "amber" : "neutral"}>{labelOf(AVAILABILITY, status)}</Badge>;
}

export function Notice({ tone = "green", children }: { tone?: "green" | "red" | "amber"; children: ReactNode }) {
  const cls = tone === "green" ? "border-[#cfe6da] bg-[#eef7f2] text-[#155c3f]" : tone === "red" ? "border-[#f2c9c7] bg-[#fdf0ef] text-[#a3302f]" : "border-[#f2deb0] bg-[#fdf6e6] text-[#7a5200]";
  return (
    <div role="status" className={`mb-6 rounded-xl border px-4 py-3 text-sm ${cls}`}>
      {children}
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#e0dacd] bg-white/60 px-6 py-14 text-center">
      <p className="font-display text-xl text-forest">{title}</p>
      {body && <p className="mt-2 max-w-md text-sm text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Pagination({ page, total, pageSize, href }: { page: number; total: number; pageSize: number; href: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-5 flex items-center justify-between text-sm text-muted">
      <span>
        Page {page} of {pages} · {total.toLocaleString("en-IN")} total
      </span>
      <span className="flex gap-2">
        {page > 1 && (
          <Link className={adminButton("secondary", "sm")} href={href(page - 1)}>
            ← Previous
          </Link>
        )}
        {page < pages && (
          <Link className={adminButton("secondary", "sm")} href={href(page + 1)}>
            Next →
          </Link>
        )}
      </span>
    </nav>
  );
}

export function adminButton(variant: "primary" | "secondary" | "ghost" | "danger" = "primary", size: "sm" | "md" = "md") {
  const v = {
    primary: "bg-forest text-white hover:bg-forest-soft shadow-[0_1px_2px_rgba(14,43,34,0.2)]",
    secondary: "border border-[#e3ded3] bg-white text-forest hover:border-forest/30 hover:bg-[#fbfaf7]",
    ghost: "text-forest hover:bg-forest/5",
    danger: "border border-[#f2c9c7] bg-white text-[#a3302f] hover:bg-[#fdf0ef]",
  }[variant];
  const s = size === "sm" ? "h-8 px-3 text-[0.8rem]" : "h-10 px-4 text-sm";
  return `inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition active:scale-[0.98] disabled:opacity-50 ${s} ${v}`;
}

export function Field({ label, htmlFor, error, hint, children, className = "" }: { label: string; htmlFor?: string; error?: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && (
        <p className="mt-1 text-xs text-[#a3302f]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function DL({ items }: { items: { k: string; v: ReactNode }[] }) {
  const shown = items.filter((i) => i.v !== null && i.v !== undefined && i.v !== "");
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {shown.map((i) => (
        <div key={i.k}>
          <dt className="text-xs text-muted">{i.k}</dt>
          <dd className="mt-0.5 break-words text-[0.92rem] text-charcoal">{i.v}</dd>
        </div>
      ))}
    </dl>
  );
}
