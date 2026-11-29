"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createProperty, updateProperty } from "@/lib/actions/manager-properties";
import type { getManagerProperty } from "@/lib/db/queries/manager-properties";
import { propertyStatuses, statusLabels } from "@/lib/manager-status";
import { propertyTypes, propertyTypeLabels } from "@/lib/public-properties";
import { amenityOptions } from "@/lib/validation/manager-properties";
import { Field, NativeSelect } from "./fields";
import { Chip } from "@/components/ui/chip";
import { MutationForm } from "./mutation-form";

type Property = NonNullable<Awaited<ReturnType<typeof getManagerProperty>>>["property"];
const textFields = [["title", "Title", 120], ["address", "Address", 250], ["city", "City", 80], ["state", "State", 80], ["lat", "Latitude (optional)", 24], ["lng", "Longitude (optional)", 24]] as const;

export function PropertyForm({ property }: { property?: Property }) {
  const router = useRouter();
  const [amenities, setAmenities] = useState(property?.amenities ?? []);
  const [custom, setCustom] = useState("");
  const toggle = (value: string) => setAmenities((prev) => prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]);
  function addCustom() {
    const value = custom.trim();
    if (value && !amenities.includes(value) && amenities.length < 30) toggle(value);
    setCustom("");
  }
  return <div className="rounded-lg border bg-card p-6"><MutationForm action={property ? updateProperty.bind(null, property.id) : createProperty} label={property ? "Save property" : "Create property"} success={property ? "Property saved." : "Property created."}
    onSuccess={(result) => { if (!property && result.id) router.push(`/app/properties/${result.id}`); }}>
    {(errors) => <>
      <div className="grid gap-4 lg:grid-cols-2">{textFields.map(([name, label, max]) => <Field key={name} name={name} label={label} error={errors[name]}>
        {(attrs) => <Input {...attrs} required={name !== "lat" && name !== "lng"} maxLength={max} defaultValue={property?.[name] ?? undefined} />}
      </Field>)}
        <Field name="type" label="Type" error={errors.type}>{(attrs) => <NativeSelect {...attrs} defaultValue={property?.type ?? "apartment"}>{propertyTypes.map((type) => <option value={type} key={type}>{propertyTypeLabels[type]}</option>)}</NativeSelect>}</Field>
        <Field name="status" label="Status" error={errors.status}>{(attrs) => <NativeSelect {...attrs} key={property?.status} defaultValue={property?.status ?? "draft"}>{propertyStatuses.map((value) => <option value={value} key={value}>{statusLabels[value]}</option>)}</NativeSelect>}</Field>
      </div>
      <p className="text-xs text-muted-foreground">Optional. Leave blank to skip the map pin.</p>
      <Field name="description" label="Description (optional)" error={errors.description}>{(attrs) => <Textarea {...attrs} maxLength={5000} defaultValue={property?.description} />}</Field>
      <div className="space-y-2" role="group" aria-label="Amenities">
        <p className="text-sm font-medium">Amenities</p><div className="flex flex-wrap gap-2">{[...new Set([...amenityOptions, ...amenities])].map((value) => <Chip key={value} selected={amenities.includes(value)} disabled={!amenities.includes(value) && amenities.length >= 30} onClick={() => toggle(value)}>{value}</Chip>)}</div>
        {amenities.map((value) => <input key={value} type="hidden" name="amenities" value={value} />)}
        <div className="flex gap-2"><Input aria-label="Custom amenity" value={custom} maxLength={60} onChange={(event) => setCustom(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addCustom(); } }} /><Button variant="secondary" onClick={addCustom} disabled={!custom.trim() || amenities.length >= 30}>Add amenity</Button></div>
        {errors.amenities && <p role="alert" className="text-sm">{errors.amenities}</p>}
      </div>
    </>}
  </MutationForm></div>;
}
