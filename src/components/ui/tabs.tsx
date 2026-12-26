"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

export function Tabs({ labels, selected, onSelect }: {
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const id = useId();
  const reduced = useReducedMotion();
  return (
    <div className="project-filters creative-tabs" role="group" aria-label="Filter projects">
      {labels.map((label, index) => (
        <button key={label} type="button" aria-pressed={index === selected} onClick={() => onSelect(index)}>
          {index === selected && <motion.span layoutId={reduced ? undefined : id} className="creative-tab-indicator"
            transition={{ type: "spring", stiffness: 470, damping: 35 }} />}
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
