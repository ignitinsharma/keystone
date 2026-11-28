"use client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { formatINR } from "@/lib/format";
import { InquiryForm } from "./inquiry-form";

export function InquiryPanel({ propertyId, title, rent }: { propertyId: string; title: string; rent: number | null }) {
  const price = rent === null ? "Rent on request" : `From ${formatINR(rent)}/mo`;
  return <>
    <aside className="hidden w-inquiry-card self-start rounded-xl border bg-card p-6 shadow-keystone lg:sticky lg:top-24 lg:block" aria-label="Request a property visit">
      <p className="font-semibold tabular-nums">{price}</p><h2 className="mt-2 text-xl font-semibold">Request a visit</h2>
      <p className="mb-4 mt-2 text-sm text-muted-foreground">Tell the manager when you’d like to see {title}.</p>
      <InquiryForm propertyId={propertyId} />
    </aside>
    <div className="inquiry-dock fixed inset-x-0 bottom-0 z-40 flex min-h-18 items-center justify-between gap-2 border-t bg-card px-6 lg:hidden">
      <p className="text-sm font-semibold tabular-nums">{price}</p>
      <Sheet>
        <SheetTrigger render={<Button />}>Request a visit</SheetTrigger>
        <SheetContent side="bottom" className="max-h-dvh overflow-y-auto">
          <SheetHeader><SheetTitle>Request a visit</SheetTitle><SheetDescription>Tell the manager when you’d like to see {title}.</SheetDescription></SheetHeader>
          <div className="px-4 pb-6"><InquiryForm propertyId={propertyId} /></div>
        </SheetContent>
      </Sheet>
    </div>
    <Toaster position="top-center" />
  </>;
}
