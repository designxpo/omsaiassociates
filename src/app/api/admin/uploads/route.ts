import { revalidatePath } from "next/cache";
import { userWith } from "@/lib/auth/session";
import { queryOne } from "@/lib/db";
import { sameOrigin } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES, saveImage, sniffImage } from "@/lib/storage";
import { audit } from "@/lib/admin/audit";
import { isUuid } from "@/lib/admin/properties";

/** Upload one listing image or floor plan. multipart/form-data: file, propertyId, kind (image | floor-plan). */
export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return Response.json({ ok: false, error: "Bad origin." }, { status: 403 });
  const user = await userWith("properties:edit");
  if (!user) return Response.json({ ok: false, error: "Not allowed." }, { status: 403 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const propertyId = String(form?.get("propertyId") ?? "");
  const kind = form?.get("kind") === "floor-plan" ? "floor-plan" : "image";
  if (!(file instanceof File) || !isUuid(propertyId)) return Response.json({ ok: false, error: "Missing file or listing." }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return Response.json({ ok: false, error: "Images must be 8 MB or smaller." }, { status: 413 });

  const property = await queryOne<{ id: string; cover_image_url: string | null; slug: string }>(
    "select id, cover_image_url, slug from properties where id = $1",
    [propertyId],
  );
  if (!property) return Response.json({ ok: false, error: "Listing not found." }, { status: 404 });

  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniffImage(bytes);
  if (!type) return Response.json({ ok: false, error: "Use a JPG, PNG, WebP or AVIF image." }, { status: 415 });

  try {
    const url = await saveImage(propertyId, bytes, type);
    const alt = String(form?.get("alt") ?? "").trim().slice(0, 200) || null;
    const row = await queryOne<{ id: string }>(
      `insert into property_media (property_id, media_type, url, alt_text, sort_order)
       values ($1, $2, $3, $4, coalesce((select max(sort_order) + 1 from property_media where property_id = $1), 0)) returning id`,
      [propertyId, kind, url, alt],
    );
    if (kind === "image" && !property.cover_image_url) {
      await queryOne("update properties set cover_image_url = $2, updated_at = now() where id = $1 returning id", [propertyId, url]);
    }
    await audit(user.id, "property.media_add", "property", propertyId, { url, kind });
    revalidatePath(`/property/${property.slug}/`);
    return Response.json({ ok: true, id: row?.id, url });
  } catch (err) {
    console.error("[uploads]", (err as Error).message);
    return Response.json({ ok: false, error: (err as Error).message || "Upload failed." }, { status: 500 });
  }
}
