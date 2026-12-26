"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";
import { Clapperboard, Globe, Mail, Phone, ScanLine } from "lucide-react";
import { IconBrandInstagram, IconBrandLinkedin } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { FloatingDock } from "@/components/ui/floating-dock";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { PixelatedCanvas } from "@/components/ui/pixelated-canvas";
import { useOpenContact } from "@/components/contact-dialog";
import portfolioImages from "@/lib/portfolio-images.json";
import type { PortfolioContent } from "@/lib/db/portfolio-models";

export function HeroEntrance({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div className="hero-copy" initial={reduced ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }} transition={reduced ? { duration: 0 } : { duration: .65, ease: [.16, 1, .3, 1] }}>
      {children}
    </motion.div>
  );
}

export function ToolkitCloud({ items }: { items: PortfolioContent["toolkit"]["items"] }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spot = useMotionTemplate`radial-gradient(235px circle at ${x}px ${y}px, #d3a7ff2b, transparent 100%)`;
  const reduced = useReducedMotion();
  return (
    <div className="toolkit-cloud" onPointerMove={event => {
      if (reduced || event.pointerType !== "mouse") return;
      const box = event.currentTarget.getBoundingClientRect();
      x.set(event.clientX - box.left);
      y.set(event.clientY - box.top);
    }}>
      {!reduced && <motion.span className="toolkit-spotlight" style={{ background: spot }} aria-hidden="true" />}
      {items.map(({ name, category, icon }, i) => (
        <motion.div key={name} className="toolkit-tile" initial={reduced ? false : { opacity: .55, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .35 }}
          transition={reduced ? { duration: 0 } : { delay: Math.min(i, 5) * .055, duration: .35 }}>
          {icon ? <Image src={icon.url} width={52} height={52} alt="" unoptimized />
            : <Clapperboard size={42} aria-hidden="true" />}
          <h3>{name}</h3>
          <p>{category}</p>
        </motion.div>
      ))}
    </div>
  );
}

export function PortraitEffect({ src, alt }: { src: string; alt: string }) {
  const [pixel, setPixel] = useState(true);
  const reduced = useReducedMotion();
  return (
    <div className="portrait portrait-interactive">
      <Image src={src} alt={alt} fill unoptimized className="portrait-photo" />
      {pixel && <div className="portrait-pixel" aria-hidden="true">
        <PixelatedCanvas src={src} width={420} height={485} cellSize={5} dotScale={.88} objectFit="contain"
          distortionRadius={115} distortionStrength={14} jitterStrength={.8} dropoutStrength={0}
          maxFps={30} interactive={!reduced} tintColor="#bdacfe" tintStrength={.15} backgroundColor="#1a1722" />
      </div>}
      <Button type="button" variant="outline" size="sm" aria-pressed={pixel} aria-label="Pixel mode" className="portrait-mode"
        onClick={() => setPixel(!pixel)}>
        <ScanLine aria-hidden="true" /> {pixel ? "Show portrait" : "Pixel mode"}
      </Button>
    </div>
  );
}

export function ContactLinks({ contact }: { contact: PortfolioContent["contact"] }) {
  const open = useOpenContact();
  const dock = [
    ...(contact.email ? [{ label: "Email Rohit", onClick: open, icon: <Mail aria-hidden="true" /> }] : []),
    ...(contact.phone ? [{ label: "Call Rohit", href: `tel:${contact.phone.replace(/[^+0-9]/g, "")}`, icon: <Phone aria-hidden="true" /> }] : []),
    ...contact.socialLinks.map(({ label, url, preview }) => {
      const profile = new URL(url);
      const platform = /(^|\.)instagram\.com$/.test(profile.hostname) ? "instagram" as const
        : /(^|\.)linkedin\.com$/.test(profile.hostname) ? "linkedin" as const : undefined;
      const Icon = platform === "instagram" ? IconBrandInstagram : platform === "linkedin" ? IconBrandLinkedin : Globe;
      const isRohitInstagram = platform === "instagram" &&
        profile.pathname.replace(/\/$/, "").toLowerCase() === "/_rohittt_49";
      const screenshot = preview?.url ?? (isRohitInstagram ? portfolioImages["instagram-profile-preview.jpg"].url : undefined);
      return {
        label, href: url, icon: <Icon aria-hidden="true" />,
        preview: platform || screenshot ? { platform, screenshot } : undefined,
      };
    }),
  ];

  return (
    <div className="creative-contact-actions">
      {contact.email && <MagneticButton strength={.4} maxDistance={10}>
        <Button type="button" className="hero-button rounded-full" onClick={open}>Email me <Mail aria-hidden="true" /></Button>
      </MagneticButton>}
      {dock.length > 0 && <FloatingDock items={dock} />}
    </div>
  );
}
