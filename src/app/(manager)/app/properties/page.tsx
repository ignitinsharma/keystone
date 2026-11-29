import { filterHref } from "@/lib/url-filters";
import { WorkspaceSearch } from "@/components/manager/workspace-controls";
import { FilterResults, FilterSelect, UrlFilters } from "@/components/ui/url-filters";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { PropertyRowActions } from "@/components/manager/property-row-actions";
import { ManagerTable } from "@/components/manager/manager-table";
import { PageHeader } from "@/components/manager/page-header";
import { StatusBadge } from "@/components/manager/status-badge";
import { LinkButton } from "@/components/ui/link-button";
import { Skeleton } from "@/components/ui/skeleton";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { getManagerProperties } from "@/lib/db/queries/manager-properties";
import { propertyStatuses, statusLabels } from "@/lib/manager-status";
import { propertyTypeLabels } from "@/lib/public-properties";

export const metadata = { title: "Manage properties" };

export default function ManagerPropertiesPage({ searchParams }: PageProps<"/app/properties">) {
  return <div className="space-y-6"><PageHeader title="Properties" description="Manage listings, photos and rental units." actions={<LinkButton href="/app/properties/new">Add property</LinkButton>} />
    <Suspense fallback={<Skeleton className="h-96" aria-label="Loading properties" />}><Results searchParams={searchParams} /></Suspense>
  </div>;
}

async function Results({ searchParams }: Pick<PageProps<"/app/properties">, "searchParams">) {
  await connection();
  const params = await searchParams;
  const { items, page, pages, filters } = await getManagerProperties(params);
  const href = (number: number) => filterHref("/app/properties", params, { page: String(number) });
  return <UrlFilters values={{ q: filters.q, status: filters.status ?? "" }}><div className="space-y-4">
    <WorkspaceSearch label="Search properties">
      <FilterSelect name="status" label="Status" options={[{ value: "", label: "All statuses" }, ...propertyStatuses.map((value) => ({ value, label: statusLabels[value] }))]} />
    </WorkspaceSearch>
    <FilterResults className="space-y-4">
    {items.length ? <ManagerTable label="Properties" columns={["Property", "City", "Type", { label: "Units", numeric: true }, { label: "Occupancy", numeric: true }, "Status", "Actions"]}><TableBody>{items.map((property) => <TableRow key={property.id}>
      <TableCell><div className="flex items-center gap-2"><div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-secondary"><Image src={property.cover} alt="" fill sizes="2.5rem" className="object-cover" /></div><Link href={`/app/properties/${property.id}`} className="min-w-24 font-medium hover:underline">{property.title}</Link></div></TableCell>
      <TableCell>{property.city}</TableCell><TableCell>{propertyTypeLabels[property.type]}</TableCell><TableCell className="text-right tabular-nums">{property.units}</TableCell><TableCell className="text-right tabular-nums">{property.occupied}/{property.units}</TableCell><TableCell><StatusBadge status={property.status} /></TableCell>
      <TableCell><PropertyRowActions id={property.id} title={property.title} publicHref={property.status === "draft" ? undefined : `/properties/${property.slug}`} /></TableCell>
    </TableRow>)}</TableBody></ManagerTable> : <div className="space-y-2 rounded-lg border bg-card p-4"><h2 className="font-semibold">No properties found</h2><p className="text-sm text-muted-foreground">Clear the filters or add your first property.</p></div>}
    {pages > 1 && <nav className="flex items-center gap-4 text-sm" aria-label="Property pages">{page > 1 && <LinkButton href={href(page - 1)} variant="secondary">Previous</LinkButton>}<span>Page {page} of {pages}</span>{page < pages && <LinkButton href={href(page + 1)} variant="secondary">Next</LinkButton>}</nav>}
    </FilterResults>
  </div></UrlFilters>;
}
