"use client";

import { useEffect, useState } from "react";

interface Parts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

const STORAGE_KEY = "aurum_offer_deadline_v1";
const FALLBACK_WINDOW_MS = 48 * 60 * 60 * 1000; // rolling 48-hour launch window per visitor

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Live launch-offer countdown.
 *
 * - When `endsAt` is a valid ISO date (set in /admin or NEXT_PUBLIC_OFFER_ENDS_AT),
 *   that fixed deadline is used.
 * - Otherwise a rolling 48-hour window starts on the visitor's first view and is
 *   remembered in localStorage.
 */
export function CountdownTimer({ className = "", endsAt = "" }: { className?: string; endsAt?: string | null }) {
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    const configured = endsAt?.trim() ?? "";
    const parsed = configured ? Date.parse(configured) : Number.NaN;
    const isFixed = Number.isFinite(parsed);
    let deadline = parsed;

    if (!isFixed) {
      const now = Date.now();
      let stored = Number.NaN;
      try {
        stored = Number(window.localStorage.getItem(STORAGE_KEY));
      } catch {
        // Private mode / storage blocked: fall back to an in-memory deadline.
      }
      if (Number.isFinite(stored) && stored > now) {
        deadline = stored;
      } else {
        deadline = now + FALLBACK_WINDOW_MS;
        try {
          window.localStorage.setItem(STORAGE_KEY, String(deadline));
        } catch {
          /* ignore */
        }
      }
    }

    const tick = () => {
      const remaining = Math.max(0, deadline - Date.now());
      const totalSeconds = Math.floor(remaining / 1000);
      setParts({
        days: pad(Math.floor(totalSeconds / 86400)),
        hours: pad(Math.floor((totalSeconds % 86400) / 3600)),
        minutes: pad(Math.floor((totalSeconds % 3600) / 60)),
        seconds: pad(totalSeconds % 60),
      });
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  const items = [
    { label: "Days", value: parts?.days ?? "--" },
    { label: "Hours", value: parts?.hours ?? "--" },
    { label: "Mins", value: parts?.minutes ?? "--" },
    { label: "Secs", value: parts?.seconds ?? "--" },
  ];

  return (
    <div role="timer" aria-label="Time remaining in the launch offer" className={`flex items-center gap-2 ${className}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className="min-w-[54px] rounded-2xl border border-[#DADADA] bg-[#F6F6F6] px-2 py-2 text-center sm:min-w-[60px]"
        >
          <span className="block font-display text-xl font-bold leading-none tracking-tight text-ink tabular-nums sm:text-2xl">
            {item.value}
          </span>
          <span className="mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.16em] text-ink/45">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}
