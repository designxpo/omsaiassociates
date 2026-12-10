import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { BRAND, SITE_URL } from "@/content/site";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], variable: "--font-poppins", display: "swap", weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Om Sai Associates — Real Estate Consultancy in Delhi, Gurugram & NCR",
    template: "%s | Om Sai Associates",
  },
  description:
    "Consultancy-led real estate across Delhi, Gurugram and Noida. Buy, sell, rent or lease builder floors, houses, apartments and commercial property with Om Sai Associates.",
  applicationName: BRAND.name,
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: "en_IN",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#153B2F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={poppins.variable} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide scroll-reveal content only when script is running to reveal it again. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
