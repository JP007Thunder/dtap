import type { NextConfig } from "next";

/**
 * Static export for harvis.dev
 * ----------------------------
 * `npm run build` writes the complete website (HTML, CSS, JS, fonts, images,
 * sitemap, robots.txt, manifest and OG image) to the ./out folder.
 * Publish it with:  npx harvis deploy out
 *
 * There is no Node.js server behind harvis.dev, so all server features moved
 * to Supabase: admin sign-in (Supabase Auth), settings/orders/leads (Postgres
 * with row-level security), brand and customer logos (Storage) and checkout
 * payments (supabase/functions/payments Edge Function).
 * See SUPABASE_SETUP.md for the full database and deployment steps.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
