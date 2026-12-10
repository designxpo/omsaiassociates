import Image from "next/image";
import manifest from "@/content/image-manifest.json";
import { PHOTO_SLOTS, type PhotoKey, type PhotoTone } from "@/content/images";

type Entry = { src: string; width: number; height: number; blurDataURL: string };
const FILLED = manifest as Record<string, Entry | undefined>;

export function hasPhoto(key: PhotoKey): boolean {
  return Boolean(FILLED[key]);
}

export function photoSrc(key: PhotoKey): string | null {
  return FILLED[key]?.src ?? null;
}

const TONES: Record<PhotoTone, string> = {
  dusk: "bg-[radial-gradient(120%_90%_at_85%_10%,rgb(214_178_116/0.55),transparent_55%),radial-gradient(90%_80%_at_10%_100%,rgb(14_43_34/0.9),transparent_70%),linear-gradient(160deg,#2a5444_0%,#153b2f_55%,#0e2b22_100%)]",
  day: "bg-[radial-gradient(110%_80%_at_80%_0%,rgb(255_250_240/0.9),transparent_60%),linear-gradient(170deg,#dfe3d6_0%,#c5ceb9_55%,#a9b79f_100%)]",
  interior: "bg-[radial-gradient(70%_120%_at_15%_20%,rgb(255_248_235/0.95),transparent_60%),linear-gradient(160deg,#efe6d6_0%,#dccbb0_60%,#c7b08c_100%)]",
  night: "bg-[radial-gradient(80%_70%_at_80%_20%,rgb(185_154_98/0.18),transparent_60%),linear-gradient(170deg,#153b2f_0%,#0e2b22_100%)]",
};

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * A photograph from a named slot, filling its (positioned) parent.
 * Falls back to a tonal surface — light and texture only, never a drawing — until the slot has a file.
 */
export function Photo({
  slot,
  sizes = "100vw",
  priority = false,
  className = "",
  imgClassName = "",
  alt,
  label = "auto",
}: {
  slot: PhotoKey;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  /** Override the slot's alt text; pass "" when the photo is decorative next to a text label. */
  alt?: string;
  /** "auto" marks representative photography; "none" hides the mark (e.g. when the section says it). */
  label?: "auto" | "none";
}) {
  const def = PHOTO_SLOTS[slot];
  const file = FILLED[slot];
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {file ? (
        <Image
          src={file.src}
          alt={alt ?? def.alt}
          fill
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          blurDataURL={file.blurDataURL}
          className={`object-cover ${imgClassName}`}
        />
      ) : (
        <div className={`absolute inset-0 ${TONES[def.tone]} ${imgClassName}`} role={alt ? "img" : undefined} aria-label={alt || undefined}>
          <div className="absolute inset-0 opacity-[0.22] mix-blend-overlay" style={{ backgroundImage: GRAIN }} aria-hidden />
        </div>
      )}
      {file && def.representative && label === "auto" && (
        <span className="pointer-events-none absolute bottom-2.5 right-3 z-[1] text-[0.62rem] font-medium tracking-wide text-white/75 [text-shadow:0_1px_2px_rgb(0_0_0/0.45)]">
          Representative image
        </span>
      )}
    </div>
  );
}
