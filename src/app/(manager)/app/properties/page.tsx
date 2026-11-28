import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ConfirmDelete } from "@/components/manager/confirm-delete";
import { selectClass } from "@/components/manager/fields";
import { ManagerTable } from "@/components/manager/manager-table";
import { PageHeader } from "@/components/manager/page-header";
import { StatusBadge } from "@/components/manager/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { deleteProperty } from "@/lib/actions/manager-properties";
import { getManagerProperties } from "@/lib/db/queries/manager-properties";
import { propertyStatuses, statusLabels } from "@/lib/manager-status";
import { propertyTypeLabels } from "@/lib/public-properties";

export const metadata = { title: "Manage properties" };

export default function ManagerPropertiesPage({ searchParams }: PageProps<"/app/properties">) {
  return <div className="space-y-6"><PageHeader title="Properties" description="Manage listings, photos and rental units." actions={<Link className={buttonVariants()} href="/app/properties/new">Add property</Link>} />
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
    <form action="/app/properties" className="flex flex-wrap items-end gap-4 rounded-xl border bg-card p-4">
      <label className="space-y-1 text-sm">Title or city<Input name="q" defaultValue={filters.q} maxLength={100} /></label>
      <label className="space-y-1 text-sm">Status<select name="status" className={selectClass} defaultValue={filters.status ?? ""}><option value="">All statuses</option>{propertyStatuses.map((status) => <option key={status} value={status}>{statusLabels[status]}</option>)}</select></label>
      <button className={buttonVariants({ size: "sm", variant: "outline" })}>Search</button><Link href="/app/properties" className={buttonVariants({ size: "sm", variant: "ghost" })}>Clear filters</Link>
    </form>
    {items.length ? <ManagerTable label="Properties" columns={["Property", "City", "Type", { label: "Units", numeric: true }, { label: "Occupancy", numeric: true }, "Status", "Actions"]}><TableBody>{items.map((property) => <TableRow key={property.id}>
      <TableCell><div className="flex items-center gap-2"><div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-secondary"><Image src={property.cover} alt="" fill sizes="2.5rem" className="object-cover" /></div><Link href={`/app/properties/${property.id}`} className="font-medium hover:underline">{property.title}</Link></div></TableCell>
      <TableCell>{property.city}</TableCell><TableCell>{propertyTypeLabels[property.type]}</TableCell><TableCell className="text-right tabular-nums">{property.units}</TableCell><TableCell className="text-right tabular-nums">{property.occupied}/{property.units}</TableCell><TableCell><StatusBadge status={property.status} /></TableCell>
      <TableCell><div className="flex items-center gap-1"><Link href={`/app/properties/${property.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>Edit</Link>{property.status !== "draft" && <Link href={`/properties/${property.slug}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>View public page</Link>}
        <ConfirmDelete title={`Delete ${property.title}?`} description="This permanently removes its photos, units, inquiries, maintenance, and ended leases and their payments. Active or expiring leases prevent deletion." action={deleteProperty.bind(null, property.id)} /></div></TableCell>
    </TableRow>)}</TableBody></ManagerTable> : <div className="space-y-2 rounded-xl border bg-card p-4"><h2 className="font-semibold">No properties found</h2><p className="text-sm text-muted-foreground">Clear the filters or add your first property.</p></div>}
    {pages > 1 && <nav className="flex items-center gap-4 text-sm" aria-label="Property pages">{page > 1 && <Link href={href(page - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link href={href(page + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>Next</Link>}</nav>}
  </div>;
}
