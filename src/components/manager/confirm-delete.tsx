"use client";

import { useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { ManagerResult } from "@/lib/actions/manager-action";

export function ConfirmDelete({ title, description, action, children, confirm = "Confirm delete", completed = "Deleted.", onSuccess, onClose }: { title: string; description: string; action: () => Promise<ManagerResult>; children?: ReactNode; confirm?: string; completed?: string; onSuccess?: () => void; onClose?: () => void }) {
  const [open, setOpen] = useState(Boolean(onClose));
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  function close() { setOpen(false); setError(""); onClose?.(); }
  return <Dialog open={open} onOpenChange={(next) => { if (!pending) { if (next) setOpen(true); else close(); } }}>
    {!onClose && <DialogTrigger render={<Button variant="ghost" size="sm" />}>{children ?? "Delete"}</DialogTrigger>}
    <DialogContent><DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
      {error && <p role="alert" className="rounded-lg bg-destructive/10 p-2">{error}</p>}
      <DialogFooter><Button variant="outline" disabled={pending} onClick={close}>Cancel</Button><Button variant="destructive" disabled={pending} onClick={() => start(async () => {
        const fallback = "Couldn’t complete this change. Please try again.";
        const result = await action().catch((): ManagerResult => ({ error: fallback }));
        if (result.ok) { close(); toast.success(completed); onSuccess?.(); }
        else { const message = result.error ?? fallback; setError(message); toast.error(message); }
      })}>{pending ? "Saving…" : confirm}</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
