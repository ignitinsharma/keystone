import { filterHref } from "@/lib/url-filters";
import { matchesSearch } from "@/lib/search";
import { FilterResults, UrlFilters, FilterSelect } from "@/components/ui/url-filters";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { MaintenanceBoard } from "@/components/manager/maintenance-board-loader";
import { EditRequest, MaintenanceEditor } from "@/components/manager/maintenance-editor";
import { PageHeader } from "@/components/manager/page-header";
import { EmptyWorkspace, WorkspaceSearch, WorkspaceSkeleton } from "@/components/manager/workspace-controls";
import { WorkspaceSheet } from "@/components/manager/workspace-sheet";
import { getMaintenanceUnits, getManagerMaintenance } from "@/lib/db/queries/manager-maintenance";
import { statusLabels } from "@/lib/manager-status";
import { daysBetween, priorities, todayInIndia } from "@/lib/status";
import { searchInput } from "@/lib/validation/workspace";

export const metadata = { title: "Maintenance" };
const path = "/app/maintenance";
const priorityOptions = [{ value: "", label: "All priorities" }, ...priorities.map((value) => ({ value, label: statusLabels[value] }))];
const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
const ageFormat = new Intl.RelativeTimeFormat("en-IN", { numeric: "always" });

export default function MaintenancePage({ searchParams }: PageProps<"/app/maintenance">) {
  return <Suspense fallback={<WorkspaceSkeleton label="maintenance" />}><MaintenanceContent searchParams={searchParams} /></Suspense>;
}

async function MaintenanceContent({ searchParams }: Pick<PageProps<"/app/maintenance">, "searchParams">) {
  await connection();
  const params = await searchParams;
  const today = todayInIndia();
  const query = searchInput.parse(params.q);
  const priority = z.enum(priorities).safeParse(params.priority).data;
  const showAll = z.literal("all").safeParse(params.done).success;
  const [requests, units] = await Promise.all([getManagerMaintenance(), getMaintenanceUnits()]);
  const cards = requests.filter((request) => (!priority || request.priority === priority) &&
    matchesSearch(query, request.title, request.description, request.property, request.unit))
    .map(({ id, title, property, unit, status, priority, createdAt, completedAt }) => {
      const days = daysBetween(day.format(createdAt), today);
      return { id, title, property, unit, status, priority, age: days > 0 ? ageFormat.format(-days, "day") : "Today", completed: (completedAt ?? createdAt).getTime() };
    });
  const selected = requests.find((request) => request.id === z.uuid().safeParse(params.request).data);
  const href = (all: boolean) => filterHref(path, params, { done: all ? "all" : undefined, request: undefined });

  return <UrlFilters values={{ q: query, priority: priority ?? "" }}><div className="space-y-6">
    <PageHeader title="Maintenance" description="Track repairs from the first report through to completion." actions={<MaintenanceEditor units={units} />} />
    <WorkspaceSearch label="Search requests">
      <FilterSelect name="priority" label="Priority" options={priorityOptions} />
    </WorkspaceSearch>
    <FilterResults>
    {!cards.length && <EmptyWorkspace>{query || priority ? "No matching requests." : "Use New request to report a repair."}</EmptyWorkspace>}
    <MaintenanceBoard cards={cards} showAll={showAll} baseHref={href(showAll)} allHref={href(!showAll)} />
    </FilterResults>
    {selected && <WorkspaceSheet title={selected.title} description={`${selected.property} · ${selected.unit}`} closeHref={href(showAll)}><EditRequest key={selected.id} request={selected} /></WorkspaceSheet>}
  </div></UrlFilters>;
}
