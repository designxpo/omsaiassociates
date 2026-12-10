#!/usr/bin/env node
/**
 * Turns source photographs into web-ready images and records them in the manifest.
 *
 *   1. Save a photo as assets/photos/<slot-key>.jpg|.jpeg|.png|.webp
 *      (slot keys are listed in src/content/images.ts and docs/IMAGE-PROMPTS.md)
 *   2. Run `npm run images`
 *
 * Output: public/images/<slot-key>.webp (max 2400px wide) plus a tiny blur preview in
 * src/content/image-manifest.json. <Photo> picks the slot up on the next build.
 */
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(root, "assets/photos");
const OUT = path.join(root, "public/images");
const MANIFEST = path.join(root, "src/content/image-manifest.json");
const slotsFile = await readFile(path.join(root, "src/content/images.ts"), "utf8");
const KNOWN = new Set([...slotsFile.matchAll(/^\s{2}"([a-z0-9-]+)": \{\n\s{4}key:/gm)].map((m) => m[1]));

await mkdir(OUT, { recursive: true });
const manifest = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));
const files = (await readdir(SRC)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
if (!files.length) console.log("No photos in assets/photos — nothing to do.");

for (const file of files) {
  const key = file.replace(/\.(jpe?g|png|webp)$/i, "").toLowerCase();
  if (!KNOWN.has(key)) {
    console.warn(`skip ${file}: "${key}" is not a slot in src/content/images.ts`);
    continue;
  }
  const input = sharp(path.join(SRC, file)).rotate();
  const out = path.join(OUT, `${key}.webp`);
  const info = await input.clone().resize({ width: 2400, withoutEnlargement: true }).webp({ quality: 80, effort: 5 }).toFile(out);
  const blur = await input.clone().resize(16).webp({ quality: 40 }).toBuffer();
  manifest[key] = {
    src: `/images/${key}.webp`,
    width: info.width,
    height: info.height,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
  };
  console.log(`✓ ${key}  ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + "\n");
console.log(`Manifest: ${Object.keys(sorted).length} of ${KNOWN.size} slots filled.`);
