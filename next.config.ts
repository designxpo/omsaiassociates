import type { NextConfig } from "next";

const remoteImageHosts: { protocol: "https"; hostname: string }[] = [{ protocol: "https", hostname: "*.supabase.co" }];
for (const url of [process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_URL, process.env.NEXT_PUBLIC_IMAGE_HOST]) {
  try {
    if (url) remoteImageHosts.push({ protocol: "https", hostname: new URL(url.startsWith("http") ? url : `https://${url}`).hostname });
  } catch {
    /* ignore malformed values */
  }
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  // Admin forms that carry a photo (team members) post through server actions; the default limit is 1 MB.
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
  // SQL migrations are read at runtime; make sure they ship with every server function.
  outputFileTracingIncludes: { "/**": ["./supabase/migrations/**"] },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: remoteImageHosts,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Cache-Control", value: "no-store" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/about/", destination: "/about-us/", permanent: true },
      { source: "/sell/", destination: "/sell-property/", permanent: true },
      { source: "/blog/", destination: "/insights/", permanent: true },
      { source: "/blog/:slug/", destination: "/insights/:slug/", permanent: true },
      { source: "/areas/gurgaon/", destination: "/areas/gurugram/", permanent: true },
    ];
  },
};

export default nextConfig;
