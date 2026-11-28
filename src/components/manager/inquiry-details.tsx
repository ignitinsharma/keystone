"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { updateInquiryStatus } from "@/lib/actions/manager-inquiries";
import type { getManagerInbox } from "@/lib/db/queries/manager-inquiries";
import { inquiryStatuses, statusLabels } from "@/lib/manager-status";
import { Field, selectClass } from "./fields";
import { MutationForm } from "./mutation-form";

type Detail = NonNullable<Awaited<ReturnType<typeof getManagerInbox>>["detail"]>;

export function InquiryDetails({ detail, closeHref, received, visit }: { detail: Detail; closeHref: string; received: string; visit: string }) {
  const router = useRouter();
  return <Sheet open onOpenChange={(open) => { if (!open) router.replace(closeHref, { scroll: false }); }}>
    <SheetContent className="overflow-y-auto" side="right"><SheetHeader><SheetTitle>{detail.name}</SheetTitle><SheetDescription>Inquiry about {detail.property}</SheetDescription></SheetHeader>
      <div className="space-y-5 px-4 pb-6">
        <dl className="grid gap-3 text-sm"><div><dt className="font-medium">Email</dt><dd className="break-all"><a className="underline" href={`mailto:${encodeURIComponent(detail.email)}`}>{detail.email}</a></dd></div>
          <div><dt className="font-medium">Phone</dt><dd><a className="underline" href={`tel:${detail.phone.replace(/[^+\d]/g, "")}`}>{detail.phone}</a></dd></div>
          <div><dt className="font-medium">Preferred date</dt><dd>{visit}</dd></div><div><dt className="font-medium">Received</dt><dd>{received}</dd></div>
          <div><dt className="font-medium">Message</dt><dd className="whitespace-pre-wrap break-words">{detail.message}</dd></div>
        </dl>
        {detail.publication !== "draft" && <Link className="block text-sm underline" href={`/properties/${detail.slug}`}>View public page</Link>}
        <MutationForm action={updateInquiryStatus.bind(null, detail.id)} label="Save status" success="Inquiry status updated.">{(errors) =>
          <Field name="status" label="Inquiry status" error={errors.status}>{(attrs) => <select {...attrs} key={detail.status} className={selectClass} defaultValue={detail.status}>{inquiryStatuses.map((status) => <option value={status} key={status}>{statusLabels[status]}</option>)}</select>}</Field>
        }</MutationForm>
      </div>
    </SheetContent>
  </Sheet>;
}
