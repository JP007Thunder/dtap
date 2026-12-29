"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, Check } from "lucide-react";
import { B2BModal } from "./B2BModal";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  TIER_ORDER,
  discountPercent,
  formatINR,
  resolveProducts,
  savingsFor,
  type TierId,
} from "@/lib/pricing";

const REVEAL_VARIANTS = ["slide-right", "pop", "slide-left"] as const;

export default function Pricing() {
  const [b2bOpen, setB2bOpen] = useState(false);
  const settings = useSiteSettings();
  const products = resolveProducts(settings.pricing);

  return (
    <section id="pricing" className="section-pad relative scroll-mt-20 border-b border-[#DADADA] bg-[#F6F6F6]">
      <div className="container-x">
        <SectionHeading
          number="04"
          eyebrow="Pricing"
          title={
            <>
              Pick your card. <span className="text-gold">Pay once.</span>
            </>
          }
          description="No subscriptions. Free lifetime profile updates on every card."
        />

        {/* Offer strip */}
        <Reveal className="mt-12 lg:mt-14">
          <div className="flex flex-col gap-5 rounded-[28px] border border-[#DADADA] bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#848484]">
                {settings.offerEyebrow}
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold leading-[1.05] tracking-[-0.035em] text-ink sm:text-3xl">
                {settings.offerHeadline} <span className="text-gold">{settings.offerHighlight}</span>
              </h3>
              <p className="mt-2.5 max-w-xl text-base leading-relaxed text-ink/60">{settings.offerDescription}</p>
            </div>
            <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#848484]">Offer ends in</span>
              <CountdownTimer endsAt={settings.offerEndsAt} />
            </div>
          </div>
        </Reveal>

        {/* Pricing cards */}
        <div className="mt-6 grid items-stretch gap-4 md:grid-cols-3 lg:gap-5">
          {TIER_ORDER.map((tierId: TierId, index) => {
            const product = products[tierId];
            const featured = tierId === "business";
            const off = discountPercent(product);
            const save = savingsFor(product);

            return (
              <Reveal key={tierId} variant={REVEAL_VARIANTS[index] ?? "up"} delay={index * 0.07} className="h-full">
                <article
                  className={`relative flex h-full flex-col rounded-[28px] border p-7 transition-all duration-300 lg:p-8 ${
                    featured
                      ? "gold-frame border-[#111111] bg-[#111111] text-white shadow-[0_36px_80px_-46px_rgba(17,17,17,0.65)]"
                      : "glass card-lift p-7 hover:-translate-y-1 hover:border-[#2A9DF4] lg:p-8"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className={`font-display text-lg font-bold tracking-[-0.02em] ${featured ? "text-white" : "text-ink"}`}>
                      {product.name}
                    </h3>
                    {product.badge ? (
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                          featured
                            ? "bg-[#F2CE7B] text-[#111111] shadow-[0_0_24px_-6px_rgba(242,206,123,0.8)]"
                            : "border border-[#DADADA] bg-white/70 text-ink/70"
                        }`}
                      >
                        {product.badge}
                      </span>
                    ) : null}
                  </div>

                  <p className={`mt-2 text-sm leading-relaxed ${featured ? "text-white/60" : "text-ink/55"}`}>
                    {product.tagline}
                  </p>

                  <div className="mt-7 flex flex-wrap items-end gap-x-2.5 gap-y-1">
                    <span
                      className={`font-display text-5xl font-bold leading-none tracking-[-0.055em] ${
                        featured ? "text-white" : "text-ink"
                      }`}
                    >
                      {formatINR(product.price)}
                    </span>
                    {off > 0 ? (
                      <s
                        className={`pb-1 text-base ${featured ? "text-white/40" : "text-ink/35"}`}
                        aria-label={`Original price ${formatINR(product.originalPrice)}`}
                      >
                        {formatINR(product.originalPrice)}
                      </s>
                    ) : null}
                  </div>
                  {off > 0 ? (
                    <p
                      className={`mt-2.5 text-sm font-medium ${
                        featured ? "gold-text-shimmer font-semibold" : "text-[#2A9DF4]"
                      }`}
                    >
                      {off}% off · Save {formatINR(save)}
                    </p>
                  ) : (
                    <p className={`mt-2.5 text-sm ${featured ? "text-white/50" : "text-ink/50"}`}>One-time price</p>
                  )}

                  <div className={`my-6 h-px ${featured ? "bg-white/10" : "bg-[#DADADA]"}`} aria-hidden="true" />

                  <ul className={`space-y-3 text-[15px] leading-snug ${featured ? "text-white/70" : "text-ink/65"}`}>
                    {product.highlights.slice(0, 4).map((highlight) => (
                      <li key={highlight} className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full ${
                            featured ? "bg-white/10 text-[#5BB4F7]" : "bg-[#EAF4FE] text-[#2A9DF4]"
                          }`}
                          aria-hidden="true"
                        >
                          <Check size={11} strokeWidth={3} />
                        </span>
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-8">
                    <Link
                      href={`/checkout?tier=${tierId}`}
                      className={`btn w-full ${featured ? "bg-white text-[#111111] hover:bg-[#EAF4FE] hover:text-[#111111]" : "btn-gold"}`}
                    >
                      Order {product.shortName}
                      <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Bulk line */}
        <Reveal delay={0.1}>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[28px] border border-[#DADADA] bg-white px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <p className="flex items-center gap-3 text-base text-ink/65">
              <Building2 size={18} className="shrink-0 text-[#2A9DF4]" aria-hidden="true" />
              Need 25+ cards for a team, event or store? We give volume pricing.
            </p>
            <button type="button" onClick={() => setB2bOpen(true)} className="btn btn-outline btn-sm shrink-0">
              Get a bulk quote
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </Reveal>

        <p className="mt-6 text-center text-sm text-ink/45">
          Secure checkout · UPI, cards &amp; netbanking · GST invoice included
        </p>
      </div>

      <B2BModal open={b2bOpen} onClose={() => setB2bOpen(false)} />
    </section>
  );
}
