import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  as: As = "h2",
  light = false,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  light?: boolean;
  action?: ReactNode;
}) {
  const center = align === "center";
  return (
    <div data-reveal className={`flex flex-col gap-6 ${action ? "md:flex-row md:items-end md:justify-between" : ""} ${center ? "items-center text-center" : ""}`}>
      <div className={`max-w-2xl ${center ? "mx-auto" : ""}`}>
        {eyebrow && <p className={`chip mb-5 ${light ? "chip-light" : ""}`}>{eyebrow}</p>}
        <As className={`display-lg ${light ? "text-ivory" : "text-charcoal"}`}>{title}</As>
        {lede && <p className={`mt-4 text-base leading-relaxed md:text-lg ${light ? "text-ivory/80" : "text-muted"}`}>{lede}</p>}
      </div>
      {action}
    </div>
  );
}
