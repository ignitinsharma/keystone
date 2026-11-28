"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode } from "react";
import { Images } from "lucide-react";
import { Button } from "@/components/ui/button";

const GalleryDialog = dynamic(() => import("./gallery-dialog"), { ssr: false });

export function GalleryButton({ title, photos }: { title: string; photos: string[] }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  return <>
    <Button ref={button} variant="outline" aria-haspopup="dialog" className="absolute bottom-4 right-4 bg-card" onClick={() => setOpen(true)}><Images aria-hidden="true" /> Show all photos</Button>
    {open && <GalleryDialog title={title} photos={photos} onClose={() => { setOpen(false); requestAnimationFrame(() => button.current?.focus()); }} />}
  </>;
}

export function GalleryCarousel({ children, total }: { children: ReactNode; total: number }) {
  const [current, setCurrent] = useState(1);
  return <div className="md:hidden">
    <ul aria-label="Property photos" tabIndex={0} onScroll={({ currentTarget: node }) => setCurrent(Math.max(1, Math.min(total, Math.round(node.scrollLeft / node.clientWidth) + 1)))} className="flex snap-x snap-mandatory overflow-x-auto rounded-xl">{children}</ul>
    <p className="mt-2 text-right text-sm tabular-nums text-muted-foreground" aria-live="polite">Photo {current} of {total}</p>
  </div>;
}
