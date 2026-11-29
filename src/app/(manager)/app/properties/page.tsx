import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ConfirmDelete } from "@/components/manager/confirm-delete";
import { Field, NativeSelect } from "@/components/manager/fields";
import { ManagerTable } from "@/components/manager/manager-table";
import { PageHeader } from "@/components/manager/page-header";
import { StatusBadge } from "@/components/manager/status-badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { SearchField } from "@/components/ui/search-field";
import { FilterBar } from "@/components/ui/filter-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { deleteProperty } from "@/lib/actions/manager-properties";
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
  const { items, page, pages, filters } = await getManagerProperties(await searchParams);
  function href(number: number) {
    const params = new URLSearchParams({ page: String(number) });
    if (filters.q) params.set("q", filters.q);
    if (filters.status) params.set("status", filters.status);
    return `/app/properties?${params}`;
  }
  return <div className="space-y-4">
    <form action="/app/properties"><FilterBar>
      <Field name="q" label="Title or city">{(attrs) => <SearchField {...attrs} defaultValue={filters.q} maxLength={100} />}</Field>
      <Field name="status" label="Status">{(attrs) => <NativeSelect {...attrs} defaultValue={filters.status ?? ""}><option value="">All statuses</option>{propertyStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</NativeSelect>}</Field>
      <Button type="submit" variant="secondary">Search</Button><LinkButton href="/app/properties" variant="ghost">Clear filters</LinkButton>
    </FilterBar></form>
    {items.length ? <ManagerTable label="Properties" columns={["Property", "City", "Type", { label: "Units", numeric: true }, { label: "Occupancy", numeric: true }, "Status", "Actions"]}><TableBody>{items.map((property) => <TableRow key={property.id}>
      <TableCell><div className="flex items-center gap-2"><div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-secondary"><Image src={property.cover} alt="" fill sizes="2.5rem" className="object-cover" /></div><Link href={`/app/properties/${property.id}`} className="font-medium hover:underline">{property.title}</Link></div></TableCell>
      <TableCell>{property.city}</TableCell><TableCell>{propertyTypeLabels[property.type]}</TableCell><TableCell className="text-right tabular-nums">{property.units}</TableCell><TableCell className="text-right tabular-nums">{property.occupied}/{property.units}</TableCell><TableCell><StatusBadge status={property.status} /></TableCell>
      <TableCell><div className="flex items-center gap-1"><LinkButton href={`/app/properties/${property.id}`} variant="ghost" size="sm">Edit</LinkButton>{property.status !== "draft" && <LinkButton href={`/properties/${property.slug}`} variant="ghost" size="sm">View public page</LinkButton>}
        <ConfirmDelete title={`Delete ${property.title}?`} description="This permanently removes its photos, units, inquiries, maintenance, and ended leases and their payments. Active or expiring leases prevent deletion." action={deleteProperty.bind(null, property.id)} /></div></TableCell>
    </TableRow>)}</TableBody></ManagerTable> : <div className="space-y-2 rounded-lg border bg-card p-4"><h2 className="font-semibold">No properties found</h2><p className="text-sm text-muted-foreground">Clear the filters or add your first property.</p></div>}
    {pages > 1 && <nav className="flex items-center gap-4 text-sm" aria-label="Property pages">{page > 1 && <LinkButton href={href(page - 1)} variant="secondary">Previous</LinkButton>}<span>Page {page} of {pages}</span>{page < pages && <LinkButton href={href(page + 1)} variant="secondary">Next</LinkButton>}</nav>}
  </div>;
}
