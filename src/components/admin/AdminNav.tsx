"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export interface NavItem {
  href: string;
  label: string;
  icon: "dashboard" | "today" | "leads" | "pipeline" | "properties" | "contacts" | "content" | "settings" | "users" | "integrations" | "account";
}

const ICONS: Record<NavItem["icon"], string> = {
  dashboard: "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
  today: "M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11zM7 11h5v5H7z",
  pipeline: "M3 3h5v18H3V3zm6.5 0h5v12h-5V3zM16 3h5v8h-5V3z",
  content: "M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zM16 18H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z",
  leads: "M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z",
  properties: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
  contacts: "M20 0H4v2h16V0zM4 24h16v-2H4v2zM20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 2.75c1.24 0 2.25 1.01 2.25 2.25S13.24 11.25 12 11.25 9.75 10.24 9.75 9 10.76 6.75 12 6.75zM17 17H7v-1.5c0-1.67 3.33-2.5 5-2.5s5 .83 5 2.5V17z",
  settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 00.12-.61l-1.92-3.32a.488.488 0 00-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 00-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 00-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
  users: "M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z",
  integrations: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
  account: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z",
};

function Icon({ name }: { name: NavItem["icon"] }) {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

export function AdminNav({ items, userName, roleLabel }: { items: NavItem[]; userName: string; roleLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  // The most specific matching item wins, so /admin/leads/board/ highlights Pipeline, not Leads.
  const best = items
    .filter((i) => (i.href === "/admin/" ? pathname === "/admin/" || pathname === "/admin" : pathname.startsWith(i.href)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const isActive = (href: string) => href === best;

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <div className="px-5 pb-6 pt-6">
        <Link href="/admin/" className="block">
          <Image src="/brand/logo-horizontal-light.webp" alt="Om Sai Associates" width={900} height={237} className="h-10 w-auto" priority />
        </Link>
        <p className="mt-2 text-[0.7rem] uppercase tracking-[0.18em] text-champagne/80">Admin</p>
      </div>
      <ul className="flex-1 space-y-0.5 px-3">
        {items.map((i) => {
          const active = isActive(i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[0.92rem] transition-colors ${
                  active ? "bg-ivory/12 text-white" : "text-ivory/70 hover:bg-ivory/6 hover:text-white"
                }`}
              >
                <span className={active ? "text-champagne" : "text-ivory/50 group-hover:text-ivory/80"}>
                  <Icon name={i.icon} />
                </span>
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="border-t border-ivory/10 px-5 py-5">
        <Link href="/admin/account/" className="block text-sm text-white hover:underline">
          {userName}
        </Link>
        <p className="text-xs text-ivory/55">{roleLabel}</p>
        <div className="mt-4 flex items-center gap-2">
          <a href="/" target="_blank" rel="noopener noreferrer" className="rounded-full border border-ivory/20 px-3 py-1.5 text-xs text-ivory/80 hover:border-champagne hover:text-champagne">
            View website ↗
          </a>
          <form action="/admin/logout/" method="post">
            <button type="submit" className="rounded-full border border-ivory/20 px-3 py-1.5 text-xs text-ivory/80 hover:border-champagne hover:text-champagne">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-forest-deep lg:block">{nav}</aside>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#ebe6dc] bg-white/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/admin/" className="font-display text-lg text-forest">
          Om Sai Admin
        </Link>
        <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-[#e3ded3] px-3 py-1.5 text-sm text-forest" aria-expanded={open} aria-controls="admin-drawer">
          Menu
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" id="admin-drawer">
          <button type="button" className="absolute inset-0 bg-black/40 backdrop-blur-sm" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 animate-[osa-slide-in_0.32s_cubic-bezier(0.32,0.72,0,1)] bg-forest-deep shadow-2xl">{nav}</div>
        </div>
      )}
    </>
  );
}
