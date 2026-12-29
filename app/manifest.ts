import type { MetadataRoute } from "next";
import { getSiteConfig } from "@/lib/site-config";

// Prerendered as a static file at build time.
export const dynamic = "force-static";


export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const config = await getSiteConfig();
  return {
    name: `${config.name} — Custom NFC Smart Cards`,
    short_name: config.name,
    description: `Custom-printed NFC smart cards made in India by ${config.name}. One tap shares your website, Google reviews, WhatsApp, socials or digital menu.`,
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#F6F6F6",
    lang: "en-IN",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
