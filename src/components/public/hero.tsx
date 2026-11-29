"use client";

import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";

const HeroScroll = lazy(() => import("./hero-scroll"));

export function PinnedHero({ photo, search }: { photo: ReactNode; search: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => { if (!query.matches) setAnimate(true); };
    if (window.scrollY > 0) start();
    window.addEventListener("scroll", start, { passive: true });
    return () => window.removeEventListener("scroll", start);
  }, []);

  return <section ref={section} className="hero-track">
    {animate && <Suspense fallback={null}><HeroScroll section={section} frame={frame} heading={heading} /></Suspense>}
    <div className="hero-inner isolate grid items-end bg-background">
      <div ref={frame} className="hero-frame absolute inset-0 -z-10 overflow-hidden rounded-lg bg-foreground">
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
