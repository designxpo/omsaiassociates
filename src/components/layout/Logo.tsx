import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/content/site";

/** Brand assets live in /public/brand and can be swapped for the final vector artwork. */
export function Logo({ variant = "dark", className = "", priority = false }: { variant?: "dark" | "light"; className?: string; priority?: boolean }) {
  return (
    <Link href="/" className={`inline-flex shrink-0 items-center ${className}`} aria-label={`${BRAND.name} — home`}>
      <Image
        src={variant === "light" ? "/brand/logo-horizontal-light.webp" : "/brand/logo-horizontal.webp"}
        alt={`${BRAND.name} — ${BRAND.descriptor}`}
        width={900}
        height={237}
        priority={priority}
        className="h-11 w-auto md:h-12"
      />
    </Link>
  );
}
