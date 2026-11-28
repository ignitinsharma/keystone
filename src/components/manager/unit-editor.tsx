"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { deleteUnit, saveUnit } from "@/lib/actions/manager-units";
import type { getManagerProperty } from "@/lib/db/queries/manager-properties";
import { formatINR } from "@/lib/format";
import { statusLabels, unitStatuses } from "@/lib/manager-status";
import { ConfirmDelete } from "./confirm-delete";
import { Field, selectClass } from "./fields";
import { ManagerTable } from "./manager-table";
import { MutationForm } from "./mutation-form";
import { StatusBadge } from "./status-badge";

type Unit = NonNullable<Awaited<ReturnType<typeof getManagerProperty>>>["rooms"][number];

function UnitDialog({ propertyId, unit }: { propertyId: string; unit?: Unit }) {
  const [open, setOpen] = useState(false);
  const prefix = useId();
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger render={<Button variant={unit ? "ghost" : "outline"} size={unit ? "sm" : "default"} />}>{unit ? "Edit unit" : "Add unit"}</DialogTrigger>
    <DialogContent className="max-h-dvh overflow-y-auto"><DialogHeader><DialogTitle>{unit ? `Edit unit ${unit.label}` : "Add unit"}</DialogTitle><DialogDescription>Set the monthly rent, size and availability.</DialogDescription></DialogHeader>
      <MutationForm action={saveUnit.bind(null, propertyId, unit?.id ?? null)} label="Save unit" success="Unit saved." onSuccess={() => setOpen(false)}>
        {(errors) => <div className="grid grid-cols-2 gap-4">{([["label", "Label"], ["bedrooms", "Beds"], ["bathrooms", "Baths"], ["sqft", "Sq ft"], ["rent", "Monthly rent (INR)"]] as const).map(([name, label]) => <Field key={name} name={`${prefix}-${name}`} label={label} error={errors[name]}>
          {(attrs) => <Input {...attrs} name={name} defaultValue={unit?.[name]} type={name === "label" ? "text" : "number"} min={name === "sqft" ? 1 : 0} />}
        </Field>)}<Field name={`${prefix}-status`} label="Unit status" error={errors.status}>{(attrs) => <select {...attrs} name="status" className={selectClass} defaultValue={unit?.status ?? "vacant"}>{unitStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select>}</Field></div>}
      </MutationForm>
    </DialogContent>
  </Dialog>;
}

export function UnitEditor({ propertyId, rooms }: { propertyId: string; rooms: Unit[] }) {
  const columns = ["Label", ...["Beds", "Baths", "Sq ft", "Rent"].map((label) => ({ label, numeric: true as const })), "Status", "Actions"];
  return <section className="space-y-4"><div className="flex items-center justify-between gap-4"><h2 className="text-xl/7 font-semibold">Units</h2><UnitDialog propertyId={propertyId} /></div>
    {!rooms.length ? <p className="rounded-xl border bg-card p-4 text-sm">No units yet. Add one to show its rent and availability.</p> : <ManagerTable label="Units" columns={columns}><TableBody>{rooms.map((unit) => <TableRow key={unit.id}>
      <TableCell>{unit.label}</TableCell>{[unit.bedrooms, unit.bathrooms, unit.sqft, formatINR(unit.rent)].map((value, index) => <TableCell key={index} className="text-right tabular-nums">{value}</TableCell>)}<TableCell><StatusBadge status={unit.status} /></TableCell>
      <TableCell><div className="flex gap-1"><UnitDialog propertyId={propertyId} unit={unit} /><ConfirmDelete title={`Delete unit ${unit.label}?`} description="This also removes its maintenance, ended leases and their payments. Active or expiring leases prevent deletion." action={deleteUnit.bind(null, propertyId, unit.id)}>Delete unit</ConfirmDelete></div></TableCell>
    </TableRow>)}</TableBody></ManagerTable>}
  </section>;
}
