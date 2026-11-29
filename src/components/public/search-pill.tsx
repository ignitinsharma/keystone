import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/native-select";
import type { getFilterOptions } from "@/lib/db/queries/properties";
import { propertyTypeLabels } from "@/lib/public-properties";

export function SearchPill({ options }: { options: Awaited<ReturnType<typeof getFilterOptions>> }) {
  return <form action="/properties" className="grid min-w-0 max-w-2xl items-end gap-3 rounded-lg border bg-card p-3 text-foreground sm:grid-cols-3">
    <Field name="city" label="City">{(attrs) => <NativeSelect {...attrs} className="h-control-lg px-5"><option key="empty" value="">Any city</option>{options.cities.map((city) => <option key={city}>{city}</option>)}</NativeSelect>}</Field>
    <Field name="type" label="Property type">{(attrs) => <NativeSelect {...attrs} className="h-control-lg px-5"><option key="empty" value="">Any type</option>{options.types.map((type) => <option key={type} value={type}>{propertyTypeLabels[type]}</option>)}</NativeSelect>}</Field>
    <Button type="submit" size="lg"><Search aria-hidden="true" /> Search</Button>
  </form>;
}
