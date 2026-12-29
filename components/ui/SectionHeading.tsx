import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

/**
 * Editorial section heading used across the storefront:
 * `[ 01 ]  EYEBROW` label, oversized tight headline and optional lead copy.
 */
export function SectionHeading({
  number,
  eyebrow,
  title,
  description,
  align = "center",
  className = "",
}: {
  number?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  const isCenter = align === "center";
  return (
    <div className={`${isCenter ? "mx-auto max-w-3xl text-center" : "max-w-xl"} ${className}`}>
      <Reveal y={16}>
        <div className={`flex items-center gap-3 ${isCenter ? "justify-center" : ""}`}>
          {number ? (
            <span className="font-mono text-xs font-medium tracking-[0.06em] text-[#848484]">[ {number} ]</span>
          ) : null}
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#848484]">{eyebrow}</span>
        </div>
      </Reveal>
      <Reveal y={34} delay={0.06}>
        <h2 className="mt-5 text-balance font-display text-[2.1rem] font-bold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl lg:text-[3.6rem]">
          {title}
        </h2>
      </Reveal>
      <Reveal y={12} delay={0.1}>
        <span
          aria-hidden="true"
          className={`gold-line mt-6 w-16 ${isCenter ? "mx-auto" : ""}`}
        />
      </Reveal>
      {description ? (
        <Reveal y={22} delay={0.12}>
          <p
            className={`mt-5 text-pretty text-base leading-relaxed text-ink/60 sm:text-lg ${
              isCenter ? "mx-auto max-w-2xl" : ""
            }`}
          >
            {description}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
