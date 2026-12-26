"use client";

import { motion, useReducedMotion } from "motion/react";

/** Aceternity's two conic light beams, sized to the hero instead of a full-height section. */
export function Lamp() {
  const reduced = useReducedMotion();

  return (
    <motion.div className="hero-lamp" aria-hidden="true"
      initial={reduced ? false : { opacity: .35, scaleX: .58 }}
      animate={{ opacity: 1, scaleX: 1 }}
      transition={reduced ? { duration: 0 } : { duration: 1.1, ease: [.22, 1, .36, 1] }}>
      <span className="hero-lamp-beam hero-lamp-beam-left" />
      <span className="hero-lamp-beam hero-lamp-beam-right" />
      <span className="hero-lamp-line" />
    </motion.div>
  );
}
