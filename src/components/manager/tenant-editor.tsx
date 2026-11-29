"use client";

import { useState } from "react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { RowActions } from "./row-actions";
import { Input } from "@/components/ui/input";
import { deleteTenant, saveTenant } from "@/lib/actions/manager-tenants";
import type { getManagerTenants } from "@/lib/db/queries/manager-tenants";
import { ConfirmDelete } from "./confirm-delete";
import { EditDialog } from "./edit-dialog";
import { Field } from "./fields";
import { MutationForm } from "./mutation-form";

type Tenant = Awaited<ReturnType<typeof getManagerTenants>>[number];

export function TenantEditor({ tenant }: { tenant?: Tenant }) {
  return <EditDialog primary={!tenant} label={tenant ? "Edit tenant" : "Add tenant"} triggerLabel={tenant ? "Edit" : undefined} description={tenant ? `Update contact details for ${tenant.name}.` : "Add a tenant to your workspace before assigning a lease."}>{(close) =>
    <MutationForm action={saveTenant.bind(null, tenant?.id ?? null)} label="Save tenant" success="Tenant saved." onSuccess={close}>{(errors) => <>
      <Field name="name" label="Name" error={errors.name}>{(attrs) => <Input {...attrs} required maxLength={80} defaultValue={tenant?.name} />}</Field>
      <Field name="email" label="Email" error={errors.email}>{(attrs) => <Input {...attrs} type="email" required defaultValue={tenant?.email} />}</Field>
      <Field name="phone" label="Phone" error={errors.phone}>{(attrs) => <Input {...attrs} type="tel" required defaultValue={tenant?.phone} />}</Field>
    </>}</MutationForm>
  }</EditDialog>;
}

export function TenantRowActions({ tenant }: { tenant: Tenant }) {
  const [deleting, setDeleting] = useState(false);
  return <>
    <RowActions edit={<TenantEditor tenant={tenant} />}>
      <DropdownMenuItem variant="destructive" onClick={() => setDeleting(true)}>Delete</DropdownMenuItem>
    </RowActions>
    {deleting && <ConfirmDelete title={`Delete ${tenant.name}?`} description="The tenant will be removed from the directory. Any past leases and payments will be kept." action={deleteTenant.bind(null, tenant.id)} onClose={() => setDeleting(false)} />}
  </>;
}
