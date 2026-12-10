import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "gold" | "light" | "outline-light";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-forest text-white hover:bg-forest-deep shadow-[0_10px_24px_-12px_rgb(21_59_47/0.7)]",
  secondary: "border border-forest/20 text-forest bg-white/80 hover:bg-white hover:border-forest/45",
  ghost: "text-forest hover:bg-forest/5",
  gold: "bg-champagne text-forest-deep hover:bg-[#c9ad78]",
  light: "bg-ivory text-forest-deep hover:bg-white",
  "outline-light": "border border-ivory/40 text-ivory hover:bg-ivory/10",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-[0.95rem]",
  lg: "h-[3.25rem] px-7 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[0.01em] press disabled:opacity-60 disabled:pointer-events-none whitespace-nowrap ${VARIANTS[variant]} ${SIZES[size]} ${extra}`;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode } & Omit<ComponentProps<typeof Link>, "href" | "className">) {
  const external = /^(https?:|tel:|mailto:)/.test(href);
  if (external) {
    return (
      <a href={href} className={buttonClass(variant, size, className)} {...(rest as ComponentProps<"a">)} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: { variant?: Variant; size?: Size } & ComponentProps<"button">) {
  return <button className={buttonClass(variant, size, className)} {...rest} />;
}

/** Pill with a round arrow at its end — the site's signature call to action. */
export function ArrowLink({
  href,
  children,
  tone = "forest",
  className = "",
}: {
  href: string;
  children: ReactNode;
  tone?: "forest" | "light" | "gold";
  className?: string;
}) {
  const shell =
    tone === "forest"
      ? "bg-forest text-white hover:bg-forest-deep shadow-[0_12px_28px_-14px_rgb(21_59_47/0.8)]"
      : tone === "gold"
        ? "bg-champagne text-forest-deep hover:bg-[#c9ad78]"
        : "bg-ivory text-forest-deep hover:bg-white";
  const dot = tone === "forest" ? "bg-white text-forest" : "bg-forest text-ivory";
  return (
    <Link href={href} className={`press inline-flex h-[3.25rem] items-center gap-3 rounded-full pl-6 pr-1.5 text-base font-medium ${shell} ${className}`}>
      {children}
      <span className={`arrow-dot h-10 w-10 ${dot}`} aria-hidden>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 8h10m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
