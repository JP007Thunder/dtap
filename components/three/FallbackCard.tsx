"use client";

import type { CSSProperties } from "react";
import { useSiteSettings } from "@/components/site/SiteSettingsProvider";
import { getFinish, type FinishId } from "@/lib/pricing";

/**
 * Styled CSS card used when WebGL is unavailable, on very low-end devices,
 * when prefers-reduced-motion is on, or if the 3D scene throws. It mirrors the
 * same finishes and custom print data as the 3D card so the experience stays
 * complete everywhere.
 */

interface Theme {
  background: string;
  text: string;
  sub: string;
  accent: string;
  border: string;
  overlay?: string;
  metal?: boolean;
  bamboo?: boolean;
}

const FRONT_THEME: Record<FinishId, Theme> = {
  matte: {
    background:
      "radial-gradient(120% 130% at 86% 6%, rgba(42,157,244,0.16) 0%, rgba(42,157,244,0.04) 34%, transparent 62%), linear-gradient(140deg, #ffffff 0%, #f6f6f6 46%, #eeeeee 100%)",
    text: "#111111",
    sub: "rgba(17,17,17,0.62)",
    accent: "#2A9DF4",
    border: "rgba(17,17,17,0.12)",
  },
  metal: {
    background:
      "linear-gradient(118deg, #ece9e1 0%, #b9b6ae 26%, #f0ede5 48%, #9c9992 70%, #cac7bf 100%)",
    text: "#15171B",
    sub: "rgba(21,23,27,0.64)",
    accent: "#8A6A32",
    border: "rgba(20,22,26,0.22)",
    overlay: "repeating-linear-gradient(0deg, rgba(255,255,255,0.22) 0 1px, rgba(0,0,0,0.05) 1px 2px, transparent 2px 4px)",
    metal: true,
  },
  bamboo: {
    background:
      "linear-gradient(135deg, #dbaf76 0%, #c28d52 36%, #d09e63 62%, #9a6736 100%)",
    text: "#2A190C",
    sub: "rgba(42,25,12,0.7)",
    accent: "#5C3A1E",
    border: "rgba(42,25,12,0.22)",
    overlay: "repeating-linear-gradient(91deg, rgba(58,33,12,0.15) 0 2px, transparent 2px 9px)",
    bamboo: true,
  },
};

const BACK_THEME: Record<FinishId, Theme> = {
  matte: {
    background:
      "radial-gradient(110% 120% at 78% 16%, rgba(42,157,244,0.18) 0%, rgba(42,157,244,0.05) 36%, transparent 64%), linear-gradient(140deg, #ffffff 0%, #f6f6f6 55%, #eeeeee 100%)",
    text: "#111111",
    sub: "rgba(17,17,17,0.62)",
    accent: "#2A9DF4",
    border: "rgba(17,17,17,0.12)",
  },
  metal: {
    background: "linear-gradient(118deg, #3d3f44 0%, #1b1c1f 48%, #282a2e 100%)",
    text: "#F4F0E7",
    sub: "rgba(244,240,231,0.62)",
    accent: "#E9C784",
    border: "rgba(255,255,255,0.18)",
    overlay: "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0 1px, transparent 1px 4px)",
    metal: true,
  },
  bamboo: {
    background: "linear-gradient(135deg, #7d512c 0%, #5c381d 52%, #3d2413 100%)",
    text: "#F8ECDD",
    sub: "rgba(248,236,221,0.68)",
    accent: "#F0D192",
    border: "rgba(255,255,255,0.18)",
    overlay: "repeating-linear-gradient(91deg, rgba(20,10,4,0.22) 0 2px, transparent 2px 9px)",
    bamboo: true,
  },
};

function Waves({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="14" cy="32" r="5" fill={color} />
      <path d="M22 20c7 7 7 17 0 24" stroke={color} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M32 13c12 11 12 27 0 38" stroke={color} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M42 7c17 14 17 36 0 50" stroke={color} strokeWidth="5.5" strokeLinecap="round" />
    </svg>
  );
}

export interface FallbackCardProps {
  finish: FinishId;
  name: string;
  title: string;
  logoUrl?: string | null;
  side?: "front" | "back";
  className?: string;
}

export function FallbackCard({
  finish,
  name,
  title,
  logoUrl = null,
  side = "front",
  className = "",
}: FallbackCardProps) {
  const { name: brandName } = useSiteSettings();
  const theme = side === "front" ? FRONT_THEME[finish] : BACK_THEME[finish];
  const finishName = getFinish(finish).name;
  const displayName = (name || "Your Name").trim();
  const displayTitle = (title || "Your Title").trim();

  const outerStyle: CSSProperties = {
    aspectRatio: "3.4 / 2.145",
    background: theme.background,
    color: theme.text,
    borderColor: theme.border,
    containerType: "inline-size",
  };

  return (
    <div
      role="img"
      aria-label={`${finishName} NFC card preview — ${displayName}, ${displayTitle}${side === "back" ? " (back side)" : ""}`}
      className={`relative isolate overflow-hidden rounded-[1.4cqw] border shadow-card ${className}`}
      style={outerStyle}
    >
      {/* Material overlays: brushed metal lines / bamboo grain */}
      {theme.overlay ? (
        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: theme.overlay, opacity: theme.metal ? 0.55 : 0.5 }}
          aria-hidden="true"
        />
      ) : null}

      {/* Soft top sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(118deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 32%, rgba(17,17,17,0.05) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Top row: brand + logo/emblem */}
      <div className="absolute inset-x-[6.5%] top-[9%] flex items-start justify-between gap-3">
        <div className="flex items-center gap-[1.6cqw]">
          <span
            className="grid aspect-square w-[4.4cqw] place-items-center rounded-[1.1cqw]"
            style={{ background: finish === "matte" ? "#2A9DF4" : theme.accent, color: finish === "matte" ? "#FFFFFF" : "#F5F5F5" }}
            aria-hidden="true"
          >
            <Waves color="currentColor" className="w-[78%] -translate-x-[6%]" />
          </span>
          <span
            className="font-display font-extrabold uppercase leading-none"
            style={{ letterSpacing: "0.16em", fontSize: "clamp(9px, 2.1cqw, 17px)" }}
          >
            {brandName}
          </span>
        </div>

        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoUrl}
            alt=""
            className="max-h-[16cqw] w-auto max-w-[25cqw] rounded-[1.2cqw] object-contain"
          />
        ) : (
          <span
            className="grid aspect-square w-[10cqw] shrink-0 place-items-center rounded-full border"
            style={{ borderColor: theme.border, color: theme.accent }}
            aria-hidden="true"
          >
            <Waves color="currentColor" className="w-[62%]" />
          </span>
        )}
      </div>

      {side === "front" ? (
        <>
          {/* 3D-ish gold chip */}
          <div
            className="absolute left-[10%] top-[30%] w-[15.5cqw] overflow-hidden rounded-[1.8cqw] border border-[#8d6c2e]/60 shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
            style={{
              aspectRatio: "1.28",
              background: "linear-gradient(135deg, #f4dda0 0%, #c79f4c 45%, #8e6a28 100%)",
            }}
            aria-hidden="true"
          >
            <span className="absolute inset-y-[18%] left-1/2 w-[2.5%] -translate-x-1/2 bg-[#6B4E1D]/60" />
            <span className="absolute inset-x-[18%] top-[34%] h-[6%] bg-[#6B4E1D]/50" />
            <span className="absolute inset-x-[18%] bottom-[34%] h-[6%] bg-[#6B4E1D]/50" />
          </div>

          {/* NFC pulse rings near the chip */}
          <span
            className="absolute left-[5%] top-[30%] aspect-square w-[21cqw] rounded-full border opacity-30"
            style={{ borderColor: theme.accent }}
            aria-hidden="true"
          />
          <span
            className="absolute left-[1.5%] top-[24%] aspect-square w-[28cqw] rounded-full border opacity-15"
            style={{ borderColor: theme.accent }}
            aria-hidden="true"
          />

          {/* Name & title */}
          <div className="absolute inset-x-[6.5%] bottom-[11%]">
            <span className="block h-[0.55cqw] w-[6.5cqw] rounded-full" style={{ background: theme.accent }} aria-hidden="true" />
            <p
              className="mt-[1.8cqw] truncate font-display font-extrabold leading-[1.08] tracking-[-0.03em]"
              style={{ fontSize: "clamp(18px, 7.4cqw, 42px)", color: theme.text }}
            >
              {displayName}
            </p>
            <p
              className="mt-[0.8cqw] truncate font-medium leading-snug"
              style={{ fontSize: "clamp(9px, 2.9cqw, 16px)", color: theme.sub }}
            >
              {displayTitle}
            </p>
          </div>

          <Waves
            color={theme.accent}
            className="absolute bottom-[20%] right-[6.5%] w-[6.5cqw] opacity-90"
          />
        </>
      ) : (
        <>
          <div className="absolute inset-x-[6.5%] top-[36%]">
            <p
              className="font-display font-extrabold leading-[1.08] tracking-[-0.03em]"
              style={{ fontSize: "clamp(20px, 7.4cqw, 42px)", color: theme.accent }}
            >
              Tap.
            </p>
            <p
              className="font-display font-extrabold leading-[1.08] tracking-[-0.03em]"
              style={{ fontSize: "clamp(20px, 7.4cqw, 42px)", color: theme.text }}
            >
              Connect.
            </p>
            <p
              className="font-display font-extrabold leading-[1.08] tracking-[-0.03em]"
              style={{ fontSize: "clamp(20px, 7.4cqw, 42px)", color: theme.accent }}
            >
              Grow.
            </p>
          </div>

          <Waves color={theme.accent} className="absolute right-[12%] top-[43%] w-[17cqw] opacity-95" />

          <div
            className="absolute inset-x-[6.5%] bottom-[13%] border-t pt-[2.4cqw]"
            style={{ borderColor: theme.border }}
          >
            <p
              className="font-display font-semibold leading-tight"
              style={{ fontSize: "clamp(10px, 2.9cqw, 16px)", color: theme.text }}
            >
              Hold your phone near the card.
            </p>
            <p
              className="mt-[0.5cqw] leading-tight"
              style={{ fontSize: "clamp(8px, 2.2cqw, 13px)", color: theme.sub }}
            >
              No app needed. Updates are free for life.
            </p>
          </div>
        </>
      )}
    </div>
  );
}
