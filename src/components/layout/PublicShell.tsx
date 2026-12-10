import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileActionBar } from "@/components/layout/MobileActionBar";
import { Analytics } from "@/components/analytics/Analytics";
import { MotionRuntime } from "@/components/motion/MotionRuntime";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSettings } from "@/lib/settings";
import { telLink, whatsappLink } from "@/lib/format";
import { organizationSchema, websiteSchema } from "@/lib/seo";

/** Header, footer, mobile action bar, site-wide structured data and analytics for every public page. */
export async function PublicShell({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const tel = telLink(settings.phone);
  const wa = whatsappLink(settings.whatsapp || settings.phone, settings.whatsappGreeting);
  return (
    <>
      <SiteHeader telHref={tel} whatsappHref={wa} />
      <main id="main">{children}</main>
      <SiteFooter settings={settings} />
      {/* Keeps the footer clear of the fixed mobile action bar. */}
      <div className="h-14 bg-forest-deep md:hidden" aria-hidden />
      <MobileActionBar telHref={tel} whatsappHref={wa} />
      <JsonLd data={[organizationSchema(settings), websiteSchema()]} />
      <Analytics gaId={settings.gaId} gtmId={settings.gtmId} />
      <MotionRuntime />
    </>
  );
}
