"use client";

import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { useRef, type ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Scroll-in styles:
 *  - blur        fade + lift + un-blur (default)
 *  - up          fade + lift
 *  - pop         scale up from 86% with a soft bounce
 *  - slide-left  slide in from the left
 *  - slide-right slide in from the right
 */
export type RevealVariant = "blur" | "up" | "pop" | "slide-left" | "slide-right";

function hiddenState(variant: RevealVariant, y: number) {
  switch (variant) {
    case "pop":
      return { opacity: 0, scale: 0.86, y: y * 0.35 };
    case "slide-left":
      return { opacity: 0, x: y * 2.4 };
    case "slide-right":
      return { opacity: 0, x: -y * 2.4 };
    case "up":
      return { opacity: 0, y };
    default:
      return { opacity: 0, y, filter: "blur(10px)" };
  }
}

function shownState(variant: RevealVariant) {
  switch (variant) {
    case "pop":
      return { opacity: 1, scale: 1, y: 0 };
    case "slide-left":
    case "slide-right":
      return { opacity: 1, x: 0 };
    case "up":
      return { opacity: 1, y: 0 };
    default:
      return { opacity: 1, y: 0, filter: "blur(0px)" };
  }
}

/** Animate content into view on scroll. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 36,
  variant = "blur",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  variant?: RevealVariant;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={hiddenState(variant, y)}
      whileInView={shownState(variant)}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: variant === "pop" ? 0.75 : 0.85,
        delay,
        ease: EASE,
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked parallax drift. Moves the child on the Y (default) or X axis as
 * the element travels through the viewport. Disabled for reduced motion.
 */
export function Parallax({
  children,
  className,
  speed = 32,
  axis = "y",
}: {
  children: ReactNode;
  className?: string;
  /** Pixels of total travel across the viewport pass. */
  speed?: number;
  axis?: "x" | "y";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const offset = useTransform(scrollYProgress, [0, 1], [speed, -speed]);

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div ref={ref} className={className} style={axis === "x" ? { x: offset } : { y: offset }}>
      {children}
    </motion.div>
  );
}

export const staggerContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

export { EASE as revealEase };
