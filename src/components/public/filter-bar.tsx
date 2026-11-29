"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatINR, bedroomLabel } from "@/lib/format";
import { propertyTypeLabels, sortLabels, type PropertyFilters } from "@/lib/public-properties";
import { FilterFields, type FilterOptions } from "./filter-fields";

import { ClearFilters, useUrlFilters } from "@/components/ui/url-filters";

type ActiveKey = Exclude<keyof PropertyFilters, "page">;

export function FilterBar({ filters, options }: { filters: PropertyFilters; options: FilterOptions }) {
  const [open, setOpen] = useState(false);
  const { pending, update } = useUrlFilters();
  const chips: [ActiveKey, string | undefined][] = [
    ["q", filters.q && `Search: ${filters.q}`], ["city", filters.city], ["type", filters.type && propertyTypeLabels[filters.type]],
    ["minPrice", filters.minPrice === undefined ? undefined : `From ${formatINR(filters.minPrice)}`],
    ["maxPrice", filters.maxPrice === undefined ? undefined : `Up to ${formatINR(filters.maxPrice)}`],
    ["beds", filters.beds === undefined ? undefined : bedroomLabel(filters.beds)],
    ["sort", filters.sort !== "newest" ? sortLabels[filters.sort] : undefined],
  ];
  const active = chips.filter((chip): chip is [ActiveKey, string] => Boolean(chip[1]));
  return <>
    <div className="sticky top-public-header z-20 border-y bg-card md:top-16" aria-busy={pending}>
      <div className="public-container flex items-center justify-between gap-4 py-2 md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="secondary" size="lg" />}><SlidersHorizontal aria-hidden="true" /> Filters{active.length ? ` (${active.length})` : ""}</SheetTrigger>
          <SheetContent side="bottom" className="max-h-dvh overflow-y-auto">
            <SheetHeader><SheetTitle>Filter properties</SheetTitle><SheetDescription>Choose a location, price range, or home type.</SheetDescription></SheetHeader>
            <div className="grid gap-4 p-4">
              <FilterFields filters={filters} options={options} />
              <ClearFilters />
            </div>
          </SheetContent>
        </Sheet>
      </div>
      <div className="public-container hidden items-end gap-3 py-3 md:grid md:grid-cols-4 xl:grid-cols-7">
        <FilterFields filters={filters} options={options} />
      </div>
      <span className="sr-only" role="status">{pending ? "Updating properties" : ""}</span>
    </div>
    {active.length > 0 && <div className="public-container flex flex-wrap items-center gap-2 pt-4">
      {active.map(([key, label]) => <Button key={key} variant="secondary" size="sm" className="rounded-sm" aria-label={`Remove ${label}`} onClick={() => update({ [key]: "" })}>{label} <span aria-hidden="true">×</span></Button>)}
      <ClearFilters label="Clear all" />
    </div>}
  </>;
}
