import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";
import { FilterBar } from "@/components/ui/filter-bar";
import { Field } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";

export { FilterTabs as WorkspaceTabs } from "@/components/ui/filter-tabs";

export function WorkspaceSearch({ path, value, label, params, children, maxLength = 120, submitLabel = "Apply" }: { path: string; value: string; label: string; params?: Record<string, string>; children?: React.ReactNode; maxLength?: number; submitLabel?: string }) {
  return <form action={path}><FilterBar>
    {Object.entries(params ?? {}).filter(([, val]) => val).map(([key, val]) => <input key={key} type="hidden" name={key} value={val} />)}
    <Field name="q" label={label}>{(attrs) => <SearchField {...attrs} key={value} maxLength={maxLength} defaultValue={value} />}</Field>
    {children}<Button type="submit" variant="secondary">{submitLabel}</Button>
  </FilterBar></form>;
}

export function WorkspaceSkeleton({ label }: { label: string }) {
  return <div role="status" className="space-y-4"><span className="sr-only">Loading {label}</span><Skeleton className="h-8 w-48" /><Skeleton className="h-24 w-full" /></div>;
}

export function EmptyWorkspace({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">{children}</p>;
}
