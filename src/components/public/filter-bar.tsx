"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatINR, bedroomLabel } from "@/lib/format";
import { listingHref, propertyTypeLabels, sortLabels, type PropertyFilters } from "@/lib/public-properties";
import { FilterFields, type FilterOptions } from "./filter-fields";

type ActiveKey = Exclude<keyof PropertyFilters, "page">;

export function FilterBar({ filters, options }: { filters: PropertyFilters; options: FilterOptions }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    for (const name of ["city", "type", "q", "minPrice", "maxPrice", "beds", "sort"] as const) {
      const input = form.current?.elements.namedItem(name);
      if ((input instanceof HTMLInputElement || input instanceof HTMLSelectElement) && input !== document.activeElement) input.value = String(filters[name] ?? "");
    }
  }, [filters]);

  function navigate(href: string) {
    clearTimeout(timer.current);
    startTransition(() => router.replace(href, { scroll: false }));
  }

  function apply(node: HTMLFormElement) {
    if (!node.reportValidity()) return;
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(node)) {
      if (typeof value === "string" && value.trim() && !(key === "sort" && value === "newest")) params.set(key, value.trim());
    }
    navigate(params.size ? `/properties?${params}` : "/properties");
  }

  function change(event: FormEvent<HTMLFormElement>) {
    const node = event.currentTarget;
    clearTimeout(timer.current);
    const input = event.target;
    if (input instanceof HTMLInputElement && input.name === "q") timer.current = setTimeout(() => apply(node), 300);
    else apply(node);
  }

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
          <SheetTrigger render={<Button variant="outline" />}><SlidersHorizontal aria-hidden="true" /> Filters{active.length ? ` (${active.length})` : ""}</SheetTrigger>
          <SheetContent side="bottom" className="max-h-dvh overflow-y-auto">
            <SheetHeader><SheetTitle>Filter properties</SheetTitle><SheetDescription>Choose a location, price range, or home type.</SheetDescription></SheetHeader>
            <form className="grid grid-cols-2 gap-4 p-4" onSubmit={(event) => { event.preventDefault(); apply(event.currentTarget); setOpen(false); }}>
              <FilterFields filters={filters} options={options} />
              <Button type="submit" className="col-span-2">Apply</Button>
            </form>
          </SheetContent>
        </Sheet>
      </div>
      <form ref={form} action="/properties" onChange={change} onSubmit={(event) => { event.preventDefault(); apply(event.currentTarget); }} className="public-container hidden h-16 items-center gap-2 md:grid md:grid-cols-7 lg:gap-4">
        <FilterFields filters={filters} options={options} />
      </form>
      <span className="sr-only" role="status">{pending ? "Updating properties" : ""}</span>
    </div>
    {active.length > 0 && <div className="public-container flex flex-wrap items-center gap-2 pt-4">
      {active.map(([key, label]) => <Button key={key} variant="secondary" size="sm" className="rounded-full" aria-label={`Remove ${label}`} onClick={() => navigate(listingHref({ ...filters, [key]: undefined, page: 1 }))}>{label} <span aria-hidden="true">×</span></Button>)}
      <Button variant="ghost" size="sm" onClick={() => navigate("/properties")}>Clear all</Button>
    </div>}
  </>;
}
