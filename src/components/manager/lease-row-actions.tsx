"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { endLease, renewLease } from "@/lib/actions/manager-leases";
import type { getManagerLeases } from "@/lib/db/queries/manager-tenants";
import { formatDate } from "@/lib/status";
import { ConfirmDelete } from "./confirm-delete";
import { Field } from "./fields";
import { MutationForm } from "./mutation-form";

export function LeaseRowActions({ lease, href }: { lease: Awaited<ReturnType<typeof getManagerLeases>>[number]; href: string }) {
  const [dialog, setDialog] = useState<"renew" | "end" | null>(null);
  const close = () => setDialog(null);
  return <>
    <DropdownMenu><DropdownMenuTrigger render={<Button size="sm" variant="secondary" aria-label={`Actions for ${lease.tenant}’s lease`} />}>Actions</DropdownMenuTrigger>
      <DropdownMenuContent align="end"><DropdownMenuItem nativeButton={false} render={<Link href={href} scroll={false} />}>View details</DropdownMenuItem>
        {lease.status !== "ended" && <DropdownMenuItem onClick={() => setDialog("renew")}>Renew</DropdownMenuItem>}
        {lease.storedStatus !== "ended" && <DropdownMenuItem variant="destructive" onClick={() => setDialog("end")}>End lease</DropdownMenuItem>}
      </DropdownMenuContent>
    </DropdownMenu>
    {dialog === "renew" && <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
      <DialogContent><DialogHeader><DialogTitle>Renew {lease.tenant}’s lease</DialogTitle><DialogDescription>Current end date: {formatDate(lease.endDate)}. Additional rent payments will be scheduled.</DialogDescription></DialogHeader>
        <MutationForm action={renewLease.bind(null, lease.id)} label="Renew lease" success="Lease renewed." onSuccess={close}>{(errors) =>
          <Field name="endDate" label="New end date" error={errors.endDate}>{(attrs) => <Input {...attrs} type="date" required />}</Field>}
        </MutationForm>
      </DialogContent>
    </Dialog>}
    {dialog === "end" && <ConfirmDelete title={`End ${lease.tenant}’s lease?`} description={`Unit ${lease.unit} at ${lease.property} will become vacant. Future unpaid rent will be removed; past and paid entries will be kept.`}
      confirm="End lease" completed="Lease ended." action={endLease.bind(null, lease.id)} onClose={close} />}
  </>;
}
