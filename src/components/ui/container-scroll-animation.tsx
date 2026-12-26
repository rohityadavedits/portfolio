"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

// Aceternity's scroll-linked perspective, adapted for the portfolio hero.
export function ContainerScroll({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: scene, offset: ["start 75%", "end start"] });
  const rotateX = useTransform(scrollYProgress, [0, .55, 1], [17, 0, -6]);
  const scale = useTransform(scrollYProgress, [0, .55, 1], [.91, 1, .96]);
  const y = useTransform(scrollYProgress, [0, 1], [18, -22]);

  return (
    <div ref={scene} className="creative-scene">
      <motion.div className="creative-screen" style={reduced ? undefined : { rotateX, scale, y }}>
        {children}
      </motion.div>
    </div>
  );
}
