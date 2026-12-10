"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { mediaAction } from "@/app/admin/(panel)/properties/actions";
import { adminButton, inputClass } from "./ui";

interface Item {
  id: string;
  type: "image" | "floor-plan";
  url: string;
  alt: string;
}

export function MediaManager({ propertyId, items, coverUrl, storageReady }: { propertyId: string; items: Item[]; coverUrl: string; storageReady: boolean }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState<"image" | "floor-plan">("image");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    const list = Array.from(files).slice(0, 20);
    for (const [i, file] of list.entries()) {
      setBusy(`Uploading ${i + 1} of ${list.length}…`);
      const fd = new FormData();
      fd.set("file", file);
      fd.set("propertyId", propertyId);
      fd.set("kind", kind);
      const res = await fetch("/api/admin/uploads/", { method: "POST", body: fd }).catch(() => null);
      const json = res ? await res.json().catch(() => null) : null;
      if (!res?.ok || !json?.ok) {
        setError(`${file.name}: ${json?.error ?? "upload failed"}`);
        break;
      }
    }
    setBusy(null);
    if (input.current) input.current.value = "";
    router.refresh();
  }

  return (
    <section id="media" className="scroll-mt-24 rounded-2xl border border-[#ebe6dc] bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[0.95rem] font-semibold text-charcoal">Photos & floor plans</h2>
          <p className="mt-0.5 text-xs text-muted">Upload only real photos of this property. JPG, PNG, WebP or AVIF, up to 8 MB each. The first photo becomes the cover.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={kind} onChange={(e) => setKind(e.target.value as "image" | "floor-plan")} className={`${inputClass} !w-auto !py-2`} aria-label="Upload as">
            <option value="image">Photos</option>
            <option value="floor-plan">Floor plans</option>
          </select>
          <label className={`${adminButton("primary")} cursor-pointer ${!storageReady || busy ? "pointer-events-none opacity-50" : ""}`}>
            {busy ?? "Upload"}
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" onChange={(e) => upload(e.target.files)} disabled={!storageReady || Boolean(busy)} />
          </label>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted">
        Location and camera data are removed from every upload automatically. Avoid photos that show the house number, name plate, a car number plate
        or a street sign.
      </p>
      {!storageReady && <p className="mt-3 rounded-xl bg-[#fdf6e6] px-3 py-2 text-sm text-[#7a5200]">Image storage isn&rsquo;t configured for production. Add the SUPABASE_* storage variables to enable uploads.</p>}
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-[#fdf0ef] px-3 py-2 text-sm text-[#a3302f]">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-[#e0dacd] py-10 text-center text-sm text-muted">No photos yet. Until there are, the website shows “Photos shared on request”.</p>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((m, i) => (
            <li key={m.id} className="overflow-hidden rounded-xl border border-[#ebe6dc]">
              <div className="relative aspect-[4/3] bg-[#f3f0ea]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.alt || ""} className="h-full w-full object-cover" loading="lazy" />
                <span className="absolute left-2 top-2 flex gap-1">
                  {m.url === coverUrl && <span className="rounded-full bg-forest px-2 py-0.5 text-[0.7rem] text-white">Cover</span>}
                  {m.type === "floor-plan" && <span className="rounded-full bg-white/90 px-2 py-0.5 text-[0.7rem] text-charcoal">Floor plan</span>}
                </span>
              </div>
              <div className="space-y-2 p-3">
                <form action={mediaAction} className="flex gap-1.5">
                  <input type="hidden" name="property_id" value={propertyId} />
                  <input type="hidden" name="media_id" value={m.id} />
                  <input type="hidden" name="op" value="alt" />
                  <input name="alt" defaultValue={m.alt} placeholder="Describe the photo (alt text)" className={`${inputClass} !py-1.5 text-sm`} aria-label="Alt text" />
                  <button className={adminButton("secondary", "sm")}>Save</button>
                </form>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ["up", "↑", i === 0],
                      ["down", "↓", i === items.length - 1],
                      ["cover", "Make cover", m.type !== "image" || m.url === coverUrl],
                    ] as const
                  ).map(([op, label, disabled]) => (
                    <form key={op} action={mediaAction}>
                      <input type="hidden" name="property_id" value={propertyId} />
                      <input type="hidden" name="media_id" value={m.id} />
                      <input type="hidden" name="op" value={op} />
                      <button disabled={disabled} className={adminButton("ghost", "sm")}>
                        {label}
                      </button>
                    </form>
                  ))}
                  <form
                    action={mediaAction}
                    className="ml-auto"
                    onSubmit={(e) => {
                      if (!window.confirm("Delete this photo?")) e.preventDefault();
                    }}
                  >
                    <input type="hidden" name="property_id" value={propertyId} />
                    <input type="hidden" name="media_id" value={m.id} />
                    <input type="hidden" name="op" value="delete" />
                    <button className={adminButton("danger", "sm")}>Delete</button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
