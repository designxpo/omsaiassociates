#!/usr/bin/env node
/**
 * Builds public/og-default.jpg (1200×630, the image shown when a page is shared)
 * from the hero photograph, the light logo and the brand line.
 * Run after replacing assets/photos/hero-home.*:  node scripts/build-og.mjs
 */
import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const photos = path.join(root, "assets/photos");
const hero = (await readdir(photos)).find((f) => /^hero-home\.(jpe?g|png|webp)$/i.test(f));
if (!hero) {
  console.error("assets/photos/hero-home.* not found");
  process.exit(1);
}

const W = 1200;
const H = 630;
const overlay = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#0E2B22" stop-opacity="0.94"/>
      <stop offset="0.42" stop-color="#0E2B22" stop-opacity="0.78"/>
      <stop offset="0.75" stop-color="#0E2B22" stop-opacity="0.15"/>
      <stop offset="1" stop-color="#0E2B22" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#g)"/>
  <text x="72" y="330" font-family="Poppins, Helvetica Neue, Arial, sans-serif" font-weight="500" font-size="48" fill="#F5F0E7">Exceptional properties.</text>
  <text x="72" y="392" font-family="Poppins, Helvetica Neue, Arial, sans-serif" font-weight="400" font-size="48" fill="#D7BE8E">Trusted guidance.</text>
  <text x="74" y="470" font-family="Inter, Helvetica Neue, Arial, sans-serif" font-size="22" fill="#F5F0E7" fill-opacity="0.82">Real estate consultancy · Delhi · Gurugram · Noida</text>
</svg>`);

const logo = await sharp(path.join(root, "public/brand/logo-horizontal-light.webp")).resize({ width: 400 }).toBuffer();

await sharp(path.join(photos, hero))
  .resize(W, H, { fit: "cover", position: "right" })
  .composite([
    { input: overlay, top: 0, left: 0 },
    { input: logo, top: 140, left: 64 },
  ])
  .jpeg({ quality: 84, mozjpeg: true })
  .toFile(path.join(root, "public/og-default.jpg"));
console.log("✓ public/og-default.jpg");
