// Formatting helpers (client + server safe).

/** ₹4.25 Cr, ₹85 L, ₹65,000 */
export function formatINR(amount: number | null | undefined, opts: { perMonth?: boolean } = {}): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) return "";
  let text: string;
  if (amount >= 10_000_000) {
    text = `₹${trim(amount / 10_000_000)} Cr`;
  } else if (amount >= 100_000) {
    text = `₹${trim(amount / 100_000)} L`;
  } else {
    text = `₹${amount.toLocaleString("en-IN")}`;
  }
  return opts.perMonth ? `${text} / month` : text;
}

function trim(n: number): string {
  return n.toFixed(2).replace(/\.?0+$/, "");
}

export function formatArea(value: number | null | undefined, unit: string | null | undefined): string {
  if (!value) return "";
  const u = { "sq-ft": "sq ft", "sq-yd": "sq yd", "sq-m": "sq m", acre: value === 1 ? "acre" : "acres" }[unit ?? ""] ?? unit ?? "";
  return `${value.toLocaleString("en-IN")} ${u}`.trim();
}

export function formatDate(value: string | Date | null | undefined, withTime = false): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
    timeZone: "Asia/Kolkata",
  });
}

export function timeAgo(value: string | Date | null | undefined): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  const s = Math.round((Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days < 30) return `${days} d ago`;
  return formatDate(d);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Digits-only phone for tel: / wa.me links. */
export function phoneDigits(phone: string | null | undefined): string {
  return (phone ?? "").replace(/\D/g, "");
}

export function whatsappLink(phone: string | null | undefined, message: string): string | null {
  const digits = phoneDigits(phone);
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function telLink(phone: string | null | undefined): string | null {
  const digits = phoneDigits(phone);
  if (digits.length < 10) return null;
  return `tel:+${digits.length === 10 ? `91${digits}` : digits}`;
}

/** The opening sentence of a passage — used where a page shows one line of support copy. */
export function firstSentence(text: string): string {
  return text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
}
