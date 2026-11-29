import { filterHref } from "@/lib/url-filters";
import { matchesSearch } from "@/lib/search";
import { FilterResults, UrlFilters } from "@/components/ui/url-filters";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { LeaseEditor } from "@/components/manager/lease-editor";
import { LeaseRowActions } from "@/components/manager/lease-row-actions";
import { ManagerTable } from "@/components/manager/manager-table";
import { PageHeader } from "@/components/manager/page-header";
import { StatusBadge } from "@/components/manager/status-badge";
import { TenantEditor, TenantRowActions } from "@/components/manager/tenant-editor";
import { EmptyWorkspace, WorkspaceSearch, WorkspaceSkeleton, WorkspaceTabs } from "@/components/manager/workspace-controls";
import { WorkspaceSheet } from "@/components/manager/workspace-sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { getManagerLeasePayments, getManagerLeases, getManagerTenants, getVacantUnits } from "@/lib/db/queries/manager-tenants";
import { formatINR } from "@/lib/format";
import { daysBetween, formatDate, todayInIndia } from "@/lib/status";
import { searchInput } from "@/lib/validation/workspace";

export const metadata = { title: "Tenants and leases" };
const path = "/app/tenants";
const leaseFilters = ["all", "active", "expiring", "ended"] as const;
const labels = { all: "All", active: "Active", expiring: "Expiring in 30 days", ended: "Ended" };

export default function TenantsPage({ searchParams }: PageProps<"/app/tenants">) {
  return <Suspense fallback={<WorkspaceSkeleton label="tenants and leases" />}><TenantsContent searchParams={searchParams} /></Suspense>;
}

async function TenantsContent({ searchParams }: Pick<PageProps<"/app/tenants">, "searchParams">) {
  await connection();
  const params = await searchParams;
  const tab = z.enum(["tenants", "leases"]).catch("tenants").parse(params.tab);
  const filter = z.enum(leaseFilters).catch("all").parse(params.status);
  const [tenants, leases, vacant] = await Promise.all([getManagerTenants(), getManagerLeases(), tab === "leases" ? getVacantUnits() : []]);
  const query = searchInput.parse(params.q);
  const tabHref = (target: typeof tab) => filterHref(path, params, { tab: target === "leases" ? "leases" : undefined });
  const statusHref = (status: typeof filter) => filterHref(path, params, { status: status === "all" ? undefined : status, page: undefined });
  const detailHref = (lease?: string) => filterHref(path, params, { lease });
  const leaseId = z.uuid().safeParse(params.lease).data;
  const selected = tab === "leases" ? leases.find((lease) => lease.id === leaseId) : undefined;
  const today = todayInIndia();
  const matchingLeases = leases.filter((lease) => matchesSearch(query, lease.tenant, lease.property, lease.unit));
  const visible = matchingLeases.filter((lease) => filter === "all" || lease.status === filter);
  const matching = tenants.filter((tenant) => matchesSearch(query, tenant.name, tenant.email, tenant.phone));
  const current = new Map<string, (typeof leases)[number]>();
  for (const lease of leases) if (lease.status !== "ended" && !current.has(lease.tenantId)) current.set(lease.tenantId, lease);

  return <UrlFilters values={{ q: query, status: filter === "all" ? "" : filter }}><div className="space-y-6">
    <PageHeader title="Tenants and leases" description="Manage contacts, lease dates and rent schedules." actions={tab === "leases" ? <LeaseEditor tenants={tenants} units={vacant} /> : <TenantEditor />} />
    <WorkspaceTabs label="Tenant workspace" items={[{ label: "Tenants", href: tabHref("tenants"), active: tab === "tenants" }, { label: "Leases", href: tabHref("leases"), active: tab === "leases" }]} />
    <WorkspaceSearch label={tab === "tenants" ? "Search tenants" : "Search leases"} />
    <FilterResults>
    {tab === "tenants" ? <>
      {matching.length ? <ManagerTable label="Tenants" columns={["Name", "Email", "Phone", "Current property / unit", "Lease end", { label: "Rent", numeric: true }, "Actions"]}><TableBody>
        {matching.map((tenant) => {
          const lease = current.get(tenant.id);
          return <TableRow key={tenant.id}><TableCell><div className="flex items-center gap-2"><Avatar><AvatarFallback>{tenant.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</AvatarFallback></Avatar>{tenant.name}</div></TableCell>
            <TableCell>{tenant.email}</TableCell><TableCell>{tenant.phone}</TableCell><TableCell>{lease ? `${lease.property} · ${lease.unit}` : "No active lease"}</TableCell>
            <TableCell>{lease ? formatDate(lease.endDate) : "—"}</TableCell><TableCell className="text-right tabular-nums">{lease ? formatINR(lease.monthlyRent) : "—"}</TableCell>
            <TableCell><TenantRowActions tenant={tenant} /></TableCell></TableRow>;
        })}
      </TableBody></ManagerTable> : <EmptyWorkspace>{query ? <Link className="underline" href={path}>Clear search</Link> : "Add a tenant to start your directory."}</EmptyWorkspace>}
    </> : <>
      <WorkspaceTabs label="Lease status" items={leaseFilters.map((status) => ({ label: labels[status], href: statusHref(status), active: status === filter, count: status === "all" ? matchingLeases.length : matchingLeases.filter((lease) => lease.status === status).length }))} />
      {visible.length ? <ManagerTable label="Leases" columns={["Tenant", "Property / unit", "Start", "End", { label: "Monthly rent", numeric: true }, { label: "Deposit", numeric: true }, "Status", "Actions"]}><TableBody>
        {visible.map((lease) => <TableRow key={lease.id}><TableCell>{lease.tenant}</TableCell><TableCell>{lease.property} · {lease.unit}</TableCell><TableCell>{formatDate(lease.startDate)}</TableCell><TableCell>{formatDate(lease.endDate)}</TableCell>
          <TableCell className="text-right tabular-nums">{formatINR(lease.monthlyRent)}</TableCell><TableCell className="text-right tabular-nums">{formatINR(lease.deposit)}</TableCell>
          <TableCell><StatusBadge status={lease.status} />{lease.status === "expiring" && <p className="mt-1 text-xs font-medium">Ends in {daysBetween(today, lease.endDate)} days</p>}</TableCell>
          <TableCell><LeaseRowActions lease={lease} href={detailHref(lease.id)} /></TableCell></TableRow>)}
      </TableBody></ManagerTable> : <EmptyWorkspace>{filter === "all" ? "Create a lease to schedule a tenant’s rent." : <Link className="underline" href={statusHref("all")}>View all leases</Link>}</EmptyWorkspace>}
    </>}
    </FilterResults>
    {selected && <WorkspaceSheet title={`${selected.tenant}’s lease`} description={`${selected.property} · ${selected.unit} · ${formatDate(selected.startDate)} to ${formatDate(selected.endDate)}`} closeHref={detailHref()}>
      <h2 className="text-xl/7 font-semibold">Payment history</h2><Suspense fallback={<WorkspaceSkeleton label="payment history" />}><LeasePayments id={selected.id} /></Suspense>
    </WorkspaceSheet>}
  </div></UrlFilters>;
}

async function LeasePayments({ id }: { id: string }) {
  const payments = await getManagerLeasePayments(id);
  return payments.length ? <ul className="divide-y rounded-lg border bg-card px-4">{payments.map((payment) => <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
    <div>{formatDate(payment.dueDate)}{payment.paidAt && <p className="text-xs text-muted-foreground">Paid {formatDate(payment.paidAt)}</p>}</div><span className="tabular-nums">{formatINR(payment.amount)}</span><StatusBadge status={payment.status} />
  </li>)}</ul> : <EmptyWorkspace>No payments were scheduled for this lease.</EmptyWorkspace>;
}
