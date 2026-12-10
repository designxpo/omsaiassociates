import { describe, expect, it } from "vitest";
import sharp from "sharp";
import { findPrivateDetail, privacyErrors } from "@/lib/properties/privacy";
import { sanitizeImage } from "@/lib/storage";

describe("listing privacy guard", () => {
  const blocked = [
    "Call the owner on 98765 43210",
    "+91-9876543210 for visits",
    "Email owner@example.com",
    "Message wa.me/919876543210",
    "See https://maps.google.com/?q=28.55,77.2",
    "House No. 24, Green Park",
    "H.No 24 near the market",
    "Plot number 7",
    "Flat no: 302, Tower B",
    "M-24, Green Park",
    "B-1/23 Safdarjung Enclave",
    "Corner house in E Block",
    "Located in Block C",
    "Pocket 2, Sector 12",
    "Gali No 5",
    "Contact Mr. Sharma",
    "Ask for the owner's number",
    "#24 main road",
  ];
  it.each(blocked)("blocks: %s", (text) => {
    expect(findPrivateDetail(text)).not.toBeNull();
  });

  const allowed = [
    "3 BHK builder floor with lift, 2nd floor of 4",
    "Plot 300 sq yd, east facing",
    "Asking ₹4.25 Cr, 1,800 sq ft",
    "Two minutes from NH-48",
    "A short walk to the market — a block away from the park",
    "The street is quiet and green",
    "Close to Dr Mukherjee Nagar",
    "Sector 45, Gurugram",
    "Walk to Green Park metro (Yellow Line)",
    "Park-facing, stilt parking for one car",
    "Possession in 3 months",
    "Built in 2021, Italian marble floors",
  ];
  it.each(allowed)("allows: %s", (text) => {
    expect(findPrivateDetail(text)).toBeNull();
  });

  it("names every problem in one message", () => {
    expect(findPrivateDetail("Call owner Mr. Sharma on 98765 43210. House No. M-24.")).toBe(
      "a phone number, a door or block number (e.g. “M-24”) and a person’s name",
    );
  });

  it("reports the field and checks every feature line", () => {
    const errors = privacyErrors({ title: "3 BHK in Green Park", description: "Lovely home.", features: ["Lift", "Owner: Mr. Kapoor"] });
    expect(Object.keys(errors)).toEqual(["features"]);
    expect(errors.features).toMatch(/person/);
  });
});

describe("uploaded photos", () => {
  it("strips GPS and camera metadata and converts to WebP", async () => {
    const withGps = await sharp({ create: { width: 64, height: 48, channels: 3, background: "#7a8b6c" } })
      .jpeg()
      .withExif({
        IFD0: { Make: "TestPhone", Model: "Camera 1" },
        IFD3: { GPSLatitudeRef: "N", GPSLatitude: "28/1 33/1 36/1", GPSLongitudeRef: "E", GPSLongitude: "77/1 12/1 0/1" },
      })
      .toBuffer();
    const before = await sharp(withGps).metadata();
    expect(before.exif?.toString("latin1")).toContain("TestPhone");

    const out = await sanitizeImage(new Uint8Array(withGps), "image");
    expect(out.ext).toBe("webp");
    const after = await sharp(Buffer.from(out.bytes)).metadata();
    expect(after.format).toBe("webp");
    expect(after.exif).toBeUndefined();
    expect(after.xmp).toBeUndefined();
    expect(after.iptc).toBeUndefined();
    expect(Buffer.from(out.bytes).toString("latin1")).not.toContain("TestPhone");
  });

  it("keeps large photos within 2400 px", async () => {
    const big = await sharp({ create: { width: 4000, height: 3000, channels: 3, background: "#ffffff" } }).jpeg().toBuffer();
    const out = await sanitizeImage(new Uint8Array(big), "image");
    const meta = await sharp(Buffer.from(out.bytes)).metadata();
    expect(meta.width).toBe(2400);
    expect(meta.height).toBe(1800);
  });
});
