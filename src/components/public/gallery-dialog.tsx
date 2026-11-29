"use client";

import Image from "next/image";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function GalleryDialog({ title, photos, onClose }: { title: string; photos: string[]; onClose: () => void }) {
  return <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="max-h-dvh overflow-y-auto sm:max-w-3xl">
      <DialogHeader><DialogTitle>Photos of {title}</DialogTitle><DialogDescription>{photos.length} property photos</DialogDescription></DialogHeader>
      <ul className="grid gap-4 sm:grid-cols-2">{photos.map((src, index) => <li key={`${src}-${index}`} className="relative aspect-4/3 overflow-hidden rounded-lg bg-secondary"><Image src={src} alt={`${title}, photo ${index + 1}`} fill sizes="(min-width: 40rem) 22rem, 90vw" className="object-cover" /></li>)}</ul>
    </DialogContent>
  </Dialog>;
}
