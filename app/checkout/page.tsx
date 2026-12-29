import type { Metadata } from "next";
import CheckoutClient from "@/components/checkout/CheckoutClient";
import { getSiteConfig } from "@/lib/site-config";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  return {
    title: "Secure Checkout",
    description: `Complete your custom ${config.name} NFC card order with secure Razorpay / UPI checkout.`,
    alternates: { canonical: "/checkout" },
    robots: { index: false, follow: false },
  };
}

/**
 * Checkout entry point. The ?tier= query only picks the initially selected
 * plan in the UI (read in the browser). Prices come from the live Supabase
 * settings inside the payments Edge Function — never from the browser.
 */
export default function CheckoutPage() {
  return <CheckoutClient />;
}
