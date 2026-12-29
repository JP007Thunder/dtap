import type { Metadata } from "next";
import ShippingContent from "@/components/legal/ShippingContent";
import { getSiteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return pageMetadata(config, {
    title: "Shipping & Delivery Policy",
    description: `${config.name} shipping and delivery policy: dispatch timelines, pan-India tracked delivery estimates, bulk and enterprise delivery terms, address changes and damaged parcels.`,
    path: "/shipping",
  });
}

export default function ShippingPage() {
  return <ShippingContent />;
}
