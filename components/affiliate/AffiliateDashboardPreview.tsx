import {
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Link2,
  MousePointerClick,
  Wallet,
} from "lucide-react";

const BARS = [
  { week: "W1", clicks: 38 },
  { week: "W2", clicks: 54 },
  { week: "W3", clicks: 46 },
  { week: "W4", clicks: 68 },
  { week: "W5", clicks: 58 },
  { week: "W6", clicks: 82 },
  { week: "W7", clicks: 74 },
  { week: "W8", clicks: 100 },
];

const ACTIVITY = [
  {
    title: "Business card order confirmed",
    meta: "Order AT-261219-8F2A · 2 min ago",
    amount: "+₹300",
    tone: "gold",
  },
  {
    title: "Signature card order confirmed",
    meta: "Order AT-261218-1C7B · Today, 9:42 AM",
    amount: "+₹300",
    tone: "gold",
  },
  {
    title: "UPI payout · ananya@okhdfc",
    meta: "Reference PYT-884120 · 1 Dec",
    amount: "₹12,600 paid",
    tone: "emerald",
  },
];

/**
 * Presentational preview of the partner dashboard (sample data only).
 * The live dashboard would be built after partner login/approval.
 */
export default function AffiliateDashboardPreview() {
  return (
    <div className="relative overflow-hidden rounded-[28px] border border-[#DADADA] bg-[radial-gradient(110%_100%_at_0%_0%,rgba(42,157,244,0.1),transparent_50%),#FFFFFF] p-5 shadow-card sm:p-7">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/35">Partner dashboard</p>
          <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-cream">Welcome back, Ananya</h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DADADA] bg-[#F6F6F6] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/50">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
          Preview · sample data
        </span>
      </div>

      {/* Referral link */}
      <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-[#DADADA] bg-white px-3.5 py-3">
        <Link2 size={15} className="shrink-0 text-gold" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-cream/65">
          aurumtap.in/?ref=ANAN7K2
        </span>
        <span className="shrink-0 rounded-full bg-gold/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-gold-light">
          ANAN7K2
        </span>
      </div>

      {/* Metrics */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-cream/45">Referral clicks</span>
            <MousePointerClick size={14} className="text-cream/30" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-cream tabular-nums">1,284</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-light">
            <ArrowUpRight size={11} aria-hidden="true" /> 18% vs last month
          </p>
        </div>

        <div className="rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-cream/45">Conversions</span>
            <BadgeCheck size={14} className="text-cream/30" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-cream tabular-nums">42</p>
          <p className="mt-1 text-[11px] text-cream/40">
            <span className="text-emerald-light">3.3%</span> conversion rate
          </p>
        </div>

        <div className="rounded-2xl border border-gold/20 bg-gold/[0.06] p-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-cream/50">Payout status</span>
            <Wallet size={14} className="text-gold" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-gold-light tabular-nums">
            ₹12,600
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-light">
            <CheckCircle2 size={11} aria-hidden="true" /> Paid to UPI · 1 Dec
          </p>
        </div>
      </div>

      {/* Chart + payout card */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-cream/50">Clicks · last 8 weeks</p>
            <span className="text-[10px] text-cream/30">Sample</span>
          </div>
          <div className="mt-4 flex h-28 items-end gap-1.5" aria-hidden="true">
            {BARS.map((bar, index) => (
              <div key={bar.week} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <div
                  className={`w-full rounded-t-md ${
                    index === BARS.length - 1
                      ? "bg-gradient-to-t from-emerald/70 to-emerald-light"
                      : "bg-gradient-to-t from-gold-dark/70 to-gold/90"
                  }`}
                  style={{ height: `${bar.clicks}%` }}
                />
                <span className="text-[9px] text-cream/30">{bar.week}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4">
          <div>
            <p className="text-[11px] font-medium text-cream/50">Next payout</p>
            <p className="mt-1 font-display text-[1.6rem] font-extrabold leading-none tracking-tight text-cream">
              ₹3,600
            </p>
            <p className="mt-1.5 text-[11px] text-cream/40">12 confirmed orders in progress</p>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-[10px] text-cream/40">
              <span>Payout threshold ₹1,000</span>
              <span className="text-emerald-light">Reached</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEEEEE]">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-emerald-dark via-emerald to-emerald-light" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="mt-4 rounded-2xl border border-[#DADADA] bg-[#F6F6F6] p-4">
        <p className="text-[11px] font-medium text-cream/50">Recent activity</p>
        <ul className="mt-2 divide-y divide-[#DADADA]">
          {ACTIVITY.map((item) => (
            <li key={item.title} className="flex items-center gap-3 py-3 first:pt-2 last:pb-0">
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                  item.tone === "emerald" ? "bg-emerald/15 text-emerald" : "bg-gold/10 text-gold"
                }`}
                aria-hidden="true"
              >
                <CheckCircle2 size={15} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-cream/85">{item.title}</p>
                <p className="truncate text-[11px] text-cream/35">{item.meta}</p>
              </div>
              <span
                className={`shrink-0 text-xs font-semibold tabular-nums ${
                  item.tone === "emerald" ? "text-emerald-light" : "text-gold-light"
                }`}
              >
                {item.amount}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-cream/35">
        This is a visual preview with sample figures. Your live dashboard — with your link, clicks, conversions and
        payout statements — unlocks after your application is approved.
      </p>
    </div>
  );
}
