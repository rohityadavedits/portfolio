"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";

// Aceternity's clipped-image comparison with a native keyboard and touch slider.
export function Compare({ before, after }: {
  before: { url: string; alt: string };
  after: { url: string; alt: string };
}) {
  const [position, setPosition] = useState(50);
  return (
    <div className="frame-compare">
      <Image src={after.url} alt={after.alt || "Finished frame"} fill unoptimized />
      <Image src={before.url} alt={before.alt || "Source frame"} fill unoptimized
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} />
      <span className="compare-label left-3">Before</span>
      <span className="compare-label right-3">After</span>
      <span className="compare-divider" style={{ left: `${position}%` }} aria-hidden="true">
        <ChevronsLeftRight size={15} />
      </span>
      <input type="range" min={0} max={100} value={position}
        aria-label="Before and after comparison" aria-valuetext={`${position}% source frame`}
        onChange={event => setPosition(event.currentTarget.valueAsNumber)} />
    </div>
  );
}
