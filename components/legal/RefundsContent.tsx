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
    id: "summary",
    title: "The short version",
    content: (
      <>
        <p>
          Every {config.name} card is custom printed to order with your name, brand or artwork. That makes it unique to
          you and non-resellable — so we cannot accept returns for a change of mind. What we <strong>can</strong> and
          will do is make it right when something is defective, damaged, or not what you approved.
        </p>
        <table>
          <thead>
            <tr>
              <th scope="col">Situation</th>
              <th scope="col">What we offer</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>You cancel before approving the design proof and before production starts</td>
              <td>
                <strong>Full refund</strong> of the amount paid for that card.
              </td>
            </tr>
            <tr>
              <td>You cancel after proof approval or once production has started</td>
              <td>
                <strong>Not eligible</strong>, because the card is already being made uniquely for you — unless it is
                defective.
              </td>
            </tr>
            <tr>
              <td>Card arrives defective, damaged in transit, or different from the approved proof</td>
              <td>
                <strong>Free replacement</strong> (or repair, where possible); refund if a replacement is not reasonably
                possible.
              </td>
            </tr>
            <tr>
              <td>NFC chip stops working within 12 months under normal use</td>
              <td>
                <strong>Warranty replacement</strong> or repair, or refund if replacement is not possible.
              </td>
            </tr>
            <tr>
              <td>Change of mind, wrong details approved in the proof, or normal wear</td>
              <td>
                <strong>Not eligible</strong> for a return or refund. We will still try to help.
              </td>
            </tr>
            <tr>
              <td>Parcel not delivered within 15 business days of dispatch (outside force majeure)</td>
              <td>
                Your choice of a <strong>free reshipment</strong> or a <strong>refund</strong> for the undelivered card.
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          This table is a summary. The sections below set out the full policy, which forms part of our{" "}
          <Link href="/terms">Terms &amp; Conditions</Link>.
        </p>
      </>
    ),
  },
  {
    id: "cancel-by-you",
    title: "Cancelling your order",
    content: (
      <>
        <p>
          You can cancel for a <strong>full refund</strong> at any time before you approve the digital design proof and
          before we start production. To cancel, email{" "}
          <a href={`mailto:${config.supportEmail}`}>{config.supportEmail}</a> or message us on WhatsApp with
          your order ID. You can also simply not approve the proof — production does not begin until you approve it.
        </p>
        <p>
          Once you approve the proof or production begins, the card is being made to your specification and the order
          can no longer be cancelled for a refund, except where the finished card is defective, damaged or not as
          approved. In rare cases where production has not yet started and we agree to cancel after approval, we may
          deduct any design or payment-processing costs already incurred.
        </p>
        <p>
          Bulk and enterprise orders (25+ cards) may have separate cancellation milestones in the written quote. Those
          milestones apply to that order.
        </p>
      </>
    ),
  },
  {
    id: "cancel-by-us",
    title: "If we cancel your order",
    content: (
      <>
        <p>
          We may cancel an order if the artwork breaches our Terms, if a pricing or technical error makes the order
          impossible to fulfil as accepted, if the product is unavailable, or if we suspect fraud or an unlawful use.
          If we cancel, we will refund the full amount paid for the affected card(s) to your original payment method.
          We will not be liable for any other loss arising from the cancellation.
        </p>
      </>
    ),
  },
  {
    id: "defective",
    title: "Defective, damaged or wrong cards",
    content: (
      <>
        <p>
          Please report the problem <strong>within 48 hours of delivery</strong> (or as soon as you discover a defect)
          with:
        </p>
        <ul>
          <li>your order ID and the email or phone number used at checkout;</li>
          <li>a short description of the issue and which card(s) are affected;</li>
          <li>clear photographs or a short video showing the defect or damage; and</li>
          <li>an unboxing video if the parcel arrived damaged or an item was missing.</li>
        </ul>
        <p>
          Do not send a card back before our support team confirms the return address and authorises it. Unauthorised
          returns may be refused. If we ask you to return the card, we will cover reasonable tracked shipping.
        </p>
        <p>
          Once we verify the issue, we will, at our option, repair the card, reprint and replace it at no cost, or
          refund the amount you paid for that card if a replacement is not reasonably possible. Replacement cards are
          dispatched on priority and you will receive tracking details.
        </p>
      </>
    ),
  },
  {
    id: "warranty",
    title: "NFC chip warranty claims",
    content: (
      <>
        <p>
          Every NFC chip carries a <strong>12-month warranty against manufacturing defects</strong> from the date of
          delivery. If the chip stops responding under normal use within that period, contact us with your order ID, a
          short video showing the issue on a compatible phone, and the phone model used. We may ask you to try the card
          on a second NFC-enabled phone to rule out a device or case issue.
        </p>
        <p>
          If the fault is confirmed as a manufacturing defect, we will repair or replace the card (with the same
          approved artwork) at no charge. If a replacement is not reasonably possible, we will refund the amount paid
          for that card.
        </p>
        <p>
          The warranty does not cover damage from bending, cutting, punching, heat, prolonged moisture or chemicals,
          accidents, misuse, third-party encoding, normal wear, loss or theft, or failures caused by an incompatible
          phone or its settings. The full list of exclusions and the legal terms are in our{" "}
          <Link href="/terms#warranty">Terms &amp; Conditions — NFC chip warranty</Link>.
        </p>
      </>
    ),
  },
  {
    id: "not-returnable",
    title: "What is not returnable or refundable",
    content: (
      <>
        <ul>
          <li>
            <strong>Change of mind</strong> after production has started or after delivery.
          </li>
          <li>
            <strong>Design errors you approved</strong> in the digital proof — including spelling, title, logo, QR
            destination or link mistakes. We print exactly what was approved. If we made the error, we fix it at our cost.
          </li>
          <li>
            <strong>Minor colour and finish variation</strong> between the 3D preview/screen and the printed card, or
            natural variation in bamboo grain and brushed metal patterns.
          </li>
          <li>
            <strong>Damage after delivery</strong>, normal wear and tear, accidental damage, or loss/theft.
          </li>
          <li>
            <strong>Phone incompatibility:</strong> if the card works on a compatible NFC phone, it is not defective.
            Our team will gladly help troubleshoot settings, cases and phone models.
          </li>
          <li>
            <strong>Cards that were made correctly</strong> but are no longer wanted because links, prices or branding
            changed. Remember: your digital profile links can be updated free of charge for life, so you never need a
            new card for a link change.
          </li>
        </ul>
        <p>
          In exceptional cases we may, at our sole discretion, offer a discounted reprint for a non-returnable issue.
          This does not create an obligation to do so.
        </p>
      </>
    ),
  },
  {
    id: "refund-timeline",
    title: "How and when refunds are paid",
    content: (
      <>
        <ul>
          <li>
            Approved refunds are initiated to the <strong>original payment method</strong> through Razorpay (UPI, card,
            netbanking or wallet) within 3 business days of approval.
          </li>
          <li>
            Once initiated, the credit usually appears within <strong>5–7 business days</strong>, depending on your
            bank, card issuer or UPI app. It can take up to 10 business days in some cases.
          </li>
          <li>
            We do not make cash refunds or refunds to a different person&apos;s account. If your original payment method
            is closed, contact us and we will verify and arrange an alternative in line with Razorpay&apos;s process.
          </li>
          <li>
            Shipping charges are refunded only if the refund arises from our error (defective, damaged, wrong or
            undelivered item). Shipping is free on launch orders anyway.
          </li>
          <li>
            If your order was placed in demo mode (payment gateway not configured), no money was collected and no
            monetary refund is due.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-to-request",
    title: "How to raise a request",
    content: (
      <>
        <ol>
          <li>
            Email <a href={`mailto:${config.supportEmail}`}>{config.supportEmail}</a> with the subject
            &ldquo;Refund / Replacement — Order ID&rdquo; (or message us on WhatsApp).
          </li>
          <li>Include your order ID, registered email or phone number, and the reason for the request.</li>
          <li>Attach photos, a video, or an unboxing video that shows the problem.</li>
          <li>
            Our team acknowledges your request within <strong>2 business days</strong> and tells you the next step
            within <strong>5 business days</strong> of receiving all needed information.
          </li>
        </ol>
        <p>
          If you are unhappy with the outcome, you may escalate to our Grievance Officer at{" "}
          <a href={`mailto:${config.grievanceEmail}`}>{config.grievanceEmail}</a>. We aim to resolve escalated
          complaints within 30 days. Nothing in this policy limits your statutory rights, including your right to
          approach a consumer forum or the National Consumer Helpline.
        </p>
      </>
    ),
  },
  {
    id: "chargebacks",
    title: "Chargebacks and payment disputes",
    content: (
      <>
        <p>
          If you see an unrecognised or incorrect charge, please contact us before raising a chargeback with your bank
          or UPI app. We can usually resolve the issue faster with your order ID and payment reference. If a chargeback
          is raised, we may share order, delivery and communication records with Razorpay and the bank to respond.
          Fraudulent chargebacks or repeated abuse may lead to suspension of future orders and recovery of costs where
          permitted by law.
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
          <Link href="/shipping">Shipping &amp; Delivery Policy</Link>.
        </p>
      </>
    ),
  },
  ];
}

export default function RefundsContent() {
  const config = useSiteSettings();
  const sections = buildSections(config);

  return (
    <>
      <JsonLd
        data={legalStructuredData(config, {
          title: "Refund & Cancellation Policy",
          description: `Refund and cancellation policy for ${config.name} custom-printed NFC cards: cancellations before print, defective or damaged cards, 12-month warranty and claim steps.`,
          path: "/refunds",
          crumb: "Refund & Cancellation Policy",
        })}
      />
      <LegalShell
        settings={config}
        title="Refund & Cancellation Policy"
      summary={
        <>
          Custom-printed cards are made to order, so they cannot be returned for a change of mind. If your card arrives
          defective, damaged or different from the approved proof — or the NFC chip fails within its 12-month warranty
          — we replace it free or refund it. Here is exactly how cancellations, claims and refunds work.
        </>
      }
        sections={sections}
      />
    </>
  );
}
