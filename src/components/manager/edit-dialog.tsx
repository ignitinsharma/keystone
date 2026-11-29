"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function EditDialog({ label, triggerLabel, description, primary, children }: { label: string; triggerLabel?: string; description: string; primary?: boolean; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger render={<Button variant={primary ? "primary" : "ghost"} size={primary ? "md" : "sm"} />}>{triggerLabel ?? label}</DialogTrigger>
    <DialogContent><DialogHeader><DialogTitle>{label}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
      {open && children(() => setOpen(false))}
    </DialogContent>
  </Dialog>;
}
