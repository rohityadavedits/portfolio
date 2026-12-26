"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import { Clapperboard, Layers3, WandSparkles } from "lucide-react";

const icons = [Clapperboard, WandSparkles, Layers3];

export function SpecialtyCard({ title, description, index }: {
  title: string;
  description: string;
  index: number;
}) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(10rem circle at ${x}px ${y}px, var(--specialty-glow), transparent)`;
  const color = index % icons.length;
  const Icon = icons[color];

  return (
    <motion.article className="info-card specialty-card" data-color={color}
      initial={reduced ? false : { opacity: .72, y: 13 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: .35 }}
      transition={reduced ? { duration: 0 } : { duration: .38, delay: color * .065 }}
      onPointerMove={event => {
        if (reduced || event.pointerType !== "mouse") return;
        const bounds = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - bounds.left);
        y.set(event.clientY - bounds.top);
      }}>
      <motion.span className="specialty-spotlight" aria-hidden="true" style={{ background: spotlight }} />
      <span className="specialty-beam" aria-hidden="true" />
      <div className="specialty-content">
        <span className="specialty-icon"><Icon size={25} aria-hidden="true" /></span>
        <h3 className="mt-5 text-lg font-semibold">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
    </motion.article>
  );
}
