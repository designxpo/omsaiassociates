"use client";

import Link from "next/link";
import { IconPhone, IconWhatsApp, IconDocument } from "@/components/ui/icons";
import { track } from "@/lib/analytics";

/** Persistent Call / WhatsApp / Enquire actions on small screens. Body has bottom padding so nothing is covered. */
export function MobileActionBar({ telHref, whatsappHref }: { telHref: string | null; whatsappHref: string | null }) {
  const cols = 1 + (telHref ? 1 : 0) + (whatsappHref ? 1 : 0);
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className={`grid ${cols === 3 ? "grid-cols-3" : cols === 2 ? "grid-cols-2" : "grid-cols-1"} divide-x divide-border`}>
        {telHref && (
          <a href={telHref} onClick={() => track("click_call", { location: "mobile_bar" })} className="flex h-14 items-center justify-center gap-2 text-sm font-medium text-forest">
            <IconPhone size={18} /> Call
          </a>
        )}
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("click_whatsapp", { location: "mobile_bar" })}
            className="flex h-14 items-center justify-center gap-2 text-sm font-medium text-forest"
          >
            <IconWhatsApp size={18} /> WhatsApp
          </a>
        )}
        <Link href="/share-requirement/" className="flex h-14 items-center justify-center gap-2 bg-forest text-sm font-medium text-white">
          <IconDocument size={18} /> Share requirement
        </Link>
      </div>
    </div>
  );
}
