"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Clock,
  FileText,
  Mail,
  MapPin,
  MessageCircle,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { contactStructuredData } from "@/lib/seo";
import { mailtoLink, whatsappLinkFor } from "@/lib/site-settings";

export default function ContactContent() {
  const config = useSiteSettings();
  const supportWa = whatsappLinkFor(
    config.whatsappNumber,
    `Hi ${config.name}, I need help with an order or a question about NFC cards.`,
  );
  const enterpriseWa = whatsappLinkFor(
    config.whatsappNumber,
    `Hi ${config.name}, I'd like to discuss bulk NFC cards for my company (25+ cards).`,
  );

  return (
    <>
      <JsonLd data={contactStructuredData(config)} />
      <section className="relative overflow-hidden pb-24 pt-28 sm:pt-32">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-grid mask-fade-b opacity-40" />
        <div className="absolute left-1/2 top-0 h-[28rem] w-[44rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-gold/[0.11] blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-80 w-80 rounded-full bg-emerald/[0.07] blur-[110px]" />
      </div>

      <div className="container-x relative">
        {/* Hero */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow justify-center">Contact &amp; business compliance</span>
          <h1 className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.04em] text-cream sm:text-5xl">
            Talk to a <span className="gold-text">human.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-cream/60 sm:text-base">
            Questions about a card, an order, a bulk rollout or your data? Reach the right team directly — no ticket
            maze, no bots.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="chip">
              <Clock size={12} className="text-gold" aria-hidden="true" />
              {config.hours}
            </span>
            <span className="chip">
              <MessageCircle size={12} className="text-emerald" aria-hidden="true" />
              WhatsApp support
            </span>
            <span className="chip">Replies within 2 business days</span>
          </div>
        </div>

        {/* Contact cards */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Reveal className="h-full">
            <article className="card-lift flex h-full flex-col rounded-3xl border border-[#DADADA] bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-gold/20 bg-gold/[0.08] text-gold">
                <Mail size={19} aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-cream">Customer support</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-cream/55">
                Order updates, design proofs, profile changes, warranty or refund help.
              </p>
              <a
                href={mailtoLink(config.supportEmail, `Support request — ${config.name}`, `Hi ${config.name} team,\n\nMy order ID is: \n\n`)}
                className="mt-3 inline-flex items-center gap-1 break-all text-sm font-semibold text-gold transition hover:text-gold-light"
              >
                {config.supportEmail}
                <ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
              </a>
              <a href={supportWa} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm mt-4 w-full">
                <MessageCircle size={14} className="text-emerald" aria-hidden="true" />
                Chat on WhatsApp
              </a>
              <p className="mt-2.5 text-center text-[11px] text-cream/40">
                Call{" "}
                <a
                  href={`tel:${config.phoneDisplay.replace(/[^\d+]/g, "")}`}
                  className="text-cream/70 underline decoration-[#111111]/20 underline-offset-2 transition hover:text-gold"
                >
                  {config.phoneDisplay}
                </a>
              </p>
            </article>
          </Reveal>

          <Reveal delay={0.06} className="h-full">
            <article className="card-lift flex h-full flex-col rounded-3xl border border-[#DADADA] bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-emerald/25 bg-emerald/[0.1] text-emerald-light">
                <Building2 size={19} aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-cream">Enterprise &amp; bulk</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-cream/55">
                Teams, franchises, events and orders of 25+ cards. Volume pricing and dedicated rollout support.
              </p>
              <a
                href={mailtoLink(config.enterpriseEmail, `Bulk NFC card enquiry — ${config.name}`, `Hi ${config.name} team,\n\nCompany:\nQuantity:\nCity:\n\n`)}
                className="mt-3 inline-flex items-center gap-1 break-all text-sm font-semibold text-gold transition hover:text-gold-light"
              >
                {config.enterpriseEmail}
                <ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
              </a>
              <a href={enterpriseWa} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm mt-4 w-full">
                <MessageCircle size={14} className="text-emerald" aria-hidden="true" />
                WhatsApp enterprise team
              </a>
            </article>
          </Reveal>

          <Reveal delay={0.12} className="h-full">
            <article className="card-lift flex h-full flex-col rounded-3xl border border-[#DADADA] bg-white p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-gold/20 bg-gold/[0.08] text-gold">
                <ReceiptText size={19} aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-cream">Invoices &amp; GST</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-cream/55">
                GST-ready invoices are issued with every order. Need your business GSTIN on the invoice? Send it to us
                before dispatch.
              </p>
              <p className="mt-3 text-xs leading-relaxed text-cream/45">
                GSTIN: <span className="text-cream/70">{config.gstin}</span>
              </p>
              <a
                href={mailtoLink(config.supportEmail, `GST invoice request — ${config.name}`, `Hi ${config.name} team,\n\nPlease add my GSTIN to the invoice for order ID: \nGSTIN:\nRegistered business name:\n`)}
                className="btn btn-outline btn-sm mt-4 w-full"
              >
                Request invoice help
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </article>
          </Reveal>

          <Reveal delay={0.18} className="h-full">
            <article className="card-lift flex h-full flex-col rounded-3xl border border-gold/25 bg-gold/[0.05] p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-gold/25 bg-gold/[0.1] text-gold">
                <ShieldCheck size={19} aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold tracking-tight text-cream">Grievance Officer</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-cream/55">
                For unresolved complaints, privacy requests or data-principal rights under the DPDP Act.
              </p>
              <a
                href={mailtoLink(config.grievanceEmail, `Grievance / data request — ${config.name}`, `Hi Grievance Officer,\n\nMy concern:\n\nOrder ID (if any):\n`)}
                className="mt-3 inline-flex items-center gap-1 break-all text-sm font-semibold text-gold transition hover:text-gold-light"
              >
                {config.grievanceEmail}
                <ArrowUpRight size={14} className="shrink-0" aria-hidden="true" />
              </a>
              <a href="#grievance" className="btn btn-outline btn-sm mt-4 w-full">
                Grievance details
                <ArrowRight size={14} aria-hidden="true" />
              </a>
            </article>
          </Reveal>
        </div>

        {/* Business details + grievance */}
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          {/* Business compliance */}
          <Reveal>
            <div className="glass rounded-[2rem] p-6 sm:p-8">
              <span className="eyebrow">Business compliance</span>
              <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-cream sm:text-[1.75rem]">
                Who you are buying from
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cream/55">
                Transparent business details for invoices, procurement and consumer protection.
              </p>

              <dl className="mt-6 divide-y divide-[#DADADA] text-sm">
                <div className="grid gap-1 py-3.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Legal entity</dt>
                  <dd className="text-cream/80">{config.legalName}</dd>
                </div>
                <div className="grid gap-1 py-3.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Brand</dt>
                  <dd className="text-cream/80">{config.name} — custom NFC smart cards</dd>
                </div>
                <div className="grid gap-1 py-3.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Registered address</dt>
                  <dd className="flex items-start gap-2 text-cream/80">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-gold/70" aria-hidden="true" />
                    {config.address}
                  </dd>
                </div>
                <div className="grid gap-1 py-3.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Support hours</dt>
                  <dd className="flex items-start gap-2 text-cream/80">
                    <Clock size={15} className="mt-0.5 shrink-0 text-gold/70" aria-hidden="true" />
                    {config.hours}
                  </dd>
                </div>
                <div className="grid gap-1 py-3.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">GSTIN</dt>
                  <dd className="text-cream/80">{config.gstin}</dd>
                </div>
                <div className="grid gap-1 py-3.5 sm:grid-cols-[170px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Payments</dt>
                  <dd className="text-cream/80">Razorpay — UPI, cards, netbanking &amp; wallets. No card details are stored by us.</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-gold/20 bg-gold/[0.05] p-4 text-xs leading-relaxed text-cream/60">
                <FileText size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                <p>
                  <strong className="font-semibold text-cream/85">GST-ready invoice notice:</strong> every order is
                  supplied with a GST-ready invoice. If you are a business, share your GSTIN and registered legal name
                  before dispatch and we will include them on the invoice. Bulk and enterprise customers can request a
                  proforma invoice or purchase-order support.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="space-y-6">
            {/* Bulk */}
            <Reveal delay={0.06}>
              <div id="business" className="glass scroll-mt-28 rounded-[2rem] p-6 sm:p-8">
                <span className="eyebrow">Bulk &amp; enterprise</span>
                <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-cream">
                  Rolling out 25 cards or more?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-cream/55">
                  We handle team cards, franchise rollouts, event giveaways and reseller orders with volume pricing,
                  central artwork management, bulk encoding and priority production.
                </p>
                <ul className="mt-4 space-y-2 text-sm text-cream/65">
                  {[
                    "Volume-based pricing and a written quote",
                    "One dedicated account manager and delivery coordinator",
                    "GST invoice, proforma and purchase-order support",
                    "Scheduled dispatch and split delivery where needed",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Link href="/#pricing" className="btn btn-gold btn-sm">
                    Open the bulk quote form
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                  <a href={enterpriseWa} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                    <MessageCircle size={14} className="text-emerald" aria-hidden="true" />
                    WhatsApp us
                  </a>
                </div>
                <p className="mt-3 text-xs text-cream/35">
                  On the pricing page, choose &ldquo;Talk to us&rdquo; under Enterprise &amp; Bulk to send your
                  company name, quantity and callback request.
                </p>
              </div>
            </Reveal>

            {/* Grievance */}
            <Reveal delay={0.12}>
              <div id="grievance" className="glass scroll-mt-28 rounded-[2rem] p-6 sm:p-8">
                <span className="eyebrow">Grievance redressal</span>
                <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-cream">
                  Escalations &amp; data requests
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-cream/55">
                  If support has not resolved your concern, or you want to exercise your rights under the DPDP Act
                  (access, correction, erasure, withdrawal of consent or nomination), contact our Grievance Officer:
                </p>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-28 shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Officer</dt>
                    <dd className="text-cream/80">Grievance Officer, {config.legalName}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-28 shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Email</dt>
                    <dd>
                      <a href={`mailto:${config.grievanceEmail}`} className="break-all font-medium text-gold underline decoration-gold/30 underline-offset-4 hover:decoration-gold">
                        {config.grievanceEmail}
                      </a>
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-28 shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Address</dt>
                    <dd className="text-cream/80">{config.address}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
                    <dt className="w-28 shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-cream/35">Timelines</dt>
                    <dd className="text-cream/80">Acknowledged within 48 hours · resolved within 30 days</dd>
                  </div>
                </dl>
                <p className="mt-4 text-xs leading-relaxed text-cream/40">
                  If you are not satisfied with our response, you may complain to the Data Protection Board of India
                  under the DPDP Act, or approach the appropriate consumer forum. Read our{" "}
                  <Link href="/privacy" className="text-cream/65 underline decoration-[#111111]/20 underline-offset-2 hover:text-gold">
                    Privacy Policy
                  </Link>{" "}
                  for details.
                </p>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Policy links */}
        <p className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-cream/40">
          <span>Policies:</span>
          <Link href="/privacy" className="text-cream/65 transition hover:text-gold">Privacy Policy</Link>
          <Link href="/terms" className="text-cream/65 transition hover:text-gold">Terms &amp; Conditions</Link>
          <Link href="/refunds" className="text-cream/65 transition hover:text-gold">Refund &amp; Cancellation</Link>
          <Link href="/shipping" className="text-cream/65 transition hover:text-gold">Shipping &amp; Delivery</Link>
        </p>
      </div>
      </section>
    </>
  );
}
