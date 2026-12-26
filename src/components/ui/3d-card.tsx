"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { ReactNode } from "react";

export function CardContainer({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const horizontal = useMotionValue(0);
  const vertical = useMotionValue(0);
  const rotateY = useSpring(horizontal, { stiffness: 230, damping: 24 });
  const rotateX = useSpring(vertical, { stiffness: 230, damping: 24 });

  return (
    <div className="creative-card-perspective" onPointerMove={event => {
      if (reduced || event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      horizontal.set(((event.clientX - box.left) / box.width - .5) * 13);
      vertical.set((.5 - (event.clientY - box.top) / box.height) * 10);
    }} onPointerLeave={() => { horizontal.set(0); vertical.set(0); }}>
      <motion.div className="creative-card-plane" style={reduced ? undefined : { rotateX, rotateY }}>
        {children}
      </motion.div>
    </div>
  );
}
