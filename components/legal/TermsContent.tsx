"use client";

import Link from "next/link";
import { LegalShell, type LegalSection } from "@/components/legal/LegalShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { AFFILIATE_COMMISSION_PER_CARD, formatINR } from "@/lib/pricing";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { legalStructuredData } from "@/lib/seo";
import type { SiteConfig } from "@/lib/site-settings";

function buildSections(config: SiteConfig): LegalSection[] {
  return [
  {
    id: "acceptance",
    title: "These terms form our agreement",
    content: (
      <>
        <p>
          These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your use of the {config.name} website and your
          purchase of custom-printed NFC cards, digital profiles and related services from{" "}
          <strong>{config.legalName}</strong> (&ldquo;{config.name}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;).
        </p>
        <p>
          Together with our <Link href="/privacy">Privacy Policy</Link>,{" "}
          <Link href="/refunds">Refund &amp; Cancellation Policy</Link> and{" "}
          <Link href="/shipping">Shipping &amp; Delivery Policy</Link>, they form a binding agreement between you and
          us. By browsing the site, creating a design, placing an order or enrolling as a partner, you accept these
          Terms. If you do not agree, please do not use the service.
        </p>
        <p>
          You must be at least 18 years old and competent to contract under the Indian Contract Act, 1872. If you order
          for a company or other organisation, you confirm that you have authority to bind it.
        </p>
      </>
    ),
  },
  {
    id: "products",
    title: "Our products and custom printing",
    content: (
      <>
        <p>
          {config.name} sells physical NFC cards (CR80-size smart cards with an embedded NFC chip) and configures a
          digital tap page that opens when a compatible phone is held near the card. Cards are printed to order in
          the finish you select — Matte Black PVC, Brushed Metal or Bamboo — or as bespoke artwork for Signature and
          bulk orders.
        </p>
        <ul>
          <li>
            The 3D customizer and on-screen previews are visual guides. Colours, gradients, brushed patterns and
            natural bamboo grain may vary slightly between screens and the printed card, and between individual
            pieces.
          </li>
          <li>
            NFC tap-to-open needs a compatible, unlocked phone with NFC enabled. Signature cards include a custom QR
            code as an alternative way to open the same tap page.
          </li>
          <li>
            The digital profile is provided as part of the card purchase. We may use sub-processors for hosting,
            redirects and messaging, and we will make reasonable efforts to keep it available.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "orders",
    title: "Orders and acceptance",
    content: (
      <>
        <p>
          Your order is an offer to buy. A contract is formed only when we confirm your order after successful payment
          and review. We may decline or cancel an order — with a full refund of any amount paid — if:
        </p>
        <ul>
          <li>the artwork, text or intended use breaches these Terms or the law;</li>
          <li>a pricing, description or technical error is obvious;</li>
          <li>we suspect fraud, abuse, resale without authorisation or a fraudulent payment instrument; or</li>
          <li>the product is unavailable or cannot be produced to a reasonable standard.</li>
        </ul>
        <p>
          We will tell you as soon as reasonably possible if we cannot accept an order. Confirmation emails, WhatsApp
          messages or order IDs do not by themselves prove payment; our records of the payment gateway (Razorpay and
          its bank partners) are authoritative.
        </p>
      </>
    ),
  },
  {
    id: "pricing-payment",
    title: "Pricing, launch offer and payment",
    content: (
      <>
        <ul>
          <li>
            All prices are in Indian Rupees (INR) and are shown on our             <Link href="/#pricing">pricing section</Link>, which is updated by our team from time to time.
            The price displayed at the time you place an order is the price that applies, subject to correction of
            manifest errors.
          </li>
          <li>
            Any <strong>launch offer or discount</strong> shown on the pricing cards is a limited-period promotional price.
            The struck-through amount is the regular list price. Offer prices are available only while the offer is live; we may end or change
            the offer at any time for future orders without affecting orders already confirmed.
          </li>
          <li>
            The amount payable is calculated and verified on our server for the plan you choose. The browser cannot
            change the amount, and any attempt to tamper with prices, payment callbacks or order data is a breach of
            these Terms and may be reported to the authorities.
          </li>
          <li>
            Payments are collected by Razorpay (UPI, cards, netbanking, wallets) or other methods we expressly permit.
            We never ask for your card PIN, CVV, OTP or UPI PIN.
          </li>
          <li>
            A GST-ready tax invoice is issued with every order. The price displayed at checkout is the total amount
            payable for the card; GST, where applicable, is included in that price and shown on your invoice. If you
            need your business GSTIN on the invoice, share it before dispatch.
          </li>
        </ul>
        <p>
          If live payment gateway keys are not configured, checkout runs in a clearly labelled demo mode and no money is
          collected; a demo confirmation is not proof of payment or a tax invoice.
        </p>
      </>
    ),
  },
  {
    id: "artwork",
    title: "Artwork, logos and copyright responsibility",
    content: (
      <>
        <p>
          <strong>You are responsible for everything you ask us to print.</strong> By uploading or sending a logo,
          image, text, QR code or other artwork, you confirm that:
        </p>
        <ul>
          <li>you own it, or you have all licences, permissions and consents needed for us to reproduce it on your card;</li>
          <li>it does not infringe any copyright, trademark, design right, publicity right or other right of any person;</li>
          <li>it is not unlawful, defamatory, obscene, hateful, discriminatory, misleading or fraudulent; and</li>
          <li>any personal data of other people in the artwork is used with their valid consent.</li>
        </ul>
        <p>
          You grant us a non-exclusive, royalty-free licence to store, reproduce, print and share your artwork only as
          needed to produce and deliver your order. We do not acquire ownership of your logo or artwork and will not
          use it for any other purpose, except where you separately agree.
        </p>
        <p>
          We do not routinely verify ownership of uploaded artwork. We may refuse or pause an order, or ask for proof
          of rights, if artwork appears to infringe third-party rights or is otherwise objectionable. You agree to
          indemnify {config.name} against any claim, loss, cost or penalty arising from artwork or instructions you supply.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "Digital profiles, links and acceptable use",
    content: (
      <>
        <p>You are responsible for the links and content on your tap page and for complying with the rules of the platforms you link to. You must not use {config.name} cards or profiles to:</p>
        <ul>
          <li>promote or facilitate illegal activity, fraud, phishing, malware, or misleading financial or investment schemes;</li>
          <li>publish content that is obscene, sexually explicit, exploitative, harassing, hateful or harmful to minors;</li>
          <li>impersonate another person, brand or government authority, or misrepresent an affiliation;</li>
          <li>collect other people&apos;s personal data without consent, or violate any platform&apos;s terms; or</li>
          <li>disrupt, overload or attempt to bypass the security of our website, APIs or redirect service.</li>
        </ul>
        <p>
          We may suspend or disable a profile, redirect or order, with or without notice, if we reasonably believe it is
          being used in breach of these Terms or poses a risk to users or to us. Where appropriate, we may report
          unlawful activity to law enforcement.
        </p>
        <p>
          Profile updates are free for the life of the card. For your protection, we may require verification from your
          registered email or WhatsApp number before changing an NFC redirect destination. The card itself remains your
          property; the tap page is a service we provide with it.
        </p>
      </>
    ),
  },
  {
    id: "warranty",
    title: "NFC chip warranty",
    content: (
      <>
        <p>
          We warrant that the NFC chip and inlay in your card will be free from manufacturing defects for{" "}
          <strong>12 months from the date of delivery</strong>. If a chip fails to respond under normal use during that
          period, we will, at our option, repair or replace the card (including reprinting the same approved design)
          or refund the amount paid for that card if a replacement is not reasonably possible. This is your exclusive
          remedy for a defective chip.
        </p>
        <p>The warranty does not cover:</p>
        <ul>
          <li>damage from bending, cutting, punching, heat, prolonged moisture, chemicals or accidents;</li>
          <li>normal wear and tear, cosmetic scratches after delivery, or loss and theft;</li>
          <li>failure caused by misuse, modification, third-party encoding or use outside the card&apos;s intended purpose;</li>
          <li>problems with the phone, its case, its settings or its NFC hardware;</li>
          <li>errors in the name, title, artwork, QR code or links that were approved by you in the design proof; and</li>
          <li>cards used for access control, identity verification, payments or any safety-critical purpose that requires certification, unless we have agreed in writing.</li>
        </ul>
        <p>
          Our cards are marketing and networking tools. They are not payment cards, stored-value instruments, identity
          documents or government-issued credentials. The warranty is in addition to, and does not replace, any rights
          you have under the Consumer Protection Act, 2019. See our <Link href="/refunds">Refund &amp; Cancellation Policy</Link> for how to make a claim.
        </p>
      </>
    ),
  },
  {
    id: "delivery",
    title: "Delivery, risk and title",
    content: (
      <>
        <p>
          Delivery timelines, dispatch and tracking are set out in our{" "}
          <Link href="/shipping">Shipping &amp; Delivery Policy</Link>. Risk of loss or damage passes to you when the
          parcel is delivered to the address you provided (or to a person who accepts it at that address). Title
          passes on full payment. Please inspect the parcel on arrival and report any damage or shortage within 48
          hours, with photos or an unboxing video.
        </p>
      </>
    ),
  },
  {
    id: "cancellation",
    title: "Cancellations, returns and refunds",
    content: (
      <>
        <p>
          Every card is custom printed to order. You can cancel for a full refund before you approve the design proof
          and before production begins. After proof approval or once production has started, the order cannot normally
          be cancelled because the card has no resale value. Defective, damaged or wrong cards are handled under our{" "}
          <Link href="/refunds">Refund &amp; Cancellation Policy</Link> and the NFC chip warranty above.
        </p>
      </>
    ),
  },
  {
    id: "ip",
    title: "Our intellectual property",
    content: (
      <>
        <p>
          The {config.name} name, logo, website, 3D customizer, card designs, illustrations, text, graphics, code and the
          look and feel of this site are owned by us or our licensors and are protected by Indian and international
          intellectual property laws.
        </p>
        <p>
          We grant you a limited, non-exclusive, non-transferable, revocable licence to access and use the website for
          personal or internal business purposes — browsing, designing and buying cards, and managing your profile and
          partner account. You may not copy, scrape, frame, reverse engineer, resell or commercially exploit any part of
          the website without our prior written consent. If you send us feedback or ideas, you allow us to use them
          without obligation to you.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    title: "Limitation of liability",
    content: (
      <>
        <p>
          To the maximum extent permitted by applicable law, {config.name} and its directors, employees and partners will
          not be liable for any indirect, incidental, special, consequential or punitive loss, or for loss of profit,
          revenue, goodwill, data or business opportunity, arising out of or in connection with the website, products
          or these Terms — even if we were advised of the possibility of such loss.
        </p>
        <p>
          Our total aggregate liability for any claim arising out of a specific order is limited to the amount you
          actually paid for that order. We are not liable for delays or failures caused by third-party services
          (payment gateways, couriers, telecom or internet providers, Google, WhatsApp, UPI apps or hosting providers)
          beyond our reasonable control.
        </p>
        <p>
          Nothing in these Terms excludes or limits liability that cannot be excluded or limited under Indian law,
          including liability for fraud, wilful misconduct or gross negligence.
        </p>
      </>
    ),
  },
  {
    id: "indemnity",
    title: "Indemnity",
    content: (
      <>
        <p>
          You agree to indemnify and hold harmless {config.name}, its directors, employees and partners from any claim,
          demand, loss, damage, liability, cost or expense (including reasonable legal fees) arising from: (a) artwork,
          content or instructions you provide; (b) your use of a tap page or linked third-party service; (c) your breach
          of these Terms or applicable law; or (d) your violation of another person&apos;s rights.
        </p>
      </>
    ),
  },
  {
    id: "affiliate",
    title: "Partner (affiliate) program terms",
    content: (
      <>
        <p>
          These terms apply if you enrol in our partner program. The program is also described on our{" "}
          <Link href="/affiliate">Affiliate page</Link>.
        </p>
        <ul>
          <li>
            <strong>Commission:</strong> a flat {formatINR(AFFILIATE_COMMISSION_PER_CARD)} per confirmed order placed
            through your unique referral link or code, unless we agree a different rate in writing (for example, for
            bulk or enterprise deals).
          </li>
          <li>
            <strong>Confirmed order:</strong> an order with captured payment that is not cancelled or refunded within
            24 hours of payment. Commission is released automatically after confirmation — to UPI (usually within
            minutes) or by bank transfer (usually within 1 business day).
          </li>
          <li>
            <strong>Exclusions:</strong> self-referrals, orders later refunded or charged back, cancelled orders, fake
            or duplicate orders, and bulk/enterprise deals negotiated by our team do not earn commission unless
            approved in writing.
          </li>
          <li>
            <strong>Payouts:</strong> paid in INR to the UPI ID or bank account you provide after a one-time KYC/PAN
            verification. We may deduct TDS or other taxes required by law. You are responsible for your own income tax.
          </li>
          <li>
            <strong>Conduct:</strong> do not spam, use misleading or unapproved claims, bid on {config.name} or competitor
            brand keywords, use fake reviews or incentivise purchases in a way that breaks platform rules. You must
            disclose your affiliate relationship as required by law and platform policies.
          </li>
          <li>
            <strong>Changes and termination:</strong> we may revise the program, rates or these terms with 30 days&apos;
            notice for future commissions, and may suspend or remove a partner for breach. Accrued commission on
            confirmed orders remains payable.
          </li>
          <li>
            <strong>No employment:</strong> the relationship is that of independent contractors. Nothing creates an
            employment, agency, franchise or partnership relationship, and you have no authority to bind us.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "force-majeure",
    title: "Force majeure",
    content: (
      <>
        <p>
          We are not liable for any delay or failure to perform caused by events beyond our reasonable control,
          including natural disasters, floods, fire, epidemics, war, civil unrest, strikes, government orders,
          courier disruptions, internet or power failures, or shortages of materials. We will notify you of the effect
          on your order and work to minimise it.
        </p>
      </>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law and disputes",
    content: (
      <>
        <p>
          These Terms are governed by the laws of India. Subject to applicable consumer protection laws, the courts at{" "}
          <strong>{config.city}</strong> have exclusive jurisdiction over any dispute arising out of or in
          connection with these Terms or your use of the website.
        </p>
        <p>
          Before starting formal proceedings, please write to our Grievance Officer at{" "}
          <a href={`mailto:${config.grievanceEmail}`}>{config.grievanceEmail}</a> with your order or account
          details so we can try to resolve the issue in good faith. Nothing in these Terms limits any right you have
          to approach a consumer forum or regulator under applicable law.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to these Terms",
    content: (
      <>
        <p>
          We may update these Terms from time to time. The revised version will be posted on this page with a new
          &ldquo;Last updated&rdquo; date. Changes apply to orders placed after the update; orders already confirmed
          continue under the Terms that applied when they were placed, unless a change is required by law. Please review
          this page before each purchase.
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
            <strong>Business:</strong> {config.legalName}, {config.address}
          </li>
          <li>
            <strong>Support:</strong>{" "}
            <a href={`mailto:${config.supportEmail}`}>{config.supportEmail}</a>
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
        </ul>
        <p>
          See also our <Link href="/privacy">Privacy Policy</Link>,{" "}
          <Link href="/refunds">Refund &amp; Cancellation Policy</Link> and{" "}
          <Link href="/shipping">Shipping &amp; Delivery Policy</Link>.
        </p>
      </>
    ),
  },
  ];
}

export default function TermsContent() {
  const config = useSiteSettings();
  const sections = buildSections(config);

  return (
    <>
      <JsonLd
        data={legalStructuredData(config, {
          title: "Terms & Conditions",
          description: `Commercial terms for buying custom-printed ${config.name} NFC cards, including pricing, artwork responsibility, warranty and governing law.`,
          path: "/terms",
          crumb: "Terms & Conditions",
        })}
      />
      <LegalShell
        settings={config}
        title="Terms & Conditions"
      summary={
        <>
          Clear commercial terms for buying custom-printed NFC cards from {config.name} — pricing and launch offers,
          artwork copyright responsibility, NFC chip warranty, acceptable use of digital profiles, and how disputes are
          handled under Indian law.
        </>
      }
        sections={sections}
      />
    </>
  );
}
