"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createRequest, deleteRequest, updateRequest } from "@/lib/actions/manager-maintenance";
import type { getMaintenanceUnits, getManagerMaintenance } from "@/lib/db/queries/manager-maintenance";
import { statusLabels } from "@/lib/manager-status";
import { maintenanceStatuses, priorities } from "@/lib/status";
import { ConfirmDelete } from "./confirm-delete";
import { EditDialog } from "./edit-dialog";
import { Field, selectClass } from "./fields";
import { MutationForm } from "./mutation-form";

type Locations = Awaited<ReturnType<typeof getMaintenanceUnits>>;
type RequestFields = Pick<Awaited<ReturnType<typeof getManagerMaintenance>>[number], "id" | "title" | "description" | "priority" | "status">;

export function MaintenanceEditor({ units }: { units: Locations }) {
  return <EditDialog primary label="New request" description="Report a repair for a property and unit.">{(close) =>
    units.length ? <RequestForm units={units} close={close} /> : <p className="text-sm">Add a unit in Properties before reporting a repair.</p>
  }</EditDialog>;
}

function RequestForm({ units, close }: { units: Locations; close: () => void }) {
  const [property, setProperty] = useState("");
  const properties = new Map(units.map((unit) => [unit.propertyId, unit.property]));
  return <MutationForm action={createRequest} label="Create request" success="Maintenance request created." onSuccess={close}>{(errors) => <>
    <Field name="propertyId" label="Property" error={errors.propertyId}>{(attrs) => <select {...attrs} required className={selectClass} value={property} onChange={(event) => setProperty(event.target.value)}>
      <option value="" disabled>Choose property</option>{[...properties].map(([id, title]) => <option key={id} value={id}>{title}</option>)}
    </select>}</Field>
    <Field name="unitId" label="Unit" error={errors.unitId}>{(attrs) => <select {...attrs} required className={selectClass} key={property} disabled={!property} defaultValue="">
      <option value="" disabled>Choose unit</option>{units.filter((unit) => unit.propertyId === property).map((unit) => <option key={unit.id} value={unit.id}>{unit.unit}</option>)}
    </select>}</Field>
    <Fields errors={errors} />
  </>}</MutationForm>;
}

export function EditRequest({ request }: { request: RequestFields }) {
  return <>
    <MutationForm action={updateRequest.bind(null, request.id)} label="Save request" success="Maintenance request updated.">{(errors) => <>
      <Fields errors={errors} request={request} />
      <Field name="status" label="Status" error={errors.status}>{(attrs) => <select {...attrs} className={selectClass} defaultValue={request.status}>
        {maintenanceStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}
      </select>}</Field>
    </>}</MutationForm>
    <ConfirmDelete title={`Delete “${request.title}”?`} description="This maintenance request and its description will be permanently removed." action={deleteRequest.bind(null, request.id)} />
  </>;
}

function Fields({ errors, request }: { errors: Record<string, string>; request?: RequestFields }) {
  return <>
    <Field name="title" label="Title" error={errors.title}>{(attrs) => <Input {...attrs} required maxLength={120} defaultValue={request?.title} />}</Field>
    <Field name="description" label="Description" error={errors.description}>{(attrs) => <Textarea {...attrs} required maxLength={3000} defaultValue={request?.description} />}</Field>
    <Field name="priority" label="Priority" error={errors.priority}>{(attrs) => <select {...attrs} className={selectClass} defaultValue={request?.priority ?? "medium"}>
      {priorities.map((priority) => <option key={priority} value={priority}>{statusLabels[priority]}</option>)}
    </select>}</Field>
  </>;
}
