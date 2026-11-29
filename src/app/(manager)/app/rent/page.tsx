import { matchesSearch } from "@/lib/search";
import { filterHref } from "@/lib/url-filters";
import { FilterResults, UrlFilters } from "@/components/ui/url-filters";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { PageHeader } from "@/components/manager/page-header";
import { RentLedger } from "@/components/manager/rent-ledger";
import { WorkspaceSearch, WorkspaceSkeleton } from "@/components/manager/workspace-controls";
import { LinkButton } from "@/components/ui/link-button";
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
  const href = (value: string) => filterHref(path, params, { month: value });
  const matchingIds = rows.filter((row) => matchesSearch(query, row.tenant, row.property, row.unit)).map((row) => row.id);

  return <UrlFilters values={{ q: query, status: filter === "all" ? "" : filter }}><div className="space-y-6">
    <PageHeader title="Rent ledger" description="Record payments and see what’s due for each month." />
    <nav aria-label="Ledger month" className="flex flex-wrap items-center gap-3">
      {month !== "1900-01" && <LinkButton variant="secondary" href={href(shiftMonth(month, -1))}>Previous month</LinkButton>}
      <h2 className="text-xl/7 font-semibold">{formatMonth(month)}</h2>
      {month !== "9999-12" && <LinkButton variant="secondary" href={href(shiftMonth(month, 1))}>Next month</LinkButton>}
    </nav>
    <WorkspaceSearch label="Search by tenant or property" />
    <FilterResults><RentLedger rows={rows} today={today} month={month} filter={filter} matchingIds={matchingIds} /></FilterResults>
  </div></UrlFilters>;
}
