"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { saveSettings, settingsSchema } from "@/lib/settings";
import { normalisePhone } from "@/lib/phone";
import { audit } from "@/lib/admin/audit";
import { z } from "zod";

export interface SettingsState {
  ok?: boolean;
  message?: string;
  fieldErrors?: Record<string, string>;
}

const SOCIAL = ["instagram", "facebook", "linkedin", "youtube", "x", "googleBusiness"] as const;

export async function saveSettingsAction(_prev: SettingsState, fd: FormData): Promise<SettingsState> {
  const user = await requireUser("settings:edit");
  const t = (k: string) => String(fd.get(k) ?? "").trim();
  const errors: Record<string, string> = {};

  const phone = t("phone");
  const whatsapp = t("whatsapp");
  if (phone && !normalisePhone(phone)) errors.phone = "Enter a valid phone number.";
  if (whatsapp && !normalisePhone(whatsapp)) errors.whatsapp = "Enter a valid WhatsApp number.";
  const email = t("email");
  if (email && !z.email().safeParse(email).success) errors.email = "Enter a valid email.";
  const notify = t("notificationEmail");
  if (notify && notify.split(",").some((e) => !z.email().safeParse(e.trim()).success)) errors.notificationEmail = "Use valid emails, separated by commas.";
  const mapUrl = t("mapUrl");
  if (mapUrl && !/^https:\/\//.test(mapUrl)) errors.mapUrl = "Use an https:// link.";
  const year = t("foundingYear");
  if (year && (!/^\d{4}$/.test(year) || Number(year) < 1900 || Number(year) > new Date().getFullYear())) errors.foundingYear = "Enter a valid year.";
  const social: Record<string, string> = {};
  for (const k of SOCIAL) {
    const v = t(`social_${k}`);
    if (v && !/^https:\/\//.test(v)) errors[`social_${k}`] = "Use an https:// link.";
    social[k] = v;
  }
  if (Object.keys(errors).length) return { message: "Please check the highlighted fields.", fieldErrors: errors };

  const parsed = settingsSchema.safeParse({
    phone: phone ? normalisePhone(phone) : "",
    whatsapp: whatsapp ? normalisePhone(whatsapp) : "",
    email: email.toLowerCase(),
    address: t("address"),
    addressLocality: t("addressLocality"),
    postalCode: t("postalCode"),
    mapUrl,
    hours: t("hours"),
    reraNumber: t("reraNumber"),
    foundingYear: year,
    notificationEmail: notify,
    whatsappGreeting: t("whatsappGreeting") || undefined,
    reverifyDays: t("reverifyDays") || 14,
    gaId: t("gaId").toUpperCase(),
    gtmId: t("gtmId").toUpperCase(),
    googleVerification: t("googleVerification"),
    bingVerification: t("bingVerification"),
    social,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { message: "Please check the highlighted fields.", fieldErrors };
  }
  await saveSettings(parsed.data, user.id);
  await audit(user.id, "settings.update", "settings", "site");
  revalidatePath("/", "layout");
  return { ok: true, message: "Settings saved. The website updates within a minute." };
}
