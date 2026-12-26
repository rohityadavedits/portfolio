"use client";

import type { ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { LinkPreview } from "@/components/ui/link-preview";
import { useRef } from "react";

type Item = { label: string; icon: ReactNode } & ({ href: string; onClick?: never; preview?: { platform?: "linkedin" | "instagram"; screenshot?: string } } | { onClick: () => void; href?: never; preview?: never });

function DockItem({ item, pointer }: { item: Item; pointer: MotionValue<number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const distance = useTransform(pointer, x => {
    const rect = ref.current?.getBoundingClientRect();
    return rect ? x - rect.x - rect.width / 2 : 160;
  });
  const lift = useSpring(useTransform(distance, [-140, 0, 140], [0, -11, 0]), { stiffness: 215, damping: 22 });
  const scale = useSpring(useTransform(distance, [-140, 0, 140], [1, 1.18, 1]), { stiffness: 215, damping: 22 });
  const external = item.href?.startsWith("https:");
  return (
    <motion.div ref={ref} className="creative-dock-item" style={reduced ? undefined : { y: lift, scale }}>
      {item.href && item.preview ? (
        <LinkPreview href={item.href} label={item.label} {...item.preview}>{item.icon}</LinkPreview>
      ) : item.href ? (
        <a href={item.href} aria-label={item.label} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>{item.icon}</a>
      ) : (
        <button type="button" onClick={item.onClick} aria-label={item.label}>{item.icon}</button>
      )}
      {!item.preview && <span aria-hidden="true" className="creative-dock-tooltip">{item.label}</span>}
    </motion.div>
  );
}

export function FloatingDock({ items }: { items: Item[] }) {
  const pointer = useMotionValue(-9999);
  return (
    <div className="creative-dock" role="group" aria-label="Contact and social links"
      onPointerMove={event => { if (event.pointerType === "mouse") pointer.set(event.clientX); }}
      onPointerLeave={() => pointer.set(-9999)}>
      {items.map(item => <DockItem key={item.href ?? item.label} item={item} pointer={pointer} />)}
    </div>
  );
}
