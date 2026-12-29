import type { Metadata } from "next";
import PrivacyContent from "@/components/legal/PrivacyContent";
import { getSiteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return pageMetadata(config, {
    title: "Privacy Policy",
    description: `How ${config.name} collects, uses, protects and keeps private your personal data under India's Digital Personal Data Protection Act. We never sell your data.`,
    path: "/privacy",
  });
}

export default function PrivacyPage() {
  return <PrivacyContent />;
}
