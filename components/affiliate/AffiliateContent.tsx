"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeIndianRupee,
  CheckCircle2,
  Share2,
  Sparkles,
  TrendingUp,
  UserPlus,
  Wallet,
} from "lucide-react";
import AffiliateDashboardPreview from "@/components/affiliate/AffiliateDashboardPreview";
import AffiliateSignupForm from "@/components/affiliate/AffiliateSignupForm";
import EarningsCalculator from "@/components/affiliate/EarningsCalculator";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { JsonLd } from "@/components/seo/JsonLd";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { affiliateStructuredData } from "@/lib/seo";
import {
  AFFILIATE_COMMISSION_PER_CARD,
  AFFILIATE_MAX_CARDS,
  AFFILIATE_MIN_CARDS,
  formatINR,
} from "@/lib/pricing";

const BENEFITS = [
  {
    icon: BadgeIndianRupee,
    title: `${formatINR(AFFILIATE_COMMISSION_PER_CARD)} on every confirmed order`,
    body: "Flat, transparent commission across Personal, Business and Signature cards. No caps, no tiers to unlock.",
  },
  {
    icon: TrendingUp,
    title: "Earn from 5 to 200+ cards a month",
    body: "Whether you share one link with your WhatsApp network or run a full creator channel, every order adds up.",
  },
  {
    icon: Wallet,
    title: "Payouts straight to UPI or bank",
    body: "Commission is released automatically once an order is confirmed. UPI usually lands in minutes.",
  },
];

const STEPS = [
  {
    number: "01",
    icon: UserPlus,
    title: "Sign up & get your link",
    body: "Apply in two minutes. Approved partners receive a unique referral link and coupon code to share.",
  },
  {
    number: "02",
    icon: Share2,
    title: "Share with the right people",
    body: "Send it to business owners, creators and professionals who meet customers every day. Your link attributes every order.",
  },
  {
    number: "03",
    icon: Wallet,
    title: "Get instant UPI/Bank payouts",
    body: "Every confirmed order earns you ₹300. Payouts are triggered automatically to your UPI ID or bank account.",
  },
];

const PAYOUT_NOTES = [
  {
    title: "What counts as a confirmed order?",
    body: "An order is confirmed when payment is captured and the order is not cancelled or refunded within 24 hours. Commission is then released automatically — UPI within minutes, bank transfer within 1 business day.",
  },
  {
    title: "Which orders earn commission?",
    body: "Personal, Business and Signature cards bought through your link or code. Self-referrals, refunded or cancelled orders, and bulk/enterprise deals negotiated by our team do not qualify unless approved in writing.",
  },
  {
    title: "KYC, taxes & statements",
    body: "Complete a one-time PAN/KYC before your first payout. TDS applies where required by law. Every payout is itemised in your dashboard and a statement is emailed to you.",
  },
  {
    title: "Fair play",
    body: "No spam, misleading claims, bid-on-brand ads or fake orders. We may revise commission rates with 30 days' notice and remove partners who break the rules.",
  },
];

export default function AffiliateContent() {
  const config = useSiteSettings();

  return (
    <>
      <JsonLd data={affiliateStructuredData(config)} />
      {/* Hero */}
      <section className="relative isolate overflow-hidden pb-14 pt-28 sm:pt-32 lg:pb-20 lg:pt-36">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute inset-0 bg-grid mask-fade-b opacity-50" />
          <div className="absolute left-1/2 top-0 h-[30rem] w-[46rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-gold/[0.10] blur-[140px]" />
          <div className="absolute -left-40 top-1/2 h-80 w-80 rounded-full bg-emerald/[0.1] blur-[110px]" />
        </div>

        <div className="container-x relative">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-gold/[0.07] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-light">
              <Sparkles size={13} aria-hidden="true" />
              {config.name} Partner Program
            </span>
            <h1 className="mt-6 text-balance font-display text-[2.35rem] font-extrabold leading-[1.05] tracking-[-0.045em] text-cream sm:text-5xl lg:text-[3.9rem]">
              Earn Passive Commission Promoting <span className="gold-text">Smart NFC Cards.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-[15px] leading-relaxed text-cream/60 sm:text-[17px]">
              Recommend a product every café, clinic, studio and professional already wants. Earn{" "}
              <strong className="font-semibold text-cream">{formatINR(AFFILIATE_COMMISSION_PER_CARD)}</strong> on
              every confirmed card order — paid straight to your UPI ID or bank account.
            </p>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <Link href="/affiliate#calculator" className="btn btn-gold btn-lg">
                Calculate my earnings
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/affiliate#join" className="btn btn-outline btn-lg">
                Apply to join
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <span className="chip">
                <BadgeIndianRupee size={12} className="text-gold" aria-hidden="true" />
                {formatINR(AFFILIATE_COMMISSION_PER_CARD)} per confirmed card
              </span>
              <span className="chip">5–200 cards a month</span>
              <span className="chip">
                <CheckCircle2 size={12} className="text-emerald" aria-hidden="true" />
                Instant UPI / bank payouts
              </span>
              <span className="chip">Free partner kit</span>
            </div>
          </div>
        </div>
      </section>

      {/* Calculator */}
      <section id="calculator" className="relative scroll-mt-20 py-14 sm:py-16 lg:py-20">
        <div className="container-x">
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <SectionHeading
                align="left"
                eyebrow="Do the math"
                title={
                  <>
                    See what your <span className="gold-text">network is worth.</span>
                  </>
                }
                description="Move the slider to choose how many cards you expect to refer in a month. We'll show your estimated monthly and annual payout instantly."
              />
              <ul className="mt-8 space-y-5">
                {BENEFITS.map((benefit) => {
                  const Icon = benefit.icon;
                  return (
                    <li key={benefit.title} className="flex items-start gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-gold/20 bg-gold/[0.08] text-gold">
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="font-display text-[15px] font-bold tracking-tight text-cream">
                          {benefit.title}
                        </h3>
                        <p className="mt-1 text-sm leading-relaxed text-cream/55">{benefit.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-7 text-xs leading-relaxed text-cream/35">
                Calculator uses a flat {formatINR(AFFILIATE_COMMISSION_PER_CARD)} per confirmed order and a range of{" "}
                {AFFILIATE_MIN_CARDS}–{AFFILIATE_MAX_CARDS} cards per month.
              </p>
            </div>

            <Reveal delay={0.08}>
              <EarningsCalculator />
            </Reveal>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative border-y border-[#DADADA] bg-white py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="How it works"
            title={
              <>
                Three steps to your <span className="gold-text">first payout.</span>
              </>
            }
            description="No inventory, no customer support, no shipping. You introduce; we handle the rest."
          />

          <div className="relative mt-12 lg:mt-16">
            <div
              className="pointer-events-none absolute left-[16%] right-[16%] top-8 hidden h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent lg:block"
              aria-hidden="true"
            />
            <ol className="grid gap-4 md:grid-cols-3 lg:gap-5">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.number} className="h-full">
                    <Reveal delay={index * 0.08} className="h-full">
                      <div className="card-lift relative flex h-full flex-col rounded-3xl border border-[#DADADA] bg-white p-6 sm:p-7">
                        <div className="flex items-center justify-between">
                          <span className="relative z-10 grid h-16 w-16 place-items-center rounded-2xl border border-gold/25 bg-white text-gold shadow-[0_0_0_6px_#FFFFFF]">
                            <Icon size={24} aria-hidden="true" />
                          </span>
                          <span className="font-display text-4xl font-extrabold tracking-tight text-ink/[0.08]" aria-hidden="true">
                            {step.number}
                          </span>
                        </div>
                        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/80">
                          Step {step.number}
                        </p>
                        <h3 className="mt-2 font-display text-xl font-bold leading-snug tracking-tight text-cream">
                          {step.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-cream/55">{step.body}</p>
                      </div>
                    </Reveal>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Dashboard preview + registration */}
      <section id="join" className="section-pad relative scroll-mt-20">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-emerald/[0.07] blur-[120px]" />
          <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-gold/[0.07] blur-[120px]" />
        </div>

        <div className="container-x">
          <SectionHeading
            eyebrow="Join the program"
            title={
              <>
                Your audience already needs <span className="gold-text">this.</span>
              </>
            }
            description="Apply in under two minutes. Approved partners get a unique referral link, coupon code, ready-to-share creatives and a dashboard for clicks, conversions and payouts."
          />

          <div className="mt-12 grid items-start gap-6 lg:mt-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-8">
            <Reveal>
              <AffiliateDashboardPreview />
            </Reveal>
            <Reveal delay={0.08}>
              <AffiliateSignupForm />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Payout notes */}
      <section className="relative border-t border-[#DADADA] bg-white py-16 sm:py-20">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14">
            <div>
              <span className="eyebrow">Partner payout notes</span>
              <h2 className="mt-4 text-balance font-display text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-cream">
                The fine print, <span className="gold-text">in plain words.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-cream/55">
                Clear rules keep the program fair for everyone. Full legal terms are in our{" "}
                <Link href="/terms" className="text-gold underline decoration-gold/30 underline-offset-4 hover:decoration-gold">
                  Terms &amp; Conditions
                </Link>
                .
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {PAYOUT_NOTES.map((note) => (
                <div key={note.title} className="rounded-2xl border border-[#DADADA] bg-white p-5">
                  <h3 className="font-display text-[15px] font-bold tracking-tight text-cream">{note.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/55">{note.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
