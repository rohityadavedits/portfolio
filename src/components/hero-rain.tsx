"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

const RaindropShader = dynamic(
  () => import("@/components/ui/raindrop-shader").then((module) => module.RaindropShader),
  { ssr: false },
);

const motionQuery = "(prefers-reduced-motion: no-preference)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function canAnimate() {
  return Boolean(Reflect.get(navigator, "gpu")) && window.matchMedia(motionQuery).matches;
}

export function HeroRain({ src }: { src: string }) {
  const enabled = useSyncExternalStore(subscribe, canAnimate, () => false);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-reduce:hidden">
      <RaindropShader
        className="h-full w-full"
        src={src}
        poster={src}
        density={0.58}
        dropSize={1.15}
        fallSpeed={0.7}
        refraction={1.5}
        frostBlur={4}
        frostHaze={0}
        tintAmount={0}
        trailLength={0.55}
      />
    </div>
  );
}
