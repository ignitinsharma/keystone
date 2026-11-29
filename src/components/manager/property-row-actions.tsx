"use client";

import Link from "next/link";
import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { LinkButton } from "@/components/ui/link-button";
import { deleteProperty } from "@/lib/actions/manager-properties";
import { ConfirmDelete } from "./confirm-delete";
import { RowActions } from "./row-actions";

export function PropertyRowActions({ id, title, publicHref }: { id: string; title: string; publicHref?: string }) {
  const [deleting, setDeleting] = useState(false);
  return <>
    <RowActions edit={<LinkButton href={`/app/properties/${id}`} variant="ghost" size="sm">Edit</LinkButton>}>
      {publicHref && <DropdownMenuItem nativeButton={false} render={<Link href={publicHref} />}>View public page</DropdownMenuItem>}
      <DropdownMenuItem variant="destructive" onClick={() => setDeleting(true)}>Delete</DropdownMenuItem>
    </RowActions>
    {deleting && <ConfirmDelete title={`Delete ${title}?`} description="This permanently removes its photos, units, inquiries, maintenance, and ended leases and their payments. Active or expiring leases prevent deletion." action={deleteProperty.bind(null, id)} onClose={() => setDeleting(false)} />}
  </>;
}
