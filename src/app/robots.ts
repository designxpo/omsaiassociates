import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

/**
 * Search engines and AI answer engines are welcome on public pages (GEO: being citable in ChatGPT, Claude,
 * Perplexity, Gemini and Copilot answers). Admin and API routes are never crawled. Vercel preview deployments
 * are blocked entirely so they never compete with the live site.
 */
const AI_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "DuckAssistBot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const isPreview = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== "production";
  if (isPreview) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const disallow = ["/admin/", "/api/"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }, ...AI_AGENTS.map((userAgent) => ({ userAgent, allow: "/", disallow }))],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
