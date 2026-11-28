import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterBar } from "@/components/public/filter-bar";
import { PropertyCard } from "@/components/public/property-card";
import { buttonVariants } from "@/components/ui/button";
import { getFilterOptions, searchProperties } from "@/lib/db/queries/properties";
import { listingHref } from "@/lib/public-properties";
import { parsePropertyFilters } from "@/lib/validation/property-filters";
import { ListingsSkeleton } from "@/components/public/listings-skeleton";

export const metadata: Metadata = { title: "Browse rental properties", description: "Compare rental homes across India by city, property type, bedrooms and monthly rent.", alternates: { canonical: "/properties" } };

export default function PropertiesPage({ searchParams }: PageProps<"/properties">) {
  return <>
    <header className="public-container space-y-3 py-12 md:py-16"><p className="eyebrow">Keystone rentals</p><h1 className="type-page">Browse rental properties</h1><p className="text-muted-foreground">Compare homes by location, monthly rent, and room to live.</p></header>
    <Suspense fallback={<ListingsSkeleton />}><Results searchParams={searchParams} /></Suspense>
  </>;
}

async function Results({ searchParams }: Pick<PageProps<"/properties">, "searchParams">) {
  const filters = parsePropertyFilters(await searchParams);
  const [{ items, total, page, pageSize }, options] = await Promise.all([searchProperties(filters), getFilterOptions()]);
  const pages = Math.ceil(total / pageSize);
  return <>
    <FilterBar filters={filters} options={options} />
    <section className="public-container space-y-6 pb-24 pt-8" aria-label="Property results">
      <p role="status" className="text-sm text-muted-foreground">{total} {total === 1 ? "property" : "properties"} found{filters.city ? ` in ${filters.city}` : ""}</p>
      {items.length ? <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((home) => <li key={home.slug}><PropertyCard home={home} heading="h2" sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw" /></li>)}</ul>
        : <div className="space-y-3 rounded-xl border bg-card p-6"><h2 className="type-section">No homes match those filters</h2><p>Try a different city or a wider rent range.</p><Link href="/properties" className={buttonVariants({ variant: "outline" })}>Clear filters</Link></div>}
      {pages > 1 && <nav className="flex flex-wrap items-center gap-4 text-sm" aria-label="Property pages">
        {page > 1 && <Link href={listingHref({ ...filters, page: page - 1 })} rel="prev" className={buttonVariants({ variant: "outline" })}>Previous</Link>}
        <span>Page {page} of {pages}</span>
        {page < pages && <Link href={listingHref({ ...filters, page: page + 1 })} rel="next" className={buttonVariants({ variant: "outline" })}>Next</Link>}
      </nav>}
    </section>
  </>;
}
