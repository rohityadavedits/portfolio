"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { DialogContent } from "@/components/ui/dialog";

/** The Aceternity modal's perspective entrance inside the existing focus-trapped dialog. */
export function AnimatedModal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();

  return (
    <DialogContent className="project-modal overflow-y-auto">
      <motion.div className="grid min-w-0 gap-4"
        initial={reduced ? false : { opacity: .4, y: 16, scale: .965, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 290, damping: 26 }}>
        {children}
      </motion.div>
    </DialogContent>
  );
}
