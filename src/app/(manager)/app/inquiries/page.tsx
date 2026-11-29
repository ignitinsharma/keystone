import { filterHref } from "@/lib/url-filters";
import { connection } from "next/server";
import { FilterResults, UrlFilters } from "@/components/ui/url-filters";
import Link from "next/link";
import { Suspense } from "react";
import { InquiryDetails } from "@/components/manager/inquiry-details";
import { ManagerTable } from "@/components/manager/manager-table";
import { PageHeader } from "@/components/manager/page-header";
import { StatusBadge } from "@/components/manager/status-badge";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { WorkspaceSearch } from "@/components/manager/workspace-controls";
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
  await connection();
  const params = await searchParams;
  const { items, counts, filters, detail } = await getManagerInbox(params);
  const total = counts.new + counts.contacted + counts.closed;
  const href = (patch: { status?: string; inquiry?: string; page?: undefined }) => filterHref("/app/inquiries", params, patch);
  return <UrlFilters values={{ q: filters.q, status: filters.status ?? "" }}><div className="space-y-4">
    <FilterTabs label="Inquiry status filters" items={([undefined, ...inquiryStatuses] as const).map((status) => ({ label: status ? statusLabels[status] : "All", href: href({ status, page: undefined }), active: status === filters.status, count: status ? counts[status] : total }))} />
    <WorkspaceSearch label="Search inquiries" />
    <FilterResults>
    {items.length ? <ManagerTable label="Inquiry inbox" columns={["Name", "Property", "Preferred date", "Status", "Received"]}><TableBody>{items.map((item) => <TableRow key={item.id} className="relative">
      <TableCell><Link href={href({ inquiry: item.id })} scroll={false} className="font-medium hover:underline after:absolute after:inset-0">{item.name}</Link></TableCell><TableCell>{item.property}</TableCell><TableCell>{preferred(item.preferredDate)}</TableCell><TableCell><StatusBadge status={item.status} /></TableCell><TableCell>{receivedDate.format(item.received)}</TableCell>
    </TableRow>)}</TableBody></ManagerTable> : <p className="rounded-lg border bg-card p-4 text-sm">{filters.q || filters.status ? "No inquiries match these filters." : "New visit requests will appear here."}</p>}
    {(filters.status ? counts[filters.status] : total) > items.length && <p className="text-sm text-muted-foreground">Showing the latest {items.length} inquiries. Use search to narrow the list.</p>}
    </FilterResults>
    {detail && <InquiryDetails detail={detail} closeHref={href({ inquiry: undefined })} received={receivedDate.format(detail.received)} visit={preferred(detail.preferredDate)} />}
  </div></UrlFilters>;
}
