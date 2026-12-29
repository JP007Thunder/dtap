import type { Metadata } from "next";
import ContactContent from "@/components/site/ContactContent";
import { getSiteConfig } from "@/lib/site-config";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return pageMetadata(config, {
    title: "Contact & Business Compliance",
    description: `Contact ${config.name} support on email or WhatsApp, reach our enterprise team for bulk cards, and find our grievance officer and GST-ready invoice details.`,
    path: "/contact",
  });
}

export default function ContactPage() {
  return <ContactContent />;
}
