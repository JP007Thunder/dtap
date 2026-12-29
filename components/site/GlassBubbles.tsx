"use client";

import { useEffect, useId, useRef } from "react";

const RING_TEXT = "TAP ONCE ✦ SHARE EVERYTHING ✦ NFC CARDS ✦ AURUM TAP ✦ ";

/**
 * Liquid glass bubbles drawn as SVG (inspired by the "Marquee Glass Bubble"
 * CodePen): three morphing blobs with iridescent glass rims, inner sheen,
 * gold reflections, curved marquee text running around the main bubble and a
 * soft pointer parallax. Pure decoration, hidden from assistive tech.
 */
export function GlassBubbles({
  className = "",
  tone = "dark",
  withText = true,
}: {
  className?: string;
  tone?: "light" | "dark";
  withText?: boolean;
}) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const mainRef = useRef<SVGGElement>(null);
  const secondaryRef = useRef<SVGGElement>(null);
  const dropRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth - 0.5) * 34;
      targetY = (event.clientY / window.innerHeight - 0.5) * 24;
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    const render = () => {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;
      if (mainRef.current) mainRef.current.style.transform = `translate(${currentX}px, ${currentY}px)`;
      if (secondaryRef.current)
        secondaryRef.current.style.transform = `translate(${currentX * 1.5}px, ${currentY * 1.5}px)`;
      if (dropRef.current) dropRef.current.style.transform = `translate(${currentX * 2}px, ${currentY * 2}px)`;
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const textClass = tone === "dark" ? "fill-white/55" : "fill-[#111111]/35";
  const blobFill = tone === "dark" ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.55)";

  return (
    <svg
      viewBox="0 0 600 600"
      preserveAspectRatio="xMidYMid meet"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-stroke`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="20%" stopColor="#F7DE9B" stopOpacity="0.85" />
          <stop offset="42%" stopColor="#D7F2FF" stopOpacity="0.5" />
          <stop offset="60%" stopColor="#FFE3F3" stopOpacity="0.42" />
          <stop offset="80%" stopColor="#F7DE9B" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={`${uid}-fill`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={tone === "dark" ? "0.22" : "0.6"} />
          <stop offset="48%" stopColor="#D7F2FF" stopOpacity={tone === "dark" ? "0.08" : "0.28"} />
          <stop offset="100%" stopColor="#F7DE9B" stopOpacity={tone === "dark" ? "0.14" : "0.34"} />
        </linearGradient>
        <radialGradient id={`${uid}-spec`} cx="32%" cy="22%" r="46%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-gold`} cx="74%" cy="80%" r="58%">
          <stop offset="0%" stopColor="#F2CE7B" stopOpacity="0.42" />
          <stop offset="60%" stopColor="#D9A441" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#D9A441" stopOpacity="0" />
        </radialGradient>
        <filter id={`${uid}-glow`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <path id={`${uid}-main-path`} d="M 286 74 C 402 48 528 124 548 254 C 566 372 486 508 362 534 C 252 558 128 496 86 378 C 44 260 118 118 232 86 C 250 81 268 77 286 74 Z">
          <animate
            attributeName="d"
            dur="13s"
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes="0;0.33;0.66;1"
            keySplines=".42 0 .58 1;.42 0 .58 1;.42 0 .58 1"
            values="M 286 74 C 402 48 528 124 548 254 C 566 372 486 508 362 534 C 252 558 128 496 86 378 C 44 260 118 118 232 86 C 250 81 268 77 286 74 Z;M 318 66 C 444 82 560 168 552 292 C 544 420 454 548 318 542 C 196 536 76 452 62 320 C 48 192 142 78 258 66 C 278 64 298 64 318 66 Z;M 274 86 C 388 38 512 106 542 232 C 570 350 508 498 386 534 C 272 568 152 514 98 398 C 44 282 100 132 212 94 C 232 87 254 89 274 86 Z;M 286 74 C 402 48 528 124 548 254 C 566 372 486 508 362 534 C 252 558 128 496 86 378 C 44 260 118 118 232 86 C 250 81 268 77 286 74 Z"
          />
        </path>
        <path id={`${uid}-sec-path`} d="M 136 360 C 202 332 300 356 326 426 C 350 492 292 576 216 574 C 142 572 70 512 74 440 C 77 396 102 372 136 360 Z">
          <animate
            attributeName="d"
            dur="10s"
            begin="-2s"
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes="0;0.5;1"
            keySplines=".42 0 .58 1;.42 0 .58 1"
            values="M 136 360 C 202 332 300 356 326 426 C 350 492 292 576 216 574 C 142 572 70 512 74 440 C 77 396 102 372 136 360 Z;M 150 372 C 210 350 296 372 318 438 C 338 500 288 564 220 566 C 150 568 84 516 88 448 C 91 404 112 386 150 372 Z;M 136 360 C 202 332 300 356 326 426 C 350 492 292 576 216 574 C 142 572 70 512 74 440 C 77 396 102 372 136 360 Z"
          />
        </path>
        <path id={`${uid}-drop-path`} d="M 452 448 C 492 430 540 448 552 486 C 564 524 534 562 492 560 C 450 558 414 526 416 488 C 418 466 430 456 452 448 Z">
          <animate
            attributeName="d"
            dur="8s"
            begin="-4s"
            repeatCount="indefinite"
            calcMode="spline"
            keyTimes="0;0.5;1"
            keySplines=".42 0 .58 1;.42 0 .58 1"
            values="M 452 448 C 492 430 540 448 552 486 C 564 524 534 562 492 560 C 450 558 414 526 416 488 C 418 466 430 456 452 448 Z;M 458 440 C 500 426 548 446 558 486 C 568 526 536 566 492 564 C 448 562 410 528 412 488 C 414 464 428 448 458 440 Z;M 452 448 C 492 430 540 448 552 486 C 564 524 534 562 492 560 C 450 558 414 526 416 488 C 418 466 430 456 452 448 Z"
          />
        </path>

        <clipPath id={`${uid}-main-clip`}>
          <use href={`#${uid}-main-path`} />
        </clipPath>
        <clipPath id={`${uid}-sec-clip`}>
          <use href={`#${uid}-sec-path`} />
        </clipPath>
        <clipPath id={`${uid}-drop-clip`}>
          <use href={`#${uid}-drop-path`} />
        </clipPath>
      </defs>

      {/* Main bubble + curved text marquee */}
      <g ref={mainRef}>
        <g clipPath={`url(#${uid}-main-clip)`}>
          <rect width="600" height="600" fill={blobFill} />
          <rect width="600" height="600" fill={`url(#${uid}-spec)`} />
          <rect width="600" height="600" fill={`url(#${uid}-gold)`} />
        </g>

        {withText ? (
          <g className="pointer-events-none">
            <text
              className={`font-sans font-semibold uppercase ${textClass}`}
              style={{ fontSize: 13, letterSpacing: 5 }}
              dy="-16"
            >
              <textPath href={`#${uid}-main-path`} startOffset="0%">
                {RING_TEXT}
                {RING_TEXT}
                <animate attributeName="startOffset" from="0%" to="100%" dur="26s" repeatCount="indefinite" />
              </textPath>
            </text>
            <text
              className={`font-sans font-semibold uppercase ${textClass}`}
              style={{ fontSize: 13, letterSpacing: 5 }}
              dy="-16"
            >
              <textPath href={`#${uid}-main-path`} startOffset="-100%">
                {RING_TEXT}
                {RING_TEXT}
                <animate attributeName="startOffset" from="-100%" to="0%" dur="26s" repeatCount="indefinite" />
              </textPath>
            </text>
          </g>
        ) : null}

        <use
          href={`#${uid}-main-path`}
          fill="none"
          stroke={`url(#${uid}-stroke)`}
          strokeWidth="3.2"
          filter={`url(#${uid}-glow)`}
        />
      </g>

      {/* Secondary bubble */}
      <g ref={secondaryRef}>
        <g clipPath={`url(#${uid}-sec-clip)`} opacity="0.9">
          <rect width="600" height="600" fill={blobFill} />
          <rect width="600" height="600" fill={`url(#${uid}-spec)`} />
          <rect width="600" height="600" fill={`url(#${uid}-gold)`} />
        </g>
        <use
          href={`#${uid}-sec-path`}
          fill="none"
          stroke={`url(#${uid}-stroke)`}
          strokeWidth="2.6"
          filter={`url(#${uid}-glow)`}
        />
      </g>

      {/* Small drop bubble */}
      <g ref={dropRef}>
        <g clipPath={`url(#${uid}-drop-clip)`} opacity="0.9">
          <rect width="600" height="600" fill={blobFill} />
          <rect width="600" height="600" fill={`url(#${uid}-spec)`} />
        </g>
        <use
          href={`#${uid}-drop-path`}
          fill="none"
          stroke={`url(#${uid}-stroke)`}
          strokeWidth="2.2"
          filter={`url(#${uid}-glow)`}
        />
      </g>
    </svg>
  );
}
