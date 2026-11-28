"use client";

import { useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

export function PinnedHero({ photo, search }: { photo: ReactNode; search: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const progress = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
  useMotionValueEvent(progress, "change", (value) => frame.current?.style.setProperty("--hero-progress", String(value)));
  useMotionValueEvent(fade, "change", (value) => heading.current?.style.setProperty("--hero-opacity", String(value)));

  return <section ref={section} className="hero-track">
    <div className="hero-inner isolate grid items-end bg-background">
      <div ref={frame} className="hero-frame absolute inset-0 -z-10 overflow-hidden bg-foreground">
        {photo}
        <div className="hero-photo-overlay absolute inset-0" />
      </div>
      <div className="public-container space-y-6 pb-12 pt-16">
        <div ref={heading} className="hero-heading max-w-3xl space-y-4 text-card">
          <p className="text-xs font-semibold uppercase">Keystone rentals</p>
          <h1 className="type-display text-balance">Find a home that feels like yours.</h1>
          <p>Find rentals across India and arrange a visit before you decide.</p>
        </div>
        {search}
      </div>
    </div>
  </section>;
}
