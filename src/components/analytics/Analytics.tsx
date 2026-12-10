import Script from "next/script";

/**
 * Loads GA4 (NEXT_PUBLIC_GA_ID) and/or GTM (NEXT_PUBLIC_GTM_ID) only when configured,
 * and an optional Taco AI widget script (NEXT_PUBLIC_TACO_AI_WIDGET_SRC).
 */
export function Analytics({ gaId, gtmId }: { gaId?: string; gtmId?: string } = {}) {
  // IDs saved in Admin → Settings win; the environment variables remain a fallback.
  const ga = gaId?.trim() || process.env.NEXT_PUBLIC_GA_ID?.trim();
  const gtm = gtmId?.trim() || process.env.NEXT_PUBLIC_GTM_ID?.trim();
  const taco = process.env.NEXT_PUBLIC_TACO_AI_WIDGET_SRC?.trim();
  const safeId = (id: string) => /^[A-Z0-9-]+$/i.test(id);

  return (
    <>
      {gtm && safeId(gtm) && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}
        </Script>
      )}
      {ga && safeId(ga) && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}',{anonymize_ip:true});`}
          </Script>
        </>
      )}
      {taco && /^https:\/\//.test(taco) && <Script src={taco} strategy="lazyOnload" />}
    </>
  );
}
