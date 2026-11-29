import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { LeaseEditor } from "@/components/manager/lease-editor";
import { LeaseRowActions } from "@/components/manager/lease-row-actions";
import { ManagerTable } from "@/components/manager/manager-table";
import { PageHeader } from "@/components/manager/page-header";
import { StatusBadge } from "@/components/manager/status-badge";
import { TenantDelete, TenantEditor } from "@/components/manager/tenant-editor";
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
  const tab = params.tab === "leases" ? "leases" : "tenants";
  const filter = z.enum(leaseFilters).catch("all").parse(params.status);
  const [tenants, leases, vacant] = await Promise.all([getManagerTenants(), getManagerLeases(), tab === "leases" ? getVacantUnits() : []]);
  const query = searchInput.parse(params.q);
  const closeHref = `${path}?tab=leases&status=${filter}`;
  const selected = tab === "leases" ? leases.find((lease) => lease.id === params.lease) : undefined;
  const today = todayInIndia();
  const visible = leases.filter((lease) => filter === "all" || lease.status === filter);
  const matching = tenants.filter((tenant) => [tenant.name, tenant.email, tenant.phone].some((value) => value.toLowerCase().includes(query.toLowerCase())));
  const current = new Map<string, (typeof leases)[number]>();
  for (const lease of leases) if (lease.status !== "ended" && !current.has(lease.tenantId)) current.set(lease.tenantId, lease);

  return <div className="space-y-6">
    <PageHeader title="Tenants and leases" description="Manage contacts, lease dates and rent schedules." actions={tab === "leases" ? <LeaseEditor tenants={tenants} units={vacant} /> : <TenantEditor />} />
    <WorkspaceTabs label="Tenant workspace" items={[{ label: "Tenants", href: path, active: tab === "tenants" }, { label: "Leases", href: `${path}?tab=leases`, active: tab === "leases" }]} />
    {tab === "tenants" ? <>
      <WorkspaceSearch path={path} label="Search tenants" value={query} />
      {matching.length ? <ManagerTable label="Tenants" columns={["Name", "Email", "Phone", "Current property / unit", "Lease end", { label: "Rent", numeric: true }, "Actions"]}><TableBody>
        {matching.map((tenant) => {
          const lease = current.get(tenant.id);
          return <TableRow key={tenant.id}><TableCell><div className="flex items-center gap-2"><Avatar><AvatarFallback>{tenant.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</AvatarFallback></Avatar>{tenant.name}</div></TableCell>
            <TableCell>{tenant.email}</TableCell><TableCell>{tenant.phone}</TableCell><TableCell>{lease ? `${lease.property} · ${lease.unit}` : "No active lease"}</TableCell>
            <TableCell>{lease ? formatDate(lease.endDate) : "—"}</TableCell><TableCell className="text-right tabular-nums">{lease ? formatINR(lease.monthlyRent) : "—"}</TableCell>
            <TableCell><TenantEditor tenant={tenant} /><TenantDelete tenant={tenant} /></TableCell></TableRow>;
        })}
      </TableBody></ManagerTable> : <EmptyWorkspace>{query ? <Link className="underline" href={path}>Clear search</Link> : "Add a tenant to start your directory."}</EmptyWorkspace>}
    </> : <>
      <WorkspaceTabs label="Lease status" items={leaseFilters.map((status) => ({ label: labels[status], href: `${path}?tab=leases&status=${status}`, active: status === filter, count: status === "all" ? leases.length : leases.filter((lease) => lease.status === status).length }))} />
      {visible.length ? <ManagerTable label="Leases" columns={["Tenant", "Property / unit", "Start", "End", { label: "Monthly rent", numeric: true }, { label: "Deposit", numeric: true }, "Status", "Actions"]}><TableBody>
        {visible.map((lease) => <TableRow key={lease.id}><TableCell>{lease.tenant}</TableCell><TableCell>{lease.property} · {lease.unit}</TableCell><TableCell>{formatDate(lease.startDate)}</TableCell><TableCell>{formatDate(lease.endDate)}</TableCell>
          <TableCell className="text-right tabular-nums">{formatINR(lease.monthlyRent)}</TableCell><TableCell className="text-right tabular-nums">{formatINR(lease.deposit)}</TableCell>
          <TableCell><StatusBadge status={lease.status} />{lease.status === "expiring" && <p className="mt-1 text-xs font-medium">Ends in {daysBetween(today, lease.endDate)} days</p>}</TableCell>
          <TableCell><LeaseRowActions lease={lease} href={`${closeHref}&lease=${lease.id}`} /></TableCell></TableRow>)}
      </TableBody></ManagerTable> : <EmptyWorkspace>{filter === "all" ? "Create a lease to schedule a tenant’s rent." : <Link className="underline" href={`${path}?tab=leases`}>View all leases</Link>}</EmptyWorkspace>}
    </>}
    {selected && <WorkspaceSheet title={`${selected.tenant}’s lease`} description={`${selected.property} · ${selected.unit} · ${formatDate(selected.startDate)} to ${formatDate(selected.endDate)}`} closeHref={closeHref}>
      <h2 className="text-xl/7 font-semibold">Payment history</h2><Suspense fallback={<WorkspaceSkeleton label="payment history" />}><LeasePayments id={selected.id} /></Suspense>
    </WorkspaceSheet>}
  </div>;
}

async function LeasePayments({ id }: { id: string }) {
  const payments = await getManagerLeasePayments(id);
  return payments.length ? <ul className="divide-y rounded-lg border bg-card px-4">{payments.map((payment) => <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
    <div>{formatDate(payment.dueDate)}{payment.paidAt && <p className="text-xs text-muted-foreground">Paid {formatDate(payment.paidAt)}</p>}</div><span className="tabular-nums">{formatINR(payment.amount)}</span><StatusBadge status={payment.status} />
  </li>)}</ul> : <EmptyWorkspace>No payments were scheduled for this lease.</EmptyWorkspace>;
}
