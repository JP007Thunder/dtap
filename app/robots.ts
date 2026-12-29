import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/site-config";

// Prerendered as a static file at build time.
export const dynamic = "force-static";

/** Search and answer engines we welcome for SEO, AEO and GEO visibility. */
const GOOD_CRAWLERS = [
  "Googlebot",
  "Googlebot-Image",
  "Google-Extended",
  "Bingbot",
  "DuckDuckBot",
  "Applebot",
  "Applebot-Extended",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "CCBot",
];

/** Aggressive scrapers and SEO-spam crawlers blocked by middleware and robots.txt. */
const BAD_BOTS = [
  "SemrushBot",
  "AhrefsBot",
  "MJ12bot",
  "DotBot",
  "BLEXBot",
  "DataForSeoBot",
  "Bytespider",
  "Scrapy",
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  const config = await getSiteConfig();
  const publicRules = {
    allow: ["/", "/llms.txt"],
    disallow: ["/admin", "/checkout"],
  };

  return {
    rules: [
      { userAgent: "*", ...publicRules },
      ...GOOD_CRAWLERS.map((userAgent) => ({ userAgent, ...publicRules })),
      ...BAD_BOTS.map((userAgent) => ({ userAgent, disallow: "/" })),
    ],
    sitemap: `${config.url}/sitemap.xml`,
    host: config.url,
  };
}
