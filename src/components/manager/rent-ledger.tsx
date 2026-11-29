"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { patchUrlParams } from "@/lib/url-filters";
import Link from "next/link";
import { useOptimistic, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { setRentPaid } from "@/lib/actions/manager-rent";
import type { getManagerRent } from "@/lib/db/queries/manager-rent";
import { formatINR } from "@/lib/format";
import { statusLabels } from "@/lib/manager-status";
import { rentFilters } from "@/lib/rent-month";
import { formatDate, paymentStatus } from "@/lib/status";
import { ManagerTable } from "./manager-table";
import { StatusBadge } from "./status-badge";
import { EmptyWorkspace, WorkspaceTabs } from "./workspace-controls";

type Row = Awaited<ReturnType<typeof getManagerRent>>[number];
type Change = { id: string; paidAt: string | null };

export function RentLedger({ rows, today, month, filter, matchingIds }: { rows: Row[]; today: string; month: string; filter: (typeof rentFilters)[number]; matchingIds: string[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const busy = useRef(new Set<string>());
  const [announcement, setAnnouncement] = useState("");
  const [, start] = useTransition();
  const [optimistic, change] = useOptimistic(rows, (previous, update: Change) => previous.map((row) => row.id !== update.id ? row : {
    ...row, paidAt: update.paidAt, status: paymentStatus({ ...row, status: update.paidAt ? "paid" : "pending" }, today),
  }));

  function mark(id: string, paid: boolean) {
    if (busy.current.has(id)) return;
    busy.current.add(id);
    setAnnouncement(paid ? "Updating payment to Paid." : "Updating payment to Unpaid.");
    start(async () => {
      change({ id, paidAt: paid ? new Date().toISOString() : null });
      try {
        const result = await setRentPaid(id, paid);
        if (!result.ok) { setAnnouncement("Payment update failed. The previous status was restored."); toast.error(result.error ?? "Couldn’t update the payment."); return; }
        if (paid) toast.success("Payment marked as paid.", { action: { label: "Undo", onClick: () => mark(id, false) } });
        else toast.success("Payment marked as unpaid.");
      } catch { setAnnouncement("Payment update failed. The previous status was restored."); toast.error("Couldn’t update the payment. Please try again."); }
      finally { busy.current.delete(id); }
    });
  }

  const href = (status: string, clearSearch = false) => {
    const next = patchUrlParams(new URLSearchParams(params.toString()), {
      month, status: status === "all" ? undefined : status, page: undefined,
      ...(clearSearch ? { q: undefined } : {}),
    });
    return next.size ? `${pathname}?${next}` : pathname;
  };
  const ids = new Set(matchingIds);
  const matches = (row: Row) => ids.has(row.id);
  const matching = optimistic.filter(matches);
  const visibleIds = new Set(rows.filter((row) => matches(row) && (filter === "all" || row.status === filter)).map((row) => row.id));
  const visible = optimistic.filter((row) => visibleIds.has(row.id));
  const totals = { paid: { count: 0, amount: 0 }, pending: { count: 0, amount: 0 }, overdue: { count: 0, amount: 0 } };
  for (const row of optimistic) { totals[row.status].count++; totals[row.status].amount += row.amount; }
  const total = totals.paid.amount + totals.pending.amount + totals.overdue.amount;
  const stats = [["Collected", formatINR(totals.paid.amount), `${totals.paid.count} payments`],
    ["Pending", formatINR(totals.pending.amount), `${totals.pending.count} payments`], ["Overdue", formatINR(totals.overdue.amount), `${totals.overdue.count} payments`],
    ["Collection rate", total ? `${Math.round(totals.paid.amount / total * 100)}%` : "—", "Share of scheduled rent"]];

  return <>
    <p className="sr-only" role="status" aria-live="polite">{announcement}</p>
    <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([label, value, note]) => <div key={label} className="rounded-lg border bg-card p-4">
      <dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 text-2xl/8 font-semibold tabular-nums">{value}</dd><dd className="text-xs text-muted-foreground">{note}</dd>
    </div>)}</dl>
    <WorkspaceTabs label="Payment status" items={rentFilters.map((status) => ({ label: status === "all" ? "All" : statusLabels[status], href: href(status), active: status === filter,
      count: status === "all" ? matching.length : matching.filter((row) => row.status === status).length }))} />
    {!rows.length ? <EmptyWorkspace>No payments were scheduled this month. Use the month controls to browse the ledger.</EmptyWorkspace> : !visible.length ?
      <EmptyWorkspace>No matching payments. <Link className="underline" href={href("all", true)}>Show all payments this month</Link></EmptyWorkspace> :
      <ManagerTable label="Rent payments" columns={["Tenant", "Property / unit", "Due date", { label: "Amount", numeric: true }, "Status", "Paid date", "Actions"]}>
        <TableBody>{visible.map((row) => <TableRow key={row.id}><TableCell>{row.tenant}</TableCell><TableCell>{row.property} · {row.unit}</TableCell>
          <TableCell>{formatDate(row.dueDate)}</TableCell><TableCell className="text-right tabular-nums">{formatINR(row.amount)}</TableCell>
          <TableCell><StatusBadge status={row.status} /></TableCell><TableCell>{row.paidAt ? formatDate(row.paidAt) : "—"}</TableCell>
          <TableCell><div className="flex items-center gap-2">
            {row.status !== "paid" && <Button size="sm" onClick={() => mark(row.id, true)}>Mark as paid</Button>}
            <DropdownMenu><DropdownMenuTrigger render={<Button size="sm" variant="secondary" aria-label={`Payment actions for ${row.tenant}`} />}>Actions</DropdownMenuTrigger>
              <DropdownMenuContent align="end"><DropdownMenuItem onClick={() => mark(row.id, row.status !== "paid")}>{row.status === "paid" ? "Mark as unpaid" : "Mark as paid"}</DropdownMenuItem></DropdownMenuContent>
            </DropdownMenu>
          </div></TableCell></TableRow>)}</TableBody>
      </ManagerTable>}
  </>;
}
