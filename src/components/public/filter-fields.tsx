import type { getFilterOptions } from "@/lib/db/queries/properties";
import { propertyTypeLabels, sortLabels, sorts, type PropertyFilters } from "@/lib/public-properties";

export type FilterOptions = Awaited<ReturnType<typeof getFilterOptions>>;
const field = "h-8 w-full min-w-0 rounded-lg border border-input bg-card px-2 text-sm";

export function FilterFields({ filters, options }: { filters: PropertyFilters; options: FilterOptions }) {
  return <>
    <label className="grid gap-1 text-xs font-medium">Search<input className={field} name="q" type="search" maxLength={100} defaultValue={filters.q ?? ""} placeholder="Title or address" /></label>
    <label className="grid gap-1 text-xs font-medium">City<select className={field} name="city" defaultValue={filters.city ?? ""}><option value="">All cities</option>{filters.city && !options.cities.includes(filters.city) && <option>{filters.city}</option>}{options.cities.map((city) => <option key={city}>{city}</option>)}</select></label>
    <label className="grid gap-1 text-xs font-medium">Type<select className={field} name="type" defaultValue={filters.type ?? ""}><option value="">All types</option>{filters.type && !options.types.includes(filters.type) && <option value={filters.type}>{propertyTypeLabels[filters.type]}</option>}{options.types.map((type) => <option key={type} value={type}>{propertyTypeLabels[type]}</option>)}</select></label>
    <label className="grid gap-1 text-xs font-medium">Min rent<input className={field} name="minPrice" type="number" min={0} max={100_000_000} defaultValue={filters.minPrice ?? ""} placeholder={String(options.minPrice ?? "Any")} /></label>
    <label className="grid gap-1 text-xs font-medium">Max rent<input className={field} name="maxPrice" type="number" min={0} max={100_000_000} defaultValue={filters.maxPrice ?? ""} placeholder={String(options.maxPrice ?? "Any")} /></label>
    <label className="grid gap-1 text-xs font-medium">Bedrooms<input className={field} name="beds" type="number" min={0} max={30} defaultValue={filters.beds ?? ""} placeholder="Any" /></label>
    <label className="grid gap-1 text-xs font-medium">Sort<select className={field} name="sort" defaultValue={filters.sort}>{sorts.map((sort) => <option key={sort} value={sort}>{sortLabels[sort]}</option>)}</select></label>
  </>;
}
