import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/site-config";
import { absoluteUrl } from "@/lib/seo";

// Prerendered as a static file at build time.
export const dynamic = "force-static";

const PUBLIC_PAGES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/affiliate", changeFrequency: "monthly", priority: 0.8 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/shipping", changeFrequency: "yearly", priority: 0.4 },
  { path: "/refunds", changeFrequency: "yearly", priority: 0.4 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = await getSiteConfig();
  const lastModified = new Date();
  return PUBLIC_PAGES.map((page) => ({
    url: absoluteUrl(config, page.path),
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
