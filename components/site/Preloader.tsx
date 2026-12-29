"use client";

import { useEffect, useState } from "react";

type Phase = "show" | "leaving" | "gone";

/**
 * First-open loader: gold orbit ring, brand mark, shimmering wordmark and a
 * gold progress sweep. Fades away once the page has loaded (short cap for slow
 * networks) and is skipped for visitors who prefer reduced motion.
 */
export function Preloader() {
  const [phase, setPhase] = useState<Phase>("show");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const minMs = reduce ? 0 : 900;
    let done = false;

    const finish = () => {
      if (done) return;
      done = true;
      const wait = Math.max(0, minMs - (performance.now() - start));
      window.setTimeout(() => {
        setPhase("leaving");
        window.setTimeout(() => setPhase("gone"), 620);
      }, wait);
    };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    // Never hold the page for more than a moment.
    const cap = window.setTimeout(finish, 2200);
    return () => {
      window.clearTimeout(cap);
      window.removeEventListener("load", finish);
    };
  }, []);

  useEffect(() => {
    if (phase === "gone") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      id="site-preloader"
      aria-hidden="true"
      className={`fixed inset-0 z-[300] flex flex-col items-center justify-center gap-6 bg-[#F6F6F6] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "leaving" ? "pointer-events-none -translate-y-3 scale-[1.02] opacity-0" : "opacity-100"
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_45%_at_50%_45%,rgba(217,164,65,0.18),transparent_70%)]"
        aria-hidden="true"
      />

      <div className="relative grid h-28 w-28 place-items-center">
        <span className="absolute inset-0 rounded-full border border-[#DADADA]" aria-hidden="true" />
        <svg
          className="absolute inset-0 h-full w-full animate-spin"
          viewBox="0 0 100 100"
          style={{ animationDuration: "1.5s" }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="preloader-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F7E7B4" />
              <stop offset="45%" stopColor="#D9A441" />
              <stop offset="100%" stopColor="#A9791F" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="url(#preloader-gold)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="72 218"
          />
        </svg>

        <span className="relative grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-gold-gradient text-white shadow-[0_18px_36px_-14px_rgba(42,157,244,0.7)]">
          <span
            className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.5),transparent_45%)]"
            aria-hidden="true"
          />
          <svg
            viewBox="0 0 24 24"
            width="28"
            height="28"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="relative"
            aria-hidden="true"
          >
            <path d="M6 8.5a8.5 8.5 0 0 1 0 7" />
            <path d="M9.5 6.5a12 12 0 0 1 0 11" />
            <path d="M13 4.5a15.5 15.5 0 0 1 0 15" />
            <circle cx="18.5" cy="12" r="1.2" fill="currentColor" stroke="none" />
          </svg>
        </span>
      </div>

      <div className="relative text-center">
        <p className="font-display text-2xl font-bold tracking-[-0.05em] text-ink">
          Aurum <span className="gold-text-shimmer">Tap</span>
        </p>
        <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.32em] text-[#848484]">
          Custom NFC cards
        </p>
      </div>

      <div className="relative h-[3px] w-40 overflow-hidden rounded-full bg-[#E6E6E6]" aria-hidden="true">
        <span className="preloader-bar absolute inset-y-0 left-0 w-1/2 rounded-full bg-[linear-gradient(90deg,#F2CE7B,#D9A441,#FFF4D6,#D9A441)]" />
      </div>
    </div>
  );
}
