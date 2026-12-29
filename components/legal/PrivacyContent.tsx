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
    id: "overview",
    title: "Overview and scope",
    content: (
      <>
        <p>
          This Privacy Policy explains how <strong>{config.legalName}</strong> (&ldquo;{config.name}&rdquo;,
          &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects, uses, stores, shares and protects personal data when you
          visit our website, customize or buy an NFC card, activate a digital profile, apply to our partner
          program, or request a bulk quote.
        </p>
        <p>
          We handle personal data in line with the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong>,
          the Information Technology Act, 2000 and the rules made thereunder, and other applicable Indian laws.
          Where this policy uses terms such as &ldquo;Data Principal&rdquo; and &ldquo;Data Fiduciary&rdquo;, they
          have the meanings given in the DPDP Act: you are the Data Principal and {config.name} is the Data Fiduciary.
        </p>
        <p>
          By using our website or placing an order, you confirm that you have read this policy and consent to the
          processing described here. You can withdraw consent at any time — see{" "}
          <a href="#your-rights">Your rights</a>. Withdrawing consent may mean we can no longer fulfil an order or
          keep your digital profile active.
        </p>
      </>
    ),
  },
  {
    id: "data-we-collect",
    title: "Personal data we collect",
    content: (
      <>
        <p>We collect only what we need to print, encode, deliver and support your card:</p>
        <ul>
          <li>
            <strong>Identity and contact data:</strong> full name, email address, mobile number and WhatsApp number.
          </li>
          <li>
            <strong>Delivery data:</strong> shipping address, city, state and PIN code.
          </li>
          <li>
            <strong>Order and print data:</strong> the plan you chose, card finish, the name and title printed on the
            card, uploaded logo or artwork files, design proofs, proof approvals and order correspondence.
          </li>
          <li>
            <strong>Digital profile data:</strong> the links and content you ask us to publish on your tap page — for
            example website, Google review link, WhatsApp number, menu or catalogue URL, social handles, UPI ID,
            portfolio or booking links. Whatever you place on a public tap page is, by design, visible to anyone who
            taps your card.
          </li>
          <li>
            <strong>Partner program data:</strong> name, email, phone/WhatsApp, social handle, payout preference, UPI ID
            (or bank account details collected after approval), and PAN/KYC information needed for payouts and tax
            reporting.
          </li>
          <li>
            <strong>Bulk and enterprise data:</strong> company name, contact person, work email, phone number, quantity
            required and any project notes you share.
          </li>
          <li>
            <strong>Technical and security data:</strong> IP address, browser type and request logs generated when you
            use our site, used for rate limiting, fraud prevention, troubleshooting and keeping the service secure.
          </li>
        </ul>
        <p>
          We do <strong>not</strong> collect or store full card numbers, CVV, UPI PINs or netbanking passwords. Those
          are entered only on Razorpay&apos;s secure payment interface.
        </p>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use data and why",
    content: (
      <>
        <p>We use personal data only for the purposes listed below:</p>
        <ul>
          <li>
            <strong>Fulfilling your order (performance of contract):</strong> creating your design proof, printing and
            encoding your card, delivering it, and sending order and delivery updates by email or WhatsApp.
          </li>
          <li>
            <strong>Building and maintaining your digital profile:</strong> publishing the links you provide, keeping
            them updated on request, and providing support when a tap does not work as expected.
          </li>
          <li>
            <strong>Payments and accounting:</strong> processing payments through our payment gateway, issuing invoices,
            handling refunds and meeting tax and accounting obligations.
          </li>
          <li>
            <strong>Partner payouts:</strong> verifying partner applications, tracking confirmed orders against referral
            codes, releasing commission to your UPI ID or bank account, and making legally required deductions such as
            TDS.
          </li>
          <li>
            <strong>Safety and security:</strong> detecting fraud, abuse, spam and attacks; rate limiting; enforcing our
            Terms; and keeping audit logs.
          </li>
          <li>
            <strong>Legal compliance:</strong> responding to valid legal requests, enforcing our rights and complying
            with applicable law.
          </li>
          <li>
            <strong>Marketing (only with your consent):</strong> occasional offers or product updates where you have
            opted in. You can opt out at any time by replying STOP or using the unsubscribe link. Order and delivery
            messages are transactional and are sent even if you opt out of marketing.
          </li>
        </ul>
        <p>
          <strong>We do not sell, rent or trade your personal data.</strong> We do not use your data for automated
          decision-making that produces legal or similarly significant effects, and we do not use it for
          cross-context behavioural advertising.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and local storage",
    content: (
      <>
        <p>We keep browser storage to the minimum needed to run a secure storefront:</p>
        <ul>
          <li>
            <strong>aurum_csrf (essential cookie):</strong> a random security token used to protect forms and checkout
            against cross-site request forgery. It is readable by our own scripts by design, is <code>SameSite=Strict</code>,
            expires after 24 hours and is sent with a matching request header. It contains no personal data.
          </li>
          <li>
            <strong>aurum_design_v1 (local storage):</strong> saves the name, title and finish you choose in the Live
            Customizer on your device so checkout can pre-fill them. It is sent to our server only when you submit an
            order.
          </li>
          <li>
            <strong>aurum_ref (local storage):</strong> remembers a partner&apos;s referral code from the URL so it can
            be attached to your order if you choose to buy. It does not change your price.
          </li>
          <li>
            <strong>aurum_offer_deadline_v1 (local storage):</strong> remembers the end of your launch-offer countdown
            window on this device.
          </li>
          <li>
            <strong>aurum_admin (essential staff cookie):</strong> a signed, HttpOnly session cookie used only by the
            store owner and authorised staff who sign in to the admin panel. It is never set for customers and expires
            after 8 hours.
          </li>
        </ul>
        <p>
          We do not load third-party advertising, analytics or social tracking scripts. When you open Razorpay checkout,
          Razorpay may set its own cookies or similar storage to process your payment and prevent fraud; that use is
          governed by Razorpay&apos;s privacy policy. You can clear cookies and local storage in your browser at any
          time, though checkout and the customizer may then need you to re-enter some details.
        </p>
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments and Razorpay",
    content: (
      <>
        <p>
          Online payments are processed by <strong>Razorpay Software Private Limited</strong> and the banks, card
          networks and UPI participants in its network. When you pay, your card, UPI or netbanking credentials are
          entered on Razorpay&apos;s systems — they never reach our servers. Razorpay is a PCI DSS Level 1 compliant
          payment aggregator.
        </p>
        <p>
          We receive and store limited payment information: the Razorpay order ID, payment ID, payment status, amount
          and currency, and the contact details you provide at checkout. We use this to confirm your order, handle
          refunds, reconcile accounts and prevent fraud. Razorpay&apos;s handling of your payment data is governed by
          its own privacy policy.
        </p>
        <p>
          If our payment gateway keys are not configured, checkout runs in a clearly labelled demo mode. A demo order
          is saved so you can see the flow, but no payment is collected.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share data with",
    content: (
      <>
        <p>We share personal data only on a need-to-know basis, with confidentiality and security obligations:</p>
        <ul>
          <li>
            <strong>Payment processor:</strong> Razorpay, to create orders, collect payment, verify signatures and process
            refunds.
          </li>
          <li>
            <strong>Printing and production partners:</strong> the minimum details needed to produce your card — print
            name, title, finish, artwork and shipping label.
          </li>
          <li>
            <strong>Courier and logistics partners:</strong> name, phone number, delivery address and order details so
            your parcel can be delivered and tracked.
          </li>
          <li>
            <strong>Cloud hosting, storage and communication providers:</strong> infrastructure, database/storage, email
            delivery and WhatsApp/Business messaging providers acting on our instructions.
          </li>
          <li>
            <strong>Professional advisers and authorities:</strong> accountants, auditors, lawyers and regulators or law
            enforcement where required by law, or to establish, exercise or defend legal claims.
          </li>
        </ul>
        <p>
          Our current hosting and processing may involve servers located outside India. Where data is transferred
          outside India, we use contractual safeguards and take reasonable steps to ensure it receives protection
          consistent with the DPDP Act and this policy.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect your data",
    content: (
      <>
        <p>
          We treat your print data, phone number, address and NFC redirect URLs as confidential and apply technical
          and organisational safeguards:
        </p>
        <ul>
          <li>
            <strong>Encryption in transit:</strong> the website is served over HTTPS/TLS, and checkout and payment
            calls are encrypted end to end.
          </li>
          <li>
            <strong>Secure storage:</strong> order records (including name, phone, address and print details),
            partner applications, B2B leads, uploaded logo files and website settings are stored in a managed Supabase
            database and storage service with encryption at rest and in transit. Database row-level security limits
            reading order and lead records to signed-in administrators.
          </li>
          <li>
            <strong>Access control:</strong> only authorised team members and processors who need the data for a
            permitted purpose can access it, under confidentiality obligations and least-privilege rules.
          </li>
          <li>
            <strong>Application hardening:</strong> strict input validation and sanitisation, anti-spam honeypots,
            strict file-type checks for uploaded logos, and database functions that validate every public form
            submission. Prices are read from the stored admin settings inside the secure payment function, so payment
            amounts cannot be tampered with from the browser, and payments are verified with a signed Razorpay
            signature.
          </li>
          <li>
            <strong>Data minimisation:</strong> we ask only for details we need, and we never store card or UPI
            credentials.
          </li>
        </ul>
        <p>
          No method of transmission or storage is completely secure. If a personal data breach occurs, we will notify
          affected Data Principals and the Data Protection Board of India as required under the DPDP Act and take
          reasonable steps to contain and remediate it.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep data",
    content: (
      <>
        <ul>
          <li>
            <strong>Order, invoice and tax records:</strong> kept for as long as required by applicable tax and
            accounting laws — for example, up to 8 years after the relevant financial year.
          </li>
          <li>
            <strong>Digital profile data and NFC redirect URLs:</strong> kept while your profile is active and for a
            reasonable period afterwards so you can request changes or reactivate it. You can ask us to delete it.
          </li>
          <li>
            <strong>Uploaded logos and artwork:</strong> kept for production and reprint support. Logo files that are
            uploaded but never attached to an order are purged from our upload register after 30 days. You can ask us
            to delete artwork earlier once your order is complete and the warranty period has ended.
          </li>
          <li>
            <strong>Partner and KYC records:</strong> kept while you are a partner and afterwards as required for tax,
            accounting and dispute purposes.
          </li>
          <li>
            <strong>Security logs:</strong> kept for a limited period needed for troubleshooting, abuse prevention and
            legal compliance.
          </li>
        </ul>
        <p>
          When data is no longer needed, we securely delete or anonymise it, or archive it only where the law requires
          us to keep it.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights as a Data Principal",
    content: (
      <>
        <p>Subject to applicable law, you have the right to:</p>
        <ul>
          <li>
            <strong>Access:</strong> obtain a summary of the personal data we process about you and the identities of
            the processors with whom we share it.
          </li>
          <li>
            <strong>Correction and completion:</strong> ask us to correct inaccurate or misleading data, or complete
            incomplete data.
          </li>
          <li>
            <strong>Erasure:</strong> ask us to delete your personal data where it is no longer needed for the purpose
            for which it was collected, unless we must keep it to comply with law.
          </li>
          <li>
            <strong>Withdraw consent:</strong> withdraw consent for any processing based on consent. Withdrawal does not
            affect processing already carried out, and orders already in production may still need to be completed.
          </li>
          <li>
            <strong>Nominate:</strong> nominate another person to exercise your rights in the event of death or
            incapacity.
          </li>
          <li>
            <strong>Grievance redressal:</strong> complain to our Grievance Officer, and if unresolved, to the Data
            Protection Board of India.
          </li>
        </ul>
        <p>
          To exercise a right, email{" "}
          <a href={`mailto:${config.grievanceEmail}`}>{config.grievanceEmail}</a> from your registered email
          address with enough detail for us to locate your records. We may verify your identity before acting. We aim
          to respond within 30 days, or within any shorter period prescribed by law.
        </p>
      </>
    ),
  },
  {
    id: "phone-whatsapp",
    title: "Phone numbers and WhatsApp",
    content: (
      <>
        <p>
          We use your phone number and WhatsApp for transactional messages about your order — design proofs, payment
          confirmations, dispatch and delivery updates, and support. We do not add your number to marketing lists or
          share it with third parties for their own marketing. If you message us on WhatsApp, your message and number
          are processed by WhatsApp/Meta under their own terms and privacy policy.
        </p>
      </>
    ),
  },
  {
    id: "nfc-profiles",
    title: "NFC redirect URLs and public profiles",
    content: (
      <>
        <p>
          Your tap page and its web address (slug) are designed to be public: anyone who taps your card or guesses the
          address can see the links you choose to publish. Do not put sensitive personal data (such as identity
          documents, financial credentials or private health information) on a public tap page or in the printed
          name/title fields.
        </p>
        <p>
          We control the redirect from your NFC card to your profile, not the third-party websites you link to —
          Google, WhatsApp, UPI apps, social networks and your own website each have their own privacy practices. For
          your security, changes to NFC redirect destinations may require verification from your registered email or
          WhatsApp number so that no one else can hijack your card&apos;s destination.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children's data",
    content: (
      <>
        <p>
          Our products and website are intended for people aged 18 and above. We do not knowingly collect or process
          personal data of children. If you believe a child has provided personal data to us, write to{" "}
          <a href={`mailto:${config.grievanceEmail}`}>{config.grievanceEmail}</a> and we will take reasonable
          steps to delete it.
        </p>
      </>
    ),
  },
  {
    id: "third-party-links",
    title: "Third-party links",
    content: (
      <>
        <p>
          Our website and tap pages contain links to third-party sites and apps (for example Google Reviews, WhatsApp,
          Instagram, LinkedIn, payment apps or your own website). We are not responsible for their content or privacy
          practices. Please read their policies before sharing information with them.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <>
        <p>
          We may update this policy from time to time to reflect changes in our services or the law. The revised
          version will be posted on this page with a new &ldquo;Last updated&rdquo; date. Where the change is material,
          we will make reasonable efforts to notify you by email or a notice on the website. Please review this page
          periodically.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Contact and Grievance Officer",
    content: (
      <>
        <p>
          For any question about this policy or your personal data, contact our Grievance Officer:
        </p>
        <ul>
          <li>
            <strong>Grievance Officer:</strong> Grievance Officer, {config.legalName}
          </li>
          <li>
            <strong>Email:</strong>{" "}
            <a href={`mailto:${config.grievanceEmail}`}>{config.grievanceEmail}</a>
          </li>
          <li>
            <strong>General support:</strong>{" "}
            <a href={`mailto:${config.supportEmail}`}>{config.supportEmail}</a>
          </li>
          <li>
            <strong>Postal address:</strong> {config.address}
          </li>
          <li>
            <strong>Hours:</strong> {config.hours}
          </li>
        </ul>
        <p>
          We acknowledge grievances within 48 hours and aim to resolve them within 30 days. If you are not satisfied
          with our response, you may escalate the matter to the <strong>Data Protection Board of India</strong> in the
          manner prescribed under the DPDP Act. You can also read our{" "}
          <Link href="/terms">Terms &amp; Conditions</Link> and{" "}
          <Link href="/refunds">Refund &amp; Cancellation Policy</Link>.
        </p>
      </>
    ),
  },
  ];
}

export default function PrivacyContent() {
  const config = useSiteSettings();
  const sections = buildSections(config);

  return (
    <>
      <JsonLd
        data={legalStructuredData(config, {
          title: "Privacy Policy",
          description: `How ${config.name} collects, uses, encrypts and protects personal data under India's Digital Personal Data Protection Act. We never sell your data.`,
          path: "/privacy",
          crumb: "Privacy Policy",
        })}
      />
      <LegalShell
        settings={config}
        title="Privacy Policy"
      summary={
        <>
          Your print data, phone number, address and NFC redirect URLs are kept private and used only to deliver and
          support your {config.name} card. <strong className="font-semibold text-cream">We never sell your data.</strong>{" "}
          This policy explains exactly what we collect, why, how long we keep it, and the rights you have under
          India&apos;s Digital Personal Data Protection Act.
        </>
      }
        sections={sections}
      />
    </>
  );
}
