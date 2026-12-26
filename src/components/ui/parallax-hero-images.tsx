"use client";

import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const spring = { damping: 25, stiffness: 120 };

// The Aceternity pointer springs applied to a single full-bleed frame.
export function ParallaxHeroImages({ src }: { src: string }) {
  const reduceMotion = useReducedMotion();
  const offsetX = useMotionValue(0);
  const offsetY = useMotionValue(0);
  const x = useSpring(offsetX, spring);
  const y = useSpring(offsetY, spring);

  return (
    <div className="absolute inset-0" onPointerMove={event => {
      if (reduceMotion || event.pointerType !== "mouse") return;
      const bounds = event.currentTarget.getBoundingClientRect();
      offsetX.set(((event.clientX - bounds.left) / bounds.width - .5) * 24);
      offsetY.set(((event.clientY - bounds.top) / bounds.height - .5) * 18);
    }} onPointerLeave={() => {
      offsetX.set(0);
      offsetY.set(0);
    }}>
      <motion.div className="hero-parallax-frame absolute inset-0" style={reduceMotion ? undefined : { x, y }}>
        <Image src={src} alt="" fill unoptimized preload className="hero-image" />
      </motion.div>
    </div>
  );
}
