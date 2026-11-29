"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { createLease } from "@/lib/actions/manager-leases";
import type { getManagerTenants, getVacantUnits } from "@/lib/db/queries/manager-tenants";
import { EditDialog } from "./edit-dialog";
import { Field, NativeSelect } from "./fields";
import { MutationForm } from "./mutation-form";

type Unit = Awaited<ReturnType<typeof getVacantUnits>>[number];

export function LeaseEditor({ tenants, units }: { tenants: Awaited<ReturnType<typeof getManagerTenants>>; units: Unit[] }) {
  return <EditDialog primary label="New lease" description="Assign a tenant to a vacant unit and schedule monthly rent.">{(close) =>
    tenants.length && units.length ? <NewLeaseForm tenants={tenants} units={units} close={close} /> :
      <p className="text-sm">{!tenants.length ? "Add a tenant in the Tenants tab first." : "Add a vacant unit in Properties first."}</p>
  }</EditDialog>;
}

function NewLeaseForm({ tenants, units, close }: { tenants: Awaited<ReturnType<typeof getManagerTenants>>; units: Unit[]; close: () => void }) {
  const [rent, setRent] = useState("");
  const groups = Map.groupBy(units, (unit) => unit.propertyId);
  return <MutationForm action={createLease} label="Create lease" success="Lease created." onSuccess={close}>{(errors) => <>
    <Field name="tenantId" label="Tenant" error={errors.tenantId}>{(attrs) => <NativeSelect {...attrs} required defaultValue="">
      <option key="empty" value="" disabled>Choose tenant</option>{tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}
    </NativeSelect>}</Field>
    <Field name="unitId" label="Vacant unit" error={errors.unitId}>{(attrs) => <NativeSelect {...attrs} required defaultValue="" onChange={(event) => setRent(String(units.find((unit) => unit.id === event.target.value)?.rent ?? ""))}>
      <option key="empty" value="" disabled>Choose unit</option>{[...groups].map(([id, group]) => <optgroup key={id} label={group[0].property}>{group.map((unit) => <option key={unit.id} value={unit.id}>{unit.label}</option>)}</optgroup>)}
    </NativeSelect>}</Field>
    <Field name="startDate" label="Start date" error={errors.startDate}>{(attrs) => <Input {...attrs} required type="date" />}</Field>
    <Field name="endDate" label="End date" error={errors.endDate}>{(attrs) => <Input {...attrs} required type="date" />}</Field>
    <Field name="monthlyRent" label="Monthly rent (₹)" error={errors.monthlyRent}>{(attrs) => <Input {...attrs} required type="number" min={1} value={rent} onChange={(event) => setRent(event.target.value)} />}</Field>
    <Field name="deposit" label="Deposit (₹)" error={errors.deposit}>{(attrs) => <Input {...attrs} required type="number" min={0} />}</Field>
  </>}</MutationForm>;
}
