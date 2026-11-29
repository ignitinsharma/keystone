import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { SearchField } from "@/components/ui/search-field";
import type { getFilterOptions } from "@/lib/db/queries/properties";
import { propertyTypeLabels, sortLabels, sorts, type PropertyFilters } from "@/lib/public-properties";

export type FilterOptions = Awaited<ReturnType<typeof getFilterOptions>>;

export function FilterFields({ filters, options }: { filters: PropertyFilters; options: FilterOptions }) {
  return <>
    <Field name="q" label="Search">{(attrs) => <SearchField {...attrs} className="h-control-lg" maxLength={100} defaultValue={filters.q ?? ""} placeholder="Find a home" />}</Field>
    <Field name="city" label="City">{(attrs) => <NativeSelect {...attrs} className="h-control-lg px-5" defaultValue={filters.city ?? ""}><option value="">All cities</option>{filters.city && !options.cities.includes(filters.city) && <option>{filters.city}</option>}{options.cities.map((city) => <option key={city}>{city}</option>)}</NativeSelect>}</Field>
    <Field name="type" label="Type">{(attrs) => <NativeSelect {...attrs} className="h-control-lg px-5" defaultValue={filters.type ?? ""}><option value="">All types</option>{filters.type && !options.types.includes(filters.type) && <option value={filters.type}>{propertyTypeLabels[filters.type]}</option>}{options.types.map((type) => <option key={type} value={type}>{propertyTypeLabels[type]}</option>)}</NativeSelect>}</Field>
    {([ ["minPrice", "Min rent", options.minPrice], ["maxPrice", "Max rent", options.maxPrice], ["beds", "Bedrooms", null] ] as const).map(([name, label, hint]) => <Field key={name} name={name} label={label}>{(attrs) => <Input {...attrs} className="h-control-lg px-5" type="number" min={0} max={name === "beds" ? 30 : 100_000_000} defaultValue={filters[name] ?? ""} placeholder={String(hint ?? "Any")} />}</Field>)}
    <Field name="sort" label="Sort">{(attrs) => <NativeSelect {...attrs} className="h-control-lg px-5" defaultValue={filters.sort}>{sorts.map((sort) => <option key={sort} value={sort}>{sortLabels[sort]}</option>)}</NativeSelect>}</Field>
  </>;
}
