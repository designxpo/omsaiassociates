import Image from "next/image";
import manifest from "@/content/image-manifest.json";
import { PHOTO_SLOTS, type PhotoKey, type PhotoTone } from "@/content/images";

type Entry = { src: string; width: number; height: number; blurDataURL: string };
const FILLED = manifest as Record<string, Entry | undefined>;

/**
 * While a slot has no photograph of its own, borrow the closest real one rather than
 * painting a placeholder. Order matters: the first filled slot wins.
 */
const STAND_INS: Record<PhotoKey, PhotoKey[]> = {
  "hero-home": ["type-independent-house", "type-builder-floor", "type-farmhouse"],
  "interior-living": ["office-interior", "consult-keys", "type-builder-floor"],
  "type-builder-floor": ["region-south-delhi", "type-independent-house", "region-west-delhi"],
  "type-independent-house": ["hero-home", "region-central-delhi", "type-builder-floor"],
  "type-apartment": ["region-gurugram", "region-noida", "type-builder-floor"],
  "type-commercial": ["region-gurugram", "office-interior", "type-apartment", "type-builder-floor"],
  "type-plot": ["type-farmhouse", "region-south-delhi", "type-independent-house"],
  "type-farmhouse": ["hero-home", "type-independent-house", "type-plot"],
  "region-south-delhi": ["type-builder-floor", "region-west-delhi", "type-independent-house"],
  "region-central-delhi": ["type-independent-house", "region-south-delhi", "hero-home"],
  "region-west-delhi": ["region-south-delhi", "type-builder-floor", "type-independent-house"],
  "region-gurugram": ["type-apartment", "type-commercial", "region-noida", "type-builder-floor"],
  "region-noida": ["type-apartment", "region-gurugram", "type-builder-floor"],
  "consult-keys": ["interior-living", "office-interior"],
  "office-interior": ["interior-living", "consult-keys"],
  "footer-leaves": [],
};

function resolve(slot: PhotoKey): PhotoKey | null {
  if (FILLED[slot]) return slot;
  return STAND_INS[slot].find((k) => FILLED[k]) ?? null;
}

export function hasPhoto(key: PhotoKey): boolean {
  return resolve(key) !== null;
}

export function photoSrc(key: PhotoKey): string | null {
  const k = resolve(key);
  return k ? FILLED[k]!.src : null;
}

/** Flat brand surfaces, used only when no photograph exists at all. */
const SURFACE: Record<PhotoTone, string> = {
  dusk: "bg-forest-deep",
  night: "bg-forest-deep",
  day: "bg-[#DCD5C5]",
  interior: "bg-[#E7DDCC]",
};

/**
 * A photograph from a named slot, filling its (positioned) parent.
 * An empty slot shows a related photograph (see STAND_INS); with no photographs at all,
 * a flat brand surface. Never an illustration.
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
  const shown = resolve(slot);
  const file = shown ? FILLED[shown] : undefined;
  const def = PHOTO_SLOTS[shown ?? slot];
  // A stand-in is described by its own alt text, never the slot's, so screen readers hear what is really shown.
  const altText = alt === "" ? "" : shown === slot ? (alt ?? def.alt) : def.alt;
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {file ? (
        <Image
          src={file.src}
          alt={altText}
          fill
          sizes={sizes}
          priority={priority}
          placeholder="blur"
          blurDataURL={file.blurDataURL}
          className={`object-cover ${imgClassName}`}
        />
      ) : (
        <div className={`absolute inset-0 ${SURFACE[def.tone]} ${imgClassName}`} aria-hidden />
      )}
      {file && def.representative && label === "auto" && (
        <span className="pointer-events-none absolute bottom-2.5 right-3 z-[1] text-[0.62rem] font-medium tracking-wide text-white/75 [text-shadow:0_1px_2px_rgb(0_0_0/0.45)]">
          Representative image
        </span>
      )}
    </div>
  );
}
