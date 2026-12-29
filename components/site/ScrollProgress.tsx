"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/** Thin brand-blue bar at the top edge that fills as the page scrolls. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const reduce = useReducedMotion();

  if (reduce) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px] origin-left bg-[#2A9DF4]"
    />
  );
}
