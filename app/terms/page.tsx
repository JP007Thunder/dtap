import type { Metadata } from "next";
import TermsContent from "@/components/legal/TermsContent";
import { getSiteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return pageMetadata(config, {
    title: "Terms & Conditions",
    description: `Commercial terms for buying custom-printed ${config.name} NFC cards: pricing, artwork copyright responsibility, NFC chip warranty, acceptable use, liability and governing law.`,
    path: "/terms",
  });
}

export default function TermsPage() {
  return <TermsContent />;
}
