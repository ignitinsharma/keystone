"use client";

import type Lenis from "lenis";
import { useEffect } from "react";

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;

    let active = true;
    let version = 0;
    async function sync() {
      const request = ++version;
      lenis?.destroy();
      lenis = undefined;
      if (preference.matches) return;
      const { default: Scroll } = await import("lenis");
      if (active && request === version) lenis = new Scroll({ autoRaf: true });
    }

    const start = () => { void sync().catch(() => { /* Native scrolling is still available. */ }); };
    const cancel = typeof window.requestIdleCallback === "function"
      ? (() => { const id = window.requestIdleCallback(start); return () => window.cancelIdleCallback(id); })()
      : (() => { const id = window.setTimeout(start, 250); return () => window.clearTimeout(id); })();
    preference.addEventListener("change", sync);
    return () => {
      active = false;
      cancel();
      preference.removeEventListener("change", sync);
      lenis?.destroy();
    };
  }, []);

  return children;
}
