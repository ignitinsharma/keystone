import Link from "next/link";
import { Suspense } from "react";
import { InquiryDetails } from "@/components/manager/inquiry-details";
import { ManagerTable } from "@/components/manager/manager-table";
import { PageHeader } from "@/components/manager/page-header";
import { StatusBadge } from "@/components/manager/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { getManagerInbox } from "@/lib/db/queries/manager-inquiries";
import { inquiryStatuses, statusLabels } from "@/lib/manager-status";

export const metadata = { title: "Inquiries" };
const receivedDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
function preferred(value: string | null) { return value ? receivedDate.format(new Date(`${value}T00:00:00Z`)) : "Not specified"; }

export default function InquiriesPage({ searchParams }: PageProps<"/app/inquiries">) {
  return <div className="space-y-6"><PageHeader title="Inquiries" description="Review visit requests and keep track of who you’ve contacted." /><Suspense fallback={<Skeleton className="h-96" aria-label="Loading inquiries" />}><Inbox searchParams={searchParams} /></Suspense></div>;
}

async function Inbox({ searchParams }: Pick<PageProps<"/app/inquiries">, "searchParams">) {
  const { items, counts, filters, detail } = await getManagerInbox(await searchParams);
  const total = counts.new + counts.contacted + counts.closed;
  function href(status?: typeof filters.status, selected?: string) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (filters.q) params.set("q", filters.q);
    if (selected) params.set("inquiry", selected);
    return params.size ? `/app/inquiries?${params}` : "/app/inquiries";
  }
  return <div className="space-y-4">
    <nav className="flex flex-wrap gap-2" aria-label="Inquiry status filters">{([undefined, ...inquiryStatuses] as const).map((status) => <Link key={status ?? "all"} href={href(status)} aria-current={status === filters.status ? "page" : undefined} className={buttonVariants({ size: "sm", variant: status === filters.status ? "secondary" : "outline" })}>{status ? statusLabels[status] : "All"} · {status ? counts[status] : total}</Link>)}</nav>
    <form action="/app/inquiries" className="flex flex-wrap items-end gap-4 rounded-xl border bg-card p-4">
      {filters.status && <input type="hidden" name="status" value={filters.status} />}
      <label className="space-y-1 text-sm">Name or email<Input name="q" defaultValue={filters.q} maxLength={100} /></label><button className={buttonVariants({ size: "sm", variant: "outline" })}>Search</button>
    </form>
    {items.length ? <ManagerTable label="Inquiry inbox" columns={["Name", "Property", "Preferred date", "Status", "Received"]}><TableBody>{items.map((item) => <TableRow key={item.id} className="relative">
      <TableCell><Link href={href(filters.status, item.id)} scroll={false} className="font-medium hover:underline after:absolute after:inset-0">{item.name}</Link></TableCell><TableCell>{item.property}</TableCell><TableCell>{preferred(item.preferredDate)}</TableCell><TableCell><StatusBadge status={item.status} /></TableCell><TableCell>{receivedDate.format(item.received)}</TableCell>
    </TableRow>)}</TableBody></ManagerTable> : <p className="rounded-xl border bg-card p-4 text-sm">{filters.q || filters.status ? "No inquiries match these filters." : "New visit requests will appear here."}</p>}
    {(filters.status ? counts[filters.status] : total) > items.length && <p className="text-sm text-muted-foreground">Showing the latest {items.length} inquiries. Search by name or email to narrow the list.</p>}
    {detail && <InquiryDetails detail={detail} closeHref={href(filters.status)} received={receivedDate.format(detail.received)} visit={preferred(detail.preferredDate)} />}
  </div>;
}
