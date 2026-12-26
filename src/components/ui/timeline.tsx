"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";

export function Timeline({ data }: { data: { title: string; content: ReactNode; key: string }[] }) {
  const container = useRef<HTMLOListElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: container, offset: ["start 75%", "end 50%"] });

  return (
    <div className="studio-timeline">
      <motion.span aria-hidden="true" className="timeline-progress"
        style={{ scaleY: reducedMotion ? 1 : scrollYProgress }} />
      <ol ref={container} className="detail-list">
      {data.map(item => (
        <li key={item.key}>
          <p className="eyebrow">{item.title}</p>
          {item.content}
        </li>
      ))}
      </ol>
    </div>
  );
}
