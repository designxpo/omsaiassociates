import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { getSettingsFresh } from "@/lib/settings";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireUser("settings:edit");
  const s = await getSettingsFresh();
  return (
    <>
      <PageHeader title="Website settings" description="Business details used across the website, structured data and lead notifications." />
      <div className="max-w-4xl">
        <SettingsForm s={s} />
      </div>
    </>
  );
}
