"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAIN_NAV } from "@/content/site";
import { Logo } from "./Logo";
import { IconClose, IconMenu, IconPhone, IconWhatsApp } from "@/components/ui/icons";
import { track } from "@/lib/analytics";

export function SiteHeader({ telHref, whatsappHref }: { telHref: string | null; whatsappHref: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const first = panelRef.current?.querySelector<HTMLElement>("a,button");
    first?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && panelRef.current) {
        const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>("a,button"));
        if (!items.length) return;
        const firstEl = items[0];
        const lastEl = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-500 ${
          scrolled ? "material shadow-[0_1px_0_rgb(21_59_47/0.06),0_12px_32px_-24px_rgb(21_59_47/0.5)]" : "bg-transparent"
        }`}
      >
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <div className={`container-x flex items-center justify-between gap-6 transition-[height] duration-500 ${scrolled ? "h-[4.25rem]" : "h-[5.25rem]"}`}>
          <Logo priority />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-0.5 rounded-full border border-forest/10 bg-white/55 p-1 backdrop-blur-sm">
              {MAIN_NAV.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`block rounded-full px-3.5 py-2 text-[0.9rem] transition-colors duration-200 ${
                        active ? "bg-forest text-white" : "text-charcoal/80 hover:bg-forest/[0.06] hover:text-forest"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <div className="flex items-center gap-2">
            {telHref && (
              <a
                href={telHref}
                onClick={() => track("click_call", { location: "header" })}
                className="press hidden h-11 w-11 items-center justify-center rounded-full border border-forest/15 bg-white/60 text-forest hover:bg-white md:inline-flex"
                aria-label="Call Om Sai Associates"
              >
                <IconPhone size={18} />
              </a>
            )}
            <Link
              href="/share-requirement/"
              className="press group hidden h-11 items-center gap-2.5 rounded-full bg-forest pl-5 pr-1.5 text-[0.92rem] font-medium text-white hover:bg-forest-deep sm:inline-flex"
            >
              Speak to a Consultant
              <span className="arrow-dot h-8 w-8 bg-white text-forest" aria-hidden>
                →
              </span>
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="press inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest/15 bg-white/70 text-forest lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <IconMenu />
            </button>
          </div>
        </div>
      </header>

      {/* Menu sheet slides in from the side it is opened on, and leaves the same way. */}
      <div className="scrim fixed inset-0 z-50 bg-forest-deep/40 lg:hidden" data-open={open} onClick={() => setOpen(false)} aria-hidden />
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={!open}
        data-open={open}
        className="sheet fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col overflow-y-auto bg-ivory shadow-[var(--shadow-float)] lg:hidden"
      >
        <div className="flex h-[5.25rem] items-center justify-between px-5">
          <Logo />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              toggleRef.current?.focus();
            }}
            className="press inline-flex h-11 w-11 items-center justify-center rounded-full border border-forest/15 bg-white text-forest"
            aria-label="Close menu"
            tabIndex={open ? 0 : -1}
          >
            <IconClose />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 px-5 pb-8">
          <ul className="divide-y divide-border border-y border-border">
            {[{ href: "/", label: "Home" }, ...MAIN_NAV].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="flex items-center justify-between py-3.5 font-display text-[1.6rem] text-charcoal aria-[current=page]:text-forest"
                >
                  {item.label}
                  <span aria-hidden className="text-base text-gold-ink">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid gap-3">
            <Link
              href="/share-requirement/"
              tabIndex={open ? 0 : -1}
              className="press flex h-[3.25rem] items-center justify-center rounded-full bg-forest font-medium text-white"
            >
              Speak to a Consultant
            </Link>
            <div className="grid grid-cols-2 gap-3">
              {telHref && (
                <a
                  href={telHref}
                  tabIndex={open ? 0 : -1}
                  onClick={() => track("click_call", { location: "mobile_menu" })}
                  className="press flex h-12 items-center justify-center gap-2 rounded-full border border-forest/20 bg-white text-forest"
                >
                  <IconPhone size={18} /> Call
                </a>
              )}
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  tabIndex={open ? 0 : -1}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("click_whatsapp", { location: "mobile_menu" })}
                  className="press flex h-12 items-center justify-center gap-2 rounded-full border border-forest/20 bg-white text-forest"
                >
                  <IconWhatsApp size={18} /> WhatsApp
                </a>
              )}
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
