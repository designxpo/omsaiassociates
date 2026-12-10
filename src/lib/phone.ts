// Phone normalisation — dependency-free so it can ship to the browser.

/**
 * Normalise an Indian or international phone number.
 * Returns "+91XXXXXXXXXX" for Indian mobiles/landlines, "+<digits>" for international numbers, or null.
 */
export function normalisePhone(raw: string): string | null {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return null;
  // Explicit international format.
  if (trimmed.startsWith("+") || trimmed.startsWith("00")) {
    const intl = trimmed.startsWith("00") ? digits.slice(2) : digits;
    if (intl.startsWith("91")) return validIndian(intl.slice(2));
    return intl.length >= 8 && intl.length <= 15 ? `+${intl}` : null;
  }
  if (digits.length === 10) return validIndian(digits);
  if (digits.length === 11 && digits.startsWith("0")) return validIndian(digits.slice(1));
  if (digits.length === 12 && digits.startsWith("91")) return validIndian(digits.slice(2));
  return null;
}

function validIndian(ten: string): string | null {
  if (ten.length !== 10) return null;
  // Mobiles start 6–9; Delhi NCR landlines (011…, 0124…, 0120…) arrive here without the 0.
  if (/^[6-9]\d{9}$/.test(ten) || /^(11|124|120|129)\d{6,8}$/.test(ten)) return `+91${ten}`;
  return null;
}
