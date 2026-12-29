import type { Metadata } from "next";
import AffiliateContent from "@/components/affiliate/AffiliateContent";
import { getSiteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return pageMetadata(config, {
    title: "Affiliate Program — Earn Passive Commission",
    description: `Promote ${config.name} smart NFC cards and earn ₹300 on every confirmed order. Use the earnings calculator and apply to join the partner program.`,
    path: "/affiliate",
  });
}

export default function AffiliatePage() {
  return <AffiliateContent />;
}
