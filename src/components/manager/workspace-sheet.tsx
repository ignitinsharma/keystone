"use client";

import { useRouter } from "next/navigation";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function WorkspaceSheet({ title, description, closeHref, children }: { title: string; description: string; closeHref: string; children: React.ReactNode }) {
  const router = useRouter();
  return <Sheet open onOpenChange={(open) => { if (!open) router.replace(closeHref, { scroll: false }); }}>
    <SheetContent side="right" className="overflow-y-auto"><SheetHeader><SheetTitle>{title}</SheetTitle><SheetDescription>{description}</SheetDescription></SheetHeader>
      <div className="space-y-4 px-4 pb-6">{children}</div>
    </SheetContent>
  </Sheet>;
}
