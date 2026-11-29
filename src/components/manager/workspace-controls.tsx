import { FilterBar } from "@/components/ui/filter-bar";
import { ClearFilters, FilterText } from "@/components/ui/url-filters";
import { Skeleton } from "@/components/ui/skeleton";

export { FilterTabs as WorkspaceTabs } from "@/components/ui/filter-tabs";

export function WorkspaceSearch({ label, children }: { label: string; children?: React.ReactNode }) {
  return <FilterBar><FilterText label={label} />{children}<ClearFilters /></FilterBar>;
}

export function WorkspaceSkeleton({ label }: { label: string }) {
  return <div role="status" className="space-y-4"><span className="sr-only">Loading {label}</span><Skeleton className="h-8 w-48" /><Skeleton className="h-24 w-full" /></div>;
}

export function EmptyWorkspace({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">{children}</p>;
}
