"use client";

import Link from "next/link";
import { LegalShell, type LegalSection } from "@/components/legal/LegalShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { legalStructuredData } from "@/lib/seo";
import type { SiteConfig } from "@/lib/site-settings";

function buildSections(config: SiteConfig): LegalSection[] {
  return [
  {
    id: "where",
    title: "Where we ship",
    content: (
      <>
        <p>
          We ship <strong>pan-India</strong> to all states and union territories through reputed national courier
          partners. We currently do not offer standard international shipping online. For international team or event
          requirements, write to{" "}
          <a href={`mailto:${config.enterpriseEmail}`}>{config.enterpriseEmail}</a> and we will confirm whether
          we can service the destination separately.
        </p>
        <p>
          We do not deliver to PO boxes or military field post offices (APO/FPO). Please provide a full street address
          where a courier can obtain a signature or OTP.
        </p>
      </>
    ),
  },
  {
    id: "timelines",
    title: "Dispatch and delivery timelines",
    content: (
      <>
        <p>
          Every card is printed and encoded after you approve the design proof. The production clock starts when your
          proof is approved (and, for bespoke orders, when final artwork is confirmed) — not when the order is placed.
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">Order type</th>
              <th scope="col">Dispatch after proof approval</th>
              <th scope="col">Delivery after dispatch</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Personal &amp; Business cards</td>
              <td>2–3 business days</td>
              <td>4–7 business days (metros); 7–10 business days (other locations)</td>
            </tr>
            <tr>
              <td>Custom Signature card</td>
              <td>3–4 business days (bespoke artwork review)</td>
              <td>4–7 business days (metros); 7–10 business days (other locations)</td>
            </tr>
            <tr>
              <td>Enterprise &amp; bulk (25+ cards)</td>
              <td>7–12 business days, or as agreed in your written quote</td>
              <td>As agreed in your quote; usually 5–10 business days after dispatch</td>
            </tr>
          </tbody>
        </table>
        <p>
          Business days exclude Sundays and public holidays. Remote areas, the North-East, Jammu &amp; Kashmir, Ladakh,
          Andaman &amp; Nicobar and Lakshadweep can take an additional 2–4 business days. These are estimates, not
          guaranteed delivery dates. During festivals, sale periods or unusual courier disruptions, dispatches may take
          slightly longer; we will keep you informed.
        </p>
        <p>
          As a guide, most standard orders are delivered within <strong>6–13 business days</strong> of proof approval.
        </p>
      </>
    ),
  },
  {
    id: "charges",
    title: "Shipping charges",
    content: (
      <>
        <p>
          Standard shipping is <strong>free across India</strong> on all launch-offer orders — no minimum order value.
          Bulk and enterprise quotes may include or exclude freight as stated in the written quote; where freight is
          included, any special requests (such as split delivery to multiple locations, express courier or dedicated
          transport) may be charged separately with your approval.
        </p>
        <p>We do not offer cash on delivery (COD). Orders are shipped only after payment is received or credit terms are approved in writing for enterprise accounts.</p>
      </>
    ),
  },
  {
    id: "tracking",
    title: "Tracking your order",
    content: (
      <>
        <p>
          Once your parcel is handed to the courier, we send the tracking number (AWB), courier name and tracking link
          to your email and/or WhatsApp number. Please add our emails to your contacts so updates are not missed.
        </p>
        <p>
          Tracking can take up to 24 hours to become active after dispatch. If tracking shows no movement for more than
          48 hours, or you have not received a tracking link within the dispatch window above, contact us with your
          order ID and we will follow up with the courier.
        </p>
      </>
    ),
  },
  {
    id: "address",
    title: "Address accuracy and changes",
    content: (
      <>
        <ul>
          <li>
            Please check your name, mobile number, PIN code and full address at checkout. We print the shipping label
            exactly as entered.
          </li>
          <li>
            You can request an address change before dispatch by emailing{" "}
            <a href={`mailto:${config.supportEmail}`}>{config.supportEmail}</a> or messaging us on WhatsApp
            with your order ID. We will try to update it, but changes are not guaranteed once the parcel is handed to
            the courier.
          </li>
          <li>
            After dispatch, address changes depend on the courier&apos;s capability and may attract a service fee.
          </li>
          <li>
            If a parcel is returned to us as undeliverable because of an incorrect or incomplete address, a refused
            delivery, or repeated unavailability, we will contact you. We can re-ship it once you pay the actual
            re-shipping cost, or refund the amount paid for the card(s) minus the original shipping cost we incurred.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "receiving",
    title: "Receiving and inspecting your parcel",
    content: (
      <>
        <p>
          Please inspect the outer packaging when the courier arrives. If the parcel is visibly damaged, dented, wet or
          tampered with, you may refuse delivery or accept it only after noting the damage with the courier
          representative. We strongly recommend recording a short <strong>unboxing video</strong> before opening the
          parcel.
        </p>
        <p>
          Report any damage, shortage or wrong item within <strong>48 hours of delivery</strong> with photos or the
          unboxing video to{" "}
          <a href={`mailto:${config.supportEmail}`}>{config.supportEmail}</a>. Keep the packaging until the
          claim is closed. Verified transit damage is covered under our{" "}
          <Link href="/refunds">Refund &amp; Cancellation Policy</Link> — we replace the card free of cost or refund
          it if a replacement is not possible.
        </p>
      </>
    ),
  },
  {
    id: "bulk",
    title: "Bulk and enterprise delivery terms",
    content: (
      <>
        <p>Orders of 25 cards or more are handled by our enterprise team under a written quote. Unless the quote says otherwise:</p>
        <ul>
          <li>
            <strong>Production schedule:</strong> dispatch takes 7–12 business days from approval of final artwork and
            receipt of payment (or an agreed advance). Larger or multi-SKU projects may need more time, which will be
            stated in the quote.
          </li>
          <li>
            <strong>Delivery locations:</strong> the quote specifies whether delivery is to one location or multiple
            locations. Split shipments may be scheduled in batches and may affect freight cost.
          </li>
          <li>
            <strong>Acceptance:</strong> bulk deliveries must be accepted by an authorised representative of your
            organisation, who should check the carton count and note any visible damage on the proof of delivery.
          </li>
          <li>
            <strong>Risk and title:</strong> risk passes on delivery (or on handover to your nominated representative or
            freight partner, if agreed in writing). Title passes on full payment.
          </li>
          <li>
            <strong>Failed delivery:</strong> if a bulk consignment cannot be delivered or is refused, storage,
            re-delivery or return freight actually incurred will be payable by you.
          </li>
          <li>
            <strong>Claims:</strong> shortages or transit damage must be reported within 48 hours of delivery with the
            proof of delivery and photographs, so we can raise a claim with the courier.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "delays",
    title: "Delays and force majeure",
    content: (
      <>
        <p>
          We are not liable for delays caused by events beyond our reasonable control, including weather, floods,
          strikes, civil unrest, government restrictions, festival congestion, courier or airline disruptions, or
          failures of power or internet. We will inform you of material delays and do our best to minimise them.
        </p>
        <p>
          If your parcel has still not been delivered <strong>15 business days after dispatch</strong> (excluding
          delays caused by force majeure or an incorrect address), you may choose between a free reshipment or a refund
          of the amount paid for the undelivered card(s). This is in addition to any rights you have under the
          Consumer Protection Act, 2019.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact us",
    content: (
      <>
        <ul>
          <li>
            <strong>Support:</strong> <a href={`mailto:${config.supportEmail}`}>{config.supportEmail}</a>
          </li>
          <li>
            <strong>Enterprise &amp; bulk:</strong>{" "}
            <a href={`mailto:${config.enterpriseEmail}`}>{config.enterpriseEmail}</a>
          </li>
          <li>
            <strong>Grievance Officer:</strong>{" "}
            <a href={`mailto:${config.grievanceEmail}`}>{config.grievanceEmail}</a>
          </li>
          <li>
            <strong>Hours:</strong> {config.hours}
          </li>
          <li>
            <strong>Business:</strong> {config.legalName}, {config.address}
          </li>
        </ul>
        <p>
          See also our <Link href="/terms">Terms &amp; Conditions</Link> and{" "}
          <Link href="/refunds">Refund &amp; Cancellation Policy</Link>.
        </p>
      </>
    ),
  },
  ];
}

export default function ShippingContent() {
  const config = useSiteSettings();
  const sections = buildSections(config);

  return (
    <>
      <JsonLd
        data={legalStructuredData(config, {
          title: "Shipping & Delivery Policy",
          description: `${config.name} shipping and delivery policy: dispatch timelines, pan-India tracked delivery estimates, bulk terms and damaged parcels.`,
          path: "/shipping",
          crumb: "Shipping & Delivery Policy",
        })}
      />
      <LegalShell
        settings={config}
        title="Shipping & Delivery Policy"
      summary={
        <>
          Free, tracked, pan-India delivery on every launch order. This policy explains dispatch timelines after proof
          approval, delivery estimates, how tracking works, what happens if a parcel is delayed or damaged, and the
          terms for bulk and enterprise consignments.
        </>
      }
        sections={sections}
      />
    </>
  );
}
