"use client";

import { useMotionValueEvent, useScroll, useTransform } from "motion/react";
import type { RefObject } from "react";

export default function HeroScroll({ section, frame, heading }: {
  section: RefObject<HTMLElement | null>;
  frame: RefObject<HTMLDivElement | null>;
  heading: RefObject<HTMLDivElement | null>;
}) {
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const progress = useTransform(scrollYProgress, [0, 0.6], [0, 1]);
  useMotionValueEvent(progress, "change", (value) => frame.current?.style.setProperty("--hero-progress", String(value)));
  useMotionValueEvent(opacity, "change", (value) => heading.current?.style.setProperty("--hero-opacity", String(value)));
  return null;
}
