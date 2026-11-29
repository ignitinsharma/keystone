import { FilterSelect, FilterText } from "@/components/ui/url-filters";
import type { getFilterOptions } from "@/lib/db/queries/properties";
import { propertyTypeLabels, sortLabels, sorts, type PropertyFilters } from "@/lib/public-properties";

export type FilterOptions = Awaited<ReturnType<typeof getFilterOptions>>;

export function FilterFields({ filters, options }: { filters: PropertyFilters; options: FilterOptions }) {
  const cities = [...new Set([...options.cities, ...(filters.city ? [filters.city] : [])])];
  const types = [...new Set([...options.types, ...(filters.type ? [filters.type] : [])])];
  return <>
    <FilterText label="Search" className="h-control-lg" placeholder="Find a home" />
    <FilterSelect name="city" label="City" className="h-control-lg px-5" options={[{ value: "", label: "All cities" }, ...cities.map((city) => ({ value: city, label: city }))]} />
    <FilterSelect name="type" label="Type" className="h-control-lg px-5" options={[{ value: "", label: "All types" }, ...types.map((type) => ({ value: type, label: propertyTypeLabels[type] }))]} />
    <FilterText name="minPrice" label="Min rent" className="h-control-lg px-5" max={100_000_000} placeholder={String(options.minPrice ?? "Any")} />
    <FilterText name="maxPrice" label="Max rent" className="h-control-lg px-5" max={100_000_000} placeholder={String(options.maxPrice ?? "Any")} />
    <FilterSelect name="beds" label="Bedrooms" className="h-control-lg px-5" options={[{ value: "", label: "All bedrooms" }, ...Array.from({ length: 31 }, (_, beds) => ({ value: String(beds), label: beds === 0 ? "Studio" : String(beds) }))]} />
    <FilterSelect name="sort" label="Sort" className="h-control-lg px-5" options={sorts.map((sort) => ({ value: sort === "newest" ? "" : sort, label: sortLabels[sort] }))} />
  </>;
}
