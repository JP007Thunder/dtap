import type { Metadata } from "next";
import RefundsContent from "@/components/legal/RefundsContent";
import { getSiteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return pageMetadata(config, {
    title: "Refund & Cancellation Policy",
    description: `${config.name} refund and cancellation policy for custom-printed NFC cards: cancellations before print, defective or damaged cards, 12-month NFC chip warranty, refund timelines and how to raise a claim.`,
    path: "/refunds",
  });
}

export default function RefundsPage() {
  return <RefundsContent />;
}
