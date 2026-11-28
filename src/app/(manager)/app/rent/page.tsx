import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { PageHeader } from "@/components/manager/page-header";
import { RentLedger } from "@/components/manager/rent-ledger";
import { WorkspaceSearch, WorkspaceSkeleton } from "@/components/manager/workspace-controls";
import { Button } from "@/components/ui/button";
import { getManagerRent } from "@/lib/db/queries/manager-rent";
import { formatMonth, rentFilters, shiftMonth } from "@/lib/rent-month";
import { todayInIndia } from "@/lib/status";
import { monthInput, searchInput } from "@/lib/validation/workspace";

export const metadata = { title: "Rent ledger" };
const path = "/app/rent";

export default function RentPage({ searchParams }: PageProps<"/app/rent">) {
  return <Suspense fallback={<WorkspaceSkeleton label="rent ledger" />}><RentContent searchParams={searchParams} /></Suspense>;
}

async function RentContent({ searchParams }: Pick<PageProps<"/app/rent">, "searchParams">) {
  await connection();
  const today = todayInIndia();
  const params = await searchParams;
  const month = monthInput.safeParse(params.month).data ?? today.slice(0, 7);
  const filter = z.enum(rentFilters).catch("all").parse(params.status);
  const query = searchInput.parse(params.q);
  const rows = await getManagerRent(month);
  const href = (value: string) => `${path}?${new URLSearchParams({ month: value, status: filter, ...(query ? { q: query } : {}) })}`;

  return <div className="space-y-6">
    <PageHeader title="Rent ledger" description="Record payments and see what’s due for each month." />
    <nav aria-label="Ledger month" className="flex flex-wrap items-center gap-3">
      <Button variant="outline" render={<Link href={href(shiftMonth(month, -1))} />}>Previous month</Button>
      <h2 className="text-xl/7 font-semibold">{formatMonth(month)}</h2>
      <Button variant="outline" render={<Link href={href(shiftMonth(month, 1))} />}>Next month</Button>
    </nav>
    <WorkspaceSearch path={path} label="Search by tenant or property" value={query} params={{ month, status: filter }} />
    <RentLedger rows={rows} today={today} month={month} filter={filter} query={query} />
  </div>;
}
