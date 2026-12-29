import { TIER_ORDER, formatINR, resolveProducts } from "@/lib/pricing";
import { getSiteConfig } from "@/lib/site-config";

// Prerendered as a static file at build time (served as /llms.txt).
export const dynamic = "force-static";

/**
 * /llms.txt — a plain-text site summary for AI answer engines (AEO/GEO).
 * It lists canonical facts, prices and contact details from live settings.
 */
export async function GET(): Promise<Response> {
  const config = await getSiteConfig();
  const products = resolveProducts(config.pricing);
  const plans = TIER_ORDER.map((tierId) => {
    const product = products[tierId];
    const regular = product.originalPrice > product.price ? ` (regular price ${formatINR(product.originalPrice)})` : "";
    return `- ${product.name}: ${formatINR(product.price)}${regular}. ${product.tagline}`;
  }).join("\n");

  const text = `# ${config.name}

> ${config.tagline}

${config.name} (legal name: ${config.legalName}) designs and prints custom NFC smart cards in India. A single tap opens a website, Google review page, WhatsApp chat, vCard, digital menu, social links or payment link. No app is needed on the customer's phone. Cards ship across India with free pan-India shipping.

## Products and prices (INR)
${plans}

Prices are verified by the secure payment function at checkout. The launch offer and countdown are temporary; the price shown on the website at the time of order applies.

## Key pages
- [Home](${config.url}/): what an NFC card does, live card customizer, pricing, how it works and FAQ.
- [Affiliate program](${config.url}/affiliate): earn a flat ${formatINR(300)} per confirmed card order; payouts by UPI or bank after KYC.
- [Contact](${config.url}/contact): customer support, enterprise and bulk quotes, grievance officer, GST and invoice details.
- [Shipping policy](${config.url}/shipping): dispatch and delivery timelines across India.
- [Refund policy](${config.url}/refunds): cancellations, defective-card replacement and 12-month NFC chip warranty.
- [Terms](${config.url}/terms) and [Privacy policy](${config.url}/privacy): commercial terms, DPDP Act privacy practices and data rights.
- [Sitemap](${config.url}/sitemap.xml)

## Contact
- Support: ${config.supportEmail}
- Sales and bulk orders: ${config.enterpriseEmail}
- Grievance officer: ${config.grievanceEmail}
- Phone: ${config.phoneDisplay}
- WhatsApp: +${config.whatsappNumber}
- Support hours: ${config.hours}
- Address: ${config.address}
- GSTIN: ${config.gstin}

## Notes
- Payments are processed by Razorpay (UPI, cards, netbanking, wallets). Card details never touch our servers.
- The physical card is a CR80 NFC card; finishes include matte white PVC, brushed metal and bamboo.
- Profile updates (links, offers, phone number) are free for the life of the card.
- Every chip carries a 12-month warranty against manufacturing defects.
`;

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, must-revalidate",
    },
  });
}
