import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { Preloader } from "@/components/site/Preloader";
import { SiteChrome } from "@/components/site/SiteChrome";
import { SiteSettingsProvider } from "@/components/site/SiteSettingsProvider";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { getSiteConfig } from "@/lib/site-config";

/**
 * Static build: metadata, sitemap and structured data use the default settings
 * and NEXT_PUBLIC_* values at build time. Live admin changes are loaded from
 * Supabase in the browser by SiteSettingsProvider.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteConfig();
  const brandTitle = `${settings.name} — Custom NFC Smart Cards for India`;
  const description = `Custom-printed NFC smart cards made in India. One tap shares your website, Google reviews, WhatsApp and menu. ${settings.name} — ${settings.tagline}`;
  const ogImage = { ...DEFAULT_OG_IMAGE, alt: `${settings.name} — ${settings.tagline}` };

  const verification: NonNullable<Metadata["verification"]> = {};
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
  const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim();
  if (googleVerification) verification.google = googleVerification;
  if (bingVerification) verification.other = { "msvalidate.01": bingVerification };

  return {
    metadataBase: new URL(settings.url),
    title: {
      default: brandTitle,
      template: `%s · ${settings.name}`,
    },
    description,
    applicationName: settings.name,
    keywords: [
      "NFC cards India",
      "custom NFC business card",
      "Google Review NFC card",
      "smart business card",
      "digital business card",
      "NFC card for cafes",
      "tap to review card",
      settings.name,
    ],
    authors: [{ name: settings.legalName }],
    creator: settings.legalName,
    publisher: settings.legalName,
    category: "shopping",
    alternates: { canonical: `${settings.url}/` },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: `${settings.url}/`,
      siteName: settings.name,
      title: brandTitle,
      description,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: brandTitle,
      description,
      images: [ogImage.url],
    },
    icons: settings.logoUrl
      ? { icon: [{ url: settings.logoUrl, type: settings.logo?.mime ?? "image/png" }] }
      : undefined,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    ...(Object.keys(verification).length > 0 ? { verification } : {}),
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F6F6",
  colorScheme: "light",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteConfig();

  return (
    <html lang="en-IN">
      <body className="min-h-screen bg-[#F6F6F6] font-sans text-cream antialiased">
        <noscript>
          <style>{"#site-preloader{display:none!important}"}</style>
        </noscript>
        <Preloader />
        <SiteSettingsProvider settings={settings}>
          <SiteChrome>{children}</SiteChrome>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}
