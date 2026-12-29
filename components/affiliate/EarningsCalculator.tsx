"use client";

import { useState, type CSSProperties } from "react";
import { Minus, Plus, TrendingUp, Wallet } from "lucide-react";
import {
  AFFILIATE_COMMISSION_PER_CARD,
  AFFILIATE_MAX_CARDS,
  AFFILIATE_MIN_CARDS,
  formatINR,
} from "@/lib/pricing";

const STEP = 5;
const QUICK_PICKS = [10, 25, 50, 100, 200];

function clampCards(value: number): number {
  const rounded = Math.round(value / STEP) * STEP;
  return Math.min(AFFILIATE_MAX_CARDS, Math.max(AFFILIATE_MIN_CARDS, rounded));
}

/**
 * Interactive earnings calculator.
 * Slider: 5–200 confirmed cards per month. Payout = cards × ₹300 (flat partner
 * commission defined in lib/pricing.ts as AFFILIATE_COMMISSION_PER_CARD).
 */
export default function EarningsCalculator() {
  const [cards, setCards] = useState(25);

  const monthly = cards * AFFILIATE_COMMISSION_PER_CARD;
  const annual = monthly * 12;
  const progress = ((cards - AFFILIATE_MIN_CARDS) / (AFFILIATE_MAX_CARDS - AFFILIATE_MIN_CARDS)) * 100;

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#DADADA] bg-[radial-gradient(120%_120%_at_100%_0%,rgba(42,157,244,0.12),transparent_55%),#FFFFFF] p-5 shadow-card sm:p-7 lg:p-8">
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-gold/10"
        aria-hidden="true"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <span className="eyebrow">Earnings calculator</span>
        <span className="chip border-gold/25 bg-gold/[0.08] text-gold-light">
          <Wallet size={12} aria-hidden="true" />
          {formatINR(AFFILIATE_COMMISSION_PER_CARD)} per confirmed card
        </span>
      </div>

      <div className="relative mt-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-cream/40">Estimated monthly payout</p>
        <p
          className="mt-2 font-display text-[2.75rem] font-extrabold leading-none tracking-[-0.045em] text-cream sm:text-6xl"
          aria-live="polite"
        >
          <span className="gold-text">{formatINR(monthly)}</span>
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-cream/50">
          <TrendingUp size={14} className="text-emerald" aria-hidden="true" />
          About <strong className="font-semibold text-cream/80">{formatINR(annual)}</strong> a year at this pace
        </p>
      </div>

      {/* Slider */}
      <div className="relative mt-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCards((value) => clampCards(value - STEP))}
            disabled={cards <= AFFILIATE_MIN_CARDS}
            aria-label={`Decrease by ${STEP} cards`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#DADADA] bg-[#F6F6F6] text-cream/75 transition hover:border-[#111111] hover:text-gold disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Minus size={16} aria-hidden="true" />
          </button>

          <label htmlFor="affiliate-cards" className="sr-only">
            Cards you refer per month
          </label>
          <input
            id="affiliate-cards"
            type="range"
            min={AFFILIATE_MIN_CARDS}
            max={AFFILIATE_MAX_CARDS}
            step={STEP}
            value={cards}
            onChange={(event) => setCards(clampCards(Number(event.target.value)))}
            className="range-gold flex-1"
            style={{ "--range-progress": `${progress}%` } as CSSProperties}
            aria-valuetext={`${cards} cards per month, estimated payout ${formatINR(monthly)}`}
          />

          <button
            type="button"
            onClick={() => setCards((value) => clampCards(value + STEP))}
            disabled={cards >= AFFILIATE_MAX_CARDS}
            aria-label={`Increase by ${STEP} cards`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#DADADA] bg-[#F6F6F6] text-cream/75 transition hover:border-[#111111] hover:text-gold disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between px-[52px] text-[11px] text-cream/35">
          <span>{AFFILIATE_MIN_CARDS} cards</span>
          <span>{AFFILIATE_MAX_CARDS} cards</span>
        </div>

        <div className="mt-5 text-center">
          <span className="inline-flex items-baseline gap-1.5 rounded-full border border-[#DADADA] bg-white px-4 py-1.5 text-sm text-ink/65">
            <strong className="font-display text-lg font-bold text-cream tabular-nums">{cards}</strong>
            cards referred per month
          </span>
        </div>
      </div>

      {/* Quick picks */}
      <div className="relative mt-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-cream/35">Try a goal</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {QUICK_PICKS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setCards(value)}
              aria-pressed={cards === value}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                cards === value
                  ? "border-gold/60 bg-gold/15 text-gold-light"
                  : "border-[#DADADA] bg-[#F6F6F6] text-cream/55 hover:border-gold/30 hover:text-cream"
              }`}
            >
              {value} cards
            </button>
          ))}
        </div>
      </div>

      {/* Breakdown */}
      <dl className="relative mt-6 space-y-2.5 rounded-2xl border border-[#DADADA] bg-white p-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-cream/50">Confirmed cards referred</dt>
          <dd className="font-medium text-cream tabular-nums">{cards}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-cream/50">Partner commission per card</dt>
          <dd className="font-medium text-cream tabular-nums">{formatINR(AFFILIATE_COMMISSION_PER_CARD)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[#DADADA] pt-2.5">
          <dt className="font-semibold text-cream">Your monthly payout</dt>
          <dd className="font-display text-lg font-bold text-gold tabular-nums">{formatINR(monthly)}</dd>
        </div>
      </dl>

      <p className="relative mt-4 text-[11px] leading-relaxed text-cream/35">
        Illustration only, not a guarantee of income. Payouts depend on confirmed, paid and non-refunded orders.
        See the partner payout notes below.
      </p>
    </div>
  );
}
