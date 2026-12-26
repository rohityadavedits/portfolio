"use client";

import { HoverCard } from "radix-ui";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";

export function LinkPreview({ href, label, screenshot, platform, children }: {
  href: string;
  label: string;
  screenshot?: string;
  platform?: "linkedin" | "instagram";
  children: ReactNode;
}) {
  const reduced = useReducedMotion();
  const pointer = useMotionValue(0);
  const x = useSpring(pointer, { stiffness: 175, damping: 20 });
  const [failed, setFailed] = useState<string>();
  const showScreenshot = screenshot && screenshot !== failed;
  const site = new URL(href).hostname.replace(/^www\./, "");

  return (
    <HoverCard.Root openDelay={130} closeDelay={100}>
      <HoverCard.Trigger asChild>
        <a href={href} aria-label={label} title={label} target="_blank" rel="noreferrer"
          onPointerMove={event => {
            if (reduced || event.pointerType !== "mouse") return;
            const rect = event.currentTarget.getBoundingClientRect();
            pointer.set((event.clientX - rect.left - rect.width / 2) * .3);
          }}
          onPointerLeave={() => pointer.set(0)}>
          {children}
        </a>
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content className="social-preview-position" side="top" sideOffset={14} collisionPadding={14}>
          <motion.div className="social-preview" data-platform={platform} aria-hidden="true"
            initial={reduced ? false : { opacity: .35, scale: .85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 290, damping: 24 }}
            style={reduced ? undefined : { x }}>
            {showScreenshot && (
              <div className="social-preview-screenshot">
                <Image src={screenshot} alt="" fill unoptimized sizes="(max-width: 450px) 90vw, 400px"
                  onError={() => setFailed(screenshot)} />
              </div>
            )}
            <span className="social-preview-icon">{children}</span>
            <span className="min-w-0">
              <strong>{label}</strong>
              <span className="social-preview-site">{showScreenshot ? site : "Profile preview unavailable"}</span>
            </span>
            <ArrowUpRight className="social-preview-arrow" size={15} />
          </motion.div>
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}
