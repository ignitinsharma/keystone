import { Search } from "lucide-react";
import type { getFilterOptions } from "@/lib/db/queries/properties";
import { propertyTypeLabels } from "@/lib/public-properties";

export function SearchPill({ options }: { options: Awaited<ReturnType<typeof getFilterOptions>> }) {
  return <form action="/properties" className="grid min-w-0 max-w-2xl gap-2 rounded-xl border bg-card p-2 text-foreground shadow-keystone sm:min-h-16 sm:grid-cols-3 sm:items-center sm:rounded-full">
    <label className="grid gap-1 px-4 text-xs font-semibold">City
      <select name="city" className="min-w-0 rounded-lg border border-input bg-card px-2 text-sm font-normal sm:h-8 lg:min-h-8"><option value="">Any city</option>{options.cities.map((city) => <option key={city}>{city}</option>)}</select>
    </label>
    <label className="grid gap-1 px-4 text-xs font-semibold">Property type
      <select name="type" className="min-w-0 rounded-lg border border-input bg-card px-2 text-sm font-normal sm:h-8 lg:min-h-8"><option value="">Any type</option>{options.types.map((type) => <option key={type} value={type}>{propertyTypeLabels[type]}</option>)}</select>
    </label>
    <button className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-input bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"><Search aria-hidden="true" className="size-4" /> Search</button>
  </form>;
}
