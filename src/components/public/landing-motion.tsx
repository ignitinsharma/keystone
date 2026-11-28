"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function RevealRail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const node = rail.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.revealed = "true";
      observer.disconnect();
    }, { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <ul ref={rail} aria-label="Featured homes" tabIndex={0} className="featured-rail flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">{children}</ul>;
}

const formatter = new Intl.NumberFormat("en-IN");

export function CountUp({ value }: { value: number }) {
  const counter = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = counter.current;
    if (!node) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    let request = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.6) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = reduced.matches ? 1 : Math.min((now - start) / 1200, 1);
        node.textContent = formatter.format(Math.round(value * (1 - (1 - t) ** 3)));
        if (t < 1) request = requestAnimationFrame(tick);
      };
      request = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(request); };
  }, [value]);
  return <><span className="sr-only">{formatter.format(value)}</span><span ref={counter} aria-hidden="true" className="tabular-nums">{formatter.format(value)}</span></>;
}
