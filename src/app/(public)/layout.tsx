import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";
import { getSettings } from "@/lib/settings";

/** Search-console verification tags come from Admin → Settings (environment variables are the fallback). */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const google = s.googleVerification || process.env.GOOGLE_SITE_VERIFICATION || undefined;
  const bing = s.bingVerification || process.env.BING_SITE_VERIFICATION || undefined;
  return { verification: { google, other: bing ? { "msvalidate.01": bing } : undefined } };
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <PublicShell>{children}</PublicShell>;
}
