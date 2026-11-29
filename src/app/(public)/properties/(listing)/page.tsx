import { connection } from "next/server";
import { ClearFilters, FilterResults, UrlFilters } from "@/components/ui/url-filters";
import type { Metadata } from "next";
import { Suspense } from "react";
import { FilterBar } from "@/components/public/filter-bar";
import { PropertyCard } from "@/components/public/property-card";
import { LinkButton } from "@/components/ui/link-button";
import { getFilterOptions, searchProperties } from "@/lib/db/queries/properties";
import { filterHref } from "@/lib/url-filters";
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
  await connection();
  const params = await searchParams;
  const options = await getFilterOptions();
  const parsed = parsePropertyFilters(params);
  const filters = { ...parsed, city: options.cities.includes(parsed.city ?? "") ? parsed.city : undefined };
  const values = {
    q: filters.q ?? "", city: filters.city ?? "", type: filters.type ?? "", beds: String(filters.beds ?? ""),
    minPrice: String(filters.minPrice ?? ""), maxPrice: String(filters.maxPrice ?? ""), sort: filters.sort === "newest" ? "" : filters.sort,
  };
  const { items, total, page, pageSize } = await searchProperties(filters);
  const pages = Math.ceil(total / pageSize);
  return <UrlFilters values={values}>
    <FilterBar filters={filters} options={options} />
    <FilterResults><section className="public-container space-y-6 pb-24 pt-8" aria-label="Property results">
      <p role="status" className="text-sm text-muted-foreground">{total} {total === 1 ? "property" : "properties"} found{filters.city ? ` in ${filters.city}` : ""}</p>
       {items.length ? <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((home, index) => <li key={home.slug}><PropertyCard home={home} eager={index < 3} heading="h2" sizes="(min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw" /></li>)}</ul>
        : <div className="space-y-3 rounded-lg border bg-card p-6"><h2 className="type-section">No homes match those filters</h2><p>Try a different city or a wider rent range.</p><ClearFilters /></div>}
      {pages > 1 && <nav className="flex flex-wrap items-center gap-4 text-sm" aria-label="Property pages">
        {page > 1 && <LinkButton href={filterHref("/properties", params, { page: String(page - 1) })} rel="prev" variant="secondary">Previous</LinkButton>}
        <span>Page {page} of {pages}</span>
        {page < pages && <LinkButton href={filterHref("/properties", params, { page: String(page + 1) })} rel="next" variant="secondary">Next</LinkButton>}
      </nav>}
    </section></FilterResults>
  </UrlFilters>;
}
