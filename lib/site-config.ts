import { DEFAULT_SITE_SETTINGS, toSiteConfig, type SiteConfig } from "./site-settings";

/**
 * Build-time configuration for the static site.
 *
 * The site is exported as static HTML and hosted on harvis.dev, so metadata,
 * sitemap.xml, robots.txt, the OG image and structured data are generated at
 * build time from these defaults and the NEXT_PUBLIC_* environment variables.
 * Live admin changes come from Supabase at runtime through
 * components/site/SiteSettingsProvider (useSiteSettings()).
 */
export async function getSiteConfig(): Promise<SiteConfig> {
  return toSiteConfig(DEFAULT_SITE_SETTINGS);
}
