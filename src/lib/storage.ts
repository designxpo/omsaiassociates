import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/**
 * Listing media storage.
 *  - Production: Supabase Storage (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY + SUPABASE_STORAGE_BUCKET, a public bucket).
 *  - Local / single server: files under .data/uploads, served by /media/[...path].
 */
export const LOCAL_UPLOAD_DIR = path.join(process.cwd(), ".data", "uploads");
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, "") ?? "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const bucket = process.env.SUPABASE_STORAGE_BUCKET ?? "";
  return url && key && bucket ? { url, key, bucket } : null;
}

export function storageMode(): "supabase" | "local" | "none" {
  if (supabaseConfig()) return "supabase";
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_LOCAL_UPLOADS === "1") return "local";
  return "none";
}

/** Detect image type from magic bytes. SVG is deliberately not accepted. */
export function sniffImage(bytes: Uint8Array): { ext: string; mime: string } | null {
  const b = bytes;
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" };
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return { ext: "webp", mime: "image/webp" };
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return { ext: "avif", mime: "image/avif" };
  return null;
}

/**
 * Re-encode an upload before it is stored. Phone photos carry EXIF data — GPS coordinates of where they
 * were taken, the camera, the time — which would reveal a listing's exact location to anyone who saves
 * the image. sharp writes none of the input metadata unless asked, so the output is clean. The photo is
 * turned upright first (EXIF orientation), capped at 2400 px and stored as WebP.
 */
export async function sanitizeImage(bytes: Uint8Array, kind: "image" | "floor-plan"): Promise<{ bytes: Uint8Array; ext: "webp"; mime: "image/webp" }> {
  const out = await sharp(bytes, { failOn: "error", limitInputPixels: 80_000_000 })
    .rotate()
    .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
    .webp({ quality: kind === "floor-plan" ? 92 : 82 })
    .toBuffer();
  return { bytes: new Uint8Array(out), ext: "webp", mime: "image/webp" };
}

export async function saveImage(folder: string, bytes: Uint8Array, kind: { ext: string; mime: string }): Promise<string> {
  const safeFolder = folder.replace(/[^a-zA-Z0-9-]/g, "");
  const name = `${randomUUID()}.${kind.ext}`;
  const sb = supabaseConfig();
  if (sb) {
    const objectPath = `${safeFolder}/${name}`;
    const res = await fetch(`${sb.url}/storage/v1/object/${sb.bucket}/${objectPath}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${sb.key}`, apikey: sb.key, "Content-Type": kind.mime, "x-upsert": "false", "Cache-Control": "31536000" },
      body: Buffer.from(bytes),
    });
    if (!res.ok) throw new Error(`Storage upload failed (HTTP ${res.status}).`);
    return `${sb.url}/storage/v1/object/public/${sb.bucket}/${objectPath}`;
  }
  if (storageMode() === "none") throw new Error("Image storage is not configured. Set the SUPABASE_* storage variables.");
  const dir = path.join(LOCAL_UPLOAD_DIR, safeFolder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return `/media/${safeFolder}/${name}`;
}

/** Best-effort removal of a stored file (DB rows are the source of truth). */
export async function deleteImage(url: string): Promise<void> {
  try {
    const sb = supabaseConfig();
    if (sb && url.startsWith(`${sb.url}/storage/v1/object/public/${sb.bucket}/`)) {
      const objectPath = url.slice(`${sb.url}/storage/v1/object/public/${sb.bucket}/`.length);
      await fetch(`${sb.url}/storage/v1/object/${sb.bucket}/${objectPath}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${sb.key}`, apikey: sb.key },
      });
      return;
    }
    if (url.startsWith("/media/")) {
      const rel = path.normalize(url.slice("/media/".length));
      if (rel.startsWith("..") || path.isAbsolute(rel)) return;
      await unlink(path.join(LOCAL_UPLOAD_DIR, rel));
    }
  } catch (err) {
    console.error("[storage] delete failed:", (err as Error).message);
  }
}
